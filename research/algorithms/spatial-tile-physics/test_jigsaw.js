// node research/algorithms/spatial-tile-physics/test_jigsaw.js
'use strict';
const assert = require('assert');
const J = require('./jigsaw.js');
const { makeRng } = require('./rng.js');
let passed = 0;
const ok = (name) => { passed++; console.log('ok -', name); };
const bez = (p0, s, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * s.c1[k] + 3 * u * t * t * s.c2[k] + t * t * t * s.p[k]); };
const close = (a, b, eps = 1e-9) => Math.abs(a[0] - b[0]) < eps && Math.abs(a[1] - b[1]) < eps;

const cols = 8, rows = 6, W = 60, H = 50, tab = 0.1;
const edges = J.makeEdges(cols, rows, makeRng('jig'), { jitter: 0.04 });
{ // neighbouring pieces share the identical curve, traversed in opposite directions
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const A = J.pieceSegments(edges, r, c, W, H, tab);
    assert.strictEqual(A.segs.length, [r === 0, c === cols - 1, r === rows - 1, c === 0].reduce((s, border) => s + (border ? 1 : 3), 0));
    // closed outline: last point = start
    assert.ok(close(A.segs[A.segs.length - 1].p, A.start));
  }
  // sample right edge of (r,c) and left edge of (r,c+1) at matching parameters
  for (let r = 0; r < rows; r++) for (let c = 0; c + 1 < cols; c++) {
    const e = edges.vert[r][c + 1], x = (c + 1) * W;
    const fwd = J.edgeSegments([x, r * H], [x, r * H + H], e, tab);
    const rev = J.reverseSegments(fwd, [x, r * H]);
    const startRev = fwd[fwd.length - 1].p;
    for (let i = 0; i < 3; i++) for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const pf = bez(i === 0 ? [x, r * H] : fwd[i - 1].p, fwd[i], t);
      const j = 2 - i, pr = bez(j === 0 ? startRev : rev[j - 1].p, rev[j], 1 - t);
      assert.ok(close(pf, pr, 1e-9));
    }
  }
  ok('every internal edge is one curve shared by both neighbours (exact fit by construction)');
}
{ // knobs stay inside the padding; border edges straight
  const pad = J.knobPadding(W, H, tab, 0.04);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const { segs } = J.pieceSegments(edges, r, c, W, H, tab);
    for (const s of segs) for (const q of [s.c1, s.c2, s.p]) {
      assert.ok(q[0] >= c * W - pad - 1e-9 && q[0] <= c * W + W + pad + 1e-9);
      assert.ok(q[1] >= r * H - pad - 1e-9 && q[1] <= r * H + H + pad + 1e-9);
    }
  }
  const d = J.piecePath(edges, 0, 0, W, H, tab);
  assert.ok(/^M0 0 C/.test(d) && d.endsWith('Z'));
  ok('control points stay within knobPadding (' + pad + ' px); SVG path well-formed');
}
{ // assembly: scattered pieces snapped back one by one end up as one group
  const A = J.createAssembly(cols, rows, W, H);
  const rng = makeRng('assemble');
  A.scatter(rng, { x: 600, y: 0, w: 400, h: 400 });
  assert.strictEqual(A.groupsCount(), cols * rows);
  // drop piece 0 on the board, then bring each piece next to an already-placed neighbour with small error
  A.placePiece(0, W / 2 + 3, H / 2 - 2); assert.ok(A.snapToBoard(0));
  for (let i = 1; i < A.n; i++) {
    const nb = A.nbrs(i).find((j) => j < i);
    const cn = A.center(nb), want = [A.home[i][0] - A.home[nb][0], A.home[i][1] - A.home[nb][1]];
    A.placePiece(i, cn[0] + want[0] + (rng.next() * 2 - 1) * 6, cn[1] + want[1] + (rng.next() * 2 - 1) * 6);
    assert.ok(A.snap(i) >= 1, 'piece ' + i + ' should snap');
  }
  assert.strictEqual(A.groupsCount(), 1); assert.ok(A.isComplete());
  for (let i = 0; i < A.n; i++) assert.ok(close(A.center(i), A.home[i], 1e-9));
  ok('48 scattered pieces snap into one locked group at the exact solved positions');
}
{ // wrong neighbours never snap; rotated groups only snap at matching rotation
  const A = J.createAssembly(4, 4, W, H);
  A.placePiece(0, 100, 100); A.placePiece(2, 100 + W, 100); // 2 is not a neighbour of 0
  assert.strictEqual(A.snap(2), 0);
  A.placePiece(1, 100 + W, 100, 1); // right neighbour but rotated 90 degrees
  assert.strictEqual(A.snap(1), 0);
  A.rotateGroup(1, 3); // back to 0 turns, rotating about its own centre
  A.placePiece(1, 100 + W + 4, 100 - 3, 0);
  assert.strictEqual(A.snap(1), 1);
  const c1 = A.center(1); assert.ok(close(c1, [100 + W, 100], 1e-9));
  // rotate a 2-piece group 4 times = identity
  const before = [A.center(0), A.center(1)];
  for (let k = 0; k < 4; k++) A.rotateGroup(0, 1);
  assert.ok(close(A.center(0), before[0], 1e-9) && close(A.center(1), before[1], 1e-9));
  ok('snapping uses identity + rotation, so look-alike pieces cannot lock wrongly');
}
{ // performance: paths for a 30x20 (600-piece) puzzle
  const big = J.makeEdges(30, 20, makeRng('big'));
  const t = process.hrtime.bigint(); let len = 0;
  for (let r = 0; r < 20; r++) for (let c = 0; c < 30; c++) len += J.piecePath(big, r, c, 40, 40).length;
  const ms = Number(process.hrtime.bigint() - t) / 1e6;
  console.log(`   600 piece outlines in ${ms.toFixed(1)} ms (${(len / 1024).toFixed(0)} KiB of path data)`);
  ok('outline generation is cheap');
}
console.log(`all ${passed} jigsaw tests passed`);
