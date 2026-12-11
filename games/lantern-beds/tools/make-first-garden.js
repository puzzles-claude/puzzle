// Searches seeds lantern-beds:g1:tutorial:5:<i> for tutorial 5, "First garden" (round 4, owner ruling: tutorial 5
// teaches attack): a 6x6 garden, unique from its beds alone, two-sided, max tier 3, with exactly one attack step, on a
// bed and not by touch alone ("a lantern here would leave that bed no free square"). It must also use a single on a
// bed, a confine and the diagonal (so it reuses tutorials 2-4), and its attack "why" must fit two caption lines
// (<= 86 characters at 360 px). The same seeded search (Engine.attempt) as tools/make-first-light.js and research
// gap-2's make-tutorials. Run: node tools/make-first-garden.js -> the first fit, seed 18140 (a few seconds), copied
// into content.js (CONFIG.puzzles[4]) and test/run.js (gap2[4]).
'use strict';
require('../../../core/src/rng.js');
const PZ = globalThis.PZ, E = require('../engine.js'), { CONFIG } = require('../content.js'), n = 6;
const kindOf = (s, u) => (u < n ? 'row' : u < 2 * n ? 'col' : 'bed');
const found = [];
for (let i = 1; i <= 200000 && !found.length; i++) {
  const seed = PZ.rng.seed(E.APP, E.GEN, 'tutorial', 5, i), a = E.attempt(n, PZ.rng.create(seed));
  if (!a || a.t.maxTier !== 3) continue;
  const g = E.grade(n, a.regions);
  if (!g.unique || !g.twoSided) continue;
  const p = E.board({ beds: E.formatBeds(n, a.regions) }), t = E.traceSolve(n, p.regions), st = t.steps;
  const attacks = st.filter((s) => s.technique === 'attack');
  if (attacks.length !== 1 || attacks[0].touchOnly || kindOf(attacks[0], attacks[0].unit) !== 'bed') continue; // one attack, on a bed, not by touch alone
  if (!st.some((s) => s.technique === 'single' && kindOf(s, s.unit) === 'bed') || !st.some((s) => s.technique === 'confine')) continue;
  if (!st.some((s) => s.decidedBy && s.decidedBy.diag > 0)) continue; // the diagonal, taught by tutorial 4
  const why = E.hintText(attacks[0], CONFIG.text, p.letters).why;
  if (why.length > 86) continue;
  found.push(i);
  console.log(seed, p.beds, 'tier', g.maxTier, 'counts', g.tierCounts.slice(1).join('/'), 'steps', st.map((s) => s.technique[0] + (s.technique === 'attack' ? '!' : '')).join(''), '| attack why:', why);
}
