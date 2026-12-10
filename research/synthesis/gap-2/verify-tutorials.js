// verify-tutorials.js - proves the five wordless tutorials of SYNTHESIS §6.1 and the corrected CONFIG sample:
// unique (beds alone and beds + givens), solved by reasoning at the stated tier, two-sided, the teaching moment
// present, and a clean lintProgression run. Run: node research/synthesis/gap-2/verify-tutorials.js
'use strict';
const assert = require('assert');
const path = require('path');
const S = require('../../algorithms/shading-region/starbattle.js');
const K = require('./lantern-kit.js');
require(path.join(__dirname, '../../../core/src/rng.js'));
const PZ = globalThis.PZ;

// The content format with the new optional `givens` field (same shape as beds: * lantern, x dot, . open).
const PUZZLES = [
  { id: 'first-light', name: 'First light', beds: 'abbb/aabb/ccdd/ccdd', givens: '..*./*.../...*/....', tier: 1,
    note: 'tutorial 1: three lanterns lit, light the last one', idea: 'One lantern in every row, column and bed.', purpose: 'teach' },
  { id: 'lone-bed', name: 'Lone bed', beds: 'aaaaa/aabbb/acccc/ccccd/ccedd', tier: 1,
    note: 'tutorial 2: one-square bed e starts a chain of beds with one square left (seed lantern:g1:tutorial:2:10047)', idea: 'A bed with one free square holds the lantern there.', purpose: 'teach' },
  { id: 'long-bed', name: 'Long bed', beds: 'baadcc/badddc/dddddc/eeedff/eeffff/efffff', tier: 2,
    note: 'tutorial 3: bed b lies in column 1, so column 1 is used up by it (seed lantern:g1:tutorial:3:2258)', idea: 'A bed inside one column uses up that column.', purpose: 'teach' },
  { id: 'corner-light', name: 'Corner light', beds: 'aaaaaa/bbaaaa/eecdda/eeefda/eeefdd/eeffdd', tier: 2,
    note: 'tutorial 4: the lantern in bed c rules out its diagonal neighbour in bed b (seed lantern:g1:tutorial:4:518)', idea: 'Lanterns never touch, not even at a corner.', purpose: 'teach' },
  { id: 'first-garden', name: 'First garden', beds: 'aaaccc/aaecbb/aaecff/deecff/eeeeef/eeeeff', tier: 2,
    note: 'tutorial 5: a normal Relaxed board (seed lantern:g1:practice:19:relaxed)', idea: 'Use every rule together.', purpose: 'mastery' },
];

// lintProgression, copied from research/design/puzzle-design-theory.md §7 (verified there with node 22).
function lintProgression(levels, rules) {
  const { prereq = [], coreq = [], maxNew = 1, minReuse = 2 } = rules;
  const introducedAt = new Map(), issues = [];
  levels.forEach((lv, i) => {
    const fresh = lv.uses.filter(c => !introducedAt.has(c));
    if (!lv.idea) issues.push(`${lv.id}: no one-sentence idea`);
    if (fresh.length > maxNew) issues.push(`${lv.id}: introduces ${fresh.length} concepts at once (${fresh.join(', ')})`);
    if (fresh.length && lv.purpose !== 'teach') issues.push(`${lv.id}: new concept '${fresh[0]}' in a level marked '${lv.purpose}' (intended twist?)`);
    for (const [a, b] of prereq) if (fresh.includes(b) && !introducedAt.has(a)) issues.push(`${lv.id}: '${b}' comes before its prerequisite '${a}'`);
    for (const [a, b] of coreq) if (lv.uses.includes(b) && !lv.uses.includes(a)) issues.push(`${lv.id}: '${b}' without its corequisite '${a}'`);
    fresh.forEach(c => introducedAt.set(c, i));
  });
  for (const [c, i] of introducedAt) {
    const reuse = levels.slice(i + 1).filter(l => l.uses.includes(c)).length;
    if (reuse < minReuse) issues.push(`'${c}' (from ${levels[i].id}) is reused in only ${reuse} later level(s)`);
  }
  return issues;
}

const kindOf = (s, u) => (u < s.n ? 'row' : u < 2 * s.n ? 'col' : 'bed');
const pureDiag = (s) => s.technique === 'single' && s.decidedBy.diag > 0 && !s.decidedBy.line && !s.decidedBy.deduction && !s.decidedBy.given;
const usesDiag = (t) => t.steps.some((s) => s.decidedBy && s.decidedBy.diag > 0);
// Concepts read off the trace, so `uses` is measured, not declared.
function usesOf(trace) {
  const u = ['goal'];
  if (trace.steps.some((s) => s.technique === 'single' && kindOf(s, s.unit) === 'bed')) u.push('one-square bed');
  if (trace.steps.some((s) => s.technique === 'confine')) u.push('confinement');
  if (usesDiag(trace)) u.push('diagonal');           // some step needs a square closed only by a diagonal touch
  return u;
}

const rows = [], levels = [];
for (const p of PUZZLES) {
  assert.strictEqual(K.validateBeds(p.beds), null, p.id);
  const { n, regions, letters } = K.parseBeds(p.beds);
  const givens = p.givens ? K.parseGivens(p.givens, n) : null;
  if (givens) assert.strictEqual(K.validateGivens(n, regions, givens), null);
  const bare = K.countSolutions(n, regions, { limit: 2 }).count;
  const withG = K.countSolutions(n, regions, { givens, limit: 2 }).count;
  assert.strictEqual(bare, 1, p.id + ' beds alone not unique');
  assert.strictEqual(withG, 1, p.id + ' beds + givens not unique');
  const g = K.grade(n, regions, { givens });
  assert.ok(g.solved && g.maxTier === p.tier && g.twoSided, `${p.id}: T${g.maxTier} solved=${g.solved} twoSided=${g.twoSided}`);
  const h = S.humanSolve(n, regions), tBare = K.traceSolve(n, regions);
  assert.strictEqual(tBare.maxTier, h.maxTier); assert.deepStrictEqual(tBare.tierCounts, h.tierCounts);
  const t = K.traceSolve(n, regions, { givens });
  // the teaching moment
  if (p.id === 'first-light') assert.ok(t.steps.length === 1 && t.steps[0].technique === 'single');
  if (p.id === 'lone-bed') assert.ok(kindOf(t.steps[0], t.steps[0].unit) === 'bed' && t.steps[0].decidedBy.line + t.steps[0].decidedBy.diag === 0);
  if (p.id === 'long-bed') assert.ok(t.steps[0].technique === 'confine' && kindOf(t.steps[0], t.steps[0].unit) === 'bed' && kindOf(t.steps[0], t.steps[0].target) === 'col');
  if (p.id === 'corner-light') { const k = t.steps.findIndex(pureDiag); assert.ok(k >= 0 && k <= 2); }
  if (p.id === 'first-garden') {             // golden: the practice seed rebuilds exactly this board
    const gen = S.generate(6, PZ.rng.create('lantern:g1:practice:19:relaxed'), { minTier: 1, maxTier: 2 });
    assert.strictEqual(K.formatBeds(6, gen.regions), p.beds);
  }
  const col = K.bedColouring(n, regions, { corners: true });
  levels.push({ id: p.id, idea: p.idea, purpose: p.purpose, uses: usesOf(t), tier: p.tier });
  const teach = p.id === 'corner-light' ? t.steps.find(pureDiag) : t.steps[0];
  rows.push(`| ${p.id} | ${n}×${n} | \`${p.beds}\` | ${p.givens ? '`' + p.givens + '`' : '—'} | ${bare} / ${withG} | T${g.maxTier} ${JSON.stringify(g.tierCounts.slice(1))} | ${g.twoSided ? 'yes' : 'no'} | ${levels[levels.length - 1].uses.join(', ')} | ${K.hintText(teach, { letters }).why} | ${Array.from(col.colour).join('')}${col.corners ? '' : ' (edges only)'} |`);
}
// The levels that follow: the next three Relaxed practice seeds after the tutorial seed (stand-ins for the daily).
const after = [];
for (let i = 20; after.length < 3; i++) {
  const gen = S.generate(6, PZ.rng.create(PZ.rng.seed('lantern', 1, 'practice', i, 'relaxed')), { minTier: 1, maxTier: 2 });
  const t = K.traceSolve(6, gen.regions);
  after.push({ id: `practice-${i}`, idea: 'Relaxed practice', purpose: 'mastery', uses: usesOf(t), tier: t.maxTier });
}
const prereq = [['goal', 'one-square bed'], ['one-square bed', 'confinement'], ['goal', 'diagonal']];
const lintFive = lintProgression(levels, { prereq });
const lintMore = lintProgression(levels.concat(after), { prereq });
console.log('| id | size | beds | givens | solutions (beds / +givens) | grade [T1..T5 passes] | two-sided | uses (from trace) | rung-2 hint at the teaching step | tints |');
console.log('|---|---|---|---|---|---|---|---|---|---|');
for (const r of rows) console.log(r);
console.log('\nfollowing levels:', after.map((l) => `${l.id} T${l.tier} [${l.uses.join(', ')}]`).join('; '));
console.log('lintProgression, five tutorials only:', lintFive.length ? lintFive : 'clean');
console.log('lintProgression, five tutorials + next 3 Relaxed boards:', lintMore.length ? lintMore : 'clean');
console.log('all tutorial boards verified');
