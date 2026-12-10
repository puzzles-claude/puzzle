'use strict';
// Experiment: 9x9 killer with no givens. Cages from cages.js partition (max 4 cells), rejected if a cage repeats a digit.
const S = require('./sudoku.js'); const K = require('./cages.js'); const V = require('./variants.js'); const { makeRng } = require('./rng.js');
const now = () => Number(process.hrtime.bigint()) / 1e6;
const geo = S.makeGeometry({ size: 9, boxW: 3, boxH: 3 }); const rng = makeRng('killer-exp');
let tries = 0, unique = 0, aborted = 0, distinctFail = 0; const t0 = now(); const times = [];
for (let i = 0; i < 40; i++) {
  const t1 = now(); let done = false;
  while (!done) {
    tries++;
    const sol = S.generateSolved(geo, rng);
    const parts = K.partitionCages(9, rng, { maxSize: 4 });
    if (parts.some((cells) => new Set(cells.map((c) => sol[c])).size !== cells.length)) { distinctFail++; continue; }
    const cages = parts.map((cells) => ({ cells, sum: cells.reduce((s, c) => s + sol[c], 0) }));
    const r = S.countSolutions(geo, new Array(81).fill(0), { extra: V.killerConstraint(9, cages), maxNodes: 5000 });
    if (r.aborted) { aborted++; continue; }
    if (r.count === 1) { unique++; done = true; }
  }
  times.push(now() - t1);
}
times.sort((a, b) => a - b);
console.log(`40 unique 9x9 killers: tries ${tries}, repeated-digit rejects ${distinctFail}, capped searches ${aborted}; per puzzle median ${times[20].toFixed(1)}ms max ${times[39].toFixed(1)}ms`);
