// test_pairs.js - checks pairs.js against an independent brute-force counter, then benchmarks the generator.
// Run: node research/algorithms/path-loop-connection-sliding/test_pairs.js
'use strict';
const assert = require('assert');
const { countSolutions, generate, fromText, toText } = require('./pairs.js');
const { makeRng } = require('./rng.js');

// Independent brute force: route colour 1, then colour 2, ... by plain DFS over simple paths.
function bruteCount(puz, fillAll, cap = Infinity) {
  const { w, h, ends } = puz;
  const n = w * h;
  const K = Math.max(...ends);
  const dots = [];
  for (let k = 1; k <= K; k++) dots.push([...ends].map((v, i) => (v === k ? i : -1)).filter((i) => i >= 0));
  const used = new Uint8Array(n);
  for (let i = 0; i < n; i++) if (ends[i]) used[i] = 1;
  const nb = (i) => {
    const r = (i / w) | 0, c = i % w, o = [];
    if (c > 0) o.push(i - 1); if (c < w - 1) o.push(i + 1);
    if (r > 0) o.push(i - w); if (r < h - 1) o.push(i + w);
    return o;
  };
  let count = 0;
  const route = (k) => {
    if (count >= cap) return;
    if (k === K) {
      if (!fillAll || used.every((u) => u)) count++;
      return;
    }
    const [a, b] = dots[k];
    const walk = (cur) => {
      for (const j of nb(cur)) {
        if (j === b) { route(k + 1); continue; }
        if (used[j]) continue;
        used[j] = 1; walk(j); used[j] = 0;
      }
    };
    walk(a);
  };
  route(0);
  return count;
}

// 1. Hand-made cases
{
  // 2x2 with one pair on a diagonal: two routes (via either corner) but fill-all needs both corners -> 0
  const p = fromText(['1.', '.1']);
  assert.strictEqual(countSolutions(p, { fillAll: true, cap: 99 }), 0);
  assert.strictEqual(countSolutions(p, { fillAll: false, cap: 99 }), 2);
  // 1x3 corridor
  assert.strictEqual(countSolutions(fromText(['1.1']), { cap: 99 }), 1);
  // two pairs that must cross -> impossible
  assert.strictEqual(countSolutions(fromText(['1.2', '...', '2.1']), { fillAll: false, cap: 99 }), bruteCount(fromText(['1.2', '...', '2.1']), false));
}

// 2. Random cross-check against brute force on small boards, both rule variants
{
  const rng = makeRng('pairs-crosscheck');
  let checked = 0, nonzero = 0;
  for (let t = 0; t < 600; t++) {
    const w = 3 + rng.int(3), h = 3 + rng.int(2);          // 3..5 x 3..4
    const K = 1 + rng.int(4);
    const cells = rng.shuffle([...Array(w * h).keys()]).slice(0, 2 * K);
    const ends = new Int8Array(w * h);
    cells.forEach((c, i) => { ends[c] = 1 + (i >> 1); });
    const puz = { w, h, ends };
    for (const fillAll of [true, false]) {
      const a = countSolutions(puz, { fillAll, cap: 1e9 });
      const b = bruteCount(puz, fillAll);
      assert.strictEqual(a, b, `mismatch ${fillAll} ${w}x${h}\n${toText(puz)} dp=${a} brute=${b}`);
      checked++; if (a) nonzero++;
    }
  }
  console.log(`cross-check: ${checked} random instances agree with brute force (${nonzero} solvable)`);
}

// 3. Generator: uniqueness, solution extraction, determinism
{
  for (const [w, h] of [[5, 5], [6, 6], [7, 7]]) {
    for (let s = 0; s < 6; s++) {
      const g = generate(w, h, `gen-${w}x${h}-${s}`);
      assert(g, 'generator failed');
      assert.strictEqual(countSolutions(g.puzzle, { cap: 3 }), 1);
      if (w * h <= 36) assert.strictEqual(bruteCount(g.puzzle, true, 3), 1, 'brute force disagrees on uniqueness');
      const { count, solution } = countSolutions(g.puzzle, { wantSolution: true });
      assert.strictEqual(count, 1);
      assert.deepStrictEqual([...solution], [...g.solution], 'extracted solution differs');
    }
  }
  const a = generate(6, 6, 'same-seed'), b = generate(6, 6, 'same-seed');
  assert.deepStrictEqual([...a.puzzle.ends], [...b.puzzle.ends]);
  console.log('generator: unique by DP and by brute force, solution extraction matches, deterministic per seed');
  const ex = generate(7, 7, 'example');
  console.log('example 7x7 puzzle and solution:');
  const p = toText(ex.puzzle).split('\n'), q = toText(ex.puzzle, ex.solution).split('\n');
  for (let i = 0; i < ex.puzzle.h; i++) console.log('  ' + p[i] + '   ' + q[i]);
  console.log('  rating', JSON.stringify(ex.rating));
}

// 4. Benchmark: time per accepted puzzle, attempts, pairs (Node, one core)
function bench(w, h, n, opts = {}) {
  const t0 = process.hrtime.bigint();
  let pairs = 0, covers = 0, counts = 0, splits = 0, fail = 0, worst = 0;
  for (let s = 0; s < n; s++) {
    const t1 = process.hrtime.bigint();
    const g = generate(w, h, `bench-${w}x${h}-${s}-${opts.fillAll}`, opts);
    const dt = Number(process.hrtime.bigint() - t1) / 1e6;
    if (dt > worst) worst = dt;
    if (!g) { fail++; continue; }
    pairs += g.pairs; covers += g.stats.covers; counts += g.stats.counts; splits += g.stats.splits;
  }
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  const ok = n - fail;
  console.log(`${w}x${h} fillAll=${opts.fillAll !== false}: ${(ms / n).toFixed(1)} ms/puzzle (worst ${worst.toFixed(0)} ms), ` +
    `avg pairs ${(pairs / ok).toFixed(1)}, covers/puzzle ${(covers / ok).toFixed(2)}, exact counts/puzzle ${(counts / ok).toFixed(2)}, splits/puzzle ${(splits / ok).toFixed(2)}, failures ${fail}/${n}`);
}
if (process.argv.includes('--bench') || true) {
  for (const sz of [5, 6, 7, 8, 9, 10]) bench(sz, sz, 30);
  bench(12, 12, 10);
  bench(7, 7, 30, { fillAll: false });
  bench(9, 9, 15, { fillAll: false });
}


// 5. Grader: soundness (decided edges agree with the unique solution) and tier distribution
{
  const { grade } = require('./pairs.js');
  for (const sz of [5, 6, 7, 8, 9, 10]) {
    const tiers = [0, 0, 0, 0];
    let trials = 0, ms = 0;
    for (let s = 0; s < 40; s++) {
      const g = generate(sz, sz, `grade-${sz}-${s}`);
      const t0 = process.hrtime.bigint();
      const r = grade(g.puzzle);
      ms += Number(process.hrtime.bigint() - t0) / 1e6;
      assert(r.tier >= 1, 'grader reported a contradiction on a valid puzzle');
      r.edges.forEach(([a, b], e) => {
        if (r.state[e] === 0) return;
        const same = g.solution[a] === g.solution[b];
        assert.strictEqual(r.state[e] === 1, same, 'grader decided an edge wrongly');
      });
      tiers[r.tier]++; trials += r.trials;
    }
    console.log(`grade ${sz}x${sz}: tier1 ${tiers[1]}, tier2 ${tiers[2]}, tier3+ ${tiers[3]} of 40; avg trials ${(trials / 40).toFixed(1)}; avg ${(ms / 40).toFixed(1)} ms`);
  }
  console.log('grader sound on all generated puzzles');
}
console.log('all pairs tests passed');
