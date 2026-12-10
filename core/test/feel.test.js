'use strict';
// Unit tests for core/src/feel.js. Run: node --test core/test/feel.test.js   (node 22, no npm deps)
// Covers API.md §5.2 "feel › node": the rippleDelays table, motion() normal and reduced, formatTime, the play timer
// on a fake clock (idle and hidden pauses, toJSON/restore), deterministic confetti particles, and every recipe against
// a strict mock AudioContext (no ramp to <= 0, every node stopped and disconnected, <= 12 voices, the 35 ms same-sound
// gap, gain <= 0.9). Also sandbox failure modes: no AudioContext, a throwing constructor, a resume that never settles,
// storage throwing SecurityError, no WAAPI, no vibrate, a throwing vibrate, a throwing prefs.get, a hidden page.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const CORE = path.join(__dirname, '..');
const FILE = path.join(CORE, 'src', 'feel.js');
const SRC = fs.readFileSync(FILE, 'utf8');
const API = fs.readFileSync(path.join(CORE, 'API.md'), 'utf8');
const J = (v) => JSON.parse(JSON.stringify(v)); // cross-realm values -> plain data
const FLOOR = 1e-4;
// Errors from a vm realm have their own TypeError/RangeError: match by name and message.
const isErr = (name, re = /./) => (e) => e.name === name && re.test(e.message);
const tick = () => new Promise((ok) => setImmediate(ok));
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---- a fresh vm context with only the given globals (plus console). Math.random is a tripwire.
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
  vm.runInContext(SRC, ctx, { filename: 'feel.js' });
  return { ctx, F: ctx.PZ.feel, calls };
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

// ===================================================================== shape, header, node safety
test('header has the module name, an API section and the exact ENGINE line; IIFE shape; no forbidden APIs', () => {
  const head = SRC.slice(0, SRC.indexOf('*/'));
  assert.match(head, /^\/\* PZ\.feel:/);
  assert.match(head, /\n \* API\n/);
  assert.ok(head.includes('ENGINE: games call this API; change CONFIG in the game, not this code'));
  assert.ok(SRC.trimEnd().endsWith('})(globalThis.PZ = globalThis.PZ || {});'));
  const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  for (const bad of ['alert(', 'confirm(', 'prompt(', 'window.open', 'Math.random', '.innerHTML', 'outerHTML =', 'insertAdjacentHTML',
    'document.write', 'eval(', 'new Function', 'fetch(', 'XMLHttpRequest', 'WebSocket', 'light-dark(', 'localStorage', 'sessionStorage', 'http://', 'https://']) {
    assert.ok(!code.includes(bad), 'forbidden: ' + bad);
  }
  assert.ok(!/^\s*(import|export)\s/m.test(code), 'no ES module syntax');
  for (const css of code.match(/'@layer[^']*'/g) || []) {
    assert.ok(css.startsWith("'@layer pz{"), 'injected CSS starts with @layer pz');
    for (const v of css.match(/var\(--pz-[^)]*\)/g) || []) assert.ok(v.includes(','), 'var() has a fallback: ' + v);
  }
});

test('loads in a bare vm context (only console), exposes a frozen API, and a second copy keeps the first', () => {
  const { ctx, F, calls } = load();
  assert.equal(F.version, '0.3.0-pre');
  assert.ok(Object.isFrozen(F) && Object.isFrozen(F.sound) && Object.isFrozen(F.MOTION) && Object.isFrozen(F.EASE));
  const names = ['init', 'play', 'sound', 'haptic', 'MOTION', 'EASE', 'reduced', 'motion', 'pop', 'shake', 'pulse', 'flip',
    'rippleDelays', 'ripple', 'burst', 'celebrate', 'win', 'idle', 'loop', 'timer', 'formatTime'];
  for (const n of names) assert.ok(n in F, 'exports ' + n);
  vm.runInContext(SRC, ctx);
  assert.equal(ctx.PZ.feel, F, 'first copy kept');
  assert.match(calls.warn.join('\n'), /PZ\.feel loaded twice/);
  assert.equal(calls.random, 0);
});

test('MOTION and EASE match API.md §3.6', () => {
  const { F } = load();
  assert.deepEqual(J(F.MOTION), { press: 80, select: 100, place: 140, error: 300, line: 350, rippleStep: 45, rippleMax: 900, winSettle: 150, winHold: 300, winPanel: 700 });
  assert.deepEqual(J(F.EASE), { out: 'cubic-bezier(.2,.8,.2,1)', back: 'cubic-bezier(.34,1.56,.64,1)', inOut: 'cubic-bezier(.65,0,.35,1)' });
  const line = API.split('\n').find((l) => l.startsWith('PZ.feel.MOTION ='));
  for (const [k, v] of Object.entries(F.MOTION)) assert.ok(line.includes(k + ': ' + v), 'API.md lists ' + k);
});

// ===================================================================== motion
test('motion(): tokens normally; ms 0, linear and flash instead of shake when reduced (prefs, theme, matchMedia)', () => {
  const { F } = load();
  assert.deepEqual(J(F.motion('place')), { ms: 140, easing: F.EASE.back, kind: 'place' });
  assert.deepEqual(J(F.motion('error')), { ms: 300, easing: 'linear', kind: 'shake' });
  assert.deepEqual(J(F.motion('shake')), { ms: 300, easing: 'linear', kind: 'shake' });
  assert.deepEqual(J(F.motion('line')), { ms: 350, easing: F.EASE.out, kind: 'line' });
  assert.throws(() => F.motion('wiggle'), isErr('RangeError', /PZ\.feel\.motion: unknown kind \(got wiggle\)/));
  assert.equal(F.reduced(), false, 'node, no prefs: full motion');
  const prefs = makePrefs({ motion: 'reduce' });
  F.init({ prefs });
  assert.equal(F.reduced(), true);
  assert.deepEqual(J(F.motion('error')), { ms: 0, easing: 'linear', kind: 'flash' });
  assert.deepEqual(J(F.motion('place')), { ms: 0, easing: 'linear', kind: 'place' });
  prefs.set('motion', 'full');
  assert.equal(F.reduced(), false);
  // auto: theme first, then matchMedia; both may be missing or throw
  const mm = load({ matchMedia: (q) => ({ matches: q === '(prefers-reduced-motion: reduce)' }) });
  assert.equal(mm.F.reduced(), true, 'auto follows the OS');
  const th = load({ PZ: { theme: { reducedMotion: () => true } }, matchMedia: () => ({ matches: false }) });
  assert.equal(th.F.reduced(), true, 'auto asks PZ.theme first');
  const boom = load({ matchMedia: () => { throw new Error('SecurityError'); } });
  assert.equal(boom.F.reduced(), false, 'a throwing matchMedia means full motion');
  const badPrefs = load();
  badPrefs.F.init({ prefs: { get() { throw new TypeError('unknown pref'); } } });
  assert.equal(badPrefs.F.reduced(), false, 'a throwing prefs.get falls back to defaults');
});

// ===================================================================== rippleDelays
test('rippleDelays: centre and corner origins, each metric, the maxTotalMs cap', () => {
  const { F } = load();
  assert.deepEqual(J(F.rippleDelays(5, 5, { r: 2, c: 2 })), [
    [90, 90, 90, 90, 90], [90, 45, 45, 45, 90], [90, 45, 0, 45, 90], [90, 45, 45, 45, 90], [90, 90, 90, 90, 90]]);
  assert.deepEqual(J(F.rippleDelays(3, 4, { r: 0, c: 0 }, { metric: 'manhattan' })), [[0, 45, 90, 135], [45, 90, 135, 180], [90, 135, 180, 225]]);
  assert.throws(() => F.rippleDelays(3, 3, { r: 0, c: 0 }, { metric: 'euclid' }), { name: 'RangeError' }, 'the euclid metric was cut in 0.2');
  assert.deepEqual(J(F.rippleDelays(2, 3, { r: 1, c: 2 }, { metric: 'chebyshev', stepMs: 10 })), [[20, 10, 10], [20, 10, 0]]);
  assert.deepEqual(J(F.rippleDelays(1, 1, { r: 0, c: 0 })), [[0]], 'a single cell has no travel');
  assert.deepEqual(J(F.rippleDelays(3, 3)), J(F.rippleDelays(3, 3, { r: 1, c: 1 })), 'default origin is the centre');
  // cap: a 30x30 board from a corner (max distance 58 manhattan, 29 chebyshev) still finishes within 900 ms
  for (const metric of ['chebyshev', 'manhattan']) {
    const d = F.rippleDelays(30, 30, { r: 0, c: 0 }, { metric }).flat();
    assert.equal(Math.max(...d), 900, metric + ' capped at 900');
    assert.equal(d[0], 0);
  }
  assert.equal(Math.max(...F.rippleDelays(30, 30, { r: 0, c: 0 }, { maxTotalMs: 300 }).flat()), 300);
  assert.equal(Math.max(...F.rippleDelays(9, 9, { r: 4, c: 4 }).flat()), 180, 'small boards keep the 45 ms step');
  // origin outside the board is allowed (a ripple from off-board)
  assert.deepEqual(J(F.rippleDelays(1, 3, { r: 0, c: -1 }, { stepMs: 10 })), [[10, 20, 30]]);
  // programmer errors
  assert.throws(() => F.rippleDelays(0, 5), isErr('TypeError'));
  assert.throws(() => F.rippleDelays(2.5, 5), /rows and cols must be positive integers \(got 2.5x5\)/);
  assert.throws(() => F.rippleDelays(3, 3, { r: 'a', c: 1 }), /from must be \{r, c\}/);
  assert.throws(() => F.rippleDelays(3, 3, null, { metric: 'taxi' }), isErr('RangeError', /metric must be/));
});

// ===================================================================== formatTime
test('formatTime: m:ss, h:mm:ss and the long form for screen readers', () => {
  const { F } = load();
  const cases = [[0, '0:00', '0 seconds'], [999, '0:00', '0 seconds'], [1000, '0:01', '1 second'], [7000, '0:07', '7 seconds'],
    [60000, '1:00', '1 minute'], [247000, '4:07', '4 minutes 7 seconds'], [599999, '9:59', '9 minutes 59 seconds'],
    [3600000, '1:00:00', '1 hour'], [3725000, '1:02:05', '1 hour 2 minutes 5 seconds'], [3605000, '1:00:05', '1 hour 5 seconds'],
    [7260000, '2:01:00', '2 hours 1 minute'], [36000000, '10:00:00', '10 hours']];
  for (const [ms, short, long] of cases) {
    assert.equal(F.formatTime(ms), short, 'short ' + ms);
    assert.equal(F.formatTime(ms, { long: true }), long, 'long ' + ms);
  }
  for (const bad of [-5000, NaN, Infinity, undefined, null, '12']) assert.equal(F.formatTime(bad), '0:00', 'bad input ' + String(bad));
});

// ===================================================================== timer
test('timer: counts while running, pause/resume, complete freezes, toJSON/restore', () => {
  const { F } = load();
  let now = 1000;
  const t = F.timer({ now: () => now });
  assert.equal(t.elapsed(), 0); assert.equal(t.running, false); assert.equal(t.completed, false);
  t.start(); now += 5000;
  assert.equal(t.elapsed(), 5000); assert.equal(t.running, true);
  t.pause(); now += 60000;
  assert.equal(t.elapsed(), 5000, 'paused time is not counted'); assert.equal(t.running, false);
  t.resume(); now += 2500;
  assert.deepEqual(J(t.toJSON()), { ms: 7500, completed: false });
  t.start(); now += 500; // start while running changes nothing
  assert.equal(t.complete(), 8000);
  now += 10000; t.resume(); t.input(); t.start(); now += 10000;
  assert.equal(t.elapsed(), 8000, 'frozen at first completion (Tatham rule)');
  assert.equal(t.complete(), 8000, 'complete() is idempotent');
  assert.deepEqual(J(t.toJSON()), { ms: 8000, completed: true });
  assert.ok(Object.isFrozen(t));
  // restore: a save's JSON, then null (new puzzle), then garbage
  const u = F.timer({ now: () => now });
  u.restore({ ms: 4200, completed: false });
  assert.equal(u.elapsed(), 4200); assert.equal(u.running, false, 'restored paused until start or input');
  u.input(); now += 800;
  assert.equal(u.elapsed(), 5000, 'input() starts a restored timer');
  u.restore({ ms: 9000, completed: true });
  assert.equal(u.completed, true); assert.equal(u.elapsed(), 9000);
  u.start(); now += 1000; assert.equal(u.elapsed(), 9000, 'a completed save stays frozen');
  u.restore(null); assert.equal(u.elapsed(), 0); assert.equal(u.completed, false);
  for (const junk of [{ ms: -5 }, { ms: 'x' }, { ms: NaN }, { ms: Infinity }, 42, 'str', []]) { u.restore(junk); assert.equal(u.elapsed(), 0, 'junk ' + JSON.stringify(junk)); }
});

test('timer: after idleMs without input() the time stops; input() resumes and restarts the idle window', () => {
  const { F } = load();
  let now = 0;
  const t = F.timer({ now: () => now, idleMs: 1000 });
  t.start();
  now = 900; t.input();                // active: 900 counted
  now = 1800; assert.equal(t.elapsed(), 1800); assert.equal(t.running, true);
  now = 1900; assert.equal(t.elapsed(), 1900, 'exactly idleMs after the last input still counts');
  now = 5000; assert.equal(t.elapsed(), 1900, 'idle beyond idleMs is not counted'); assert.equal(t.running, false);
  t.input(); now = 5300;
  assert.equal(t.elapsed(), 2200, 'input resumes from the idle pause');
  t.pause(); now = 9000; t.input(); now = 9100;
  assert.equal(t.elapsed(), 2300, 'input also resumes an explicit pause (the player made a move)');
  assert.deepEqual(J(t.toJSON()), { ms: 2300, completed: false });
  // default idleMs is 60 s
  let n2 = 0;
  const d = F.timer({ now: () => n2 });
  d.start(); n2 = 59000; assert.equal(d.running, true); n2 = 120000; assert.equal(d.elapsed(), 60000);
});

test('timer: pauses when the page is hidden and resumes when visible again', () => {
  const docStub = { visibilityState: 'visible', fns: [], addEventListener(t, f) { if (t === 'visibilitychange') this.fns.push(f); } };
  const { F } = load({ document: docStub });
  let now = 0;
  const t = F.timer({ now: () => now });
  assert.equal(docStub.fns.length, 1, 'one visibilitychange listener');
  t.start(); now = 3000;
  docStub.visibilityState = 'hidden'; docStub.fns[0]();
  assert.equal(t.running, false);
  now = 50000; assert.equal(t.elapsed(), 3000, 'hidden time is not counted');
  docStub.visibilityState = 'visible'; docStub.fns[0]();
  assert.equal(t.running, true, 'resumes when it was running before');
  now = 51000; assert.equal(t.elapsed(), 4000);
  // a timer that was paused before hiding stays paused
  t.pause(); docStub.visibilityState = 'hidden'; docStub.fns[0](); docStub.visibilityState = 'visible'; docStub.fns[0]();
  now = 60000; assert.equal(t.elapsed(), 4000); assert.equal(t.running, false);
  // the default clock is performance.now
  const real = load({ performance }).F.timer();
  real.start(); assert.ok(real.elapsed() >= 0 && real.running);
});

// ===================================================================== confetti particles
test('burst(): deterministic for a seed, different across seeds, bounded, no Math.random', () => {
  const a = load(), b = load();
  const p1 = J(a.F.burst(80, 7)), p2 = J(b.F.burst(80, 7));
  assert.deepEqual(p1, p2, 'same seed, same particles, in two separate realms');
  assert.notDeepEqual(J(a.F.burst(80, 8)), p1);
  assert.equal(p1.length, 80);
  for (const p of p1) {
    assert.ok(p.vx >= -450 && p.vx <= 450 && p.vy <= -300 && p.vy >= -900, 'velocity range');
    assert.ok(p.w >= 6 && p.w <= 12 && p.h >= 4 && p.h <= 8 && Math.abs(p.spin) <= 10);
  }
  assert.deepEqual(J(a.F.burst()), J(a.F.burst(80, 1)), 'defaults: 80 particles, seed 1');
  assert.equal(a.F.burst(0).length, 0);
  assert.equal(a.F.burst(10000).length, 500, 'capped at 500');
  assert.deepEqual(J(a.F.burst(3, 0)), J(a.F.burst(3, 2147483647)), 'seed 0 and 2^31-1 both map to state 1 (Park-Miller)');
  // golden lock on the first particle of seed 1 (Park-Miller: 16807, 282475249, ...)
  const s1 = 16807 / 2147483647;
  assert.equal(a.F.burst(1, 1)[0].vx, (s1 - 0.5) * 900);
  assert.equal(a.calls.random + b.calls.random, 0);
});

// ===================================================================== sound: availability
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
  assert.throws(() => F.play('plce'), isErr('RangeError', /PZ\.feel\.play: unknown sound \(got plce\)/));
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
  assert.equal(b.F.sound.state(), 'locked');
  b.F.init({ prefs: makePrefs() });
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
  assert.equal(await b.F.sound.unlock(), 'running');
  const ctx = b.audio.made[0];
  b.F.sound.define('broken', (a) => { a.tone(440, 100); throw new Error('oops'); });
  b.F.sound.define('silent', () => {});
  assert.equal(b.F.play('broken'), false);
  assert.match(b.calls.warn.join('\n'), /PZ\.feel\.play: broken failed: Error: oops/);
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

// ===================================================================== haptics
test('haptic: opt-in only; true is not proof; missing or throwing vibrate returns false', () => {
  const calls = [];
  const nav = { vibrate: (p) => { calls.push(p); return true; } };
  const { F } = load({ navigator: nav });
  assert.equal(F.haptic(), false, 'no prefs: off');
  const prefs = makePrefs();
  F.init({ prefs });
  assert.equal(F.haptic(20), false, 'haptics pref false');
  assert.equal(calls.length, 0);
  prefs.set('haptics', true);
  assert.equal(F.haptic(), true);
  assert.equal(F.haptic([15, 60, 15]), true);
  assert.deepEqual(J(calls), [10, [15, 60, 15]]);
  nav.vibrate = () => false; assert.equal(F.haptic(), false);
  nav.vibrate = () => { throw new Error('SecurityError'); }; assert.equal(F.haptic(), false, 'throwing vibrate');
  delete nav.vibrate; assert.equal(F.haptic(), false, 'Safari: no vibrate');
  const none = load();
  none.F.init({ prefs: makePrefs({ haptics: true }) });
  assert.equal(none.F.haptic(), false, 'no navigator');
});

// ===================================================================== animations with stubs
function fakeEl(log, { animate = true } = {}) {
  const cls = new Set();
  const el = {
    classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c) },
    getBoundingClientRect: () => ({ left: el.x, top: el.y, x: el.x, y: el.y, width: 10, height: 10 }), x: 0, y: 0, isConnected: true,
    getAnimations: () => [],
  };
  if (animate) el.animate = (frames, o) => { const a = { frames, o, finished: Promise.resolve() }; log.push(a); return a; };
  return el;
}

test('pop, shake, pulse, flip use WAAPI; return null without it; reduced motion skips them and shake flashes', async () => {
  const head = { kids: [], appendChild(s) { this.kids.push(s); } };
  const docStub = {
    head, createElement: () => ({ attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, textContent: '' }),
    querySelector: (q) => head.kids.find((s) => q === 'style[data-pz-css="' + s.attrs['data-pz-css'] + '"]') || null,
  };
  const { F } = load({ ...timers, document: docStub });
  const log = [], el = fakeEl(log);
  const pop = F.pop(el);
  assert.equal(pop.o.duration, 140); assert.equal(pop.o.easing, F.EASE.back);
  assert.deepEqual(J(pop.frames.map((f) => f.transform)), ['scale(1)', 'scale(1.08)', 'scale(1)']);
  const sh = F.shake(el);
  assert.equal(sh.o.duration, 300);
  const xs = sh.frames.map((f) => parseFloat(/translateX\((-?[\d.]+)px\)/.exec(f.transform)[1]));
  assert.equal(xs[0], 0); assert.equal(xs.at(-1), 0); assert.equal(Math.max(...xs.map(Math.abs)), 6);
  assert.equal(Math.max(...F.shake(el, { px: 10, ms: 200 }).frames.map((f) => Math.abs(parseFloat(f.transform.slice(11))))), 10);
  assert.equal(F.pulse(el, { ms: 400 }).o.duration, 400);
  // no WAAPI (old engine or a stub element): null, never a throw
  const bare = fakeEl(log, { animate: false });
  assert.equal(F.pop(bare), null); assert.equal(F.shake(bare), null); assert.equal(F.pulse(bare), null); assert.equal(F.pop(null), null);
  assert.equal(F.pop({ animate() { throw new Error('NotSupportedError'); } }), null);
  // flip: measure, move, play
  const a = fakeEl(log), b = fakeEl(log);
  const f = F.flip([a, b, null]);
  a.x = 30; b.y = 0;
  const n = log.length;
  await f.play(120);
  assert.equal(log.length, n + 1, 'only the element that moved animates');
  assert.equal(log.at(-1).frames[0].transform, 'translate(-30px,0px)');
  assert.equal(log.at(-1).o.duration, 120);
  await F.flip([]).play();
  // reduced: no animations; shake sets is-flash (and the layered CSS once), then removes it
  F.init({ prefs: makePrefs({ motion: 'reduce' }) });
  const m = log.length;
  assert.equal(F.pop(el), null); assert.equal(F.pulse(el), null);
  assert.equal(F.shake(el, { ms: 30 }), null);
  assert.equal(el.classList.contains('is-flash'), true);
  F.shake(fakeEl(log), { ms: 30 });
  assert.equal(head.kids.length, 1, 'flash CSS injected once');
  assert.match(head.kids[0].textContent, /^@layer pz\{\.is-flash\{/);
  a.x = 0; await F.flip([a]).play();
  assert.equal(log.length, m, 'no animation under reduced motion');
  await sleep(60);
  assert.equal(el.classList.contains('is-flash'), false, 'flash class removed after ms');
});

test('ripple: one animation per cell with rippleDelays delays; resolves at once when reduced; getEl may throw', async () => {
  const { F } = load(timers);
  const log = [], els = {};
  const getEl = (r, c) => { if (r === 1 && c === 1) throw new Error('no cell'); return (els[r + ',' + c] = els[r + ',' + c] || fakeEl(log)); };
  await F.ripple(getEl, { rows: 3, cols: 4, from: { r: 0, c: 0 } });
  assert.equal(log.length, 11, '12 cells, one getEl threw');
  const want = F.rippleDelays(3, 4, { r: 0, c: 0 }).flat().filter((_, i) => i !== 5);
  assert.deepEqual(log.map((a) => a.o.delay), J(want));
  assert.ok(log.every((a) => a.o.duration === 320));
  const custom = [{ opacity: 1 }, { opacity: 0.5 }];
  await F.ripple(() => fakeEl(log), { rows: 1, cols: 1, keyframes: custom });
  assert.equal(log.at(-1).frames, custom);
  assert.throws(() => F.ripple('x', { rows: 2, cols: 2 }), isErr('TypeError', /getEl must be a function/));
  assert.throws(() => F.ripple(getEl, {}), isErr('TypeError', /rows and cols/), 'rows and cols are required');
  F.init({ prefs: makePrefs({ motion: 'reduce' }) });
  const n = log.length;
  await F.ripple(getEl, { rows: 3, cols: 3 });
  assert.equal(log.length, n);
});

test('celebrate and win in node (no document): never throw; win plays solve with the 150 ms settle and resolves on time', async () => {
  const b = browserish();
  const vib = [];
  b.nav.vibrate = (p) => { vib.push(p); return true; };
  b.F.init({ prefs: makePrefs({ haptics: true }) });
  assert.equal(await b.F.celebrate(), false, 'no document.body: skipped');
  await b.F.sound.unlock();
  const ctx = b.audio.made[0];
  ctx.currentTime = 1;
  let t0 = Date.now();
  await b.F.win();
  const full = Date.now() - t0;
  assert.ok(full >= 680 && full < 900, 'full motion resolves at ~700 ms (' + full + ')');
  const first = ctx.nodes.find((n) => n.kind === 'osc');
  assert.ok(Math.abs(first.started - 1.155) < 1e-9, 'solve is scheduled after the 150 ms settle');
  assert.deepEqual(J(vib), [[15, 60, 15, 60, 30]], 'one win haptic, at the settle');
  assert.throws(() => b.F.win({ cellEl: () => null }), isErr('TypeError', /rows and cols/), 'cellEl without rows/cols throws now');
  assert.throws(() => b.F.win({ cellEl: 'x', rows: 2, cols: 2 }), /cellEl must be a function/);
  t0 = Date.now(); await b.F.win({ cardMs: 5000 }); const capped = Date.now() - t0;
  assert.ok(capped >= 880 && capped < 1100, 'the result card is never later than 900 ms (' + capped + ')');
  t0 = Date.now(); await b.F.win({ cardMs: 50 }); const floor = Date.now() - t0;
  assert.ok(floor >= 140 && floor < 400, 'and never before the 150 ms settle (' + floor + ')');
  const r = browserish();
  r.F.init({ prefs: makePrefs({ motion: 'reduce' }) });
  t0 = Date.now();
  await r.F.win({ cellEl: () => null, rows: 3, cols: 3, from: { r: 0, c: 0 } });
  const red = Date.now() - t0;
  assert.ok(red >= 290 && red < 420, 'reduced motion holds the solved board ~300 ms, not 0 (' + red + ')');
});

test('sandbox: storage that throws SecurityError is never touched; nothing at load reads window, document or navigator', async () => {
  let touched = 0;
  const throwing = { get() { touched++; throw new DOMException('The operation is insecure.', 'SecurityError'); } };
  const g = {};
  for (const k of ['localStorage', 'sessionStorage', 'indexedDB']) Object.defineProperty(g, k, { ...throwing, configurable: true, enumerable: true });
  for (const k of ['window', 'document', 'navigator', 'location']) Object.defineProperty(g, k, { ...throwing, configurable: true, enumerable: true });
  const { ctx } = load(g);
  assert.equal(touched, 0, 'nothing touched at load');
  // now drop the browser-object traps and use everything: storage is still never touched
  for (const k of ['window', 'document', 'navigator', 'location']) delete ctx[k];
  const F = ctx.PZ.feel;
  F.init({ prefs: makePrefs({ haptics: true }) });
  F.rippleDelays(4, 4); F.formatTime(5000); F.motion('place'); F.burst(); F.haptic(); F.play('tap'); F.sound.state();
  const tm = F.timer({ now: () => 0 }); tm.start(); tm.toJSON(); tm.restore(null);
  assert.equal(touched, 0, 'feel never touches storage');
});

// ===================================================================== review 2026-12-10: one regression test per bug found
// A document stub whose visibility can be flipped; it records add/removeEventListener so leaks show.
function visDoc(state = 'visible') {
  const d = {
    visibilityState: state, fns: new Set(),
    addEventListener(t, f) { if (t === 'visibilitychange') d.fns.add(f); },
    removeEventListener(t, f) { if (t === 'visibilitychange') d.fns.delete(f); },
    set(v) { d.visibilityState = v; for (const f of [...d.fns]) f(); },
  };
  return d;
}

test('review: a timer started while the page is hidden counts nothing until the page is visible', () => {
  const d = visDoc('hidden');
  const { F } = load({ document: d });
  let now = 0;
  const t = F.timer({ now: () => now });
  t.start(); now = 30000;                                 // a background tab: boot finished, nobody is looking
  assert.equal(t.elapsed(), 0, 'hidden time before the first look is not counted');
  assert.equal(t.running, false);
  d.set('visible'); now = 32000;
  assert.equal(t.elapsed(), 2000, 'starts when the page becomes visible');
  assert.equal(t.running, true);
  // input() while hidden (a remote save adopted in a background tab) does not count hidden time either
  d.set('hidden'); t.input(); now = 90000;
  assert.equal(t.elapsed(), 2000);
  d.set('visible'); now = 91000;
  assert.equal(t.elapsed(), 3000);
});

test('review: restore() and pause() while hidden are not undone by the next visibilitychange', () => {
  const d = visDoc();
  const { F } = load({ document: d });
  let now = 0;
  const t = F.timer({ now: () => now });
  t.start(); now = 1000;
  d.set('hidden');
  t.restore({ ms: 5000, completed: false });              // a newer save arrives while the tab is in the background
  d.set('visible'); now = 9000;
  assert.equal(t.elapsed(), 5000, 'restore() leaves it paused until start() or input()');
  assert.equal(t.running, false);
  t.start(); now = 10000;
  d.set('hidden'); t.pause(); d.set('visible'); now = 20000;
  assert.equal(t.elapsed(), 6000, 'an explicit pause while hidden stays paused');
});

test('review: timer.dispose() removes its visibilitychange listener (no leak per timer)', () => {
  const d = visDoc();
  const { F } = load({ document: d });
  let now = 0;
  const timers = Array.from({ length: 5 }, () => F.timer({ now: () => now }));
  assert.equal(d.fns.size, 5);
  timers.forEach((t) => t.dispose());
  assert.equal(d.fns.size, 0, 'every listener removed');
  const t = timers[0];
  t.start(); now = 500;
  assert.equal(t.elapsed(), 500, 'a disposed timer still counts when driven by hand');
  t.dispose(); t.dispose(); // twice is harmless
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

test('review: an unknown motion value follows the OS (like PZ.theme), it does not force full motion', () => {
  const { F } = load({ matchMedia: (q) => ({ matches: q === '(prefers-reduced-motion: reduce)' }) });
  for (const v of [null, 'Reduce', true, 3]) {
    F.init({ prefs: { get: (k) => (k === 'motion' ? v : undefined), subscribe: () => () => {} } });
    assert.equal(F.reduced(), true, 'motion ' + String(v) + ' + OS reduce');
  }
  F.init({ prefs: makePrefs({ motion: 'full' }) });
  assert.equal(F.reduced(), false, "'full' still overrides the OS");
});

test('review: flip() still animates an element that has an infinite animation (finish() throws on those)', async () => {
  const { F } = load();
  const log = [];
  let x = 0, finished = 0;
  const el = {
    isConnected: true, getBoundingClientRect: () => ({ left: x, top: 0 }),
    getAnimations: () => [{ finish() { throw new Error('InvalidStateError: infinite end time'); } }, { finish() { finished++; } }],
    animate(frames, o) { const a = { frames, o, finished: Promise.resolve() }; log.push(a); return a; },
  };
  const f = F.flip([el]);
  assert.equal(finished, 1, 'finite animations are still finished before measuring');
  x = 40;
  await f.play(100);
  assert.equal(log.length, 1, 'the moved element animates');
  assert.equal(log[0].frames[0].transform, 'translate(-40px,0px)');
});

test('review: reduced-motion shake twice on one cell keeps the second flash for its full ms', async () => {
  const head = { kids: [], appendChild(s) { this.kids.push(s); } };
  const docStub = { head, createElement: () => ({ setAttribute() {}, textContent: '' }), querySelector: () => (head.kids.length ? head.kids[0] : null) };
  const { F } = load({ ...timers, document: docStub });
  F.init({ prefs: makePrefs({ motion: 'reduce' }) });
  const log = [], el = fakeEl(log);
  F.shake(el, { ms: 100 });
  await sleep(60);
  F.shake(el, { ms: 100 });                                // a second wrong move on the same cell
  await sleep(60);                                         // 120 ms after the first, 60 ms into the second
  assert.equal(el.classList.contains('is-flash'), true, 'the second flash is not cut short by the first timer');
  await sleep(80);
  assert.equal(el.classList.contains('is-flash'), false, 'and it ends after its own ms');
});

test('review: burst() caps huge or infinite counts at 500 instead of wrapping to 0', () => {
  const { F } = load();
  assert.deepEqual([Infinity, 2 ** 32, 3e9, 501].map((n) => F.burst(n).length), [500, 500, 500, 500]);
  assert.deepEqual([2.7, -1, NaN, -Infinity, '3', null].map((n) => F.burst(n).length), [2, 0, 0, 0, 3, 0]);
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

test('review: timer() options are checked when the timer is made, not at the first start()', () => {
  const { F } = load({ performance });
  assert.throws(() => F.timer({ now: Date.now() }), isErr('TypeError', /PZ\.feel\.timer: now must be a function/), 'Date.now() instead of Date.now');
  assert.throws(() => F.timer({ idleMs: '60000' }), isErr('TypeError', /idleMs must be a positive number \(got 60000\)/), 'a string would concatenate');
  for (const bad of [0, -1, NaN]) assert.throws(() => F.timer({ idleMs: bad }), isErr('TypeError'));
  assert.equal(typeof F.timer({ idleMs: Infinity }).start, 'function', 'Infinity: never idle');
  F.timer(); F.timer({}); // defaults
});
