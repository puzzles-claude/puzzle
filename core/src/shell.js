/* PZ.shell: the frame around the board: header (title, timer), toolbar, stage, controls, status and save lines,
 * dialogs instead of alert/confirm (ask, dialog, help, settings), toasts, the win panel, copy and share text.
 * Contract: core/API.md §3.7.
 * API
 *   init({root='#pz-app', title, subtitle, prefs, toolbar, settings, help: {title, body, controls}, on: {undo, redo, hint,
 *         check, restart, new, reset, exportCode, importCode}, store, timer, text}) -> Shell
 *     Shell: els {root, header, title, timer, toolbar, stage, controls, status, save}, setTitle(t, sub), setEnabled(action, on),
 *       bindHistory(h) -> off, bindStore(s) -> off, setStatus(t), announce(t, priority), toast(t, {ms, tone, action}),
 *       ask(t, {title, ok, cancel, danger}) -> Promise<bool>, dialog({title, body, actions, dismissible}) -> Promise<value|null>,
 *       help(), settings(), win({title, stats, share, link, code, next, revealed}) -> Promise<'next'|'close'>,
 *       copy(text, {button}) -> Promise<'clipboard'|'manual'>, destroy()
 *   pure: shareText({title, number, time, moves, hints, curve, grid, solution, link, template, glyphs}) -> {text, alt}
 *           the shape of the solve, not its cells; no URL unless the template names {link}
 *         shareCurve(values, {width = 8}) -> '▁▃▅█' progress samples in time order
 *         shareGrid(rows, {glyphs = 'contrast'|'color'|string[], solution}) -> string   index 0 white, 1 orange/green, 2 blue/yellow, 3 black
 *         shareLeaks(grid, solution) -> bool   true when the grid, cell by cell, tells the solution's values apart
 *   ICONS (names), TEXT
 * Needs PZ.input (announcer, helpText, press). Uses PZ.theme tokens, PZ.feel.haptic, PZ.config.qa when loaded.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design/game-feel-and-ux.md §12, §15 + .ux.js (shareText, GLYPH); research/engineering/
 *   html5-puzzle-engineering.dom.js (ask), .md §2.5 (stage CSS); research/platform/probe-runtime.md (clipboard, dialogs)
 */
(function (PZ) {
  'use strict';
  if (PZ.shell) { console.warn('PZ.shell loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, E = TypeError) => new E('PZ.shell.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const isFn = (f) => typeof f === 'function', noop = () => {}, NBSP = ' ', SVG = 'http://www.w3.org/2000/svg';
  const report = (e) => { console.error('PZ.shell: a game callback threw', e); try { PZ.config.qa().errors.push(String(e && e.message || e)); } catch (x) { /* no config */ } };
  function call(fn, ...a) { // game callbacks never break the shell; a rejected promise is reported too
    if (!isFn(fn)) return undefined;
    try { const r = fn(...a); if (r && isFn(r.then)) r.then(null, report); return r; } catch (e) { report(e); }
  }
  const qa = (p) => { try { if (PZ.config) PZ.config.qa(p); } catch (e) { /* QA is optional */ } };

  const ROWS_TEXT = { sound: ['Sound'], volume: ['Volume'], motion: ['Motion', 'Auto (follow device)', 'Reduce', 'Full'],
    colors: ['Colours', 'Standard', 'High contrast (colour-blind safe)'], timer: ['Show timer'], haptics: ['Haptics'],
    checking: ['Error checking', 'Off', 'Rule conflicts', 'Wrong answers'], coords: ['Coordinates', 'Before value', 'After value', 'Off'],
    edge: ['At the board edge', 'Say "edge"', 'Play a sound', 'Nothing'], story: ['Story', 'Full', 'Short', 'Off'],
    transfer: ['Transfer progress'], reset: ['Reset progress'] };
  for (const k in ROWS_TEXT) Object.freeze(ROWS_TEXT[k]);
  const TEXT = Object.freeze({ // text: {...} in init overrides any key; rows[name] = [row label, option labels...]
    toolbar: 'Game controls', ok: 'OK', cancel: 'Cancel', close: 'Close', help: 'How to play', controls: 'Controls',
    settings: 'Settings', solved: 'Solved!', revealed: 'Solution shown', code: 'Puzzle code',
    revealedText: 'The answer is on the board. Try another puzzle whenever you like.', copied: 'Copied',
    manual: 'Press Ctrl+C (or long-press) to copy', hapticsNote: 'Works on some Android phones.',
    copyCode: 'Copy save code', pasteCode: 'Paste save code', paste: 'Paste the save code here', load: 'Load',
    loaded: 'Progress loaded', badCode: "That code didn't work. Check that all of it was copied.",
    resetAsk: 'Reset all progress in this game? This cannot be undone.', reset: 'Reset',
    actions: Object.freeze({ undo: 'Undo', redo: 'Redo', hint: 'Hint', check: 'Check', restart: 'Restart', new: 'New puzzle',
      settings: 'Settings', help: 'Help', copy: 'Copy result', next: 'Next puzzle' }),
    rows: Object.freeze(ROWS_TEXT),
    moves: (n) => n + (n === 1 ? ' move' : ' moves'), hints: (n) => n + (n === 1 ? ' hint' : ' hints'), time: (t) => 'time ' + t,
    alt: (head, bits) => (head || 'Puzzle') + ': solved' + bits.map((b) => ', ' + b).join('') + '.',
  });
  const PATHS = { // 24x24 outlines stroked in currentColor, built with createElementNS: no icon font, no emoji
    undo: 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-4', redo: 'm15 14 5-5-5-5m5 5H9a5 5 0 0 0 0 10h4',
    restart: 'M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5', hint: 'M9 18h6m-5 3h4m1-7c.2-1 .7-1.7 1.5-2.5a6 6 0 1 0-9 0c.8.8 1.3 1.5 1.5 2.5',
    check: 'm20 6-11 11-5-5', new: 'M12 5v14M5 12h14', settings: 'M4 6h16M4 12h16M4 18h16M9 4v4m6 2v4m-8 2v4',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3m0 4h.01', close: 'M18 6 6 18M6 6l12 12',
    copy: 'M9 9h11v11H9zM5 15H4V4h11v1', next: 'M5 12h14m-6-6 6 6-6 6',
  };
  const ACTIONS = ['undo', 'redo', 'hint', 'check', 'restart', 'new', 'settings', 'help'];
  const ROWS = { sound: 0, volume: 0, motion: ['auto', 'reduce', 'full'], colors: ['standard', 'contrast'], timer: 0, haptics: 0,
    checking: ['off', 'rules', 'answer'], coords: ['before', 'after', 'none'], edge: ['speech', 'sound', 'none'], story: ['full', 'short', 'off'],
    transfer: 0, reset: 0 };

  // ---- pure: share text. Spoiler-free: the game passes counts, a progress curve and glyph indexes, and shareLeaks guards grids
  function clock(ms, long) { // the same output as PZ.feel.formatTime, so shell needs no feel
    const s = Number.isFinite(ms) && ms > 0 ? Math.floor(ms / 1000) : 0, h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60;
    if (long) return [[h, 'hour'], [m, 'minute'], [x, 'second']].filter(([n], i) => n || (i === 2 && !h && !m)).map(([n, w]) => n + ' ' + w + (n === 1 ? '' : 's')).join(' ');
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
  }
  const GLYPHS = { contrast: ['⬜', '\u{1F7E7}', '\u{1F7E6}', '⬛'], color: ['⬜', '\u{1F7E9}', '\u{1F7E8}', '⬛'] }, BARS = '▁▂▃▄▅▆▇█';
  const LEAK = 'the grid shows the solution. Fix: share the shape of the solve (time, moves, hints, curve), not the cells';
  function shareGrid(rows, { glyphs = 'contrast', solution } = {}) { // 'standard' (the colors pref value) means 'color'
    const g = Array.isArray(glyphs) ? glyphs.map(String) : glyphs === 'contrast' ? GLYPHS.contrast : glyphs === 'color' || glyphs === 'standard' ? GLYPHS.color : null;
    if (!g || !g.length) throw err('shareGrid', "glyphs must be 'color', 'contrast' or an array of strings", glyphs, RangeError);
    if (!Array.isArray(rows) || !rows.every(Array.isArray)) throw err('shareGrid', 'rows must be an array of arrays', rows);
    const out = rows.map((row) => row.map((i) => {
      if (!Number.isInteger(i) || i < 0 || i >= g.length) throw err('shareGrid', 'each cell must index glyphs', i, RangeError);
      return g[i];
    }).join('')).join('\n');
    if (solution != null && shareLeaks(rows, solution)) throw err('shareGrid', LEAK, 'a copy of the solution', RangeError);
    return out;
  }
  const cells = (x) => (typeof x === 'string' ? [...x.replace(/\n/g, '')] : Array.isArray(x) ? x.flatMap((r) => (typeof r === 'string' ? [...r] : Array.isArray(r) ? r : [r])) : []);
  function shareLeaks(grid, solution) { // compares cell by cell in reading order, so pass the grid and solution with one shape
    const g = cells(grid), s = cells(solution), by = new Map(), all = new Map(), add = (m, k) => m.set(k, (m.get(k) || 0) + 1), top = (m) => Math.max(0, ...m.values());
    if (!g.length || g.length !== s.length) return false;
    g.forEach((x, i) => { const k = String(s[i]); add(by.get(String(x)) || by.set(String(x), new Map()).get(String(x)), k); add(all, k); });
    let hit = 0;
    for (const m of by.values()) hit += top(m);
    const base = s.length - top(all); // cells a reader gets wrong by guessing the commonest value
    return base > 0 && (s.length - hit) * 10 <= base; // the glyphs explain 90% or more of what the guess gets wrong
  }
  function shareCurve(v, { width = 8 } = {}) { // the last sample of each time slice, scaled to the largest (or to 1)
    if (!Array.isArray(v) || !v.every(Number.isFinite)) throw err('shareCurve', 'values must be an array of finite numbers', v);
    if (!Number.isInteger(width) || width < 1 || width > 30) throw err('shareCurve', 'width must be an integer from 1 to 30', width, RangeError);
    const n = Math.min(width, v.length), hi = v.reduce((a, x) => Math.max(a, x), 1);
    return Array.from({ length: n }, (_, i) => BARS[Math.round(Math.max(0, v[Math.ceil((i + 1) * v.length / n) - 1]) / hi * 7)]).join('');
  }
  const TOKENS = ['title', 'number', 'time', 'moves', 'hints', 'curve', 'grid', 'link'];
  function shareText(o = {}) {
    if (!o || typeof o !== 'object') throw err('shareText', 'options must be an object', o);
    const ok = (n) => Number.isFinite(n) && n >= 0, str = (v) => (v == null ? '' : String(v));
    const v = { title: str(o.title), number: o.number == null ? '' : '#' + o.number, time: ok(o.time) ? clock(o.time) : '',
      moves: ok(o.moves) ? TEXT.moves(o.moves) : '', hints: o.hints > 0 ? TEXT.hints(o.hints) : '', link: str(o.link),
      curve: Array.isArray(o.curve) ? shareCurve(o.curve) : str(o.curve), grid: Array.isArray(o.grid) ? shareGrid(o.grid, { glyphs: o.glyphs }) : str(o.grid) };
    if (o.solution != null && v.grid && shareLeaks(Array.isArray(o.grid) ? o.grid : v.grid, o.solution)) { // owners see it in QA; viewers still share
      v.grid = ''; console.error('PZ.shell.shareText: ' + LEAK); try { PZ.config.qa().errors.push('PZ.shell.shareText: ' + LEAK); } catch (e) { /* no config */ }
    }
    const tpl = o.template == null ? '{title} {number} · {time} · {moves} · {hints}\n{curve}\n{grid}' : String(o.template); // {link} opts in to a URL
    const text = tpl.split('\n').map((line) => { // empty tokens drop their ' · ' separator, and their line if nothing is left
      let gap = false; // lines without an empty token stay exactly as written (a grid of custom glyphs may hold spaces)
      const sub = line.replace(/\{(\w*)\}/g, (m, k) => { if (!TOKENS.includes(k)) throw err('shareText', 'unknown template token', m); gap = gap || !v[k]; return v[k]; });
      const out = gap ? sub.split(' · ').map((s) => s.trim()).filter(Boolean).join(' · ') : sub;
      return out || !gap ? out : null;
    }).filter((l) => l !== null).join('\n');
    const bits = [v.time && TEXT.time(clock(o.time, true)), v.moves, v.hints].filter(Boolean);
    return { text, alt: TEXT.alt((v.title + ' ' + v.number).trim(), bits) }; // screen readers read every emoji aloud
  }

  // ---- CSS, injected once; game CSS is unlayered and always wins
  const V = (n, f) => 'var(--pz-' + n + ',' + f + ')';
  const INK = V('ink', 'CanvasText'), MUTED = V('ink-muted', 'CanvasText'), EDGE = V('edge', 'GrayText'), SURF = V('surface', 'Canvas');
  const CSS = '@layer pz{:root:not([data-pz-mode]){color-scheme:light dark}[data-theme=light]:not([data-pz-mode]){color-scheme:light}' +
    '[data-theme=dark]:not([data-pz-mode]){color-scheme:dark}html,body{height:100%}body{margin:0;background:' + V('bg', 'Canvas') +
    ';color:' + INK + ';font:16px/1.45 ' + V('font', 'system-ui,sans-serif') + '}' +
    '.pz-sr{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}' +
    '.pz-root{container:pz/inline-size;height:100%}.pz-shell{box-sizing:border-box;min-height:100%;max-width:1240px;margin:0 auto;display:grid;gap:8px;' +
    'padding:8px max(16px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));' +
    'grid-template:"head" auto "tools" auto "stage" minmax(0,1fr) "ctrl" auto "foot" auto/minmax(0,1fr)}' +
    '.pz-head{grid-area:head;display:flex;flex-wrap:wrap;align-items:baseline;gap:0 12px}.pz-head h1{flex:1;margin:0;font:700 1.25rem/1.3 ' +
    V('font-display', 'system-ui,sans-serif') + '}.pz-sub{order:3;flex-basis:100%;margin:0}.pz-sub,.pz-timer,.pz-foot,.pz-note,.pz-stats dt{color:' + MUTED +
    '}.pz-timer{font-variant-numeric:tabular-nums}.pz-tools{grid-area:tools;display:flex;flex-wrap:wrap;justify-content:center;gap:6px}' +
    '.pz-tools:empty,.pz-ctrl:empty{display:none}.pz-tools .pz-lbl{display:none}' +
    '.pz-stage{grid-area:stage;container-type:size;min-height:18rem;min-width:0;display:grid;place-items:center}.pz-stage>*{max-width:100%}' +
    '.pz-stage>[data-pz-board]{width:min(100%,calc(var(--pz-cols,9) * var(--pz-cell-max,64px)),calc(100cqb * var(--pz-cols,1) / var(--pz-rows,1)))}' +
    '.pz-ctrl{grid-area:ctrl;min-width:0}.pz-foot{grid-area:foot;font-size:.875rem}.pz-foot p{margin:0;min-height:1.45em}' +
    '@container pz (min-width:480px){.pz-tools .pz-lbl{display:inline}}@container pz (min-width:900px){.pz-shell{column-gap:24px;' +
    'grid-template:"head head" auto "stage tools" auto "stage ctrl" auto "stage foot" minmax(0,1fr)/minmax(0,1fr) minmax(16rem,22rem)}.pz-tools{justify-content:flex-start}}' +
    '.pz-btn{box-sizing:border-box;min-width:' + V('target', '44px') + ';min-height:' + V('target', '44px') + ';display:inline-flex;align-items:center;' +
    'justify-content:center;gap:6px;padding:0 12px;border:1px solid ' + EDGE + ';border-radius:' + V('radius-sm', '8px') + ';background:' + SURF +
    ';color:' + INK + ';font:inherit;font-weight:600;cursor:pointer;touch-action:manipulation}.pz-btn.is-primary{border:2px solid ' + V('primary', 'ButtonText') +
    ';background:' + V('primary', 'ButtonFace') + ';color:' + V('on-primary', 'ButtonText') + '}.pz-btn.is-danger{border:2px solid;color:' + V('bad', 'CanvasText') +
    '}.pz-btn[aria-disabled=true]{opacity:.45;cursor:default}.pz-icon{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:2;' +
    'stroke-linecap:round;stroke-linejoin:round}.pz-btn:focus-visible,.pz-dlg :is(input,textarea):focus-visible{outline:' + V('focus-w', '3px') +
    ' solid ' + V('focus', 'CanvasText') + ';outline-offset:2px}.pz-dlg{box-sizing:border-box;width:min(30rem,calc(100% - 32px));max-height:calc(100% - 32px);' +
    'overflow:auto;padding:20px;border:1px solid ' + EDGE + ';border-radius:' + V('radius', '14px') + ';background:' + SURF + ';color:' + INK +
    '}.pz-dlg::backdrop{background:rgb(0 0 0/.5)}.pz-dlg.is-fallback{position:fixed;inset:0;z-index:100;margin:auto;height:fit-content;' +
    'box-shadow:0 0 0 100vmax rgb(0 0 0/.5)}.pz-dlg h2{margin:0 0 12px;font-size:1.25rem}.pz-dlg h3{margin:16px 0 4px;font-size:1rem}' +
    '.pz-dlg :is(p,ul,dl,pre){margin:0 0 12px}.pz-acts{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:16px}' +
    '.pz-stats{display:flex;flex-wrap:wrap;gap:8px 24px}.pz-stats dt{font-size:.875rem}.pz-stats dd{margin:0;font:700 1.5rem/1.2 ' + V('font-num', 'system-ui') +
    ';font-variant-numeric:tabular-nums}.pz-share{font:inherit;line-height:1.2;white-space:pre-wrap}.pz-dlg fieldset{border:0;margin:0 0 8px;padding:0}' +
    '.pz-dlg legend{padding:0;font-weight:600}.pz-opt{display:flex;align-items:center;gap:12px;min-height:44px}.pz-opt.is-switch{justify-content:space-between;' +
    'font-weight:600}.pz-opt input{width:24px;height:24px;margin:0;flex:none;accent-color:' + V('primary', 'auto') + '}.pz-opt input[type=range]{flex:1}' +
    '.pz-note{margin:-4px 0 8px;font-size:.875rem}.pz-ta{box-sizing:border-box;width:100%;margin-top:4px;font:inherit;color:inherit;background:' +
    V('bg', 'Canvas') + '}.pz-err{color:' + V('bad', 'CanvasText') + '}.pz-toast{position:fixed;z-index:200;left:50%;bottom:max(16px,env(safe-area-inset-bottom));' +
    'transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:calc(100% - 32px);display:flex;align-items:center;gap:12px;min-height:44px;' +
    'padding:6px 8px 6px 16px;border-radius:' + V('radius-sm', '8px') + ';background:' + INK + ';color:' + V('bg', 'Canvas') + ';box-shadow:0 4px 16px rgb(0 0 0/.3)}' +
    '.pz-toast[data-tone=ok]{border-left:6px solid ' + V('ok', 'Canvas') + '}.pz-toast[data-tone=warn]{border-left:6px solid ' + V('warn', 'Canvas') + '}' +
    '.pz-toast .pz-btn{background:none;color:inherit;border-color:currentColor;outline-color:currentColor}@media (forced-colors:active){.pz-toast{border:2px solid}}}';

  // ---- DOM helpers (called only from init, so loading stays node-safe)
  const D = () => globalThis.document;
  let seq = 0;
  const uid = () => 'pz-s' + (++seq);
  function h(tag, attrs, ...kids) { // attributes and text nodes only: core never parses HTML
    const el = D().createElement(tag);
    for (const k in attrs) if (attrs[k] != null && attrs[k] !== false) el.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    el.append(...kids.filter((k) => k != null && k !== ''));
    return el;
  }
  function icon(name) {
    const s = D().createElementNS(SVG, 'svg'), p = D().createElementNS(SVG, 'path');
    for (const [k, v] of [['viewBox', '0 0 24 24'], ['class', 'pz-icon'], ['aria-hidden', 'true'], ['focusable', 'false']]) s.setAttribute(k, v);
    p.setAttribute('d', PATHS[name] || name);
    s.append(p);
    return s;
  }
  function btn(label, action, cls, ic) { // icon buttons keep their name in aria-label and title when the label is hidden
    const b = h('button', { type: 'button', class: 'pz-btn' + (cls ? ' ' + cls : ''), 'data-pz-action': action });
    if (ic) { b.append(icon(ic), h('span', { class: 'pz-lbl' }, label)); b.setAttribute('aria-label', label); b.title = label; } else b.textContent = label;
    return b;
  }
  const stack = []; // open dialogs, newest last. While one is modal the page behind is inert, so speech goes into it.
  const mounted = new WeakMap(); // root -> destroy() of the shell in it: a second init on that root replaces it cleanly

  function init(o = {}) {
    const doc = D();
    if (!doc || !doc.body) throw err('init', 'needs a document with a body', typeof doc);
    if (!PZ.input || !isFn(PZ.input.announce)) throw err('init', 'needs PZ.input (load input.js before shell.js)', PZ.input);
    const root = o.root == null || typeof o.root === 'string' ? doc.querySelector(o.root || '#pz-app') : o.root;
    if (!root || !isFn(root.append)) throw err('init', 'root must be an element or a selector that finds one', o.root);
    if (typeof o.title !== 'string' || !o.title) throw err('init', 'title must be a non-empty string', o.title);
    const on = o.on || {}, prefs = o.prefs || null, tx = o.text || {}, timer = o.timer || null;
    const T = Object.assign({}, TEXT, tx, { actions: Object.assign({}, TEXT.actions, tx.actions), rows: Object.assign({}, TEXT.rows, tx.rows) });
    if (prefs && !(isFn(prefs.get) && isFn(prefs.set) && isFn(prefs.subscribe))) throw err('init', 'prefs must come from PZ.state.prefs', prefs);
    if (timer && !isFn(timer.elapsed)) throw err('init', 'timer must come from PZ.feel.timer', timer);
    if (o.help != null && (typeof o.help !== 'object' || Array.isArray(o.help) || o.help.nodeType)) throw err('init', 'help must be { title, body, controls }', o.help);
    const pref = (k, d) => { try { return prefs ? prefs.get(k) : d; } catch (e) { return d; } };
    const tools = (o.toolbar || ['undo', 'redo', 'restart', 'settings', 'help']).map((t) => {
      if (typeof t === 'string') {
        if (!ACTIONS.includes(t)) throw err('init', 'unknown toolbar action', t, RangeError);
        if (['hint', 'check', 'new'].includes(t) && !isFn(on[t])) throw err('init', 'toolbar "' + t + '" needs on.' + t, on[t]);
        return { action: t, label: T.actions[t], icon: t };
      }
      if (!t || !/^[a-z][\w-]*$/i.test(t.action) || typeof t.label !== 'string' || !isFn(t.run)) throw err('init', 'a custom toolbar button needs {action, label, run}', t && t.action);
      return t;
    });
    const rows = (o.settings || ['sound', 'motion', 'colors', 'timer']).slice();
    const canBuzz = typeof navigator === 'object' && navigator && isFn(navigator.vibrate) && pref('haptics', null) !== null;
    if (canBuzz && !rows.some((r) => (r && r.name || r) === 'haptics')) { // after timer, else before transfer and reset, else last
      const end = rows.findIndex((r) => r === 'transfer' || r === 'reset');
      rows.splice(rows.indexOf('timer') + 1 || (end < 0 ? rows.length : end), 0, 'haptics');
    }
    for (const r of rows) {
      const name = typeof r === 'string' ? r : r && r.name;
      if (typeof r === 'string' ? !Object.keys(ROWS).includes(r) : !(r && typeof r.name === 'string' && typeof r.label === 'string')) throw err('init', 'unknown settings row', name, RangeError);
      if (r === 'transfer' && !(isFn(on.exportCode) && isFn(on.importCode))) throw err('init', 'the transfer row needs on.exportCode and on.importCode', on.exportCode);
      if (r === 'reset' && !isFn(on.reset)) throw err('init', 'the reset row needs on.reset', on.reset);
      if (prefs && r !== 'transfer' && r !== 'reset') prefs.get(name); // an unknown pref throws its TypeError now, not in a click
    }

    // ---- layout: header, toolbar, stage, controls, footer; one column, two from 900 px (container queries)
    if (mounted.has(root)) mounted.get(root)(); // init twice on one root: no leaked timer, key listener or subscriptions
    if (!doc.querySelector('style[data-pz-css="shell"]')) { const st = h('style', { 'data-pz-css': 'shell' }); st.textContent = CSS; (doc.head || doc.body).append(st); }
    const P = (tag, part, cls, a) => h(tag, Object.assign({ 'data-pz-part': part, class: cls }, a));
    const title = P('h1', 'title'), sub = h('p', { class: 'pz-sub' }), timerEl = P('span', 'timer', 'pz-timer', { role: 'timer' });
    const header = P('header', 'header', 'pz-head'), toolbar = P('div', 'toolbar', 'pz-tools', { role: 'group', 'aria-label': T.toolbar });
    const stage = P('main', 'stage', 'pz-stage'), controls = P('div', 'controls', 'pz-ctrl'), status = P('p', 'status'), save = P('p', 'save');
    header.append(title, timerEl, sub);
    const shellEl = h('div', { class: 'pz-shell' }, header, toolbar, stage, controls, h('footer', { class: 'pz-foot' }, status, save));
    root.classList.add('pz-root');
    root.replaceChildren(shellEl);
    const pressed = isFn(PZ.input.press) ? PZ.input.press(doc, { selector: '.pz-btn,[data-pz-press]' }) : null; // .is-down while held
    let hist = null, unHist = noop, unStore = noop, toastEl = null, toastT = 0, toastBack = null;
    for (const t of tools) {
      const b = btn(t.label, t.action, '', t.icon || (t.run ? null : t.action));
      b.addEventListener('click', () => {
        if (b.getAttribute('aria-disabled') === 'true') return; // disabled with aria-disabled, so focus is never dropped
        const a = t.action, H = hist;
        const fn = t.run || (a === 'settings' ? settings : a === 'help' ? help : on[a] || (H && isFn(H[a]) ? () => H[a]() : null));
        const m = call(fn);
        if (typeof m === 'string' && m) announce(m);
      });
      toolbar.append(b);
    }
    const showTimer = () => {
      timerEl.hidden = !timer || pref('timer', true) === false; // hidden only: the timer keeps running
      const t = timerEl.hidden ? '' : clock(call(() => timer.elapsed()));
      if (t && timerEl.textContent !== t) timerEl.textContent = t;
    };
    const tick = timer ? setInterval(showTimer, 500) : 0;
    const unPrefs = prefs ? prefs.subscribe((k) => { if (k === 'timer') showTimer(); }) : noop;
    const onKey = (e) => { // '?' opens help, except in text fields, in dialogs, or when the board already used the key
      const t = e.target || {};
      if (e.key !== '?' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || stack.length || t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      e.preventDefault(); help();
    };
    doc.addEventListener('keydown', onKey);

    // ---- lines and announcements
    function say(text, p = 'polite') {
      const top = stack[stack.length - 1], t = String(text);
      if (top) top.live.textContent = top.live.textContent === t ? t + NBSP : t; // a repeat must change the DOM to be read again
      else PZ.input.announce(t, p);
    }
    function setStatus(t) { status.textContent = t == null ? '' : String(t); }
    function announce(t, p) { say(t, p); setStatus(t); }
    function setTitle(t, s) { title.textContent = String(t); if (s !== undefined) { sub.textContent = s || ''; sub.hidden = !s; } }
    function setEnabled(action, yes) {
      for (const b of toolbar.children) if (b.getAttribute('data-pz-action') === action) yes ? b.removeAttribute('aria-disabled') : b.setAttribute('aria-disabled', 'true');
    }
    function bindHistory(H) { // undo, redo and restart follow the history; __qa.moves too
      if (H && !isFn(H.subscribe)) throw err('bindHistory', 'needs a PZ.state.history', H); // before the old binding ends
      unHist(); hist = H || null;
      if (!H) return noop;
      const f = () => { setEnabled('undo', H.canUndo); setEnabled('redo', H.canRedo); setEnabled('restart', H.state !== H.initial); qa({ moves: H.moves }); };
      const u = H.subscribe(f), off = () => { u(); if (hist === H) hist = null; if (unHist === off) unHist = noop; };
      f();
      return (unHist = off);
    }
    function bindStore(S) {
      if (S && !(isFn(S.text) && isFn(S.subscribe))) throw err('bindStore', 'needs a PZ.state.store', S);
      unStore();
      if (!S) return noop;
      const f = () => { const t = call(() => S.text()); save.textContent = typeof t === 'string' ? t : ''; };
      const u = S.subscribe((ev) => { if (ev === 'status') f(); }), off = () => { u(); if (unStore === off) unStore = noop; };
      f();
      return (unStore = off);
    }
    function hideToast() { // a toast button that had focus hands it back, so it never falls to <body>
      clearTimeout(toastT);
      const had = toastEl && toastEl.contains(doc.activeElement);
      if (toastEl) toastEl.remove();
      if (had && toastBack && toastBack.isConnected) toastBack.focus();
      toastEl = null;
    }
    function toast(text, { ms = 4000, tone = 'info', action } = {}) { // one at a time; never takes focus
      if (!['info', 'ok', 'warn'].includes(tone)) throw err('toast', "tone must be 'info', 'ok' or 'warn'", tone, RangeError);
      hideToast(); toastBack = doc.activeElement;
      const el = toastEl = h('div', { class: 'pz-toast', 'data-pz-part': 'toast', 'data-tone': tone }, h('span', {}, String(text)));
      if (action) { const b = btn(String(action.label), 'toast'); b.addEventListener('click', () => { hideToast(); call(action.run); }); el.append(b); }
      const top = stack[stack.length - 1];
      (top ? top.d : doc.body).append(el); // inside an open modal, or it would sit behind the backdrop
      say(text);
      const arm = () => { toastT = setTimeout(() => (el.contains(doc.activeElement) || el.matches(':hover') ? arm() : el === toastEl && hideToast()), ms); };
      arm();
    }

    // ---- dialogs: <dialog>.showModal(), else a role="dialog" box with a focus trap. Focus goes in and back to the opener.
    function modal(kind, head, fill, dismiss = null, dismissible = true) {
      return new Promise((resolve) => {
        const id = uid(), d = h('dialog', { class: 'pz-dlg', 'data-pz-dialog': kind, 'aria-labelledby': head ? id : null }), opener = doc.activeElement;
        const x = { d, body: h('div', {}), acts: h('div', { class: 'pz-acts' }), live: h('div', { class: 'pz-sr', role: 'status' }), off: [], done };
        if (head) d.append(h('h2', { id }, String(head)));
        d.append(x.body, x.acts, x.live);
        const first = fill(x), p = (!head || kind === 'ask') && x.body.querySelector('p'); // the message labels the dialog,
        if (p) d.setAttribute(head ? 'aria-describedby' : 'aria-labelledby', p.id = uid()); // or describes it under a title
        function done(v) {
          const i = stack.indexOf(x);
          if (i < 0) return;
          stack.splice(i, 1); x.off.forEach(call);
          try { if (d.open && isFn(d.close)) d.close(); } catch (e) { /* removed below anyway */ }
          d.remove();
          if (opener && opener.isConnected && isFn(opener.focus)) opener.focus();
          resolve(v === undefined ? null : v);
        }
        d.addEventListener('cancel', (e) => { e.preventDefault(); if (dismissible) done(dismiss); }); // Escape
        d.addEventListener('close', () => done(dismiss));
        doc.body.append(d); stack.push(x);
        let native = isFn(d.showModal);
        try { if (native) d.showModal(); } catch (e) { native = false; }
        if (!native) {
          for (const [k, v] of [['role', 'dialog'], ['aria-modal', 'true'], ['open', '']]) d.setAttribute(k, v);
          d.classList.add('is-fallback');
          d.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { e.preventDefault(); if (dismissible) done(dismiss); return; }
            const f = [...d.querySelectorAll('button,input,textarea,select,[href]')].filter((n) => !n.disabled), a = f[0], z = f[f.length - 1];
            if (e.key === 'Tab' && f.length && (doc.activeElement === (e.shiftKey ? a : z) || !f.includes(doc.activeElement))) { e.preventDefault(); (e.shiftKey ? z : a).focus(); }
          });
        }
        // focus() needs no user activation check: Chromium honours it in the frame, and a browser that refuses ignores it
        const f = first || x.acts.querySelector('button');
        if (f) { f.focus(); if (f.tagName === 'TEXTAREA') f.select(); }
        if (head && d.scrollTop > 0) { const t = d.firstChild; t.tabIndex = -1; t.focus(); } // long content: start at the top (APG)
      });
    }
    function fillBody(el, body) {
      if (body != null && typeof body === 'object' && body.nodeType > 0) el.append(body); // a Node
      else if (body != null) for (const s of [].concat(body)) el.append(h('p', {}, String(s)));
    }
    const closeBtn = (x, v = null, label = T.close, cls = 'is-primary') => {
      const b = btn(label, 'close', cls); b.addEventListener('click', () => x.done(v)); x.acts.append(b); return b;
    };
    function choose({ title, body, actions, dismissible = true } = {}, kind = 'custom', focus) {
      const acts = actions && actions.length ? actions : [{ label: T.close, value: null }];
      if (!Array.isArray(acts) || acts.some((a) => !a || typeof a.label !== 'string')) throw err('dialog', 'actions must be [{label, value}]', actions);
      return modal(kind, title, (x) => {
        fillBody(x.body, body);
        const bs = acts.map((a) => {
          const b = btn(a.label, null, a.danger ? 'is-danger' : a.primary ? 'is-primary' : '');
          b.addEventListener('click', () => x.done('value' in a ? a.value : a.label));
          x.acts.append(b);
          return b;
        });
        return bs[focus != null ? focus : Math.max(0, acts.findIndex((a) => a.primary && !a.danger))];
      }, null, dismissible);
    }
    const dialog = (opts) => choose(opts);
    function ask(text, { title, ok = T.ok, cancel = T.cancel, danger = false } = {}) { // focus starts on the safe choice
      return choose({ title, body: String(text), actions: [{ label: cancel, value: false }, { label: ok, value: true, primary: !danger, danger }] },
        'ask', danger ? 0 : 1).then((v) => v === true);
    }
    function help() {
      const o2 = o.help || {};
      return modal('help', o2.title || T.help, (x) => {
        fillBody(x.body, o2.body);
        if (o2.controls !== false) {
          const lines = PZ.input.helpText(o2.controls && typeof o2.controls === 'object' ? o2.controls : {});
          x.body.append(h('h3', {}, T.controls), h('ul', {}, ...lines.map((l) => h('li', {}, l))));
        }
        return closeBtn(x);
      });
    }

    // ---- settings: every row writes prefs at once and follows changes made elsewhere; no theme switch (the platform owns it)
    function settings() {
      return modal('settings', T.settings, (x) => {
        const sync = [], resync = () => sync.forEach((f) => f());
        const put = (k, v) => { if (!prefs.set(k, v)) resync(); if (k === 'haptics' && v && PZ.feel) call(PZ.feel.haptic, 20); };
        for (const r of rows) {
          const name = r.name || r, own = typeof r === 'object', L = own ? [r.label].concat((r.options || []).map((p) => p.label)) : [].concat(T.rows[name] || name);
          const vals = own ? r.options && r.options.map((p) => p.value) : ROWS[name], note = own ? r.help : name === 'haptics' && T.hapticsNote;
          const nid = note ? uid() : null;
          let el;
          if (name === 'transfer') {
            const c = btn(T.copyCode, 'copy-code', ''), p = btn(T.pasteCode, 'paste-code', '');
            c.addEventListener('click', () => { const code = call(on.exportCode); if (typeof code === 'string') copy(code, { button: c }); });
            p.addEventListener('click', paste);
            el = h('fieldset', {}, h('legend', {}, L[0]), h('div', { class: 'pz-acts' }, c, p));
          } else if (name === 'reset') {
            el = btn(L[0], 'reset', 'is-danger');
            el.addEventListener('click', () => ask(T.resetAsk, { title: L[0], ok: T.reset, danger: true }).then((yes) => { if (yes) { x.done(null); call(on.reset); } }));
          } else if (!prefs) continue;
          else if (vals) {
            el = h('fieldset', { 'aria-describedby': nid }, h('legend', {}, L[0]));
            const group = uid();
            vals.forEach((v, i) => {
              const inp = h('input', { type: 'radio', name: group, value: String(v) });
              inp.addEventListener('change', () => { if (inp.checked) put(name, v); });
              sync.push(() => { inp.checked = pref(name) === v; });
              el.append(h('label', { class: 'pz-opt' }, inp, L[i + 1] == null ? String(v) : L[i + 1]));
            });
          } else {
            const range = name === 'volume', inp = h('input', range ? { type: 'range', min: 0, max: 100, step: 5 } : { type: 'checkbox', role: 'switch' });
            if (nid) inp.setAttribute('aria-describedby', nid);
            inp.addEventListener(range ? 'input' : 'change', () => put(name, range ? inp.value / 100 : inp.checked));
            sync.push(() => { if (range) inp.value = Math.round(pref(name, 0) * 100); else inp.checked = !!pref(name); });
            el = h('label', { class: 'pz-opt is-switch' }, L[0], inp);
          }
          x.body.append(el);
          if (note) x.body.append(h('p', { class: 'pz-note', id: nid }, String(note)));
        }
        resync();
        if (prefs) x.off.push(prefs.subscribe(resync));
        closeBtn(x);
        return x.body.querySelector('input,button');
      });
    }
    function paste() {
      return modal('custom', T.pasteCode, (x) => {
        const id = uid(), bad = h('p', { class: 'pz-err', id: uid() }); // the error message describes the textarea
        const ta = h('textarea', { id, rows: 4, class: 'pz-ta', spellcheck: 'false', autocomplete: 'off', 'aria-describedby': bad.id });
        const load = btn(T.load, 'load', 'is-primary');
        load.addEventListener('click', () => {
          const r = call(on.importCode, ta.value.trim()); // true, or a message (string) saying why not
          if (r === true) { x.done(true); toast(T.loaded, { tone: 'ok' }); } else { bad.textContent = typeof r === 'string' && r ? r : T.badCode; say(bad.textContent); }
        });
        x.body.append(h('label', { for: id }, T.paste), ta, bad);
        closeBtn(x, false, T.cancel, '');
        x.acts.append(load);
        return ta;
      });
    }

    // ---- win panel and copy
    function win(w = {}) {
      const rev = !!w.revealed, sh = rev || w.share == null ? null : typeof w.share === 'string' ? { text: w.share } : w.share;
      if (w.stats != null && !(Array.isArray(w.stats) && w.stats.every((s) => s && typeof s === 'object'))) throw err('win', 'stats must be an array of { label, value }', w.stats);
      if (w.next && !isFn(w.next.run)) throw err('win', 'next.run must be a function', w.next.run);
      if (sh && (typeof sh !== 'object' || sh.text == null)) throw err('win', 'share must be a string or shareText()\'s { text, alt }', sh);
      qa({ state: 'solved' });
      return modal('win', w.title || (rev ? T.revealed : T.solved), (x) => {
        if (rev) x.body.append(h('p', {}, T.revealedText)); // a plain summary: no share, no celebration
        if (w.stats && w.stats.length) x.body.append(h('dl', { class: 'pz-stats' }, ...w.stats.map((s) => h('div', {}, h('dt', {}, String(s.label)), h('dd', {}, String(s.value))))));
        if (w.code) x.body.append(h('p', {}, T.code + ': ', h('strong', {}, String(w.code))));
        if (sh) x.body.append(h('pre', { class: 'pz-share', 'aria-hidden': 'true' }, String(sh.text)), h('p', { class: 'pz-sr' }, String(sh.alt || sh.text)));
        let first = closeBtn(x, 'close', T.close, '');
        if (sh) {
          const b = first = btn(T.actions.copy, 'copy', '', 'copy'), t = String(sh.text), link = w.link ? String(w.link) : '';
          b.addEventListener('click', () => copy(link && !t.includes(link) ? t + '\n' + link : t, { button: b }));
          x.acts.append(b);
        }
        if (w.next) { first = closeBtn(x, 'next', String(w.next.label || T.actions.next)); first.setAttribute('data-pz-action', 'next'); }
        return first;
      }, 'close').then((v) => { // the next puzzle is not solved: QA sees 'playing' before next.run builds it
        if (v === 'next' && w.next) { qa({ state: 'playing' }); call(w.next.run); }
        return v;
      });
    }
    function copy(text, { button } = {}) { // call it from the click: writeText needs the user activation
      const s = String(text);
      let p;
      try { p = Promise.resolve(navigator.clipboard.writeText(s)); } catch (e) { p = Promise.reject(e); }
      return p.then(() => 'clipboard', () => 'manual').then((how) => {
        if (how === 'manual') manual(s, button); // focus moves to the selected text, whose label says what to press
        else {
          say(T.copied);
          if (button) {
            const l = button.querySelector('.pz-lbl') || button, a = button.getAttribute('aria-label'), old = button.dataset.pzText || (button.dataset.pzText = l.textContent);
            l.textContent = T.copied; if (a) button.setAttribute('aria-label', T.copied);
            setTimeout(() => { l.textContent = old; if (a) button.setAttribute('aria-label', old); delete button.dataset.pzText; }, 2000);
          }
        }
        return how;
      });
    }
    function manual(s, button) { // a read-only textarea with the text selected: under the dialog's buttons, else in a dialog
      const box = () => { const id = uid(); return h('div', { class: 'pz-copy' }, h('label', { for: id }, T.manual), h('textarea', { id, readonly: true, rows: 4, class: 'pz-ta' })); };
      const at = button && button.isConnected && button.closest('.pz-acts');
      if (!at) return modal('custom', T.actions.copy, (x) => { const w = box(); x.body.append(w); closeBtn(x); const ta = w.lastChild; ta.value = s; return ta; });
      let w = at.nextElementSibling;
      if (!w || !w.classList.contains('pz-copy')) { w = box(); at.after(w); }
      const ta = w.lastChild;
      ta.value = s; ta.focus(); ta.select();
    }
    function destroy() {
      clearInterval(tick); unHist(); unStore(); unPrefs(); hideToast(); doc.removeEventListener('keydown', onKey); if (pressed) pressed.destroy();
      if (mounted.get(root) === destroy) mounted.delete(root);
      stack.slice().forEach((x) => x.done(null));
      shellEl.remove(); root.classList.remove('pz-root');
    }

    setTitle(o.title, o.subtitle || '');
    showTimer();
    if (o.store) bindStore(o.store);
    mounted.set(root, destroy);
    const els = Object.freeze({ root, header, title, timer: timerEl, toolbar, stage, controls, status, save });
    return Object.freeze({ els, setTitle, setEnabled, bindHistory, bindStore, setStatus, announce, toast, ask, dialog, help, settings, win, copy, destroy });
  }

  PZ.shell = Object.freeze({ version: '0.2.0-pre', init, shareText, shareGrid, shareCurve, shareLeaks, ICONS: Object.freeze(Object.keys(PATHS)), TEXT });
})(globalThis.PZ = globalThis.PZ || {});
