// test-kit.js - verifies lantern-kit.js against starbattle.js and independent checkers.
// Run: node research/synthesis/gap-2/test-kit.js        (about 1-2 minutes on one core)
'use strict';
const assert = require('assert');
const path = require('path');
const S = require('../../algorithms/shading-region/starbattle.js');
const K = require('./lantern-kit.js');
require(path.join(__dirname, '../../../core/src/rng.js'));        // sets globalThis.PZ.rng (sfc32)
const PZ = globalThis.PZ;
const now = () => Number(process.hrtime.bigint()) / 1e6;
const rngOf = (...parts) => PZ.rng.create(PZ.rng.seed('lantern', 1, 'kit-test', ...parts));
const pct = (a, b) => (100 * a / b).toFixed(1) + '%';
const q = (xs, p) => { const s = xs.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };

// ---------------------------------------------------------------- fixtures
const unique = [];                 // 500 generated boards: sizes 5..10, natural tier mix
for (let i = 0; i < 500; i++) {
  const n = 5 + (i % 6);
  const g = S.generate(n, rngOf('gen', i));
  assert.ok(g, 'generate failed ' + i);
  unique.push({ n, regions: g.regions, solution: g.solution });
}
const loose = [];                  // 500 planted-but-unrepaired maps: >= 1 solution, usually many
for (let i = 0; i < 500; i++) {
  const n = 5 + (i % 5), rng = rngOf('loose', i);
  const pos = S.randomStars(n, rng); if (!pos) continue;
  loose.push({ n, regions: S.growRegions(n, pos, rng) });
}
function randomPartition(n, rng) { // n random seeds grown at random: no planted solution, often 0 solutions
  const r = new Int8Array(n * n).fill(-1);
  const seeds = rng.sample(Array.from({ length: n * n }, (_, i) => i), n);
  seeds.forEach((c, g) => { r[c] = g; });
  let left = n * n - n;
  while (left > 0) {
    const c = rng.int(n * n); if (r[c] >= 0) continue;
    const y = (c / n) | 0, x = c % n, nb = [];
    for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < n && xx >= 0 && xx < n && r[yy * n + xx] >= 0) nb.push(r[yy * n + xx]); }
    if (!nb.length) continue;
    r[c] = nb[rng.int(nb.length)]; left--;
  }
  return r;
}
const wild = [];
for (let i = 0; i < 300; i++) { const n = 5 + (i % 4); wild.push({ n, regions: randomPartition(n, rngOf('wild', i)) }); }

// ---------------------------------------------------------------- (a) trace == humanSolve
function sameAsHuman(b) {
  const h = S.humanSolve(b.n, b.regions), t = K.traceSolve(b.n, b.regions);
  assert.strictEqual(t.solved, h.solved);
  assert.strictEqual(!!t.contradiction, !!h.contradiction);
  assert.strictEqual(t.maxTier, h.maxTier);
  assert.deepStrictEqual(t.tierCounts, h.tierCounts);
  if (h.solved) assert.deepStrictEqual(Array.from(t.star), Array.from(h.star));
  return t;
}
const tierMix = [0, 0, 0, 0, 0, 0];
let tUnique = 0, tTrace = 0;
for (const b of unique) {
  let t0 = now(); S.humanSolve(b.n, b.regions); tUnique += now() - t0;
  t0 = now(); const t = sameAsHuman(b); tTrace += now() - t0;
  assert.ok(t.solved, 'a generated board did not solve');
  tierMix[t.maxTier]++;
  b.trace = t;
}
let looseSolved = 0, wildContra = 0;
for (const b of loose) if (sameAsHuman(b).solved) looseSolved++;
for (const b of wild) if (sameAsHuman(b).contradiction) wildContra++;
console.log(`(a) traceSolve == humanSolve (solved, contradiction, maxTier, tierCounts, star) on ${unique.length} generated boards ` +
  `(T1..T5 = ${tierMix.slice(1).join('/')}), ${loose.length} unrepaired maps (${looseSolved} solved) and ${wild.length} random partitions ` +
  `(${wildContra} contradictions). Time humanSolve ${tUnique.toFixed(0)} ms vs traceSolve ${tTrace.toFixed(0)} ms for the 500.`);

// ---------------------------------------------------------------- (a) every step is sound and independently justified
function independentClosureContradicts(n, regions, cand, star, trial) {
  // own T1 + T2 fixpoint, written separately from the kit: true if some open unit runs out of squares
  const N = n * n, cnd = cand.slice(), st = star.slice();
  const units = [];
  for (let y = 0; y < n; y++) units.push([...Array(n)].map((_, x) => y * n + x));
  for (let x = 0; x < n; x++) units.push([...Array(n)].map((_, y) => y * n + x));
  for (let g = 0; g < n; g++) units.push([]);
  for (let i = 0; i < N; i++) units[2 * n + regions[i]].push(i);
  const keyOf = (c) => [(c / n) | 0, n + (c % n), 2 * n + regions[c]];
  const lantern = (c) => {
    st[c] = 1; cnd[c] = 0;
    for (let i = 0; i < N; i++) if (keyOf(i).some((u) => keyOf(c).includes(u)) || (Math.abs(((i / n) | 0) - ((c / n) | 0)) <= 1 && Math.abs((i % n) - (c % n)) <= 1)) cnd[i] = 0;
  };
  lantern(trial);
  for (;;) {
    let changed = false;
    for (const u of units) {
      if (u.some((c) => st[c])) continue;
      const cs = u.filter((c) => cnd[c]);
      if (!cs.length) return true;
      if (cs.length === 1) { lantern(cs[0]); changed = true; continue; }
      for (let k = 0; k < 3; k++) {
        const t = keyOf(cs[0])[k];
        if (!cs.every((c) => keyOf(c)[k] === t)) continue;
        for (const c of units[t]) if (cnd[c] && !cs.includes(c)) { cnd[c] = 0; changed = true; }
      }
    }
    if (!changed) return units.some((u) => !u.some((c) => st[c]) && !u.some((c) => cnd[c]));
  }
}
const techCount = {};
for (const b of unique) {
  const { n, regions, solution } = b, N = n * n;
  const sol = new Set(Array.from(solution, (x, y) => y * n + x));
  const cand = new Uint8Array(N).fill(1), star = new Uint8Array(N);
  const units = [];
  for (let y = 0; y < n; y++) units.push([...Array(n)].map((_, x) => y * n + x));
  for (let x = 0; x < n; x++) units.push([...Array(n)].map((_, y) => y * n + x));
  for (let g = 0; g < n; g++) units.push([]);
  for (let i = 0; i < N; i++) units[2 * n + regions[i]].push(i);
  const cs = (u) => units[u].filter((c) => cand[c]);
  const sees = (a, c) => a !== c && (((a / n) | 0) === ((c / n) | 0) || a % n === c % n || regions[a] === regions[c] ||
    (Math.abs(((a / n) | 0) - ((c / n) | 0)) <= 1 && Math.abs((a % n) - (c % n)) <= 1));
  for (const s of b.trace.steps) {
    techCount[s.technique] = (techCount[s.technique] || 0) + 1;
    for (const c of s.placements) assert.ok(sol.has(c), 'placement off the solution');
    for (const c of s.eliminations) assert.ok(!sol.has(c), 'elimination of a solution square');
    switch (s.technique) {
      case 'single': assert.deepStrictEqual(cs(s.unit), s.cells); break;
      case 'confine': {
        const c0 = cs(s.unit); assert.deepStrictEqual(c0, s.cells);
        assert.ok(c0.every((c) => units[s.target].includes(c)));
        assert.deepStrictEqual(cs(s.target).filter((c) => !c0.includes(c)).sort((a, b) => a - b), s.eliminations.slice().sort((a, b) => a - b));
        break;
      }
      case 'attack': {
        assert.ok(cand[s.trial]); const c0 = cs(s.unit);
        assert.ok(c0.length && c0.every((c) => sees(s.trial, c)) && !units[s.unit].includes(s.trial));
        break;
      }
      case 'pigeonhole': {
        const mine = new Set(s.units.flatMap(cs));
        assert.strictEqual(s.units.length, s.targets.length);
        assert.ok([...mine].every((c) => s.targets.some((t) => units[t].includes(c))));
        const elim = s.targets.flatMap((t) => cs(t)).filter((c) => !mine.has(c));
        assert.deepStrictEqual([...new Set(elim)].sort((a, b) => a - b), s.eliminations.slice().sort((a, b) => a - b));
        break;
      }
      case 'trial': {
        assert.ok(cand[s.trial]);
        assert.ok(independentClosureContradicts(n, regions, cand, star, s.trial), 'trial not confirmed independently');
        assert.ok(s.emptied >= 0 && s.chain.length >= 1);
        break;
      }
    }
    for (const c of s.placements) { star[c] = 1; cand[c] = 0; }
    for (const c of s.eliminations) cand[c] = 0;
  }
  assert.deepStrictEqual([...star.keys()].filter((i) => star[i]).sort((a, b) => a - b), [...sol].sort((a, b) => a - b));
}
console.log('(a) replay: every step is sound (placements on, eliminations off the unique solution) and its stated reason re-checks; ' +
  'trials confirmed by a separate T1+T2 closure. Atomic steps by technique: ' + JSON.stringify(techCount));

// ---------------------------------------------------------------- (b) hint sentences
const byVariant = {}; let maxWhere = 0, maxWhy = 0, longest = '';
const variant = (s) => {
  const n = s.n, k = (u) => (u < n ? 'row' : u < 2 * n ? 'col' : 'bed');
  switch (s.technique) {
    case 'single': return `T1 single ${k(s.unit)}${s.decidedBy && s.decidedBy.diag && !s.decidedBy.line && !s.decidedBy.given && !s.decidedBy.deduction ? ' (diagonal)' : ''}`;
    case 'confine': return `T2 ${k(s.unit)}->${k(s.target)}`;
    case 'attack': return `T3 ${k(s.unit)}${s.touchOnly ? ' touch' : ''}`;
    case 'pigeonhole': return `T4 ${s.units.length}x ${k(s.units[0])}->${k(s.targets[0])}`;
    case 'trial': return `T5 trial empties ${k(s.emptied)}`;
  }
};
const allSteps = unique.flatMap((b) => b.trace.steps);
for (const b of loose) allSteps.push(...K.traceSolve(b.n, b.regions).steps);
for (const s of allSteps) {
  const h = K.hintText(s);
  assert.ok(h.where.length <= 140 && h.why.length <= 140, 'hint too long: ' + h.why);
  assert.ok(!/undefined|NaN/.test(h.where + h.why));
  if (h.why.length > maxWhy) { maxWhy = h.why.length; longest = h.why; }
  maxWhere = Math.max(maxWhere, h.where.length);
  const v = variant(s);
  if (!byVariant[v]) byVariant[v] = { count: 0, example: h };
  byVariant[v].count++;
}
console.log(`(b) ${allSteps.length} steps -> hints; longest where ${maxWhere} chars, longest why ${maxWhy} chars: "${longest}"`);
for (const v of Object.keys(byVariant).sort()) console.log(`    ${v.padEnd(26)} ${String(byVariant[v].count).padStart(6)}  | ${byVariant[v].example.where} | ${byVariant[v].example.why}`);
assert.ok(['single', 'confine', 'attack', 'pigeonhole', 'trial'].every((t) => techCount[t] > 0), 'not every technique covered');

// ---------------------------------------------------------------- (d) givens: counting and tracing
let givenChecks = 0;
for (let i = 0; i < 400; i++) {
  const b = loose[i % loose.length], { n, regions } = b, rng = rngOf('givens', i);
  const all = S.countSolutions(n, regions, 1e6).solutions;
  const pickSol = all[rng.int(all.length)];
  const lit = rng.sample(Array.from({ length: n }, (_, y) => y * n + pickSol[y]), rng.int(n));
  const dots = rng.sample(Array.from({ length: n * n }, (_, c) => c).filter((c) => !lit.includes(c)), rng.int(n));
  const expect = all.filter((s) => lit.every((c) => s[(c / n) | 0] === c % n) && dots.every((c) => s[(c / n) | 0] !== c % n)).length;
  assert.strictEqual(K.countSolutions(n, regions, { givens: { lit, dots }, limit: 1e6 }).count, expect);
  givenChecks++;
}
let partialSolved = 0, partialTotal = 0;
for (const [i, b] of unique.entries()) {      // monotonicity: true facts never stop the reasoning
  const { n, regions, solution } = b, rng = rngOf('partial', i), N = n * n;
  const sol = Array.from(solution, (x, y) => y * n + x);
  const lit = rng.sample(sol, rng.int(n));
  const dots = rng.sample([...Array(N).keys()].filter((c) => !sol.includes(c)), rng.int(N - n));
  const t = K.traceSolve(n, regions, { givens: { lit, dots } });
  partialTotal++; if (t.solved) partialSolved++;
  assert.ok(t.maxTier <= b.trace.maxTier, 'givens made a board harder');
}
const bad = K.traceSolve(4, K.parseBeds('aabb/cabb/ccdd/ccdd').regions, { givens: { lit: [1, 2] } });
assert.ok(bad.invalidGivens);
console.log(`(d) givens-aware counter == brute-force filter on ${givenChecks} random (beds, lit, dots) cases; traceSolve with random ` +
  `correct partial marks solved ${partialSolved}/${partialTotal} boards and never needed a higher tier; touching givens rejected.`);

// ---------------------------------------------------------------- hint loop: a player who follows every hint
let hintRuns = 0, hintSteps = 0;
for (const b of unique.slice(0, 200)) {
  const { n, regions, solution } = b, lit = [], dots = [];
  for (let guard = 0; guard < 4 * n * n; guard++) {
    const h = K.nextHint(n, regions, { lit, dots }, solution);
    if (h.kind === 'solved') break;
    assert.strictEqual(h.kind, 'step');
    for (const c of h.step.placements) lit.push(c);
    for (const c of h.step.eliminations) if (!dots.includes(c)) dots.push(c);
    hintSteps++;
  }
  assert.strictEqual(K.nextHint(n, regions, { lit, dots }, solution).kind, 'solved');
  const wrong = K.nextHint(n, regions, { lit: [], dots: [solution[0]] }, solution);
  assert.strictEqual(wrong.kind, 'mistake');
  hintRuns++;
}
console.log(`    nextHint: ${hintRuns} boards solved from empty by applying only rung-4 hints (${hintSteps} hints); a dot on a solution square returns 'mistake'.`);

// ---------------------------------------------------------------- (c) suggestRepair
function checkFix(b, r) {
  const fixed = K.applyMoves(b.n, b.regions, r.moves);
  assert.strictEqual(S.countSolutions(b.n, fixed, 2).count, 1);
  assert.ok(S.humanSolve(b.n, fixed).solved);
  assert.strictEqual(K.validateBeds(K.formatBeds(b.n, fixed)), null);
}
function repairSet(label, boards, opts = {}) {
  const res = { boards: 0, many: 0, none: 0, fixed1: 0, fixed2: 0, times: [], countMedian: [] };
  for (const b of boards) {
    const c = S.countSolutions(b.n, b.regions, 101).count;
    if (c === 1 && S.humanSolve(b.n, b.regions).solved) continue;
    res.boards++; if (c === 0) res.none++; else res.many++;
    res.countMedian.push(c);
    let t0 = now();
    let r = K.suggestRepair(b.n, b.regions, { where: 'CONFIG.puzzles[0].beds', auto: false });
    res.times.push(now() - t0);
    if (r.moves.length) { checkFix(b, r); res.fixed1++; continue; }
    if (opts.depth2) { r = K.suggestRepair(b.n, b.regions, { depth: 2, auto: false }); if (r.moves.length) { checkFix(b, r); res.fixed2++; continue; } }
    if (c >= 2) {
      t0 = now(); const a = K.autoRepair(b.n, b.regions); res.autoTimes = res.autoTimes || []; res.autoTimes.push(now() - t0);
      if (a) {
        assert.strictEqual(S.countSolutions(b.n, a.regions, 2).count, 1); assert.ok(S.humanSolve(b.n, a.regions).solved);
        assert.strictEqual(K.validateBeds(a.beds), null); res.auto = (res.auto || 0) + 1; (res.changed = res.changed || []).push(a.changed);
      }
    }
  }
  console.log(`(c) ${label}: ${res.boards} failing boards (${res.many} with >=2 solutions, median ${q(res.countMedian, 0.5)}; ${res.none} with 0). ` +
    `One move fixes ${res.fixed1} (${pct(res.fixed1, res.boards)})` + (opts.depth2 ? `, two moves ${res.fixed2} more (total ${pct(res.fixed1 + res.fixed2, res.boards)})` : '') +
    `. suggestRepair p50 ${q(res.times, 0.5).toFixed(1)} ms, p95 ${q(res.times, 0.95).toFixed(1)} ms.`);
  if (res.autoTimes) console.log(`    autoRepair on the rest with >=2 solutions: fixed ${res.auto || 0}/${res.autoTimes.length}, squares changed p50 ${res.changed ? q(res.changed, 0.5) : '-'} ` +
    `(max ${res.changed ? Math.max(...res.changed) : '-'}), time p50 ${q(res.autoTimes, 0.5).toFixed(0)} ms, p95 ${q(res.autoTimes, 0.95).toFixed(0)} ms.`);
  return res;
}
// one-slip boards: a unique generated board plus one random legal border move that breaks it
const slip = { 6: [], 8: [] };
for (const n of [6, 8]) for (let i = 0; slip[n].length < 150 && i < 2000; i++) {
  const rng = rngOf('slip', n, i), g = S.generate(n, rng);
  const ms = K.borderMoves(n, g.regions), [c, to] = ms[rng.int(ms.length)];
  const r = Int8Array.from(g.regions); r[c] = to;
  if (S.countSolutions(n, r, 2).count !== 1) slip[n].push({ n, regions: r });
}
repairSet('one-slip 6x6', slip[6]); repairSet('one-slip 8x8', slip[8]);
repairSet('unrepaired planted 6x6', loose.filter((b) => b.n === 6).concat([...Array(100)].map((_, i) => { const r = rngOf('l6', i), p = S.randomStars(6, r); return { n: 6, regions: S.growRegions(6, p, r) }; })), { depth2: true });
repairSet('unrepaired planted 8x8', [...Array(100)].map((_, i) => { const r = rngOf('l8', i), p = S.randomStars(8, r); return { n: 8, regions: S.growRegions(8, p, r) }; }), { depth2: true });
repairSet('random partitions 6x6', [...Array(150)].map((_, i) => ({ n: 6, regions: randomPartition(6, rngOf('w6', i)) })), { depth2: true });
repairSet('random partitions 8x8', [...Array(100)].map((_, i) => ({ n: 8, regions: randomPartition(8, rngOf('w8', i)) })), { depth2: true });

// ---------------------------------------------------------------- (e) bed colouring
let colOk = 0, cornerOk = 0, maps = 0;
for (let i = 0; i < 2000; i++) {
  const n = 4 + (i % 7), rng = rngOf('col', i);
  const regions = i % 2 ? randomPartition(n, rng) : (() => { const p = S.randomStars(n, rng); return p ? S.growRegions(n, p, rng) : randomPartition(n, rng); })();
  for (const corners of [false, true]) {
    const { colour, corners: kept } = K.bedColouring(n, regions, { corners });
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const a = regions[y * n + x];
      assert.ok(colour[a] >= 0 && colour[a] < 4);
      const nb = kept ? [[0, 1], [1, 0], [1, 1], [1, -1]] : [[0, 1], [1, 0]];
      for (const [dy, dx] of nb) { const yy = y + dy, xx = x + dx; if (yy < n && xx >= 0 && xx < n && regions[yy * n + xx] !== a) assert.notStrictEqual(colour[regions[yy * n + xx]], colour[a]); }
    }
    if (!corners) colOk++; else if (kept) cornerOk++;
  }
  maps++;
}
console.log(`(e) bedColouring: ${colOk}/${maps} maps (n = 4..10) 4-coloured with edge-neighbours apart; corner-aware 4-colouring held on ${cornerOk}/${maps} (${pct(cornerOk, maps)}), else fell back to edges.`);

// ---------------------------------------------------------------- check() fault fixtures
const faults = {
  'wrong size': 'aabb/aabb/ccdd', 'ragged row': 'aabb/aab/ccdd/ccdd', 'unknown letter': 'aabb/aazb/ccdd/ccdd',
  'too few beds': 'aaab/aabb/ccbb/cccb', 'split bed': 'abab/abab/ccdd/ccdd', 'not a string': 42,
};
for (const [k, v] of Object.entries(faults)) { const m = K.validateBeds(v); assert.ok(m, k); console.log(`    validateBeds ${k.padEnd(14)} -> CONFIG.puzzles[0].beds ${m}`); }
assert.strictEqual(K.validateBeds('aabb/cabb/ccdd/ccdd'), null);
console.log('all lantern-kit tests passed');
