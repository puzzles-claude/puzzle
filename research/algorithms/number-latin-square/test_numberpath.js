'use strict';
const assert = require('assert');
const P = require('./numberpath.js');
const { makeRng } = require('./rng.js');
const now = () => Number(process.hrtime.bigint()) / 1e6;
for (const [w, h, mode, runs] of [[5, 5, 'orth', 20], [6, 6, 'orth', 20], [7, 7, 'orth', 10], [8, 8, 'orth', 5], [6, 6, 'king', 10], [7, 7, 'king', 5]]) {
  const rng = makeRng(`np-${w}-${mode}`), t = [], clueCounts = [];
  for (let i = 0; i < runs; i++) {
    const t0 = now(); const p = P.generateNumberPath(w, h, rng, { mode }); t.push(now() - t0);
    const g = P.makeGrid(w, h, mode);
    const cellOf = []; p.solution.forEach((v, c) => { cellOf[v] = c; });
    for (let k = 1; k < g.C; k++) assert(g.nb[cellOf[k]].includes(cellOf[k + 1]), 'path not adjacent');   // valid path
    assert.strictEqual(new Set(p.solution).size, g.C);
    assert.strictEqual(P.countPathSolutions(g, p.clues, { maxNodes: 1e8 }).count, 1);                      // unique
    clueCounts.push(p.clues.filter(Boolean).length);
  }
  t.sort((a, b) => a - b); clueCounts.sort((a, b) => a - b);
  console.log(`${w}x${h} ${mode}: median ${t[runs >> 1].toFixed(1)}ms max ${t[runs - 1].toFixed(1)}ms | clues median ${clueCounts[runs >> 1]} of ${w * h}`);
}

// Sampling check (added in verification): on a 3x3 grid all 20 undirected Hamiltonian paths
// (Oberdorf et al. 2006, Fig. 3) should come out about equally often. The uncorrected backbite
// move over-samples paths whose ends sit in the interior roughly 2:1.
{
  const g = P.makeGrid(3, 3, 'orth'), rng = makeRng('np-uniform'), counts = new Map(), T = 20000;
  for (let t = 0; t < T; t++) {
    const p = P.randomHamiltonianPath(g, rng, 60), a = p.join(','), b = p.slice().reverse().join(',');
    const key = a < b ? a : b; counts.set(key, (counts.get(key) || 0) + 1);
  }
  const v = [...counts.values()];
  assert.strictEqual(counts.size, 20, 'all 20 paths reachable');
  assert(Math.max(...v) / Math.min(...v) < 1.25, `path sampling not uniform: ${Math.min(...v)}..${Math.max(...v)}`);
  console.log(`3x3 backbite sampling: 20 paths, counts ${Math.min(...v)}..${Math.max(...v)} (expected ${T / 20} each)`);
}
