'use strict';
// Unit tests for core/src/codes.js, the optional pz-codes block. Run: node --test core/test/codes.test.js   (node 22, no npm deps)
// Moved here with the code in 0.2 (CHANGES-0.2.md §9): share codes, routes and links (from rng.test.js), save codes,
// the days-played count and cell encodings (from state.test.js); plus the module shape and the Transfer row.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');

const DIR = path.join(__dirname, '..', 'src');
const SRC = fs.readFileSync(path.join(DIR, 'codes.js'), 'utf8');
require(path.join(DIR, 'rng.js'));
require(path.join(DIR, 'state.js'));
require(path.join(DIR, 'codes.js')); // main-realm copy for most tests
const R = globalThis.PZ.rng, C = globalThis.PZ.codes;
const J = (v) => JSON.parse(JSON.stringify(v));
function lcg(seed) { let x = seed >>> 0; return (n) => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return Math.floor((x / 4294967296) * n); }; }

// Fresh vm context with only the given globals (plus console). Math.random is a tripwire.
function load(globals = {}, { state = false } = {}) {
  const calls = { random: 0, warn: [], error: [] };
  const SafeMath = Object.create(Math);
  SafeMath.random = () => { calls.random++; throw new Error('Math.random called'); };
  const ctx = { console: { warn: (...a) => calls.warn.push(a.join(' ')), error: (...a) => calls.error.push(a.map(String).join(' ')), log() {} }, Math: SafeMath, ...globals };
  vm.createContext(ctx);
  if (state) vm.runInContext(fs.readFileSync(path.join(DIR, 'state.js'), 'utf8'), ctx, { filename: 'state.js' });
  vm.runInContext(SRC, ctx, { filename: 'codes.js' });
  return { ctx, PZ: ctx.PZ, calls };
}
const loadCodes = () => { const r = load({ crypto: webcrypto, TextEncoder, TextDecoder, btoa, atob }, { state: true }); return { S: r.PZ.codes, calls: r.calls }; };

test('module shape: header, node-safe load, frozen API, version, loading twice keeps the first copy; no Math.random', () => {
  assert.match(SRC.slice(0, 2000), /^\/\* PZ\.codes:[\s\S]*\n \* API\n[\s\S]*ENGINE: games call this API; change CONFIG in the game, not this code/);
  const { PZ, calls, ctx } = load();
  const K = PZ.codes;
  assert.equal(K.version, '0.1.0');
  assert.deepEqual(Object.keys(K).sort(), ['TEXT', 'cells', 'exportCode', 'format', 'fromInt', 'importCode', 'link', 'make', 'parse', 'route', 'row', 'streak', 'toInt', 'version']);
  assert.ok(Object.isFrozen(K) && Object.isFrozen(K.route) && Object.isFrozen(K.route.RESERVED) && Object.isFrozen(K.cells) && Object.isFrozen(K.TEXT));
  for (let i = 0; i < 50; i++) assert.ok(K.parse(K.make()).ok); // the clock LCG path (no crypto here)
  K.route.parse('#p-1'); K.link('https://claude.ai/x', '#p-1');
  vm.runInContext(SRC, ctx);
  assert.equal(ctx.PZ.codes, K);
  assert.match(calls.warn.join('\n'), /PZ\.codes loaded twice/);
  assert.equal(calls.random, 0);
  assert.doesNotMatch(require('../build.js').stripComments(SRC), /Math\.random|innerHTML|eval\(|new Function|fetch\(|XMLHttpRequest|localStorage|https?:\/\//);
  const bare = load({ TextEncoder, TextDecoder, btoa, atob }).PZ.codes;
  assert.throws(() => bare.importCode(C.exportCode({ a: 1 }, { app: 'garden' }), { app: 'garden' }), { name: 'TypeError' }, 'importCode needs PZ.state (migrate)');
});

test('sandbox failure modes: storage throwing SecurityError and missing browser APIs do not matter', () => {
  const thrower = { get() { const e = new Error('The operation is insecure.'); e.name = 'SecurityError'; throw e; } };
  const g = {};
  for (const k of ['localStorage', 'sessionStorage', 'indexedDB', 'navigator', 'document']) Object.defineProperty(g, k, thrower);
  const { PZ, calls } = load(g);
  assert.ok(PZ.codes.parse(PZ.codes.make()).ok);
  assert.equal(PZ.codes.route.get(), null);
  assert.equal(PZ.codes.route.set('p', 'A'), false);
  assert.equal(calls.error.length, 0);
});

// ------------------------------------------------ share codes, routes and links (were PZ.rng.code, route, link) ----
test('share codes: make/parse round trip over 10^4 codes, alphabet, lengths', () => {
  const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', seen = new Set();
  for (let i = 0; i < 1e4; i++) {
    const c = C.make();
    assert.equal(c.length, 6); assert.ok([...c].every((ch) => ALPHA.includes(ch)), c);
    const p = C.parse(c);
    assert.ok(p.ok, c); assert.equal(p.code, c); assert.equal(p.reason, null);
    assert.ok(C.parse(C.format(c).toLowerCase()).ok);
    seen.add(c);
  }
  assert.ok(seen.size > 9990, 'codes repeat too often: ' + seen.size);
  for (const len of [2, 3, 10]) { const c = C.make(len); assert.equal(c.length, len); assert.ok(C.parse(c).ok); assert.ok(C.parse(c, len).ok); }
  for (const bad of [0, 1, 11, 2.5, '6']) assert.throws(() => C.make(bad), RangeError, String(bad));
});

test('share codes: every single-character substitution is detected (exhaustive), most adjacent swaps too', () => {
  const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const codes = Array.from({ length: 40 }, (_, i) => C.fromInt(i * 7919 + 13, 6 + (i % 5)));
  let swaps = 0, caught = 0;
  for (const c of codes) {
    for (let i = 0; i < c.length; i++) for (const ch of ALPHA) {
      if (ch === c[i]) continue;
      const typo = c.slice(0, i) + ch + c.slice(i + 1), p = C.parse(typo);
      assert.equal(p.ok, false, c + ' -> ' + typo); assert.equal(p.reason, 'check');
    }
    for (let i = 0; i + 1 < c.length; i++) {
      if (c[i] === c[i + 1]) continue;
      swaps++; if (!C.parse(c.slice(0, i) + c[i + 1] + c[i] + c.slice(i + 2)).ok) caught++;
    }
  }
  assert.ok(caught / swaps > 0.9, 'adjacent swaps caught ' + caught + '/' + swaps);
});

test('share codes: normalisation, reasons, format, toInt/fromInt', () => {
  const c = C.fromInt(123456, 6); // contains no ambiguous letters by itself
  assert.equal(C.toInt(c), 123456);
  const withO = C.fromInt(0, 6); // '000000'
  assert.equal(C.parse('ooo-ooo').code, withO);
  assert.equal(C.parse(' 0o0 O-0o \n').code, withO);
  const one = C.fromInt(32 ** 4 + 32 ** 3 + 1, 6); // starts with 1s
  assert.equal(C.parse(one.replace(/1/g, 'l')).code, one);
  assert.equal(C.parse(one.replace(/1/g, 'I')).code, one);
  assert.deepEqual(C.parse(''), { ok: false, code: null, reason: 'empty' });
  assert.equal(C.parse(null).reason, 'empty');
  assert.equal(C.parse(' - ').reason, 'empty');
  assert.equal(C.parse('K7U2QX').reason, 'chars'); // U is not Crockford
  assert.equal(C.parse('K7M2Q!').reason, 'chars');
  assert.equal(C.parse('A').reason, 'length');
  assert.equal(C.parse('ABCDEFGHJKM').reason, 'length'); // 11
  assert.equal(C.parse(c, 8).reason, 'length');
  assert.equal(C.format('K7M2QX'), 'K7M-2QX');
  assert.equal(C.format('K7M2QXZ', 2), 'K7-M2-QX-Z');
  assert.equal(C.format(''), '');
  for (let n = 0; n < 5000; n += 37) assert.equal(C.toInt(C.fromInt(n, 4)), n);
  const max = 32 ** 9 - 1; assert.equal(C.toInt(C.fromInt(max, 10)), max);
  assert.equal(C.fromInt(5, 2).length, 2);
  for (const [n, len] of [[-1, 6], [1.5, 6], [32 ** 5, 6], [0, 1], [0, 11], [NaN, 6]]) assert.throws(() => C.fromInt(n, len), RangeError);
  assert.equal(C.toInt('not a code'), null);
});

test('codes without crypto use the clock LCG and stay valid and varied', () => {
  const { PZ, calls } = load({ performance: { now: () => 1234.5678 } });
  const many = Array.from({ length: 300 }, () => PZ.codes.make(8));
  assert.ok(many.every((c) => PZ.codes.parse(c).ok));
  assert.ok(new Set(many).size > 290);
  assert.equal(calls.random, 0);
  const broken = load({ crypto: { getRandomValues() { throw new Error('blocked'); } } }); // throwing crypto
  assert.ok(broken.PZ.codes.parse(broken.PZ.codes.make()).ok);
});

test('route.parse / format table', () => {
  const ok = { '#p-K7M2QX': ['p', 'K7M2QX'], '#daily-2026-12-10': ['daily', '2026-12-10'], 'level-12': ['level', '12'], '#editor': ['editor', ''],
    '#Level-3': ['Level', '3'], '#settingsx': ['settingsx', ''], '#commentary': ['commentary', ''], ['#' + 'a'.repeat(120)]: ['a'.repeat(120), ''], ['#p-' + 'b'.repeat(118)]: ['p', 'b'.repeat(118)] };
  for (const [h, [name, arg]] of Object.entries(ok)) assert.deepEqual(C.route.parse(h), { name, arg, raw: h.replace('#', '') }, h);
  const bad = ['', '#', '#n=4', '#/x', '#/path/x', '#a_b', '#settings', '#Settings', '#SIDEBAR', '#settings-2', '#comment-1', '#comment', '#customize',
    '#upgrade', '#downloads-1', '#' + 'a'.repeat(121), '#p-' + 'b'.repeat(119), '#a--b', '#-a', '#a-', '#ü', ' #a', '#a b', '#a.b', '#a%20', null, undefined];
  for (const h of bad) assert.equal(C.route.parse(h), null, String(h));
  assert.equal(C.route.format('p', 'K7M2QX'), '#p-K7M2QX');
  assert.equal(C.route.format('level', 12), '#level-12');
  assert.equal(C.route.format('daily'), '#daily');
  assert.equal(C.route.format('daily', ''), '#daily');
  assert.equal(C.route.format('daily', R.daily.key(new Date(2026, 11, 10))), '#daily-2026-12-10');
  for (const [n, a] of [['a-b', 'c'], ['settings'], ['p', 'a_b'], ['', 'x'], ['p', 'x=1'], ['comment', 'x'], ['a'.repeat(119), 'b'], ['p', 'b'.repeat(119)]]) assert.equal(C.route.format(n, a), null, n + ' ' + a);
  assert.equal(C.route.MAX, 120);
  assert.deepEqual([...C.route.RESERVED], ['settings', 'sidebar', 'customize', 'upgrade', 'downloads', 'comment']);
});

test('C4: route and link refuse a payload over 120 characters with null (the viewer drops a hash over 128)', () => {
  const long = 'x'.repeat(118);
  assert.equal(C.route.format('p', long), '#p-' + long); // 120: kept
  assert.equal(C.link('https://claude.ai/a', '#p-' + long), 'https://claude.ai/a#p-' + long);
  assert.equal(C.route.format('p', long + 'y'), null); // 121: null, so the caller falls back to a text code
  assert.equal(C.link('https://claude.ai/a', '#p-' + long + 'y'), null);
  assert.equal(C.link('https://claude.ai/a', { name: 'p', arg: long + 'y' }), null);
  assert.equal(C.route.parse('#' + 'a'.repeat(200)), null);
  for (const ch of ['_', '.', '~', ':', '%', '&', '=', '+', '/', '?']) assert.equal(C.route.parse('#p-a' + ch + 'b'), null, ch); // plain #name only
});

test('route in node (no location): get null, set false, clear and subscribe harmless', () => {
  assert.equal(C.route.get(), null);
  assert.equal(C.route.set('p', 'X'), false);
  assert.doesNotThrow(() => C.route.clear());
  const un = C.route.subscribe(() => {});
  assert.equal(typeof un, 'function'); un(); un();
});

test('route with a stubbed frame: set, echo suppression, subscribers, errors to __qa, throwing location', () => {
  const qa = { errors: [], caps: {} }, handlers = [], loc = { hash: '', href: 'https://frame.test/' };
  const { PZ, calls } = load({
    PZ: { config: { qa: () => qa } },
    location: loc,
    addEventListener: (type, fn) => { assert.equal(type, 'hashchange'); if (!handlers.includes(fn)) handlers.push(fn); },
  });
  const fire = (hash) => { loc.hash = hash; handlers.forEach((h) => h({ newURL: 'https://frame.test/' + (hash || '#') })); };
  const got = [];
  const un = PZ.codes.route.subscribe((r) => got.push(r && r.raw));
  PZ.codes.route.subscribe(() => { throw new Error('subscriber bug'); });
  assert.equal(handlers.length, 1);
  assert.equal(PZ.codes.route.set('p', 'K7M2QX'), true);
  assert.equal(loc.hash, '#p-K7M2QX');
  fire('#p-K7M2QX'); // the echo of our own set
  assert.deepEqual(got, []);
  fire('#level-2'); fire('#n=4'); // the viewer navigates
  assert.deepEqual(got, ['level-2', null]);
  assert.equal(qa.errors.length, 2); assert.match(calls.error.join('\n'), /subscriber bug/);
  assert.equal(JSON.stringify(PZ.codes.route.get()), JSON.stringify(null));
  loc.hash = '#level-2';
  assert.equal(JSON.stringify(PZ.codes.route.get()), JSON.stringify({ name: 'level', arg: '2', raw: 'level-2' }));
  assert.equal(PZ.codes.route.set('level', 2), true); // equal: no-op, no new echo
  assert.equal(PZ.codes.route.set('settings'), false);
  assert.equal(PZ.codes.route.set('n=4'), false);
  assert.equal(loc.hash, '#level-2');
  PZ.codes.route.clear(); assert.equal(loc.hash, '');
  fire(''); assert.deepEqual(got, ['level-2', null]); // clear's echo skipped
  PZ.codes.route.set('p', 'A'); PZ.codes.route.set('p', 'B'); // two quick sets: both echoes arrive later, both skipped
  fire('#p-A'); fire('#p-B');
  assert.deepEqual(got, ['level-2', null]);
  fire('#p-A'); // a later navigation back to the same hash is not an echo
  assert.deepEqual(got, ['level-2', null, 'p-A']);
  un(); un();
  fire('#p-1'); assert.deepEqual(got, ['level-2', null, 'p-A']);
  // a frame whose location.hash setter throws: set() reports false, nothing leaks into later echoes
  const locked = load({ location: { get hash() { return ''; }, set hash(v) { throw new Error('SecurityError'); } }, addEventListener() {} });
  assert.equal(locked.PZ.codes.route.set('p', 'A'), false);
});

test('link: https share links only', () => {
  assert.equal(C.link('https://claude.ai/public/artifacts/abc', '#p-K7M2QX'), 'https://claude.ai/public/artifacts/abc#p-K7M2QX');
  assert.equal(C.link('https://claude.ai/public/artifacts/abc#old', 'p-K7M2QX'), 'https://claude.ai/public/artifacts/abc#p-K7M2QX');
  assert.equal(C.link('https://claude.ai/a?x=1', { name: 'level', arg: 3 }), 'https://claude.ai/a?x=1#level-3');
  assert.equal(C.link('https://claude.ai', '#daily'), 'https://claude.ai/#daily');
  assert.equal(C.link('https://claude.ai/a', C.route.parse('#p-1')), 'https://claude.ai/a#p-1');
  for (const base of ['http://claude.ai/a', 'javascript:alert(1)', '/relative', '', null, undefined, 'claude.ai/a', 'data:text/html,x']) assert.equal(C.link(base, '#p-1'), null, String(base));
  for (const r of ['#n=4', '#settings', '', null, undefined, { name: 'a-b' }, 0]) assert.equal(C.link('https://claude.ai/a', r), null, String(r));
  const { PZ } = load(); // no URL global at all
  assert.equal(PZ.codes.link('https://claude.ai/a', '#p-1'), null);
});

test('review: parse len must be 2..10, letters that uppercase into the alphabet are not accepted, format checks its arguments', () => {
  const c = C.make(6);
  // parse('0', 1) accepted a 1-character code; parse(x, 12) accepted 12; parse(c, '6') always failed with 'length'
  for (const len of [0, 1, 11, 12, 2.5, '6']) assert.throws(() => C.parse(c, len), RangeError, String(len));
  assert.ok(C.parse(c, null).ok && C.parse(c, undefined).ok && C.parse(c, 6).ok);
  // 'ß'.toUpperCase() is 'SS', a valid code; 'ﬀ' becomes 'FF'
  for (const t of ['ß', 'ﬀ', 'ſs']) assert.equal(C.parse(t).reason, 'chars', t);
  // format(c, 0) threw a SyntaxError from the RegExp; 2.5 or null silently returned ''
  for (const g of [0, -1, 2.5, null, Infinity, '3']) assert.throws(() => C.format('K7M2QX', g), RangeError, String(g));
  // format(parse(bad).code) showed the player 'NUL-L'
  for (const bad of [null, undefined, 123456]) assert.throws(() => C.format(bad), TypeError, String(bad));
  assert.equal(C.format('K7M2QX', 6), 'K7M2QX');
});

test('review: route.format/set/link refuse a missing name instead of writing #undefined; subscribe needs a function', () => {
  for (const name of [undefined, null, true, {}, []]) assert.equal(C.route.format(name), null, String(name));
  assert.equal(C.route.format(7, 'x'), '#7-x');
  assert.equal(C.link('https://claude.ai/a', {}), null);
  const loc = { hash: '' };
  const { PZ } = load({ location: loc, addEventListener() {} });
  assert.equal(PZ.codes.route.set(undefined), false);
  assert.equal(PZ.codes.route.set(null, 'x'), false);
  assert.equal(loc.hash, '');
  for (const bad of [undefined, null, 'fn', {}]) assert.throws(() => PZ.codes.route.subscribe(bad), { name: 'TypeError' }, String(bad)); // vm realm
});

// ------------------------------------------------ save codes, days played, cells (were in PZ.state) ----
test('exportCode/importCode: round trip, whitespace, checksum, foreign, newer, migrations, corrupt and format', () => {
  const { S } = loadCodes();
  const data = { moves: [{ type: 'set', i: 3, v: 2 }], name: 'Gärten ✓', day: '2026-12-10' };
  const code = S.exportCode(data, { app: 'garden' });
  assert.match(code, /^PZ1\.garden\.[A-Za-z0-9_-]+\.[0-9a-z]+$/);
  assert.equal(S.exportCode(data, { app: 'garden' }), code, 'deterministic');
  assert.deepEqual(J(S.importCode(code, { app: 'garden' })), { ok: true, data, reason: '' });
  assert.deepEqual(J(S.importCode('  ' + code.slice(0, 20) + '\n ' + code.slice(20) + ' ', { app: 'garden' })).ok, true);
  const body = code.split('.')[2];
  for (let i = 0; i < body.length; i += 7) {
    const flipped = body.slice(0, i) + (body[i] === 'A' ? 'B' : 'A') + body.slice(i + 1);
    assert.equal(S.importCode(code.replace(body, flipped), { app: 'garden' }).reason, 'checksum', 'flip at ' + i);
  }
  assert.equal(S.importCode(S.exportCode(data, { app: 'other' }), { app: 'garden' }).reason, 'foreign');
  assert.equal(S.importCode(S.exportCode(data, { app: 'garden', version: 3 }), { app: 'garden', version: 2 }).reason, 'newer');
  assert.deepEqual(J(S.importCode(S.exportCode({ grid: '01' }, { app: 'garden' }), { app: 'garden', version: 2, migrations: { 1: (d) => ({ cells: d.grid }) } })), { ok: true, data: { cells: '01' }, reason: '' });
  assert.equal(S.importCode(S.exportCode({}, { app: 'garden' }), { app: 'garden', version: 2 }).reason, 'gap@1');
  assert.equal(S.importCode(S.exportCode({}, { app: 'garden' }), { app: 'garden', version: 2, migrations: { 1: () => { throw new Error('x'); } } }).reason, 'threw@1');
  const fnv = (s) => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); return (x >>> 0).toString(36); };
  const forge = (payload) => { const b = 'PZ1.garden.' + Buffer.from(payload).toString('base64url'); return b + '.' + fnv(b); };
  assert.equal(S.importCode(forge('{not json'), { app: 'garden' }).reason, 'corrupt');
  assert.equal(S.importCode(forge('null'), { app: 'garden' }).reason, 'corrupt');
  assert.equal(S.importCode(forge(JSON.stringify({ app: 'garden', v: 1, data: 7 })), { app: 'garden' }).data, 7, 'the test forge matches');
  for (const bad of ['', 'PZ2.garden.abc.def', 'hello', null, 42, 'PZ1.Garden.abc.1', 'PZ1.garden.ab$c.1']) assert.equal(S.importCode(bad, { app: 'garden' }).reason, 'format', String(bad));
  assert.throws(() => S.exportCode({}, {}), { name: 'TypeError' });
});

test('streak: the event table over 40 days across the 2026 DST dates, with rest days and repair', () => {
  const { S } = loadCodes();
  const day = (key) => { const [y, m, d] = key.split('-').map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 0, 1)) / 864e5); };
  const rngFile = path.join(__dirname, '..', 'src', 'rng.js');
  if (fs.existsSync(rngFile)) { // cross-check with PZ.rng when that module is present
    const ctx = { console: { warn() {}, error() {}, log() {} } }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(rngFile, 'utf8'), ctx);
    for (const k of ['2026-03-08', '2026-03-29', '2026-10-25', '2026-11-01']) assert.equal(ctx.PZ.rng.daily.number(k), day(k), k);
  }
  const opts = { maxFreezes: 2, earnFreezeEvery: 7, repairDays: 3 };
  // [date, event, current, freezes, best]
  const table = [
    ['03-01', 'start', 1, 0, 1], ['03-01', 'already', 1, 0, 1], ['03-02', 'extend', 2, 0, 2], ['03-03', 'extend', 3, 0, 3],
    ['03-04', 'extend', 4, 0, 4], ['03-05', 'extend', 5, 0, 5], ['03-06', 'extend', 6, 0, 6], ['03-07', 'extend', 7, 1, 7],
    ['03-08', 'extend', 8, 1, 8], ['03-10', 'frozen', 9, 0, 9], ['03-11', 'extend', 10, 0, 10], ['03-14', 'broken', 1, 0, 10],
    ['03-15', 'extend', 2, 0, 10], ['03-16', 'repaired', 13, 0, 13], ['03-17', 'extend', 14, 0, 14], ['03-10', 'past', 14, 0, 14],
    ['03-18', 'extend', 15, 0, 15], ['03-19', 'extend', 16, 0, 16], ['03-20', 'extend', 17, 1, 17], ['03-21', 'extend', 18, 1, 18],
    ['03-29', 'broken', 1, 1, 18], ['03-31', 'frozen', 2, 0, 18], ['04-01', 'repaired', 21, 0, 21], ['04-02', 'extend', 22, 0, 22],
    ['04-03', 'extend', 23, 0, 23], ['04-04', 'extend', 24, 0, 24], ['04-05', 'extend', 25, 1, 25], ['04-06', 'extend', 26, 1, 26],
    ['04-07', 'extend', 27, 1, 27], ['04-08', 'extend', 28, 1, 28], ['04-09', 'extend', 29, 1, 29],
  ];
  let rec = null;
  for (const [d, event, current, freezes, best] of table) {
    const before = rec && JSON.stringify(rec);
    const r = S.streak(rec, day('2026-' + d), opts);
    if (before) assert.equal(JSON.stringify(rec), before, 'pure: the input record is not changed');
    assert.deepEqual([r.event, r.record.current, r.record.freezes, r.record.best], [event, current, freezes, best], '2026-' + d);
    rec = J(r.record);
  }
  assert.equal(day('2026-04-09') - day('2026-03-01'), 39, '40 calendar days');
  // without repair, a break just restarts; maxFreezes caps the rest days
  let s = null;
  for (let d = 0; d < 30; d++) s = S.streak(s, d, { earnFreezeEvery: 2, maxFreezes: 2 }).record;
  assert.equal(s.freezes, 2);
  const br = S.streak(s, 40, { repairDays: 0 });
  assert.deepEqual([br.event, br.record.current, br.record.best, br.record.repair], ['broken', 1, 30, null]);
  assert.throws(() => S.streak(null, '2026-12-10'), { name: 'TypeError' });
});

test('C5: the headline is days played in the last 30; no loss copy in core', () => {
  const { S } = loadCodes();
  let rec = null, r;
  for (const d of [1, 2, 3, 10, 11, 20, 31]) { r = S.streak(rec, d); rec = J(r.record); }
  assert.equal(r.played, 6, 'days 2..31: day 1 fell out of the window'); // 2, 3, 10, 11, 20, 31
  assert.deepEqual(rec.days, [2, 3, 10, 11, 20, 31]);
  assert.equal(S.streak(rec, 31).event, 'already');
  assert.equal(S.streak(rec, 31).played, 6);
  const look = S.streak(rec, 45, { look: true }); // counting only: the record does not change
  assert.deepEqual([look.event, look.played, J(look.record)], ['look', 2, rec]); // 20 and 31 are inside 16..45
  assert.equal(S.streak(rec, 70).played, 1, 'a long gap: one day played, never a loss message');
  assert.equal(S.streak(rec, 5).event, 'past');
  // a v0.1 record (no days): its current run counts, at most 30 days
  const old = S.streak({ current: 4, best: 9, last: 100, freezes: 0, earned: 4, repair: null }, 101);
  assert.deepEqual(J([old.event, old.played, old.record.days]), ['extend', 5, [97, 98, 99, 100, 101]]);
  assert.equal(S.streak({ current: 50, best: 50, last: 100 }, 100).played, 30);
  // no loss copy in any core text, CSS or message
  const strip = require('../build.js').stripComments, dir = path.join(__dirname, '..', 'src');
  const src = fs.readdirSync(dir).map((f) => strip(fs.readFileSync(path.join(dir, f), 'utf8'))).join('\n'); // code and its strings
  assert.doesNotMatch(src, /streak (lost|broken|ended|over)|lost your|you missed|don't break/i);
});

test('cells: encode/decode round trips (seeded property runs) and their errors; rle/unrle were cut in 0.2', () => {
  const { S } = loadCodes();
  const { encode, decode } = S.cells;
  assert.deepEqual(Object.keys(S.cells), ['encode', 'decode']);
  for (let seed = 1; seed <= 200; seed++) {
    const r = lcg(seed), n = r(300), runs = r(2);
    const values = []; while (values.length < n) { const v = r(36), k = runs ? 1 + r(20) : 1; for (let i = 0; i < k && values.length < n; i++) values.push(v); }
    const s = encode(values);
    assert.equal(s.length, n);
    assert.deepEqual(J(decode(s, n)), values);
  }
  assert.throws(() => encode([36]), { name: 'RangeError' });
  assert.throws(() => encode([1.5]), { name: 'RangeError' });
  assert.throws(() => decode('ab!', 3), { name: 'RangeError' });
  assert.throws(() => decode('abc', 4), { name: 'RangeError' });
});

test('row: the Transfer settings row and its paste dialog, drawn with the shell kit; shell text overrides apply', () => {
  const made = [];
  const h = (tag, a, ...kids) => { const e = { tag, a: a || {}, kids: kids.flat().filter((k) => k != null), on: {}, addEventListener(t, f) { this.on[t] = f; } }; made.push(e); return e; };
  const btn = (label, action) => h('button', { 'data-action': action }, label);
  const k = { h, btn, uid: () => 'x1', modal: () => Promise.resolve(), closeBtn: () => h('button'), copy: () => Promise.resolve(true), toast() {}, say() {}, call: (f) => f && f(), on: { exportCode: () => 'PZ1.x', importCode: () => true }, T: { copyCode: 'Copier' }, label: 'Transfer' };
  const el = C.row(k);
  assert.equal(el.tag, 'fieldset', 'a row element');
  assert.equal(el.kids[0].kids[0], 'Transfer', 'the legend is the shell row label');
  const labels = made.filter((e) => e.tag === 'button').map((e) => e.kids.join(''));
  assert.ok(labels.includes('Copier'), 'shell text overrides the TEXT: ' + labels.join(' | '));
  assert.ok(labels.includes(C.TEXT.pasteCode));
});
