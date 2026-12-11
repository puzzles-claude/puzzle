/*! == ENGINE == Marrowby Lost Property engine 2.0.0 (GEN 1). @puzzle, MIT licence.
 * Solver, counter, generator and deduction ladder adapted from research/algorithms/deduction-and-ai-native.code.js
 * (@puzzle, MIT); every random draw comes from PZ.rng.create, never mulberry32 or Math.random. */
/* Pure: no DOM, no clock, no Math.random; the page, a Worker and node run this same file. Words a player
 * reads come from CONFIG.text. The solver never reads story or beats; core's PZ.story (the pz-story block) checks, runs
 * and opens the story, and storyOpts answers its questions about a shift. API and wiring: README.md. */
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
        const x = who(f[1]), y = who(f[2]), c = { t, x, line: li, fact: fi }, ab = (q) => JSON.stringify(q) + ', which is not in this shift\'s sets.' + (mean(q, labels) || ' Fix: use a label from sets, spelled the same.');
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
  // The value ids that logbook line i (0-based) names in its facts, in board order: the rows the page opens under it.
  // From the facts only, never the solution.
  const lineValues = (puz, i) => [...new Set(puz.lines[i].clues.flatMap((k) => [puz.clues[k].x, puz.clues[k].y]).filter((x) => x !== undefined))].sort((p, r) => p - r);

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
  // Where and Why name a line, a value or a relation, never a hook (HOOK; selfTest); Which and What name the cells.
  // {X} and {Y} in Where and Why are the logbook's noun phrases ("Priya's", "the windowsill find"), as in factText, so
  // "it" and "its" fit; the choose hints use the chip name instead ("Look at Priya.").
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
    if (step.rule === 'clue') { // the line's own fact, then the relation it sets up ({rel}), never the hooks it rules out
      const c = puz.clues[step.clue], L = puz.lines[c.line], main = step.item, other = c.y === undefined ? undefined : main === c.x ? c.y : c.x;
      const o = { line: L.n, fact: factText(puz, c, text), rel: fmt(H.rel[c.t] || '', { X: X(c.x), Y: c.y === undefined ? '' : X(c.y) }) };
      // does the reason also need what the player's marks already say about the other value ({known})?
      const alone = other === undefined || dom[other] === full || (() => { const d = dom.slice(); d[other] = full; revise(c, d, full); return (d[main] & dom[main]) === step.dom[main]; })();
      if (!alone) o.known = fmt(one(dom[other]) ? H.known.placed : H.known.narrowed, { X: X(other) });
      Object.assign(r, { line: L.n, lineId: L.id, where: fmt(H.where.clue, o), why: fmt(c.t === 'at' ? H.why.at : alone ? H.why.clue : H.why.known, o) });
    } else {
      const x = step.item, o = { X: step.rule === 'choose' ? name(puz, x, text) : X(x), row: text.rows[rowKey(puz, x)].toLowerCase() };
      Object.assign(r, { where: fmt(H.where[step.rule], o), why: fmt(H.why[step.rule], o) });
      if (step.rule === 'whatIf') return pack(r, [{ a: Math.floor(x / N), v: x % N, h: step.house, mark: 1 }], acts, H.what.step);
    }
    return pack(r, acts.map((q) => ({ a: q.a, v: q.v, h: q.h, mark: q.mark })), acts, H.what.step);
  }
  const HOOK = /\bhooks? \d/i; // Where and Why never match this
  const RUNGS = Object.freeze(['where', 'why', 'which', 'what', 'check', 'reveal']);
  // Share line, opt-in and spoiler-free: "Marrowby Lost Property · Shift 1 · 9:42 · no hints · all five home"
  function shareLine(text, o) {
    const S = text.share, t = Math.max(0, Math.floor((o.ms || 0) / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, p2 = (n) => String(n).padStart(2, '0');
    const help = o.revealed ? S.help.revealed : !o.hints ? S.help.none : o.hints === 1 ? S.help.one : fmt(S.help.some, { n: o.hints });
    const count = text.numbers[o.total] || o.total;
    return fmt(S.line, { title: text.title, label: o.label, time: (h ? h + ':' + p2(m) : m) + ':' + p2(t % 60), help, home: fmt(o.home === o.total ? S.home.all : S.home.some, { n: o.home, count }) });
  }

  // ---- 8. Casebook: the generated weekly case (story off)
  // The Hooks page lists each block's rows in sets order, so that order must not give the answer away: at most one row
  // on either diagonal (hook order, reverse order), no shifted diagonal (from 4 hooks), and no two blocks in one order.
  // rowFault([[hook of each row] per block]) -> null, or [block index, what gives it away]
  function rowFault(blocks) {
    for (let a = 0; a < blocks.length; a++) {
      const b = blocks[a], N = b.length, on = (f) => b.filter((h, r) => h === f(r)).length, j = blocks.findIndex((c) => c.join() === b.join());
      const line = (s) => new Set(b.map((h, r) => (h - s * r + N * N) % N)).size === 1;
      const why = on((r) => r) > 1 ? 'hook order' : on((r) => N - 1 - r) > 1 ? 'reverse hook order' : N > 3 && (line(1) || line(-1)) ? 'a shifted diagonal' : j < a ? 'the same order as sets.' + KEYS[j] : '';
      if (why) return [a, why];
    }
    return null;
  }
  const blocksOf = (puz, pos) => [...Array(puz.M).keys()].map((a) => pos.slice(a * puz.N, (a + 1) * puz.N));
  const RANK = { at: 0, same: 1, notAt: 2, notSame: 3, directLeft: 4, leftOf: 5, nextTo: 6, oneBetween: 7 };
  // casebook(rng, text, {week, size, tier}) -> an episode that load() proves like a house shift; lines easiest first.
  function casebook(rng, text, o = {}) {
    const N = o.size || 5, P = text.casebook, values = [rng.sample(P.items, N), rng.sample(P.owners, N), rng.sample(P.places, N)];
    const z = generateZebra(rng, { N, M: 3, maxTier: o.tier || 2, minTier: o.tier || 2 }), puz = { N, M: 3, keys: KEYS, values, np: {} };
    const order = z.clues.map((c, i) => [c, i]).sort((p, q) => RANK[p[0].t] - RANK[q[0].t] || p[0].x - q[0].x || (p[0].y || 0) - (q[0].y || 0) || p[1] - q[1]);
    const fact = (c) => [VERB_OF[c.t], label(puz, c.x), c.y === undefined ? c.p + 1 : label(puz, c.y)], blocks = [], shown = [];
    for (let a = 0; a < 3; a++) { // facts name labels, so the rows can be listed in any order: one that gives nothing away
      let rows = [...Array(N).keys()];
      for (let t = 0; t < 60 && rowFault(blocks.concat([rows.map((v) => z.solution[a * N + v])])); t++) rows = rng.shuffle(rows.slice());
      blocks.push(rows.map((v) => z.solution[a * N + v])); shown.push(rows.map((v) => values[a][v]));
    }
    return { id: 'casebook-' + String(o.week || 'x').toLowerCase(), title: fmt(P.title, { week: o.week ? +String(o.week).split('W')[1] : '' }), generated: true,
      sets: { item: shown[0], owner: shown[1], place: shown[2] },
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
  // The newest shift whose date has come on a local day; 0 before the start, because shift 1 is open on every date.
  const serialIndex = (serial, day, count) => Math.max(0, Math.min(count - 1, Math.floor((dayNum(day) - dayNum(serial.start)) / serial.every)));
  // "Wednesday 10 February"; short: "Wed 10 Feb" (text.dates.daysShort, monthsShort)
  const formatDate = (key, text, short) => { const z = dayNum(key), D = text.dates, c = civil(z); return fmt(D.format, { day: D[short ? 'daysShort' : 'days'][weekday(z)], d: c[2], month: D[short ? 'monthsShort' : 'months'][c[1] - 1] }); };
  // shifts(cfg, day, done) -> one {id, n, practice, state: 'open'|'waiting'|'done', date, note} per episode, in order.
  // done: {[episode id]: true} once solved or revealed. Practice and shift 1 are open on every date; shift n >= 2 opens on
  // serialDate(serial, n - 1) and only once shift n - 1 is done, because its intro and ending assume the earlier ones.
  // note: ui.shiftNew, ui.shiftSigned (practice: ui.shiftDone), the short date while it is ahead, then ui.shiftLocked.
  function shifts(cfg, day, done = {}) {
    const S = cfg.story && cfg.story.serial, T = cfg.text, U = T.ui;
    let k = 0, prev = true;
    return cfg.episodes.map((ep) => {
      const n = ep.practice ? 0 : ++k, date = S && n > 1 ? serialDate(S, n - 1) : null, dated = !date || dayNum(day) >= dayNum(date);
      const state = done[ep.id] ? 'done' : ep.practice || (dated && prev) ? 'open' : 'waiting';
      if (n) prev = !!done[ep.id];
      return { id: ep.id, n, practice: !n, state, date, note: state === 'done' ? (n ? U.shiftSigned : U.shiftDone) : state === 'open' ? U.shiftNew : dated ? fmt(U.shiftLocked, { n: n - 1 }) : formatDate(date, T, true) };
    });
  }

  // ---- 10. The key of a sealed ending: the solved board, normalised ("1:UMBRELLA:MRABARA:WAITINGROOM|2:…"), null until
  // solved. PZ.story.seal and PZ.story.open do the PBKDF2 -> AES-GCM part: spoiler protection, not security.
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const solutionKey = (puz, pos) => [...Array(puz.N).keys()].map((h) => [h + 1].concat(pos.map((p, x) => (p === h ? norm(label(puz, x)) : null)).filter(Boolean)).join(':')).join('|');
  const sealKey = (puz, s) => (isSolved(puz, s) ? solutionKey(puz, puz.solution) : null);

  // ---- 11. Story: core's PZ.story (the pz-story block) checks it, runs it, keeps the journal and opens sealed endings
  // (PZ.story.open(beat.sealed, sealKey(puz, state))). The engine only answers PZ.story.check's questions about a shift:
  // PZ.config.load(CONFIG, Engine.SPEC, {app: 'marrowby', story: Engine.storyOpts}). Sealing lives in authoring/seal.js.
  const solved = new WeakMap(); // episode -> {puz, pos} of its one solution, or null
  function solutionOf(ep) {
    if (!solved.has(ep)) { const { puz } = compile(ep), c = puz && countSolutions(puz, 2); solved.set(ep, c && c.count === 1 ? { puz, pos: c.sols[0] } : null); }
    return solved.get(ep);
  }
  const labelsOf = (ep) => KEYS.flatMap((k) => (ep && ep.sets && ep.sets[k]) || []);
  const storyOpts = Object.freeze({
    content: 'episodes',
    triggers: Object.freeze(['start', 'unit', 'progress', 'mistake', 'hint', 'idle', 'solved', 'revealed', 'return']),
    keys: (ep, on) => (on === 'unit' ? ((ep.sets && ep.sets.item) || []).map((_, h) => 'hook-' + (h + 1)) : []), // unit keys
    labels: labelsOf, // every item, owner and place: the spoiler lint's words
    reveals: (ep, key) => { // what a unit beat may name: the values on its own hook (everything if the shift is not unique)
      const s = typeof ep === 'object' && ep && solutionOf(ep), h = +String(key).slice(5) - 1;
      return s ? s.pos.map((p, x) => (p === h ? label(s.puz, x) : '')).filter(Boolean) : labelsOf(ep);
    },
  });

  // lint(cfg) -> editor warnings, each "CONFIG.path … Fix: …": a line a shift does not need, a shift easier than its band,
  // a logbook line that leaves a ~~ open or omits a value its facts name, a next line with a placeholder other than {date}.
  const has = (t, l) => new RegExp('(^|[^a-z0-9])' + String(l).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-z0-9])').test(String(t).toLowerCase());
  const q = JSON.stringify;
  function lint(cfg) {
    const out = [], O = (cfg.text && cfg.text.ordinals) || [];
    (cfg.episodes || []).forEach((ep, i) => {
      const P = 'CONFIG.episodes[' + i + ']', N = ep.sets && Array.isArray(ep.sets.item) ? ep.sets.item.length : 0;
      (ep.lines || []).forEach((ln, li) => {
        const t = String(ln.says), lp = P + '.lines[' + li + '].says';
        if (t.split('~~').length % 2 === 0) out.push(lp + ' has an unclosed ~~. Fix: write a crossed-out word as ~~word~~.');
        for (const f of ln.facts || []) for (const v of [f[1], f[2]]) {
          const said = typeof v === 'number' ? has(t, v) || (O[v - 1] && has(t, O[v - 1])) || (v === N && has(t, 'last')) : typeof v !== 'string' || has(t, v) || has(t, v.split(' ').pop());
          if (!said) out.push(lp + ' does not mention ' + (typeof v === 'number' ? 'hook ' + v : q(v)) + ', which its facts name. Fix: name it in the line, or check the fact.');
        }
      });
      for (const m of String(ep.next || '').match(/\{\w+\}/g) || []) if (m !== '{date}') out.push(P + '.next uses ' + m + '. Fix: the only placeholder here is {date}.');
      const b = band(cfg.episodes, i), r = load(ep, b);
      if (!r.ok) return;
      const rf = rowFault(blocksOf(r.puz, r.puz.solution));
      if (rf) out.push(P + '.sets.' + KEYS[rf[0]] + ' is listed in ' + rf[1] + ', so the Hooks page shows the answer without the logbook. Fix: list its values in another order.');
      if (r.proof.tier < b[0]) out.push(P + ' is graded T' + r.proof.tier + '; this shift expects T' + b[0] + '. Fix: remove a line it does not need, or accept an easy shift.');
      r.proof.needed.forEach((nd, li) => { if (nd === false && !ep.lines[li].colour) out.push(P + '.lines[' + li + '] is not needed: without it the shift still has one solution in its band. Fix: remove it, or add colour: true to keep it as colour.'); });
    });
    return out;
  }

  // ---- 12. SPEC for PZ.config.check.
  /*! SPEC: CONFIG.text, checked on load. 40 = up to 40 characters; '?80' = may be empty; '60 value hook' = must keep
   * {value} and {hook}; '#7x12' = exactly 7 strings of up to 12 (#0 = 1 to 40). Buttons hold 18, sentences 90. A new
   * CONFIG.text key needs a line here, or the check drops it. */
  const TEXT = {
    title: 40, subtitle: '?80', rule: 600, rungs: { where: 18, why: 18, which: 18, what: 18, check: 18, reveal: 18 },
    rows: { item: 20, owner: 20, place: 20 }, marks: { blank: 20, no: 20, yes: 20 }, chip: '60 value hook state', line: '20 n',
    skipStory: 18, continue: 18, journal: 30, storyMenu: 18, storyModes: { full: 18, short: 18, off: 18 },
    sealedWait: 60, windowEmpty: 90, winTitle: 40, winLine: 90, helpedLine: 90, sceneAlt: { dawn: 120, keep: 90, window: '120 name', empty: 120, out: 90 },
    ui: { logbook: 18, hooks: 18, goal: 45, goalTwo: 45, teach: 90, stuck: 90, notQuite: 90, restarted: 60, undoRestart: 18, weekDone: '90 date', hintButton: 30, practise: 18, backToShift: 18, sealed: 18, lastPage: 18, turnPage: 18, closeBook: 18,
      receivedBy: 18, sign: 18, notYet: 18, you: 18, returned: 18, skipToast: 90, turnBackOn: 18, lastPageKept: 90, shiftNew: 18,
      shiftLocked: '30 n', shiftDone: 18, shiftSigned: 18, openNow: 18, yourLine: 90, myLine: 40, noted: 90, carried: '120 yourLine line noted',
      lineLeft: 90, endKicker: '60 label', crossings: 18, revealAsk: 90, reveal: 18, keepGoing: 18, night: '30 n', counterfoil: '60 n',
      found: 18, leave: 18, shifts: 18, stats: 18, restart: 18, time: 18, hints: 18, credits: 120 },
    ordinals: '#6x40', numbers: '#7x12', np: { article: '30 label', owner: '30 label', placeSubject: 40, labels: null },
    facts: { at: '80 X o', notAt: '80 X o', same: { 'item-owner': '80 A B', 'item-place': '80 A B', 'owner-place': '80 A B' },
      notSame: { 'item-owner': '80 A B', 'item-place': '80 A B', 'owner-place': '80 A B' }, directLeft: '80 X Y', leftOf: '80 X Y', nextTo: '80 X Y', oneBetween: '80 X Y' },
    hints: {
      where: { clue: '60 line', only: '60 row', choose: '60 X', placed: '60 X', whatIf: '60 X', mistake: 90, stuck: 90 },
      why: { clue: '140 line fact rel', at: '140 line fact', known: '140 line fact known rel', only: '140 row', choose: '140 X', placed: '140 X row', whatIf: '140 X', mistake: 140, stuck: 140 },
      rel: { same: 60, notSame: 60, directLeft: '60 X Y', leftOf: '60 X Y', nextTo: 60, oneBetween: 60, notAt: '60 X' }, known: { placed: '60 X', narrowed: '60 X' },
      which: '200 cells', cell: '60 X hook', cells: '60 X hooks', move: { yes: '60 X hook', no: '60 X hook', blank: '60 X hook', noMany: '60 X hooks', blankMany: '60 X hooks' },
      what: { step: '200 moves', mistake: '200 moves' }, check: { none: 90, one: 90, some: '90 n' }, reveal: 90, solved: 90, list: { sep: 5, and: 8, cells: 5 },
    },
    share: { line: '120 title label time help home', shift: '30 n', casebook: '30 week', help: { none: 30, one: 30, some: '30 n', revealed: 30 }, home: { all: '40 count', some: '40 n count' } },
    dates: { format: '40 day d month', days: '#7x20', months: '#12x20', daysShort: '#7x12', monthsShort: '#12x12' },
    casebook: { title: '40 week', subtitle: 90, items: '#0x30', owners: '#0x30', places: '#0x30' },
    shell: null, input: null, save: null, story: null, feel: null, config: null, // optional overrides for core's own words (default {})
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
  const TEXT_SPEC = specOf(TEXT), C = { type: 'color' };
  TEXT_SPEC.props.hints.check = (H) => { // Where and Why name a line, a value or a relation, never a hook
    for (const g of ['where', 'why', 'rel', 'known']) for (const k in H[g]) if (/\{hooks?\}/.test(H[g][k]) || HOOK.test(H[g][k])) return g + '.' + k + ' names a hook (' + q(H[g][k]) + '). Fix: point to the line or the value; Show which names the cells.';
    return undefined;
  };
  const SPEC = Object.freeze({
    lang: { type: 'string', default: 'en', pattern: '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$', hint: 'a language code such as "en" or "es"' },
    text: TEXT_SPEC,
    // core's PZ.theme: the five world inputs (dark derives from them), per-mode overrides, hue, ground, radius and font
    theme: { type: 'object', default: {}, props: { band: C, tile: C, ink: C, fill: C, glow: C, light: { type: 'object' }, dark: { type: 'object' },
      hue: { type: 'number', min: 0, max: 360 }, ground: { type: 'string', enum: ['tint', 'white', 'field'] }, radius: { type: 'int', min: 0, max: 30 }, font: { type: 'string', max: 40 } },
    check(t) {
      for (const md of ['light', 'dark']) for (const [k, v] of Object.entries((t && t[md]) || {})) {
        if (typeof v === 'string' && !/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) && !/^(rgb|hsl|oklch)a?\(/i.test(v)) return md + '.' + k + ' is ' + q(v) + ', which is not a colour. Fix: use a hex colour such as "#2f6f6a".';
      }
      return undefined;
    } },
    rules: { type: 'object', default: {}, props: {
      gen: { type: 'int', default: GEN, min: 1, max: 999 }, hints: { type: 'bool', default: true }, timer: { type: 'string', default: 'hidden', enum: ['hidden', 'shown'] },
      casebook: { type: 'object', default: {}, props: { size: { type: 'int', default: 5, min: 4, max: 6 }, tier: { type: 'int', default: 2, min: 2, max: 3 } } },
    } },
    story: { type: 'object' }, // PZ.story.check checks it (storyOpts); the page shows a story fault in the fault box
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

  // ---- 13. selfTest(cfg, PZ) -> [{ref, name, ok, detail}] in well under 1 s; test/run.js runs the long version
  const GOLDEN = { weeks: ['2027-W05', '2027-W06', '2027-W07', '2027-W30', '2028-W01'], hash: 751894542 };
  // Goldens cover the generator (solution + constraint structure), so new word pools never break them.
  const goldenHash = (PZ) => PZ.rng.hash(q(GOLDEN.weeks.map((w) => {
    const z = generateZebra(PZ.rng.create(PZ.rng.seed('marrowby', GEN, 'golden', w)), { N: 5, M: 3, maxTier: 2, minTier: 2 });
    return [z.solution, z.clues.map((c) => [c.t, c.x, c.y === undefined ? -1 : c.y, c.p === undefined ? -1 : c.p])];
  })));
  const casebookFor = (PZ, cfg, week) => casebook(PZ.rng.create(PZ.rng.seed('marrowby', cfg.rules.gen, 'casebook', week)), cfg.text, { week, size: cfg.rules.casebook.size, tier: cfg.rules.casebook.tier });
  // a player who only presses rung 4 ("What"), from an empty board; named: the first Where/Why that names a hook
  function solveByHints(puz, text, limit = 400) {
    let s = newState(puz), n = 0, named = '';
    for (; n < limit && !isSolved(puz, s); n++) {
      const h = hint(puz, s, text);
      if (!named && HOOK.test(h.where + ' ' + h.why)) named = h.where + ' ' + h.why;
      for (const a of h.what.actions) s = apply(s, a) || s;
    }
    return { solved: isSolved(puz, s), hints: n, named };
  }
  function selfTest(cfg, PZ) {
    const out = [], ok = (ref, name, pass, detail) => out.push({ ref, name, ok: !!pass, detail: detail === undefined ? undefined : String(detail) }), eps = cfg.episodes;
    let lines = 0, wide = ''; // lineValues: every logbook line names 1 to 3 values
    const span = (puz, tag) => puz.lines.forEach((L, i) => { const k = lineValues(puz, i).length; lines++; if ((k < 1 || k > 3) && !wide) wide = tag + ' line ' + L.n + ': ' + k; });
    eps.forEach((ep, i) => {
      const b = band(eps, i), r = load(ep, b, cfg.text), p = r.proof, P = 'episode "' + ep.id + '"';
      ok(17, P + ' has exactly one solution', p && p.count === 1, r.message || 'count 1');
      if (!p || p.count !== 1) return;
      ok(18, P + ' is in its band (T' + b.join('-T') + ') and two-sided', p.inBand && p.twoSided, 'T' + p.tier + ', steps ' + q(p.steps));
      const rf = rowFault(blocksOf(r.puz, p.solution || r.puz.solution));
      ok(17, P + ': the row order gives nothing away (no block in hook order or reverse hook order)', !rf, rf ? 'sets.' + KEYS[rf[0]] + ' is in ' + rf[1] : r.puz.M + ' blocks');
      ok(17, P + ' needs every line', p.needed.every((nd, li) => nd !== false || ep.lines[li].colour), p.needed.map(Number).join(''));
      ok(24, P + ' maps every fact to its logbook line', r.puz.clues.every((c, k) => r.puz.lines[c.line].clues.includes(k)) && r.puz.clues.length === ep.lines.reduce((s, l) => s + l.facts.length, 0), r.puz.clues.length + ' facts on ' + ep.lines.length + ' lines');
      const sh = solveByHints(r.puz, cfg.text), s0 = newState(r.puz), w = apply(s0, { type: 'set', a: 0, v: 0, h: (r.puz.solution[0] + 1) % r.puz.N, mark: 2 });
      ok(24, P + ': a hint-following player solves it from empty', sh.solved, sh.hints + ' hints');
      ok(24, P + ': Where and Why never name a hook', !sh.named, sh.named || 'none of ' + sh.hints);
      ok(9, P + ': a wrong mark routes the hint to the mistake rung', hint(r.puz, w, cfg.text).kind === 'mistake');
      ok(9, P + ': the sealed key needs the solved board', sealKey(r.puz, s0) === null && sealKey(r.puz, w) === null);
      span(r.puz, ep.id);
    });
    const ln = lint(cfg);
    ok(54, 'content lint: no warnings', !ln.length, ln.slice(0, 2).join(' | ') || '0');
    const sig = (c) => q(c.episodes.map((ep, i) => { const r = load(ep, band(c.episodes, i)); return r.ok && [r.puz.clues, r.puz.solution]; }));
    ok(19, 'story never reaches the solver: identical puzzles in full, short and off', ['full', 'short', 'off'].every((m) => sig(Object.assign({}, cfg, { story: Object.assign({}, cfg.story, { mode: m }), episodes: eps.map((e) => Object.assign({}, e, { beats: [] })) })) === sig(cfg)));
    if (PZ.story && cfg.story) { // with the pz-story block on the page (engine-test.mjs runs without it)
      const sc = PZ.story.check(cfg, storyOpts), ep0 = eps.findIndex((e) => !e.practice);
      ok(54, 'story: PZ.story.check(CONFIG, Engine.storyOpts) finds no errors or warnings', !sc.errors.length && !sc.warnings.length, sc.errors.concat(sc.warnings).slice(0, 3).join(' | ') || 'mode ' + sc.mode);
      const c = JSON.parse(q({ story: cfg.story, episodes: eps.slice(0, ep0 + 1) }));
      c.episodes[ep0].beats.push({ id: 'zz', on: 'unit', key: 'hook-9', text: 'x' });
      ok(20, 'story: a unit key past the last hook is named, and the story plays off', PZ.story.check(c, storyOpts).errors.some((m) => /"hook-9" is not a unit of this puzzle/.test(m)));
    }
    const h = goldenHash(PZ), T = cfg.rules.casebook.tier, n = 24;
    ok(9, 'generator goldens (PZ.rng.create, GEN ' + GEN + ')', h === GOLDEN.hash, 'hash ' + h);
    ok(9, 'casebook: the same week gives the same case', q(casebookFor(PZ, cfg, '2027-W05')) === q(casebookFor(PZ, cfg, '2027-W05')));
    let good = 0, named = '';
    for (let k = 0; k < n; k++) {
      const r = load(casebookFor(PZ, cfg, 'self-' + k), [T, T], cfg.text), sh = r.ok && solveByHints(r.puz, cfg.text);
      good += !!(r.ok && r.proof.twoSided && sh.solved && !sh.named && !rowFault(blocksOf(r.puz, r.puz.solution)));
      named = named || (sh && sh.named);
      if (r.ok) span(r.puz, 'week self-' + k);
    }
    ok(17, n + ' generated casebook weeks: unique, T' + T + ', two-sided, hint-solvable, no hook named in Where or Why, rows in no giveaway order', good === n, good + '/' + n + (named ? '; ' + named : ''));
    ok(24, 'lineValues: every logbook line of the shifts and ' + n + ' weeks names 1 to 3 values', !wide, wide || lines + ' lines');
    ok(20, 'calendar: ISO weeks and serial dates', weekKey('2027-01-27') === '2027-W04' && weekKey('2026-12-31') === '2026-W53' && weekKey('2027-01-04') === '2027-W01' && serialDate({ start: '2027-01-27', every: 14 }, 1) === '2027-02-10' && dayNum('2027-02-29') === null);
    const S = eps.filter((e) => !e.practice), at = (day, k) => shifts(cfg, day, Object.fromEntries(S.slice(0, k).map((e) => [e.id, true]))).filter((e) => !e.practice).map((e) => e.state).join();
    ok(20, 'shifts: shift 1 is open on every date; a later shift opens on its date once the one before is done', at('1970-01-02', 0).startsWith('open') && (S.length < 2 || (at('2999-01-01', 0).startsWith('open,waiting') && at('2999-01-01', 1).startsWith('done,open') && (!cfg.story || !cfg.story.serial || at('1970-01-02', 1).startsWith('done,waiting')))), at('1970-01-02', 0));
    return out;
  }

  return Object.freeze({
    GEN, KEYS, VERB, MARK, RUNGS, HOOK, SPEC, GOLDEN, storyOpts,
    countSolutions, propagate, nextDeduction, trace, grade, gradePuzzle, generateZebra, holds, initial,
    compile, prove, load, band, lint, newState, apply, isSolved, hookState, events, chipLabel, knownDom, mistakes, lineValues,
    hint, check, reveal, factText, shareLine, casebook, generate: casebook, casebookFor, solveByHints,
    weekKey, dayNum, serialDate, serialIndex, shifts, formatDate, solutionKey, sealKey, selfTest, goldenHash, rowFault, blocksOf,
  });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Engine;
