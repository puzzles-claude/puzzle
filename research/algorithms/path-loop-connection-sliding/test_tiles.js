// test_tiles.js - checks tiles.js. Run: node research/algorithms/path-loop-connection-sliding/test_tiles.js
'use strict';
const assert = require('assert');
const T = require('./tiles.js');
const { makeRng } = require('./rng.js');

// BFS over the whole state space of small boards: reachable <=> isSolvable; max optimal length
function bfsAll(w, h) {
  const n = w * h;
  const goal = [...Array(n).keys()].map((i) => (i === n - 1 ? 0 : i + 1));
  const key = (b) => b.join(',');
  const dist = new Map([[key(goal), 0]]);
  let frontier = [goal];
  for (let d = 1; frontier.length; d++) {
    const next = [];
    for (const b of frontier) {
      const z = b.indexOf(0), r = (z / w) | 0, c = z % w;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const rr = r + dr, cc = c + dc;
        if (rr < 0 || rr >= h || cc < 0 || cc >= w) continue;
        const nb = b.slice(); nb[z] = nb[rr * w + cc]; nb[rr * w + cc] = 0;
        const k = key(nb);
        if (!dist.has(k)) { dist.set(k, d); next.push(nb); }
      }
    }
    frontier = next;
  }
  return dist;
}
function* perms(a, k = 0) { if (k === a.length) { yield a.slice(); return; } for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; yield* perms(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } }

for (const [w, h] of [[2, 3], [3, 2], [2, 4], [4, 2], [3, 3]]) {
  const t0 = Date.now();
  const dist = bfsAll(w, h);
  let total = 0;
  for (const p of perms([...Array(w * h).keys()])) { total++; assert.strictEqual(dist.has(p.join(',')), T.isSolvable(p, w, h)); }
  let maxD = 0; for (const d of dist.values()) if (d > maxD) maxD = d;
  const atMax = [...dist.values()].filter((d) => d === maxD).length;
  console.log(`${w}x${h}: ${dist.size} of ${total} arrangements reachable (exactly half: ${dist.size * 2 === total}); parity test agrees on all; God's number ${maxD} (${atMax} states) [${Date.now() - t0} ms]`);
  if (w === 3 && h === 3) {
    assert.strictEqual(dist.size, 181440); assert.strictEqual(maxD, 31);
    const rng = makeRng('ida-8');
    const keys = [...dist.keys()];
    for (let s = 0; s < 400; s++) {
      const b = rng.pick(keys).split(',').map(Number);
      assert.strictEqual(T.solveIDA(b, 3, 3).moves, dist.get(b.join(',')), 'IDA* (MD+LC) must be optimal');
      assert.strictEqual(T.solveIDA(b, 3, 3, { useLC: false }).moves, dist.get(b.join(',')), 'IDA* (MD) must be optimal');
    }
    console.log('3x3: IDA* with MD and with MD+LC returns the BFS-optimal length on 400 random states');
  }
}

// 15-puzzle: MD-only and MD+LC agree; node counts and times
{
  const rng = makeRng('ida-15');
  let nodesMD = 0, nodesLC = 0, msLC = 0;
  for (let s = 0; s < 25; s++) {
    // scramble by a 60-step random walk (no immediate undo) so both solvers finish quickly
    const b = [...Array(16).keys()].map((i) => (i === 15 ? 0 : i + 1));
    let z = 15, prev = -1;
    for (let k = 0; k < 60; k++) {
      const opts = [z - 4, z + 4, z % 4 ? z - 1 : -9, z % 4 !== 3 ? z + 1 : -9].filter((q) => q >= 0 && q < 16 && q !== prev);
      const q = rng.pick(opts); b[z] = b[q]; b[q] = 0; prev = z; z = q;
    }
    const a = T.solveIDA(b, 4, 4, { useLC: false });
    const t0 = process.hrtime.bigint();
    const c = T.solveIDA(b, 4, 4);
    msLC += Number(process.hrtime.bigint() - t0) / 1e6;
    assert.strictEqual(a.moves, c.moves);
    nodesMD += a.nodes; nodesLC += c.nodes;
  }
  console.log(`15-puzzle, 25 random-walk scrambles: MD and MD+LC agree; mean nodes MD ${Math.round(nodesMD / 25)}, MD+LC ${Math.round(nodesLC / 25)}; MD+LC mean ${(msLC / 25).toFixed(1)} ms`);
  const res = [];
  for (let s = 0; s < 12; s++) {
    const b = T.randomSolvable(4, 4, 'uniform-' + s);
    assert(T.isSolvable(b, 4, 4));
    const t0 = process.hrtime.bigint();
    const r = T.solveIDA(b, 4, 4);
    res.push([r.moves, r.nodes, Number(process.hrtime.bigint() - t0) / 1e6]);
  }
  res.sort((x, y) => x[2] - y[2]);
  console.log('15-puzzle, 12 uniform random solvable starts (MD+LC IDA*): moves/nodes/ms = ' + res.map(([m, n, t]) => `${m}/${n}/${t.toFixed(0)}`).join('  '));
}
console.log('all tiles tests passed');
