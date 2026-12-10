// sat_crosscheck.js - SAT encodings (nonogram, one-star placement) checked against our own solvers.
// Uses logic-solver (npm, MIT, MiniSat compiled to JS by Emscripten). Optional dependency:
//   npm install logic-solver@2.0.1      then   node sat_crosscheck.js
//   or: node sat_crosscheck.js /path/to/node_modules/logic-solver
// In an artifact: import Logic from 'https://cdn.jsdelivr.net/npm/logic-solver@2.0.1/+esm'
'use strict';
let Logic;
try { Logic = require(process.argv[2] || 'logic-solver'); } catch (e) { console.log('logic-solver not installed - skipped'); process.exit(0); }
const assert = require('assert');
const N = require('./nonogram.js');
const S = require('./starbattle.js');
const now = () => Number(process.hrtime.bigint()) / 1e6;

// Count solutions up to `limit` by repeatedly forbidding the last solution (projection on `vars`).
function satCount(solver, vars, limit) {
  const sols = [];
  let sol;
  while (sols.length < limit && (sol = solver.solve())) {
    const bits = vars.map((v) => sol.evaluate(v));
    sols.push(bits);
    solver.forbid(Logic.and(vars.map((v, i) => (bits[i] ? v : Logic.not(v)))));
  }
  return sols;
}

// ---- Nonogram: block-start encoding. s_{line,j,p} = block j of the line starts at p.
// exactly one start per block; order: s_{j,p} -> OR_{q >= p+L_j+1} s_{j+1,q};
// cell is filled <-> OR of starts covering it (done independently for its row and its column).
function nonogramSat(p) {
  const solver = new Logic.Solver();
  const cell = (x, y) => `c${x}_${y}`;
  function addLine(clue, len, cellName, tag) {
    const k = clue.length;
    const starts = [];
    let minStart = 0;
    const minEnd = []; // earliest start of each block
    for (let j = 0; j < k; j++) { minEnd.push(minStart); minStart += clue[j] + 1; }
    let tail = 0; const maxStart = new Array(k);
    for (let j = k - 1; j >= 0; j--) { maxStart[j] = len - tail - clue[j]; tail += clue[j] + 1; }
    for (let j = 0; j < k; j++) {
      const vs = [];
      for (let s = minEnd[j]; s <= maxStart[j]; s++) vs.push(`${tag}b${j}_${s}`);
      starts.push(vs);
      solver.require(Logic.exactlyOne(vs));
    }
    for (let j = 0; j + 1 < k; j++) for (let s = minEnd[j]; s <= maxStart[j]; s++) {
      const later = [];
      for (let q = s + clue[j] + 1; q <= maxStart[j + 1]; q++) if (q >= minEnd[j + 1]) later.push(`${tag}b${j + 1}_${q}`);
      solver.require(Logic.implies(`${tag}b${j}_${s}`, Logic.or(later)));
    }
    for (let i = 0; i < len; i++) {
      const cover = [];
      for (let j = 0; j < k; j++) for (let s = minEnd[j]; s <= maxStart[j]; s++) if (s <= i && i < s + clue[j]) cover.push(`${tag}b${j}_${s}`);
      solver.require(Logic.equiv(cellName(i), Logic.or(cover)));
    }
  }
  for (let y = 0; y < p.h; y++) addLine(p.rows[y], p.w, (i) => cell(i, y), `r${y}_`);
  for (let x = 0; x < p.w; x++) addLine(p.cols[x], p.h, (i) => cell(x, i), `k${x}_`);
  const vars = []; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) vars.push(cell(x, y));
  return { solver, vars };
}

{
  const rng = N.defaultRng(5);
  let agree = 0, tSat = 0, tDfs = 0; const byCount = {};
  for (let t = 0; t < 150; t++) {
    const w = 8 + rng.int(5);
    const pic = Uint8Array.from({ length: w * w }, () => (rng.next() < 0.5 ? N.FILL : N.EMPTY));
    const p = N.cluesFromGrid(pic, w, w);
    let t0 = now();
    const { solver, vars } = nonogramSat(p);
    const sats = satCount(solver, vars, 2);
    tSat += now() - t0; t0 = now();
    const dfs = N.countSolutions(p, { limit: 2 });
    tDfs += now() - t0;
    assert.strictEqual(sats.length, dfs.count);
    byCount[dfs.count] = (byCount[dfs.count] || 0) + 1; agree++;
  }
  console.log(`nonogram SAT vs DFS: ${agree}/150 agree on min(#solutions,2) ${JSON.stringify(byCount)}; ` +
    `mean SAT ${(tSat / 150).toFixed(1)} ms (incl. encoding), mean DFS ${(tDfs / 150).toFixed(2)} ms`);
}

// ---- One-star placement: exactlyOne per row, column, region; no two stars in touching cells.
function starSat(n, regions) {
  const solver = new Logic.Solver();
  const v = (y, x) => `s${y}_${x}`;
  for (let y = 0; y < n; y++) solver.require(Logic.exactlyOne(Array.from({ length: n }, (_, x) => v(y, x))));
  for (let x = 0; x < n; x++) solver.require(Logic.exactlyOne(Array.from({ length: n }, (_, y) => v(y, x))));
  for (let g = 0; g < n; g++) {
    const cells = []; for (let i = 0; i < n * n; i++) if (regions[i] === g) cells.push(v(Math.floor(i / n), i % n));
    solver.require(Logic.exactlyOne(cells));
  }
  for (let y = 0; y + 1 < n; y++) for (let x = 0; x < n; x++) for (const dx of [-1, 1]) {
    if (x + dx >= 0 && x + dx < n) solver.forbid(Logic.and(v(y, x), v(y + 1, x + dx)));  // diagonal touch
  }
  const vars = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) vars.push(v(y, x));
  return { solver, vars };
}
{
  const rng = S.defaultRng(3);
  let tSat = 0, tBt = 0;
  for (let t = 0; t < 200; t++) {
    const n = 6 + rng.int(5);
    const pos = S.randomStars(n, rng); const regions = S.growRegions(n, pos, rng);
    let t0 = now();
    const { solver, vars } = starSat(n, regions);
    const k = satCount(solver, vars, 3).length;
    tSat += now() - t0; t0 = now();
    const b = S.countSolutions(n, regions, 3).count;
    tBt += now() - t0;
    assert.strictEqual(k, b);
  }
  console.log(`star placement SAT vs backtracking: 200/200 agree; mean SAT ${(tSat / 200).toFixed(1)} ms, backtracking ${(tBt / 200).toFixed(2)} ms`);
}
// ---- Hitori with LAZY connectivity cuts (the pattern for every "one connected area" rule:
// Hitori/Heyawake whites, Nurikabe sea, LITS shading). Variables b_i = cell i is black.
// Local rules go in up front; connectivity is added on demand: when a model has white component C
// and another white cell o outside it, the black cells bounding C cannot all stay black while a
// cell c of C and o are both white:   b_c OR b_o OR (OR_{x in boundary(C)} NOT b_x).
function hitoriSatCount(n, nums, limit) {
  const solver = new Logic.Solver();
  const b = (i) => `b${i}`;
  const nbrs = (i) => { const y = Math.floor(i / n), x = i % n, out = []; if (y) out.push(i - n); if (y < n - 1) out.push(i + n); if (x) out.push(i - 1); if (x < n - 1) out.push(i + 1); return out; };
  for (let i = 0; i < n * n; i++) for (const j of nbrs(i)) if (j > i) solver.forbid(Logic.and(b(i), b(j)));
  const lines = [];
  for (let y = 0; y < n; y++) lines.push(Array.from({ length: n }, (_, x) => y * n + x));
  for (let x = 0; x < n; x++) lines.push(Array.from({ length: n }, (_, y) => y * n + x));
  for (const L of lines) for (let a = 0; a < n; a++) for (let c = a + 1; c < n; c++) if (nums[L[a]] === nums[L[c]]) solver.require(Logic.or(b(L[a]), b(L[c])));
  const sols = []; let cuts = 0, sol;
  while (sols.length < limit && (sol = solver.solve())) {
    const black = Array.from({ length: n * n }, (_, i) => sol.evaluate(b(i)));
    const comp = new Int32Array(n * n).fill(-1); let nc = 0;
    for (let s = 0; s < n * n; s++) {
      if (black[s] || comp[s] >= 0) continue;
      const st = [s]; comp[s] = nc;
      while (st.length) { const i = st.pop(); for (const j of nbrs(i)) if (!black[j] && comp[j] < 0) { comp[j] = nc; st.push(j); } }
      nc++;
    }
    if (nc > 1) {
      for (let k = 0; k < nc; k++) {                 // one cut per component
        const C = [], B = new Set(); let o = -1;
        for (let i = 0; i < n * n; i++) { if (comp[i] === k) { C.push(i); for (const j of nbrs(i)) if (black[j]) B.add(j); } else if (!black[i] && o < 0) o = i; }
        solver.require(Logic.or(b(C[0]), b(o), ...Array.from(B, (x) => Logic.not(b(x)))));
        cuts++;
      }
      continue;
    }
    sols.push(black);
    solver.forbid(Logic.and(black.map((v, i) => (v ? b(i) : Logic.not(b(i))))));
  }
  return { count: sols.length, cuts };
}
function hitoriBrute(n, nums, limit) {                   // all non-adjacent black sets, checked directly
  const black = new Uint8Array(n * n); let count = 0;
  const valid = () => {
    for (let y = 0; y < n; y++) { const seen = new Set(); for (let x = 0; x < n; x++) { const i = y * n + x; if (black[i]) continue; if (seen.has(nums[i])) return false; seen.add(nums[i]); } }
    for (let x = 0; x < n; x++) { const seen = new Set(); for (let y = 0; y < n; y++) { const i = y * n + x; if (black[i]) continue; if (seen.has(nums[i])) return false; seen.add(nums[i]); } }
    let start = -1, whites = 0; for (let i = 0; i < n * n; i++) if (!black[i]) { whites++; if (start < 0) start = i; }
    const seen = new Uint8Array(n * n); const st = [start]; seen[start] = 1; let reach = 1;
    while (st.length) { const i = st.pop(), y = Math.floor(i / n), x = i % n;
      for (const j of [y ? i - n : -1, y < n - 1 ? i + n : -1, x ? i - 1 : -1, x < n - 1 ? i + 1 : -1]) if (j >= 0 && !black[j] && !seen[j]) { seen[j] = 1; reach++; st.push(j); } }
    return reach === whites;
  };
  (function rec(i) {
    if (count >= limit) return;
    if (i === n * n) { if (valid()) count++; return; }
    rec(i + 1);
    const y = Math.floor(i / n), x = i % n;
    if ((x && black[i - 1]) || (y && black[i - n])) return;
    black[i] = 1; rec(i + 1); black[i] = 0;
  })(0);
  return count;
}
{
  const rng = N.defaultRng(11), n = 5;
  let agree = 0, cuts = 0; const hist = {};
  for (let t = 0; t < 120; t++) {
    // Tatham-style instance: latin square, random non-adjacent blacks keeping whites connected,
    // then each black cell copies a number that a white cell in its row or column already has.
    const perm = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = rng.int(i + 1); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    const nums = Array.from({ length: n * n }, (_, i) => 1 + perm[(Math.floor(i / n) + (i % n)) % n]);
    const black = new Uint8Array(n * n);
    for (let k = 0; k < 3 * n; k++) {
      const i = rng.int(n * n), y = Math.floor(i / n), x = i % n;
      if (black[i] || (x && black[i - 1]) || (x < n - 1 && black[i + 1]) || (y && black[i - n]) || (y < n - 1 && black[i + n])) continue;
      black[i] = 1;
      let start = -1, whites = 0; for (let q = 0; q < n * n; q++) if (!black[q]) { whites++; if (start < 0) start = q; }
      const seen = new Uint8Array(n * n), st = [start]; seen[start] = 1; let reach = 1;
      while (st.length) { const q = st.pop(), qy = Math.floor(q / n), qx = q % n;
        for (const j of [qy ? q - n : -1, qy < n - 1 ? q + n : -1, qx ? q - 1 : -1, qx < n - 1 ? q + 1 : -1]) if (j >= 0 && !black[j] && !seen[j]) { seen[j] = 1; reach++; st.push(j); } }
      if (reach !== whites) black[i] = 0;
    }
    for (let i = 0; i < n * n; i++) if (black[i]) {
      const y = Math.floor(i / n), x = i % n, pool = [];
      for (let k = 0; k < n; k++) { if (!black[y * n + k]) pool.push(nums[y * n + k]); if (!black[k * n + x]) pool.push(nums[k * n + x]); }
      nums[i] = pool[rng.int(pool.length)];
    }
    const s = hitoriSatCount(n, nums, 3), bf = hitoriBrute(n, nums, 3);
    assert.strictEqual(s.count, bf);
    agree++; cuts += s.cuts; hist[bf] = (hist[bf] || 0) + 1;
  }
  console.log(`hitori SAT + lazy connectivity cuts vs brute force (5x5): ${agree}/120 agree ${JSON.stringify(hist)}; mean cuts ${(cuts / 120).toFixed(1)}`);
}
console.log('sat cross-check passed');
