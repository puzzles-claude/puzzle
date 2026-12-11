'use strict';
// Unit tests for core/src/sound.js, the optional pz-sound block. Run: node --test core/test/sound.test.js   (node 22, no npm deps)
// Moved from feel.test.js with the code in 0.2 (CHANGES-0.2.md §9). PZ.feel.play() hands every call to PZ.sound.play()
// when the block is on the page, so these run feel and sound together: every recipe against a strict mock AudioContext
// (no ramp to <= 0, every node stopped and disconnected, <= 12 voices, the 35 ms same-sound gap, gain <= 0.9), the
// gesture unlock, Safari's pending resume, and C20: sound is off until the player turns it on.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const CORE = path.join(__dirname, '..');
const FEEL = fs.readFileSync(path.join(CORE, 'src', 'feel.js'), 'utf8');
const SRC = fs.readFileSync(path.join(CORE, 'src', 'sound.js'), 'utf8');
const J = (v) => JSON.parse(JSON.stringify(v)); // cross-realm values -> plain data
const FLOOR = 1e-4;
const isErr = (name, re = /./) => (e) => e.name === name && re.test(e.message);
const tick = () => new Promise((ok) => setImmediate(ok));
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---- a fresh vm context with feel and sound (only the given globals plus console). Math.random is a tripwire.
// F is PZ.feel with F.sound = PZ.sound, so F.play is the path games use.
function load(globals = {}) {
  const calls = { random: 0, warn: [], error: [] };
  const SafeMath = Object.create(Math);
  SafeMath.random = () => { calls.random++; throw new Error('Math.random called'); };
  const ctx = {
    console: { warn: (...a) => calls.warn.push(a.map(String).join(' ')), error: (...a) => calls.error.push(a.map(String).join(' ')), log() {} },
    Math: SafeMath,
  };
  Object.defineProperties(ctx, Object.getOwnPropertyDescriptors(globals)); // keeps getters (e.g. a throwing localStorage) unevaluated
  vm.createContext(ctx);
  vm.runInContext(FEEL, ctx, { filename: 'feel.js' });
  vm.runInContext(SRC, ctx, { filename: 'sound.js' });
  const F = Object.assign(Object.create(ctx.PZ.feel), { sound: ctx.PZ.sound });
  return { ctx, F, S: ctx.PZ.sound, calls };
}
// Timers and clocks for contexts that need them.
const timers = { setTimeout, clearTimeout, performance };

// ---- a prefs stub with the shape of PZ.state.prefs (get throws for unknown names, subscribe(fn(name, value, all)))
function makePrefs(values = {}) {
  const v = { sound: true, volume: 0.7, haptics: false, motion: 'auto', ...values }, subs = new Set();
  return {
    get(k) { if (!(k in v)) throw new TypeError('unknown pref ' + k); return v[k]; },
    set(k, x) { v[k] = x; subs.forEach((fn) => fn(k, x, { ...v })); return true; },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    subs,
  };
}

// ---- a strict mock of the Web Audio API: enforces the rules the module depends on and records everything
function makeAudio({ resume = 'ok', startState = 'suspended' } = {}) {
  const made = [];
  class Param {
    constructor(name, value = 1) { this.name = name; this.events = []; this.value = value; }
    push(type, v, t) {
      if (!Number.isFinite(v) || !Number.isFinite(t)) throw new TypeError(this.name + ': non-finite ' + v + ' @ ' + t);
      if (t < 0) throw new RangeError(this.name + ': negative time');
      const prev = this.events[this.events.length - 1];
      if (prev && t < prev.t - 1e-9) throw new Error(this.name + ': events out of order');
      this.events.push({ type, v, t }); return this;
    }
    setValueAtTime(v, t) { return this.push('set', v, t); }
    linearRampToValueAtTime(v, t) { return this.push('lin', v, t); }
    exponentialRampToValueAtTime(v, t) {
      if (v <= 0) throw new RangeError(this.name + ': exponential ramp to ' + v + ' (spec: RangeError for 0)');
      return this.push('exp', v, t);
    }
    setTargetAtTime(v, t, tc) { if (!(tc >= 0)) throw new RangeError('timeConstant'); return this.push('target', v, t); }
  }
  class Node {
    constructor(ctx, kind) { this.ctx = ctx; this.kind = kind; this.out = []; this.disconnected = false; ctx.nodes.push(this); }
    connect(n) { if (!n || !n.kind) throw new TypeError('connect to non-node'); if (n.ctx !== this.ctx) throw new Error('cross-context connect'); this.out.push(n); return n; }
    disconnect() { this.disconnected = true; }
  }
  class Src extends Node {
    constructor(ctx, kind) { super(ctx, kind); this.started = null; this.stopped = null; this.onended = null; }
    start(t = 0) { if (this.started != null) throw new Error('start twice'); this.started = t; }
    stop(t = 0) { if (this.started == null) throw new Error('stop before start'); if (t < this.started) throw new RangeError('stop < start'); this.stopped = t; }
  }
  class Ctx {
    constructor() {
      if (resume === 'ctor-throws') throw new Error('NotAllowedError: blocked');
      this.nodes = []; this.sampleRate = 48000; this.currentTime = 0; this.state = startState; this.resumes = 0;
      this.destination = new Node(this, 'destination');
      made.push(this);
    }
    resume() {
      this.resumes++;
      if (resume === 'never') return new Promise(() => {});
      if (resume === 'reject') return Promise.reject(new Error('NotAllowedError'));
      this.state = 'running'; return Promise.resolve();
    }
    close() { this.state = 'closed'; return Promise.resolve(); }
    createGain() { const n = new Node(this, 'gain'); n.gain = new Param('gain', 1); return n; }
    createOscillator() { const n = new Src(this, 'osc'); n.frequency = new Param('frequency', 440); n.type = 'sine'; return n; }
    createBiquadFilter() { const n = new Node(this, 'biquad'); n.frequency = new Param('frequency', 350); n.Q = new Param('Q', 1); n.type = 'lowpass'; return n; }
    createBufferSource() { const n = new Src(this, 'buffer'); n.buffer = null; n.loop = false; return n; }
    createDynamicsCompressor() { const n = new Node(this, 'comp'); for (const p of ['threshold', 'knee', 'ratio', 'attack', 'release']) n[p] = new Param(p, 0); return n; }
    createBuffer(ch, len, sr) { const d = new Float32Array(len); return { numberOfChannels: ch, length: len, sampleRate: sr, getChannelData: () => d }; }
    end() { for (const n of this.nodes) if (n instanceof Src && n.onended && !n.ended) { n.ended = true; n.onended(); } } // every source ends
  }
  return { Ctx, made };
}

// A window-like global set: listeners on the global, navigator with userActivation, a document stub.
function browserish({ audio = makeAudio(), activation = true, visibility = 'visible', extra = {} } = {}) {
  const listeners = {};
  const nav = { userActivation: { isActive: activation, hasBeenActive: activation } };
  const document = { visibilityState: visibility, listeners: {}, addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); } };
  const g = {
    ...timers, AudioContext: audio.Ctx, navigator: nav, document,
    addEventListener(t, f, o) { (listeners[t] = listeners[t] || []).push({ f, o }); },
    ...extra,
  };
  const env = load(g);
  return { ...env, listeners, nav, document, audio, gesture: (t = 'pointerup') => listeners[t].forEach((l) => l.f({ type: t, isTrusted: true })) };
}
// Unlocked: init with prefs, one pointerup, wait for the resume promise.
async function unlocked(opts = {}, prefValues = {}) {
  const b = browserish(opts);
  const prefs = makePrefs(prefValues);
  b.F.init({ prefs });
  b.gesture('pointerup');
  await tick();
  return { ...b, prefs, ctx: b.audio.made[0] };
}


test('module shape: header, node-safe load, frozen API, version, loading twice keeps the first copy; no forbidden APIs', () => {
  const head = SRC.slice(0, SRC.indexOf('*/'));
  assert.match(head, /^\/\* PZ\.sound:[\s\S]*\n \* API\n[\s\S]*ENGINE: games call this API; change CONFIG in the game, not this code/);
  const code = require('../build.js').stripComments(SRC);
  for (const bad of ['Math.random', '.innerHTML', 'eval(', 'new Function', 'fetch(', 'XMLHttpRequest', 'localStorage', 'http://', 'https://']) assert.ok(!code.includes(bad), bad);
  const ctx = vm.createContext({ console: { warn: (m) => ctx.warned = m, error() {}, log() {} } });
  vm.runInContext(SRC, ctx);
  const S = ctx.PZ.sound;
  assert.equal(S.version, '0.1.1');
  assert.deepEqual(Object.keys(S).sort(), ['define', 'init', 'names', 'play', 'state', 'unlock', 'version']);
  assert.ok(Object.isFrozen(S));
  vm.runInContext(SRC, ctx);
  assert.equal(ctx.PZ.sound, S);
  assert.match(ctx.warned, /PZ\.sound loaded twice/);
});

test('C20: sound is off by default: the core pref is false, and with no prefs the kit stays muted and silent', async () => {
  const st = vm.createContext({ console });
  vm.runInContext(fs.readFileSync(path.join(CORE, 'src', 'state.js'), 'utf8'), st);
  assert.equal(vm.runInContext('PZ.state.PREFS.sound', st), false);
  const b = browserish();
  b.F.init({});
  b.gesture('pointerup');
  await tick();
  assert.equal(b.audio.made.length, 0, 'no AudioContext is made while sound is off');
  assert.equal(b.F.sound.state(), 'muted');
  assert.equal(b.F.play('place'), false);
  const feelOnly = vm.createContext({ console });
  vm.runInContext(FEEL, feelOnly);
  assert.equal(vm.runInContext("PZ.feel.play('place')", feelOnly), false, 'without the block, PZ.feel.play is silent');
  assert.equal(vm.runInContext("PZ.feel.play('no-such-sound')", feelOnly), false, 'and never throws');
});

test('PZ.feel.win plays solve after the 120 ms held breath and buzzes once', async () => {
  const b = browserish();
  const vib = [];
  b.nav.vibrate = (p) => { vib.push(p); return true; };
  b.F.init({ prefs: makePrefs({ haptics: true }) });
  await b.F.sound.unlock();
  const ctx = b.audio.made[0];
  ctx.currentTime = 1;
  await b.F.win();
  const first = ctx.nodes.find((n) => n.kind === 'osc');
  assert.ok(Math.abs(first.started - 1.125) < 1e-9, 'solve is scheduled after the 120 ms breath: ' + first.started);
  assert.deepEqual(J(vib), [[15, 60, 15, 60, 30]], 'one win haptic, after the breath');
});

test('sound: unavailable without AudioContext; a throwing constructor never escapes', async () => {
  const { F } = load(timers);
  assert.equal(F.sound.state(), 'unavailable');
  assert.equal(F.play('tap'), false);
  assert.equal(await F.sound.unlock(), 'unavailable');
  const bad = browserish({ audio: makeAudio({ resume: 'ctor-throws' }) });
  bad.F.init({ prefs: makePrefs() });
  bad.gesture('click');
  assert.equal(bad.F.sound.state(), 'unavailable');
  assert.equal(bad.F.play('place'), false);
  assert.equal(await bad.F.sound.unlock(), 'unavailable');
});

test('sound: names(), define() validation, unknown names throw RangeError (a programmer error)', () => {
  const { F } = load();
  assert.deepEqual(J(F.sound.names()), ['tap', 'place', 'remove', 'undo', 'error', 'hint', 'line', 'solve', 'edge']);
  assert.throws(() => F.play('plce'), isErr('RangeError', /PZ\.sound\.play: unknown sound \(got plce\)/));
  assert.throws(() => F.sound.define('1x', () => {}), isErr('TypeError', /name must be a word/));
  assert.throws(() => F.sound.define('ok', 'nope'), /recipe must be a function/);
  F.sound.define('pling', (a) => a.tone(880, 100));
  F.init({ sounds: { plong: (a) => a.tone(440, 100) } });
  assert.ok(F.sound.names().includes('pling') && F.sound.names().includes('plong'));
  assert.equal(F.play('pling'), false, 'defined but locked: false, no throw');
  assert.throws(() => F.init({ sounds: { bad: 3 } }), isErr('TypeError'));
});

test('sound: nothing before a gesture; mouse pointerdown, pointerup, keydown and click (capture, passive) unlock; installed once', async () => {
  const b = browserish();
  assert.equal(b.F.sound.state(), 'muted', 'C20: no prefs means sound off');
  b.F.init({ prefs: makePrefs() });
  assert.equal(b.F.sound.state(), 'locked', 'on, but no gesture yet');
  b.F.init({ prefs: makePrefs() });
  for (const t of ['pointerdown', 'pointerup', 'keydown', 'click']) {
    assert.equal(b.listeners[t].length, 1, t + ' installed once');
    assert.deepEqual(J(b.listeners[t][0].o), { capture: true, passive: true });
  }
  b.listeners.pointerdown[0].f({ type: 'pointerdown', pointerType: 'touch' });
  assert.equal(b.audio.made.length, 0, 'touch pointerdown is not an activation');
  assert.equal(b.F.play('place'), false, 'before unlock');
  assert.equal(b.audio.made.length, 0, 'no context before a gesture');
  b.gesture('keydown');
  await tick();
  assert.equal(b.F.sound.state(), 'running');
  assert.equal(b.F.play('place'), true);
  b.gesture('click'); b.gesture('pointerup');
  assert.equal(b.audio.made.length, 1, 'one context, reused');
  assert.equal(b.audio.made[0].resumes, 1, 'no resume while running');
  b.audio.made[0].state = 'interrupted'; // iOS after a call: resumed on the next gesture
  b.gesture('pointerup'); await tick();
  assert.equal(b.F.sound.state(), 'running');
});

test('strict mock: every recipe plays; no ramp reaches 0; gains stay quiet; every node is stopped and disconnected', async () => {
  const { F, ctx, prefs, calls } = await unlocked({}, { volume: 1 });
  const names = F.sound.names();
  for (const [i, name] of names.entries()) {
    const before = ctx.nodes.length;
    ctx.currentTime = 1 + i * 0.05;
    assert.equal(F.play(name, { step: 3, redo: i % 2 === 1 }), true, name + ' scheduled');
    const mine = ctx.nodes.slice(before);
    const srcs = mine.filter((n) => n.kind === 'osc' || n.kind === 'buffer');
    assert.ok(srcs.length > 0, name + ' makes sound');
    for (const s of srcs) {
      assert.ok(s.started >= ctx.currentTime && s.stopped > s.started, name + ' start/stop');
      assert.ok(s.stopped - ctx.currentTime < 2, name + ' ends within 2 s');
    }
    for (const g of mine.filter((n) => n.kind === 'gain')) {
      for (const e of g.gain.events) {
        assert.ok(e.v >= FLOOR, name + ': gain event ' + e.v + ' is at or above the 1e-4 floor');
        assert.ok(e.v <= 0.3, name + ': voice peak ' + e.v + ' stays quiet');
      }
      assert.equal(g.gain.events[0].v, FLOOR, name + ' starts from the floor');
      assert.equal(g.gain.events.at(-1).v, FLOOR, name + ' ends on the floor, never 0');
    }
    for (const n of mine) for (const p of ['frequency']) if (n[p]) for (const e of n[p].events) assert.ok(e.v > 0 && e.v < ctx.sampleRate / 2, name + ' frequency ' + e.v);
    ctx.end();
    for (const n of mine) assert.equal(n.disconnected, true, name + ': ' + n.kind + ' disconnected after the sound ended');
  }
  // master chain: gain (volume^2 * 0.9, at most 0.9) -> compressor -> destination; never disconnected
  const [master, comp] = ctx.nodes.filter((n) => n.kind === 'gain' || n.kind === 'comp').slice(0, 2);
  assert.equal(comp.kind, 'comp'); assert.equal(master.out[0], comp); assert.equal(comp.out[0], ctx.destination);
  assert.equal(comp.threshold.value, -18); assert.equal(comp.ratio.value, 4);
  assert.ok(Math.max(...master.gain.events.map((e) => e.v)) <= 0.9);
  assert.equal(master.gain.events.at(-1).v, 0.9, 'volume 1 -> 0.9');
  prefs.set('volume', 0.7); ctx.currentTime = 3; F.play('tap');
  assert.ok(Math.abs(master.gain.events.at(-1).v - 0.441) < 1e-12, 'default volume 0.7 -> 0.441 (squared taper)');
  prefs.set('volume', 5); ctx.currentTime = 4; F.play('tap');
  assert.equal(master.gain.events.at(-1).v, 0.9, 'volume above 1 is clamped');
  assert.equal(master.disconnected, false);
  assert.equal(calls.random, 0, 'pitch variation uses the internal LCG');
  assert.equal(calls.warn.length, 0);
});

test('no ramp reaches zero', async () => { // regression (API.md §5.3): exponentialRampToValueAtTime(0) throws a RangeError
  const { F, ctx } = await unlocked();
  const ramps = [];
  for (const [i, name] of F.sound.names().entries()) { ctx.currentTime = 10 + i; F.play(name, { step: -9 }); F.play(name, { step: 99 }); }
  for (const n of ctx.nodes) for (const p of ['gain', 'frequency']) if (n[p]) for (const e of n[p].events) if (e.type === 'exp') ramps.push(e.v);
  assert.ok(ramps.length > 30);
  assert.ok(ramps.every((v) => v > 0), 'every exponential ramp target is > 0');
});

test('the same sound twice within 35 ms plays once; different sounds may overlap', async () => {
  const { F, ctx } = await unlocked();
  ctx.currentTime = 2;
  assert.equal(F.play('place'), true);
  assert.equal(F.play('place', { step: 2 }), false, 'same sound, same instant');
  ctx.currentTime = 2.03;
  assert.equal(F.play('place'), false, '30 ms later');
  assert.equal(F.play('tap'), true, 'another sound is fine');
  ctx.currentTime = 2.036;
  assert.equal(F.play('place'), true, '36 ms later');
});

test('at most 12 live voices; voices free up when they end', async () => {
  const { F, ctx } = await unlocked();
  for (let i = 0; i < 20; i++) F.sound.define('v' + i, (a) => a.tone(300 + i * 10, 1000));
  let ok = 0;
  for (let i = 0; i < 20; i++) { ctx.currentTime = 5 + i * 0.001; if (F.play('v' + i)) ok++; }
  assert.equal(ok, 12);
  ctx.currentTime = 7; // all 1 s voices are over
  assert.equal(F.play('v19'), true);
});

test('mute, volume 0 and a hidden page make play() return false; state() says muted', async () => {
  const { F, ctx, prefs, document } = await unlocked();
  prefs.set('sound', false);
  ctx.currentTime = 1;
  assert.equal(F.play('tap'), false); assert.equal(F.sound.state(), 'muted');
  prefs.set('sound', true); prefs.set('volume', 0);
  assert.equal(F.play('tap'), false, 'volume 0');
  prefs.set('volume', 0.5);
  document.visibilityState = 'hidden';
  assert.equal(F.play('tap'), false, 'hidden page');
  document.visibilityState = 'visible';
  assert.equal(F.play('tap', null), true, 'null opts are fine');
  assert.equal(F.sound.state(), 'running');
});

test('Safari first tap: during a gesture-started pending resume, sounds are scheduled at the resume time', async () => {
  const b = browserish({ audio: makeAudio({ resume: 'never' }) });
  b.F.init({ prefs: makePrefs() });
  b.gesture('pointerup');
  const ctx = b.audio.made[0];
  assert.equal(ctx.state, 'suspended');
  assert.equal(b.F.sound.state(), 'suspended');
  assert.equal(b.F.play('place'), true, 'scheduled while the resume is pending');
  const osc = ctx.nodes.find((n) => n.kind === 'osc');
  assert.ok(Math.abs(osc.started - 0.005) < 1e-9, 'at the frozen currentTime, so it sounds when the resume lands');
  // no user activation (a resume outside a gesture stays pending forever): nothing is queued
  const c = browserish({ audio: makeAudio({ resume: 'never' }), activation: false });
  c.F.init({ prefs: makePrefs() });
  c.gesture('pointerup');
  assert.equal(c.F.play('place'), false, 'no activation: no queueing');
  assert.equal(await c.F.sound.unlock(), 'suspended', 'unlock() settles within 300 ms even if resume never does');
  // a rejected resume clears the pending state
  const r = browserish({ audio: makeAudio({ resume: 'reject' }) });
  r.F.init({ prefs: makePrefs() });
  r.gesture('click'); await tick();
  assert.equal(r.F.play('tap'), false);
});

test('a pending resume only queues for 1 s', async () => {
  let fake = 1e12;
  class FakeDate extends Date { static now() { return fake; } }
  const b = browserish({ audio: makeAudio({ resume: 'never' }), extra: { Date: FakeDate } });
  b.F.init({ prefs: makePrefs() });
  b.gesture('pointerup');
  assert.equal(b.F.play('tap'), true);
  fake += 1500;
  b.audio.made[0].currentTime = 1;
  assert.equal(b.F.play('place'), false, 'a resume that never landed does not keep queueing');
});

test('turning sound on from a click creates the context in that click; init with new prefs drops the old subscription', async () => {
  const b = browserish();
  const prefs = makePrefs({ sound: false });
  b.F.init({ prefs });
  b.gesture('click');
  assert.equal(b.audio.made.length, 0, 'sound off: no context');
  assert.equal(b.F.sound.state(), 'muted');
  prefs.set('sound', true); // inside the settings toggle's click
  await tick();
  assert.equal(b.audio.made.length, 1);
  assert.equal(b.F.sound.state(), 'running');
  const p2 = makePrefs();
  b.F.init({ prefs: p2 });
  assert.equal(prefs.subs.size, 0, 'old prefs unsubscribed');
  assert.equal(p2.subs.size, 1);
});

test('unlock() resolves with the state after resume; a recipe that throws returns false and frees its nodes', async () => {
  const b = browserish();
  assert.equal(await b.F.sound.unlock(), 'muted', 'sound is off until the player turns it on');
  b.F.init({ prefs: makePrefs() });
  assert.equal(await b.F.sound.unlock(), 'running');
  const ctx = b.audio.made[0];
  b.F.sound.define('broken', (a) => { a.tone(440, 100); throw new Error('oops'); });
  b.F.sound.define('silent', () => {});
  assert.equal(b.F.play('broken'), false);
  assert.match(b.calls.warn.join('\n'), /PZ\.sound\.play: broken failed: Error: oops/);
  assert.ok(ctx.nodes.filter((n) => n.kind === 'osc').every((n) => n.disconnected));
  assert.equal(b.F.play('silent'), false, 'a recipe that makes no sound');
  // custom recipe kit: a.t, tone and noise with delay, glide, filter
  let seen = null;
  b.F.sound.define('kit', (a, o) => { seen = { t: a.t, o }; a.tone(500, 50, { glide: 700, delay: 20, type: 'square' }); a.noise(40, { filter: 'lowpass', freq: 800 }); });
  ctx.currentTime = 3;
  assert.equal(b.F.play('kit', { x: 1, delay: 100 }), true);
  assert.ok(Math.abs(seen.t - 3.105) < 1e-9, 'a.t includes opts.delay');
  assert.equal(seen.o.x, 1, 'opts pass through');
  const osc = ctx.nodes.filter((n) => n.kind === 'osc').at(-1);
  assert.equal(osc.type, 'square'); assert.ok(Math.abs(osc.started - 3.125) < 1e-9);
  assert.equal(ctx.nodes.filter((n) => n.kind === 'biquad').at(-1).type, 'lowpass');
});

test('review: unknown sound names that exist on Object.prototype throw RangeError too', () => {
  const { F } = load();
  for (const n of ['toString', 'constructor', '__proto__', 'valueOf', 'hasOwnProperty']) {
    assert.throws(() => F.play(n), isErr('RangeError', /unknown sound/), n);
  }
  F.sound.define('constructor', (a) => a.tone(440, 50)); // a defined name is fine, even this one
  assert.equal(F.play('constructor'), false, 'defined, locked: false');
});

test('review: init() without prefs (e.g. to add sounds) keeps the prefs it already has', async () => {
  const b = browserish();
  const prefs = makePrefs({ sound: false, motion: 'reduce', haptics: true });
  b.F.init({ prefs });
  b.F.init({ sounds: { pling: (a) => a.tone(880, 60) } });
  assert.equal(b.F.sound.state(), 'muted', 'a muted player stays muted');
  assert.equal(b.F.reduced(), true, 'the motion pref still applies');
  assert.equal(prefs.subs.size, 1, 'still subscribed: turning sound on from a click still unlocks');
  prefs.set('sound', true); await tick();
  assert.equal(b.F.sound.state(), 'running');
  b.F.init({ prefs: null }); // an explicit null disconnects them
  assert.equal(prefs.subs.size, 0);
  assert.equal(b.F.reduced(), false);
  // a prefs stub whose subscribe returns no function must not break the next init
  b.F.init({ prefs: { get: () => undefined, subscribe: () => ({}) } });
  b.F.init({ prefs: makePrefs() });
});

test('review: a mouse pointerdown unlocks audio (the first drag stroke is not silent); a touch pointerdown does not', async () => {
  const b = browserish();
  b.F.init({ prefs: makePrefs() });
  assert.ok(b.listeners.pointerdown && b.listeners.pointerdown.length === 1, 'pointerdown listener installed once');
  assert.deepEqual(J(b.listeners.pointerdown[0].o), { capture: true, passive: true });
  b.listeners.pointerdown[0].f({ type: 'pointerdown', pointerType: 'touch' });
  assert.equal(b.audio.made.length, 0, 'touch pointerdown is not a user activation: no context');
  b.listeners.pointerdown[0].f({ type: 'pointerdown', pointerType: 'pen' });
  assert.equal(b.audio.made.length, 0, 'nor is pen');
  b.listeners.pointerdown[0].f({ type: 'pointerdown', pointerType: 'mouse' });
  assert.equal(b.audio.made.length, 1, 'mouse pointerdown is (HTML activation-triggering events)');
  assert.equal(b.F.play('place'), true, 'a sound during the stroke, before pointerup, is scheduled');
});
