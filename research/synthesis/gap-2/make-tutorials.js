// make-tutorials.js - searches seeded boards for the five wordless tutorials of SYNTHESIS §6.1 and the
// corrected CONFIG sample. Deterministic (PZ.rng sfc32 seeds 'lantern:g1:tutorial:<k>:<i>').
// Run: node research/synthesis/gap-2/make-tutorials.js   -> prints the chosen boards (copied into verify-tutorials.js)
'use strict';
const path = require('path');
const S = require('../../algorithms/shading-region/starbattle.js');
const K = require('./lantern-kit.js');
require(path.join(__dirname, '../../../core/src/rng.js'));
const PZ = globalThis.PZ;
const rngOf = (...p) => PZ.rng.create(PZ.rng.seed('lantern', 1, ...p));
const kindOf = (s, u) => (u < s.n ? 'row' : u < 2 * s.n ? 'col' : 'bed');
const pureDiag = (s) => s.technique === 'single' && s.decidedBy.diag > 0 && !s.decidedBy.line && !s.decidedBy.deduction && !s.decidedBy.given;
const usesDiag = (t) => t.steps.some((s) => s.decidedBy && s.decidedBy.diag > 0);
const bedSizes = (n, r) => { const z = new Array(n).fill(0); for (const g of r) z[g]++; return z; };
const show = (label, seed, n, regions, givens) => {
  const t = K.traceSolve(n, regions, { givens });
  console.log(`${label}: seed ${seed}\n  beds   "${K.formatBeds(n, regions)}"` + (givens ? `\n  givens "${K.formatGivens(n, givens)}"` : '') +
    `\n  tier T${t.maxTier} counts ${JSON.stringify(t.tierCounts.slice(1))}; first steps: ` +
    t.steps.slice(0, 4).map((s) => `T${s.tier} ${s.technique} ${kindOf(s, s.unit)}${pureDiag(s) ? ' (pure diagonal)' : ''}`).join('; '));
};

// 0 + 1. Corrected CONFIG sample = tutorial 1: repair "aabb/aabb/ccdd/ccdd", then light 3 of its 4 lanterns.
{
  const b = K.parseBeds('aabb/aabb/ccdd/ccdd');
  const all = S.countSolutions(4, b.regions, 10), hs = S.humanSolve(4, b.regions);
  console.log(`CONFIG sample aabb/aabb/ccdd/ccdd: ${all.count} solutions (col of row ${all.solutions.map((x) => '[' + Array.from(x) + ']').join(' and ')}); ` +
    `humanSolve solved=${hs.solved} maxTier=${hs.maxTier} tierCounts=[${hs.tierCounts}]`);
  const r = K.suggestRepair(b.n, b.regions, { where: 'CONFIG.puzzles[0].beds', letters: b.letters });
  console.log('CONFIG sample check(): ' + r.message);
  const fixed = K.applyMoves(4, b.regions, r.moves, b.letters);
  const sol = K.countSolutions(4, fixed, { limit: 2 }).solutions[0];
  const lit = Array.from(sol, (x, y) => y * 4 + x).slice(0, 3);        // rows 1-3 lit, row 4 left for the player
  show('tutorial 1 (4x4, three lit)', 'repair of the CONFIG sample', 4, fixed, { lit, dots: [] });
}
// 2. 5x5, T1 only, exactly one one-square bed, the solve starts there, and no step needs the diagonal clause.
for (let i = 0; i < 200000; i++) {
  const g = S.generate(5, rngOf('tutorial', 2, i), { minTier: 1, maxTier: 1 });
  if (!g) continue;
  const z = bedSizes(5, g.regions);
  if (z.filter((k) => k === 1).length !== 1) continue;
  const t = K.traceSolve(5, g.regions);
  if (kindOf(t.steps[0], t.steps[0].unit) !== 'bed' || t.steps.some((s) => s.tier !== 1) || usesDiag(t)) continue;
  show('tutorial 2 (5x5, T1)', i, 5, g.regions); break;
}
// 3. 6x6, T2, no one-square bed; the very first step is a bed that lies in one column (a vertical bar);
//    no step needs the diagonal clause yet.
for (let i = 0; i < 20000; i++) {
  const g = S.generate(6, rngOf('tutorial', 3, i), { minTier: 2, maxTier: 2 });
  if (!g) continue;
  const t = K.traceSolve(6, g.regions), s0 = t.steps[0];
  if (s0.technique !== 'confine' || kindOf(s0, s0.unit) !== 'bed' || kindOf(s0, s0.target) !== 'col') continue;
  if (bedSizes(6, g.regions).some((k) => k === 1) || usesDiag(t)) continue;
  show('tutorial 3 (6x6, T2)', i, 6, g.regions); break;
}
// 4. 6x6, T1-T2 (Relaxed band), with T2 used, and within the first 3 steps a bed whose last free square is
//    decided purely by a diagonal neighbour of a lit lantern.
for (let i = 0; i < 200000; i++) {
  const g = S.generate(6, rngOf('tutorial', 4, i), { minTier: 2, maxTier: 2 });
  if (!g) continue;
  const t = K.traceSolve(6, g.regions);
  const k = t.steps.findIndex(pureDiag);
  if (k < 0 || k > 2 || kindOf(t.steps[k], t.steps[k].unit) !== 'bed') continue;
  show('tutorial 4 (6x6, diagonal twist)', i, 6, g.regions); break;
}
// 5. A normal Relaxed board from the live practice generator: first practice seed with maxTier 2,
//    at least two T2 passes, a single on a bed, and a step that needs the diagonal clause (lint reuse).
for (let i = 1; i < 5000; i++) {
  const g = S.generate(6, PZ.rng.create(PZ.rng.seed('lantern', 1, 'practice', i, 'relaxed')), { minTier: 1, maxTier: 2 });
  if (!g) continue;
  const t = K.traceSolve(6, g.regions);
  if (t.maxTier !== 2 || t.tierCounts[2] < 2 || !usesDiag(t) || !t.steps.some((s) => s.technique === 'single' && kindOf(s, s.unit) === 'bed')) continue;
  show('tutorial 5 (6x6 Relaxed)', `lantern:g1:practice:${i}:relaxed`, 6, g.regions); break;
}
