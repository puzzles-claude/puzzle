'use strict';
const assert = require('assert');
const S = require('./sudoku.js');
const V = require('./variants.js');
const { makeRng } = require('./rng.js');
const now = () => Number(process.hrtime.bigint()) / 1e6;
function check(label, runs, gen, verify) {
  const t = []; for (let i = 0; i < runs; i++) { const t0 = now(); const p = gen(); t.push(now() - t0); verify(p); }
  t.sort((a, b) => a - b); console.log(label.padEnd(26), `median ${t[runs >> 1].toFixed(1)}ms max ${t[runs - 1].toFixed(1)}ms`);
}
for (const n of [4, 5, 6, 7]) {
  const rng = makeRng('ineq' + n), geo = S.makeGeometry({ size: n });
  let ineq = 0, giv = 0, runs = n < 7 ? 20 : 8;
  check(`inequality ${n}x${n}`, runs, () => V.generateInequality(n, rng), (p) => {
    for (const [a, b] of p.inequalities) assert(p.solution[a] > p.solution[b]);
    p.givens.forEach((v, c) => { if (v) assert.strictEqual(v, p.solution[c]); });
    const r = S.countSolutions(geo, p.givens, { extra: V.inequalityConstraint(p.inequalities), maxNodes: 1e8 });
    assert.strictEqual(r.count, 1); assert.strictEqual(r.solution.join(), p.solution.join());
    ineq += p.inequalities.length; giv += p.givens.filter(Boolean).length;
  });
  console.log(`   avg signs ${(ineq / runs).toFixed(1)}, avg givens ${(giv / runs).toFixed(1)}`);
}
for (const n of [4, 5, 6]) {
  const rng = makeRng('sky' + n), geo = S.makeGeometry({ size: n }); let giv = 0, cl = 0, runs = n < 6 ? 15 : 6;
  check(`skyscraper ${n}x${n}`, runs, () => V.generateSkyscraper(n, rng), (p) => {
    const r = S.countSolutions(geo, p.givens, { extra: V.skyscraperConstraint(n, p.clues), maxNodes: 1e8 });
    assert.strictEqual(r.count, 1); assert.strictEqual(r.solution.join(), p.solution.join());
    giv += p.givens.filter(Boolean).length; cl += Object.values(p.clues).flat().filter(Boolean).length;
  });
  console.log(`   avg edge clues ${(cl / runs).toFixed(1)} of ${4 * n}, avg givens ${(giv / runs).toFixed(1)}`);
}
// Thermo + killer hooks: plug into a 9x9 sudoku and verify a known solution satisfies them and stays consistent.
const geo9 = S.makeGeometry({ size: 9, boxW: 3, boxH: 3 });
const rng = makeRng('hooks'); const sol = S.generateSolved(geo9, rng);
// build a thermometer along row 0 from the cell with smallest value rightwards while increasing
const thermo = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort((a, b) => sol[a] - sol[b]).slice(0, 5); // increasing by construction
const cages = [{ cells: [9, 10, 18], sum: sol[9] + sol[10] + sol[18] }];
const extra = V.combine(V.inequalityConstraint(V.thermoPairs(thermo)), V.killerConstraint(9, cages));
const puzzle = sol.map((v, c) => (c % 3 === 0 ? v : 0));
const r = S.countSolutions(geo9, puzzle, { extra, limit: 1 });
assert.strictEqual(r.count, 1);
const bad = V.killerConstraint(9, [{ cells: [9, 10, 18], sum: cages[0].sum + 1 }]);
assert.strictEqual(S.countSolutions(geo9, puzzle, { extra: V.combine(bad), limit: 1, maxNodes: 1e6 }).count, 0);
const badThermo = V.inequalityConstraint(V.thermoPairs(thermo.slice().reverse()));
assert.strictEqual(S.countSolutions(geo9, puzzle, { extra: badThermo, limit: 1, maxNodes: 1e6 }).count, 0);
console.log('thermo/killer hooks: planted solution accepted, contradicting clues rejected; thermo length', thermo.length);
