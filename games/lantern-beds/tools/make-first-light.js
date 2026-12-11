// Searches seeds lantern-beds:g1:tutorial:1:<i> for tutorial 1, "First light" (round 3, owner ruling 1.4): a 5x5
// garden whose beds are visibly garden shapes (an L, a long bed, a small bed held inside another, no square block),
// unique from its beds alone, every step T1, so it teaches only the goal. Four of its five lanterns become givens,
// leaving one tap in the bed with a colour of its own (round 4, playtester fix 4).
// Run: node tools/make-first-light.js -> prints the first fits; seed 1975's line is copied into content.js
// (CONFIG.puzzles[0]) and test/run.js (gap2[0]).
'use strict';
require('../../../core/src/rng.js');
const PZ = globalThis.PZ, E = require('../engine.js'), n = 5;
const cellsOf = (regions) => { const b = []; regions.forEach((g, i) => (b[g] = b[g] || []).push(i)); return b; };
function shape(cells) {
  const rs = cells.map((i) => (i / n) | 0), cs = cells.map((i) => i % n);
  const h = Math.max(...rs) - Math.min(...rs) + 1, w = Math.max(...cs) - Math.min(...cs) + 1;
  return { h, w, rect: h * w === cells.length, edge: rs.some((r) => !r || r === n - 1) || cs.some((c) => !c || c === n - 1) };
}
function island(regions, cells) { // a bed off the edge whose every outside neighbour is in one other bed
  if (shape(cells).edge) return false;
  const out = new Set();
  for (const i of cells) for (const j of [i - n, i + n, i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1]) if (j >= 0 && j < n * n && regions[j] !== regions[i]) out.add(regions[j]);
  return out.size === 1;
}
const found = [];
for (let i = 1; i <= 200000 && found.length < 6; i++) {
  const seed = PZ.rng.seed(E.APP, E.GEN, 'tutorial', 1, i), a = E.attempt(n, PZ.rng.create(seed));
  if (!a || a.t.maxTier !== 1) continue;
  const beds = cellsOf(a.regions), sh = beds.map(shape);
  if (sh.some((s, g) => s.rect && beds[g].length >= 4)) continue; // no square or oblong blocks
  if (!sh.some((s, g) => !s.rect && beds[g].length >= 4)) continue; // an L or a bent bed
  if (!sh.some((s) => Math.max(s.h, s.w) >= 4)) continue; // a long bed
  if (!beds.some((c) => island(a.regions, c))) continue; // a small bed held inside another
  const g = E.grade(n, a.regions);
  if (!g.unique || !g.twoSided) continue;
  found.push(i);
  const p = E.board({ beds: E.formatBeds(n, a.regions) });
  // givens: every lantern but one, the one tap left: the lantern of the smallest bed whose tint no other bed shares
  // (p.tints, as the page draws them), so the one dark bed has a colour of its own; reading order on ties
  const own = p.regions.map((g) => g).filter((g, i, a) => a.indexOf(g) === i).filter((g) => p.tints.filter((t, h) => t === p.tints[g] && h !== g && p.regions.includes(h)).length === 0);
  const size = (g) => p.regions.filter((x) => x === g).length, rowOf = (g) => p.solution.findIndex((c, r) => p.regions[r * n + c] === g);
  const pick = own.sort((x, y) => size(x) - size(y) || rowOf(x) - rowOf(y))[0], open = rowOf(pick);
  const givens = p.solution.map((c, r) => (r === open ? '.'.repeat(n) : '.'.repeat(c) + '*' + '.'.repeat(n - 1 - c))).join('/');
  console.log(seed, p.beds, 'givens', givens, 'solution (column per row)', p.solution.join(''), 'bed sizes', beds.map((c) => c.length).join(','));
}
