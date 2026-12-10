// minesweeper.js - "no-guess" mine-field generator + deduction solver for @puzzle artifacts.
// Plain ES2020, no dependencies, browser/Worker-safe.  Square grid, 8-neighbourhood.
//
//   makeGeometry(w,h)                         -> { w, h, n, nb: Int32Array[] }
//   solve(geo, mines, first, opts)            -> simulate a perfect-logic player from the first click:
//        { solved, revealed, flagged, used:{basic,subset,global}, maxLevel, stuck:[constraints] }
//   generate(geo, nMines, first, rng, opts)   -> { mines, perturbations, restarts } solvable without guessing
//
// Deduction levels (opts.level): 1 = single-clue rules only ("basic"),
//   2 = + pairwise set/"wing" rule (Tatham mines.c), 3 = + global mine-count rule.
// The idea of generating by "solve, and when stuck perturb the mine layout, then retry" is from
// Simon Tatham's mines.c (minegen + mineperturb); this is an independent, simplified implementation.
'use strict';

function makeGeometry(w, h) {
  const n = w * h, nb = new Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && xx < w && yy >= 0 && yy < h) a.push(yy * w + xx);
    }
    nb[y * w + x] = Int32Array.from(a);
  }
  return { w, h, n, nb };
}

function counts(geo, mines) {
  const c = new Int8Array(geo.n);
  for (let i = 0; i < geo.n; i++) { let k = 0; for (const j of geo.nb[i]) k += mines[j]; c[i] = k; }
  return c;
}

const UNKNOWN = 0, OPEN = 1, FLAG = 2;

function solve(geo, mines, first, opts = {}) {
  const level = opts.level || 3;
  const total = opts.totalMines ?? mines.reduce((a, b) => a + b, 0);
  const num = counts(geo, mines);
  const st = new Uint8Array(geo.n);
  const used = { basic: 0, subset: 0, global: 0 };
  let opened = 0, flagged = 0, maxLevel = 0;
  const safeTotal = geo.n - total;
  const stack = [];
  function open(i) {
    if (st[i] !== UNKNOWN) return;
    if (mines[i]) throw new Error('solver opened a mine: unsound rule');
    stack.push(i);
    while (stack.length) {
      const c = stack.pop();
      if (st[c] !== UNKNOWN) continue;
      st[c] = OPEN; opened++;
      if (num[c] === 0) for (const j of geo.nb[c]) if (st[j] === UNKNOWN) stack.push(j);
    }
  }
  function flag(i) {
    if (st[i] !== UNKNOWN) return;
    if (!mines[i]) throw new Error('solver flagged a safe cell: unsound rule');
    st[i] = FLAG; flagged++;
  }
  // Constraint of an open cell: { cells: unknown neighbours, need: remaining mines among them }.
  function constraintOf(c) {
    const cells = []; let need = num[c];
    for (const j of geo.nb[c]) { if (st[j] === FLAG) need--; else if (st[j] === UNKNOWN) cells.push(j); }
    return { cells, need };
  }
  open(first);
  for (;;) {
    if (opened === safeTotal) break;
    let progress = false;
    // Level 1: single clue.
    const cons = [];
    for (let c = 0; c < geo.n; c++) {
      if (st[c] !== OPEN || num[c] === 0) continue;
      const k = constraintOf(c);
      if (!k.cells.length) continue;
      if (k.need === 0) { for (const j of k.cells) open(j); progress = true; }
      else if (k.need === k.cells.length) { for (const j of k.cells) flag(j); progress = true; }
      else cons.push(k);
    }
    if (progress) { used.basic++; maxLevel = Math.max(maxLevel, 1); continue; }
    // Level 2: pairs of overlapping clues ("wings": A\B and B\A).
    if (level >= 2) {
      const byCell = new Map();
      cons.forEach((k, idx) => { k.set = new Set(k.cells); for (const j of k.cells) { if (!byCell.has(j)) byCell.set(j, []); byCell.get(j).push(idx); } });
      outer: for (let a = 0; a < cons.length; a++) {
        const A = cons[a], seen = new Set();
        for (const j of A.cells) for (const b of byCell.get(j)) {
          if (b === a || seen.has(b)) continue; seen.add(b);
          const B = cons[b];
          const aOnly = A.cells.filter((x) => !B.set.has(x)), bOnly = B.cells.filter((x) => !A.set.has(x));
          // max mines A can put outside B = |aOnly|; if A.need - B.need === |aOnly| then aOnly are mines, bOnly safe
          if (aOnly.length && A.need - B.need === aOnly.length) {
            for (const x of aOnly) flag(x); for (const x of bOnly) open(x); progress = true; break outer;
          }
          if (bOnly.length && A.need - B.need === 0 && aOnly.length === 0) {   // A subset of B with equal need
            for (const x of bOnly) open(x); progress = true; break outer;
          }
        }
      }
      if (progress) { used.subset++; maxLevel = Math.max(maxLevel, 2); continue; }
    }
    // Level 3: global mine count.
    if (level >= 3) {
      const left = total - flagged;
      const unk = []; for (let i = 0; i < geo.n; i++) if (st[i] === UNKNOWN) unk.push(i);
      if (left === 0) { for (const i of unk) open(i); progress = true; }
      else if (left === unk.length) { for (const i of unk) flag(i); progress = true; }
      if (progress) { used.global++; maxLevel = Math.max(maxLevel, 3); continue; }
    }
    return { solved: false, opened, flagged, used, maxLevel, state: st, stuck: cons };
  }
  return { solved: true, opened, flagged, used, maxLevel, state: st, stuck: [] };
}

function defaultRng(seed = 1) {
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { next, int: (n) => Math.floor(next() * n) };
}

// Place nMines uniformly at random, never on the first-click cell or its neighbours (so the first
// click always opens an area).
function randomMines(geo, nMines, first, rng) {
  const banned = new Uint8Array(geo.n); banned[first] = 1; for (const j of geo.nb[first]) banned[j] = 1;
  const pool = []; for (let i = 0; i < geo.n; i++) if (!banned[i]) pool.push(i);
  if (nMines > pool.length) throw new Error('too many mines');
  const mines = new Uint8Array(geo.n);
  for (let k = 0; k < nMines; k++) { const r = k + rng.int(pool.length - k); const t = pool[k]; pool[k] = pool[r]; pool[r] = t; mines[pool[k]] = 1; }
  return { mines, banned };
}

// opts.perturb (default true): when the solver gets stuck, pick one stuck clue's unknown set S and
// either empty it (move its mines to unknown cells far from the opened area) or fill it (pull mines
// in from there), then re-solve from scratch. opts.perturb=false is plain rejection sampling.
function generate(geo, nMines, first, rng = defaultRng(), opts = {}) {
  const level = opts.level || 3, maxPerturb = opts.maxPerturb ?? 4 * Math.max(geo.w, geo.h), maxRestarts = opts.maxRestarts ?? 1000;
  for (let restart = 0; restart < maxRestarts; restart++) {
    const { mines, banned } = randomMines(geo, nMines, first, rng);
    for (let p = 0; p <= maxPerturb; p++) {
      const r = solve(geo, mines, first, { level, totalMines: nMines });
      if (r.solved) return { mines, perturbations: p, restarts: restart, result: r };
      if (opts.perturb === false || !r.stuck.length) break;
      // "far" cells: unknown, not adjacent to any opened cell, not banned
      const st = r.state, far = [];
      for (let i = 0; i < geo.n; i++) {
        if (st[i] !== UNKNOWN || banned[i]) continue;
        let edge = false; for (const j of geo.nb[i]) if (st[j] === OPEN) { edge = true; break; }
        if (!edge) far.push(i);
      }
      const S = r.stuck[rng.int(r.stuck.length)].cells;
      const inS = new Set(S);
      const farFree = far.filter((i) => !mines[i] && !inS.has(i)), farMines = far.filter((i) => mines[i] && !inS.has(i));
      const sMines = S.filter((i) => mines[i]), sFree = S.filter((i) => !mines[i]);
      const canEmpty = sMines.length <= farFree.length, canFill = sFree.length <= farMines.length;
      if (!canEmpty && !canFill) break;                         // give up on this layout
      const doEmpty = canEmpty && (!canFill || rng.next() < 0.5);
      const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rng.int(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
      if (doEmpty) { shuffle(farFree); sMines.forEach((c, k) => { mines[c] = 0; mines[farFree[k]] = 1; }); }
      else { shuffle(farMines); sFree.forEach((c, k) => { mines[c] = 1; mines[farMines[k]] = 0; }); }
    }
  }
  return null;
}

const api = { makeGeometry, counts, solve, generate, randomMines, defaultRng, UNKNOWN, OPEN, FLAG };
if (typeof module !== 'undefined') module.exports = api;
else if (typeof self !== 'undefined') self.Mines = api;
