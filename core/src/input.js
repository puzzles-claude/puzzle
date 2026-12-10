/* PZ.input: the accessible board (APG grid) for mouse, touch, keyboard and screen readers, a pointer binder for
 * other boards, the live-region announcer, and pure key and line helpers. Contract: core/API.md §3.5.
 * API
 *   grid(host, {rows, cols, label, cell(r, c) -> view, onAction, drag, ...}) -> Grid
 *     Grid: el, cursor, moveTo(r, c, {announce, focus}), focus(), refresh(cells?), cellEl(r, c), canvas, ctx(),
 *           act(name, value?), command(name), setOption(name, value), resize(rows, cols), destroy()
 *   pointer(el, {cellAt | rows+cols, four, onDown, onTap, onLongPress, onDragStart, onDrag, onDragEnd, onCancel,
 *                longPressMs, slopPx, touchAction, rightClick}) -> {destroy}
 *   announce(text, priority = 'polite'); mirror(el | null)
 *   press(root, {selector}) -> {clear, destroy}   sets .is-down on the pressed element from pointer and key events
 *     (pointerdown/up/cancel/leave, Space/Enter); :active alone never fired under emulated touch. A leave caused by
 *     pointer capture (the pointer still on the element) keeps it; a grid refresh keeps it too.
 *   style(id, css, doc?)   injects '@layer pz{css}' once per id; $name in css is var(--pz-name, a system colour)
 *   pure: keyIntent(ev, {values, keys}), moveCursor({r, c}, to, {rows, cols}), coordText(r, c),
 *         cellLabel(view, r, c, {coords}), lineSummary(views, {name}), cellsOnLine(r0, c0, r1, c1, four),
 *         extendPath(path, cell, {four, backtrack}), helpText({values, keys, drag, tap, commands}) -> string[]
 *   TEXT, DEFAULT_KEYS
 * Notes: taps act on pointerup and the click that follows is swallowed; a click with no pointer press in the last second
 *   is a screen-reader or switch tap. A held key moves on every repeat but acts, reads and cues once. Board CSS vars:
 *   --pz-cols, --pz-rows, --pz-cell-size (px, measured), and --pz-gap, --pz-cell-max (read only: set them anywhere,
 *   e.g. :root). Overlay mode has no gaps, so cell (r, c) is drawn at (c * cell, r * cell).
 * ENGINE: games call this API; change CONFIG in the game, not this code
 * Forced colours: the board's rules sit in @layer pz with !important, so no game CSS can make a filled cell look empty
 *   or hide the board in Windows High Contrast (layered important beats unlayered). Overlay boards draw their own.
 */
/* Sources: research/engineering/accessibility.grid.js + accessibility.md §3, §5, §8; html5-puzzle-engineering.dom.js
 *   (bindBoardPointer), .code.js (cellsOnLine, extendPath), .md §3; research/platform/probe-runtime.md §6;
 *   research/design-system/jury/VERDICT.md and craft-engineering.md (forced colours, .is-down) */
(function (PZ) {
  'use strict';
  if (PZ.input) { console.warn('PZ.input loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, E = TypeError) => new E('PZ.input.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const qa = (list, m) => { // report to __qa when config (or a bare __qa) is there
    try { (PZ.config ? PZ.config.qa() : globalThis.__qa)[list].push(String(m)); } catch (e) { /* no QA object */ }
  };
  function call(fn, ...a) { // game callbacks never break input: report and carry on
    if (typeof fn !== 'function') return undefined;
    try { return fn(...a); } catch (e) { console.error('PZ.input: a game callback threw', e); qa('errors', e && e.message || e); }
  }
  const isInt = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
  const lc = (s) => String(s).toLowerCase();
  const same = (p, q) => !!(p && q && p.r === q.r && p.c === q.c);

  const TEXT = Object.freeze({
    blank: 'blank', filled: 'filled', marked: 'marked', given: 'given', wrong: 'wrong', row: 'row', column: 'column',
    Row: 'Row', Column: 'Column', blanks: (n) => (n ? n + (n === 1 ? ' blank' : ' blanks') : 'No blanks'),
    edge: 'Edge', cancelled: 'Stroke cancelled', blocked: "The path can't go there", noEmpty: 'No more empty cells', none: 'Not available here',
    undo: 'Undone', redo: 'Redone',
    help: Object.freeze({
      move: 'Arrow keys move one cell and stop at the edge. Home and End jump; Control+Home and Control+End go to the corners.',
      act: 'Enter, Space, a click or a tap acts on the cell.', mark: 'Shift+Enter, a right-click or a long press marks it.',
      values: (list) => 'Type ' + list + ' to fill the cell; Delete or Backspace clears it.',
      paint: 'Drag across cells, or hold Shift and press the arrow keys, to paint several; Escape cancels.',
      path: 'Drag, or hold Shift and press the arrow keys, to draw a path; step back to undo a step; Escape cancels.',
      undo: 'Control+Z undoes and Control+Y redoes.', keys: 'On the board: ', row: 'reads the row', col: 'reads the column',
      region: 'reads the region', status: 'reads the status', help: 'reads this help',
      next: (k) => 'goes to the next empty cell (Shift+' + k + ' the previous one)',
    }),
  });
  const DEFAULT_KEYS = Object.freeze({ readRow: 'r', readCol: 'c', readRegion: 'g', status: 's', nextEmpty: 'n', help: '?' });
  const READ = { readRow: 'row', readCol: 'col', readRegion: 'region', status: 'status', nextEmpty: 'next', help: 'help' };

  // ---- pure helpers (node-testable)
  const ARROW = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  const JUMP = { Home: ['home', 'first'], End: ['end', 'last'] };
  /** KeyboardEvent-like -> intent, or null to let the key through (Tab, Escape, browser and OS shortcuts). */
  function keyIntent(e, o = {}) {
    const k = e.key || '', mod = !!(e.ctrlKey || e.metaKey), alt = !!e.altKey, sh = !!e.shiftKey;
    if (e.isComposing) return null;
    if (ARROW[k]) return mod || alt ? null : { type: 'move', to: ARROW[k], paint: sh }; // Ctrl+Arrow: OS desktops
    if (JUMP[k]) return alt || (mod && !JUMP[k][1]) ? null : { type: 'move', to: JUMP[k][mod ? 1 : 0], paint: false };
    if (mod) { // only undo and redo; every other Ctrl/Cmd shortcut belongs to the browser
      const z = alt ? '' : lc(k);
      return z === 'z' ? { type: 'command', name: sh ? 'redo' : 'undo' } : z === 'y' && !sh ? { type: 'command', name: 'redo' } : null;
    }
    if (alt && (k === 'Enter' || k === ' ' || k === 'Delete' || k === 'Backspace')) return null;
    if (k === 'Enter' || k === ' ') return { type: 'act', name: sh ? 'secondary' : 'primary' };
    if (k === 'Delete' || k === 'Backspace') return { type: 'act', name: 'clear' };
    const values = (o.values || []).map(String), keys = Object.assign({}, DEFAULT_KEYS, o.keys);
    let ch = k;
    if (alt) { const m = /^(?:Key|Digit)(.)$/.exec(e.code || ''); if (m) ch = m[1]; } // macOS Option+R types '®'
    if (ch.length !== 1) return null;
    const lo = lc(ch), val = values.includes(ch) ? ch : values.find((v) => lc(v) === lo);
    if (val !== undefined && !alt) return { type: 'act', name: 'value', value: val };
    for (const name in READ) { // a readout key that is also a value moves to Alt+key
      const key = keys[name];
      if (!key || lc(key) !== lo || values.some((v) => lc(v) === lc(key)) !== alt) continue;
      return { type: 'read', what: name === 'nextEmpty' && sh && key !== '?' ? 'prev' : READ[name] };
    }
    return null;
  }
  const STEP = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  /** Apply a move ('up'..'right', 'home', 'end', 'first', 'last'). Stops at edges, never wraps. */
  function moveCursor(pos, to, d) {
    const cl = (v, n) => Math.max(0, Math.min(n - 1, v));
    let r = pos.r, c = pos.c;
    if (STEP[to]) { r += STEP[to][0]; c += STEP[to][1]; }
    else if (to === 'home') c = 0;
    else if (to === 'end') c = d.cols - 1;
    else if (to === 'first') r = c = 0;
    else if (to === 'last') { r = d.rows - 1; c = d.cols - 1; }
    else throw err('moveCursor', 'unknown move', to, RangeError);
    r = cl(r, d.rows); c = cl(c, d.cols);
    return { r, c, edge: r === pos.r && c === pos.c };
  }
  const coordText = (r, c, T) => { if (Object(T) !== T) T = TEXT; return T.row + ' ' + (r + 1) + ', ' + T.column + ' ' + (c + 1); };
  const hasText = (v) => v.text != null && v.text !== '';
  const isEmpty = (v) => (v.empty != null ? !!v.empty : !(hasText(v) || v.filled || v.marked));
  const spoken = (v, T) => (v.spoken != null && v.spoken !== '' ? String(v.spoken)
    : hasText(v) ? String(v.text) : v.filled ? T.filled : v.marked ? T.marked : T.blank);
  /** Value first, then state words, then coordinates where the player wants them: "5, given, row 3, column 2". */
  function cellLabel(view, r, c, o = {}) {
    const v = view || {}, T = o.text ? Object.assign({}, TEXT, o.text) : TEXT, parts = [spoken(v, T)];
    if (v.given) parts.push(T.given);
    if (v.bad) parts.push(T.wrong);
    if (o.coords !== 'none') { const p = coordText(r, c, T); if (o.coords === 'before') parts.unshift(p); else parts.push(p); }
    return parts.join(', ');
  }
  /** "Row 3: 5, 2 blank, 7. 2 blanks." Runs of a word are counted; numbers are never merged. */
  function lineSummary(views, o = {}) {
    const T = o.text ? Object.assign({}, TEXT, o.text) : TEXT, vs = views.map((v) => v || {});
    const w = vs.map((v) => (v.short != null ? String(v.short) : spoken(v, T))), parts = [];
    for (let i = 0; i < w.length;) {
      let j = i; while (j < w.length && w[j] === w[i]) j++;
      if (j - i > 1 && !/^\d+$/.test(w[i])) parts.push(j - i + ' ' + w[i]); else for (let k = i; k < j; k++) parts.push(w[k]);
      i = j;
    }
    return (o.name ? o.name + ': ' : '') + parts.join(', ') + '. ' + T.blanks(vs.filter(isEmpty).length) + '.';
  }
  /** Cells from (r0, c0) to (r1, c1), ends included: Bresenham, or 4-connected steps (no corner-cutting). */
  function cellsOnLine(r0, c0, r1, c1, four = false) {
    if (![r0, c0, r1, c1].every(Number.isInteger)) throw err('cellsOnLine', 'expected integers', [r0, c0, r1, c1]);
    const out = [{ r: r0, c: c0 }], dr = Math.abs(r1 - r0), dc = Math.abs(c1 - c0), sr = Math.sign(r1 - r0), sc = Math.sign(c1 - c0);
    let r = r0, c = c0, i = 0, j = 0, e = dc - dr;
    if (four) while (i < dc || j < dr) { if ((0.5 + i) * dr < (0.5 + j) * dc) { c += sc; i++; } else { r += sr; j++; } out.push({ r, c }); }
    else while (r !== r1 || c !== c1) { const e2 = 2 * e; if (e2 >= -dr) { e -= dr; c += sc; } if (e2 <= dc) { e += dc; r += sr; } out.push({ r, c }); }
    return out;
  }
  /** Path drawing: stepping back onto the previous cell pops; jumps and self-crossings return the same array. */
  function extendPath(path, cell, o = {}) {
    const n = path.length, at = (p) => p.r === cell.r && p.c === cell.c, me = { r: cell.r, c: cell.c };
    if (!n) return [me];
    if (at(path[n - 1])) return path;
    if (o.backtrack !== false && n > 1 && at(path[n - 2])) return path.slice(0, -1);
    const dr = Math.abs(cell.r - path[n - 1].r), dc = Math.abs(cell.c - path[n - 1].c);
    if ((o.four === false ? Math.max(dr, dc) : dr + dc) !== 1 || path.some(at)) return path;
    return path.concat([me]);
  }
  /** Lines for the help dialog, matching the options the board was built with. */
  function helpText(o = {}) {
    const H = Object.assign({}, TEXT.help, o.text && o.text.help), vals = (o.values || []).map(String), cmd = o.commands || {};
    const keys = Object.assign({}, DEFAULT_KEYS, o.keys), out = [H.move];
    if (o.tap !== 'select') out.push(H.act);
    if (o.rightClick !== false || o.longPress !== false) out.push(H.mark);
    if (vals.length) out.push(H.values(vals.length > 4 ? vals[0] + ' to ' + vals[vals.length - 1] : vals.join(', ')));
    if (o.drag) out.push(o.drag === 'path' ? H.path : H.paint);
    if (cmd.undo) out.push(H.undo);
    const bits = [];
    for (const name in READ) {
      const key = keys[name], w = READ[name];
      if (!key || (w === 'region' && !cmd.region) || (w === 'status' && !cmd.status)) continue;
      const shown = (vals.some((v) => lc(v) === lc(key)) ? 'Alt+' : '') + String(key).toUpperCase();
      bits.push(shown + ' ' + (w === 'next' ? H.next(shown) : H[w]));
    }
    if (bits.length) out.push(H.keys + bits.join(', ') + '.');
    return out;
  }

  // ---- announcer: one polite and one assertive region per page, shared with shell
  let mirrorEl = null, clearTimer = 0;
  function announce(text, priority = 'polite') {
    if (priority !== 'polite' && priority !== 'assertive') throw err('announce', "priority must be 'polite' or 'assertive'", priority, RangeError);
    const doc = globalThis.document;
    if (text == null || text === '' || !doc || !doc.body) return;
    text = String(text);
    let el = doc.querySelector('[data-pz-live="' + priority + '"]');
    if (!el) { // fallback only: regions in the initial markup are more reliable (API.md §2.3)
      css(doc); el = doc.createElement('div'); el.className = 'pz-sr';
      for (const [a, v] of [['data-pz-live', priority], ['aria-live', priority], ['aria-atomic', 'true']]) el.setAttribute(a, v);
      doc.body.append(el);
    }
    el.textContent = el.textContent === text ? text + ' ' : text; // a repeat must change the DOM to be read again
    if (mirrorEl) mirrorEl.textContent = text;
    if (priority === 'polite') {
      const t = el.textContent; clearTimeout(clearTimer);
      clearTimer = setTimeout(() => { if (el.textContent === t) el.textContent = ''; }, 5000);
    }
  }
  function mirror(el) { mirrorEl = el || null; if (mirrorEl) mirrorEl.setAttribute('aria-hidden', 'true'); } // not read twice

  // ---- CSS, injected once per id; game CSS is unlayered and always wins. $name is var(--pz-name, a system colour), so
  // every token has a fallback; shell, feel and the optional blocks inject theirs through style() too.
  const GROUND = /^(bg|surface|cell|cell-alt|well|on-band|on-primary|on-fill|on-accent)$/;
  const expand = (t) => t.replace(/\$([a-z][\w-]*)/g, (m, n) => 'var(--pz-' + n + ',' + (GROUND.test(n) ? 'Canvas' : /focus|ring/.test(n) ? 'Highlight' : 'CanvasText') + ')');
  function style(id, text, doc = globalThis.document) {
    if (!doc || doc.querySelector('style[data-pz-css="' + id + '"]')) return;
    const s = doc.createElement('style'); s.setAttribute('data-pz-css', id); s.textContent = '@layer pz{' + expand(text) + '}';
    (doc.head || doc.body).append(s);
  }
  const NOT = '.pz-grid:not(.is-overlay)';
  const CSS = '.pz-sr{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}' +
    // --pz-gap is only read here, never set, so a game can set it on :root or any ancestor; columns always run left to
    // right (hit-testing and "column 1" assume it, also on a dir=rtl page). --pz-p (0-1) warms the board toward the glow.
    '.pz-grid{position:relative;isolation:isolate;container-type:inline-size;display:grid;gap:var(--pz-gap,3px);padding:var(--pz-gap,3px);box-sizing:border-box;' +
    'width:min(100%,calc(var(--pz-cols,9) * var(--pz-cell-max,var(--pz-fit,64px))));margin-inline:auto;direction:ltr;color-scheme:light dark;background:$board;' +
    'background:color-mix(in oklab,$board,$glow calc(var(--pz-p,0) * 42%));border-radius:var(--pz-radius-sm,10px);box-shadow:0 18px 36px -18px rgb(0 0 0/.45);' +
    'user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}' +
    '[data-theme=light] .pz-grid{color-scheme:light}[data-theme=dark] .pz-grid{color-scheme:dark}' +
    '.pz-row{display:grid;grid-template-columns:repeat(var(--pz-cols,9),minmax(0,1fr));gap:var(--pz-gap,3px)}' +
    '.pz-cell{position:relative;aspect-ratio:1;min-width:0;box-sizing:border-box;display:grid;place-items:center;cursor:pointer;border:1px solid $grid;' +
    'border-radius:calc(var(--pz-radius-sm,10px) * .7);background:$cell;color:$entry;font:700 calc(50cqi / var(--pz-cols,9))/1 var(--pz-font-num,system-ui);' +
    'font-stretch:88%;font-variant-numeric:tabular-nums;transition:transform .42s var(--pz-spring,ease-out),background-color var(--pz-dur-fast,100ms)}' +
    '.pz-cell>span{position:relative;z-index:1}.pz-cell.is-given{color:$ink;font-weight:800;background:$cell-alt}.pz-cell.is-marked{color:$ink-muted}' +
    '.pz-cell.is-filled{background:$fill;color:$on-fill;border-color:$fill-edge;box-shadow:inset 0 0 0 2px $fill-edge}' +
    '.pz-cell.is-bad{color:$bad;border:2px dashed $bad}.pz-cell.is-bad>span{text-decoration:underline 2px;text-underline-offset:3px}' +
    '.pz-cell.is-bad::after{content:"";position:absolute;right:2px;bottom:2px;width:25%;height:25%;background:$bad;clip-path:polygon(100% 0,100% 100%,0 100%)}' +
    '.pz-cell.is-filled.is-bad{color:$on-fill;outline:3px dashed $bad;outline-offset:-1px;z-index:1}.pz-cell.is-filled.is-bad::after{background:$on-fill}' +
    '.pz-cell.is-current{outline:2px dashed $sel-ring;outline-offset:-4px}.pz-grid:not(:focus-within) .pz-cell.is-current:not(.is-hint){outline:none}' +
    '.pz-cell:focus-visible{z-index:3;outline:var(--pz-focus-w,3px) solid $focus;outline-offset:-3px}' +
    '.pz-cell.is-hint,.pz-cell.is-hint:focus-visible{z-index:3;outline:4px solid $focus;outline-offset:-4px}.pz-cell.is-hint-from{outline:2px dashed $focus;outline-offset:-4px}' +
    // pressed: a short travel down, then the spring brings it back (C2 §8); never :active, which touch emulation misses
    '.is-down{transform:translateY(2px);transition-duration:.05s!important;transition-timing-function:ease-out!important}.pz-cell.is-down{transform:translateY(1.5px) scale(.965)}' +
    '.pz-grid.is-overlay{gap:0;padding:0;background:none;box-shadow:none}.pz-grid.is-overlay .pz-row{gap:0}' + // cell (r, c) at (c * cell, r * cell)
    '.pz-grid.is-overlay .pz-cell{background:none;border-color:transparent;color:transparent}' +
    '.pz-grid>canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}' +
    '@media (hover:hover){.pz-cell:hover{border-color:$ink-muted}}' +
    '@media (prefers-reduced-motion:reduce){.pz-cell{transition:none}}[data-pz-motion=reduce] .pz-cell{transition:none}' +
    '[data-pz-colors=contrast] ' + NOT + ' .pz-cell{border:2px solid $ink}' +
    // forced colours: important declarations in a layer beat unlayered game CSS, even game !important (jury: A and C failed)
    '@media (forced-colors:active){' + NOT + ',' + NOT + ' .pz-cell,' + NOT + ' .pz-cell>*{' +
    'forced-color-adjust:none!important;opacity:1!important;visibility:visible!important;filter:none!important;transition:none!important}' +
    NOT + '{background:CanvasText!important}' + NOT + ' .pz-cell>*{color:inherit!important}' +
    NOT + ' .pz-cell{background:Canvas!important;color:CanvasText!important;border:1px solid CanvasText!important;box-shadow:none!important}' +
    NOT + ' .pz-cell.is-filled{background:CanvasText!important;color:Canvas!important}' +
    NOT + ' .pz-cell.is-bad{border:3px dashed CanvasText!important}' + NOT + ' .pz-cell.is-filled.is-bad{border-color:Canvas!important}' +
    '.pz-cell.is-bad::after{background:CanvasText!important}.pz-cell.is-filled.is-bad::after{background:Canvas!important}' +
    '.pz-cell:focus-visible,.pz-cell.is-current,.pz-cell.is-hint{outline:3px solid Highlight!important;outline-offset:-3px!important}}';
  const css = (doc) => style('input', CSS, doc);

  // ---- .is-down from events. Delegated: one listener set per root. pointerleave does not bubble, so it is caught in
  // the capture phase; with pointer capture the up event lands on the capturing element, which still clears it.
  function press(root, { selector = 'button,[role=button],[data-pz-press]' } = {}) {
    if (!root || typeof root.addEventListener !== 'function') throw err('press', 'root must be an element or document', root);
    let down = null;
    const set = (el) => { if (down && down !== el) down.classList.remove('is-down'); down = el; if (el) el.classList.add('is-down'); };
    const pick = (t) => (t && t.closest ? t.closest(selector) : null);
    const up = () => set(null), key = (ev) => ev.key === ' ' || ev.key === 'Enter';
    const inside = (ev) => { try { const b = down.getBoundingClientRect(); return b.width > 0 && ev.clientX >= b.left && ev.clientX < b.right && ev.clientY >= b.top && ev.clientY < b.bottom; } catch (e) { return false; } };
    const on = {
      pointerdown: (ev) => { if (ev.isPrimary !== false && !(ev.pointerType === 'mouse' && ev.button)) set(pick(ev.target)); },
      pointerup: up, pointercancel: up, lostpointercapture: up,
      pointerleave: (ev) => { if (ev.target === down && !inside(ev)) up(); }, // capture sends a leave while the pointer is still on it
      keydown: (ev) => { if (key(ev) && !ev.repeat) set(pick(ev.target)); },
      keyup: (ev) => { if (key(ev)) up(); },
      focusout: (ev) => { if (ev.target === down) up(); },
    };
    for (const t in on) root.addEventListener(t, on[t], true);
    return Object.freeze({ clear: up, destroy() { up(); for (const t in on) root.removeEventListener(t, on[t], true); } });
  }

  // ---- pointer binder: one listener set, explicit capture, maths hit-testing (touch capture breaks pointerenter)
  function pointer(el, o = {}) {
    if (!el || typeof el.addEventListener !== 'function') throw err('pointer', 'el must be an element', el);
    if (!o.cellAt && !(isInt(o.rows, 1, 1e4) && isInt(o.cols, 1, 1e4))) throw err('pointer', 'give cellAt(x, y) or integer rows and cols', [o.rows, o.cols]);
    let a = null, rect = null, lastType = ''; // a = the active press; lastType = the last primary pointer's type
    const fire = (n, ...x) => call(o[n], ...x);
    const cellAt = (x, y) => {
      if (o.cellAt) return call(o.cellAt, x, y) || null;
      const b = rect || (rect = el.getBoundingClientRect()), c = Math.floor((x - b.left) / b.width * o.cols), r = Math.floor((y - b.top) / b.height * o.rows);
      return isInt(r, 0, o.rows - 1) && isInt(c, 0, o.cols - 1) ? { r, c } : null;
    };
    if (o.touchAction !== null) el.style.touchAction = o.touchAction || 'pinch-zoom'; // pinch zoom keeps working
    function down(ev) {
      if (ev.isPrimary) lastType = ev.pointerType;
      // A new primary press of the same pointer type means the last one was released where we could not see it (no
      // capture): cancel it, or the next pointerup would end it and tap the old cell.
      if (a && ev.isPrimary && ev.pointerType === a.type) end({ pointerId: a.id }, true);
      if (a || !ev.isPrimary || (ev.pointerType === 'mouse' && ev.button !== 0)) return; // right button: contextmenu
      rect = null;
      const cell = cellAt(ev.clientX, ev.clientY);
      if (!cell || fire('onDown', cell, ev) === false) return;
      ev.preventDefault(); // no text selection, no compatibility mouse events (focus is moved by the caller)
      try { el.setPointerCapture(ev.pointerId); } catch (e) { /* pointer already gone */ }
      a = { id: ev.pointerId, type: ev.pointerType, x: ev.clientX, y: ev.clientY, start: cell, last: cell, cells: [cell], moved: false, drag: false, done: false };
      const ms = o.longPressMs == null ? 450 : o.longPressMs, me = a;
      if (ev.pointerType !== 'mouse' && o.onLongPress && ms > 0) {
        me.timer = setTimeout(() => { if (a === me && !me.moved) { me.done = true; fire('onLongPress', me.start, ev); } }, ms);
      }
    }
    function move(ev) {
      if (!a || ev.pointerId !== a.id || a.done) return;
      if (!a.moved && Math.hypot(ev.clientX - a.x, ev.clientY - a.y) > (o.slopPx == null ? 8 : o.slopPx)) { a.moved = true; clearTimeout(a.timer); }
      if (!a.moved) return;
      let list = [ev];
      try { const co = ev.getCoalescedEvents && ev.getCoalescedEvents(); if (co && co.length) list = co; } catch (e) { /* not a secure context */ }
      for (const s of list) {
        const cell = cellAt(s.clientX, s.clientY);
        if (!cell || same(cell, a.last)) continue; // a gap, or the same cell
        if (!a.drag) {
          if (!(o.onDragStart || o.onDrag) || fire('onDragStart', a.start, ev) === false) { a.done = true; return; }
          a.drag = true;
        }
        for (const p of cellsOnLine(a.last.r, a.last.c, cell.r, cell.c, !!o.four).slice(1)) { a.cells.push(p); fire('onDrag', p, ev); } // gap-fill
        a.last = cell;
      }
    }
    function end(ev, cancelled) {
      if (!a || ev.pointerId !== a.id) return;
      const s = a; a = null; clearTimeout(s.timer);
      if (cancelled) fire('onCancel', ev);
      else if (s.done) return;
      else if (s.drag) fire('onDragEnd', s.cells, ev);
      else if (!s.moved || same(cellAt(ev.clientX, ev.clientY), s.start)) fire('onTap', s.start, ev);
    }
    function menu(ev) { // right-click (and Ctrl+click on macOS) means "mark"; touch long-press has its own timer
      if (o.rightClick === false) return;
      ev.preventDefault();
      // ignored: a touch or pen press's own menu, and a right-click in the middle of a drag (the drag goes on)
      if ((a && (a.type !== 'mouse' || a.drag)) || /touch|pen/.test(ev.pointerType || lastType)) return;
      rect = null;
      const cell = cellAt(ev.clientX, ev.clientY);
      if (a) a.done = true;
      if (cell) fire('onLongPress', cell, ev);
    }
    // lostpointercapture comes after pointerup on a normal release; before it, capture was taken away: a cancel
    const on = { pointerdown: down, pointermove: move, pointerup: (e) => end(e, false), pointercancel: (e) => end(e, true),
      lostpointercapture: (e) => { if (e.target === el) end(e, true); }, contextmenu: menu };
    for (const t in on) el.addEventListener(t, on[t]);
    return Object.freeze({ destroy() { if (a) clearTimeout(a.timer); a = null; for (const t in on) el.removeEventListener(t, on[t]); } });
  }

  // ---- the board
  const OPTS = /^(coords|edge|tap|drag|values|label)$/, DRAG = [undefined, false, 'paint', 'path'];
  function grid(host, opts) {
    if (!host || !host.ownerDocument) throw err('grid', 'host must be an element', host);
    const o = Object.assign({}, opts), doc = host.ownerDocument, win = doc.defaultView || globalThis;
    const T = Object.assign({}, TEXT, o.text);
    if (typeof o.cell !== 'function') throw err('grid', 'cell(r, c) must be a function', o.cell);
    if (!o.label) throw err('grid', 'label is required', o.label);
    if (!isInt(o.rows, 1, 60) || !isInt(o.cols, 1, 60)) throw err('grid', 'rows and cols must be integers 1-60', [o.rows, o.cols], RangeError);
    if (![undefined, 'dom', 'overlay'].includes(o.render)) throw err('grid', "render must be 'dom' or 'overlay'", o.render, RangeError);
    if (!DRAG.includes(o.drag)) throw err('grid', "drag must be false, 'paint' or 'path'", o.drag, RangeError);
    css(doc);
    let R = o.rows, C = o.cols, cur = { r: 0, c: 0 }, cells = [], cache = [], stroke = null, geo = null, lastPtr = 0, warned = false, ro = null;
    let pending = false, mq = null; // pending: a refresh queued by visit(); mq: the devicePixelRatio watch (overlay)
    const board = doc.createElement('div'), canvas = o.render === 'overlay' ? doc.createElement('canvas') : null;
    board.className = 'pz-grid' + (canvas ? ' is-overlay' : '');
    for (const [k, v] of [['role', 'grid'], ['aria-label', o.label], ['data-pz-board', '']]) board.setAttribute(k, v);
    if (o.describedBy) board.setAttribute('aria-describedby', o.describedBy);
    if (canvas) canvas.setAttribute('aria-hidden', 'true');
    const pref = (k, d) => { if (o[k] != null) return o[k]; try { const v = o.prefs && o.prefs.get(k); if (v != null) return v; } catch (e) { /* no such pref */ } return d; };
    const view = (r, c) => call(o.cell, r, c) || {};
    const lopts = () => ({ coords: pref('coords', 'after'), text: T });
    const label = (r, c) => cellLabel(view(r, c), r, c, lopts());
    const say = (m) => { if (typeof m === 'string' && m) announce(m); };
    const paintKeys = () => (o.shiftPaint != null ? !!o.shiftPaint : !!o.drag);
    const setTouch = () => { board.style.touchAction = o.drag ? 'pinch-zoom' : 'manipulation'; board.classList.toggle('is-drag', !!o.drag); };

    function patch(r, c, L) { // view -> text, classes and ARIA; untouched when nothing changed
      const v = view(r, c), el = cells[r][c], text = hasText(v) ? String(v.text) : '';
      let cls = 'pz-cell';
      for (const f of ['given', 'filled', 'marked', 'bad']) if (v[f]) cls += ' is-' + f;
      if (isEmpty(v)) cls += ' is-empty';
      if (v.region) cls += ' pz-region-' + v.region;
      if (v.piece) cls += ' pz-piece-' + v.piece;
      if (v.cls) cls += ' ' + v.cls;
      if (r === cur.r && c === cur.c) cls += ' is-current';
      const name = cellLabel(v, r, c, L), key = cls + '\n' + name + '\n' + text;
      if (cache[r][c] === key) return;
      cache[r][c] = key; el.className = cls + (el.classList.contains('is-down') ? ' is-down' : ''); el.firstChild.textContent = canvas ? '' : text;
      el.setAttribute('aria-label', name);
      for (const [a, on] of [['aria-readonly', v.given], ['aria-invalid', v.bad]]) if (on) el.setAttribute(a, 'true'); else el.removeAttribute(a);
    }
    function refresh(list) {
      const L = lopts();
      if (!list) { pending = false; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) patch(r, c, L); return; }
      for (const p of list) if (p && isInt(p.r, 0, R - 1) && isInt(p.c, 0, C - 1)) patch(p.r, p.c, L);
    }
    // A fast drag can cross 30 cells in one pointermove; one refresh after the event, not one per cell (O(cells) each).
    function refreshSoon() { if (!pending) { pending = true; queueMicrotask(() => { if (pending) refresh(); }); } }
    const invalidate = () => { for (const row of cache) row.fill(''); refresh(); };
    function build() { // the only place nodes are made; refresh() never rebuilds
      board.textContent = ''; cells = []; cache = []; geo = null;
      if (canvas) board.append(canvas);
      board.style.setProperty('--pz-cols', C); board.style.setProperty('--pz-rows', R);
      for (let r = 0; r < R; r++) {
        const row = doc.createElement('div'); row.className = 'pz-row'; row.setAttribute('role', 'row');
        cells.push([]); cache.push([]);
        for (let c = 0; c < C; c++) {
          const el = doc.createElement('div');
          for (const [k, v] of [['role', 'gridcell'], ['tabindex', '-1'], ['data-pz-cell', ''], ['data-r', r], ['data-c', c]]) el.setAttribute(k, v);
          const g = doc.createElement('span'); g.setAttribute('aria-hidden', 'true'); el.append(g); // the name is aria-label
          row.append(el); cells[r].push(el); cache[r].push('');
        }
        board.append(row);
      }
      cur = { r: Math.min(cur.r, R - 1), c: Math.min(cur.c, C - 1) };
      cells[cur.r][cur.c].tabIndex = 0; // roving tabindex: exactly one tab stop
      refresh();
    }
    function go(r, c, focus, announceIt, noScroll) {
      if (r !== cur.r || c !== cur.c) {
        const was = cur, L = lopts(); cells[was.r][was.c].tabIndex = -1; cur = { r, c }; cells[r][c].tabIndex = 0;
        patch(was.r, was.c, L); patch(r, c, L); call(o.onCursor, r, c);
      }
      if (pending) refresh(); // so the cell read on focus is current
      if (focus) cells[r][c].focus({ preventScroll: !!noScroll }); // screen readers read the focused cell
      else if (announceIt) say(label(r, c));
    }
    function layout() {
      geo = null;
      const w = board.clientWidth, h = board.clientHeight, cell = cells[0][0].getBoundingClientRect().width, dpr = win.devicePixelRatio || 1;
      if (!w) return; // hidden
      board.style.setProperty('--pz-cell-size', cell + 'px');
      if (canvas) { const W = Math.round(w * dpr), H = Math.round(h * dpr); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } }
      if (cell < 24 && !warned) {
        warned = true; const m = 'PZ.input.grid: cells are ' + Math.round(cell) + ' px, under the 24 px minimum (WCAG 2.5.8)';
        console.warn(m); qa('warnings', m);
      }
      call(o.onLayout, { width: w, height: h, cell, dpr });
    }
    function hit(x, y) { // maths hit-testing on geometry measured once per press; a gap is no cell
      if (!geo) {
        const a = cells[0][0].getBoundingClientRect(), b = cells[R - 1][C - 1].getBoundingClientRect();
        geo = { x: a.left, y: a.top, w: a.width, h: a.height, px: C > 1 ? (b.left - a.left) / (C - 1) : a.width, py: R > 1 ? (b.top - a.top) / (R - 1) : a.height };
      }
      const g = geo, c = Math.floor((x - g.x) / g.px), r = Math.floor((y - g.y) / g.py);
      return isInt(r, 0, R - 1) && isInt(c, 0, C - 1) && x - g.x - c * g.px <= g.w && y - g.y - r * g.py <= g.h ? { r, c } : null;
    }

    function doAct(name, value) {
      if (!name || name === 'select') return;
      const m = call(o.onAction, cur.r, cur.c, name, value);
      refresh();
      say(typeof m === 'string' && m ? m : label(cur.r, cur.c));
    }
    const tapName = (r, c, ev) => { const t = o.tap || 'primary'; return typeof t === 'function' ? call(t, r, c, ev) : t; };
    function cue(name, words) { // 'edge' and 'invalid' feedback as the player chose (the edge pref): words, a sound or none
      const e = pref('edge', 'speech');
      if (e === 'speech') say(words);
      else if (e === 'sound') call(o.onCue || ((n) => PZ.feel && PZ.feel.play(n)), name);
    }
    // strokes: pointer drags and Shift+Arrow share one model; onStrokeEnd commits, cancel rolls back
    function startStroke(p, kb) {
      if (call(o.onStrokeStart, p.r, p.c, 'primary') === false) return false;
      stroke = { kb, cells: [], seen: new Set(), path: [], last: p };
      visit(p);
      return true;
    }
    function visit(p) { // -> false only when a path refuses the cell (it would cross itself or jump)
      const s = stroke;
      if (!s) return true;
      if (o.drag === 'path') { const n = extendPath(s.path, p); if (n === s.path) return same(n[n.length - 1], p); s.path = n; }
      else { if (s.seen.has(p.r * C + p.c)) return true; s.seen.add(p.r * C + p.c); s.cells.push({ r: p.r, c: p.c }); }
      s.last = p;
      call(o.onStrokeCell, p.r, p.c, o.drag === 'path' ? s.path.slice() : undefined);
      refreshSoon();
      return true;
    }
    function finish() {
      const s = stroke; if (!s) return null;
      stroke = null; say(call(o.onStrokeEnd, o.drag === 'path' ? s.path : s.cells)); refresh();
      return s.last;
    }
    function cancel() { if (!stroke) return; stroke = null; call(o.onStrokeCancel); refresh(); say(T.cancelled); }
    const endKb = () => { if (stroke && stroke.kb) finish(); };

    function command(name) {
      const cmd = o.commands || {};
      let m;
      if (name === 'row' || name === 'col') {
        const vs = [], row = name === 'row';
        for (let i = 0; i < (row ? C : R); i++) vs.push(view(row ? cur.r : i, row ? i : cur.c));
        m = lineSummary(vs, { name: row ? T.Row + ' ' + (cur.r + 1) : T.Column + ' ' + (cur.c + 1), text: T });
      } else if (name === 'next' || name === 'prev') {
        const d = name === 'next' ? 1 : -1;
        for (let i = cur.r * C + cur.c + d; i >= 0 && i < R * C; i += d) {
          if (isEmpty(view(Math.floor(i / C), i % C))) return go(Math.floor(i / C), i % C, true);
        }
        m = T.noEmpty;
      } else if (name === 'help') m = cmd.help ? call(cmd.help) : helpText(Object.assign({}, o, { text: T })).join(' ');
      else if (name === 'region') m = cmd.region ? call(cmd.region, cur.r, cur.c) : T.none;
      else if (name === 'status') m = cmd.status ? call(cmd.status) : T.none;
      else if (Object.prototype.hasOwnProperty.call(cmd, name)) { // a string result is said; undo/redo also say "Undone"/"Redone"
        m = call(cmd[name]); refresh();
        if (typeof m !== 'string') m = m !== false && (name === 'undo' || name === 'redo') ? T[name] : null;
      }
      else if (!/^(undo|redo|check|hint)$/.test(name)) throw err('command', 'unknown command', name, RangeError);
      say(m);
    }
    function key(ev) {
      if (ev.key === 'Escape' && stroke) { ev.preventDefault(); return cancel(); }
      const it = keyIntent(ev, { values: o.values, keys: o.keys });
      const paint = !!it && it.type === 'move' && it.paint && paintKeys();
      if (!paint && ev.key !== 'Shift') endKb(); // any other key ends a Shift+Arrow stroke
      if (!it) return;
      ev.preventDefault(); // only keys we handle, so arrows and Space never scroll the frame; Tab still leaves
      if (ev.repeat && (it.type === 'act' || it.type === 'read')) return; // a held key acts or reads once (no toggle storm)
      if (it.type === 'move') {
        const m = moveCursor(cur, it.to, { rows: R, cols: C });
        if (m.edge) { // Home or End already there is silent; a held arrow cues once, not 30 times a second
          if (!ev.repeat && (STEP[it.to] || /^page/.test(it.to))) cue('edge', T.edge);
          return;
        }
        if (paint && (stroke || startStroke(cur, true)) && !visit(m)) { // a path can't cross itself: stay on its end
          if (!ev.repeat) cue('invalid', T.blocked);
          return;
        }
        go(m.r, m.c, true);
      } else if (it.type === 'act') doAct(it.name === 'primary' ? tapName(cur.r, cur.c, ev) : it.name, it.value);
      else command(it.type === 'read' ? it.what : it.name);
    }
    const onGlobalKey = (ev) => { // keys reach the frame before any click, with focus on <body> (probe-runtime §6)
      const ae = doc.activeElement;
      if (o.globalKeys === false || ev.defaultPrevented || (ae && ae !== doc.body && ae !== doc.documentElement)) return;
      const it = keyIntent(ev, {});
      if (!it || !(it.type === 'move' || (it.type === 'act' && it.name !== 'clear'))) return;
      const el = cells[cur.r][cur.c];
      el.focus();
      if (doc.activeElement === el) key(ev); // hidden, inert or under a modal: the cell can't take focus, so not ours
    };
    const cellOf = (t) => { const el = t && t.closest && t.closest('[data-pz-cell]'); return el && board.contains(el) ? el : null; };
    const L = {
      keydown: (ev) => { if (cellOf(ev.target) && !ev.defaultPrevented) key(ev); },
      keyup: (ev) => { if (ev.key === 'Shift') endKb(); },
      focusin: (ev) => { const el = cellOf(ev.target); if (el) go(+el.dataset.r, +el.dataset.c, false, false); }, // focus by click, AT or script
      focusout: (ev) => { if (!board.contains(ev.relatedTarget)) endKb(); },
      click: (ev) => { // a click right after a pointer sequence was handled on pointerup (and capture retargets it to the
        if (Date.now() - lastPtr < 1000) return; // board); a click with none before it is a screen-reader or switch tap
        const el = cellOf(ev.target); if (!el) return;
        const r = +el.dataset.r, c = +el.dataset.c; go(r, c, true, false, true); doAct(tapName(r, c, ev));
      },
    };
    const stamp = () => { lastPtr = Date.now(); geo = null; };
    for (const t in L) board.addEventListener(t, L[t]);
    for (const t of ['pointerdown', 'pointerup', 'pointercancel']) board.addEventListener(t, stamp, true);
    board.addEventListener('contextmenu', () => { geo = null; }, true); // the menu key has no press before it: measure again
    doc.addEventListener('keydown', onGlobalKey);
    setTouch();
    const prs = press(board, { selector: '[data-pz-cell]' });
    const ptr = pointer(board, {
      cellAt: hit, get four() { return o.drag === 'path'; }, touchAction: null, rightClick: o.rightClick !== false,
      longPressMs: o.longPress === false ? 0 : 450,
      onDown: (p) => { endKb(); go(p.r, p.c, true, false, true); },
      onTap: (p, ev) => doAct(tapName(p.r, p.c, ev)),
      onLongPress: (p) => { endKb(); go(p.r, p.c, true, false, true); doAct('secondary'); },
      onDragStart: (p) => { prs.clear(); return !!o.drag && startStroke(p, false); },
      onDrag: visit,
      onDragEnd: () => { const l = finish(); if (l) go(l.r, l.c, true, false, true); },
      onCancel: cancel,
    });
    build();
    host.append(board);
    if (typeof win.ResizeObserver === 'function') { ro = new win.ResizeObserver(() => layout()); ro.observe(board); }
    else { win.addEventListener('resize', layout); setTimeout(layout, 0); }
    // Browser zoom or a move to another screen changes devicePixelRatio but not the board's CSS size, so the
    // ResizeObserver stays silent and the canvas would blur: watch the resolution media query (re-armed each change).
    function onDpr() { watchDpr(); layout(); }
    function watchDpr() {
      if (mq) mq.removeEventListener('change', onDpr);
      mq = typeof win.matchMedia === 'function' ? win.matchMedia('(resolution: ' + (win.devicePixelRatio || 1) + 'dppx)') : null;
      if (mq && typeof mq.addEventListener === 'function') mq.addEventListener('change', onDpr); else mq = null;
    }
    if (canvas) watchDpr();
    let unsub = null;
    try { unsub = o.prefs && o.prefs.subscribe((k) => { if (k === 'coords') invalidate(); }); } catch (e) { /* prefs without subscribe */ }

    const need = (r, c) => { if (!isInt(r, 0, R - 1) || !isInt(c, 0, C - 1)) throw err('moveTo', 'cell outside the board', [r, c], RangeError); };
    return Object.freeze({
      el: board, canvas,
      get cursor() { return { r: cur.r, c: cur.c }; },
      moveTo(r, c, m = {}) { need(r, c); go(r, c, m.focus !== false, m.announce !== false); },
      focus: () => cells[cur.r][cur.c].focus(),
      refresh, command,
      cellEl: (r, c) => (cells[r] && cells[r][c]) || null,
      ctx() { // 2D context scaled so 1 unit = 1 CSS px
        const x = canvas && canvas.getContext('2d');
        if (x) x.setTransform(canvas.width / (board.clientWidth || 1), 0, 0, canvas.height / (board.clientHeight || 1), 0, 0);
        return x || null;
      },
      act: (name, value) => doAct(name, value),
      setOption(name, v) {
        if (!OPTS.test(name)) throw err('setOption', 'unknown option', name, RangeError);
        if (name === 'drag' && !DRAG.includes(v)) throw err('setOption', "drag must be false, 'paint' or 'path'", v, RangeError);
        o[name] = v;
        if (name === 'label') board.setAttribute('aria-label', v);
        if (name === 'drag') { cancel(); setTouch(); }
        invalidate();
      },
      resize(rows, cols) {
        if (!isInt(rows, 1, 60) || !isInt(cols, 1, 60)) throw err('resize', 'rows and cols must be integers 1-60', [rows, cols], RangeError);
        cancel(); const had = board.contains(doc.activeElement);
        R = rows; C = cols; warned = false; build(); layout();
        if (had) cells[cur.r][cur.c].focus({ preventScroll: true }); // rebuilt nodes: keep focus on the board
      },
      destroy() {
        if (stroke) { stroke = null; call(o.onStrokeCancel); } // never leave the game's history inside a stroke; say nothing
        ptr.destroy(); prs.destroy(); if (ro) ro.disconnect(); win.removeEventListener('resize', layout); if (mq) mq.removeEventListener('change', onDpr);
        doc.removeEventListener('keydown', onGlobalKey); if (typeof unsub === 'function') unsub(); board.remove();
      },
    });
  }

  PZ.input = Object.freeze({ version: '0.3.0', grid, pointer, press, style, announce, mirror, keyIntent, moveCursor, coordText, cellLabel,
    lineSummary, cellsOnLine, extendPath, helpText, TEXT, DEFAULT_KEYS });
})(globalThis.PZ = globalThis.PZ || {});
