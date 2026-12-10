// toggle.js - "press a cell, it and its neighbours flip" puzzles as linear algebra over GF(2).
// Works for any press pattern (plus-shape, X-shape, knight, random per-cell sets as in Tatham's Flip).
// press vector x (which cells are pressed, each at most once - order never matters),
// light vector b; A x = b over GF(2). Solvable iff b is in the column space of A; all solutions are
// x0 + kernel(A); the minimum-press solution is the lightest vector in that coset.
'use strict';
const { makeRng } = require('./rng.js');

// Bit rows stored as Uint32Array words.
const words = (n) => (n + 31) >>> 5;
const getBit = (row, j) => (row[j >>> 5] >>> (j & 31)) & 1;
const flipBit = (row, j) => { row[j >>> 5] ^= 1 << (j & 31); };
const xorInto = (dst, src) => { for (let k = 0; k < dst.length; k++) dst[k] ^= src[k]; };
const popcount32 = (v) => { v -= (v >>> 1) & 0x55555555; v = (v & 0x33333333) + ((v >>> 2) & 0x33333333); return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; };
const weight = (row) => { let s = 0; for (const v of row) s += popcount32(v); return s; };

// effect[i] = set of cells flipped by pressing cell i
function pattern(w, h, kind = 'plus') {
  const n = w * h, W = words(n);
  const offs = kind === 'plus' ? [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]
    : kind === 'x' ? [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]
    : kind === 'knight' ? [[0, 0], [1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]
    : null;
  if (!offs) throw new Error('unknown pattern');
  const eff = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const row = new Uint32Array(W);
    for (const [dr, dc] of offs) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < h && cc >= 0 && cc < w) flipBit(row, rr * w + cc); }
    eff.push(row);
  }
  return { n, eff };
}

// Gaussian elimination on the augmented system. Matrix M[j][i] = 1 if pressing i flips j.
function analyse(sys) {
  const { n, eff } = sys, W = words(n);
  // rows = equations (one per light), columns = press variables
  const rows = [];
  for (let j = 0; j < n; j++) { const r = new Uint32Array(W); for (let i = 0; i < n; i++) if (getBit(eff[i], j)) flipBit(r, i); rows.push(r); }
  const ops = rows.map((_, j) => { const r = new Uint32Array(W); flipBit(r, j); return r; }); // track row combinations
  const pivotCol = [];
  let rank = 0;
  for (let col = 0; col < n && rank < n; col++) {
    let p = -1;
    for (let r = rank; r < n; r++) if (getBit(rows[r], col)) { p = r; break; }
    if (p < 0) continue;
    [rows[rank], rows[p]] = [rows[p], rows[rank]];
    [ops[rank], ops[p]] = [ops[p], ops[rank]];
    for (let r = 0; r < n; r++) if (r !== rank && getBit(rows[r], col)) { xorInto(rows[r], rows[rank]); xorInto(ops[r], ops[rank]); }
    pivotCol.push(col); rank++;
  }
  // kernel basis: one vector per free column
  const isPivot = new Uint8Array(n); pivotCol.forEach((c) => { isPivot[c] = 1; });
  const kernel = [];
  for (let f = 0; f < n; f++) {
    if (isPivot[f]) continue;
    const v = new Uint32Array(W); flipBit(v, f);
    for (let r = 0; r < rank; r++) if (getBit(rows[r], f)) flipBit(v, pivotCol[r]);
    kernel.push(v);
  }
  // left-kernel rows (ops of zero rows) give the solvability test: b solvable iff b . y = 0 for each
  const checks = ops.slice(rank);
  return { n, rank, pivotCol, rows, ops, kernel, checks };
}

function dot(a, b) { let s = 0; for (let k = 0; k < a.length; k++) s ^= popcount32(a[k] & b[k]) & 1; return s; }

// lights: Uint8Array/array of 0/1 per cell. Returns minimum-press solution (array of cell indices) or null.
function solve(an, lights) {
  const { n, rank, pivotCol, ops, kernel, checks } = an, W = words(n);
  const b = new Uint32Array(W);
  for (let j = 0; j < n; j++) if (lights[j]) flipBit(b, j);
  for (const y of checks) if (dot(y, b)) return null;           // unsolvable
  const x0 = new Uint32Array(W);
  for (let r = 0; r < rank; r++) if (dot(ops[r], b)) flipBit(x0, pivotCol[r]);
  // lightest element of x0 + span(kernel): 2^k candidates (k = 2 for 5x5, 4 for 4x4, 8 for 9x9)
  let best = x0, bestW = weight(x0);
  if (kernel.length > 20) throw new Error('kernel too large to enumerate');
  const cur = x0.slice();
  for (let g = 1; g < 1 << kernel.length; g++) {          // Gray-code walk: one XOR per step
    xorInto(cur, kernel[31 - Math.clz32(g & -g)]);
    const wt = weight(cur);
    if (wt < bestW) { bestW = wt; best = cur.slice(); }
  }
  const presses = [];
  for (let i = 0; i < n; i++) if (getBit(best, i)) presses.push(i);
  return presses;
}

// Uniform random solvable start (Tatham's argument in flip.c: random presses, then apply A).
// Difficulty = minimum number of presses; reject until it lies in [minPresses, maxPresses].
function generate(w, h, seed, { kind = 'plus', minPresses = 1, maxPresses = Infinity } = {}) {
  const rng = makeRng(seed);
  const sys = pattern(w, h, kind), an = analyse(sys);
  for (let tries = 0; tries < 10000; tries++) {
    const lights = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) if (rng.next() < 0.5) for (let j = 0; j < w * h; j++) if (getBit(sys.eff[i], j)) lights[j] ^= 1;
    if (!lights.includes(1)) continue;
    const sol = solve(an, lights);
    if (sol.length >= minPresses && sol.length <= maxPresses) return { lights, minPresses: sol.length, solution: sol, nullity: an.kernel.length };
  }
  return null;
}

if (typeof module !== 'undefined') module.exports = { pattern, analyse, solve, generate, getBit };
