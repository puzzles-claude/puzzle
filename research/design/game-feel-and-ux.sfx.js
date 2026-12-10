/*
 * game-feel-and-ux.sfx.js — procedural sound effects for calm puzzle games (Web Audio, no files).
 *
 * Part of the @puzzle research notes (research/design/game-feel-and-ux.md, section "Sound").
 * Original code written for @puzzle; no third-party code is included.
 *
 * Why synthesis: the artifact sandbox has no network fetch, the `assets` capability rejects audio,
 * and a data: URI per sound bloats the page. A few oscillators and one noise buffer cover the
 * whole puzzle vocabulary (tick, pick, place, remove, undo, redo, error, hint, chime, win, stuck).
 *
 * Rules this module follows (see the report for sources):
 *  - Create or resume the AudioContext only inside a user gesture (pointerup, keydown, click);
 *    before that, play() is a silent no-op. Never throws.
 *  - Never ramp a gain to exactly 0 with exponentialRampToValueAtTime: the Web Audio spec
 *    requires a RangeError for 0. Ramp to FLOOR (1e-4, about -80 dB) instead.
 *  - Quiet by default (peaks well under full scale), with a DynamicsCompressor as a safety
 *    limiter, so stacked sounds never clip.
 *  - Melodic sounds use a major pentatonic scale, so combo ladders and the win arpeggio never
 *    produce a dissonant interval.
 *  - Non-melodic sounds get small random pitch variation (default +/-12 cents) against ear fatigue.
 *  - Per-sound rate limit (default 35 ms) and a voice cap (default 12) so a drag across 20 cells
 *    does not produce a buzz.
 *  - Sound is never the only feedback; every call site also changes the picture.
 *
 * Browser:  <script src="game-feel-and-ux.sfx.js"></script>  ->  window.PZSfx
 *           const sfx = PZSfx.createSfx({ volume: 0.7 });  sfx.play('place', { step: 3 });
 * Node:     node game-feel-and-ux.sfx.js   runs a self-test against a strict mock AudioContext.
 */
(function (root) {
  'use strict';

  var FLOOR = 0.0001; // -80 dB: the "silence" target for exponential ramps (0 is a RangeError)
  var PENTA = [0, 2, 4, 7, 9]; // major pentatonic degrees in semitones

  function midiToHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  // step 0 = root, 1 = 2nd degree, ... 5 = root an octave up; negative steps go down.
  function pentaMidi(rootMidi, step) {
    var oct = Math.floor(step / 5), deg = ((step % 5) + 5) % 5;
    return rootMidi + 12 * oct + PENTA[deg];
  }
  function clamp(x, lo, hi) { return x < lo ? lo : x > hi ? hi : x; }

  // --- building blocks (each works on any BaseAudioContext, so OfflineAudioContext can render them)

  // Percussive amplitude envelope: FLOOR -> peak in `a` s, then exponential tail to FLOOR in `d` s.
  function envelope(param, t, peak, a, d) {
    param.setValueAtTime(FLOOR, t);
    param.exponentialRampToValueAtTime(Math.max(peak, FLOOR * 2), t + a);
    param.exponentialRampToValueAtTime(FLOOR, t + a + d);
  }

  // One oscillator voice. o: {freq, type, peak, a, d, glideTo, glideTime, cents}
  function tone(ctx, out, t, o) {
    var osc = ctx.createOscillator(), g = ctx.createGain();
    var cents = o.cents || 0;
    var f0 = o.freq * Math.pow(2, cents / 1200);
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f0, t);
    if (o.glideTo) {
      var f1 = o.glideTo * Math.pow(2, cents / 1200);
      osc.frequency.exponentialRampToValueAtTime(f1, t + (o.glideTime || o.d));
    }
    var a = o.a == null ? 0.004 : o.a, d = o.d == null ? 0.12 : o.d;
    envelope(g.gain, t, o.peak == null ? 0.2 : o.peak, a, d);
    osc.connect(g); g.connect(out);
    osc.start(t);
    var end = t + a + d + 0.03;
    osc.stop(end);
    return { node: osc, end: end };
  }

  var noiseCache = typeof WeakMap === 'function' ? new WeakMap() : null;
  function noiseBuffer(ctx) {
    var b = noiseCache && noiseCache.get(ctx);
    if (b) return b;
    var len = Math.floor(ctx.sampleRate * 0.25);
    b = ctx.createBuffer(1, len, ctx.sampleRate);
    var ch = b.getChannelData(0), seed = 0x2545F491;
    for (var i = 0; i < len; i++) { // xorshift32: deterministic, so renders are reproducible
      seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
      ch[i] = ((seed >>> 0) / 4294967296) * 2 - 1;
    }
    if (noiseCache) noiseCache.set(ctx, b);
    return b;
  }

  // Filtered noise burst. o: {dur, peak, filter, freq, q, a}
  function noise(ctx, out, t, o) {
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuffer(ctx);
    f.type = o.filter || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 3000, t);
    f.Q.setValueAtTime(o.q == null ? 1 : o.q, t);
    envelope(g.gain, t, o.peak == null ? 0.1 : o.peak, o.a == null ? 0.001 : o.a, o.dur || 0.03);
    src.connect(f); f.connect(g); g.connect(out);
    src.start(t);
    var end = t + (o.a || 0.001) + (o.dur || 0.03) + 0.02;
    src.stop(end);
    return { node: src, end: end };
  }

  // Bell-like chime from three harmonic partials with decreasing decay.
  // Returns the fundamental, which decays slowest, so voice counting (onended) covers the whole sound.
  // (Fixed in verification: it used to return the 3rd partial, which ends first.)
  function chime(ctx, out, t, freq, peak, d) {
    var parts = [[1, 1, 1], [2, 0.35, 0.6], [3, 0.12, 0.4]]; // [ratio, amplitude, decay factor]
    var longest = null;
    for (var i = 0; i < parts.length; i++) {
      var v = tone(ctx, out, t, { freq: freq * parts[i][0], type: 'sine', peak: peak * parts[i][1], a: 0.003, d: d * parts[i][2] });
      if (!longest || v.end > longest.end) longest = v;
    }
    return longest;
  }

  // --- the recipes. Each: function(ctx, out, t, opts) -> {node, end} of its longest voice.
  // opts.step: pentatonic step (combo ladders); opts.cents: detune; opts.intensity: 0..1 loudness scale.
  var RECIPES = {
    // Cursor move, hover, toggling a mark. ~30 ms. Played often, so the quietest sound.
    tick: function (ctx, out, t, o) {
      return noise(ctx, out, t, { filter: 'bandpass', freq: 3200 * Math.pow(2, (o.cents || 0) / 1200), q: 2.5, peak: 0.16 * o.intensity, dur: 0.03 });
    },
    // Picking up / selecting a piece: short soft upward blip.
    pick: function (ctx, out, t, o) {
      return tone(ctx, out, t, { freq: 520, glideTo: 640, glideTime: 0.05, type: 'triangle', peak: 0.14 * o.intensity, a: 0.004, d: 0.07, cents: o.cents });
    },
    // Placing a piece / filling a cell: a rounded "pop" (fast upward sine glide) plus a tiny click.
    // opts.step raises the pitch along the pentatonic scale for consecutive placements.
    place: function (ctx, out, t, o) {
      var f = midiToHz(pentaMidi(60, o.step || 0)); // C4 root
      noise(ctx, out, t, { filter: 'highpass', freq: 2500, q: 0.7, peak: 0.05 * o.intensity, dur: 0.012 });
      return tone(ctx, out, t, { freq: f * 0.75, glideTo: f * 1.5, glideTime: 0.045, type: 'sine', peak: 0.17 * o.intensity, a: 0.003, d: 0.09, cents: o.cents });
    },
    // Clearing a cell / removing a piece: the place gesture reversed, quieter.
    remove: function (ctx, out, t, o) {
      return tone(ctx, out, t, { freq: 700, glideTo: 330, glideTime: 0.06, type: 'sine', peak: 0.13 * o.intensity, a: 0.003, d: 0.08, cents: o.cents });
    },
    // Undo: two soft notes stepping down. Redo: stepping up.
    undo: function (ctx, out, t, o) {
      tone(ctx, out, t, { freq: midiToHz(76), type: 'triangle', peak: 0.1 * o.intensity, a: 0.004, d: 0.06, cents: o.cents });
      return tone(ctx, out, t + 0.055, { freq: midiToHz(72), type: 'triangle', peak: 0.1 * o.intensity, a: 0.004, d: 0.08, cents: o.cents });
    },
    redo: function (ctx, out, t, o) {
      tone(ctx, out, t, { freq: midiToHz(72), type: 'triangle', peak: 0.1 * o.intensity, a: 0.004, d: 0.06, cents: o.cents });
      return tone(ctx, out, t + 0.055, { freq: midiToHz(76), type: 'triangle', peak: 0.1 * o.intensity, a: 0.004, d: 0.08, cents: o.cents });
    },
    // Rule violation / wrong answer: a low, muffled "bonk" (two close low sines that beat),
    // not a buzzer. Short, so it informs without scolding.
    error: function (ctx, out, t, o) {
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.Q.setValueAtTime(0.7, t);
      lp.connect(out);
      tone(ctx, lp, t, { freq: 208, glideTo: 156, glideTime: 0.14, type: 'triangle', peak: 0.06 * o.intensity, a: 0.005, d: 0.14, cents: o.cents });
      return tone(ctx, lp, t, { freq: 196, glideTo: 147, glideTime: 0.14, type: 'sine', peak: 0.14 * o.intensity, a: 0.005, d: 0.16, cents: o.cents }); // longer voice last
    },
    // Hint shown: a quiet three-note sparkle, high and short.
    hint: function (ctx, out, t, o) {
      var last = null, notes = [84, 88, 91]; // C6 E6 G6
      for (var i = 0; i < notes.length; i++) {
        last = tone(ctx, out, t + i * 0.045, { freq: midiToHz(notes[i]), type: 'triangle', peak: 0.06 * o.intensity, a: 0.003, d: 0.14 });
      }
      return last;
    },
    // A line / row / region / word completed. opts.step climbs the scale for combos.
    chime: function (ctx, out, t, o) {
      var f = midiToHz(pentaMidi(72, o.step || 0)); // C5 root
      return chime(ctx, out, t, f, 0.16 * o.intensity, 0.55);
    },
    // Puzzle solved: rising pentatonic arpeggio, last note held, soft fifth underneath.
    // About 1.5 s; start it after the board's own win animation has begun (see report).
    win: function (ctx, out, t, o) {
      var steps = [0, 1, 2, 3, 4, 5], gap = o.gap || 0.085, last = null;
      for (var i = 0; i < steps.length; i++) {
        var lastNote = i === steps.length - 1;
        last = chime(ctx, out, t + i * gap, midiToHz(pentaMidi(72, steps[i])), (lastNote ? 0.15 : 0.12) * o.intensity, lastNote ? 1.3 : 0.4);
      }
      tone(ctx, out, t + (steps.length - 1) * gap, { freq: midiToHz(67), type: 'sine', peak: 0.07 * o.intensity, a: 0.02, d: 1.2 }); // G4
      return last;
    },
    // Out of moves / dead end (when the design has one): two soft notes falling a minor third.
    stuck: function (ctx, out, t, o) {
      tone(ctx, out, t, { freq: midiToHz(67), type: 'triangle', peak: 0.1 * o.intensity, a: 0.006, d: 0.16 });
      return tone(ctx, out, t + 0.13, { freq: midiToHz(64), type: 'triangle', peak: 0.1 * o.intensity, a: 0.006, d: 0.3 });
    }
  };
  var MELODIC = { chime: 1, win: 1, hint: 1, stuck: 1, undo: 1, redo: 1 }; // no random detune

  // Renders one recipe into any context/destination at time t. Used by createSfx and by tests.
  function renderInto(ctx, dest, name, t, opts) {
    var r = RECIPES[name];
    if (!r) throw new Error('unknown sound: ' + name);
    var o = {};
    opts = opts || {};
    for (var k in opts) if (Object.prototype.hasOwnProperty.call(opts, k)) o[k] = opts[k];
    o.intensity = clamp(o.intensity == null ? 1 : o.intensity, 0, 1.5);
    return r(ctx, dest, t, o);
  }

  // Master chain: gain (volume) -> compressor (safety limiter) -> destination.
  function buildMaster(ctx, gainValue) {
    var gain = ctx.createGain(), comp = ctx.createDynamicsCompressor();
    gain.gain.setValueAtTime(gainValue, ctx.currentTime);
    comp.threshold.setValueAtTime(-18, ctx.currentTime);
    comp.knee.setValueAtTime(12, ctx.currentTime);
    comp.ratio.setValueAtTime(4, ctx.currentTime);
    comp.attack.setValueAtTime(0.003, ctx.currentTime);
    comp.release.setValueAtTime(0.25, ctx.currentTime);
    gain.connect(comp); comp.connect(ctx.destination);
    return gain;
  }

  // Slider 0..1 -> gain. Squared, a rough perceptual taper; 1.0 maps to `maxGain`.
  function volumeToGain(v, maxGain) { v = clamp(+v || 0, 0, 1); return v * v * maxGain; }

  /**
   * createSfx(options) -> controller
   * options: { volume=0.7, muted=false, maxGain=0.9, variationCents=12, minGapMs=35,
   *            maxVoices=12, autoUnlock=true, target=window, AudioContextCtor }
   */
  function createSfx(options) {
    options = options || {};
    var volume = options.volume == null ? 0.7 : options.volume;
    var muted = !!options.muted;
    var maxGain = options.maxGain == null ? 0.9 : options.maxGain;
    var variation = options.variationCents == null ? 12 : options.variationCents;
    var minGap = (options.minGapMs == null ? 35 : options.minGapMs) / 1000;
    var maxVoices = options.maxVoices == null ? 12 : options.maxVoices;
    var target = options.target || (typeof window !== 'undefined' ? window : null);
    var AC = options.AudioContextCtor || (typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null);
    var ctx = null, master = null, voices = 0, lastAt = {}, rand = options.random || Math.random;

    function ensure() { // call only from a user-gesture handler
      if (!AC) return null;
      try {
        if (!ctx) { ctx = new AC(); master = buildMaster(ctx, muted ? 0 : volumeToGain(volume, maxGain)); }
        if (ctx.state !== 'running' && ctx.resume) { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
      } catch (e) { ctx = null; master = null; }
      return ctx;
    }
    function applyGain() {
      if (!ctx || !master) return;
      try { master.gain.setTargetAtTime(muted ? 0 : volumeToGain(volume, maxGain), ctx.currentTime, 0.015); } catch (e) {}
    }
    var unlockEvents = ['pointerup', 'keydown', 'click'];
    function unlockHandler() { ensure(); }
    if (options.autoUnlock !== false && target && target.addEventListener) {
      for (var i = 0; i < unlockEvents.length; i++) target.addEventListener(unlockEvents[i], unlockHandler, { capture: true, passive: true });
    }

    function hidden() { return typeof document !== 'undefined' && document.visibilityState === 'hidden'; }

    var api = {
      names: Object.keys(RECIPES),
      /** Plays a sound now (or `opts.delay` seconds later). Silent no-op until unlocked. Returns true if scheduled. */
      play: function (name, opts) {
        opts = opts || {};
        if (muted || !ctx || ctx.state !== 'running' || hidden()) return false;
        if (!RECIPES[name]) return false;
        var now = ctx.currentTime;
        if (lastAt[name] != null && now - lastAt[name] < minGap) return false; // rate limit per sound
        if (voices >= maxVoices) return false;                                  // voice cap
        lastAt[name] = now;
        var o = {}; for (var k in opts) if (Object.prototype.hasOwnProperty.call(opts, k)) o[k] = opts[k];
        if (o.cents == null && !MELODIC[name] && variation > 0) o.cents = (rand() * 2 - 1) * variation;
        try {
          var v = renderInto(ctx, master, name, now + 0.005 + (o.delay || 0), o);
          voices++;
          v.node.onended = function () { voices = Math.max(0, voices - 1); };
          return true;
        } catch (e) { return false; }
      },
      /** Call from a click/keydown handler if autoUnlock is off (for example a "Sound on" button). */
      unlock: function () { return !!ensure(); },
      get state() { return ctx ? ctx.state : 'none'; },
      get muted() { return muted; },
      set muted(m) { muted = !!m; applyGain(); },
      get volume() { return volume; },
      set volume(v) { volume = clamp(+v || 0, 0, 1); applyGain(); },
      /** Removes listeners and closes the context. */
      dispose: function () {
        if (target && target.removeEventListener) for (var i = 0; i < unlockEvents.length; i++) target.removeEventListener(unlockEvents[i], unlockHandler, { capture: true });
        if (ctx && ctx.close) { try { var p = ctx.close(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
        ctx = null; master = null;
      }
    };
    return api;
  }

  var PZSfx = { createSfx: createSfx, renderInto: renderInto, recipes: RECIPES, pentaMidi: pentaMidi, midiToHz: midiToHz, FLOOR: FLOOR };
  if (typeof module !== 'undefined' && module.exports) module.exports = PZSfx;
  if (root) root.PZSfx = PZSfx;

  // ---------------------------------------------------------------------------------------------
  // Node self-test: a strict mock that enforces the Web Audio rules this module depends on.
  // ---------------------------------------------------------------------------------------------
  if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
    var assert = require('assert');
    function MockParam(name) { this.name = name; this.events = []; this.value = 1; }
    MockParam.prototype._push = function (type, v, t) {
      if (!isFinite(v) || !isFinite(t)) throw new TypeError(this.name + ': non-finite');
      if (t < 0) throw new RangeError(this.name + ': negative time');
      var prev = this.events[this.events.length - 1];
      if (prev && t < prev.t - 1e-9) throw new Error(this.name + ': events out of order');
      this.events.push({ type: type, v: v, t: t }); return this;
    };
    MockParam.prototype.setValueAtTime = function (v, t) { return this._push('set', v, t); };
    MockParam.prototype.linearRampToValueAtTime = function (v, t) { return this._push('lin', v, t); };
    MockParam.prototype.exponentialRampToValueAtTime = function (v, t) {
      if (v === 0) throw new RangeError(this.name + ': exponential ramp to 0 (spec: RangeError)');
      var prev = this.events[this.events.length - 1];
      if (prev && prev.v * v < 0) throw new RangeError(this.name + ': exponential ramp across sign');
      return this._push('exp', v, t);
    };
    MockParam.prototype.setTargetAtTime = function (v, t, tc) { if (!(tc >= 0)) throw new RangeError('timeConstant'); return this._push('target', v, t); };
    function MockNode(ctx, kind) { this.ctx = ctx; this.kind = kind; this.out = []; ctx.nodes.push(this); }
    MockNode.prototype.connect = function (n) { if (!n || !n.kind) throw new TypeError('connect to non-node'); this.out.push(n); return n; };
    function Src(ctx, kind) { MockNode.call(this, ctx, kind); this.started = null; this.stopped = null; }
    Src.prototype = Object.create(MockNode.prototype);
    Src.prototype.start = function (t) { if (this.started != null) throw new Error('start twice'); this.started = t || 0; };
    Src.prototype.stop = function (t) { if (this.started == null) throw new Error('stop before start'); if (t < this.started) throw new RangeError('stop < start'); this.stopped = t; };
    function MockCtx() { this.nodes = []; this.sampleRate = 48000; this.currentTime = 0; this.state = 'suspended'; this.destination = new MockNode(this, 'destination'); }
    MockCtx.prototype.resume = function () { this.state = 'running'; return Promise.resolve(); };
    MockCtx.prototype.close = function () { this.state = 'closed'; return Promise.resolve(); };
    MockCtx.prototype.createGain = function () { var n = new MockNode(this, 'gain'); n.gain = new MockParam('gain'); return n; };
    MockCtx.prototype.createOscillator = function () { var n = new Src(this, 'osc'); n.frequency = new MockParam('frequency'); n.type = 'sine'; return n; };
    MockCtx.prototype.createBiquadFilter = function () { var n = new MockNode(this, 'biquad'); n.frequency = new MockParam('frequency'); n.Q = new MockParam('Q'); return n; };
    MockCtx.prototype.createBufferSource = function () { var n = new Src(this, 'buffer'); return n; };
    MockCtx.prototype.createDynamicsCompressor = function () { var n = new MockNode(this, 'comp'); ['threshold', 'knee', 'ratio', 'attack', 'release'].forEach(function (p) { n[p] = new MockParam(p); }); return n; };
    MockCtx.prototype.createBuffer = function (ch, len, sr) { var d = new Float32Array(len); return { numberOfChannels: ch, length: len, sampleRate: sr, getChannelData: function () { return d; } }; };

    // 1. Every recipe schedules legal automation, starts and stops every source, and ends in time.
    var budgets = { tick: 0.1, pick: 0.15, place: 0.15, remove: 0.15, undo: 0.2, redo: 0.2, error: 0.25, hint: 0.3, chime: 0.7, win: 2.0, stuck: 0.55 };
    Object.keys(RECIPES).forEach(function (name) {
      var c = new MockCtx(), dest = c.createGain();
      var v = renderInto(c, dest, name, 0.5, { step: 3, cents: 7 });
      assert.ok(v && v.node && v.end > 0.5, name + ' returns its longest voice');
      var srcs = c.nodes.filter(function (n) { return n.kind === 'osc' || n.kind === 'buffer'; });
      assert.ok(srcs.length > 0, name + ' makes sound');
      var lastStop = 0;
      srcs.forEach(function (s) { assert.ok(s.started >= 0.5 && s.stopped > s.started, name + ' start/stop'); lastStop = Math.max(lastStop, s.stopped); });
      assert.ok(lastStop - 0.5 <= budgets[name], name + ' duration ' + (lastStop - 0.5).toFixed(3) + ' s within budget');
      // The returned voice must be the last to stop, or the controller's voice cap releases early.
      assert.ok(Math.abs(v.end - lastStop) < 1e-9 && v.node.stopped === lastStop, name + ' returns the voice that stops last');
      c.nodes.filter(function (n) { return n.kind === 'gain'; }).forEach(function (g) {
        g.gain.events.forEach(function (e) { assert.ok(e.v <= 0.3, name + ' peak gain ' + e.v + ' stays quiet'); });
      });
    });
    // 2. Pentatonic mapping: steps 0..5 from C5 are C D E G A C.
    assert.deepStrictEqual([0, 1, 2, 3, 4, 5].map(function (s) { return pentaMidi(72, s); }), [72, 74, 76, 79, 81, 84]);
    assert.strictEqual(pentaMidi(72, -1), 69); // A4 below the root
    assert.ok(Math.abs(midiToHz(69) - 440) < 1e-9);

    // 3. Controller: silent before unlock, plays after a gesture, rate-limits, mutes, never throws.
    var listeners = {};
    var fakeTarget = { addEventListener: function (t, f) { listeners[t] = f; }, removeEventListener: function (t) { delete listeners[t]; } };
    var made = null;
    function Ctor() { made = new MockCtx(); return made; }
    var sfx = createSfx({ target: fakeTarget, AudioContextCtor: Ctor, random: function () { return 0.5; } });
    assert.strictEqual(sfx.play('place'), false, 'no sound before a gesture');
    assert.strictEqual(sfx.state, 'none');
    listeners.pointerup(); // simulated user gesture
    return Promise.resolve().then(function () {
      assert.strictEqual(sfx.state, 'running');
      assert.strictEqual(sfx.play('place', { step: 1 }), true);
      assert.strictEqual(sfx.play('place', { step: 2 }), false, 'rate limited within 35 ms');
      made.currentTime += 0.05;
      assert.strictEqual(sfx.play('place', { step: 2 }), true, 'plays again after the gap');
      assert.strictEqual(sfx.play('nope'), false, 'unknown name is a no-op');
      sfx.muted = true;
      made.currentTime += 0.05;
      assert.strictEqual(sfx.play('tick'), false, 'muted');
      sfx.muted = false; sfx.volume = 2; assert.strictEqual(sfx.volume, 1, 'volume clamps');
      sfx.dispose();
      assert.strictEqual(Object.keys(listeners).length, 0, 'listeners removed');
      // 4. No AudioContext at all (old browser, locked-down frame): everything is a silent no-op.
      var none = createSfx({ target: fakeTarget, AudioContextCtor: null });
      assert.strictEqual(none.unlock(), false); assert.strictEqual(none.play('win'), false);
      // 5. Constructor that throws (sandbox refusal): no exception escapes.
      var bad = createSfx({ target: fakeTarget, AudioContextCtor: function () { throw new Error('blocked'); } });
      assert.strictEqual(bad.unlock(), false);
      console.log('game-feel-and-ux.sfx.js self-test: OK (' + Object.keys(RECIPES).length + ' recipes)');
    }).catch(function (e) { console.error(e); process.exitCode = 1; });
  }
})(typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this));
