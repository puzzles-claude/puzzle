'use strict';
const assert = require('assert');
const S = require('./sudoku.js');
const K = require('./cages.js');
const { makeRng } = require('./rng.js');
const now = () => Number(process.hrtime.bigint()) / 1e6;
// Correctness: generated puzzle's solution satisfies every cage; uniqueness re-verified independently.
for (const n of [4, 5, 6, 7]) {
  const rng = makeRng('cages-' + n), times = [], att = []; let ng = 0, runs = n <= 6 ? 40 : 15;
  for (let i = 0; i < runs; i++) {
    const t0 = now(); const p = K.generateCageLatin(n, rng); times.push(now() - t0);
    assert(p, 'generation failed');
    att.push(p.attempts); if (p.noGuess) ng++;
    for (const cg of p.cages) assert.strictEqual(K.evalOp(cg.op, cg.cells.map((c) => p.solution[c])), cg.target);
    const geo = S.makeGeometry({ size: n });
    const r = S.countSolutions(geo, new Array(n * n).fill(0), { limit: 2, extra: K.makeCageConstraint(n, p.cages), maxNodes: 1e7 });
    assert.strictEqual(r.count, 1); assert.strictEqual(r.solution.join(), p.solution.join());
  }
  times.sort((a, b) => a - b); att.sort((a, b) => a - b);
  console.log(`${n}x${n}: median ${times[runs >> 1].toFixed(1)}ms max ${times[runs - 1].toFixed(1)}ms | attempts median ${att[runs >> 1]} max ${att[runs - 1]} | solvable without guessing ${ng}/${runs}`);
}
const rng = makeRng('show');
const p = K.generateCageLatin(5, rng);
console.log('example 5x5 cages:', p.cages.map((c) => `${c.target}${c.op === '=' ? '' : c.op}[${c.cells}]`).join(' '));
// Kakuro facts
const T = K.sumCombos(9);
const show = (m) => [...Array(9).keys()].filter((d) => m & (1 << d)).map((d) => d + 1).join('');
console.log('30 in 7:', T.get('7:30').map(show), '| 3 in 2:', T.get('2:3').map(show), '| 4 in 2:', T.get('2:4').map(show));
let uniq = 0, total = 0; for (const [k, v] of T) { if (+k.split(':')[0] >= 2) { total++; if (v.length === 1) uniq++; } }
console.log(`(length>=2, sum) pairs: ${total}; with exactly one digit set: ${uniq}`);
