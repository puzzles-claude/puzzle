'use strict';
// Unit tests for core/src/state.js. Run: node --test core/test/state.test.js   (node 22, no npm deps)
// Covers API.md §5.2 "state › node": history (strokes, restart, the trimmed-log regression, replay prefixes, seeded
// property runs with freeze), migrate statuses and .bad backups, never-throwing storage (SecurityError, quota, missing),
// the save store against a stubbed window.claude (tiers, timeouts and the one retry, refused writes, exact texts, no
// Date values, too-big, debounce, other-tab and account remote events, pagehide flush), boot order with hot and
// remote adoption, prefs, transfer codes, streaks across DST dates, cell encodings, and the Math.random tripwire.
// The "regression:" tests at the end pin the bugs found in the review of 2026-12-10; each failed on the first version.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');

const FILE = path.join(__dirname, '..', 'src', 'state.js');
const SRC = fs.readFileSync(FILE, 'utf8');
const J = (v) => JSON.parse(JSON.stringify(v)); // cross-realm values -> plain data
const settle = () => new Promise((r) => setImmediate(r)); // drains every pending microtask (all realms share the queue)

// ---------- harness: a fresh vm context per "page", with fake storage, fake clock, events and window.claude ----------
function fakeStorage({ quota = Infinity } = {}) {
  const m = new Map();
  const s = {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem(k, v) { if (k !== '__pz_probe__' && String(v).length > quota) throw new DOMException('full', 'QuotaExceededError'); m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
    map: m,
  };
  return s;
}
function fakeClock(t0 = Date.UTC(2026, 11, 10, 12)) {
  let now = t0, seq = 0;
  const timers = new Map();
  const c = {
    now: () => now,
    setTimeout: (fn, ms = 0) => { timers.set(++seq, { at: now + Math.max(0, +ms || 0), fn }); return seq; },
    clearTimeout: (id) => { timers.delete(id); },
    pending: () => timers.size,
    async tick(ms) { // runs due timers in order, draining microtasks between them
      const end = now + ms;
      for (;;) {
        await settle();
        let next = null;
        for (const [id, t] of timers) if (t.at <= end && (!next || t.at < next[1].at)) next = [id, t];
        if (!next) break;
        timers.delete(next[0]); now = Math.max(now, next[1].at); next[1].fn();
      }
      now = end; await settle();
    },
  };
  return c;
}
function load({ storage = fakeStorage(), getterThrows = false, claude, clock = fakeClock(), doc, extra = {} } = {}) {
  const calls = { random: 0, warn: [], error: [] };
  const listeners = {};
  const SafeMath = Object.create(Math);
  SafeMath.random = () => { calls.random++; throw new Error('Math.random called'); };
  const ctx = {
    console: { warn: (...a) => calls.warn.push(a.join(' ')), error: (...a) => calls.error.push(a.map(String).join(' ')), log() {} },
    Math: SafeMath, Date: { now: () => clock.now() }, setTimeout: clock.setTimeout, clearTimeout: clock.clearTimeout,
    crypto: webcrypto, TextEncoder, TextDecoder, btoa, atob, DOMException,
    addEventListener: (type, fn) => { (listeners[type] = listeners[type] || []).push(fn); },
    localStorage: storage, claude, document: doc, ...extra,
  };
  vm.createContext(ctx);
  if (getterThrows) vm.runInContext("Object.defineProperty(globalThis, 'localStorage', { get() { throw new DOMException('The operation is insecure.', 'SecurityError'); } })", ctx);
  vm.runInContext(SRC, ctx, { filename: 'state.js' });
  const fire = (type, ev = {}) => (listeners[type] || []).forEach((fn) => fn(ev));
  return { ctx, S: ctx.PZ.state, calls, fire, clock, storage, listeners };
}
const isDate = (v) => Object.prototype.toString.call(v) === '[object Date]';
const hasDate = (v) => isDate(v) || (!!v && typeof v === 'object' && Object.values(v).some(hasDate));
// The artifact database, as observed in probe-persistence.md: view tier writes are refused with invalid_argument,
// Date values are refused, ~256 KiB per document, snapshots carry metadata.hasPendingWrites, data() is frozen (A18).
const deepFreeze = (o) => { if (o && typeof o === 'object') { Object.freeze(o); Object.values(o).forEach(deepFreeze); } return o; };
function fakeServer() {
  const docs = new Map(), watchers = new Map(), log = [];
  const srv = { docs, log, down: false, refuse: null, hangSet: false };
  const snap = (p) => ({ id: p, exists: docs.has(p), data: () => (docs.has(p) ? deepFreeze(J(docs.get(p))) : undefined), metadata: { hasPendingWrites: false, fromCache: false } });
  const notify = (p) => (watchers.get(p) || []).slice().forEach((w) => queueMicrotask(() => w(snap(p))));
  srv.ref = (p, tier) => ({
    async get() { log.push({ op: 'get', p }); if (srv.down) throw { code: 'unavailable', message: 'offline' }; return snap(p); },
    set(d) {
      log.push({ op: 'set', p, d: J(d) });
      if (srv.hangSet) return new Promise(() => {});
      if (srv.down) return Promise.reject({ code: 'unavailable', message: 'offline' });
      if (tier === 'view' || srv.refuse) return Promise.reject({ code: srv.refuse || 'invalid_argument', message: 'refused' });
      if (hasDate(d)) return Promise.reject({ code: 'invalid_argument', message: 'arguments must be plain JSON data within the store\'s limits' });
      if (JSON.stringify(d).length > 256 * 1024) return Promise.reject({ code: 'invalid_argument', message: 'This is too large.' });
      docs.set(p, J(d)); notify(p); return Promise.resolve();
    },
    async delete() { log.push({ op: 'delete', p }); docs.delete(p); notify(p); },
    onSnapshot(next) {
      watchers.set(p, (watchers.get(p) || []).concat(next)); queueMicrotask(() => next(snap(p)));
      return () => watchers.set(p, (watchers.get(p) || []).filter((w) => w !== next));
    },
  });
  return srv;
}
function fakeClaude({ tier = 'owner', uid = 'u_' + tier, server = fakeServer(), never = false, hot } = {}) {
  const uses = [];
  const db = { doc: (p) => server.ref(p, tier) };
  const user = { id: async () => uid, can: async () => (tier === 'view' ? false : tier === 'outsider' ? null : true) };
  return {
    uses, server, hot,
    use(name) { uses.push(name); if (never) return new Promise(() => {}); return Promise.resolve(tier === 'anon' ? null : name === 'db' ? db : name === 'user' ? user : null); },
  };
}
const EXACT = {
  account: 'Progress is saved to your account.',
  device: 'Progress is saved on this device only.',
  memory: "Progress isn't saved in this view. It lasts until you close the page.",
  readOnly: "You can play, but this view can't save to your account. Progress is kept on this device.",
  unreachable: "Couldn't reach your account. Progress is kept on this device.",
  refused: 'Saving to your account was refused. Progress is kept on this device.',
  newer: "This save is from a newer version of the game. Progress isn't saved here.",
};
const env = (app, v, data, savedAt = 1, gen = 'other.1') => JSON.stringify({ app, v, gen, savedAt, data });

// A toy game: cells set immutably. Invalid index -> null; same value -> same state (no-op).
const toy = (s, a) => {
  if (!a || a.type !== 'set') return null;
  if (!(a.i >= 0 && a.i < s.cells.length)) return null;
  if (s.cells[a.i] === a.v) return s;
  const cells = s.cells.slice(); cells[a.i] = a.v; return { cells };
};
const set = (i, v) => ({ type: 'set', i, v });
function lcg(seed) { let x = seed >>> 0; return (n) => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return Math.floor((x / 4294967296) * n); }; }

// ------------------------------------------------ module shape ------------------------------------------------
test('module shape: header, node-safe load with only console, frozen API, version, double load keeps the first copy', () => {
  assert.match(SRC.slice(0, 2500), /PZ\.state[\s\S]*API[\s\S]*ENGINE: games call this API; change CONFIG in the game, not this code/);
  const ctx = { console: { warn() {}, error() {}, log() {} } };
  vm.createContext(ctx);
  vm.runInContext(SRC, ctx);
  const S = ctx.PZ.state;
  assert.equal(S.version, '0.2.0-pre');
  assert.ok(Object.isFrozen(S) && Object.isFrozen(S.TEXT) && Object.isFrozen(S.PREFS) && Object.isFrozen(S.storage) && Object.isFrozen(S.cells));
  for (const k of ['history', 'store', 'boot', 'prefs', 'migrate', 'exportCode', 'importCode', 'streak', 'freeze']) assert.equal(typeof S[k], 'function', k);
  assert.deepEqual(J(S.TEXT), EXACT);
  const warns = [];
  ctx.console.warn = (m) => warns.push(m);
  vm.runInContext(SRC, ctx);
  assert.equal(ctx.PZ.state, S);
  assert.deepEqual(warns, ['PZ.state loaded twice; keeping the first copy']);
  assert.ok(!/\bMath\.random\b|\balert\(|\bconfirm\(|\bprompt\(|\.innerHTML|\bfetch\(|\beval\(/.test(SRC.replace(/\/\*[\s\S]*?\*\//g, '')));
});

// ------------------------------------------------ history ------------------------------------------------
test('history: null is invalid and unrecorded, same state is a no-op, do/undo/redo, programmer errors throw', () => {
  const { S } = load();
  assert.throws(() => S.history('nope', {}), /PZ\.state\.history: apply must be a function/);
  assert.throws(() => S.history(toy, {}, { limit: 0 }), { name: 'RangeError' });
  const h = S.history(toy, { cells: [0, 0, 0] });
  assert.equal(h.dispatch(set(9, 1)), false);
  assert.equal(h.canUndo, false);
  assert.equal(h.dispatch(set(0, 0)), false, 'same state is not recorded');
  assert.equal(h.moves, 0);
  assert.equal(h.dispatch(set(0, 1)), true);
  assert.deepEqual(J(h.state.cells), [1, 0, 0]);
  assert.equal(h.moves, 1);
  assert.deepEqual(J(h.last), { action: set(0, 1), why: 'do' });
  assert.ok(h.undo()); assert.deepEqual(J(h.state.cells), [0, 0, 0]); assert.equal(h.moves, 0); assert.ok(h.canRedo);
  assert.ok(h.redo()); assert.deepEqual(J(h.state.cells), [1, 0, 0]);
  assert.equal(h.redo(), false);
  h.undo(); h.dispatch(set(2, 5));
  assert.equal(h.canRedo, false, 'a new move clears redo');
  assert.ok(Object.isFrozen(h));
  assert.throws(() => h.subscribe(42), { name: 'TypeError' });
});

test('history: a stroke is one undo step, cancelStroke restores, single-action strokes are not wrapped', () => {
  const { S } = load();
  const h = S.history(toy, { cells: [0, 0, 0, 0] });
  const whys = [];
  h.subscribe((s, why) => whys.push(why));
  h.beginStroke();
  assert.ok(h.inStroke);
  h.dispatch(set(0, 1)); h.dispatch(set(1, 1)); h.dispatch(set(9, 1)); h.dispatch(set(2, 1));
  assert.equal(h.canUndo, false, 'no undo mid-stroke');
  assert.equal(h.undo(), false);
  assert.ok(h.endStroke());
  assert.deepEqual(whys, ['stroke', 'stroke', 'stroke', 'commit']);
  assert.deepEqual(J(h.log()), [{ type: 'batch', actions: [set(0, 1), set(1, 1), set(2, 1)] }]);
  assert.ok(h.undo()); assert.deepEqual(J(h.state.cells), [0, 0, 0, 0]);
  assert.ok(h.redo()); assert.deepEqual(J(h.state.cells), [1, 1, 1, 0]);
  h.beginStroke(); h.dispatch(set(3, 7)); h.dispatch(set(0, 7));
  assert.ok(h.cancelStroke());
  assert.deepEqual(J(h.state.cells), [1, 1, 1, 0]);
  assert.equal(whys.at(-1), 'cancel');
  assert.equal(h.moves, 1);
  h.beginStroke(); assert.equal(h.endStroke(), false, 'empty stroke records nothing');
  assert.equal(h.endStroke(), false, 'endStroke without a stroke');
  assert.equal(h.cancelStroke(), false);
  h.beginStroke(); h.dispatch(set(3, 2)); h.endStroke();
  assert.deepEqual(J(h.log().at(-1)), set(3, 2), 'a one-action stroke is logged as that action');
});

test('history: restart is undoable, reset clears, and the why sequence of a scripted session', () => {
  const { S } = load();
  const init = { cells: [0, 0] };
  const h = S.history(toy, init);
  const seen = [];
  h.subscribe((s, why, last) => seen.push([why, J(s.cells), last && J(last.action)]));
  assert.equal(h.restart(), false, 'already at initial');
  h.dispatch(set(0, 1));
  h.beginStroke(); h.dispatch(set(1, 2)); h.endStroke();
  assert.ok(h.restart());
  assert.equal(h.state, init);
  assert.deepEqual(J(h.log()), [set(0, 1), set(1, 2), { type: 'restart' }]);
  h.undo(); h.redo(); h.undo();
  h.replay(h.log(), h.redoLog());
  h.reset({ cells: [3, 3] });
  assert.deepEqual(seen.map((x) => x[0]), ['do', 'stroke', 'commit', 'restart', 'undo', 'redo', 'undo', 'load', 'reset']);
  assert.deepEqual(seen[3], ['restart', [0, 0], { type: 'restart' }]);
  assert.deepEqual(seen[7][1], [1, 2], 'replay restored the position before restart');
  assert.equal(h.moves, 0); assert.equal(h.canUndo, false); assert.equal(h.canRedo, false);
  assert.deepEqual(J(h.initial), { cells: [3, 3] });
  assert.deepEqual(J(h.last), { action: null, why: 'reset' });
  // restart during a stroke commits the stroke first
  h.beginStroke(); h.dispatch(set(0, 9)); assert.ok(h.restart());
  assert.deepEqual(J(h.log()), [set(0, 9), { type: 'restart' }]);
});

test('history: a throwing subscriber is reported and isolated; unsubscribe is idempotent', () => {
  const { S, calls } = load();
  const h = S.history(toy, { cells: [0] });
  let got = 0;
  h.subscribe(() => { throw new Error('boom'); });
  const off = h.subscribe(() => got++);
  assert.ok(h.dispatch(set(0, 1)));
  assert.equal(got, 1);
  assert.match(calls.error.join('\n'), /boom/);
  off(); off();
  h.undo();
  assert.equal(got, 1);
});

test('history trimmed log replays from the start', () => {
  const { S } = load();
  const init = { cells: new Array(12).fill(0) };
  const h = S.history(toy, init, { limit: 5 });
  for (let i = 0; i < 12; i++) h.dispatch(set(i, i + 1));
  assert.equal(h.log().length, 12, 'trimmed actions stay in the log');
  assert.equal(h.moves, 12);
  const h2 = S.history(toy, init, { limit: 5 });
  assert.deepEqual(J(h2.replay(h.log())), { ok: true, applied: 12 });
  assert.deepEqual(J(h2.state), J(h.state));
  let undos = 0; while (h.undo()) undos++;
  assert.equal(undos, 5, 'undo depth is capped by limit');
  assert.equal(h.log().length, 7); assert.equal(h.redoLog().length, 5);
  const h3 = S.history(toy, init, { limit: 5 });
  h3.replay(h.log(), h.redoLog());
  assert.deepEqual(J(h3.state), J(h.state));
  while (h3.redo());
  assert.deepEqual(J(h3.state), J(h2.state), 'the redo tail survives a reload');
});

test('history: replay stops at the first invalid action and keeps the prefix; throws and non-arrays are invalid', () => {
  const { S, calls } = load();
  const h = S.history(toy, { cells: [0, 0, 0] });
  assert.deepEqual(J(h.replay([set(0, 1), set(0, 1), set(99, 1), set(2, 1)], [set(1, 1)])), { ok: false, applied: 2 });
  assert.deepEqual(J(h.state.cells), [1, 0, 0]);
  assert.equal(h.canRedo, false, 'redo is not restored after a broken main line');
  const boom = S.history((s, a) => { if (a === 'x') throw new Error('bad save'); return a === 'y' ? { n: 1 } : null; }, { n: 0 });
  assert.deepEqual(J(boom.replay(['y', 'x'])), { ok: false, applied: 1 });
  assert.match(calls.error.join('\n'), /bad save/);
  assert.deepEqual(J(h.replay(undefined)), { ok: false, applied: 0 });
  assert.deepEqual(J(h.state.cells), [0, 0, 0]);
  assert.deepEqual(J(h.replay([{ type: 'batch', actions: 'nope' }])), { ok: false, applied: 0 });
  h.replay([set(0, 1)], [set(1, 1), set(1, 1), set(2, 2)]);
  assert.equal(h.redoLog().length, 1, 'redo restore stops at the first no-op');
});

test('history property: random sessions with freeze; log replays to state; undo-all gives initial; redo-all returns', () => {
  const { S } = load();
  for (let seed = 1; seed <= 200; seed++) {
    const r = lcg(seed), limit = seed % 3 ? 1000 : 1 + r(6);
    const init = { cells: [0, 0, 0, 0, 0] };
    const h = S.history(toy, init, { limit, freeze: true });
    assert.ok(Object.isFrozen(init) && Object.isFrozen(init.cells));
    for (let i = 0, n = 5 + r(40); i < n; i++) {
      const op = r(10);
      if (op < 4) h.dispatch(set(r(6) - 0, r(3)));
      else if (op < 6) h.undo();
      else if (op < 7) h.redo();
      else if (op < 8) h.restart();
      else { h.beginStroke(); for (let k = r(4); k >= 0; k--) h.dispatch(set(r(5), r(3))); if (r(4) === 0) h.cancelStroke(); else h.endStroke(); }
      assert.ok(Object.isFrozen(h.state) && Object.isFrozen(h.state.cells), 'states stay frozen');
      const again = S.history(toy, init, { limit });
      assert.equal(again.replay(h.log(), h.redoLog()).ok, true);
      assert.deepEqual(J(again.state), J(h.state), 'seed ' + seed + ': replay(log) reproduces state');
      assert.equal(h.moves, h.log().length);
    }
    if (limit === 1000) {
      const before = J(h.state), redoBefore = h.redoLog().length;
      let n = 0; while (h.undo()) n++;
      assert.deepEqual(J(h.state), J(init), 'seed ' + seed + ': undo-all gives initial');
      while (h.redo());
      assert.equal(h.redoLog().length, 0);
      if (!redoBefore) assert.deepEqual(J(h.state), before, 'seed ' + seed + ': redo-all gives the pre-undo state');
      assert.ok(n >= 0);
    }
  }
});

test('freeze: deep, cycle-safe, shared subtrees, typed arrays left alone', () => {
  const { S } = load();
  const shared = { a: [1, { b: 2 }] }, o = { x: shared, y: shared, t: new Uint8Array(3) };
  o.self = o;
  assert.equal(S.freeze(o), o);
  assert.ok(Object.isFrozen(o) && Object.isFrozen(shared.a[1]));
  assert.ok(!Object.isFrozen(o.t));
  assert.equal(S.freeze(5), 5);
  assert.equal(S.freeze(null), null);
});

// ------------------------------------------------ migrate ------------------------------------------------
test('migrate: all eight statuses, step by step', () => {
  const { S } = load();
  const spec = { app: 'garden', version: 3, migrations: { 1: (d) => ({ cells: d.grid }), 2: (d) => ({ ...d, notes: [] }) } };
  const st = (e, s = spec) => J(S.migrate(e, s));
  assert.deepEqual(st(null), { status: 'empty', data: null, from: null });
  assert.equal(st('text').status, 'corrupt');
  assert.equal(st([1]).status, 'corrupt');
  assert.equal(st({ app: 'garden', v: '1', data: {} }).status, 'corrupt');
  assert.equal(st({ app: 'garden', v: 2 }).status, 'corrupt', 'no data field');
  assert.equal(st({ app: 'other', v: 1, data: {} }).status, 'foreign');
  assert.deepEqual(st({ app: 'garden', v: 4, data: {} }), { status: 'newer', data: null, from: 4 });
  assert.deepEqual(st({ app: 'garden', v: 3, data: { cells: 'ab' } }), { status: 'ok', data: { cells: 'ab' }, from: 3 });
  assert.deepEqual(st({ app: 'garden', v: 1, data: { grid: '01' } }), { status: 'migrated', data: { cells: '01', notes: [] }, from: 1 });
  assert.equal(st({ app: 'garden', v: 1, data: {} }, { ...spec, migrations: { 2: spec.migrations[2] } }).status, 'gap@1');
  assert.equal(st({ app: 'garden', v: 1, data: {} }, { ...spec, migrations: { 1: () => { throw new Error('x'); }, 2: spec.migrations[2] } }).status, 'threw@1');
  assert.equal(st({ app: 'garden', v: 2, data: {} }, { ...spec, migrations: { 2: () => undefined } }).status, 'threw@2', 'a step that returns nothing');
});

// ------------------------------------------------ storage ------------------------------------------------
test('storage: a getter throwing SecurityError gives memory mode and never throws', () => {
  const { S } = load({ getterThrows: true });
  assert.equal(S.storage.ok, false);
  assert.equal(S.storage.set('pz.a.x', 1), false, 'kept in memory only');
  assert.equal(S.storage.get('pz.a.x'), '1');
  assert.deepEqual(J(S.storage.keys('pz.a.')), ['pz.a.x']);
  assert.equal(S.storage.remove('pz.a.x'), true);
  assert.equal(S.storage.get('pz.a.x'), null);
  S.storage.set('pz.a.y', 'y'); S.storage.set('pz.b.y', 'y');
  assert.equal(S.storage.clear('pz.a.'), 1);
  assert.equal(S.storage.get('pz.b.y'), 'y');
  const st = S.store({ app: 'garden' });
  assert.deepEqual(J(st.info), { mode: 'memory', reason: 'storage-blocked', canSubmit: false, uid: null });
  assert.equal(st.text(), EXACT.memory);
});

test('storage: methods throwing, missing localStorage, quota on set, real round trip and prefix clear', () => {
  const thrower = { setItem() { throw new DOMException('no', 'SecurityError'); }, getItem() { throw new DOMException('no', 'SecurityError'); }, removeItem() { throw new Error('no'); } };
  assert.equal(load({ storage: thrower }).S.storage.ok, false);
  assert.equal(load({ storage: null }).S.storage.ok, false);
  const full = load({ storage: fakeStorage({ quota: 10 }) });
  assert.equal(full.S.storage.ok, true);
  assert.equal(full.S.storage.set('pz.a.big', 'x'.repeat(50)), false, 'QuotaExceededError -> false');
  assert.equal(full.S.storage.get('pz.a.big'), 'x'.repeat(50), 'the memory copy is still readable');
  const st = full.S.store({ app: 'garden' });
  st.save({ big: 'x'.repeat(50) });
  assert.equal(st.info.mode, 'memory'); assert.equal(st.info.reason, 'device-save-failed'); assert.equal(st.text(), EXACT.memory);
  const ok = load();
  assert.equal(ok.S.storage.set('pz.g.a', 'A'), true);
  assert.equal(ok.storage.map.get('pz.g.a'), 'A');
  ok.storage.map.set('pz.g.b', 'B'); ok.storage.map.set('pz.other.c', 'C');
  assert.deepEqual(J(ok.S.storage.keys('pz.g.').sort()), ['pz.g.a', 'pz.g.b']);
  assert.equal(ok.S.storage.clear('pz.g.'), 2);
  assert.deepEqual([...ok.storage.map.keys()], ['pz.other.c']);
  assert.ok(!ok.storage.map.has('__pz_probe__'), 'the probe key is removed');
});

// ------------------------------------------------ store ------------------------------------------------
test('store: argument checks are programmer errors', () => {
  const { S } = load();
  assert.throws(() => S.store({ app: 'Garden Path' }), /PZ\.state\.store: app must match/);
  assert.throws(() => S.store({}), { name: 'TypeError' });
  assert.throws(() => S.store({ app: 'garden', slot: 'a.b' }), { name: 'TypeError' });
  assert.throws(() => S.store({ app: 'garden', version: 0 }), { name: 'RangeError' });
});

test('store: load statuses; .bad written for corrupt, foreign, gap and threw; newer is left untouched', () => {
  const cases = [
    ['{not json', 'corrupt', true], [env('other', 1, {}), 'foreign', true], [env('garden', 1, {}), 'gap@1', true, 3, { 2: (d) => d }],
    [env('garden', 1, {}), 'threw@1', true, 2, { 1: () => { throw new Error('x'); } }], [env('garden', 5, { k: 1 }), 'newer', false],
    [env('garden', 1, { k: 1 }, 77), 'migrated', false, 2, { 1: (d) => ({ ...d, m: true }) }], [env('garden', 1, { k: 1 }, 77), 'ok', false],
  ];
  for (const [raw, status, bad, version = 1, migrations = {}] of cases) {
    const storage = fakeStorage(); storage.map.set('pz.garden.save', raw);
    const { S } = load({ storage });
    const st = S.store({ app: 'garden', version, migrations });
    const r = J(st.load());
    assert.equal(r.status, status, raw);
    assert.equal(storage.map.get('pz.garden.save.bad') === raw, bad, status + ' .bad');
    if (status === 'ok') assert.deepEqual(r, { status: 'ok', data: { k: 1 }, savedAt: 77 });
    if (status === 'migrated') assert.deepEqual(r.data, { k: 1, m: true });
    if (bad) { st.save({ fresh: 1 }); assert.equal(JSON.parse(storage.map.get('pz.garden.save')).data.fresh, 1, 'saving continues'); assert.equal(storage.map.get('pz.garden.save.bad'), raw); }
    if (status === 'newer') {
      assert.deepEqual(J(st.info), { mode: 'memory', reason: 'newer-save', canSubmit: false, uid: null });
      assert.equal(st.text(), EXACT.newer);
      st.save({ mine: 1 });
      assert.equal(storage.map.get('pz.garden.save'), raw, 'the newer save is never overwritten');
    }
  }
  const { S } = load();
  assert.deepEqual(J(S.store({ app: 'garden' }).load()), { status: 'empty', data: null, savedAt: 0 });
});

test('store: device saves are immediate plain JSON envelopes with a numeric savedAt and no Date', () => {
  const { S, storage, clock } = load();
  const st = S.store({ app: 'garden' });
  assert.equal(st.text(), EXACT.device);
  st.save({ when: new Date(Date.UTC(2026, 0, 2)), moves: [1, 2] });
  const e = JSON.parse(storage.map.get('pz.garden.save'));
  assert.deepEqual(Object.keys(e), ['app', 'v', 'gen', 'savedAt', 'data']);
  assert.equal(e.app, 'garden'); assert.equal(e.v, 1); assert.equal(typeof e.savedAt, 'number'); assert.equal(e.savedAt, clock.now());
  assert.equal(e.data.when, '2026-01-02T00:00:00.000Z');
  st.save({ when: 1 }); st.save({ when: 2 });
  const later = JSON.parse(storage.map.get('pz.garden.save'));
  assert.ok(later.savedAt > e.savedAt, 'savedAt strictly increases in a session even within one millisecond');
  assert.notEqual(later.gen, e.gen);
  assert.deepEqual(J(st.load()), { status: 'ok', data: { when: 2 }, savedAt: later.savedAt });
});

test('store: save never throws on bad data and reports it', () => {
  const { S, calls, storage } = load();
  const st = S.store({ app: 'garden' });
  const cyc = {}; cyc.cyc = cyc;
  st.save(cyc); st.save(undefined); st.save(10n);
  assert.equal(calls.error.length, 3);
  assert.ok(!storage.map.has('pz.garden.save'));
});

test('store: owner gets account mode; saves are debounced, 10 saves give 1 account write', async () => {
  const claude = fakeClaude({ tier: 'owner' });
  const { S, clock, storage } = load({ claude });
  const st = S.store({ app: 'garden', account: true });
  const events = [];
  st.subscribe((ev, p) => events.push([ev, J(p)]));
  assert.equal(st.info.mode, 'device');
  const info = await st.connect();
  assert.deepEqual(J(info), { mode: 'account', reason: '', canSubmit: true, uid: 'u_owner' });
  assert.equal(st.text(), EXACT.account);
  assert.deepEqual(events.map((e) => e[0]), ['status']);
  for (let i = 1; i <= 10; i++) { st.save({ moves: i }); await clock.tick(50); }
  assert.equal(JSON.parse(storage.map.get('pz.garden.save')).data.moves, 10, 'device copy at once');
  assert.equal(claude.server.log.filter((x) => x.op === 'set').length, 0, 'account waits for the debounce');
  await clock.tick(600);
  const sets = claude.server.log.filter((x) => x.op === 'set');
  assert.equal(sets.length, 1);
  assert.equal(sets[0].p, 'data/users/u_owner/save');
  assert.equal(sets[0].d.data.moves, 10);
  assert.equal(typeof sets[0].d.savedAt, 'number');
  st.save({ moves: 10 }); await clock.tick(1000);
  assert.equal(claude.server.log.filter((x) => x.op === 'set').length, 1, 'unchanged data is not written again');
  assert.equal(await st.connect().then((i) => i.mode), 'account', 'connect again is harmless');
});

test('store: view tier is device with read-only-viewer; anon and no claude are device with no-db; account off is a no-op', async () => {
  const view = load({ claude: fakeClaude({ tier: 'view' }) });
  const sv = view.S.store({ app: 'garden', account: true });
  assert.deepEqual(J(await sv.connect()), { mode: 'device', reason: 'read-only-viewer', canSubmit: false, uid: 'u_view' });
  assert.equal(sv.text(), EXACT.readOnly);
  const anon = load({ claude: fakeClaude({ tier: 'anon' }) });
  const sa = anon.S.store({ app: 'garden', account: true });
  assert.deepEqual(J(await sa.connect()), { mode: 'device', reason: 'no-db', canSubmit: false, uid: null });
  assert.equal(sa.text(), EXACT.device);
  const none = load();
  assert.equal((await none.S.store({ app: 'garden', account: true }).connect()).reason, 'no-db');
  const off = load({ claude: fakeClaude() });
  const so = off.S.store({ app: 'garden' });
  assert.equal((await so.connect()).mode, 'device');
  assert.deepEqual(off.ctx.claude.uses, [], 'account: false never touches the database');
  const blocked = load({ getterThrows: true, claude: fakeClaude({ tier: 'anon' }) });
  const sb = blocked.S.store({ app: 'garden', account: true });
  assert.equal((await sb.connect()).mode, 'memory');
  assert.equal(sb.text(), EXACT.memory);
});

test('store: a use() that never answers times out to device, retries once after 30 s, then stays put', async () => {
  const claude = fakeClaude({ never: true });
  const { S, clock } = load({ claude });
  const st = S.store({ app: 'garden', account: true });
  const p = st.connect();
  let done = null; p.then((i) => { done = J(i); });
  await clock.tick(14999);
  assert.equal(done, null, 'still waiting, the game keeps playing');
  await clock.tick(1);
  assert.deepEqual(done, { mode: 'device', reason: 'account-unreadable:timeout', canSubmit: false, uid: null });
  assert.equal(st.text(), EXACT.unreachable);
  assert.equal(claude.uses.length, 2);
  await clock.tick(30000);
  assert.equal(claude.uses.length, 4, 'one retry');
  await clock.tick(15000);
  assert.equal(st.info.reason, 'account-unreadable:timeout');
  await clock.tick(120000);
  assert.equal(claude.uses.length, 4, 'no second retry');
  assert.equal(clock.pending(), 0);
});

test('store: unreachable at start, then the retry reaches the account', async () => {
  const claude = fakeClaude({ tier: 'owner' });
  claude.server.down = true;
  const { S, clock } = load({ claude });
  const st = S.store({ app: 'garden', account: true });
  const statuses = [];
  st.subscribe((ev, p) => ev === 'status' && statuses.push(p.mode + ':' + p.reason));
  await st.connect();
  assert.equal(st.info.reason, 'account-unreadable:unavailable');
  assert.equal(st.text(), EXACT.unreachable);
  claude.server.down = false;
  await clock.tick(30000);
  assert.equal(st.info.mode, 'account');
  assert.deepEqual(statuses, ['device:account-unreadable:unavailable', 'account:']);
});

test('store: refused account writes fall back to the device with the exact texts', async () => {
  // An outsider: can() is null (unknown), so the store tries; the refusal is the final word.
  const outsider = fakeClaude({ tier: 'outsider' });
  outsider.server.refuse = 'invalid_argument';
  const a = load({ claude: outsider });
  const sa = a.S.store({ app: 'garden', account: true });
  assert.equal((await sa.connect()).mode, 'account');
  sa.save({ n: 1 }); await a.clock.tick(600);
  assert.deepEqual(J(sa.info), { mode: 'device', reason: 'account-save-refused:invalid_argument', canSubmit: false, uid: 'u_outsider' });
  assert.equal(sa.text(), EXACT.refused);
  sa.save({ n: 2 }); await a.clock.tick(5000);
  assert.equal(outsider.server.log.filter((x) => x.op === 'set').length, 1, 'no more account writes');
  assert.equal(JSON.parse(a.storage.map.get('pz.garden.save')).data.n, 2);
  // Offline mid-game: one retry after 2 s, then the device copy with "Couldn't reach your account".
  const owner = fakeClaude();
  const b = load({ claude: owner });
  const sb = b.S.store({ app: 'garden', account: true });
  await sb.connect();
  owner.server.down = true;
  sb.save({ n: 1 }); await b.clock.tick(600);
  assert.equal(sb.info.mode, 'account', 'first failure: retrying');
  await b.clock.tick(2000);
  assert.equal(sb.info.reason, 'account-save-refused:unavailable');
  assert.equal(sb.text(), EXACT.unreachable);
  assert.equal(owner.server.log.filter((x) => x.op === 'set').length, 2);
  // A write that hangs times out after 15 s, retries once, then gives up.
  const hang = fakeClaude();
  const c = load({ claude: hang });
  const sc = c.S.store({ app: 'garden', account: true });
  await sc.connect();
  hang.server.hangSet = true;
  sc.save({ n: 1 }); await c.clock.tick(600 + 15000 + 2000 + 15000);
  assert.equal(sc.info.reason, 'account-save-refused:timeout');
  assert.equal(sc.text(), EXACT.unreachable);
});

test('store: envelopes over 200 KiB stay on the device (too-big), small ones go back to the account', async () => {
  const claude = fakeClaude();
  const { S, clock, storage } = load({ claude });
  const st = S.store({ app: 'garden', account: true });
  await st.connect();
  st.save({ blob: 'é'.repeat(105 * 1024) }); // 210 KiB of UTF-8, but only 105 K characters
  await clock.tick(600);
  assert.deepEqual(J(st.info), { mode: 'device', reason: 'too-big', canSubmit: true, uid: 'u_owner' });
  assert.equal(st.text(), EXACT.device);
  assert.ok(storage.map.get('pz.garden.save').length > 100000, 'kept on the device');
  assert.equal(claude.server.log.filter((x) => x.op === 'set').length, 0);
  st.save({ blob: 'small' }); await clock.tick(600);
  assert.equal(st.info.mode, 'account');
  assert.equal(claude.server.docs.get('data/users/u_owner/save').data.blob, 'small');
});

test('store: pagehide and visibilitychange flush the pending account write', async () => {
  const claude = fakeClaude();
  const doc = { visibilityState: 'visible', listeners: {}, addEventListener(t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); } };
  const { S, fire } = load({ claude, doc });
  const st = S.store({ app: 'garden', account: true });
  await st.connect();
  st.save({ n: 1 });
  fire('pagehide');
  await settle();
  assert.equal(claude.server.docs.get('data/users/u_owner/save').data.n, 1);
  st.save({ n: 2 });
  doc.listeners.visibilitychange.forEach((fn) => fn());
  await settle();
  assert.equal(claude.server.docs.get('data/users/u_owner/save').data.n, 1, 'visible: nothing yet');
  doc.visibilityState = 'hidden';
  doc.listeners.visibilitychange.forEach((fn) => fn());
  await settle();
  assert.equal(claude.server.docs.get('data/users/u_owner/save').data.n, 2);
  await st.flush(); // nothing pending: resolves
});

test('store: another tab (storage event) gives remote with source tab; own echoes and older copies are ignored', () => {
  const storage = fakeStorage();
  const clock = fakeClock();
  const a = load({ storage, clock }), b = load({ storage, clock });
  const sa = a.S.store({ app: 'garden' }), sb = b.S.store({ app: 'garden' });
  const got = [];
  sb.subscribe((ev, p) => got.push([ev, J(p)]));
  sa.subscribe((ev) => got.push(['a:' + ev]));
  sa.save({ moves: [1, 2, 3] });
  const raw = storage.map.get('pz.garden.save');
  b.fire('storage', { key: 'pz.garden.save', newValue: raw });
  a.fire('storage', { key: 'pz.garden.save', newValue: raw }); // own echo
  b.fire('storage', { key: 'pz.garden.save', newValue: raw }); // same copy twice
  b.fire('storage', { key: 'pz.other.save', newValue: raw });
  b.fire('storage', { key: 'pz.garden.save', newValue: null });
  b.fire('storage', { key: 'pz.garden.save', newValue: '{oops' });
  assert.deepEqual(got, [['remote', { data: { moves: [1, 2, 3] }, savedAt: clock.now(), source: 'tab' }]]);
});

test('store: account remote events between two devices; connect uploads the device copy only when it is newer', async () => {
  const server = fakeServer(), clock = fakeClock();
  const devA = load({ claude: fakeClaude({ server, uid: 'u1' }), clock });
  const sa = devA.S.store({ app: 'garden', account: true });
  sa.save({ moves: 3 });
  await clock.tick(10);
  await sa.connect(); // no account copy yet: the device copy is uploaded once, after the read answered
  const ops = server.log.map((x) => x.op);
  assert.deepEqual(ops, ['get', 'set']);
  assert.equal(server.docs.get('data/users/u1/save').data.moves, 3);
  // Device B has an older device copy: the account copy is newer, so B gets a remote event.
  const storageB = fakeStorage();
  storageB.map.set('pz.garden.save', env('garden', 1, { moves: 1 }, clock.now() - 60000, 'old.1'));
  const devB = load({ claude: fakeClaude({ server, uid: 'u1' }), clock, storage: storageB });
  const sb = devB.S.store({ app: 'garden', account: true });
  const got = [];
  sb.subscribe((ev, p) => ev === 'remote' && got.push(J(p)));
  sb.load();
  await sb.connect();
  assert.equal(got.length, 1);
  assert.equal(got[0].source, 'account'); assert.equal(got[0].data.moves, 3);
  assert.equal(server.log.filter((x) => x.op === 'set').length, 1, 'B did not overwrite the newer account copy');
  // A plays on: B hears about it through its own-doc snapshot listener.
  await clock.tick(1000);
  sa.save({ moves: 4 }); await clock.tick(600);
  assert.equal(got.length, 2); assert.equal(got[1].data.moves, 4);
  // An account copy from a newer game version is never overwritten.
  const newer = fakeServer();
  newer.docs.set('data/users/u1/save', { app: 'garden', v: 9, gen: 'x.1', savedAt: 1, data: {} });
  const devC = load({ claude: fakeClaude({ server: newer, uid: 'u1' }), clock });
  const sc = devC.S.store({ app: 'garden', account: true });
  sc.save({ moves: 1 });
  assert.equal((await sc.connect()).reason, 'account-newer');
  sc.save({ moves: 2 }); await clock.tick(1000);
  assert.equal(newer.log.filter((x) => x.op === 'set').length, 0);
});

test('store: clear removes the device and account copies but keeps .bad; it resolves even when delete hangs', async () => {
  const claude = fakeClaude();
  const { S, clock, storage } = load({ claude });
  storage.map.set('pz.garden.save.bad', 'old');
  const st = S.store({ app: 'garden', account: true });
  await st.connect();
  st.save({ n: 1 }); await st.flush();
  assert.ok(claude.server.docs.has('data/users/u_owner/save'));
  await st.clear();
  assert.ok(!storage.map.has('pz.garden.save'));
  assert.ok(!claude.server.docs.has('data/users/u_owner/save'));
  assert.equal(storage.map.get('pz.garden.save.bad'), 'old');
  st.save({ n: 1 });
  assert.equal(JSON.parse(storage.map.get('pz.garden.save')).data.n, 1, 'the same data saves again after clear');
  const hang = fakeClaude();
  const h = load({ claude: hang });
  const sh = h.S.store({ app: 'garden', account: true });
  await sh.connect();
  hang.server.ref = () => ({ delete: () => new Promise(() => {}) });
  let done = false;
  sh.clear().then(() => { done = true; });
  await h.clock.tick(15000);
  assert.equal(done, true);
});

test('store: every exact status text, and text overrides', async () => {
  const seen = new Set();
  const { S } = load();
  const st = S.store({ app: 'garden' });
  seen.add(st.text());
  const blocked = load({ getterThrows: true }).S.store({ app: 'garden' });
  seen.add(blocked.text());
  const acc = load({ claude: fakeClaude() }).S.store({ app: 'garden', account: true });
  await acc.connect(); seen.add(acc.text());
  const view = load({ claude: fakeClaude({ tier: 'view' }) }).S.store({ app: 'garden', account: true });
  await view.connect(); seen.add(view.text());
  const never = load({ claude: fakeClaude({ never: true }) });
  const sn = never.S.store({ app: 'garden', account: true });
  const p = sn.connect(); await never.clock.tick(15000); await p; seen.add(sn.text());
  const out = fakeClaude({ tier: 'outsider' }); out.server.refuse = 'permission_denied';
  const o = load({ claude: out }); const so = o.S.store({ app: 'garden', account: true });
  await so.connect(); so.save({ a: 1 }); await o.clock.tick(600); seen.add(so.text());
  assert.deepEqual([...seen].sort(), [EXACT.account, EXACT.device, EXACT.memory, EXACT.readOnly, EXACT.unreachable, EXACT.refused].sort());
  const custom = S.store({ app: 'garden', slot: 'b', text: { device: 'Saved here.' } });
  assert.equal(custom.text(), 'Saved here.');
});

// ------------------------------------------------ boot ------------------------------------------------
test('boot: save then start(save); empty gives fresh; corrupt gives fresh with .bad; a start that throws falls back', () => {
  const storage = fakeStorage();
  storage.map.set('pz.garden.save', env('garden', 1, { moves: [1] }, 5));
  const a = load({ storage });
  const calls = [];
  const r = a.S.boot({ store: a.S.store({ app: 'garden' }), start: (d, s) => calls.push([J(d), s]) });
  assert.deepEqual(J(r), { source: 'save', status: 'ok' });
  assert.deepEqual(calls, [[{ moves: [1] }, 'save']]);
  const b = load();
  const got = [];
  assert.equal(b.S.boot({ store: b.S.store({ app: 'garden' }), start: (d, s) => got.push([d, s]) }).source, 'fresh');
  assert.deepEqual(got, [[null, 'fresh']]);
  const cs = fakeStorage(); cs.map.set('pz.garden.save', '{broken');
  const c = load({ storage: cs });
  const got2 = [];
  assert.deepEqual(J(c.S.boot({ store: c.S.store({ app: 'garden' }), start: (d, s) => got2.push(s) })), { source: 'fresh', status: 'corrupt' });
  assert.deepEqual(got2, ['fresh']); assert.equal(cs.map.get('pz.garden.save.bad'), '{broken');
  const ts = fakeStorage(); ts.map.set('pz.garden.save', env('garden', 1, { moves: 'not an array' }, 5));
  const t = load({ storage: ts });
  const got3 = [];
  const rt = t.S.boot({ store: t.S.store({ app: 'garden' }), start(d, s) { got3.push(s); if (d) throw new Error('save has a bad shape'); } });
  assert.equal(rt.source, 'fresh');
  assert.deepEqual(got3, ['save', 'fresh']);
  assert.match(t.calls.error.join('\n'), /bad shape/);
  assert.equal(ts.map.get('pz.garden.save.bad'), env('garden', 1, { moves: 'not an array' }, 5));
  assert.throws(() => t.S.boot({ store: {}, start() {} }), /PZ\.state\.boot: store must come from PZ\.state\.store/);
  assert.throws(() => t.S.boot({ store: t.S.store({ app: 'garden' }) }), { name: 'TypeError' });
});

test('boot: a newer remote is adopted while pristine and ignored after moves', async () => {
  const server = fakeServer(), clock = fakeClock();
  server.docs.set('data/users/u1/save', { app: 'garden', v: 1, gen: 'tab1.4', savedAt: clock.now() + 5000, data: { moves: [1, 2, 3] } });
  const p = load({ claude: fakeClaude({ server, uid: 'u1' }), clock });
  const store = p.S.store({ app: 'garden', account: true });
  const starts = [];
  p.S.boot({ store, start: (d, s) => starts.push([J(d), s]), snapshot: () => ({}), connect: true });
  assert.deepEqual(starts, [[null, 'fresh']], 'first render never waits for the account');
  await clock.tick(10);
  assert.deepEqual(starts[1], [{ moves: [1, 2, 3] }, 'account']);
  // The player moves (the game saves); later remote copies are ignored and local progress wins.
  store.save({ moves: [1, 2, 3, 4] });
  p.fire('storage', { key: 'pz.garden.save', newValue: env('garden', 1, { moves: [9] }, clock.now() + 99999, 'tab2.1') });
  assert.equal(starts.length, 2);
  // isPristine from the game also gates adoption.
  const q = load({ clock });
  const sq = q.S.store({ app: 'garden' });
  const qs = [];
  q.S.boot({ store: sq, start: (d, s) => qs.push(s), isPristine: () => false });
  q.fire('storage', { key: 'pz.garden.save', newValue: env('garden', 1, { moves: [9] }, clock.now() + 1, 'tab2.1') });
  assert.deepEqual(qs, ['fresh']);
  const r = load({ clock });
  const rs = [];
  r.S.boot({ store: r.S.store({ app: 'garden' }), start: (d, s) => rs.push(s), isPristine: () => { throw new Error('bad pristine'); } });
  r.fire('storage', { key: 'pz.garden.save', newValue: env('garden', 1, { moves: [9] }, clock.now() + 1, 'tab2.1') });
  assert.deepEqual(rs, ['fresh']);
  assert.match(r.calls.error.join('\n'), /bad pristine/);
});

test('boot: claude.hot registers a snapshot envelope and adopts a newer hand-off for this app only', () => {
  const clock = fakeClock();
  const storage = fakeStorage();
  storage.map.set('pz.garden.save', env('garden', 1, { moves: [1] }, clock.now() - 1000));
  let snapFn = null, readyFn = null;
  const hot = { snapshot(fn) { snapFn = fn; }, ready(fn) { readyFn = fn; } };
  const p = load({ storage, clock, claude: { hot } });
  const starts = [];
  p.S.boot({ store: p.S.store({ app: 'garden', version: 2, migrations: { 1: (d) => d } }), start: (d, s) => starts.push([J(d), s]), snapshot: () => ({ moves: [1, 2] }) });
  const snap = J(snapFn());
  assert.deepEqual([snap.app, snap.v, snap.data, typeof snap.savedAt], ['garden', 2, { moves: [1, 2] }, 'number']);
  readyFn({}); // a fresh load hands over {}
  readyFn({ app: 'other', v: 1, savedAt: clock.now() + 9, data: { x: 1 } });
  readyFn({ app: 'garden', v: 2, savedAt: clock.now() - 5000, data: { stale: 1 } });
  assert.deepEqual(starts, [[{ moves: [1] }, 'save']]);
  readyFn({ app: 'garden', v: 1, gen: 'old.hot', savedAt: clock.now(), data: { moves: [1, 2, 3] } });
  assert.deepEqual(starts[1], [{ moves: [1, 2, 3] }, 'hot']);
  // hot.data without ready(); a throwing snapshot() is reported, not thrown into the platform.
  const q = load({ clock, claude: { hot: { data: { app: 'garden', v: 1, savedAt: clock.now() + 1, data: { h: 1 } }, snapshot(fn) { snapFn = fn; } } } });
  const qs = [];
  q.S.boot({ store: q.S.store({ app: 'garden' }), start: (d, s) => qs.push(s), snapshot: () => { throw new Error('snap'); } });
  assert.deepEqual(qs, ['fresh', 'hot']);
  assert.deepEqual(J(snapFn()), {});
  assert.match(q.calls.error.join('\n'), /snap/);
});

// ------------------------------------------------ prefs ------------------------------------------------
test('prefs: defaults, validation, unknown names, subscribers, persistence, other tabs, custom prefs, reset', () => {
  const storage = fakeStorage();
  const a = load({ storage });
  assert.deepEqual(J(a.S.PREFS), { sound: true, volume: 0.7, haptics: false, motion: 'auto', colors: 'standard', timer: true, checking: 'rules', coords: 'after', edge: 'speech', story: 'full' });
  const p = a.S.prefs('garden');
  assert.deepEqual(J(p.all()), J(a.S.PREFS));
  const got = [];
  p.subscribe((name, value, all) => got.push([name, value, all.sound]));
  p.subscribe(() => { throw new Error('bad listener'); });
  assert.equal(p.set('sound', 'no'), false);
  assert.equal(p.set('motion', 'fast'), false);
  assert.equal(p.set('volume', 1.5), false);
  assert.equal(p.set('volume', NaN), false);
  assert.equal(p.set('volume', -0.1), false);
  assert.throws(() => p.get('theme'), /PZ\.state\.prefs\.get: unknown setting \(got theme\)/);
  assert.throws(() => p.set('nope', 1), { name: 'TypeError' });
  assert.equal(p.set('sound', false), true);
  assert.equal(p.set('sound', false), true, 'same value: ok, no event');
  assert.equal(p.set('motion', 'reduce'), true);
  assert.equal(p.set('volume', 0), true);
  assert.deepEqual(got, [['sound', false, false], ['motion', 'reduce', false], ['volume', 0, false]]);
  assert.match(a.calls.error.join('\n'), /bad listener/);
  assert.deepEqual(JSON.parse(storage.map.get('pz.garden.prefs')), { v: 1, values: { ...J(a.S.PREFS), sound: false, motion: 'reduce', volume: 0 } });
  // reload: values come back; corrupt or invalid stored values fall back to defaults
  const b = load({ storage });
  assert.equal(b.S.prefs('garden').get('motion'), 'reduce');
  storage.map.set('pz.garden.prefs', JSON.stringify({ v: 1, values: { sound: 'loud', motion: 'full', extra: 1 } }));
  assert.deepEqual([load({ storage }).S.prefs('garden').get('sound'), load({ storage }).S.prefs('garden').get('motion')], [true, 'full']);
  storage.map.set('pz.garden.prefs', '{nope');
  assert.equal(load({ storage }).S.prefs('garden').get('motion'), 'auto');
  // another tab changed a setting
  const tab = [];
  p.subscribe((n, v) => tab.push([n, v]));
  storage.map.set('pz.garden.prefs', JSON.stringify({ v: 1, values: { ...J(p.all()), colors: 'contrast' } }));
  a.fire('storage', { key: 'pz.garden.prefs' });
  assert.deepEqual(tab, [['colors', 'contrast']]);
  // custom prefs and reset
  const c = a.S.prefs('garden', Object.assign({}, a.S.PREFS, { autoFill: false, level: 1 }));
  assert.equal(c.set('autoFill', true), true);
  assert.equal(c.set('level', '2'), false);
  const resets = [];
  c.subscribe((n, v) => resets.push(n + '=' + v));
  c.reset();
  assert.ok(resets.includes('autoFill=false'));
  assert.equal(c.get('colors'), 'standard');
  assert.ok(!storage.map.has('pz.garden.prefs'));
  assert.throws(() => a.S.prefs('Bad App'), { name: 'TypeError' });
  // blocked storage: prefs still work for this page
  const m = load({ getterThrows: true }).S.prefs('garden');
  assert.equal(m.set('haptics', true), true);
  assert.equal(m.get('haptics'), true);
});

// ------------------------------------------------ transfer codes ------------------------------------------------
test('exportCode/importCode: round trip, whitespace, checksum, foreign, newer, migrations, corrupt and format', () => {
  const { S } = load();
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

// ------------------------------------------------ streak ------------------------------------------------
test('streak: the event table over 40 days across the 2026 DST dates, with rest days and repair', () => {
  const { S } = load();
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
  const { S } = load();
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

// ------------------------------------------------ cells ------------------------------------------------
test('cells: encode/decode and rle/unrle round trips (seeded property runs) and their errors', () => {
  const { S } = load();
  const { encode, decode, rle, unrle } = S.cells;
  for (let seed = 1; seed <= 200; seed++) {
    const r = lcg(seed), n = r(300), runs = r(2);
    const values = []; while (values.length < n) { const v = r(36), k = runs ? 1 + r(20) : 1; for (let i = 0; i < k && values.length < n; i++) values.push(v); }
    const s = encode(values);
    assert.equal(s.length, n);
    assert.deepEqual(J(decode(s, n)), values);
    assert.equal(unrle(rle(s)), s);
    assert.ok(rle(s).length <= Math.max(3 * n, 0) + 1);
  }
  assert.equal(rle('aaab'), 'a3.b1.');
  assert.equal(rle(''), '');
  assert.equal(unrle('a3.b1'), 'aaab', 'a missing final separator is accepted');
  assert.equal(rle('0'.repeat(81)), '029.');
  assert.throws(() => encode([36]), { name: 'RangeError' });
  assert.throws(() => encode([1.5]), { name: 'RangeError' });
  assert.throws(() => decode('ab!', 3), { name: 'RangeError' });
  assert.throws(() => decode('abc', 4), { name: 'RangeError' });
  assert.throws(() => rle('a.b'), { name: 'RangeError' });
  for (const bad of ['a0.', 'a.', 'a-1.', 'azzzzzz.', 'a!.']) assert.throws(() => unrle(bad), { name: 'RangeError' }, bad);
});

// ------------------------------------------------ review regressions (2026-12-10) ------------------------------------------------
// Each test below failed on the first version of state.js and names the bug it pins.

test('regression: a subscriber that dispatches (auto-fill) does not make later subscribers see states out of order', () => {
  const { S } = load();
  const h = S.history((s, a) => (s.n === a.n ? s : { n: a.n }), { n: 0 });
  const seen = [];
  h.subscribe((st) => { if (st.n === 1) assert.equal(h.dispatch({ n: 2 }), true); });
  h.subscribe((st, why, last) => seen.push(st.n + why + last.action.n));
  h.dispatch({ n: 1 });
  assert.deepEqual(seen, ['1do1', '2do2'], 'a renderer that draws the state it is given ends on the newest one');
  // prefs: a setting changed inside a prefs subscriber is announced once, after the first one
  const p = S.prefs('garden'), got = [];
  p.subscribe((k, v) => { if (k === 'sound' && v === false) p.set('motion', 'reduce'); });
  p.subscribe((k, v, all) => got.push(k + '=' + v + '/' + all.motion));
  p.set('sound', false);
  assert.deepEqual(got, ['sound=false/auto', 'motion=reduce/reduce']);
  // a subscriber that answers every change with another change (a game bug) is stopped and reported; the page never hangs
  const { S: S2, calls } = load();
  const pp = S2.history((s, a) => ({ n: a }), { n: 0 });
  pp.subscribe((st) => { pp.dispatch(st.n + 1); });
  let last = 0;
  pp.subscribe((st) => { last = st.n; });
  pp.dispatch(1);
  assert.ok(last >= 1000, 'a long legitimate chain (auto-fill of a 30x30 board) still gets through: ' + last);
  assert.match(calls.error.join('\n'), /PZ\.state: subscribers keep raising new events/);
  assert.equal(pp.dispatch(-5), true, 'history keeps working afterwards');
  assert.ok(last >= -4);
});

test('regression: history freeze does not walk already frozen state again (a 30x30 board stays fast)', () => {
  const { S } = load();
  let reads = 0;
  const shared = {}; // a big, unchanging part of the state (a solution grid, region map...), counted by a getter
  Object.defineProperty(shared, 'probe', { enumerable: true, get() { reads++; return 1; } });
  const init = { cells: new Array(900).fill(0), shared };
  const apply = (s, a) => { const cells = s.cells.slice(); cells[a.i] = a.v; return { cells, shared: s.shared }; };
  const h = S.history(apply, init, { freeze: true });
  for (let i = 0; i < 100; i++) h.dispatch({ i, v: 1 });
  h.undo(); h.redo(); h.beginStroke(); h.dispatch({ i: 0, v: 2 }); h.endStroke(); h.replay(h.log(), h.redoLog());
  assert.ok(Object.isFrozen(h.state) && Object.isFrozen(h.state.cells), 'states are still frozen');
  assert.ok(reads <= 1, 'the shared part was walked ' + reads + ' times; it should be walked once');
  // freeze stays deep for objects the game froze only at the top
  const inner = { x: 1 }, shallow = Object.freeze({ inner });
  S.freeze({ shallow });
  assert.ok(Object.isFrozen(inner));
  // and the 30x30 case with pencil marks: replaying 1000 moves with freeze costs about the same as without
  const board = () => ({ cells: Array.from({ length: 900 }, () => ({ v: 0, notes: new Array(9).fill(false) })) });
  const put = (s, a) => { const cells = s.cells.slice(); cells[a.i] = { v: a.v, notes: s.cells[a.i].notes }; return { cells }; };
  const moves = Array.from({ length: 1000 }, (_, k) => ({ i: (k * 37) % 900, v: 1 + (k % 9) }));
  const time = (fz) => { const t = process.hrtime.bigint(); S.history(put, board(), { freeze: fz }).replay(moves); return Number(process.hrtime.bigint() - t) / 1e6; };
  time(true); time(false); // warm up
  const frozen = time(true), plain = time(false);
  assert.ok(frozen < plain * 4 + 60, 'replay with freeze took ' + frozen.toFixed(0) + ' ms, without ' + plain.toFixed(0) + ' ms');
});

test('regression: storage.get returns the value kept in memory after a failed write, not the older device copy', () => {
  const { S } = load({ storage: fakeStorage({ quota: 20 }) });
  assert.equal(S.storage.set('pz.g.stats', 'small'), true);
  assert.equal(S.storage.set('pz.g.stats', 'x'.repeat(50)), false, 'quota: kept in memory only');
  assert.equal(S.storage.get('pz.g.stats'), 'x'.repeat(50));
  assert.equal(S.storage.set('pz.g.stats', 'ok'), true);
  assert.equal(S.storage.get('pz.g.stats'), 'ok');
  // the save store recovers too: a later save that fits goes back to device mode and text
  const p = load({ storage: fakeStorage({ quota: 300 }) });
  const st = p.S.store({ app: 'garden' });
  st.save({ big: 'x'.repeat(400) });
  assert.deepEqual([st.info.mode, st.info.reason], ['memory', 'device-save-failed']);
  st.save({ small: 1 });
  assert.deepEqual([st.info.mode, st.info.reason, st.text()], ['device', '', EXACT.device]);
});

test('regression: clear() while an account write is timing out does not let the retry bring the old save back', async () => {
  const claude = fakeClaude();
  const { S, clock } = load({ claude });
  const st = S.store({ app: 'garden', account: true });
  await st.connect();
  claude.server.hangSet = true;
  st.save({ n: 1 });
  await clock.tick(600); // the account write is in flight and hangs
  let cleared = false;
  st.clear().then(() => { cleared = true; });
  claude.server.hangSet = false;
  await clock.tick(15000); // the write times out; a retry would follow in 2 s
  assert.equal(cleared, true);
  await clock.tick(5000);
  assert.ok(!claude.server.docs.has('data/users/u_owner/save'), 'the account copy stays deleted');
  // a save made after clear() still goes to the account
  st.save({ n: 7 }); await clock.tick(600);
  assert.equal(claude.server.docs.get('data/users/u_owner/save').data.n, 7);
});

test('regression: a device save that makes start() throw is backed up but never uploaded to the account', async () => {
  const claude = fakeClaude(), storage = fakeStorage(), clock = fakeClock();
  const broken = env('garden', 1, { moves: 'not an array' }, clock.now() - 60000);
  storage.map.set('pz.garden.save', broken);
  const p = load({ claude, storage, clock });
  const store = p.S.store({ app: 'garden', account: true });
  const starts = [];
  p.S.boot({ store, start(d, s) { starts.push(s); if (d) throw new Error('bad shape'); }, connect: true });
  await clock.tick(1000);
  assert.deepEqual(starts, ['save', 'fresh']);
  assert.equal(store.info.mode, 'account');
  assert.equal(storage.map.get('pz.garden.save.bad'), broken);
  assert.equal(claude.server.log.filter((x) => x.op === 'set').length, 0, 'the broken save stays on this device');
  store.save({ moves: [] }); await clock.tick(600);
  assert.deepEqual(claude.server.docs.get('data/users/u_owner/save').data, { moves: [] }, 'the fresh game saves normally');
});

test('regression: connect compares the account copy with the device copy, not with a newer copy another tab reported', async () => {
  const server = fakeServer(), clock = fakeClock(), storage = fakeStorage();
  server.docs.set('data/users/u1/save', { app: 'garden', v: 1, gen: 'x.1', savedAt: clock.now() - 1000, data: { moves: 2 } });
  storage.map.set('pz.garden.save', env('garden', 1, { moves: 1 }, clock.now() - 5000, 'b.1'));
  const b = load({ claude: fakeClaude({ server, uid: 'u1' }), clock, storage });
  const sb = b.S.store({ app: 'garden', account: true });
  sb.load();
  b.fire('storage', { key: 'pz.garden.save', newValue: env('garden', 1, { moves: 3 }, clock.now(), 'a.1') }); // tab A, newest
  await sb.connect();
  assert.equal(server.log.filter((x) => x.op === 'set').length, 0, 'the older device copy must not replace the account copy');
  assert.equal(server.docs.get('data/users/u1/save').data.moves, 2);
});

test('regression: account copies arrive frozen; a migration that edits its input still works and nothing is overwritten', async () => {
  const server = fakeServer(), clock = fakeClock(), storage = fakeStorage();
  server.docs.set('data/users/u1/save', { app: 'garden', v: 1, gen: 'x.1', savedAt: clock.now() - 1000, data: { moves: [1, 2, 3] } });
  storage.map.set('pz.garden.save', env('garden', 2, { moves: [1], notes: [] }, clock.now() - 9000, 'b.1'));
  const p = load({ claude: fakeClaude({ server, uid: 'u1' }), clock, storage });
  const migrations = { 1: (d) => { d.notes = []; return d; } }; // edits in place, as game code often does (strict mode)
  const st = p.S.store({ app: 'garden', version: 2, migrations, account: true });
  const got = [];
  st.subscribe((ev, x) => ev === 'remote' && got.push(x));
  st.load();
  await st.connect();
  assert.equal(got.length, 1, 'the newer account copy is offered');
  assert.deepEqual(J(got[0].data), { moves: [1, 2, 3], notes: [] });
  assert.ok(!Object.isFrozen(got[0].data), 'the game gets plain data it may change');
  assert.equal(server.log.filter((x) => x.op === 'set').length, 0, 'the account copy is not overwritten by the older device copy');
  // live updates from another device go through the same path
  server.ref('data/users/u1/save', 'owner').set({ app: 'garden', v: 1, gen: 'y.1', savedAt: clock.now() + 1000, data: { moves: [4] } });
  await settle();
  assert.deepEqual(J(got[1].data), { moves: [4], notes: [] });
  // migrate stays pure: the caller's envelope is not changed
  const e = { app: 'garden', v: 1, data: { moves: [] } };
  p.S.migrate(e, { app: 'garden', version: 2, migrations });
  assert.deepEqual(e.data, { moves: [] });
});

test('regression: an account copy this version cannot read is backed up to .bad before the device copy replaces it', async () => {
  const server = fakeServer(), clock = fakeClock(), storage = fakeStorage();
  const old = { app: 'garden', v: 1, gen: 'x.1', savedAt: clock.now() - 1000, data: { grid: '0123' } };
  server.docs.set('data/users/u1/save', old);
  storage.map.set('pz.garden.save', env('garden', 2, { moves: [1] }, clock.now() - 9000, 'b.1'));
  const p = load({ claude: fakeClaude({ server, uid: 'u1' }), clock, storage });
  const st = p.S.store({ app: 'garden', version: 2, account: true }); // the game forgot migrations[1]: gap@1
  st.load();
  await st.connect();
  assert.deepEqual(JSON.parse(storage.map.get('pz.garden.save.bad')), old, 'kept for recovery');
  assert.deepEqual(server.docs.get('data/users/u1/save').data, { moves: [1] }, 'then the device copy replaces it');
});

test('regression: in a newer-save session, moves still count, so another copy is not adopted over them', () => {
  const storage = fakeStorage(), clock = fakeClock();
  const newer = env('garden', 3, { k: 1 }, clock.now() - 10);
  storage.map.set('pz.garden.save', newer);
  const p = load({ storage, clock });
  const store = p.S.store({ app: 'garden', version: 2, migrations: { 1: (d) => d } });
  const starts = [];
  p.S.boot({ store, start: (d, s) => starts.push(s) });
  store.save({ moves: [1] }); // the player moved (nothing is written: the save is from a newer version)
  assert.equal(storage.map.get('pz.garden.save'), newer);
  p.fire('storage', { key: 'pz.garden.save', newValue: env('garden', 1, { moves: [9] }, clock.now() + 5, 'old.1') });
  assert.deepEqual(starts, ['fresh']);
});

test('regression: booting the same store twice replaces the first boot (one start per remote copy)', () => {
  const clock = fakeClock(), p = load({ clock });
  const store = p.S.store({ app: 'garden' });
  const starts = [];
  p.S.boot({ store, start: (d, s) => starts.push('a:' + s) });
  p.S.boot({ store, start: (d, s) => starts.push('b:' + s) });
  p.fire('storage', { key: 'pz.garden.save', newValue: env('garden', 1, { moves: [9] }, clock.now() + 5, 'tab2.1') });
  assert.deepEqual(starts, ['a:fresh', 'b:fresh', 'b:tab']);
});

test('regression: a subscriber removed by an earlier subscriber in the same event is not called with it', () => {
  // core/demo: on the winning move the game unbinds the shell from its history; the shell must not then re-enable Undo
  const p = load(), h = p.S.history(toy, { cells: [0, 0, 0] }), seen = [];
  let offB = null;
  h.subscribe((s, why) => { seen.push('a:' + why); if (offB) { offB(); offB = null; } });
  offB = h.subscribe((s, why) => seen.push('b:' + why));
  h.dispatch(set(0, 1));
  h.dispatch(set(1, 1));
  assert.deepEqual(seen, ['a:do', 'a:do']);
});

// ------------------------------------------------ tripwire ------------------------------------------------
test('Math.random is never touched across a full session (vm tripwire)', async () => {
  const claude = fakeClaude();
  const p = load({ claude });
  const S = p.S;
  const store = S.store({ app: 'garden', account: true });
  let hist = null;
  S.boot({ store, connect: true, snapshot: () => ({ moves: hist.log() }), start(saved) { hist = S.history(toy, { cells: [0, 0, 0] }); if (saved) hist.replay(saved.moves); } });
  hist.dispatch(set(0, 1)); store.save({ moves: hist.log() });
  await p.clock.tick(1000);
  S.prefs('garden').set('sound', false);
  S.importCode(S.exportCode({ a: 1 }, { app: 'garden' }), { app: 'garden' });
  S.streak(null, 5); S.cells.unrle(S.cells.rle(S.cells.encode([1, 1, 2])));
  assert.equal(p.calls.random, 0);
  assert.deepEqual(p.calls.error, []);
});
