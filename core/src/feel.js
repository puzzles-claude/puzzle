/* PZ.feel: game feel inside the sandbox: synthesized sounds, opt-in haptics, motion tokens, micro-animations,
 * ripple, confetti, the standard win sequence and a fair play timer. Contract: core/API.md §3.6.
 * API
 *   init({prefs, sounds}); play(name, {step, redo, delay}) -> bool   tap place remove undo error hint line solve edge
 *   sound.unlock() -> Promise<state>; sound.state(); sound.define(name, recipe(a, opts)); sound.names()
 *   haptic(pattern = 10) -> bool; MOTION; EASE; reduced() -> bool; motion(kind) -> {ms, easing, kind}
 *   pop(el), shake(el, {px, ms}), pulse(el, {ms}) -> Animation|null; flip(els) -> {play(ms) -> Promise}
 *   rippleDelays(rows, cols, from, {metric, stepMs, maxTotalMs}) -> ms[][]; ripple(getEl, {rows, cols, from})
 *   burst(count, seed) -> particles; celebrate({at, colors, count, ms, seed})
 *   win({cellEl, rows, cols, from, colors, cardMs = 700}) -> Promise<skipped>: the card opens at cardMs (at most 900);
 *     any tap or key skips to the end at once and is swallowed (it never lands on Undo or the board); reduced motion
 *     holds the solved board still for MOTION.winHold (300 ms) instead of animating
 *   idle({after = 3000, onChange}) -> {idle, poke, off}: html[data-pz-idle] after `after` ms without input or while
 *     hidden; CSS animations on .pz-ambient / [data-pz-ambient] pause. loop(step(dt)) -> {stop}: rAF only while awake
 *     (check 46: zero rAF while idle). No motion animates filter.
 *   timer({now, idleMs}) -> {start pause resume input complete elapsed running toJSON restore dispose}; formatTime(ms, {long})
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design/game-feel-and-ux.{md,sfx.js,ux.js}, visual-art-direction.kit.js; platform/probe-runtime.md;
 * research/design-system/jury/craft-engineering.md (skip, reduced-motion hold, no filter, idle rAF) */
(function (PZ) {
  'use strict';
  if (PZ.feel) { console.warn('PZ.feel loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, T = TypeError) => new T('PZ.feel.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const G = globalThis, doc = () => (typeof document === 'object' ? document : null);
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k); // so 'toString' is not a sound or a motion kind
  const MOTION = Object.freeze({ press: 80, select: 100, place: 140, error: 300, line: 350, rippleStep: 45, rippleMax: 900, winSettle: 150, winHold: 300, winPanel: 700 });
  const EASE = Object.freeze({ out: 'cubic-bezier(.2,.8,.2,1)', back: 'cubic-bezier(.34,1.56,.64,1)', inOut: 'cubic-bezier(.65,0,.35,1)' });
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
    if (!pref('sound', true)) return 'muted';
    return !ctx ? 'locked' : ctx.state === 'running' ? 'running' : 'suspended';
  }
  function play(name, opts) {
    const r = own(recipes, name) ? recipes[name] : null;
    opts = opts || {};
    if (!r) throw err('play', 'unknown sound', name, RangeError);
    const v = Math.min(1, Math.max(0, +pref('volume', 0.7) || 0)), gain = v * v * 0.9; // squared taper, capped at 0.9
    if (!ctx || !pref('sound', true) || !(gain > 0) || hidden()) return false;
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
    const go = (e) => { if (e && e.type === 'pointerdown' && e.pointerType !== 'mouse') return; if (pref('sound', true) && (!ctx || ctx.state !== 'running')) ensure(); };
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
  function style() { // feel's CSS, once: the reduced-motion flash and the idle pause; game CSS (unlayered) wins
    const d = doc();
    if (d && d.head && !d.querySelector('style[data-pz-css="feel"]')) {
      const s = d.createElement('style'); s.setAttribute('data-pz-css', 'feel');
      s.textContent = '@layer pz{.is-flash{box-shadow:inset 0 0 0 3px var(--pz-bad,CanvasText)}' +
        '[data-pz-idle] .pz-ambient,[data-pz-idle] [data-pz-ambient]{animation-play-state:paused!important}}';
      d.head.appendChild(s);
    }
  }
  function flip(elements) { // measure now; the game moves the DOM; play() animates each element from its old place
    const first = new Map();
    const fin = (x) => { try { x.finish(); } catch (e) { /* an infinite animation can't finish: leave it running */ } };
    for (const el of elements || []) { try { el.getAnimations().forEach(fin); first.set(el, el.getBoundingClientRect()); } catch (e) { /* not an element */ } }
    return { play(ms = 180) {
      if (reduced() || !(ms > 0)) return Promise.resolve();
      return settle([...first].map(([el, f]) => {
        const l = el.isConnected && el.getBoundingClientRect(), dx = l ? f.left - l.left : 0, dy = l ? f.top - l.top : 0;
        return dx || dy ? anim(el, [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: ms, easing: EASE.out }) : null;
      }));
    } };
  }

  // ---- ripple, confetti and the win sequence (game-feel-and-ux.md §4)
  const mid = (rows, cols) => ({ r: (rows - 1) >> 1, c: (cols - 1) >> 1 }); // default origin: the centre cell
  const METRIC = { chebyshev: (a, b) => Math.max(a, b), manhattan: (a, b) => a + b, euclid: (a, b) => Math.sqrt(a * a + b * b) };
  function rippleDelays(rows, cols, from, { metric = 'chebyshev', stepMs = MOTION.rippleStep, maxTotalMs = MOTION.rippleMax } = {}) {
    const ok = (n) => Number.isInteger(n) && n > 0;
    if (!ok(rows) || !ok(cols)) throw err('rippleDelays', 'rows and cols must be positive integers', rows + 'x' + cols);
    const f = from || mid(rows, cols), dist = METRIC[metric];
    if (!Number.isFinite(f.r) || !Number.isFinite(f.c)) throw err('rippleDelays', 'from must be {r, c}', JSON.stringify(from));
    if (!dist) throw err('rippleDelays', 'metric must be chebyshev, manhattan or euclid', metric, RangeError);
    const d = [];
    let max = 0;
    for (let r = 0; r < rows; r++) {
      d.push([]);
      for (let c = 0; c < cols; c++) { const v = dist(Math.abs(r - f.r), Math.abs(c - f.c)); d[r].push(v); max = Math.max(max, v); }
    }
    const step = max > 0 ? Math.min(stepMs, maxTotalMs / max) : 0; // the step shrinks so big boards still finish in time
    return d.map((row) => row.map((v) => Math.round(v * step)));
  }
  function ripple(getEl, { rows, cols, from, keyframes = POP } = {}, list = []) { // list: win() keeps the animations to skip them
    if (typeof getEl !== 'function') throw err('ripple', 'getEl must be a function(r, c)', getEl);
    const d = rippleDelays(rows, cols, from);
    if (reduced()) return Promise.resolve();
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let el = null;
      try { el = getEl(r, c); } catch (e) { /* no such cell: skip it */ }
      list.push(anim(el, keyframes, { duration: 320, delay: d[r][c], easing: EASE.out }));
    }
    return settle(list);
  }
  function burst(count = 80, seed = 1) { // pure: px/s velocities, spin in rad/s, size, colour index; + - * only
    const rnd = pm(seed), out = [], n = Math.min(500, Math.max(0, Math.floor(+count) || 0)); // Infinity -> 500, NaN -> 0
    for (let i = 0; i < n; i++) {
      out.push({ vx: (rnd() - .5) * 900, vy: -300 - rnd() * 600, spin: (rnd() - .5) * 20, w: 6 + rnd() * 6, h: 4 + rnd() * 4, c: i });
    }
    return out;
  }
  const OKABE = ['#e69f00', '#56b4e9', '#009e73', '#f0e442', '#0072b2', '#d55e00', '#cc79a7'];
  let stopConfetti = () => {};
  function celebrate({ at = null, colors = null, count = 80, ms = 1200, seed = 1 } = {}) {
    const d = doc(), cv = d && d.body && !reduced() && d.createElement('canvas'), g = cv && cv.getContext && cv.getContext('2d');
    if (!g || typeof requestAnimationFrame !== 'function') return Promise.resolve(false);
    let pal = colors && colors.length ? colors : null;
    if (!pal) try { pal = [1, 2, 3, 4, 5, 6].map((i) => PZ.theme.color('piece-' + i)); } catch (e) { /* no theme */ }
    if (!pal || !pal.every(Boolean)) pal = OKABE; // Okabe-Ito
    const W = G.innerWidth || 360, H = G.innerHeight || 640, dpr = Math.min(2, G.devicePixelRatio || 1), parts = burst(count, seed);
    let o = at && typeof at.getBoundingClientRect === 'function' ? at.getBoundingClientRect() : at;
    o = o && Number.isFinite(o.x) ? { x: o.x + (o.width || 0) / 2, y: o.y + (o.height || 0) / 2 } : { x: W / 2, y: H / 3 };
    cv.width = W * dpr; cv.height = H * dpr; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483646';
    d.body.appendChild(cv);
    return new Promise((ok) => {
      let over = false;
      const t0 = performance.now(), end = () => { if (!over) { over = true; cv.remove(); ok(true); } };
      stopConfetti = end;
      const frame = (now) => {
        const t = Math.max(0, now - t0) / 1000;
        if (over || t * 1000 >= ms) return end();
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
        g.globalAlpha = Math.min(1, 3 - 3 * t * 1000 / ms); // fade over the last third
        for (const p of parts) {
          const cos = Math.cos(p.spin * t) * dpr, sin = Math.sin(p.spin * t) * dpr;
          g.setTransform(cos, sin, -sin, cos, (o.x + p.vx * t) * dpr, (o.y + p.vy * t + 600 * t * t) * dpr);
          g.fillStyle = pal[p.c % pal.length]; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame); setTimeout(end, ms + 100); // rAF stops in hidden frames; the timeout still cleans up
    });
  }
  // The win sequence: settle, sound, haptic, ripple from the last move, confetti; then the card (shell.win). Any tap or
  // key skips: the ripple finishes, the confetti goes, the promise resolves at once with true. The skipping press is
  // swallowed, its click too, so it never lands on Undo or the board. Reduced motion holds the board still instead.
  function win({ cellEl, rows, cols, from, colors, cardMs = MOTION.winPanel } = {}) { // never after Solve or Reveal
    const red = reduced(), f = cellEl ? from || mid(rows, cols) : null, list = [], W = typeof G.removeEventListener === 'function' ? G : null;
    if (cellEl && typeof cellEl !== 'function') throw err('win', 'cellEl must be a function(r, c)', cellEl);
    if (cellEl) rippleDelays(rows, cols, f); // bad arguments throw now, not later in a timer
    const card = red ? MOTION.winHold : Math.min(900, Math.max(MOTION.winSettle, +cardMs || MOTION.winPanel));
    play('solve', { delay: MOTION.winSettle }); // scheduled now, sounds after the settle
    let done, over = false, swallowUntil = 0;
    const t1 = setTimeout(() => { // settle, then haptic, ripple from the last move and confetti from its cell
      haptic([15, 60, 15, 60, 30]);
      if (red) return;
      let at = null;
      if (f) { ripple(cellEl, { rows, cols, from: f }, list); try { at = cellEl(f.r, f.c); } catch (e) { /* no such cell */ } }
      celebrate({ at, colors });
    }, MOTION.winSettle);
    const eat = (e) => { e.preventDefault(); e.stopPropagation(); };
    const click = (e) => { if (Date.now() < swallowUntil) eat(e); W.removeEventListener('click', click, true); }; // the skip's own click
    const skip = (e) => { eat(e); swallowUntil = Date.now() + 800; finish(true); };
    const finish = (skipped) => {
      if (over) return;
      over = true; clearTimeout(t1); clearTimeout(t2);
      if (W) {
        W.removeEventListener('pointerdown', skip, true); W.removeEventListener('keydown', skip, true);
        setTimeout(() => W.removeEventListener('click', click, true), skipped ? 800 : 0);
      }
      if (skipped) { list.forEach((a) => { try { a && a.finish(); } catch (x) { /* gone */ } }); stopConfetti(); }
      done(skipped);
    };
    const t2 = setTimeout(() => finish(false), card);
    if (W) { W.addEventListener('pointerdown', skip, true); W.addEventListener('keydown', skip, true); W.addEventListener('click', click, true); }
    return new Promise((ok) => { done = ok; });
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

  PZ.feel = Object.freeze({ version: '0.3.0-pre', init, play, sound: Object.freeze({ unlock, state, define, names: () => Object.keys(recipes) }),
    haptic, MOTION, EASE, reduced, motion, pop, shake, pulse, flip, rippleDelays, ripple, burst, celebrate, win, idle, loop, timer, formatTime });
})(globalThis.PZ = globalThis.PZ || {});
