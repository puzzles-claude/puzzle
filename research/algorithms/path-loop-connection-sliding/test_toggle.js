// test_toggle.js - checks toggle.js (GF(2) lights puzzles).
// Run: node research/algorithms/path-loop-connection-sliding/test_toggle.js
'use strict';
const assert = require('assert');
const T = require('./toggle.js');

// 1. Kernel dimension vs OEIS A075462 (number of solutions of the all-ones n x n plus-pattern problem = 2^nullity)
const A075462 = [1, 1, 1, 16, 4, 1, 1, 1, 256, 1, 64, 1, 1, 16, 1, 256, 4, 1, 65536];
A075462.forEach((a, k) => {
  const n = k + 1;
  const an = T.analyse(T.pattern(n, n));
  assert.strictEqual(2 ** an.kernel.length, a, `n=${n}`);
  const all = new Uint8Array(n * n).fill(1);
  if (n <= 12) assert(T.solve(an, all), 'all-on must be solvable (Sutner)');
});
console.log('nullity matches OEIS A075462 for n = 1..19; all-lights-on solvable for n <= 12');

// 2. Exhaustive BFS cross-check: minimum presses = BFS distance in the press graph (3x3, 4x4, 4x5, and x-pattern 4x4)
for (const [w, h, kind] of [[3, 3, 'plus'], [4, 4, 'plus'], [4, 5, 'plus'], [4, 4, 'x']]) {
  const sys = T.pattern(w, h, kind), an = T.analyse(sys), n = w * h;
  const effInt = sys.eff.map((row) => row[0]);             // n <= 32 fits one word
  const dist = new Int8Array(1 << n).fill(-1);
  dist[0] = 0; let frontier = [0];
  while (frontier.length) {
    const next = [];
    for (const s of frontier) for (const e of effInt) { const t = (s ^ e) >>> 0; if (dist[t] < 0) { dist[t] = dist[s] + 1; next.push(t); } }
    frontier = next;
  }
  let solvable = 0, maxD = 0;
  for (let s = 0; s < 1 << n; s++) {
    const lights = new Uint8Array(n); for (let j = 0; j < n; j++) lights[j] = (s >>> j) & 1;
    const sol = T.solve(an, lights);
    if (dist[s] < 0) { assert.strictEqual(sol, null); continue; }
    solvable++; if (dist[s] > maxD) maxD = dist[s];
    assert.strictEqual(sol.length, dist[s], 'min presses must equal BFS distance');
    let v = s; for (const i of sol) v ^= effInt[i]; assert.strictEqual(v >>> 0, 0, 'solution must clear the board');
  }
  console.log(`${w}x${h} ${kind}: ${solvable} of ${2 ** n} states solvable (nullity ${an.kernel.length}), hardest needs ${maxD} presses - solver agrees with BFS on every state`);
}

// 3. 5x5 plus pattern: distribution of minimum presses over all 2^23 solvable states
{
  const sys = T.pattern(5, 5), an = T.analyse(sys);
  const effInt = sys.eff.map((r) => r[0]);
  const ker = an.kernel.map((r) => r[0]);
  assert.strictEqual(ker.length, 2);
  const coset = [0, ker[0], ker[1], ker[0] ^ ker[1]];
  const pc = (v) => { v -= (v >>> 1) & 0x55555555; v = (v & 0x33333333) + ((v >>> 2) & 0x33333333); return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; };
  const hist = new Array(26).fill(0);
  const t0 = Date.now();
  for (let x = 0; x < 1 << 25; x++) {
    // count each coset once: only at its numerically smallest member
    let minMember = x, minW = 99;
    for (const k of coset) { const y = x ^ k; if (y < minMember) minMember = y; const wt = pc(y); if (wt < minW) minW = wt; }
    if (minMember === x) hist[minW]++;
  }
  const total = hist.reduce((a, b) => a + b, 0);
  assert.strictEqual(total, 2 ** 23);
  const maxP = hist.findLastIndex((v) => v > 0);
  assert.strictEqual(maxP, 15);
  console.log(`5x5: ${total} solvable states; hardest needs ${maxP} presses (${hist[15]} such states); distribution 0..15 = ${hist.slice(0, 16).join(',')} [${Date.now() - t0} ms]`);
}

// 4. Generator
{
  const g = T.generate(5, 5, 'toggle-demo', { minPresses: 8, maxPresses: 10 });
  assert(g && g.minPresses >= 8 && g.minPresses <= 10);
  const t0 = process.hrtime.bigint();
  for (let s = 0; s < 200; s++) T.generate(7, 7, 'bench' + s);
  console.log(`generate+solve 7x7: ${(Number(process.hrtime.bigint() - t0) / 1e6 / 200).toFixed(2)} ms each`);
}
console.log('all toggle tests passed');
