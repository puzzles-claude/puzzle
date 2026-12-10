/* PZ.feel: game feel inside the sandbox: synthesized sounds (off until the player turns them on), opt-in haptics,
 * motion tokens, micro-animations, light events, the standard win sequence, the idle demo and a fair play timer.
 * Contract: core/API.md §3.6.
 * API
 *   init({prefs, sounds}); play(name, {step, redo, delay}) -> bool   tap place remove undo error hint line solve edge
 *   sound.unlock() -> Promise<state>; sound.state(); sound.define(name, recipe(a, opts)); sound.names()
 *   haptic(pattern = 10) -> bool; MOTION; EASE; reduced() -> bool; motion(kind) -> {ms, easing, kind}
 *   pop(el), shake(el, {px, ms}), pulse(el, {ms}) -> Animation|null; rippleDelays(rows, cols, from, {metric, stepMs, maxTotalMs})
 *   light: {ignite(els, {step, max, dur, from, cls, delay}), expose(els, o), douse(els, {step, dur, delay}),
 *     sweep(layer, {dur, delay, cls}), stars(layer, [[x, y, r]], [[i, j]], {step, max})} -> ms until done
 *     each sets its end state at once (class is-on / is-out) and animates into it; skip = finish, idle = nothing running
 *   fx(grid, rows, cols) -> {layer, cells, clear()}   a light layer of one <i> per cell over a board
 *   still(compose(light))   end states with no motion; solve(compose, {cardAt = 760, hold = 300, breath = 120})
 *     -> Promise<skipped>: a held breath, then compose(light); resolves at cardAt (at most 800); reduced motion holds
 *     still for hold ms; any tap or key finishes every event at once and is swallowed (never lands on Undo or the board)
 *   win({cellEl, rows, cols, from, cardMs = 760, compose}) -> Promise<skipped>: solve() with the solve sound, a buzz and
 *     the board lit from the last move (or the game's compose)
 *   demo(play(light) -> cleanup?, {after = 4500, again = 15000, times = 2}) -> {stop, shown}: the idle demo; any input
 *     cancels it in the same frame and it never returns
 *   idle({after = 3000, onChange}) -> {idle, poke, off}: html[data-pz-idle] after `after` ms without input or while
 *     hidden; CSS animations on .pz-ambient / [data-pz-ambient] pause. loop(step(dt)) -> {stop}: rAF only while awake
 *     (check 46: zero rAF while idle). No motion animates filter.
 *   timer({now, idleMs}) -> {start pause resume input complete elapsed running completed toJSON restore dispose}; formatTime(ms, {long})
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design/game-feel-and-ux.{md,sfx.js,ux.js}, visual-art-direction.kit.js; platform/probe-runtime.md;
 * research/design-system/jury/craft-engineering.md (skip, reduced-motion hold, no filter, idle rAF);
 * research/design-system/direction-c2/DESIGN.md §3, §8, §9 (light events, the card at 760 ms) */
(function (PZ) {
  'use strict';
  if (PZ.feel) { console.warn('PZ.feel loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, T = TypeError) => new T('PZ.feel.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const G = globalThis, doc = () => (typeof document === 'object' ? document : null);
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k); // so 'toString' is not a sound or a motion kind
  const MOTION = Object.freeze({ press: 80, select: 100, place: 140, error: 300, line: 350, rippleStep: 45, rippleMax: 560, winSettle: 120, winHold: 300, winPanel: 760, cardMax: 800 });
  const EASE = Object.freeze({ out: 'cubic-bezier(.16,1,.3,1)', back: 'cubic-bezier(.34,1.56,.64,1)', inOut: 'cubic-bezier(.65,0,.35,1)' });
  let prefs = null;
  const pref = (k, d) => { try { const v = prefs.get(k); return v === undefined ? d : v; } catch (e) { return d; } };
  // Park-Miller LCG: exact in doubles, so the same seed gives the same numbers everywhere. Never Math.random.
  const pm = (seed) => { let s = (seed >>> 0) % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };

  // ---- sound: one AudioContext, created and resumed only inside a gesture; gain -> compressor -> speakers
  const FLOOR = 1e-4; // exponential ramps to 0 throw a RangeError, so "silence" is -80 dB
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const penta = (root, o) => { const s = Math.max(-5, Math.min(10, Math.round(+o.step || 0))); return hz(root + 12 * Math.floor(s / 5) + [0, 2, 4, 7, 9][(s % 5 + 5) % 5]); };
  const bell = (a, f, gain, ms, delay) => [[1, 1, 1], [2, .35, .6], [3, .12, .4]].forEach(([k, g, d]) => a.tone(f * k, ms * d, { gain: gain * g, attack: 3, delay }));
  const recipes = {
    tap: (a) => a.noise(30, { freq: 3200, q: 2.5, gain: .16 }),
    place: (a, o) => { const f = penta(60, o); a.noise(12, { filter: 'highpass', freq: 2500, gain: .05 }); a.tone(f * .75, 90, { glide: f * 1.5, gain: .17, attack: 3 }); },
    remove: (a) => a.tone(700, 80, { glide: 330, gain: .13, attack: 3 }),
    undo: (a, o) => [o.redo ? 72 : 76, o.redo ? 76 : 72].forEach((m, i) => a.tone(hz(m), 60 + 20 * i, { type: 'triangle', gain: .1, delay: 55 * i })),
    error: (a) => { a.tone(208, 140, { glide: 156, gain: .06, attack: 5 }); a.tone(196, 160, { glide: 147, gain: .14, attack: 5 }); },
    hint: (a) => [84, 88, 91].forEach((m, i) => a.tone(hz(m), 140, { type: 'triangle', gain: .06, attack: 3, delay: 45 * i })),
    line: (a, o) => bell(a, penta(72, o), .16, 550, 0),
    solve: (a) => { // C5 D5 E5 G5 A5 C6, 85 ms apart, the top note held over a soft G4
      for (let i = 0; i < 6; i++) bell(a, penta(72, { step: i }), i < 5 ? .12 : .15, i < 5 ? 400 : 1300, 85 * i);
      a.tone(hz(67), 1200, { gain: .07, attack: 20, delay: 425 });
    },
    edge: (a) => a.tone(180, 50, { type: 'triangle', gain: .08 }),
  };
  const DETUNE = { tap: 1, place: 1, remove: 1, error: 1, edge: 1 }; // +-12 cents against ear fatigue; tunes stay in tune
  const jitter = pm(0x2545f491);
  let ctx = null, master = null, vol = -1, pending = 0, wait = null, broken = false, ends = [], last = {}, noiseBuf = null, armed = false, unsub = null;
  const AC = () => G.AudioContext || G.webkitAudioContext || null;
  const active = () => { const u = typeof navigator === 'object' && navigator.userActivation; return u ? u.isActive : true; };
  const hidden = () => { const d = doc(); return !!d && d.visibilityState === 'hidden'; };
  function ensure() { // call from a gesture; resume() elsewhere stays pending forever (probe-runtime.md #22)
    const C = AC();
    if (!C || broken) return null;
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new C(); vol = -1; ends = []; last = {}; noiseBuf = null;
        const g = ctx.createGain(), k = ctx.createDynamicsCompressor();
        k.threshold.value = -18; k.knee.value = 12; k.ratio.value = 4; k.attack.value = .003; k.release.value = .25;
        g.connect(k); k.connect(ctx.destination); master = g;
      }
      if (ctx.state !== 'running') {
        if (active()) pending = Date.now(); // Safari first tap: sounds may be scheduled while this resume is pending
        wait = Promise.resolve(ctx.resume()).then(() => { pending = 0; }, () => { pending = 0; });
      }
    } catch (e) { broken = true; ctx = null; }
    return ctx;
  }
  function state() {
    if (broken || !AC()) return 'unavailable';
    if (!pref('sound', false)) return 'muted';
    return !ctx ? 'locked' : ctx.state === 'running' ? 'running' : 'suspended';
  }
  function play(name, opts) {
    const r = own(recipes, name) ? recipes[name] : null;
    opts = opts || {};
    if (!r) throw err('play', 'unknown sound', name, RangeError);
    const v = Math.min(1, Math.max(0, +pref('volume', 0.7) || 0)), gain = v * v * 0.9; // squared taper, capped at 0.9
    if (!ctx || !pref('sound', false) || !(gain > 0) || hidden()) return false;
    if (ctx.state !== 'running' && !(pending && Date.now() - pending < 1000)) return false; // nothing queued before unlock
    const now = ctx.currentTime;
    if (now - (last[name] ?? -1) < 0.035) return false; // same-sound gap
    ends = ends.filter((e) => e > now);
    if (ends.length >= 12) return false; // voice cap
    const t0 = now + 0.005 + Math.max(0, +opts.delay || 0) / 1000, cents = own(DETUNE, name) ? (jitter() * 2 - 1) * 12 : 0, nodes = [], srcs = [];
    let end = t0;
    const env = (p, t, peak, att, d) => { // FLOOR -> peak -> FLOOR, exponential both ways
      p.setValueAtTime(FLOOR, t); p.exponentialRampToValueAtTime(Math.max(peak, 2 * FLOOR), t + att); p.exponentialRampToValueAtTime(FLOOR, t + att + d);
    };
    const k = 2 ** (cents / 1200);
    function voice(src, head, ms, o, att) { // src (-> filter) -> envelope gain -> master; stopped once the tail is silent
      const t = t0 + (o.delay || 0) / 1000, g = ctx.createGain(), stop = t + att + ms / 1000 + 0.03;
      env(g.gain, t, o.gain ?? .15, att, ms / 1000); head.connect(g); g.connect(master);
      src.start(t); src.stop(stop); nodes.push(src, g); srcs.push(src); end = Math.max(end, stop);
      return t;
    }
    const a = { // the recipe kit: times in ms from a.t; gain is the voice peak
      t: t0,
      tone(f, ms, o = {}) {
        const osc = ctx.createOscillator();
        osc.type = o.type || 'sine';
        const t = voice(osc, osc, ms, o, (o.attack ?? 4) / 1000);
        osc.frequency.setValueAtTime(f * k, t);
        if (o.glide) osc.frequency.exponentialRampToValueAtTime(o.glide * k, t + ms / 2000);
      },
      noise(ms, o = {}) {
        if (!noiseBuf) { // 0.25 s of xorshift noise, made once: deterministic, no Math.random
          noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate / 4), ctx.sampleRate);
          const ch = noiseBuf.getChannelData(0);
          for (let i = 0, s = 0x2545f491; i < ch.length; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; ch[i] = (s >>> 0) / 2147483648 - 1; }
        }
        const src = ctx.createBufferSource(), f = ctx.createBiquadFilter();
        src.buffer = noiseBuf; src.loop = true; src.connect(f); nodes.push(f);
        f.type = o.filter || 'bandpass'; f.Q.value = o.q ?? 1;
        const t = voice(src, f, ms, o, (o.attack ?? 1) / 1000);
        f.frequency.setValueAtTime((o.freq || 3000) * k, t);
      },
    };
    try {
      if (gain !== vol) { master.gain.setValueAtTime(gain, now); vol = gain; }
      r(a, opts);
      if (!srcs.length) return false;
    } catch (e) { console.warn('PZ.feel.play: ' + name + ' failed: ' + e); nodes.forEach((n) => { try { n.disconnect(); } catch (x) { /* already */ } }); return false; }
    let left = srcs.length; // free every node once the last source has ended
    srcs.forEach((s) => { s.onended = () => { if (--left === 0) nodes.forEach((n) => { try { n.disconnect(); } catch (x) { /* already */ } }); }; });
    ends.push(end); last[name] = now;
    return true;
  }
  function unlock() {
    ensure();
    return new Promise((ok) => { const fin = () => ok(state()); if (!ctx || !wait) return fin(); wait.then(fin); setTimeout(fin, 300); });
  }
  function define(name, recipe) {
    if (typeof name !== 'string' || !/^[a-z][\w-]*$/i.test(name)) throw err('sound.define', 'name must be a word', name);
    if (typeof recipe !== 'function') throw err('sound.define', 'recipe must be a function(a, opts)', recipe);
    recipes[name] = recipe;
  }
  function init(o) {
    o = o || {};
    Object.keys(o.sounds || {}).forEach((k) => define(k, o.sounds[k]));
    if (o.prefs !== undefined) { // replaced only when given: a later init({sounds}) must not unmute a muted player
      if (typeof unsub === 'function') unsub();
      prefs = o.prefs || null; // turning sound on from a click creates the context in that click
      unsub = prefs && typeof prefs.subscribe === 'function' ? prefs.subscribe((k, v) => { if (k === 'sound' && v && active()) ensure(); }) : null;
    }
    if (armed || typeof G.addEventListener !== 'function') return;
    armed = true; // user activations: mouse pointerdown (so a first drag stroke is heard), pointerup, keydown, click
    const go = (e) => { if (e && e.type === 'pointerdown' && e.pointerType !== 'mouse') return; if (pref('sound', false) && (!ctx || ctx.state !== 'running')) ensure(); };
    ['pointerdown', 'pointerup', 'keydown', 'click'].forEach((t) => G.addEventListener(t, go, { capture: true, passive: true }));
  }
  function haptic(pattern = 10) { // opt-in; vibrate() returns true even when the frame blocks it, so true is not proof
    const n = typeof navigator === 'object' ? navigator : null;
    if (!pref('haptics', false) || !n || typeof n.vibrate !== 'function') return false;
    try { return n.vibrate(pattern) !== false; } catch (e) { return false; }
  }

  // ---- motion: tokens, reduced-motion variants and WAAPI helpers (null when WAAPI is missing or motion is reduced)
  function reduced() {
    const m = pref('motion', 'auto'); // 'reduce' or 'full' decide; 'auto' or anything else follows the OS, as in PZ.theme
    if (m === 'reduce' || m === 'full') return m === 'reduce';
    try { if (PZ.theme && PZ.theme.reducedMotion) return !!PZ.theme.reducedMotion(); } catch (e) { /* fall through */ }
    try { return !!(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  function motion(kind) {
    const k = kind === 'shake' ? 'error' : kind;
    if (!own(MOTION, k)) throw err('motion', 'unknown kind', kind, RangeError);
    const out = k === 'error' ? 'shake' : k;
    return reduced() ? { ms: 0, easing: 'linear', kind: out === 'shake' ? 'flash' : out }
      : { ms: MOTION[k], easing: k === 'place' ? EASE.back : k === 'error' ? 'linear' : EASE.out, kind: out };
  }
  const anim = (el, frames, o) => { try { return el && typeof el.animate === 'function' ? el.animate(frames, o) : null; } catch (e) { return null; } };
  const settle = (list) => Promise.all(list.filter(Boolean).map((x) => x.finished.catch(() => {}))).then(() => {});
  const POP = [{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: 0.4 }, { transform: 'scale(1)' }];
  const pop = (el) => (reduced() ? null : anim(el, POP, { duration: MOTION.place, easing: EASE.back }));
  const PULSE = [{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }]; // never filter: it repaints
  const pulse = (el, { ms = MOTION.line } = {}) => (reduced() ? null : anim(el, PULSE, { duration: ms, easing: EASE.out }));
  const flashes = new WeakMap(); // el -> its flash timer, so a second wrong move on a cell gets its full flash
  function shake(el, { px = 6, ms = MOTION.error } = {}) {
    if (!reduced()) return anim(el, [0, -1, 1, -.7, .7, -.4, .4, -.15, 0].map((k) => ({ transform: 'translateX(' + k * px + 'px)' })), { duration: ms, easing: 'linear' });
    style();
    if (el && el.classList) {
      el.classList.add('is-flash'); clearTimeout(flashes.get(el));
      flashes.set(el, setTimeout(() => el.classList.remove('is-flash'), ms));
    }
    return null;
  }
  function style() { // feel's CSS, once: the reduced-motion flash, the idle pause and the light layer; game CSS (unlayered) wins
    if (PZ.input && PZ.input.style) PZ.input.style('feel', '.is-flash{box-shadow:inset 0 0 0 3px $bad}' +
      '[data-pz-idle] .pz-ambient,[data-pz-idle] [data-pz-ambient]{animation-play-state:paused!important}.is-out{opacity:0}' +
      '.pz-fx{position:absolute;inset:0;display:grid;grid-template-columns:repeat(var(--pz-cols,9),minmax(0,1fr));grid-auto-rows:1fr;padding:inherit;gap:inherit;' +
      'pointer-events:none;z-index:4;border-radius:inherit}.pz-fx>i{border-radius:calc(var(--pz-radius-sm,10px) * .7);opacity:0}' +
      '.pz-fx>i.is-on{opacity:1;box-shadow:inset 0 0 0 3px $glow,0 0 16px -3px $glow}.pz-fx>i.is-out{opacity:0}' +
      '.pz-fx>svg,.pz-sweep{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.pz-sweep{width:34%;opacity:0;' +
      'background:linear-gradient(90deg,transparent,color-mix(in oklab,$glow 55%,transparent),transparent)}' +
      '.pz-stars path{fill:$glow;transform-box:fill-box;transform-origin:center}.pz-stars line{stroke:$glow;stroke-width:.6;opacity:.7}' +
      '@media (forced-colors:active){.pz-fx,.pz-sweep{display:none}}');
  }

  // ---- light events (C2 §3): each sets its end state at once (a class), then animates opacity and transform into it
  // with fill 'backwards', so skipping is finish() and a finished event leaves zero running animations. Never filter.
  const mid = (rows, cols) => ({ r: (rows - 1) >> 1, c: (cols - 1) >> 1 }); // default origin: the centre cell
  const METRIC = { chebyshev: (a, b) => Math.max(a, b), manhattan: (a, b) => a + b };
  function rippleDelays(rows, cols, from, { metric = 'chebyshev', stepMs = MOTION.rippleStep, maxTotalMs = MOTION.rippleMax } = {}) {
    const ok = (n) => Number.isInteger(n) && n > 0;
    if (!ok(rows) || !ok(cols)) throw err('rippleDelays', 'rows and cols must be positive integers', rows + 'x' + cols);
    const f = from || mid(rows, cols), dist = METRIC[metric];
    if (!Number.isFinite(f.r) || !Number.isFinite(f.c)) throw err('rippleDelays', 'from must be {r, c}', JSON.stringify(from));
    if (!dist) throw err('rippleDelays', 'metric must be chebyshev or manhattan', metric, RangeError);
    const d = [];
    let max = 0;
    for (let r = 0; r < rows; r++) {
      d.push([]);
      for (let c = 0; c < cols; c++) { const v = dist(Math.abs(r - f.r), Math.abs(c - f.c)); d[r].push(v); max = Math.max(max, v); }
    }
    const step = max > 0 ? Math.min(stepMs, maxTotalMs / max) : 0; // the step shrinks so big boards still finish in time
    return d.map((row) => row.map((v) => Math.round(v * step)));
  }
  let A = [], quiet = 0;
  const run = (e, kf, o) => { if (!quiet && !reduced()) { const a = anim(e, kf, Object.assign({ fill: 'backwards', easing: EASE.out }, o)); if (a) A.push(a); } };
  const list = (els) => [].concat(els && typeof els.length === 'number' && typeof els !== 'string' ? [...els] : els).filter((e) => e && e.classList);
  const light = Object.freeze({
    ignite(els, { step = 55, max = 560, dur = 460, from = 'scale(.55)', cls = 'is-on', delay = 0 } = {}) { // -> ms until the last one is lit
      const e = list(els), s = e.length > 1 ? Math.min(step, max / (e.length - 1)) : 0;
      e.forEach((x, k) => { x.classList.add(cls); run(x, [{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: dur, delay: delay + k * s }); });
      return e.length ? delay + (e.length - 1) * s + dur : 0;
    },
    expose: (els, o) => light.ignite(els, Object.assign({ from: 'none', dur: 380, step: 70 }, o)), // a print developing: fade only
    douse(els, { step = 120, dur = 420, delay = 0 } = {}) { // artificial light fading out
      const e = list(els);
      e.forEach((x, k) => { x.classList.add('is-out'); run(x, [{ opacity: 1 }, { opacity: 0 }], { duration: dur, delay: delay + k * step, easing: 'ease-in' }); });
      return e.length ? delay + (e.length - 1) * step + dur : 0;
    },
    sweep(layer, { dur = 620, delay = 0, cls = '' } = {}) { // one band of light across the layer
      const d = doc(), b = d && layer && d.createElement('i');
      if (!b) return 0;
      b.className = 'pz-sweep ' + cls; b.setAttribute('aria-hidden', 'true'); layer.append(b);
      run(b, [{ opacity: 0, transform: 'translateX(-110%)' }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0, transform: 'translateX(300%)' }],
        { duration: dur, delay, easing: 'cubic-bezier(.45,.05,.35,1)' });
      return delay + dur;
    },
    stars(layer, pts, lines = [], { step = 26, max = 420 } = {}) { // pts [x, y, r] in 0..100 layer units; lines [i, j]
      const d = doc(), N = 'http://www.w3.org/2000/svg', s = d && layer && d.createElementNS(N, 'svg');
      if (!s) return 0;
      const mk = (t, a) => { const e = d.createElementNS(N, t); for (const k in a) e.setAttribute(k, a[k]); s.append(e); return e; };
      for (const [k, v] of [['viewBox', '0 0 100 100'], ['class', 'pz-stars'], ['aria-hidden', 'true']]) s.setAttribute(k, v);
      const ls = lines.map(([a, b]) => mk('line', { x1: pts[a][0], y1: pts[a][1], x2: pts[b][0], y2: pts[b][1] }));
      const ps = pts.map(([x, y, r]) => { const q = r * 0.28; return mk('path', { d: 'M' + [[0, -r], [q, -q], [r, 0], [q, q], [0, r], [-q, q], [-r, 0], [-q, -q]].map(([a, b]) => (x + a).toFixed(2) + ' ' + (y + b).toFixed(2)).join('L') + 'Z' }); });
      layer.append(s);
      const t = light.ignite(ps, { step, max, dur: 360, from: 'scale(0) rotate(-45deg)' });
      return Math.max(t, light.ignite(ls, { step: 50, max: 300, dur: 420, from: 'none', delay: t * 0.5 }));
    },
  });
  function fx(grid, rows, cols) { // the light layer over a board: one <i> per cell, aria-hidden; a new one replaces the old
    const g = grid && grid.el ? grid.el : grid, d = doc();
    if (!g || !d || typeof g.append !== 'function') throw err('fx', 'grid must be a Grid or an element', grid);
    style();
    const old = g.querySelector(':scope>.pz-fx'), layer = d.createElement('div'), cells = [];
    if (old) old.remove();
    layer.className = 'pz-fx'; layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < (rows | 0) * (cols | 0); i++) cells.push(layer.appendChild(d.createElement('i')));
    g.append(layer);
    return Object.freeze({ layer, cells, clear() { A.forEach((a) => a.cancel()); A = []; cells.forEach((i) => { i.className = ''; }); layer.querySelectorAll('svg,.pz-sweep').forEach((x) => x.remove()); } });
  }
  function still(compose) { quiet++; try { return compose(light); } finally { quiet--; } } // end states, no motion (a restored solve)
  // A light moment: a held breath (120 ms), then compose(light); the promise resolves at cardAt (reduced motion: hold, and
  // nothing moves). Any tap or key finishes every event at once, resolves with true and is swallowed (it never lands on
  // Undo or the board).
  function solve(compose, { cardAt = MOTION.winPanel, hold = MOTION.winHold, breath = MOTION.winSettle } = {}) {
    if (typeof compose !== 'function') throw err('solve', 'compose must be a function(light)', compose);
    const red = reduced(), W = typeof G.removeEventListener === 'function' ? G : null;
    let done, over = false, lit = false, swallowUntil = 0;
    const go = () => { if (!lit) { lit = true; try { (red ? still : (f) => f(light))(compose); } catch (e) { console.error(e); } } };
    const t1 = setTimeout(go, red ? 0 : breath);
    const eat = (e) => { e.preventDefault(); e.stopPropagation(); };
    const click = (e) => { if (Date.now() < swallowUntil) eat(e); W.removeEventListener('click', click, true); }; // the skip's own click
    const skip = (e) => { if (/^(Shift|Control|Alt|Meta)$/.test(e.key)) return; eat(e); swallowUntil = Date.now() + 800; finish(true); };
    const finish = (skipped) => {
      if (over) return;
      over = true; clearTimeout(t1); clearTimeout(t2);
      if (!lit) { quiet++; go(); quiet--; }
      if (W) {
        W.removeEventListener('pointerdown', skip, true); W.removeEventListener('keydown', skip, true);
        setTimeout(() => W.removeEventListener('click', click, true), skipped ? 800 : 0);
      }
      if (skipped) { A.forEach((a) => { try { a.finish(); } catch (x) { /* gone */ } }); A = []; }
      done(skipped);
    };
    const t2 = setTimeout(() => finish(false), red ? hold : Math.min(MOTION.cardMax, Math.max(MOTION.winSettle, +cardAt || MOTION.winPanel)));
    if (W) { W.addEventListener('pointerdown', skip, true); W.addEventListener('keydown', skip, true); W.addEventListener('click', click, true); }
    return new Promise((ok) => { done = ok; });
  }
  // The standard win: the solve sound and buzz after the held breath, then the board lights up from the last move (or
  // the game's own compose), and the card at cardMs (at most 800). Never after Solve or Reveal.
  function win({ cellEl, rows, cols, from, cardMs = MOTION.winPanel, compose } = {}) {
    if (cellEl && typeof cellEl !== 'function') throw err('win', 'cellEl must be a function(r, c)', cellEl);
    const f = cellEl ? from || mid(rows, cols) : null, d = f ? rippleDelays(rows, cols, f) : null; // bad arguments throw now
    play('solve', { delay: MOTION.winSettle });
    return solve((L) => {
      haptic([15, 60, 15, 60, 30]);
      if (compose) return compose(L);
      let g = null;
      try { g = f && cellEl(f.r, f.c).closest('.pz-grid'); } catch (e) { /* no such cell */ }
      if (g) fx(g, rows, cols).cells.forEach((e, i) => L.ignite(e, { delay: d[Math.floor(i / cols)][i % cols] }));
    }, { cardAt: cardMs });
  }
  // The idle demo (C18): play(light) after `after` ms with no input on the page, again `again` ms later, at most
  // `times` times; any input cancels it within the same frame (its animations and its classes go), then it never returns.
  function demo(play, { after = 4500, again = 15000, times = 2 } = {}) {
    if (typeof play !== 'function') throw err('demo', 'play must be a function(light) -> cleanup?', play);
    const d = doc();
    let n = 0, t = 0, mine = [], undo = null, off = false;
    const stop = () => { clearTimeout(t); mine.forEach((a) => a.cancel()); mine = []; if (typeof undo === 'function') try { undo(); } catch (e) { /* game code */ } undo = null; };
    const end = () => { off = true; stop(); if (d) for (const k of EV) d.removeEventListener(k, end, true); };
    const show = () => {
      if (off || reduced() || (d && d.hidden)) return;
      const before = A.length;
      try { undo = play(light); } catch (e) { console.error(e); }
      mine = A.splice(before); n++;
      const last = Math.max(0, ...mine.map((a) => { try { const x = a.effect.getComputedTiming(); return x.endTime; } catch (e) { return 0; } }));
      t = setTimeout(() => { stop(); if (n < times) t = setTimeout(show, again); }, last + 50);
    };
    const EV = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    if (d) for (const k of EV) d.addEventListener(k, end, { capture: true, passive: true });
    t = setTimeout(show, after);
    return Object.freeze({ stop: end, get shown() { return n; } });
  }

  // ---- idle: one watcher for the page. Input or becoming visible wakes it; loop() only asks for frames while awake.
  const idleFns = new Set();
  let idleOn = false, idleT = 0, idleMs = 3000, idleUp = false;
  function setIdle(v) {
    if (v === idleOn) return;
    idleOn = v;
    const r = doc() && doc().documentElement;
    if (r) { if (v) r.setAttribute('data-pz-idle', ''); else r.removeAttribute('data-pz-idle'); }
    idleFns.forEach((fn) => { try { fn(v); } catch (e) { console.error(e); } });
  }
  function poke() {
    clearTimeout(idleT);
    const d = doc();
    if (d && d.hidden) return setIdle(true);
    setIdle(false); idleT = setTimeout(() => setIdle(true), idleMs);
    if (idleT && idleT.unref) idleT.unref(); // node: never keeps a test process alive
  }
  function idle({ after, onChange } = {}) {
    const d = doc();
    if (after != null) { if (!(after >= 0)) throw err('idle', 'after must be ms >= 0', after, RangeError); idleMs = after; }
    if (typeof onChange === 'function') idleFns.add(onChange);
    if (d && !idleUp) {
      idleUp = true; style();
      for (const t of ['pointerdown', 'pointermove', 'keydown', 'wheel']) d.addEventListener(t, poke, { capture: true, passive: true });
      d.addEventListener('visibilitychange', poke);
    }
    poke();
    return Object.freeze({ get idle() { return idleOn; }, poke, off() { idleFns.delete(onChange); } });
  }
  function loop(step) {
    if (typeof step !== 'function') throw err('loop', 'step must be a function(dt)', step);
    if (typeof requestAnimationFrame !== 'function') return Object.freeze({ stop() {} });
    let id = 0, last = 0, on = true;
    const tick = (t) => { id = 0; if (!on || idleOn) return; const dt = last ? t - last : 0; last = t; if (step(dt) === false) return h.stop(); id = requestAnimationFrame(tick); };
    const wake = (v) => { if (!v && on && !id) { last = 0; id = requestAnimationFrame(tick); } };
    const w = idle({ onChange: wake }), h = Object.freeze({ stop() { on = false; w.off(); if (id) cancelAnimationFrame(id); id = 0; } });
    wake(idleOn);
    return h;
  }

  // ---- play timer: counts only while visible and within idleMs of the last input; frozen by complete()
  function timer({ now = () => performance.now(), idleMs = 60000 } = {}) {
    if (typeof now !== 'function') throw err('timer', 'now must be a function that returns ms', now); // not Date.now()
    if (typeof idleMs !== 'number' || !(idleMs > 0)) throw err('timer', 'idleMs must be a positive number', idleMs);
    let acc = 0, since = null, seen = 0, done = false, away = false; // away: start again when the page is visible
    const upto = (t) => Math.max(0, Math.min(t, seen + idleMs) - since); // idle time past idleMs is not counted
    const fold = () => { if (since != null) { acc += upto(now()); since = null; } };
    const T = {
      start() { if (!done && since == null) { if (hidden()) away = true; else since = seen = now(); } }, // a background tab waits
      pause() { fold(); away = false; },
      resume() { T.start(); },
      input() {
        if (done) return;
        if (hidden()) { away = true; return; }
        const t = now(); if (since != null && t - seen > idleMs) fold(); if (since == null) since = t; seen = t;
      },
      complete() { if (!done) { T.pause(); done = true; } return Math.round(acc); },
      elapsed: () => Math.round(acc + (since == null ? 0 : upto(now()))),
      get running() { return since != null && now() - seen <= idleMs; },
      get completed() { return done; },
      toJSON: () => ({ ms: T.elapsed(), completed: done }),
      restore(j) { acc = j && Number.isFinite(j.ms) && j.ms > 0 ? j.ms : 0; done = !!(j && j.completed); since = null; away = false; },
      dispose() { T.pause(); if (d && d.removeEventListener) d.removeEventListener('visibilitychange', vis); }, // a timer you replace
    };
    const d = doc(), vis = () => { if (hidden()) { away = away || T.running; fold(); } else if (away) { away = false; T.input(); } };
    if (d && d.addEventListener) d.addEventListener('visibilitychange', vis);
    return Object.freeze(T);
  }
  function formatTime(ms, { long = false } = {}) {
    const s = Number.isFinite(ms) && ms > 0 ? Math.floor(ms / 1000) : 0, h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60;
    if (long) { // '1 hour 5 seconds': zero units left out, except a lone '0 seconds'
      const parts = [[h, 'hour'], [m, 'minute'], [x, 'second']].filter(([n], i) => n || (i === 2 && !h && !m));
      return parts.map(([n, w]) => n + ' ' + w + (n === 1 ? '' : 's')).join(' ');
    }
    const two = (n) => String(n).padStart(2, '0');
    return h ? h + ':' + two(m) + ':' + two(x) : m + ':' + two(x);
  }

  PZ.feel = Object.freeze({ version: '0.4.0', init, play, sound: Object.freeze({ unlock, state, define, names: () => Object.keys(recipes) }),
    haptic, MOTION, EASE, reduced, motion, pop, shake, pulse, rippleDelays, light, fx, still, solve, win, demo, idle, loop, timer, formatTime });
})(globalThis.PZ = globalThis.PZ || {});
