/*! Marrowby Lost Property engine 1.0.0 (GEN 1). @puzzle, MIT licence.
 * Solver, counter, generator and deduction ladder adapted from research/algorithms/deduction-and-ai-native.code.js
 * (@puzzle, MIT); every random draw comes from PZ.rng.create, never mulberry32 or Math.random. MARKS from the
 * puzzle-artifact name-lint (@puzzle, MIT). */
/* == ENGINE == Pure: no DOM, no clock, no Math.random; the page, a Worker and node run this same file. Words a player
 * reads come from CONFIG.text. The solver never reads story or beats. API and wiring: README.md. */
var Engine = (function () {
  'use strict';
  const GEN = 1;

  // ---- 1. Bits: a domain is a bitmask of hooks (bit h = hook h+1); value x = row*N + index
  const pc = (m) => { let c = 0; for (; m; c++) m &= m - 1; return c; };
  const hiBit = (m) => 31 - Math.clz32(m);
  const loBit = (m) => 31 - Math.clz32(m & -m);
  const bitsOf = (m) => { const o = []; for (let h = 0; m; h++, m >>>= 1) if (m & 1) o.push(h); return o; };
  const one = (m) => m && !(m & (m - 1));

  // ---- 2. Model and exact counter (vendored)
  const HOLD = { at: (x, y, p) => x === p, notAt: (x, y, p) => x !== p, same: (x, y) => x === y, notSame: (x, y) => x !== y,
    directLeft: (x, y) => x + 1 === y, leftOf: (x, y) => x < y, nextTo: (x, y) => Math.abs(x - y) === 1, oneBetween: (x, y) => Math.abs(x - y) === 2 };
  const holds = (c, pos) => HOLD[c.t](pos[c.x], pos[c.y], c.p);
  const initial = (puz) => new Array(puz.M * puz.N).fill((1 << puz.N) - 1);
  function revise(c, dom, full) { // exact revision of one constraint; true if a domain shrank
    let ch = false;
    const set = (i, m) => { if (m !== dom[i]) { dom[i] = m; ch = true; } }, X = dom[c.x], Y = dom[c.y];
    if (!X || (c.y !== undefined && !Y)) return false;
    const near = (m, k) => ((m << k) | (m >> k)) & full;
    switch (c.t) {
      case 'at': set(c.x, X & (1 << c.p)); break;
      case 'notAt': set(c.x, X & ~(1 << c.p)); break;
      case 'same': set(c.x, X & Y); set(c.y, X & Y); break;
      case 'notSame': if (one(X)) set(c.y, Y & ~X); if (one(dom[c.y])) set(c.x, X & ~dom[c.y]); break;
      case 'directLeft': set(c.x, X & (Y >> 1)); set(c.y, Y & ((dom[c.x] << 1) & full)); break;
      case 'nextTo': set(c.x, X & near(Y, 1)); set(c.y, Y & near(dom[c.x], 1)); break;
      case 'oneBetween': set(c.x, X & near(Y, 2)); set(c.y, Y & near(dom[c.x], 2)); break;
      case 'leftOf': set(c.x, X & ((1 << hiBit(Y)) - 1)); if (dom[c.x]) set(c.y, Y & full & ~((1 << (loBit(dom[c.x]) + 1)) - 1)); break;
      default: throw new Error('Engine: unknown constraint ' + c.t);
    }
    return ch;
  }
  function allDiff(a, dom, N) { // naked and hidden singles in one row: -1 contradiction, 1 changed, 0 not
    let ch = 0;
    const b = a * N;
    for (let v = 0; v < N; v++) { const m = dom[b + v]; if (one(m)) for (let w = 0; w < N; w++) if (w !== v && dom[b + w] & m) { dom[b + w] &= ~m; ch = 1; } }
    for (let p = 0; p < N; p++) {
      let n = 0, who = -1;
      for (let v = 0; v < N; v++) if (dom[b + v] & (1 << p)) { n++; who = v; }
      if (!n) return -1;
      if (n === 1 && dom[b + who] !== 1 << p) { dom[b + who] = 1 << p; ch = 1; }
    }
    return ch;
  }
  function propagate(puz, dom) { // fixpoint of tiers 1-2; false on contradiction
    const full = (1 << puz.N) - 1;
    for (let again = true; again;) {
      again = false;
      for (let a = 0; a < puz.M; a++) { const r = allDiff(a, dom, puz.N); if (r < 0) return false; if (r) again = true; }
      for (const c of puz.clues) if (revise(c, dom, full)) again = true;
      if (dom.some((m) => !m)) return false;
    }
    return true;
  }
  const valid = (puz, pos) => [...Array(puz.M).keys()].every((a) => new Set(pos.slice(a * puz.N, a * puz.N + puz.N)).size === puz.N) && puz.clues.every((c) => holds(c, pos));
  // Count solutions up to `limit`; node-capped, and an aborted count never passes as unique.
  function countSolutions(puz, limit = 2, cap = 50000) {
    let count = 0, nodes = 0, aborted = false;
    const sols = [];
    (function rec(dom) {
      if (count >= limit || aborted) return;
      if (++nodes > cap) { aborted = true; return; }
      if (!propagate(puz, dom)) return;
      let best = -1, bc = 99;
      for (let i = 0; i < dom.length; i++) { const k = pc(dom[i]); if (k > 1 && k < bc) { best = i; bc = k; } }
      if (best < 0) { const pos = dom.map(loBit); if (valid(puz, pos)) { count++; sols.push(pos); } return; }
      for (let m = dom[best]; m && count < limit && !aborted; m &= m - 1) { const d = dom.slice(); d[best] = m & -m; rec(d); }
    })(initial(puz));
    return { count, nodes, aborted, sols };
  }

  // ---- 3. Deduction ladder. T1: one-hook lines and singles; T2: one relational line; T3: a short what-if; T4: guessing.
  function tier1(puz, dom) {
    const full = (1 << puz.N) - 1, N = puz.N;
    for (let i = 0; i < puz.clues.length; i++) {
      const c = puz.clues[i], d = dom.slice();
      if ((c.t === 'at' || c.t === 'notAt') && revise(c, d, full)) return { tier: 1, rule: 'clue', clue: i, dom: d };
    }
    for (let a = 0; a < puz.M; a++) {
      for (let v = 0; v < N; v++) {
        const x = a * N + v, m = dom[x];
        if (!one(m)) continue;
        const d = dom.slice();
        let hit = false;
        for (let w = 0; w < N; w++) if (w !== v && d[a * N + w] & m) { d[a * N + w] &= ~m; hit = true; }
        if (hit) return { tier: 1, rule: 'placed', item: x, house: loBit(m), dom: d };
      }
      for (let p = 0; p < N; p++) {
        let n = 0, who = -1;
        for (let v = 0; v < N; v++) if (dom[a * N + v] & (1 << p)) { n++; who = a * N + v; }
        if (n === 1 && dom[who] !== 1 << p) { const d = dom.slice(); d[who] = 1 << p; return { tier: 1, rule: 'only', item: who, house: p, dom: d }; }
      }
    }
    return null;
  }
  function tier2(puz, dom) {
    const full = (1 << puz.N) - 1;
    for (let i = 0; i < puz.clues.length; i++) {
      const c = puz.clues[i], d = dom.slice();
      if (c.t !== 'at' && c.t !== 'notAt' && revise(c, d, full)) return { tier: 2, rule: 'clue', clue: i, dom: d };
    }
    return null;
  }
  function tier3(puz, dom) {
    for (let x = 0; x < dom.length; x++) {
      if (pc(dom[x]) < 2) continue;
      for (let m = dom[x]; m; m &= m - 1) {
        const b = m & -m, d = dom.slice();
        d[x] = b;
        if (!propagate(puz, d)) { const o = dom.slice(); o[x] &= ~b; return { tier: 3, rule: 'whatIf', item: x, house: loBit(b), dom: o }; }
      }
    }
    return null;
  }
  const nextDeduction = (puz, dom, maxTier = 3) => tier1(puz, dom) || (maxTier >= 2 && tier2(puz, dom)) || (maxTier >= 3 && tier3(puz, dom)) || null;
  const done = (dom) => dom.every(one);
  function trace(puz, dom0, maxTier = 3) {
    let dom = dom0 || initial(puz), top = 0;
    const steps = { 1: 0, 2: 0, 3: 0 };
    for (let n = 0; !done(dom) && n < 2000; n++) {
      const s = nextDeduction(puz, dom, maxTier);
      if (!s) return { solved: false, maxTier: 4, steps, dom };
      steps[s.tier]++; top = Math.max(top, s.tier); dom = s.dom;
    }
    return { solved: done(dom), maxTier: top, steps, dom };
  }
  const grade = (puz) => { const t = trace(puz); return { maxTier: t.solved ? t.maxTier : 4, steps: t.steps }; };
  // gradePuzzle: the research grader's report shape ({maxTier, steps, score, label, solvedByLogic}); tier 4 = needs search.
  function gradePuzzle(puz) {
    const g = grade(puz), s = g.steps, score = s[1] + 3 * s[2] + 12 * s[3] + (g.maxTier === 4 ? 100 : 0);
    return { maxTier: g.maxTier, steps: s, score, label: g.maxTier >= 4 ? 'needs-search' : g.maxTier === 3 ? 'hard' : score > 60 ? 'medium' : 'easy', solvedByLogic: g.maxTier < 4 };
  }

  // ---- 4. Generator (vendored; every draw from the given rng)
  const WEIGHTS = { at: 1, notAt: 1, same: 4, notSame: 2, directLeft: 2, leftOf: 2, nextTo: 3, oneBetween: 1 };
  function randomTrueClue(N, M, at, rng, w) {
    const t = rng.weighted(w), A = () => rng.int(M), h = rng.int(N);
    const other = (a) => { let b; do b = rng.int(M); while (b === a); return b; };
    switch (t) {
      case 'at': return { t, x: at[A()][h], p: h };
      case 'notAt': { let p; do p = rng.int(N); while (p === h); return { t, x: at[A()][h], p }; }
      case 'same': { const a = A(); return { t, x: at[a][h], y: at[other(a)][h] }; }
      case 'notSame': { const a = A(); let k; do k = rng.int(N); while (k === h); return { t, x: at[a][h], y: at[other(a)][k] }; }
      case 'directLeft': { const g = rng.int(N - 1); return { t, x: at[A()][g], y: at[A()][g + 1] }; }
      case 'leftOf': { const g = rng.int(N - 1), k = g + 1 + rng.int(N - 1 - g); return { t, x: at[A()][g], y: at[A()][k] }; }
      case 'nextTo': { const g = rng.int(N - 1), pr = [at[A()][g], at[A()][g + 1]]; if (rng.chance(0.5)) pr.reverse(); return { t, x: pr[0], y: pr[1] }; }
      case 'oneBetween': { const g = rng.int(N - 2), pr = [at[A()][g], at[A()][g + 2]]; if (rng.chance(0.5)) pr.reverse(); return { t, x: pr[0], y: pr[1] }; }
    }
    return null;
  }
  const SYM = { same: 1, notSame: 1, nextTo: 1, oneBetween: 1 };
  const clueKey = (c) => c.t + ':' + (c.y === undefined ? c.x + ':' + c.p : SYM[c.t] ? Math.min(c.x, c.y) + ':' + Math.max(c.x, c.y) : c.x + ':' + c.y);
  // Random solution, true clues until unique, then drop clues while unique and <= maxTier. Retries below minTier
  // (so a T2 lane is two-sided). Irreducible, not minimum.
  function generateZebra(rng, o = {}) {
    const N = o.N || 5, M = o.M || 3, maxTier = o.maxTier || 3, minTier = o.minTier || 1, w = Object.assign({}, WEIGHTS, o.weights);
    for (let attempt = 0; attempt < (o.maxAttempts || 60); attempt++) {
      const sol = [], at = [];
      for (let a = 0; a < M; a++) {
        const perm = rng.shuffle([...Array(N).keys()]);
        at.push([]);
        for (let v = 0; v < N; v++) { sol[a * N + v] = perm[v]; at[a][perm[v]] = a * N + v; }
      }
      const clues = [], keys = new Set();
      let unique = false;
      while (clues.length < 80) {
        const c = randomTrueClue(N, M, at, rng, w);
        if (!c || (c.y !== undefined && c.x === c.y) || keys.has(clueKey(c))) continue;
        keys.add(clueKey(c)); clues.push(c);
        if (countSolutions({ N, M, clues }, 2).count === 1) { unique = true; break; }
      }
      if (!unique || grade({ N, M, clues }).maxTier > maxTier) continue;
      const keep = clues.map(() => true);
      for (const i of rng.shuffle([...clues.keys()])) {
        keep[i] = false;
        const t = { N, M, clues: clues.filter((_, j) => keep[j]) };
        if (countSolutions(t, 2).count !== 1 || grade(t).maxTier > maxTier) keep[i] = true;
      }
      const puz = { N, M, clues: clues.filter((_, j) => keep[j]), solution: sol, attempt };
      puz.grade = grade(puz);
      if (puz.grade.maxTier >= minTier) return puz;
    }
    throw new Error('Engine.generateZebra: no case within the attempt limit');
  }

  // ---- 5. Episodes: sets + logbook lines -> a proved shift
  const KEYS = ['item', 'owner', 'place'];
  const VERB = { hook: 'at', notHook: 'notAt', same: 'same', notSame: 'notSame', before: 'leftOf', rightBefore: 'directLeft', nextTo: 'nextTo', oneBetween: 'oneBetween' };
  const VERB_OF = Object.fromEntries(Object.entries(VERB).map(([k, v]) => [v, k]));
  const ID = /^[a-z0-9-]{1,30}$/;
  function near(s, list) { // the closest spelling within 2 edits (and under half the word), or ''
    let best = '', bd = 3;
    const a = String(s).toLowerCase();
    for (const c of list) {
      const b = String(c).toLowerCase();
      if (Math.abs(a.length - b.length) > 2) continue;
      let row = [...Array(b.length + 1).keys()];
      for (let i = 1; i <= a.length; i++) {
        const nx = [i];
        for (let j = 1; j <= b.length; j++) nx[j] = Math.min(row[j] + 1, nx[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
        row = nx;
      }
      if (row[b.length] < bd && row[b.length] * 2 <= Math.max(a.length, b.length)) { best = c; bd = row[b.length]; }
    }
    return best;
  }
  const mean = (s, list, lead = ' Fix: did you mean ') => (near(s, list) ? lead + JSON.stringify(near(s, list)) + '?' : '');
  // compile(episode) -> {puz, problems: [{path, msg}]}: labels resolved; every constraint knows its line and fact.
  function compile(ep) {
    const problems = [], bad = (path, msg) => problems.push({ path, msg }), sets = (ep && ep.sets) || {};
    if (!Array.isArray(sets.item) || !Array.isArray(sets.owner)) { bad('.sets', 'needs an item list and an owner list.'); return { puz: null, problems }; }
    const keys = KEYS.filter((k) => Array.isArray(sets[k])), N = sets.item.length, ix = new Map();
    if (N < 3 || N > 6) bad('.sets.item', 'has ' + N + ' values; a shift has 3 to 6 hooks.');
    keys.forEach((k, a) => {
      if (sets[k].length !== N) return bad('.sets.' + k, 'has ' + sets[k].length + ' values but sets.item has ' + N + '. Fix: give every list the same number of values.');
      sets[k].forEach((l, v) => {
        const key = String(l).trim().toLowerCase();
        if (!key) bad('.sets.' + k + '[' + v + ']', 'is empty.');
        else if (ix.has(key)) bad('.sets.' + k + '[' + v + ']', 'repeats ' + JSON.stringify(l) + '. Fix: give every value its own name.');
        else ix.set(key, a * N + v);
      });
    });
    if (problems.length) return { puz: null, problems };
    const values = keys.map((k) => sets[k].slice()), labels = [].concat(...values), clues = [], lines = [];
    const who = (l) => ix.get(String(l).trim().toLowerCase());
    (ep.lines || []).forEach((ln, li) => {
      const L = { id: ln.id, n: li + 1, says: ln.says, colour: !!ln.colour, clues: [] };
      lines.push(L);
      (ln.facts || []).forEach((f, fi) => {
        const at = '.lines[' + li + '].facts[' + fi + ']', t = Array.isArray(f) && VERB[f[0]];
        if (!Array.isArray(f) || f.length !== 3) return bad(at, 'must look like ["same", "umbrella", "waiting room"] or ["hook", "umbrella", 1].');
        if (!t) return bad(at, 'uses ' + JSON.stringify(f[0]) + ', which is not a fact this logbook knows. Fix: use one of ' + Object.keys(VERB).join(', ') + '.' + mean(f[0], Object.keys(VERB), ' Did you mean '));
        const x = who(f[1]), y = who(f[2]), c = { t, x, line: li, fact: fi }, ab = (q) => JSON.stringify(q) + ', which is not in this shift\'s sets.' + mean(q, labels);
        if (x === undefined) return bad(at, 'names ' + ab(f[1]));
        if (t === 'at' || t === 'notAt') {
          if (!Number.isInteger(f[2]) || f[2] < 1 || f[2] > N) return bad(at, 'names hook ' + JSON.stringify(f[2]) + '; this shift has hooks 1 to ' + N + '.');
          c.p = f[2] - 1;
        } else {
          if (y === undefined) return bad(at, 'names ' + ab(f[2]));
          if (x === y) return bad(at, 'names ' + JSON.stringify(f[1]) + ' twice. Fix: a fact links two different values.');
          if ((t === 'same' || t === 'notSame') && Math.floor(x / N) === Math.floor(y / N)) return bad(at, 'links two values from the same list, which can never share a hook. Fix: link values from different lists.');
          c.y = y;
        }
        L.clues.push(clues.length);
        clues.push(c);
      });
    });
    if (!lines.length) bad('.lines', 'is empty. Fix: add logbook lines with facts.');
    return { puz: problems.length ? null : { id: ep.id, N, M: keys.length, keys, values, clues, lines, np: ep.np || {} }, problems };
  }
  const withClues = (puz, keep) => Object.assign({}, puz, { clues: puz.clues.filter((c) => keep(c.line)) });
  // A minimal set of lines that cannot all be true (deletion filter), for "has no solution".
  function conflict(puz) {
    const keep = puz.lines.map((L) => L.clues.length > 0);
    for (let li = 0; li < keep.length; li++) if (keep[li]) { keep[li] = false; if (countSolutions(withClues(puz, (l) => keep[l]), 1).count > 0) keep[li] = true; }
    return puz.lines.filter((_, i) => keep[i]);
  }
  // prove(puz, band) -> {count, tier, steps, twoSided, essential[], needed[], solution, inBand}. essential: without the
  // line there is more than one solution. needed: essential, or without it the grade leaves the band.
  function prove(puz, band = [2, 2]) {
    const c = countSolutions(puz, 2), out = { count: c.aborted ? -1 : c.count, sols: c.sols };
    if (c.aborted || c.count !== 1) return out;
    const g = grade(puz);
    Object.assign(out, { solution: c.sols[0], tier: g.maxTier, steps: g.steps, inBand: g.maxTier >= band[0] && g.maxTier <= band[1] });
    out.twoSided = g.maxTier <= 1 || !trace(puz, null, g.maxTier - 1).solved;
    out.essential = puz.lines.map((L, li) => (L.clues.length ? countSolutions(withClues(puz, (l) => l !== li), 2).count > 1 : null));
    out.needed = out.essential.map((e, li) => (e === null ? null : e || grade(withClues(puz, (l) => l !== li)).maxTier > band[1]));
    return out;
  }
  // The band: practice T1-T2; shifts 1-3 exactly T2; later shifts T2-T3; never T4.
  function band(eps, i) {
    if (eps[i] && eps[i].practice) return [1, 2];
    return eps.slice(0, i + 1).filter((e) => !e.practice).length <= 3 ? [2, 2] : [2, 3];
  }
  // A true one-hook fact that makes the shift unique (or brings it into band), as a sentence for the editor.
  function suggest(puz, text, sols, max) {
    const s0 = sols[0], tries = s0.map((h, x) => x).filter((x) => sols.length < 2 || sols[1][x] !== s0[x]);
    const say = (x) => sentence(factText(puz, { t: 'at', x, p: s0[x] }, text));
    for (const x of tries) { const t = Object.assign({}, puz, { clues: puz.clues.concat([{ t: 'at', x, p: s0[x] }]) }); if (countSolutions(t, 2).count === 1 && grade(t).maxTier <= max) return say(x); }
    return tries.length ? say(tries[0]) : '';
  }
  // load(episode, band, text) -> {ok, puz (with .solution), proof, problems, message (an editor's sentence)}
  function load(ep, bnd = [2, 2], text) {
    const { puz, problems } = compile(ep);
    if (!puz) return { ok: false, problems, message: problems[0].msg };
    const p = prove(puz, bnd), r = { ok: false, puz, proof: p, problems };
    const fix = (sols) => { const s = text ? suggest(puz, text, sols, bnd[1]) : ''; return ' Fix: add a line' + (s ? ' such as ' + JSON.stringify(s) : ' that names a hook'); };
    if (p.count === -1) r.message = 'could not be checked within the search limit. Fix: add a line that names a hook.';
    else if (p.count === 0) {
      const ls = conflict(puz).map((L) => L.id || 'line ' + L.n);
      r.message = 'has no solution: ' + (ls.length < 2 ? 'the lines contradict each other.' : 'lines ' + ls.slice(0, -1).join(', ') + ' and ' + ls[ls.length - 1] + ' cannot ' + (ls.length === 2 ? 'both' : 'all') + ' be true.') + ' Fix: reread those lines; one of them says something you did not mean.';
    } else if (p.count > 1) r.message = 'has 2 solutions.' + fix(p.sols) + '.';
    else if (p.tier > bnd[1]) r.message = (p.tier === 4 ? 'needs a guess: no chain of single steps solves it.' : 'is graded T' + p.tier + '; this shift allows T' + bnd[1] + '.') + fix([p.solution]) + ' or replace one that only narrows things down.';
    else { r.ok = true; puz.solution = p.solution; }
    return r;
  }

  // ---- 6. Play. state = {n, m, marks}: marks[x*n + h] is 0 blank, 1 ruled out, 2 chosen
  const MARK = { blank: 0, no: 1, yes: 2 };
  const newState = (puz) => ({ n: puz.N, m: puz.M, marks: new Array(puz.M * puz.N * puz.N).fill(0) });
  // {type: 'cycle', a, v, h}: blank -> ruled out -> chosen -> blank. {type: 'set', a, v, h, mark: 0|1|2|'yes'|'no'|'blank'}.
  // A choice clears other choices for that value and for that row on that hook. New state, same state (no-op) or null.
  function apply(s, act) {
    if (!s || !act || !Array.isArray(s.marks)) return null;
    const { n, m } = s, ok = (k, lim) => Number.isInteger(k) && k >= 0 && k < lim;
    if (!ok(act.a, m) || !ok(act.v, n) || !ok(act.h, n)) return null;
    const x = act.a * n + act.v, i = x * n + act.h, cur = s.marks[i];
    const to = act.type === 'cycle' ? (cur + 1) % 3 : act.type === 'set' ? (typeof act.mark === 'string' ? MARK[act.mark] : act.mark) : -1;
    if (to !== 0 && to !== 1 && to !== 2) return null;
    if (to === cur) return s;
    const marks = s.marks.slice();
    marks[i] = to;
    if (to === 2) for (let k = 0; k < n; k++) {
      const j = (act.a * n + k) * n + act.h;
      if (k !== act.v && marks[j] === 2) marks[j] = 0;
      if (k !== act.h && marks[x * n + k] === 2) marks[x * n + k] = 0;
    }
    return { n, m, marks };
  }
  const isSolved = (puz, s) => puz.solution.every((h, x) => s.marks[x * s.n + h] === 2);
  // 'open' until every row has a choice on hook h; then 'right' or 'wrong' (row confirmation).
  function hookState(puz, s, h) {
    let right = true;
    for (let a = 0; a < puz.M; a++) {
      let v = 0;
      while (v < s.n && s.marks[(a * s.n + v) * s.n + h] !== 2) v++;
      if (v === s.n) return 'open';
      if (puz.solution[a * puz.N + v] !== h) right = false;
    }
    return right ? 'right' : 'wrong';
  }
  // Story triggers caused by one change: unit (hook-n right), mistake (a full hook is wrong), progress, solved.
  function events(puz, before, after) {
    const out = [], N = puz.N;
    let r0 = 0, r1 = 0;
    for (let h = 0; h < N; h++) {
      const b = hookState(puz, before, h), c = hookState(puz, after, h);
      r0 += b === 'right'; r1 += c === 'right';
      if (c !== b && c !== 'open') out.push({ on: c === 'right' ? 'unit' : 'mistake', key: 'hook-' + (h + 1) });
    }
    for (const q of [0.25, 0.5, 0.75]) if (r0 / N < q && r1 / N >= q) out.push({ on: 'progress', key: String(q) });
    if (isSolved(puz, after) && !isSolved(puz, before)) out.push({ on: 'solved' });
    return out;
  }
  const label = (puz, x) => puz.values[Math.floor(x / puz.N)][x % puz.N];
  const rowKey = (puz, x) => puz.keys[Math.floor(x / puz.N)];
  const chipLabel = (puz, s, a, v, h, text) => fmt(text.chip, { value: puz.values[a][v], hook: h + 1, state: text.marks[['blank', 'no', 'yes'][s.marks[(a * puz.N + v) * puz.N + h]]] });

  // ---- 7. Text: facts, hints, share (every word from CONFIG.text)
  const fmt = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] === undefined ? m : o[k]));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const sentence = (s) => cap(s) + '.';
  const bare = (l) => /\d/.test(l) || /^[A-Z]/.test(l);
  // A value in a sentence: "the cake tin", "Priya's", "the windowsill find"; CONFIG.text.np.labels overrides one.
  function np(puz, x, text, role) {
    const l = label(puz, x), T = text.np, k = rowKey(puz, x), own = puz.np[l] || (T.labels && T.labels[l]);
    const base = own || (bare(l) ? l : fmt(T.article, { label: l }));
    if (k === 'owner' && !own) return fmt(T.owner, { label: l });
    return k === 'place' && role === 'subject' ? fmt(T.placeSubject, { np: base, label: l }) : base;
  }
  // A value as a chip: "Priya", "the cake tin".
  const name = (puz, x, text) => { const l = label(puz, x); return rowKey(puz, x) === 'owner' ? l : puz.np[l] || (bare(l) ? l : fmt(text.np.article, { label: l })); };
  function factText(puz, c, text) {
    const F = text.facts, S = (x) => np(puz, x, text, 'subject');
    if (c.y === undefined) return fmt(F[c.t], { X: S(c.x), o: text.ordinals[c.p], p: c.p + 1 });
    if (c.t === 'same' || c.t === 'notSame') {
      const u = Math.min(c.x, c.y), w = Math.max(c.x, c.y);
      return fmt(F[c.t][rowKey(puz, u) + '-' + rowKey(puz, w)], { A: S(u), B: np(puz, w, text, 'object') });
    }
    return fmt(F[c.t], { X: S(c.x), Y: S(c.y) });
  }
  const list = (hs, L, join) => { const n = hs.map((h) => h + 1); return n.length < 2 ? String(n[0]) : n.slice(0, -1).join(L.sep) + join + n[n.length - 1]; };
  function knownDom(puz, s) { // the player's marks as domains: ruled-out hooks removed, choices fixed and taken from the row
    const N = puz.N, dom = initial(puz);
    for (let x = 0; x < dom.length; x++) for (let h = 0; h < N; h++) if (s.marks[x * N + h] === 1) dom[x] &= ~(1 << h);
    for (let x = 0; x < dom.length; x++) for (let h = 0; h < N; h++) if (s.marks[x * N + h] === 2) {
      const a = Math.floor(x / N);
      for (let w = 0; w < N; w++) dom[a * N + w] &= ~(1 << h);
      dom[x] = 1 << h;
    }
    return dom;
  }
  function mistakes(puz, s) {
    const out = [], N = puz.N;
    puz.solution.forEach((t, x) => { for (let h = 0; h < N; h++) { const k = s.marks[x * N + h]; if ((k === 2 && t !== h) || (k === 1 && t === h)) out.push({ a: Math.floor(x / N), v: x % N, h, mark: k }); } });
    return out;
  }
  // Rung 5, opt-in checking: {count, cells, text}.
  function check(puz, s, text) {
    const w = mistakes(puz, s), C = text.hints.check;
    return { count: w.length, cells: w, text: fmt(w.length ? (w.length === 1 ? C.one : C.some) : C.none, { n: w.length }) };
  }
  // Rung 6, and the QA hook's answer: the choices that finish the board. Moves only; never story text or the key.
  const reveal = (puz, s) => puz.solution.map((h, x) => ({ type: 'set', a: Math.floor(x / puz.N), v: x % puz.N, h, mark: 2 })).filter((q) => s.marks[(q.a * puz.N + q.v) * puz.N + q.h] !== 2);
  // Chips of one value are named once: "the cottage gate, hooks 2 and 3".
  function groups(cells) {
    const out = [];
    for (const c of cells) { const g = out.find((q) => q.a === c.a && q.v === c.v && q.mark === c.mark); if (g) g.hs.push(c.h); else out.push({ a: c.a, v: c.v, mark: c.mark, hs: [c.h] }); }
    return out;
  }
  function cellText(puz, cells, text, move) {
    const H = text.hints;
    return groups(cells).map((g) => {
      const X = name(puz, g.a * puz.N + g.v, text), k = move ? ['blank', 'no', 'yes'][g.mark] : '', T = move ? H.move : H;
      return g.hs.length === 1 ? fmt(move ? T[k] : T.cell, { X, hook: g.hs[0] + 1 }) : fmt(move ? T[k + 'Many'] : T.cells, { X, hooks: list(g.hs, H.list, H.list.and) });
    }).join(H.list.cells);
  }
  // The hint ladder: 1 Where, 2 Why, 3 Which (chips to pulse), 4 What (moves to apply, "with help"). One value per hint,
  // so every hint has one reason. Wrong marks route to the mistake rung first; a hint never builds on a wrong mark.
  function hint(puz, s, text) {
    const H = text.hints, N = puz.N, full = (1 << N) - 1, X = (x) => np(puz, x, text, 'subject');
    const pack = (r, cells, acts, what) => Object.assign(r, { where: cap(r.where), why: cap(r.why), which: { cells, text: fmt(H.which, { cells: cellText(puz, cells, text) }) }, what: { actions: acts, text: fmt(what, { moves: cellText(puz, acts, text, true) }) } });
    if (isSolved(puz, s)) return { kind: 'solved', where: H.solved };
    const wrong = mistakes(puz, s);
    if (wrong.length) return pack({ kind: 'mistake', tier: 0, line: null, where: H.where.mistake, why: H.why.mistake }, wrong, wrong.map((c) => ({ type: 'set', a: c.a, v: c.v, h: c.h, mark: 0 })), H.what.mistake);
    const dom = knownDom(puz, s);
    let step = null;
    for (let x = 0; x < dom.length && !step; x++) if (one(dom[x]) && s.marks[x * N + loBit(dom[x])] !== 2) step = { tier: 1, rule: 'choose', item: x, house: loBit(dom[x]), dom: dom.slice() };
    step = step || nextDeduction(puz, dom, 3);
    if (!step) { // never leave a player stuck: one true choice
      const x = puz.solution.findIndex((h, i) => s.marks[i * N + h] !== 2), q = { type: 'set', a: Math.floor(x / N), v: x % N, h: puz.solution[x], mark: 2 };
      return pack({ kind: 'stuck', tier: 4, line: null, where: H.where.stuck, why: H.why.stuck }, [q], [q], H.what.step);
    }
    if (step.rule === 'clue') { // a constraint that narrows two values: explain the first now, the next hint finds the second
      const c = puz.clues[step.clue], first = [c.x, c.y].find((x) => x !== undefined && step.dom[x] !== dom[x]), d = dom.slice();
      d[first] = step.dom[first];
      step = Object.assign({}, step, { dom: d, item: first });
    }
    const acts = [];
    if (step.rule === 'choose') acts.push({ type: 'set', a: Math.floor(step.item / N), v: step.item % N, h: step.house, mark: 2 });
    else step.dom.forEach((m, x) => {
      if (m === dom[x]) return;
      const a = Math.floor(x / N), v = x % N;
      if (one(m)) acts.push({ type: 'set', a, v, h: loBit(m), mark: 2 });
      else for (const h of bitsOf(dom[x] & ~m)) if (!s.marks[x * N + h]) acts.push({ type: 'set', a, v, h, mark: 1 });
    });
    const r = { kind: 'step', tier: step.tier, rule: step.rule, line: null, lineId: null, withHelp: true };
    // what the board says about a value, in the shorter form: "is on hook 4", "is on hook 3 or 5", "is not on hook 1"
    const state = (x, m) => (pc(m) < N - pc(m) ? fmt(H.then.on, { X: X(x), hook: list(bitsOf(m), H.list, H.list.or) }) : fmt(H.then.off, { X: X(x), hooks: list(bitsOf(full & ~m), H.list, H.list.or) }));
    // the conclusion: direct when the other value is pinned, else what is ruled out and what that leaves
    const then = (x, direct) => {
      const m = step.dom[x], lost = list(bitsOf(dom[x] & ~m), H.list, H.list.or);
      return !one(m) ? fmt(H.then.off, { X: X(x), hooks: lost }) : fmt(direct ? H.then.on : H.then.leaves, { X: X(x), hooks: lost, hook: loBit(m) + 1 });
    };
    if (step.rule === 'clue') {
      const c = puz.clues[step.clue], L = puz.lines[c.line], fact = factText(puz, c, text), main = step.item;
      const other = c.y === undefined ? undefined : main === c.x ? c.y : c.x;
      Object.assign(r, { line: L.n, lineId: L.id, where: fmt(H.where.clue, { line: L.n }) });
      // does the reason need the other value, or only the edge of the hooks? ("…straight after…, so not on hook 5")
      const edge = other === undefined || dom[other] === full || (() => { const d = dom.slice(); d[other] = full; revise(c, d, full); return (d[main] & dom[main]) === step.dom[main]; })();
      if (c.t === 'at') r.why = fmt(H.why.at, { line: L.n, fact, hook: c.p + 1 });
      else if (edge) r.why = fmt(H.why.clue, { line: L.n, fact, then: then(main, false) });
      else {
        const pinned = one(dom[other]);
        r.why = fmt(H.why.known, { line: L.n, fact, known: cap(state(other, dom[other])), then: c.t === 'same' && pinned ? fmt(H.then.too, { X: X(main), hook: loBit(dom[other]) + 1 }) : then(main, pinned) });
      }
    } else {
      const x = step.item, o = { X: name(puz, x, text), hook: step.house + 1, row: text.rows[rowKey(puz, x)].toLowerCase() };
      Object.assign(r, { where: fmt(H.where[step.rule], o), why: fmt(H.why[step.rule], o) });
      if (step.rule === 'whatIf') return pack(r, [{ a: Math.floor(x / N), v: x % N, h: step.house, mark: 1 }], acts, H.what.step);
    }
    return pack(r, acts.map((q) => ({ a: q.a, v: q.v, h: q.h, mark: q.mark })), acts, H.what.step);
  }
  // Share line, opt-in and spoiler-free: "Marrowby Lost Property · Shift 1 · 9:42 · no hints · all five home"
  function shareLine(text, o) {
    const S = text.share, t = Math.max(0, Math.round((o.ms || 0) / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, p2 = (n) => String(n).padStart(2, '0');
    const help = o.revealed ? S.help.revealed : !o.hints ? S.help.none : o.hints === 1 ? S.help.one : fmt(S.help.some, { n: o.hints });
    const count = text.numbers[o.total] || o.total;
    return fmt(S.line, { title: text.title, label: o.label, time: (h ? h + ':' + p2(m) : m) + ':' + p2(t % 60), help, home: fmt(o.home === o.total ? S.home.all : S.home.some, { n: o.home, count }) });
  }

  // ---- 8. Casebook: the generated weekly case (story off)
  const RANK = { at: 0, same: 1, notAt: 2, notSame: 3, directLeft: 4, leftOf: 5, nextTo: 6, oneBetween: 7 };
  // casebook(rng, text, {week, size, tier}) -> an episode that load() proves like a house shift; lines easiest first.
  function casebook(rng, text, o = {}) {
    const N = o.size || 5, P = text.casebook, values = [rng.sample(P.items, N), rng.sample(P.owners, N), rng.sample(P.places, N)];
    const z = generateZebra(rng, { N, M: 3, maxTier: o.tier || 2, minTier: o.tier || 2 }), puz = { N, M: 3, keys: KEYS, values, np: {} };
    const order = z.clues.map((c, i) => [c, i]).sort((p, q) => RANK[p[0].t] - RANK[q[0].t] || p[0].x - q[0].x || (p[0].y || 0) - (q[0].y || 0) || p[1] - q[1]);
    const fact = (c) => [VERB_OF[c.t], label(puz, c.x), c.y === undefined ? c.p + 1 : label(puz, c.y)];
    return { id: 'casebook-' + String(o.week || 'x').toLowerCase(), title: fmt(P.title, { week: o.week || '' }), generated: true,
      sets: { item: values[0], owner: values[1], place: values[2] },
      lines: order.map(([c], i) => ({ id: 'l' + (i + 1), says: sentence(factText(puz, c, text)), facts: [fact(c)] })) };
  }

  // ---- 9. Calendar maths on 'YYYY-MM-DD' keys (no Date): days since 1970-01-01
  function civil(z) {
    z += 719468;
    const era = Math.floor(z / 146097), doe = z - era * 146097, yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
    const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)), mp = Math.floor((5 * doy + 2) / 153), mo = mp + (mp < 10 ? 3 : -9);
    return [yoe + era * 400 + (mo <= 2), mo, doy - Math.floor((153 * mp + 2) / 5) + 1];
  }
  function dayNum(key) { // null for a key that is not a real date
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key));
    if (!m) return null;
    const [Y, Mo, D] = [+m[1], +m[2], +m[3]], y = Y - (Mo <= 2), era = Math.floor(y / 400), yoe = y - era * 400;
    const z = era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + Math.floor((153 * (Mo + (Mo > 2 ? -3 : 9)) + 2) / 5) + D - 1 - 719468;
    return civil(z).join() === [Y, Mo, D].join() ? z : null;
  }
  const keyOf = (z) => civil(z).map((n, i) => String(n).padStart(i ? 2 : 4, '0')).join('-');
  const weekday = (z) => (((z + 4) % 7) + 7) % 7; // 0 = Sunday
  function weekKey(day) { // ISO week: '2027-W05'
    const z = dayNum(day);
    if (z === null) throw new RangeError('Engine.weekKey: need a real YYYY-MM-DD day (got ' + day + ')');
    const thu = z - ((weekday(z) + 6) % 7) + 3, y = civil(thu)[0];
    return y + '-W' + String(Math.floor((thu - dayNum(y + '-01-01')) / 7) + 1).padStart(2, '0');
  }
  const serialDate = (serial, i) => keyOf(dayNum(serial.start) + i * serial.every);
  // The newest shift open on a local day (-1 before the start); every earlier one stays playable (catch-up).
  const serialIndex = (serial, day, count) => Math.max(-1, Math.min(count - 1, Math.floor((dayNum(day) - dayNum(serial.start)) / serial.every)));
  const formatDate = (key, text) => { const z = dayNum(key), D = text.dates; return fmt(D.format, { day: D.days[weekday(z)], d: civil(z)[2], month: D.months[civil(z)[1] - 1] }); };

  // ---- 10. Sealed endings: spoiler protection, not security. Key = the solved board, normalised
  // ("1:UMBRELLA:MRABARA:WAITINGROOM|2:…"); PBKDF2-SHA-256 (100k) -> AES-GCM-256. sealKey is null until solved.
  const ITER = 100000;
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const solutionKey = (puz, pos) => [...Array(puz.N).keys()].map((h) => [h + 1].concat(pos.map((p, x) => (p === h ? norm(label(puz, x)) : null)).filter(Boolean)).join(':')).join('|');
  const sealKey = (puz, s) => (isSolved(puz, s) ? solutionKey(puz, puz.solution) : null);
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function b64(u8) {
    let o = '';
    for (let i = 0; i < u8.length; i += 3) {
      const n = (u8[i] << 16) | ((u8[i + 1] || 0) << 8) | (u8[i + 2] || 0);
      for (let k = 0; k < 4 && i + k - 1 < u8.length; k++) o += B64[(n >> (18 - 6 * k)) & 63];
    }
    return o;
  }
  function unb64(s) {
    const out = [];
    for (let i = 0; i < s.length; i += 4) {
      let n = 0;
      for (let k = 0; k < 4; k++) { const v = i + k < s.length ? B64.indexOf(s[i + k]) : 0; if (v < 0) throw new Error('bad sealed text'); n = (n << 6) | v; }
      for (let k = 0; k < 3 && i + k + 1 < s.length; k++) out.push((n >> (16 - 8 * k)) & 255);
    }
    return Uint8Array.from(out);
  }
  async function aesKey(subtle, key, salt) {
    const base = await subtle.importKey('raw', new TextEncoder().encode(key), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  // seal({text, log}, key, crypto.subtle, (n) => crypto.getRandomValues(new Uint8Array(n))) -> 'v1:salt:iv:ciphertext'
  async function seal(payload, key, subtle, bytes) {
    const salt = bytes(16), iv = bytes(12), ct = await subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(subtle, key, salt), new TextEncoder().encode(JSON.stringify(payload)));
    return ['v1', b64(salt), b64(iv), b64(new Uint8Array(ct))].join(':');
  }
  // open(sealed, sealKey(puz, state), crypto.subtle) -> {text, log}; rejects on a wrong board (the GCM tag fails).
  async function open(sealed, key, subtle) {
    const p = String(sealed).split(':');
    if (p.length !== 4 || p[0] !== 'v1' || !key) throw new Error('Engine.open: not a v1 sealed text, or no key');
    return JSON.parse(new TextDecoder().decode(await subtle.decrypt({ name: 'AES-GCM', iv: unb64(p[2]) }, await aesKey(subtle, key, unb64(p[1])), unb64(p[3]))));
  }

  // ---- 11. Story check, PZ.story.check style (core C12 will take it over): {errors, warnings, mode}. Errors turn the
  // story off for viewers (the puzzle still plays) and show editors the box. Each message: "CONFIG.path … Fix: …".
  const TRIGGERS = Object.freeze({ start: 'card', unit: 'card', progress: 'inline', mistake: 'inline', hint: 'inline', idle: 'inline', solved: 'ending', revealed: 'ending', return: 'inline' });
  const RUNGS = Object.freeze(['where', 'why', 'which', 'what', 'check', 'reveal']);
  const CAPS = { hook: [12, 70], card: [60, 320], intro: [40, 240], inline: [0, 90], ending: [80, 640], recap: [25, 160], log: [0, 90], alt: [0, 120], line: 92, episode: 450 };
  const BEAT_KEYS = ['id', 'on', 'key', 'who', 'text', 'sealed', 'alt', 'log', 'once'];
  // Marks from the name-lint that are not also everyday words (those, like "Memory" or "Keen", are left to its review).
  const MARKS = ('Wordle|Worldle|Spelling Bee|Letter Boxed|Crossplay|Scrabble|Boggle|Bananagrams|Words With Friends|Tetris|Tetrimino|Candy Crush|' +
    'Bejeweled|Flow Free|Rush Hour|Unblock Me|Mastermind|Rubik|KenKen|KenDoku|Kakuro|Slitherlink|Masyu|Nikoli|Picross|Griddlers|Hidato|Numbrix|' +
    'Binairo|Takuzu|Sokoban|Connect Four|Connect 4|Othello|Murdle|Quordle|Nerdle|Akinator|Loopy|Unruly|Calcudoku|Word Wheel|Color Link|Colour Link|' +
    'Codebreaker|Lights Out|Sudoku|Minesweeper|Numberlink|Hashiwokakero|Nurikabe|Hitori|LinkedIn|New York Times|NYT|Cluedo').split('|');
  const plain = (s) => String(s).replace(/~~/g, '');
  const words = (s) => plain(s).trim().split(/\s+/).filter(Boolean).length;
  const chars = (s) => [...plain(s)].length;
  const markHits = (s) => MARKS.filter((m) => new RegExp('(^|[^A-Za-z0-9])' + m.replace(/ /g, '[\\s_-]*') + '(?![A-Za-z0-9])', 'i').test(s));
  const has = (t, l) => new RegExp('(^|[^a-z0-9])' + String(l).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-z0-9])').test(String(t).toLowerCase());
  const q = JSON.stringify;
  function storyCheck(cfg) {
    const errors = [], warnings = [], E = (p, m) => errors.push('CONFIG.' + p + ' ' + m), W = (p, m) => warnings.push('CONFIG.' + p + ' ' + m);
    const st = cfg && cfg.story, eps = (cfg && cfg.episodes) || [], res = (mode) => ({ errors, warnings, mode: errors.length ? 'off' : mode });
    if (st == null) return res('off');
    if (typeof st !== 'object' || Array.isArray(st)) { E('story', 'must be an object such as { mode: "full", cast: [] }. Fix: remove it to play without a story.'); return res('off'); }
    const known = ['mode', 'cast', 'setting', 'serial', 'after'], mode = st.mode === undefined ? 'full' : st.mode;
    for (const k of Object.keys(st)) if (!known.includes(k)) W('story.' + k, 'is not a story setting this game reads.' + mean(k, known));
    if (!['full', 'short', 'off'].includes(mode)) E('story.mode', 'is ' + q(mode) + '. Fix: use "full", "short" or "off".');
    if (st.cast !== undefined && !Array.isArray(st.cast)) E('story.cast', 'must be a list like [{ id: "marsh", name: "O. Marsh" }].');
    const cast = Array.isArray(st.cast) ? st.cast : [], ids = cast.map((c) => c && c.id), names = cast.map((c) => c && String(c.name).toLowerCase());
    cast.forEach((c, i) => {
      const p = 'story.cast[' + i + ']';
      if (!c || !ID.test(c.id)) return E(p + '.id', 'must be lowercase letters, digits and hyphens, 1 to 30 long. Fix: use an id such as "marsh".');
      if (ids.indexOf(c.id) !== i) E(p + '.id', 'repeats "' + c.id + '". Fix: give each person their own id.');
      if (typeof c.name !== 'string' || !c.name.trim() || chars(c.name) > 40) E(p + '.name', 'must be a name of 1 to 40 characters.');
      else if (names.indexOf(names[i]) !== i) E(p + '.name', 'repeats ' + q(c.name) + ', the name of story.cast[' + names.indexOf(names[i]) + ']. Fix: give each person a different name.');
    });
    const s = st.serial, a = st.after;
    if (s !== undefined) {
      if (!s || !ID.test(s.id || '')) E('story.serial.id', 'must be lowercase letters, digits and hyphens. Fix: use an id such as "marrowby".');
      if (dayNum(s && s.start) === null) E('story.serial.start', 'is ' + q(s && s.start) + ', which is not a real date. Fix: write it as "2027-01-27".');
      if (!s || !Number.isInteger(s.every) || s.every < 1 || s.every > 60) E('story.serial.every', 'must be a whole number of days from 1 to 60.');
    }
    if (a !== undefined) {
      if (!a || typeof a.prompt !== 'string' || !a.prompt || chars(a.prompt) > 90) E('story.after.prompt', 'must be text of 1 to 90 characters.');
      else if (a.keep !== undefined && a.keep !== 'device') E('story.after.keep', 'is ' + q(a.keep) + '. Fix: use "device"; lines stay on the player\'s device.');
      else if (a.max !== undefined && (!Number.isInteger(a.max) || a.max < 1 || a.max > 140)) E('story.after.max', 'must be a whole number from 1 to 140.');
    }
    const text = (p, t, [mw, mc], card) => { // caps, links, marks, crossed-out markup -> word count
      if (typeof t !== 'string' || !t.trim()) { E(p, 'must be text.'); return 0; }
      const w = words(t), c = chars(t);
      if (mw && w > mw) E(p, 'is ' + w + ' words; the limit is ' + mw + '. Fix: cut ' + (w - mw) + ' words' + (card ? ' or split it into two beats.' : '.'));
      else if (c > mc) E(p, 'is ' + c + ' characters; the limit is ' + mc + '. Fix: cut ' + (c - mc) + ' characters.');
      if (/https?:\/\/|www\./i.test(t)) E(p, 'contains a web address. Fix: story text holds no links.');
      if ((t.match(/~~/g) || []).length % 2) E(p, 'has an unclosed ~~. Fix: write a crossed-out word as ~~word~~.');
      for (const m of markHits(t)) W(p, 'mentions "' + m + '", another game\'s name. Fix: use a plain word instead.');
      return w;
    };
    // people an episode may not name yet: owners who first appear later and are not in story.cast
    const later = new Map(), met = new Set(cast.map((c) => c && c.name));
    eps.forEach((ep, i) => { for (const o of (ep.sets && ep.sets.owner) || []) if (/^[A-Z]/.test(o) && !met.has(o)) { met.add(o); for (let k = 0; k < i; k++) later.set(k, (later.get(k) || []).concat(o)); } });
    eps.forEach((ep, i) => {
      const P = 'episodes[' + i + ']', N = ep.sets && Array.isArray(ep.sets.item) ? ep.sets.item.length : 0;
      let total = 0;
      if (ep.hook !== undefined) total += text(P + '.hook', ep.hook, CAPS.hook);
      else if (!ep.practice) E(P + '.hook', 'is missing. Fix: add a hook line of at most 12 words, such as "Five lost things hang at the station tonight. One has no name."');
      if (ep.short !== undefined) text(P + '.short', ep.short, CAPS.inline);
      else if (mode === 'short') W(P + '.short', 'is missing, so short mode shows the default solve line. Fix: add one sentence of at most 90 characters.');
      if (ep.recap !== undefined) text(P + '.recap', ep.recap, CAPS.recap);
      if (ep.next !== undefined) {
        text(P + '.next', ep.next, CAPS.inline);
        for (const m of String(ep.next).match(/\{\w+\}/g) || []) if (m !== '{date}') E(P + '.next', 'uses ' + m + '. Fix: the only placeholder here is {date}.');
      }
      (ep.lines || []).forEach((ln, li) => {
        const lp = P + '.lines[' + li + '].says', t = ln && ln.says;
        if (typeof t !== 'string') return;
        if (chars(t) > CAPS.line) E(lp, 'is ' + chars(t) + ' characters; a logbook line holds at most 92. Fix: cut ' + (chars(t) - 92) + ' characters.');
        if ((t.match(/~~/g) || []).length % 2) E(lp, 'has an unclosed ~~. Fix: write a crossed-out word as ~~word~~.');
        for (const f of ln.facts || []) for (const v of [f[1], f[2]]) {
          const said = typeof v === 'number' ? has(t, v) || has(t, ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][v]) || (v === N && has(t, 'last')) : typeof v !== 'string' || has(t, v) || has(t, v.split(' ').pop());
          if (!said) W(lp, 'does not mention ' + (typeof v === 'number' ? 'hook ' + v : q(v)) + ', which its facts name. Fix: name it in the line, or check the fact.');
        }
      });
      const beats = ep.beats === undefined ? [] : ep.beats;
      if (!Array.isArray(beats)) return E(P + '.beats', 'must be a list of beats.');
      const bid = beats.map((b) => b && b.id), labels = KEYS.flatMap((k) => (ep.sets && ep.sets[k]) || []);
      const r = beats.some((b) => b && b.on === 'unit') ? load(ep, [1, 4]) : null;
      beats.forEach((b, j) => {
        const p = P + '.beats[' + j + ']';
        if (!b || typeof b !== 'object') return E(p, 'must be an object like { id: "open", on: "start", text: "…" }.');
        for (const k of Object.keys(b)) if (!BEAT_KEYS.includes(k)) W(p + '.' + k, 'is not a beat setting this game reads.' + mean(k, BEAT_KEYS));
        if (!ID.test(b.id || '')) E(p + '.id', 'must be lowercase letters, digits and hyphens, 1 to 30 long. Fix: use an id such as "dawn".');
        else if (bid.indexOf(b.id) !== j) E(p + '.id', 'repeats "' + b.id + '". Fix: give each beat its own id.');
        const kind = TRIGGERS[b.on], on = Object.keys(TRIGGERS);
        if (!kind) return E(p + '.on', 'is ' + q(b.on) + ', which this game never fires. Fix: use one of ' + on.join(', ') + '.' + mean(b.on, on, ' Did you mean '));
        if (b.on === 'unit') { if (!/^hook-\d+$/.test(b.key || '') || +b.key.slice(5) < 1 || +b.key.slice(5) > N) E(p + '.key', q(b.key) + ' is not a unit of this puzzle. Fix: use hook-1 to hook-' + N + '.'); }
        else if (b.on === 'progress') { if (!['0.25', '0.5', '0.75'].includes(String(b.key))) E(p + '.key', q(b.key) + ' is not a progress mark. Fix: use "0.25", "0.5" or "0.75".'); }
        else if (b.key !== undefined) W(p + '.key', 'is ignored: only unit and progress beats have a key.');
        if (b.who !== undefined && !ids.includes(b.who)) E(p + '.who', q(b.who) + ' is not in story.cast.' + (mean(b.who, ids) || ' Fix: add them to story.cast or remove who.'));
        if ((b.text === undefined) === (b.sealed === undefined)) E(p, 'needs either text or sealed (not both). Fix: add text: "…".');
        if (b.sealed !== undefined) {
          if (!/^v1:[\w-]+:[\w-]+:[\w-]+$/.test(String(b.sealed))) E(p + '.sealed', 'is not a sealed text ("v1:salt:iv:text"). Fix: seal the ending again, or write it as plain text: "…".');
          else if (kind !== 'ending') W(p + '.sealed', 'is sealed, but only solved and revealed beats open from the solved board. Fix: use text.');
          else if (unb64(String(b.sealed).split(':')[3]).length > 1400) E(p + '.sealed', 'holds a very long ending. Fix: keep an ending to 80 words over at most 2 cards, then seal it again.');
        }
        if (typeof b.text === 'string') {
          if (kind === 'ending') {
            const cards = b.text.split(/\n\s*\n/);
            if (cards.length > 2) E(p + '.text', 'has ' + cards.length + ' cards; an ending has at most 2. Fix: join or cut a card.');
            for (const cd of cards) if (words(cd) > 60) E(p + '.text', 'has a card of ' + words(cd) + ' words; a card holds at most 60. Fix: cut ' + (words(cd) - 60) + ' words.');
          }
          total += text(p + '.text', b.text, CAPS[kind === 'ending' ? 'ending' : b.on === 'start' ? 'intro' : kind], kind === 'card');
          // spoilers: a unit beat names only its own hook's values; mid-shift notes name none
          const own = b.on === 'unit' && r && r.ok ? r.puz.solution.map((h, x) => (h === +b.key.slice(5) - 1 ? label(r.puz, x) : '')) : null;
          for (const l of labels) if (has(b.text, l)) {
            if (own && !own.includes(l)) W(p + '.text', 'mentions ' + q(l) + ', which ' + b.key + ' does not reveal. Fix: move the line to that hook\'s beat or remove the word.');
            if (kind === 'inline' && b.on !== 'return') W(p + '.text', 'mentions ' + q(l) + ' before the shift is solved. Fix: keep mid-shift notes free of items, owners and places.');
          }
          for (const o of later.get(i) || []) if (has(b.text, o)) W(p + '.text', 'mentions ' + o + ', who first appears in a later episode. Fix: add them to story.cast or leave them out here.');
        }
        if (b.alt !== undefined) text(p + '.alt', b.alt, CAPS.alt);
        if (b.log !== undefined) text(p + '.log', b.log, CAPS.log);
      });
      if (!ep.practice && !beats.some((b) => b && b.on === 'solved')) W(P + '.beats', 'has no "solved" beat, so the default win line shows. Fix: add { id: "dawn", on: "solved", text: "…" }.');
      if (total > CAPS.episode) E(P, 'has ' + total + ' story words; an episode holds at most 450 (logbook lines not counted). Fix: cut ' + (total - CAPS.episode) + ' words.');
    });
    return res(mode);
  }
  // lint(cfg) -> content warnings: lines a shift does not need, shifts easier than their band.
  function lint(cfg) {
    const out = [];
    (cfg.episodes || []).forEach((ep, i) => {
      const b = band(cfg.episodes, i), r = load(ep, b), P = 'CONFIG.episodes[' + i + ']';
      if (!r.ok) return;
      if (r.proof.tier < b[0]) out.push(P + ' is graded T' + r.proof.tier + '; this shift expects T' + b[0] + '. Fix: remove a line it does not need, or accept an easy shift.');
      r.proof.needed.forEach((nd, li) => { if (nd === false && !ep.lines[li].colour) out.push(P + '.lines[' + li + '] is not needed: without it the shift still has one solution in its band. Fix: remove it, or add colour: true to keep it as colour.'); });
    });
    return out;
  }

  // ---- 12. Story runner helpers (pure; the page draws them with textContent)
  const LEVEL = { off: 0, short: 1, full: 2 };
  // The viewer's Story setting can only lower the CONFIG mode; a story with errors plays off.
  const storyMode = (cfgMode, pref, ok = true) => (ok ? ['off', 'short', 'full'][Math.min(LEVEL[cfgMode] ?? 2, LEVEL[pref] ?? 2)] : 'off');
  // beatsFor(ep, {on, key}, seenIds, mode) -> unseen beats [{id, kind: card|inline|ending, text|sealed, who, alt, log}]
  function beatsFor(ep, ev, seen = [], mode = 'full') {
    if (mode === 'short') {
      const t = ev.on === 'start' ? ['short-hook', ep.hook] : ev.on === 'solved' || ev.on === 'revealed' ? ['short-end', ep.short] : [];
      return t[1] && !seen.includes(t[0]) ? [{ id: t[0], kind: 'inline', text: t[1] }] : [];
    }
    return mode === 'off' ? [] : (ep.beats || []).filter((b) => b.on === ev.on && (b.key === undefined || String(b.key) === String(ev.key)) && !seen.includes(b.id)).map((b) => Object.assign({ kind: TRIGGERS[b.on] }, b));
  }
  // "Story so far": seen beats in order; a sealed ending appears once opened ({[id]: {text, log}}).
  const journal = (ep, seen, opened = {}) => seen.map((id) => (ep.beats || []).find((b) => b.id === id)).filter(Boolean)
    .map((b) => (b.sealed ? opened[b.id] && Object.assign({ id: b.id }, opened[b.id]) : { id: b.id, text: b.text, log: b.log || b.text })).filter(Boolean);
  // "my ~~last~~ shift" -> parts; the page renders struck parts as <s> with a hidden "crossed out:" prefix.
  const markup = (s) => String(s).split('~~').map((t, i) => ({ text: t, struck: i % 2 === 1 })).filter((p) => p.text);

  // ---- 13. SPEC for PZ.config.check. Text is a table: 40 = string up to 40; '?80' = may be empty; '60 value hook' =
  // must keep {value} and {hook}; '#7x12' = exactly 7 strings of up to 12 (#0 = 1 to 40 strings).
  const TEXT = {
    title: 40, subtitle: '?80', rule: 600, start: 30, rungs: { where: 18, why: 18, which: 18, what: 18, check: 18, reveal: 18 },
    rows: { item: 20, owner: 20, place: 20 }, marks: { blank: 20, no: 20, yes: 20 }, chip: '60 value hook state', hook: '20 n', line: '20 n',
    skipStory: 18, continue: 18, journal: 30, storyMenu: 18, storyModes: { full: 18, short: 18, off: 18 },
    sealedWait: 60, windowEmpty: 90, winTitle: 40, winLine: 90, helpedLine: 90, sceneAlt: { dawn: 120, window: '120 name', empty: 120 },
    ordinals: '#6x40', numbers: '#7x12', np: { article: '30 label', owner: '30 label', placeSubject: 40, labels: null },
    facts: { at: '80 X o', notAt: '80 X o', same: { 'item-owner': '80 A B', 'item-place': '80 A B', 'owner-place': '80 A B' },
      notSame: { 'item-owner': '80 A B', 'item-place': '80 A B', 'owner-place': '80 A B' }, directLeft: '80 X Y', leftOf: '80 X Y', nextTo: '80 X Y', oneBetween: '80 X Y' },
    hints: {
      where: { clue: '60 line', only: '60 hook', choose: '60 X', placed: '60 hook', whatIf: '60 X', mistake: 90, stuck: 90 },
      why: { clue: '140 line fact then', at: '140 line fact hook', known: '140 line fact known then', only: '140 hook row', choose: '140 X', placed: '140 X hook', whatIf: '140 X hook', mistake: 140, stuck: 140 },
      then: { on: '60 X hook', off: '60 X hooks', too: '60 X', leaves: '80 X hooks hook' },
      which: '200 cells', cell: '60 X hook', cells: '60 X hooks', move: { yes: '60 X hook', no: '60 X hook', blank: '60 X hook', noMany: '60 X hooks', blankMany: '60 X hooks' },
      what: { step: '200 moves', mistake: '200 moves' }, check: { none: 90, one: 90, some: '90 n' }, reveal: 90, solved: 90, list: { sep: 5, or: 8, and: 8, cells: 5 },
    },
    share: { line: '120 title label time help home', shift: '30 n', casebook: '30 week', help: { none: 30, one: 30, some: '30 n', revealed: 30 }, home: { all: '40 count', some: '40 n count' } },
    dates: { format: '40 day d month', days: '#7x20', months: '#12x20' },
    casebook: { title: '40 week', subtitle: 90, items: '#0x30', owners: '#0x30', places: '#0x30' },
  };
  function specOf(t) {
    if (t === null) return { type: 'object', default: {} };
    if (typeof t === 'object') { const props = {}; for (const k in t) props[k] = specOf(t[k]); return { type: 'object', required: true, props }; }
    const [head, ...keep] = String(t).split(' ');
    if (head[0] === '#') { const [n, len] = head.slice(1).split('x').map(Number); return { type: 'array', required: true, min: n || 1, max: n || 40, items: { type: 'string', min: 1, max: len } }; }
    const r = { type: 'string', required: true, min: head[0] === '?' ? 0 : 1, max: +head.replace('?', '') };
    if (keep.length) r.check = (v) => { const miss = keep.filter((k) => !v.includes('{' + k + '}')); return miss.length ? 'must keep ' + miss.map((k) => '{' + k + '}').join(' and ') + '.' : undefined; };
    return r;
  }
  const findFact = (f, root) => { // [episode, line, fact] of a frozen fact copy inside root.episodes
    for (let i = 0; i < root.episodes.length; i++) for (let l = 0; l < (root.episodes[i].lines || []).length; l++) { const k = (root.episodes[i].lines[l].facts || []).indexOf(f); if (k >= 0) return [i, l, k]; }
    return null;
  };
  const strings = (min, max, n) => ({ type: 'array', required: true, min, max, unique: true, items: { type: 'string', min: 1, max: n } });
  const SPEC = Object.freeze({
    lang: { type: 'string', default: 'en', pattern: '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$', hint: 'a language code such as "en" or "es"' },
    text: specOf(TEXT),
    // The visual design is chosen later (core's PZ.theme reads it); here every colour must at least be a colour.
    theme: { type: 'object', default: {}, check(t) {
      for (const md of ['light', 'dark']) for (const [k, v] of Object.entries((t && t[md]) || {})) {
        if (typeof v === 'string' && !/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) && !/^(rgb|hsl|oklch)a?\(/i.test(v)) return md + '.' + k + ' is ' + q(v) + ', which is not a colour. Fix: use a hex colour such as "#2f6f6a".';
      }
      return undefined;
    } },
    rules: { type: 'object', default: {}, props: {
      gen: { type: 'int', default: GEN, min: 1, max: 999 }, confirm: { type: 'string', default: 'row', enum: ['row'] }, hints: { type: 'bool', default: true },
      checking: { type: 'string', default: 'opt-in', enum: ['opt-in', 'off'] }, timer: { type: 'string', default: 'hidden', enum: ['hidden', 'shown'] },
      casebook: { type: 'object', default: {}, props: { size: { type: 'int', default: 5, min: 4, max: 6 }, tier: { type: 'int', default: 2, min: 2, max: 3 } } },
      teamFeatures: { type: 'bool', default: false },
    } },
    story: { type: 'object' }, // Engine.storyCheck checks it, so a story fault turns the story off instead of stopping play
    episodes: { type: 'array', required: true, min: 1, max: 60, unique: 'id', items: { type: 'object', props: {
      id: { type: 'string', required: true, pattern: ID.source, hint: 'lowercase letters, digits and hyphens, 1 to 30 long', example: 'seed-tray' },
      title: { type: 'string', required: true, min: 1, max: 40, example: 'The seed tray' },
      practice: { type: 'bool' }, hook: { type: 'string' }, short: { type: 'string' }, recap: { type: 'string' }, next: { type: 'string' }, np: { type: 'object' },
      sets: { type: 'object', required: true, props: { item: strings(3, 6, 30), owner: strings(3, 6, 30), place: Object.assign(strings(3, 6, 30), { required: false }) } },
      lines: { type: 'array', required: true, min: 1, max: 16, unique: 'id', items: { type: 'object', props: {
        id: { type: 'string', required: true, pattern: ID.source, hint: 'lowercase letters, digits and hyphens', example: 'l1' },
        says: { type: 'string', required: true, min: 1, max: 92 }, colour: { type: 'bool' },
        facts: { type: 'array', required: true, min: 0, max: 2, items: { type: 'array', check(f, root) {
          const at = findFact(f, root), pr = at && compile(root.episodes[at[0]]).problems.find((p) => p.path === '.lines[' + at[1] + '].facts[' + at[2] + ']');
          return pr ? pr.msg : undefined;
        } } },
      } } },
      beats: { type: 'array' },
    }, check(ep, root) { // problems outside the facts; then uniqueness and band, named with the fix
      const c = compile(ep), own = c.problems.find((p) => !/^\.lines\[\d+\]\.facts/.test(p.path));
      if (own) return own.path.slice(1) + ' ' + own.msg;
      if (c.problems.length) return undefined;
      const r = load(ep, band(root.episodes, root.episodes.indexOf(ep)), root.text);
      return r.ok ? undefined : r.message;
    } } },
  });

  // ---- 14. selfTest(cfg, PZ) -> [{ref, name, ok, detail}] in well under 1 s; test/run.js runs the long version
  const GOLDEN = { weeks: ['2027-W05', '2027-W06', '2027-W07', '2027-W30', '2028-W01'], hash: 751894542 };
  // Goldens cover the generator (solution + constraint structure), so new word pools never break them.
  const goldenHash = (PZ) => PZ.rng.hash(q(GOLDEN.weeks.map((w) => {
    const z = generateZebra(PZ.rng.create(PZ.rng.seed('marrowby', GEN, 'golden', w)), { N: 5, M: 3, maxTier: 2, minTier: 2 });
    return [z.solution, z.clues.map((c) => [c.t, c.x, c.y === undefined ? -1 : c.y, c.p === undefined ? -1 : c.p])];
  })));
  const casebookFor = (PZ, cfg, week) => casebook(PZ.rng.create(PZ.rng.seed('marrowby', cfg.rules.gen, 'casebook', week)), cfg.text, { week, size: cfg.rules.casebook.size, tier: cfg.rules.casebook.tier });
  function solveByHints(puz, text, limit = 400) { // a player who only presses rung 4 ("What"), from an empty board
    let s = newState(puz), n = 0;
    for (; n < limit && !isSolved(puz, s); n++) for (const a of hint(puz, s, text).what.actions) s = apply(s, a) || s;
    return { solved: isSolved(puz, s), hints: n };
  }
  function selfTest(cfg, PZ) {
    const out = [], ok = (ref, name, pass, detail) => out.push({ ref, name, ok: !!pass, detail: detail === undefined ? undefined : String(detail) }), eps = cfg.episodes;
    eps.forEach((ep, i) => {
      const b = band(eps, i), r = load(ep, b, cfg.text), p = r.proof, P = 'episode "' + ep.id + '"';
      ok(17, P + ' has exactly one solution', p && p.count === 1, r.message || 'count 1');
      if (!p || p.count !== 1) return;
      ok(18, P + ' is in its band (T' + b.join('-T') + ') and two-sided', p.inBand && p.twoSided, 'T' + p.tier + ', steps ' + q(p.steps));
      ok(17, P + ' needs every line', p.needed.every((nd, li) => nd !== false || ep.lines[li].colour), p.needed.map(Number).join(''));
      ok(24, P + ' maps every fact to its logbook line', r.puz.clues.every((c, k) => r.puz.lines[c.line].clues.includes(k)) && r.puz.clues.length === ep.lines.reduce((s, l) => s + l.facts.length, 0), r.puz.clues.length + ' facts on ' + ep.lines.length + ' lines');
      const sh = solveByHints(r.puz, cfg.text), s0 = newState(r.puz), w = apply(s0, { type: 'set', a: 0, v: 0, h: (r.puz.solution[0] + 1) % r.puz.N, mark: 2 });
      ok(24, P + ': a hint-following player solves it from empty', sh.solved, sh.hints + ' hints');
      ok(9, P + ': a wrong mark routes the hint to the mistake rung', hint(r.puz, w, cfg.text).kind === 'mistake');
      ok(9, P + ': the sealed key needs the solved board', sealKey(r.puz, s0) === null && sealKey(r.puz, w) === null);
    });
    const sc = storyCheck(cfg), ln = lint(cfg);
    ok(54, 'story check: no errors', !sc.errors.length, sc.errors.slice(0, 3).join(' | ') || 'mode ' + sc.mode);
    ok(54, 'story check: no warnings', !sc.warnings.length, sc.warnings.slice(0, 3).join(' | ') || '0');
    ok(54, 'content lint: no warnings', !ln.length, ln.slice(0, 2).join(' | ') || '0');
    const sig = (c) => q(c.episodes.map((ep, i) => { const r = load(ep, band(c.episodes, i)); return r.ok && [r.puz.clues, r.puz.solution]; }));
    ok(19, 'story never reaches the solver: identical puzzles in full, short and off', ['full', 'short', 'off'].every((m) => sig(Object.assign({}, cfg, { story: Object.assign({}, cfg.story, { mode: m }), episodes: eps.map((e) => Object.assign({}, e, { beats: [] })) })) === sig(cfg)));
    const ep0 = eps.findIndex((e) => !e.practice), bad = (f) => { const c = JSON.parse(q({ story: cfg.story, episodes: eps.slice(0, ep0 + 1) })); f(c.episodes[ep0].beats); return storyCheck(c); };
    ok(20, 'story check names a bad unit key, story off', bad((bs) => bs.push({ id: 'zz', on: 'unit', key: 'hook-9', text: 'x' })).errors.some((m) => /hook-9" is not a unit/.test(m)));
    ok(20, 'story check names an over-long card', bad((bs) => bs.push({ id: 'zz', on: 'unit', key: 'hook-1', text: 'word '.repeat(70) })).errors.some((m) => /is 70 words; the limit is 60/.test(m)));
    const h = goldenHash(PZ), T = cfg.rules.casebook.tier, n = 24;
    ok(9, 'generator goldens (PZ.rng.create, GEN ' + GEN + ')', h === GOLDEN.hash, 'hash ' + h);
    ok(9, 'casebook: the same week gives the same case', q(casebookFor(PZ, cfg, '2027-W05')) === q(casebookFor(PZ, cfg, '2027-W05')));
    let good = 0;
    for (let k = 0; k < n; k++) { const r = load(casebookFor(PZ, cfg, 'self-' + k), [T, T], cfg.text); good += !!(r.ok && r.proof.twoSided && solveByHints(r.puz, cfg.text).solved); }
    ok(17, n + ' generated casebook weeks: unique, T' + T + ', two-sided, hint-solvable', good === n, good + '/' + n);
    ok(20, 'calendar: ISO weeks and serial dates', weekKey('2027-01-27') === '2027-W04' && weekKey('2026-12-31') === '2026-W53' && weekKey('2027-01-04') === '2027-W01' && serialDate({ start: '2027-01-27', every: 14 }, 1) === '2027-02-10' && dayNum('2027-02-29') === null);
    return out;
  }

  return Object.freeze({
    GEN, KEYS, VERB, MARK, TRIGGERS, RUNGS, CAPS, SPEC, ITER, GOLDEN,
    countSolutions, propagate, nextDeduction, trace, grade, gradePuzzle, generateZebra, holds, initial,
    compile, prove, load, band, lint, newState, apply, isSolved, hookState, events, chipLabel, knownDom, mistakes,
    hint, check, reveal, factText, shareLine, casebook, generate: casebook, casebookFor, solveByHints,
    weekKey, dayNum, serialDate, serialIndex, formatDate, solutionKey, sealKey, seal, open,
    storyCheck, storyMode, beatsFor, journal, markup, markHits, selfTest, goldenHash,
  });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Engine;
