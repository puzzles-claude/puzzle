// test_starbattle.js - self-tests + measurements for starbattle.js.  Run: node test_starbattle.js
'use strict';
const assert = require('assert');
const S = require('./starbattle.js');
const now = () => Number(process.hrtime.bigint()) / 1e6;
const rng = S.defaultRng(99);

// 1. Exact counter == brute force over all permutations (n = 5, 6), random connected regions.
function bruteCount(n, regions) {
  let count = 0; const perm = [];
  const used = new Uint8Array(n);
  (function rec(r) {
    if (r === n) {
      const reg = new Set(perm.map((x, y) => regions[y * n + x]));
      if (reg.size === n) count++;
      return;
    }
    for (let x = 0; x < n; x++) {
      if (used[x] || (r && Math.abs(perm[r - 1] - x) <= 1)) continue;
      used[x] = 1; perm.push(x); rec(r + 1); perm.pop(); used[x] = 0;
    }
  })(0);
  return count;
}
for (let t = 0; t < 400; t++) {
  const n = 5 + rng.int(2);
  const pos = S.randomStars(n, rng); if (!pos) continue;
  const regions = S.growRegions(n, pos, rng);
  const b = bruteCount(n, regions);
  assert.strictEqual(S.countSolutions(n, regions, 1000).count, b);
}
console.log('countSolutions matches brute force on 400 random region maps (n=5,6)');

// 2. Generator: unique (exact counter), solvable by the technique grader, timing and tier mix.
for (const n of [6, 7, 8, 9, 10]) {
  const runs = n <= 8 ? 60 : 30;
  const tiers = [0, 0, 0, 0, 0, 0]; let tot = 0, maxT = 0, attempts = 0, steps = 0;
  for (let r = 0; r < runs; r++) {
    const t = now();
    const g = S.generate(n, rng);
    const dt = now() - t; tot += dt; maxT = Math.max(maxT, dt);
    assert.ok(g, `generation failed n=${n}`);
    const c = S.countSolutions(n, g.regions, 2);
    assert.strictEqual(c.count, 1);
    assert.deepStrictEqual(Array.from(c.solutions[0]), Array.from(g.solution));
    tiers[g.grade.maxTier]++; attempts += g.attempts; steps += g.repairSteps;
  }
  console.log(`n=${n}: ${(tot / runs).toFixed(1)} ms mean, ${maxT.toFixed(0)} ms max, attempts ${(attempts / runs).toFixed(2)}, ` +
    `repair moves ${(steps / runs).toFixed(1)}; hardest tier T1..T5 = ${tiers.slice(1).join('/')}`);
}

// 3. Plain random regions (no repair): how often is the region map unique at all?
for (const n of [6, 8, 10]) {
  let uniq = 0; const samples = 300;
  for (let s = 0; s < samples; s++) {
    const pos = S.randomStars(n, rng); const regions = S.growRegions(n, pos, rng);
    if (S.countSolutions(n, regions, 2).count === 1) uniq++;
  }
  console.log(`n=${n}: random grown regions already unique in ${(100 * uniq / samples).toFixed(1)}% of ${samples}`);
}
console.log('all star placement tests passed');
