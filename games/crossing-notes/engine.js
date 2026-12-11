/*! Crossing Notes engine 1.2.0, layout generator cn:g1 | MIT License | @puzzle 2026
 *  Includes the xmur3 string hash by bryc (public domain) and the murmur3 fmix32 mixer by Austin Appleby (public domain). */
/* == ENGINE == Pure rules: no DOM, no Math.random, no Date. Runs as <script id="engine">, in a Worker and in node.
 * Seeded functions take `rng` first: the PZ.rng module (its .create is used) or a function seed -> generator.
 *   build(rng, entries, opts) / buildSteps(...)   lanes 10x12 -> 13x13 (-> 15x15 opt-in); named errors
 *   layout(rng, entries, opts) / layoutSteps(...) one box; validateLayout, friendliness, counter, normAnswer
 *   model(layout, entries) -> grid; start(model, opts) -> state; apply(state, action); isSolved(state)
 *   letters(model, state) -> {filled, total}; progress(model, state) -> filled share. No count of right letters is exported:
 *   right and wrong show only after Check, Hint or Reveal, and at the solve.
 *   input(model, state, view, intent, opts) -> {action, view}; keyIntent(event); softKey(name); textIntents(type, data)
 *   scope(model, view, 'letter'|'word'|'grid'); hint(model, state, view) -> hintAction(h)
 *   events(model, before, after) -> story triggers; weekly(rng, count, dayKey, firstWeek)
 *   sanitizeGift(gift, opts); encodeGift(rng, gift, opts); decodeGift(rng, text, opts); lint(entries, opts)
 *   SPEC (for PZ.config.check) and selfTest(config, PZ)
 * Layout format: { gen:'cn:g1', seed, cols, rows, placements:[{ entry, answer, row, col, dir:'across'|'down', number }] }. */
var Engine = (function () {
  'use strict';
  const VERSION = '1.2.0', GEN = 'cn:g1';
  const isInt = Number.isInteger, isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const put = (s, i, ch) => s.slice(0, i) + ch + s.slice(i + 1);
  const mk = (rng, seed) => (typeof rng === 'function' ? rng(seed) : rng.create(seed));
  const seg = typeof Intl === 'object' && Intl.Segmenter ? new Intl.Segmenter() : null;
  const glen = (s) => (/^[ -~]*$/.test(s) ? s.length : seg ? [...seg.segment(s)].length : [...s].length);
  const say = (t, p) => String(t).replace(/\{(\w+)\}/g, (m, k) => (p && p[k] != null ? String(p[k]) : m));
  const CAPS = Object.freeze({ minEntries: 5, maxEntries: 20, minLen: 3, maxLen: 15, clue: 92, clueBar: 46,
    title: 40, to: 30, from: 30, message: 280, lines: 6, body: 4000, input: 12000 });
  const LANES = Object.freeze([
    Object.freeze({ id: 'phone', maxCols: 10, maxRows: 12, maxLetters: 60 }), // about 34 px cells at 360 px
    Object.freeze({ id: 'zoom', maxCols: 13, maxRows: 13, maxLetters: 72 }),  // automatic from 61 letters, pinch zoom on
    Object.freeze({ id: 'large', maxCols: 15, maxRows: 15, maxLetters: 95 }), // opt-in: below the 24 px cell floor
  ]);
  const PHONE11 = Object.freeze({ id: 'phone', maxCols: 11, maxRows: 11, maxLetters: 55 });
  const lanesFor = (grid) => (grid === '11x11' ? [PHONE11, LANES[1], LANES[2]] : LANES);
  const DEFAULTS = Object.freeze({ maxCols: 10, maxRows: 12, minCrossings: 1, layoutSeed: 1, permutations: 40,
    backtrackNodes: 100000, backtrackWork: 1000000, restartBase: 256, memoSize: 200000,
    minEntries: 5, maxEntries: 20, minLen: 3, path: 'CONFIG.puzzles[0]' });

  // Named errors: { code, path, j, word, params, problem, fix, message: 'path: problem; fix: fix' }.
  function err(code, path, j, word, problem, fix, params) {
    return { code, path, j: j == null ? null : j, word: word || '', params: Object.assign({ word: word || '' }, params),
      problem, fix, message: path + ': ' + problem + '; fix: ' + fix };
  }

  // ---------------------------------------------------------------- answers
  const SPELL = { '\u00c6': 'AE', '\u0152': 'OE', '\u00d8': 'O', '\u0141': 'L', '\u00de': 'TH', '\u0110': 'D', '\u00d0': 'D', '\u0126': 'H', '\u0166': 'T', '\u014a': 'NG' };
  const fold = (s) => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  // 'Café' -> CAFE, 'Straße' -> STRASSE, 'ice-cream' -> ICECREAM. Nothing is dropped silently: other letters, digits and
  // symbols are named errors. Spaces, hyphens, apostrophes and full stops only separate words.
  function normAnswer(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return { answer: '', error: { code: 'missing' } };
    const t = fold(raw.trim()), lost = [], digit = [], sym = [];
    for (const ch of t) {
      if (/[A-Z\s\-\u2010-\u2015'\u2019.]/.test(ch)) continue;
      const b = /\p{L}/u.test(ch) ? lost : /\p{N}/u.test(ch) ? digit : sym;
      if (!b.includes(ch)) b.push(ch);
    }
    const answer = t.replace(/[^A-Z]/g, '');
    if (lost.length) return { answer, error: { code: 'lost', chars: lost } };
    if (digit.length) return { answer, error: { code: 'digit', chars: digit } };
    if (sym.length) return { answer, error: { code: 'symbol', chars: sym } };
    if (answer.length < CAPS.minLen) return { answer, error: { code: 'short' } };
    return { answer, error: null };
  }
  function answerError(e, path, j, raw, a) {
    const q = JSON.stringify(String(raw == null ? '' : raw)), cs = (e.chars || []).join(' ');
    if (e.code === 'missing') return err('missing', path, j, '', 'missing', 'give a word of letters A-Z.', { n: j + 1 });
    if (e.code === 'lost') {
      const ex = e.chars.map((ch) => ch + '->' + (SPELL[ch] || '?')).filter((x) => !/\?$/.test(x));
      return err('lost', path, j, String(raw), q + ' has letters that are not A-Z after removing accents (' + cs + ')',
        'spell it in plain A-Z' + (ex.length ? ', e.g. ' + ex.join(', ') : '') + '.', { chars: cs });
    }
    if (e.code === 'digit') return err('digit', path, j, String(raw), q + ' has digits (' + cs + ')', 'spell numbers as words, e.g. 2 -> TWO.', { chars: cs });
    if (e.code === 'symbol') return err('symbol', path, j, String(raw), q + ' has characters that are not letters (' + cs + ')',
      'use letters only; spaces and hyphens are fine.', { chars: cs });
    return err('short', path, j, a || String(raw), q + ' has ' + a.length + ' letter' + (a.length === 1 ? '' : 's'), 'use 3 or more letters.', { n: a.length });
  }

  // xmur3 (bryc, public domain): string -> uint32, as PZ.rng.hash.
  function hash32(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }
  const hex8 = (n) => n.toString(16).padStart(8, '0');
  const seedFor = (answers, layoutSeed = 1) => 'cn:g1:' + hex8(hash32(answers.join('|'))) + ':' + layoutSeed; // = PZ.rng.seed('cn', 1, hex, s)

  // Content checks before any layout: count, spelling, length, repeats, and letter sharing (one connected group).
  function checkEntries(entries, opts) {
    const o = Object.assign({}, DEFAULTS, opts), P = o.path, errors = [], answers = [];
    if (!Array.isArray(entries)) return { answers, errors: [err('list', P + '.entries', null, '', 'not a list', 'use [ { answer, clue }, ... ].')] };
    const n = entries.length;
    if (n < o.minEntries || n > o.maxEntries) {
      errors.push(err('count', P + '.entries', null, '', n + ' entries', 'use ' + o.minEntries + ' to ' + o.maxEntries + '.', { n, min: o.minEntries, max: o.maxEntries }));
      if (n > 4 * o.maxEntries) return { answers, errors };
    }
    const maxLen = Math.min(CAPS.maxLen, Math.max(o.maxCols, o.maxRows)), seen = new Map();
    entries.forEach((e, j) => {
      const raw = typeof e === 'string' ? e : e && e.answer, at = P + '.entries[' + j + '].answer', r = normAnswer(raw), a = r.answer;
      answers.push(a);
      if (r.error) return errors.push(answerError(r.error, at, j, raw, a));
      if (a.length > maxLen) {
        return errors.push(err('long', at, j, a, a + ' has ' + a.length + ' letters but the grid is ' + o.maxCols + 'x' + o.maxRows + ' (longest fit ' + maxLen + ')',
          maxLen < CAPS.maxLen ? 'use a shorter answer, or set rules.maxLane to "large" (up to 15 letters).' : 'use a shorter answer.', { n: a.length, max: maxLen }));
      }
      if (seen.has(a)) return errors.push(err('repeat', at, j, a, a + ' repeats entries[' + seen.get(a) + ']', 'remove one or change it.'));
      seen.set(a, j);
    });
    if (errors.length) return { answers, errors };
    const sets = answers.map((a) => new Set(a)), share = (x, y) => { for (const ch of sets[x]) if (sets[y].has(ch)) return true; return false; };
    for (let j = 0; j < n; j++) {
      let any = false;
      for (let k = 0; k < n && !any; k++) if (k !== j && share(j, k)) any = true;
      if (!any && n > 1) errors.push(err('island', P + '.entries[' + j + '].answer', j, answers[j], answers[j] + ' shares no letters with the other answers', 'add a word that shares letters with it, or remove it.'));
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
        if (k === big) return;
        const words = answers.filter((_, i) => comp[i] === k).join(', ');
        errors.push(err('group', P + '.entries[' + j + '].answer', j, answers[j], answers[j] + ' is in a group of answers that shares no letters with the rest (' + words + ')',
          'add a word that shares letters with both groups, or remove the group.', { words }));
      });
    }
    return { answers, errors };
  }

  // Live letter counter for a maker: which lane the list lands in and how many letters are left.
  function counter(entries, opts = {}) {
    const lanes = opts.lanes || lanesFor(opts.phoneGrid), last = Math.max(0, lanes.findIndex((l) => l.id === (opts.maxLane || 'zoom')));
    const use = lanes.slice(0, last + 1), top = use[use.length - 1], list = Array.isArray(entries) ? entries.slice(0, 4 * CAPS.maxEntries) : [];
    const answers = list.map((e) => normAnswer(typeof e === 'string' ? e : e && e.answer).answer).filter(Boolean);
    const letters = answers.reduce((s, a) => s + a.length, 0), lane = use.find((l) => letters <= l.maxLetters) || null;
    return { entries: answers.length, letters, lane: lane ? lane.id : null, max: (lane || top).maxLetters, top: top.maxLetters,
      left: Math.max(0, top.maxLetters - letters), over: Math.max(0, letters - top.maxLetters) };
  }

  // ---------------------------------------------------------------- board (generator side)
  // Canvas (2*maxCols+3) x (2*maxRows+3) with the first word at the centre, so any box of maxCols x maxRows fits.
  function makeBoard(maxCols, maxRows) {
    const W = 2 * maxCols + 3, H = 2 * maxRows + 3, N = W * H;
    return { W, H, maxCols, maxRows, letter: new Uint8Array(N), occH: new Uint8Array(N), occV: new Uint8Array(N),
      byLetter: Array.from({ length: 27 }, () => []), stamp: new Int32Array(N * 2), stampId: 0, tests: 0,
      minR: 0, maxR: -1, minC: 0, maxC: -1, empty: true, stack: [] };
  }
  function resetBoard(b) { while (b.stack.length) unplace(b); }
  // dir 0 across, 1 down. -> crossings (>0) or -1 if illegal; area goes in tmp.area. b.tests counts work (never time).
  function test(b, codes, r, c, dir, tmp) {
    b.tests++;
    const L = codes.length, W = b.W;
    let nminR, nmaxR, nminC, nmaxC;
    if (dir === 0) { nminC = Math.min(b.minC, c); nmaxC = Math.max(b.maxC, c + L - 1); nminR = Math.min(b.minR, r); nmaxR = Math.max(b.maxR, r); }
    else { nminR = Math.min(b.minR, r); nmaxR = Math.max(b.maxR, r + L - 1); nminC = Math.min(b.minC, c); nmaxC = Math.max(b.maxC, c); }
    if (nmaxC - nminC + 1 > b.maxCols || nmaxR - nminR + 1 > b.maxRows) return -1;
    const step = dir === 0 ? 1 : W, side = dir === 0 ? W : 1, occ = dir === 0 ? b.occH : b.occV, letter = b.letter, base = r * W + c;
    if (letter[base - step] || letter[base + L * step]) return -1;
    let x = 0;
    for (let j = 0, idx = base; j < L; j++, idx += step) {
      const ch = letter[idx];
      if (ch) { if (ch !== codes[j] || occ[idx]) return -1; x++; }
      else if (letter[idx - side] || letter[idx + side]) return -1;
    }
    tmp.area = (nmaxC - nminC + 1) * (nmaxR - nminR + 1);
    return x;
  }
  // Every legal placement of `codes` through a placed letter.
  function candidates(b, codes) {
    const out = [], W = b.W, L = codes.length, tmp = { area: 0 }, id = ++b.stampId;
    for (let i = 0; i < L; i++) {
      const list = b.byLetter[codes[i]];
      for (let q = 0; q < list.length; q++) {
        const cell = list[q], r = (cell / W) | 0, c = cell - r * W;
        if (!b.occV[cell]) {
          const sr = r - i;
          if (sr >= 1 && sr + L < b.H) {
            const key = ((sr * W + c) << 1) | 1;
            if (b.stamp[key] !== id) { b.stamp[key] = id; const x = test(b, codes, sr, c, 1, tmp); if (x > 0) out.push({ r: sr, c, dir: 1, x, area: tmp.area }); }
          }
        }
        if (!b.occH[cell]) {
          const sc = c - i;
          if (sc >= 1 && sc + L < W) {
            const key = (r * W + sc) << 1;
            if (b.stamp[key] !== id) { b.stamp[key] = id; const x = test(b, codes, r, sc, 0, tmp); if (x > 0) out.push({ r, c: sc, dir: 0, x, area: tmp.area }); }
          }
        }
      }
    }
    return out;
  }
  function place(b, k, codes, r, c, dir) {
    const W = b.W, step = dir === 0 ? 1 : W, occ = dir === 0 ? b.occH : b.occV, L = codes.length;
    const rec = { k, r, c, dir, len: L, cells: [], bbox: [b.minR, b.maxR, b.minC, b.maxC, b.empty] };
    for (let j = 0, idx = r * W + c; j < L; j++, idx += step) {
      if (!b.letter[idx]) { b.letter[idx] = codes[j]; b.byLetter[codes[j]].push(idx); rec.cells.push(idx); }
      occ[idx] = 1;
    }
    const er = dir === 0 ? r : r + L - 1, ec = dir === 0 ? c + L - 1 : c;
    if (b.empty) { b.minR = r; b.maxR = er; b.minC = c; b.maxC = ec; b.empty = false; }
    else { b.minR = Math.min(b.minR, r); b.maxR = Math.max(b.maxR, er); b.minC = Math.min(b.minC, c); b.maxC = Math.max(b.maxC, ec); }
    b.stack.push(rec);
  }
  function unplace(b) {
    const rec = b.stack.pop(), step = rec.dir === 0 ? 1 : b.W, occ = rec.dir === 0 ? b.occH : b.occV;
    for (let i = rec.cells.length - 1; i >= 0; i--) { const idx = rec.cells[i]; b.byLetter[b.letter[idx]].pop(); b.letter[idx] = 0; }
    for (let j = 0, idx = rec.r * b.W + rec.c; j < rec.len; j++, idx += step) occ[idx] = 0;
    [b.minR, b.maxR, b.minC, b.maxC, b.empty] = rec.bbox;
    return rec;
  }

  // ---------------------------------------------------------------- generator cn:g1
  // 1. rng from seedFor(answers, layoutSeed). 2. 40 permutations, longest first with seeded tie-breaks; first word across on
  // even permutations, down on odd. 3. Each word takes the legal placement with most crossings, then smallest box, then a
  // seeded tie-break; unplaceable words are retried after the others. 4. If no permutation completes: depth-first search
  // (fewest placements first, plus a "later" branch), dead-word pruning, a transposition table, Luby restarts from the 3
  // longest words; capped by placement tests and nodes, never by the clock. 5. Distinct complete layouts are ranked by
  // crossings, then area; layoutSeed s takes the ((s-1) mod count)-th, so Shuffle changes the grid.
  function pickBest(cands, rng) {
    let best = null, ties = 0;
    for (const cd of cands) {
      const cmp = !best ? 1 : cd.x !== best.x ? (cd.x > best.x ? 1 : -1) : cd.area !== best.area ? (cd.area < best.area ? 1 : -1) : 0;
      if (cmp > 0) { best = cd; ties = 1; } else if (cmp === 0) { ties++; if (rng.int(ties) === 0) best = cd; }
    }
    return best;
  }
  const fitsDir = (L, dir, o) => (dir === 0 ? L <= o.maxCols : L <= o.maxRows);
  function greedy(b, codes, order, dir0, rng, o) {
    resetBoard(b);
    const first = order[0];
    if (!fitsDir(codes[first].length, dir0, o)) dir0 = 1 - dir0;
    place(b, first, codes[first], b.maxRows + 1, b.maxCols + 1, dir0);
    let deferred = [];
    for (let q = 1; q < order.length; q++) {
      const k = order[q], cands = candidates(b, codes[k]);
      if (!cands.length) { deferred.push(k); continue; }
      const best = pickBest(cands, rng);
      place(b, k, codes[k], best.r, best.c, best.dir);
    }
    for (let progress = true; progress && deferred.length;) {
      progress = false;
      const next = [];
      for (const k of deferred) {
        const cands = candidates(b, codes[k]);
        if (!cands.length) { next.push(k); continue; }
        const best = pickBest(cands, rng);
        place(b, k, codes[k], best.r, best.c, best.dir);
        progress = true;
      }
      deferred = next;
    }
    return snapshot(b, deferred, o);
  }
  function crossingsOf(b, rec) {
    const step = rec.dir === 0 ? 1 : b.W;
    let x = 0;
    for (let j = 0, idx = rec.r * b.W + rec.c; j < rec.len; j++, idx += step) if (b.occH[idx] && b.occV[idx]) x++;
    return x;
  }
  function snapshot(b, unplaced, o) {
    let x = 0, minX = Infinity;
    for (const rec of b.stack) { x += rec.len - rec.cells.length; minX = Math.min(minX, crossingsOf(b, rec)); }
    const snap = { placed: b.stack.map((r) => ({ k: r.k, r: r.r, c: r.c, dir: r.dir })), unplaced: unplaced.slice(), crossings: x,
      minX: b.stack.length > 1 ? minX : 0, area: (b.maxR - b.minR + 1) * (b.maxC - b.minC + 1), minR: b.minR, minC: b.minC,
      rows: b.maxR - b.minR + 1, cols: b.maxC - b.minC + 1 };
    snap.complete = !snap.unplaced.length && (snap.placed.length < 2 || snap.minX >= o.minCrossings);
    return snap;
  }
  function better(a, z) {
    if (!z) return true;
    if (a.complete !== z.complete) return a.complete;
    if (a.placed.length !== z.placed.length) return a.placed.length > z.placed.length;
    if (a.crossings !== z.crossings) return a.crossings > z.crossings;
    return a.area < z.area;
  }
  const snapKey = (s) => s.placed.map((p) => p.k + ':' + (p.r - s.minR) + ':' + (p.c - s.minC) + ':' + p.dir).sort().join('|');
  function orderFor(codes, rng) {
    const key = codes.map(() => rng.next()), idx = codes.map((_, i) => i);
    return idx.sort((a, z) => (codes[z].length - codes[a].length) || (key[a] - key[z]));
  }
  function mix32(x) { // murmur3 fmix32 (Austin Appleby, public domain): Zobrist keys without rng draws
    x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
    return x >>> 0;
  }
  // Complete depth-first search from one start (word, direction), node- and work-capped. -> { ok, exhausted, snap }
  function dfsSearch(b, codes, start, rng, o, budget, memo) {
    resetBoard(b);
    const N = b.W * b.H, n = codes.length, share = memo.share, dead = memo.dead;
    place(b, start.k, codes[start.k], b.maxRows + 1, b.maxCols + 1, start.dir);
    const remaining = codes.map((_, i) => i).filter((i) => i !== start.k);
    let bestPartial = snapshot(b, remaining, o), capped = false, h1 = 0, h2 = 0;
    const zob = (k, r, c, dir) => { const v = ((k * N + r * b.W + c) << 1) | dir; h1 ^= mix32(v ^ 0x9e3779b9); h2 ^= mix32(v + 0x632be5ab); };
    const rec = (rem, deferred) => {
      if (!rem.length) {
        if (o.minCrossings <= 1) return true;
        for (const r of b.stack) if (crossingsOf(b, r) < o.minCrossings) return false;
        return true;
      }
      const key = deferred.length ? -1 : (h1 >>> 0) * 1048576 + (h2 >>> 12); // >>> 0: h1 is signed after ^=
      if (key >= 0 && dead.has(key)) return false;
      if (budget.nodes <= 0 || b.tests >= budget.workEnd) { capped = true; return false; }
      budget.nodes--;
      let pickK = -1, pickC = null;
      for (const k of rem) {
        const cs = candidates(b, codes[k]);
        if (!cs.length) { // dead word: placements only disappear, so a word with none that shares no letter with any unplaced word is lost
          let hope = false;
          for (const j of rem) if (j !== k && share[k * n + j]) { hope = true; break; }
          if (!hope) { if (key >= 0 && dead.size < o.memoSize) dead.add(key); return false; }
          continue;
        }
        if (deferred.includes(k)) continue;
        if (!pickC || cs.length < pickC.length || (cs.length === pickC.length && codes[k].length > codes[pickK].length)) { pickK = k; pickC = cs; }
      }
      if (pickK < 0) return false;
      const keyed = pickC.map((cd) => ({ cd, t: rng.next() })), rest = rem.filter((k) => k !== pickK);
      keyed.sort((u, v) => (v.cd.x - u.cd.x) || (u.cd.area - v.cd.area) || (u.t - v.t));
      for (const { cd } of keyed) {
        place(b, pickK, codes[pickK], cd.r, cd.c, cd.dir); zob(pickK, cd.r, cd.c, cd.dir);
        if (b.stack.length > bestPartial.placed.length) bestPartial = snapshot(b, rest, o);
        if (rec(rest, [])) return true;
        unplace(b); zob(pickK, cd.r, cd.c, cd.dir);
        if (capped) return false;
      }
      const r = rec(rem, deferred.concat([pickK])); // place pickK later, after some other word
      if (!r && !capped && key >= 0 && dead.size < o.memoSize) dead.add(key);
      return r;
    };
    const ok = rec(remaining, []);
    return { ok, exhausted: !ok && !capped, snap: ok ? snapshot(b, [], o) : bestPartial };
  }
  function luby(i) { let k = 1; while ((1 << k) - 1 < i) k++; return (1 << k) - 1 === i ? 1 << (k - 1) : luby(i - (1 << (k - 1)) + 1); }
  function finish(snap, words, seed) {
    const cells = new Map(), placements = new Array(words.length);
    for (const p of snap.placed) {
      const row = p.r - snap.minR, col = p.c - snap.minC;
      placements[p.k] = { entry: p.k, answer: words[p.k], row, col, dir: p.dir === 0 ? 'across' : 'down', number: 0 };
      for (let j = 0; j < words[p.k].length; j++) cells.set(p.dir === 0 ? row + ',' + (col + j) : (row + j) + ',' + col, words[p.k][j]);
    }
    const nums = numberGrid(cells, snap.cols, snap.rows);
    for (const pl of placements) pl.number = nums.get(pl.row + ',' + pl.col);
    return { ok: true, gen: GEN, seed, cols: snap.cols, rows: snap.rows, placements };
  }
  // One box (opts.maxCols x opts.maxRows). A generator: it yields { phase, step } now and then, so PZ.rng.offThread can
  // slice it on the main thread when no Worker is available. layout() drains it.
  function* layoutSteps(rng, entries, opts) {
    const o = Object.assign({}, DEFAULTS, opts), chk = checkEntries(entries, o), words = chk.answers;
    if (chk.errors.length) return { ok: false, gen: GEN, errors: chk.errors };
    const seed = seedFor(words, o.layoutSeed), r = mk(rng, seed), n = words.length;
    const codes = words.map((w) => Uint8Array.from(w, (ch) => ch.charCodeAt(0) - 64)), b = makeBoard(o.maxCols, o.maxRows);
    const stats = { perms: 0, restarts: 0, nodes: 0, phase: 'greedy', proved: false, distinct: 0 }, found = new Map(), tried = new Set();
    let best = null;
    const keep = (snap) => {
      if (better(snap, best)) best = snap;
      if (snap.complete && found.size < 64) { const k = snapKey(snap); if (!found.has(k)) found.set(k, snap); }
    };
    for (let p = 0; p < o.permutations; p++) {
      const order = orderFor(codes, r), dir0 = p % 2, key = order.join(',') + '/' + dir0;
      if (tried.has(key)) continue;
      tried.add(key); stats.perms++;
      keep(greedy(b, codes, order, dir0, r, o));
      if ((p & 7) === 7) yield { phase: 'greedy', step: p };
    }
    if (!best.complete && o.backtrackNodes > 0) {
      stats.phase = 'backtrack';
      const byLen = codes.map((_, i) => i).sort((a, z) => (codes[z].length - codes[a].length) || (a - z));
      const dirsFor = (k) => {
        const L0 = codes[k].length, d = [];
        if (L0 <= o.maxRows) d.push(1);
        if (L0 <= o.maxCols && !(o.maxCols === o.maxRows && d.length)) d.push(0); // square box: transposes are the same
        return d;
      };
      const d0 = dirsFor(byLen[0]), proved = new Set(), share = new Uint8Array(n * n), sets = words.map((w) => new Set(w)), memos = new Map();
      for (let a = 0; a < n; a++) for (let z = 0; z < n; z++) if (a !== z) for (const ch of sets[a]) if (sets[z].has(ch)) { share[a * n + z] = 1; break; }
      let left = o.backtrackNodes;
      const workEnd = b.tests + o.backtrackWork;
      for (let i = 1; left > 0 && b.tests < workEnd; i++) {
        const startK = byLen[((i - 1) >> 1) % Math.min(3, n)], dirs = dirsFor(startK), dir = dirs[(i - 1) % dirs.length];
        const limit = Math.min(left, o.restartBase * luby(i)), budget = { nodes: limit, workEnd }, mk2 = startK + '/' + dir;
        if (!memos.has(mk2)) memos.set(mk2, { share, dead: new Set() });
        const res = dfsSearch(b, codes, { k: startK, dir }, r, o, budget, memos.get(mk2));
        left -= limit - budget.nodes; stats.restarts++;
        keep(res.snap);
        if (res.ok && (o.layoutSeed <= 1 || found.size >= o.layoutSeed)) break;
        if (res.exhausted && startK === byLen[0]) { proved.add(dir); if (proved.size === d0.length) { stats.proved = true; break; } }
        yield { phase: 'search', step: i };
      }
      stats.nodes = o.backtrackNodes - left;
    }
    resetBoard(b);
    stats.tests = b.tests;
    if (!best.complete) {
      const left = best.unplaced.slice().sort((a, z) => a - z);
      if (!left.length) {
        return { ok: false, gen: GEN, seed, stats, best: { placed: n, of: n, unplaced: [] }, errors: [err('crossings', o.path + '.entries', null, '',
          'no layout found where every entry crosses at least ' + o.minCrossings + ' others in a ' + o.maxCols + 'x' + o.maxRows + ' grid',
          'set rules.minCrossings to 1, or add words that share letters.', { n: o.minCrossings })] };
      }
      const j = left[0], others = left.slice(1).map((k) => words[k]), got = n - left.length;
      return { ok: false, gen: GEN, seed, stats, best: { placed: got, of: n, unplaced: left }, errors: [err('nofit', o.path + '.entries[' + j + '].answer', j, words[j],
        words[j] + ' did not fit in a ' + o.maxCols + 'x' + o.maxRows + ' grid (best layout placed ' + got + ' of ' + n + ' entries' +
        (others.length ? '; also left out: ' + others.join(', ') : '') + ')', 'add a word that shares letters with it, change it, or remove ' + left.length + ' entr' + (left.length === 1 ? 'y' : 'ies') + '.')] };
    }
    const ranked = [...found.values()].sort((a, z) => (z.crossings - a.crossings) || (a.area - z.area));
    stats.distinct = ranked.length;
    const s = isInt(o.layoutSeed) && o.layoutSeed > 0 ? o.layoutSeed : 1, pick = ranked[(s - 1) % ranked.length], out = finish(pick, words, seed);
    out.stats = Object.assign(stats, { crossings: pick.crossings, area: pick.area });
    return out;
  }
  // Lanes: the smallest whose letter budget fits, then larger ones up to opts.maxLane ('zoom' unless the maker opts in).
  function* buildSteps(rng, entries, opts) {
    const o = Object.assign({ maxLane: 'zoom' }, DEFAULTS, opts), lanes = o.lanes || lanesFor(o.phoneGrid);
    const last = Math.max(0, lanes.findIndex((l) => l.id === o.maxLane)), use = lanes.slice(0, last + 1), top = use[use.length - 1];
    const chk = checkEntries(entries, Object.assign({}, o, { maxCols: top.maxCols, maxRows: top.maxRows }));
    if (chk.errors.length) return { ok: false, gen: GEN, errors: chk.errors };
    const letters = chk.answers.reduce((s, a) => s + a.length, 0);
    if (letters > top.maxLetters) {
      return { ok: false, gen: GEN, letters, errors: [err('budget', o.path + '.entries', null, '', chk.answers.length + ' answers with ' + letters + ' letters in total; a ' +
        top.maxCols + 'x' + top.maxRows + ' grid reliably holds about ' + top.maxLetters, 'remove words or use shorter answers to cut ' + (letters - top.maxLetters) + ' letters.',
        { letters, max: top.maxLetters, over: letters - top.maxLetters })] };
    }
    let L = null;
    const tried = [];
    for (let i = use.findIndex((l) => letters <= l.maxLetters); i < use.length; i++) {
      const lane = use[i];
      L = yield* layoutSteps(rng, entries, Object.assign({}, o, { maxCols: lane.maxCols, maxRows: lane.maxRows }));
      tried.push(lane.id);
      if (L.ok) return Object.assign(L, { lane: lane.id, letters, tried });
    }
    const j = L.best && L.best.unplaced.length ? L.best.unplaced.slice().sort((a, z) => a - z)[0] : null;
    const errors = j == null ? L.errors : [err('stuck', o.path + '.entries[' + j + '].answer', j, chk.answers[j], chk.answers[j] + ' could not cross the other answers in any grid up to ' +
      top.maxCols + 'x' + top.maxRows + ' (best layout placed ' + L.best.placed + ' of ' + L.best.of + ')', 'add a word that shares letters with it, change it, or remove it.')];
    return Object.assign(L, { errors, letters, tried });
  }
  const drain = (it) => { for (;;) { const s = it.next(); if (s.done) return s.value; } };
  const layout = (rng, entries, opts) => drain(layoutSteps(rng, entries, opts));
  const build = (rng, entries, opts) => drain(buildSteps(rng, entries, opts));

  // ---------------------------------------------------------------- numbering, validator, friendliness
  function numberGrid(cells, cols, rows) {
    const has = (r, c) => cells.has(r + ',' + c), nums = new Map();
    let n = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (has(r, c) && ((!has(r, c - 1) && has(r, c + 1)) || (!has(r - 1, c) && has(r + 1, c)))) nums.set(r + ',' + c, ++n);
    }
    return nums;
  }
  // Independent check of any layout (stored, decoded or built): shares only normAnswer with the generator.
  function validateLayout(lay, entries, rules) {
    const o = Object.assign({}, DEFAULTS, rules), P = o.path, errs = [], E = (j, m) => errs.push(P + '.entries[' + j + '].answer: ' + m);
    if (!lay || typeof lay !== 'object') return [P + '.layout: missing; fix: rebuild the layout.'];
    if (lay.gen !== GEN) errs.push(P + '.layout.gen: "' + lay.gen + '" is not ' + GEN + '; fix: rebuild with the current generator.');
    const cols = lay.cols, rows = lay.rows;
    if (!isInt(cols) || !isInt(rows) || cols < 1 || rows < 1) return errs.concat([P + '.layout: bad size ' + cols + 'x' + rows + '; fix: rebuild.']);
    if (cols > o.maxCols || rows > o.maxRows) errs.push(P + '.layout: ' + cols + 'x' + rows + ' is larger than ' + o.maxCols + 'x' + o.maxRows + '; fix: rebuild inside the grid limit.');
    if (!Array.isArray(entries) || !entries.length) return errs.concat([P + '.entries: no entries; fix: add entries.']);
    const want = entries.map((e) => normAnswer(typeof e === 'string' ? e : e && e.answer).answer);
    const pls = Array.isArray(lay.placements) ? lay.placements : [], byEntry = new Map();
    for (const p of pls) {
      if (!p || !isInt(p.entry) || p.entry < 0 || p.entry >= want.length) { errs.push(P + '.layout: placement for unknown entry ' + (p && p.entry) + '; fix: rebuild.'); continue; }
      if (!isInt(p.row) || !isInt(p.col)) { E(p.entry, 'position ' + p.row + ',' + p.col + ' is not two whole numbers; fix: rebuild.'); continue; }
      if (byEntry.has(p.entry)) E(p.entry, 'placed more than once; fix: rebuild.');
      byEntry.set(p.entry, p);
    }
    want.forEach((w, j) => { if (!byEntry.has(j)) E(j, w + ' is not placed; fix: rebuild or remove it.'); });
    const grid = new Map();
    for (const [j, p] of byEntry) {
      if (p.answer !== want[j]) E(j, 'layout says ' + p.answer + ' but the entry is ' + want[j] + '; fix: rebuild.');
      if (p.dir !== 'across' && p.dir !== 'down') { E(j, 'direction "' + p.dir + '"; fix: rebuild.'); continue; }
      const w = want[j];
      for (let i = 0; i < w.length; i++) {
        const r = p.dir === 'down' ? p.row + i : p.row, c = p.dir === 'across' ? p.col + i : p.col;
        if (!(r >= 0 && r < rows && c >= 0 && c < cols)) { E(j, w + ' runs outside the ' + cols + 'x' + rows + ' box; fix: rebuild.'); break; }
        const k = r + ',' + c, cell = grid.get(k) || { ch: w[i], a: -1, d: -1 }, slot = p.dir === 'across' ? 'a' : 'd';
        if (cell.ch !== w[i]) E(j, w + ' letter ' + w[i] + ' at row ' + r + ', col ' + c + ' clashes with ' + cell.ch + '; fix: rebuild.');
        if (cell[slot] >= 0) E(j, w + ' overlaps entries[' + cell[slot] + '] in the same direction; fix: rebuild.');
        cell[slot] = j;
        grid.set(k, cell);
      }
    }
    if (errs.length || !grid.size) return errs.length ? errs : [P + '.layout: no letters; fix: rebuild.'];
    const has = (r, c) => grid.has(r + ',' + c);
    let minR = Infinity, maxR = -1, minC = Infinity, maxC = -1;
    for (const k of grid.keys()) { const [r, c] = k.split(',').map(Number); minR = Math.min(minR, r); maxR = Math.max(maxR, r); minC = Math.min(minC, c); maxC = Math.max(maxC, c); }
    if (minR !== 0 || minC !== 0 || maxR !== rows - 1 || maxC !== cols - 1) errs.push(P + '.layout: box ' + cols + 'x' + rows + ' is not tight around the letters; fix: rebuild.');
    const startKey = new Map();
    for (const [j, p] of byEntry) startKey.set((p.dir === 'across' ? 'A' : 'D') + '|' + p.row + '|' + p.col + '|' + want[j].length, j);
    let runs = 0;
    const word = (r, c, dr, dc, L) => [...Array(L)].map((_, i) => grid.get((r + dr * i) + ',' + (c + dc * i)).ch).join('');
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (has(r, c) && !has(r, c - 1)) { let L = 0; while (has(r, c + L)) L++; if (L >= 2) { runs++; if (!startKey.has('A|' + r + '|' + c + '|' + L)) errs.push(P + '.layout: accidental across word ' + word(r, c, 0, 1, L) + ' at row ' + r + ', col ' + c + '; fix: rebuild.'); } }
      if (has(r, c) && !has(r - 1, c)) { let L = 0; while (has(r + L, c)) L++; if (L >= 2) { runs++; if (!startKey.has('D|' + r + '|' + c + '|' + L)) errs.push(P + '.layout: accidental down word ' + word(r, c, 1, 0, L) + ' at row ' + r + ', col ' + c + '; fix: rebuild.'); } }
    }
    if (runs !== byEntry.size) errs.push(P + '.layout: ' + runs + ' runs of 2+ letters but ' + byEntry.size + ' entries; fix: rebuild.');
    const keys = [...grid.keys()], seen = new Set([keys[0]]), st = [keys[0]];
    while (st.length) {
      const [r, c] = st.pop().split(',').map(Number);
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (r + dr) + ',' + (c + dc); if (grid.has(k) && !seen.has(k)) { seen.add(k); st.push(k); } }
    }
    if (seen.size !== grid.size) errs.push(P + '.layout: the grid falls apart into separate pieces (' + seen.size + ' of ' + grid.size + ' letters connected); fix: rebuild.');
    if (want.length > 1) {
      const x = new Array(want.length).fill(0);
      for (const cell of grid.values()) if (cell.a >= 0 && cell.d >= 0) { x[cell.a]++; x[cell.d]++; }
      x.forEach((v, j) => { if (v < o.minCrossings) E(j, want[j] + ' has ' + v + ' crossing' + (v === 1 ? '' : 's') + ', needs ' + o.minCrossings + '; fix: rebuild or lower rules.minCrossings.'); });
    }
    let n = 0;
    const num = new Map();
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (has(r, c) && ((!has(r, c - 1) && has(r, c + 1)) || (!has(r - 1, c) && has(r + 1, c)))) num.set(r + ',' + c, ++n);
    }
    for (const [j, p] of byEntry) if (num.get(p.row + ',' + p.col) !== p.number) E(j, want[j] + ' is numbered ' + p.number + ' but standard numbering gives ' + num.get(p.row + ',' + p.col) + '; fix: renumber.');
    return errs;
  }
  // Bands (GF3 R6): friendly >= 2.0 crossings per entry and no unchecked run over 4; tough: a run of 6+ or < 1.6.
  function friendliness(lay) {
    const grid = new Map(), cellsOf = (p) => [...p.answer].map((_, i) => (p.dir === 'down' ? (p.row + i) + ',' + p.col : p.row + ',' + (p.col + i)));
    for (const p of lay.placements) for (const k of cellsOf(p)) grid.set(k, (grid.get(k) || 0) + 1);
    let checked = 0;
    for (const v of grid.values()) if (v > 1) checked++;
    const per = lay.placements.map((p) => {
      let x = 0, run = 0, longest = 0;
      for (const k of cellsOf(p)) { if (grid.get(k) > 1) { x++; run = 0; } else { run++; longest = Math.max(longest, run); } }
      return { x, longest, answer: p.answer };
    });
    const n = per.length, cpe = +(per.reduce((s, q) => s + q.x, 0) / n).toFixed(2), longest = Math.max(...per.map((q) => q.longest));
    const band = longest >= 6 || cpe < 1.6 ? 'tough' : cpe >= 2 && longest <= 4 ? 'friendly' : 'typical';
    const weak = per.slice().sort((a, z) => (z.longest - a.longest) || (a.x - z.x))[0];
    return { entries: n, crossingsPerEntry: cpe, minCrossings: Math.min(...per.map((q) => q.x)), checkedPct: Math.round(100 * checked / grid.size),
      longestUnchecked: longest, density: Math.round(100 * grid.size / (lay.cols * lay.rows)), band, word: band === 'friendly' ? '' : weak.answer };
  }
  function render(lay) {
    const g = Array.from({ length: lay.rows }, () => Array(lay.cols).fill('.'));
    for (const p of lay.placements) for (let i = 0; i < p.answer.length; i++) { if (p.dir === 'down') g[p.row + i][p.col] = p.answer[i]; else g[p.row][p.col + i] = p.answer[i]; }
    return g.map((r) => r.join(' ')).join('\n');
  }
  const digest = (lay) => hex8(hash32(JSON.stringify([lay.cols, lay.rows, lay.placements.map((p) => [p.entry, p.row, p.col, p.dir[0], p.number])])));
  // Compact layout text for CONFIG and saves: 'cn:g1/10x9/0.2a 2.0d ...' (row.col + a|d, in entry order).
  const packLayout = (lay) => lay.gen + '/' + lay.cols + 'x' + lay.rows + '/' + lay.placements.map((p) => p.row + '.' + p.col + p.dir[0]).join(' ');
  function unpackLayout(text, entries) {
    const m = /^(cn:g\d+)\/(\d{1,2})x(\d{1,2})\/((?:\d{1,2}\.\d{1,2}[ad] ?)+)$/.exec(String(text).trim());
    if (!m) return null;
    const answers = entries.map((e) => normAnswer(typeof e === 'string' ? e : e && e.answer).answer), cells = new Map();
    const placements = m[4].trim().split(' ').map((t, entry) => {
      const [, r, c, d] = /^(\d+)\.(\d+)([ad])$/.exec(t), row = +r, col = +c, dir = d === 'a' ? 'across' : 'down', answer = answers[entry] || '';
      for (let i = 0; i < answer.length; i++) cells.set(dir === 'down' ? (row + i) + ',' + col : row + ',' + (col + i), 1);
      return { entry, answer, row, col, dir, number: 0 };
    });
    const nums = numberGrid(cells, +m[2], +m[3]);
    for (const p of placements) p.number = nums.get(p.row + ',' + p.col) || 0;
    return { gen: m[1], seed: '', cols: +m[2], rows: +m[3], placements };
  }

  // ---------------------------------------------------------------- solving model
  // Cells are i = r * cols + c. Clue order: across by number, then down by number. model.sol has '.' for blocks.
  function model(lay, entries) {
    const cols = lay.cols, rows = lay.rows, n = cols * rows, sol = Array(n).fill('.');
    const acr = new Array(n).fill(-1), dwn = new Array(n).fill(-1), num = new Array(n).fill(0);
    const list = lay.placements.map((p) => {
      const step = p.dir === 'across' ? 1 : cols, e = entries[p.entry];
      return { j: p.entry, num: p.number, dir: p.dir, answer: p.answer, clue: e && typeof e === 'object' ? String(e.clue || '') : '', len: p.answer.length,
        cells: [...p.answer].map((_, q) => p.row * cols + p.col + q * step) };
    }).sort((a, z) => (a.dir === z.dir ? a.num - z.num : a.dir === 'across' ? -1 : 1));
    list.forEach((E, k) => {
      E.k = k; E.id = E.num + (E.dir === 'across' ? 'a' : 'd'); num[E.cells[0]] = E.num;
      E.cells.forEach((i, q) => { sol[i] = E.answer[q]; (E.dir === 'across' ? acr : dwn)[i] = k; });
    });
    const s = sol.join('');
    return { cols, rows, n, sol: s, acr, dwn, num, entries: list, cells: [...s].map((ch, i) => (ch === '.' ? -1 : i)).filter((i) => i >= 0) };
  }
  // State strings: fill ('.' empty) and mark ('.' none, x = checked wrong, c = checked right, r = revealed, g = given).
  // c, r and g are locked. assist: relaxed (first letters given, wrong letters may show live) | standard | expert
  // (no hints or reveals; Check only on a full grid).
  function start(m, opts = {}) {
    const assist = ['relaxed', 'standard', 'expert'].includes(opts.assist) ? opts.assist : 'standard';
    let fill = m.sol.replace(/[A-Z]/g, '.'), mark = fill;
    if (assist === 'relaxed') for (const E of m.entries) { const i = E.cells[0]; fill = put(fill, i, m.sol[i]); mark = put(mark, i, 'g'); }
    return { sol: m.sol, fill, mark, assist, checks: 0, reveals: 0, hints: 0, mistakes: 0, done: fill === m.sol };
  }
  const locked = (s, i) => s.mark[i] === 'c' || s.mark[i] === 'r' || s.mark[i] === 'g';
  const isSolved = (s) => !!s && s.fill === s.sol;
  const settle = (s, o) => { const t = Object.assign({}, s, o); t.done = t.fill === t.sol; return t; };
  // apply(state, action) -> new state | same state (no change) | null (not allowed). Never mutates. Actions:
  // {type:'letter', i, ch} {type:'clear', i} {type:'check'|'reveal'|'hint', cells?: [i...]} (no cells = whole grid).
  function apply(s, a) {
    if (!s || typeof s.sol !== 'string' || !a || typeof a !== 'object' || s.done) return null;
    const n = s.sol.length, cell = (i) => isInt(i) && i >= 0 && i < n && s.sol[i] !== '.';
    if (a.type === 'letter' || a.type === 'clear') {
      const ch = a.type === 'clear' ? '.' : typeof a.ch === 'string' ? a.ch.toUpperCase() : '';
      if (!cell(a.i) || !/^[A-Z.]$/.test(ch) || locked(s, a.i)) return null;
      if (s.fill[a.i] === ch && s.mark[a.i] === '.') return s;
      return settle(s, { fill: put(s.fill, a.i, ch), mark: put(s.mark, a.i, '.') });
    }
    if (a.type !== 'check' && a.type !== 'reveal' && a.type !== 'hint') return null;
    const cells = a.cells == null ? [...s.sol].map((ch, i) => (ch === '.' ? -1 : i)).filter((i) => i >= 0) : a.cells;
    if (!Array.isArray(cells) || !cells.every(cell)) return null;
    if (s.assist === 'expert' && (a.type !== 'check' || [...s.sol].some((ch, i) => ch !== '.' && s.fill[i] === '.'))) return null;
    let fill = s.fill, mark = s.mark, changed = 0, wrong = 0, shown = 0;
    for (const i of cells) {
      if (locked({ mark }, i)) continue;
      if (a.type === 'check') {
        if (fill[i] === '.') continue;
        const m = fill[i] === s.sol[i] ? 'c' : 'x';
        if (mark[i] !== m) { mark = put(mark, i, m); changed++; if (m === 'x') wrong++; }
      } else if (fill[i] === s.sol[i]) { mark = put(mark, i, 'c'); changed++; }
      else { fill = put(fill, i, s.sol[i]); mark = put(mark, i, 'r'); changed++; shown++; }
    }
    if (!changed) return s;
    const o = { fill, mark };
    if (a.type === 'check') { o.checks = s.checks + 1; o.mistakes = s.mistakes + wrong; }
    else if (a.type === 'reveal') o.reveals = s.reveals + Math.max(1, shown);
    else o.hints = s.hints + 1;
    return settle(s, o);
  }
  // No leak: visible progress counts letters FILLED, right or wrong alike. Nothing here counts right letters; right and
  // wrong show only after Check, Hint or Reveal (the marks) and at the solve (state.done).
  const progress = (m, s) => m.cells.reduce((t, i) => t + (s.fill[i] !== '.' ? 1 : 0), 0) / m.cells.length;
  const letters = (m, s) => ({ filled: m.cells.filter((i) => s.fill[i] !== '.').length, total: m.cells.length });
  const outcome = (s) => (!s.done ? 'playing' : s.reveals ? 'revealed' : s.hints ? 'hinted' : 'clean');
  // Story triggers this engine declares: start, unit (key = an answer; a word confirmed by Check, Hint or Reveal),
  // progress (letters filled: 0.25/0.5/0.75), mistake, hint, idle, solved, revealed. start and idle come from the page;
  // events() reports the rest between two states. Typing alone never fires unit, so a beat cannot leak a right word.
  const TRIGGERS = Object.freeze(['start', 'unit', 'progress', 'mistake', 'hint', 'idle', 'solved', 'revealed']);
  const units = (m) => m.entries.map((E) => E.answer);
  function events(m, a, b) {
    const out = [];
    if (!a || !b || a === b) return out;
    const sure = (s, E) => E.cells.every((i) => s.mark[i] === 'c' || s.mark[i] === 'r' || s.mark[i] === 'g');
    for (const E of m.entries) if (!sure(a, E) && sure(b, E)) out.push({ on: 'unit', key: E.answer });
    const pa = progress(m, a), pb = progress(m, b);
    for (const t of [0.25, 0.5, 0.75]) if (pa < t && pb >= t) out.push({ on: 'progress', key: String(t) });
    if (b.mistakes > a.mistakes) out.push({ on: 'mistake' });
    if (b.hints > a.hints) out.push({ on: 'hint' });
    if (b.done && !a.done) out.push({ on: b.reveals ? 'revealed' : 'solved' });
    return out;
  }

  // ---------------------------------------------------------------- cursor (outside the undo history)
  // view = { cur: cell, dir: 'across'|'down' }. input() turns an intent into an optional history action plus the next view,
  // so moving the cursor never adds an undo step. Intents: letter {ch}, backspace, delete, move {dr, dc}, toggle, tap {i},
  // clue {k}, next, prev, home, end, undo, redo. Conventions: typing fills and moves on, skipping filled cells and jumping to
  // the next unfinished word when one is complete; Backspace clears, or steps back and clears; tapping the selected cell
  // or Space turns the direction; an arrow across the current direction first turns, then moves.
  const other = (d) => (d === 'down' ? 'across' : 'down');
  function entryAt(m, v) {
    const k = v.dir === 'down' ? m.dwn[v.cur] : m.acr[v.cur];
    return k >= 0 ? k : v.dir === 'down' ? m.acr[v.cur] : m.dwn[v.cur];
  }
  const fixView = (m, cur, dir) => ({ cur, dir: (dir === 'down' ? m.dwn : m.acr)[cur] >= 0 ? dir : other(dir) });
  const firstEmpty = (m, s, k) => { const c = m.entries[k].cells, i = c.find((x) => s.fill[x] === '.'); return i == null ? c[0] : i; };
  function nextEntry(m, s, k, step, needEmpty) {
    const N = m.entries.length;
    for (let t = 1; t <= N; t++) { const q = (((k + step * t) % N) + N) % N; if (!needEmpty || m.entries[q].cells.some((i) => s.fill[i] === '.')) return q; }
    return needEmpty ? -1 : k;
  }
  function startView(m, s) {
    let k = nextEntry(m, s, -1, 1, true);
    if (k < 0) k = 0;
    return { cur: firstEmpty(m, s, k), dir: m.entries[k].dir };
  }
  function input(m, s, v, it, o = {}) {
    const skip = o.skipFilled !== false, jump = o.jumpOnComplete !== false, out = (action, view, extra) => Object.assign({ action: action || null, view }, extra);
    if (!v || !(m.sol[v.cur] >= 'A')) v = startView(m, s);
    const k = entryAt(m, v), E = m.entries[k], p = E.cells.indexOf(v.cur), t = it && it.type, toEntry = (q) => out(null, { cur: firstEmpty(m, s, q), dir: m.entries[q].dir });
    if (t === 'letter') {
      const ch = fold(it.ch || '');
      if (!/^[A-Z]$/.test(ch) || s.done) return out(null, v);
      const i = v.cur, act = locked(s, i) || (s.fill[i] === ch && s.mark[i] === '.') ? null : { type: 'letter', i, ch }, fill = act ? put(s.fill, i, ch) : s.fill;
      const wasFull = E.cells.every((c) => s.fill[c] !== '.');
      let nxt = -1;
      if (skip && !wasFull) {
        for (let q = p + 1; q < E.len && nxt < 0; q++) if (fill[E.cells[q]] === '.') nxt = E.cells[q];
        for (let q = 0; q < p && nxt < 0; q++) if (fill[E.cells[q]] === '.') nxt = E.cells[q];
        if (nxt < 0 && jump) { const q = nextEntry(m, { fill }, k, 1, true); if (q >= 0) return out(act, { cur: firstEmpty(m, { fill }, q), dir: m.entries[q].dir }); }
      }
      if (nxt < 0) nxt = E.cells[Math.min(p + 1, E.len - 1)];
      return out(act, { cur: nxt, dir: E.dir });
    }
    if (t === 'backspace') {
      if (s.fill[v.cur] !== '.' && !locked(s, v.cur)) return out({ type: 'clear', i: v.cur }, { cur: v.cur, dir: E.dir });
      if (p > 0) { const c = E.cells[p - 1]; return out(s.fill[c] !== '.' && !locked(s, c) ? { type: 'clear', i: c } : null, { cur: c, dir: E.dir }); }
      const Q = m.entries[nextEntry(m, s, k, -1, false)];
      return out(null, { cur: Q.cells[Q.len - 1], dir: Q.dir });
    }
    if (t === 'delete') return out(s.fill[v.cur] !== '.' && !locked(s, v.cur) ? { type: 'clear', i: v.cur } : null, v);
    if (t === 'move') {
      const dr = Math.sign(it.dr || 0), dc = Math.sign(it.dc || 0);
      if (!dr === !dc) return out(null, v);
      const axis = dr ? 'down' : 'across';
      if (E.dir !== axis && (axis === 'down' ? m.dwn : m.acr)[v.cur] >= 0) return out(null, { cur: v.cur, dir: axis });
      for (let r = (v.cur / m.cols) | 0, c = v.cur % m.cols; ;) {
        r += dr; c += dc;
        if (r < 0 || c < 0 || r >= m.rows || c >= m.cols) return out(null, { cur: v.cur, dir: E.dir });
        if (m.sol[r * m.cols + c] !== '.') return out(null, fixView(m, r * m.cols + c, axis));
      }
    }
    if (t === 'toggle') return out(null, fixView(m, v.cur, other(E.dir)));
    if (t === 'tap') {
      if (!(isInt(it.i) && m.sol[it.i] >= 'A')) return out(null, v);
      return out(null, it.i === v.cur ? fixView(m, v.cur, other(E.dir)) : fixView(m, it.i, E.dir));
    }
    if (t === 'clue') return m.entries[it.k] ? toEntry(it.k) : out(null, v);
    if (t === 'next' || t === 'prev') {
      let q = skip ? nextEntry(m, s, k, t === 'next' ? 1 : -1, true) : -1;
      if (q < 0) q = nextEntry(m, s, k, t === 'next' ? 1 : -1, false);
      return toEntry(q);
    }
    if (t === 'home') return out(null, { cur: E.cells[0], dir: E.dir });
    if (t === 'end') return out(null, { cur: E.cells[E.len - 1], dir: E.dir });
    if (t === 'undo' || t === 'redo') return out(null, v, { command: t });
    return out(null, v);
  }
  // Physical keys -> intents ({ key, shiftKey, ctrlKey, metaKey, altKey } as on a KeyboardEvent). null = let the page
  // handle it (Tab leaves the grid unless opts.tabMovesClue). Accented letters fold: é -> E.
  const KEYS = { Backspace: { type: 'backspace' }, Delete: { type: 'delete' }, ArrowUp: { type: 'move', dr: -1, dc: 0 }, ArrowDown: { type: 'move', dr: 1, dc: 0 },
    ArrowLeft: { type: 'move', dr: 0, dc: -1 }, ArrowRight: { type: 'move', dr: 0, dc: 1 }, Home: { type: 'home' }, End: { type: 'end' } };
  function keyIntent(ev, o = {}) {
    if (!ev || typeof ev.key !== 'string') return null;
    const key = ev.key, mod = ev.ctrlKey || ev.metaKey;
    if (mod && !ev.altKey) { const l = key.toLowerCase(); return l === 'z' ? { type: ev.shiftKey ? 'redo' : 'undo' } : l === 'y' ? { type: 'redo' } : null; }
    if (mod || ev.altKey) return null;
    if ([...key].length === 1) { const ch = fold(key); return /^[A-Z]$/.test(ch) ? { type: 'letter', ch } : key === ' ' ? { type: 'toggle' } : null; }
    if (key === 'Enter') return { type: ev.shiftKey ? 'prev' : 'next' };
    if (key === 'Tab') return o.tabMovesClue ? { type: ev.shiftKey ? 'prev' : 'next' } : null;
    return KEYS[key] ? Object.assign({}, KEYS[key]) : null;
  }
  // On-screen keyboard (the page draws A-Z plus these keys; the grid itself has no text field, so no phone keyboard opens).
  function softKey(name) {
    if (/^[A-Za-z]$/.test(name)) return { type: 'letter', ch: name.toUpperCase() };
    const t = { back: 'backspace', turn: 'toggle', next: 'next', prev: 'prev' }[name];
    return t ? { type: t } : null;
  }
  // A page that opens the phone's own keyboard (a hidden text field) passes each beforeinput event's inputType and data.
  function textIntents(inputType, data) {
    if (inputType === 'deleteContentBackward') return [{ type: 'backspace' }];
    if (inputType === 'deleteContentForward') return [{ type: 'delete' }];
    if (inputType === 'insertLineBreak' || inputType === 'insertParagraph') return [{ type: 'next' }]; // the keyboard's Go / Enter key
    if (!/^insert/.test(String(inputType)) || typeof data !== 'string') return [];
    return [...fold(data.slice(0, 64))].filter((ch) => /^[A-Z]$/.test(ch)).map((ch) => ({ type: 'letter', ch }));
  }
  // Cells for Check / Reveal of the letter, word or grid at the cursor: apply(state, { type: 'check', cells: scope(...) }).
  const scope = (m, v, what) => (what === 'grid' ? m.cells.slice() : what === 'word' ? m.entries[entryAt(m, v)].cells.slice() : [v.cur]);
  // Hint ladder for the word at the cursor: wrong letters first route to Check; then one letter (a crossing cell first),
  // then the whole word. -> { kind: 'check'|'fix'|'letter'|'word', k, cells, n? } | null. hintAction(h) gives the history
  // action; a 'check' hint's action IS the check of that word (text.hints.check says the letters are marked).
  function hint(m, s, v) {
    if (!s || s.done || s.assist === 'expert') return null;
    const cur = v && m.sol[v.cur] >= 'A' ? entryAt(m, v) : 0, wrong = m.cells.filter((i) => s.fill[i] !== '.' && s.fill[i] !== s.sol[i]);
    if (wrong.length) {
      const fresh = wrong.filter((i) => s.mark[i] !== 'x'), mine = fresh.find((i) => m.entries[cur].cells.includes(i));
      if (!fresh.length) return { kind: 'fix', k: m.acr[wrong[0]] >= 0 ? m.acr[wrong[0]] : m.dwn[wrong[0]], cells: wrong };
      const i = mine == null ? fresh[0] : mine, k = mine != null ? cur : m.acr[i] >= 0 ? m.acr[i] : m.dwn[i], cells = m.entries[k].cells.slice();
      return { kind: 'check', k, cells, n: cells.filter((c) => fresh.includes(c)).length }; // n: the marks this check adds, never a grid count
    }
    let k = cur;
    if (m.entries[k].cells.every((i) => s.fill[i] !== '.')) k = nextEntry(m, s, k, 1, true);
    if (k < 0) return null;
    const E = m.entries[k], empty = E.cells.filter((i) => s.fill[i] === '.');
    if (!E.cells.some((i) => s.mark[i] === 'r')) {
      const cross = empty.find((i) => (E.dir === 'across' ? m.dwn : m.acr)[i] >= 0);
      return { kind: 'letter', k, cells: [cross == null ? empty[0] : cross] };
    }
    return { kind: 'word', k, cells: empty };
  }
  const hintAction = (h) => (!h ? null : h.kind === 'check' ? { type: 'check', cells: h.cells } : h.kind === 'fix' ? null : { type: 'hint', cells: h.cells });

  // ---------------------------------------------------------------- weekly house crossing
  // Week w (Monday to Sunday, local date keys) since rules.firstWeek shows puzzle w; before it, puzzle 0. After the list
  // runs out, seeded cycles repeat it with no repeat within count/2 weeks of a cycle boundary (marked repeat: true).
  function weekly(rng, count, key, firstWeek) {
    const D = rng.daily, d = D.number(key), f = D.number(firstWeek), mon = (x) => x - ((((x + 3) % 7) + 7) % 7);
    const w = Math.floor((mon(d) - mon(f)) / 7), base = { week: Math.max(0, w) + 1, monday: D.fromNumber(Math.max(mon(d), mon(f))) };
    if (w < count) return Object.assign(base, { index: Math.max(0, w), repeat: false });
    const x = w - count, cyc = Math.floor(x / count), g = Math.floor(count / 2);
    let prev = [...Array(count).keys()], p = null; // the runway counts as the cycle before the first
    for (let c = 0; c <= cyc; c++) {
      p = mk(rng, 'cn:g1:week:' + c).shuffle([...Array(count).keys()]);
      if (g > 0) {
        const tail = new Set(prev.slice(count - g));
        for (let i = 0; i < g; i++) if (tail.has(p[i])) for (let j = g; j < count; j++) if (!tail.has(p[j])) { const t = p[i]; p[i] = p[j]; p[j] = t; break; }
      }
      prev = p;
    }
    return Object.assign(base, { index: p[x % count], repeat: true });
  }

  // ---------------------------------------------------------------- visitor text: clean, lint, sanitize
  // Removed: C0/C1 controls, soft hyphen, bidi embeddings, overrides and isolates (U+202A-202E, U+2066-2069), zero-width
  // space, word joiners, BOM, interlinear annotations, tag characters and invisible fillers. Kept: ZWJ/ZWNJ and LRM/RLM.
  const BAD = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u00ad\u115f\u1160\u180e\u200b\u202a-\u202e\u2060-\u2064\u2066-\u206f\u3164\ufeff\uffa0\ufff9-\ufffb]|\udb40[\udc00-\udc7f]/g;
  const LINK = /\b[a-z][a-z0-9+.-]*:\/\/\S+|\bwww\.\S+|\b[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:com|net|org|io|co|uk|us|me|ly|app|xyz|info|biz|gg|tv|link|click|site|online|shop|ru|cn|top|dev|ai)\b(?:\/\S*)?/i;
  const EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i, PHONE = /(?:\+?\d[\d ()-]{7,}\d)/;
  function clean(v, multi) {
    if (v == null) return '';
    const lines = String(v).normalize('NFC').replace(/\r\n?|[\u0085\u2028\u2029]/g, '\n').replace(/\t/g, ' ').replace(BAD, '')
      .replace(/</g, '\u2039').replace(/>/g, '\u203a').split('\n').map((l) => l.replace(/[ \u00a0\u2000-\u200a\u202f\u205f\u3000]+/g, ' ').trim());
    return multi ? lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() : lines.join(' ').replace(/ +/g, ' ').trim();
  }
  const INFL = ['S', 'ES', 'D', 'ED', 'ING', 'ER', 'ERS', 'LY'];
  // -> [[code, level, params]]: clueEmpty, clueLong (error), clueBar (warn), giveaway (error), root (warn), other (warn).
  function lintClue(ans, clue, others, bar) {
    if (!clue) return [['clueEmpty', 'error', {}]];
    const out = [], n = glen(clue), words = fold(clue).split(/[^A-Z]+/).filter(Boolean);
    if (n > CAPS.clue) out.push(['clueLong', 'error', { n, max: CAPS.clue }]);
    else if (n > bar) out.push(['clueBar', 'warn', { n, max: bar }]);
    let give = false;
    for (let a = 0; a < words.length && !give; a++) {
      if (words[a].startsWith(ans) && (words[a] === ans || INFL.includes(words[a].slice(ans.length)))) give = true;
      for (let b = a, s = ''; b < words.length && s.length < ans.length && !give; b++) { s += words[b]; if (b > a && s === ans) give = true; }
    }
    if (give) out.push(['giveaway', 'error', {}]);
    else if (ans.length >= 4) {
      const stem = ans.slice(0, Math.max(4, ans.length - 3));
      if (words.some((w) => w.length >= 4 && (w.startsWith(stem) || ans.startsWith(w.slice(0, Math.max(4, w.length - 3)))))) out.push(['root', 'warn', {}]);
    }
    const o = others.find((x) => x !== ans && x.length >= 3 && words.includes(x));
    if (o) out.push(['other', 'warn', { other: o }]);
    return out;
  }
  const LINT = { clueEmpty: ['empty', 'write a clue.'], clueLong: ['{n} characters', 'keep it to {max}.'],
    clueBar: ['{n} characters, more than the clue bar shows ({max})', 'cut it to {max}.'], giveaway: ['contains the answer {word}', 'clue it without the word itself.'],
    root: ['shares a root with {word}', 'use a different word.'], other: ['names another answer, {other}', 'clue it without {other}.'] };
  // Clue lint for a list: -> [{ code, level, j, path, params, message }].
  function lint(entries, opts = {}) {
    const P = opts.path || 'CONFIG.puzzles[0]', bar = opts.clueBar || CAPS.clueBar, list = Array.isArray(entries) ? entries : [];
    const answers = list.map((e) => normAnswer(e && e.answer).answer), out = [];
    list.forEach((e, j) => {
      for (const [code, level, p] of lintClue(answers[j], clean(e && e.clue), answers, bar)) {
        const params = Object.assign({ word: answers[j] }, p), path = P + '.entries[' + j + '].clue', [pr, fx] = LINT[code];
        out.push({ code, level, j, path, params, message: path + ': ' + say(pr, params) + '; fix: ' + say(fx, params) });
      }
    });
    return out;
  }
  // Gift fields from a maker form or a decoded code. Never cuts text: anything over a cap is a named error.
  // opts: { mode: 'make'|'decode', maxLen (13), clueBar (46), blocklist: [words] }. -> { ok, gift, errors, warnings }
  function sanitizeGift(g, o = {}) {
    const P = o.path || 'gift', errors = [], warnings = [], bar = o.clueBar || CAPS.clueBar, maxLen = Math.min(CAPS.maxLen, o.maxLen || 13);
    const bad = (code, path, j, word, problem, fix, params) => errors.push(err(code, P + path, j, word, problem, fix, params));
    if (!isObj(g)) return { ok: false, gift: null, errors: [err('shape', P, null, '', 'not a gift', 'give { message, entries: [ { answer, clue } ] }.')], warnings };
    const out = { title: clean(g.title), to: clean(g.to), from: clean(g.from), message: clean(g.message, true), entries: [] };
    for (const f of ['title', 'to', 'from', 'message']) {
      const n = glen(out[f]);
      if (n > CAPS[f]) bad(f + 'Long', '.' + f, null, '', n + ' characters', 'cut it to ' + CAPS[f] + '.', { n, max: CAPS[f] });
    }
    if (!out.message) bad('messageEmpty', '.message', null, '', 'empty', 'write a message for the end.');
    if (out.message.split('\n').length > CAPS.lines) bad('lines', '.message', null, '', out.message.split('\n').length + ' lines', 'use ' + CAPS.lines + ' or fewer.', { max: CAPS.lines });
    const list = Array.isArray(g.entries) ? g.entries : [];
    if (list.length < CAPS.minEntries || list.length > CAPS.maxEntries) {
      bad('count', '.entries', null, '', list.length + ' entries', 'use ' + CAPS.minEntries + ' to ' + CAPS.maxEntries + '.', { n: list.length, min: CAPS.minEntries, max: CAPS.maxEntries });
    }
    const seen = new Map(), use = list.slice(0, CAPS.maxEntries), answers = use.map((e) => normAnswer(clean(isObj(e) ? e.answer : '')).answer);
    use.forEach((e, j) => {
      const raw = clean(isObj(e) ? e.answer : ''), r = normAnswer(raw), a = r.answer, clue = clean(isObj(e) ? e.clue : ''), at = '.entries[' + j + '].answer';
      out.entries.push({ answer: a, clue });
      if (r.error) { const x = answerError(r.error, P + at, j, raw, a); errors.push(x); return; }
      if (a.length > maxLen) bad('long', at, j, a, a + ' has ' + a.length + ' letters', 'use ' + maxLen + ' letters or fewer.', { n: a.length, max: maxLen });
      else if (seen.has(a)) bad('repeat', at, j, a, a + ' repeats entries[' + seen.get(a) + ']', 'remove one or change it.');
      seen.set(a, j);
      for (const [code, level, p] of lintClue(a, clue, answers, bar)) {
        const params = Object.assign({ word: a }, p), [pr, fx] = LINT[code];
        (level === 'error' ? errors : warnings).push(err(code, P + '.entries[' + j + '].clue', j, a, say(pr, params), say(fx, params), params));
      }
    });
    const block = new Set((Array.isArray(o.blocklist) ? o.blocklist : []).map((w) => fold(w).replace(/[^A-Z]/g, '')).filter(Boolean));
    const fields = [['title', out.title], ['to', out.to], ['from', out.from], ['message', out.message]].concat(out.entries.map((e, j) => ['entries[' + j + '].clue', e.clue]));
    for (const [f, text] of fields) {
      const link = LINK.exec(text);
      if (link) bad('link', '.' + f, null, '', 'has a web address (' + link[0] + ')', 'remove it; gifts carry no links.', { link: link[0] });
      if (block.size && fold(text).split(/[^A-Z]+/).some((w) => block.has(w))) bad('blocked', '.' + f, null, '', 'has a word this page does not allow', 'change the wording.');
      if (o.mode !== 'decode' && (EMAIL.test(text) || PHONE.test(text))) warnings.push(err('pii', P + '.' + f, null, '', 'looks like contact details', 'anyone with the code can read it; remove it unless you mean to share it.'));
    }
    if (block.size) for (const a of answers) if (block.has(a)) bad('blocked', '.entries', null, '', 'has a word this page does not allow', 'change the wording.');
    return { ok: !errors.length, gift: out, errors, warnings };
  }

  // ---------------------------------------------------------------- gift codes
  // 'CN1-' + Crockford base32: 3 length symbols + 1 check symbol, the body, then a 5-symbol CRC-24 (OpenPGP polynomial)
  // over everything before it. CRC-24 catches every burst of up to 24 bits, so any one mistyped character (5 bits) and any
  // swap of two neighbours (10 bits) is caught. Body bits: version 3, generator 3, flags 3 (title, to, from), entries 5,
  // cols-1 4, rows-1 4; per entry: length-3 4, letters 5 each, row 4, col 4, down 1; then title?, to?, from?, message,
  // clues as static canonical Huffman text (lower case, SHIFT for capitals, ESC + 16 or 21 bits for other characters).
  // The code carries the solved layout, so a later generator can never change a gift. Decoding trusts nothing: every
  // field is re-cleaned, capped and checked, and the layout re-validated (rebuilt with cn:g1 if it fails).
  const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const HCH = ' etaoinshrdlucmwfgypbvkjxqz.,\'\u2019-?!:;()"\u201c\u201d\u2014\u2013\u2026&/\n0123456789\u00e9\u00e1\u00ed\u00f3\u00fa\u00f1\u00fc\u00f6\u00e4\u00e7\u00e8\u00e0';
  const HW = [250, 250, 15, 25, 1700, 950, 680, 620, 580, 520, 520, 500, 450, 450, 330, 310, 220, 210, 190, 180, 170, 160, 150, 140, 120, 80, 70, 12, 12, 8, 6,
    80, 80, 15, 30, 20, 15, 8, 8, 6, 5, 5, 8, 6, 6, 8, 4, 4, 4, 4, 15, 20, 20, 15, 10, 10, 10, 10, 10, 10, 10, 6, 4, 3, 3, 3, 4, 3, 3, 3, 3, 3, 3];
  const HUF = (function () {
    const n = HW.length, len = new Array(n).fill(0);
    let q = HW.map((w, s) => ({ w, id: s, kids: [s] })), id = n;
    while (q.length > 1) {
      q.sort((a, z) => a.w - z.w || a.id - z.id);
      const a = q.shift(), z = q.shift();
      for (const s of a.kids.concat(z.kids)) len[s]++;
      q.push({ w: a.w + z.w, id: id++, kids: a.kids.concat(z.kids) });
    }
    const order = HW.map((_, s) => s).sort((a, z) => len[a] - len[z] || a - z), code = new Array(n), cnt = new Array(32).fill(0);
    let c = 0;
    order.forEach((s, k) => { if (k) c = (c + 1) << (len[s] - len[order[k - 1]]); code[s] = c; cnt[len[s]]++; });
    return { len, code, order, cnt, max: Math.max(...len), ix: new Map([...HCH].map((ch, i) => [ch, i + 4])) };
  })();
  function crc24(vals) {
    let c = 0xb704ce;
    for (const v of vals) for (let b = 4; b >= 0; b--) { const bit = ((v >> b) & 1) ^ ((c >> 23) & 1); c = (c << 1) & 0xffffff; if (bit) c ^= 0x864cfb; }
    return [20, 15, 10, 5, 0].map((sh) => (c >> sh) & 31);
  }
  function writer() {
    const bits = [], w = { bits, put(v, n) { for (let b = n - 1; b >= 0; b--) bits.push((v >>> b) & 1); }, sym(s) { w.put(HUF.code[s], HUF.len[s]); } };
    w.str = (s) => {
      for (const ch of s) {
        let k = HUF.ix.get(ch);
        if (k == null) { const lo = ch.toLowerCase(); if (lo !== ch && lo.toUpperCase() === ch && HUF.ix.has(lo)) { w.sym(1); k = HUF.ix.get(lo); } }
        if (k != null) w.sym(k);
        else { const cp = ch.codePointAt(0); if (cp < 0x10000) { w.sym(2); w.put(cp, 16); } else { w.sym(3); w.put(cp, 21); } }
      }
      w.sym(0);
    };
    return w;
  }
  function reader(bits) {
    let at = 0;
    const r = {
      get(n) { if (at + n > bits.length) throw new Error('short'); let v = 0; for (let i = 0; i < n; i++) v = v * 2 + bits[at++]; return v; },
      sym() {
        let code = 0, first = 0, idx = 0;
        for (let L = 1; L <= HUF.max; L++) { code |= r.get(1); const cnt = HUF.cnt[L]; if (code - first < cnt) return HUF.order[idx + code - first]; idx += cnt; first = (first + cnt) << 1; code <<= 1; }
        throw new Error('symbol');
      },
      str() {
        let s = '';
        for (let n = 0; ; n++) {
          const k = r.sym();
          if (k === 0) return s;
          if (n >= 2000) throw new Error('text');
          if (k === 1) { const k2 = r.sym(); if (k2 < 4) throw new Error('shift'); s += HCH[k2 - 4].toUpperCase(); }
          else if (k === 2 || k === 3) { const cp = r.get(k === 2 ? 16 : 21); if (cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) throw new Error('char'); s += String.fromCodePoint(cp); }
          else s += HCH[k - 4];
        }
      },
      rest: () => bits.slice(at),
    };
    return r;
  }
  // Test and tooling use: packs fields and a layout as they are, with no checks. Pages call encodeGift.
  function encodeRaw(g, lay) {
    const w = writer(), byEntry = [];
    w.put(1, 3); w.put(1, 3); w.put((g.title ? 4 : 0) | (g.to ? 2 : 0) | (g.from ? 1 : 0), 3);
    w.put(g.entries.length, 5); w.put(lay.cols - 1, 4); w.put(lay.rows - 1, 4);
    for (const p of lay.placements) byEntry[p.entry] = p;
    g.entries.forEach((e, j) => {
      const p = byEntry[j], a = e.answer;
      w.put(a.length - 3, 4); for (const ch of a) w.put(ch.charCodeAt(0) - 65, 5);
      w.put(p.row, 4); w.put(p.col, 4); w.put(p.dir === 'down' ? 1 : 0, 1);
    });
    for (const s of [g.title, g.to, g.from]) if (s) w.str(s);
    w.str(g.message); for (const e of g.entries) w.str(e.clue);
    while (w.bits.length % 5) w.bits.push(0);
    const body = [];
    for (let i = 0; i < w.bits.length; i += 5) body.push(w.bits.slice(i, i + 5).reduce((v, b) => v * 2 + b, 0));
    const L = body.length, head = [(L >> 10) & 31, (L >> 5) & 31, L & 31];
    head.push((head[0] + 3 * head[1] + 5 * head[2]) % 32);
    const all = head.concat(body);
    return 'CN1-' + all.concat(crc24(all)).map((v) => B32[v]).join('');
  }
  // -> { ok, code, layout, warnings } | { ok: false, errors }. Builds the layout when the gift has none.
  function encodeGift(rng, g, o = {}) {
    const s = sanitizeGift(g, Object.assign({}, o, { mode: 'make' }));
    if (!s.ok) return { ok: false, errors: s.errors, warnings: s.warnings };
    let lay = g.layout;
    if (lay && validateLayout(lay, s.gift.entries, { maxCols: 15, maxRows: 15, path: 'gift' }).length) lay = null;
    if (!lay) {
      lay = build(rng, s.gift.entries, { path: 'gift', maxLane: o.maxLane || 'zoom', phoneGrid: o.phoneGrid, layoutSeed: o.layoutSeed || 1 });
      if (!lay.ok) return { ok: false, errors: lay.errors, warnings: s.warnings };
    }
    const code = encodeRaw(s.gift, lay);
    if (code.length > CAPS.body + 13) return { ok: false, errors: [err('tooLong', 'gift', null, '', 'the code would be ' + code.length + ' characters', 'shorten the message or some clues.', { n: code.length })], warnings: s.warnings };
    return { ok: true, code, layout: lay, warnings: s.warnings };
  }
  // -> { ok: true, gift, layout, rebuilt } | { ok: false, reason, detail }.
  // reason: empty | notCode | tooLong | incomplete | typo | newer | invalid | blocked | layout (CONFIG.text.gift words them).
  function decodeGift(rng, text, o = {}) {
    const fail = (reason, detail) => ({ ok: false, reason, detail: detail || '' });
    if (typeof text !== 'string' || !text.trim()) return fail('empty');
    if (text.length > CAPS.input) return fail('tooLong', text.length + ' characters');
    text = text.normalize('NFKC'); // full-width letters from a phone keyboard read as plain ones
    const m = /CN(\d{1,3})[-\u2010-\u2015]/i.exec(text);
    if (!m) return fail('notCode');
    if (m[1] !== '1') return fail(+m[1] > 1 ? 'newer' : 'notCode');
    const vals = [];
    for (const ch of text.slice(m.index + m[0].length)) { // skip spaces, line breaks, dashes, email quote marks (> ), soft
      if (/[\s\-\u2010-\u2015>\u00ad\u200b-\u200d\u2060\ufeff]/.test(ch)) continue; // hyphens and zero-width characters
      if (vals.length > CAPS.body + 9) break;
      const v = /^[0-9a-z]$/i.test(ch) ? B32.indexOf(ch.toUpperCase().replace('O', '0').replace(/[IL]/, '1')) : -1;
      if (v < 0) break;
      vals.push(v);
    }
    if (vals.length < 4) return fail('incomplete');
    if ((vals[0] + 3 * vals[1] + 5 * vals[2]) % 32 !== vals[3]) return fail('typo', 'header');
    const L = vals[0] * 1024 + vals[1] * 32 + vals[2];
    if (L > CAPS.body) return fail('tooLong', L + ' symbols');
    if (vals.length < L + 9) return fail('incomplete', vals.length + ' of ' + (L + 9) + ' symbols');
    if (crc24(vals.slice(0, L + 4)).join() !== vals.slice(L + 4, L + 9).join()) return fail('typo', 'checksum');
    const bits = [];
    for (const v of vals.slice(4, L + 4)) for (let b = 4; b >= 0; b--) bits.push((v >> b) & 1);
    let g, lay;
    try {
      const r = reader(bits);
      if (r.get(3) !== 1 || r.get(3) !== 1) throw new Error('newer');
      const fl = r.get(3), n = r.get(5), cols = r.get(4) + 1, rows = r.get(4) + 1, cells = new Map();
      if (n < CAPS.minEntries || n > CAPS.maxEntries) throw new Error('entries');
      const ents = [], placements = [];
      for (let j = 0; j < n; j++) {
        const len = r.get(4) + 3;
        if (len > CAPS.maxLen) throw new Error('length');
        let a = '';
        for (let q = 0; q < len; q++) { const v = r.get(5); if (v > 25) throw new Error('letter'); a += String.fromCharCode(65 + v); }
        const row = r.get(4), col = r.get(4), dir = r.get(1) ? 'down' : 'across';
        for (let q = 0; q < len; q++) cells.set(dir === 'down' ? (row + q) + ',' + col : row + ',' + (col + q), 1);
        ents.push({ answer: a, clue: '' }); placements.push({ entry: j, answer: a, row, col, dir, number: 0 });
      }
      g = { title: fl & 4 ? r.str() : '', to: fl & 2 ? r.str() : '', from: fl & 1 ? r.str() : '', message: r.str(), entries: ents };
      for (const e of ents) e.clue = r.str();
      const rest = r.rest();
      if (rest.length >= 5 || rest.some((b) => b)) throw new Error('padding');
      const nums = numberGrid(cells, cols, rows);
      for (const p of placements) p.number = nums.get(p.row + ',' + p.col) || 0;
      lay = { gen: GEN, seed: '', cols, rows, placements };
    } catch (e) { return fail(e.message === 'newer' ? 'newer' : 'invalid', e.message); }
    const s = sanitizeGift(g, { mode: 'decode', maxLen: CAPS.maxLen, blocklist: o.blocklist, clueBar: CAPS.clue });
    if (!s.ok) return fail(s.errors.some((e) => e.code === 'blocked') ? 'blocked' : 'invalid', s.errors[0].message);
    let rebuilt = false;
    if (validateLayout(lay, s.gift.entries, { maxCols: 15, maxRows: 15, path: 'gift' }).length) {
      const b = build(rng, s.gift.entries, { path: 'gift', maxLane: 'large' });
      if (!b.ok) return fail('layout', b.errors[0].message);
      lay = b; rebuilt = true;
    }
    return { ok: true, gift: s.gift, layout: lay, rebuilt };
  }

  // ---------------------------------------------------------------- CONFIG
  const RESERVED = new Set(['settings', 'sidebar', 'customize', 'upgrade', 'downloads', 'comment']); // reserved hash names
  const memo = new WeakMap();
  const PZR = () => (typeof globalThis === 'object' && globalThis.PZ && globalThis.PZ.rng) || null;
  // Layout for CONFIG.puzzles[i] (cached per puzzle object): a stored `layout` if valid, else built from the entries.
  function prepare(rng, cfg, i) {
    const puz = cfg.puzzles[i], rules = cfg.rules || {};
    if (!puz) return { ok: false, errors: [err('missing', 'CONFIG.puzzles[' + i + ']', null, '', 'no such puzzle', 'pick 0 to ' + (cfg.puzzles.length - 1) + '.')] };
    let r = memo.get(puz);
    if (r) return r;
    const P = 'CONFIG.puzzles[' + i + ']', lanes = lanesFor(rules.phoneGrid), top = lanes[Math.max(0, lanes.findIndex((l) => l.id === (rules.maxLane || 'zoom')))];
    if (puz.layout) {
      const lay = unpackLayout(puz.layout, puz.entries), bad = lay ? validateLayout(lay, puz.entries, { path: P, maxCols: top.maxCols, maxRows: top.maxRows }) : ['unreadable'];
      r = bad.length ? { ok: false, errors: [err('layout', P + '.layout', null, '', 'does not match the entries (' + bad[0].replace(/^.*?: /, '') + ')', 'delete the layout line; the page builds a new one.')] }
        : Object.assign(lay, { ok: true, seed: 'stored' });
    } else r = build(rng, puz.entries, { path: P, layoutSeed: puz.layoutSeed || 1, maxLane: rules.maxLane, phoneGrid: rules.phoneGrid });
    if (r.ok) r.model = model(r, puz.entries);
    memo.set(puz, r);
    return r;
  }
  const where = (root, test) => { for (let i = 0; i < root.puzzles.length; i++) { const j = test(root.puzzles[i]); if (j >= 0) return [i, j]; } return [-1, -1]; };
  const words = (s) => (String(s).match(/\S+/g) || []).length;
  function entryCheck(e, root) {
    const R = PZR(), [i, j] = where(root, (p) => (Array.isArray(p.entries) ? p.entries.indexOf(e) : -1));
    if (!R || i < 0) return;
    const r = prepare(R, root, i), x = r.ok ? null : r.errors.find((y) => y.j === j);
    if (x) return 'answer: ' + x.problem + '; fix: ' + x.fix;
    const l = lint(root.puzzles[i].entries, { clueBar: CAPS.clue }).find((y) => y.j === j && y.level === 'error');
    if (l) return 'clue: ' + l.message.replace(/^.*?: /, '');
  }
  function listCheck(list, root) {
    const R = PZR(), [i] = where(root, (p) => (p.entries === list ? 0 : -1));
    if (!R || i < 0) return;
    const r = prepare(R, root, i), x = r.ok ? null : r.errors.find((y) => y.j == null);
    if (x) return 'list: ' + x.problem + '; fix: ' + x.fix;
  }
  function beatCheck(b, root) {
    const [i] = where(root, (p) => (Array.isArray(p.beats) ? p.beats.indexOf(b) : -1));
    if (i < 0) return;
    const p = root.puzzles[i], cast = ((root.story || {}).cast || []).map((c) => c.id), card = ['start', 'solved', 'revealed'].includes(b.on);
    if (b.on === 'unit') {
      const answers = p.entries.map((e) => normAnswer(e.answer).answer);
      if (!answers.includes(normAnswer(b.key || '').answer)) return 'key ' + JSON.stringify(b.key || '') + ' is not an answer of this puzzle; fix: use one of ' + answers.join(', ') + '.';
    }
    if (b.on === 'progress' && !['0.25', '0.5', '0.75'].includes(String(b.key))) return 'key must be "0.25", "0.5" or "0.75".';
    if (b.who && !cast.includes(b.who)) return 'who ' + JSON.stringify(b.who) + ' is not in story.cast; fix: use one of ' + (cast.join(', ') || 'no one yet') + '.';
    if (card && words(b.text) > 60) return 'text is ' + words(b.text) + ' words; the limit is 60; fix: cut ' + (words(b.text) - 60) + ' words.';
    if (!card && glen(b.text) > 90) return 'text is ' + glen(b.text) + ' characters; an inline note holds 90; fix: cut it.';
    if (LINK.test(b.text)) return 'text has a web address; fix: remove it.';
  }
  const ruleStr = (max, x) => Object.assign({ type: 'string', required: true, min: 1, max }, x);
  function textGroup(keys) {
    const props = {};
    for (const k of keys.split(' ')) {
      const [name, ...need] = k.split(':'), r = ruleStr(300);
      if (need.length) r.check = (v) => { const miss = need.filter((p) => !v.includes('{' + p + '}')); return miss.length ? 'must keep ' + miss.map((p) => '{' + p + '}').join(' and ') + '.' : undefined; };
      props[name] = r;
    }
    return props;
  }
  // Colours as PZ.theme reads them (core 0.2): '#rgb', '#rrggbb', 'oklch(L C h)' (L 0-1 or a percentage) or [L, C, h].
  const INPUTS = ['band', 'tile', 'ink', 'fill', 'glow'], LIKE = 'a colour like "#3a7bd5", "oklch(0.6 0.15 250)" or [0.6, 0.15, 250]';
  const COL = /^(#([\da-f]{3}){1,2}|oklch\(\s*([01]|0?\.\d+|1\.0+|\d{1,3}(\.\d+)?%)\s+[\d.]+\s+[\d.]+(deg)?\s*\))$/i;
  const colourBad = (x) => !(Array.isArray(x) ? x.length === 3 && x.every(Number.isFinite) : COL.test(x));
  const colour = { type: 'any', check: (x) => (colourBad(x) ? 'must be ' + LIKE + '. It is ' + JSON.stringify(x) + '.' : undefined) };
  const colours = { type: 'object', default: {}, check(v) { // one mode: the five inputs or PZ.theme.TOKENS names
    for (const [k, x] of Object.entries(v)) {
      const name = k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()).replace(/(\D)(\d)/, '$1-$2'), T = typeof globalThis === 'object' && globalThis.PZ && globalThis.PZ.theme;
      if (!INPUTS.includes(k) && T && T.TOKENS && !T.TOKENS.includes(name)) return 'has "' + k + '", which is not a colour name this page uses (' + INPUTS.join(', ') + ' or PZ.theme.TOKENS).';
      if (colourBad(x)) return 'has ' + k + ': ' + JSON.stringify(x) + '. Each colour must be ' + LIKE + '.';
    }
  } };
  const TEXT = textGroup('title board across down clueTag:num:dir repeat solved solvedHelp counter:letters:max');
  TEXT.help = { type: 'array', required: true, min: 1, max: 8, items: ruleStr(400) };
  Object.assign(TEXT, {
    hints: { type: 'object', required: true, props: textGroup('check:clue fix:n letter:clue word:clue none') },
    bands: { type: 'object', required: true, props: textGroup('friendly typical tough:word') },
    maker: { type: 'object', required: true, props: textGroup('missing:n lost:word:chars digit:word symbol:word:chars short:word long:word:max repeat:word count:min:max ' +
      'island:word group:words budget:letters:max:over stuck:word nofit:word crossings clueEmpty:word clueLong:word:max clueBar:word:max giveaway:word root:word ' +
      'other:word:other link:link messageEmpty messageLong:max titleLong:max toLong:max fromLong:max lines:max blocked pii tooLong shape list layout') },
    gift: { type: 'object', required: true, props: textGroup('empty notCode tooLong incomplete typo newer invalid blocked layout from:name') },
    page: { type: 'object', required: true, props: textGroup('wrap:from:title wrapUrl:from:title:url copied:to copyFailed held full checkBad:n checkBad1 ' +
      'checkGood howItWorks goal inline:name make open journal journalCount:n:total') },
    ui: { type: 'object', required: true, props: Object.assign(textGroup('kicker:n from:name for:name how goWeek:n allDone nextWeek gifts noGifts visitor restart restarted ' +
      'undo undoLetter:ch:clue undoClear:clue undoMark tip offer keys clueKick:num:dir:len block blank right shown check checkWord checkGrid reveal checkFull ' +
      'checkEmpty cancel close story on off lane relaxed standard expert live:name dear:name showAnswers showNote result cardGift:name cardHouse:n words time ' +
      'help noHelp withHelp check1 checkN:n hint1 hintN:n shareGift:time:help:curve shareHouse:n:curve:time:help share copyNote writeBack journalEmpty also:text ' +
      'paste pasteHint clear codeRead to:name envMeta:title:n:from unfold example front back tabFront tabBack dearWord theirName yourName wordsFor:name them ' +
      'word:n clueFor:n remove:n addWord envelope note noteCount:n:max withLove send folding folded codeLabel showAll forClaude forClaudeText forClaudeDone someone'),
      { keysText: { type: 'object', required: true, props: textGroup('letters del prev next turn') } }) },
  });
  TEXT.page.props.make.max = TEXT.page.props.open.max = 18; // button labels
  for (const k of ['shell', 'input', 'save']) TEXT[k] = { type: 'object', default: {} }; // core's own words
  const SPEC = {
    lang: { type: 'string', default: 'en', pattern: '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$', hint: 'a language code such as "en" or "es"' },
    text: { type: 'object', required: true, props: TEXT },
    theme: { type: 'object', default: {}, props: { band: colour, tile: colour, ink: colour, fill: colour, glow: colour,
      hue: { type: 'number', min: 0, max: 360 }, ground: { type: 'string', default: 'tint', enum: ['tint', 'white', 'field'] }, light: colours, dark: colours,
      radius: { type: 'int', default: 14, min: 0, max: 24 },
      font: { type: 'string', default: '', max: 120, pattern: '^[A-Za-z0-9 ,"\'-]*$', hint: 'font names separated by commas, such as "Georgia, serif"' } } },
    rules: { type: 'object', default: {}, props: {
      gen: { type: 'int', default: 1, min: 1, max: 1, hint: 'the whole number 1 (generator cn:g1; a new generator gets a new number)' },
      maxLane: { type: 'string', default: 'zoom', enum: ['phone', 'zoom', 'large'] },
      phoneGrid: { type: 'string', default: '10x12', enum: ['10x12', '11x11'] },
      assist: { type: 'string', default: 'standard', enum: ['relaxed', 'standard', 'expert'] },
      clueBar: { type: 'int', default: 46, min: 30, max: 92 },
      blocklist: { type: 'string', default: '', max: 3000, pattern: '^[a-z ]*$', hint: 'lowercase words in ROT13, separated by spaces' },
      firstWeek: { type: 'string', default: '2026-12-14', pattern: '^\\d{4}-\\d{2}-\\d{2}$', hint: 'a Monday as "YYYY-MM-DD"',
        check(v) { const R = PZR(); let d; try { d = R && R.daily.number(v); } catch (e) { return 'must be a real date.'; } return R && (((d + 3) % 7) + 7) % 7 ? 'must be a Monday.' : undefined; } },
    } },
    puzzles: { type: 'array', required: true, min: 1, max: 60, unique: 'id', items: { type: 'object', props: {
      id: { type: 'string', required: true, pattern: '^[a-z0-9-]{1,30}$', hint: 'lowercase letters, digits and hyphens, 1 to 30 long', example: 'morning-boat',
        check: (v) => (RESERVED.has(v) || /^(wk-\d+|comment-.*)$/.test(v) ? 'is a name the page uses for something else; fix: choose another id.' : undefined) },
      title: ruleStr(40, { example: 'The Morning Boat' }),
      hook: { type: 'string', default: '', max: 70 },
      note: { type: 'string', default: '', max: 400, check: (v) => (words(v) > 60 ? 'is ' + words(v) + ' words; the limit is 60; fix: cut ' + (words(v) - 60) + ' words.' : undefined) },
      entries: { type: 'array', required: true, min: CAPS.minEntries, max: CAPS.maxEntries, check: listCheck, items: { type: 'object', check: entryCheck, props: {
        answer: ruleStr(40, { example: 'LANTERN' }), clue: ruleStr(CAPS.clue, { example: 'Hung at the bow until the sun takes over' }) } } },
      beats: { type: 'array', default: [], max: 12, unique: 'id', items: { type: 'object', check: beatCheck, props: {
        id: { type: 'string', required: true, pattern: '^[a-z0-9-]{1,30}$' }, on: { type: 'string', required: true, enum: TRIGGERS.slice() },
        key: { type: 'string', max: 15 }, who: { type: 'string', max: 30 }, text: ruleStr(320), alt: { type: 'string', max: 200 } } } },
      layoutSeed: { type: 'int', default: 1, min: 1, max: 999 },
      layout: { type: 'string', default: '', max: 400 },
    } } },
    story: { type: 'object', default: { mode: 'off' }, props: {
      mode: { type: 'string', default: 'short', enum: ['full', 'short', 'off'] },
      cast: { type: 'array', default: [], max: 12, unique: 'id', items: { type: 'object', props: {
        id: { type: 'string', required: true, pattern: '^[a-z0-9-]{1,30}$' }, name: ruleStr(40), role: ruleStr(80) } } } } },
    demoGift: { type: 'object', default: null, props: {
      title: { type: 'string', default: '', max: CAPS.title }, to: { type: 'string', default: '', max: CAPS.to }, from: { type: 'string', default: '', max: CAPS.from },
      message: ruleStr(CAPS.message), entries: { type: 'array', required: true, items: { type: 'object', props: { answer: ruleStr(40), clue: ruleStr(CAPS.clue) } } } },
      check(g) {
        const s = sanitizeGift(g, { path: 'CONFIG.demoGift' });
        if (!s.ok) return 'has a problem: ' + s.errors[0].message;
        const R = PZR(), b = R && build(R, s.gift.entries, { path: 'CONFIG.demoGift' });
        if (b && !b.ok) return 'has a problem: ' + b.errors[0].message;
      } },
    shareUrl: { type: 'string', default: '', pattern: '^(https://\\S+)?$', hint: 'empty, or the https:// address of the published page' },
  };

  // ---------------------------------------------------------------- selfTest (engine-test.mjs runs it in node:vm)
  const GOLDENS = [ // [answers, layoutSeed, digest] made with PZ.rng.create; test/goldens.json holds the full set
    ['BASIL THYME PARSLEY MINT SAGE CHIVES OREGANO DILL', 1, 'fb1f1233'],
    ['CAT CATS SCAT TACO COAST', 1, 'f29b2ad0'],
    ['CAFE CREMEBRULEE JALAPENO SMORGASBORD PINATA NAIVE', 1, 'afa5a6a3'],
    ['BASIL THYME PARSLEY MINT SAGE CHIVES OREGANO DILL', 3, 'c7c149f8'],
  ];
  function selfTest(cfg, PZ) {
    const R = PZ.rng, out = [], ok = (ref, name, pass, detail) => out.push(detail == null ? { ref, name, ok: !!pass } : { ref, name, ok: !!pass, detail: String(detail) });
    const rules = cfg.rules || {}, bar = rules.clueBar || CAPS.clueBar;
    cfg.puzzles.forEach((p, i) => {
      const P = 'CONFIG.puzzles[' + i + ']', b = build(R, p.entries, { path: P, layoutSeed: p.layoutSeed || 1, maxLane: rules.maxLane, phoneGrid: rules.phoneGrid });
      const v = b.ok ? validateLayout(b, p.entries, { path: P, maxCols: 15, maxRows: 15 }) : [b.errors[0].message], f = b.ok ? friendliness(b) : null;
      ok(17, 'puzzle "' + p.id + '" builds a valid crossword', b.ok && !v.length, b.ok ? b.cols + 'x' + b.rows + ' ' + b.lane + ', ' + f.band + ', ' + f.crossingsPerEntry + ' crossings per entry' : v[0]);
      const l = lint(p.entries, { path: P, clueBar: bar });
      ok(17, 'puzzle "' + p.id + '" clues: none empty, none over ' + CAPS.clue + ' characters, none giving the answer away', !l.some((x) => x.level === 'error'),
        l.length ? l.length + ' note(s): ' + l[0].message : null);
      const again = build(R, p.entries, { path: P, layoutSeed: p.layoutSeed || 1, maxLane: rules.maxLane, phoneGrid: rules.phoneGrid });
      if (i === 0) ok(9, 'the same entries and seed give the same layout (puzzle "' + p.id + '")', b.ok && again.ok && digest(b) === digest(again));
    });
    let gold = 0;
    const miss = [];
    for (const [w, s, d] of GOLDENS) { const L = layout(R, w.split(' '), { layoutSeed: s }); if (L.ok && digest(L) === d) gold++; else miss.push(w.split(' ')[0] + '/' + s + '=' + (L.ok ? digest(L) : 'fail')); }
    ok(9, GOLDENS.length + ' golden layouts match (PZ.rng.create)', gold === GOLDENS.length, miss.join(' ') || null);
    const FAULTS = [['QUIZ BAKED BREAD DEAR READ', 'island'], ['\u00d8rsted CAFE FACE ACRE CARE', 'lost'], ['OX BOX FOX OXEN EXPO', 'short'], ['APPLE PEAR APPLE PLUM LEMON', 'repeat'],
      ['R2D2 ROBOT DROID TIN BOLT', 'digit'], ['MOON NOON MONO BEER REED DEER', 'group'], ['CONGRATULATIONS BEE SEA SEE ACE', 'long'], ['CAT DOG', 'count']];
    let named = 0;
    const re = /^CONFIG\.puzzles\[0\]\.entries(\[\d+\]\.answer)?: .+; fix: .+$/;
    for (const [w, code] of FAULTS) { const b = build(R, w.split(' '), { path: 'CONFIG.puzzles[0]' }); if (!b.ok && b.errors[0].code === code && re.test(b.errors[0].message)) named++; }
    ok(23, FAULTS.length + ' broken word lists each give a named error with a fix', named === FAULTS.length, named + '/' + FAULTS.length);
    const g = cfg.demoGift;
    if (g) {
      const e = encodeGift(R, g), d = e.ok && decodeGift(R, e.code), flip = e.ok && e.code.slice(0, 20) + (e.code[20] === '7' ? '8' : '7') + e.code.slice(21);
      ok(65, 'demo gift round-trips through its code with its layout', e.ok && d.ok && d.gift.message === clean(g.message, true) && digest(d.layout) === digest(e.layout), e.ok ? e.code.length + ' characters' : e.errors[0].message);
      ok(65, 'a code with one character changed or cut short is refused', e.ok && decodeGift(R, flip).reason === 'typo' && decodeGift(R, e.code.slice(0, -9)).reason === 'incomplete');
    }
    const p0 = prepare(R, cfg, 0);
    if (p0.ok) {
      const m = p0.model, s0 = start(m), i = m.entries[0].cells[0], ch = m.sol[i] === 'A' ? 'B' : 'A', s1 = apply(s0, { type: 'letter', i, ch }), h = hint(m, s1, { cur: i, dir: m.entries[0].dir });
      ok(24, 'Hint routes to Check when a letter is wrong', h && h.kind === 'check' && hintAction(h).type === 'check');
      const solved = m.cells.reduce((s, c) => apply(s, { type: 'letter', i: c, ch: m.sol[c] }) || s, s0);
      ok(17, 'typing the answer solves puzzle 0; Reveal is marked as help', isSolved(solved) && outcome(apply(s0, { type: 'reveal' })) === 'revealed');
      // No leak: in 50 seeded part-filled states with one word checked, a right and a wrong letter typed into the same cell
      // give the same progress, letters and events; only the solve itself (the last event) may differ.
      const r = mk(R, 'cn:g1:noleak'), w = (c) => (m.sol[c] === 'Q' ? 'X' : 'Q'), put = (s, c, ch) => apply(s, { type: 'letter', i: c, ch }) || s;
      const see = (s, x) => JSON.stringify([progress(m, x), letters(m, x), events(m, s, x).slice(0, x.done ? -1 : undefined)]);
      let leaks = 0;
      for (let t = 0; t < 50; t++) {
        let s = m.cells.reduce((x, c) => { const u = r.next(); return u < 0.6 ? put(x, c, u < 0.35 ? m.sol[c] : w(c)) : x; }, s0);
        s = apply(s, { type: 'check', cells: m.entries[r.int(m.entries.length)].cells }) || s;
        const open = m.cells.filter((c) => !locked(s, c)), c = open[r.int(open.length || 1)];
        if (c != null && see(s, put(s, c, m.sol[c])) !== see(s, put(s, c, w(c)))) leaks++;
      }
      ok(45, 'no leak: right and wrong letters give the same progress, letters and events until Check, Hint, Reveal or the solve', !leaks, leaks + '/50 differ');
    }
    let wk = 0, bad = '';
    const n = cfg.puzzles.length, first = rules.firstWeek || '2026-12-14';
    for (let t = R.daily.number('2027-01-01'), prev = null; t <= R.daily.number('2027-12-31'); t++) {
      const key = R.daily.fromNumber(t), w = weekly(R, n, key, first), mon = ((t + 3) % 7 + 7) % 7 === 0;
      const good = isInt(w.index) && w.index >= 0 && w.index < n && (!prev || mon || prev.index === w.index) && (!prev || !mon || n < 2 || prev.index !== w.index);
      if (good) wk++; else if (!bad) bad = key;
      prev = w;
    }
    ok(20, 'every local date of 2027 has one weekly crossing, changing only on Mondays (DST dates included)', wk === 365, bad ? 'first bad date ' + bad : '365/365');
    return out;
  }

  return Object.freeze({
    VERSION, GEN, LANES, CAPS, DEFAULTS, TRIGGERS, SPEC,
    fold, normAnswer, hash32, seedFor, checkEntries, counter, lanesFor,
    layout, layoutSteps, build, buildSteps, validateLayout, friendliness, numberGrid, render, digest, packLayout, unpackLayout, prepare,
    model, start, apply, isSolved, progress, letters, outcome, units, events, solution: (m) => m.sol,
    entryAt, startView, input, keyIntent, softKey, textIntents, scope, hint, hintAction,
    weekly, clean, lint, sanitizeGift, encodeGift, decodeGift, encodeRaw, say, selfTest,
  });
})();
if (typeof module === 'object' && module && module.exports) module.exports = Engine;
