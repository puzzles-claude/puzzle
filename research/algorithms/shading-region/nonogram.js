// nonogram.js - nonogram (black/white "paint by numbers") engine for @puzzle artifacts.
// Plain ES2020, no dependencies, browser-safe (works inline or in a Web Worker).
//
//   cluesFromGrid(grid,w,h)        -> { w, h, rows:[[..]], cols:[[..]] }
//   solveLine(line, clue, ws?)     -> settled copy of the line, or null on contradiction  (exact "Settle")
//   propagate(p, grid, stats?)     -> false on contradiction, else true (grid settled in place)
//   countSolutions(p, {limit,givens}) -> { count (capped at limit), solutions:[...] }
//   grade(p, {givens})             -> { level:'line'|'probe'|'search'|'multiple'|'none', sweeps, probes, ... }
//   sweepDifficulty(p, givens?)    -> Batenburg-Henstra-Kosters-Palenstijn difficulty (alternating sweeps)
//   randomPicture(w,h,rng,opts)    -> Tatham-style smoothed random 0/1 grid
//   generateRandom(w,h,rng,opts)   -> line-solvable (hence unique) random puzzle
//   minimalGivens(pic,w,h,rng)     -> Tatham "patternpicture" repair: pre-filled cells that make a picture line-solvable
//   adaptPicture(pic,w,h,rng,opts) -> Batenburg et al. "Adapt" repair: add black pixels until line-solvable
//   encodeId(p) / decodeId(s)      -> "WxH:cols/rows" text id (Tatham's Pattern game-id layout)
//
// Cell encoding everywhere: 0 = unknown, 1 = filled (black), 2 = empty (white/cross).
// A solved grid / picture is a Uint8Array of 1s and 2s (or 0/1 for pictures where noted).
'use strict';

const UNK = 0, FILL = 1, EMPTY = 2;

// ---------------------------------------------------------------- clues
function lineClue(cells, start, step, n, filledValue = FILL) {
  const out = [];
  let run = 0;
  for (let i = 0; i < n; i++) {
    if (cells[start + i * step] === filledValue) run++;
    else if (run) { out.push(run); run = 0; }
  }
  if (run) out.push(run);
  return out; // [] means an empty line (often printed as "0")
}

// grid: Uint8Array/Array of 1 (filled) and anything else (empty); row-major, length w*h
function cluesFromGrid(grid, w, h, filledValue = FILL) {
  const rows = [], cols = [];
  for (let y = 0; y < h; y++) rows.push(lineClue(grid, y * w, 1, w, filledValue));
  for (let x = 0; x < w; x++) cols.push(lineClue(grid, x, w, h, filledValue));
  return { w, h, rows, cols };
}

const normClue = (c) => (c.length === 1 && c[0] === 0 ? [] : c);

// ---------------------------------------------------------------- line solver
// Exact line solver ("Settle", Batenburg & Kosters): a cell is fixed iff it has the same value in
// every arrangement of the clue that agrees with the known cells. O(n*k) time via forward/backward
// reachability DP plus a difference array, n = line length, k = number of blocks.
//   F[j][i] = cells [0,i) can be explained by the first j blocks (each non-final block owns its
//             trailing separator cell); B[j][i] = cells [i,n) can be explained by blocks j..k-1.
function makeWorkspace(maxN, maxK) {
  const W = maxN + 1;
  return {
    maxN, maxK,
    pe: new Int32Array(W), pf: new Int32Array(W),
    F: new Uint8Array((maxK + 1) * W), B: new Uint8Array((maxK + 1) * W),
    canFill: new Int32Array(W), canEmpty: new Uint8Array(W),
  };
}
let sharedWs = makeWorkspace(64, 33);

function solveLine(line, clueIn, ws) {
  const clue = normClue(clueIn);
  const n = line.length, k = clue.length;
  if (!ws || ws.maxN < n || ws.maxK < k) {
    if (sharedWs.maxN < n || sharedWs.maxK < k) sharedWs = makeWorkspace(Math.max(n, sharedWs.maxN), Math.max(k, sharedWs.maxK));
    ws = sharedWs;
  }
  const W = n + 1;
  const { pe, pf, F, B, canFill, canEmpty } = ws;
  pe[0] = 0; pf[0] = 0;
  for (let i = 0; i < n; i++) {
    pe[i + 1] = pe[i] + (line[i] === EMPTY ? 1 : 0);
    pf[i + 1] = pf[i] + (line[i] === FILL ? 1 : 0);
  }
  // Forward table.
  for (let i = 0; i <= n; i++) F[i] = pf[i] === 0 ? 1 : 0;
  for (let j = 1; j <= k; j++) {
    const L = clue[j - 1], row = j * W, prev = (j - 1) * W;
    F[row] = 0;
    for (let i = 1; i <= n; i++) {
      let v = 0;
      if (F[row + i - 1] && line[i - 1] !== FILL) v = 1;                 // cell i-1 is a free empty
      else {
        const s = i - 1 - L;                                              // block at [s,s+L), separator at i-1
        if (s >= 0 && F[prev + s] && pe[s + L] === pe[s] && line[i - 1] !== FILL) v = 1;
        else if (i === n && n - L >= 0 && F[prev + n - L] && pe[n] === pe[n - L]) v = 1; // block flush to the end
      }
      F[row + i] = v;
    }
  }
  if (!F[k * W + n]) return null;                                         // no arrangement at all
  // Backward table.
  for (let i = 0; i <= n; i++) B[k * W + i] = pf[n] === pf[i] ? 1 : 0;
  for (let j = k - 1; j >= 0; j--) {
    const L = clue[j], row = j * W, next = (j + 1) * W;
    B[row + n] = 0;
    for (let i = n - 1; i >= 0; i--) {
      let v = 0;
      if (line[i] !== FILL && B[row + i + 1]) v = 1;
      else if (i + L <= n && pe[i + L] === pe[i]) {
        if (i + L === n) v = j === k - 1 ? 1 : 0;
        else if (line[i + L] !== FILL && B[next + i + L + 1]) v = 1;
      }
      B[row + i] = v;
    }
  }
  // Mark which values each cell can take.
  canFill.fill(0, 0, n + 1); canEmpty.fill(0, 0, n);
  for (let j = 1; j <= k; j++) {
    const L = clue[j - 1], prev = (j - 1) * W, nextB = j * W;
    for (let s = 0; s + L <= n; s++) {
      if (!F[prev + s] || pe[s + L] !== pe[s]) continue;
      const e = s + L;
      if (e === n) { if (j !== k) continue; }
      else if (line[e] === FILL || !B[nextB + e + 1]) continue;
      canFill[s]++; canFill[e]--;
      if (e < n) canEmpty[e] = 1;
    }
  }
  for (let j = 0; j <= k; j++) {
    const row = j * W;
    for (let c = 0; c < n; c++) if (!canEmpty[c] && line[c] !== FILL && F[row + c] && B[row + c + 1]) canEmpty[c] = 1;
  }
  const out = new Uint8Array(n);
  let run = 0;
  for (let c = 0; c < n; c++) {
    run += canFill[c];
    const f = run > 0, e = canEmpty[c] === 1;
    if (f && e) out[c] = UNK; else if (f) out[c] = FILL; else if (e) out[c] = EMPTY; else return null;
    if (line[c] !== UNK && out[c] !== line[c]) return null;               // cannot happen if the DP is right
  }
  return out;
}

// ---------------------------------------------------------------- grid propagation
function normPuzzle(p) {
  return { w: p.w, h: p.h, rows: p.rows.map(normClue), cols: p.cols.map(normClue) };
}

// Settles lines until a fixpoint. Line ids: 0..h-1 rows, h..h+w-1 columns.
// stats (optional) collects { lineSolves }. Returns false on contradiction.
function propagate(p, grid, stats, initialDirty) {
  const { w, h, rows, cols } = p;
  const nLines = w + h;
  const ws = makeWorkspace(Math.max(w, h), Math.max(w, h) + 1);
  const queued = new Uint8Array(nLines);
  const queue = [];
  if (initialDirty) for (const id of initialDirty) { if (!queued[id]) { queued[id] = 1; queue.push(id); } }
  else for (let id = 0; id < nLines; id++) { queued[id] = 1; queue.push(id); }
  const bufR = new Uint8Array(w), bufC = new Uint8Array(h);
  let qi = 0;
  while (qi < queue.length) {
    const id = queue[qi++]; queued[id] = 0;
    if (qi > 4096) { queue.splice(0, qi); qi = 0; }
    if (stats) stats.lineSolves = (stats.lineSolves || 0) + 1;
    if (id < h) {
      const y = id, base = y * w;
      for (let x = 0; x < w; x++) bufR[x] = grid[base + x];
      const res = solveLine(bufR, rows[y], ws);
      if (!res) return false;
      for (let x = 0; x < w; x++) if (res[x] !== bufR[x]) {
        grid[base + x] = res[x];
        const cid = h + x; if (!queued[cid]) { queued[cid] = 1; queue.push(cid); }
      }
    } else {
      const x = id - h;
      for (let y = 0; y < h; y++) bufC[y] = grid[y * w + x];
      const res = solveLine(bufC, cols[x], ws);
      if (!res) return false;
      for (let y = 0; y < h; y++) if (res[y] !== bufC[y]) {
        grid[y * w + x] = res[y];
        if (!queued[y]) { queued[y] = 1; queue.push(y); }
      }
    }
  }
  return true;
}

const isComplete = (grid) => { for (let i = 0; i < grid.length; i++) if (grid[i] === UNK) return false; return true; };

function startGrid(p, givens) {
  const g = new Uint8Array(p.w * p.h);
  if (givens) for (let i = 0; i < g.length; i++) if (givens[i] === FILL || givens[i] === EMPTY) g[i] = givens[i];
  return g;
}

// Line solving only. Returns { status:'solved'|'stuck'|'contradiction', grid, lineSolves }.
function lineSolve(pIn, givens) {
  const p = normPuzzle(pIn);
  const grid = startGrid(p, givens);
  const stats = { lineSolves: 0 };
  if (!propagate(p, grid, stats)) return { status: 'contradiction', grid, lineSolves: stats.lineSolves };
  return { status: isComplete(grid) ? 'solved' : 'stuck', grid, lineSolves: stats.lineSolves };
}

// Difficulty of Batenburg, Henstra, Kosters & Palenstijn ("Constructing simple nonograms of varying
// difficulty"): alternate full row sweeps and column sweeps from a blank grid, count sweeps until
// solved. Returns Infinity if the puzzle is not line-solvable ("not simple").
function sweepDifficulty(pIn, givens) {
  const p = normPuzzle(pIn);
  const { w, h } = p;
  const grid = startGrid(p, givens);
  const ws = makeWorkspace(Math.max(w, h), Math.max(w, h) + 1);
  const bufR = new Uint8Array(w), bufC = new Uint8Array(h);
  let sweeps = 0, idle = 0;
  while (!isComplete(grid)) {
    let changed = 0;
    if (sweeps % 2 === 0) {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) bufR[x] = grid[y * w + x];
        const r = solveLine(bufR, p.rows[y], ws); if (!r) return Infinity;
        for (let x = 0; x < w; x++) if (r[x] !== bufR[x]) { grid[y * w + x] = r[x]; changed++; }
      }
    } else {
      for (let x = 0; x < w; x++) {
        for (let y = 0; y < h; y++) bufC[y] = grid[y * w + x];
        const r = solveLine(bufC, p.cols[x], ws); if (!r) return Infinity;
        for (let y = 0; y < h; y++) if (r[y] !== bufC[y]) { grid[y * w + x] = r[y]; changed++; }
      }
    }
    sweeps++;
    idle = changed ? 0 : idle + 1;
    if (idle >= 2) return Infinity;
  }
  return sweeps;
}

// ---------------------------------------------------------------- probing (one-cell lookahead)
// For each unknown cell, assume FILL and propagate; on contradiction the cell must be EMPTY (and vice
// versa). Repeats until stuck/solved. This is the classic "probe" step of pbnsolve-style solvers and
// the "single guess" of Batenburg & Kosters' Solver1. Mutates grid. Returns false on contradiction.
function probeSolve(p, grid, stats) {
  const n = grid.length, w = p.w, h = p.h;
  let progress = true;
  while (progress && !isComplete(grid)) {
    progress = false;
    for (let c = 0; c < n; c++) {
      if (grid[c] !== UNK) continue;
      const dirty = [Math.floor(c / w), h + (c % w)];
      for (const v of [FILL, EMPTY]) {
        const g2 = grid.slice(); g2[c] = v;
        if (stats) stats.probes = (stats.probes || 0) + 1;
        if (!propagate(p, g2, null, dirty)) {
          grid[c] = v === FILL ? EMPTY : FILL;
          if (stats) stats.forcedByProbe = (stats.forcedByProbe || 0) + 1;
          if (!propagate(p, grid, stats, dirty)) return false;
          progress = true;
          break;
        }
      }
    }
  }
  return true;
}

// ---------------------------------------------------------------- search / uniqueness
// Depth-first search on top of line propagation, branching on one cell. Counts solutions up to
// `limit` (use 2 for a uniqueness check). Returns { count, solutions, nodes }.
function countSolutions(pIn, opts = {}) {
  const p = normPuzzle(pIn);
  const limit = opts.limit || 2, maxNodes = opts.maxNodes || Infinity;
  const { w, h } = p;
  const solutions = [];
  let nodes = 0, aborted = false;
  function pickCell(grid) {
    // the unknown cell in the line (row or column) with the fewest unknowns
    let best = -1, bestU = Infinity;
    for (let y = 0; y < h; y++) {
      let u = 0, first = -1;
      for (let x = 0; x < w; x++) if (grid[y * w + x] === UNK) { u++; if (first < 0) first = y * w + x; }
      if (u && u < bestU) { bestU = u; best = first; }
    }
    for (let x = 0; x < w; x++) {
      let u = 0, first = -1;
      for (let y = 0; y < h; y++) if (grid[y * w + x] === UNK) { u++; if (first < 0) first = y * w + x; }
      if (u && u < bestU) { bestU = u; best = first; }
    }
    return best;
  }
  function rec(grid, dirty) {
    if (solutions.length >= limit || aborted) return;
    if (++nodes > maxNodes) { aborted = true; return; }
    if (!propagate(p, grid, null, dirty)) return;
    const c = pickCell(grid);
    if (c < 0) { solutions.push(grid); return; }
    const d = [Math.floor(c / w), h + (c % w)];
    const a = grid.slice(); a[c] = FILL; rec(a, d);
    const b = grid; b[c] = EMPTY; rec(b, d);
  }
  rec(startGrid(p, opts.givens), null);
  return { count: solutions.length, solutions, nodes, aborted };
}

// Cells that differ between two solutions: show these to a puzzle author as "ambiguous here".
function diffCells(a, b) { const out = []; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) out.push(i); return out; }

// ---------------------------------------------------------------- grading
// level: 'line'   - solvable one row/column at a time (Batenburg's "simple" class; human-friendly)
//        'probe'  - needs at least one one-cell contradiction ("what if this cell were black?")
//        'search' - unique, but needs deeper reasoning (reject for casual play)
//        'multiple' / 'none'
function grade(pIn, opts = {}) {
  const p = normPuzzle(pIn);
  const grid = startGrid(p, opts.givens);
  const stats = { lineSolves: 0, probes: 0, forcedByProbe: 0 };
  if (!propagate(p, grid, stats)) return { level: 'none', ...stats };
  if (isComplete(grid)) return { level: 'line', sweeps: sweepDifficulty(p, opts.givens), solution: grid, ...stats };
  const unknownAfterLine = grid.reduce((a, v) => a + (v === UNK), 0);
  if (!probeSolve(p, grid, stats)) return { level: 'none', ...stats };
  if (isComplete(grid)) return { level: 'probe', unknownAfterLine, solution: grid, ...stats };
  const r = countSolutions(p, { limit: 2, givens: opts.givens, maxNodes: opts.maxNodes || 200000 });
  if (r.aborted) return { level: 'unknown', unknownAfterLine, ...stats };
  const level = r.count === 1 ? 'search' : r.count === 0 ? 'none' : 'multiple';
  return { level, unknownAfterLine, solution: r.solutions[0], other: r.solutions[1], nodes: r.nodes, ...stats };
}

// ---------------------------------------------------------------- generators
function defaultRng(seed = 0x9e3779b9) {          // mulberry32; pass your own seeded rng for dailies
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { next, int: (n) => Math.floor(next() * n), shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; } };
}

// Tatham's Pattern generator idea (pattern.c, generate()): uniform noise, `smooth` passes of a 3x3
// box blur, then threshold at the quantile that gives the requested density (0.5 = half black).
// Returns Uint8Array of FILL/EMPTY.
function randomPicture(w, h, rng, opts = {}) {
  const density = opts.density ?? 0.5, smooth = opts.smooth ?? 1;
  let f = new Float64Array(w * h);
  for (let i = 0; i < f.length; i++) f[i] = rng.next();
  for (let s = 0; s < smooth; s++) {
    const g = new Float64Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let sum = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const yy = y + dy, xx = x + dx;
        if (yy < 0 || yy >= h || xx < 0 || xx >= w) continue;
        if ((h === 2 && dy) || (w === 2 && dx)) continue;
        sum += f[yy * w + xx]; n++;
      }
      g[y * w + x] = sum / n;
    }
    f = g;
  }
  const sorted = Array.from(f).sort((a, b) => a - b);
  const idx = Math.min(f.length - 1, Math.max(0, Math.round(f.length * (1 - density))));
  const thr = sorted[idx];
  const out = new Uint8Array(w * h);
  for (let i = 0; i < f.length; i++) out[i] = f[i] >= thr ? FILL : EMPTY;
  return out;
}

function hasMonochromeLine(pic, w, h) {
  if (w > 2) for (let y = 0; y < h; y++) { let m = 0; for (let x = 0; x < w; x++) m |= pic[y * w + x] === FILL ? 2 : 1; if (m !== 3) return true; }
  if (h > 2) for (let x = 0; x < w; x++) { let m = 0; for (let y = 0; y < h; y++) m |= pic[y * w + x] === FILL ? 2 : 1; if (m !== 3) return true; }
  return false;
}

// Rejection sampling exactly like Tatham's generate_soluble(): draw pictures until one is solvable
// by line solving alone (which also proves uniqueness). Optional difficulty window on sweeps.
function generateRandom(w, h, rng = defaultRng(), opts = {}) {
  const maxTries = opts.maxTries || 100000;
  for (let t = 1; t <= maxTries; t++) {
    const pic = randomPicture(w, h, rng, opts);
    if (opts.rejectMonochrome !== false && hasMonochromeLine(pic, w, h)) continue;
    const p = cluesFromGrid(pic, w, h);
    const r = lineSolve(p);
    if (r.status !== 'solved') continue;
    if (opts.minSweeps || opts.maxSweeps) {
      const s = sweepDifficulty(p);
      if (s < (opts.minSweeps || 0) || s > (opts.maxSweeps || Infinity)) continue;
    }
    return { puzzle: p, solution: pic, tries: t };
  }
  return null;
}

// Tatham's patternpicture repair: keep a minimal-ish set of pre-filled ("given") cells so a fixed
// picture becomes line-solvable. Start with every cell given, then try removing each (random order).
// Returns { puzzle, givens (Uint8Array: 0 = not given, else the cell value), nGivens }.
function minimalGivens(pic, w, h, rng = defaultRng()) {
  const p = cluesFromGrid(pic, w, h);
  const givens = Uint8Array.from(pic);
  if (lineSolve(p).status === 'solved') return { puzzle: p, givens: new Uint8Array(w * h), nGivens: 0 };
  const order = rng.shuffle(Array.from({ length: w * h }, (_, i) => i));
  for (const i of order) {
    const keep = givens[i]; givens[i] = UNK;
    if (lineSolve(p, givens).status !== 'solved') givens[i] = keep;
  }
  let nGivens = 0; for (const v of givens) if (v) nGivens++;
  return { puzzle: p, givens, nGivens };
}

// Batenburg, Henstra, Kosters & Palenstijn "Generate/Adapt": while the picture is not line-solvable,
// turn black the still-unknown white pixel that leaves the fewest unknowns after line solving
// (ties broken by `weight[i]` = how dark the source image is there, then randomly). Terminates because
// an all-black grid is trivially solvable. Returns { picture, puzzle, changed }.
function adaptPicture(pic0, w, h, rng = defaultRng(), opts = {}) {
  const pic = Uint8Array.from(pic0);
  const weight = opts.weight || null;           // optional Float64Array in [0,1], 1 = dark in source
  let changed = 0;
  for (;;) {
    const p = cluesFromGrid(pic, w, h);
    const r = lineSolve(p);
    if (r.status === 'solved') return { picture: pic, puzzle: p, changed };
    let best = -1, bestScore = Infinity;
    const cand = [];
    for (let i = 0; i < pic.length; i++) if (r.grid[i] === UNK && pic[i] !== FILL) cand.push(i);
    rng.shuffle(cand);
    for (const i of cand.slice(0, opts.maxCandidates || 64)) {
      pic[i] = FILL;
      const u = lineSolve(cluesFromGrid(pic, w, h)).grid.reduce((a, v) => a + (v === UNK), 0);
      pic[i] = EMPTY;
      const score = u - (weight ? 0.5 * weight[i] : 0);
      if (score < bestScore) { bestScore = score; best = i; }
    }
    pic[best] = FILL; changed++;
  }
}

// ---------------------------------------------------------------- ids
// "WxH:c1/c2/.../r1/r2/..." with blocks joined by "." and an empty line written as "0"
// (the same layout as the game ids in Tatham's Pattern, e.g. 4x4:2/1/2/1/1.1/2/1/1).
function encodeId(p) {
  const f = (c) => (c.length ? c.join('.') : '0');
  return `${p.w}x${p.h}:${p.cols.map(f).join('/')}/${p.rows.map(f).join('/')}`;
}
function decodeId(s) {
  const m = /^(\d+)x(\d+):(.*)$/.exec(s.trim());
  if (!m) throw new Error('bad id');
  const w = +m[1], h = +m[2];
  const parts = m[3].split(',')[0].split('/').map((t) => t.split('.').map(Number).filter((v) => v > 0));
  if (parts.length !== w + h) throw new Error('bad clue count');
  return { w, h, cols: parts.slice(0, w), rows: parts.slice(w) };
}

const api = {
  UNK, FILL, EMPTY, lineClue, cluesFromGrid, solveLine, makeWorkspace, propagate, lineSolve,
  sweepDifficulty, probeSolve, countSolutions, diffCells, grade, randomPicture, generateRandom,
  minimalGivens, adaptPicture, encodeId, decodeId, defaultRng, isComplete,
};
if (typeof module !== 'undefined') module.exports = api;
else if (typeof self !== 'undefined') self.Nonogram = api;
