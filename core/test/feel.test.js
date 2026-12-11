'use strict';
// Unit tests for core/src/feel.js. Run: node --test core/test/feel.test.js   (node 22, no npm deps)
// Covers API.md §5.2 "feel › node": the rippleDelays table, pop and shake (normal and reduced), formatTime, the play
// timer on a fake clock (idle and hidden pauses, toJSON/restore), the light events (ignite, expose, douse, sweep, stars,
// fx, still), solve (the 120 ms breath, the card by 800 ms, skip and swallow, reduced-motion hold), win, and the C18
// idle demo (at most twice, cancelled in the same frame, nothing left running). Sound tests are in sound.test.js.
// Also sandbox failure modes: storage throwing SecurityError, no WAAPI, no vibrate, a throwing vibrate or prefs.get.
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
  assert.equal(F.version, '0.4.1');
  assert.ok(Object.isFrozen(F) && Object.isFrozen(F.MOTION) && Object.isFrozen(F.EASE) && Object.isFrozen(F.light));
  assert.deepEqual(Object.keys(F).sort(), ['EASE', 'MOTION', 'TEXT', 'demo', 'formatTime', 'fx', 'haptic', 'idle', 'init', 'light', 'loop', 'play', 'pop',
    'reduced', 'rippleDelays', 'shake', 'solve', 'still', 'timer', 'version', 'win'].sort());
  assert.deepEqual(Object.keys(F.light), ['ignite', 'expose', 'douse', 'sweep', 'stars']);
  for (const gone of ['sound', 'motion', 'pulse', 'flip', 'ripple', 'burst', 'celebrate']) assert.ok(!(gone in F), gone + ' went in 0.2');
  vm.runInContext(SRC, ctx);
  assert.equal(ctx.PZ.feel, F, 'first copy kept');
  assert.match(calls.warn.join('\n'), /PZ\.feel loaded twice/);
  assert.equal(calls.random, 0);
});

test('MOTION and EASE match API.md §3.6', () => {
  const { F } = load();
  assert.deepEqual(J(F.MOTION), { press: 80, select: 100, place: 140, error: 300, line: 350, rippleStep: 45, rippleMax: 560, winSettle: 120, winHold: 300, winPanel: 760, cardMax: 1200 });
  assert.deepEqual(J(F.EASE), { out: 'cubic-bezier(.16,1,.3,1)', back: 'cubic-bezier(.34,1.56,.64,1)', inOut: 'cubic-bezier(.65,0,.35,1)' });
  const line = API.split('\n').find((l) => l.startsWith('PZ.feel.MOTION ='));
  for (const [k, v] of Object.entries(F.MOTION)) assert.ok(line.includes(k + ': ' + v), 'API.md lists ' + k);
});

// ===================================================================== motion
// ===================================================================== rippleDelays
test('rippleDelays: rings (Chebyshev) from the centre or any origin, the maxTotalMs cap', () => {
  const { F } = load();
  assert.deepEqual(J(F.rippleDelays(5, 5, { r: 2, c: 2 })), [
    [90, 90, 90, 90, 90], [90, 45, 45, 45, 90], [90, 45, 0, 45, 90], [90, 45, 45, 45, 90], [90, 90, 90, 90, 90]]);
  assert.deepEqual(J(F.rippleDelays(2, 3, { r: 1, c: 2 }, { stepMs: 10 })), [[20, 10, 10], [20, 10, 0]]);
  assert.deepEqual(J(F.rippleDelays(1, 1, { r: 0, c: 0 })), [[0]], 'a single cell has no travel');
  assert.deepEqual(J(F.rippleDelays(3, 3)), J(F.rippleDelays(3, 3, { r: 1, c: 1 })), 'default origin is the centre');
  const d = F.rippleDelays(30, 30, { r: 0, c: 0 }).flat(); // a 30x30 board from a corner still finishes within rippleMax
  assert.equal(Math.max(...d), 560); assert.equal(d[0], 0);
  assert.equal(Math.max(...F.rippleDelays(30, 30, { r: 0, c: 0 }, { maxTotalMs: 300 }).flat()), 300);
  assert.equal(Math.max(...F.rippleDelays(9, 9, { r: 4, c: 4 }).flat()), 180, 'small boards keep the 45 ms step');
  assert.deepEqual(J(F.rippleDelays(1, 3, { r: 0, c: -1 }, { stepMs: 10 })), [[10, 20, 30]], 'an origin off the board');
  assert.throws(() => F.rippleDelays(0, 5), isErr('TypeError'));
  assert.throws(() => F.rippleDelays(2.5, 5), /rows and cols must be positive integers \(got 2.5x5\)/);
  assert.throws(() => F.rippleDelays(3, 3, { r: 'a', c: 1 }), /from must be \{r, c\}/);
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
// ===================================================================== sound: availability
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

test('pop and shake use WAAPI; return null without it; reduced motion skips them and shake flashes', async () => {
  const head = { kids: [], appendChild(s) { this.kids.push(s); } };
  const docStub = {
    head, createElement: () => ({ attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, textContent: '' }),
    querySelector: (q) => head.kids.find((s) => q === 'style[data-pz-css="' + s.attrs['data-pz-css'] + '"]') || null,
  };
  const { F } = load({ ...timers, document: docStub, PZ: { input: { style: (id, css) => { if (!head.kids.some((k) => k.id === id)) head.kids.push({ id, textContent: '@layer pz{' + css + '}' }); } } } });
  const log = [], el = fakeEl(log);
  const pop = F.pop(el);
  assert.equal(pop.o.duration, 140); assert.equal(pop.o.easing, F.EASE.back);
  assert.deepEqual(J(pop.frames.map((f) => f.transform)), ['scale(1)', 'scale(1.08)', 'scale(1)']);
  const sh = F.shake(el);
  assert.equal(sh.o.duration, 300);
  const xs = sh.frames.map((f) => parseFloat(/translateX\((-?[\d.]+)px\)/.exec(f.transform)[1]));
  assert.equal(xs[0], 0); assert.equal(xs.at(-1), 0); assert.equal(Math.max(...xs.map(Math.abs)), 6);
  assert.equal(Math.max(...F.shake(el, { px: 10, ms: 200 }).frames.map((f) => Math.abs(parseFloat(f.transform.slice(11))))), 10);
  const bare = fakeEl(log, { animate: false });
  assert.equal(F.pop(bare), null); assert.equal(F.shake(bare), null); assert.equal(F.pop(null), null);
  assert.equal(F.pop({ animate() { throw new Error('NotSupportedError'); } }), null);
  F.init({ prefs: makePrefs({ motion: 'reduce' }) });
  const m = log.length;
  assert.equal(F.pop(el), null);
  assert.equal(F.shake(el, { ms: 30 }), null);
  assert.equal(el.classList.contains('is-flash'), true);
  F.shake(fakeEl(log), { ms: 30 });
  assert.equal(head.kids.length, 1, 'feel CSS injected once');
  assert.match(head.kids[0].textContent, /^@layer pz\{\.is-flash\{/);
  assert.equal(log.length, m, 'no animation under reduced motion');
  await sleep(60);
  assert.equal(el.classList.contains('is-flash'), false, 'flash class removed after ms');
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
  F.rippleDelays(4, 4); F.formatTime(5000); F.haptic(); F.play('tap'); F.reduced();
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

test('review: an unknown motion value follows the OS (like PZ.theme), it does not force full motion', () => {
  const { F } = load({ matchMedia: (q) => ({ matches: q === '(prefers-reduced-motion: reduce)' }) });
  for (const v of [null, 'Reduce', true, 3]) {
    F.init({ prefs: { get: (k) => (k === 'motion' ? v : undefined), subscribe: () => () => {} } });
    assert.equal(F.reduced(), true, 'motion ' + String(v) + ' + OS reduce');
  }
  F.init({ prefs: makePrefs({ motion: 'full' }) });
  assert.equal(F.reduced(), false, "'full' still overrides the OS");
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

test('review: timer() options are checked when the timer is made, not at the first start()', () => {
  const { F } = load({ performance });
  assert.throws(() => F.timer({ now: Date.now() }), isErr('TypeError', /PZ\.feel\.timer: now must be a function/), 'Date.now() instead of Date.now');
  assert.throws(() => F.timer({ idleMs: '60000' }), isErr('TypeError', /idleMs must be a positive number \(got 60000\)/), 'a string would concatenate');
  for (const bad of [0, -1, NaN]) assert.throws(() => F.timer({ idleMs: bad }), isErr('TypeError'));
  assert.equal(typeof F.timer({ idleMs: Infinity }).start, 'function', 'Infinity: never idle');
  F.timer(); F.timer({}); // defaults
});

// ===================================================================== light events (C2 §3), solve, the idle demo (C18)
// A tiny DOM: elements with classList, attributes, children, animate() that records animations (cancel/finish/effect).
function lightDom() {
  const anims = [];
  const mkEl = (tag) => {
    const cls = new Set(), kids = [], attrs = {};
    const el = {
      tag, kids, attrs, parent: null, textContent: '',
      classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c) },
      get className() { return [...cls].join(' '); }, set className(v) { cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach((c) => cls.add(c)); },
      setAttribute: (k, v) => { attrs[k] = String(v); }, getAttribute: (k) => (k in attrs ? attrs[k] : null),
      append(...k) { for (const x of k) { x.parent = el; kids.push(x); } }, appendChild(x) { el.append(x); return x; },
      remove() { if (el.parent) el.parent.kids.splice(el.parent.kids.indexOf(el), 1); el.parent = null; },
      querySelector: (q) => (q === ':scope>.pz-fx' ? kids.find((k) => k.classList.contains('pz-fx')) || null : null),
      querySelectorAll: () => kids.filter((k) => k.tag === 'svg' || k.classList.contains('pz-sweep')),
      animate(frames, o) {
        const a = { frames, o, state: 'running', cancel() { this.state = 'idle'; }, finish() { this.state = 'finished'; },
          effect: { getComputedTiming: () => ({ endTime: (o.delay || 0) + o.duration }) } };
        anims.push(a); return a;
      },
    };
    return el;
  };
  const listeners = {};
  const document = {
    hidden: false, createElement: mkEl, createElementNS: (ns, tag) => mkEl(tag),
    addEventListener(t, f) { (listeners[t] = listeners[t] || []).push(f); }, removeEventListener(t, f) { listeners[t] = (listeners[t] || []).filter((x) => x !== f); },
    documentElement: mkEl('html'),
  };
  const win = {};
  const g = { ...timers, document, addEventListener(t, f) { (win[t] = win[t] || []).push(f); }, removeEventListener(t, f) { win[t] = (win[t] || []).filter((x) => x !== f); } };
  const running = () => anims.filter((a) => a.state === 'running').length;
  const fire = (t, e = {}) => { const ev = { type: t, key: e.key, preventDefault() { ev.prevented = true; }, stopPropagation() { ev.stopped = true; } }; (win[t] || []).slice().forEach((f) => f(ev)); return ev; };
  const fireDoc = (t) => (listeners[t] || []).slice().forEach((f) => f({ type: t }));
  return { g, mkEl, anims, running, fire, fireDoc, win, listeners };
}

test('light: ignite, expose, douse set their end class at once and animate into it (fill backwards); stars and sweep build their layer', () => {
  const d = lightDom(), { F } = load(d.g);
  const cells = [1, 2, 3, 4].map(() => d.mkEl('i'));
  const ms = F.light.ignite(cells, { step: 50, dur: 400 });
  assert.equal(ms, 3 * 50 + 400, 'returns ms until the last one is lit');
  assert.ok(cells.every((c) => c.classList.contains('is-on')), 'the end state is set at once, so a skip or a lost frame still shows it');
  assert.deepEqual(d.anims.map((a) => [a.o.delay, a.o.fill]), [[0, 'backwards'], [50, 'backwards'], [100, 'backwards'], [150, 'backwards']]);
  assert.ok(d.anims.every((a) => !JSON.stringify(a.frames).includes('filter')), 'never a filter (C2: opacity and transform only)');
  const ten = Array.from({ length: 11 }, () => d.mkEl('i'));
  assert.equal(F.light.ignite(ten, { step: 100, max: 500, dur: 0 }), 500, 'the step shrinks so a long run ends by max');
  assert.equal(F.light.expose([d.mkEl('i')]), 380, 'expose: a print developing, fade only');
  assert.equal(d.anims.at(-1).frames[0].transform, 'none');
  const out = [d.mkEl('i'), d.mkEl('i')];
  assert.equal(F.light.douse(out, { step: 120, dur: 420 }), 540);
  assert.ok(out.every((c) => c.classList.contains('is-out')));
  const layer = d.mkEl('div');
  assert.equal(F.light.sweep(layer, { dur: 620 }), 620);
  assert.ok(layer.kids[0].classList.contains('pz-sweep') && layer.kids[0].attrs['aria-hidden'] === 'true');
  const t = F.light.stars(layer, [[20, 20, 4], [60, 30, 3], [40, 70, 5]], [[0, 1], [1, 2]]);
  const svg = layer.kids[1];
  assert.equal(svg.tag, 'svg'); assert.equal(svg.attrs['aria-hidden'], 'true');
  assert.deepEqual(svg.kids.map((k) => k.tag), ['line', 'line', 'path', 'path', 'path']);
  assert.ok(t > 0);
  assert.equal(F.light.ignite([]), 0); assert.equal(F.light.sweep(null), 0); assert.equal(F.light.ignite(null), 0);
});

test('light: fx() lays one aria-hidden <i> per cell over the board and replaces an old layer; still() gives end states with no motion', () => {
  const d = lightDom(), { F } = load(d.g);
  const board = d.mkEl('div');
  const a = F.fx(board, 3, 4);
  assert.equal(a.cells.length, 12); assert.equal(a.layer.attrs['aria-hidden'], 'true'); assert.ok(a.layer.classList.contains('pz-fx'));
  const b = F.fx({ el: board }, 2, 2);
  assert.equal(board.kids.length, 1, 'a new layer replaces the old one');
  assert.equal(board.kids[0], b.layer);
  const n = d.anims.length;
  F.still((L) => L.ignite(b.cells));
  assert.equal(d.anims.length, n, 'still: no animation');
  assert.ok(b.cells.every((c) => c.classList.contains('is-on')), 'but every end state');
  b.clear();
  assert.ok(b.cells.every((c) => c.className === ''));
  assert.throws(() => F.fx(null, 2, 2), isErr('TypeError', /grid must be a Grid or an element/));
});

test('solve: a 120 ms held breath, then the events; the promise resolves at cardAt (never after 1200 ms since 0.2.1)', async () => {
  const d = lightDom(), { F } = load(d.g);
  let at = 0;
  const t0 = Date.now();
  const done = await F.solve((L) => { at = Date.now() - t0; L.ignite([d.mkEl('i')], { dur: 200 }); });
  const total = Date.now() - t0;
  assert.equal(done, false, 'not skipped');
  assert.ok(at >= 110 && at < 250, 'the held breath: events start at ~120 ms (' + at + ')');
  assert.ok(total >= 740 && total < 900, 'the card at ~760 ms (' + total + ')');
  const t1 = Date.now(); await F.solve(() => {}, { cardAt: 5000 }); const capped = Date.now() - t1;
  assert.ok(capped >= 1180 && capped < 1350, 'cardAt is capped at 1200 ms (' + capped + ')');
  const t2 = Date.now(); await F.solve(() => {}, { cardAt: 880 }); const asked = Date.now() - t2;
  assert.ok(asked >= 860 && asked < 1000, 'Crossing\'s 880 ms is kept (' + asked + ')');
  assert.throws(() => F.solve('x'), isErr('TypeError', /compose must be a function/));
});

test('solve: a tap or key skips to the end at once, finishes every animation and is swallowed (never lands on the board)', async () => {
  const d = lightDom(), { F } = load(d.g);
  const cells = [1, 2, 3].map(() => d.mkEl('i'));
  const p = F.solve((L) => L.ignite(cells, { dur: 2000 }));
  await sleep(150);
  assert.ok(d.running() > 0);
  const shift = d.fire('keydown', { key: 'Shift' });
  assert.ok(!shift.prevented, 'a modifier alone does not skip');
  const ev = d.fire('pointerdown');
  assert.ok(ev.prevented && ev.stopped, 'the skip is swallowed');
  assert.equal(await p, true, 'resolves true: skipped');
  assert.equal(d.running(), 0, 'every animation finished');
  assert.ok(cells.every((c) => c.classList.contains('is-on')), 'the end state shows');
  const click = d.fire('click');
  assert.ok(click.prevented, "the skip's own click is swallowed too");
  // skipped during the breath: the events are still composed, in their end state, with no motion
  const q = F.solve((L) => L.ignite([d.mkEl('i')]));
  const n = d.anims.length;
  d.fire('keydown', { key: 'Enter' });
  assert.equal(await q, true);
  assert.equal(d.anims.length, n, 'no motion when skipped before the breath ends');
});

test('solve under reduced motion holds still: end states at once, no animation, the card after the hold', async () => {
  const d = lightDom(), { F } = load(d.g);
  F.init({ prefs: makePrefs({ motion: 'reduce' }) });
  const cells = [1, 2].map(() => d.mkEl('i'));
  const t0 = Date.now();
  await F.solve((L) => { L.ignite(cells); L.sweep(d.mkEl('div')); });
  const ms = Date.now() - t0;
  assert.equal(d.anims.length, 0, 'nothing moves');
  assert.ok(cells.every((c) => c.classList.contains('is-on')));
  assert.ok(ms >= 280 && ms < 420, 'holds ~300 ms (' + ms + ')');
});

test('win: the standard light (ignite from the last move) through solve; bad arguments throw at once', async () => {
  const d = lightDom(), { F } = load(d.g);
  const board = d.mkEl('div');
  board.classList.add('pz-grid');
  const cell = d.mkEl('div'); cell.closest = (q) => (q === '.pz-grid' ? board : null);
  const t0 = Date.now();
  assert.equal(await F.win({ cellEl: () => cell, rows: 3, cols: 3, from: { r: 0, c: 0 } }), false);
  assert.ok(Date.now() - t0 >= 740);
  const layer = board.kids[0];
  assert.ok(layer.classList.contains('pz-fx') && layer.kids.length === 9 && layer.kids.every((i) => i.classList.contains('is-on')));
  assert.deepEqual(d.anims.slice(0, 9).map((a) => a.o.delay), J(F.rippleDelays(3, 3, { r: 0, c: 0 }).flat()));
  assert.throws(() => F.win({ cellEl: () => null }), isErr('TypeError', /rows and cols/), 'cellEl without rows/cols throws now');
  assert.throws(() => F.win({ cellEl: 'x', rows: 2, cols: 2 }), /cellEl must be a function/);
  let used = null;
  await F.win({ compose: (L) => { used = L; } });
  assert.equal(used, F.light, 'compose gets the light events');
});

test('C18 idle demo: after a quiet spell, shown at most twice; any input cancels it in the same frame, and nothing is left running', async () => {
  const d = lightDom(), { F } = load(d.g);
  const cells = [1, 2, 3].map(() => d.mkEl('i'));
  let undone = 0;
  const dm = F.demo((L) => { L.ignite(cells, { dur: 60, step: 10 }); return () => { undone++; cells.forEach((c) => c.classList.remove('is-on')); }; }, { after: 30, again: 40 });
  await sleep(45);
  assert.equal(dm.shown, 1);
  assert.ok(d.running() > 0, 'the demo plays');
  await sleep(200); // first showing ends at 30 + 80 + 50 ms, the second starts `again` (40) ms later
  assert.equal(dm.shown, 2, 'shown again after `again` ms');
  await sleep(250);
  assert.equal(dm.shown, 2, 'at most twice');
  assert.equal(d.running(), 0, 'zero animations afterwards');
  assert.equal(undone, 2, 'its cleanup ran after each showing');
  assert.ok(cells.every((c) => !c.classList.contains('is-on')));
  // a second demo, interrupted mid-play by the first input
  const e = F.demo((L) => { L.ignite(cells, { dur: 5000 }); return () => cells.forEach((c) => c.classList.remove('is-on')); }, { after: 20 });
  await sleep(40);
  assert.equal(e.shown, 1); assert.ok(d.running() > 0);
  d.fireDoc('pointerdown');
  assert.equal(d.running(), 0, 'cancelled within the same frame as the input');
  assert.ok(cells.every((c) => !c.classList.contains('is-on')), 'its classes go too');
  await sleep(120);
  assert.equal(e.shown, 1, 'and it never comes back');
  assert.equal((d.listeners.pointerdown || []).length, 0, 'its listeners are gone');
  // reduced motion: never shown
  F.init({ prefs: makePrefs({ motion: 'reduce' }) });
  const r = F.demo(() => { throw new Error('should not run'); }, { after: 5 });
  await sleep(30);
  assert.equal(r.shown, 0);
  r.stop();
  assert.throws(() => F.demo('x'), isErr('TypeError', /play must be a function/));
});

test('demo hold (0.2.1): the lit picture stays `hold` ms after its last animation, then its cleanup runs; input still ends it at once', async () => {
  const d = lightDom(), { F } = load(d.g);
  const cells = [1, 2].map(() => d.mkEl('i'));
  let undone = 0;
  const dm = F.demo((L) => { L.ignite(cells, { dur: 40 }); return () => { undone++; }; }, { after: 10, times: 1, hold: 200 });
  await sleep(120);
  assert.equal(dm.shown, 1);
  assert.equal(undone, 0, 'still held at ~110 ms past its 40 ms animation');
  await sleep(200);
  assert.equal(undone, 1, 'cleared after the hold');
  const e = F.demo((L) => { L.ignite(cells, { dur: 40 }); return () => { undone++; }; }, { after: 10, hold: 5000 });
  await sleep(80);
  assert.equal(e.shown, 1);
  d.fireDoc('keydown');
  assert.equal(undone, 2, 'a key ends the hold in the same frame');
});
