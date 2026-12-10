// node research/algorithms/spatial-tile-physics/test_polyomino.js
'use strict';
const assert = require('assert');
const { createDLX } = require('./dlx.js');
const P = require('./polyomino.js');
const { makeRng } = require('./rng.js');
let passed = 0;
const ok = (name) => { passed++; console.log('ok -', name); };

// 1. Knuth's example matrix (3): columns A..G, unique cover = rows 1, 4, 5 (1-based) -> 0, 3, 4.
{
  const rows = [[2, 4, 5], [0, 3, 6], [1, 2, 5], [0, 3], [1, 6], [3, 4, 6]];
  const r = createDLX(7, 0, rows).solve({});
  assert.strictEqual(r.count, 1);
  assert.deepStrictEqual(r.first.slice().sort(), [0, 3, 4]);
  ok('DLX finds the unique cover of Knuth\'s example matrix');
}
// 2. Secondary columns: may be covered at most once.
{
  // primary 0,1 ; secondary 2. rows: {0,2} {1,2} {0} {1}. Covers: {0,2}+{1}, {0}+{1,2}, {0}+{1}  ({0,2}+{1,2} clash on 2)
  const r = createDLX(2, 1, [[0, 2], [1, 2], [0], [1]]).solve({});
  assert.strictEqual(r.count, 3);
  ok('secondary columns are covered at most once (3 covers)');
}
// 3. Givens via select(), and conflicting givens rejected.
{
  const rows = [[0, 2], [1, 2], [0], [1]];
  const d = createDLX(2, 1, rows); assert.ok(d.select([0])); assert.strictEqual(d.solve({}).count, 1);
  const d2 = createDLX(2, 1, rows); assert.strictEqual(d2.select([0, 1]), false);
  ok('select() pre-places givens and rejects conflicting ones');
}
// 4. Polyomino enumeration matches OEIS A000105 (free polyominoes): 1 1 2 5 12 35 108 369.
{
  const want = [1, 1, 2, 5, 12, 35, 108, 369];
  for (let n = 1; n <= 8; n++) assert.strictEqual(P.enumerateFree(n).length, want[n - 1], 'n=' + n);
  ok('free polyomino counts n=1..8 match OEIS A000105');
}
// 5. 12 free / 18 one-sided / 63 fixed pentominoes.
{
  const set = P.pentominoSet();
  assert.strictEqual(set.length, 12);
  assert.strictEqual(set.reduce((s, p) => s + P.orientations(p.cells, true).length, 0), 63);
  // one-sided count = number of distinct shapes up to rotation only = 18
  const oneSided = new Set();
  for (const p of set) for (const o of P.orientations(p.cells, true)) {
    let best = null; for (let k = 0; k < 4; k++) { const s = P.normalize(o.cells.map((x) => P.transform(x, k))).map((x) => x.join(',')).join(' '); if (best === null || s < best) best = s; }
    oneSided.add(best);
  }
  assert.strictEqual(oneSided.size, 18);
  ok('pentominoes: 12 free, 18 one-sided, 63 fixed');
}
// 6. Classic pentomino packings (Haselgrove 1960 / Knuth 2000 / Scott 1958).
{
  const set = P.pentominoSet();
  const cases = [[3, 20, 2], [4, 15, 368], [5, 12, 1010], [6, 10, 2339]];
  for (const [h, w, want] of cases) {
    const t = Date.now(); const r = P.countDistinct(P.rectRegion(h, w), set);
    assert.strictEqual(r.count, want, `${h}x${w}`);
    console.log(`   ${h}x${w}: ${r.count} distinct solutions, ${r.subproblems} subproblems, ${r.nodes} nodes, ${r.updates} updates, ${Date.now() - t} ms`);
  }
  const scott = P.countDistinct(P.rectRegion(8, 8, [[3, 3], [3, 4], [4, 3], [4, 4]]), set);
  assert.strictEqual(scott.count, 65);
  ok('6x10=2339, 5x12=1010, 4x15=368, 3x20=2, 8x8 minus centre 2x2 = 65');
}
// 7. Raw count = distinct x |symmetry group| (no pentomino solution is self-symmetric).
{
  const set = P.pentominoSet();
  const raw = P.solvePacking(P.rectRegion(4, 15), set, { keep: false });
  assert.strictEqual(raw.count, 368 * 4);
  ok('4x15 raw count 1472 = 368 x 4');
}
// 8. DLX agrees with an independent first-empty-cell backtracker on 80 random small instances.
{
  const rng = makeRng('xcheck');
  for (let i = 0; i < 80; i++) {
    const k = 3 + rng.int(3);
    const pcs = P.pentominoSet(rng.shuffle(Object.keys(P.PENTOMINOES).slice()).slice(0, k));
    const region = i % 2 ? P.rectRegion(5, k) : P.growBlob(makeRng('blob' + i), pcs).region;
    assert.strictEqual(P.solvePacking(region, pcs, { keep: false }).count, P.bruteCount(region, pcs));
  }
  ok('DLX counts = brute-force counts on 80 instances');
}
// 9. Unique-solution generator: verified unique (up to region symmetry) and planted solution valid.
{
  for (let s = 0; s < 40; s++) {
    const rng = makeRng('uniq' + s);
    const pz = P.makeUniquePacking(rng, { count: 4 + (s % 4) });
    const idx = new Map(pz.region.map(([r, c], i) => [r + ',' + c, i]));
    const model = P.buildPlacements(pz.region, pz.pieces);
    const hintRows = pz.hints.map((p) => model.placements.findIndex((pl) => P.placementKey(pl) === P.placementKey({ piece: p, cells: pz.solution[p].cellsRC.map(([r, c]) => idx.get(r + ',' + c)) })));
    const res = P.solvePacking(pz.region, pz.pieces, { hintRows });
    assert.strictEqual(res.count, pz.symmetries, 'seed ' + s);
    const covered = new Set(pz.solution.flatMap((x) => x.cellsRC.map(([r, c]) => r + ',' + c)));
    assert.strictEqual(covered.size, pz.region.length);
  }
  ok('40 generated packings are unique (with their hints) and the planted solution tiles the region');
}
// 10. The logic grader is sound: it never "solves" a puzzle that has two or more solutions.
{
  let multi = 0;
  for (let s = 0; s < 60; s++) {
    const rng = makeRng('multi' + s);
    const pcs = P.pentominoSet(rng.shuffle(Object.keys(P.PENTOMINOES).slice()).slice(0, 5));
    const { region } = P.growBlob(rng, pcs, 2.0);
    if (P.regionSymmetries(region).length > 1) continue;
    const n = P.solvePacking(region, pcs, { limit: 2, keep: false }).count;
    if (n < 2) continue;
    multi++;
    assert.strictEqual(P.logicSolve(region, pcs, { prune: true }).solved, false);
  }
  assert.ok(multi > 10);
  ok(`logic grader never completes a multi-solution puzzle (${multi} checked)`);
}
// 11. Demo: first 6x10 solution as ASCII.
{
  const set = P.pentominoSet(), region = P.rectRegion(6, 10);
  const r = P.solvePacking(region, set, { limit: 1, rng: makeRng('demo') });
  const g = Array.from({ length: 6 }, () => new Array(10).fill('?'));
  for (const pl of r.solutions[0]) for (const i of pl.cells) { const [y, x] = region[i]; g[y][x] = set[pl.piece].name; }
  console.log(g.map((row) => '   ' + row.join('')).join('\n'));
  assert.ok(g.every((row) => row.every((ch) => ch !== '?')));
  ok('random first solution of 6x10 found in ' + r.nodes + ' search nodes');
}
console.log(`all ${passed} polyomino/DLX tests passed`);
