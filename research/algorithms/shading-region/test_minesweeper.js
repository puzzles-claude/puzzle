// test_minesweeper.js - self-tests + measurements for minesweeper.js.  Run: node test_minesweeper.js
'use strict';
const assert = require('assert');
const M = require('./minesweeper.js');
const now = () => Number(process.hrtime.bigint()) / 1e6;
const rng = M.defaultRng(77);

// 1. Soundness: the solver throws if it ever opens a mine or flags a safe cell.
for (let t = 0; t < 3000; t++) {
  const w = 5 + rng.int(26), h = 5 + rng.int(12), geo = M.makeGeometry(w, h);
  const first = rng.int(geo.n);
  const free = geo.n - 1 - geo.nb[first].length;
  const nMines = Math.max(1, Math.floor(free * (0.05 + 0.3 * rng.next())));
  const { mines } = M.randomMines(geo, nMines, first, rng);
  M.solve(geo, mines, first, { level: 3 });
}
console.log('solver soundness: 3000 random boards, no unsound move');

const CONFIGS = [['beginner 9x9/10', 9, 9, 10], ['intermediate 16x16/40', 16, 16, 40], ['expert 30x16/99', 30, 16, 99]];

// 2. Plain rejection sampling: share of random boards (first click opens an area) that are solvable
//    without guessing, per deduction level.
for (const [name, w, h, m] of CONFIGS) {
  const geo = M.makeGeometry(w, h), first = (h >> 1) * w + (w >> 1), samples = 2000;
  const ok = [0, 0, 0];
  for (let s = 0; s < samples; s++) {
    const { mines } = M.randomMines(geo, m, first, rng);
    for (let lv = 1; lv <= 3; lv++) if (M.solve(geo, mines, first, { level: lv }).solved) ok[lv - 1]++;
  }
  console.log(`${name}: random boards solvable w/o guessing - level1 ${(100 * ok[0] / samples).toFixed(1)}%, ` +
    `level2 ${(100 * ok[1] / samples).toFixed(1)}%, level3 ${(100 * ok[2] / samples).toFixed(1)}% (n=${samples})`);
}

// 3. Generator with perturbation: every board verified by an independent solve() run.
for (const [name, w, h, m] of CONFIGS) {
  const geo = M.makeGeometry(w, h), first = (h >> 1) * w + (w >> 1), runs = 200;
  let tot = 0, maxT = 0, pert = 0, restarts = 0;
  const lv = [0, 0, 0, 0];
  for (let r = 0; r < runs; r++) {
    const t = now();
    const g = M.generate(geo, m, first, rng, { level: 3 });
    const dt = now() - t; tot += dt; maxT = Math.max(maxT, dt);
    assert.ok(g, 'generation failed');
    assert.strictEqual(g.mines.reduce((a, b) => a + b, 0), m);
    assert.strictEqual(g.mines[first], 0); for (const j of geo.nb[first]) assert.strictEqual(g.mines[j], 0);
    const chk = M.solve(geo, g.mines, first, { level: 3 });
    assert.ok(chk.solved);
    lv[chk.maxLevel]++; pert += g.perturbations; restarts += g.restarts;
  }
  console.log(`${name}: generate ${(tot / runs).toFixed(1)} ms mean, ${maxT.toFixed(0)} ms max; ` +
    `mean perturbations ${(pert / runs).toFixed(1)}, restarts ${(restarts / runs).toFixed(2)}; hardest rule needed L1/L2/L3 = ${lv.slice(1).join('/')}`);
}

// 4. Density sweep (16x16, level 3, rejection only): where no-guess boards become rare.
{
  const geo = M.makeGeometry(16, 16), first = 8 * 16 + 8, samples = 1000;
  const row = [];
  for (const d of [0.10, 0.12, 0.14, 0.16, 0.18, 0.20, 0.22, 0.25]) {
    const m = Math.round(d * 256); let ok = 0;
    for (let s = 0; s < samples; s++) if (M.solve(geo, M.randomMines(geo, m, first, rng).mines, first, { level: 3 }).solved) ok++;
    row.push(`${m} mines ${(100 * ok / samples).toFixed(1)}%`);
  }
  console.log('16x16 rejection success by mine count:', row.join(', '));
}
// 5. Dense presets (Tatham's Mines offers 9x9/35 and 16x16/99): perturbation still finds no-guess boards.
for (const [w, h, m] of [[9, 9, 35], [16, 16, 99], [30, 16, 170]]) {
  const geo = M.makeGeometry(w, h), first = (h >> 1) * w + (w >> 1), runs = 10;
  let ok = 0, pert = 0; const t = now();
  for (let r = 0; r < runs; r++) {
    const g = M.generate(geo, m, first, rng, { maxRestarts: 300 });
    if (g) { ok++; pert += g.perturbations; assert.ok(M.solve(geo, g.mines, first).solved); }
  }
  console.log(`dense ${w}x${h}/${m}: ${ok}/${runs} generated, ${((now() - t) / runs).toFixed(0)} ms mean, mean perturbations ${(pert / Math.max(ok, 1)).toFixed(1)}`);
}
console.log('all minesweeper tests passed');
