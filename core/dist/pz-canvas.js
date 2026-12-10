/*! == CANVAS pz-canvas 0.2.0-pre sha256:876a6d68f38d62ba == Shared @puzzle canvas code. Do not edit; to upgrade, replace this whole block.
 * @puzzle canvas block 0.2.0-pre, built dev. Module: canvas 0.1.0. Optional: only boards drawn on a canvas (PZ.input.grid({render: 'overlay'}))
 * carry it, after <script id="pz-core">. Contract: core/API.md §3.12; the module header lists its API.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 * MIT, @puzzle
 */
/* ---- core/src/canvas.js ---- */
/* PZ.canvas: canvas-drawn boards, the optional pz-canvas block. PZ.input.grid({render: 'overlay'}) puts a canvas under
 * transparent cells, sized in device pixels and kept sharp through zoom and screen changes. Needs PZ.input.
 * Contract: core/API.md §3.12.
 * API
 *   attach(board, {win, layout}) -> {el, size(w, h, dpr), ctx(), destroy()}   called by PZ.input.grid (internal)
 *   Games draw through the Grid: grid.canvas, grid.ctx() (2D, scaled so 1 unit = 1 CSS px) and onLayout({width,
 *   height, cell, dpr}). Overlay boards have no gaps, so cell (r, c) is drawn at (c * cell, r * cell). version
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: core/CHANGES-0.2.md §9 (moved out of PZ.input for the 160 KiB gate); research/engineering/
 * html5-puzzle-engineering.dom.js (devicePixelRatio, the resolution media query) */
(function (PZ) {
  'use strict';
  if (PZ.canvas) { console.warn('PZ.canvas loaded twice; keeping the first copy'); return; }
  const CSS = '.pz-grid.is-overlay{gap:0;padding:0;background:none;box-shadow:none}.pz-grid.is-overlay .pz-row{gap:0}' +
    '.pz-grid.is-overlay .pz-cell{background:none;border-color:transparent;color:transparent}' +
    '.pz-grid>canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}';
  function attach(board, { win = globalThis, layout } = {}) {
    const doc = board.ownerDocument, el = doc.createElement('canvas');
    if (PZ.input && PZ.input.style) PZ.input.style('canvas', CSS, doc);
    el.setAttribute('aria-hidden', 'true');
    board.classList.add('is-overlay');
    let mq = null;
    // Browser zoom or a move to another screen changes devicePixelRatio but not the board's CSS size, so the
    // ResizeObserver stays silent and the canvas would blur: watch the resolution media query (re-armed each change).
    function onDpr() { watch(); if (typeof layout === 'function') layout(); }
    function watch() {
      if (mq) mq.removeEventListener('change', onDpr);
      mq = typeof win.matchMedia === 'function' ? win.matchMedia('(resolution: ' + (win.devicePixelRatio || 1) + 'dppx)') : null;
      if (mq && typeof mq.addEventListener === 'function') mq.addEventListener('change', onDpr); else mq = null;
    }
    watch();
    return Object.freeze({
      el,
      size(w, h, dpr) { const W = Math.round(w * dpr), H = Math.round(h * dpr); if (el.width !== W || el.height !== H) { el.width = W; el.height = H; } },
      ctx() { // 2D context scaled so 1 unit = 1 CSS px
        const x = typeof el.getContext === 'function' && el.getContext('2d');
        if (x) x.setTransform(el.width / (board.clientWidth || 1), 0, 0, el.height / (board.clientHeight || 1), 0, 0);
        return x || null;
      },
      destroy() { if (mq) mq.removeEventListener('change', onDpr); mq = null; },
    });
  }

  PZ.canvas = Object.freeze({ version: '0.1.0', attach });
})(globalThis.PZ = globalThis.PZ || {});
/* == END CANVAS == */
