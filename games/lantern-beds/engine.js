/*! Lantern Beds engine 1.0.0 (GEN 1). Copyright (c) 2026 @puzzle. MIT License.
Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy,
modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice
shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY
OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR
THE USE OR OTHER DEALINGS IN THE SOFTWARE.
Vendored from @puzzle research (same holder, MIT): the shading-region star-placement generator, counter and grader, and
the gap-2 lantern kit (step trace, hint sentences, givens, repair, bed colouring). Seeded only through PZ.rng. */
/* == ENGINE == Lantern Beds: pure rules for a star-placement grid. No DOM, no Math.random, no Date, no clock: every
 * random choice comes from the rng you pass in, and searches are capped by attempts and nodes, never by time.
 * Remixers change CONFIG, not this file. Works as <script id="engine"> (sets globalThis.Engine) and in Node (require).
 * Cells are indices r*n + c; in results they are {r, c}, 0-based. Units: rows 0..n-1, columns n..2n-1, beds 2n..3n-1.
 *
 * API (README.md has examples)
 *   generate(rng, {lane, lanes}) -> puzzle      lane: id or lane object; never null (pool, then nearest-tier fallback)
 *   generateIter(rng, {lane, lanes})            the same search as a generator (for PZ.rng.offThread); revive(clone)
 *   board({beds, givens, id, name}) -> puzzle   a CONFIG garden; throws Error(phrase) if not unique or not solvable
 *   puzzle.start -> state; apply(state, action) -> new state | same state (no-op) | null (invalid)
 *   isSolved(state), check(state) -> {cells, count} wrong marks, conflicts(state) -> rule conflicts, progress(state)
 *   view(state, r, c, text) -> cell view for PZ.input.grid; statusText, conflictText, checkText
 *   hint(state, text, {autoDots}) -> mistake | step {where, why, pulse, action} | solved; rung(state, k, text) -> rung k of 6
 *   countSolutions(n, regions, {givens, limit, maxNodes}), traceSolve(n, regions, {givens, maxTier, stopAfter, record}),
 *   grade(n, regions, {givens}) -> {count, solved, maxTier, tierCounts, twoSided}, hintText(step, text, letters),
 *   nextHint(n, regions, {lit, dots}, solution, {text, letters}), suggestRepair(n, regions, opts), autoRepair(n, regions, {rng}),
 *   verdict(n, regions, opts) (maker line), bedColouring(n, regions, {corners}), canonical(n, regions)
 *   parseBeds, validateBeds, formatBeds, parseGivens, formatGivens, validateGivens, encode(puzzle), decode(code)
 *   daily(PZ.rng, keyOrNumber, rules) -> {key, number, weekday, lane, seed}; dailyBoard(PZ.rng, day, rules);
 *   practiceSeed(PZ.rng, laneId, i); poolBoard(rng); noteFor(notebook, number); weekdayGuard(PZ.rng, rules, notebook)
 *   SPEC (for PZ.config.check), selfTest(config, PZ) -> [{ref, name, ok, detail}], LANES, WEEK, GEN, APP, POOL
 * The daily notes live in CONFIG.notebook, not CONFIG.story: a top-level story key makes the page build add PZ.story.
 */
(function (root) {
  'use strict';
  const APP = 'lantern-beds', GEN = 1, VERSION = '1.1.0';
  const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const row = (i, n) => (i / n) | 0;
  const RC = (i, n) => ({ r: row(i, n), c: i % n });
  const touching = (a, b, n) => a !== b && Math.abs(row(a, n) - row(b, n)) <= 1 && Math.abs((a % n) - (b % n)) <= 1;
  const letterList = (n) => Array.from({ length: n }, (_, g) => String.fromCharCode(97 + g));
  const at = (c, n) => `row ${row(c, n) + 1}, column ${(c % n) + 1}`; // editor messages only (English, like core's)
  function neighbours(i, n) {
    const out = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const y = row(i, n) + dy, x = (i % n) + dx;
      if ((dy || dx) && y >= 0 && y < n && x >= 0 && x < n) out.push(y * n + x);
    }
    return out;
  }

  // ================================================================ 1. CONFIG format: beds and givens strings
  // beds: rows of bed letters a-j joined by "/" ("abbb/aabb/ccdd/ccdd"); givens: same shape, * lantern, x dot, . open.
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
  function parseBeds(str) { // -> {n, regions: Int8Array, letters}; the painter's letters, sorted, become bed ids 0..n-1
    const bad = validateBeds(str);
    if (bad) throw new Error('beds ' + bad);
    const rows = str.trim().toLowerCase().split('/'), letters = [...new Set(rows.join(''))].sort();
    return { n: rows.length, regions: Int8Array.from(rows.join(''), (ch) => letters.indexOf(ch)), letters };
  }
  function pieces(n, regions, g, removed = -1) { // orthogonally connected pieces of bed g (optionally without one square)
    const seen = new Uint8Array(n * n);
    let parts = 0;
    for (let s = 0; s < n * n; s++) {
      if (regions[s] !== g || s === removed || seen[s]) continue;
      parts++; seen[s] = 1;
      const st = [s];
      while (st.length) {
        const i = st.pop(), y = row(i, n), x = i % n;
        for (const [dy, dx] of ORTH) {
          const yy = y + dy, xx = x + dx, j = yy * n + xx;
          if (yy >= 0 && yy < n && xx >= 0 && xx < n && j !== removed && !seen[j] && regions[j] === g) { seen[j] = 1; st.push(j); }
        }
      }
    }
    return parts;
  }
  function formatBeds(n, regions, letters = letterList(n)) {
    const rows = [];
    for (let y = 0; y < n; y++) { let s = ''; for (let x = 0; x < n; x++) s += letters[regions[y * n + x]]; rows.push(s); }
    return rows.join('/');
  }
  function givensProblem(str, n, regions) { // -> phrase | null
    const rows = String(str).trim().split('/');
    if (rows.length !== n || rows.some((r) => r.length !== n)) return `must have the same shape as beds: ${n} rows of ${n} squares.`;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (!'*x.'.includes(rows[y][x])) return `uses "${rows[y][x]}" at row ${y + 1}, column ${x + 1}. Use * (lantern), x (dot) or . (open).`;
    }
    return regions ? validateGivens(n, regions, parseGivens(str, n)) : null;
  }
  function parseGivens(str, n) { // -> {lit: cells, dots: cells}
    const out = { lit: [], dots: [] };
    if (str == null || String(str).trim() === '') return out;
    const bad = givensProblem(str, n, null);
    if (bad) throw new Error('givens ' + bad);
    String(str).trim().replace(/\//g, '').split('').forEach((ch, i) => { if (ch === '*') out.lit.push(i); else if (ch === 'x') out.dots.push(i); });
    return out;
  }
  function formatGivens(n, g) {
    const a = Array(n * n).fill('.');
    for (const c of (g && g.dots) || []) a[c] = 'x';
    for (const c of (g && g.lit) || []) a[c] = '*';
    const rows = [];
    for (let y = 0; y < n; y++) rows.push(a.slice(y * n, y * n + n).join(''));
    return rows.join('/');
  }
  function validateGivens(n, regions, g) { // a lantern on a dot, two in one row/column/bed, touching lanterns
    const lit = (g && g.lit) || [], dots = new Set((g && g.dots) || []);
    for (let i = 0; i < lit.length; i++) {
      if (dots.has(lit[i])) return `has a lantern and a dot on ${at(lit[i], n)}.`;
      for (let j = i + 1; j < lit.length; j++) {
        const a = lit[i], b = lit[j];
        if (row(a, n) === row(b, n) || a % n === b % n || regions[a] === regions[b]) return `has two lanterns in one row, column or bed (${at(a, n)} and ${at(b, n)}).`;
        if (touching(a, b, n)) return `has touching lanterns at ${at(a, n)} and ${at(b, n)}.`;
      }
    }
    return null;
  }

  // ================================================================ 2. counting (givens-aware, node-capped)
  // Row-by-row backtracking: one lantern per row, column and bed, none touching the row above, and every unused bed
  // must still have room below. Stops at `limit` solutions or `maxNodes` nodes (aborted counts as "not unique").
  function countSolutions(n, regions, opts = {}) {
    const limit = opts.limit || 2, maxNodes = opts.maxNodes || 2e6, g = opts.givens;
    const forced = new Int8Array(n).fill(-1), banned = new Uint8Array(n * n);
    if (g && ((g.lit && g.lit.length) || (g.dots && g.dots.length))) {
      if (validateGivens(n, regions, g)) return { count: 0, solutions: [], nodes: 0, aborted: false };
      for (const c of g.lit || []) forced[row(c, n)] = c % n;
      for (const c of g.dots || []) banned[c] = 1;
    }
    const colUsed = new Uint8Array(n), regUsed = new Uint8Array(n), pos = new Int8Array(n), solutions = [];
    let nodes = 0, aborted = false;
    const ok = (y, x) => !banned[y * n + x] && (forced[y] < 0 || forced[y] === x);
    function alive(r) {
      const a = new Uint8Array(n);
      for (let y = r; y < n; y++) for (let x = 0; x < n; x++) if (!colUsed[x] && ok(y, x)) a[regions[y * n + x]] = 1;
      for (let k = 0; k < n; k++) if (!regUsed[k] && !a[k]) return false;
      return true;
    }
    (function rec(r) {
      if (solutions.length >= limit || aborted) return;
      if (++nodes > maxNodes) { aborted = true; return; }
      if (r === n) { solutions.push(pos.slice()); return; }
      if (!alive(r)) return;
      for (let x = 0; x < n; x++) {
        if (colUsed[x] || !ok(r, x) || (r > 0 && Math.abs(pos[r - 1] - x) <= 1)) continue;
        const k = regions[r * n + x];
        if (regUsed[k]) continue;
        colUsed[x] = 1; regUsed[k] = 1; pos[r] = x;
        rec(r + 1);
        colUsed[x] = 0; regUsed[k] = 0;
        if (solutions.length >= limit || aborted) return;
      }
    })(0);
    return { count: solutions.length, solutions, nodes, aborted };
  }

  // ================================================================ 3. the technique solver, with a step trace
  // Tiers: T1 a unit with one free square gets the lantern; T2 confinement (a unit whose free squares lie in one other
  // unit clears the rest of it); T3 attack (a square whose lantern would empty another unit gets a dot); T4 pigeonhole
  // (k = 2, 3 units confined to k units); T5 trial (a lantern whose T1-T2 consequences empty a unit gets a dot).
  // After any progress it restarts at T1, so `maxTier` is two-sided by construction: capped at T-1 it stalls on the same
  // state. A T2/T3/T4 pass applies every deduction it finds, so `tierCounts` counts passes and `steps` holds atomic steps,
  // each valid on the state the step before left. record:false skips the trace (the generator's fast path).
  // Step: {tier, technique: single|confine|attack|pigeonhole|trial, unit, cells (rung 3 pulses them), placements,
  //   eliminations (rung 4 applies them), target (T2), units/targets (T4), trial + touchOnly (T3), trial/emptied/chain (T5),
  //   decidedBy {line, diag, deduction, given} (why the unit's closed squares are closed), n, pass, index}
  function geometry(n, regions) {
    const N = n * n, units = [];
    for (let y = 0; y < n; y++) units.push(Array.from({ length: n }, (_, x) => y * n + x));
    for (let x = 0; x < n; x++) units.push(Array.from({ length: n }, (_, y) => y * n + x));
    for (let g = 0; g < n; g++) units.push([]);
    for (let i = 0; i < N; i++) units[2 * n + regions[i]].push(i);
    const unitsOf = Array.from({ length: N }, (_, i) => [row(i, n), n + (i % n), 2 * n + regions[i]]);
    const attack = Array.from({ length: N }, (_, i) => {
      const s = new Set();
      for (const u of unitsOf[i]) for (const c of units[u]) s.add(c);
      for (const c of neighbours(i, n)) s.add(c);
      s.delete(i);
      return Array.from(s);
    });
    return { N, units, unitsOf, attack };
  }
  function traceSolve(n, regions, opts = {}) {
    const { N, units, unitsOf, attack } = geometry(n, regions);
    const record = opts.record !== false, cap = opts.maxTier || 5;
    const cand = new Uint8Array(N).fill(1), star = new Uint8Array(N), cause = record ? new Int32Array(N).fill(-1) : null;
    const tierCounts = [0, 0, 0, 0, 0, 0], steps = [];
    let pass = 0;
    const put = (c, cnd, st) => { st[c] = 1; cnd[c] = 0; for (const a of attack[c]) cnd[a] = 0; };
    const done = (u, st) => { for (const c of units[u]) if (st[c]) return true; return false; };
    const free = (u, cnd) => { const o = []; for (const c of units[u]) if (cnd[c]) o.push(c); return o; };
    const firstEmpty = (cnd, st) => { for (let u = 0; u < 3 * n; u++) if (!done(u, st) && !free(u, cnd).length) return u; return -1; };

    function tier1(cnd, st, rec) {
      for (let u = 0; u < 3 * n; u++) {
        if (done(u, st)) continue;
        const cs = free(u, cnd);
        if (cs.length === 1) {
          const c = cs[0], elim = rec ? attack[c].filter((a) => cnd[a]) : null;
          const by = rec && rec === emit ? decided([u], cnd, st) : undefined; // main line only, before the lantern goes in
          put(c, cnd, st);
          if (rec) rec({ tier: 1, technique: 'single', unit: u, cells: [c], placements: [c], eliminations: elim, decidedBy: by });
          return true;
        }
      }
      return false;
    }
    function tier2(cnd, st, rec) {
      let did = false;
      for (let u = 0; u < 3 * n; u++) {
        if (done(u, st)) continue;
        const cs = free(u, cnd);
        if (!cs.length) continue;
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
          if (done(u, st) || unitsOf[c].includes(u)) continue;
          const cs = free(u, cnd);
          if (cs.length && cs.every((x) => hit.has(x))) {
            cnd[c] = 0; did = true;
            if (rec) rec({ tier: 3, technique: 'attack', unit: u, trial: c, cells: [c, ...cs], placements: [], eliminations: [c], touchOnly: cs.every((x) => touching(x, c, n)) });
            break;
          }
        }
      }
      return did;
    }
    function tier4(cnd, st, rec) {
      let did = false;
      const groups = [[2 * n, 0], [2 * n, n], [0, 2 * n], [n, 2 * n], [0, n], [n, 0]]; // [source kind, target kind]
      for (const [src, tgt] of groups) {
        const open = [];
        for (let k = 0; k < n; k++) if (!done(src + k, st)) open.push(src + k);
        const kindOf = tgt === 0 ? 0 : tgt === n ? 1 : 2;
        for (const k of [2, 3]) {
          const combo = (start, chosen) => {
            if (chosen.length === k) {
              const tset = new Set(), mine = new Set();
              for (const u of chosen) for (const c of free(u, cnd)) { tset.add(unitsOf[c][kindOf]); mine.add(c); }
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
    function easyClose(cnd, st, rec) { // T1-T2 to a fixpoint; returns the unit left empty, or -1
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
        put(c, c2, s2);
        if (easyClose(c2, s2, null) >= 0) {
          if (rec) { // replay the same trial, recording the forced chain
            const c3 = cnd.slice(), s3 = st.slice(), chain = [];
            put(c, c3, s3);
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
    // Why are the closed squares of these units closed? line: a lit lantern shares a row, column or bed with it;
    // diag: only a diagonal touch explains it (the "not even diagonally" rule); deduction; given (a given dot).
    function decided(us, cnd, st) {
      const by = { line: 0, diag: 0, deduction: 0, given: 0 };
      for (const u of us) for (const x of units[u]) {
        if (cnd[x] || st[x]) continue;
        if (cause[x] === -2) by.deduction++; else if (cause[x] === -3) by.given++;
        else if (unitsOf[x].some((v) => v !== u && done(v, st))) by.line++; else by.diag++;
      }
      return by;
    }
    const emit = record ? (s) => {
      s.n = n; s.pass = pass; s.index = steps.length;
      if (s.tier === 1) { for (const a of s.eliminations) cause[a] = s.cells[0]; }
      else { s.decidedBy = decided(s.units || [s.unit], cand, star); for (const a of s.eliminations) cause[a] = -2; }
      steps.push(s);
    } : null;

    const g = opts.givens || {}; // givens: dots first, then lanterns (each must still be open)
    for (const c of g.dots || []) { cand[c] = 0; if (cause) cause[c] = -3; }
    for (const c of g.lit || []) {
      if (!cand[c]) return { solved: false, contradiction: true, invalidGivens: true, maxTier: 0, tierCounts, steps };
      const elim = cause ? attack[c].filter((a) => cand[a]) : [];
      put(c, cand, star);
      for (const a of elim) cause[a] = c;
    }
    const tiers = [null, tier1, tier2, tier3, tier4, tier5];
    let maxTier = 0;
    for (let guard = 0; guard < 10 * N; guard++) {
      if (firstEmpty(cand, star) >= 0) return { solved: false, contradiction: true, maxTier, tierCounts, steps };
      let lit = 0;
      for (let i = 0; i < N; i++) lit += star[i];
      if (lit === n) return { solved: true, maxTier, tierCounts, steps, star };
      let used = 0;
      for (let t = 1; t <= cap; t++) if (tiers[t](cand, star, emit)) { used = t; break; }
      if (!used) return { solved: false, maxTier, tierCounts, steps };
      tierCounts[used]++; maxTier = Math.max(maxTier, used); pass++;
      if (opts.stopAfter && steps.length >= opts.stopAfter) return { solved: false, stopped: true, maxTier, tierCounts, steps };
    }
    return { solved: false, maxTier, tierCounts, steps };
  }
  // Grade = the hardest tier needed; two-sided = solved at T and not at T-1 (checked, not assumed). Counted with givens.
  function grade(n, regions, opts = {}) {
    const c = countSolutions(n, regions, { givens: opts.givens, limit: 2, maxNodes: opts.maxNodes });
    const t = traceSolve(n, regions, { givens: opts.givens, record: false });
    let twoSided = null;
    if (t.solved) twoSided = t.maxTier <= 1 || !traceSolve(n, regions, { givens: opts.givens, maxTier: t.maxTier - 1, record: false }).solved;
    return { count: c.count, aborted: c.aborted, unique: c.count === 1 && !c.aborted, solved: t.solved, maxTier: t.maxTier, tierCounts: t.tierCounts, twoSided };
  }

  // ================================================================ 4. words: hint rungs 1-2, conflicts, checks
  // Every player-facing sentence is a CONFIG.text template; {name} is filled, {Name} is filled with a capital first.
  function fill(tpl, vars) {
    const has = (k) => Object.prototype.hasOwnProperty.call(vars, k);
    return String(tpl).replace(/\{(\w+)\}/g, (m, k) => {
      if (has(k)) return String(vars[k]);
      const low = k[0].toLowerCase() + k.slice(1);
      if (low !== k && has(low)) { const v = String(vars[low]); return v.charAt(0).toUpperCase() + v.slice(1); }
      return m;
    });
  }
  function namer(n, text, letters) {
    const L = (g) => (letters ? letters[g] : String.fromCharCode(97 + g)).toUpperCase();
    const kind = (u) => (u < n ? 'row' : u < 2 * n ? 'column' : 'bed');
    const unit = (u) => (u < n ? fill(text.row, { n: u + 1 }) : u < 2 * n ? fill(text.column, { n: u - n + 1 }) : fill(text.bed, { letter: L(u - 2 * n) }));
    const cell = (c) => fill(text.cell, { r: row(c, n) + 1, c: (c % n) + 1 });
    const list = (xs) => (xs.length < 2 ? xs[0] : xs.slice(0, -1).join(', ') + ' ' + text.and + ' ' + xs[xs.length - 1]);
    const group = (us) => {
      const k = kind(us[0]);
      return fill(text.group[k], { list: list(us.map((u) => (k === 'bed' ? L(u - 2 * n) : String(u - (k === 'row' ? 0 : n) + 1)))) });
    };
    return { L, kind, unit, cell, group };
  }
  const chars = (s) => [...s].length;
  function hintText(step, text, letters) { // -> {where, why}: rung 1 names the place, rung 2 says why
    const n = step.n, H = text.hint, w = namer(n, text, letters), U = w.unit(step.unit);
    switch (step.technique) {
      case 'single': {
        const d = step.decidedBy, corner = d && d.diag && !d.line && !d.given && !d.deduction, c = step.cells[0], k = w.kind(step.unit);
        const spot = k === 'row' ? fill(text.column, { n: (c % n) + 1 }) : k === 'column' ? fill(text.row, { n: row(c, n) + 1 }) : w.cell(c);
        return { where: fill(H.where, { unit: U }), why: fill(corner ? H.singleCorner : H.single, { unit: U, spot }) };
      }
      case 'confine': {
        const toBed = w.kind(step.target) === 'bed' && w.kind(step.unit) !== 'bed';
        return { where: fill(H.where, { unit: U }), why: fill(toBed ? H.confineBed : H.confine, { unit: U, target: w.unit(step.target) }) };
      }
      case 'attack':
        return { where: fill(H.where, { unit: U }), why: fill(step.touchOnly ? H.attackTouch : H.attack, { cell: w.cell(step.trial), unit: U }) };
      case 'pigeonhole': {
        const v = { units: w.group(step.units), targets: w.group(step.targets), kind: text.kinds[w.kind(step.targets[0])] };
        const why = fill(H.pigeonhole, v);
        return { where: fill(H.where, { unit: v.units }), why: chars(why) > 140 ? fill(H.pigeonholeShort, v) : why };
      }
      case 'trial':
        return { where: fill(H.whereCell, { cell: w.cell(step.trial) }), why: fill(H.trial, { cell: w.cell(step.trial), unit: w.unit(step.emptied) }) };
      default: throw new TypeError('Engine.hintText: unknown technique (got ' + step.technique + ')');
    }
  }
  // player = {lit, dots}. Wrong marks come first (route to rung 5, Check); otherwise the correct marks become givens and
  // the first traced step is the next deduction. A board with no wrong marks always has one (proved in test/run.js).
  function nextHint(n, regions, player, solution, opts = {}) {
    if (!solution) {
      const r = countSolutions(n, regions, { limit: 2, givens: opts.givens });
      if (r.count !== 1 || r.aborted) return { kind: 'stuck', reason: 'not unique' };
      solution = r.solutions[0];
    }
    const sol = new Set(Array.from(solution, (x, y) => y * n + x)), lit = player.lit || [], dots = player.dots || [];
    const wrong = [...lit.filter((c) => !sol.has(c)), ...dots.filter((c) => sol.has(c))];
    if (wrong.length) return { kind: 'mistake', cells: wrong };
    if (lit.length >= n) return { kind: 'solved' };
    const t = traceSolve(n, regions, { givens: { lit, dots }, stopAfter: 1 });
    if (!t.steps.length) return { kind: 'stuck', reason: 'no deduction found' };
    return { kind: 'step', step: t.steps[0], text: opts.text ? hintText(t.steps[0], opts.text, opts.letters) : null };
  }

  // ================================================================ 5. repair for hand-painted beds (editor messages)
  function borderMoves(n, regions) { // every legal one-square move [cell, toBed]: the old bed stays one non-empty piece
    const moves = [];
    for (let c = 0; c < n * n; c++) {
      const g0 = regions[c], y = row(c, n), x = c % n, seen = new Set();
      for (const [dy, dx] of ORTH) {
        const yy = y + dy, xx = x + dx;
        if (yy < 0 || yy >= n || xx < 0 || xx >= n) continue;
        const g1 = regions[yy * n + xx];
        if (g1 === g0 || seen.has(g1)) continue;
        seen.add(g1);
        if (pieces(n, regions, g0, c) === 1) moves.push([c, g1]);
      }
    }
    return moves;
  }
  // -> {ok, status: ok|none|many|guess|band, count, tier, moves, phrase, message, after}. `phrase` is what a
  // PZ.config.check rule returns ("has 2 solutions. Fix: move row 1, column 2 from bed a to bed b."). One move is tried
  // first (row-major order: deterministic); depth 2 adds a greedy second; for >= 2 solutions autoRepair runs if opts.rng.
  function suggestRepair(n, regions, opts = {}) {
    const letters = opts.letters || letterList(n), where = opts.where || 'beds', givens = opts.givens;
    const cap = opts.cap || 100, band = opts.band || [1, 5], depth = opts.depth || 1;
    const cnt = (r, lim) => { const k = countSolutions(n, r, { givens, limit: lim }); return k.aborted ? lim : k.count; };
    const tr = (r) => traceSolve(n, r, { givens, record: false });
    const inBand = (t) => t.solved && t.maxTier >= band[0] && t.maxTier <= band[1];
    const bandText = band[0] === band[1] ? `T${band[0]}` : `T${band[0]}–T${band[1]}`;
    const count = cnt(regions, cap + 1), t0 = count === 1 ? tr(regions) : null;
    if (count === 1 && inBand(t0)) return { ok: true, status: 'ok', count, tier: t0.maxTier, moves: [], phrase: null, message: null, after: null };
    const status = count === 0 ? 'none' : count > 1 ? 'many' : t0.solved ? 'band' : 'guess';
    const score = (m) => (m.count !== 1 ? 0 : !m.t.solved ? 1 : !inBand(m.t) ? 2 : 3); // 3 = unique, solvable, in band
    const r = Int8Array.from(regions);
    const evalMoves = (rr) => borderMoves(n, rr).map(([c, g1]) => {
      const g0 = rr[c]; rr[c] = g1;
      const k = cnt(rr, 2), m = { cell: c, from: g0, to: g1, count: k, t: k === 1 ? tr(rr) : null };
      rr[c] = g0;
      return m;
    });
    const pickBest = (ms, min) => { for (const s of [3, 2]) { if (s < min) break; const m = ms.find((x) => score(x) === s); if (m) return m; } return null; };
    const minScore = status === 'band' ? 3 : 2; // a band repair must land in the band; other repairs may change the tier
    const cands = evalMoves(r);
    let moves = [];
    const one = pickBest(cands, minScore);
    if (one) moves = [one];
    else if (depth >= 2) {
      let firsts = cands;
      if (status === 'many') { // second move after the first that leaves the fewest solutions
        let pick = null, best = Infinity;
        for (const m of cands) { r[m.cell] = m.to; const k = cnt(r, cap + 1); r[m.cell] = m.from; if (k >= 1 && k < best) { pick = m; best = k; } }
        firsts = pick ? [pick] : [];
      }
      for (const m of firsts) {
        r[m.cell] = m.to;
        const second = pickBest(evalMoves(r), minScore);
        r[m.cell] = m.from;
        if (second) { moves = [m, second]; break; }
      }
    }
    const countText = count === 0 ? 'has no solution' : count > cap ? `has more than ${cap} solutions` : `has ${count} solutions`;
    const problem = status === 'band' ? `is graded T${t0.maxTier}, outside ${bandText}`
      : status === 'guess' ? 'has 1 solution, but reasoning alone (T1–T5) cannot reach it' : countText;
    const moveText = (m) => `${at(m.cell, n)} from bed ${letters[m.from]} to bed ${letters[m.to]}`;
    let phrase, after = null;
    if (moves.length) {
      for (const m of moves) r[m.cell] = m.to;
      const t = tr(r);
      after = { count: cnt(r, 2), tier: t.maxTier, solved: t.solved };
      for (const m of moves.slice().reverse()) r[m.cell] = m.from;
      phrase = `${problem}. Fix: move ${moves.map(moveText).join(', then ')}.` + (inBand(t) ? '' : ` It is then graded T${t.maxTier}.`);
    } else {
      const auto = status === 'many' && opts.rng && opts.auto !== false ? autoRepair(n, regions, { letters, band, rng: opts.rng }) : null;
      const none = `No ${depth >= 2 ? 'one- or two-square' : 'single-square'} move fixes it`;
      if (auto) {
        after = { count: 1, tier: auto.tier, solved: true, beds: auto.beds, changed: auto.changed };
        phrase = `${problem}. ${none}; this version changes ${auto.changed} squares and has one solution (T${auto.tier}): "${auto.beds}".`;
      } else phrase = `${problem}. ${none}; repaint a larger area.`;
    }
    return {
      ok: false, status, count, tier: t0 ? t0.maxTier : null, phrase, message: `${where} ${phrase}`, after,
      moves: moves.map((m) => ({ cell: m.cell, row: row(m.cell, n) + 1, col: (m.cell % n) + 1, from: letters[m.from], to: letters[m.to] })),
      alternatives: cands.filter((m) => score(m) >= minScore).length,
    };
  }
  // Multi-square repair for paintings with >= 2 solutions. Keep one of the painting's own solutions S; each other
  // solution S' found (up to 23) offers moves of its lantern squares that S leaves empty into a neighbouring bed. That
  // kills S' and never touches S. Seeded tries alternate a random and a greedy pick; the fewest changed squares that land
  // unique, solvable and in band win. Capped by tries x steps. Heavy (p95 ~136 ms at 8x8): run it off the main thread.
  function autoRepair(n, regions, opts = {}) {
    const rng = opts.rng;
    if (!rng || typeof rng.int !== 'function') throw new TypeError('Engine.autoRepair: pass {rng} from PZ.rng.create (got ' + rng + ')');
    const tries = opts.tries || 24, band = opts.band || [1, 5], maxSteps = opts.maxSteps || 20 * n;
    const sols = countSolutions(n, regions, { limit: 8 }).solutions;
    if (sols.length < 2) return null;
    let best = null;
    for (let t = 0; t < tries; t++) {
      const r = Int8Array.from(regions), pos = sols[t % sols.length], greedy = t % 2 === 1;
      let ok = false;
      for (let step = 0; step <= maxSteps; step++) {
        const c = countSolutions(n, r, { limit: 24 });
        if (c.count === 1 && !c.aborted) { ok = true; break; }
        const freq = new Map();
        for (const o of c.solutions) {
          if (!o.some((x, y) => x !== pos[y])) continue;
          for (let y = 0; y < n; y++) if (o[y] !== pos[y]) { const cell = y * n + o[y]; freq.set(cell, (freq.get(cell) || 0) + 1); }
        }
        const moves = [];
        for (const cell of [...freq.keys()].sort((a, b) => a - b)) {
          const y = row(cell, n), x = cell % n, g0 = r[cell], seen = new Set();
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
      const h = traceSolve(n, r, { record: false });
      if (!h.solved || h.maxTier < band[0] || h.maxTier > band[1]) continue;
      let changed = 0;
      for (let i = 0; i < n * n; i++) if (r[i] !== regions[i]) changed++;
      if (!best || changed < best.changed) best = { regions: r, changed, tier: h.maxTier };
    }
    if (!best) return null;
    const letters = opts.letters || letterList(n), moves = [];
    for (let i = 0; i < n * n; i++) if (best.regions[i] !== regions[i]) moves.push({ cell: i, row: row(i, n) + 1, col: (i % n) + 1, from: letters[regions[i]], to: letters[best.regions[i]] });
    return { regions: best.regions, beds: formatBeds(n, best.regions, letters), changed: best.changed, tier: best.tier, moves };
  }
  function applyMoves(n, regions, moves, letters = letterList(n)) {
    const r = Int8Array.from(regions);
    for (const m of moves) r[(m.row - 1) * n + (m.col - 1)] = letters.indexOf(m.to);
    return r;
  }
  // The in-page maker's one-line verdict, from CONFIG.text.verdict: "One solution · Standard", "2 solutions: move row 4,
  // column 5 to bed D". opts: {givens, lanes, text, letters, rng (enables Auto-fix)}.
  function verdict(n, regions, opts = {}) {
    const text = opts.text, V = text.verdict, lanes = opts.lanes || LANES, w = namer(n, text, opts.letters);
    const laneName = (t) => { const l = lanes.find((x) => x.size === n && t >= x.tiers[0] && t <= x.tiers[1]) || lanes.find((x) => t >= x.tiers[0] && t <= x.tiers[1]); return l ? (text.lanes && text.lanes[l.id]) || l.id : 'T' + t; };
    const r = suggestRepair(n, regions, { givens: opts.givens, letters: opts.letters, rng: opts.rng, band: [1, 5] });
    if (r.ok) return { ok: true, line: fill(V.ok, { lane: laneName(r.tier) }), repair: r };
    const problem = r.status === 'none' ? V.none : r.status === 'many' ? fill(V.many, { count: r.count > 100 ? '100+' : r.count })
      : r.status === 'guess' ? V.guess : fill(V.band, { lane: laneName(r.tier) });
    let line;
    if (r.moves.length) {
      const m = r.moves[0], g = (opts.letters || letterList(n)).indexOf(m.to);
      line = fill(V.fix, { problem, cell: w.cell(m.cell), bed: w.unit(2 * n + g) }) + (r.moves.length > 1 ? V.more : '');
    } else line = r.after && r.after.beds ? fill(V.auto, { problem, changed: r.after.changed }) : fill(V.repaint, { problem });
    return { ok: false, line, repair: r };
  }

  // ================================================================ 6. bed tints: a 4-colouring of the bed map
  // Beds sharing an edge never share a tint; with {corners: true} beds meeting at a corner are kept apart too when four
  // colours allow (99.8% of maps), else it falls back to edges only. DSatur order + backtracking, least-used colour first.
  function bedColouring(n, regions, opts = {}) {
    const K = opts.colours || 4;
    const build = (corners) => {
      const adj = Array.from({ length: n }, () => new Set());
      const nb = corners ? [[0, 1], [1, 0], [1, 1], [1, -1]] : [[0, 1], [1, 0]];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const a = regions[y * n + x];
        for (const [dy, dx] of nb) {
          const yy = y + dy, xx = x + dx;
          if (yy < n && xx >= 0 && xx < n) { const b = regions[yy * n + xx]; if (a !== b) { adj[a].add(b); adj[b].add(a); } }
        }
      }
      return adj;
    };
    const solve = (adj) => {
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
    if (!c) throw new Error('Engine.bedColouring: no ' + K + '-colouring');
    return { colour: c, corners: false };
  }
  // The same garden under any of the 8 rotations and mirror images gives the same canonical string (duplicate checks).
  function canonical(n, regions) {
    const maps = [(y, x) => [y, x], (y, x) => [x, n - 1 - y], (y, x) => [n - 1 - y, n - 1 - x], (y, x) => [n - 1 - x, y],
      (y, x) => [y, n - 1 - x], (y, x) => [n - 1 - y, x], (y, x) => [x, y], (y, x) => [n - 1 - x, n - 1 - y]];
    let best = null;
    for (const f of maps) {
      const ids = new Map();
      let s = '';
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const [yy, xx] = f(y, x), g = regions[yy * n + xx];
        if (!ids.has(g)) ids.set(g, ids.size);
        s += ids.get(g).toString(36);
      }
      if (best === null || s < best) best = s;
    }
    return best;
  }

  // ================================================================ 7. generator: plant, grow, repair, grade
  // One attempt: a random no-touch permutation, beds grown from its lanterns, then the repair loop (while a second
  // solution S' exists, move a lantern square of S' that S leaves empty into a neighbouring bed that holds another
  // lantern of S'; S stays valid, S' dies), then grade. The rng is consumed exactly as in the research generator, so
  // its seeds rebuild the same boards (selfTest checks one). Caps: lane.maxTries attempts, 20n repair steps each.
  function randomStars(n, rng) {
    const pos = new Int8Array(n), used = new Uint8Array(n);
    return (function rec(r) {
      if (r === n) return true;
      for (const x of rng.shuffle(Array.from({ length: n }, (_, i) => i))) {
        if (used[x] || (r > 0 && Math.abs(pos[r - 1] - x) <= 1)) continue;
        used[x] = 1; pos[r] = x;
        if (rec(r + 1)) return true;
        used[x] = 0;
      }
      return false;
    })(0) ? pos : null;
  }
  function growRegions(n, pos, rng) {
    const regions = new Int8Array(n * n).fill(-1);
    for (let y = 0; y < n; y++) regions[y * n + pos[y]] = y; // bed id = row of its lantern
    let left = n * n - n;
    while (left > 0) {
      const g = rng.int(n), front = []; // a random bed grows by one random neighbouring square
      for (let i = 0; i < n * n; i++) {
        if (regions[i] !== g) continue;
        const y = row(i, n), x = i % n;
        for (const [dy, dx] of ORTH) {
          const yy = y + dy, xx = x + dx;
          if (yy >= 0 && yy < n && xx >= 0 && xx < n && regions[yy * n + xx] === -1) front.push(yy * n + xx);
        }
      }
      if (!front.length) continue;
      regions[front[rng.int(front.length)]] = g; left--;
    }
    return regions;
  }
  function repairPlanted(n, regions, pos, rng) {
    for (let steps = 0; steps < 20 * n; steps++) {
      const r = countSolutions(n, regions, { limit: 2 });
      if (r.aborted) return false;
      if (r.count === 1) return true;
      const other = r.solutions.find((s) => s.some((x, y) => x !== pos[y])), moves = [];
      for (let y = 0; y < n; y++) {
        if (other[y] === pos[y]) continue; // a lantern of S too: leave it
        const c = y * n + other[y], g0 = regions[c];
        for (const [dy, dx] of ORTH) {
          const yy = y + dy, xx = other[y] + dx;
          if (yy < 0 || yy >= n || xx < 0 || xx >= n) continue;
          const g1 = regions[yy * n + xx];
          if (g1 === g0) continue;
          if (other.some((ox, oy) => oy !== y && regions[oy * n + ox] === g1) && pieces(n, regions, g0, c) === 1) moves.push([c, g1]);
        }
      }
      if (!moves.length) return false;
      const [c, g1] = moves[rng.int(moves.length)];
      regions[c] = g1;
    }
    return false;
  }
  // Default lanes (gap-2 §8): Relaxed and Standard are fast enough to run live; Tricky and Expert belong off the main
  // thread (PZ.rng.offThread with prefetch), and Expert also has POOL for the first board of a visit and for an abort.
  const LANES = Object.freeze([
    Object.freeze({ id: 'relaxed', size: 6, tiers: Object.freeze([1, 2]), maxTries: 200, practiceOnly: false, autoDots: true }),
    Object.freeze({ id: 'standard', size: 7, tiers: Object.freeze([3, 3]), maxTries: 200, practiceOnly: false, autoDots: false }),
    Object.freeze({ id: 'tricky', size: 8, tiers: Object.freeze([4, 4]), maxTries: 600, practiceOnly: false, autoDots: false }),
    Object.freeze({ id: 'expert', size: 8, tiers: Object.freeze([5, 5]), maxTries: 2000, practiceOnly: true, autoDots: false }),
  ]);
  function laneOf(lane, lanes) {
    if (lane && typeof lane === 'object') return lane;
    const l = (lanes || LANES).find((x) => x.id === lane);
    if (!l) throw new RangeError('Engine.generate: no lane with this id (got ' + lane + ')');
    return l;
  }
  function attempt(n, rng) { // one try: -> {pos, regions, t} (unique and solvable by reasoning) | null
    const pos = randomStars(n, rng);
    if (!pos) return null;
    const regions = growRegions(n, pos, rng);
    if (!repairPlanted(n, regions, pos, rng)) return null;
    const t = traceSolve(n, regions, { record: false });
    return t.solved ? { pos, regions, t } : null;
  }
  // generateIter is the same search as a generator: it yields {attempt, of} after each attempt, so PZ.rng.offThread's
  // main-thread fallback can slice it (8 ms at a time) when there is no Worker. generate() just drains it.
  function* generateIter(rng, opts = {}) {
    if (!rng || typeof rng.int !== 'function') throw new TypeError('Engine.generate: pass an rng from PZ.rng.create (got ' + rng + ')');
    const lane = laneOf(opts.lane, opts.lanes), n = lane.size, [lo, hi] = lane.tiers, tries = lane.maxTries || 200;
    let near = null;
    for (let k = 1; k <= tries; k++) {
      const a = attempt(n, rng);
      if (a) {
        const { pos, regions, t } = a;
        const make = (source) => finish({ n, regions, solution: pos, tier: t.maxTier, tierCounts: t.tierCounts, lane: lane.id, source, attempts: k });
        if (t.maxTier >= lo && t.maxTier <= hi) return make('generated');
        const d = t.maxTier < lo ? lo - t.maxTier : t.maxTier - hi;
        if (!near || d < near.d) near = { d, make };
      }
      yield { attempt: k, of: tries };
    }
    // Never a blank board: a stored pool board that fits the lane, else the nearest-tier board this search found.
    const fit = fromPool(rng, n, lo, hi);
    if (fit) return finish(Object.assign({}, fit, { lane: lane.id, source: 'pool', attempts: tries }));
    if (near) return near.make('nearest');
    return board({ beds: FALLBACK }, { lane: lane.id, source: 'fallback' });
  }
  function generate(rng, opts) {
    const it = generateIter(rng, opts);
    for (;;) { const r = it.next(); if (r.done) return r.value; }
  }
  // A puzzle that crossed a Worker boundary (structured clone drops .start and the freeze) -> a full puzzle again.
  // The solution is re-checked against the rules, so a damaged message throws instead of giving a wrong board.
  function revive(o) {
    if (!o || !Number.isInteger(o.n) || !o.regions || !o.solution) throw new TypeError('Engine.revive: pass a puzzle from Engine.generate (got ' + o + ')');
    const n = o.n, p = finish(Object.assign({}, o, { givens: parseGivens(o.givens, n) }));
    if (!isSolved(apply(p.start, { type: 'step', lit: p.solution.map((x, y) => y * n + x).filter((i) => p.start.m[i] === '.'), dots: [] }) || p.start)) {
      throw new Error('Engine.revive: the stored solution breaks the rules');
    }
    return p;
  }
  const FALLBACK = 'aaabbb/aacbdd/aacbee/fccbee/ccccce/ccccee'; // tutorial 5, 6x6 T2: the last resort for impossible lanes

  // POOL: 24 Expert boards (8x8, T5, unique, two-sided, distinct under the 8 symmetries), bed ids as digits, made by
  // tools/make-pool.js from seeds lantern-beds:g1:pool:<i>. Leave it alone; selfTest re-proves every board.
  const POOL = '0011122200111112000311120003144255033344566633345656633455566337 0001122201111112341155553444445533444655777446667444466676666666 0000111100001111022113312221133422233334225536442275666655555666 0011111100022221030224450302664533077665300777653007777530077755 0000111122200133222333332223333324233355442336554466365547666655 0111122200011322440113324405532244466337464666374666663766666677 0000011100203331022233312233333123333431225444662777744677766666 0001111100011122330111123001441250000444560044445666744455667744 0011112200133142000311440003114503333345336664453367777536677775 0011111100021211342212153422225533322226333322263373272637777766 0001111100010111220000002200034025500344553333446533374466666774 0111112201331112003331124003333344444444444544444645454466555577 0000011100001123004011220044552204444526074665560777666677766666 0000011120033333222322332222233322244433556664775555444755554477 0001112203044222030442220333222200332255633222256337555566775555 0111112200012222333124443311444433334454333344556336655566666677 0111111201011132000112320000122240405222444555524446555574666655 0011111200133322011133320101333400056644000564440005544470555555 0001112233113222333332423333444253444422566777776667777766666677 0001111100011112003341123333444453556666555576765575777657777777 0000111100001112003031134333313343333333566677335566777766666677 0011122200111212033311110003444405633344556444445554444455555577 0012222304111113444415534444555346445553466457734464557746665577 0111222300011323001133330011455300644477006644770666444766444444';
  const POOL_LIST = POOL.split(/\s+/).filter(Boolean), poolCache = new Map();
  function poolEntry(i) { // decoded and re-proved on first use only (about 3 ms a board), so a visit pays for one
    if (!poolCache.has(i)) {
      const s = POOL_LIST[i], n = Math.round(Math.sqrt(s.length)), regions = Int8Array.from(s, (ch) => parseInt(ch, 36));
      const c = countSolutions(n, regions, { limit: 2 }), t = traceSolve(n, regions, { record: false });
      poolCache.set(i, { n, regions, solution: c.solutions[0], tier: t.maxTier, tierCounts: t.tierCounts, ok: c.count === 1 && !c.aborted && t.solved && n * n === s.length });
    }
    return poolCache.get(i);
  }
  const poolBoards = () => POOL_LIST.map((_, i) => poolEntry(i)).filter((b) => b.ok);
  function fromPool(rng, n, lo, hi) { // one stored board that fits size n and tiers lo..hi, or null
    if (!POOL_LIST.length || POOL_LIST[0].length !== n * n) return null;
    const b = poolEntry(rng.int(POOL_LIST.length));
    return b.ok && b.tier >= lo && b.tier <= hi ? b : null;
  }
  function poolBoard(rng) { // the first Expert board of a visit, with no wait
    const b = fromPool(rng, 8, 5, 5);
    return b ? finish(Object.assign({}, b, { lane: 'expert', source: 'pool' })) : generate(rng, { lane: 'expert' });
  }

  // ================================================================ 8. puzzles and play state
  // A puzzle is frozen and JSON-safe: {n, beds, givens, regions, letters, solution (column of each row's lantern), tier,
  // tierCounts, tints (bed -> 0..3 for region-1..4), lane, source, attempts, fixed, id, name}. puzzle.start (not
  // enumerable) is its first state. State: {p: puzzle, m: marks string ('*' lantern, 'x' dot, '.' empty), help: steps
  // applied by rung 4, revealed}. States are never mutated.
  // Beds are relabelled a, b, c ... in reading order: the generator numbers each bed by its lantern's row, so its own
  // ids (or a painter's letters) would give the answer away in spoken text and hints.
  function relabel(n, regions) {
    const ids = new Map();
    return Array.from(regions, (g) => { if (!ids.has(g)) ids.set(g, ids.size); return ids.get(g); });
  }
  function finish(o) {
    const n = o.n, N = n * n, g = o.givens || { lit: [], dots: [] }, letters = Object.freeze(letterList(n));
    const regions = Object.freeze(relabel(n, o.regions)), fixed = formatGivens(n, g).replace(/\//g, '');
    const p = {
      n, beds: formatBeds(n, regions, letters), givens: /[x*]/.test(fixed) ? formatGivens(n, g) : '', regions, letters,
      solution: Object.freeze(Array.from(o.solution)), tier: o.tier, tierCounts: Object.freeze(Array.from(o.tierCounts)),
      tints: Object.freeze(Array.from(bedColouring(n, regions, { corners: true }).colour)),
      lane: o.lane || null, source: o.source || 'config', attempts: o.attempts || 0, fixed, id: o.id || null, name: o.name || null,
    };
    if (fixed.length !== N) throw new Error('Engine: givens do not fit the beds');
    Object.defineProperty(p, 'start', { value: Object.freeze({ p, m: fixed, help: 0, revealed: false }), enumerable: false });
    return Object.freeze(p);
  }
  function board(item, extra = {}) { // a CONFIG garden {beds, givens?, id?, name?} -> puzzle; throws Error(phrase) if unfit
    const { n, regions } = parseBeds(typeof item === 'string' ? item : item.beds);
    const givens = parseGivens(item.givens, n), bad = validateGivens(n, regions, givens);
    if (bad) throw new Error('givens ' + bad);
    const c = countSolutions(n, regions, { givens, limit: 2 });
    if (c.count !== 1 || c.aborted) throw new Error('beds ' + (c.count ? 'has more than one solution.' : 'has no solution.'));
    const t = traceSolve(n, regions, { givens, record: false });
    if (!t.solved) throw new Error('beds has 1 solution, but reasoning alone (T1–T5) cannot reach it.');
    return finish(Object.assign({ n, regions, givens, solution: c.solutions[0], tier: t.maxTier, tierCounts: t.tierCounts, id: item.id, name: item.name }, extra));
  }
  const MARK = { lantern: '*', dot: 'x', empty: '.' };
  const set = (m, i, ch) => m.slice(0, i) + ch + m.slice(i + 1);
  const cellsOf = (s, ch) => { const o = []; for (let i = 0; i < s.m.length; i++) if (s.m[i] === ch) o.push(i); return o; };
  // Actions (every one replays the same way from a save):
  //   {type: 'cycle', r, c, autoDots?}   tap: empty -> dot -> lantern -> empty
  //   {type: 'lantern'|'dot', r, c, autoDots?}   toggle (Space, X)
  //   {type: 'set', r, c, value: 'lantern'|'dot'|'empty', autoDots?}
  //   {type: 'paint', r, c, value: 'dot'|'empty'}   a drag: adds or clears dots, never touches lanterns or givens
  //   {type: 'step', lit: [cells], dots: [cells]}   rung 4 (hint action); counts as help
  //   {type: 'reveal'}   rung 6: the solution, no celebration after it
  // autoDots: placing a lantern also dots its empty neighbours (lanes with autoDots: true).
  // PZ.input.grid's onAction names work as they are: primary = cycle, secondary = dot, clear = set empty.
  const ALIAS = { primary: 'cycle', secondary: 'dot', clear: 'set' };
  function apply(s, a) {
    if (a && ALIAS[a.type]) a = Object.assign({}, a, { type: ALIAS[a.type] }, a.type === 'clear' ? { value: 'empty' } : null);
    if (!s || !s.p || !a || typeof a !== 'object') return null;
    const p = s.p, n = p.n;
    if (a.type === 'reveal') {
      if (s.revealed) return s;
      const sol = new Set(p.solution.map((x, y) => y * n + x));
      let m = '';
      for (let i = 0; i < n * n; i++) m += sol.has(i) ? '*' : s.m[i] === '*' ? '.' : s.m[i];
      return { p, m, help: s.help, revealed: true };
    }
    if (s.revealed) return null;
    if (a.type === 'step') {
      const ok = (xs) => Array.isArray(xs) && xs.every((i) => Number.isInteger(i) && i >= 0 && i < n * n && s.m[i] === '.' && p.fixed[i] === '.');
      if (!ok(a.lit) || !ok(a.dots) || !(a.lit.length + a.dots.length)) return null;
      let m = s.m;
      for (const i of a.dots) m = set(m, i, 'x');
      for (const i of a.lit) m = set(m, i, '*');
      return { p, m, help: s.help + 1, revealed: false };
    }
    if (!['cycle', 'lantern', 'dot', 'set', 'paint'].includes(a.type)) return null;
    if (!(Number.isInteger(a.r) && Number.isInteger(a.c) && a.r >= 0 && a.c >= 0 && a.r < n && a.c < n)) return null;
    const i = a.r * n + a.c, cur = s.m[i];
    if (p.fixed[i] !== '.') return a.type === 'paint' ? s : null; // givens never change; a drag passes over them
    let next;
    if (a.type === 'cycle') next = cur === '.' ? 'x' : cur === 'x' ? '*' : '.';
    else if (a.type === 'lantern') next = cur === '*' ? '.' : '*';
    else if (a.type === 'dot') next = cur === 'x' ? '.' : 'x';
    else if (a.type === 'set') next = MARK[a.value];
    else if (a.value == null || a.value === 'dot' || a.value === 'empty') { if (cur === '*') return s; next = a.value === 'empty' ? '.' : 'x'; }
    if (!next) return null;
    if (next === cur) return s;
    let m = set(s.m, i, next);
    if (next === '*' && a.autoDots) for (const j of neighbours(i, n)) if (m[j] === '.') m = set(m, j, 'x');
    return { p, m, help: s.help, revealed: false };
  }
  // Solved = n lanterns, one per row, column and bed, none touching (rule-based: any valid answer wins; it is unique).
  function isSolved(s) {
    const n = s.p.n, lit = cellsOf(s, '*');
    if (lit.length !== n) return false;
    const seen = new Set();
    for (const i of lit) for (const k of ['r' + row(i, n), 'c' + (i % n), 'b' + s.p.regions[i]]) { if (seen.has(k)) return false; seen.add(k); }
    return !lit.some((a) => lit.some((b) => touching(a, b, n)));
  }
  // Rung 5 (Check, opt-in): marks that disagree with the solution.
  function check(s) {
    const n = s.p.n, sol = new Set(s.p.solution.map((x, y) => y * n + x)), cells = [];
    for (let i = 0; i < n * n; i++) if ((s.m[i] === '*' && !sol.has(i)) || (s.m[i] === 'x' && sol.has(i))) cells.push(Object.assign(RC(i, n), { mark: s.m[i] === '*' ? 'lantern' : 'dot' }));
    return { cells, count: cells.length };
  }
  // Rule conflicts (checking: "rules"): two lanterns in a row, column or bed, touching lanterns, and a unit whose every
  // square is dotted. -> [{kind: row|column|bed|touch|full, unit, cells: [{r, c}]}]
  const conflictCache = new WeakMap();
  function conflicts(s) {
    if (conflictCache.has(s)) return conflictCache.get(s);
    const p = s.p, n = p.n, lit = cellsOf(s, '*'), out = [];
    const by = (key, kind, base) => {
      const m = new Map();
      for (const i of lit) { const k = key(i); if (!m.has(k)) m.set(k, []); m.get(k).push(i); }
      for (const [k, cs] of m) if (cs.length > 1) out.push({ kind, unit: base + k, cells: cs.map((i) => RC(i, n)) });
    };
    by((i) => row(i, n), 'row', 0); by((i) => i % n, 'column', n); by((i) => p.regions[i], 'bed', 2 * n);
    for (let a = 0; a < lit.length; a++) for (let b = a + 1; b < lit.length; b++) if (touching(lit[a], lit[b], n)) out.push({ kind: 'touch', cells: [RC(lit[a], n), RC(lit[b], n)] });
    const units = geometry(n, p.regions).units;
    units.forEach((cs, u) => { if (cs.every((i) => s.m[i] === 'x')) out.push({ kind: 'full', unit: u, cells: cs.map((i) => RC(i, n)) }); });
    conflictCache.set(s, out);
    return out;
  }
  function conflictText(conf, s, text) {
    const w = namer(s.p.n, text, s.p.letters), idx = (q) => q.r * s.p.n + q.c;
    if (conf.kind === 'touch') return fill(text.conflict.touch, { cell: w.cell(idx(conf.cells[0])), other: w.cell(idx(conf.cells[1])) });
    return fill(text.conflict[conf.kind], { unit: w.unit(conf.unit) });
  }
  const checkText = (count, text) => (count === 0 ? text.check.none : count === 1 ? text.check.one : fill(text.check.many, { count }));
  function progress(s) { // lit lanterns, beds holding exactly one lantern (a "bed done" chime or story beat), solved
    const p = s.p, lit = cellsOf(s, '*'), per = new Map();
    for (const i of lit) per.set(p.regions[i], (per.get(p.regions[i]) || 0) + 1);
    return { lit: lit.length, n: p.n, beds: [...per].filter(([, k]) => k === 1).map(([g]) => p.letters[g]).sort(), solved: isSolved(s) };
  }
  // A cell for PZ.input.grid: semantic fields only (no colours, no glyphs). With text, `spoken` leads with the value.
  function view(s, r, c, text) {
    const p = s.p, i = r * p.n + c, ch = s.m[i], g = p.regions[i];
    const mark = ch === '*' ? 'lantern' : ch === 'x' ? 'dot' : 'empty';
    let bad = false;
    for (const k of conflicts(s)) if (k.kind !== 'full' && k.cells.some((q) => q.r === r && q.c === c)) bad = true;
    const v = { mark, given: p.fixed[i] !== '.', bed: g, letter: p.letters[g].toUpperCase(), tint: p.tints[g], region: p.tints[g] + 1,
      filled: mark === 'lantern', marked: mark === 'dot', empty: mark === 'empty', bad, revealed: s.revealed };
    if (text) v.spoken = [text[mark], v.given ? text.given : '', fill(text.bed, { letter: v.letter })].filter(Boolean).join(', ');
    return v;
  }
  const statusText = (s, text) => fill(text.status, { lit: cellsOf(s, '*').length, n: s.p.n });
  // The hint ladder (SYNTHESIS §6.1): 1 Where, 2 Why, 3 Which (pulse cells), 4 What (apply the step), 5 Check, 6 Reveal.
  // A board with a wrong mark never gets a hint built on it: rungs 1-4 route to rung 5.
  function hint(s, text, opts = {}) {
    const p = s.p, n = p.n;
    const h = nextHint(n, p.regions, { lit: cellsOf(s, '*'), dots: cellsOf(s, 'x') }, p.solution);
    if (h.kind === 'mistake') return { kind: 'mistake', cells: h.cells.map((i) => RC(i, n)), count: h.cells.length, text: text ? checkText(h.cells.length, text) : null };
    if (h.kind !== 'step') return { kind: h.kind };
    const st = h.step, words = text ? hintText(st, text, p.letters) : null;
    let dots = st.technique === 'single' ? (opts.autoDots ? neighbours(st.placements[0], n) : []) : st.eliminations;
    dots = dots.filter((i) => s.m[i] === '.' && !st.placements.includes(i));
    return { kind: 'step', tier: st.tier, technique: st.technique, where: words && words.where, why: words && words.why,
      pulse: st.cells.map((i) => RC(i, n)), action: { type: 'step', lit: st.placements.slice(), dots }, step: st };
  }
  function rung(s, k, text, opts) {
    if (k === 6) return { rung: 6, action: { type: 'reveal' } };
    const c = check(s);
    if (k === 5) return { rung: 5, cells: c.cells, count: c.count, text: text ? checkText(c.count, text) : null };
    const h = hint(s, text, opts);
    if (h.kind === 'mistake') return { rung: 5, routed: true, cells: c.cells, count: c.count, text: h.text };
    if (h.kind !== 'step') return { rung: k, kind: h.kind };
    return [null, { rung: 1, text: h.where }, { rung: 2, text: h.why }, { rung: 3, cells: h.pulse }, { rung: 4, action: h.action }][k] || null;
  }

  // ================================================================ 9. codes: a board in a #hash (<= 64 chars to 9x9)
  // code = size (base 36) + the bed walls as a bitfield in base 36 [+ "-" + givens as base 3]. It carries the garden
  // itself, not a seed, so it rebuilds after any release. decode() validates and returns {ok, beds, givens, reason}.
  const wallBits = (n) => 2 * n * (n - 1);
  const wallLen = (n) => ((1n << BigInt(wallBits(n))) - 1n).toString(36).length;
  const big36 = (s) => { let v = 0n; for (const ch of s) v = v * 36n + BigInt(parseInt(ch, 36)); return v; };
  function encode(p) {
    const n = p.n, R = p.regions;
    let w = 0n;
    for (let i = 0; i < n * n; i++) {
      if (i % n < n - 1) w = (w << 1n) | (R[i] !== R[i + 1] ? 1n : 0n);
      if (row(i, n) < n - 1) w = (w << 1n) | (R[i] !== R[i + n] ? 1n : 0n);
    }
    let code = n.toString(36) + w.toString(36).padStart(wallLen(n), '0');
    if (/[x*]/.test(p.fixed || '')) { let g = 0n; for (const ch of p.fixed) g = g * 3n + BigInt('.x*'.indexOf(ch)); code += '-' + g.toString(36); }
    return code;
  }
  function decode(code) {
    const no = (reason) => ({ ok: false, reason });
    const m = /^([4-9a])([0-9a-z]+)(?:-([0-9a-z]+))?$/.exec(String(code || '').trim().toLowerCase());
    if (!m) return no('chars');
    const n = parseInt(m[1], 36), N = n * n, B = wallBits(n);
    if (m[2].length !== wallLen(n)) return no('length');
    const w = big36(m[2]);
    if (w >> BigInt(B)) return no('range');
    const wall = [];
    for (let k = B - 1; k >= 0; k--) wall.push(Number((w >> BigInt(k)) & 1n));
    const up = Array.from({ length: N }, (_, i) => i), find = (i) => (up[i] === i ? i : (up[i] = find(up[i])));
    const edges = [];
    for (let i = 0, k = 0; i < N; i++) {
      if (i % n < n - 1) edges.push([i, i + 1, wall[k++]]);
      if (row(i, n) < n - 1) edges.push([i, i + n, wall[k++]]);
    }
    for (const [a, b, x] of edges) if (!x) up[find(a)] = find(b);
    if (edges.some(([a, b, x]) => x && find(a) === find(b))) return no('walls');
    const ids = new Map(), regions = Array.from({ length: N }, (_, i) => { const r = find(i); if (!ids.has(r)) ids.set(r, ids.size); return ids.get(r); });
    if (ids.size !== n) return no('beds');
    const beds = formatBeds(n, regions);
    let givens = '';
    if (m[3]) {
      let g = big36(m[3]);
      if (g >= 3n ** BigInt(N)) return no('range');
      const f = Array(N);
      for (let i = N - 1; i >= 0; i--) { f[i] = '.x*'[Number(g % 3n)]; g /= 3n; }
      givens = formatGivens(n, { lit: f.flatMap((ch, i) => (ch === '*' ? [i] : [])), dots: f.flatMap((ch, i) => (ch === 'x' ? [i] : [])) });
      if (givensProblem(givens, n, Int8Array.from(regions))) return no('givens');
    }
    // a well-formed code can still name a garden with no answer, two answers or a guess: refuse it here, so a
    // crafted #play- link opens tonight's garden with a toast instead of the owner's error box
    try { board({ beds, givens }); } catch (e) { return no('unsolvable'); }
    return { ok: true, n, beds, givens, reason: null };
  }

  // ================================================================ 10. dailies, practice seeds, notebook notes
  // One daily board per local date, seeded PZ.rng.daily.seed('lantern-beds', GEN, key). Its lane follows the week in
  // CONFIG.rules.week (default: gentle Monday and Tuesday, Standard midweek, Tricky Friday and Saturday, Standard
  // Sunday). Archive numbers count from rules.dailyStart (#1); dates before it are previews (number null).
  const WEEK = Object.freeze({ mon: 'relaxed', tue: 'relaxed', wed: 'standard', thu: 'standard', fri: 'tricky', sat: 'tricky', sun: 'standard' });
  const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const DAILY_START = '2027-01-04';
  function daily(R, day, rules = {}) {
    const start = rules.dailyStart || DAILY_START;
    const key = typeof day === 'number' ? R.daily.fromNumber(day - 1, start) : day;
    const number = R.daily.number(key, start) + 1, weekday = DAYS[((R.daily.number(key, '2026-01-04') % 7) + 7) % 7]; // 2026-01-04: a Sunday
    return { key, number: number >= 1 ? number : null, weekday, lane: (rules.week || WEEK)[weekday], seed: R.daily.seed(APP, GEN, key) };
  }
  function dailyBoard(R, day, rules = {}) {
    const d = daily(R, day, rules);
    return { daily: d, puzzle: generate(R.create(d.seed), { lane: d.lane, lanes: rules.lanes || LANES }) };
  }
  const practiceSeed = (R, laneId, i) => R.seed(APP, GEN, 'practice', i, laneId);
  // The note for daily #number: CONFIG.notebook.notes in order, round and round. The page shows none on tutorials,
  // practice boards or codes. A note's optional tally ("24 moths, 11 kinds") is story data, never read by play.
  function noteFor(notebook, number) {
    if (!notebook || notebook.mode === 'off' || !notebook.notes || !notebook.notes.length || !(number >= 1)) return null;
    return notebook.notes[(number - 1) % notebook.notes.length];
  }
  // Notes written for weekdays (a multiple of 7) only stay on them when daily #1 is a Monday. -> editor warning | null
  const DAY_NAMES = { sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday' };
  function weekdayGuard(R, rules = {}, notebook) {
    const k = notebook && notebook.mode !== 'off' && notebook.notes ? notebook.notes.length : 0, start = rules.dailyStart || DAILY_START;
    const day = daily(R, start, rules).weekday;
    return k && k % 7 === 0 && day !== 'mon' ? `CONFIG.rules.dailyStart is a ${DAY_NAMES[day]}, so the notes land on other weekdays than written. Fix: use a Monday such as 2026-12-07.` : null;
  }

  // ================================================================ 11. SPEC: what CONFIG may hold (PZ.config.check)
  // CONFIG.text: each key the engine fills, with the {placeholders} it must keep. UI KEYS: the page's GAME adds its own
  // text keys here, one line each ('' = no placeholders), so PZ.config.check knows them.
  const TEXT = {
    title: '', subtitle: '', rule: '', lantern: '', dot: '', empty: '', given: '', and: '',
    row: 'n', column: 'n', bed: 'letter', cell: 'r c', status: 'lit n',
    group: { row: 'list', column: 'list', bed: 'list' }, kinds: { row: '', column: '', bed: '' },
    hint: { where: 'unit', whereCell: 'cell', single: 'unit spot', singleCorner: 'unit spot', confine: 'unit target', confineBed: 'unit target',
      attack: 'cell unit', attackTouch: 'cell unit', pigeonhole: 'units targets kind', pigeonholeShort: 'units targets kind', trial: 'cell unit' },
    check: { none: '', one: '', many: 'count' },
    conflict: { row: 'unit', column: 'unit', bed: 'unit', touch: 'cell other', full: 'unit' },
    verdict: { ok: 'lane', many: 'count', none: '', guess: '', band: 'lane', fix: 'problem cell bed', more: '', auto: 'problem changed', repaint: 'problem' },
    ui: { // the page's own words (Moth Book build), one line each
      tool: '',
      toolLantern: '',
      toolDot: '',
      meter: 'lit n',
      kickerDaily: 'n lane',
      kickerPreview: 'lane',
      kickerTutorial: 'name i count',
      kickerPractice: 'lane',
      kickerCode: 'size',
      lit: '',
      plain: '',
      morning: '',
      morningTally: 'tally',
      next: '',
      nextTutorial: '',
      tonight: '',
      log: '',
      offerLine: '',
      offerEasy: '',
      offerToday: '',
      logTitle: '',
      logDek: '',
      logTomorrow: '',
      logUnset: '',
      logColophon: 'done total',
      setNotes: '',
      setMoths: '',
      setReach: '',
      loupeTip: '',
      howTo: '',
      noHints: '',
      oneHint: '',
      manyHints: 'n',
      alt: 'title kicker time hints',
      altTally: 'tally',
      comeIn: '',
      statTime: '',
      statLanterns: '',
      statHints: '',
      move: 'verb mark cell',
      keys: '',
      week: '',
      practice: '',
      check: '',
      reveal: '',
      revealAsk: '',
      logPage: 'n total',
      earlier: '',
      later: '',
      setLetters: '',
      dayDone: '',
      badCode: '',
      made: '',
      credits: '',
      warmNext: '',
      stuck: '',
      setOffers: '',
      doneToday: 'lane',
      notQuite: '',
      restarted: '',
      making: '',
    },
  };
  const holes = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1][0].toLowerCase() + m[1].slice(1));
  function textRule(t, key) {
    if (typeof t !== 'string') return { type: 'object', required: true, props: Object.fromEntries(Object.entries(t).map(([k, v]) => [k, textRule(v, k)])) };
    const need = t ? t.split(' ') : [];
    const rule = { type: 'string', required: true, min: key === 'subtitle' ? 0 : 1, max: key === 'rule' ? 900 : 300,
      check(v) {
        const has = holes(v), miss = need.filter((x) => !has.includes(x)), odd = has.filter((x) => !need.includes(x));
        if (miss.length) return `must keep ${miss.map((x) => '{' + x + '}').join(' and ')}.`;
        if (odd.length) return `has {${odd[0]}}, which this text cannot fill.` + (need.length ? ` Use ${need.map((x) => '{' + x + '}').join(', ')}.` : ' Remove it.');
        if (key === 'rule') { const words = v.trim().split(/\s+/).length; if (words > 120) return `is ${words} words; the limit is 120. Fix: cut ${words - 120} words.`; }
      } };
    if (key === 'title') rule.example = 'Lantern Beds';
    return rule;
  }
  const textSpec = textRule(TEXT);
  textSpec.props.lanes = { type: 'object', required: true, example: { relaxed: 'Relaxed' }, check(v, rootCfg) {
    for (const l of (rootCfg.rules && rootCfg.rules.lanes) || LANES) {
      if (typeof v[l.id] !== 'string' || !v[l.id].trim()) return `has no name for lane "${l.id}". Fix: add ${l.id}: "…".`;
    }
  } };
  for (const k of ['shell', 'input', 'save']) textSpec.props[k] = { type: 'object', default: {} }; // core's own words
  // CONFIG.theme (core 0.2): five world inputs, then theme.light / theme.dark keyed by an input or a PZ.theme.TOKENS
  // name exactly as core reads it ("region-1", not region1). Colours are "#rrggbb", "#rgb" or "oklch(L C h)".
  const INPUTS = ['band', 'tile', 'ink', 'fill', 'glow'];
  const COLOUR = /^(#([\da-f]{3}){1,2}|oklch\(\s*[\d.]+%?\s+[\d.]+\s+[\d.]+(deg)?\s*\))$/i;
  const colours = { type: 'object', default: {}, check(v) {
    const P = root.PZ, T = P && P.theme && P.theme.TOKENS;
    for (const [k, x] of Object.entries(v)) {
      const name = k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()).replace(/([a-z])(\d)/, '$1-$2');
      if (T && !INPUTS.includes(k) && !T.includes(k)) return 'has "' + k + '", which is not a colour name this page uses (see PZ.theme.TOKENS).' + (T.includes(name) ? ` Fix: write "${name}".` : '');
      if (typeof x !== 'string' || !COLOUR.test(x)) return 'has ' + k + ': ' + JSON.stringify(x) + '. Each colour must look like "#3a7bd5".';
    }
  } };
  // Tier reach per size: generator attempts per 1,000 that land on T1..T5 (tools/feasibility.js: 4,000 attempts at
  // sizes 5-8, 1,000 at 9-10). A lane must reach its band within maxTries 99 times in 100, or CONFIG is refused.
  const REACH = { 5: [90, 149, 495, 64, 10], 6: [28, 74, 286, 61, 20], 7: [10, 43, 141, 64, 13], 8: [2, 21, 60, 51, 9], 9: [3, 6, 25, 33, 5], 10: [0, 7, 6, 21, 3] };
  function reachProblem(l) {
    const reach = REACH[l.size];
    if (!reach) return;
    const p = reach.slice(l.tiers[0] - 1, l.tiers[1]).reduce((a, b) => a + b, 0) / 1000;
    const b = l.tiers[0] === l.tiers[1] ? `T${l.tiers[0]}` : `T${l.tiers[0]}–T${l.tiers[1]}`;
    if (!p) return `asks for ${b} at size ${l.size}, which the generator never reaches. Fix: use tiers T2–T5 at this size, or a smaller size.`;
    const need = Math.ceil(Math.log(0.01) / Math.log(1 - p));
    if ((l.maxTries || 200) < need) return `lands in ${b} at size ${l.size} on about ${Math.round(p * 1000)} attempts in 1,000, so maxTries ${l.maxTries || 200} often misses. Fix: set maxTries: ${need} or more, or widen tiers.`;
  }
  const realDate = (s) => { const [y, m, d] = s.split('-').map(Number), dim = [31, y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; return m >= 1 && m <= 12 && d >= 1 && d <= dim[m - 1]; };
  const findItem = (rootCfg, key, v) => ((rootCfg.puzzles || []).find((p) => p[key] === v) || {});
  const repairRng = (beds) => { const P = root.PZ; return P && P.rng ? P.rng.create(P.rng.seed(APP, GEN, 'repair', beds)) : null; };
  const noLink = (v) => (/https?:|www\.|<[a-z/]/i.test(v) ? 'must not hold a link or HTML. Fix: plain words only.' : undefined);
  const SPEC = {
    lang: { type: 'string', default: 'en', pattern: '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$', hint: 'a language code such as "en" or "es"' },
    text: textSpec,
    theme: { type: 'object', default: {}, props: {
      band: { type: 'color' }, tile: { type: 'color' }, ink: { type: 'color' }, fill: { type: 'color' }, glow: { type: 'color' },
      hue: { type: 'number', min: 0, max: 360 },
      ground: { type: 'string', default: 'tint', enum: ['tint', 'white', 'field'] },
      light: colours, dark: colours,
      radius: { type: 'int', default: 10, min: 0, max: 30 },
      font: { type: 'string', default: '', max: 40, pattern: '^[\\w -]*$', hint: 'a font family name such as "Fredoka", or ""' },
    } },
    rules: { type: 'object', default: {}, props: {
      archiveDays: { type: 'int', default: 30, min: 0, max: 365 },
      lanes: { type: 'array', default: LANES, min: 1, max: 6, unique: 'id', items: { type: 'object', props: {
        id: { type: 'string', required: true, pattern: '^[a-z0-9-]{1,30}$', hint: 'lowercase letters, digits and hyphens, 1 to 30 long', example: 'relaxed' },
        size: { type: 'int', required: true, min: 5, max: 10, example: 6 },
        tiers: { type: 'array', required: true, min: 2, max: 2, items: { type: 'int', min: 1, max: 5 }, example: [1, 2],
          check: (t) => (t[0] > t[1] ? `must go from easier to harder, like [${t[1]}, ${t[0]}].` : undefined) },
        maxTries: { type: 'int', default: 200, min: 1, max: 5000 },
        practiceOnly: { type: 'bool', default: false },
        autoDots: { type: 'bool', default: false },
      }, check: reachProblem } },
      week: { type: 'object', default: WEEK, props: Object.fromEntries(DAYS.map((d) => [d, { type: 'string', required: true, example: 'relaxed' }])),
        check(w, rootCfg) {
          const lanes = rootCfg.rules.lanes;
          for (const d of DAYS) {
            const l = lanes.find((x) => x.id === w[d]);
            if (!l) return `has ${d}: "${w[d]}", which is not a lane. Fix: use one of ${lanes.map((x) => '"' + x.id + '"').join(', ')}.`;
            if (l.practiceOnly) return `has ${d}: "${w[d]}", a practice-only lane. Fix: use a lane without practiceOnly.`;
          }
        } },
      dailyStart: { type: 'string', default: DAILY_START, pattern: '^\\d{4}-\\d{2}-\\d{2}$', hint: 'a date like "2027-01-04"', check: (v) => (realDate(v) ? undefined : 'is not a real date. Fix: use YYYY-MM-DD.') },
      daily: { type: 'bool', default: true },
      hints: { type: 'bool', default: true },
      checking: { type: 'string', default: 'rules', enum: ['rules', 'off'] },
      timer: { type: 'string', default: 'hidden', enum: ['hidden', 'shown'] },
      bedLetters: { type: 'bool', default: false },
      teamFeatures: { type: 'bool', default: false },
    } },
    notebook: { type: 'object', props: { // optional; absent = off. The puzzle never reads it. Not "story": see the header.
      mode: { type: 'string', default: 'short', enum: ['short', 'off'] }, // "short": notes a and b; "off" hides the book
      hook: { type: 'string', min: 1, max: 70, check: (v) => noLink(v) || (v.trim().split(/\s+/).length > 12 ? 'is more than 12 words. Fix: shorten it.' : undefined) },
      solved: { type: 'string', min: 1, max: 90, check: noLink },
      helped: { type: 'string', min: 1, max: 90, check: noLink },
      tutorials: { type: 'array', default: [], max: 40, items: { type: 'string', min: 1, max: 90, check: noLink } }, // a card line per tutorial
      notes: { type: 'array', default: [], max: 400, unique: 'id', items: { type: 'object', props: {
        id: { type: 'string', required: true, pattern: '^[a-z0-9-]{1,30}$', hint: 'lowercase letters, digits and hyphens, 1 to 30 long', example: 'moonflowers' },
        a: { type: 'string', required: true, min: 1, max: 89, check: noLink, example: 'The moonflowers open early tonight.' },
        b: { type: 'string', required: true, min: 1, max: 89, check: noLink, example: 'By the last lantern, every one is white.' },
        tally: { type: 'string', max: 24, check: noLink, example: '9 moths, 6 kinds' }, // optional: the morning count
      }, check(x) {
        const len = [...(x.a + ' ' + x.b)].length;
        if (len > 90) return `is ${len} characters with both halves; the limit is 90. Fix: cut ${len - 90} characters.`;
      } } },
    } },
    puzzles: { type: 'array', default: [], max: 40, unique: 'id', items: { type: 'object', props: {
      id: { type: 'string', required: true, pattern: '^[a-z0-9-]{1,30}$', hint: 'lowercase letters, digits and hyphens, 1 to 30 long', example: 'first-light' },
      name: { type: 'string', required: true, min: 1, max: 30, example: 'First light' },
      beds: { type: 'string', required: true, example: 'abbb/aabb/ccdd/ccdd', check(v, rootCfg) {
        const bad = validateBeds(v);
        if (bad) return bad;
        const item = findItem(rootCfg, 'beds', v), { n, regions, letters } = parseBeds(v);
        let givens = null;
        if (item.givens) { if (givensProblem(item.givens, n, regions)) return; givens = parseGivens(item.givens, n); } // givens reports it
        const band = item.tier ? [item.tier, item.tier] : [1, 5];
        const r = suggestRepair(n, regions, { letters, givens, band, rng: repairRng(v) });
        if (!r.ok) return r.phrase + (r.status === 'band' ? ` Or set tier: ${r.tier}.` : item.tier && r.after && r.after.tier !== item.tier ? ` Then set tier: ${r.after.tier}.` : '');
      } },
      givens: { type: 'string', pattern: '^[.x*/]*$', hint: 'rows of "." (open), "x" (dot) and "*" (lantern) separated by "/"', check(v, rootCfg) {
        const item = findItem(rootCfg, 'givens', v);
        if (!v || !item.beds || validateBeds(item.beds)) return;
        const { n, regions } = parseBeds(item.beds);
        return givensProblem(v, n, regions) || undefined;
      } },
      tier: { type: 'int', min: 1, max: 5 },
      note: { type: 'string', max: 200 },
    } }, check(list) {
      const seen = new Map();
      for (const [i, p] of list.entries()) {
        if (validateBeds(p.beds)) continue;
        const b = parseBeds(p.beds), k = canonical(b.n, b.regions);
        if (seen.has(k)) return `has the same garden twice, at puzzles[${seen.get(k)}] and puzzles[${i}] (turned or mirrored counts too). Fix: change or remove one.`;
        seen.set(k, i);
      }
    } },
    shareUrl: { type: 'string', default: '', pattern: '^(https://\\S+)?$', hint: 'empty, or the https:// address of the published page' },
  };

  // ================================================================ 12. selfTest: the proofs engine-test.mjs runs (< 1 s)
  // GOLDEN: PZ.rng.create(seed) -> beds, frozen at GEN 1 in Node and checked byte-identical in Chromium (test/run.js).
  // If you change the generator, add 1 to GEN and regenerate with `node test/run.js --write-goldens`.
  const GOLDEN = {
    'lantern-beds:g1:practice:1:relaxed': 'aabbbb/abbccc/aaadcc/aaaaee/aaeeee/affeee',
    'lantern-beds:g1:practice:1:standard': 'aaabbbb/aabbbcc/aaaaccc/aaaaddc/eeedddd/eeefggg/eeeeggg',
    'lantern-beds:g1:practice:1:tricky': 'aabbbbcc/addbdbec/addddeee/ddffeegg/hdffgggg/hdfggggg/hhffgggg/hhhhgggg',
    'lantern-beds:g1:practice:1:expert': 'aaabcccc/aabbcdcc/abbbddde/bbbdddde/fbbddeee/fddddeee/fgddgeee/fggggggh',
    'lantern-beds:g1:practice:2:expert': 'aaaaaabc/aaaaaacc/dddaaacc/ddaaaacc/deefcccg/defffccg/eehhhhhg/ehhggggg',
    'lantern-beds:g1:daily:2027-01-04': 'aaaaab/aaaaaa/caaaad/ceeedd/fffeed/ffeeed',
    'lantern-beds:g1:daily:2027-01-06': 'aaabbbb/aacccdd/eeccddd/eecccdd/effccdd/gfggddd/gggggdd',
    'lantern-beds:g1:daily:2027-01-08': 'aabbcccc/aaadcddd/aaadddee/aaadffee/gaafffee/gfffeeee/gfgfhhhe/ggghhhhh',
    'lantern-beds:g1:daily:2027-01-10': 'aabbbbb/aaabbbb/accdbbb/adddeee/afdgeee/afgggee/fffggge',
  };
  function selfTest(cfg, PZ) {
    const out = [], add = (ref, name, ok, detail) => out.push({ ref, name, ok: !!ok, detail: detail == null ? '' : String(detail) });
    const R = PZ.rng, rules = (cfg && cfg.rules) || {}, text = cfg && cfg.text;
    const guard = (ref, name, fn) => { try { fn(); } catch (e) { add(ref, name, false, 'threw: ' + (e && e.message)); } };
    guard(17, 'CONFIG gardens', () => {
      for (const item of (cfg && cfg.puzzles) || []) {
        const { n, regions } = parseBeds(item.beds), givens = parseGivens(item.givens, n);
        const g = grade(n, regions, { givens }), bare = countSolutions(n, regions, { limit: 2 });
        add(17, `garden "${item.id}" has exactly one solution, with its givens and from its beds alone`, g.unique && bare.count === 1 && !bare.aborted, `with givens ${g.count}, beds alone ${bare.count}`);
        add(18, `garden "${item.id}" is solved by reasoning at T${g.maxTier}, not at T${g.maxTier - 1}` + (item.tier ? ` (says T${item.tier})` : ''),
          g.solved && g.twoSided && (!item.tier || item.tier === g.maxTier), `tiers ${g.tierCounts.slice(1).join('/')}`);
      }
    });
    guard(17, 'POOL', () => {
      const raw = POOL.split(/\s+/).filter(Boolean), list = poolBoards(), keys = new Set(list.map((b) => canonical(b.n, b.regions)));
      const fine = list.filter((b) => b.n === 8 && b.tier === 5 && !traceSolve(8, b.regions, { maxTier: 4, record: false }).solved);
      add(17, 'POOL: 24 stored Expert boards, each unique, T5 and two-sided, none a turned or mirrored copy', raw.length === 24 && fine.length === 24 && keys.size === 24, `${fine.length}/${raw.length} fit, ${keys.size} distinct`);
    });
    guard(9, 'goldens', () => {
      const keys = Object.keys(GOLDEN);
      let same = 0;
      for (const seed of keys) {
        const [, , kind, a, b] = seed.split(':');
        const p = kind === 'daily' ? dailyBoard(R, a, {}).puzzle : generate(R.create(seed), { lane: b });
        if (p.beds === GOLDEN[seed]) same++;
      }
      add(9, `goldens: ${keys.length} seeds rebuild their stored boards with PZ.rng.create`, keys.length >= 8 && same === keys.length, `${same}/${keys.length}`);
      const t5 = generate(R.create('lantern:g1:practice:19:relaxed'), { lane: 'relaxed' });
      add(9, 'the vendored generator equals the research one (seed lantern:g1:practice:19:relaxed rebuilds tutorial 5)', t5.beds === FALLBACK, t5.beds);
      const s = practiceSeed(R, 'standard', 7), x = generate(R.create(s), { lane: 'standard' }), y = generate(R.create(s), { lane: 'standard' });
      add(9, 'the same seed gives the same board twice', JSON.stringify(x) === JSON.stringify(y));
      const modes = ['short', 'off'].map((mode) => dailyBoard(R, '2027-01-06', Object.assign({}, rules, { notebook: { mode } })).puzzle.beds);
      add(9, 'notebook mode short and off give the same daily board (the puzzle never reads the notebook)', modes.every((b) => b === modes[0]));
    });
    guard(20, 'daily calendar', () => {
      const start = rules.dailyStart || DAILY_START, keys = new Set(), seeds = new Set(), week = rules.week || WEEK;
      let gaps = 0, lanesOk = 0;
      for (let k = 1; k <= 365; k++) {
        const d = daily(R, k, rules);
        if (d.number !== k || daily(R, d.key, rules).number !== k) gaps++;
        keys.add(d.key); seeds.add(d.seed);
        if (d.lane === week[d.weekday]) lanesOk++;
      }
      const dst = ['2027-03-14', '2027-03-28', '2027-10-31', '2027-11-07'].every((k) => keys.has(k) || R.daily.number(k, start) < 0);
      add(20, `365 dailies from ${start}: no gaps or repeats, archive numbers round-trip, weekday lanes follow rules.week, DST dates present`,
        gaps === 0 && keys.size === 365 && seeds.size === 365 && lanesOk === 365 && dst, `${keys.size} keys, ${seeds.size} seeds, ${gaps} gaps`);
      const first = daily(R, 1, rules);
      add(20, `daily #1 is ${first.key} (${first.weekday}, ${first.lane}), seeded ${first.seed}`, first.key === start && first.seed === R.daily.seed(APP, GEN, start));
    });
    guard(19, 'never a blank board', () => {
      const a = generate(R.create('lantern-beds:selftest:abort'), { lane: Object.assign({}, LANES[3], { maxTries: 1 }) });
      const b = generate(R.create('lantern-beds:selftest:impossible'), { lane: { id: 'odd', size: 5, tiers: [5, 5], maxTries: 30 } });
      add(19, 'an aborted Expert search falls back to a stored POOL board', a && a.source === 'pool' && a.tier === 5, a && a.source);
      add(19, 'a lane nothing reaches still gets a board (nearest tier), never null', b && b.n >= 5 && countSolutions(b.n, b.regions).count === 1, b && b.source + ' T' + b.tier);
    });
    guard(23, 'validation messages', () => {
      const faults = { 'wrong size': 'aabb/aabb/ccdd', 'ragged row': 'aabb/aab/ccdd/ccdd', 'unknown letter': 'aabb/aazb/ccdd/ccdd',
        'too few beds': 'aaab/aabb/ccbb/cccb', 'split bed': 'abab/abab/ccdd/ccdd', 'not a string': 42 };
      const msgs = Object.entries(faults).map(([k, v]) => [k, validateBeds(v)]);
      add(23, 'validateBeds names all six faults in one sentence each', msgs.every(([, m]) => m && /\.$/.test(m)), msgs.map(([k, m]) => k + ': ' + m).join(' | '));
      const amb = parseBeds('aabb/aabb/ccdd/ccdd'), r = suggestRepair(4, amb.regions, { letters: amb.letters, where: 'CONFIG.puzzles[0].beds' });
      add(23, 'an ambiguous garden gets a one-move fix', r.message === 'CONFIG.puzzles[0].beds has 2 solutions. Fix: move row 1, column 2 from bed a to bed b.', r.message);
      const none = parseBeds('abcc/dccc/cccc/cccc'), rn = suggestRepair(4, none.regions, { letters: none.letters });
      add(23, 'a garden with no solution says so and names a fix', rn.status === 'none' && /^has no solution\. /.test(rn.phrase), rn.phrase);
      const g4 = parseBeds('abbb/aabb/ccdd/ccdd');
      const gm = ['*.../*.../..../....', '*x../..../..../....', '..*./.*../..../....', '..*./x.../...*/xxx.', '..*./*.../...*/...'].map((s) => givensProblem(s, 4, g4.regions));
      add(23, 'bad givens are refused with a reason (same row, same bed, touching, shape)', gm[0] && gm[2] && gm[4] && !gm[1] && !gm[3], gm.filter(Boolean).join(' | '));
      if (PZ.config && text) {
        const bad = JSON.parse(JSON.stringify(cfg));
        bad.puzzles = [{ id: 'twin', name: 'Twin', beds: 'aabb/aabb/ccdd/ccdd' }];
        const e = PZ.config.check(bad, SPEC).errors;
        add(23, 'PZ.config.check prints the fix with the CONFIG path', e.length === 1 && e[0].startsWith('CONFIG.puzzles[0].beds has 2 solutions. Fix: move row 1, column 2'), e.join(' | '));
      }
    });
    guard(24, 'hint ladder', () => {
      const boards = [board({ beds: FALLBACK }), generate(R.create(practiceSeed(R, 'tricky', 1)), { lane: 'tricky' })];
      let solvedAll = true, hints = 0, sentences = true;
      for (const p of boards) {
        let s = p.start;
        for (let k = 0; k < 4 * p.n * p.n && !isSolved(s); k++) {
          const h = hint(s, text);
          if (h.kind !== 'step') break;
          if (text && (!h.where || !h.why || /\{|undefined|NaN/.test(h.where + h.why))) sentences = false;
          s = apply(s, h.action); hints++;
        }
        if (!isSolved(s) || check(s).count) solvedAll = false;
      }
      add(24, 'a player who only applies rung-4 hints solves a Relaxed and a Tricky board from empty', solvedAll && sentences, hints + ' hints');
      const p = boards[0], wrongDot = apply(p.start, { type: 'dot', r: 0, c: p.solution[0] });
      add(24, 'a wrong mark routes the ladder to Check, never to a hint built on it', hint(wrongDot, text).kind === 'mistake' && rung(wrongDot, 1, text).rung === 5);
    });
    guard(21, 'play state', () => {
      const p = board({ beds: 'abbb/aabb/ccdd/ccdd', givens: '..*./*.../...*/....' }), s0 = p.start;
      const s1 = apply(s0, { type: 'cycle', r: 3, c: 1 }), s2 = apply(s1, { type: 'cycle', r: 3, c: 1 });
      add(21, 'tap cycles empty -> dot -> lantern, and the last lantern solves a 4x4 garden', s1.m[13] === 'x' && s2.m[13] === '*' && isSolved(s2) && !isSolved(s1) && check(s2).count === 0);
      add(43, 'apply: a no-op returns the same state, an invalid action null, and givens never change',
        apply(s0, { type: 'paint', r: 0, c: 2, value: 'dot' }) === s0 && apply(s0, { type: 'cycle', r: 0, c: 2 }) === null && apply(s0, { type: 'cycle', r: 9, c: 0 }) === null && apply(s0, { type: 'fly' }) === null);
      const back = decode(encode(p));
      add(65, 'a board code carries the garden and its givens and decodes to the same board', back.ok && back.beds === p.beds && back.givens === p.givens, encode(p));
    });
    guard(48, 'rule text', () => {
      if (!text) return;
      const words = text.rule.trim().split(/\s+/).length;
      add(48, `the rule text is ${words} words (limit 120); the first garden, which shows it, is proved above`, words <= 120);
    });
    return out;
  }

  const Engine = Object.freeze({
    version: VERSION, APP, GEN, LANES, WEEK, POOL, SPEC, TEXT,
    parseBeds, validateBeds, formatBeds, parseGivens, formatGivens, validateGivens, givensProblem,
    countSolutions, traceSolve, grade, hintText, nextHint, borderMoves, suggestRepair, autoRepair, applyMoves, verdict,
    bedColouring, canonical, relabel, randomStars, growRegions, attempt, generateIter, generate, revive, poolBoards, poolBoard, board,
    apply, isSolved, check, conflicts, conflictText, checkText, progress, view, statusText, hint, rung, fill,
    encode, decode, daily, dailyBoard, practiceSeed, noteFor, weekdayGuard, selfTest,
  });
  if (typeof module === 'object' && module && module.exports) module.exports = Engine;
  else root.Engine = Engine;
})(typeof globalThis !== 'undefined' ? globalThis : this);
