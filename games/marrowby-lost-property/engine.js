/*! Marrowby Lost Property engine 1.0.0 (GEN 1). @puzzle, MIT licence.
 * The logic-grid model, exact solution counter, generator and deduction ladder are adapted from
 * research/algorithms/deduction-and-ai-native.code.js (@puzzle, MIT): every random draw comes from an rng made by
 * PZ.rng.create, never mulberry32 or Math.random. The mark list is from the puzzle-artifact name-lint (@puzzle, MIT). */
/* == ENGINE == Pure rules for Marrowby Lost Property. No DOM, no Math.random, no clock: the page, a Worker and node
 * all run this same file. Story text never reaches the solver; the solver never reads `story` or `beats`.
 * API (see README.md)
 *   load(episode, band) -> {ok, puz, proof, problems, message}   compile(episode)   prove(puz, band)   band(eps, i)
 *   newState(puz) / apply(state, action) / isSolved / hookState / events(puz, before, after) / chipLabel
 *   hint(puz, state, text) -> {kind, line, where, why, which, what}   check(puz, state, text)   reveal(puz, state)
 *   casebook(rng, text, {week, size, tier}) / weekKey(day) / serialDate / serialIndex / formatDate / shareLine
 *   sealKey(puz, state) / seal(payload, key, subtle, bytes) / open(sealed, key, subtle)   (async: seal, open)
 *   storyCheck(cfg) / lint(cfg) / beatsFor(ep, event, seen, mode) / journal(ep, seen) / storyMode / markup
 *   SPEC, GEN, TRIGGERS, RUNGS, selfTest(cfg, PZ); solver: countSolutions, grade, trace, nextDeduction, generateZebra
 */
var Engine = (function () {
  'use strict';
  const GEN = 1;

  // ------------------------------------------------------------------ 1. Bits. A domain is a bitmask of hooks (bit h = hook h+1).
  const pc = (m) => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
  const hiBit = (m) => 31 - Math.clz32(m);
  const loBit = (m) => 31 - Math.clz32(m & -m);
  const bitsOf = (m) => { const o = []; for (let h = 0; m; h++, m >>>= 1) if (m & 1) o.push(h); return o; };

  // ------------------------------------------------------------------ 2. Model and exact counter (vendored)
  // N hooks, M rows (item, owner, place), each with N values. Item id x = a*N + v; pos[x] = hook (0-based).
  function holds(c, pos) {
    switch (c.t) {
      case 'at': return pos[c.x] === c.p;
      case 'notAt': return pos[c.x] !== c.p;
      case 'same': return pos[c.x] === pos[c.y];
      case 'notSame': return pos[c.x] !== pos[c.y];
      case 'directLeft': return pos[c.x] + 1 === pos[c.y];
      case 'leftOf': return pos[c.x] < pos[c.y];
      case 'nextTo': return Math.abs(pos[c.x] - pos[c.y]) === 1;
      case 'oneBetween': return Math.abs(pos[c.x] - pos[c.y]) === 2;
    }
    throw new Error('Engine: unknown clue type ' + c.t);
  }
  const initial = (puz) => new Array(puz.M * puz.N).fill((1 << puz.N) - 1);
  function revise(c, dom, full) { // exact (arc-consistent) revision of one clue; true if a domain shrank
    let changed = false;
    const set = (i, m) => { if (m !== dom[i]) { dom[i] = m; changed = true; } };
    if (dom[c.x] === 0 || (c.y !== undefined && dom[c.y] === 0)) return false;
    switch (c.t) {
      case 'at': set(c.x, dom[c.x] & (1 << c.p)); break;
      case 'notAt': set(c.x, dom[c.x] & ~(1 << c.p)); break;
      case 'same': { const m = dom[c.x] & dom[c.y]; set(c.x, m); set(c.y, m); break; }
      case 'notSame':
        if (pc(dom[c.x]) === 1) set(c.y, dom[c.y] & ~dom[c.x]);
        if (pc(dom[c.y]) === 1 && dom[c.y]) set(c.x, dom[c.x] & ~dom[c.y]);
        break;
      case 'directLeft': set(c.x, dom[c.x] & (dom[c.y] >> 1)); set(c.y, dom[c.y] & ((dom[c.x] << 1) & full)); break;
      case 'nextTo':
        set(c.x, dom[c.x] & (((dom[c.y] << 1) | (dom[c.y] >> 1)) & full));
        set(c.y, dom[c.y] & (((dom[c.x] << 1) | (dom[c.x] >> 1)) & full));
        break;
      case 'oneBetween':
        set(c.x, dom[c.x] & (((dom[c.y] << 2) | (dom[c.y] >> 2)) & full));
        set(c.y, dom[c.y] & (((dom[c.x] << 2) | (dom[c.x] >> 2)) & full));
        break;
      case 'leftOf':
        set(c.x, dom[c.x] & ((1 << hiBit(dom[c.y])) - 1));
        if (dom[c.x]) set(c.y, dom[c.y] & full & ~((1 << (loBit(dom[c.x]) + 1)) - 1));
        break;
      default: throw new Error('Engine: unknown clue type ' + c.t);
    }
    return changed;
  }
  function allDiff(a, dom, N) { // naked and hidden singles inside one row; -1 contradiction, 1 changed, 0 not
    let changed = 0;
    const b0 = a * N;
    for (let v = 0; v < N; v++) {
      const m = dom[b0 + v];
      if (m && !(m & (m - 1))) for (let w = 0; w < N; w++) if (w !== v && (dom[b0 + w] & m)) { dom[b0 + w] &= ~m; changed = 1; }
    }
    for (let p = 0; p < N; p++) {
      let cnt = 0, who = -1;
      for (let v = 0; v < N; v++) if (dom[b0 + v] & (1 << p)) { cnt++; who = v; }
      if (!cnt) return -1;
      if (cnt === 1 && dom[b0 + who] !== 1 << p) { dom[b0 + who] = 1 << p; changed = 1; }
    }
    return changed;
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
  function valid(puz, pos) {
    for (let a = 0; a < puz.M; a++) {
      let seen = 0;
      for (let v = 0; v < puz.N; v++) { const b = 1 << pos[a * puz.N + v]; if (seen & b) return false; seen |= b; }
    }
    return puz.clues.every((c) => holds(c, pos));
  }
  // Count solutions up to `limit` (propagate, branch on the smallest domain). Node-capped: aborted counts as "not unique".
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

  // ------------------------------------------------------------------ 3. Deduction ladder (hints and grade)
  // Tier 1: one-hook lines and singles. Tier 2: one relational line against the board. Tier 3: a short what-if.
  // Tier 4: nothing applies (needs guessing; never shipped). Steps never remove the true hook (selfTest).
  function tier1(puz, dom) {
    const full = (1 << puz.N) - 1, N = puz.N;
    for (let i = 0; i < puz.clues.length; i++) {
      const c = puz.clues[i];
      if (c.t !== 'at' && c.t !== 'notAt') continue;
      const d = dom.slice();
      if (revise(c, d, full)) return { tier: 1, rule: 'clue', clue: i, dom: d };
    }
    for (let a = 0; a < puz.M; a++) {
      for (let v = 0; v < N; v++) {
        const x = a * N + v, m = dom[x];
        if (!m || (m & (m - 1))) continue;
        const d = dom.slice();
        let hit = false;
        for (let w = 0; w < N; w++) if (w !== v && (d[a * N + w] & m)) { d[a * N + w] &= ~m; hit = true; }
        if (hit) return { tier: 1, rule: 'placed', item: x, house: loBit(m), dom: d };
      }
      for (let p = 0; p < N; p++) {
        let cnt = 0, who = -1;
        for (let v = 0; v < N; v++) if (dom[a * N + v] & (1 << p)) { cnt++; who = a * N + v; }
        if (cnt === 1 && dom[who] !== 1 << p) { const d = dom.slice(); d[who] = 1 << p; return { tier: 1, rule: 'only', item: who, house: p, dom: d }; }
      }
    }
    return null;
  }
  function tier2(puz, dom) {
    const full = (1 << puz.N) - 1;
    for (let i = 0; i < puz.clues.length; i++) {
      const c = puz.clues[i];
      if (c.t === 'at' || c.t === 'notAt') continue;
      const d = dom.slice();
      if (revise(c, d, full)) return { tier: 2, rule: 'clue', clue: i, dom: d };
    }
    return null;
  }
  function tier3(puz, dom) {
    for (let x = 0; x < dom.length; x++) {
      if (pc(dom[x]) < 2) continue;
      for (let m = dom[x]; m; m &= m - 1) {
        const b = m & -m, d = dom.slice();
        d[x] = b;
        if (!propagate(puz, d)) { const out = dom.slice(); out[x] &= ~b; return { tier: 3, rule: 'whatIf', item: x, house: loBit(b), dom: out }; }
      }
    }
    return null;
  }
  const nextDeduction = (puz, dom, maxTier = 3) => tier1(puz, dom) || (maxTier >= 2 && tier2(puz, dom)) || (maxTier >= 3 && tier3(puz, dom)) || null;
  const done = (dom) => dom.every((m) => m && !(m & (m - 1)));
  function trace(puz, dom0, maxTier = 3, maxSteps = 2000) {
    let dom = dom0 || initial(puz), top = 0, n = 0;
    const steps = { 1: 0, 2: 0, 3: 0 };
    while (!done(dom) && n++ < maxSteps) {
      const s = nextDeduction(puz, dom, maxTier);
      if (!s) return { solved: false, maxTier: 4, steps, dom };
      steps[s.tier]++; top = Math.max(top, s.tier); dom = s.dom;
    }
    return { solved: done(dom), maxTier: top, steps, dom };
  }
  const grade = (puz) => { const t = trace(puz); return { maxTier: t.solved ? t.maxTier : 4, steps: t.steps }; };

  // ------------------------------------------------------------------ 4. Generator (vendored, rng-driven)
  const WEIGHTS = { at: 1, notAt: 1, same: 4, notSame: 2, directLeft: 2, leftOf: 2, nextTo: 3, oneBetween: 1 };
  function randomTrueClue(N, M, at, rng, w) {
    const t = rng.weighted(w), A = () => rng.int(M), h = rng.int(N);
    const other = (a) => { let b; do b = rng.int(M); while (b === a); return b; };
    switch (t) {
      case 'at': { return { t, x: at[A()][h], p: h }; }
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
  function clueKey(c) {
    if (c.y === undefined) return c.t + ':' + c.x + ':' + c.p;
    const sym = c.t === 'same' || c.t === 'notSame' || c.t === 'nextTo' || c.t === 'oneBetween';
    return c.t + ':' + (sym ? Math.min(c.x, c.y) + ':' + Math.max(c.x, c.y) : c.x + ':' + c.y);
  }
  // Random solution -> add true clues until unique -> drop clues while unique and at or under maxTier. Retries while
  // the grade is under minTier, so a T2 lane is two-sided. Irreducible, not minimum.
  function generateZebra(rng, opts = {}) {
    const N = opts.N || 5, M = opts.M || 3, maxTier = opts.maxTier || 3, minTier = opts.minTier || 1;
    const w = Object.assign({}, WEIGHTS, opts.weights || {});
    for (let attempt = 0; attempt < (opts.maxAttempts || 60); attempt++) {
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

  // ------------------------------------------------------------------ 5. Episodes: sets + logbook lines -> a proved case
  const KEYS = ['item', 'owner', 'place'];
  const VERB = { hook: 'at', notHook: 'notAt', same: 'same', notSame: 'notSame', before: 'leftOf', rightBefore: 'directLeft', nextTo: 'nextTo', oneBetween: 'oneBetween' };
  const VERB_OF = Object.fromEntries(Object.entries(VERB).map(([k, v]) => [v, k]));
  const ID = /^[a-z0-9-]{1,30}$/;
  function near(s, list) { // the closest spelling within 2 edits, or ''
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
  const mean = (s, list) => { const m = near(s, list); return m ? ' Fix: did you mean ' + JSON.stringify(m) + '?' : ''; };
  // compile(episode) -> {puz, problems: [{path, msg}]}: labels resolved, every fact mapped to a clue that knows its line.
  function compile(ep) {
    const problems = [], bad = (path, msg) => problems.push({ path, msg });
    const sets = (ep && ep.sets) || {};
    const keys = KEYS.filter((k) => Array.isArray(sets[k]));
    if (!Array.isArray(sets.item) || !Array.isArray(sets.owner)) { bad('.sets', 'needs an item list and an owner list.'); return { puz: null, problems }; }
    const N = sets.item.length, M = keys.length, ix = new Map();
    if (N < 3 || N > 6) bad('.sets.item', 'has ' + N + ' values; a shift has 3 to 6 hooks.');
    keys.forEach((k, a) => {
      if (sets[k].length !== N) return bad('.sets.' + k, 'has ' + sets[k].length + ' values but sets.item has ' + N + '. Fix: give every list the same number of values.');
      sets[k].forEach((l, v) => {
        const key = String(l).trim().toLowerCase();
        if (!key) return bad('.sets.' + k + '[' + v + ']', 'is empty.');
        if (ix.has(key)) return bad('.sets.' + k + '[' + v + ']', 'repeats ' + JSON.stringify(l) + '. Fix: give every value its own name.');
        ix.set(key, a * N + v);
      });
    });
    if (problems.length) return { puz: null, problems };
    const values = keys.map((k) => sets[k].slice()), labels = [...ix.keys()].map((k) => values[Math.floor(ix.get(k) / N)][ix.get(k) % N]);
    const clues = [], lines = [];
    (ep.lines || []).forEach((ln, li) => {
      const L = { id: ln.id, n: li + 1, says: ln.says, colour: !!ln.colour, clues: [] };
      lines.push(L);
      (ln.facts || []).forEach((f, fi) => {
        const at = '.lines[' + li + '].facts[' + fi + ']';
        if (!Array.isArray(f) || f.length !== 3) return bad(at, 'must look like ["same", "umbrella", "waiting room"] or ["hook", "umbrella", 1].');
        const t = VERB[f[0]];
        if (!t) return bad(at, 'uses ' + JSON.stringify(f[0]) + ', which is not a fact this logbook knows. Fix: use one of ' + Object.keys(VERB).join(', ') + '.' + (near(f[0], Object.keys(VERB)) ? ' Did you mean ' + JSON.stringify(near(f[0], Object.keys(VERB))) + '?' : ''));
        const who = (l) => ix.get(String(l).trim().toLowerCase());
        const x = who(f[1]);
        if (x === undefined) return bad(at, 'names ' + JSON.stringify(f[1]) + ', which is not in this shift\'s sets.' + mean(f[1], labels));
        let c;
        if (t === 'at' || t === 'notAt') {
          if (!Number.isInteger(f[2]) || f[2] < 1 || f[2] > N) return bad(at, 'names hook ' + JSON.stringify(f[2]) + '; this shift has hooks 1 to ' + N + '.');
          c = { t, x, p: f[2] - 1 };
        } else {
          const y = who(f[2]);
          if (y === undefined) return bad(at, 'names ' + JSON.stringify(f[2]) + ', which is not in this shift\'s sets.' + mean(f[2], labels));
          if (x === y) return bad(at, 'names ' + JSON.stringify(f[1]) + ' twice. Fix: a fact links two different values.');
          if ((t === 'same' || t === 'notSame') && Math.floor(x / N) === Math.floor(y / N)) return bad(at, 'links two values from the same list, which can never share a hook. Fix: link values from different lists.');
          c = { t, x, y };
        }
        c.line = li; c.fact = fi;
        L.clues.push(clues.length);
        clues.push(c);
      });
    });
    if (!lines.length) bad('.lines', 'is empty. Fix: add logbook lines with facts.');
    return { puz: problems.length ? null : { id: ep.id, N, M, keys, values, clues, lines, np: ep.np || {} }, problems };
  }
  function without(puz, li) { return Object.assign({}, puz, { clues: puz.clues.filter((c) => c.line !== li) }); }
  // A minimal set of lines that cannot all be true (deletion filter); used when a shift has no solution.
  function conflict(puz) {
    let keep = puz.lines.map((L) => L.clues.length > 0);
    for (let li = 0; li < keep.length; li++) {
      if (!keep[li]) continue;
      keep[li] = false;
      if (countSolutions(Object.assign({}, puz, { clues: puz.clues.filter((c) => keep[c.line]) }), 1).count > 0) keep[li] = true;
    }
    return puz.lines.filter((_, i) => keep[i]);
  }
  // prove(puz, band) -> {count, tier, steps, twoSided, needed[], solution, inBand}
  function prove(puz, band = [2, 2]) {
    const c = countSolutions(puz, 2), out = { count: c.aborted ? -1 : c.count, sols: c.sols };
    if (c.aborted || c.count !== 1) return out;
    const g = grade(puz);
    out.solution = c.sols[0]; out.tier = g.maxTier; out.steps = g.steps;
    out.twoSided = g.maxTier <= 1 || !trace(puz, null, g.maxTier - 1).solved;
    // essential: without the line the shift has more than one solution. needed: essential, or without it the grade
    // leaves the band (a line can keep a shift fair without being required for uniqueness; generated cases have these).
    out.essential = puz.lines.map((L, li) => (L.clues.length ? countSolutions(without(puz, li), 2).count > 1 : null));
    out.needed = out.essential.map((e, li) => (e === null ? null : e || grade(without(puz, li)).maxTier > band[1]));
    out.inBand = g.maxTier >= band[0] && g.maxTier <= band[1];
    return out;
  }
  // The tier band: the practice page T1-T2; shifts 1-3 exactly T2; later shifts T2-T3; never T4.
  function band(eps, i) {
    const ep = eps[i];
    if (ep && ep.practice) return [1, 2];
    const k = eps.slice(0, i + 1).filter((e) => !e.practice).length;
    return k <= 3 ? [2, 2] : [2, 3];
  }
  // A true one-hook fact that fixes the shift (two solutions) or brings it into band, as a sentence for the editor.
  function suggest(puz, text, sols, bandMax) {
    const s0 = sols[0], tries = [];
    for (let x = 0; x < s0.length; x++) if (sols.length < 2 || sols[1][x] !== s0[x]) tries.push(x);
    for (const x of tries) {
      const c = { t: 'at', x, p: s0[x] }, t = Object.assign({}, puz, { clues: puz.clues.concat([c]) });
      if (countSolutions(t, 2).count === 1 && grade(t).maxTier <= bandMax) return sentence(factText(puz, c, text));
    }
    return tries.length ? sentence(factText(puz, { t: 'at', x: tries[0], p: s0[tries[0]] }, text)) : '';
  }
  // load(episode, band, text) -> {ok, puz (with .solution), proof, problems, message}: the message is an editor's sentence.
  function load(ep, bnd = [2, 2], text) {
    const { puz, problems } = compile(ep);
    if (!puz) return { ok: false, problems, message: problems[0].msg };
    const proof = prove(puz, bnd), r = { ok: false, puz, proof, problems };
    const lineList = (ls) => ls.map((L) => L.id || 'line ' + L.n);
    const T = text || null;
    if (proof.count === -1) r.message = 'could not be checked within the search limit. Fix: add a line that names a hook.';
    else if (proof.count === 0) {
      const ls = lineList(conflict(puz));
      r.message = 'has no solution: ' + (ls.length === 2 ? 'lines ' + ls.join(' and ') + ' cannot both be true.' : ls.length ? 'lines ' + ls.slice(0, -1).join(', ') + ' and ' + ls[ls.length - 1] + ' cannot all be true.' : 'the lines contradict each other.') + ' Fix: reread those lines; one of them says something you did not mean.';
    } else if (proof.count > 1) {
      const s = T ? suggest(puz, T, proof.sols, bnd[1]) : '';
      r.message = 'has 2 solutions. Fix: add a line' + (s ? ' such as ' + JSON.stringify(s) : ' that names a hook') + '.';
    } else if (proof.tier > bnd[1]) {
      const s = T ? suggest(puz, T, [proof.solution], bnd[1]) : '';
      r.message = (proof.tier === 4 ? 'needs a guess: no chain of single steps solves it.' : 'is graded T' + proof.tier + '; this shift allows T' + bnd[1] + '.') +
        ' Fix: add a line' + (s ? ' such as ' + JSON.stringify(s) : '') + ' or replace one that only narrows things down.';
    } else { r.ok = true; puz.solution = proof.solution; }
    return r;
  }

  // ------------------------------------------------------------------ 6. Play: marks, moves, units
  // state = {n, m, marks}: marks[(x*n)+h] is 0 blank, 1 ruled out (no), 2 chosen (yes). x = row*n + value, h = hook.
  const MARK = { blank: 0, no: 1, yes: 2 };
  const newState = (puz) => ({ n: puz.N, m: puz.M, marks: new Array(puz.M * puz.N * puz.N).fill(0) });
  // Actions: {type: 'cycle', a, v, h} taps blank -> ruled out -> chosen -> blank; {type: 'set', a, v, h, mark: 0|1|2|'yes'|'no'|'blank'}.
  // Choosing is exclusive: a choice clears other choices for the same value and for the same row on that hook.
  // Returns a new state, the same state for no change, or null for an invalid action (core history contract).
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
    if (to === 2) {
      for (let w = 0; w < n; w++) { const j = (act.a * n + w) * n + act.h; if (w !== act.v && marks[j] === 2) marks[j] = 0; }
      for (let h = 0; h < n; h++) if (h !== act.h && marks[x * n + h] === 2) marks[x * n + h] = 0;
    }
    return { n, m, marks };
  }
  const isSolved = (puz, s) => puz.solution.every((h, x) => s.marks[x * s.n + h] === 2);
  function chosen(s, a, h) { for (let v = 0; v < s.n; v++) if (s.marks[((a * s.n + v) * s.n) + h] === 2) return v; return -1; }
  // 'open' until every row has a choice on hook h; then 'right' or 'wrong' (row confirmation, E6).
  function hookState(puz, s, h) {
    let right = true;
    for (let a = 0; a < puz.M; a++) { const v = chosen(s, a, h); if (v < 0) return 'open'; if (puz.solution[a * puz.N + v] !== h) right = false; }
    return right ? 'right' : 'wrong';
  }
  // Story triggers caused by one change: unit (hook-n right), mistake (a full hook is wrong), progress, solved.
  function events(puz, before, after) {
    const out = [], N = puz.N;
    let r0 = 0, r1 = 0;
    for (let h = 0; h < N; h++) {
      const b = hookState(puz, before, h), c = hookState(puz, after, h);
      if (b === 'right') r0++;
      if (c === 'right') r1++;
      if (c === 'right' && b !== 'right') out.push({ on: 'unit', key: 'hook-' + (h + 1) });
      if (c === 'wrong' && b !== 'wrong') out.push({ on: 'mistake', key: 'hook-' + (h + 1) });
    }
    for (const q of [0.25, 0.5, 0.75]) if (r0 / N < q && r1 / N >= q) out.push({ on: 'progress', key: String(q) });
    if (isSolved(puz, after) && !isSolved(puz, before)) out.push({ on: 'solved' });
    return out;
  }
  const label = (puz, x) => puz.values[Math.floor(x / puz.N)][x % puz.N];
  function chipLabel(puz, s, a, v, h, text) { // value first, for screen readers: "umbrella, hook 3, ruled out"
    const k = s.marks[(a * puz.N + v) * puz.N + h];
    return fmt(text.chip, { value: puz.values[a][v], hook: h + 1, state: text.marks[k === 2 ? 'yes' : k === 1 ? 'no' : 'blank'] });
  }

  // ------------------------------------------------------------------ 7. Text: facts, hints, share (all words from CONFIG.text)
  const fmt = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] === undefined ? m : o[k]));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const sentence = (s) => cap(s) + '.';
  function np(puz, x, text, role) { // noun phrase of a value: "the cake tin", "Priya's", "whatever came from carriage 2"
    const a = Math.floor(x / puz.N), key = puz.keys[a], l = label(puz, x), T = text.np;
    const own = (puz.np && puz.np[l]) || (T.labels && T.labels[l]); // e.g. "Ticket E" -> "the item on Ticket E"
    const base = own || (/\d/.test(l) || /^[A-Z]/.test(l) ? l : fmt(T.article, { label: l }));
    if (key === 'owner' && !own) return fmt(T.owner, { label: l });
    if (key === 'place' && role === 'subject') return fmt(T.placeSubject, { np: base, label: l });
    return base;
  }
  function factText(puz, c, text) {
    const F = text.facts, X = np(puz, c.x, text, 'subject');
    if (c.t === 'at' || c.t === 'notAt') return fmt(F[c.t], { X, o: text.ordinals[c.p], p: c.p + 1 });
    if (c.t === 'same' || c.t === 'notSame') {
      const [u, w] = c.x < c.y ? [c.x, c.y] : [c.y, c.x], pair = puz.keys[Math.floor(u / puz.N)] + '-' + puz.keys[Math.floor(w / puz.N)];
      return fmt(F[c.t][pair], { A: np(puz, u, text, 'subject'), B: np(puz, w, text, 'object') });
    }
    return fmt(F[c.t], { X, Y: np(puz, c.y, text, 'subject') });
  }
  function hookList(hs, text) {
    const L = hs.map((h) => h + 1);
    return L.length < 2 ? String(L[0]) : L.slice(0, -1).join(text.hints.list.sep) + text.hints.list.or + L[L.length - 1];
  }
  function knownDom(puz, s) { // what the player's marks say: ruled-out hooks removed, choices fixed (and taken from the row)
    const N = puz.N, dom = initial(puz);
    for (let x = 0; x < dom.length; x++) for (let h = 0; h < N; h++) if (s.marks[x * N + h] === 1) dom[x] &= ~(1 << h);
    for (let x = 0; x < dom.length; x++) for (let h = 0; h < N; h++) if (s.marks[x * N + h] === 2) {
      dom[x] = 1 << h;
      const a = Math.floor(x / N);
      for (let w = 0; w < N; w++) if (a * N + w !== x) dom[a * N + w] &= ~(1 << h);
    }
    return dom;
  }
  function mistakes(puz, s) {
    const out = [], N = puz.N;
    for (let x = 0; x < puz.solution.length; x++) for (let h = 0; h < N; h++) {
      const k = s.marks[x * N + h];
      if ((k === 2 && puz.solution[x] !== h) || (k === 1 && puz.solution[x] === h)) out.push({ a: Math.floor(x / N), v: x % N, h, mark: k });
    }
    return out;
  }
  // Rung 5: opt-in checking. -> {count, cells, text}
  function check(puz, s, text) {
    const w = mistakes(puz, s), C = text.hints.check;
    return { count: w.length, cells: w, text: fmt(w.length === 0 ? C.none : w.length === 1 ? C.one : C.some, { n: w.length }) };
  }
  // Rung 6 and the QA answer: the moves that finish the board from here (choices only; nothing about the story).
  function reveal(puz, s) {
    const N = puz.N, out = [];
    puz.solution.forEach((h, x) => { if (s.marks[x * N + h] !== 2) out.push({ type: 'set', a: Math.floor(x / N), v: x % N, h, mark: 2 }); });
    return out;
  }
  // The hint ladder for the current board: Where -> Why -> Which (chips to pulse) -> What (apply, "with help").
  // A wrong mark routes to the mistake ladder first, never to a hint built on it. Never names the story.
  function hint(puz, s, text) {
    const H = text.hints, N = puz.N, X = (x) => np(puz, x, text, 'subject');
    if (isSolved(puz, s)) return { kind: 'solved', where: H.solved };
    const wrong = mistakes(puz, s);
    if (wrong.length) {
      return { kind: 'mistake', tier: 0, line: null, where: H.where.mistake, why: H.why.mistake,
        which: { cells: wrong, text: fmt(H.which, { cells: cellText(puz, wrong, text) }) },
        what: { actions: wrong.map((c) => ({ type: 'set', a: c.a, v: c.v, h: c.h, mark: 0 })), text: fmt(H.what.mistake, { moves: moveText(puz, wrong.map((c) => ({ a: c.a, v: c.v, h: c.h, mark: 0 })), text) }) } };
    }
    const dom = knownDom(puz, s);
    let step = null;
    for (let x = 0; x < dom.length && !step; x++) if (pc(dom[x]) === 1 && s.marks[x * N + loBit(dom[x])] !== 2) step = { tier: 1, rule: 'choose', item: x, house: loBit(dom[x]), dom: dom.slice() };
    if (!step) step = nextDeduction(puz, dom, 3);
    if (!step) { // never leave a player stuck: give one true choice
      const x = puz.solution.findIndex((h, i) => s.marks[i * N + h] !== 2), h = puz.solution[x];
      const cell = { a: Math.floor(x / N), v: x % N, h };
      return { kind: 'stuck', tier: 4, line: null, where: H.where.stuck, why: H.why.stuck, which: { cells: [cell], text: fmt(H.which, { cells: cellText(puz, [cell], text) }) },
        what: { actions: [Object.assign({ type: 'set', mark: 2 }, cell)], text: fmt(H.what.step, { moves: moveText(puz, [Object.assign({ mark: 2 }, cell)], text) }) } };
    }
    // One value per hint, so every hint has one reason. A clue step that narrows two values is split: this hint
    // explains the first; the next hint finds the second (the revision is sound for either side alone).
    if (step.rule === 'clue') {
      const c = puz.clues[step.clue], first = [c.x, c.y].find((x) => x !== undefined && step.dom[x] !== dom[x]);
      const d = dom.slice(); d[first] = step.dom[first];
      step = Object.assign({}, step, { dom: d, item: first });
    }
    // the moves: a value narrowed to one hook becomes a choice; other lost hooks become "ruled out"
    const acts = [], cells = [];
    if (step.rule === 'choose') { acts.push({ type: 'set', a: Math.floor(step.item / N), v: step.item % N, h: step.house, mark: 2 }); }
    else for (let x = 0; x < dom.length; x++) {
      if (step.dom[x] === dom[x]) continue;
      const a = Math.floor(x / N), v = x % N;
      if (pc(step.dom[x]) === 1) { if (s.marks[x * N + loBit(step.dom[x])] !== 2) acts.push({ type: 'set', a, v, h: loBit(step.dom[x]), mark: 2 }); }
      else for (const h of bitsOf(dom[x] & ~step.dom[x])) if (s.marks[x * N + h] === 0) acts.push({ type: 'set', a, v, h, mark: 1 });
    }
    for (const q of acts) cells.push({ a: q.a, v: q.v, h: q.h, mark: q.mark });
    const r = { kind: 'step', tier: step.tier, rule: step.rule, line: null, lineId: null, withHelp: true };
    const full = (1 << N) - 1;
    // what the board says about a value, in the shorter form: "is on hook 4", "is on hook 3 or 5", "is not on hook 1"
    const state = (x, m) => (pc(m) === 1 ? fmt(H.then.on, { X: X(x), hook: loBit(m) + 1 })
      : pc(m) < N - pc(m) ? fmt(H.then.on, { X: X(x), hook: hookList(bitsOf(m), text) }) : fmt(H.then.off, { X: X(x), hooks: hookList(bitsOf(full & ~m), text) }));
    // the conclusion: direct when the other value is pinned ("is on hook 2"), else what is ruled out and what that leaves
    const then = (x, direct) => {
      const lost = hookList(bitsOf(dom[x] & ~step.dom[x]), text);
      if (pc(step.dom[x]) !== 1) return fmt(H.then.off, { X: X(x), hooks: lost });
      return direct ? fmt(H.then.on, { X: X(x), hook: loBit(step.dom[x]) + 1 }) : fmt(H.then.leaves, { X: X(x), hooks: lost, hook: loBit(step.dom[x]) + 1 });
    };
    if (step.rule === 'clue') {
      const c = puz.clues[step.clue], L = puz.lines[c.line], fact = factText(puz, c, text), main = step.item;
      const other = c.y === undefined ? undefined : main === c.x ? c.y : c.x;
      r.line = L.n; r.lineId = L.id;
      r.where = fmt(H.where.clue, { line: L.n });
      if (c.t === 'at') r.why = fmt(H.why.at, { line: L.n, fact, hook: c.p + 1 });
      else if (other !== undefined && dom[other] !== full && !(() => { const d = dom.slice(); d[other] = full; revise(c, d, full); return (d[main] & dom[main]) === step.dom[main]; })()) {
        // the reason needs what the board says about the other value (not just the edge of the hooks)
        // "Line 5 says the cake tin is Priya's. Priya's is on hook 4, so the cake tin is on hook 4 too."
        // "Line 2 says ... straight after the violin case. The violin case is not on hook 1, so the red glove is not on hook 2."
        const tail = c.t === 'same' && pc(dom[other]) === 1 ? fmt(H.then.too, { X: X(main), hook: loBit(dom[other]) + 1 }) : then(main, pc(dom[other]) === 1);
        r.why = fmt(H.why.known, { line: L.n, fact, known: cap(state(other, dom[other])), then: tail });
      } else r.why = fmt(H.why.clue, { line: L.n, fact, then: then(main, false) });
    } else {
      const x = step.item, hook = step.house + 1, row = text.rows[puz.keys[Math.floor(x / N)]].toLowerCase();
      r.where = fmt(H.where[step.rule], { X: name(puz, x, text), hook });
      r.why = fmt(H.why[step.rule], { X: name(puz, x, text), hook, row });
      if (step.rule === 'whatIf') { cells.length = 0; cells.push({ a: Math.floor(x / N), v: x % N, h: step.house }); }
    }
    r.which = { cells, text: fmt(H.which, { cells: cellText(puz, cells, text) }) };
    r.what = { actions: acts, text: fmt(H.what.step, { moves: moveText(puz, acts, text) }) };
    r.where = cap(r.where); r.why = cap(r.why);
    return r;
  }
  // Grid talk names a chip, not a find: "Priya, hook 4", "the cake tin, hook 4".
  function name(puz, x, text) {
    const l = label(puz, x);
    if (puz.keys[Math.floor(x / puz.N)] === 'owner') return l;
    return puz.np && puz.np[l] ? puz.np[l] : /\d/.test(l) || /^[A-Z]/.test(l) ? l : fmt(text.np.article, { label: l });
  }
  // Cells of one value are named once: "the cottage gate, hooks 2 and 3".
  function groups(cells) {
    const out = [];
    for (const c of cells) {
      const g = out.find((q) => q.a === c.a && q.v === c.v && q.mark === c.mark);
      if (g) g.hs.push(c.h); else out.push({ a: c.a, v: c.v, mark: c.mark, hs: [c.h] });
    }
    return out;
  }
  const hooksAnd = (hs, text) => hs.map((h) => h + 1).slice(0, -1).join(text.hints.list.sep) + text.hints.list.and + (hs[hs.length - 1] + 1);
  function cellText(puz, cells, text) {
    const H = text.hints;
    return groups(cells).map((g) => (g.hs.length === 1 ? fmt(H.cell, { X: name(puz, g.a * puz.N + g.v, text), hook: g.hs[0] + 1 })
      : fmt(H.cells, { X: name(puz, g.a * puz.N + g.v, text), hooks: hooksAnd(g.hs, text) }))).join(H.list.cells);
  }
  function moveText(puz, acts, text) {
    const M = text.hints.move;
    return groups(acts).map((g) => {
      const X = name(puz, g.a * puz.N + g.v, text), k = g.mark === 2 ? 'yes' : g.mark === 1 ? 'no' : 'blank';
      return g.hs.length === 1 ? fmt(M[k], { X, hook: g.hs[0] + 1 }) : fmt(M[k + 'Many'], { X, hooks: hooksAnd(g.hs, text) });
    }).join(text.hints.list.cells);
  }
  // Share line, opt-in and spoiler-free: "Marrowby Lost Property · Shift 1 · 9:42 · no hints · all five home"
  function shareLine(text, o) {
    const S = text.share, sec = Math.max(0, Math.round((o.ms || 0) / 1000)), h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, ss = sec % 60;
    const time = (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0');
    const help = o.revealed ? S.help.revealed : !o.hints ? S.help.none : o.hints === 1 ? S.help.one : fmt(S.help.some, { n: o.hints });
    const count = text.numbers[o.total] || o.total, home = o.home === o.total ? fmt(S.home.all, { count }) : fmt(S.home.some, { n: o.home, count });
    return fmt(S.line, { title: text.title, label: o.label, time, help, home });
  }

  // ------------------------------------------------------------------ 8. Casebook: the generated weekly case (story off)
  const RANK = { at: 0, same: 1, notAt: 2, notSame: 3, directLeft: 4, leftOf: 5, nextTo: 6, oneBetween: 7 };
  function toFact(puz, c) {
    return c.y === undefined ? [VERB_OF[c.t], label(puz, c.x), c.p + 1] : [VERB_OF[c.t], label(puz, c.x), label(puz, c.y)];
  }
  // casebook(rng, text, {week, size, tier}) -> an episode (sets + lines with facts) that load() proves like a house shift.
  // Lines are ordered easiest first, never at random. Generated text, so no story beats and no hand-made claim.
  function casebook(rng, text, o = {}) {
    const N = o.size || 5, tier = o.tier || 2, P = text.casebook;
    const values = [rng.sample(P.items, N), rng.sample(P.owners, N), rng.sample(P.places, N)];
    const z = generateZebra(rng, { N, M: 3, maxTier: tier, minTier: tier });
    const puz = { N, M: 3, keys: KEYS, values, np: {} };
    const order = z.clues.map((c, i) => [c, i]).sort((p, q) => RANK[p[0].t] - RANK[q[0].t] || p[0].x - q[0].x || (p[0].y || 0) - (q[0].y || 0) || p[1] - q[1]);
    return {
      id: 'casebook-' + String(o.week || 'x').toLowerCase(), title: fmt(P.title, { week: o.week || '' }), generated: true,
      sets: { item: values[0], owner: values[1], place: values[2] },
      lines: order.map(([c], i) => ({ id: 'l' + (i + 1), says: sentence(factText(puz, c, text)), facts: [toFact(puz, c)] })),
    };
  }

  // ------------------------------------------------------------------ 9. Calendar maths on 'YYYY-MM-DD' keys (no Date)
  function dayNum(key) { // days since 1970-01-01, or null for a key that is not a real date
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key));
    if (!m) return null;
    const Y = +m[1], Mo = +m[2], D = +m[3], y = Y - (Mo <= 2 ? 1 : 0), era = Math.floor(y / 400), yoe = y - era * 400;
    const doy = Math.floor((153 * (Mo + (Mo > 2 ? -3 : 9)) + 2) / 5) + D - 1, z = era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
    const c = civil(z);
    return c[0] === Y && c[1] === Mo && c[2] === D ? z : null;
  }
  function civil(z) {
    z += 719468;
    const era = Math.floor(z / 146097), doe = z - era * 146097, yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
    const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)), mp = Math.floor((5 * doy + 2) / 153), d = doy - Math.floor((153 * mp + 2) / 5) + 1, mo = mp + (mp < 10 ? 3 : -9);
    return [yoe + era * 400 + (mo <= 2 ? 1 : 0), mo, d];
  }
  const keyOf = (z) => { const [y, m, d] = civil(z); return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'); };
  const weekday = (z) => (((z + 4) % 7) + 7) % 7; // 0 = Sunday
  function weekKey(day) { // ISO week of a local day key: '2027-W05'
    const z = dayNum(day);
    if (z === null) throw new RangeError('Engine.weekKey: need a real YYYY-MM-DD day (got ' + day + ')');
    const thu = z - ((weekday(z) + 6) % 7) + 3, y = civil(thu)[0];
    return y + '-W' + String(Math.floor((thu - dayNum(y + '-01-01')) / 7) + 1).padStart(2, '0');
  }
  const serialDate = (serial, i) => keyOf(dayNum(serial.start) + i * serial.every);
  // The newest episode index open on this local day (-1 before the start). Every earlier one stays playable.
  const serialIndex = (serial, day, count) => Math.max(-1, Math.min(count - 1, Math.floor((dayNum(day) - dayNum(serial.start)) / serial.every)));
  function formatDate(key, text) { const z = dayNum(key), c = civil(z); return fmt(text.dates.format, { day: text.dates.days[weekday(z)], d: c[2], month: text.dates.months[c[1] - 1] }); }

  // ------------------------------------------------------------------ 10. Sealed endings (spoiler protection, not security)
  // key = the solved board, normalised: "1:UMBRELLA:MRABARA:WAITINGROOM|2:...". PBKDF2-SHA-256 (100k) -> AES-GCM-256.
  // sealKey returns null unless the board is solved, so neither hints nor the QA answer can produce it.
  const ITER = 100000;
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  function solutionKey(puz, pos) {
    const rows = [];
    for (let h = 0; h < puz.N; h++) {
      const parts = [h + 1];
      for (let a = 0; a < puz.M; a++) for (let v = 0; v < puz.N; v++) if (pos[a * puz.N + v] === h) parts.push(norm(puz.values[a][v]));
      rows.push(parts.join(':'));
    }
    return rows.join('|');
  }
  function sealKey(puz, s) {
    if (!isSolved(puz, s)) return null;
    const pos = [];
    for (let x = 0; x < puz.M * puz.N; x++) for (let h = 0; h < puz.N; h++) if (s.marks[x * puz.N + h] === 2) pos[x] = h;
    return solutionKey(puz, pos);
  }
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function b64(u8) {
    let o = '';
    for (let i = 0; i < u8.length; i += 3) {
      const n = (u8[i] << 16) | ((u8[i + 1] || 0) << 8) | (u8[i + 2] || 0);
      o += B64[n >> 18 & 63] + B64[n >> 12 & 63] + (i + 1 < u8.length ? B64[n >> 6 & 63] : '') + (i + 2 < u8.length ? B64[n & 63] : '');
    }
    return o;
  }
  function unb64(s) {
    const out = [];
    for (let i = 0; i < s.length; i += 4) {
      const q = [0, 1, 2, 3].map((k) => (i + k < s.length ? B64.indexOf(s[i + k]) : 0));
      if (q.some((v) => v < 0)) throw new Error('bad sealed text');
      const n = (q[0] << 18) | (q[1] << 12) | (q[2] << 6) | q[3];
      out.push(n >> 16 & 255);
      if (i + 2 < s.length) out.push(n >> 8 & 255);
      if (i + 3 < s.length) out.push(n & 255);
    }
    return Uint8Array.from(out);
  }
  async function aesKey(subtle, key, salt) {
    const base = await subtle.importKey('raw', new TextEncoder().encode(key), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  // seal({text, log}, key, crypto.subtle, (n) => crypto.getRandomValues(new Uint8Array(n))) -> 'v1:salt:iv:ciphertext'
  async function seal(payload, key, subtle, bytes) {
    const salt = bytes(16), iv = bytes(12);
    const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(subtle, key, salt), new TextEncoder().encode(JSON.stringify(payload)));
    return 'v1:' + b64(salt) + ':' + b64(iv) + ':' + b64(new Uint8Array(ct));
  }
  // open(sealed, sealKey(puz, state), crypto.subtle) -> {text, log}; rejects on a wrong key (the GCM tag fails).
  async function open(sealed, key, subtle) {
    const p = String(sealed).split(':');
    if (p.length !== 4 || p[0] !== 'v1' || !key) throw new Error('Engine.open: not a v1 sealed text, or no key');
    const pt = await subtle.decrypt({ name: 'AES-GCM', iv: unb64(p[2]) }, await aesKey(subtle, key, unb64(p[1])), unb64(p[3]));
    return JSON.parse(new TextDecoder().decode(pt));
  }

  // ------------------------------------------------------------------ 11. Story check (PZ.story.check style; core C12 will take it over)
  const TRIGGERS = Object.freeze({ start: 'card', unit: 'card', progress: 'inline', mistake: 'inline', hint: 'inline', idle: 'inline', solved: 'ending', revealed: 'ending', return: 'inline' });
  const RUNGS = Object.freeze(['where', 'why', 'which', 'what', 'check', 'reveal']);
  const CAPS = { hook: [12, 70], card: [60, 320], intro: [40, 240], inline: [null, 90], ending: [80, 640], recap: [25, 160], line: [null, 92], log: [null, 90], alt: [null, 120], episode: 450 };
  // Marks from the puzzle-artifact name-lint (MIT) that are not also everyday words; those (Memory, Keen, Bridges…) are
  // left to the name-lint's human review so a teacher's "keen" never raises a warning here.
  const MARKS = ['Wordle', 'Worldle', 'Spelling Bee', 'Letter Boxed', 'Crossplay', 'Scrabble', 'Boggle', 'Bananagrams', 'Words With Friends',
    'Tetris', 'Tetrimino', 'Candy Crush', 'Bejeweled', 'Flow Free', 'Rush Hour', 'Unblock Me', 'Mastermind', 'Rubik', 'KenKen', 'KenDoku',
    'Kakuro', 'Slitherlink', 'Masyu', 'Nikoli', 'Picross', 'Griddlers', 'Hidato', 'Numbrix', 'Binairo', 'Takuzu', 'Sokoban', 'Connect Four',
    'Connect 4', 'Othello', 'Murdle', 'Quordle', 'Nerdle', 'Akinator', 'Loopy', 'Unruly', 'Calcudoku', 'Word Wheel', 'Color Link', 'Colour Link',
    'Codebreaker', 'Lights Out', 'Sudoku', 'Minesweeper', 'Numberlink', 'Hashiwokakero', 'Nurikabe', 'Hitori', 'LinkedIn', 'New York Times', 'NYT', 'Cluedo'];
  const words = (s) => String(s).replace(/~~/g, '').trim().split(/\s+/).filter(Boolean).length;
  const chars = (s) => [...String(s).replace(/~~/g, '')].length;
  const markHits = (s) => MARKS.filter((m) => new RegExp('(^|[^A-Za-z0-9])' + m.replace(/ /g, '[\\s_-]*') + '(?![A-Za-z0-9])', 'i').test(s));
  const has = (text, l) => new RegExp('(^|[^a-z0-9])' + l.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-z0-9])').test(String(text).toLowerCase());
  // storyCheck(cfg) -> {errors, warnings, mode}. Errors turn the story off for viewers (the puzzle still plays) and show
  // editors the error box; every message is "CONFIG.path problem. Fix: ...". Sealed text is checked when it is sealed.
  function storyCheck(cfg) {
    const errors = [], warnings = [], E = (p, m) => errors.push('CONFIG.' + p + ' ' + m), W = (p, m) => warnings.push('CONFIG.' + p + ' ' + m);
    const st = cfg && cfg.story, eps = (cfg && cfg.episodes) || [];
    if (st === undefined || st === null) return { errors, warnings, mode: 'off' };
    if (typeof st !== 'object' || Array.isArray(st)) { E('story', 'must be an object such as { mode: "full", cast: [] }. Fix: remove it to play without a story.'); return { errors, warnings, mode: 'off' }; }
    const known = ['mode', 'cast', 'setting', 'serial', 'after'];
    for (const k of Object.keys(st)) if (!known.includes(k)) W('story.' + k, 'is not a story setting this game reads.' + mean(k, known));
    const mode = st.mode === undefined ? 'full' : st.mode;
    if (!['full', 'short', 'off'].includes(mode)) E('story.mode', 'is ' + JSON.stringify(mode) + '. Fix: use "full", "short" or "off".');
    const cast = Array.isArray(st.cast) ? st.cast : [], ids = cast.map((c) => c && c.id);
    if (st.cast !== undefined && !Array.isArray(st.cast)) E('story.cast', 'must be a list like [{ id: "marsh", name: "O. Marsh" }].');
    const seenName = new Map();
    cast.forEach((c, i) => {
      const p = 'story.cast[' + i + ']';
      if (!c || !ID.test(c.id)) return E(p + '.id', 'must be lowercase letters, digits and hyphens, 1 to 30 long. Fix: use an id such as "marsh".');
      if (ids.indexOf(c.id) !== i) E(p + '.id', 'repeats "' + c.id + '". Fix: give each person their own id.');
      if (typeof c.name !== 'string' || !c.name.trim() || chars(c.name) > 40) E(p + '.name', 'must be a name of 1 to 40 characters.');
      else if (seenName.has(c.name.toLowerCase())) E(p + '.name', 'repeats ' + JSON.stringify(c.name) + ', the name of story.cast[' + seenName.get(c.name.toLowerCase()) + ']. Fix: give each person a different name.');
      else seenName.set(c.name.toLowerCase(), i);
    });
    if (st.serial !== undefined) {
      const s = st.serial || {};
      if (!ID.test(s.id || '')) E('story.serial.id', 'must be lowercase letters, digits and hyphens. Fix: use an id such as "marrowby".');
      if (dayNum(s.start) === null) E('story.serial.start', 'is ' + JSON.stringify(s.start) + ', which is not a real date. Fix: write it as "2027-01-27".');
      if (!Number.isInteger(s.every) || s.every < 1 || s.every > 60) E('story.serial.every', 'must be a whole number of days from 1 to 60.');
      if (s.runway !== undefined && Number.isInteger(s.every) && eps.filter((e) => !e.practice).length * s.every < s.runway) W('story.serial', 'covers ' + eps.filter((e) => !e.practice).length * s.every + ' days; runway asks for ' + s.runway + '. Fix: add episodes or lower runway.');
    }
    if (st.after !== undefined) {
      const a = st.after || {};
      if (typeof a.prompt !== 'string' || !a.prompt || chars(a.prompt) > 90) E('story.after.prompt', 'must be text of 1 to 90 characters.');
      if (a.keep !== undefined && a.keep !== 'device') E('story.after.keep', 'is ' + JSON.stringify(a.keep) + '. Fix: use "device"; lines stay on the player\'s device.');
      if (a.max !== undefined && (!Number.isInteger(a.max) || a.max < 1 || a.max > 140)) E('story.after.max', 'must be a whole number from 1 to 140.');
    }
    const text = (p, s, cap, what) => { // length caps, URLs, marks, crossed-out markup
      if (typeof s !== 'string' || !s.trim()) return E(p, 'must be text.');
      const w = words(s), c = chars(s), [mw, mc] = cap;
      if (mw && w > mw) E(p, 'is ' + w + ' words; the limit is ' + mw + '. Fix: cut ' + (w - mw) + ' words' + (what === 'card' ? ' or split it into two beats.' : '.'));
      else if (mc && c > mc) E(p, 'is ' + c + ' characters; the limit is ' + mc + '. Fix: cut ' + (c - mc) + ' characters.');
      if (/https?:\/\/|www\./i.test(s)) E(p, 'contains a web address. Fix: story text holds no links.');
      if ((s.match(/~~/g) || []).length % 2) E(p, 'has an unclosed ~~. Fix: write a crossed-out word as ~~word~~.');
      for (const m of markHits(s)) W(p, 'mentions "' + m + '", another game\'s name. Fix: use a plain word instead.');
      return w;
    };
    const owners = eps.map((e) => ((e.sets && e.sets.owner) || []).filter((o) => /^[A-Z]/.test(o)));
    eps.forEach((ep, i) => {
      const P = 'episodes[' + i + ']', N = ep.sets && Array.isArray(ep.sets.item) ? ep.sets.item.length : 0;
      let total = 0;
      if (ep.practice) { if (ep.hook !== undefined) total += text(P + '.hook', ep.hook, CAPS.hook) || 0; }
      else if (ep.hook === undefined) E(P + '.hook', 'is missing. Fix: add a hook line of at most 12 words, such as "Five lost things hang at the station tonight. One has no name."');
      else total += text(P + '.hook', ep.hook, CAPS.hook) || 0;
      if (ep.short !== undefined) text(P + '.short', ep.short, CAPS.inline);
      else if (mode === 'short') W(P + '.short', 'is missing, so short mode shows the default solve line. Fix: add one sentence of at most 90 characters.');
      if (ep.recap !== undefined) text(P + '.recap', ep.recap, CAPS.recap);
      if (ep.next !== undefined) {
        text(P + '.next', ep.next, CAPS.inline);
        for (const m of String(ep.next).match(/\{\w+\}/g) || []) if (m !== '{date}') E(P + '.next', 'uses ' + m + '. Fix: the only placeholder here is {date}.');
      }
      (ep.lines || []).forEach((ln, li) => {
        const lp = P + '.lines[' + li + ']';
        if (!ln || typeof ln.says !== 'string') return;
        if (chars(ln.says) > CAPS.line[1]) E(lp + '.says', 'is ' + chars(ln.says) + ' characters; a logbook line holds at most 92. Fix: cut ' + (chars(ln.says) - 92) + ' characters.');
        if ((ln.says.match(/~~/g) || []).length % 2) E(lp + '.says', 'has an unclosed ~~. Fix: write a crossed-out word as ~~word~~.');
        for (const f of ln.facts || []) for (const v of [f[1], f[2]]) {
          if (typeof v === 'number') { if (!has(ln.says, String(v)) && !(v === N && has(ln.says, 'last')) && !has(ln.says, ordinalWord(v))) W(lp + '.says', 'does not mention hook ' + v + ', which its facts name. Fix: say the hook in the line, or check the fact.'); }
          else if (typeof v === 'string' && !has(ln.says, v) && !has(ln.says, v.split(' ').pop())) W(lp + '.says', 'does not mention ' + JSON.stringify(v) + ', which its facts name. Fix: name it in the line, or check the fact.');
        }
      });
      const beats = ep.beats === undefined ? [] : ep.beats;
      if (!Array.isArray(beats)) return E(P + '.beats', 'must be a list of beats.');
      const bid = beats.map((b) => b && b.id), sol = solvedRow(ep), labels = KEYS.flatMap((k) => (ep.sets && ep.sets[k]) || []);
      let ending = 0;
      beats.forEach((b, j) => {
        const p = P + '.beats[' + j + ']';
        if (!b || typeof b !== 'object') return E(p, 'must be an object like { id: "open", on: "start", text: "…" }.');
        for (const k of Object.keys(b)) if (!['id', 'on', 'key', 'who', 'text', 'sealed', 'alt', 'log', 'once'].includes(k)) W(p + '.' + k, 'is not a beat setting this game reads.' + mean(k, ['id', 'on', 'key', 'who', 'text', 'sealed', 'alt', 'log', 'once']));
        if (!ID.test(b.id || '')) E(p + '.id', 'must be lowercase letters, digits and hyphens, 1 to 30 long. Fix: use an id such as "dawn".');
        else if (bid.indexOf(b.id) !== j) E(p + '.id', 'repeats "' + b.id + '". Fix: give each beat its own id.');
        const kind = TRIGGERS[b.on];
        if (!kind) return E(p + '.on', 'is ' + JSON.stringify(b.on) + ', which this game never fires. Fix: use one of ' + Object.keys(TRIGGERS).join(', ') + '.' + (near(b.on, Object.keys(TRIGGERS)) ? ' Did you mean ' + JSON.stringify(near(b.on, Object.keys(TRIGGERS))) + '?' : ''));
        if (b.on === 'unit') { if (!/^hook-\d+$/.test(b.key || '') || +b.key.slice(5) < 1 || +b.key.slice(5) > N) E(p + '.key', JSON.stringify(b.key) + ' is not a unit of this puzzle. Fix: use hook-1 to hook-' + N + '.'); }
        else if (b.on === 'progress') { if (!['0.25', '0.5', '0.75'].includes(String(b.key))) E(p + '.key', JSON.stringify(b.key) + ' is not a progress mark. Fix: use "0.25", "0.5" or "0.75".'); }
        else if (b.key !== undefined) W(p + '.key', 'is ignored: only unit and progress beats have a key.');
        if (b.who !== undefined && !ids.includes(b.who)) E(p + '.who', JSON.stringify(b.who) + ' is not in story.cast.' + (near(b.who, ids) ? ' Fix: did you mean ' + JSON.stringify(near(b.who, ids)) + '?' : ' Fix: add them to story.cast or remove who.'));
        if ((b.text === undefined) === (b.sealed === undefined)) E(p, 'needs either text or sealed (not both). Fix: add text: "…".');
        if (kind === 'ending') ending++;
        if (b.sealed !== undefined) {
          if (!/^v1:[\w-]+:[\w-]+:[\w-]+$/.test(String(b.sealed))) E(p + '.sealed', 'is not a sealed text ("v1:salt:iv:text"). Fix: seal the ending again, or write it as plain text: "…".');
          else if (kind !== 'ending') W(p + '.sealed', 'is sealed, but only solved and revealed beats open from the solved board. Fix: use text.');
          else if (unb64(String(b.sealed).split(':')[3]).length - 16 > 1400) E(p + '.sealed', 'holds a very long ending. Fix: keep an ending to 80 words over at most 2 cards, then seal it again.');
        }
        if (typeof b.text === 'string') {
          if (kind === 'ending') {
            const cards = b.text.split(/\n\s*\n/);
            if (cards.length > 2) E(p + '.text', 'has ' + cards.length + ' cards; an ending has at most 2. Fix: join or cut a card.');
            cards.forEach((cd) => { if (words(cd) > CAPS.card[0] || chars(cd) > CAPS.card[1]) E(p + '.text', 'has a card of ' + words(cd) + ' words; a card holds at most 60 words. Fix: cut ' + Math.max(1, words(cd) - 60) + ' words.'); });
            total += text(p + '.text', b.text, CAPS.ending, 'ending') || 0;
          } else total += text(p + '.text', b.text, b.on === 'start' ? CAPS.intro : kind === 'card' ? CAPS.card : CAPS.inline, 'card') || 0;
          // spoilers: a unit beat names only its own hook's values; mid-puzzle beats name none
          if (b.on === 'unit' && sol) {
            const own = sol[+String(b.key).slice(5) - 1] || [];
            for (const l of labels) if (!own.includes(l) && has(b.text, l)) W(p + '.text', 'mentions ' + JSON.stringify(l) + ', which ' + b.key + ' does not reveal. Fix: move the line to that hook\'s beat or remove the word.');
          }
          if (kind === 'inline' && b.on !== 'return') for (const l of labels) if (has(b.text, l)) W(p + '.text', 'mentions ' + JSON.stringify(l) + ' before the shift is solved. Fix: keep mid-shift notes free of items, owners and places.');
          owners.slice(i + 1).forEach((os, k) => { for (const o of os) if (!owners.slice(0, i + 1).some((q) => q.includes(o)) && !cast.some((c) => c.name === o) && has(b.text, o)) W(p + '.text', 'mentions ' + o + ', who first appears in episodes[' + (i + 1 + k) + ']. Fix: introduce them in story.cast or leave them out here.'); });
        }
        if (b.alt !== undefined) text(p + '.alt', b.alt, CAPS.alt);
        if (b.log !== undefined) text(p + '.log', b.log, CAPS.log);
      });
      if (!ep.practice && !beats.some((b) => b && b.on === 'solved')) W(P + '.beats', 'has no "solved" beat, so the default win line shows. Fix: add { id: "dawn", on: "solved", text: "…" }.');
      if (total > CAPS.episode) E(P, 'has ' + total + ' story words; an episode holds at most 450 (logbook lines not counted). Fix: cut ' + (total - CAPS.episode) + ' words.');
    });
    return { errors, warnings, mode: errors.length ? 'off' : mode };
  }
  function ordinalWord(n) { return ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][n] || ''; }
  function solvedRow(ep) { // per hook, the labels in the solved row (for the spoiler lint); null when the shift is not proved
    const r = load(ep, [1, 4]);
    if (!r.ok) return null;
    const out = [];
    for (let h = 0; h < r.puz.N; h++) out.push(r.puz.solution.map((p, x) => (p === h ? label(r.puz, x) : null)).filter(Boolean));
    return out;
  }
  // lint(cfg) -> warnings about content (not story): lines not needed, shifts easier than their band.
  function lint(cfg) {
    const out = [];
    (cfg.episodes || []).forEach((ep, i) => {
      const b = band(cfg.episodes, i), r = load(ep, b);
      if (!r.ok) return;
      if (r.proof.tier < b[0]) out.push('CONFIG.episodes[' + i + '] is graded T' + r.proof.tier + '; this shift expects T' + b[0] + '. Fix: remove a line it does not need, or accept an easy shift.');
      r.proof.needed.forEach((nd, li) => { if (nd === false && !ep.lines[li].colour) out.push('CONFIG.episodes[' + i + '].lines[' + li + '] is not needed: without it the shift still has one solution in its band. Fix: remove it, or add colour: true to keep it as colour.'); });
    });
    return out;
  }

  // ------------------------------------------------------------------ 12. Story runner helpers (pure; the page draws them)
  const LEVEL = { off: 0, short: 1, full: 2 };
  // The viewer's Story setting can only lower the CONFIG mode; a story with errors plays off.
  const storyMode = (cfgMode, pref, ok = true) => (!ok ? 'off' : ['off', 'short', 'full'][Math.min(LEVEL[cfgMode] ?? 2, LEVEL[pref] ?? 2)]);
  // beatsFor(ep, {on, key}, seenIds, mode) -> [{id, kind: card|inline|ending, text|sealed, who, alt, log}] not yet seen.
  function beatsFor(ep, ev, seen = [], mode = 'full') {
    if (mode === 'off') return [];
    if (mode === 'short') {
      if (ev.on === 'start' && ep.hook && !seen.includes('short-hook')) return [{ id: 'short-hook', kind: 'inline', text: ep.hook }];
      if ((ev.on === 'solved' || ev.on === 'revealed') && ep.short && !seen.includes('short-end')) return [{ id: 'short-end', kind: 'inline', text: ep.short }];
      return [];
    }
    return (ep.beats || []).filter((b) => b.on === ev.on && (b.key === undefined || String(b.key) === String(ev.key)) && !seen.includes(b.id))
      .map((b) => Object.assign({ kind: TRIGGERS[b.on] }, b));
  }
  // The "Story so far" journal: seen beats in the order they were seen; opened endings come in as {id, text, log}.
  function journal(ep, seen, opened = {}) {
    return seen.map((id) => (ep.beats || []).find((b) => b.id === id)).filter(Boolean)
      .map((b) => (b.sealed ? (opened[b.id] ? Object.assign({ id: b.id }, opened[b.id]) : null) : { id: b.id, text: b.text, log: b.log || b.text })).filter(Boolean);
  }
  // "~~last~~" -> [{text: 'last', struck: true}]: the page builds <s> with a hidden "crossed out:" prefix, textContent only.
  const markup = (s) => String(s).split('~~').map((t, i) => ({ text: t, struck: i % 2 === 1 })).filter((p) => p.text);

  // ------------------------------------------------------------------ 13. SPEC: the CONFIG schema for PZ.config.check
  const str = (max, keep, min = 1) => ({ type: 'string', required: true, min, max, check: keep && ((v) => { const miss = keep.filter((k) => !v.includes('{' + k + '}')); return miss.length ? 'must keep ' + miss.map((k) => '{' + k + '}').join(' and ') + '.' : undefined; }) });
  const obj = (props) => ({ type: 'object', required: true, props });
  const list = (n, max, len = 40) => ({ type: 'array', required: true, min: n, max: n || max, items: { type: 'string', min: 1, max: len } });
  const pairs = (keep) => obj({ 'item-owner': str(80, keep), 'item-place': str(80, keep), 'owner-place': str(80, keep) });
  const findFact = (v, root) => { // -> [episode, line, fact] indexes of a frozen fact copy inside root.episodes
    for (let i = 0; i < root.episodes.length; i++) for (let l = 0; l < (root.episodes[i].lines || []).length; l++) {
      const f = root.episodes[i].lines[l].facts || [], k = f.indexOf(v);
      if (k >= 0) return [i, l, k];
    }
    return null;
  };
  const SPEC = Object.freeze({
    lang: { type: 'string', default: 'en', pattern: '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$', hint: 'a language code such as "en" or "es"' },
    text: obj({
      title: Object.assign(str(40), { example: 'Marrowby Lost Property' }), subtitle: str(80, null, 0), rule: str(600),
      start: str(30), rungs: obj({ where: str(18), why: str(18), which: str(18), what: str(18), check: str(18), reveal: str(18) }),
      rows: obj({ item: str(20), owner: str(20), place: str(20) }), marks: obj({ blank: str(20), no: str(20), yes: str(20) }),
      chip: str(60, ['value', 'hook', 'state']), hook: str(20, ['n']), line: str(20, ['n']),
      skipStory: str(18), continue: str(18), journal: str(30), storyMenu: str(18), storyModes: obj({ full: str(18), short: str(18), off: str(18) }),
      sealedWait: str(60), windowEmpty: str(90), winTitle: str(40), winLine: str(90), helpedLine: str(90),
      sceneAlt: obj({ dawn: str(120), window: str(120, ['name']), empty: str(120) }),
      ordinals: list(6), numbers: list(7, 7, 12),
      np: obj({ article: str(30, ['label']), owner: str(30, ['label']), placeSubject: str(40), labels: { type: 'object', default: {} } }),
      facts: obj({ at: str(80, ['X', 'o']), notAt: str(80, ['X', 'o']), same: pairs(['A', 'B']), notSame: pairs(['A', 'B']),
        directLeft: str(80, ['X', 'Y']), leftOf: str(80, ['X', 'Y']), nextTo: str(80, ['X', 'Y']), oneBetween: str(80, ['X', 'Y']) }),
      hints: obj({
        where: obj({ clue: str(60, ['line']), only: str(60, ['hook']), choose: str(60, ['X']), placed: str(60, ['hook']), whatIf: str(60, ['X']), mistake: str(90), stuck: str(90) }),
        why: obj({ clue: str(140, ['line', 'fact', 'then']), at: str(140, ['line', 'fact', 'hook']), known: str(140, ['line', 'fact', 'known', 'then']),
          only: str(140, ['hook', 'row']), choose: str(140, ['X']), placed: str(140, ['X', 'hook']), whatIf: str(140, ['X', 'hook']), mistake: str(140), stuck: str(140) }),
        then: obj({ on: str(60, ['X', 'hook']), off: str(60, ['X', 'hooks']), too: str(60, ['X']), leaves: str(80, ['X', 'hooks', 'hook']) }),
        which: str(200, ['cells']), cell: str(60, ['X', 'hook']), cells: str(60, ['X', 'hooks']),
        move: obj({ yes: str(60, ['X', 'hook']), no: str(60, ['X', 'hook']), blank: str(60, ['X', 'hook']), noMany: str(60, ['X', 'hooks']), blankMany: str(60, ['X', 'hooks']) }),
        what: obj({ step: str(200, ['moves']), mistake: str(200, ['moves']) }), check: obj({ none: str(90), one: str(90), some: str(90, ['n']) }),
        reveal: str(90), solved: str(90), list: obj({ sep: str(5, null, 1), or: str(8, null, 1), and: str(8, null, 1), cells: str(5, null, 1) }),
      }),
      share: obj({ line: str(120, ['title', 'label', 'time', 'help', 'home']), shift: str(30, ['n']), casebook: str(30, ['week']),
        help: obj({ none: str(30), one: str(30), some: str(30, ['n']), revealed: str(30) }), home: obj({ all: str(40, ['count']), some: str(40, ['n', 'count']) }) }),
      dates: obj({ format: str(40, ['day', 'd', 'month']), days: list(7, 7, 20), months: list(12, 12, 20) }),
      casebook: obj({ title: str(40, ['week']), subtitle: str(90), items: list(0, 40, 30), owners: list(0, 40, 30), places: list(0, 40, 30) }),
    }),
    // The visual design is chosen later and core's PZ.theme reads it; here every colour value must at least be a colour.
    theme: { type: 'object', default: {}, check(t) {
      for (const mode of ['light', 'dark']) for (const [k, v] of Object.entries((t && t[mode]) || {})) {
        if (typeof v === 'string' && !/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) && !/^(rgb|hsl|oklch)a?\(/i.test(v)) return mode + '.' + k + ' is ' + JSON.stringify(v) + ', which is not a colour. Fix: use a hex colour such as "#2f6f6a".';
      }
      return undefined;
    } },
    rules: { type: 'object', default: {}, props: {
      gen: { type: 'int', default: GEN, min: 1, max: 999 },
      confirm: { type: 'string', default: 'row', enum: ['row'] },
      hints: { type: 'bool', default: true },
      checking: { type: 'string', default: 'opt-in', enum: ['opt-in', 'off'] },
      timer: { type: 'string', default: 'hidden', enum: ['hidden', 'shown'] },
      casebook: { type: 'object', default: {}, props: { size: { type: 'int', default: 5, min: 4, max: 6 }, tier: { type: 'int', default: 2, min: 2, max: 3 } } },
      teamFeatures: { type: 'bool', default: false },
    } },
    story: { type: 'object' }, // checked by Engine.storyCheck, so a story fault turns the story off instead of stopping play
    episodes: { type: 'array', required: true, min: 1, max: 60, unique: 'id', items: { type: 'object', props: {
      id: { type: 'string', required: true, pattern: ID.source, hint: 'lowercase letters, digits and hyphens, 1 to 30 long', example: 'seed-tray' },
      title: { type: 'string', required: true, min: 1, max: 40, example: 'The seed tray' },
      practice: { type: 'bool' }, hook: { type: 'string' }, short: { type: 'string' }, recap: { type: 'string' }, next: { type: 'string' },
      np: { type: 'object' },
      sets: { type: 'object', required: true, props: {
        item: { type: 'array', required: true, min: 3, max: 6, unique: true, items: { type: 'string', min: 1, max: 30 } },
        owner: { type: 'array', required: true, min: 3, max: 6, unique: true, items: { type: 'string', min: 1, max: 30 } },
        place: { type: 'array', min: 3, max: 6, unique: true, items: { type: 'string', min: 1, max: 30 } },
      } },
      lines: { type: 'array', required: true, min: 1, max: 16, unique: 'id', items: { type: 'object', props: {
        id: { type: 'string', required: true, pattern: ID.source, hint: 'lowercase letters, digits and hyphens', example: 'l1' },
        says: { type: 'string', required: true, min: 1, max: 92 },
        colour: { type: 'bool' },
        facts: { type: 'array', required: true, min: 0, max: 2, items: { type: 'array', check(f, root) {
          const at = findFact(f, root);
          if (!at) return undefined;
          const pr = compile(root.episodes[at[0]]).problems.find((q) => q.path === '.lines[' + at[1] + '].facts[' + at[2] + ']');
          return pr ? pr.msg : undefined;
        } } },
      } } },
      beats: { type: 'array' },
    }, check(ep, root) {
      const i = root.episodes.indexOf(ep), c = compile(ep);
      const own = c.problems.find((q) => !/^\.lines\[\d+\]\.facts/.test(q.path));
      if (own) return own.path.slice(1) + ' ' + own.msg;
      if (c.problems.length) return undefined; // reported on the fact itself
      const r = load(ep, band(root.episodes, i), root.text);
      return r.ok ? undefined : r.message;
    } } },
  });

  // ------------------------------------------------------------------ 14. selfTest(cfg, PZ): the proofs engine-test.mjs runs (< 1 s)
  const GOLDEN = { weeks: ['2027-W05', '2027-W06', '2027-W07', '2027-W30', '2028-W01'], hash: 751894542 };
  // Goldens cover the generator itself (solution + clue structure), so a remixer's new word pools never break them.
  function goldenHash(PZ) {
    return PZ.rng.hash(JSON.stringify(GOLDEN.weeks.map((w) => {
      const z = generateZebra(PZ.rng.create(PZ.rng.seed('marrowby', GEN, 'golden', w)), { N: 5, M: 3, maxTier: 2, minTier: 2 });
      return [z.solution, z.clues.map((c) => [c.t, c.x, c.y === undefined ? -1 : c.y, c.p === undefined ? -1 : c.p])];
    })));
  }
  function casebookFor(PZ, cfg, week) {
    return casebook(PZ.rng.create(PZ.rng.seed('marrowby', cfg.rules.gen, 'casebook', week)), cfg.text, { week, size: cfg.rules.casebook.size, tier: cfg.rules.casebook.tier });
  }
  function solveByHints(puz, text, limit = 400) { // a player who only follows rung 4 ("What") from an empty board
    let s = newState(puz), n = 0;
    for (; n < limit && !isSolved(puz, s); n++) {
      const h = hint(puz, s, text);
      if (h.kind === 'solved') break;
      for (const a of h.what.actions) s = apply(s, a) || s;
    }
    return { solved: isSolved(puz, s), hints: n };
  }
  function selfTest(cfg, PZ) {
    const out = [], ok = (ref, name, pass, detail) => out.push({ ref, name, ok: !!pass, detail: detail === undefined ? undefined : String(detail) });
    const eps = cfg.episodes;
    eps.forEach((ep, i) => {
      const b = band(eps, i), r = load(ep, b, cfg.text), P = 'episode "' + ep.id + '"';
      ok(17, P + ' has exactly one solution', r.ok || (r.proof && r.proof.count === 1), r.message || 'count 1');
      if (!r.proof || r.proof.count !== 1) return;
      ok(18, P + ' is in its band (T' + b.join('-T') + ') and two-sided', r.proof.tier >= b[0] && r.proof.tier <= b[1] && r.proof.twoSided, 'T' + r.proof.tier + ', steps ' + JSON.stringify(r.proof.steps));
      ok(17, P + ' needs every line', r.proof.needed.every((nd, li) => nd !== false || ep.lines[li].colour), r.proof.needed.map((nd) => (nd ? 1 : 0)).join(''));
      ok(24, P + ' maps every fact to its logbook line', r.puz.clues.every((c) => r.puz.lines[c.line].clues.includes(r.puz.clues.indexOf(c))) && r.puz.clues.length === ep.lines.reduce((s, l) => s + l.facts.length, 0), r.puz.clues.length + ' facts on ' + ep.lines.length + ' lines');
      const sh = solveByHints(r.puz, cfg.text);
      ok(24, P + ': a hint-following player solves it from empty', sh.solved, sh.hints + ' hints');
      const s1 = apply(newState(r.puz), reveal(r.puz, newState(r.puz))[0]);
      ok(9, P + ': a wrong mark routes the hint to the mistake ladder', (() => { const w = apply(s1, { type: 'set', a: 0, v: 0, h: (r.puz.solution[0] + 1) % r.puz.N, mark: 2 }); return hint(r.puz, w, cfg.text).kind === 'mistake'; })());
      ok(9, P + ': the sealed key needs the solved board', sealKey(r.puz, newState(r.puz)) === null && sealKey(r.puz, s1) === null);
    });
    const sc = storyCheck(cfg);
    ok(54, 'story check: no errors', !sc.errors.length, sc.errors.slice(0, 3).join(' | ') || 'mode ' + sc.mode);
    ok(54, 'story check: no warnings', !sc.warnings.length, sc.warnings.slice(0, 3).join(' | ') || '0');
    const ln = lint(cfg);
    ok(54, 'content lint: no warnings', !ln.length, ln.slice(0, 2).join(' | ') || '0');
    // separation: the puzzle is identical in full, short and off modes and with every beat removed
    const sig = (c) => JSON.stringify(c.episodes.map((ep, i) => { const r = load(ep, band(c.episodes, i)); return r.ok ? [r.puz.clues, r.puz.solution] : null; }));
    const base = sig(cfg), variants = ['full', 'short', 'off'].map((m) => Object.assign({}, cfg, { story: Object.assign({}, cfg.story, { mode: m }), episodes: cfg.episodes.map((e) => Object.assign({}, e, { beats: [] })) }));
    ok(19, 'story never reaches the solver: identical puzzles in full, short and off', variants.every((v) => sig(v) === base));
    // negative fixtures for the story check (the test suite runs the full set)
    const bad = (f) => { const c = JSON.parse(JSON.stringify({ story: cfg.story, episodes: eps.slice(0, 2) })); f(c); return storyCheck(c); };
    const ep0 = eps.findIndex((e) => !e.practice);
    ok(20, 'story check names a bad unit key', bad((c) => { c.episodes[ep0].beats.push({ id: 'zz', on: 'unit', key: 'hook-9', text: 'x' }); }).errors.some((m) => /hook-9" is not a unit/.test(m)));
    ok(20, 'story check names an over-long card', bad((c) => { c.episodes[ep0].beats.push({ id: 'zz', on: 'unit', key: 'hook-1', text: 'word '.repeat(70) }); }).errors.some((m) => /is 70 words; the limit is 60/.test(m)));
    // casebook: goldens made with PZ.rng.create, determinism, and a sweep of generated weeks
    const h = goldenHash(PZ);
    ok(9, 'generator goldens (PZ.rng.create, GEN ' + GEN + ', text-independent)', h === GOLDEN.hash, 'hash ' + h);
    ok(9, 'casebook: the same week gives the same case', JSON.stringify(casebookFor(PZ, cfg, '2027-W05')) === JSON.stringify(casebookFor(PZ, cfg, '2027-W05')));
    let good = 0;
    const T = cfg.rules.casebook.tier, n = 24;
    for (let k = 0; k < n; k++) { const r = load(casebookFor(PZ, cfg, 'self-' + k), [T, T], cfg.text); if (r.ok && r.proof.twoSided && sc && solveByHints(r.puz, cfg.text).solved) good++; }
    ok(17, n + ' generated casebook weeks: unique, T' + T + ', two-sided, hint-solvable', good === n, good + '/' + n);
    ok(20, 'calendar: weeks and serial dates', weekKey('2027-01-27') === '2027-W04' && weekKey('2026-12-31') === '2026-W53' && weekKey('2027-01-04') === '2027-W01' && serialDate({ start: '2027-01-27', every: 14 }, 1) === '2027-02-10' && dayNum('2027-02-29') === null);
    return out;
  }

  return Object.freeze({
    GEN, KEYS, VERB, MARK, TRIGGERS, RUNGS, CAPS, SPEC, ITER,
    countSolutions, propagate, nextDeduction, trace, grade, generateZebra, holds, initial,
    compile, prove, load, band, lint, newState, apply, isSolved, hookState, events, chipLabel, knownDom, mistakes,
    hint, check, reveal, factText, shareLine, casebook, casebookFor, solveByHints,
    weekKey, dayNum, serialDate, serialIndex, formatDate, solutionKey, sealKey, seal, open,
    storyCheck, storyMode, beatsFor, journal, markup, markHits, selfTest, GOLDEN, goldenHash,
  });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Engine;
