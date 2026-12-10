/*! == SOUND pz-sound 0.2.0-pre sha256:c5ec06d96f503d27 == Shared @puzzle sound code. Do not edit; to upgrade, replace this whole block.
 * @puzzle sound block 0.2.0-pre, built dev. Module: sound 0.1.0. Optional: only pages with sound (off until the player turns it on)
 * carry it, after <script id="pz-core">. Contract: core/API.md §3.9; the module header lists its API.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 * MIT, @puzzle
 */
/* ---- core/src/sound.js ---- */
/* PZ.sound: the optional sound kit (the pz-sound block): synthesized sounds, off until the player turns Sound on
 * (C20). Without this block PZ.feel.play() returns false and the Sound settings row is hidden. Contract: core/API.md §3.9.
 * API
 *   init({prefs, sounds}); play(name, {step, redo, delay}) -> bool   tap place remove undo error hint line solve edge
 *   unlock() -> Promise<state>; state() -> 'unavailable'|'muted'|'locked'|'suspended'|'running'; define(name, recipe(a, opts)); names()
 *   PZ.feel.init calls init and PZ.feel.play calls play when the block is on the page
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design/game-feel-and-ux.sfx.js; research/platform/probe-runtime.md #22 (resume only in a gesture) */
(function (PZ) {
  'use strict';
  if (PZ.sound) { console.warn('PZ.sound loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, T = TypeError) => new T('PZ.sound.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const G = globalThis, doc = () => (typeof document === 'object' ? document : null);
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k); // so 'toString' is not a sound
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
    } catch (e) { console.warn('PZ.sound.play: ' + name + ' failed: ' + e); nodes.forEach((n) => { try { n.disconnect(); } catch { /* already */ } }); return false; }
    let left = srcs.length; // free every node once the last source has ended
    srcs.forEach((s) => { s.onended = () => { if (--left === 0) nodes.forEach((n) => { try { n.disconnect(); } catch { /* already */ } }); }; });
    ends.push(end); last[name] = now;
    return true;
  }
  function unlock() {
    ensure();
    return new Promise((ok) => { const fin = () => ok(state()); if (!ctx || !wait) return fin(); wait.then(fin); setTimeout(fin, 300); });
  }
  function define(name, recipe) {
    if (typeof name !== 'string' || !/^[a-z][\w-]*$/i.test(name)) throw err('define', 'name must be a word', name);
    if (typeof recipe !== 'function') throw err('define', 'recipe must be a function(a, opts)', recipe);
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

  PZ.sound = Object.freeze({ version: '0.1.0', init, play, unlock, state, define, names: () => Object.keys(recipes) });
})(globalThis.PZ = globalThis.PZ || {});
/* == END SOUND == */
