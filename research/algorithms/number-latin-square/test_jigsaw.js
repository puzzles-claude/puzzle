'use strict';
const assert = require('assert');
const S = require('./sudoku.js'); const J = require('./jigsaw.js'); const { makeRng } = require('./rng.js');
const now = () => Number(process.hrtime.bigint()) / 1e6;
const rng = makeRng('jigsaw'); const ms = []; let layoutsTried = 0, unsolvableOrCapped = 0;
for (let i = 0; i < 30; i++) {
  const t0 = now();
  for (;;) {
    layoutsTried++;
    const regions = J.randomRegions(9, 3, 3, rng);
    const counts = {}; regions.forEach((r) => { counts[r] = (counts[r] || 0) + 1; }); assert(Object.values(counts).every((x) => x === 9));
    const geo = S.makeGeometry({ size: 9, regions });
    const fill = S.countSolutions(geo, new Array(81).fill(0), { limit: 1, rng, maxNodes: 2000 });
    if (fill.count !== 1) { unsolvableOrCapped++; continue; }
    const puzzle = S.digPuzzle(geo, fill.solution, rng, { symmetry: 'none' });
    assert.strictEqual(S.countSolutions(geo, puzzle).count, 1);
    break;
  }
  ms.push(now() - t0);
}
ms.sort((a, b) => a - b);
console.log(`jigsaw 9x9: median ${ms[15].toFixed(1)}ms max ${ms[29].toFixed(1)}ms | layouts tried ${layoutsTried}, rejected (no fill within cap) ${unsolvableOrCapped}`);
const r = J.randomRegions(9, 3, 3, makeRng('show-jig'));
for (let y = 0; y < 9; y++) console.log('  ' + r.slice(y * 9, y * 9 + 9).join(' '));
