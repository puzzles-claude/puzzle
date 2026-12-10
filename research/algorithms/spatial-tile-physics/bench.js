// node research/algorithms/spatial-tile-physics/bench.js [packing|match3|blockfit|merge|beam|physics|all]
// Reproduces the [M] numbers in ../spatial-tile-physics.md. Seeds are fixed, so counts are exact;
// times depend on the machine (report: Node 22, one cloud x86 core).
'use strict';
const { makeRng } = require('./rng.js');
const which = process.argv[2] || 'all';
const med = (a) => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; };
const pct = (a, q) => { const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * q))]; };
const ms = (t0) => Number(process.hrtime.bigint() - t0) / 1e6;

if (which === 'packing' || which === 'all') {
  const P = require('./polyomino.js');
  console.log('# unique-solution pentomino packings (growBlob compactness 1.0, hints added until unique)');
  for (const k of [3, 4, 5, 6, 7, 8, 9, 10]) {
    const N = k <= 8 ? 100 : 40; let uniq0 = 0, hints = 0; const times = [], sols = [], tiers = [0, 0, 0, 0];
    for (let s = 0; s < N; s++) {
      const t0 = process.hrtime.bigint();
      const pz = P.makeUniquePacking(makeRng(`gen-${k}-${s}-1`), { count: k });
      times.push(ms(t0)); sols.push(pz.rawSolutionsBeforeHints / pz.symmetries);
      if (!pz.hints.length) uniq0++; hints += pz.hints.length;
      const idx = new Map(pz.region.map(([r, c], i) => [r + ',' + c, i]));
      const hp = pz.hints.map((p) => ({ piece: p, cells: pz.solution[p].cellsRC.map(([r, c]) => idx.get(r + ',' + c)) }));
      tiers[P.gradePacking(pz.region, pz.pieces, hp).tier]++;
    }
    console.log(`k=${k} N=${N}: unique without hints ${(100 * uniq0 / N).toFixed(0)}%, mean hints ${(hints / N).toFixed(2)}, median distinct solutions before hints ${med(sols)} (max ${Math.max(...sols)}), tiers 1/2/3 = ${tiers.slice(1).join('/')}, time median ${med(times).toFixed(1)} ms p90 ${pct(times, 0.9).toFixed(1)} max ${Math.max(...times).toFixed(0)}`);
  }
}
if (which === 'match3' || which === 'all') {
  const M = require('./match3.js');
  console.log('# match-3: probability that a fresh no-match board has no move');
  for (const [R, C] of [[6, 6], [8, 8], [9, 9]]) for (const k of [4, 5, 6, 7]) {
    const N = 20000; let none = 0, moves = 0; const t0 = process.hrtime.bigint();
    for (let s = 0; s < N; s++) { const b = M.generateNoMatch(makeRng(`m3-${R}-${k}-${s}`), R, C, k); const mv = M.validMoves(b); if (!mv.length) none++; moves += mv.length; }
    console.log(`${R}x${C} k=${k}: P(no move) ${(100 * none / N).toFixed(2)}%, mean moves ${(moves / N).toFixed(1)}, ${(ms(t0) * 1000 / N).toFixed(1)} us per board`);
  }
  console.log('# match-3: cascades after one random valid move (8x8, seeded refill)');
  for (const k of [4, 5, 6]) {
    const casc = new Array(7).fill(0), T = 5000;
    for (let s = 0; s < T; s++) { const rng = makeRng(`c-${k}-${s}`); const b = M.generatePlayable(rng, 8, 8, k).board; const res = M.playMove(b, rng.pick(M.validMoves(b)), () => rng.int(k)); casc[Math.min(6, res.cascades)]++; }
    console.log(`k=${k}: waves 1,2,3,4,5,6+ = ${casc.slice(1).map((x) => (100 * x / T).toFixed(1) + '%').join(' ')}`);
  }
  console.log('# match-3: dead boards during play (200 games x 200 random moves)');
  for (const [R, k] of [[6, 7], [8, 6], [8, 7]]) {
    let dead = 0, moves = 0; const tries = [];
    for (let g = 0; g < 200; g++) {
      const rng = makeRng(`long-${R}-${k}-${g}`); let b = M.generatePlayable(rng, R, R, k).board;
      for (let m = 0; m < 200; m++) { b = M.playMove(b, rng.pick(M.validMoves(b)), () => rng.int(k)).board; moves++; if (!M.hasMove(b)) { dead++; const rs = M.reshuffle(rng, b); tries.push(rs.tries); b = rs.board; } }
    }
    console.log(`${R}x${R} k=${k}: ${(1000 * dead / moves).toFixed(2)} dead boards per 1000 moves; reshuffle tries median ${med(tries)} max ${Math.max(...tries)}`);
  }
  // finite "clear the board" mode: random stacks (colours x per tiles dropped into random columns),
  // no initial match, at least one move; exact solver up to 8 moves.
  console.log('# match-3 clear-the-board: random generate-and-test (200 boards each, solver depth <= 8)');
  const randomStack = (rng, W, H, colors, per) => {
    for (;;) {
      const tiles = []; for (let c = 0; c < colors; c++) for (let i = 0; i < per; i++) tiles.push(c); rng.shuffle(tiles);
      const heights = new Array(W).fill(0), b = Array.from({ length: H }, () => new Array(W).fill(-1));
      for (const t of tiles) { let col; do { col = rng.int(W); } while (heights[col] >= H); b[H - 1 - heights[col]][col] = t; heights[col]++; }
      if (M.findMatches(b).cells.size === 0 && M.hasMove(b)) return b;
    }
  };
  for (const [W, H, colors, per] of [[5, 6, 3, 6], [5, 6, 4, 6], [6, 7, 4, 6]]) {
    let solvable = 0, aborted = 0; const N = 200, t0 = process.hrtime.bigint();
    for (let s = 0; s < N; s++) { const r = M.solveClear(randomStack(makeRng(`clr-${W}-${colors}-${s}`), W, H, colors, per), 8, 3e5); if (r.aborted) aborted++; if (r.moves > 0) solvable++; }
    console.log(`${W} wide x ${H} high, ${colors} colours x ${per} tiles: solvable in <= 8 moves ${(100 * solvable / N).toFixed(1)}% (aborted ${aborted}), ${(ms(t0) / N).toFixed(1)} ms per board`);
  }
}
if (which === 'blockfit' || which === 'all') {
  const B = require('./blockfit.js');
  console.log('# block-fit: greedy bot game length, random vs fair dealer (100 games each)');
  for (const fair of [false, true]) for (const n of [8, 10]) {
    const turns = []; const t0 = process.hrtime.bigint();
    for (let g = 0; g < 100; g++) turns.push(B.playGame(makeRng(`bf-${n}-${g}`), { rows: n, cols: n, fair, maxTurns: 400 }).turns);
    console.log(`${n}x${n} fair=${fair}: turns median ${med(turns)} p10 ${pct(turns, 0.1)} p90 ${pct(turns, 0.9)}; ${(ms(t0) / 100).toFixed(0)} ms per game`);
  }
}
if (which === 'merge' || which === 'all') {
  const G = require('./merge.js');
  console.log('# slide-and-merge puzzles with walls, no spawns, goal = one tile (BFS)');
  const gen = (rng, R, C, nW, nT, top) => {
    const b = Array.from({ length: R }, () => new Array(C).fill(0)), cells = rng.shuffle([...Array(R * C).keys()]);
    for (let i = 0; i < nW; i++) b[Math.floor(cells[i] / C)][cells[i] % C] = -1;
    let tiers = [top]; while (tiers.length < nT) { tiers.sort((a, b2) => b2 - a); const i = tiers.findIndex((x) => x > 1); if (i < 0) break; const x = tiers.splice(i, 1)[0]; tiers.push(x - 1, x - 1); }
    rng.shuffle(tiers).forEach((t, i) => { const x = cells[nW + i]; b[Math.floor(x / C)][x % C] = t; });
    return b;
  };
  for (const [R, C, W, T] of [[4, 4, 0, 6], [4, 4, 3, 6], [5, 5, 5, 8], [6, 6, 8, 12]]) {
    const N = 200, depth = {}; let solv = 0; const t0 = process.hrtime.bigint();
    for (let s = 0; s < N; s++) { const r = G.solve(gen(makeRng(`mw-${R}-${W}-${T}-${s}`), R, C, W, T, 4), (x) => G.tileCount(x) === 1, 3e5); if (r.moves > 0) { solv++; depth[r.moves] = (depth[r.moves] || 0) + 1; } }
    console.log(`${R}x${C} walls ${W} tiles ${T}: solvable ${(100 * solv / N).toFixed(0)}%, optimal-length histogram ${JSON.stringify(depth)}, ${(ms(t0) / N).toFixed(1)} ms per puzzle`);
  }
}
if (which === 'beam' || which === 'all') {
  const Bm = require('./beam.js');
  console.log('# mirror puzzles: generator outcome (60 seeds each)');
  for (const [mode, W, m, dec] of [['rotate', 6, 3, 3], ['rotate', 7, 4, 4], ['rotate', 8, 6, 6], ['rotate', 10, 8, 8], ['place', 6, 3, 0], ['place', 7, 4, 0], ['place', 8, 5, 0]]) {
    let ok = 0; const walls = [], tg = [], nodes = [], times = [];
    for (let s = 0; s < 60; s++) {
      const t0 = process.hrtime.bigint(); const p = Bm.generate(makeRng(`bm-${mode}-${W}-${m}-${s}`), { W, H: W, mirrors: m, decoys: dec, mode, nodeCap: 3e5, maxTries: 60 }); times.push(ms(t0));
      if (p) { ok++; walls.push(p.walls); tg.push(p.targets); nodes.push(p.nodes); }
    }
    console.log(`${mode} ${W}x${W} mirrors ${m}${mode === 'rotate' ? ' decoys ' + dec : ''}: success ${(100 * ok / 60).toFixed(0)}%, targets median ${med(tg)}, walls median ${med(walls)} max ${Math.max(...walls)}, full-solve nodes median ${med(nodes)}, gen median ${med(times).toFixed(1)} ms max ${Math.max(...times).toFixed(0)} ms`);
  }
}
if (which === 'physics' || which === 'all') {
  let Matter = null; try { Matter = require(process.env.MATTER_JS || 'matter-js'); } catch (e) { /* optional */ }
  if (!Matter) console.log('# physics: skipped (matter-js not installed)');
  else {
    const S = require('./physics_sweep.js');
    console.log('# physics: generate-and-test random drop levels (matter.js ' + Matter.version + ', 191 drops per level at 2px)');
    const actions = []; for (let x = 10; x <= 390; x += 2) actions.push(x);
    const N = 150; let acc = 0, robust = 0; const reasons = {}; const t0 = process.hrtime.bigint();
    for (let s = 0; s < N; s++) {
      const rng = makeRng('lv-' + s);
      const lv = { width: 400, height: 600, cup: { x: 60 + rng.int(280), y: 530, w: 90, h: 70, wall: 30 }, ledges: [], ball: { r: 10, y0: 40, restitution: 0.2 } };
      const n = 2 + rng.int(2); for (let i = 0; i < n; i++) lv.ledges.push({ x: 40 + rng.int(320), y: 150 + rng.int(300), w: 80 + rng.int(160), h: 24, angle: (rng.next() * 2 - 1) * 0.5 });
      const j = S.judge(S.sweep(actions, S.makeMatterSimulator(Matter, lv, { delta: 1000 / 60, maxSteps: 600, dwell: 30 })).results);
      if (!j.ok) { for (const r of j.reasons) { const k = r.split(':')[0]; reasons[k] = (reasons[k] || 0) + 1; } continue; }
      acc++;
      const w = j.intervals.reduce((a, b) => ((b.to - b.from) > (a.to - a.from) ? b : a));
      const inWin = actions.filter((x) => x >= w.from && x <= w.to);
      const s120 = S.makeMatterSimulator(Matter, lv, { delta: 1000 / 120, maxSteps: 1200, dwell: 60 });
      if (inWin.filter((x) => s120(x).success).length / inWin.length >= 0.8) robust++;
    }
    console.log(`${N} random levels: accepted at 60 Hz ${acc} (${(100 * acc / N).toFixed(0)}%), of which robust at 120 Hz ${robust}; rejections ${JSON.stringify(reasons)}; ${(ms(t0) / N).toFixed(0)} ms per level`);
  }
}
