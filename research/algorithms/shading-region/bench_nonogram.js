// bench_nonogram.js - reproduces the [M] nonogram numbers in shading-region-logic.md.
// Run: node bench_nonogram.js            (about 1-3 minutes on a cloud x86 core; phones are slower)
'use strict';
const N = require('./nonogram.js');
const { FILL, EMPTY } = N;
const now = () => Number(process.hrtime.bigint()) / 1e6;
const rng = N.defaultRng(2026);

// 1. Raw line-solver speed.
for (const n of [10, 15, 20, 30]) {
  const lines = [];
  for (let i = 0; i < 2000; i++) {
    const full = Array.from({ length: n }, () => (rng.next() < 0.5 ? FILL : EMPTY));
    const clue = N.lineClue(full, 0, 1, n);
    const line = Uint8Array.from(full, (v) => (rng.next() < 0.3 ? v : 0));
    lines.push([line, clue]);
  }
  const ws = N.makeWorkspace(n, n);
  let reps = 0; const t = now();
  while (now() - t < 300) { for (const [l, c] of lines) N.solveLine(l, c, ws); reps += lines.length; }
  console.log(`line solve n=${n}: ${(1000 * (now() - t) / reps).toFixed(2)} us/line`);
}

// 2. Fraction of uniformly random pictures that are line-solvable ("simple"), vs. published counts.
for (const [w, samples] of [[5, 200000], [6, 200000], [8, 50000], [10, 20000]]) {
  let simple = 0, unique = 0, multi = 0;
  for (let s = 0; s < samples; s++) {
    const pic = Uint8Array.from({ length: w * w }, () => (rng.next() < 0.5 ? FILL : EMPTY));
    if (N.lineSolve(N.cluesFromGrid(pic, w, w)).status === 'solved') simple++;
  }
  const pr = simple / samples, se = Math.sqrt(pr * (1 - pr) / samples);
  console.log(`${w}x${w} uniform random: line-solvable ${(100 * pr).toFixed(2)}% +/- ${(196 * se).toFixed(2)} (95% CI), n=${samples}`);
}

// 3. Uniqueness classes of random 10x10 / 15x15 pictures (uniform 50%): line / probe / search / multiple.
for (const [w, samples] of [[10, 400], [15, 200]]) {
  const cnt = {}; let tMax = 0, tSum = 0;
  for (let s = 0; s < samples; s++) {
    const pic = Uint8Array.from({ length: w * w }, () => (rng.next() < 0.5 ? FILL : EMPTY));
    const t = now();
    const g = N.grade(N.cluesFromGrid(pic, w, w), { maxNodes: 200000 });
    const dt = now() - t; tSum += dt; tMax = Math.max(tMax, dt);
    cnt[g.level] = (cnt[g.level] || 0) + 1;
  }
  console.log(`${w}x${w} uniform random grading:`, JSON.stringify(cnt), `mean ${(tSum / samples).toFixed(1)} ms, max ${tMax.toFixed(0)} ms`);
}

// 4. Generator: Tatham-style (1 blur pass, 50% black, no monochrome lines) vs. unsmoothed noise.
//    Acceptance = share of drawn pictures that pass (no monochrome line AND line-solvable).
for (const smooth of [1, 0]) {
  for (const w of [10, 15, 20, 25, 30]) {
    const samples = w <= 20 ? 3000 : 600;
    let ok = 0; const sweeps = [];
    for (let s = 0; s < samples; s++) {
      const pic = N.randomPicture(w, w, rng, { smooth });
      if (N.lineSolve(N.cluesFromGrid(pic, w, w)).status !== 'solved') continue;
      ok++;
      if (sweeps.length < 200) sweeps.push(N.sweepDifficulty(N.cluesFromGrid(pic, w, w)));
    }
    const mono = (pic) => {
      for (let y = 0; y < w; y++) { let m = 0; for (let x = 0; x < w; x++) m |= pic[y * w + x] === FILL ? 2 : 1; if (m !== 3) return true; }
      for (let x = 0; x < w; x++) { let m = 0; for (let y = 0; y < w; y++) m |= pic[y * w + x] === FILL ? 2 : 1; if (m !== 3) return true; }
      return false;
    };
    let okNoMono = 0; const t = now();
    for (let s = 0; s < samples; s++) {
      const pic = N.randomPicture(w, w, rng, { smooth });
      if (!mono(pic) && N.lineSolve(N.cluesFromGrid(pic, w, w)).status === 'solved') okNoMono++;
    }
    const ms = (now() - t) / Math.max(1, okNoMono);   // wall time per accepted puzzle, filter included
    sweeps.sort((a, b) => a - b);
    console.log(`generate ${w}x${w} smooth=${smooth}: line-solvable ${(100 * ok / samples).toFixed(1)}%, ` +
      `with Tatham's no-monochrome-line filter ${(100 * okNoMono / samples).toFixed(1)}%, ~${ms.toFixed(2)} ms per accepted puzzle, ` +
      `sweeps median ${sweeps[sweeps.length >> 1]} (min ${sweeps[0]}, max ${sweeps[sweeps.length - 1]}), n=${samples}`);
  }
}

// 5. Density sweep, 15x15, Tatham smoothing: how the black fraction changes the acceptance rate.
for (const density of [0.3, 0.4, 0.5, 0.6, 0.7]) {
  let ok = 0; const samples = 2000;
  for (let s = 0; s < samples; s++) {
    const pic = N.randomPicture(15, 15, rng, { density, smooth: 1 });
    if (N.lineSolve(N.cluesFromGrid(pic, 15, 15)).status === 'solved') ok++;
  }
  console.log(`15x15 smoothed density ${density}: line-solvable ${(100 * ok / samples).toFixed(1)}%`);
}
