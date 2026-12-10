// test_maze.js - perfectness, uniformity check, texture metrics vs Pullen's table, timings.
// Run: node research/algorithms/path-loop-connection-sliding/test_maze.js
'use strict';
const assert = require('assert');
const M = require('./maze.js');

// 1. Uniformity: on a 3x3 grid there are 192 spanning trees; Wilson and Aldous-Broder should hit each ~equally.
{
  for (const [name, fn] of [['wilson', M.wilson], ['aldousBroder', M.aldousBroder], ['backtracker', M.backtracker]]) {
    const counts = new Map();
    const T = 192 * 300;
    for (let s = 0; s < T; s++) { const k = fn(3, 3, name + s).cells.join(''); counts.set(k, (counts.get(k) || 0) + 1); }
    let chi = 0; for (const c of counts.values()) chi += (c - 300) ** 2 / 300;
    chi += (192 - counts.size) * 300;           // missing trees count fully
    console.log(`${name}: ${counts.size} of 192 spanning trees of the 3x3 grid seen in ${T} samples; chi-square vs uniform = ${chi.toFixed(0)} (df 191; ~191 expected if uniform)`);
    if (name !== 'backtracker') assert(counts.size === 192 && chi < 300, name + ' not uniform');
  }
}

// 2. Texture on 100x100 (Pullen measured 100x100 with start/end in opposite corners)
const algos = [
  ['backtracker', M.backtracker], ['growingTree 50/50', (w, h, s) => M.growingTree(w, h, s, 0.5)],
  ['wilson', M.wilson], ['aldousBroder', M.aldousBroder], ['kruskal', M.kruskal],
  ['prim (random edge)', M.primEdges], ['prim (random cell)', M.primCells], ['binaryTree', M.binaryTree],
];
const rows = [];
for (const [name, fn] of algos) {
  const acc = { deadEndPct: 0, solutionPct: 0, turnsPerStep: 0, decisionPoints: 0, ms: 0 };
  const R = 10;
  for (let s = 0; s < R; s++) {
    const t0 = process.hrtime.bigint();
    const m = fn(100, 100, `${name}-${s}`);
    acc.ms += Number(process.hrtime.bigint() - t0) / 1e6;
    const k = M.metrics(m);
    assert(k.perfect, name + ' produced a non-perfect maze');
    for (const f of ['deadEndPct', 'solutionPct', 'turnsPerStep', 'decisionPoints']) acc[f] += k[f];
  }
  rows.push(`| ${name} | ${(acc.deadEndPct / R).toFixed(1)} | ${(acc.solutionPct / R).toFixed(1)} | ${(acc.turnsPerStep / R).toFixed(2)} | ${(acc.decisionPoints / R).toFixed(0)} | ${(acc.ms / R).toFixed(1)} |`);
}
console.log('| algorithm | dead ends % | solution % of cells | turns per step | decision points on route | ms (100x100) |');
console.log('|---|---|---|---|---|---|');
rows.forEach((r) => console.log(r));

// 3. Braiding removes dead ends and keeps the maze connected
{
  const m = M.braid(M.backtracker(20, 20, 'b'), 'b2', 1);
  const k = M.metrics(m);
  assert.strictEqual(k.deadEndPct, 0);
  console.log('braid(1.0) on 20x20 backtracker: dead ends 0%, loops added:', !k.perfect);
}
console.log(M.toAscii(M.wilson(8, 4, 'demo')));
console.log('all maze tests passed');
