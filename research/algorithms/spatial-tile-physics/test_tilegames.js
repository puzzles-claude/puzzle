// node research/algorithms/spatial-tile-physics/test_tilegames.js
// Tests for match3.js, blockfit.js, merge.js and beam.js.
'use strict';
const assert = require('assert');
const M = require('./match3.js');
const B = require('./blockfit.js');
const G = require('./merge.js');
const Bm = require('./beam.js');
const { makeRng } = require('./rng.js');
let passed = 0;
const ok = (name) => { passed++; console.log('ok -', name); };

// ---------- match-3 ----------
{
  for (let s = 0; s < 2000; s++) {
    const rng = makeRng('m' + s), k = 3 + (s % 5);
    const b = M.generateNoMatch(rng, 8, 8, k);
    assert.strictEqual(M.findMatches(b).cells.size, 0);
    assert.ok(b.flat().every((v) => v >= 0 && v < k));
  }
  ok('2000 generated boards (3-7 colours) contain no initial match');
}
{
  // brute-force move finder agrees with validMoves
  for (let s = 0; s < 300; s++) {
    const rng = makeRng('mv' + s), b = M.generateNoMatch(rng, 6, 7, 4 + (s % 3));
    const brute = [];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const r2 = r + dr, c2 = c + dc; if (r2 >= 6 || c2 >= 7) continue;
      const x = M.clone(b); const t = x[r][c]; x[r][c] = x[r2][c2]; x[r2][c2] = t;
      if (M.findMatches(x).cells.size > 0) brute.push([r, c, r2, c2]);
    }
    assert.deepStrictEqual(M.validMoves(b), brute);
  }
  ok('validMoves (local O(1) test per swap) = brute-force full-board scan on 300 boards');
}
{
  const rng = makeRng('dead');
  // a 3x3 board with no possible move, then reshuffle restores a move without creating a match
  const dead = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  assert.strictEqual(M.hasMove(dead), false);
  const big = [[0, 1, 0, 1], [2, 3, 2, 3], [0, 1, 0, 1], [2, 3, 2, 3]];
  assert.strictEqual(M.hasMove(big), false);
  const rs = M.reshuffle(rng, [[0, 1, 0, 1], [2, 0, 2, 1], [0, 1, 0, 1], [2, 0, 2, 1]]);
  assert.ok(rs && M.hasMove(rs.board) && M.findMatches(rs.board).cells.size === 0);
  ok('dead-board detection and match-free reshuffle');
}
{
  // cascades: playMove resolves until stable; with seeded refill the result is replayable
  const run = (seed) => { const rng = makeRng(seed); const b = M.generatePlayable(rng, 8, 8, 5).board; const mv = rng.pick(M.validMoves(b)); return M.playMove(b, mv, () => rng.int(5)); };
  const a = run('replay'), b = run('replay');
  assert.deepStrictEqual(a, b);
  assert.strictEqual(M.findMatches(a.board).cells.size, 0);
  assert.ok(a.cleared >= 3 && a.cascades >= 1);
  ok('cascade resolution ends match-free and is bit-identical on replay with the same seed');
}
{
  // finite puzzle mode: memoised/pruned IDDFS = plain BFS on 150 random small stacked boards
  const E = -1;
  assert.strictEqual(M.solveClear([[E, E, E], [0, 1, 0], [1, 0, 1]], 4).moves, 1); // one swap clears both rows
  const bfs = (b, maxD) => {
    let frontier = [b];
    for (let d = 0; d <= maxD; d++) {
      const next = [];
      for (const x of frontier) {
        if (x.every((row) => row.every((v) => v < 0))) return d;
        for (const m of M.validMoves(x)) next.push(M.playMove(x, m, null).board);
      }
      frontier = next;
    }
    return -1;
  };
  let solvable = 0;
  for (let s = 0; s < 150; s++) {
    const rng = makeRng('clr' + s), W = 3 + (s % 2), H = 4;
    const tiles = rng.shuffle(s % 3 === 0 ? [0, 0, 0, 1, 1, 1, 2, 2, 2] : [0, 0, 0, 1, 1, 1, 0, 0, 0].slice(0, 6 + 3 * (s % 2)));
    const b = Array.from({ length: H }, () => new Array(W).fill(E)), h = new Array(W).fill(0);
    for (const t of tiles) { let c; do { c = rng.int(W); } while (h[c] >= H); b[H - 1 - h[c]][c] = t; h[c]++; }
    if (M.findMatches(b).cells.size) continue;
    const a = M.solveClear(b, 4).moves, e = bfs(b, 4);
    assert.strictEqual(a, e, 'seed ' + s);
    if (a > 0) solvable++;
  }
  ok(`clear-the-board solver = plain BFS on random 3x4 and 4x4 boards (${solvable} solvable)`);
}
// ---------- block fit ----------
{
  const set = B.makePieceSet(false), cols = 8;
  let board = B.newBoard(8);
  // fill row 0 except last two cells, then place a domino there -> one line cleared
  const i5 = set.find((p) => p.ors[0].w === 5 && p.ors[0].h === 1), i3 = set.find((p) => p.ors[0].w === 3 && p.ors[0].h === 1 && p.ors[0].size === 3);
  board = B.place(board, cols, { o: i5.ors[0], r: 0, c: 0 }).board;
  const res = B.place(board, cols, { o: i3.ors[0], r: 0, c: 5 });
  assert.strictEqual(res.lines, 1); assert.strictEqual(res.board[0], 0);
  // column clear
  let b2 = B.newBoard(8); const v4 = set.find((p) => p.ors[0].h === 4 && p.ors[0].w === 1);
  b2 = B.place(b2, cols, { o: v4.ors[0], r: 0, c: 3 }).board; const r2 = B.place(b2, cols, { o: v4.ors[0], r: 4, c: 3 });
  assert.strictEqual(r2.lines, 1); assert.ok(r2.board.every((x) => x === 0));
  ok('row and column clears');
}
{
  // canPlaceAll is exact on tiny boards: compare with brute force over orders on 3x3
  const set = B.makePieceSet(false).filter((p) => p.ors[0].h <= 3 && p.ors[0].w <= 3);
  const rng = makeRng('cpa');
  for (let s = 0; s < 300; s++) {
    let board = B.newBoard(3); for (let r = 0; r < 3; r++) board[r] = rng.int(8) & rng.int(8);
    const triple = [rng.pick(set), rng.pick(set), rng.pick(set)];
    const brute = (b, ps) => ps.length === 0 || ps.some((p, i) => B.placements(b, 3, p).some((pl) => brute(B.place(b, 3, pl).board, ps.filter((_, j) => j !== i))));
    assert.strictEqual(B.canPlaceAll(board, 3, triple), brute(board, triple));
  }
  ok('canPlaceAll agrees with brute force on 300 random 3x3 positions');
}
{
  // fair dealer: every dealt triple is placeable (when it reports fair)
  const rng = makeRng('fair'); const set = B.makePieceSet(false);
  let board = B.newBoard(8);
  for (let t = 0; t < 30; t++) {
    const { triple, unfair } = B.deal(rng, board, 8, set, { fair: true });
    if (unfair) break;
    assert.ok(B.canPlaceAll(board, 8, triple));
    const res = B.botTurn(board, 8, triple); if (!res) break; board = res.board;
  }
  ok('fair dealer only offers triples that fit');
}
// ---------- merge ----------
{
  assert.deepStrictEqual(G.slideLine([1, 1, 1, 1]).line, [2, 2, 0, 0]);
  assert.deepStrictEqual(G.slideLine([1, 1, 2, 0]).line, [2, 2, 0, 0]); // a merged tile does not merge again
  assert.deepStrictEqual(G.slideLine([0, 2, 0, 2]).line, [3, 0, 0, 0]);
  assert.deepStrictEqual(G.slideLine([1, -1, 1, 1]).line, [1, -1, 2, 0]); // walls stop tiles
  assert.strictEqual(G.slideLine([1, 2, 3, 0]).moved, false);
  const b = [[1, 1, 0], [0, 0, 0], [0, 0, 1]];
  assert.deepStrictEqual(G.move(b, 'right').board, [[0, 0, 2], [0, 0, 0], [0, 0, 1]]);
  assert.deepStrictEqual(G.move(b, 'down').board, [[0, 0, 0], [0, 0, 0], [1, 1, 1]]);
  ok('slide-and-merge rules (single merge per tile per move, walls)');
}
{
  const b = [[1, 0, -1], [0, 0, 1], [2, -1, 0]];
  const r = G.solve(b, (x) => G.tileCount(x) === 1);
  assert.strictEqual(r.moves, 3);
  assert.strictEqual(G.solve([[1, 0, -1], [0, -1, 1], [2, 0, 0]], (y) => G.tileCount(y) === 1).moves, -1); // walls make this one impossible
  let x = b; for (const d of r.path) x = G.move(x, d).board;
  assert.strictEqual(G.tileCount(x), 1);
  ok('no-spawn BFS solver returns a replayable shortest path (' + r.moves + ' moves)');
}
// ---------- beam ----------
{
  // '/' turns right->up, '\\' turns right->down
  const g = ['..../', '.....', '\\...T'];
  // source left of row 2 heading right: hits '\' at (2,0) -> goes down -> exits. Lit nothing.
  assert.strictEqual(Bm.trace(g, { r: 2, c: -1, d: 1 }).lit.size, 0);
  // source left of row 0 heading right: hits '/' at (0,4) -> up -> exits
  assert.strictEqual(Bm.trace(g, { r: 0, c: -1, d: 1 }).end, 'exit');
  const g2 = ['.T.', '...', '...'];
  const res = Bm.solve(g2, { r: 2, c: -1, d: 1 }, { mode: 'place', maxMirrors: 1 });
  assert.strictEqual(res.count, 1); assert.deepStrictEqual(res.solutions[0], [{ r: 2, c: 1, ch: '/' }]);
  ok('beam tracing and the placement solver on a hand-made case');
}
{
  for (const mode of ['rotate', 'place']) for (let s = 0; s < 40; s++) {
    const p = Bm.generate(makeRng(mode + s), { W: 7, H: 7, mirrors: 4, decoys: 4, mode, nodeCap: 3e5 });
    if (!p) continue;
    const again = Bm.solve(p.grid, p.src, { mode, maxMirrors: p.mirrors });
    assert.strictEqual(again.count, 1);
    const g = p.grid.map((r) => r.split('').map((ch) => (ch === 'M' ? '\\' : ch)));
    for (const { r, c, ch } of p.solution) g[r][c] = ch;
    const nT = p.grid.join('').split('').filter((ch) => ch === 'T').length;
    assert.strictEqual(Bm.trace(g, p.src).lit.size, nT);
  }
  ok('generated rotate- and place-mode beam puzzles are unique and their solutions light every target');
}
console.log(`all ${passed} tile-game tests passed`);
