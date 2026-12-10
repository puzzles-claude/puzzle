// node research/algorithms/spatial-tile-physics/test_hex.js
'use strict';
const assert = require('assert');
const H = require('./hex.js');
const { makeRng } = require('./rng.js');
let passed = 0;
const ok = (name) => { passed++; console.log('ok -', name); };
const rng = makeRng('hex');
const rnd = () => [rng.int(21) - 10, rng.int(21) - 10];

{ // distance = BFS steps
  const region = H.hexagonRegion(6), inR = new Set(region.map(H.key));
  const start = [0, 0], dist = new Map([[H.key(start), 0]]), q = [start];
  while (q.length) { const h = q.shift(); for (const n of H.neighbors(h)) if (inR.has(H.key(n)) && !dist.has(H.key(n))) { dist.set(H.key(n), dist.get(H.key(h)) + 1); q.push(n); } }
  for (const h of region) assert.strictEqual(H.distance(start, h), dist.get(H.key(h)));
  ok('axial distance equals BFS step count on a radius-6 hexagon');
}
{ // rotations / reflections
  for (let i = 0; i < 200; i++) {
    const a = rnd(), c = rnd();
    let p = a; for (let k = 0; k < 6; k++) p = H.rotCW(p); assert.deepStrictEqual(p, a);
    assert.deepStrictEqual(H.rotCCW(H.rotCW(a)), a);
    assert.strictEqual(H.len(H.rotCW(a)), H.len(a));
    assert.deepStrictEqual(H.reflectQ(H.reflectQ(a)), a);
    assert.strictEqual(H.distance(H.rotateAbout(a, c, 2), c), H.distance(a, c));
  }
  ok('six 60-degree rotations are the identity; rotation and reflection preserve distance');
}
{ // rings and spirals: 6k hexes on ring k; 1 + 3N(N+1) in a hexagon of radius N
  for (let N = 0; N <= 8; N++) {
    if (N > 0) { const ring = H.ring([2, -1], N); assert.strictEqual(ring.length, 6 * N); assert.ok(ring.every((h) => H.distance(h, [2, -1]) === N)); }
    assert.strictEqual(H.spiral([0, 0], N).length, 1 + 3 * N * (N + 1));
    assert.strictEqual(H.hexagonRegion(N).length, 1 + 3 * N * (N + 1));
  }
  ok('ring k has 6k hexes; a radius-N hexagon has 1+3N(N+1)');
}
{ // pixel round trips for both layouts, including points jittered inside the hex
  for (const layout of ['pointy', 'flat']) for (let i = 0; i < 500; i++) {
    const h = rnd(), size = 10 + rng.int(30), [x, y] = H.toPixel(h, size, layout, [5, 7]);
    const a = rng.next() * 2 * Math.PI, rr = rng.next() * size * 0.8; // inner circle radius is size*sqrt(3)/2 ~ 0.866 size
    assert.deepStrictEqual(H.fromPixel([x + rr * Math.cos(a), y + rr * Math.sin(a)], size, layout, [5, 7]), h);
    assert.strictEqual(H.corners(h, size, layout).length, 6);
  }
  ok('pixel -> hex -> pixel round trip (points within 0.8 size of the centre) for pointy and flat layouts');
}
{ // line drawing: N+1 hexes, consecutive ones adjacent
  for (let i = 0; i < 200; i++) {
    const a = rnd(), b = rnd(), L = H.line(a, b);
    assert.strictEqual(L.length, H.distance(a, b) + 1);
    assert.deepStrictEqual(L[0], a); assert.deepStrictEqual(L[L.length - 1], b);
    for (let j = 1; j < L.length; j++) assert.strictEqual(H.distance(L[j - 1], L[j]), 1);
  }
  ok('hex line drawing: distance+1 hexes, each step adjacent');
}
{ // hex mirror reflection agrees with Euclidean reflection of the pixel direction vectors
  for (const layout of ['pointy']) for (let m = 0; m < 6; m++) for (let d = 0; d < 6; d++) {
    const [vx, vy] = H.toPixel(H.DIRS[d], 1, layout); const ux = vx, uy = -vy; // to y-up
    const th = (Math.PI / 6) * m, c2 = Math.cos(2 * th), s2 = Math.sin(2 * th);
    const rx = c2 * ux + s2 * uy, ry = s2 * ux - c2 * uy; // reflect across the line at angle th
    const [wx, wy] = H.toPixel(H.DIRS[H.hexReflect(d, m)], 1, layout);
    assert.ok(Math.abs(rx - wx) < 1e-9 && Math.abs(ry + wy) < 1e-9, `m=${m} d=${d}`);
  }
  ok('hexReflect(d, m) = (m - d) mod 6 matches Euclidean reflection for all 36 cases');
}
{ // polyhexes: OEIS A000228 = 1, 1, 3, 7, 22, 82, 333
  const want = [1, 1, 3, 7, 22, 82, 333];
  for (let n = 1; n <= 7; n++) assert.strictEqual(H.enumerateFreePolyhexes(n).length, want[n - 1]);
  ok('free polyhex counts n=1..7 match OEIS A000228');
}
{ // exact-cover packing on hexes cross-checked with brute force
  const tetra = H.enumerateFreePolyhexes(4);
  for (let i = 0; i < 40; i++) {
    const k = 2 + rng.int(3), pcs = rng.shuffle(tetra.slice()).slice(0, k), reg = H.rhombusRegion(k, 4);
    assert.strictEqual(H.solveHexPacking(reg, pcs).count, H.bruteHexCount(reg, pcs));
  }
  const all = H.solveHexPacking(H.rhombusRegion(7, 4), tetra);
  console.log(`   7 tetrahexes in a 7x4 rhombus: ${all.count} solutions (raw, counting the 180-degree turn of each), ${all.nodes} nodes`);
  assert.ok(all.count > 0 && all.count % 2 === 0);
  ok('hex DLX packing = brute force on 40 instances');
}
console.log(`all ${passed} hex tests passed`);
