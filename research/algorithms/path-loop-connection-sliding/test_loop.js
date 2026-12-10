// test_loop.js - checks loop.js. Run: node research/algorithms/path-loop-connection-sliding/test_loop.js
'use strict';
const assert = require('assert');
const Lp = require('./loop.js');
const { makeRng } = require('./rng.js');

// 1. Face colouring always yields exactly one closed loop
{
  const rng = makeRng('loops');
  for (let t = 0; t < 300; t++) {
    const w = 3 + rng.int(8), h = 3 + rng.int(8);
    const G = Lp.geometry(w, h);
    const st = Lp.loopFromColouring(G, Lp.randomLoop(w, h, rng));
    // every dot has degree 0 or 2 and the line edges form one cycle
    const deg = G.dotEdges.map((es) => es.filter((e) => st[e] === 1).length);
    assert(deg.every((d) => d === 0 || d === 2));
    const on = [...st.keys()].filter((e) => st[e] === 1);
    const adj = new Map();
    for (const e of on) for (const d of G.edgeDots[e]) (adj.get(d) || adj.set(d, []).get(d)).push(e);
    const seen = new Set([on[0]]), stack = [on[0]];
    while (stack.length) { const e = stack.pop(); for (const d of G.edgeDots[e]) for (const f of adj.get(d)) if (!seen.has(f)) { seen.add(f); stack.push(f); } }
    assert.strictEqual(seen.size, on.length, 'loop must be connected');
  }
  console.log('face colouring: 300 random boards, each gives one simple closed loop');
}
// 2. Generator: graded solution equals the planted loop; exact DFS count confirms uniqueness
for (const [w, h, tier, n] of [[5, 5, 1, 10], [7, 7, 1, 10], [7, 7, 2, 6], [10, 10, 1, 4]]) {
  let ms = 0, given = 0;
  for (let s = 0; s < n; s++) {
    const t0 = Date.now();
    const p = Lp.generate(w, h, `loop-${w}-${tier}-${s}`, { tier });
    ms += Date.now() - t0;
    assert(p, 'generation failed');
    const r = Lp.solveGraded(p.G, p.clues, tier);
    assert(r.solved);
    assert.deepStrictEqual([...r.st].map((v) => v === 1), [...p.solution].map((v) => v === 1), 'deduced loop differs from planted loop');
    if (w * h <= 49) assert.strictEqual(Lp.countSolutions(p.G, p.clues, 2), 1, 'exact count must be 1');
    if (tier === 2) assert(!Lp.solveGraded(p.G, p.clues, 1).solved, 'tier-2 puzzle must not fall to tier 1');
    given += p.given;
  }
  console.log(`${w}x${h} tier ${tier}: ${(ms / n).toFixed(0)} ms/puzzle, clues kept ${(given / n).toFixed(1)} of ${w * h} (${(100 * given / n / (w * h)).toFixed(0)}%)`);
}
const ex = Lp.generate(6, 6, 'example', { tier: 2 });
console.log(Lp.toText({ ...ex, solution: null }));
console.log(Lp.toText(ex));
console.log('all loop tests passed');
