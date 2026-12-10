// html5-puzzle-engineering.dom.js
// Browser-only helpers for puzzle artifacts in a sandboxed iframe. Pairs with html5-puzzle-engineering.code.js.
// Tested in headless Chromium (Playwright) with mouse, touch (CDP touch events) and keyboard input; see the report.
// Paste the pieces you need into the single HTML file; each block is independent.
'use strict';

// ---------------------------------------------------------------------------
// A. Crisp canvas that tracks its CSS size and devicePixelRatio
// ---------------------------------------------------------------------------
// draw(ctx, cssWidth, cssHeight) is called with the context scaled so 1 unit = 1 CSS px.
// Uses device-pixel-content-box where supported (Chromium, Firefox 108+), else rounds CSS size * dpr.
function fitCanvas(canvas, draw, { alpha = true } = {}) {
  const ctx = canvas.getContext('2d', { alpha });
  let cssW = 0, cssH = 0, devW = 0, devH = 0, queued = false;
  function apply() {
    queued = false;
    if (!cssW || !cssH) return;
    if (canvas.width !== devW || canvas.height !== devH) { canvas.width = devW; canvas.height = devH; }
    ctx.setTransform(devW / cssW, 0, 0, devH / cssH, 0, 0);
    draw(ctx, cssW, cssH);
  }
  const ro = new ResizeObserver((entries) => {
    const e = entries[entries.length - 1];
    const box = e.contentBoxSize && e.contentBoxSize[0];
    cssW = box ? box.inlineSize : e.contentRect.width;
    cssH = box ? box.blockSize : e.contentRect.height;
    const dp = e.devicePixelContentBoxSize && e.devicePixelContentBoxSize[0];
    const dpr = window.devicePixelRatio || 1;
    devW = dp ? dp.inlineSize : Math.max(1, Math.round(cssW * dpr));
    devH = dp ? dp.blockSize : Math.max(1, Math.round(cssH * dpr));
    apply(); // ResizeObserver runs after layout and before paint, so drawing here avoids a stretched frame
  });
  try { ro.observe(canvas, { box: 'device-pixel-content-box' }); } catch (_) { ro.observe(canvas); }
  // Zoom or moving the window to another screen changes dpr without a resize in some engines.
  let mq;
  const watchDpr = () => {
    mq = matchMedia('(resolution: ' + (window.devicePixelRatio || 1) + 'dppx)');
    mq.addEventListener('change', () => { ro.disconnect(); try { ro.observe(canvas, { box: 'device-pixel-content-box' }); } catch (_) { ro.observe(canvas); } watchDpr(); }, { once: true });
  };
  watchDpr();
  return {
    ctx,
    redraw() { if (!queued) { queued = true; requestAnimationFrame(apply); } }, // coalesce many changes into one frame
    get size() { return { cssW, cssH, devW, devH }; },
    destroy() { ro.disconnect(); },
  };
}

// ---------------------------------------------------------------------------
// B. Pointer input for boards: tap, drag-to-paint, long-press, right-click, cancel
// ---------------------------------------------------------------------------
// cellAt(x, y) gets coordinates local to `el` in CSS px and returns a cell id (>= 0) or -1.
// Handlers: onDown(cell, info) onEnter(cell, info) onUp(cell, info) onCancel() onLongPress(cell, info)
// Optional toCR(cell) -> [col, row] and fromCR(col, row) -> cell enable gap filling on square grids.
// info = { button: 0 | 2, pointerType, shift, alt }. Only one pointer drives the board at a time.
function bindBoardPointer(el, opts) {
  const { cellAt, onDown, onEnter, onUp, onCancel, onLongPress, longPressMs = 450, slopPx = 10, toCR, fromCR } = opts;
  el.style.touchAction = 'none';                // no pan / pinch / double-tap zoom starting on the board
  el.style.userSelect = 'none'; el.style.webkitUserSelect = 'none';
  el.style.webkitTouchCallout = 'none';         // iOS: no callout on long-press
  let active = null; // { id, last, x0, y0, timer, info, moved, longFired }
  const local = (ev) => { const r = el.getBoundingClientRect(); return [ev.clientX - r.left - el.clientLeft, ev.clientY - r.top - el.clientTop]; };
  function visit(cell) {
    if (cell < 0 || cell === active.last) return;
    if (toCR && fromCR) {
      // Square grids: walk a Bresenham line so a fast drag never skips cells between two samples.
      let [c0, r0] = toCR(active.last); const [c1, r1] = toCR(cell);
      const dx = Math.abs(c1 - c0), dy = -Math.abs(r1 - r0), sx = c0 < c1 ? 1 : -1, sy = r0 < r1 ? 1 : -1;
      let err = dx + dy;
      while (c0 !== c1 || r0 !== r1) {
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; c0 += sx; }
        if (e2 <= dx) { err += dx; r0 += sy; }
        onEnter && onEnter(fromCR(c0, r0), active.info);
      }
    } else if (onEnter) onEnter(cell, active.info);
    active.last = cell;
  }
  function end(ev, cancelled) {
    if (!active || ev.pointerId !== active.id) return;
    clearTimeout(active.timer);
    const a = active; active = null;
    if (cancelled) { onCancel && onCancel(); return; }
    if (!a.longFired) onUp && onUp(a.last, a.info);
  }
  el.addEventListener('pointerdown', (ev) => {
    if (active || !ev.isPrimary) return;
    if (ev.pointerType === 'mouse' && ev.button !== 0 && ev.button !== 2) return;
    const [x, y] = local(ev); const cell = cellAt(x, y);
    if (cell < 0) return;
    ev.preventDefault();                          // no text selection, no emulated mouse events, no focus steal
    try { el.setPointerCapture(ev.pointerId); } catch (_) { /* pointer already gone */ }
    if (el.tabIndex >= 0) el.focus({ preventScroll: true });
    const info = { button: ev.button === 2 ? 2 : 0, pointerType: ev.pointerType, shift: ev.shiftKey, alt: ev.altKey };
    active = { id: ev.pointerId, last: cell, x0: ev.clientX, y0: ev.clientY, info, moved: false, longFired: false, timer: 0 };
    if (onLongPress && ev.pointerType !== 'mouse') {
      active.timer = setTimeout(() => { if (active && !active.moved) { active.longFired = true; onLongPress(active.last, active.info); } }, longPressMs);
    }
    onDown && onDown(cell, info);
  });
  el.addEventListener('pointermove', (ev) => {
    if (!active || ev.pointerId !== active.id) return;
    if (!active.moved && Math.hypot(ev.clientX - active.x0, ev.clientY - active.y0) > slopPx) { active.moved = true; clearTimeout(active.timer); }
    if (active.longFired) return;
    // Coalesced events give every hardware sample since the last frame (Chromium, Firefox, Safari 18.2+).
    const samples = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [];
    for (const s of samples.length ? samples : [ev]) { const [x, y] = local(s); visit(cellAt(x, y)); }
  });
  el.addEventListener('pointerup', (ev) => end(ev, false));
  el.addEventListener('pointercancel', (ev) => end(ev, true));
  el.addEventListener('lostpointercapture', (ev) => { if (active && ev.pointerId === active.id) end(ev, false); });
  el.addEventListener('contextmenu', (ev) => ev.preventDefault()); // right-click and Android long-press menus
  return { get dragging() { return !!active; } };
}

// ---------------------------------------------------------------------------
// C. Keyboard: one focus stop for the whole board, arrow keys move a cursor
// ---------------------------------------------------------------------------
// Canvas or SVG boards: the board element itself is focusable (tabindex=0) and keeps the cursor in state.
// keymap returns true when it handled the key, so only those keys get preventDefault (no page scroll).
function bindBoardKeys(el, { cols, rows, getCursor, setCursor, act, undo, redo, extra }) {
  if (!el.hasAttribute('tabindex')) el.tabIndex = 0;
  el.addEventListener('keydown', (ev) => {
    if (ev.isComposing) return;
    const [c, r] = getCursor();
    const mod = ev.ctrlKey || ev.metaKey;
    let handled = true;
    switch (ev.key) {
      case 'ArrowRight': setCursor(Math.min(cols - 1, c + 1), r); break;
      case 'ArrowLeft': setCursor(Math.max(0, c - 1), r); break;
      case 'ArrowDown': setCursor(c, Math.min(rows - 1, r + 1)); break;
      case 'ArrowUp': setCursor(c, Math.max(0, r - 1)); break;
      case 'Home': mod ? setCursor(0, 0) : setCursor(0, r); break;
      case 'End': mod ? setCursor(cols - 1, rows - 1) : setCursor(cols - 1, r); break;
      case 'PageUp': setCursor(c, Math.max(0, r - 5)); break;
      case 'PageDown': setCursor(c, Math.min(rows - 1, r + 5)); break;
      case ' ': case 'Enter': act(c, r, ev.shiftKey ? 2 : 0); break;
      case 'z': case 'Z':
        if (mod) { ev.shiftKey ? redo() : undo(); } else handled = false; break;
      case 'y': case 'Y': if (mod) redo(); else handled = false; break;
      default: handled = extra ? !!extra(ev, c, r) : false;
    }
    if (handled) ev.preventDefault();
  });
}

// ---------------------------------------------------------------------------
// D. Sound: unlock inside a real activation, never before; survive iOS "interrupted"
// ---------------------------------------------------------------------------
// HTML: pointerdown activates only for mouse; touch activates on pointerup/touchend. So unlock on
// pointerup, keydown and click, which covers every input type.
function createSound({ muted = false } = {}) {
  let ctx = null, master = null;
  const AC = window.AudioContext || window.webkitAudioContext;
  function ensure() {
    if (!AC) return null;
    try {
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination); }
      if (ctx.state !== 'running') ctx.resume().catch(() => {}); // 'suspended' (autoplay) or 'interrupted' (iOS)
    } catch (_) { ctx = null; }
    return ctx;
  }
  const unlock = () => ensure();
  for (const t of ['pointerup', 'keydown', 'click']) window.addEventListener(t, unlock, { capture: true, passive: true });
  return {
    get state() { return ctx ? ctx.state : 'none'; },
    set muted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.5; },
    get muted() { return muted; },
    // Short synthesized blip; call from input handlers. No files, nothing to load, no CSP issue.
    blip(freq = 660, ms = 70, type = 'triangle') {
      const c = ensure(); if (!c || muted || c.state !== 'running') return;
      const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.6, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
      o.connect(g).connect(master); o.start(t); o.stop(t + ms / 1000 + 0.02);
    },
  };
}

// ---------------------------------------------------------------------------
// E. Generators and solvers in a Worker built from a blob: URL, with timeout and cancel
// ---------------------------------------------------------------------------
// workerMain is a function(input, post) that returns (or resolves) the result; post(progress) reports progress.
// libs: array of functions/strings to inline into the worker (e.g. the core file's source text).
function runInWorker(workerMain, input, { libs = [], timeoutMs = 8000, onProgress } = {}) {
  const src = libs.map(String).join('\n;\n') +
    '\n;const __main = (' + String(workerMain) + ');\n' +
    'self.onmessage = async (e) => { try { const r = await __main(e.data, (p) => self.postMessage({ progress: p })); self.postMessage({ done: r }); }' +
    ' catch (err) { self.postMessage({ error: String(err && err.message || err) }); } };';
  let worker, url, cancel = () => {};
  const p = new Promise((resolve, reject) => {
    try {
      url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      worker = new Worker(url);
    } catch (err) { reject(Object.assign(new Error('worker-unavailable'), { cause: err })); return; }
    const timer = setTimeout(() => { cleanup(); reject(new Error('timeout')); }, timeoutMs);
    function cleanup() { clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url); }
    worker.onmessage = (e) => {
      const m = e.data;
      if ('progress' in m) { onProgress && onProgress(m.progress); return; }
      cleanup();
      if ('error' in m) reject(new Error(m.error)); else resolve(m.done);
    };
    worker.onerror = (e) => { e.preventDefault && e.preventDefault(); cleanup(); reject(new Error('worker-error: ' + (e.message || 'load failed'))); };
    cancel = () => { cleanup(); reject(new Error('cancelled')); };
    worker.postMessage(input);
  });
  p.cancel = () => cancel(); // e.g. the player pressed "New puzzle" again
  return p;
}
// Main-thread fallback: run a generator function* that yields often, in slices of ~8 ms per task.
function runSliced(gen, { sliceMs = 8 } = {}) {
  return new Promise((resolve, reject) => {
    const it = gen();
    const yieldTask = (globalThis.scheduler && scheduler.yield) ? () => scheduler.yield() : () => new Promise((r) => setTimeout(r, 0));
    (async () => {
      try {
        for (;;) {
          const t0 = performance.now(); let step;
          do { step = it.next(); } while (!step.done && performance.now() - t0 < sliceMs);
          if (step.done) return resolve(step.value);
          await yieldTask();
        }
      } catch (e) { reject(e); }
    })();
  });
}

// ---------------------------------------------------------------------------
// F. Boot: platform hot snapshot first, then local save, then a fresh puzzle
// ---------------------------------------------------------------------------
// Platform docs: register window.claude?.hot?.snapshot(() => state) with plain JSON, and boot through
// window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {}).
function boot(start, getSnapshot) {
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(getSnapshot);
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
}
// Save on the moments that matter. pagehide/visibilitychange are the last reliable chances on mobile.
function autosave(save, { debounceMs = 400 } = {}) {
  let t = 0;
  const now = () => { clearTimeout(t); t = 0; save(); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') now(); });
  window.addEventListener('pagehide', now);
  return () => { clearTimeout(t); t = setTimeout(now, debounceMs); }; // call after every committed move
}

// ---------------------------------------------------------------------------
// G. Environment signals: reduced motion, theme changes, visibility
// ---------------------------------------------------------------------------
function watchEnv({ onMotion, onTheme, onVisible }) {
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  onMotion && (onMotion(rm.matches), rm.addEventListener('change', () => onMotion(rm.matches)));
  // Canvas colours do not follow CSS: re-read custom properties when data-theme or the OS scheme changes.
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const fire = () => onTheme && onTheme(getComputedStyle(document.documentElement));
  new MutationObserver(fire).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  dark.addEventListener('change', fire);
  onVisible && document.addEventListener('visibilitychange', () => onVisible(document.visibilityState === 'visible'));
}
// Resolve a CSS colour (including light-dark() and var()) to rgb() for canvas.
function cssColor(varName, el = document.documentElement) {
  const probe = document.createElement('i'); probe.style.color = 'var(' + varName + ')'; probe.style.display = 'none';
  el.appendChild(probe); const c = getComputedStyle(probe).color; probe.remove(); return c;
}

// ---------------------------------------------------------------------------
// H. In-page dialog instead of alert/confirm/prompt (blocked in the artifact frame)
// ---------------------------------------------------------------------------
function ask(message, { ok = 'OK', cancel = 'Cancel' } = {}) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.innerHTML = '<form method="dialog"><p></p><menu style="display:flex;gap:8px;justify-content:flex-end;padding:0">' +
      '<button value="cancel" type="submit"></button><button value="ok" type="submit" autofocus></button></menu></form>';
    d.querySelector('p').textContent = message;
    const [bc, bo] = d.querySelectorAll('button'); bc.textContent = cancel; bo.textContent = ok;
    d.addEventListener('close', () => { resolve(d.returnValue === 'ok'); d.remove(); });
    document.body.appendChild(d);
    d.showModal(); // <dialog> works in a sandboxed frame without allow-modals
  });
}

// ---------------------------------------------------------------------------
// I. FLIP tile moves for DOM boards (transform-only, interruptible, reduced-motion aware)
// ---------------------------------------------------------------------------
// Usage: const play = flipPrepare(tiles); ...apply the new state to the DOM...; play(160).
function flipPrepare(elements) {
  const first = new Map();
  for (const el of elements) { el.getAnimations().forEach((a) => a.finish()); first.set(el, el.getBoundingClientRect()); }
  return function play(ms = 160) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 0;
    const anims = [];
    for (const [el, f] of first) {
      if (!el.isConnected) continue;
      const l = el.getBoundingClientRect();
      const dx = f.left - l.left, dy = f.top - l.top;
      if (!dx && !dy) continue;
      if (ms > 0) anims.push(el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.2,.8,.2,1)' }));
    }
    return Promise.all(anims.map((a) => a.finished.catch(() => {})));
  };
}

if (typeof self !== 'undefined') Object.assign(self, { PZDom: { fitCanvas, bindBoardPointer, bindBoardKeys, createSound, runInWorker, runSliced, boot, autosave, watchEnv, cssColor, ask, flipPrepare } });
