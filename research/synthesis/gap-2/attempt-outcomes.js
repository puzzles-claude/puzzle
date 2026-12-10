// attempt-outcomes.js - what happens to ONE attempt of starbattle.generate (a replica of its loop body),
// per board size, with PZ.rng sfc32; then the same at 8x8 with a wider repair-move pool (moves taken from up
// to 7 or 23 other solutions instead of 1). Explains the attempts/time per lane band in bench-lanes.log.
// Run: node research/synthesis/gap-2/attempt-outcomes.js   (about 5 minutes)
'use strict';
const path = require('path');
const S = require('../../algorithms/shading-region/starbattle.js');
require(path.join(__dirname, '../../../core/src/rng.js'));
const PZ = globalThis.PZ;
const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function connectedWithout(n, r, g, rem) {           // same test as starbattle.js
  const cells = []; for (let i = 0; i < n * n; i++) if (r[i] === g && i !== rem) cells.push(i);
  if (!cells.length) return false;
  const seen = new Set([cells[0]]), st = [cells[0]];
  while (st.length) {
    const i = st.pop(), y = (i / n) | 0, x = i % n;
    for (const [dy, dx] of ORTH) { const yy = y + dy, xx = x + dx, j = yy * n + xx; if (yy >= 0 && yy < n && xx >= 0 && xx < n && j !== rem && r[j] === g && !seen.has(j)) { seen.add(j); st.push(j); } }
  }
  return seen.size === cells.length;
}
// LIM = 2 reproduces generate(): moves from the first other solution only.
function attempt(n, rng, LIM) {
  const pos = S.randomStars(n, rng); if (!pos) return 'no-stars';
  const regions = S.growRegions(n, pos, rng);
  let ok = false;
  for (let steps = 0; steps < 20 * n; steps++) {
    const r = S.countSolutions(n, regions, LIM);
    if (r.count === 1) { ok = true; break; }
    const moves = [], seen = new Set();
    for (const other of r.solutions) {
      if (!other.some((x, y) => x !== pos[y])) continue;
      for (let y = 0; y < n; y++) {
        if (other[y] === pos[y]) continue;
        const c = y * n + other[y], g0 = regions[c];
        for (const [dy, dx] of ORTH) {
          const yy = y + dy, xx = other[y] + dx;
          if (yy < 0 || yy >= n || xx < 0 || xx >= n) continue;
          const g1 = regions[yy * n + xx];
          if (g1 === g0 || seen.has(c * 16 + g1)) continue;
          seen.add(c * 16 + g1);
          if (other.some((ox, oy) => oy !== y && regions[oy * n + ox] === g1) && connectedWithout(n, regions, g0, c)) moves.push([c, g1]);
        }
      }
      if (LIM === 2) break;
    }
    if (!moves.length) break;
    const [c, g1] = moves[rng.int(moves.length)];
    regions[c] = g1;
  }
  if (!ok) return 'repair-failed';
  const h = S.humanSolve(n, regions);
  return h.solved ? 'T' + h.maxTier : 'beyond-T5';
}
const run = (n, LIM, N, label) => {
  const k = {}, rng = PZ.rng.create(`lantern:g1:attempts:${n}:${LIM}`), t0 = Date.now();
  for (let i = 0; i < N; i++) { const o = attempt(n, rng, LIM); k[o] = (k[o] || 0) + 1; }
  const ms = (Date.now() - t0) / N, rate = (t) => (k[t] || 0) / N;
  console.log(`${label} ${n}x${n} (${N} attempts): ` + Object.keys(k).sort().map((a) => `${a} ${(100 * k[a] / N).toFixed(1)}%`).join(', ') +
    ` | ${ms.toFixed(2)} ms/attempt | expected attempts for T1-T2 ${(1 / (rate('T1') + rate('T2'))).toFixed(0)}, T3 ${(1 / rate('T3')).toFixed(0)}, T4 ${(1 / rate('T4')).toFixed(0)}, T5 ${(1 / rate('T5')).toFixed(0)}`);
};
for (const n of [6, 7, 8]) run(n, 2, 4000, 'generate() as is');
for (const LIM of [8, 24]) run(8, LIM, 3000, `move pool from ${LIM - 1} other solutions`);
