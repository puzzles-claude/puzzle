'use strict';
const assert = require('assert');
const S = require('./sudoku.js'); const X = require('./dlx.js'); const { makeRng } = require('./rng.js');
const now = () => Number(process.hrtime.bigint()) / 1e6;
const geo = S.makeGeometry({ size: 9, boxW: 3, boxH: 3 }); const rng = makeRng('dlx-bench');
const puzzles = []; for (let i = 0; i < 200; i++) puzzles.push(S.generatePuzzle(geo, rng, { symmetry: 'none' }));
let t0 = now(); for (const p of puzzles) { const r = S.countSolutions(geo, p.puzzle); assert.strictEqual(r.count, 1); } const tb = now() - t0;
t0 = now(); for (const p of puzzles) { const r = X.sudokuExactCover(p.puzzle); assert.strictEqual(r.count, 1); assert.strictEqual(r.solution.join(), p.solution.join()); } const td = now() - t0;
// DLX without the matrix build cost: build once per puzzle is included above; measure build alone
t0 = now(); for (let i = 0; i < 200; i++) X.sudokuExactCover(new Array(81).fill(0).map((_, k) => (k < 9 ? k + 1 : 0))); const tbuild = now() - t0;
console.log(`uniqueness check, 200 minimal 9x9 puzzles: bitmask+MRV ${(tb / 200).toFixed(3)} ms/puzzle, DLX (incl. matrix build) ${(td / 200).toFixed(3)} ms/puzzle; DLX on near-empty grid ${(tbuild / 200).toFixed(3)} ms`);
// multiple-solution puzzle
const hard1 = '.....6....59.....82....8....45........3........6..3.54...325..6..................';
const g = Array.from(hard1, (ch) => (ch === '.' ? 0 : +ch));
t0 = now(); const r = X.sudokuExactCover(g); console.log('DLX on Norvig hard1: count>=', r.count, (now() - t0).toFixed(1), 'ms');
