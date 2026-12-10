/* accessibility.grid.js -- an accessible puzzle board for single-file HTML artifacts.
 *
 * Vanilla JS, no dependencies. Works as a classic <script> (sets window.A11yGrid) and as a
 * CommonJS module in node (pure helpers only; `node accessibility.grid.js` runs the self-test).
 *
 * What it implements (see accessibility.md for sources):
 *   - WAI-ARIA APG grid pattern: role=grid > role=row > role=gridcell, ONE tab stop, roving tabindex,
 *     arrows that stop at edges (data-grid behaviour, no wrapping), Home/End, Ctrl+Home/End, PageUp/PageDown.
 *   - Per-cell accessible names that front-load the value ("5, given, row 3, column 2"), with a
 *     player setting for where coordinates go (after / before / none) and how they are spoken.
 *   - One shared pair of live regions (polite + assertive), created empty at start-up, with the
 *     "repeat the same message" trick used by Lichess's screen-reader mode.
 *   - Edge-of-board feedback as speech, a sound cue hook, both, or nothing (player choice).
 *   - Board readouts on letter keys that are active only while the board has focus (WCAG 2.1.4):
 *     row, column, region, status, next/previous empty cell, help. Keys are remappable or removable.
 *   - Pointer: tap/click selects or acts; right-click is a shortcut for the secondary action;
 *     optional drag-painting that previews during the stroke and commits on pointer-up as one
 *     action (WCAG 2.5.2), always with tap-by-tap as the non-drag alternative (WCAG 2.5.7).
 *   - CSS: visible focus that survives forced-colors mode, non-colour cues for state, reduced motion,
 *     light / dark / unset theme via data-theme, cells sized from the board width.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.A11yGrid = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  // ---------------------------------------------------------------- pure helpers (node-testable)
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const DEFAULT_KEYS = { readRow: 'r', readCol: 'c', readRegion: 'g', status: 's', nextEmpty: 'n', help: '?' };
  const ARROWS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

  /** Translate a KeyboardEvent-like object into an intent, or null to let the key through untouched. */
  function keyIntent(e, opt) {
    opt = opt || {};
    const values = opt.values || [];
    const keys = Object.assign({}, DEFAULT_KEYS, opt.keys || {});
    const k = e.key;
    const mod = !!(e.ctrlKey || e.metaKey);
    if (e.altKey) return null; // Alt/Option combos: browser history, AT and OS commands
    if (ARROWS[k]) {
      if (mod) return null; // Ctrl+Arrow switches desktops on macOS; leave it alone everywhere
      return { type: 'move', dr: ARROWS[k][0], dc: ARROWS[k][1], paint: !!(e.shiftKey && opt.shiftPaint) };
    }
    if (k === 'Home') return { type: 'jump', to: mod ? 'first' : 'rowStart' };
    if (k === 'End') return { type: 'jump', to: mod ? 'last' : 'rowEnd' };
    if (k === 'PageUp') return { type: 'page', dir: -1 };
    if (k === 'PageDown') return { type: 'page', dir: 1 };
    if (mod && (k === 'z' || k === 'Z')) return { type: 'command', name: e.shiftKey ? 'redo' : 'undo' };
    if (mod && (k === 'y' || k === 'Y')) return { type: 'command', name: 'redo' };
    if (mod) return null; // every other Ctrl/Cmd shortcut belongs to the browser
    if (k === 'Enter' || k === ' ') return { type: 'action', name: e.shiftKey ? 'secondary' : 'primary' };
    if (k === 'Delete' || k === 'Backspace') return { type: 'action', name: 'clear' };
    if (k.length !== 1) return null; // Tab, Escape, F-keys... never handled: no keyboard trap
    const lower = k.toLowerCase();
    if (values.indexOf(k) >= 0) return { type: 'value', value: k };
    if (values.indexOf(lower) >= 0) return { type: 'value', value: lower };
    for (const name in keys) {
      const key = keys[name];
      if (!key || (key !== k && key !== lower)) continue;
      if (name === 'nextEmpty' && e.shiftKey && k !== '?') return { type: 'command', name: 'prevEmpty' };
      return { type: 'command', name: name };
    }
    return null;
  }

  /** Apply a navigation intent. Returns the new position and edge=true when nothing moved. */
  function moveCursor(pos, intent, dims) {
    const rows = dims.rows, cols = dims.cols;
    const pageRows = dims.pageRows || Math.max(1, Math.floor(rows / 2));
    let r = pos.r, c = pos.c;
    if (intent.type === 'move') { r += intent.dr; c += intent.dc; }
    else if (intent.type === 'page') r += intent.dir * pageRows;
    else if (intent.type === 'jump') {
      if (intent.to === 'rowStart') c = 0;
      else if (intent.to === 'rowEnd') c = cols - 1;
      else if (intent.to === 'first') { r = 0; c = 0; }
      else if (intent.to === 'last') { r = rows - 1; c = cols - 1; }
    }
    const nr = clamp(r, 0, rows - 1), nc = clamp(c, 0, cols - 1);
    return { r: nr, c: nc, edge: nr === pos.r && nc === pos.c };
  }

  function colName(c) { // 0 -> A, 25 -> Z, 26 -> AA
    let s = '', n = c + 1;
    while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }
  function coordText(r, c, style) {
    return style === 'a1' ? colName(c) + (r + 1) : 'row ' + (r + 1) + ', column ' + (c + 1);
  }
  /** Value first, coordinates where the player wants them (Lichess calls this "position style"). */
  function cellLabel(spoken, r, c, o) {
    o = o || {};
    if (o.coords === 'none') return spoken;
    const pos = coordText(r, c, o.coordStyle);
    return o.coords === 'before' ? pos + ', ' + spoken : spoken + ', ' + pos;
  }
  /** "Row 3: 5, 2 blank, 7" -- runs of a non-numeric word are counted, numbers are never merged. */
  function lineSummary(title, shorts) {
    const parts = [];
    for (let i = 0; i < shorts.length;) {
      let j = i;
      while (j < shorts.length && shorts[j] === shorts[i]) j++;
      const n = j - i, w = shorts[i];
      if (n > 1 && !/^\d+$/.test(w)) parts.push(n + ' ' + w);
      else for (let k = 0; k < n; k++) parts.push(w);
      i = j;
    }
    return title + ': ' + parts.join(', ');
  }
  /** Reading-order scan for the next cell matching pred, starting after (r,c). dir = +1 or -1. */
  function scan(r, c, rows, cols, dir, pred) {
    const n = rows * cols;
    for (let step = 1; step < n; step++) {
      const i = r * cols + c + dir * step;
      if (i < 0 || i >= n) return null;
      const rr = Math.floor(i / cols), cc = i % cols;
      if (pred(rr, cc)) return { r: rr, c: cc };
    }
    return null;
  }
  function helpText(opt) {
    const k = Object.assign({}, DEFAULT_KEYS, (opt && opt.keys) || {});
    const bits = ['Arrow keys move one cell and stop at the edge', 'Home and End go to the row ends',
      'Control plus Home or End go to the corners', 'Enter or Space acts on the cell', 'Shift plus Enter marks it',
      'Delete clears it', 'Control plus Z undoes'];
    const names = { readRow: 'reads the row', readCol: 'reads the column', readRegion: 'reads the region',
      status: 'reads progress', nextEmpty: 'jumps to the next empty cell, with Shift the previous one', help: 'repeats this help' };
    for (const n in names) if (k[n]) bits.push(JSON.stringify(k[n]) + ' ' + names[n]);
    return bits.join('. ') + '.';
  }

  // ---------------------------------------------------------------- announcer (one per document)
  let announcer = null;
  function getAnnouncer(doc) {
    if (announcer && announcer.doc === doc && doc.contains(announcer.polite)) return announcer;
    // Created empty at start-up and never display:none: injecting a live region together with its
    // text is the least reliable pattern (MDN, Scott O'Hara).
    const mk = (live) => {
      const el = doc.createElement('div');
      el.className = 'a11y-sr';
      el.setAttribute('aria-live', live);
      el.setAttribute('aria-atomic', 'true');
      doc.body.appendChild(el);
      return el;
    };
    const polite = mk('polite'), assertive = mk('assertive');
    let mirror = null;
    announcer = {
      doc: doc, polite: polite, assertive: assertive,
      setMirror(el) { mirror = el; }, // a visible status line for sighted players (same words)
      say(msg, priority) {
        if (!msg) return;
        const el = priority === 'assertive' ? assertive : polite;
        // Same text twice is not a DOM change; append a no-break space so it is spoken again (Lichess nvui).
        el.textContent = el.textContent === msg ? msg + '\u00a0' : msg;
        if (mirror) mirror.textContent = msg;
      },
    };
    return announcer;
  }

  // ---------------------------------------------------------------- CSS (injected once)
  const CSS = `
:root{--a11y-bg:#ffffff;--a11y-fg:#1b1b1f;--a11y-line:#6e6e78;--a11y-given:#e8e8ef;--a11y-fill:#1b1b1f;
--a11y-onfill:#ffffff;--a11y-focus:#0b57d0;--a11y-halo:#ffffff;--a11y-bad:#b3261e;--a11y-preview:#5f82d0}
:root[data-theme=dark]{--a11y-bg:#1c1c22;--a11y-fg:#f2f2f5;--a11y-line:#9a9aa6;--a11y-given:#2e2e38;--a11y-fill:#e9e9ee;
--a11y-onfill:#121216;--a11y-focus:#8ab4f8;--a11y-halo:#121216;--a11y-bad:#ff8a80;--a11y-preview:#5577bb}
@media (prefers-color-scheme:dark){:root:not([data-theme]){--a11y-bg:#1c1c22;--a11y-fg:#f2f2f5;--a11y-line:#9a9aa6;
--a11y-given:#2e2e38;--a11y-fill:#e9e9ee;--a11y-onfill:#121216;--a11y-focus:#8ab4f8;--a11y-halo:#121216;--a11y-bad:#ff8a80;--a11y-preview:#5577bb}}
.a11y-board{--gap:3px;--cell-max:64px;container-type:inline-size;display:grid;gap:var(--gap);margin-inline:auto;
width:min(100%,calc(var(--cols)*var(--cell-max) + (var(--cols) - 1)*var(--gap)));touch-action:manipulation;
-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.a11y-board.can-paint{touch-action:pinch-zoom}
.a11y-row{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:var(--gap)}
.a11y-cell{position:relative;aspect-ratio:1;display:grid;place-items:center;min-width:0;cursor:pointer;
font:500 calc(52cqi / var(--cols))/1 system-ui,-apple-system,"Segoe UI",sans-serif;font-variant-numeric:tabular-nums;
color:var(--a11y-fg);background:var(--a11y-bg);border:1px solid var(--a11y-line);border-radius:4px;
transition:background-color .12s ease-out,transform .12s ease-out}
.a11y-cell.is-given{font-weight:800;background:var(--a11y-given)}
.a11y-cell.is-filled{background:var(--a11y-fill);color:var(--a11y-onfill)}
.a11y-cell.is-preview{background:var(--a11y-preview)}
.a11y-cell.is-bad{border:3px dashed var(--a11y-bad);color:var(--a11y-bad)}
.a11y-cell.is-bad::after{content:"!";position:absolute;top:2px;right:4px;font:800 calc(28cqi / var(--cols))/1 system-ui,sans-serif}
.a11y-cell.is-filled.is-bad{color:var(--a11y-onfill)} /* the error colour on a shaded cell was only 2.6:1 (light) / 1.9:1 (dark) */
.a11y-cell:focus{outline:none}
.a11y-cell:focus-visible{outline:3px solid var(--a11y-focus);outline-offset:-5px;box-shadow:inset 0 0 0 5px var(--a11y-halo)}
.a11y-board:not(:focus-within) .a11y-cell.is-current{box-shadow:inset 0 0 0 2px var(--a11y-focus)}
.a11y-sr{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;
clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}
@media (hover:hover){.a11y-cell:hover{border-color:var(--a11y-fg)}}
@media (prefers-reduced-motion:reduce){.a11y-cell{transition:none}}
@media (forced-colors:active){
.a11y-cell{border-color:CanvasText}
.a11y-cell.is-given{border-width:2px}
.a11y-cell.is-filled{forced-color-adjust:none;background:CanvasText;color:Canvas}
.a11y-cell.is-bad{border:3px dashed CanvasText}
.a11y-cell.is-filled.is-bad{color:Canvas}
.a11y-board:not(:focus-within) .a11y-cell.is-current{outline:2px dashed Highlight;outline-offset:-4px} /* box-shadow is not drawn in forced colours */
.a11y-cell.is-preview{forced-color-adjust:none;background:Highlight;color:HighlightText}
.a11y-cell:focus-visible{outline:3px solid Highlight;outline-offset:-5px}}
`;
  function injectCSS(doc) {
    if (doc.querySelector('style[data-a11y-grid]')) return;
    const s = doc.createElement('style');
    s.setAttribute('data-a11y-grid', '');
    s.textContent = CSS;
    doc.head.appendChild(s);
  }

  // ---------------------------------------------------------------- the component
  /**
   * create(host, opts) -> controller
   * opts.rows, opts.cols                 board size
   * opts.label                           accessible name of the board (default "Board, R rows by C columns")
   * opts.describedBy                     id of a VISIBLE help/rules element
   * opts.cell(r,c) -> {text, spoken, short, given, filled, bad, empty}
   *        text: what is drawn; spoken: start of the cell's name ("5, given"); short: word for readouts
   * opts.onAction(r,c,name,value) -> message?   name: primary|secondary|clear|value|paint
   * opts.onStroke(cells, name) -> message?      drag-paint commit (one undoable step)
   * opts.commands {undo, redo, readRegion(r,c), status()} -> message?
   * opts.values                          keys that enter values, e.g. ['1','2','3','4']
   * opts.keys                            remap or null-out readout keys (see DEFAULT_KEYS)
   * opts.coords 'after'|'before'|'none', opts.coordStyle 'rc'|'a1'
   * opts.tapAction 'select'|'primary'|'secondary' or a function returning one
   * opts.dragPaint, opts.shiftPaint      enable painting strokes (pointer) / Shift+Arrow painting (keys)
   * opts.edgeFeedback 'speech'|'sound'|'both'|'none', opts.onCue(name) for sound/haptic hooks
   * opts.statusEl                        visible element that mirrors announcements
   */
  function create(host, opts) {
    const doc = host.ownerDocument;
    injectCSS(doc);
    const say = getAnnouncer(doc);
    if (opts.statusEl) say.setMirror(opts.statusEl);
    const R = opts.rows, C = opts.cols;
    const board = doc.createElement('div');
    board.className = 'a11y-board' + (opts.dragPaint ? ' can-paint' : '');
    board.setAttribute('role', 'grid');
    board.setAttribute('aria-label', opts.label || 'Board, ' + R + ' rows by ' + C + ' columns');
    if (opts.describedBy) board.setAttribute('aria-describedby', opts.describedBy);
    board.style.setProperty('--cols', String(C));
    const cells = [], cache = [];
    for (let r = 0; r < R; r++) {
      const row = doc.createElement('div');
      row.className = 'a11y-row';
      row.setAttribute('role', 'row');
      cells.push([]); cache.push([]);
      for (let c = 0; c < C; c++) {
        const el = doc.createElement('div');
        el.className = 'a11y-cell';
        el.setAttribute('role', 'gridcell');
        el.tabIndex = -1;
        el.dataset.r = r; el.dataset.c = c;
        const glyph = doc.createElement('span');
        glyph.setAttribute('aria-hidden', 'true'); // the name comes from aria-label
        el.appendChild(glyph);
        row.appendChild(el);
        cells[r].push(el); cache[r].push('');
      }
      board.appendChild(row);
    }
    host.appendChild(board);
    const cur = { r: 0, c: 0 };
    cells[0][0].tabIndex = 0;
    cells[0][0].classList.add('is-current');

    const st = { coords: opts.coords || 'after', coordStyle: opts.coordStyle || 'rc', edge: opts.edgeFeedback || 'speech' };

    function refresh() {
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const d = opts.cell(r, c);
        const label = cellLabel(d.spoken, r, c, st);
        const key = [label, d.text, d.given, d.filled, d.bad].join('|');
        if (cache[r][c] === key) continue;
        cache[r][c] = key;
        const el = cells[r][c];
        el.firstChild.textContent = d.text || '';
        el.setAttribute('aria-label', label);
        if (d.given) el.setAttribute('aria-readonly', 'true'); else el.removeAttribute('aria-readonly');
        if (d.bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
        el.classList.toggle('is-given', !!d.given);
        el.classList.toggle('is-filled', !!d.filled);
        el.classList.toggle('is-bad', !!d.bad);
      }
    }

    function moveTo(r, c, focus) {
      const old = cells[cur.r][cur.c];
      old.tabIndex = -1; old.classList.remove('is-current');
      cur.r = r; cur.c = c;
      const el = cells[r][c];
      el.tabIndex = 0; el.classList.add('is-current');
      if (focus !== false) el.focus(); // the browser scrolls it into view (APG roving tabindex)
    }
    function cue(name, speech) {
      if (st.edge === 'speech' || st.edge === 'both') say.say(speech, 'polite');
      if ((st.edge === 'sound' || st.edge === 'both') && opts.onCue) opts.onCue(name);
    }
    function act(name, value) {
      if (name === 'select') return;
      const msg = opts.onAction && opts.onAction(cur.r, cur.c, name, value);
      refresh();
      if (msg) say.say(msg, 'polite');
    }
    function line(kind) {
      const shorts = [];
      if (kind === 'row') for (let c = 0; c < C; c++) shorts.push(opts.cell(cur.r, c).short);
      else for (let r = 0; r < R; r++) shorts.push(opts.cell(r, cur.c).short);
      return lineSummary(kind === 'row' ? 'Row ' + (cur.r + 1) : 'Column ' + (cur.c + 1), shorts);
    }
    function command(name) {
      const cmd = opts.commands || {};
      let msg = null;
      if (name === 'undo' || name === 'redo') { msg = cmd[name] ? cmd[name]() : null; refresh(); }
      else if (name === 'readRow') msg = line('row');
      else if (name === 'readCol') msg = line('col');
      else if (name === 'readRegion') msg = cmd.readRegion ? cmd.readRegion(cur.r, cur.c) : null;
      else if (name === 'status') msg = cmd.status ? cmd.status() : null;
      else if (name === 'help') msg = cmd.help ? cmd.help() : helpText(opts);
      else if (name === 'nextEmpty' || name === 'prevEmpty') {
        const hit = scan(cur.r, cur.c, R, C, name === 'nextEmpty' ? 1 : -1, (r, c) => !!opts.cell(r, c).empty);
        if (hit) moveTo(hit.r, hit.c); else msg = name === 'nextEmpty' ? 'No more empty cells after this one' : 'No empty cells before this one';
      }
      if (msg) say.say(msg, 'polite');
    }

    function onKey(e) {
      if (!e.target.closest || !e.target.closest('[role=gridcell]')) return;
      if (stroke && !stroke.cancelled && e.key === 'Escape') { cancelStroke(); e.preventDefault(); return; }
      const intent = keyIntent(e, opts);
      if (!intent) return;
      e.preventDefault(); // only for keys we handle: Tab, Escape and the rest still work
      if (intent.type === 'move' || intent.type === 'jump' || intent.type === 'page') {
        const to = moveCursor(cur, intent, { rows: R, cols: C, pageRows: opts.pageRows });
        if (to.edge && intent.type !== 'jump') return cue('edge', 'Edge of board');
        moveTo(to.r, to.c);
        if (intent.paint) act('paint');
      } else if (intent.type === 'action') act(intent.name);
      else if (intent.type === 'value') act('value', intent.value);
      else command(intent.name);
    }

    // ---- pointer: tap selects/acts; optional drag-paint previews and commits on pointer-up
    let stroke = null, suppressClick = false, tapCell = null;
    const cellAt = (x, y) => { const el = doc.elementFromPoint(x, y); return el && el.closest && board.contains(el) ? el.closest('[role=gridcell]') : null; };
    function clearPreview(s) { s.list.forEach((el) => el.classList.remove('is-preview')); }
    function cancelStroke() { // Escape or pointercancel: nothing is applied (WCAG 2.5.2 "abort")
      if (!stroke || stroke.cancelled) return;
      clearPreview(stroke); stroke.cancelled = true;
      say.say('Stroke cancelled', 'polite');
    }
    function swallowNextClick() { suppressClick = true; setTimeout(() => { suppressClick = false; }, 0); }
    function onDown(e) {
      if (!opts.dragPaint || e.button !== 0) return;
      const el = e.target.closest && e.target.closest('[role=gridcell]');
      if (!el) return;
      stroke = { id: e.pointerId, list: [el], seen: new Set([el]), cancelled: false };
      el.classList.add('is-preview');
      board.setPointerCapture(e.pointerId);
    }
    function onMove(e) {
      if (!stroke || stroke.cancelled || e.pointerId !== stroke.id) return;
      const el = cellAt(e.clientX, e.clientY);
      if (el && !stroke.seen.has(el)) { stroke.seen.add(el); stroke.list.push(el); el.classList.add('is-preview'); }
    }
    function onUp(e) {
      if (!stroke || e.pointerId !== stroke.id) return;
      const s = stroke; stroke = null;
      clearPreview(s);
      if (s.cancelled) return swallowNextClick();
      if (s.list.length < 2) { // a plain tap: the click handler does it. Pointer capture retargets that
        tapCell = s.list[0];   // click to the board, so remember which cell was tapped
        setTimeout(() => { tapCell = null; }, 0);
        return;
      }
      swallowNextClick(); // click is dispatched right after pointerup, before this timeout runs
      const last = s.list[s.list.length - 1];
      moveTo(+last.dataset.r, +last.dataset.c);
      const msg = opts.onStroke && opts.onStroke(s.list.map((el) => ({ r: +el.dataset.r, c: +el.dataset.c })), 'paint');
      refresh();
      if (msg) say.say(msg, 'polite');
    }
    function onFocusIn(e) { // focus that arrives any other way (a click, a screen reader, script) moves the tab stop too
      const el = e.target.closest && e.target.closest('[role=gridcell]');
      if (el && (+el.dataset.r !== cur.r || +el.dataset.c !== cur.c)) moveTo(+el.dataset.r, +el.dataset.c, false);
    }
    function onClick(e) {
      if (suppressClick) { suppressClick = false; return; }
      const el = (e.target.closest && e.target.closest('[role=gridcell]')) || tapCell;
      tapCell = null;
      if (!el) return;
      moveTo(+el.dataset.r, +el.dataset.c);
      const t = typeof opts.tapAction === 'function' ? opts.tapAction() : (opts.tapAction || 'primary');
      act(t);
    }
    function onContext(e) {
      const el = e.target.closest && e.target.closest('[role=gridcell]');
      if (!el || !opts.secondaryOnRightClick) return;
      e.preventDefault(); // right-click is a shortcut only; Shift+Enter and a mode button are the real paths
      moveTo(+el.dataset.r, +el.dataset.c);
      act('secondary');
    }
    board.addEventListener('keydown', onKey);
    board.addEventListener('click', onClick);
    board.addEventListener('contextmenu', onContext);
    board.addEventListener('pointerdown', onDown);
    board.addEventListener('pointermove', onMove);
    board.addEventListener('pointerup', onUp);
    board.addEventListener('pointercancel', (e) => { cancelStroke(); onUp(e); });
    board.addEventListener('focusin', onFocusIn);

    refresh();
    return {
      el: board, refresh: refresh, cursor: () => ({ r: cur.r, c: cur.c }),
      focus: () => cells[cur.r][cur.c].focus(),
      moveTo: (r, c, focus) => moveTo(r, c, focus),
      act: (name, value) => act(name, value), // for on-screen pads: they act on the current cell
      command: (name) => command(name), // for Undo / Check buttons and menus: same path as the keys
      announce: (msg, priority) => say.say(msg, priority),
      setOption(name, v) { st[name] = v; cache.forEach((row) => row.fill('')); refresh(); },
      destroy() { board.remove(); },
    };
  }

  // ---------------------------------------------------------------- node self-test (pure parts)
  function selfTest() {
    let checks = 0;
    const assert = (ok, m) => { checks++; if (!ok) throw new Error('FAIL ' + m); };
    const eq = (a, b, m) => assert(JSON.stringify(a) === JSON.stringify(b), m + ': ' + JSON.stringify(a) + ' !== ' + JSON.stringify(b));
    const K = (key, mods) => Object.assign({ key: key, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false }, mods || {});
    const o = { values: ['1', '2', '3', '4'] };
    eq(keyIntent(K('ArrowRight'), o), { type: 'move', dr: 0, dc: 1, paint: false }, 'right');
    eq(keyIntent(K('ArrowUp', { shiftKey: true }), { shiftPaint: true }), { type: 'move', dr: -1, dc: 0, paint: true }, 'shift paint');
    eq(keyIntent(K('ArrowLeft', { ctrlKey: true }), o), null, 'ctrl+arrow passes through');
    eq(keyIntent(K('ArrowLeft', { altKey: true }), o), null, 'alt+arrow passes through');
    eq(keyIntent(K('Home', { ctrlKey: true }), o), { type: 'jump', to: 'first' }, 'ctrl+home');
    eq(keyIntent(K('End'), o), { type: 'jump', to: 'rowEnd' }, 'end');
    eq(keyIntent(K('z', { metaKey: true }), o), { type: 'command', name: 'undo' }, 'cmd+z');
    eq(keyIntent(K('Z', { ctrlKey: true, shiftKey: true }), o), { type: 'command', name: 'redo' }, 'ctrl+shift+z');
    eq(keyIntent(K('y', { ctrlKey: true }), o), { type: 'command', name: 'redo' }, 'ctrl+y');
    eq(keyIntent(K('c', { ctrlKey: true }), o), null, 'ctrl+c is the browser copy');
    eq(keyIntent(K('Tab'), o), null, 'tab never handled');
    eq(keyIntent(K('Escape'), o), null, 'escape never handled');
    eq(keyIntent(K(' ', { shiftKey: true }), o), { type: 'action', name: 'secondary' }, 'shift+space');
    eq(keyIntent(K('Backspace'), o), { type: 'action', name: 'clear' }, 'backspace');
    eq(keyIntent(K('3'), o), { type: 'value', value: '3' }, 'digit value');
    eq(keyIntent(K('9'), o), null, 'digit outside the value set');
    eq(keyIntent(K('R', { shiftKey: true }), o), { type: 'command', name: 'readRow' }, 'R reads row');
    eq(keyIntent(K('N', { shiftKey: true }), o), { type: 'command', name: 'prevEmpty' }, 'shift+n');
    eq(keyIntent(K('?', { shiftKey: true }), o), { type: 'command', name: 'help' }, 'help');
    // a word game: letters are values, so readout keys must move off letters or be removed
    const w = { values: 'abcdefghijklmnopqrstuvwxyz'.split(''), keys: { readRow: '1', readCol: '2', readRegion: null, status: '3', nextEmpty: null } };
    eq(keyIntent(K('R', { shiftKey: true }), w), { type: 'value', value: 'r' }, 'letters are values in word games');
    eq(keyIntent(K('1'), w), { type: 'command', name: 'readRow' }, 'remapped readout');
    const d = { rows: 6, cols: 6, pageRows: 3 };
    eq(moveCursor({ r: 0, c: 5 }, { type: 'move', dr: 0, dc: 1 }, d), { r: 0, c: 5, edge: true }, 'no wrap at row end');
    eq(moveCursor({ r: 2, c: 2 }, { type: 'move', dr: 1, dc: 0 }, d), { r: 3, c: 2, edge: false }, 'down');
    eq(moveCursor({ r: 4, c: 1 }, { type: 'page', dir: 1 }, d), { r: 5, c: 1, edge: false }, 'page clamps');
    eq(moveCursor({ r: 5, c: 1 }, { type: 'page', dir: 1 }, d), { r: 5, c: 1, edge: true }, 'page at last row');
    eq(moveCursor({ r: 3, c: 3 }, { type: 'jump', to: 'last' }, d), { r: 5, c: 5, edge: false }, 'ctrl+end');
    eq(coordText(2, 4, 'rc'), 'row 3, column 5', 'rc coords');
    eq(coordText(2, 4, 'a1'), 'E3', 'a1 coords');
    eq(colName(25) + colName(26) + colName(701) + colName(702), 'ZAAZZAAA', 'column names');
    eq(cellLabel('5, given', 2, 1), '5, given, row 3, column 2', 'label after');
    eq(cellLabel('blank', 0, 0, { coords: 'before', coordStyle: 'a1' }), 'A1, blank', 'label before');
    eq(cellLabel('filled', 0, 0, { coords: 'none' }), 'filled', 'label none');
    eq(lineSummary('Row 3', ['5', 'blank', 'blank', '7', '7', 'blank']), 'Row 3: 5, 2 blank, 7, 7, blank', 'line summary');
    eq(scan(0, 0, 3, 3, 1, (r, c) => r === 2 && c === 0), { r: 2, c: 0 }, 'scan forward');
    eq(scan(1, 1, 3, 3, -1, (r, c) => r === 0 && c === 2), { r: 0, c: 2 }, 'scan backward');
    eq(scan(2, 2, 3, 3, 1, () => true), null, 'scan past the end');
    assert(/Arrow keys move/.test(helpText({})) && /"r" reads the row/.test(helpText({})), 'help text');
    assert(!/reads the region/.test(helpText({ keys: { readRegion: null } })), 'help omits removed keys');
    console.log('accessibility.grid.js self-test passed (' + checks + ' checks)');
    return true;
  }
  if (typeof module === 'object' && typeof require !== 'undefined' && require.main === module) selfTest();

  return { create: create, keyIntent: keyIntent, moveCursor: moveCursor, coordText: coordText, colName: colName,
    cellLabel: cellLabel, lineSummary: lineSummary, scan: scan, helpText: helpText, getAnnouncer: getAnnouncer,
    DEFAULT_KEYS: DEFAULT_KEYS, CSS: CSS, selfTest: selfTest };
});
