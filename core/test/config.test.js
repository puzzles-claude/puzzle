// node --test core/test/config.test.js
// Pure logic of PZ.config: check() messages, defaults, freezing, hostile input, load/fail/guard/qa without a DOM,
// plus a tiny fake window (no document.body) for the QA contract and the window error listeners.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SRC = fs.readFileSync(path.join(__dirname, '..', 'src', 'config.js'), 'utf8');

// A fresh copy of the module in this realm (so deepStrictEqual works), with optional globals such as a fake window.
function fresh(globals = {}) {
  const saved = {};
  for (const k of Object.keys(globals)) { saved[k] = Object.getOwnPropertyDescriptor(globalThis, k); globalThis[k] = globals[k]; }
  delete globalThis.PZ;
  vm.runInThisContext(SRC, { filename: 'config.js' });
  const PZ = globalThis.PZ;
  delete globalThis.PZ;
  const restore = () => { for (const k of Object.keys(globals)) { if (saved[k]) Object.defineProperty(globalThis, k, saved[k]); else delete globalThis[k]; } };
  return { C: PZ.config, PZ, restore };
}
// Silence console.error/warn for the duration of fn, returning what was logged.
function quiet(fn) {
  const logs = { error: [], warn: [] }, e = console.error, w = console.warn;
  console.error = (...a) => logs.error.push(a); console.warn = (...a) => logs.warn.push(a);
  try { const r = fn(); return Object.assign(logs, { result: r }); } finally { console.error = e; console.warn = w; }
}

const SPEC = {
  id: { type: 'string', required: true, pattern: /^[a-z0-9-]{2,32}$/, hint: 'lowercase letters, digits and dashes, 2 to 32 long' },
  title: { type: 'string', required: true, min: 1, max: 40, example: 'Garden Path' },
  size: { type: 'int', min: 4, max: 12, default: 6 },
  ratio: { type: 'number', min: 0, max: 1, default: 0.5 },
  sound: { type: 'bool', default: true },
  level: { type: 'string', enum: ['easy', 'medium', 'hard'], default: 'easy' },
  accent: { type: 'color', default: '#3a7bd5' },
  theme: { type: 'object', default: {}, props: { hue: { type: 'number', min: 0, max: 360, default: 150 }, name: { type: 'string' } } },
  tags: { type: 'array', items: { type: 'string', min: 1 }, max: 3, default: [] },
  extra: { type: 'any' },
};
const GOOD = { id: 'garden-path', title: 'Garden Path' };

test('module loads in a bare vm context (no window, document, navigator) and exposes the API', () => {
  const ctx = vm.createContext({ console });
  vm.runInContext(SRC, ctx);
  const C = ctx.PZ.config;
  for (const k of ['check', 'load', 'fail', 'guard', 'empty', 'qa', 'ready', 'near', 'text']) assert.equal(typeof C[k], 'function', k);
  assert.equal(C.remix, undefined, 'remix() went in 0.2.1: no page or the template used it');
  assert.equal(C.near('colour', ['color', 'size']), ' Did you mean "color"?');
  assert.equal(C.near('zzz', ['color']), '');
  assert.equal(C.version, '0.2.1');
  assert.equal(C.STOP.code, 'pz-stop');
  assert.ok(Object.isFrozen(C) && Object.isFrozen(C.STOP) && Object.isFrozen(C.TEXT));
  assert.equal(C.TEXT.heading(), "This puzzle couldn't start");
  assert.equal(C.TEXT.heading('Garden Path'), "Garden Path couldn't start");
  assert.equal(C.TEXT.empty, 'Nothing to play yet');
});

test('loading twice keeps the first copy and warns', () => {
  const ctx = vm.createContext({ console: { warn: (m) => { ctx.warned = m; } } });
  vm.runInContext(SRC, ctx);
  const first = ctx.PZ.config;
  vm.runInContext(SRC, ctx);
  assert.equal(ctx.PZ.config, first);
  assert.match(ctx.warned, /loaded twice/);
});

test('a good CONFIG: defaults filled, deep-frozen copy, input untouched', () => {
  const { C } = fresh();
  const input = JSON.parse(JSON.stringify(GOOD));
  input.theme = { name: 'moss' };
  input.extra = { deep: [1, { x: 2 }] };
  const before = JSON.stringify(input);
  const r = C.check(input, SPEC);
  assert.equal(r.ok, true, r.errors.join('\n'));
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
  assert.deepEqual(JSON.parse(JSON.stringify(r.value)), {
    id: 'garden-path', title: 'Garden Path', size: 6, ratio: 0.5, sound: true, level: 'easy', accent: '#3a7bd5',
    theme: { hue: 150, name: 'moss' }, tags: [], extra: { deep: [1, { x: 2 }] },
  });
  assert.equal(JSON.stringify(input), before, 'input not mutated');
  assert.ok(Object.isFrozen(r.value) && Object.isFrozen(r.value.theme) && Object.isFrozen(r.value.tags));
  assert.ok(Object.isFrozen(r.value.extra.deep[1]), 'any-typed values are deep-frozen copies');
  assert.notEqual(r.value.extra, input.extra);
  assert.ok(!Object.isFrozen(input.extra), 'input objects are not frozen');
  assert.throws(() => { 'use strict'; r.value.size = 9; }, TypeError);
});

test('defaults are copies: changing one result cannot leak into the spec or the next result', () => {
  const { C } = fresh();
  const spec = { list: { type: 'array', default: [1, 2] }, obj: { type: 'object', default: { a: { b: 1 } } } };
  const a = C.check({}, spec).value, b = C.check({}, spec).value;
  assert.notEqual(a.list, spec.list.default);
  assert.notEqual(a.obj.a, b.obj.a);
  assert.ok(Object.isFrozen(a.obj.a));
  assert.ok(!Object.isFrozen(spec.obj.default));
  assert.equal(C.check({}, { x: { type: 'string', default: null } }).value.x, null, 'null default is kept');
});

test('message table: one readable sentence per problem, with path, expectation and current value', () => {
  const { C } = fresh();
  const cases = [
    [{ id: 'garden-path' }, 'CONFIG.title is missing. Add one, for example: title: "Garden Path".'],
    [{ ...GOOD, size: 15 }, 'CONFIG.size must be a whole number from 4 to 12. It is 15.'],
    [{ ...GOOD, size: 4.5 }, 'CONFIG.size must be a whole number from 4 to 12. It is 4.5.'],
    [{ ...GOOD, size: '6' }, 'CONFIG.size must be a whole number from 4 to 12. It is "6".'],
    [{ ...GOOD, ratio: 2 }, 'CONFIG.ratio must be a number from 0 to 1. It is 2.'],
    [{ ...GOOD, ratio: NaN }, 'CONFIG.ratio must be a number from 0 to 1. It is NaN.'],
    [{ ...GOOD, ratio: Infinity }, 'CONFIG.ratio must be a number from 0 to 1. It is Infinity.'],
    [{ ...GOOD, sound: 'yes' }, 'CONFIG.sound must be true or false. It is "yes".'],
    [{ ...GOOD, level: 'hrad' }, 'CONFIG.level must be one of "easy", "medium", "hard". It is "hrad". Did you mean "hard"?'],
    [{ ...GOOD, level: 'expert' }, 'CONFIG.level must be one of "easy", "medium", "hard". It is "expert".'],
    [{ ...GOOD, accent: 'red' }, 'CONFIG.accent must be a colour like "#3a7bd5". It is "red".'],
    [{ ...GOOD, accent: '#12345' }, 'CONFIG.accent must be a colour like "#3a7bd5". It is "#12345".'],
    [{ ...GOOD, id: 'Garden Path' }, 'CONFIG.id must be lowercase letters, digits and dashes, 2 to 32 long. It is "Garden Path".'],
    [{ ...GOOD, title: '' }, 'CONFIG.title must be text of 1 to 40 characters. It is "".'],
    [{ ...GOOD, title: 'x'.repeat(41) }, `CONFIG.title must be text of 1 to 40 characters. It is "${'x'.repeat(40)}…".`],
    [{ ...GOOD, tags: ['a', 'b', 'c', 'd'] }, 'CONFIG.tags must be a list of at most 3 items. It is a list of 4 items.'],
    [{ ...GOOD, tags: 'a,b' }, 'CONFIG.tags must be a list of at most 3 items. It is "a,b".'],
    [{ ...GOOD, tags: [''] }, 'CONFIG.tags[0] must be text of at least 1 character. It is "".'],
    [{ ...GOOD, theme: { hue: 400 } }, 'CONFIG.theme.hue must be a number from 0 to 360. It is 400.'],
    [{ ...GOOD, theme: [] }, 'CONFIG.theme must be an object. It is a list of 0 items.'],
    [{ ...GOOD, theme: null }, 'CONFIG.theme must be an object. It is null.'],
    [{ ...GOOD, title: () => 1 }, 'CONFIG.title must be text of 1 to 40 characters. It is a function.'],
  ];
  for (const [value, expected] of cases) {
    const r = C.check(value, SPEC);
    assert.equal(r.ok, false, expected);
    assert.equal(r.value, null);
    assert.deepEqual(r.errors, [expected]);
  }
  assert.deepEqual(C.check(undefined, SPEC).errors, ['CONFIG is missing. It must be an object.']);
  assert.deepEqual(C.check({ id: 'ab', title: 't' }, { n: { type: 'int', required: true, min: 1 } }).errors,
    ['CONFIG.n is missing. It must be a whole number of at least 1.']);
  assert.deepEqual(C.check({}, { n: { type: 'int', required: true, max: 1, label: 'lives' } }).errors,
    ['CONFIG.n (lives) is missing. It must be a whole number of at most 1.']);
  assert.deepEqual(C.check({ n: 9 }, { n: { type: 'int', max: 1, label: 'lives' } }).errors,
    ['CONFIG.n (lives) must be a whole number of at most 1. It is 9.']);
});

test('nested CONTENT paths, hints, unique items and unique keys', () => {
  const { C } = fresh();
  const ITEM = { type: 'object', props: {
    word: { type: 'string', required: true, pattern: '^[A-Z]{3,8}$', hint: 'capital letters A–Z, 3 to 8 long' },
    clues: { type: 'array', min: 1, items: { type: 'string', min: 3 } },
  } };
  const CONTENT_SPEC = { type: 'array', min: 1, unique: 'word', items: ITEM };
  const content = [
    { word: 'MOSS', clues: ['soft green'] }, { word: 'FERN', clues: ['frond'] }, { word: 'IVY', clues: ['vine'] },
    { word: 'apple', clues: ['ok', 'fruit'] }, { word: 'MOSS', clues: ['again'] },
  ];
  const r = C.check(content, CONTENT_SPEC, { name: 'CONTENT' });
  assert.deepEqual(r.errors, [
    'CONTENT[3].word must be capital letters A–Z, 3 to 8 long. It is "apple".',
    'CONTENT[3].clues[0] must be text of at least 3 characters. It is "ok".',
    'CONTENT[4].word repeats "MOSS". Each one must be different.',
  ]);
  assert.deepEqual(C.check([], CONTENT_SPEC, { name: 'CONTENT' }).errors, ['CONTENT must be a list of at least 1 item. It is a list of 0 items.']);
  assert.deepEqual(C.check([3, 1, 3], { type: 'array', unique: true }, { name: 'CONTENT' }).errors, ['CONTENT[2] repeats 3. Each one must be different.']);
  assert.deepEqual(C.check([{ a: 1 }, { a: 1 }], { type: 'array', unique: true }, { name: 'L' }).errors, ['L[1] repeats an object. Each one must be different.']);
  // CONFIG and CONTENT checked in one call, with cross-field custom checks
  const both = C.check({ CONFIG: { size: 2 }, CONTENT: [{ word: 'MOSS' }] }, {
    CONFIG: { type: 'object', required: true, props: { size: { type: 'int', default: 3 } } },
    CONTENT: { type: 'array', items: ITEM, check: (v, root) => (v.length < root.CONFIG.size ? `needs at least ${root.CONFIG.size} puzzles (CONFIG.size).` : undefined) },
  }, { name: '' });
  assert.deepEqual(both.errors, ['CONTENT needs at least 2 puzzles (CONFIG.size).']);
});

test('unknown keys: warning with "Did you mean", error when strict, dropped from the value', () => {
  const { C } = fresh();
  const r = C.check({ ...GOOD, theem: {}, Size: 5, zzzzzz: 1, ab: 1 }, SPEC);
  assert.equal(r.ok, true);
  assert.deepEqual(r.warnings, [
    'CONFIG.theem is not a setting this game reads. Did you mean "theme"?',
    'CONFIG.Size is not a setting this game reads. Did you mean "size"?',
    'CONFIG.zzzzzz is not a setting this game reads. Fix: delete it, or check its spelling.',
    'CONFIG.ab is not a setting this game reads. Fix: delete it, or check its spelling.',
  ]);
  assert.equal('theem' in r.value, false);
  const s = C.check({ ...GOOD, colr: '#fff' }, { ...SPEC, color: { type: 'color' } }, { strict: true });
  assert.equal(s.ok, false);
  assert.deepEqual(s.errors, ['CONFIG.colr is not a setting this game reads. Did you mean "color"?']);
  assert.deepEqual(C.check({ theme: { hu: 3 } }, { theme: { type: 'object', props: { hue: { type: 'int' } } } }).warnings,
    ['CONFIG.theme.hu is not a setting this game reads. Did you mean "hue"?']);
});

test('custom check(v, root): runs after the rest passes, sees defaults, path goes in front, throws become messages', () => {
  const { C } = fresh();
  const spec = {
    size: { type: 'int', default: 5 },
    grid: { type: 'array', items: { type: 'string' }, check: (g, root) => (g.length !== root.size ? `must have ${root.size} rows (one per CONFIG.size). It has ${g.length}.` : undefined) },
    boom: { type: 'any', check: () => { throw new Error('bad helper'); } },
  };
  assert.deepEqual(C.check({ grid: ['a', 'b'], boom: 1 }, spec).errors, [
    'CONFIG.grid must have 5 rows (one per CONFIG.size). It has 2.',
    'CONFIG.boom could not be checked (Error: bad helper).',
  ]);
  let ran = false;
  const r = C.check({ size: 'x', grid: [] }, { size: { type: 'int' }, grid: { type: 'array', check: () => { ran = true; } } });
  assert.equal(r.errors.length, 1);
  assert.equal(ran, false, 'custom checks wait until the basic errors are fixed');
  const seen = [];
  C.check({ a: [1] }, { a: { type: 'array', check: (v) => { seen.push(Object.isFrozen(v)); } } });
  assert.deepEqual(seen, [true]);
});

test('a single rule as spec, and type any', () => {
  const { C } = fresh();
  assert.deepEqual(C.check(5, { type: 'int', min: 1 }, { name: 'N' }), { ok: true, value: 5, errors: [], warnings: [] });
  assert.deepEqual(C.check('x', { type: 'int' }, { name: 'N' }).errors, ['N must be a whole number. It is "x".']);
  const d = new Date(0), m = new Map();
  const r = C.check({ when: d, map: m, fn: Math.max }, { type: 'any' });
  assert.equal(r.value.when, d, 'non-plain objects are passed through, not mangled');
  assert.equal(r.value.map, m);
  assert.equal(r.value.fn, Math.max);
  assert.equal(C.check(5, { type: 'any', props: { a: { type: 'int' } } }).value, 5, 'props only shape objects');
});

test('hostile input never throws: cycles, throwing getters, proxies, huge arrays, deep nesting', () => {
  const { C } = fresh();
  const cyc = { ...GOOD }; cyc.extra = { self: cyc };
  assert.deepEqual(C.check(cyc, SPEC).errors, ['CONFIG.extra.self contains itself, so it can\'t be copied.']);
  const arr = []; arr.push(arr);
  assert.deepEqual(C.check(arr, { type: 'array' }, { name: 'L' }).errors, ['L[0] contains itself, so it can\'t be copied.']);
  const shared = { a: 1 };
  assert.equal(C.check({ x: shared, y: shared }, { type: 'any' }).ok, true, 'shared (non-cyclic) references are fine');

  const getter = { ...GOOD };
  Object.defineProperty(getter, 'size', { enumerable: true, get() { throw new Error('nope'); } });
  const g = C.check(getter, SPEC);
  assert.equal(g.ok, false);
  assert.deepEqual(g.errors, ['CONFIG.size could not be read (Error: nope).']);

  const trap = new Proxy({}, { ownKeys() { throw new Error('trap'); }, get() { throw new Error('get trap'); } });
  const p = C.check(trap, SPEC);
  assert.equal(p.ok, false);
  assert.ok(p.errors.some((e) => /could not be (read|checked)/.test(e)), p.errors.join('\n'));
  const revoked = Proxy.revocable({}, {}); revoked.revoke();
  assert.equal(C.check({ ...GOOD, extra: revoked.proxy }, SPEC).ok, false);
  assert.equal(C.check(Object.create(null), { type: 'any' }).ok, true);
  const nullProto = Object.assign(Object.create(null), { a: 1 });
  assert.equal(C.check({ ...GOOD, size: nullProto }, SPEC).errors[0], 'CONFIG.size must be a whole number from 4 to 12. It is an object.');

  const huge = new Array(100000).fill('x');
  const t0 = Date.now();
  const h = C.check(huge, { type: 'array', items: { type: 'int' } }, { name: 'CONTENT' });
  assert.ok(Date.now() - t0 < 5000, 'fast enough');
  assert.equal(h.errors.length, 51);
  assert.equal(h.errors[0], 'CONTENT[0] must be a whole number. It is "x".');
  assert.equal(h.errors[50], '…and 99950 more.');
  assert.equal(C.check(new Array(100000).fill(1), { type: 'array', items: { type: 'int' } }).ok, true);

  let deep = []; for (let i = 0; i < 200000; i++) deep = [deep];
  const dd = C.check(deep, { type: 'any' }, { name: 'D' });
  assert.equal(dd.ok, false);
  assert.match(dd.errors[0], /^D could not be checked \(RangeError/);

  assert.doesNotThrow(() => C.check({ s: Symbol('s'), b: 10n }, { s: { type: 'string' }, b: { type: 'int' } }));
  assert.deepEqual(C.check({ s: Symbol('s') }, { s: { type: 'string' } }).errors, ['CONFIG.s must be text. It is Symbol(s).']);
  const weirdKey = JSON.parse('{"__proto__": {"polluted": true}, "ok": 1}');
  const w = C.check(weirdKey, { type: 'any' });
  assert.equal(w.ok, true);
  assert.equal(({}).polluted, undefined);
  assert.equal(w.value.polluted, undefined, 'no prototype pollution through __proto__ keys');
});

test('spec mistakes are reported, not thrown', () => {
  const { C } = fresh();
  assert.deepEqual(C.check({ a: 1 }, { a: { type: 'strin' } }).errors, ['CONFIG could not be checked (TypeError: unknown type for CONFIG.a (got strin)).']);
  assert.equal(C.check({}, null).ok, false);
  const bad = C.check({}, { x: { type: 'int', default: 'six' } });
  assert.deepEqual(bad.errors, ['CONFIG.x must be a whole number. It is "six".'], 'a bad default is caught too');
});

test('regex patterns with the g flag do not keep state between values', () => {
  const { C } = fresh();
  const spec = { type: 'array', items: { type: 'string', pattern: /^[A-Z]+$/g } };
  assert.equal(C.check(['AB', 'CD', 'EF', 'GH'], spec).ok, true);
});

test('qa() in node writes an internal object with the documented fields and types', () => {
  const { C } = fresh();
  const q = C.qa();
  assert.deepEqual(JSON.parse(JSON.stringify(q)), {
    ready: false, state: 'loading', puzzleId: null, size: null, moves: 0, caps: {}, errors: [], warnings: [],
    version: { core: null, game: null, gen: null }, resizes: [],
  });
  C.qa({ caps: { storage: true } });
  C.qa({ caps: { audio: false }, version: { game: '1.2.0' }, puzzleId: 'p-1', size: { rows: 5, cols: 5 } });
  assert.deepEqual(q.caps, { storage: true, audio: false }, 'plain objects merge one level');
  assert.deepEqual(q.version, { core: null, game: '1.2.0', gen: null });
  assert.equal(C.qa().puzzleId, 'p-1');
  assert.equal(C.qa(), q, 'one object');
  C.ready();
  assert.equal(q.ready, true);
  assert.equal(q.state, 'playing');
  C.qa({ state: 'solved' });
  assert.equal(q.state, 'solved');
});

test('qa() picks up PZ.coreVersion when the built file sets it', () => {
  globalThis.PZ = { coreVersion: '9.9.9' };
  vm.runInThisContext(SRC);
  const C = globalThis.PZ.config;
  delete globalThis.PZ;
  assert.equal(C.qa().version.core, '9.9.9');
});

test('load(): good value comes back frozen; warnings go to console.warn and __qa.warnings', () => {
  const { C } = fresh();
  const logs = quiet(() => C.load({ ...GOOD, theem: 1 }, SPEC));
  assert.equal(logs.result.title, 'Garden Path');
  assert.ok(Object.isFrozen(logs.result));
  assert.equal(logs.warn.length, 1);
  assert.deepEqual(C.qa().warnings, ['CONFIG.theem is not a setting this game reads. Did you mean "theme"?']);
});

test('load(): errors call fail() and throw STOP; without a DOM the errors are recorded and state is error', () => {
  const { C } = fresh();
  let thrown;
  const logs = quiet(() => { try { C.load({ size: 99 }, SPEC, { title: 'Garden Path', app: 'garden-path' }); } catch (e) { thrown = e; } });
  assert.equal(thrown, C.STOP);
  assert.equal(logs.error.length, 1);
  const q = C.qa();
  assert.equal(q.state, 'error');
  assert.equal(q.ready, true, 'harnesses never hang');
  assert.deepEqual(q.errors, [
    'CONFIG.id is missing. It must be lowercase letters, digits and dashes, 2 to 32 long.',
    'CONFIG.title is missing. Add one, for example: title: "Garden Path".',
    'CONFIG.size must be a whole number from 4 to 12. It is 99.',
  ]);
});

test('guard(): returns the value, catches sync throws, rejected promises, swallows STOP (no DOM)', async () => {
  const { C } = fresh();
  assert.equal(C.guard(() => 42), 42);
  let logs = quiet(() => C.guard(() => { throw new TypeError('PZ.state.store: app must match /^[a-z0-9-]{2,32}$/ (got "X")'); }));
  assert.equal(logs.result, undefined);
  assert.equal(C.qa().errors.at(-1), 'TypeError: PZ.state.store: app must match /^[a-z0-9-]{2,32}$/ (got "X")');
  logs = quiet(() => C.guard(() => { throw C.STOP; }));
  assert.equal(logs.error.length, 0, 'STOP is silent');
  const before = C.qa().errors.length;
  let settled;
  const p = quiet(() => C.guard(async () => { throw new Error('later'); })).result;
  assert.ok(p && typeof p.then === 'function');
  const e = console.error; console.error = () => {};
  try { settled = await p; } finally { console.error = e; }
  assert.equal(settled, undefined, 'the returned promise never rejects');
  assert.equal(C.qa().errors.length, before + 1);
  assert.equal(C.qa().errors.at(-1), 'Error: later');
  assert.equal(await C.guard(async () => 7), 7);
  quiet(() => C.guard(() => { throw 'a string'; }));
  assert.equal(C.qa().errors.at(-1), 'a string');
  quiet(() => C.guard(() => { throw Object.create(null); }));
  assert.equal(C.qa().errors.at(-1), 'Unknown error', 'unprintable throws do not crash fail()');
});

test('an early SyntaxError gets the usual cause (remix-architecture F5); its ReferenceError echo is dropped; other early errors are copied', () => {
  const dataset = {};
  const window = {
    document: { documentElement: { dataset }, body: null, addEventListener() {} },
    addEventListener() {},
    __pzErrors: ["line 91: Uncaught SyntaxError: Unexpected identifier 'found'", 'line 92: Uncaught SyntaxError: missing ) after argument list. Check the comma.', 'ReferenceError: CONFIG is not defined'],
  };
  const { C, restore } = fresh({ window, document: window.document });
  try {
    C.guard(() => {});
    assert.deepEqual(window.__qa.errors, [
      "line 91: Uncaught SyntaxError: Unexpected identifier 'found' This is usually a missing comma, quote or bracket near that line.",
      'line 92: Uncaught SyntaxError: missing ) after argument list. Check the comma.',
    ], 'after a syntax error, "CONFIG is not defined" is its echo (Marrowby: the syntax box listed two errors)');
  } finally { restore(); }
  const w2 = { document: { documentElement: { dataset: {} }, body: null, addEventListener() {} }, addEventListener() {}, __pzErrors: ['ReferenceError: x is not defined'] };
  const again = fresh({ window: w2, document: w2.document });
  try { again.C.guard(() => {}); assert.deepEqual(w2.__qa.errors, ['ReferenceError: x is not defined'], 'with no syntax error it stays'); } finally { again.restore(); }
});

test('fake window without body: data-state/data-ready mirror, early-trap copy, window error and rejection routing', () => {
  const listeners = {};
  const dataset = {};
  const window = {
    document: { documentElement: { dataset }, body: null, addEventListener: (t, fn) => { listeners['document:' + t] = fn; } },
    addEventListener: (t, fn) => { listeners[t] = fn; },
    __pzErrors: ['early boom'],
  };
  const { C, restore } = fresh({ window, document: window.document });
  try {
    C.qa();
    assert.equal(dataset.state, 'loading');
    assert.equal('ready' in dataset, false);
    assert.equal(window.__qa, C.qa(), 'window.__qa is the qa object');
    C.guard(() => {});
    assert.deepEqual(window.__qa.errors, ['early boom'], 'early-trap errors are copied once');
    C.guard(() => {});
    assert.deepEqual(window.__qa.errors, ['early boom']);
    assert.equal(typeof listeners.error, 'function');
    assert.equal(typeof listeners.unhandledrejection, 'function');
    quiet(() => listeners.error({ message: 'ResizeObserver loop completed with undelivered notifications.' }));
    assert.equal(window.__qa.errors.length, 1, 'ResizeObserver loop noise is ignored');
    quiet(() => listeners.error({ message: 'x', error: new RangeError('late') }));
    quiet(() => listeners.unhandledrejection({ reason: new Error('rejected') }));
    assert.deepEqual(window.__qa.errors, ['early boom', 'RangeError: late', 'Error: rejected']);
    assert.equal(typeof listeners['document:DOMContentLoaded'], 'function', 'no <body> yet: the overlay waits for DOMContentLoaded');
    assert.equal(dataset.state, 'error');
    assert.equal(dataset.ready, '1');
    C.ready('playing');
    assert.equal(dataset.state, 'error', 'ready() after a failure keeps the error state');
    C.qa({ state: 'solved' });
    assert.equal(dataset.state, 'solved');
    C.qa({ ready: false });
    assert.equal('ready' in dataset, false);
  } finally { restore(); }
});

test('missing APIs: no window, no document, no localStorage, no navigator: nothing throws', () => {
  const { C } = fresh();
  assert.equal(typeof globalThis.window, 'undefined');
  assert.doesNotThrow(() => quiet(() => C.fail(new Error('x'), { app: 'demo', details: 'more' })));
  assert.doesNotThrow(() => quiet(() => C.fail(['a', 'b'])));
  assert.deepEqual(C.qa().errors, ['Error: x', 'a', 'b']);
  const late = fresh().C;
  assert.doesNotThrow(() => late.ready());
  assert.doesNotThrow(() => quiet(() => late.fail(new Error('after ready'))));
  assert.deepEqual(late.qa().errors, ['Error: after ready']);
  assert.equal(late.qa().state, 'playing', 'an error after ready keeps the state');
});

// ---- regressions found in review (each failed before its fix) ----

test('regression: a __qa object the QA harness injected first is adopted and completed, not crashed on', () => {
  // probes/qa-harness/qa.js sets window.__qa = { csp: [], blocked: [], random: 0, ... } before any page script.
  const dataset = {};
  const harness = { csp: ['x'], blocked: [], random: 0 };
  const window = { document: { documentElement: { dataset }, body: null, addEventListener() {} }, addEventListener() {}, __qa: harness };
  const { C, restore } = fresh({ window, document: window.document });
  try {
    assert.equal(C.guard(() => 42), 42, 'guard runs the game');
    assert.equal(window.__qa, harness, 'same object, so the harness keeps its reference');
    assert.deepEqual(harness.csp, ['x'], 'harness fields survive');
    assert.equal(dataset.state, 'loading');
    quiet(() => C.fail(new Error('boom')));
    assert.deepEqual(harness.errors, ['Error: boom']);
    assert.equal(dataset.state, 'error');
    assert.equal(harness.ready, true);
  } finally { restore(); }
});

test('regression: class instances under any are passed through with their prototype', () => {
  const { C } = fresh();
  class Piece { area() { return 4; } }
  const p = new Piece();
  const r = C.check({ piece: p, plain: { a: 1 } }, { type: 'any' });
  assert.equal(r.value.piece, p);
  assert.equal(r.value.piece.area(), 4);
  assert.ok(Object.isFrozen(r.value.plain), 'plain objects are still copied and frozen');
  assert.notEqual(r.value.plain, undefined);
});

test('regression: check() that returns true or a non-message is reported as a spec mistake, false/"" pass', () => {
  const { C } = fresh();
  const rule = (fn) => ({ g: { type: 'array', check: fn } });
  assert.deepEqual(C.check({ g: [1] }, rule((v) => v.length === 1)).errors,
    ['CONFIG.g could not be checked (check() must return a message or nothing (got true)).']);
  assert.equal(C.check({ g: [1] }, rule((v) => v.length !== 1 && 'must have one item.')).ok, true, 'false means fine');
  assert.equal(C.check({ g: [1] }, rule(() => '')).ok, true);
  assert.equal(C.check({ g: [1] }, rule(() => null)).ok, true);
});

test('regression: string lengths count characters as people see them (emoji are one character)', () => {
  const { C } = fresh();
  const spec = { symbols: { type: 'array', items: { type: 'string', min: 1, max: 1 } } };
  assert.deepEqual(C.check({ symbols: ['🌿', '❤️', 'A', 'é'] }, spec).errors, []);
  assert.deepEqual(C.check({ symbols: ['AB'] }, spec).errors, ['CONFIG.symbols[0] must be text of 1 to 1 character. It is "AB".']);
});

test('regression: a missing required list item with an example has no stray "1]:" in its message', () => {
  const { C } = fresh();
  assert.deepEqual(C.check([1, undefined], { type: 'array', items: { type: 'int', required: true, example: 3 } }, { name: 'CONTENT' }).errors,
    ['CONTENT[1] is missing. Add one, for example: 3.']);
  assert.deepEqual(C.check(undefined, { a: { type: 'int' } }, { name: '' }).errors, ['The value is missing. It must be an object.']);
});

test('regression: messages for plain objects with a message, and for inherited type names', () => {
  const { C } = fresh();
  quiet(() => C.fail({ message: 'Level 3 has no solution' }));
  assert.equal(C.qa().errors.at(-1), 'Level 3 has no solution');
  assert.deepEqual(C.check({ a: 1 }, { a: { type: 'constructor' } }).errors, ['CONFIG could not be checked (TypeError: unknown type for CONFIG.a (got constructor)).']);
  assert.deepEqual(C.check({ a: 1 }, { a: { type: 'toString' } }).errors, ['CONFIG could not be checked (TypeError: unknown type for CONFIG.a (got toString)).']);
});

test('regression: an error repeated on every frame is recorded once, and records stop at 100', () => {
  const { C } = fresh();
  const logs = quiet(() => { for (let i = 0; i < 500; i++) C.fail(new Error('frame broke')); });
  assert.deepEqual(C.qa().errors, ['Error: frame broke']);
  assert.equal(logs.error.length, 1, 'logged once');
  quiet(() => { for (let i = 0; i < 500; i++) C.fail(new Error('frame ' + i)); });
  assert.equal(C.qa().errors.length, 100, 'distinct messages are capped');
});

test('regression: ready() after the error overlay keeps state "error" (QA must not see a broken page as playing)', () => {
  const { C } = fresh();
  quiet(() => C.fail(new Error('image failed')));
  C.ready('playing');
  assert.equal(C.qa().state, 'error');
  assert.equal(C.qa().ready, true);
});

test('localStorage that throws SecurityError on access does not break check/load/guard in node', () => {
  const desc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { const e = new Error('The operation is insecure.'); e.name = 'SecurityError'; throw e; } });
  try {
    const { C } = fresh();
    assert.equal(C.guard(() => C.load(GOOD, SPEC).title), 'Garden Path');
  } finally {
    if (desc) Object.defineProperty(globalThis, 'localStorage', desc); else delete globalThis.localStorage;
  }
});

test('source rules: no forbidden APIs, header has the ENGINE line, no DOM access at load', () => {
  const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
  for (const bad of [/\balert\(/, /\bconfirm\(/, /\bprompt\(/, /window\.open/, /Math\.random/, /\.innerHTML/, /insertAdjacentHTML/, /document\.write/, /\beval\(/, /new Function/, /\bfetch\(/, /XMLHttpRequest/, /WebSocket/, /light-dark\(/, /https?:\/\//]) {
    assert.doesNotMatch(code, bad, String(bad));
  }
  assert.match(SRC.slice(0, 2000), /ENGINE: games call this API; change CONFIG in the game, not this code/);
  assert.match(SRC, /^\/\* PZ\.config:/);
  assert.match(SRC, /\(globalThis\.PZ = globalThis\.PZ \|\| \{\}\);\s*$/);
  for (const m of SRC.match(/'@layer pz[^']*'/g) || []) assert.ok(m.startsWith("'@layer pz{"));
  const css = (SRC.match(/const CSS = ([\s\S]*?);\n/) || [])[1] || '';
  for (const v of css.match(/var\(--pz-[^)]*\)/g) || []) assert.match(v, /,/, 'var() without fallback: ' + v);
});

// ------------------------------------------------------------ C1: the REMIX F3 shape
const F3 = () => ({
  lang: 'en',
  text: { title: 'Word hunt', found: 'Found {n} of {total}' },
  theme: { light: { bg: '#f3ede2', ink: '#1f1b16', board: '#fffaf1', accent: '#a8431c', line: '#d8ccb6' },
    dark: { bg: '#17140f', ink: '#efe7da', board: '#231f19', accent: 'oklch(0.75 0.13 45)', line: '#3b342a' }, radius: 14, font: '' },
  rules: { size: 9 },
  puzzles: [{ id: 'garden', name: 'In the garden', words: ['TULIP', 'CLOVER'] }, { id: 'kitchen', name: 'In the kitchen', words: ['WHISK'] }],
});
// remix() left core in 0.2.1 (no page used it; the template writes this shape in its own SPEC), so the F3 spec is spelled out here
function remix({ content = 'puzzles', item = {}, min = 1, max = 500, text = {}, rules = {} } = {}) {
  const C = { type: 'color' }, M = { type: 'object' }, any = {};
  return {
    lang: { type: 'string', default: 'en', pattern: '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$', hint: 'a language code such as "en" or "pt-BR"' },
    text: Object.keys(text).length ? { type: 'object', required: true, props: text } : { type: 'object', required: true, example: { title: 'My puzzle' } },
    theme: { type: 'object', default: {}, props: { band: C, tile: C, ink: C, fill: C, glow: C, light: M, dark: M, radius: { type: 'int', min: 0, max: 30 },
      font: { type: 'string', max: 40, pattern: '^[\\w -]*$', hint: 'a font family name such as "Fredoka", or ""' },
      hue: { type: 'number', min: 0, max: 360 }, ground: { enum: ['tint', 'white', 'field'] } } },
    rules: { type: 'object', default: {}, props: rules },
    [content]: { type: 'array', required: true, min, max, unique: 'id', items: { type: 'object', props: { id: { type: 'string', required: true,
      pattern: '^[a-z0-9-]{1,30}$', hint: 'lowercase letters, digits and dashes, 1 to 30 long', example: 'garden' }, ...item,
      beats: any, hook: any, short: any, recap: any, next: any } } },
    story: any,
  };
}
const F3_SPEC = (C, extra = {}) => remix({ text: { title: { type: 'string', required: true, max: 40 }, found: { type: 'string', required: true } },
  rules: { size: { type: 'int', min: 6, max: 14, default: 9 } }, item: { name: { type: 'string', required: true, max: 40 }, words: { type: 'array', required: true, min: 1, items: { type: 'string', pattern: '^[A-Z]{3,9}$', hint: 'capital letters A–Z, 3 to 9 long' } } }, ...extra });

test('C1: check() takes the REMIX F3 shape; the F3 example passes clean, with lang and theme defaults filled', () => {
  const { C } = fresh();
  const r = C.check(F3(), F3_SPEC(C));
  assert.deepEqual([r.ok, r.errors, r.warnings], [true, [], []]);
  assert.equal(r.value.theme.dark.accent, 'oklch(0.75 0.13 45)');
  const min = C.check({ text: { title: 'x', found: 'y' }, puzzles: [{ id: 'a', name: 'A', words: ['ABC'] }] }, F3_SPEC(C));
  assert.equal(min.ok, true);
  assert.equal(min.value.lang, 'en');
  assert.deepEqual(JSON.parse(JSON.stringify(min.value.theme)), {});
  assert.equal(min.value.rules.size, 9);
  // free-form text when the game passes no text rules
  assert.equal(C.check({ text: { anything: 'goes' }, levels: [{ id: 'a' }] }, remix({ content: 'levels' })).ok, true);
});

test('C1: each message starts with the CONFIG path, says the problem and gives the fix', () => {
  const { C } = fresh();
  const bad = F3();
  bad.lang = 'English';
  bad.theme.band = 'orange';
  bad.theme.radius = 40;
  bad.theme.font = 'x;}body{';
  bad.theme.tint = '#fff';
  bad.puzzles[1].id = 'garden';
  bad.puzzles.push({ id: 'Big Room', name: 'Big', words: ['OVEN2'] });
  bad.extra = [];
  const r = C.check(bad, F3_SPEC(C));
  assert.equal(r.ok, false);
  assert.deepEqual(r.errors, [
    'CONFIG.lang must be a language code such as "en" or "pt-BR". It is "English".',
    'CONFIG.theme.band must be a colour like "#3a7bd5". It is "orange".',
    'CONFIG.theme.radius must be a whole number from 0 to 30. It is 40.',
    'CONFIG.theme.font must be a font family name such as "Fredoka", or "". It is "x;}body{".',
    'CONFIG.puzzles[2].id must be lowercase letters, digits and dashes, 1 to 30 long. It is "Big Room".',
    'CONFIG.puzzles[2].words[0] must be capital letters A–Z, 3 to 9 long. It is "OVEN2".',
    'CONFIG.puzzles[1].id repeats "garden". Each one must be different.',
  ]);
  assert.deepEqual(r.warnings, [
    'CONFIG.theme.tint is not a setting this game reads. Did you mean "tile"?',
    'CONFIG.extra is not a setting this game reads. Fix: delete it, or check its spelling.',
  ]);
  for (const m of [...r.errors, ...r.warnings]) assert.match(m, /^CONFIG\.[\w.[\]]+ (must be .+\. It is .+\.|repeats .+\. Each one must be different\.|is not a setting this game reads\. (Fix: .+\.|Did you mean ".+"\?))$/, m);
  const missing = C.check({ text: { title: 'x', found: 'y' } }, F3_SPEC(C));
  assert.deepEqual(missing.errors, ['CONFIG.puzzles is missing. It must be a list of 1 to 500 items.']);
  assert.deepEqual(C.check({ text: { title: 'x', found: 'y' }, puzzles: [{ name: 'A', words: ['ABC'] }] }, F3_SPEC(C)).errors,
    ['CONFIG.puzzles[0].id is missing. Add one, for example: id: "garden".']);
});

test('C1: story and beats never stop play in config; PZ.story checks them when it is loaded', () => {
  const { C, PZ } = fresh();
  const v = { ...F3(), story: 'on' };
  v.puzzles[0] = { ...v.puzzles[0], hook: 5, beats: 'x' };
  const r = C.check(v, F3_SPEC(C));
  assert.equal(r.ok, true, r.errors.join('\n'));
  assert.equal(r.story, undefined, 'no PZ.story loaded: nothing more');
  assert.deepEqual(r.warnings, [], 'no story block: the story is not checked, and nothing warns (games test their CONFIG against pz-core alone)');
  // with a story module, its result rides along and load() reports errors without stopping
  const seen = [];
  const story = { check: (val, o) => { seen.push([val.story, o]); return { errors: ['CONFIG.story must be an object. Fix: write story: { mode: "short" }.'], warnings: [], mode: 'off' }; } };
  const ctx = { PZ: { story } };
  vm.createContext(ctx); vm.runInContext(SRC, ctx);
  const r2 = ctx.PZ.config.check(v, F3_SPEC(ctx.PZ.config), { story: { units: ['a'] } });
  assert.equal(r2.ok, true);
  assert.equal(r2.story.mode, 'off');
  assert.deepEqual(JSON.parse(JSON.stringify(seen)), [['on', { units: ['a'] }]]);
  assert.equal(ctx.PZ.config.check(v, F3_SPEC(ctx.PZ.config), { story: false }).story, undefined);
  const logged = [];
  ctx.console = { error: (m) => logged.push(m), warn: (m) => logged.push(m) };
  const out = ctx.PZ.config.load(v, F3_SPEC(ctx.PZ.config)); // no throw: play goes on
  assert.equal(out.story, 'on');
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.PZ.config.qa().errors)), ['CONFIG.story must be an object. Fix: write story: { mode: "short" }.']);
  assert.deepEqual(logged, ['CONFIG.story must be an object. Fix: write story: { mode: "short" }.']);
});
