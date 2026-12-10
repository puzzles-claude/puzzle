/*! crossing-layout.js - Crossing Notes criss-cross layout builder (GEN 'cn:g1'). MIT, @puzzle 2026.
 * Uses xmur3 + sfc32 (bryc, public domain) via an injected rng; never Math.random.
 *
 * API
 *   GEN                                   'cn:g1'
 *   normAnswer(s) -> 'CAFE'               verbatim from research/product/use-cases-workplace-education-gifts.code.js
 *   lostLetters(s) -> ['Ø']               letters that normAnswer silently drops (Æ Œ Ø Ł Þ Đ, non-Latin)
 *   seedFor(answers, layoutSeed) -> 'cn:g1:<hex8>:<layoutSeed>'   PZ.rng.seed('cn', 1, hex, layoutSeed) format
 *   checkEntries(entries, rules) -> { answers, errors }            content checks before layout (named errors)
 *   layoutCrossword(entries, opts) -> { ok:true, gen, seed, cols, rows, placements, stats }
 *                                   | { ok:false, gen, seed?, errors, best? }
 *   buildCrossword(entries, opts) -> layoutCrossword result + { lane, letters, tried }   lane policy (LANES)
 *   validateLayout(layout, entries, rules) -> string[]             independent validator; [] = valid
 *   friendliness(layout) -> { entries, crossingsPerEntry, minCrossings, checkedPct, longestUnchecked, density }
 *   numberGrid(cells, cols, rows) -> Map('r,c' -> number)          standard crossword numbering
 *   render(layout) -> string                                       ASCII picture for logs
 *
 * Layout format (what a puzzle code stores, so old codes survive generator changes):
 *   { gen:'cn:g1', seed, cols, rows,
 *     placements: [ { entry:j, answer:'BASIL', row, col, dir:'across'|'down', number } ]  // one per entry, entry order }
 *
 * Algorithm (SYNTHESIS §6.2 steps 1-5, plus a backtracking fallback):
 *   1. rng = opts.rng || makeRng(seedFor(answers, layoutSeed)).
 *   2. K permutations: longest first, seeded tie-breaks; first word across on even permutations, down on odd.
 *   3. Each word: enumerate every legal perpendicular placement through a placed letter: letters agree, the
 *      crossed cell is not already used in this direction, the cells before and after are empty, every new
 *      cell has empty perpendicular neighbours (no parallel neighbour, so no accidental runs), and the
 *      bounding box stays inside maxCols x maxRows.
 *   4. Pick most crossings, then smallest bounding-box area, then a seeded uniform tie-break.
 *      Unplaceable words are deferred and retried after the others until a pass places nothing.
 *   5. A layout is complete when every word is placed and every entry has >= minCrossings crossings.
 *      Distinct complete layouts are ranked by most crossings, then smallest area; layoutSeed 1 takes the
 *      best and layoutSeed s takes the ((s-1) mod count)-th, so "Shuffle layout" really changes the grid.
 *   6. (added) If no permutation gave a complete layout: complete depth-first search (most-constrained word
 *      first, every placement, plus a "defer" branch), dead-word pruning, a Zobrist transposition table, and
 *      Luby restarts (restartBase x 1,1,2,1,1,2,4,...) from the 3 longest words in both directions.
 *      Capped by placement tests (backtrackWork = 1,000,000, ~30-60 ms in Node 22 on the test VM) and nodes, never by the
 *      clock, so the result stays deterministic. Measured in research/synthesis/gap-1.md.
 */
'use strict';

const GEN = 'cn:g1';

function normAnswer(s) { // verbatim from use-cases-workplace-education-gifts.code.js
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toUpperCase().replace(/[^A-Z]/g, '');
}

// Letters (\p{L}) that survive accent-stripping and upper-casing but are not A-Z, so normAnswer drops them.
function lostLetters(s) {
  const t = String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  const out = [];
  for (const ch of t) if (/\p{L}/u.test(ch) && !/[A-Z]/.test(ch) && !out.includes(ch)) out.push(ch);
  return out;
}

// xmur3 (bryc, public domain): string -> uint32, as PZ.rng.hash does.
function hash32(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}

function seedFor(answers, layoutSeed = 1) {
  const hex = hash32(answers.join('|')).toString(16).padStart(8, '0');
  return 'cn:g1:' + hex + ':' + layoutSeed;
}

function defaultRngFactory() {
  if (typeof require === 'function') {
    try { return require('../../algorithms/number-latin-square/rng.js').makeRng; } catch (e) { /* fall through */ }
  }
  if (typeof globalThis !== 'undefined' && globalThis.PZ && globalThis.PZ.rng) return globalThis.PZ.rng.create;
  if (typeof globalThis !== 'undefined' && typeof globalThis.makeRng === 'function') return globalThis.makeRng;
  throw new Error('crossing-layout: pass opts.rng or opts.rngFactory');
}

const DEFAULTS = {
  maxCols: 10, maxRows: 12, minCrossings: 1, layoutSeed: 1, rng: null, rngFactory: null,
  permutations: 40, backtrackNodes: 100000, backtrackWork: 1000000, branch: Infinity, restartBase: 256, dfsOrder: 'crossings', memoSize: 200000,
  minEntries: 5, maxEntries: 30, minLen: 3,
  path: 'CONFIG.puzzles[0]', order: 'length', score: 'crossings',
};

// ---------------------------------------------------------------- content checks (named errors)

function checkEntries(entries, rules = {}) {
  const o = Object.assign({}, DEFAULTS, rules);
  const P = o.path, errors = [], answers = [];
  if (!Array.isArray(entries)) return { answers, errors: [P + '.entries: not a list; fix: use [ { answer, clue }, ... ]'] };
  if (entries.length < o.minEntries || entries.length > o.maxEntries) {
    errors.push(P + '.entries: ' + entries.length + ' entries; fix: use ' + o.minEntries + ' to ' + o.maxEntries + '.');
  }
  const maxLen = Math.max(o.maxCols, o.maxRows);
  const seen = new Map();
  entries.forEach((e, j) => {
    const raw = typeof e === 'string' ? e : (e && typeof e.answer === 'string' ? e.answer : null);
    const at = P + '.entries[' + j + '].answer';
    if (raw == null) { errors.push(at + ': missing; fix: give a word of letters A-Z.'); answers.push(''); return; }
    const a = normAnswer(raw);
    answers.push(a);
    const lost = lostLetters(raw);
    if (lost.length) {
      errors.push(at + ': "' + raw + '" has letters that are not A-Z after removing accents (' + lost.join(' ') +
        '); fix: spell it in plain A-Z, e.g. Æ->AE, Œ->OE, Ø->O, Ł->L, Þ->TH.');
      return;
    }
    if (a.length < o.minLen) { errors.push(at + ': "' + raw + '" has ' + a.length + ' letters; fix: use ' + o.minLen + ' or more letters.'); return; }
    if (a.length > maxLen) {
      errors.push(at + ': ' + a + ' has ' + a.length + ' letters but the grid is ' + o.maxCols + 'x' + o.maxRows +
        ' (longest fit ' + maxLen + '); fix: use a shorter answer or a larger grid.');
      return;
    }
    if (seen.has(a)) { errors.push(at + ': ' + a + ' repeats entries[' + seen.get(a) + ']; fix: remove one or change it.'); return; }
    seen.set(a, j);
  });
  if (errors.length) return { answers, errors };
  // letter-sharing graph: every answer must share a letter with another, and the graph must be connected
  const n = answers.length, sets = answers.map((a) => new Set(a));
  const share = (x, y) => { for (const ch of sets[x]) if (sets[y].has(ch)) return true; return false; };
  for (let j = 0; j < n; j++) {
    let any = false;
    for (let k = 0; k < n && !any; k++) if (k !== j && share(j, k)) any = true;
    if (!any && n > 1) errors.push(P + '.entries[' + j + '].answer: ' + answers[j] + ' shares no letters with the other answers; fix: add a word that crosses it or remove it.');
  }
  if (errors.length || n < 2) return { answers, errors };
  const comp = new Array(n).fill(-1);
  let c = 0;
  for (let s = 0; s < n; s++) {
    if (comp[s] >= 0) continue;
    const st = [s]; comp[s] = c;
    while (st.length) { const x = st.pop(); for (let y = 0; y < n; y++) if (comp[y] < 0 && share(x, y)) { comp[y] = c; st.push(y); } }
    c++;
  }
  if (c > 1) {
    const sizes = new Array(c).fill(0); comp.forEach((k) => sizes[k]++);
    const big = sizes.indexOf(Math.max(...sizes));
    comp.forEach((k, j) => {
      if (k !== big) errors.push(P + '.entries[' + j + '].answer: ' + answers[j] + ' is in a group of answers that shares no letters with the rest (' +
        answers.filter((_, i) => comp[i] === k).join(', ') + '); fix: add a word that links the groups or remove the group.');
    });
  }
  return { answers, errors };
}

// ---------------------------------------------------------------- board (generator side)

function makeBoard(maxCols, maxRows) {
  const W = 2 * maxCols + 3, H = 2 * maxRows + 3, N = W * H;
  const b = {
    W, H, maxCols, maxRows,
    letter: new Uint8Array(N), occH: new Uint8Array(N), occV: new Uint8Array(N),
    byLetter: Array.from({ length: 27 }, () => []),
    stamp: new Int32Array(N * 2), stampId: 0, tests: 0,
    minR: 0, maxR: -1, minC: 0, maxC: -1, empty: true,
    stack: [], // placements in order: { k, r, c, dir, cells:[new cell idx], bbox:[...] }
  };
  return b;
}

function resetBoard(b) {
  while (b.stack.length) unplace(b);
}

// dir 0 = across, 1 = down. Returns crossings (>0) or -1 if illegal; writes area into tmp.area
function test(b, codes, r, c, dir, tmp) {
  b.tests++; // work counter: the deterministic stand-in for time in the search budget
  const L = codes.length, W = b.W;
  let nminR, nmaxR, nminC, nmaxC;
  if (dir === 0) {
    nminC = Math.min(b.minC, c); nmaxC = Math.max(b.maxC, c + L - 1); nminR = Math.min(b.minR, r); nmaxR = Math.max(b.maxR, r);
  } else {
    nminR = Math.min(b.minR, r); nmaxR = Math.max(b.maxR, r + L - 1); nminC = Math.min(b.minC, c); nmaxC = Math.max(b.maxC, c);
  }
  if (nmaxC - nminC + 1 > b.maxCols || nmaxR - nminR + 1 > b.maxRows) return -1;
  const step = dir === 0 ? 1 : W, side = dir === 0 ? W : 1, occ = dir === 0 ? b.occH : b.occV, letter = b.letter;
  const base = r * W + c;
  if (letter[base - step] || letter[base + L * step]) return -1;
  let x = 0;
  for (let j = 0, idx = base; j < L; j++, idx += step) {
    const ch = letter[idx];
    if (ch) {
      if (ch !== codes[j] || occ[idx]) return -1;
      x++;
    } else if (letter[idx - side] || letter[idx + side]) return -1;
  }
  tmp.area = (nmaxC - nminC + 1) * (nmaxR - nminR + 1);
  return x;
}

// Every legal placement of `codes` that crosses at least one placed letter.
function candidates(b, codes) {
  const out = [], W = b.W, L = codes.length, tmp = { area: 0 };
  const id = ++b.stampId;
  for (let i = 0; i < L; i++) {
    const list = b.byLetter[codes[i]];
    for (let q = 0; q < list.length; q++) {
      const cell = list[q], r = (cell / W) | 0, c = cell - r * W;
      if (!b.occV[cell]) { // down through this cell
        const sr = r - i;
        if (sr >= 1 && sr + L < b.H) {
          const key = ((sr * W + c) << 1) | 1;
          if (b.stamp[key] !== id) {
            b.stamp[key] = id;
            const x = test(b, codes, sr, c, 1, tmp);
            if (x > 0) out.push({ r: sr, c, dir: 1, x, area: tmp.area });
          }
        }
      }
      if (!b.occH[cell]) { // across through this cell
        const sc = c - i;
        if (sc >= 1 && sc + L < W) {
          const key = (r * W + sc) << 1;
          if (b.stamp[key] !== id) {
            b.stamp[key] = id;
            const x = test(b, codes, r, sc, 0, tmp);
            if (x > 0) out.push({ r, c: sc, dir: 0, x, area: tmp.area });
          }
        }
      }
    }
  }
  return out;
}

function place(b, k, codes, r, c, dir) {
  const W = b.W, step = dir === 0 ? 1 : W, occ = dir === 0 ? b.occH : b.occV, L = codes.length;
  const rec = { k, r, c, dir, cells: [], bbox: [b.minR, b.maxR, b.minC, b.maxC, b.empty] };
  for (let j = 0, idx = r * W + c; j < L; j++, idx += step) {
    if (!b.letter[idx]) { b.letter[idx] = codes[j]; b.byLetter[codes[j]].push(idx); rec.cells.push(idx); }
    occ[idx] = 1;
  }
  const er = dir === 0 ? r : r + L - 1, ec = dir === 0 ? c + L - 1 : c;
  if (b.empty) { b.minR = r; b.maxR = er; b.minC = c; b.maxC = ec; b.empty = false; } else {
    b.minR = Math.min(b.minR, r); b.maxR = Math.max(b.maxR, er); b.minC = Math.min(b.minC, c); b.maxC = Math.max(b.maxC, ec);
  }
  b.stack.push(rec);
}

function unplace(b) {
  const rec = b.stack.pop(), W = b.W, step = rec.dir === 0 ? 1 : W, occ = rec.dir === 0 ? b.occH : b.occV;
  for (let i = rec.cells.length - 1; i >= 0; i--) {
    const idx = rec.cells[i];
    b.byLetter[b.letter[idx]].pop();
    b.letter[idx] = 0;
  }
  // clear this direction's flag on all of the word's cells
  for (let j = 0, idx = rec.r * W + rec.c; j < rec.len; j++, idx += step) occ[idx] = 0;
  [b.minR, b.maxR, b.minC, b.maxC, b.empty] = rec.bbox;
  return rec;
}

// ---------------------------------------------------------------- generator

function pickBest(cands, rng, score) {
  let best = null, ties = 0;
  for (const cd of cands) {
    let cmp;
    if (!best) cmp = 1;
    else if (score === 'area') cmp = cd.area !== best.area ? (cd.area < best.area ? 1 : -1) : (cd.x !== best.x ? (cd.x > best.x ? 1 : -1) : 0);
    else cmp = cd.x !== best.x ? (cd.x > best.x ? 1 : -1) : (cd.area !== best.area ? (cd.area < best.area ? 1 : -1) : 0);
    if (cmp > 0) { best = cd; ties = 1; } else if (cmp === 0) { ties++; if (rng.int(ties) === 0) best = cd; }
  }
  return best;
}

function firstSpot(b) {
  // centre of the canvas; with bbox <= maxCols x maxRows every later cell stays inside the margins
  return { r: b.maxRows + 1, c: b.maxCols + 1 };
}

function fitsDir(L, dir, o) { return dir === 0 ? L <= o.maxCols : L <= o.maxRows; }

function greedy(b, words, codes, order, dir0, rng, o) {
  resetBoard(b);
  const first = order[0];
  if (!fitsDir(codes[first].length, dir0, o)) dir0 = 1 - dir0;
  const s = firstSpot(b);
  placeRec(b, first, codes[first], s.r, s.c, dir0);
  let deferred = [];
  for (let q = 1; q < order.length; q++) {
    const k = order[q];
    const cands = candidates(b, codes[k]);
    if (!cands.length) { deferred.push(k); continue; }
    const best = pickBest(cands, rng, o.score);
    placeRec(b, k, codes[k], best.r, best.c, best.dir);
  }
  let progress = true; // step 4: retry unplaceable words after the others
  while (progress && deferred.length) {
    progress = false;
    const next = [];
    for (const k of deferred) {
      const cands = candidates(b, codes[k]);
      if (!cands.length) { next.push(k); continue; }
      const best = pickBest(cands, rng, o.score);
      placeRec(b, k, codes[k], best.r, best.c, best.dir);
      progress = true;
    }
    deferred = next;
  }
  return snapshot(b, deferred, o);
}

function placeRec(b, k, codes, r, c, dir) { place(b, k, codes, r, c, dir); b.stack[b.stack.length - 1].len = codes.length; }

function crossingsOf(b, rec) {
  const step = rec.dir === 0 ? 1 : b.W;
  let x = 0;
  for (let j = 0, idx = rec.r * b.W + rec.c; j < rec.len; j++, idx += step) if (b.occH[idx] && b.occV[idx]) x++;
  return x;
}

function snapshot(b, unplaced, o) {
  let x = 0, minX = Infinity;
  for (const rec of b.stack) { x += rec.len - rec.cells.length; minX = Math.min(minX, crossingsOf(b, rec)); }
  const snap = {
    placed: b.stack.map((r) => ({ k: r.k, r: r.r, c: r.c, dir: r.dir })),
    unplaced: unplaced.slice(), crossings: x, minX: b.stack.length > 1 ? minX : 0,
    area: (b.maxR - b.minR + 1) * (b.maxC - b.minC + 1), minR: b.minR, minC: b.minC,
    rows: b.maxR - b.minR + 1, cols: b.maxC - b.minC + 1,
  };
  snap.complete = !snap.unplaced.length && (snap.placed.length < 2 || snap.minX >= o.minCrossings);
  return snap;
}

function better(a, z) { // is a better than z?
  if (!z) return true;
  if (a.complete !== z.complete) return a.complete;
  if (a.placed.length !== z.placed.length) return a.placed.length > z.placed.length;
  if (a.crossings !== z.crossings) return a.crossings > z.crossings;
  return a.area < z.area;
}

function snapKey(snap) { // translation-free identity of a layout
  return snap.placed.map((p) => p.k + ':' + (p.r - snap.minR) + ':' + (p.c - snap.minC) + ':' + p.dir).sort().join('|');
}

function orderFor(words, codes, rng, o) {
  const n = words.length, key = words.map(() => rng.next());
  let rank = null;
  if (o.order === 'pebble') { // Agarwal & Joshi 2020 §6.3: words sharing letters with the fewest others go first
    const sets = words.map((w) => new Set(w));
    rank = words.map((w, i) => { let m = 0; for (let j = 0; j < n; j++) if (j !== i && [...sets[i]].some((ch) => sets[j].has(ch))) m++; return m; });
  }
  const idx = words.map((_, i) => i);
  idx.sort((a, b2) => {
    if (rank && rank[a] !== rank[b2]) return rank[a] - rank[b2];
    if (o.order !== 'random' && codes[a].length !== codes[b2].length) return codes[b2].length - codes[a].length;
    return key[a] - key[b2];
  });
  return idx;
}

function mix32(x) { // murmur3 fmix32: cheap deterministic hash for Zobrist keys (no rng draws)
  x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  return x >>> 0;
}

function dfsSearch(b, words, codes, start, rng, o, budget, memo) {
  // Complete depth-first search for one start (first word + direction), node-capped.
  // Each node picks the non-deferred word with the fewest legal placements (MRV), tries every placement
  // (most crossings, then smallest area, then seeded order), then a "defer" branch (place it later).
  // Deferrals reset whenever a word is placed. With an unlimited budget this finds a layout whenever one
  // exists with this start (any solution can be translated so the start word sits at the canvas centre).
  // Pruning that keeps it complete:
  //  - dead word: legal placements through letters already on the board only ever disappear (the box,
  //    clashes and neighbours only get tighter), so a word with no placement now that shares no letter
  //    with any other unplaced word can never be placed;
  //  - transposition table: a set of placements fully searched without a solution is dead whatever order
  //    it was reached in (Zobrist hash, kept across restarts with the same start in `memo`).
  // Returns { ok, exhausted, snap }: exhausted = searched everything without hitting the cap (a proof).
  resetBoard(b);
  const s = firstSpot(b), N = b.W * b.H, n = words.length;
  const share = memo.share;
  placeRec(b, start.k, codes[start.k], s.r, s.c, start.dir);
  const remaining = words.map((_, i) => i).filter((i) => i !== start.k);
  let bestPartial = snapshot(b, remaining, o), capped = false;
  let h1 = 0, h2 = 0;
  const zob = (k, r, c, dir) => { const v = ((k * N + r * b.W + c) << 1) | dir; h1 ^= mix32(v ^ 0x9e3779b9); h2 ^= mix32(v + 0x632be5ab); };
  const dead = memo.dead;
  const rec = (rem, deferred) => {
    if (!rem.length) { // leaf: every word placed; enforce minCrossings (automatic when it is 1)
      if (o.minCrossings <= 1) return true;
      for (const r of b.stack) if (crossingsOf(b, r) < o.minCrossings) return false;
      return true;
    }
    const key = deferred.length ? -1 : (h1 * 1048576 + (h2 >>> 12));
    if (key >= 0 && dead.has(key)) return false;
    if (budget.nodes <= 0 || b.tests >= budget.workEnd) { capped = true; return false; }
    budget.nodes--;
    let pickK = -1, pickC = null;
    for (const k of rem) {
      const isDef = deferred.includes(k);
      const cs = candidates(b, codes[k]);
      if (!cs.length) {
        let hope = false;
        for (const j of rem) if (j !== k && share[k * n + j]) { hope = true; break; }
        if (!hope) { if (key >= 0 && dead.size < o.memoSize) dead.add(key); return false; } // dead word
        continue;
      }
      if (isDef) continue;
      if (!pickC || cs.length < pickC.length || (cs.length === pickC.length && codes[k].length > codes[pickK].length)) { pickK = k; pickC = cs; }
    }
    if (pickK < 0) return false;
    const keyed = pickC.map((cd) => ({ cd, t: rng.next() }));
    const rest = rem.filter((k) => k !== pickK);
    if (o.dfsOrder === 'lcv') { // least-constraining value: keep the most other words placeable
      for (const kc of keyed) {
        placeRec(b, pickK, codes[pickK], kc.cd.r, kc.cd.c, kc.cd.dir);
        let live = 0;
        for (const k of rest) if (candidates(b, codes[k]).length) live++;
        unplace(b);
        kc.live = live;
      }
      keyed.sort((u, v) => (v.live - u.live) || (v.cd.x - u.cd.x) || (u.cd.area - v.cd.area) || (u.t - v.t));
    } else if (o.dfsOrder === 'area') keyed.sort((u, v) => (u.cd.area - v.cd.area) || (v.cd.x - u.cd.x) || (u.t - v.t));
    else keyed.sort((u, v) => (v.cd.x - u.cd.x) || (u.cd.area - v.cd.area) || (u.t - v.t));
    const lim = Math.min(o.branch, keyed.length);
    for (let t = 0; t < lim; t++) {
      const cd = keyed[t].cd;
      placeRec(b, pickK, codes[pickK], cd.r, cd.c, cd.dir); zob(pickK, cd.r, cd.c, cd.dir);
      if (b.stack.length > bestPartial.placed.length) bestPartial = snapshot(b, rest, o);
      if (rec(rest, [])) return true;
      unplace(b); zob(pickK, cd.r, cd.c, cd.dir);
      if (capped) return false;
    }
    if (lim < keyed.length) capped = true; // a branch limit makes the search incomplete
    const r = rec(rem, deferred.concat([pickK])); // place pickK later, after some other word
    if (!r && !capped && key >= 0 && dead.size < o.memoSize) dead.add(key);
    return r;
  };
  const ok = rec(remaining, []);
  return { ok, exhausted: !ok && !capped, snap: ok ? snapshot(b, [], o) : bestPartial };
}

function luby(i) { // 1,1,2,1,1,2,4,1,1,2,1,1,2,4,8,... (Luby, Sinclair & Zuckerman 1993), i >= 1
  let k = 1;
  while ((1 << k) - 1 < i) k++;
  return (1 << k) - 1 === i ? 1 << (k - 1) : luby(i - (1 << (k - 1)) + 1);
}

function finish(snap, words, seed) {
  const cells = new Map();
  const placements = new Array(words.length);
  for (const p of snap.placed) {
    const row = p.r - snap.minR, col = p.c - snap.minC;
    placements[p.k] = { entry: p.k, answer: words[p.k], row, col, dir: p.dir === 0 ? 'across' : 'down', number: 0 };
    for (let j = 0; j < words[p.k].length; j++) cells.set(p.dir === 0 ? row + ',' + (col + j) : (row + j) + ',' + col, words[p.k][j]);
  }
  const nums = numberGrid(cells, snap.cols, snap.rows);
  for (const pl of placements) pl.number = nums.get(pl.row + ',' + pl.col);
  return { ok: true, gen: GEN, seed, cols: snap.cols, rows: snap.rows, placements };
}

function layoutCrossword(entries, opts = {}) {
  const o = Object.assign({}, DEFAULTS, opts);
  const chk = checkEntries(entries, o);
  const words = chk.answers;
  if (chk.errors.length) return { ok: false, gen: GEN, errors: chk.errors };
  const seed = seedFor(words, o.layoutSeed);
  const rng = o.rng || (o.rngFactory || defaultRngFactory())(seed);
  const codes = words.map((w) => Uint8Array.from(w, (ch) => ch.charCodeAt(0) - 64));
  const b = makeBoard(o.maxCols, o.maxRows);
  const stats = { perms: 0, restarts: 0, nodes: 0, phase: 'greedy', proved: false, distinct: 0 };
  let best = null;
  const found = new Map(); // distinct complete layouts, for "Shuffle layout"
  const keep = (snap) => {
    if (better(snap, best)) best = snap;
    if (snap.complete && found.size < 64) { const k = snapKey(snap); if (!found.has(k)) found.set(k, snap); }
  };
  // Phase 1 (SYNTHESIS §6.2 steps 2-5): K seeded longest-first permutations, greedy placement.
  const tried = new Set();
  for (let p = 0; p < o.permutations; p++) {
    const order = orderFor(words, codes, rng, o);
    const dir0 = p % 2;
    const key = order.join(',') + '/' + dir0;
    if (tried.has(key)) continue; // identical permutation: no new information
    tried.add(key);
    stats.perms++;
    keep(greedy(b, words, codes, order, dir0, rng, o));
  }
  // Phase 2 (added): complete DFS with Luby restarts until a layout is found or the node budget is spent.
  if (!best.complete && o.backtrackNodes > 0) {
    stats.phase = 'backtrack';
    const byLen = words.map((_, i) => i).sort((a, z) => (codes[z].length - codes[a].length) || (a - z));
    const dirsFor = (k) => {
      const L0 = codes[k].length, d = [];
      if (L0 <= o.maxRows) d.push(1);
      if (L0 <= o.maxCols && !(o.maxCols === o.maxRows && d.length)) d.push(0); // square box: transpose symmetry
      return d;
    };
    const d0 = dirsFor(byLen[0]), proved = new Set();
    const n = words.length, share = new Uint8Array(n * n), sets = words.map((w) => new Set(w));
    for (let a = 0; a < n; a++) for (let z = 0; z < n; z++) if (a !== z) for (const ch of sets[a]) if (sets[z].has(ch)) { share[a * n + z] = 1; break; }
    const memos = new Map(); // one transposition table per start (word, direction)
    let left = o.backtrackNodes;
    const workEnd = b.tests + o.backtrackWork; // placement tests: ~30-50 ns each in Node 22 on the test VM
    for (let i = 1; left > 0 && b.tests < workEnd; i++) {
      // runs alternate the directions of the longest word; later runs also start from the 2nd/3rd longest
      const startK = o.restartBase > 0 ? byLen[((i - 1) >> 1) % Math.min(3, words.length)] : byLen[0];
      const dirs = dirsFor(startK), dir = dirs[(i - 1) % dirs.length];
      const limit = o.restartBase > 0 ? Math.min(left, o.restartBase * luby(i)) : Math.ceil(left / Math.max(1, d0.length - proved.size));
      const budget = { nodes: limit, workEnd };
      const mk = startK + '/' + dir;
      if (!memos.has(mk)) memos.set(mk, { share, dead: new Set() });
      const r = dfsSearch(b, words, codes, { k: startK, dir }, rng, o, budget, memos.get(mk));
      left -= limit - budget.nodes;
      stats.restarts++;
      keep(r.snap);
      // Shuffle: layoutSeed s > 1 keeps restarting until s distinct layouts exist (or the budget is spent)
      if (r.ok && (o.layoutSeed <= 1 || found.size >= o.layoutSeed || o.restartBase <= 0)) break;
      if (r.exhausted && startK === byLen[0]) { proved.add(dir); if (proved.size === d0.length) { stats.proved = true; break; } }
      if (o.restartBase <= 0 && i >= d0.length) break;
    }
    stats.nodes = o.backtrackNodes - left;
  }
  resetBoard(b);
  stats.tests = b.tests;
  // stats.proved: the DFS searched every layout it can build (all layouts without 2x2 letter blocks) and
  // found none in this box. Diagnostic only: a larger box may still work, and a 2x2-block layout may exist.
  if (!best.complete) {
    const left = best.unplaced.slice().sort((a, z) => a - z);
    const n = words.length;
    if (!left.length) { // all placed but some entry has fewer than minCrossings crossings
      return { ok: false, gen: GEN, seed, stats, best: { placed: n, of: n, unplaced: [] },
        errors: [o.path + '.entries: no layout found where every entry crosses at least ' + o.minCrossings + ' others in a ' + o.maxCols + 'x' + o.maxRows +
          ' grid; fix: set rules.minCrossings to 1, add words that share letters, or allow a larger grid.'] };
    }
    const j = left[0], others = left.slice(1).map((k) => words[k]), got = n - left.length;
    return {
      ok: false, gen: GEN, seed, stats, best: { placed: got, of: n, unplaced: left },
      errors: [o.path + '.entries[' + j + '].answer: ' + words[j] + ' did not fit in a ' + o.maxCols + 'x' + o.maxRows +
        ' grid (best layout placed ' + got + ' of ' + n + ' entries' + (others.length ? '; also left out: ' + others.join(', ') : '') +
        '); fix: remove ' + left.length + ' entr' + (left.length === 1 ? 'y' : 'ies') + ', use shorter answers, or allow a larger grid.'],
    };
  }
  // Step 5 + Shuffle: rank distinct complete layouts (crossings, then area, then discovery order);
  // layoutSeed 1 takes the best, layoutSeed s takes the ((s - 1) mod count)-th, so Shuffle visibly changes.
  const ranked = [...found.values()].sort((a, z) => (z.crossings - a.crossings) || (a.area - z.area));
  stats.distinct = ranked.length;
  const s = Number.isInteger(o.layoutSeed) && o.layoutSeed > 0 ? o.layoutSeed : 1;
  const pick = ranked[(s - 1) % ranked.length];
  const out = finish(pick, words, seed);
  out.stats = Object.assign(stats, { crossings: pick.crossings, area: pick.area });
  return out;
}

// ---------------------------------------------------------------- lanes (builder policy)
// Measured in gap-1.md (8,400 lists, both word-length profiles, n >= 8): success is >= 99.4% up to
// 60 letters in 10x12, 72 letters in 13x13 and 95 letters in 15x15, and falls fast above.
const LANES = [
  { id: 'phone', maxCols: 10, maxRows: 12, maxLetters: 60 },  // ~34 px cells across at 360 px
  { id: 'zoom', maxCols: 13, maxRows: 13, maxLetters: 72 },   // ~26 px cells at 360 px, pinch zoom on
  { id: 'large', maxCols: 15, maxRows: 15, maxLetters: 95 },  // ~23 px at 360 px: below the 24 px floor, opt-in only
];

// Try the smallest lane whose letter budget fits, then the next ones up to `maxLane`.
function buildCrossword(entries, opts = {}) {
  const o = Object.assign({ lanes: LANES, maxLane: 'zoom' }, DEFAULTS, opts);
  const last = Math.max(0, o.lanes.findIndex((l) => l.id === o.maxLane));
  const lanes = o.lanes.slice(0, last + 1), top = lanes[lanes.length - 1];
  const chk = checkEntries(entries, Object.assign({}, o, { maxCols: top.maxCols, maxRows: top.maxRows }));
  if (chk.errors.length) return { ok: false, gen: GEN, errors: chk.errors };
  const letters = chk.answers.reduce((s, a) => s + a.length, 0);
  if (letters > top.maxLetters) {
    return { ok: false, gen: GEN, letters, errors: [o.path + '.entries: ' + chk.answers.length + ' answers with ' + letters + ' letters in total; a ' +
      top.maxCols + 'x' + top.maxRows + ' grid reliably holds about ' + top.maxLetters + '; fix: remove words or use shorter answers to cut ' + (letters - top.maxLetters) + ' letters.'] };
  }
  let L = null, tried = [];
  for (let i = lanes.findIndex((l) => letters <= l.maxLetters); i < lanes.length; i++) {
    const lane = lanes[i];
    L = layoutCrossword(entries, Object.assign({}, o, { maxCols: lane.maxCols, maxRows: lane.maxRows }));
    tried.push(lane.id);
    if (L.ok) return Object.assign(L, { lane: lane.id, letters, tried });
  }
  // Within the letter budget almost every list fits, so a failure here is about the words, not the size.
  const j = L.best && L.best.unplaced.length ? L.best.unplaced.slice().sort((a, z) => a - z)[0] : null;
  const errors = j == null ? L.errors : [o.path + '.entries[' + j + '].answer: ' + chk.answers[j] + ' could not cross the other answers in any grid up to ' +
    top.maxCols + 'x' + top.maxRows + ' (best layout placed ' + L.best.placed + ' of ' + L.best.of + '); fix: add a word that shares letters with it, change it, or remove it.'];
  return Object.assign(L, { errors, letters, tried });
}

// ---------------------------------------------------------------- numbering

function numberGrid(cells, cols, rows) {
  const has = (r, c) => cells.has(r + ',' + c);
  const nums = new Map();
  let n = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!has(r, c)) continue;
    const a = !has(r, c - 1) && has(r, c + 1), d = !has(r - 1, c) && has(r + 1, c);
    if (a || d) nums.set(r + ',' + c, ++n);
  }
  return nums;
}

// ---------------------------------------------------------------- independent validator
// Shares no code with the generator except normAnswer and numberGrid's definition of "standard numbering",
// which it re-derives below on its own.

function validateLayout(layout, entries, rules = {}) {
  const o = Object.assign({}, DEFAULTS, rules);
  const P = o.path, errs = [];
  const E = (j, msg) => errs.push(P + '.entries[' + j + '].answer: ' + msg);
  if (!layout || typeof layout !== 'object') return [P + ': layout missing; fix: rebuild the layout.'];
  if (layout.gen !== GEN) errs.push(P + '.layout.gen: "' + layout.gen + '" is not ' + GEN + '; fix: rebuild with the current generator.');
  const cols = layout.cols, rows = layout.rows;
  if (!Number.isInteger(cols) || !Number.isInteger(rows) || cols < 1 || rows < 1) return errs.concat([P + '.layout: bad size ' + cols + 'x' + rows + '; fix: rebuild.']);
  if (cols > o.maxCols || rows > o.maxRows) errs.push(P + '.layout: ' + cols + 'x' + rows + ' is larger than ' + o.maxCols + 'x' + o.maxRows + '; fix: rebuild inside rules.maxCols x rules.maxRows.');
  const want = entries.map((e) => normAnswer(typeof e === 'string' ? e : e.answer));
  const pls = Array.isArray(layout.placements) ? layout.placements : [];
  const byEntry = new Map();
  for (const p of pls) {
    if (!Number.isInteger(p.entry) || p.entry < 0 || p.entry >= want.length) { errs.push(P + '.layout: placement for unknown entry ' + p.entry + '; fix: rebuild.'); continue; }
    if (byEntry.has(p.entry)) E(p.entry, 'placed more than once; fix: rebuild.');
    byEntry.set(p.entry, p);
  }
  want.forEach((w, j) => { if (!byEntry.has(j)) E(j, w + ' is not placed; fix: rebuild or remove it.'); });
  // grid of letters, with the across/down owners of every cell
  const grid = new Map(); // 'r,c' -> { ch, a: entry|-1, d: entry|-1 }
  for (const [j, p] of byEntry) {
    if (p.answer !== want[j]) E(j, 'layout says ' + p.answer + ' but the entry is ' + want[j] + '; fix: rebuild.');
    if (p.dir !== 'across' && p.dir !== 'down') { E(j, 'direction "' + p.dir + '"; fix: rebuild.'); continue; }
    const w = want[j];
    for (let i = 0; i < w.length; i++) {
      const r = p.dir === 'down' ? p.row + i : p.row, c = p.dir === 'across' ? p.col + i : p.col;
      if (!(r >= 0 && r < rows && c >= 0 && c < cols)) { E(j, w + ' runs outside the ' + cols + 'x' + rows + ' box; fix: rebuild.'); break; }
      const k = r + ',' + c, cell = grid.get(k) || { ch: w[i], a: -1, d: -1 };
      if (cell.ch !== w[i]) E(j, w + ' letter ' + w[i] + ' at row ' + r + ', col ' + c + ' clashes with ' + cell.ch + '; fix: rebuild.');
      const slot = p.dir === 'across' ? 'a' : 'd';
      if (cell[slot] >= 0) E(j, w + ' overlaps entries[' + cell[slot] + '] in the same direction; fix: rebuild.');
      cell[slot] = j;
      grid.set(k, cell);
    }
  }
  if (errs.length) return errs;
  const has = (r, c) => grid.has(r + ',' + c);
  // tight box
  let minR = Infinity, maxR = -1, minC = Infinity, maxC = -1;
  for (const k of grid.keys()) { const [r, c] = k.split(',').map(Number); minR = Math.min(minR, r); maxR = Math.max(maxR, r); minC = Math.min(minC, c); maxC = Math.max(maxC, c); }
  if (minR !== 0 || minC !== 0 || maxR !== rows - 1 || maxC !== cols - 1) errs.push(P + '.layout: box ' + cols + 'x' + rows + ' is not tight around the letters; fix: rebuild.');
  // every maximal run of >= 2 letters must be exactly one placed entry in that direction
  const startKey = new Map(); // 'A|r|c|len' -> entry
  for (const [j, p] of byEntry) startKey.set((p.dir === 'across' ? 'A' : 'D') + '|' + p.row + '|' + p.col + '|' + want[j].length, j);
  let runs = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (has(r, c) && !has(r, c - 1)) { let L = 0; while (has(r, c + L)) L++; if (L >= 2) { runs++; if (!startKey.has('A|' + r + '|' + c + '|' + L)) errs.push(P + '.layout: accidental across word ' + [...Array(L)].map((_, i) => grid.get(r + ',' + (c + i)).ch).join('') + ' at row ' + r + ', col ' + c + '; fix: rebuild.'); } }
    if (has(r, c) && !has(r - 1, c)) { let L = 0; while (has(r + L, c)) L++; if (L >= 2) { runs++; if (!startKey.has('D|' + r + '|' + c + '|' + L)) errs.push(P + '.layout: accidental down word ' + [...Array(L)].map((_, i) => grid.get((r + i) + ',' + c).ch).join('') + ' at row ' + r + ', col ' + c + '; fix: rebuild.'); } }
  }
  if (runs !== byEntry.size) errs.push(P + '.layout: ' + runs + ' runs of 2+ letters but ' + byEntry.size + ' entries; fix: rebuild.');
  // one connected component
  const keys = [...grid.keys()], seen = new Set([keys[0]]), st = [keys[0]];
  while (st.length) {
    const [r, c] = st.pop().split(',').map(Number);
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (r + dr) + ',' + (c + dc); if (grid.has(k) && !seen.has(k)) { seen.add(k); st.push(k); } }
  }
  if (seen.size !== grid.size) errs.push(P + '.layout: the grid falls apart into separate pieces (' + seen.size + ' of ' + grid.size + ' letters connected); fix: rebuild.');
  // crossings per entry
  if (want.length > 1) {
    const x = new Array(want.length).fill(0);
    for (const cell of grid.values()) if (cell.a >= 0 && cell.d >= 0) { x[cell.a]++; x[cell.d]++; }
    x.forEach((v, j) => { if (v < o.minCrossings) E(j, want[j] + ' has ' + v + ' crossing' + (v === 1 ? '' : 's') + ', needs ' + o.minCrossings + '; fix: rebuild or lower rules.minCrossings.'); });
  }
  // standard numbering, re-derived: row-major, a cell is numbered if it starts an across or a down run of 2+
  let n = 0;
  const num = new Map();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!has(r, c)) continue;
    if ((!has(r, c - 1) && has(r, c + 1)) || (!has(r - 1, c) && has(r + 1, c))) num.set(r + ',' + c, ++n);
  }
  for (const [j, p] of byEntry) if (num.get(p.row + ',' + p.col) !== p.number) E(j, want[j] + ' is numbered ' + p.number + ' but standard numbering gives ' + num.get(p.row + ',' + p.col) + '; fix: renumber.');
  return errs;
}

// ---------------------------------------------------------------- friendliness meter

function friendliness(layout) {
  const grid = new Map();
  for (const p of layout.placements) for (let i = 0; i < p.answer.length; i++) {
    const k = p.dir === 'down' ? (p.row + i) + ',' + p.col : p.row + ',' + (p.col + i);
    grid.set(k, (grid.get(k) || 0) + 1);
  }
  let checked = 0;
  for (const v of grid.values()) if (v > 1) checked++;
  const per = layout.placements.map((p) => {
    let x = 0, run = 0, longest = 0;
    for (let i = 0; i < p.answer.length; i++) {
      const k = p.dir === 'down' ? (p.row + i) + ',' + p.col : p.row + ',' + (p.col + i);
      if (grid.get(k) > 1) { x++; run = 0; } else { run++; longest = Math.max(longest, run); }
    }
    return { x, longest };
  });
  const n = per.length;
  return {
    entries: n,
    crossingsPerEntry: +(per.reduce((s, q) => s + q.x, 0) / n).toFixed(2),
    minCrossings: Math.min(...per.map((q) => q.x)),
    checkedPct: Math.round(100 * checked / grid.size),
    longestUnchecked: Math.max(...per.map((q) => q.longest)),
    density: Math.round(100 * grid.size / (layout.cols * layout.rows)),
  };
}

function render(layout) {
  const g = Array.from({ length: layout.rows }, () => Array(layout.cols).fill('.'));
  for (const p of layout.placements) for (let i = 0; i < p.answer.length; i++) {
    if (p.dir === 'down') g[p.row + i][p.col] = p.answer[i]; else g[p.row][p.col + i] = p.answer[i];
  }
  return g.map((r) => r.join(' ')).join('\n');
}

const api = { GEN, LANES, normAnswer, lostLetters, hash32, seedFor, checkEntries, layoutCrossword, buildCrossword, validateLayout, friendliness, numberGrid, render, DEFAULTS };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else if (typeof globalThis !== 'undefined') globalThis.CrossingLayout = api;
