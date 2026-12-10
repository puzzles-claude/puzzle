// lantern-kit.js - solver kit for Lantern Beds (SYNTHESIS §6.1), a wrapper around starbattle.js.
// starbattle.js is NOT modified: traceSolve re-runs its exact technique order with recording hooks,
// and test-kit.js proves the two agree (solved, contradiction, maxTier, tierCounts).
// Plain ES2020, no dependencies. Node: require('./lantern-kit.js'). Browser: load starbattle.js first.
//
//   parseBeds(str)                           -> { n, regions:Int8Array, letters:string[] }  (throws Error)
//   validateBeds(str)                        -> null | phrase ("has 5 rows but row 3 has 6 squares.")
//   formatBeds(n, regions, letters?)         -> 'aabb/cabb/ccdd/ccdd'
//   parseGivens(str, n) / formatGivens(n, g) -> { lit:number[], dots:number[] }   '*' lantern, 'x' dot, '.' open
//   validateGivens(n, regions, g)            -> null | phrase
//   countSolutions(n, regions, {givens, limit=2})   -> { count, solutions:[Int8Array colOfRow] }
//   traceSolve(n, regions, {givens, maxTier=5, stopAfter}) -> { solved, contradiction, maxTier, tierCounts, steps, star }
//   hintText(step, {letters, words})         -> { where, why }   rung 1 and rung 2, each <= 140 chars
//   nextHint(n, regions, {lit, dots}, solution?)    -> { kind: 'mistake'|'step'|'solved'|'stuck', ... }
//   grade(n, regions, {givens})              -> { count, solved, maxTier, tierCounts, twoSided }
//   suggestRepair(n, regions, {where, letters, givens, band, cap, depth, auto}) -> { ok, status, count, tier, moves, phrase, message, short, after }
//   autoRepair(n, regions, {band, tries, seed})  -> { beds, regions, changed, tier, moves } | null   (multi-square, >= 2 solutions)
//   bedColouring(n, regions, {corners})      -> { colour:Int8Array (bed -> 0..3), corners:boolean }
//
// Cells are indices y*n + x. Units: 0..n-1 rows, n..2n-1 columns, 2n..3n-1 beds (as in humanSolve).
(function (root) {
  'use strict';
  const SB = typeof module !== 'undefined' && typeof require === 'function'
    ? require('../../algorithms/shading-region/starbattle.js') : root.StarPlacement;
  if (!SB) throw new Error('lantern-kit: load starbattle.js first');

  const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // ------------------------------------------------------------------ content format
  function parseBeds(str) {
    const bad = validateBeds(str);
    if (bad) throw new Error('beds ' + bad);
    const rows = String(str).trim().toLowerCase().split('/'), n = rows.length;
    const letters = [...new Set(rows.join(''))].sort();          // painter's letters, alphabetical -> ids 0..n-1
    const regions = Int8Array.from(rows.join(''), (ch) => letters.indexOf(ch));
    return { n, regions, letters };
  }
  function validateBeds(str) {
    if (typeof str !== 'string' || !str.trim()) return 'must be rows of bed letters separated by "/", for example "abbb/aabb/ccdd/ccdd".';
    const rows = str.trim().toLowerCase().split('/'), n = rows.length;
    if (n < 4 || n > 10) return `must have 4 to 10 rows. It has ${n}.`;
    for (let y = 0; y < n; y++) if (rows[y].length !== n) return `has ${n} rows, so every row needs ${n} squares. Row ${y + 1} has ${rows[y].length}.`;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const ch = rows[y][x];
      if (ch < 'a' || ch > 'j') return `uses "${ch}" at row ${y + 1}, column ${x + 1}. Use bed letters a to j.`;
    }
    const letters = [...new Set(rows.join(''))].sort();
    if (letters.length !== n) return `is ${n}×${n}, so it needs exactly ${n} beds. It has ${letters.length} (${letters.join(', ')}).`;
    const regions = Int8Array.from(rows.join(''), (ch) => letters.indexOf(ch));
    for (let g = 0; g < n; g++) {
      const parts = pieces(n, regions, g);
      if (parts > 1) return `splits bed ${letters[g]} into ${parts} pieces. Each bed must be one connected piece.`;
    }
    return null;
  }
  function pieces(n, regions, g, removed = -1) {          // number of orthogonally connected pieces of bed g
    const seen = new Uint8Array(n * n); let parts = 0;
    for (let s = 0; s < n * n; s++) {
      if (regions[s] !== g || s === removed || seen[s]) continue;
      parts++; seen[s] = 1; const st = [s];
      while (st.length) {
        const i = st.pop(), y = (i / n) | 0, x = i % n;
        for (const [dy, dx] of ORTH) {
          const yy = y + dy, xx = x + dx, j = yy * n + xx;
          if (yy >= 0 && yy < n && xx >= 0 && xx < n && j !== removed && !seen[j] && regions[j] === g) { seen[j] = 1; st.push(j); }
        }
      }
    }
    return parts;
  }
  const defaultLetters = (n) => Array.from({ length: n }, (_, g) => String.fromCharCode(97 + g));
  function formatBeds(n, regions, letters = defaultLetters(n)) {
    const rows = [];
    for (let y = 0; y < n; y++) { let s = ''; for (let x = 0; x < n; x++) s += letters[regions[y * n + x]]; rows.push(s); }
    return rows.join('/');
  }
  function parseGivens(str, n) {
    const out = { lit: [], dots: [] };
    if (str == null || str === '') return out;
    const rows = String(str).trim().split('/');
    if (rows.length !== n || rows.some((r) => r.length !== n)) throw new Error(`givens must have the same shape as beds (${n} rows of ${n}).`);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const ch = rows[y][x];
      if (ch === '*') out.lit.push(y * n + x); else if (ch === 'x') out.dots.push(y * n + x);
      else if (ch !== '.') throw new Error(`givens uses "${ch}" at row ${y + 1}, column ${x + 1}. Use * (lantern), x (dot) or . (open).`);
    }
    return out;
  }
  function formatGivens(n, g) {
    const a = Array(n * n).fill('.');
    for (const c of g.dots || []) a[c] = 'x';
    for (const c of g.lit || []) a[c] = '*';
    const rows = []; for (let y = 0; y < n; y++) rows.push(a.slice(y * n, y * n + n).join(''));
    return rows.join('/');
  }
  function validateGivens(n, regions, g) {
    const lit = (g && g.lit) || [], dots = new Set((g && g.dots) || []);
    const name = (c) => `row ${((c / n) | 0) + 1}, column ${(c % n) + 1}`;
    for (let i = 0; i < lit.length; i++) {
      if (dots.has(lit[i])) return `has a lantern and a dot on ${name(lit[i])}.`;
      for (let j = i + 1; j < lit.length; j++) {
        const a = lit[i], b = lit[j], ay = (a / n) | 0, by = (b / n) | 0, ax = a % n, bx = b % n;
        if (ay === by || ax === bx || regions[a] === regions[b]) return `has two lanterns in one row, column or bed (${name(a)} and ${name(b)}).`;
        if (Math.abs(ay - by) <= 1 && Math.abs(ax - bx) <= 1) return `has touching lanterns at ${name(a)} and ${name(b)}.`;
      }
    }
    return null;
  }

  // ------------------------------------------------------------------ counting (givens-aware)
  function countSolutions(n, regions, opts = {}) {
    const limit = opts.limit || 2, g = opts.givens;
    if (!g || (!(g.lit && g.lit.length) && !(g.dots && g.dots.length))) return SB.countSolutions(n, regions, limit);
    if (validateGivens(n, regions, g)) return { count: 0, solutions: [], nodes: 0 };
    const forced = new Int8Array(n).fill(-1), banned = new Uint8Array(n * n);
    for (const c of g.lit || []) forced[(c / n) | 0] = c % n;
    for (const c of g.dots || []) banned[c] = 1;
    const colUsed = new Uint8Array(n), regUsed = new Uint8Array(n), pos = new Int8Array(n), solutions = [];
    let nodes = 0;
    const ok = (y, x) => !banned[y * n + x] && (forced[y] < 0 || forced[y] === x);
    function regionsAlive(r) {
      const alive = new Uint8Array(n);
      for (let y = r; y < n; y++) for (let x = 0; x < n; x++) if (!colUsed[x] && ok(y, x)) alive[regions[y * n + x]] = 1;
      for (let k = 0; k < n; k++) if (!regUsed[k] && !alive[k]) return false;
      return true;
    }
    (function rec(r) {
      if (solutions.length >= limit) return;
      nodes++;
      if (r === n) { solutions.push(pos.slice()); return; }
      if (!regionsAlive(r)) return;
      for (let x = 0; x < n; x++) {
        if (colUsed[x] || !ok(r, x)) continue;
        if (r > 0 && Math.abs(pos[r - 1] - x) <= 1) continue;
        const k = regions[r * n + x];
        if (regUsed[k]) continue;
        colUsed[x] = 1; regUsed[k] = 1; pos[r] = x;
        rec(r + 1);
        colUsed[x] = 0; regUsed[k] = 0;
        if (solutions.length >= limit) return;
      }
    })(0);
    return { count: solutions.length, solutions, nodes };
  }

  // ------------------------------------------------------------------ traced solver
  function geometry(n, regions) {
    const N = n * n, units = [];
    for (let y = 0; y < n; y++) units.push(Array.from({ length: n }, (_, x) => y * n + x));
    for (let x = 0; x < n; x++) units.push(Array.from({ length: n }, (_, y) => y * n + x));
    for (let g = 0; g < n; g++) units.push([]);
    for (let i = 0; i < N; i++) units[2 * n + regions[i]].push(i);
    const unitsOf = Array.from({ length: N }, (_, i) => [Math.floor(i / n), n + (i % n), 2 * n + regions[i]]);
    const attack = Array.from({ length: N }, (_, i) => {
      const s = new Set(); const y = Math.floor(i / n), x = i % n;
      for (const u of unitsOf[i]) for (const c of units[u]) s.add(c);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < n && xx >= 0 && xx < n) s.add(yy * n + xx); }
      s.delete(i); return Array.from(s);
    });
    return { N, units, unitsOf, attack };
  }

  // Same tiers, same scan order and same per-pass semantics as starbattle.humanSolve, so tierCounts
  // (one count per pass) match exactly. A pass may hold several atomic steps (tiers 2 and 3 apply every
  // deduction they find in one sweep); each step is valid on the state left by the step before it.
  function traceSolve(n, regions, opts = {}) {
    const { N, units, unitsOf, attack } = geometry(n, regions);
    const cand = new Uint8Array(N).fill(1), star = new Uint8Array(N);
    const cause = new Int32Array(N).fill(-1);    // -1 open, >=0 the lantern that first removed it, -2 deduction, -3 given dot
    const tierCounts = [0, 0, 0, 0, 0, 0], steps = [];
    const maxTierAllowed = opts.maxTier || 5;
    let pass = 0;

    const place = (c, cnd, st) => { st[c] = 1; cnd[c] = 0; for (const a of attack[c]) cnd[a] = 0; };
    const unitDone = (u, st) => { for (const c of units[u]) if (st[c]) return true; return false; };
    const candsOf = (u, cnd) => { const out = []; for (const c of units[u]) if (cnd[c]) out.push(c); return out; };
    const firstEmpty = (cnd, st) => { for (let u = 0; u < 3 * n; u++) if (!unitDone(u, st) && candsOf(u, cnd).length === 0) return u; return -1; };
    const adjacent = (a, b) => a !== b && Math.abs(((a / n) | 0) - ((b / n) | 0)) <= 1 && Math.abs((a % n) - (b % n)) <= 1;

    function tier1(cnd, st, rec) {
      for (let u = 0; u < 3 * n; u++) {
        if (unitDone(u, st)) continue;
        const cs = candsOf(u, cnd);
        if (cs.length === 1) {
          const c = cs[0], elim = rec ? attack[c].filter((a) => cnd[a]) : null;
          const by = rec === emit ? decided([u], cnd, st) : undefined;   // main line only, before the lantern goes in
          place(c, cnd, st);
          if (rec) rec({ tier: 1, technique: 'single', unit: u, cells: [c], placements: [c], eliminations: elim, decidedBy: by });
          return true;
        }
      }
      return false;
    }
    function tier2(cnd, st, rec) {
      let did = false;
      for (let u = 0; u < 3 * n; u++) {
        if (unitDone(u, st)) continue;
        const cs = candsOf(u, cnd); if (!cs.length) continue;
        for (let kind = 0; kind < 3; kind++) {
          const target = unitsOf[cs[0]][kind];
          if (target === u || !cs.every((c) => unitsOf[c][kind] === target)) continue;
          const inU = new Set(cs), removed = [];
          for (const c of units[target]) if (cnd[c] && !inU.has(c)) { cnd[c] = 0; did = true; removed.push(c); }
          if (rec && removed.length) rec({ tier: 2, technique: 'confine', unit: u, target, cells: cs, placements: [], eliminations: removed });
        }
      }
      return did;
    }
    function tier3(cnd, st, rec) {
      let did = false;
      for (let c = 0; c < N; c++) {
        if (!cnd[c]) continue;
        const hit = new Set(attack[c]);
        for (let u = 0; u < 3 * n; u++) {
          if (unitDone(u, st) || unitsOf[c].includes(u)) continue;
          const cs = candsOf(u, cnd);
          if (cs.length && cs.every((x) => hit.has(x))) {
            cnd[c] = 0; did = true;
            if (rec) rec({ tier: 3, technique: 'attack', unit: u, trial: c, cells: [c, ...cs], placements: [], eliminations: [c],
              touchOnly: cs.every((x) => adjacent(x, c)) });
            break;
          }
        }
      }
      return did;
    }
    function tier4(cnd, st, rec) {
      let did = false;
      const groups = [[2 * n, 0], [2 * n, n], [0, 2 * n], [n, 2 * n], [0, n], [n, 0]];
      for (const [src, tgt] of groups) {
        const open = [];
        for (let k = 0; k < n; k++) if (!unitDone(src + k, st)) open.push(src + k);
        const kindOf = tgt === 0 ? 0 : tgt === n ? 1 : 2;
        for (const k of [2, 3]) {
          const combo = (start, chosen) => {
            if (chosen.length === k) {
              const tset = new Set(), mine = new Set();
              for (const u of chosen) for (const c of candsOf(u, cnd)) { tset.add(unitsOf[c][kindOf]); mine.add(c); }
              if (tset.size !== k) return;
              const removed = [];
              for (const t of tset) for (const c of units[t]) if (cnd[c] && !mine.has(c)) { cnd[c] = 0; did = true; removed.push(c); }
              if (rec && removed.length) rec({ tier: 4, technique: 'pigeonhole', unit: chosen[0], units: chosen.slice(),
                targets: [...tset].sort((a, b) => a - b), cells: [...mine], placements: [], eliminations: removed });
              return;
            }
            for (let i = start; i < open.length; i++) { chosen.push(open[i]); combo(i + 1, chosen); chosen.pop(); if (did) return; }
          };
          combo(0, []);
          if (did) return true;
        }
      }
      return did;
    }
    function easyClose(cnd, st, rec) {                // tiers 1-2 to fixpoint; returns the emptied unit or -1
      for (let guard = 0; guard < 4 * N; guard++) {
        const e = firstEmpty(cnd, st);
        if (e >= 0) return e;
        if (tier1(cnd, st, rec) || tier2(cnd, st, rec)) continue;
        return -1;
      }
      return -1;
    }
    function tier5(cnd, st, rec) {
      for (let c = 0; c < N; c++) {
        if (!cnd[c]) continue;
        const c2 = cnd.slice(), s2 = st.slice();
        place(c, c2, s2);
        if (easyClose(c2, s2, null) >= 0) {
          if (rec) {                                   // replay the same trial, recording the forced chain
            const c3 = cnd.slice(), s3 = st.slice(), chain = [];
            place(c, c3, s3);
            const emptied = easyClose(c3, s3, (s) => chain.push(s));
            rec({ tier: 5, technique: 'trial', unit: emptied, trial: c, emptied, cells: [c, ...units[emptied]],
              chain: chain.map((s) => ({ tier: s.tier, unit: s.unit, placements: s.placements, eliminations: s.eliminations })),
              placements: [], eliminations: [c] });
          }
          cnd[c] = 0;
          return true;
        }
      }
      return false;
    }

    // Why are the closed squares of these units closed? line: a lantern already shares a row, column or bed
    // with it; diag: only a diagonal touch explains it (the "not even diagonally" clause); deduction / given.
    function decided(us, cnd, st) {
      const by = { line: 0, diag: 0, deduction: 0, given: 0 };
      for (const u of us) for (const x of units[u]) {
        if (cnd[x] || st[x]) continue;
        if (cause[x] === -2) by.deduction++; else if (cause[x] === -3) by.given++;
        else if (unitsOf[x].some((v) => v !== u && unitDone(v, st))) by.line++; else by.diag++;
      }
      return by;
    }
    function emit(s) {                               // main-line steps only: annotate, then update causes
      s.n = n; s.pass = pass; s.index = steps.length;
      if (s.tier === 1) { for (const a of s.eliminations) cause[a] = s.cells[0]; }
      else {
        s.decidedBy = decided(s.units || [s.unit], cand, star);
        for (const a of s.eliminations) cause[a] = -2;
      }
      steps.push(s);
    }

    // givens: dots first, then lanterns (each lantern must still be open)
    const g = opts.givens || {};
    for (const c of g.dots || []) { cand[c] = 0; cause[c] = -3; }
    for (const c of g.lit || []) {
      if (!cand[c]) return { solved: false, contradiction: true, invalidGivens: true, maxTier: 0, tierCounts, steps };
      const elim = attack[c].filter((a) => cand[a]);
      place(c, cand, star);
      for (const a of elim) cause[a] = c;
    }

    const tiers = [null, tier1, tier2, tier3, tier4, tier5];
    let maxTier = 0;
    for (let guard = 0; guard < 10 * N; guard++) {
      if (firstEmpty(cand, star) >= 0) return { solved: false, contradiction: true, maxTier, tierCounts, steps };
      let starsPlaced = 0; for (let i = 0; i < N; i++) starsPlaced += star[i];
      if (starsPlaced === n) return { solved: true, maxTier, tierCounts, steps, star };
      let used = 0;
      for (let t = 1; t <= maxTierAllowed; t++) if (tiers[t](cand, star, emit)) { used = t; break; }
      if (!used) return { solved: false, maxTier, tierCounts, steps };
      tierCounts[used]++; maxTier = Math.max(maxTier, used); pass++;
      if (opts.stopAfter && steps.length >= opts.stopAfter) return { solved: false, stopped: true, maxTier, tierCounts, steps };
    }
    return { solved: false, maxTier, tierCounts, steps };
  }

  // ------------------------------------------------------------------ hint sentences
  const WORDS = { bed: 'bed', beds: 'beds', lantern: 'lantern' };
  function hintText(step, opts = {}) {
    const n = step.n, w = Object.assign({}, WORDS, opts.words || {});
    const letter = (g) => (opts.letters ? opts.letters[g] : String.fromCharCode(97 + g)).toUpperCase();
    const kind = (u) => (u < n ? 0 : u < 2 * n ? 1 : 2);
    const unitName = (u) => (u < n ? `row ${u + 1}` : u < 2 * n ? `column ${u - n + 1}` : `${w.bed} ${letter(u - 2 * n)}`);
    const cell = (c) => `row ${((c / n) | 0) + 1}, column ${(c % n) + 1}`;
    const cellIn = (u, c) => (u < n ? `column ${(c % n) + 1}` : u < 2 * n ? `row ${((c / n) | 0) + 1}` : cell(c));
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    const list = (xs) => (xs.length < 2 ? xs[0] : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]);
    const plural = ['rows', 'columns', w.beds];
    const group = (us) => {                          // 'beds A and C', 'rows 2, 3 and 5'
      const k = kind(us[0]);
      const ids = us.map((u) => (k === 2 ? letter(u - 2 * n) : String(u - k * n + 1)));
      return `${plural[k]} ${list(ids)}`;
    };
    let where, why;
    switch (step.technique) {
      case 'single': {
        const c = step.cells[0], U = unitName(step.unit);
        where = `Look at ${U}.`;
        why = step.decidedBy && step.decidedBy.diag && !step.decidedBy.line && !step.decidedBy.given && !step.decidedBy.deduction
          ? `${cap(U)} has one free square left, at ${cellIn(step.unit, step.cells[0])}: lanterns can't touch, even at a corner.`
          : `${cap(U)} has only one free square left, at ${cellIn(step.unit, c)}, so its ${w.lantern} goes there.`;
        break;
      }
      case 'confine': {
        const U = unitName(step.unit), T = unitName(step.target);
        where = `Look at ${U}.`;
        why = kind(step.unit) === 2 || kind(step.target) !== 2
          ? `${cap(U)} fits only in ${T}, so no other square in ${T} can hold a ${w.lantern}.`
          : `Every free square in ${U} is in ${T}, so no square of ${T} outside ${U} can hold a ${w.lantern}.`;
        break;
      }
      case 'attack': {
        const U = unitName(step.unit), c = cell(step.trial);
        where = `Look at ${U}.`;
        why = step.touchOnly
          ? `A ${w.lantern} at ${c} would touch every free square of ${U}, so that square gets a dot.`
          : `A ${w.lantern} at ${c} would rule out every free square of ${U}, so that square gets a dot.`;
        break;
      }
      case 'pigeonhole': {
        const S = group(step.units), T = group(step.targets);
        where = `Look at ${S}.`;
        why = `${cap(S)} fit only in ${T}, so those ${plural[kind(step.targets[0])]} can't hold a ${w.lantern} outside ${S}.`;
        if (why.length > 140) why = `${cap(S)} fit only in ${T}, so those ${plural[kind(step.targets[0])]} hold no other ${w.lantern}.`;
        break;
      }
      case 'trial': {
        const c = cell(step.trial), U = unitName(step.emptied);
        where = `Look at ${c}.`;
        why = `If ${c} held a ${w.lantern}, the moves it forces would leave ${U} with no free square. So it gets a dot.`;
        break;
      }
      default: throw new Error('hintText: unknown technique ' + step.technique);
    }
    return { where, why };
  }

  // ------------------------------------------------------------------ next hint from a player's board
  // player = { lit:[cells], dots:[cells] }. Wrong marks are reported first (rung 5 'Check' decides how);
  // otherwise the correct marks become givens and the first traced step is the next deduction.
  function nextHint(n, regions, player, solution, opts = {}) {
    if (!solution) { const r = countSolutions(n, regions, { limit: 2 }); if (r.count !== 1) return { kind: 'stuck', reason: 'board is not unique' }; solution = r.solutions[0]; }
    const sol = new Set(Array.from(solution, (x, y) => y * n + x));
    const lit = player.lit || [], dots = player.dots || [];
    const wrong = [...lit.filter((c) => !sol.has(c)), ...dots.filter((c) => sol.has(c))];
    if (wrong.length) return { kind: 'mistake', cells: wrong };
    if (lit.length === n) return { kind: 'solved' };
    const t = traceSolve(n, regions, { givens: { lit, dots }, stopAfter: 1 });   // only the next pass is needed
    if (!t.steps.length) return { kind: 'stuck', reason: 'no deduction found' };
    const step = t.steps[0];
    return { kind: 'step', step, text: hintText(step, opts) };
  }

  // ------------------------------------------------------------------ grading
  function grade(n, regions, opts = {}) {
    const c = countSolutions(n, regions, { givens: opts.givens, limit: 2 });
    const t = traceSolve(n, regions, { givens: opts.givens });
    let twoSided = null;
    if (t.solved && t.maxTier > 1) twoSided = !traceSolve(n, regions, { givens: opts.givens, maxTier: t.maxTier - 1 }).solved;
    else if (t.solved) twoSided = true;
    return { count: c.count, solved: t.solved, maxTier: t.maxTier, tierCounts: t.tierCounts, twoSided, steps: t.steps };
  }

  // ------------------------------------------------------------------ region repair for painted boards
  function borderMoves(n, regions) {                // every legal one-square move: [cell, toBed]
    const moves = [];
    for (let c = 0; c < n * n; c++) {
      const g0 = regions[c], y = (c / n) | 0, x = c % n, seen = new Set();
      for (const [dy, dx] of ORTH) {
        const yy = y + dy, xx = x + dx;
        if (yy < 0 || yy >= n || xx < 0 || xx >= n) continue;
        const g1 = regions[yy * n + xx];
        if (g1 === g0 || seen.has(g1)) continue;
        seen.add(g1);
        if (pieces(n, regions, g0, c) === 1) moves.push([c, g1]);   // the old bed stays one non-empty piece
      }
    }
    return moves;
  }
  function suggestRepair(n, regions, opts = {}) {
    const letters = opts.letters || defaultLetters(n), where = opts.where || 'beds', givens = opts.givens;
    const cap = opts.cap || 100, band = opts.band || [1, 5], depth = opts.depth || 1, bed = opts.bedWord || 'bed';
    const cnt = (r, lim) => countSolutions(n, r, { givens, limit: lim }).count;
    const tr = (r) => (givens ? traceSolve(n, r, { givens }) : SB.humanSolve(n, r));
    const inBand = (t) => t.solved && t.maxTier >= band[0] && t.maxTier <= band[1];
    const bandText = band[0] === band[1] ? `T${band[0]}` : `T${band[0]}–T${band[1]}`;
    const count = cnt(regions, cap + 1);
    const t0 = count === 1 ? tr(regions) : null;
    if (count === 1 && inBand(t0)) return { ok: true, status: 'ok', count, tier: t0.maxTier, moves: [], phrase: null, message: null, short: `one solution ✓ · T${t0.maxTier}` };
    const status = count === 0 ? 'none' : count > 1 ? 'many' : t0.solved ? 'band' : 'guess';
    // score: 3 unique + solvable by T1-T5 inside the band, 2 unique + solvable outside it, 1 unique only, 0 not unique
    const score = (m) => (m.count !== 1 ? 0 : !m.t.solved ? 1 : !inBand(m.t) ? 2 : 3);
    const r = Int8Array.from(regions);
    function evalMoves(rr) {
      const out = [];
      for (const [c, g1] of borderMoves(n, rr)) {
        const g0 = rr[c]; rr[c] = g1;
        const k = cnt(rr, 2);
        out.push({ cell: c, from: g0, to: g1, count: k, t: k === 1 ? tr(rr) : null });
        rr[c] = g0;
      }
      return out;
    }
    const pickBest = (ms, min) => { for (const s of [3, 2]) { if (s < min) break; const m = ms.find((x) => score(x) === s); if (m) return m; } return null; };
    const minScore = status === 'band' ? 3 : 2;      // a band repair must land in the band; other repairs may change the tier
    const cands = evalMoves(r);
    let moves = [];
    const one = pickBest(cands, minScore);            // first in row-major order: deterministic
    if (one) moves = [one];
    else if (depth >= 2) {                            // second move after the first that leaves the fewest solutions
      let firsts = cands;
      if (status === 'many') {
        let pick = null, pickCount = Infinity;
        for (const m of cands) { r[m.cell] = m.to; const k = cnt(r, cap + 1); r[m.cell] = m.from; if (k >= 1 && k < pickCount) { pick = m; pickCount = k; } }
        firsts = pick ? [pick] : [];
      }
      for (const m of firsts) {
        r[m.cell] = m.to;
        const second = pickBest(evalMoves(r), minScore);
        r[m.cell] = m.from;
        if (second) { moves = [m, second]; break; }
      }
    }
    const countText = count === 0 ? 'has no solution' : count > cap ? `has more than ${cap} solutions` : count === 1 ? 'has 1 solution' : `has ${count} solutions`;
    const problem = status === 'band' ? `is graded T${t0.maxTier}, outside ${bandText}`
      : status === 'guess' ? 'has 1 solution, but reasoning alone (T1–T5) cannot reach it' : countText;
    const label = status === 'none' ? 'no solution' : status === 'many' ? `${count > cap ? cap + '+' : count} solutions` : status === 'band' ? `T${t0.maxTier}` : 'needs guessing';
    const moveText = (m) => `row ${((m.cell / n) | 0) + 1}, column ${(m.cell % n) + 1} from ${bed} ${letters[m.from]} to ${bed} ${letters[m.to]}`;
    let phrase, short, after = null;
    if (moves.length) {
      for (const m of moves) r[m.cell] = m.to;
      const t = tr(r); after = { count: cnt(r, 2), tier: t.maxTier, solved: t.solved };
      for (const m of moves.slice().reverse()) r[m.cell] = m.from;
      phrase = `${problem}. Fix: move ${moves.map(moveText).join(', then ')}.` + (inBand(t) ? '' : ` It is then graded T${t.maxTier}.`);
      short = `${label}: move row ${((moves[0].cell / n) | 0) + 1} col ${(moves[0].cell % n) + 1} to ${bed} ${letters[moves[0].to]}${moves.length > 1 ? ' (+1 more)' : ''}`;
    } else {
      const auto = status === 'many' && opts.auto !== false ? autoRepair(n, regions, { letters, band }) : null;
      if (auto) {
        after = { count: 1, tier: auto.tier, solved: true, beds: auto.beds, changed: auto.changed };
        phrase = `${problem}. No ${depth >= 2 ? 'one- or two-square' : 'single-square'} move fixes it; this version changes ${auto.changed} squares and has one solution (T${auto.tier}): "${auto.beds}".`;
        short = `${label}: Auto-fix changes ${auto.changed} squares`;
      } else {
        phrase = `${problem}. No ${depth >= 2 ? 'one- or two-square' : 'single-square'} move fixes it; repaint a larger area.`;
        short = `${label}: repaint`;
      }
    }
    return {
      ok: false, status, count, tier: t0 ? t0.maxTier : null,
      moves: moves.map((m) => ({ cell: m.cell, row: ((m.cell / n) | 0) + 1, col: (m.cell % n) + 1, from: letters[m.from], to: letters[m.to] })),
      alternatives: cands.filter((m) => score(m) >= minScore).length, after,
      phrase, message: `${where} ${phrase}`, short,
    };
  }
  // Multi-square repair for boards with >= 2 solutions (a free-hand painting often has dozens). Keep one of the
  // painted board's own solutions S; every other solution S' found (up to 23) offers moves: a square that is a
  // lantern of S' but not of S moves into a neighbouring bed (its old bed stays connected). That kills S' (one
  // bed now holds two of its lanterns) and never touches S. Seeded tries alternate a random pick with a greedy
  // pick (the square shared by most other solutions); the try that changes the fewest squares and lands
  // solvable by T1-T5 inside the band wins. Not live: p50 ~50 ms at 8x8 in Node (see gap-2.md).
  function autoRepair(n, regions, opts = {}) {
    const tries = opts.tries || 24, band = opts.band || [1, 5], maxSteps = opts.maxSteps || 20 * n, LIM = 24;
    const rng = opts.rng || SB.defaultRng(opts.seed || 7);
    const sols = SB.countSolutions(n, regions, 8).solutions;
    if (sols.length < 2) return null;
    let best = null;
    for (let t = 0; t < tries; t++) {
      const r = Int8Array.from(regions), pos = sols[t % sols.length], greedy = t % 2 === 1;
      let ok = false;
      for (let step = 0; step <= maxSteps; step++) {
        const c = SB.countSolutions(n, r, LIM);
        if (c.count === 1) { ok = true; break; }
        const freq = new Map();
        for (const o of c.solutions) {
          if (!o.some((x, y) => x !== pos[y])) continue;
          for (let y = 0; y < n; y++) if (o[y] !== pos[y]) { const cell = y * n + o[y]; freq.set(cell, (freq.get(cell) || 0) + 1); }
        }
        const moves = [];
        for (const cell of [...freq.keys()].sort((a, b) => a - b)) {
          const y = (cell / n) | 0, x = cell % n, g0 = r[cell], seen = new Set();
          if (pieces(n, r, g0, cell) !== 1) continue;
          for (const [dy, dx] of ORTH) {
            const yy = y + dy, xx = x + dx;
            if (yy < 0 || yy >= n || xx < 0 || xx >= n) continue;
            const g1 = r[yy * n + xx];
            if (g1 !== g0 && !seen.has(g1)) { seen.add(g1); moves.push([cell, g1]); }
          }
        }
        if (!moves.length) break;
        let pool = moves;
        if (greedy) { const m = Math.max(...moves.map(([cl]) => freq.get(cl))); pool = moves.filter(([cl]) => freq.get(cl) === m); }
        const [cell, g1] = pool[rng.int(pool.length)];
        r[cell] = g1;
      }
      if (!ok) continue;
      const h = SB.humanSolve(n, r);
      if (!h.solved || h.maxTier < band[0] || h.maxTier > band[1]) continue;
      let changed = 0; for (let i = 0; i < n * n; i++) if (r[i] !== regions[i]) changed++;
      if (!best || changed < best.changed) best = { regions: r, changed, tier: h.maxTier };
    }
    if (!best) return null;
    const letters = opts.letters || defaultLetters(n), moves = [];
    for (let i = 0; i < n * n; i++) if (best.regions[i] !== regions[i]) moves.push({ cell: i, row: ((i / n) | 0) + 1, col: (i % n) + 1, from: letters[regions[i]], to: letters[best.regions[i]] });
    return { regions: best.regions, beds: formatBeds(n, best.regions, letters), changed: best.changed, tier: best.tier, moves };
  }
  function applyMoves(n, regions, moves, letters = defaultLetters(n)) {
    const r = Int8Array.from(regions);
    for (const m of moves) r[(m.row - 1) * n + (m.col - 1)] = letters.indexOf(m.to);
    return r;
  }

  // ------------------------------------------------------------------ bed tints
  // 4-colouring of the bed adjacency graph (beds sharing an edge). With {corners:true} it first tries to
  // keep beds that meet only at a corner apart too, and falls back to edges only if 4 colours can't do it.
  function bedColouring(n, regions, opts = {}) {
    const K = opts.colours || 4;
    const build = (corners) => {
      const adj = Array.from({ length: n }, () => new Set());
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const a = regions[y * n + x];
        const nb = corners ? [[0, 1], [1, 0], [1, 1], [1, -1]] : [[0, 1], [1, 0]];
        for (const [dy, dx] of nb) {
          const yy = y + dy, xx = x + dx;
          if (yy < n && xx >= 0 && xx < n) { const b = regions[yy * n + xx]; if (a !== b) { adj[a].add(b); adj[b].add(a); } }
        }
      }
      return adj;
    };
    const solve = (adj) => {                         // DSatur order + backtracking; least-used colour first (balanced tints)
      const col = new Int8Array(n).fill(-1), used = new Int32Array(K);
      const rec = (left) => {
        if (!left) return true;
        let v = -1, bestSat = -1, bestDeg = -1;
        for (let g = 0; g < n; g++) {
          if (col[g] >= 0) continue;
          const sat = new Set([...adj[g]].map((h) => col[h]).filter((k) => k >= 0)).size;
          if (sat > bestSat || (sat === bestSat && adj[g].size > bestDeg)) { v = g; bestSat = sat; bestDeg = adj[g].size; }
        }
        const order = Array.from({ length: K }, (_, k) => k).sort((a, b) => used[a] - used[b] || a - b);
        for (const k of order) {
          if ([...adj[v]].some((h) => col[h] === k)) continue;
          col[v] = k; used[k]++;
          if (rec(left - 1)) return true;
          col[v] = -1; used[k]--;
        }
        return false;
      };
      return rec(n) ? col : null;
    };
    if (opts.corners) { const c = solve(build(true)); if (c) return { colour: c, corners: true }; }
    const c = solve(build(false));
    if (!c) throw new Error('bedColouring: no ' + K + '-colouring (should not happen for a plane map with K >= 4)');
    return { colour: c, corners: false };
  }

  const api = { parseBeds, validateBeds, formatBeds, parseGivens, formatGivens, validateGivens, countSolutions,
    traceSolve, hintText, nextHint, grade, borderMoves, suggestRepair, autoRepair, applyMoves, bedColouring, pieces };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LanternKit = api;
})(typeof self !== 'undefined' ? self : globalThis);
