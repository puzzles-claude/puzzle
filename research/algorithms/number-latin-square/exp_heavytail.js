'use strict';
// Heavy-tail experiment: Norvig-style random puzzles (>=17 givens, >=8 distinct digits, not checked for uniqueness).
const S = require('./sudoku.js'); const { makeRng } = require('./rng.js');
const geo = S.makeGeometry({ size: 9, boxW: 3, boxH: 3 }); const rng = makeRng('heavy');
function randomPuzzle() {
  for (;;) {
    const cand = new Int32Array(81).fill(511), placed = new Uint8Array(81), g = new Array(81).fill(0);
    let ok = true;
    for (const c of rng.shuffle([...Array(81).keys()])) {
      const bits = []; for (let m = cand[c]; m; m &= m - 1) bits.push(m & -m);
      if (!bits.length) { ok = false; break; }
      const b = rng.pick(bits); g[c] = S.bitIndex(b) + 1; cand[c] = b;
      if (!S.propagate(geo, cand, placed)) { ok = false; break; }
      const givens = g.filter(Boolean);
      if (givens.length >= 17 && new Set(givens).size >= 8) return g;
    }
    if (!ok) continue;
  }
}
const puzzles = []; for (let i = 0; i < 3000; i++) puzzles.push(randomPuzzle());
for (const unitBranching of [false, true]) {
  const nodes = []; let capped = 0, multi = 0, none = 0;
  for (const p of puzzles) { const r = S.countSolutions(geo, p, { unitBranching, maxNodes: 200000 }); nodes.push(r.nodes); if (r.aborted) capped++; else if (r.count > 1) multi++; else if (r.count === 0) none++; }
  nodes.sort((a, b) => a - b);
  const q = (x) => nodes[Math.floor(x * (nodes.length - 1))];
  console.log(`unitBranching=${unitBranching}: nodes median ${q(0.5)} p99 ${q(0.99)} p99.9 ${q(0.999)} max ${q(1)} | capped(>200k) ${capped} | multi ${multi} | none ${none} of ${puzzles.length}`);
}
