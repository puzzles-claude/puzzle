'use strict';
// Soundness check: no technique may ever eliminate the true digit of a cell.
const S = require('./sudoku.js');
const { makeRng } = require('./rng.js');
const geo = S.makeGeometry({ size: 9, boxW: 3, boxH: 3 });
const rate = S.makeRater(geo);
const rng = makeRng('soundness');
const tally = {}; let checked = 0;
for (let i = 0; i < 300; i++) {
  const { puzzle, solution } = S.generatePuzzle(geo, rng, { symmetry: i % 2 ? 'none' : 'rot180' });
  const r = rate(puzzle);
  if (r.invalid) throw new Error('rater hit a contradiction');
  for (let c = 0; c < 81; c++) {
    if (r.grid[c]) { if (r.grid[c] !== solution[c]) throw new Error('wrong placement'); }
    else if (!(r.cand[c] & (1 << (solution[c] - 1)))) throw new Error('unsound elimination');
  }
  tally[r.tierName] = (tally[r.tierName] || 0) + 1; checked++;
}
console.log('sound on', checked, 'uniqueness-only minimal puzzles; tier distribution:', tally);
