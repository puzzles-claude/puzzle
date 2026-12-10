/* PZ.shell: the house frame, "Light as material": a band (mark, Contents, kicker, title, hook) the board overlaps,
 * the light meter, caption, tools, a side column from 1180 px, dialogs (never alert/confirm), the result card, copy
 * and share text. Contract: core/API.md §3.7.
 * API
 *   init({root='#pz-app', title, subtitle, hook, prefs, toolbar, settings, help: {title, body, controls, example, caption},
 *     menu, colophon, art, on: {undo redo hint check restart new mark reset exportCode importCode}, store, timer, text}) -> Shell
 *   Shell: els {root header title hook timer stage lede meter toolbar controls side status save}, setTitle(t, sub),
 *     setHook(t), setMeter(p, text, spoken), setEnabled(action, on), bindHistory(h), bindStore(s), setStatus(t),
 *     announce(t, priority), toast(t, {ms, tone}) (in the caption line), ask(t, {title, ok, cancel, danger}) -> Promise<bool>,
 *     dialog({title, body, actions, dismissible, sheet}), help(), settings(), menu(items?), win({title, kicker, line, body,
 *     stats, share, curve, link, code, next, revealed}) -> Promise<'next'|'close'>, copy(text, {button}), destroy()
 *   menu items: {label, note, run, off} or a heading; toolbar 'mark' is the Mark toggle (on.mark(pressed));
 *   html .pz-root[data-pz-density] full|compact|min from the room the board has
 *   pure: shareText({title, number, time, moves, hints, curve, link, template}) -> {text, alt, curve} (never the board);
 *     shareCurve(values, {width = 10}) -> '▁▃▅█'; ICONS, TEXT
 * Needs PZ.input. The 'story' settings row shows only with PZ.story (the optional pz-story block).
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design-system/direction-c2/DESIGN.md §4-§13 and showcase.html (the frame, card, Contents);
 *   jury-2/VERDICT.md (fixes owed, grafts); research/design/game-feel-and-ux.md §12, §15 (shareText);
 *   research/platform/probe-runtime.md (clipboard, dialogs, focus without user activation)
 */
(function (PZ) {
  'use strict';
  if (PZ.shell) { console.warn('PZ.shell loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, E = TypeError) => new E('PZ.shell.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const isFn = (f) => typeof f === 'function', noop = () => {}, NBSP = ' ', SVG = 'http://www.w3.org/2000/svg';
  const report = (e) => { console.error('PZ.shell: a game callback threw', e); try { PZ.config.qa().errors.push(String(e && e.message || e)); } catch (x) { /* no config */ } };
  function call(fn, ...a) { // game callbacks never break the shell; a rejected promise is reported too
    if (!isFn(fn)) return undefined;
    try { const r = fn(...a); if (r && isFn(r.then)) r.then(null, report); return r; } catch (e) { report(e); }
  }
  const qa = (p) => { try { if (PZ.config) PZ.config.qa(p); } catch (e) { /* QA is optional */ } };
  const still = () => { try { return PZ.feel.reduced(); } catch (e) { return true; } };

  const ROWS_TEXT = { sound: ['Sound'], motion: ['Motion', 'Auto (follow device)', 'Reduce', 'Full'],
    colors: ['Colours', 'Standard', 'High contrast (colour-blind safe)'], timer: ['Show timer'], haptics: ['Haptics'],
    checking: ['Error checking', 'Off', 'Rule conflicts', 'Wrong answers'], coords: ['Coordinates', 'Before value', 'After value', 'Off'],
    edge: ['At the board edge', 'Say "edge"', 'Play a sound', 'Nothing'], story: ['Story', 'Full', 'Short', 'Off'],
    transfer: ['Transfer progress'], reset: ['Reset progress'] };
  for (const k in ROWS_TEXT) Object.freeze(ROWS_TEXT[k]);
  const TEXT = Object.freeze({ // text: {...} in init overrides any key; rows[name] = [row label, option labels...]
    toolbar: 'Game controls', ok: 'OK', cancel: 'Cancel', close: 'Close', help: 'How to play', controls: 'Controls',
    settings: 'Settings', contents: 'Contents', solved: 'Solved!', revealed: 'Solution shown', code: 'Puzzle code',
    revealedText: 'The answer is on the board. Try another puzzle whenever you like.', copied: 'Copied',
    manual: 'Press Ctrl+C (or long-press) to copy', hapticsNote: 'Works on some Android phones.',
    copyCode: 'Copy save code', pasteCode: 'Paste save code', paste: 'Paste the save code here', load: 'Load',
    loaded: 'Progress loaded', badCode: "That code didn't work. Check that all of it was copied.",
    resetAsk: 'Reset all progress in this game? This cannot be undone.', reset: 'Reset', example: 'For example',
    actions: Object.freeze({ undo: 'Undo', redo: 'Redo', hint: 'Hint', check: 'Check', restart: 'Restart', new: 'New puzzle',
      mark: 'Mark', settings: 'Settings', help: 'Help', copy: 'Copy result', next: 'Next puzzle' }),
    rows: Object.freeze(ROWS_TEXT),
    moves: (n) => n + (n === 1 ? ' move' : ' moves'), hints: (n) => n + (n === 1 ? ' hint' : ' hints'), time: (t) => 'time ' + t,
    alt: (head, bits) => (head || 'Puzzle') + ': solved' + bits.map((b) => ', ' + b).join('') + '.',
  });
  const PATHS = { // 24x24 outlines stroked in currentColor, built with createElementNS: no icon font, no emoji
    undo: 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-4', redo: 'm15 14 5-5-5-5m5 5H9a5 5 0 0 0 0 10h4',
    restart: 'M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5', hint: 'M9 18h6m-5 3h4m1-7c.2-1 .7-1.7 1.5-2.5a6 6 0 1 0-9 0c.8.8 1.3 1.5 1.5 2.5',
    check: 'm20 6-11 11-5-5', new: 'M12 5v14M5 12h14', settings: 'M4 6h16M4 12h16M4 18h16M9 4v4m6 2v4m-8 2v4',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3m0 4h.01', close: 'M18 6 6 18M6 6l12 12',
    copy: 'M9 9h11v11H9zM5 15H4V4h11v1', next: 'M5 12h14m-6-6 6 6-6 6', menu: 'M4 7h16M4 12h16M4 17h10', mark: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  };
  const ACTIONS = ['undo', 'redo', 'hint', 'check', 'restart', 'new', 'mark', 'settings', 'help'];
  const ROWS = { sound: 0, motion: ['auto', 'reduce', 'full'], colors: ['standard', 'contrast'], timer: 0, haptics: 0,
    checking: ['off', 'rules', 'answer'], coords: ['before', 'after', 'none'], edge: ['speech', 'sound', 'none'], story: ['full', 'short', 'off'],
    transfer: 0, reset: 0 };

  // ---- pure: share text. The shape of the solve (time, moves, hints, a light curve of progress), never its cells
  function clock(ms, long) { // the same output as PZ.feel.formatTime, so shell needs no feel
    const s = Number.isFinite(ms) && ms > 0 ? Math.floor(ms / 1000) : 0, h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60;
    if (long) return [[h, 'hour'], [m, 'minute'], [x, 'second']].filter(([n], i) => n || (i === 2 && !h && !m)).map(([n, w]) => n + ' ' + w + (n === 1 ? '' : 's')).join(' ');
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
  }
  const BARS = '▁▂▃▄▅▆▇█';
  function samples(v, width) { // the last sample of each time slice, scaled to the largest (or to 1)
    if (!Array.isArray(v) || !v.every(Number.isFinite)) throw err('shareCurve', 'values must be an array of finite numbers', v);
    if (!Number.isInteger(width) || width < 1 || width > 30) throw err('shareCurve', 'width must be an integer from 1 to 30', width, RangeError);
    const n = Math.min(width, v.length), hi = v.reduce((a, x) => Math.max(a, x), 1);
    return Array.from({ length: n }, (_, i) => Math.max(0, v[Math.ceil((i + 1) * v.length / n) - 1]) / hi);
  }
  const shareCurve = (v, { width = 10 } = {}) => samples(v, width).map((x) => BARS[Math.round(x * 7)]).join('');
  const TOKENS = ['title', 'number', 'time', 'moves', 'hints', 'curve', 'link'];
  function shareText(o = {}) {
    if (!o || typeof o !== 'object') throw err('shareText', 'options must be an object', o);
    if (o.grid != null) throw err('shareText', 'shares no grid since core 0.2 (the light curve shows the solve, never the board)', 'grid');
    const ok = (n) => Number.isFinite(n) && n >= 0, str = (v) => (v == null ? '' : String(v)), cv = Array.isArray(o.curve) ? o.curve : null;
    const v = { title: str(o.title), number: o.number == null ? '' : '#' + o.number, time: ok(o.time) ? clock(o.time) : '',
      moves: ok(o.moves) ? TEXT.moves(o.moves) : '', hints: o.hints > 0 ? TEXT.hints(o.hints) : '', link: str(o.link),
      curve: cv ? shareCurve(cv) : str(o.curve) };
    const tpl = o.template == null ? '{title} {number} · {time} · {moves} · {hints}\n{curve}' : String(o.template); // {link} opts in to a URL
    const text = tpl.split('\n').map((line) => { // empty tokens drop their ' · ' separator, and their line if nothing is left
      let gap = false; // lines without an empty token stay exactly as written
      const sub = line.replace(/\{(\w*)\}/g, (m, k) => { if (!TOKENS.includes(k)) throw err('shareText', 'unknown template token', m); gap = gap || !v[k]; return v[k]; });
      const out = gap ? sub.split(' · ').map((s) => s.trim()).filter(Boolean).join(' · ') : sub;
      return out || !gap ? out : null;
    }).filter((l) => l !== null).join('\n');
    const bits = [v.time && TEXT.time(clock(o.time, true)), v.moves, v.hints].filter(Boolean);
    return { text, alt: TEXT.alt((v.title + ' ' + v.number).trim(), bits), curve: cv ? samples(cv, 10) : [] }; // screen readers read every bar aloud
  }

  // ---- CSS through PZ.input.style ($name is var(--pz-name, a system colour)); game CSS is unlayered and always wins
  const W = '.pz-dlg[data-pz-dialog=win]', SH = '.pz-dlg:is([data-pz-dialog=win],.is-sheet)', R = '.pz-root[data-pz-density=';
  const CSS = ':root:not([data-pz-mode]){color-scheme:light dark}html,body{background:$bg;color:$ink}body{margin:0;font:16px/1.45 var(--pz-font,system-ui)}' +
    '.pz-root{container:pz/inline-size;min-height:100%;--pz-lap:52px;--pz-chrome:370px}.pz-shell{box-sizing:border-box;min-height:100%;max-width:1240px;' +
    'margin:0 auto;display:grid;align-content:start;padding:0 16px 8px;grid-template:"band" "stage" "lede" "meter" "cap" "tools" "ctrl" "side" "foot"/minmax(0,1fr)}' +
    '.pz-l,.pz-r{display:contents}' +
    // the band: full bleed; the board overlaps its foot by --pz-lap; .pz-art holds a world's motif
    '.pz-band{grid-area:band;position:relative;z-index:0;isolation:isolate;margin:0 -16px;padding:6px 16px calc(var(--pz-lap,52px) + 16px);background:$band;' +
    'color:$on-band;text-align:center;box-shadow:0 0 0 100vmax $band;clip-path:inset(0 -100vmax)}.pz-art{position:absolute;inset:0;z-index:-1;overflow:hidden;' +
    'pointer-events:none;color:$art}.pz-mast{display:flex;align-items:center;justify-content:space-between;min-height:44px}.pz-mark{display:flex;gap:7px;' +
    'align-items:center;font-weight:700;font-size:15px}.pz-head{display:flex;flex-direction:column;align-items:center}.pz-head h1{margin:0;max-width:16ch;' +
    'font:800 clamp(40px,11.5vw,84px)/.92 var(--pz-font-display,system-ui);font-stretch:72%;text-transform:uppercase;text-wrap:balance}.pz-sub{order:-1;margin:0 0 4px;' +
    'font-size:13px;font-weight:600;letter-spacing:.12em;text-transform:uppercase}.pz-sub,.pz-hook{color:$on-band-2}.pz-hook{margin:8px auto 0;max-width:30ch;' +
    'font:italic 17px/1.35 var(--pz-font-voice,serif)}.pz-band .pz-btn{color:inherit;border-color:transparent;background:none;outline-color:$on-band}' +
    '.pz-stage{grid-area:stage;container-type:inline-size;min-width:0;margin-top:calc(-1 * var(--pz-lap,52px));position:relative;z-index:1}' +
    '.pz-grid{--pz-fit:clamp(44px,calc((100svh - var(--pz-chrome,370px)) / var(--pz-rows,5)),76px)}.pz-lede{grid-area:lede}' +
    // the meter (light, not a score), the caption (status and toasts), tools, controls, the side column
    '.pz-meter{grid-area:meter;display:flex;align-items:center;justify-content:center;gap:12px;width:min(100%,34rem);margin:14px auto 0}' +
    '.pz-scale{flex:1;position:relative;height:10px;border-radius:5px;background:$well;overflow:hidden}.pz-scale::after{content:"";position:absolute;inset:0;' +
    'background:repeating-linear-gradient(90deg,#0000 0 calc(10% - 1px),$tick 0 10%)}.pz-scale>i{position:absolute;inset:0;background:$accent;transform-origin:0;' +
    'transform:scaleX(var(--pz-m,0));transition:transform .45s var(--pz-ease,ease)}.pz-meter:not(.is-on) .pz-scale,.pz-root :is(.pz-lede,.pz-side,.pz-tools,.pz-ctrl,.pz-hook,.pz-sub):empty{display:none}' +
    '.pz-read{margin:0;font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}.pz-timer{margin-left:10px;color:$ink-muted}' +
    '.pz-cap{grid-area:cap;display:flex;align-items:center;justify-content:center;min-height:48px;margin:6px auto 0;max-width:34rem;text-align:center;font-size:15px}' +
    '.pz-cap [hidden]{display:none}.pz-cap p{margin:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.pz-tools{grid-area:tools;display:flex;flex-wrap:wrap;' +
    'justify-content:center;gap:6px;margin-top:6px}.pz-lbl{display:none}.pz-ctrl{grid-area:ctrl;min-width:0}.pz-side{grid-area:side;margin-top:20px}' +
    '.pz-foot{grid-area:foot;margin:20px 0 8px;text-align:center;font-size:14px;color:$ink-muted}.pz-foot p{margin:0}@container pz (min-width:480px){.pz-lbl{display:inline}}' +
    // buttons: the keycap travel is .is-down (PZ.input.press), the spring brings it back
    '.pz-btn{box-sizing:border-box;min-width:var(--pz-target,44px);min-height:48px;display:inline-flex;align-items:center;justify-content:center;gap:6px;' +
    'padding:0 12px;border:1px solid $line;border-radius:12px;background:$surface;color:$ink;font:inherit;font-weight:650;cursor:pointer;touch-action:manipulation;' +
    'transition:transform .42s var(--pz-spring,ease)}.pz-btn.is-primary{border:0;background:$band;color:$on-band}.pz-btn.is-danger{border:2px solid;color:$bad}' +
    '.pz-btn[aria-pressed=true]{background:$ink;color:$bg}.pz-btn[aria-disabled=true]{opacity:.45;cursor:default}.pz-ico{padding:0}.pz-icon{width:24px;height:24px;' +
    'fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.pz-btn:focus-visible,.pz-dlg :focus-visible{outline:3px solid $focus;outline-offset:2px}' +
    // dialogs: one 150 ms entry (opacity and an 8 px rise) on the box only; a closing box fades as a still copy (a crossfade)
    '.pz-dlg{box-sizing:border-box;width:min(30rem,calc(100% - 32px));max-height:calc(100% - 32px);overflow:auto;padding:22px;border:0;border-radius:18px;' +
    'background:$surface;color:$ink;box-shadow:0 24px 60px -20px #0008;animation:pz-in .15s var(--pz-ease,ease)}@keyframes pz-in{from{opacity:0;transform:translateY(8px)}}' +
    '.pz-dlg::backdrop{background:#0a080e6b}.pz-dlg.is-fallback{position:fixed;inset:0;z-index:100;margin:auto;height:fit-content}.pz-ghost{position:fixed;margin:0;animation:none}' +
    '.pz-dlg h2{margin:0 0 12px;font:800 24px/1.15 var(--pz-font-display,system-ui);font-stretch:80%}.pz-dlg :is(p,ul,dl,figure,fieldset){margin:0 0 12px}' +
    '.pz-acts{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}.pz-dlg>.pz-acts{position:sticky;bottom:-22px;margin:16px -22px -22px;padding:10px 22px 22px;background:$surface}' +
    '.pz-stats{display:flex;flex-wrap:wrap;gap:6px 22px}.pz-stats dd{margin:0;font:800 22px/1.1 var(--pz-font-num,system-ui);font-variant-numeric:tabular-nums}' +
    '.pz-share{display:none}.pz-dlg fieldset{border:0;padding:0}.pz-dlg legend{padding:0;font-weight:600}.pz-opt{display:flex;align-items:center;gap:12px;min-height:44px}' +
    '.pz-opt.is-switch{justify-content:space-between;font-weight:600}.pz-opt input{width:24px;height:24px;margin:0;accent-color:$band}' +
    '.pz-ta{box-sizing:border-box;width:100%;font:inherit;color:inherit;background:$bg}.pz-err{color:$bad}' +
    // the Contents (a table of contents with dotted leaders), its colophon, and the card's kicker, line and light curve
    '.pz-toc{list-style:none;padding:0}.pz-toc button{display:flex;align-items:baseline;gap:8px;width:100%;min-height:48px;padding:0;border:0;background:none;' +
    'color:inherit;font:500 17px var(--pz-font,system-ui);text-align:left;cursor:pointer}.pz-toc button::after{content:"";order:2;flex:1;border-bottom:2px dotted $line}' +
    '.pz-toc small{order:3;font-size:14px}.pz-toc [aria-disabled],.pz-toc small,.pz-colo,.pz-kick,.pz-note,.pz-stats dt{color:$ink-muted}.pz-colo{padding-top:10px;' +
    'border-top:1px solid $line;font-size:13px}.pz-kick{margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}' +
    '.pz-line{font:italic 17px/1.4 var(--pz-font-voice,serif)}.pz-curve{display:block;width:100%;height:auto;margin:0 0 10px;border-radius:12px}' +
    '.pz-example{display:flex;gap:14px;align-items:center}.pz-example>:first-child{flex:none;width:96px}' +
    // phones: the card is a bottom sheet with no veil, so the solved board stays in view; wide: a side panel
    '@media (max-width:1179px){' + SH + '{width:100%;max-width:34rem;margin:auto auto 0;border-radius:20px 20px 0 0;padding:16px 18px;max-height:min(46svh,330px)}' +
    SH + '::backdrop{background:none}' + SH + '>.pz-acts{margin:10px -18px -16px;padding:8px 18px 14px;bottom:-16px}' + W + ' .pz-curve{max-height:56px}}' +
    '@container pz (min-width:1180px){.pz-shell{column-gap:40px;grid-template:"band band band" "l stage r"/minmax(0,1fr) minmax(20rem,38rem) minmax(0,1fr)}' +
    '.pz-l,.pz-r{display:flex;flex-direction:column;gap:12px;padding-top:18px;min-width:0}.pz-l{grid-area:l}.pz-r{grid-area:r}.pz-r>*{margin:0;justify-content:flex-start;text-align:left}}' +
    '@media (min-width:1180px){.pz-grid{--pz-fit:clamp(56px,calc((100svh - 250px) / var(--pz-rows,5)),88px)}' + W + '{margin:auto max(16px,50vw - 604px) auto auto;width:370px}' + W + '::backdrop{background:#0a080e1f}}' +
    // density (C8), chosen on every resize: compact and min give the board the height
    R + 'compact]{--pz-lap:44px}' + R + 'compact] h1{font-size:clamp(34px,10vw,56px)}' + R + 'min]{--pz-lap:36px;--pz-chrome:330px}' + R + 'min] .pz-band{padding-top:0}' +
    R + 'min] h1{font-size:clamp(28px,8.5vw,40px)}' + R + 'min] :is(.pz-sub,.pz-hook){display:none}' +
    '[data-pz-motion=reduce] *{transition-duration:0s!important;animation:none!important}' +
    '@media (forced-colors:active){.pz-band{border-bottom:1px solid}.pz-art{display:none}.pz-scale{border:1px solid}.pz-scale>i,.pz-btn[aria-pressed=true]{forced-color-adjust:none;background:Highlight;color:HighlightText}}';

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
  function svg(box, cls, parts) { // parts: [tag, {attr: value}] built with createElementNS
    const s = D().createElementNS(SVG, 'svg');
    for (const [k, v] of [['viewBox', box], ['class', cls], ['aria-hidden', 'true'], ['focusable', 'false']]) s.setAttribute(k, v);
    for (const [t, a] of parts) { const e = D().createElementNS(SVG, t); for (const k in a) e.setAttribute(k, a[k]); s.append(e); }
    return s;
  }
  const icon = (name) => svg('0 0 24 24', 'pz-icon', [['path', { d: PATHS[name] || name }]]);
  function curveSvg(c) { // the light curve on the band colour: the solve's shape, never its cells
    const d = 'M' + [0].concat(c).map((v, k) => k * (300 / Math.max(1, c.length)) + ' ' + (58 - v * 46).toFixed(1)).join('L');
    return svg('0 0 300 64', 'pz-curve', [['rect', { width: 300, height: 64, style: 'fill:var(--pz-band,CanvasText)' }],
      ['path', { d: d + 'L300 64L0 64Z', style: 'fill:var(--pz-art,GrayText);opacity:.5' }],
      ['path', { d, style: 'fill:none;stroke:var(--pz-on-band,Canvas);stroke-width:2.5;stroke-linejoin:round' }]]);
  }
  function btn(label, action, cls, ic) { // icon buttons keep their name in aria-label and title when the label is hidden
    const b = h('button', { type: 'button', class: 'pz-btn' + (cls ? ' ' + cls : ''), 'data-pz-action': action });
    if (ic) { b.append(icon(ic), h('span', { class: 'pz-lbl' }, label)); b.setAttribute('aria-label', label); b.title = label; } else b.textContent = label;
    return b;
  }
  function countUp(el) { // a result figure counts up from zero in 500 ms ("1:05" as a time); reduced motion: as is
    const t = el.textContent, m = /^(?:(\d+):(\d\d)|(\d+))$/.exec(t), to = m ? (m[3] ? +m[3] : m[1] * 60 + +m[2]) : 0;
    if (!m || !to || still() || typeof requestAnimationFrame !== 'function') return;
    const t0 = performance.now(), f = (now) => {
      const k = Math.min(1, (now - t0) / 500), v = Math.round(to * (1 - (1 - k) ** 3));
      el.textContent = k < 1 ? (m[3] ? String(v) : Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0')) : t;
      if (k < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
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
        if (['hint', 'check', 'new', 'mark'].includes(t) && !isFn(on[t])) throw err('init', 'toolbar "' + t + '" needs on.' + t, on[t]);
        return { action: t, label: T.actions[t], icon: t };
      }
      if (!t || !/^[a-z][\w-]*$/i.test(t.action) || typeof t.label !== 'string' || !isFn(t.run)) throw err('init', 'a custom toolbar button needs {action, label, run}', t && t.action);
      return t;
    });
    const rows = (o.settings || ['sound', 'motion', 'colors', 'timer']).filter((r) => r !== 'volume'); // the volume row went in 0.2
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

    // ---- layout: band, stage, lede, meter, caption, tools, controls, side, footer; three columns from 1180 px
    if (mounted.has(root)) mounted.get(root)(); // init twice on one root: no leaked timer, key listener or subscriptions
    PZ.input.style('shell', CSS, doc);
    const P = (tag, part, cls, a) => h(tag, Object.assign({ 'data-pz-part': part, class: cls }, a));
    const title = P('h1', 'title'), sub = h('p', { class: 'pz-sub' }), hook = P('p', 'hook', 'pz-hook'), timerEl = P('span', 'timer', 'pz-timer', { role: 'timer' });
    const menuBtn = btn(T.contents, 'menu', 'pz-ico', 'menu'), mark = h('span', { class: 'pz-mark' }, svg('0 0 16 16', '', [
      ['rect', { x: 0.75, y: 0.75, width: 14.5, height: 14.5, rx: 3, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5 }], ['rect', { x: 8, y: 3, width: 5, height: 5, rx: 1, fill: 'currentColor' }]]), '@puzzle');
    const art = h('div', { class: 'pz-art', 'aria-hidden': 'true' });
    if (o.art && o.art.nodeType) art.append(o.art);
    const header = P('header', 'header', 'pz-band', { 'aria-label': o.title }), toolbar = P('div', 'toolbar', 'pz-tools', { role: 'group', 'aria-label': T.toolbar });
    header.append(art, h('div', { class: 'pz-mast' }, mark, menuBtn), h('div', { class: 'pz-head' }, sub, title), hook);
    const stage = P('main', 'stage', 'pz-stage'), lede = P('div', 'lede', 'pz-lede'), controls = P('div', 'controls', 'pz-ctrl'), side = P('div', 'side', 'pz-side');
    const status = P('p', 'status'), cap = P('p', 'toast', 'pz-toast', { hidden: true }), save = P('p', 'save'), bar = h('i'), readT = h('span'), meter = P('div', 'meter', 'pz-meter', { 'aria-label': null });
    meter.append(h('div', { class: 'pz-scale', 'aria-hidden': 'true' }, bar), h('p', { class: 'pz-read' }, readT, timerEl));
    const shellEl = h('div', { class: 'pz-shell' }, header, stage, lede, h('div', { class: 'pz-l' }, side),
      h('div', { class: 'pz-r' }, meter, h('div', { class: 'pz-cap' }, status, cap), toolbar, controls, h('footer', { class: 'pz-foot' }, save)));
    root.classList.add('pz-root');
    root.replaceChildren(shellEl);
    const pressed = isFn(PZ.input.press) ? PZ.input.press(doc, { selector: '.pz-btn,[data-pz-press]' }) : null; // .is-down while held
    let hist = null, unHist = noop, unStore = noop, toastT = 0;
    menuBtn.addEventListener('click', () => menu());
    for (const t of tools) {
      const b = btn(t.label, t.action, '', t.icon || (t.run ? null : t.action));
      if (t.action === 'mark') b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        if (b.getAttribute('aria-disabled') === 'true') return; // disabled with aria-disabled, so focus is never dropped
        const a = t.action, H = hist, down = b.getAttribute('aria-pressed') === 'false';
        if (a === 'mark') b.setAttribute('aria-pressed', String(down));
        const fn = t.run || (a === 'settings' ? settings : a === 'help' ? help : a === 'mark' ? () => on.mark(down) : on[a] || (H && isFn(H[a]) ? () => H[a]() : null));
        const m = call(fn);
        if (typeof m === 'string' && m) announce(m);
      });
      toolbar.append(b);
    }
    // the timer line: every 500 ms while the clock runs; it stops once the puzzle is solved and starts on the next input
    let tick = 0;
    const showTimer = () => {
      timerEl.hidden = !timer || pref('timer', true) === false; // hidden only: the timer keeps running
      const t = timerEl.hidden ? '' : clock(call(() => timer.elapsed()));
      if (timerEl.textContent !== t) timerEl.textContent = t;
      if (timer && timer.completed && tick) { clearInterval(tick); tick = 0; }
    };
    const wake = () => { if (timer && !tick && !timer.completed) tick = setInterval(showTimer, 500); };
    const unPrefs = prefs ? prefs.subscribe((k) => { if (k === 'timer') showTimer(); }) : noop;
    const onKey = (e) => { // '?' opens help, except in text fields, in dialogs, or when the board already used the key
      const t = e.target || {};
      wake();
      if (e.key !== '?' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || stack.length || t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      e.preventDefault(); help();
    };
    doc.addEventListener('keydown', onKey);
    doc.addEventListener('pointerdown', wake, true);
    // density (C8): full, compact or min from the room the board has; wide frames are always full
    const fit = () => {
      const w = root.clientWidth || 0, H = globalThis.innerHeight || 800, d = w >= 1180 || H >= 760 ? 'full' : H >= 640 ? 'compact' : 'min';
      if (root.getAttribute('data-pz-density') !== d) root.setAttribute('data-pz-density', d);
    };
    if (isFn(globalThis.addEventListener)) globalThis.addEventListener('resize', fit);

    // ---- lines and announcements
    function say(text, p = 'polite') {
      const top = stack[stack.length - 1], t = String(text);
      if (top) top.live.textContent = top.live.textContent === t ? t + NBSP : t; // a repeat must change the DOM to be read again
      else PZ.input.announce(t, p);
    }
    function setStatus(t) { status.textContent = t == null ? '' : String(t); }
    function announce(t, p) { say(t, p); setStatus(t); }
    function setTitle(t, s) { title.textContent = String(t); header.setAttribute('aria-label', String(t)); if (s !== undefined) sub.textContent = s || ''; }
    function setHook(t) { hook.textContent = t == null ? '' : String(t); }
    function setMeter(p, text, spoken) { // p 0-1 warms the board toward the glow and fills the bar; text is the reading
      const v = Math.min(1, Math.max(0, +p || 0)).toFixed(3);
      meter.classList.add('is-on'); doc.documentElement.style.setProperty('--pz-p', v); bar.style.setProperty('--pz-m', v);
      if (text != null) readT.textContent = String(text);
      if (spoken) readT.setAttribute('aria-label', String(spoken)); else readT.removeAttribute('aria-label');
    }
    function setEnabled(action, yes) {
      for (const b of toolbar.children) if (b.getAttribute('data-pz-action') === action) yes ? b.removeAttribute('aria-disabled') : b.setAttribute('aria-disabled', 'true');
    }
    function bindHistory(H) { // undo, redo and restart follow the history; __qa.moves too
      if (H && !isFn(H.subscribe)) throw err('bindHistory', 'needs a PZ.state.history', H); // before the old binding ends
      unHist(); hist = H || null;
      if (!H) return noop;
      const f = () => { setEnabled('undo', H.canUndo); setEnabled('redo', H.canRedo); setEnabled('restart', H.state !== H.initial); qa({ moves: H.moves }); wake(); };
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
    function toast(text, { ms = 4000, tone = 'info', action } = {}) { // in the caption line for ms, then the status comes back
      if (!['info', 'ok', 'warn'].includes(tone)) throw err('toast', "tone must be 'info', 'ok' or 'warn'", tone, RangeError);
      if (action) throw err('toast', 'has no action button since core 0.2 (use ask or dialog)', action.label);
      clearTimeout(toastT);
      cap.textContent = String(text); cap.setAttribute('data-tone', tone); cap.hidden = !(status.hidden = true); say(text);
      toastT = setTimeout(() => { cap.hidden = !(status.hidden = false); }, ms);
    }

    // ---- dialogs: <dialog>.showModal(), else a role="dialog" box with a focus trap. Focus goes in and back to the opener.
    // Focus moves only after the player has acted on the page (the frame refuses focus without user activation).
    const acted = () => { const u = typeof navigator === 'object' && navigator && navigator.userActivation; return !u || u.hasBeenActive !== false; };
    function ghost(d) { // the closing box fades out as a still copy while the next one fades in: a crossfade, 120 ms
      try {
        if (still() || !d.isConnected || !isFn(d.animate)) return;
        const r = d.getBoundingClientRect(), g = h('div', { class: d.className + ' pz-ghost', 'aria-hidden': 'true', inert: true });
        g.append(...[...d.childNodes].map((n) => n.cloneNode(true)));
        g.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
        Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
        doc.body.append(g);
        g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'ease-in' }).finished.then(() => g.remove(), () => g.remove());
      } catch (e) { /* a still frame: no crossfade */ }
    }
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
          stack.splice(i, 1); x.off.forEach(call); ghost(d);
          try { if (d.open && isFn(d.close)) d.close(); } catch (e) { /* removed below anyway */ }
          d.remove();
          if (opener && opener.isConnected && isFn(opener.focus) && acted()) opener.focus();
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
        if (!acted()) { try { PZ.config.qa().warnings.push('PZ.shell: a ' + kind + ' dialog opened before any player action. Fix: show it inline, or after a tap.'); } catch (e) { /* no config */ } return; }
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
    function choose({ title, body, actions, dismissible = true, sheet } = {}, kind = 'custom', focus) {
      const acts = actions && actions.length ? actions : [{ label: T.close, value: null }];
      if (!Array.isArray(acts) || acts.some((a) => !a || typeof a.label !== 'string')) throw err('dialog', 'actions must be [{label, value}]', actions);
      return modal(kind, title, (x) => {
        if (sheet) x.d.classList.add('is-sheet');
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
      const o2 = o.help || {}, ex = isFn(o2.example) ? call(o2.example) : o2.example;
      return modal('help', o2.title || T.help, (x) => {
        if (ex && ex.nodeType) x.body.append(h('figure', { class: 'pz-example' }, ex, h('figcaption', {}, h('span', { class: 'pz-kick' }, T.example), h('br'), String(o2.caption || ''))));
        fillBody(x.body, o2.body);
        if (o2.controls !== false) {
          const lines = PZ.input.helpText(o2.controls && typeof o2.controls === 'object' ? o2.controls : {});
          x.body.append(h('h3', {}, T.controls), h('ul', {}, ...lines.map((l) => h('li', {}, l))));
        }
        return closeBtn(x);
      });
    }
    function menu(items) { // the Contents: an editorial table of contents, then the colophon
      const list = items || (isFn(o.menu) ? call(o.menu) : o.menu) || [{ label: T.help, run: help }, { label: T.settings, run: settings }];
      let pick = null;
      return modal('menu', o.title, (x) => {
        let ul = null, first = null;
        for (const it of list) {
          if (!it) continue;
          if (typeof it === 'string' || it.nodeType) { x.body.append(it.nodeType ? it : h('p', { class: 'pz-toc-h' }, it)); ul = null; continue; }
          if (!ul) x.body.append(ul = h('ul', { class: 'pz-toc' }));
          const b = h('button', { type: 'button', 'aria-disabled': it.off ? 'true' : null }, h('span', {}, String(it.label)), it.note != null ? h('small', {}, String(it.note)) : null);
          b.addEventListener('click', () => { if (!it.off) { pick = it.run; x.done(null); } });
          ul.append(h('li', {}, b)); first = first || (!it.off && b);
        }
        if (o.colophon) x.body.append(h('p', { class: 'pz-colo' }, String(o.colophon)));
        const c = closeBtn(x, null, T.close, '');
        return first || c;
      }).then(() => pick && call(pick));
    }

    // ---- settings: every row writes prefs at once and follows changes made elsewhere; no theme switch (the platform owns it)
    function settings() {
      return modal('settings', T.settings, (x) => {
        const sync = [], resync = () => sync.forEach((f) => f());
        const put = (k, v) => { if (!prefs.set(k, v)) resync(); if (k === 'haptics' && v && PZ.feel) call(PZ.feel.haptic, 20); };
        for (const r of rows) {
          if ((r === 'story' && !PZ.story) || (r === 'sound' && !PZ.sound)) continue; // no story or sound block on this page: no row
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
            const inp = h('input', { type: 'checkbox', role: 'switch', 'aria-describedby': nid });
            inp.addEventListener('change', () => put(name, inp.checked));
            sync.push(() => { inp.checked = !!pref(name); });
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

    // ---- the result card (C2 §9): kicker, title, the story's line, the light curve, figures that count up, Next first.
    // A bottom sheet on phones that never covers the solved board (the band scrolls away instead); a side panel when wide.
    function win(w = {}) {
      const rev = !!w.revealed, sh = rev || w.share == null ? null : typeof w.share === 'string' ? { text: w.share } : w.share;
      if (w.stats != null && !(Array.isArray(w.stats) && w.stats.every((s) => s && typeof s === 'object'))) throw err('win', 'stats must be an array of { label, value }', w.stats);
      if (w.next && !isFn(w.next.run)) throw err('win', 'next.run must be a function', w.next.run);
      if (sh && (typeof sh !== 'object' || sh.text == null)) throw err('win', 'share must be a string or shareText()\'s { text, alt }', sh);
      qa({ state: 'solved' });
      const cv = rev ? null : Array.isArray(w.curve) ? w.curve : sh && Array.isArray(sh.curve) && sh.curve.length ? sh.curve : null;
      return modal('win', w.title || (rev ? T.revealed : T.solved), (x) => {
        if (w.kicker) x.d.prepend(h('p', { class: 'pz-kick' }, String(w.kicker)));
        if (rev) x.body.append(h('p', {}, T.revealedText)); // a plain summary: no share, no celebration
        if (w.line) x.body.append(h('p', { class: 'pz-line' }, String(w.line)));
        fillBody(x.body, w.body);
        if (cv) x.body.append(curveSvg(cv));
        if (w.stats && w.stats.length) {
          const dl = h('dl', { class: 'pz-stats' }, ...w.stats.map((s) => h('div', {}, h('dt', {}, String(s.label)), h('dd', {}, String(s.value)))));
          x.body.append(dl); dl.querySelectorAll('dd').forEach(countUp);
        }
        if (w.code) x.body.append(h('p', {}, T.code + ': ', h('strong', {}, String(w.code))));
        if (sh) x.body.append(h('pre', { class: 'pz-share', 'aria-hidden': 'true' }, String(sh.text)), h('p', { class: 'pz-sr' }, String(sh.alt || sh.text)));
        let first = closeBtn(x, 'close', T.close, '');
        if (sh) {
          const b = first = btn(T.actions.copy, 'copy', '', 'copy'), t = String(sh.text), link = w.link ? String(w.link) : '';
          b.addEventListener('click', () => copy(link && !t.includes(link) ? t + '\n' + link : t, { button: b }));
          x.acts.append(b);
        }
        if (w.next) { first = closeBtn(x, 'next', String(w.next.label || T.actions.next)); first.setAttribute('data-pz-action', 'next'); }
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { // scroll the band away, never over the board
          try {
            const c = x.d.getBoundingClientRect(), b = stage.getBoundingClientRect(), dy = Math.min(b.bottom - c.top + 8, b.top - 4);
            if (c.left < b.right && c.right > b.left && dy > 0) globalThis.scrollBy({ top: dy, behavior: still() ? 'instant' : 'smooth' });
          } catch (e) { /* no layout */ }
        });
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
      clearInterval(tick); tick = 0; unHist(); unStore(); unPrefs(); clearTimeout(toastT); doc.removeEventListener('keydown', onKey); doc.removeEventListener('pointerdown', wake, true);
      if (isFn(globalThis.removeEventListener)) globalThis.removeEventListener('resize', fit);
      if (pressed) pressed.destroy();
      if (mounted.get(root) === destroy) mounted.delete(root);
      stack.slice().forEach((x) => x.done(null));
      shellEl.remove(); root.classList.remove('pz-root'); root.removeAttribute('data-pz-density');
    }

    setTitle(o.title, o.subtitle || '');
    setHook(o.hook);
    showTimer(); wake(); fit();
    if (o.store) bindStore(o.store);
    mounted.set(root, destroy);
    const els = Object.freeze({ root, header, band: header, title, hook, timer: timerEl, stage, lede, meter, toolbar, controls, side, status, save });
    return Object.freeze({ els, setTitle, setHook, setMeter, setEnabled, bindHistory, bindStore, setStatus, announce, toast, ask, dialog, help, settings, menu, win, copy, destroy });
  }

  PZ.shell = Object.freeze({ version: '0.3.0', init, shareText, shareCurve, ICONS: Object.freeze(Object.keys(PATHS)), TEXT });
})(globalThis.PZ = globalThis.PZ || {});
