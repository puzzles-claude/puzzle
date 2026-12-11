/*! == WORDS pz-words 0.2.1 sha256:246a9366dc51b102 == Shared @puzzle words code. Do not edit; to upgrade, replace this whole block.
 * @puzzle words block 0.2.1, built 2026-12-11. Module: words 0.1.1. Optional: only word games (the page calls PZ.words)
 * carry it, after <script id="pz-core">. Contract: core/API.md §3.10; the module header lists its API.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 * MIT, @puzzle
 */
/* ---- core/src/words.js ---- */
/* PZ.words: the optional word kit (the pz-words block): the clue bar and the on-screen letter keys of a word game,
 * in the house look. Keys are 48 px tall (44 px at the least); on a narrow phone a key may be narrower than 44 px,
 * never narrower than 24 px, with 4 px between keys, which meets WCAG 2.5.8 (target size, minimum). The keys hide on
 * wide screens with a fine pointer and a hover (a real keyboard is there). Contract: core/API.md §3.10.
 * API
 *   keyboard(host, {onKey(letter), onDelete(), rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm⌫'], down, text}) -> {el, hide(on), reveal(board), destroy}
 *     keycap travel from pointer events (PZ.input.press); a key press never moves focus off the board; down: a key types on press
 *   cluebar(host, {onPrev(), onNext(), onTurn(), live, text}) -> {el, set(label, clue), hide(on), destroy}; live: a new clue is
 *     announced (not while the bar is hidden)
 *   board cells with cls 'is-word' (the current word) wear the mark colour; TEXT, version
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design-system/direction-c2/showcase.html (kit-word, Wide Awake), DESIGN.md §12; jury-2/VERDICT.md
 * (keys at least 44 px tall, the clue bar and keys go after the solve, the dark highlight) */
(function (PZ) {
  'use strict';
  if (PZ.words) { console.warn('PZ.words loaded twice'); return; }
  const err = (fn, what, got) => new TypeError('PZ.words.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const TEXT = Object.freeze({ letters: 'Letters', del: 'Delete', prev: 'Previous clue', next: 'Next clue', turn: '(switch direction)' });
  const words = (o) => (PZ.config ? PZ.config.text('words', TEXT, o) : { ...TEXT, ...o }); // TEXT, CONFIG.text.words, then text
  const CSS = '.pz-cell.is-word{background:$mark}.pz-cell.is-word.is-filled{background:$fill}' +
    '.pz-clue{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:6px;align-items:center;width:min(100%,34rem);margin:10px auto 8px}' +
    '.pz-clue>.pz-btn{padding:0}.pz-clue-t{min-height:52px;border:0;border-radius:12px;background:$mark;color:$ink;text-align:left;padding:6px 12px;' +
    'font:500 16px/1.25 $font;cursor:pointer}.pz-clue-t b{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase}' +
    '.pz-clue-t:focus-visible,.pz-key:focus-visible{outline:3px solid $focus;outline-offset:2px}' +
    '.pz-keys{display:grid;gap:6px;width:min(100%,34rem);margin:0 auto 4px}.pz-keys>div{display:flex;gap:4px;justify-content:center}' +
    '.pz-key{flex:1 1 0;max-width:46px;min-width:24px;height:48px;padding:0;border:0;border-radius:8px;background:$well;color:$ink;' +
    'font:700 17px $font;cursor:pointer;box-shadow:0 2px 0 $line;touch-action:manipulation;transition:transform .12s $spring}' +
    '.pz-key.is-wide{max-width:70px;flex-grow:1.6}.pz-key.is-down{transform:translateY(1.5px) scale(.965);box-shadow:none}' +
    '.pz-key svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}' +
    '.pz-root[data-pz-density=min] .pz-key{height:44px}.pz-words-off{display:none!important}' +
    '@media (min-width:900px) and (hover:hover) and (pointer:fine){.pz-keys{display:none}}' +
    '@media (forced-colors:active){.pz-key,.pz-clue-t{border:1px solid}}';
  const D = () => globalThis.document;
  function el(tag, a, ...kids) {
    const e = D().createElement(tag);
    for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]);
    e.append(...kids);
    return e;
  }
  const ready = (fn, host) => {
    if (!host || typeof host.append !== 'function') throw err(fn, 'host must be an element', host);
    if (!PZ.input || !PZ.input.style) throw err(fn, 'needs PZ.input (the pz-core block)', PZ.input);
    PZ.input.style('words', CSS);
  };
  const hide = (e) => (on = true) => { e.classList.toggle('pz-words-off', !!on); };
  function keyboard(host, o = {}) {
    ready('keyboard', host);
    if (typeof o.onKey !== 'function') throw err('keyboard', 'onKey must be a function(letter)', o.onKey);
    const T = words(o.text), kb = el('div', { class: 'pz-keys', role: 'group', 'aria-label': T.letters });
    for (const row of o.rows || ['qwertyuiop', 'asdfghjkl', 'zxcvbnm⌫']) {
      const r = el('div');
      for (const ch of row) {
        const del = ch === '⌫', b = el('button', { type: 'button', class: 'pz-key' + (del ? ' is-wide' : ''), 'aria-label': del ? T.del : ch.toUpperCase() });
        if (del) {
          const s = D().createElementNS('http://www.w3.org/2000/svg', 'svg'), p = D().createElementNS('http://www.w3.org/2000/svg', 'path');
          s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', 'M9 6h11v12H9l-6-6zM12 9l5 6M17 9l-5 6'); s.append(p); b.append(s);
        } else b.textContent = ch.toUpperCase();
        const go = () => (del ? o.onDelete && o.onDelete() : o.onKey(ch));
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (o.down && !e.button) go(); }); // the board keeps focus
        b.addEventListener('click', (e) => { if (!(o.down && e.detail)) go(); }); // down: a press types (a roll of two thumbs too); its click is not a second letter
        r.append(b);
      }
      kb.append(r);
    }
    host.append(kb);
    const pr = PZ.input.press(kb, { selector: '.pz-key' });
    return Object.freeze({ el: kb, hide: hide(kb),
      reveal(board) { // a short phone: bring the keys fully into view, and keep the board's top on screen
        const k = kb.getBoundingClientRect(), dy = Math.min(k.bottom - globalThis.innerHeight + 8, board ? board.getBoundingClientRect().top - 4 : 1e9);
        if (k.height && dy > 0) globalThis.scrollBy({ top: dy, behavior: PZ.feel && PZ.feel.reduced() ? 'instant' : 'smooth' });
      },
      destroy() { pr.destroy(); kb.remove(); } });
  }
  function cluebar(host, o = {}) {
    ready('cluebar', host);
    const T = words(o.text), num = el('b'), clue = el('span');
    let said = '', soon = null;
    const go = (label, fn, d) => {
      const b = el('button', { type: 'button', class: 'pz-btn pz-ico', 'aria-label': label, title: label });
      const s = D().createElementNS('http://www.w3.org/2000/svg', 'svg'), p = D().createElementNS('http://www.w3.org/2000/svg', 'path');
      s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'pz-icon'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); b.append(s);
      b.addEventListener('click', () => fn && fn());
      return b;
    };
    const t = el('button', { type: 'button', class: 'pz-clue-t' }, num, clue, el('span', { class: 'pz-sr' }, ' ' + T.turn));
    t.addEventListener('click', () => o.onTurn && o.onTurn());
    const bar = el('div', { class: 'pz-clue' }, go(T.prev, o.onPrev, 'M15 5l-7 7 7 7'), t, go(T.next, o.onNext, 'M9 5l7 7-7 7'));
    host.append(bar);
    const tell = () => { soon = null; const t = num.textContent + ': ' + clue.textContent; if (t !== said && bar.getClientRects().length) PZ.input.announce(said = t); }; // live: the clue the task ended on, while the bar shows
    return Object.freeze({ el: bar, hide: hide(bar), set(label, text) { num.textContent = String(label); clue.textContent = String(text); if (o.live && !soon) soon = Promise.resolve().then(tell); }, destroy() { bar.remove(); } });
  }
  PZ.words = Object.freeze({ version: '0.1.1', keyboard, cluebar, TEXT });
})(globalThis.PZ = globalThis.PZ || {});
/* == END WORDS == */
