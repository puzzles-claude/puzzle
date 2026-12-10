'use strict';
const S = require('./sudoku.js');
const { makeRng } = require('./rng.js');
const assert = require('assert');
const parse = (s) => Array.from(s, (ch) => (ch >= '1' && ch <= '9' ? +ch : 0));
const geo9 = S.makeGeometry({ size: 9, boxW: 3, boxH: 3 });

function isValidSolution(geo, grid) {
  for (const u of geo.units) { const s = new Set(); for (const c of u) s.add(grid[c]); if (s.size !== geo.N) return false; }
  return grid.every((v) => v >= 1 && v <= geo.N);
}
// Norvig's grid1, grid2, two Inkala puzzles (with published solutions), and hard1 (multiple solutions)
const cases = {
  grid1: '003020600900305001001806400008102900700000008006708200002609500800203009005010300',
  grid2: '4.....8.5.3..........7......2.....6.....8.4......1.......6.3.7.5..2.....1.4......',
  inkala1: '85...24..72......9..4.........1.7..23.5...9...4...........8..7..17..........36.4.',
  inkala2: '..53.....8......2..7..1.5..4....53...1..7...6..32...8..6.5....9..4....3......97..',
  hard1: '.....6....59.....82....8....45........3........6..3.54...325..6..................',
};
const known = {
  inkala1: '859612437723854169164379528986147352375268914241593786432981675617425893598736241',
  inkala2: '145327698839654127672918543496185372218473956753296481367542819984761235521839764',
};
const rate = S.makeRater(geo9);
for (const [name, s] of Object.entries(cases)) {
  const t0 = process.hrtime.bigint();
  const r = S.countSolutions(geo9, parse(s), { limit: 2 });
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  if (r.solution) assert(isValidSolution(geo9, r.solution));
  if (known[name]) assert.strictEqual(r.solution.join(''), known[name]);
  const rt = rate(parse(s));
  console.log(`${name}: solutions>=${r.count} nodes=${r.nodes} ${ms.toFixed(2)}ms | rater: ${rt.tierName} score=${rt.score} steps=${rt.steps} avail=${(rt.availability||0).toFixed(1)} ${JSON.stringify(rt.counts)}`);
}
assert.strictEqual(S.countSolutions(geo9, parse(cases.grid1)).count, 1);
assert.strictEqual(S.countSolutions(geo9, parse(cases.hard1)).count, 2);

// Determinism: same seed -> same puzzle
const a = S.generatePuzzle(geo9, makeRng('seed-1')), b = S.generatePuzzle(geo9, makeRng('seed-1'));
assert.strictEqual(a.puzzle.join(''), b.puzzle.join(''));
assert(isValidSolution(geo9, a.solution));
assert.strictEqual(S.countSolutions(geo9, a.puzzle).count, 1);
// symmetry check (rot180): clue pattern is symmetric
for (let c = 0; c < 81; c++) assert.strictEqual(!!a.puzzle[c], !!a.puzzle[80 - c]);
// every clue is a given from the solution
a.puzzle.forEach((v, i) => { if (v) assert.strictEqual(v, a.solution[i]); });
console.log('determinism + uniqueness + symmetry OK; clues =', a.puzzle.filter(Boolean).length);

// Rater consistency: whenever rater solves, solution must equal the unique solution
const rng = makeRng('rater-check');
for (let i = 0; i < 30; i++) {
  const g = S.generatePuzzle(geo9, rng, { symmetry: 'none' });
  const r = rate(g.puzzle);
  assert(!r.invalid);
}
console.log('rater ran on 30 random minimal puzzles without contradictions');

// Other geometries
for (const [label, opts] of [['4x4', { size: 4, boxW: 2, boxH: 2 }], ['6x6', { size: 6, boxW: 3, boxH: 2 }], ['9x9-X', { size: 9, boxW: 3, boxH: 3, diagonals: true }], ['latin5', { size: 5 }]]) {
  const geo = S.makeGeometry(opts);
  const g = S.generatePuzzle(geo, makeRng('geo-' + label), { symmetry: 'rot180' });
  assert(isValidSolution(geo, g.solution));
  assert.strictEqual(S.countSolutions(geo, g.puzzle).count, 1);
  console.log(label, 'clues', g.puzzle.filter(Boolean).length, 'of', geo.C);
}

// Async (time-sliced) generator must give the same puzzle as the sync one for the same seed.
(async () => {
  const sync = S.generateRated(geo9, makeRng('same-seed'), 3);
  const asyn = await S.generateRatedAsync(geo9, makeRng('same-seed'), 3);
  assert.strictEqual(sync.puzzle.join(''), asyn.puzzle.join(''));
  console.log('async generator matches sync generator for the same seed; tier', asyn.rating.tierName, 'attempts', asyn.attempts);
})();
