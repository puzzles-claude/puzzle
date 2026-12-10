// html5-puzzle-engineering.code.js
// Pure-logic core for single-file puzzle artifacts. No DOM access, so it runs in a page, in a Worker and in node.
// Every function here is exercised by selfTest() at the bottom: `node html5-puzzle-engineering.code.js`.
// Companion: html5-puzzle-engineering.dom.js (browser-only helpers). Report: html5-puzzle-engineering.md.
// PRNG and hash functions are public domain (bryc/code, jshash/PRNGs.md); everything else is original to @puzzle.
'use strict';

// ---------------------------------------------------------------------------
// 1. Seeded randomness
// ---------------------------------------------------------------------------
// xmur3: string -> stream of well-mixed 32-bit seeds (bryc, public domain).
function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}
// sfc32: 128-bit state, passes PractRand and BigCrush per bryc. Returns floats in [0, 1).
function sfc32(a, b, c, d) {
  return function () {
    a |= 0; b |= 0; c |= 0; d |= 0;
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
}
// mulberry32: 32-bit state, very fast; its author reports it skips about a third of 32-bit outputs.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// makeRng(seedString): the one entry point templates should use.
function makeRng(seedString) {
  const h = xmur3(String(seedString));
  const next = sfc32(h(), h(), h(), h());
  for (let i = 0; i < 15; i++) next(); // cheap warm-up, mirrors PractRand's own sfc32 seeding loop
  const rng = {
    next,                                              // float in [0, 1)
    int: (n) => Math.floor(next() * n),                // integer in [0, n)
    range: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)), // integer in [lo, hi]
    chance: (p) => next() < p,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {                                      // Fisher-Yates, in place, returns arr
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      }
      return arr;
    },
    fork: (label) => makeRng(seedString + '/' + label), // independent sub-stream, e.g. per level
  };
  return rng;
}

// ---------------------------------------------------------------------------
// 2. Daily puzzles: date keys and numbers that do not drift with time zones or DST
// ---------------------------------------------------------------------------
const pad2 = (n) => String(n).padStart(2, '0');
// Local calendar day of the viewer (puzzle flips at the viewer's midnight).
function localDayKey(d = new Date()) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}
// UTC calendar day (everyone on Earth gets the same puzzle at the same instant).
function utcDayKey(d = new Date()) {
  return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
}
// Day number since an epoch key. Works on Y-M-D parts with Date.UTC, so DST days (23 h / 25 h) never skew it.
function dayNumber(dayKey, epochKey = '2026-01-01') {
  const toUtc = (k) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((toUtc(dayKey) - toUtc(epochKey)) / 86400000);
}
// Seed string: include the game id and the GENERATOR version. A changed generator must not silently
// change yesterday's puzzle for someone replaying it: bump GEN when the generator's output changes.
function dailySeed(gameId, genVersion, dayKey, extra = '') {
  return gameId + ':g' + genVersion + ':daily:' + dayKey + (extra ? ':' + extra : '');
}

// ---------------------------------------------------------------------------
// 3. Game phase state machine (explicit, table-driven, rejects illegal events)
// ---------------------------------------------------------------------------
const PHASES = {
  boot:    { ready: 'intro', restore: 'playing' },
  intro:   { start: 'playing' },
  playing: { pause: 'paused', win: 'won', giveUp: 'review' },
  paused:  { resume: 'playing', giveUp: 'review' },
  won:     { next: 'intro', review: 'review' },
  review:  { next: 'intro' },
};
function transition(phase, event) {
  const to = PHASES[phase] && PHASES[phase][event];
  return to || phase; // illegal events are ignored, never throw mid-game
}

// ---------------------------------------------------------------------------
// 4. Immutable puzzle state + action log + undo/redo with stroke grouping
// ---------------------------------------------------------------------------
// The game supplies apply(state, action) -> newState | same state (no-op) | null (invalid action).
// It must be pure and must not mutate `state`. Actions are small JSON objects (or strings).
function createHistory(apply, initial, { limit = 1000 } = {}) {
  let past = [];      // [{ state, action }] : state BEFORE action
  let present = initial;
  let future = [];    // [{ state, action }] : state AFTER action, nearest first
  let stroke = null;  // { base, actions } while a drag is in progress
  // Actions that fell off the bottom of the undo stack. They can no longer be undone, but they are still part
  // of the move log: without them a save made after more than `limit` moves would replay from the puzzle start
  // without its first moves and load a wrong position (bug found and fixed in verification, 2026-12-10).
  let trimmed = [];
  const listeners = new Set();
  const emit = (why) => listeners.forEach((fn) => fn(present, why));

  function push(before, action) {
    past.push({ state: before, action });
    if (past.length > limit) trimmed.push(past.shift().action);
    future = [];
  }
  return {
    get state() { return present; },
    get canUndo() { return past.length > 0 && !stroke; },
    get canRedo() { return future.length > 0 && !stroke; },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    // One discrete move = one undo step.
    dispatch(action) {
      const next = apply(present, action);
      if (next == null || next === present) return false;
      if (stroke) { stroke.actions.push(action); present = next; emit('stroke'); return true; }
      push(present, action); present = next; emit('do'); return true;
    },
    // A drag that paints many cells = one undo step.
    beginStroke() { if (!stroke) stroke = { base: present, actions: [] }; },
    endStroke() {
      if (!stroke) return;
      const s = stroke; stroke = null;
      if (s.actions.length) push(s.base, { type: 'batch', actions: s.actions });
      emit('do');
    },
    cancelStroke() { // pointercancel: roll the whole stroke back
      if (!stroke) return;
      present = stroke.base; stroke = null; emit('cancel');
    },
    undo() {
      if (stroke || !past.length) return false;
      const { state, action } = past.pop();
      future.unshift({ state: present, action });
      present = state; emit('undo'); return true;
    },
    redo() {
      if (stroke || !future.length) return false;
      const { state, action } = future.shift();
      past.push({ state: present, action });
      present = state; emit('redo'); return true;
    },
    // Moves from the start of the puzzle to `present`, plus the redo tail: this is what a save stores.
    log() { return { moves: trimmed.concat(past.map((p) => p.action)), redo: future.map((f) => f.action) }; },
    // Rebuild history by replaying saved moves. Invalid moves stop the replay (corrupt or old save).
    replay(start, moves, redo = []) {
      past = []; future = []; trimmed = []; stroke = null; present = start;
      let applied = 0;
      for (const a of moves) {
        const next = apply(present, a);
        if (next == null) break;
        if (next !== present) {
          past.push({ state: present, action: a }); present = next;
          if (past.length > limit) trimmed.push(past.shift().action); // keep memory bounded during long replays
        }
        applied++;
      }
      if (applied === moves.length) { // only rebuild redo if the main line replayed cleanly
        let s = present; const fut = [];
        for (const a of redo) { const n = apply(s, a); if (n == null || n === s) break; fut.push({ state: n, action: a }); s = n; }
        future = fut;
      }
      emit('load');
      return applied === moves.length;
    },
  };
}
// Batch actions are applied in order; reducers handle them through this helper.
function applyWithBatch(apply) {
  const wrapped = (state, action) => {
    if (action && action.type === 'batch') {
      let s = state;
      for (const a of action.actions) { const n = wrapped(s, a); if (n == null) return null; s = n; }
      return s;
    }
    return apply(state, action);
  };
  return wrapped;
}

// ---------------------------------------------------------------------------
// 5. Save envelopes: schema version + migrations + safe storage
// ---------------------------------------------------------------------------
// envelope = { app, v, gen, savedAt, data }. Migrations map v -> function(data) returning data for v+1.
function migrateEnvelope(env, { app, version, migrations }) {
  if (!env || typeof env !== 'object' || env.app !== app || typeof env.v !== 'number') return { ok: false, reason: 'foreign' };
  if (env.v > version) return { ok: false, reason: 'newer' };     // saved by a newer page: never guess
  let data = env.data, v = env.v;
  try {
    while (v < version) {
      const step = migrations[v];
      if (typeof step !== 'function') return { ok: false, reason: 'gap@' + v };
      data = step(data); v++;
    }
  } catch (e) { return { ok: false, reason: 'threw@' + v + ':' + (e && e.message) }; }
  return { ok: true, data, from: env.v };
}
// Storage that never throws: wraps localStorage (may be missing, blocked or full) with an in-memory fallback.
function createSafeStorage(getBackend) {
  const mem = new Map();
  let backend = null, mode = 'memory';
  try {
    const s = getBackend();
    const k = '__pz_probe__';
    s.setItem(k, '1'); s.removeItem(k);
    backend = s; mode = 'local';
  } catch (_) { /* SecurityError, missing object, quota 0 in some private modes */ }
  return {
    get mode() { return mode; },
    get(key) {
      if (backend) { try { const v = backend.getItem(key); if (v != null) return v; } catch (_) { /* fall through */ } }
      return mem.has(key) ? mem.get(key) : null;
    },
    set(key, value) {
      mem.set(key, value);
      if (!backend) return false;
      try { backend.setItem(key, value); return true; } catch (_) { return false; } // QuotaExceededError etc.
    },
    remove(key) { mem.delete(key); if (backend) { try { backend.removeItem(key); } catch (_) { /* ignore */ } } },
  };
}
// Load-and-migrate with a backup of anything we could not read, so a bad deploy never destroys progress.
function loadSave(storage, key, spec) {
  const raw = storage.get(key);
  if (raw == null) return { status: 'empty', data: null };
  let env;
  try { env = JSON.parse(raw); } catch (_) { storage.set(key + '.bad', raw); return { status: 'corrupt', data: null }; }
  const r = migrateEnvelope(env, spec);
  if (!r.ok) { if (r.reason !== 'newer') storage.set(key + '.bad', raw); return { status: r.reason, data: null }; }
  return { status: r.from === spec.version ? 'ok' : 'migrated', data: r.data };
}
function writeSave(storage, key, spec, data, now = Date.now()) {
  const env = { app: spec.app, v: spec.version, gen: spec.gen, savedAt: now, data };
  return storage.set(key, JSON.stringify(env));
}

// ---------------------------------------------------------------------------
// 6. Geometry: hit-testing and stroke interpolation
// ---------------------------------------------------------------------------
// Square grid: local CSS-pixel point -> cell index, or -1 outside. `rect` is the board's content box.
function squareCellAt(x, y, rect, cols, rows) {
  if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return -1;
  const c = Math.floor((x / rect.width) * cols), r = Math.floor((y / rect.height) * rows);
  return r * cols + c;
}
// Bresenham: all cells on the segment between two cells, so a fast drag never skips cells.
function cellsOnLine(c0, r0, c1, r1) {
  const out = [];
  let dx = Math.abs(c1 - c0), dy = -Math.abs(r1 - r0);
  const sx = c0 < c1 ? 1 : -1, sy = r0 < r1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    out.push([c0, r0]);
    if (c0 === c1 && r0 === r1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; c0 += sx; }
    if (e2 <= dx) { err += dx; r0 += sy; }
  }
  return out;
}
// 4-connected variant for path/loop puzzles: every step is orthogonal (no diagonal corner-cutting).
function cellsOnLine4(c0, r0, c1, r1) {
  const out = [[c0, r0]];
  const dx = Math.abs(c1 - c0), dy = Math.abs(r1 - r0), sx = Math.sign(c1 - c0), sy = Math.sign(r1 - r0);
  let ix = 0, iy = 0, c = c0, r = r0;
  while (ix < dx || iy < dy) {
    if ((0.5 + ix) * dy < (0.5 + iy) * dx) { c += sx; ix++; } else { r += sy; iy++; }
    out.push([c, r]);
  }
  return out;
}
// Drag-to-draw path rule: stepping back onto the previous cell retracts; a new adjacent free cell extends.
// Returns the same array when nothing changes (so the history layer records no move).
function extendPath(path, cell, isAdjacent) {
  const n = path.length;
  if (n && path[n - 1] === cell) return path;
  if (n > 1 && path[n - 2] === cell) return path.slice(0, -1);          // backtrack
  if (n && !isAdjacent(path[n - 1], cell)) return path;                  // jump: ignore
  if (path.includes(cell)) return path;                                  // no self-crossing
  return path.concat(cell);
}
// Pointy-top hexes, axial (q, r). size = centre-to-corner distance in px. After Red Blob Games.
function hexToPixel(q, r, size) {
  return { x: size * Math.sqrt(3) * (q + r / 2), y: size * 1.5 * r };
}
function pixelToHex(x, y, size) {
  const q = ((Math.sqrt(3) / 3) * x - (1 / 3) * y) / size;
  const r = ((2 / 3) * y) / size;
  return cubeRound(q, r);
}
function cubeRound(fq, fr) {
  const fs = -fq - fr;
  let q = Math.round(fq), r = Math.round(fr), s = Math.round(fs);
  const dq = Math.abs(q - fq), dr = Math.abs(r - fr), ds = Math.abs(s - fs);
  if (dq > dr && dq > ds) q = -r - s; else if (dr > ds) r = -q - s; else s = -q - r;
  return { q: q + 0, r: r + 0 }; // +0 turns -0 into 0
}

// ---------------------------------------------------------------------------
// 7. Play clock that only runs while playing and visible
// ---------------------------------------------------------------------------
function createClock(now = () => Date.now()) {
  let elapsed = 0, since = null;
  return {
    start() { if (since == null) since = now(); },
    stop() { if (since != null) { elapsed += now() - since; since = null; } },
    get ms() { return elapsed + (since == null ? 0 : now() - since); },
    set ms(v) { elapsed = v; if (since != null) since = now(); },
  };
}

// ---------------------------------------------------------------------------
// 8. Compact board encodings for saves and share codes
// ---------------------------------------------------------------------------
// Small-alphabet cells (0..35) <-> string, one char per cell. 2500 cells -> 2500 chars.
const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
const encodeCells = (cells) => cells.map((v) => B36[v]).join('');
const decodeCells = (s) => Array.from(s, (ch) => { const v = B36.indexOf(ch); if (v < 0) throw new Error('bad cell ' + ch); return v; });
// Run-length on top, for mostly-empty boards: "a3b1" style with counts in base 36 and '.' separators.
function rle(s) { let out = '', i = 0; while (i < s.length) { let j = i; while (j < s.length && s[j] === s[i]) j++; out += s[i] + (j - i).toString(36) + '.'; i = j; } return out; }
function unrle(s) { let out = ''; for (const part of s.split('.')) { if (!part) continue; out += part[0].repeat(parseInt(part.slice(1), 36)); } return out; }

// ---------------------------------------------------------------------------
// 9. Time-based animation bookkeeping (render reads progress; state never waits for animations)
// ---------------------------------------------------------------------------
const ease = {
  linear: (t) => t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
function createAnimator(now = () => Date.now()) {
  const anims = new Map(); // id -> { t0, ms, ease }
  return {
    // ms = 0 (reduced motion) means "already finished": the renderer draws the end state at once.
    start(id, ms, fn = ease.outCubic) { if (ms > 0) anims.set(id, { t0: now(), ms, ease: fn }); else anims.delete(id); },
    progress(id) { // 1 when absent or finished
      const a = anims.get(id); if (!a) return 1;
      const t = (now() - a.t0) / a.ms; if (t >= 1) { anims.delete(id); return 1; }
      return a.ease(Math.max(0, t));
    },
    finishAll() { anims.clear(); },          // new input arrives: snap everything to its end state
    get busy() { return anims.size > 0; },   // keep requesting frames only while true
  };
}
// Development aid: freeze a state tree so accidental mutation throws (in strict mode) during testing.
function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); for (const k of Object.keys(o)) deepFreeze(o[k]); }
  return o;
}

const api = {
  ease, createAnimator, deepFreeze,
  xmur3, sfc32, mulberry32, makeRng,
  localDayKey, utcDayKey, dayNumber, dailySeed,
  PHASES, transition,
  createHistory, applyWithBatch,
  migrateEnvelope, createSafeStorage, loadSave, writeSave,
  squareCellAt, cellsOnLine, cellsOnLine4, extendPath, hexToPixel, pixelToHex, cubeRound,
  createClock, encodeCells, decodeCells, rle, unrle,
};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (typeof self !== 'undefined') self.PZCore = api;

// ---------------------------------------------------------------------------
// Self-test (node html5-puzzle-engineering.code.js)
// ---------------------------------------------------------------------------
function selfTest() {
  const assert = require('assert');
  // RNG determinism + reference values
  const a = makeRng('pz:test'), b = makeRng('pz:test'), c = makeRng('pz:other');
  const sa = Array.from({ length: 5 }, a.next), sb = Array.from({ length: 5 }, b.next), sc = Array.from({ length: 5 }, c.next);
  assert.deepStrictEqual(sa, sb); assert.notDeepStrictEqual(sa, sc);
  // bryc's documented usage: sfc32 seeded from xmur3("apples")
  const seed = xmur3('apples'); const r = sfc32(seed(), seed(), seed(), seed());
  const firstApples = r();
  assert.ok(firstApples >= 0 && firstApples < 1);
  // uniformity sanity: chi-square of 100k draws into 10 buckets, df = 9, p = 0.001 critical value 27.88
  for (const s of ['u1', 'u2', 'u3']) {
    const rr = makeRng(s); const buckets = new Array(10).fill(0);
    for (let i = 0; i < 100000; i++) buckets[rr.int(10)]++;
    const chi2 = buckets.reduce((acc, n) => acc + (n - 10000) ** 2 / 10000, 0);
    assert.ok(chi2 < 27.88, 'chi2 ' + chi2.toFixed(2) + ' for seed ' + s);
  }
  // shuffle is a permutation and deterministic
  const p1 = makeRng('s').shuffle([...Array(20).keys()]), p2 = makeRng('s').shuffle([...Array(20).keys()]);
  assert.deepStrictEqual(p1, p2); assert.deepStrictEqual([...p1].sort((x, y) => x - y), [...Array(20).keys()]);
  // mulberry32 still deterministic
  assert.strictEqual(mulberry32(42)(), mulberry32(42)());

  // Day keys
  assert.strictEqual(dayNumber('2026-01-01'), 0);
  assert.strictEqual(dayNumber('2026-12-10'), 343);
  assert.strictEqual(dayNumber('2027-01-01'), 365);
  assert.strictEqual(dayNumber('2028-03-01', '2028-02-28'), 2); // leap day counted
  assert.strictEqual(utcDayKey(new Date(Date.UTC(2026, 11, 10, 23, 59))), '2026-12-10');
  assert.strictEqual(dailySeed('slide', 3, '2026-12-10', '7x7'), 'slide:g3:daily:2026-12-10:7x7');
  // Consecutive local midnights always differ by exactly one day number, whatever TZ node runs in.
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 3600000) {
    const k1 = localDayKey(new Date(t)), k2 = localDayKey(new Date(t + 3600000));
    const d = dayNumber(k2) - dayNumber(k1);
    assert.ok(d === 0 || d === 1, 'day jump ' + k1 + ' -> ' + k2);
  }

  // Phases
  assert.strictEqual(transition('playing', 'win'), 'won');
  assert.strictEqual(transition('won', 'pause'), 'won');

  // History with a toy reducer: cells toggled immutably
  const toy = applyWithBatch((s, act) => {
    if (act.type === 'set') {
      if (act.i < 0 || act.i >= s.cells.length) return null;
      if (s.cells[act.i] === act.v) return s; // no-op keeps identity
      const cells = s.cells.slice(); cells[act.i] = act.v; return { ...s, cells };
    }
    if (act.type === 'restart') return s.cells.every((v) => v === 0) ? s : { ...s, cells: s.cells.map(() => 0) };
    return null;
  });
  const start = { cells: [0, 0, 0, 0] };
  const h = createHistory(toy, start, { limit: 50 });
  let events = 0; h.subscribe(() => events++);
  assert.ok(h.dispatch({ type: 'set', i: 0, v: 1 }));
  assert.ok(!h.dispatch({ type: 'set', i: 0, v: 1 }), 'no-op not recorded');
  h.beginStroke(); h.dispatch({ type: 'set', i: 1, v: 2 }); h.dispatch({ type: 'set', i: 2, v: 2 }); h.endStroke();
  assert.deepStrictEqual(h.state.cells, [1, 2, 2, 0]);
  assert.ok(h.undo()); assert.deepStrictEqual(h.state.cells, [1, 0, 0, 0], 'stroke undone as one step');
  assert.ok(h.redo()); assert.deepStrictEqual(h.state.cells, [1, 2, 2, 0]);
  h.dispatch({ type: 'restart' }); assert.deepStrictEqual(h.state.cells, [0, 0, 0, 0]);
  assert.ok(h.undo()); assert.deepStrictEqual(h.state.cells, [1, 2, 2, 0], 'restart is undoable');
  h.beginStroke(); h.dispatch({ type: 'set', i: 3, v: 9 }); h.cancelStroke();
  assert.deepStrictEqual(h.state.cells, [1, 2, 2, 0], 'cancelled stroke rolled back');
  assert.ok(start.cells.every((v) => v === 0), 'initial state never mutated');
  // Save -> replay
  const { moves, redo } = h.log();
  const h2 = createHistory(toy, start);
  assert.ok(h2.replay(start, moves, redo));
  assert.deepStrictEqual(h2.state.cells, h.state.cells);
  assert.ok(h2.redo()); assert.deepStrictEqual(h2.state.cells, [0, 0, 0, 0], 'redo tail survives reload');
  // Corrupt move stops replay but keeps the valid prefix
  const h3 = createHistory(toy, start);
  assert.ok(!h3.replay(start, [{ type: 'set', i: 0, v: 1 }, { type: 'set', i: 99, v: 1 }]));
  assert.deepStrictEqual(h3.state.cells, [1, 0, 0, 0]);
  // limit
  const h4 = createHistory(toy, { cells: new Array(100).fill(0) }, { limit: 10 });
  for (let i = 0; i < 30; i++) h4.dispatch({ type: 'set', i, v: 1 });
  // save/replay after more moves than the undo limit must still restore the exact position
  const log4 = h4.log(); assert.strictEqual(log4.moves.length, 30, 'trimmed moves stay in the save log');
  const h5 = createHistory(toy, { cells: new Array(100).fill(0) }, { limit: 10 });
  assert.ok(h5.replay({ cells: new Array(100).fill(0) }, log4.moves, log4.redo));
  assert.deepStrictEqual(h5.state.cells, h4.state.cells, 'replay past the limit restores the position');
  assert.deepStrictEqual(h5.log().moves, log4.moves, 'log survives a reload');
  let undos5 = 0; while (h5.undo()) undos5++; assert.strictEqual(undos5, 10, 'replayed undo depth is capped too');
  let undos = 0; while (h4.undo()) undos++; assert.strictEqual(undos, 10);
  // after undoing to the floor, the log still holds the 20 trimmed moves (the redo tail holds the other 10)
  assert.strictEqual(h4.log().moves.length, 20); assert.strictEqual(h4.log().redo.length, 10);

  // Storage + migrations
  const fake = new Map();
  const ok = createSafeStorage(() => ({ setItem: (k, v) => fake.set(k, String(v)), getItem: (k) => (fake.has(k) ? fake.get(k) : null), removeItem: (k) => fake.delete(k) }));
  assert.strictEqual(ok.mode, 'local');
  const blocked = createSafeStorage(() => { throw new Error('SecurityError'); });
  assert.strictEqual(blocked.mode, 'memory'); blocked.set('k', 'v'); assert.strictEqual(blocked.get('k'), 'v');
  const full = createSafeStorage(() => ({ setItem: (k) => { if (k !== '__pz_probe__') throw new Error('QuotaExceededError'); }, getItem: () => null, removeItem: () => {} }));
  assert.strictEqual(full.set('x', '1'), false); assert.strictEqual(full.get('x'), '1', 'memory copy still readable');
  const spec = { app: 'pz.toy', version: 3, gen: 1, migrations: {
    1: (d) => ({ ...d, cells: d.grid, grid: undefined }),           // v1 -> v2: rename field
    2: (d) => ({ ...d, notes: d.notes || [] }),                       // v2 -> v3: add field with default
  } };
  fake.set('pz.toy.save', JSON.stringify({ app: 'pz.toy', v: 1, data: { grid: '0120' } }));
  const L = loadSave(ok, 'pz.toy.save', spec);
  assert.strictEqual(L.status, 'migrated'); assert.strictEqual(L.data.cells, '0120'); assert.deepStrictEqual(L.data.notes, []);
  writeSave(ok, 'pz.toy.save', spec, L.data, 1);
  assert.strictEqual(loadSave(ok, 'pz.toy.save', spec).status, 'ok');
  fake.set('pz.toy.save', JSON.stringify({ app: 'pz.toy', v: 9, data: {} }));
  assert.strictEqual(loadSave(ok, 'pz.toy.save', spec).status, 'newer');
  fake.set('pz.toy.save', '{not json');
  assert.strictEqual(loadSave(ok, 'pz.toy.save', spec).status, 'corrupt'); assert.strictEqual(fake.get('pz.toy.save.bad'), '{not json');

  // Geometry
  assert.strictEqual(squareCellAt(0, 0, { width: 300, height: 300 }, 10, 10), 0);
  assert.strictEqual(squareCellAt(299.9, 299.9, { width: 300, height: 300 }, 10, 10), 99);
  assert.strictEqual(squareCellAt(300, 10, { width: 300, height: 300 }, 10, 10), -1);
  assert.deepStrictEqual(cellsOnLine(0, 0, 3, 0), [[0, 0], [1, 0], [2, 0], [3, 0]]);
  const diag = cellsOnLine(0, 0, 4, 2);
  assert.strictEqual(diag.length, 5); assert.deepStrictEqual(diag[4], [4, 2]);
  for (let i = 1; i < diag.length; i++) assert.ok(Math.abs(diag[i][0] - diag[i - 1][0]) <= 1 && Math.abs(diag[i][1] - diag[i - 1][1]) <= 1);
  for (const [c0, r0, c1, r1] of [[0, 0, 9, 3], [5, 5, 2, 9], [3, 3, 3, 0], [0, 0, 4, 4], [7, 1, 0, 1]]) {
    const l4 = cellsOnLine4(c0, r0, c1, r1);
    assert.strictEqual(l4.length, Math.abs(c1 - c0) + Math.abs(r1 - r0) + 1);
    assert.deepStrictEqual(l4[l4.length - 1], [c1, r1]);
    for (let i = 1; i < l4.length; i++) assert.strictEqual(Math.abs(l4[i][0] - l4[i - 1][0]) + Math.abs(l4[i][1] - l4[i - 1][1]), 1);
  }
  const W = 5, adj = (a, b2) => Math.abs((a % W) - (b2 % W)) + Math.abs(Math.floor(a / W) - Math.floor(b2 / W)) === 1;
  let path = [0]; path = extendPath(path, 1, adj); path = extendPath(path, 2, adj); path = extendPath(path, 7, adj);
  assert.deepStrictEqual(path, [0, 1, 2, 7]);
  assert.deepStrictEqual(extendPath(path, 2, adj), [0, 1, 2], 'backtrack');
  assert.strictEqual(extendPath(path, 24, adj), path, 'jump ignored, same identity');
  assert.strictEqual(extendPath(path, 1, adj), path, 'no self-crossing');
  for (let q = -6; q <= 6; q++) for (let rr2 = -6; rr2 <= 6; rr2++) {
    const p = hexToPixel(q, rr2, 20);
    for (const [ox, oy] of [[0, 0], [8, 0], [-8, 5], [0, -12], [5, 9]]) { // points well inside the hex
      const back = pixelToHex(p.x + ox, p.y + oy, 20);
      assert.deepStrictEqual(back, { q, r: rr2 }, `hex ${q},${rr2} offset ${ox},${oy}`);
    }
  }

  // Clock
  let fakeNow = 1000; const clk = createClock(() => fakeNow);
  clk.start(); fakeNow += 500; clk.stop(); fakeNow += 10000; clk.start(); fakeNow += 250;
  assert.strictEqual(clk.ms, 750);

  // Animator
  let tNow = 0; const an = createAnimator(() => tNow);
  an.start('slide', 200); assert.ok(an.busy); tNow = 100;
  const mid = an.progress('slide'); assert.ok(mid > 0.5 && mid < 1, 'outCubic is past halfway at t=0.5');
  tNow = 250; assert.strictEqual(an.progress('slide'), 1); assert.ok(!an.busy);
  an.start('x', 0); assert.strictEqual(an.progress('x'), 1, 'reduced motion: zero duration finishes at once');
  assert.ok(Math.abs(ease.outBack(1) - 1) < 1e-12 && ease.outCubic(0) === 0);
  // deepFreeze + reducer purity: a frozen state must survive a dispatch untouched
  const frozen = deepFreeze({ cells: [0, 0, 0, 0] });
  const hf = createHistory(toy, frozen); hf.dispatch({ type: 'set', i: 2, v: 1 });
  assert.deepStrictEqual(frozen.cells, [0, 0, 0, 0]); assert.throws(() => { frozen.cells[0] = 5; }, TypeError);

  // Encodings
  const cells = Array.from({ length: 2500 }, (_, i) => (i % 97 === 0 ? 2 : 0));
  const enc = encodeCells(cells); assert.deepStrictEqual(decodeCells(enc), cells);
  const packed = rle(enc); assert.strictEqual(unrle(packed), enc); assert.ok(packed.length < enc.length / 5);
  return 'selfTest passed (' + [sa[0].toFixed(6), firstApples.toFixed(6), enc.length + '->' + packed.length + ' chars'].join(', ') + ')';
}
if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) console.log(selfTest());
