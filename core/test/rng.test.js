'use strict';
// Unit tests for core/src/rng.js. Run: node --test core/test/rng.test.js   (node 22, no npm deps)
// Covers API.md §5.2 "rng › node": golden vectors, fork/save/restore, property and chi-square checks,
// the Math.random tripwire, the time-zone/DST sweep and offThread's fallback (codes, routes, links: codes.test.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const FILE = path.join(__dirname, '..', 'src', 'rng.js');
const SRC = fs.readFileSync(FILE, 'utf8');
require(FILE); // main-realm copy for most tests
const R = globalThis.PZ.rng;
const J = (v) => JSON.parse(JSON.stringify(v)); // cross-realm values -> plain data

// Fresh vm context with only the given globals (plus console). Math.random and Date.now are tripwires.
function load(globals = {}, { tripwire = true } = {}) {
  const calls = { random: 0, warn: [], error: [] };
  const SafeMath = Object.create(Math);
  SafeMath.random = () => { calls.random++; if (tripwire) throw new Error('Math.random called'); return 0.5; };
  const ctx = {
    console: { warn: (...a) => calls.warn.push(a.join(' ')), error: (...a) => calls.error.push(a.map(String).join(' ')), log() {} },
    Math: SafeMath,
    ...globals,
  };
  vm.createContext(ctx);
  vm.runInContext(SRC, ctx, { filename: 'rng.js' });
  return { ctx, PZ: ctx.PZ, calls };
}
const silence = async (fn) => { // capture console.warn / console.error of the main realm
  const w = console.warn, e = console.error, out = { warn: [], error: [] };
  console.warn = (...a) => out.warn.push(a.join(' ')); console.error = (...a) => out.error.push(a.map(String).join(' '));
  try { await fn(out); } finally { console.warn = w; console.error = e; }
  return out;
};

// Golden vectors: produced by research makeRng (html5-puzzle-engineering.code.js) and by this module; must never change.
const GOLDEN = {
  'a': { u32: [2992191260, 3440882442, 3759747335, 1657643893, 948552729, 2990082927, 108765698, 1194275206], int10: 0, shuffle: [6, 3, 4, 9, 1, 2, 5, 8, 0, 7], pick: 'x' },
  12345: { u32: [48040745, 2839148081, 2922404750, 944061277, 3548254036, 1636876671, 736832, 2494044114], int10: 2, shuffle: [5, 9, 7, 8, 3, 1, 4, 0, 6, 2], pick: 'y' },
  'pz:g1:daily:2026-12-10': { u32: [2894470733, 4118301945, 2245099052, 773681667, 350392925, 1939964931, 340408737, 1758433992], int10: 2, shuffle: [3, 8, 1, 2, 7, 0, 6, 5, 4, 9], pick: 'x' },
};
const goldenRun = (rng, seed) => {
  const r = rng.create(seed);
  return { u32: Array.from({ length: 8 }, () => r.next() * 4294967296), int10: r.int(10), shuffle: r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), pick: r.pick(['w', 'x', 'y', 'z']) };
};

test('module shape: node-safe load, frozen API, version, double load keeps the first copy', () => {
  const { PZ, calls, ctx } = load(); // no window, document, navigator, location, crypto, performance
  assert.equal(typeof PZ.rng.version, 'string');
  assert.deepEqual(Object.keys(PZ.rng).sort(), ['create', 'daily', 'hash', 'offThread', 'restore', 'seed', 'version'], 'codes, routes and links moved to PZ.codes in 0.2');
  assert.ok(Object.isFrozen(PZ.rng) && Object.isFrozen(PZ.rng.daily) && Object.isFrozen(PZ.rng.create('x')));
  const first = PZ.rng;
  vm.runInContext(SRC, ctx);
  assert.equal(ctx.PZ.rng, first);
  assert.match(calls.warn.join('\n'), /loaded twice/);
  assert.ok(SRC.includes('ENGINE: games call this API; change CONFIG in the game, not this code'));
  assert.doesNotMatch(SRC.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''), /Math\.random|innerHTML|eval\(|new Function|fetch\(|XMLHttpRequest|localStorage|https?:\/\//);
});

test('golden vectors (exact) for seeds a, 12345 and pz:g1:daily:2026-12-10', () => {
  for (const seed of Object.keys(GOLDEN)) assert.deepEqual(goldenRun(R, isNaN(seed) ? seed : Number(seed)), GOLDEN[seed], seed);
  assert.deepEqual(goldenRun(R, 12345), goldenRun(R, '12345')); // numbers are seeded as their string
  assert.equal(R.hash('a'), 519299066);
  assert.equal(R.hash(''), 167010153);
  assert.deepEqual(R.create('a').save(), { seed: 'a', state: [874450877, 2502910866, 1101055633, 3909796813] });
});

test('matches the research makeRng it was taken from', () => {
  const ref = require('../../research/engineering/html5-puzzle-engineering.code.js');
  for (const s of ['x', 'level-7', '', 'ünï']) {
    const a = R.create(s), b = ref.makeRng(s);
    for (let i = 0; i < 50; i++) assert.equal(a.next(), b.next());
    assert.deepEqual(a.shuffle([...Array(30).keys()]), b.shuffle([...Array(30).keys()]));
    assert.equal(a.int(1000), b.int(1000));
    assert.equal(a.range(-5, 5), b.range(-5, 5));
  }
});

test('Math.random tripwire: nothing in the module touches it (no crypto, no performance either)', () => {
  const { PZ, calls } = load();
  const r = PZ.rng.create('trip');
  r.next(); r.int(7); r.range(1, 6); r.chance(0.5); r.pick([1, 2]); r.shuffle([1, 2, 3]); r.sample([1, 2, 3], 2);
  r.weighted([1, 2]); r.weighted({ a: 1 }); r.fork('f').next(); PZ.rng.restore(r.save()).next();
  PZ.rng.daily.key(); PZ.rng.daily.number('2026-12-10'); PZ.rng.daily.msToNext();
  assert.equal(calls.random, 0);
});

test('create: argument types', () => {
  for (const bad of [undefined, null, NaN, Infinity, {}, [], true, () => 1]) assert.throws(() => R.create(bad), TypeError, String(bad));
  assert.match(String((() => { try { R.create(null); } catch (e) { return e.message; } })()), /^PZ\.rng\.create: .*\(got null\)$/);
  assert.equal(R.create('').seed, '');
  assert.equal(R.create(7).seed, '7');
  assert.notEqual(R.create('a').next(), R.create('b').next());
});

test('int, range, chance, pick: ranges and errors', () => {
  const r = R.create('ints');
  for (const n of [0, -1, 1.5, NaN, 2 ** 32 + 1, '3', undefined]) assert.throws(() => r.int(n), RangeError, String(n));
  assert.equal(r.int(1), 0);
  for (let i = 0; i < 1000; i++) { const v = r.int(2 ** 32); assert.ok(Number.isInteger(v) && v >= 0 && v < 2 ** 32); }
  // property: range(lo, hi) is inclusive and integer, for 200 random bounds
  const meta = R.create('meta');
  for (let k = 0; k < 200; k++) {
    const lo = meta.range(-50, 50), hi = lo + meta.int(20), seen = new Set();
    for (let i = 0; i < 400; i++) { const v = r.range(lo, hi); assert.ok(Number.isInteger(v) && v >= lo && v <= hi); seen.add(v); }
    if (hi - lo < 8) assert.ok(seen.has(lo) && seen.has(hi), lo + '..' + hi);
  }
  assert.throws(() => r.range(5, 4), RangeError);
  for (let i = 0; i < 100; i++) { assert.equal(r.chance(0), false); assert.equal(r.chance(1), true); }
  assert.throws(() => r.pick([]), RangeError);
  assert.equal(r.pick(['only']), 'only');
});

test('chi-square of int(10) over 10^5 draws stays under p = 0.001 (df 9: 27.88)', () => {
  for (const s of ['u1', 'u2', 'u3', 'pz:g1:daily:2026-12-10']) {
    const r = R.create(s), b = new Array(10).fill(0);
    for (let i = 0; i < 1e5; i++) b[r.int(10)]++;
    const chi2 = b.reduce((acc, n) => acc + (n - 1e4) ** 2 / 1e4, 0);
    assert.ok(chi2 < 27.88, s + ' chi2 ' + chi2.toFixed(2));
  }
});

test('shuffle, sample and weighted', () => {
  const r = R.create('mix');
  const arr = [...Array(20).keys()], same = r.shuffle(arr);
  assert.equal(same, arr);
  assert.deepEqual([...arr].sort((x, y) => x - y), [...Array(20).keys()]);
  assert.deepEqual(r.shuffle([]), []);
  // sample: distinct positions, original untouched, any iterable
  const src = ['a', 'b', 'c', 'd', 'e', 'f'];
  for (let k = 0; k <= src.length; k++) {
    const s = r.sample(src, k);
    assert.equal(s.length, k); assert.equal(new Set(s).size, k); assert.ok(s.every((x) => src.includes(x)));
  }
  assert.deepEqual(src, ['a', 'b', 'c', 'd', 'e', 'f']);
  assert.equal(r.sample(new Set([1, 2, 3]), 3).length, 3);
  assert.throws(() => r.sample(src, 7), RangeError);
  // weighted: index for arrays, key for objects, zero weights never chosen, roughly proportional
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < 60000; i++) counts[r.weighted([1, 2, 3, 0])]++;
  assert.equal(counts[3], 0);
  [1, 2, 3].forEach((w, i) => assert.ok(Math.abs(counts[i] / 60000 - w / 6) < 0.01, 'weight ' + w + ': ' + counts[i]));
  const keys = { calm: 0, warm: 1, cool: 3 }, kc = { calm: 0, warm: 0, cool: 0 };
  for (let i = 0; i < 20000; i++) kc[r.weighted(keys)]++;
  assert.equal(kc.calm, 0); assert.ok(kc.cool > kc.warm * 2.5);
  for (const bad of [[], [0, 0], [-1, 2], [NaN], [Infinity, 1], {}, { a: 0 }, { a: -1 }]) assert.throws(() => r.weighted(bad), RangeError, JSON.stringify(bad));
  assert.equal(R.create('w').weighted([0, 0, 5]), 2);
});

test('fork is independent of parent draws; save/restore continues exactly', () => {
  const p1 = R.create('parent'), f1 = p1.fork('level-1').next();
  const p2 = R.create('parent'); for (let i = 0; i < 100; i++) p2.next();
  assert.equal(p2.fork('level-1').next(), f1);
  assert.equal(R.create('parent/level-1').next(), f1);
  assert.notEqual(p1.fork('level-2').next(), f1);
  const r = R.create('save-me'); for (let i = 0; i < 5; i++) r.next();
  const saved = JSON.parse(JSON.stringify(r.save())); // must survive JSON
  const a = Array.from({ length: 20 }, r.next), b = R.restore(saved);
  assert.deepEqual(Array.from({ length: 20 }, b.next), a);
  assert.equal(b.seed, 'save-me');
  assert.deepEqual(b.fork('x').next(), R.create('save-me').fork('x').next());
  assert.throws(() => R.restore(null), TypeError);
});

test('seed strings carry the generator version', () => {
  assert.equal(R.seed('slide', 3, 'daily', '2026-12-10', '7x7'), 'slide:g3:daily:2026-12-10:7x7');
  assert.equal(R.seed('slide', 3), 'slide:g3');
  assert.equal(R.seed('slide', 0, null, '', undefined, 'p', 4), 'slide:g0:p:4');
  assert.equal(R.daily.seed('slide', 3, '2026-12-10', '7x7'), 'slide:g3:daily:2026-12-10:7x7');
  assert.equal(R.daily.seed('slide', 3, '2026-12-10'), 'slide:g3:daily:2026-12-10');
  assert.throws(() => R.daily.seed('slide', 3, '2026-02-30'), RangeError);
});

test('daily: numbers, keys, fromNumber and validation', () => {
  const d = R.daily;
  assert.equal(d.number('2026-01-01'), 0);
  assert.equal(d.number('2026-12-10'), 343);
  assert.equal(d.number('2027-01-01'), 365);
  assert.equal(d.number('2025-12-31'), -1);
  assert.equal(d.number('2028-03-01', '2028-02-28'), 2); // leap day counted
  for (let n = -800; n <= 800; n += 7) assert.equal(d.number(d.fromNumber(n)), n);
  assert.equal(d.fromNumber(343), '2026-12-10');
  assert.equal(d.fromNumber(1, '2028-02-28'), '2028-02-29');
  assert.equal(d.key(new Date(Date.UTC(2026, 11, 10, 23, 59)), { utc: true }), '2026-12-10');
  assert.equal(d.key(Date.UTC(2026, 11, 31, 0, 0), { utc: true }), '2026-12-31'); // ms number accepted
  assert.equal(d.key(new Date(2026, 0, 5, 12)), '2026-01-05'); // local parts
  assert.match(d.key(), /^\d{4}-\d\d-\d\d$/);
  assert.equal(d.key(null), d.key()); // null means now
  for (const bad of ['2026-02-30', '2026-13-01', '2026-1-5', '26-01-05', '2026-01-05x', 'x', '', null, 20261210]) assert.throws(() => d.number(bad), RangeError, String(bad));
  assert.throws(() => d.number('2026-01-01', 'nope'), RangeError);
  for (const bad of [new Date('invalid'), 'tomorrow', NaN]) { assert.throws(() => d.key(bad), RangeError); assert.throws(() => d.msToNext(bad), RangeError); }
  const now = Date.now(), ms = d.msToNext();
  assert.ok(ms > 0 && ms <= 25 * 3600e3);
  assert.equal(d.msToNext(new Date(Date.UTC(2026, 11, 10, 23, 59, 59, 999)), { utc: true }), 1);
  assert.equal(d.msToNext(new Date(Date.UTC(2026, 11, 10)), { utc: true }), 864e5);
  assert.ok(Date.now() - now < 1000);
});

test('daily number across TZ and DST (time-zone sweep in child processes)', () => {
  // Every 15 minutes from 2025-12-31 to 2027-01-02 in each zone: key = local calendar parts, day numbers never
  // skip or repeat, fromNumber inverts number, msToNext lands exactly on the next local day, within (0, 25 h].
  const child = `
    require(${JSON.stringify(FILE)}); const d = PZ.rng.daily, H = 3600e3, out = { tz: process.env.TZ, len: {} };
    const p2 = (n) => String(n).padStart(2, '0'), local = (t) => t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate());
    const fail = (m) => { console.log(JSON.stringify({ tz: process.env.TZ, fail: m })); process.exit(1); };
    let prev = null;
    for (let t = Date.UTC(2025, 11, 31); t <= Date.UTC(2027, 0, 2); t += 15 * 60e3) {
      const at = new Date(t), key = d.key(at), n = d.number(key), ms = d.msToNext(at);
      if (key !== local(at)) fail('key ' + key + ' at ' + at.toISOString());
      if (prev !== null && n !== prev && n !== prev + 1) fail('day number jump ' + prev + ' -> ' + n + ' at ' + at.toISOString());
      if (d.fromNumber(n) !== key) fail('fromNumber ' + n);
      if (!(ms > 0 && ms <= 25 * H)) fail('msToNext ' + ms + ' at ' + at.toISOString());
      if (d.number(d.key(new Date(t + ms))) !== n + 1) fail('msToNext misses the next day at ' + at.toISOString());
      if (ms > 1 && d.key(new Date(t + ms - 1)) !== key) fail('msToNext overshoots at ' + at.toISOString());
      const u = d.msToNext(at, { utc: true });
      if (d.key(new Date(t + u), { utc: true }) === d.key(at, { utc: true }) || u > 24 * H) fail('utc msToNext');
      prev = n;
    }
    for (const day of ['2026-03-08', '2026-03-29', '2026-04-05', '2026-10-04', '2026-10-25', '2026-11-01']) {
      const [y, m, dd] = day.split('-').map(Number), noon = new Date(y, m - 1, dd, 12);
      if (d.key(noon) !== day) fail('noon key ' + day);
      if (d.number(d.key(new Date(y, m - 1, dd + 1, 12))) - d.number(day) !== 1) fail('next day ' + day);
      if (d.number(day) - d.number(d.key(new Date(y, m - 1, dd - 1, 12))) !== 1) fail('previous day ' + day);
      out.len[day] = d.msToNext(new Date(y, m - 1, dd)) / H; // length of that local day, in hours
    }
    console.log(JSON.stringify(out));`;
  const zones = ['UTC', 'America/Los_Angeles', 'America/St_Johns', 'Europe/Istanbul', 'Australia/Lord_Howe', 'Pacific/Kiritimati', 'America/Santiago', 'America/Havana'];
  const res = {};
  for (const tz of zones) {
    let outText;
    try { outText = execFileSync(process.execPath, ['-e', child], { env: { ...process.env, TZ: tz }, timeout: 60000, encoding: 'utf8' }); }
    catch (e) { assert.fail(tz + ': ' + (e.stdout || e.message)); }
    res[tz] = JSON.parse(outText);
    assert.equal(res[tz].tz, tz);
  }
  // the DST days really were 23 / 25 h (or 23.5 / 24.5 h) long, so the sweep exercised them
  assert.equal(res['America/Los_Angeles'].len['2026-03-08'], 23);
  assert.equal(res['America/Los_Angeles'].len['2026-11-01'], 25);
  assert.equal(res['Australia/Lord_Howe'].len['2026-04-05'], 24.5);
  assert.equal(res['Australia/Lord_Howe'].len['2026-10-04'], 23.5);
  assert.equal(res['UTC'].len['2026-03-29'], 24);
  assert.equal(res['Pacific/Kiritimati'].len['2026-11-01'], 24);
});

test('offThread in node: sliced main-thread fallback, results, progress, codes', async () => {
  const gen = function* (input) { const r = PZ.rng.create(input.seed), out = []; for (let i = 0; i < input.n; i++) { out.push(r.int(100)); if (i % 50 === 0) yield i; } return out; };
  const direct = (() => { const it = gen({ seed: 's', n: 500 }); let s; while (!(s = it.next()).done); return s.value; })();
  assert.deepEqual(await R.offThread(gen, { seed: 's', n: 500 }), direct);
  assert.deepEqual(await R.offThread(gen, { seed: 's', n: 500 }, { worker: true }), direct); // no Worker in node
  assert.equal(await R.offThread((x) => x * 2, 21), 42);
  assert.equal(await R.offThread(async (x) => x + 1, 1), 2);
  assert.equal(await R.offThread(() => undefined), undefined);
  // progress: at most 10 per second
  const progress = [], t0 = Date.now();
  const busy = function* () { const end = Date.now() + 350; let i = 0; while (Date.now() < end) yield i++; return i; };
  assert.ok((await R.offThread(busy, null, { onProgress: (p) => progress.push(p) })) > 0);
  assert.ok(progress.length >= 1 && progress.length <= Math.ceil((Date.now() - t0) / 100) + 1, 'progress calls ' + progress.length);
  // failure codes
  const code = (p) => p.then(() => 'resolved', (e) => (assert.ok(e instanceof Error), e.code));
  assert.equal(await code(R.offThread(() => { throw new Error('boom'); })), 'worker-error');
  assert.equal(await code(R.offThread(function* () { yield 1; throw new Error('late'); })), 'worker-error');
  assert.equal(await code(R.offThread(async () => { throw new Error('async'); })), 'worker-error');
  const t1 = Date.now();
  assert.equal(await code(R.offThread(function* () { for (;;) yield; }, null, { timeoutMs: 50 })), 'timeout');
  assert.ok(Date.now() - t1 < 1000);
  const p = R.offThread(function* () { for (;;) yield; });
  setTimeout(() => p.cancel(), 20);
  assert.equal(await code(p), 'cancelled');
  let steps = 0; // after a timeout the sliced work really stops
  await code(R.offThread(function* () { for (;;) { steps++; yield; } }, null, { timeoutMs: 30 }));
  const stoppedAt = steps; await new Promise((ok) => setTimeout(ok, 60));
  assert.equal(steps, stoppedAt);
  const settled = R.offThread((x) => x, 9);
  assert.equal(await settled, 9); settled.cancel(); // cancel after settling does nothing
  const early = R.offThread((x) => x, 1); early.cancel(); early.cancel();
  assert.equal(await code(early), 'cancelled');
  const msg = await R.offThread(() => { throw new Error('boom'); }).catch((e) => e.message);
  assert.equal(msg, 'boom');
  assert.throws(() => R.offThread('not a function'), TypeError);
});

test('offThread: progress callback errors are reported; long main-thread runs warn', async () => {
  const out = await silence(async () => {
    const r = await R.offThread(function* () { yield 1; return 'done'; }, null, { onProgress() { throw new Error('ui bug'); } });
    assert.equal(r, 'done');
    await R.offThread(() => { const end = Date.now() + 70; while (Date.now() < end); return 1; });
  });
  assert.match(out.error.join('\n'), /ui bug/);
  assert.match(out.warn.join('\n'), /blocked the page \d+ ms/);
});

test('offThread: a Worker that cannot be built (CSP, sandbox) falls back with the same result', async () => {
  const saved = globalThis.Worker;
  let built = 0;
  globalThis.Worker = class { constructor() { built++; throw new Error('SecurityError: blocked by CSP'); } };
  try {
    const fn = function* (seed) { const r = PZ.rng.create(seed); yield 0; return r.shuffle([...Array(10).keys()]); };
    assert.deepEqual(await R.offThread(fn, 'abc', { scripts: ['var x = 1'] }), R.create('abc').shuffle([...Array(10).keys()]));
    assert.equal(built, 1);
    assert.throws(() => R.offThread(fn, 'abc', { scripts: ['engine'] }), TypeError); // id with no document: programmer error
    assert.equal(await R.offThread((x) => x, 5, { worker: false }), 5);
    assert.equal(built, 1); // worker: false never tries
  } finally { if (saved === undefined) delete globalThis.Worker; else globalThis.Worker = saved; }
});

test('sandbox failure modes: storage throwing SecurityError and missing browser APIs do not matter', () => {
  const thrower = { get() { const e = new Error('The operation is insecure.'); e.name = 'SecurityError'; throw e; } };
  const ctx = {};
  for (const k of ['localStorage', 'sessionStorage', 'indexedDB', 'navigator', 'document']) Object.defineProperty(ctx, k, thrower);
  const { PZ, calls } = load(ctx);
  assert.equal(JSON.stringify(goldenRun(PZ.rng, 'a')), JSON.stringify(GOLDEN.a));
  assert.equal(PZ.rng.daily.number('2026-12-10'), 343);
  assert.equal(calls.error.length, 0);
});

// ---- Review regressions (2026-12-10): each test failed before its fix in src/rng.js ----

test('review: range, sample and weighted reject wrong argument types instead of giving wrong answers', () => {
  const r = R.create('args');
  // range('1', '3') used to return the string '10'..'12'; floats gave int()'s message
  for (const [lo, hi] of [['1', '3'], [1.5, 3], [1, 3.5], [null, 3], [1, undefined], [5, 4]]) {
    assert.throws(() => r.range(lo, hi), (e) => e instanceof RangeError && /^PZ\.rng\.range: /.test(e.message), lo + '..' + hi);
  }
  assert.equal(r.range(3, 3), 3);
  // sample(arr, -1) returned all but the last element; sample(arr) returned an unshuffled copy; 1.5 gave 1 element
  for (const k of [-1, 1.5, undefined, null, '2', 4, NaN]) {
    assert.throws(() => r.sample([1, 2, 3], k), (e) => e instanceof RangeError && /^PZ\.rng\.sample: /.test(e.message), String(k));
  }
  assert.deepEqual(r.sample([1, 2, 3], 0), []);
  // weighted([1, '2']) concatenated '12' as the total and picked index 1 about 92 % of the time
  for (const bad of [[1, '2'], ['1'], { a: '1' }, [1, null], [true, 1]]) assert.throws(() => r.weighted(bad), RangeError, JSON.stringify(bad));
});

test('review: daily rejects values that are neither a Date nor epoch ms, and non-integer day numbers', () => {
  const d = R.daily;
  // '' and [] used to mean 1970-01-01 (+'' === 0); true meant 1 ms after the epoch
  for (const bad of ['', ' ', [], true, '1733788800000', {}]) {
    assert.throws(() => d.key(bad), RangeError, JSON.stringify(bad));
    assert.throws(() => d.msToNext(bad), RangeError, JSON.stringify(bad));
  }
  // a Date made in another realm (a QA harness driving core inside node:vm) is still a Date
  const { PZ } = load();
  assert.equal(PZ.rng.daily.key(new Date(Date.UTC(2026, 11, 10, 12)), { utc: true }), '2026-12-10');
  // fromNumber('abc') returned 'NaN-NaN-NaN'; fromNumber(1.5) silently gave the next day
  for (const bad of ['abc', undefined, 1.5, NaN, Infinity, '3']) assert.throws(() => d.fromNumber(bad), RangeError, String(bad));
});

test('review: offThread fallback copies input, progress and result like a worker does', async () => {
  const code = (p) => p.then(() => 'resolved', (e) => e.code);
  // non-cloneable input or result rejects with worker-error on the fallback too (it resolved before)
  assert.equal(await code(R.offThread(() => () => 1, null, { worker: false })), 'worker-error');
  assert.equal(await code(R.offThread((x) => x, { f() {} }, { worker: false })), 'worker-error');
  assert.equal(await code(R.offThread(function* () { yield () => 1; return 1; }, null, { worker: false })), 'worker-error');
  // fn mutating its input must not change the caller's object (in a worker it gets a copy)
  const input = { a: [1] };
  const out = await R.offThread((x) => { x.a.push(2); return x; }, input, { worker: false });
  assert.deepEqual(input, { a: [1] });
  assert.deepEqual(out, { a: [1, 2] });
  assert.notEqual(out, input);
  // progress values are snapshots, not live references to the generator's working state
  const seen = [];
  await R.offThread(function* () { const board = [0]; yield board; board[0] = 9; return board; }, null, { worker: false, onProgress: (p) => seen.push(p) });
  assert.deepEqual(seen, [[0]]);
  // an async generator is not a supported fn: same failure as in a worker (it resolved with the generator object)
  assert.equal(await code(R.offThread(async function* () { yield 1; return 2; }, null, { worker: false })), 'worker-error');
});

test('review: offThread revokes its blob URL when the Worker constructor throws (an engine that refuses blob: workers by throwing)', async () => {
  let made = 0, revoked = 0;
  const { PZ } = load({
    performance, setTimeout, clearTimeout, structuredClone,
    Blob: class { constructor(parts) { this.parts = parts; } },
    URL: { createObjectURL: () => 'blob:x/' + ++made, revokeObjectURL: () => { revoked++; } },
    Worker: class { constructor() { throw new Error('SecurityError: refused by worker-src'); } },
  });
  for (let i = 0; i < 3; i++) assert.equal(await PZ.rng.offThread((x) => x + 1, i), i + 1);
  assert.equal(made, 3);
  assert.equal(revoked, 3, 'each blob URL (which holds every script source) is released');
});

test('review: offThread falls back when the worker fails to start (Chromium reports a CSP block as an error event, not a throw)', async () => {
  const workers = [];
  class LoadFailWorker { // like Chromium with worker-src lacking blob: an Event with no message, after construction
    constructor() { workers.push(this); this.terminated = false; setTimeout(() => this.onerror && this.onerror({ preventDefault() {} }), 5); }
    postMessage() {} terminate() { this.terminated = true; }
  }
  class ScriptErrorWorker extends LoadFailWorker { // a real error inside the worker (syntax error in a script) keeps its message
    constructor() { super(); this.onerror = null; setTimeout(() => this.onerror({ message: 'Uncaught SyntaxError: nope', preventDefault() {} }), 1); }
  }
  const env = (W) => load({ performance, setTimeout, clearTimeout, structuredClone, Blob: class {}, URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} }, Worker: W });
  const gen = function* (seed) { const r = PZ.rng.create(seed); yield 0; return r.shuffle([1, 2, 3, 4, 5]); };
  const a = env(LoadFailWorker);
  assert.deepEqual(J(await a.PZ.rng.offThread(gen, 'abc')), R.create('abc').shuffle([1, 2, 3, 4, 5]));
  assert.ok(workers[0].terminated);
  const b = env(ScriptErrorWorker);
  const e = await b.PZ.rng.offThread(gen, 'abc').then(() => null, (x) => x);
  assert.equal(e.code, 'worker-error'); assert.match(e.message, /SyntaxError: nope/);
});

test('review: offThread checks script ids on every path where a document exists', () => {
  const els = { engine: { tagName: 'SCRIPT', text: 'var Engine = {}', src: '' }, notes: { tagName: 'DIV' } };
  const document = { getElementById: (id) => els[id] || null };
  const { PZ } = load({ document, performance, setTimeout, clearTimeout }); // no Worker: the fallback path
  assert.throws(() => PZ.rng.offThread((x) => x, 1, { scripts: ['typo-id'] }), { name: 'TypeError' }); // used to resolve, so the typo only showed on devices with Worker
  assert.throws(() => PZ.rng.offThread((x) => x, 1, { scripts: ['notes'] }), { name: 'TypeError' }); // a <div> id used to send nothing to the worker
  assert.throws(() => PZ.rng.offThread((x) => x, 1, { scripts: ['notes'], worker: false }), { name: 'TypeError' });
  return PZ.rng.offThread((x) => x, 1, { scripts: ['engine', 'var y = 2'] }).then((v) => assert.equal(v, 1));
});

test('review: chance needs a number; seed needs a game id and a generator version', () => {
  const r = R.create('chance');
  // chance(undefined) was false every time, so a renamed CONFIG key silently turned a feature off
  for (const p of [undefined, null, NaN, '0.5', {}]) assert.throws(() => r.chance(p), (e) => e instanceof RangeError && /^PZ\.rng\.chance: /.test(e.message), String(p));
  assert.equal(r.chance(1.0000000000000002), true); // a float that drifted past 1 still works
  assert.equal(r.chance(-0), false);
  // seed('garden') gave 'garden:gundefined': puzzles that change when the typo is fixed
  for (const [id, gen] of [['garden', undefined], ['garden', null], ['garden', ''], [undefined, 1], ['', 1], [null, 1], ['garden', NaN], ['garden', {}]]) {
    assert.throws(() => R.seed(id, gen), TypeError, id + ' ' + gen);
    assert.throws(() => R.daily.seed(id, gen, '2026-12-10'), TypeError, id + ' ' + gen);
  }
  assert.equal(R.seed('garden', 'b2', 'x'), 'garden:gb2:x');
  assert.equal(R.seed(7, 0), '7:g0');
});
