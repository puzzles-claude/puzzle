// test_slide.js - validates slide.js against Michael Fogleman's published database rows, then benchmarks.
// Run: node research/algorithms/path-loop-connection-sliding/test_slide.js
'use strict';
const assert = require('assert');
const S = require('./slide.js');

// Rows copied from https://www.michaelfogleman.com/rush/ ("moves board clusterSize"); 'x' = wall.
const DB = [
  [60, 'IBBxooIooLDDJAALooJoKEEMFFKooMGGHHHM', 2332],
  [58, 'BBoKMxDDDKMoIAALooIoJLEEooJFFNoGGoxN', 9192],
  [55, 'ooBBMxDDDKMoAAJKoNooJEENIFFLooIGGLox', 9712],
  [54, 'BBBKCCDDoKoLIAAKoLIoJEEMFFJooMooxoHH', 1845],
  [51, 'GBBoLoGHIoLMGHIAAMCCCKoMooJKDDEEJFFo', 4780],
  [50, 'BBIooMGHIoLMGHAALNGCCKoNooJKDDooJEEx', 14385],
];
for (const [moves, text, size] of DB) {
  const b = S.parse(text);
  const t0 = process.hrtime.bigint();
  const r = S.solve(b);
  const tSolve = Number(process.hrtime.bigint() - t0) / 1e6;
  assert.strictEqual(r.moves, moves, `${text}: expected ${moves}, got ${r.moves}`);
  const t1 = process.hrtime.bigint();
  const a = S.analyzeCluster(b);
  const tClu = Number(process.hrtime.bigint() - t1) / 1e6;
  assert.strictEqual(a.size, size, `${text}: cluster ${a.size} != ${size}`);
  assert.strictEqual(a.maxDist, moves, 'database entries are the hardest state of their cluster');
  // replay the returned solution move by move
  const pos = b.pieces.map((p) => p.pos);
  for (const [ch, d] of r.solution) pos[b.pieces.findIndex((p) => p.ch === ch)] += d;
  assert.strictEqual(pos[0] + b.pieces[0].len, b.w, 'replayed solution must end with A at the exit');
  console.log(`${text}: ${r.moves} moves (BFS ${tSolve.toFixed(1)} ms, explored ${r.explored}), cluster ${a.size} states (${tClu.toFixed(1)} ms)`);
}
// The 51-move board as printed on the page with '.' for empty
assert.strictEqual(S.solve(S.parse('GBB.L.GHI.LMGHIAAMCCCK.M..JKDDEEJFF.')).moves, 51);

// Generator benchmark: best puzzle found in a fixed time budget
for (const budgetMs of [200, 1000, 3000]) {
  const res = [];
  for (let s = 0; s < 5; s++) res.push(S.generate(`slide-${budgetMs}-${s}`, { budgetMs, pieces: 11 }));
  for (const g of res) {
    const r = S.solve(S.parse(g.board));
    assert.strictEqual(r.moves, g.moves);
    assert.strictEqual(S.analyzeCluster(S.parse(g.board)).maxDist, g.moves);
  }
  console.log(`budget ${budgetMs} ms: best moves per run = ${res.map((g) => g.moves).join(', ')}; boards tried per run ~${Math.round(res.reduce((a, g) => a + g.tried, 0) / res.length)}; pieces ${res.map((g) => g.pieces).join(',')}`);
}
console.log('example:', JSON.stringify(S.generate('example', { budgetMs: 1000 })));
console.log('all slide tests passed');
