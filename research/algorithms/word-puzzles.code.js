// word-puzzles.code.js — reference implementations for research/algorithms/word-puzzles.md
// Plain ES2020, no dependencies, browser-safe (no Node APIs outside the test block).
// Run the self-tests with:  node research/algorithms/word-puzzles.code.js
'use strict';

/* ------------------------------------------------------------------ *
 * 0. Seeded randomness (deterministic daily puzzles, reproducible tests)
 * ------------------------------------------------------------------ */
// 32-bit FNV-1a string hash -> seed
function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
// mulberry32: tiny 32-bit PRNG, returns floats in [0,1)
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffleInPlace(arr, rng) { // Fisher–Yates
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
  }
  return arr;
}

/* ------------------------------------------------------------------ *
 * 0b. Compact word-list packing for a single HTML file
 *     Front coding: each word = one uppercase base-36 digit (length of the prefix shared
 *     with the previous word, 0–35) + the remaining lowercase suffix. Input: sorted a–z words.
 * ------------------------------------------------------------------ */
function frontEncode(sortedWords) {
  let out = '', prev = '';
  for (const w of sortedWords) {
    let p = 0; while (p < 35 && p < prev.length && p < w.length && prev[p] === w[p]) p++;
    out += p.toString(36).toUpperCase() + w.slice(p);
    prev = w;
  }
  return out;
}
function frontDecode(s) {
  const words = []; let prev = '', i = 0;
  while (i < s.length) {
    const p = parseInt(s[i], 36); let j = ++i;
    while (j < s.length && s.charCodeAt(j) >= 97) j++;   // lowercase run = suffix
    prev = prev.slice(0, p) + s.slice(i, j); words.push(prev); i = j;
  }
  return words;
}
// Browser + Node 18+: base64 text of a gzip stream -> string, via the Compression Streams API.
// (Build step, Node: zlib.gzipSync(Buffer.from(text)).toString('base64'))
async function gunzipBase64(b64) {
  const bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(stream).text();
}

/* ------------------------------------------------------------------ *
 * 1. Letter feedback for hidden-word guessing (duplicate-letter correct)
 * ------------------------------------------------------------------ */
const ABSENT = 0, PRESENT = 1, CORRECT = 2;
// Two-pass algorithm: exact matches first, then "present" marks are handed out
// left-to-right only while unmatched copies of that letter remain in the answer.
function scoreGuess(guess, answer) {
  const n = answer.length;
  if (guess.length !== n) throw new Error('guess/answer length mismatch');
  const res = new Array(n).fill(ABSENT);
  const remaining = new Map();               // answer letters not matched exactly
  for (let i = 0; i < n; i++) {
    if (guess[i] === answer[i]) res[i] = CORRECT;
    else remaining.set(answer[i], (remaining.get(answer[i]) || 0) + 1);
  }
  for (let i = 0; i < n; i++) {
    if (res[i] === CORRECT) continue;
    const left = remaining.get(guess[i]) || 0;
    if (left > 0) { res[i] = PRESENT; remaining.set(guess[i], left - 1); }
  }
  return res;
}
// Same result packed as a base-3 integer (0 .. 3^n - 1); fast path for a–z words.
const _cnt = new Int8Array(26);
function patternCode(guess, answer) {
  const n = answer.length;
  _cnt.fill(0);
  let code = 0, pow = 1;
  const marks = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const a = answer.charCodeAt(i) - 97;
    if (guess.charCodeAt(i) - 97 === a) marks[i] = CORRECT; else _cnt[a]++;
  }
  for (let i = 0; i < n; i++) {
    if (marks[i] !== CORRECT) {
      const g = guess.charCodeAt(i) - 97;
      if (_cnt[g] > 0) { marks[i] = PRESENT; _cnt[g]--; }
    }
    code += marks[i] * pow; pow *= 3;
  }
  return code;
}
function decodePattern(code, n) { const r = []; for (let i = 0; i < n; i++) { r.push(code % 3); code = Math.floor(code / 3); } return r; }
// A candidate is still possible iff it would have produced exactly the observed feedback.
// (Never hand-roll "green/yellow/grey rules" for filtering: re-scoring is the only always-correct test.)
function filterCandidates(candidates, guess, feedbackCode) {
  return candidates.filter(w => patternCode(guess, w) === feedbackCode);
}
// Generic "hard mode" check (the common variant): every revealed CORRECT letter must stay
// in place, and every revealed letter (CORRECT or PRESENT) must be reused at least as many
// times as it was revealed. Grey letters are NOT forbidden in this variant.
// Returns null if allowed, or a human-readable reason.
function hardModeViolation(history, nextGuess) {
  for (const { guess, feedback } of history) {
    const need = new Map();
    for (let i = 0; i < guess.length; i++) {
      if (feedback[i] === CORRECT && nextGuess[i] !== guess[i])
        return `Letter ${i + 1} must be ${guess[i].toUpperCase()}`;
      if (feedback[i] !== ABSENT) need.set(guess[i], (need.get(guess[i]) || 0) + 1);
    }
    for (const [ch, k] of need) {
      let have = 0; for (const c of nextGuess) if (c === ch) have++;
      if (have < k) return `Guess must contain ${k > 1 ? k + '× ' : ''}${ch.toUpperCase()}`;
    }
  }
  return null;
}
// "Strict" mode: the guess must be a possible answer given everything revealed so far.
function strictModeOk(history, nextGuess) {
  return history.every(({ guess, feedback }) => patternCode(guess, nextGuess) === encodeFeedback(feedback));
}
function encodeFeedback(fb) { let c = 0, p = 1; for (const m of fb) { c += m * p; p *= 3; } return c; }

/* Entropy (expected information) guess selection.
 * candidates: words still possible; pool: words allowed as guesses.
 * Score = Shannon entropy (bits) of the feedback-pattern distribution over candidates.
 * Tie-break: prefer guesses that could themselves be the answer. */
function bestGuessByEntropy(candidates, pool, wordLen) {
  if (candidates.length <= 2) return candidates[0];
  const size = 3 ** wordLen;
  const counts = new Uint32Array(size);
  const isCand = new Set(candidates);
  let best = null, bestH = -1;
  const n = candidates.length;
  for (const g of pool) {
    counts.fill(0);
    for (const a of candidates) counts[patternCode(g, a)]++;
    let H = 0;
    for (let k = 0; k < size; k++) if (counts[k]) { const p = counts[k] / n; H -= p * Math.log2(p); }
    if (H > bestH + 1e-12 || (Math.abs(H - bestH) <= 1e-12 && isCand.has(g) && !isCand.has(best))) { bestH = H; best = g; }
  }
  return best;
}
// Plays one game with the entropy policy; returns number of guesses used.
function solveWithEntropy(answer, answers, pool, firstGuess) {
  let cands = answers.slice(), guesses = 0, guess = firstGuess;
  for (;;) {
    if (!guess) guess = bestGuessByEntropy(cands, pool, answer.length);
    guesses++;
    if (guess === answer) return guesses;
    cands = filterCandidates(cands, guess, patternCode(guess, answer));
    guess = null;
    if (guesses > 20) throw new Error('solver failed');
  }
}

/* ------------------------------------------------------------------ *
 * 2. Trie + DFS: find every dictionary word in a letter grid
 *    (adjacent-tile paths, each tile used once per word; optional "qu" tiles)
 * ------------------------------------------------------------------ */
function buildTrie(words) {
  const root = Object.create(null);
  for (const w of words) {
    let node = root;
    for (const ch of w) node = node[ch] || (node[ch] = Object.create(null));
    node.$ = w;                                   // '$' marks end of word
  }
  return root;
}
// Cheap per-grid prefilter: keep only words whose letter multiset fits inside the grid's.
// Lets you keep the big list as a flat string/array and build a tiny trie per grid.
function wordsPlayableOn(words, tiles, minLen) {
  const avail = new Int16Array(26);
  for (const t of tiles) for (const ch of t) avail[ch.charCodeAt(0) - 97]++;
  const out = [], need = new Int16Array(26);
  outer: for (const w of words) {
    if (w.length < minLen) continue;
    need.fill(0);
    for (let i = 0; i < w.length; i++) {
      const k = w.charCodeAt(i) - 97;
      if (++need[k] > avail[k]) continue outer;
    }
    out.push(w);
  }
  return out;
}
// tiles: array of strings, row-major, length rows*cols. A tile may hold "qu".
// Returns Map word -> path (array of tile indexes) for the first path found.
function findWordsInGrid(tiles, rows, cols, trie, minLen = 3) {
  const found = new Map();
  const used = new Uint8Array(rows * cols);
  const path = [];
  const nbrs = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const list = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) list.push(rr * cols + cc);
    }
    nbrs.push(list);
  }
  function step(node, tile) {          // walk all letters of a (possibly multi-letter) tile
    for (const ch of tiles[tile]) { node = node[ch]; if (!node) return null; }
    return node;
  }
  function dfs(i, node) {
    const next = step(node, i);
    if (!next) return;                 // prefix not in dictionary: prune
    used[i] = 1; path.push(i);
    if (next.$ && next.$.length >= minLen && !found.has(next.$)) found.set(next.$, path.slice());
    for (const j of nbrs[i]) if (!used[j]) dfs(j, next);
    used[i] = 0; path.pop();
  }
  for (let i = 0; i < rows * cols; i++) dfs(i, trie);
  return found;
}
// Independent brute-force check used only in tests: can `word` be traced on the grid?
function canTrace(word, tiles, rows, cols) {
  const used = new Uint8Array(rows * cols);
  function go(pos, i) {
    const t = tiles[i];
    if (!word.startsWith(t, pos)) return false;
    const np = pos + t.length;
    if (np === word.length) return true;
    used[i] = 1;
    const r = Math.floor(i / cols), c = i % cols;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const rr = r + dr, cc = c + dc;
      if ((dr || dc) && rr >= 0 && rr < rows && cc >= 0 && cc < cols && !used[rr * cols + cc] && go(np, rr * cols + cc)) { used[i] = 0; return true; }
    }
    used[i] = 0; return false;
  }
  for (let i = 0; i < rows * cols; i++) if (go(0, i)) return true;
  return false;
}

/* ------------------------------------------------------------------ *
 * 3. Word search generator with "accidental word" scanning
 * ------------------------------------------------------------------ */
const DIRS8 = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
// All straight-line occurrences of `word` in a grid, as arrays of cell indexes
// (palindromes counted once per cell-set). Cells holding null never match.
function findOccurrences(grid, rows, cols, word, dirs = DIRS8) {
  const seen = new Map(); const L = word.length;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) for (const [dr, dc] of dirs) {
    const er = r + dr * (L - 1), ec = c + dc * (L - 1);
    if (er < 0 || er >= rows || ec < 0 || ec >= cols) continue;
    let k = 0; while (k < L && grid[(r + dr * k) * cols + c + dc * k] === word[k]) k++;
    if (k === L) {
      const a = r * cols + c, b = er * cols + ec, key = a < b ? a + ':' + b : b + ':' + a;
      if (!seen.has(key)) { const cells = []; for (let j = 0; j < L; j++) cells.push((r + dr * j) * cols + c + dc * j); seen.set(key, cells); }
    }
  }
  return [...seen.values()];
}
// Count placements of `word` in a filled grid (palindromes counted once per cell-set).
function countOccurrences(grid, rows, cols, word, dirs = DIRS8) {
  return findOccurrences(grid, rows, cols, word, dirs).length;
}
function makeWordSearch(words, { rows = 10, cols = 10, dirs = DIRS8, seed = 1, blocklist = [], attempts = 200 } = {}) {
  const rng = mulberry32(seed);
  const list = [...new Set(words.map(w => w.toLowerCase().replace(/[^a-z]/g, '')))]
    .filter(w => w.length >= 2).sort((a, b) => b.length - a.length);
  if (list.some(w => w.length > Math.max(rows, cols))) throw new Error('word longer than grid');
  // Filler letters follow the hidden words' own letter distribution, so rare letters
  // (j, q, x, z) in the answers don't stand out against a uniform random background.
  const pool = list.join('');
  for (let attempt = 0; attempt < attempts; attempt++) {
    const grid = new Array(rows * cols).fill(null);
    const placements = [];
    let ok = true;
    for (const w of list) {
      const options = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) for (const [dr, dc] of dirs) {
        const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
        if (er < 0 || er >= rows || ec < 0 || ec >= cols) continue;
        let overlap = 0, fits = true;
        for (let k = 0; k < w.length; k++) {
          const cell = grid[(r + dr * k) * cols + c + dc * k];
          if (cell === null) continue;
          if (cell !== w[k]) { fits = false; break; }
          overlap++;
        }
        if (fits && overlap < w.length) options.push({ r, c, dr, dc, overlap, key: rng() });
      }
      if (!options.length) { ok = false; break; }
      // Prefer some overlap (denser, nicer puzzles) but keep randomness.
      options.sort((a, b) => (b.overlap > 0) - (a.overlap > 0) || a.key - b.key);
      const pick = options[Math.floor(rng() * Math.min(options.length, options[0].overlap > 0 ? 3 : options.length))];
      for (let k = 0; k < w.length; k++) grid[(pick.r + pick.dr * k) * cols + pick.c + pick.dc * k] = w[k];
      placements.push({ word: w, row: pick.r, col: pick.c, dr: pick.dr, dc: pick.dc });
    }
    if (!ok) continue;
    // An occurrence is acceptable only if it lies entirely inside ONE placed answer: the word's
    // own placement, or an unavoidable copy nested in a longer answer (SUN inside SUNFLOWER,
    // RATS read backwards over STAR, a blocked string inside a vetted answer such as CLASS).
    // Anything that touches filler, or spans two answers, is an accidental word. (Fix added in
    // verification: the earlier "exactly once" rule made such lists fail on every attempt.)
    const placedCells = placements.map(p => { const s = new Set(); for (let k = 0; k < p.word.length; k++) s.add((p.row + p.dr * k) * cols + p.col + p.dc * k); return s; });
    const insideOne = cells => placedCells.some(s => cells.every(i => s.has(i)));
    const isClean = () => list.every(w => findOccurrences(grid, rows, cols, w, dirs).every(insideOne)) &&
      blocklist.every(b => b.length > Math.max(rows, cols) || findOccurrences(grid, rows, cols, b, DIRS8).every(insideOne));
    if (!isClean()) continue;               // accidental words formed by the answers alone: re-place
    const fillerCells = [];
    for (let i = 0; i < grid.length; i++) if (grid[i] === null) fillerCells.push(i);
    // Fill, then scan; re-roll filler letters until filler creates no extra target word
    // and no blocked word in any direction.
    for (let reroll = 0; reroll < 50; reroll++) {
      for (const i of fillerCells) grid[i] = pool[Math.floor(rng() * pool.length)];
      if (isClean()) return { grid, rows, cols, placements, seed, attempt };
    }
  }
  throw new Error('could not build a clean grid; enlarge it or drop a word');
}

/* ------------------------------------------------------------------ *
 * 4. Word ladder: implicit graph via wildcard buckets + BFS
 * ------------------------------------------------------------------ */
function buildLadderIndex(words) {
  const buckets = new Map();
  for (const w of words) for (let i = 0; i < w.length; i++) {
    const key = w.slice(0, i) + '_' + w.slice(i + 1);
    let b = buckets.get(key); if (!b) buckets.set(key, b = []); b.push(w);
  }
  return {
    neighbors(w) {
      const out = [];
      for (let i = 0; i < w.length; i++) for (const v of buckets.get(w.slice(0, i) + '_' + w.slice(i + 1)) || []) if (v !== w) out.push(v);
      return out;
    }
  };
}
// BFS from `start`; returns {dist: Map, count: Map (number of shortest paths), parent: Map}
function ladderBFS(index, start) {
  const dist = new Map([[start, 0]]), count = new Map([[start, 1]]), parent = new Map();
  const q = [start];
  for (let h = 0; h < q.length; h++) {
    const u = q[h];
    for (const v of index.neighbors(u)) {
      if (!dist.has(v)) { dist.set(v, dist.get(u) + 1); count.set(v, count.get(u)); parent.set(v, u); q.push(v); }
      else if (dist.get(v) === dist.get(u) + 1) count.set(v, count.get(v) + count.get(u));
    }
  }
  return { dist, count, parent };
}
function ladderPath(bfs, end) {
  if (!bfs.dist.has(end)) return null;
  const p = [end]; while (bfs.parent.has(p[0])) p.unshift(bfs.parent.get(p[0]));
  return p;
}

/* ------------------------------------------------------------------ *
 * 5. Anagram / jumble helpers
 * ------------------------------------------------------------------ */
const signature = w => w.split('').sort().join('');
function anagramIndex(words) {
  const m = new Map();
  for (const w of words) { const s = signature(w); let a = m.get(s); if (!a) m.set(s, a = []); a.push(w); }
  return m;
}
// Scramble so that (a) it is not itself a valid word, (b) few letters stay in place.
function scramble(word, isWord, rng, maxFixed = 0) {
  for (let t = 0; t < 1000; t++) {
    const s = shuffleInPlace(word.split(''), rng).join('');
    let fixed = 0; for (let i = 0; i < s.length; i++) if (s[i] === word[i]) fixed++;
    if (s !== word && !isWord(s) && fixed <= maxFixed) return s;
  }
  return null; // e.g. "aaa"-like words cannot be scrambled
}

/* ------------------------------------------------------------------ *
 * 6. Letter hive (7 letters, one required centre letter) generation
 * ------------------------------------------------------------------ */
function letterMask(w) { let m = 0; for (let i = 0; i < w.length; i++) m |= 1 << (w.charCodeAt(i) - 97); return m; }
function popcount(m) { let c = 0; while (m) { m &= m - 1; c++; } return c; }
// words: playable list (already filtered for length >= minLen); returns puzzles that meet bounds.
function hivePuzzles(words, { minWords = 20, maxWords = 60, excludeLetters = '', minLen = 4 } = {}) {
  const ex = letterMask(excludeLetters);
  const byMask = new Map();                     // mask -> words with exactly that letter set
  for (const w of words) {
    if (w.length < minLen) continue;
    const m = letterMask(w);
    if (m & ex || popcount(m) > 7) continue;
    let a = byMask.get(m); if (!a) byMask.set(m, a = []); a.push(w);
  }
  const masks = [...byMask.keys()];
  const sets = new Set();
  for (const m of masks) if (popcount(m) === 7) sets.add(m); // a pangram exists for this set
  const out = [];
  for (const set of sets) {
    const sub = [];                               // all word-masks that are subsets of the 7-set
    for (const m of masks) if ((m & set) === m) sub.push(m);
    for (let b = 0; b < 26; b++) {
      const bit = 1 << b; if (!(set & bit)) continue;
      const ans = [];
      for (const m of sub) if (m & bit) ans.push(...byMask.get(m));
      if (ans.length >= minWords && ans.length <= maxWords) {
        const letters = [...Array(26).keys()].filter(i => set & (1 << i)).map(i => String.fromCharCode(97 + i)).join('');
        out.push({ letters, center: String.fromCharCode(97 + b), words: ans.sort(), pangrams: byMask.get(set).slice() });
      }
    }
  }
  return out;
}
// Example scoring (tune freely; deliberately not a copy of any published game's table):
// 1 point for the minimum length, +1 per extra letter, +5 for using all seven letters.
function hiveScore(word, isPangram, minLen = 4) { return word.length - minLen + 1 + (isPangram ? 5 : 0); }

/* ------------------------------------------------------------------ *
 * 7. Cryptogram key: random derangement (no letter maps to itself)
 * ------------------------------------------------------------------ */
function derangedKey(rng) {
  const a = 'abcdefghijklmnopqrstuvwxyz'.split('');
  for (;;) {                       // rejection sampling: ~1/e of shuffles are derangements
    const p = shuffleInPlace(a.slice(), rng);
    if (p.every((ch, i) => ch !== a[i])) return p.join('');
  }
}
function encipher(text, key) {
  return text.replace(/[a-z]/gi, ch => {
    const lower = ch.toLowerCase(), enc = key[lower.charCodeAt(0) - 97];
    return ch === lower ? enc : enc.toUpperCase();
  });
}

/* ------------------------------------------------------------------ *
 * 8. Daily rotation without repeats
 * ------------------------------------------------------------------ */
// Local calendar day number (so the puzzle flips at the viewer's midnight, DST-safe).
function localDayNumber(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}
// Cycle-based schedule: each cycle is a fresh seeded permutation of the whole list;
// items used in the last `gap` days of a cycle are pushed out of the first `gap` days of the next.
function dailyPick(list, dayNumber, { seed = 'puzzle', epochDay = 0, gap = 30 } = {}) {
  const n = list.length, idx = dayNumber - epochDay;
  if (idx < 0) throw new Error('date before epoch');
  const g = Math.min(gap, Math.floor(n / 2));
  const perm = c => {
    const p = shuffleInPlace([...Array(n).keys()], mulberry32(hashString(seed + ':' + c)));
    if (c > 0 && g > 0) {
      const prev = perm(c - 1), tail = new Set(prev.slice(n - g));
      for (let i = 0; i < g; i++) if (tail.has(p[i])) {
        // swap with the first later position that is safe
        for (let j = g; j < n; j++) if (!tail.has(p[j])) { const t = p[i]; p[i] = p[j]; p[j] = t; break; }
      }
    }
    return p;
  };
  const cycle = Math.floor(idx / n);
  return list[perm(cycle)[idx % n]];
}
// (perm(c) recomputes earlier cycles recursively; cache it in production if lists are large.)

/* ------------------------------------------------------------------ *
 * 9. Mini-crossword fill: slots as CSP variables, MRV + forward checking
 * ------------------------------------------------------------------ */
// gridRows: array of strings, '#' = block, '.' = open (or a fixed letter a–z)
function findSlots(gridRows) {
  const R = gridRows.length, C = gridRows[0].length, slots = [];
  const open = (r, c) => r >= 0 && r < R && c >= 0 && c < C && gridRows[r][c] !== '#';
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (!open(r, c)) continue;
    if (!open(r, c - 1) && open(r, c + 1)) { const cells = []; for (let k = c; open(r, k); k++) cells.push([r, k]); slots.push({ dir: 'A', cells }); }
    if (!open(r - 1, c) && open(r + 1, c)) { const cells = []; for (let k = r; open(k, c); k++) cells.push([k, c]); slots.push({ dir: 'D', cells }); }
  }
  return slots;
}
// Positional bitset index: for words of length L, bits[pos*26+letter] is a bitset (Uint32Array)
// of word ids having that letter at that position. A slot's domain = AND of the bitsets of its
// already-fixed cells, so pattern queries like "?A??E" cost O(words/32) per fixed letter.
function buildPatternIndex(words) {
  const byLen = new Map();
  for (const w of words) { let a = byLen.get(w.length); if (!a) byLen.set(w.length, a = []); a.push(w); }
  const idx = new Map();
  for (const [len, list] of byLen) {
    const nw = Math.ceil(list.length / 32), bits = [];
    for (let k = 0; k < len * 26; k++) bits.push(new Uint32Array(nw));
    list.forEach((w, id) => { for (let p = 0; p < len; p++) bits[p * 26 + w.charCodeAt(p) - 97][id >>> 5] |= 1 << (id & 31); });
    const all = new Uint32Array(nw).fill(0xFFFFFFFF);
    if (list.length & 31) all[nw - 1] = (1 << (list.length & 31)) - 1;
    idx.set(len, { list, bits, all, set: new Set(list) });
  }
  return idx;
}
// words: candidate answers, best first (e.g. by frequency); list order is the value order.
// Returns { rows, nodes } or null. Fixed letters in gridRows are respected.
function fillCrossword(gridRows, words, { maxNodes = 2e6, allowRepeats = false, index = null } = {}) {
  const cell = gridRows.map(row => row.split('').map(ch => (ch === '.' ? null : ch)));
  const slots = findSlots(gridRows);
  const idx = index || buildPatternIndex(words);
  const used = new Set(); let nodes = 0;
  const assigned = new Array(slots.length).fill(null);
  function domain(slot) {               // -> bitset of consistent word ids, or null if length unsupported
    const e = idx.get(slot.cells.length); if (!e) return null;
    const d = e.all.slice();
    slot.cells.forEach(([r, c], p) => {
      const ch = cell[r][c]; if (ch === null) return;
      const b = e.bits[p * 26 + ch.charCodeAt(0) - 97];
      for (let i = 0; i < d.length; i++) d[i] &= b[i];
    });
    return d;
  }
  function members(slot, d) {           // ids -> words, skipping already-used words
    const e = idx.get(slot.cells.length), out = [];
    for (let i = 0; i < d.length; i++) { let x = d[i]; while (x) { const lo = x & -x; const id = (i << 5) + 31 - Math.clz32(lo); x ^= lo; const w = e.list[id]; if (allowRepeats || !used.has(w)) out.push(w); } }
    return out;
  }
  function solve() {
    if (++nodes > maxNodes) return false;
    let best = -1, bestWords = null;
    for (let s = 0; s < slots.length; s++) {                               // MRV + forward checking
      if (assigned[s] !== null) continue;
      const d = domain(slots[s]); if (!d) return false;
      const ws = members(slots[s], d);
      if (!ws.length) return false;
      if (slots[s].cells.every(([r, c]) => cell[r][c] !== null)) { assigned[s] = ws[0]; used.add(ws[0]); continue; } // completed by crossings
      if (!bestWords || ws.length < bestWords.length) { best = s; bestWords = ws; }
    }
    if (best < 0) return true;
    for (const w of bestWords) {
      const changed = [];
      slots[best].cells.forEach(([r, c], k) => { if (cell[r][c] === null) { cell[r][c] = w[k]; changed.push([r, c]); } });
      const snapshot = assigned.slice(), usedSnap = new Set(used);
      assigned[best] = w; used.add(w);
      if (solve()) return true;
      for (let i = 0; i < assigned.length; i++) assigned[i] = snapshot[i];
      used.clear(); for (const u of usedSnap) used.add(u);
      for (const [r, c] of changed) cell[r][c] = null;
      if (nodes > maxNodes) return false;
    }
    return false;
  }
  return solve() ? { rows: cell.map(row => row.map(ch => ch || '#').join('')), nodes } : null;
}

// Clue hygiene for LLM-written clues (run before the blind-solve check).
// Returns a list of problems; empty means the clue passes the mechanical rules.
function clueRuleViolations(clue, answer, otherAnswers = [], { maxLen = 80 } = {}) {
  const problems = [];
  const norm = s => s.toLowerCase().replace(/[^a-z ]/g, ' ');
  const words = norm(clue).split(/\s+/).filter(Boolean);
  const ans = answer.toLowerCase().replace(/[^a-z]/g, '');
  if (!clue.trim()) problems.push('empty clue');
  if (clue.length > maxLen) problems.push(`clue longer than ${maxLen} chars`);
  if (norm(clue).replace(/ /g, '').includes(ans)) problems.push('answer appears inside the clue');
  // same-root check: any clue word sharing a 4+ letter prefix with the answer (e.g. "baker" for BAKERY)
  const stem = ans.slice(0, Math.min(ans.length, Math.max(4, ans.length - 3)));
  if (ans.length >= 4 && words.some(w => w.length >= 4 && (w.startsWith(stem) || ans.startsWith(w.slice(0, Math.max(4, w.length - 3)))))) problems.push('clue shares a root with the answer');
  for (const o of otherAnswers) {
    const oo = o.toLowerCase().replace(/[^a-z]/g, '');
    if (oo.length >= 3 && oo !== ans && words.includes(oo)) problems.push(`clue contains another grid answer: ${oo}`);
  }
  return problems;
}

/* ------------------------------------------------------------------ *
 * 10. Category-grouping puzzle: structural validator for LLM output
 * ------------------------------------------------------------------ */
// puzzle: {groups: [{label, items:[4 strings]} x4]}. Returns array of problems (empty = OK).
function validateGroupingPuzzle(puzzle, { groupCount = 4, groupSize = 4, isBlocked = () => false } = {}) {
  const problems = [];
  if (!puzzle || !Array.isArray(puzzle.groups) || puzzle.groups.length !== groupCount) return [`need exactly ${groupCount} groups`];
  const seen = new Map();
  for (const g of puzzle.groups) {
    if (!g.label || !Array.isArray(g.items) || g.items.length !== groupSize) { problems.push(`group "${g.label}" must have ${groupSize} items`); continue; }
    for (const raw of g.items) {
      const it = String(raw).trim().toUpperCase();
      if (!it) problems.push('empty item');
      if (seen.has(it)) problems.push(`duplicate item ${it}`);
      seen.set(it, g.label);
      if (it.length > 14) problems.push(`item too long for a 4-wide phone grid: ${it}`);
      if (g.label.toUpperCase().split(/\W+/).includes(it)) problems.push(`item ${it} appears in its own label`);
      if (isBlocked(it)) problems.push(`blocked item ${it}`);
    }
  }
  return problems;
}
// Given a 16x4 membership-plausibility matrix from an independent judge (e.g. a second model
// call that never saw the answer key), measure ambiguity: an item is a "red herring" if it
// plausibly fits another group; the puzzle is UNFAIR if some item fits another group at least
// as well as its own, so the intended partition is not the unique best one.
function groupingAmbiguity(puzzle, score, { herring = 0.5 } = {}) {
  const items = puzzle.groups.flatMap((g, gi) => g.items.map(it => ({ it, gi })));
  let herrings = 0; const unfair = [];
  items.forEach(({ it, gi }, k) => {
    const own = score[k][gi];
    const other = Math.max(...score[k].filter((_, j) => j !== gi));
    if (other >= herring) herrings++;
    if (other >= own) unfair.push(it);
  });
  return { herrings, unfair };
}

const API = {
  hashString, mulberry32, shuffleInPlace, frontEncode, frontDecode, gunzipBase64, ABSENT, PRESENT, CORRECT, scoreGuess, patternCode, decodePattern,
  filterCandidates, hardModeViolation, strictModeOk, encodeFeedback, bestGuessByEntropy, solveWithEntropy,
  buildTrie, wordsPlayableOn, findWordsInGrid, canTrace, findOccurrences, countOccurrences, makeWordSearch, DIRS8,
  buildLadderIndex, ladderBFS, ladderPath, signature, anagramIndex, scramble, letterMask, popcount,
  hivePuzzles, hiveScore, derangedKey, encipher, localDayNumber, dailyPick, findSlots, buildPatternIndex, fillCrossword,
  validateGroupingPuzzle, groupingAmbiguity, clueRuleViolations,
};
if (typeof module !== 'undefined') module.exports = API;

/* ------------------------------------------------------------------ *
 * Self-tests (node word-puzzles.code.js)
 * ------------------------------------------------------------------ */
if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
  const assert = require('assert');
  const fb = (g, a) => scoreGuess(g, a).join('');
  // --- feedback with duplicates ---
  assert.strictEqual(fb('eerie', 'crane'), '00102');   // only the exact E is marked; extra Es are absent
  assert.strictEqual(fb('geese', 'speed'), '01210');   // 2nd E correct, 1st E present, 3rd E absent
  assert.strictEqual(fb('geese', 'those'), '00022');   // naive "letter in word" logic would mark E,E present
  assert.strictEqual(fb('kebab', 'abbey'), '01211');
  assert.strictEqual(fb('llama', 'hello'), '11000');   // two Ls present (answer has two unmatched Ls)
  assert.strictEqual(fb('lolly', 'hello'), '01220');   // both answer Ls are matched exactly, so the leading L is absent
  assert.strictEqual(fb('allot', 'tolls'), '01211');
  assert.strictEqual(fb('abcde', 'abcde'), '22222');
  // packed code agrees with array version on random pairs
  const rng = mulberry32(42), abc = 'aabcdeeilnorst';
  for (let t = 0; t < 20000; t++) {
    let g = '', a = ''; for (let i = 0; i < 5; i++) { g += abc[Math.floor(rng() * abc.length)]; a += abc[Math.floor(rng() * abc.length)]; }
    assert.strictEqual(patternCode(g, a), encodeFeedback(scoreGuess(g, a)));
    // invariant: #(CORRECT+PRESENT) for a letter == min(count in guess, count in answer)
    const res = scoreGuess(g, a);
    for (const ch of new Set(g)) {
      const marked = [...g].filter((c, i) => c === ch && res[i] !== ABSENT).length;
      const cg = [...g].filter(c => c === ch).length, ca = [...a].filter(c => c === ch).length;
      assert.strictEqual(marked, Math.min(cg, ca));
    }
  }
  // hard mode
  const hist = [{ guess: 'crane', feedback: scoreGuess('crane', 'cache') }];   // c correct, a present, e correct
  assert.strictEqual(hardModeViolation(hist, 'chase'), null);
  assert.ok(hardModeViolation(hist, 'beach'));         // C moved from position 1
  assert.ok(hardModeViolation(hist, 'cline'));         // dropped the revealed A
  assert.ok(strictModeOk(hist, 'cache'));
  assert.ok(!strictModeOk(hist, 'chase'));             // chase keeps A where it was marked PRESENT: legal in hard mode, impossible as an answer
  // entropy solver on a toy list always finishes
  const toy = ['cigar', 'rebut', 'sissy', 'humph', 'awake', 'blush', 'focal', 'evade', 'naval', 'serve', 'heath', 'dwarf', 'model', 'karma', 'stink', 'grade', 'quiet', 'bench', 'abate', 'feign'];
  for (const ans of toy) assert.ok(solveWithEntropy(ans, toy, toy) <= 4);
  // --- trie grid finder vs brute force ---
  const dict = ['tea', 'eat', 'ate', 'tee', 'set', 'sea', 'seat', 'east', 'eats', 'teas', 'quest', 'quiet', 'quit', 'suit', 'tie', 'ties', 'site', 'zzz', 'stat', 'tat'];
  const tiles = ['s', 'e', 'a', 't', 'qu', 'i', 'e', 's', 't', 'x', 't', 'y', 'o', 'p', 'r', 'n']; // 4x4, one "qu" tile
  const trie = buildTrie(wordsPlayableOn(dict, tiles, 3));
  const got = findWordsInGrid(tiles, 4, 4, trie, 3);
  const expect = dict.filter(w => canTrace(w, tiles, 4, 4)).sort();
  assert.deepStrictEqual([...got.keys()].sort(), expect);
  for (const [w, p] of got) { assert.strictEqual(p.map(i => tiles[i]).join(''), w); assert.strictEqual(new Set(p).size, p.length); }
  assert.ok(got.has('quiet') && got.has('seat') && !got.has('stat'));
  // random grids: trie DFS == brute force
  const r2 = mulberry32(7), letters = 'eeeaaiioonrstlcdmpgbhuy';
  const bigDict = []; for (let k = 0; k < 3000; k++) { let w = ''; const L = 3 + Math.floor(r2() * 4); for (let i = 0; i < L; i++) w += letters[Math.floor(r2() * letters.length)]; bigDict.push(w); }
  for (let g = 0; g < 30; g++) {
    const t = []; for (let i = 0; i < 16; i++) t.push(letters[Math.floor(r2() * letters.length)]);
    const tr = buildTrie(wordsPlayableOn(bigDict, t, 3));
    assert.deepStrictEqual([...findWordsInGrid(t, 4, 4, tr, 3).keys()].sort(), [...new Set(bigDict.filter(w => canTrace(w, t, 4, 4)))].sort());
  }
  // --- word search ---
  const ws = makeWordSearch(['planet', 'comet', 'orbit', 'moon', 'star', 'nova', 'solar'], { rows: 9, cols: 9, seed: 3, blocklist: ['bad', 'rot'] });
  for (const w of ['planet', 'comet', 'orbit', 'moon', 'star', 'nova', 'solar']) assert.strictEqual(countOccurrences(ws.grid, 9, 9, w), 1);
  assert.strictEqual(countOccurrences(ws.grid, 9, 9, 'bad'), 0);
  assert.strictEqual(countOccurrences(ws.grid, 9, 9, 'rot'), 0);
  assert.strictEqual(countOccurrences('level'.split(''), 1, 5, 'level'), 1); // palindrome counted once
  // regression (added in verification): nested answers, reversed pairs and blocked substrings
  // inside vetted answers used to make the generator fail on every attempt
  for (const [wl, opt] of [[['sun', 'sunflower', 'moon', 'star'], {}], [['star', 'rats', 'moon'], {}], [['class', 'grass', 'moon'], { blocklist: ['ass'] }]]) {
    const g = makeWordSearch(wl, { rows: 10, cols: 10, seed: 4, ...opt });
    const cellsOf = p => { const s = new Set(); for (let k = 0; k < p.word.length; k++) s.add((p.row + p.dr * k) * 10 + p.col + p.dc * k); return s; };
    const sets = g.placements.map(cellsOf);
    for (const w of wl) for (const occ of findOccurrences(g.grid, 10, 10, w)) assert.ok(sets.some(s => occ.every(i => s.has(i))), `stray ${w}`);
    for (const b of opt.blocklist || []) for (const occ of findOccurrences(g.grid, 10, 10, b)) assert.ok(sets.some(s => occ.every(i => s.has(i))), `stray ${b}`);
  }
  // --- word ladder ---
  const lw = ['cold', 'cord', 'card', 'ward', 'warm', 'word', 'worm', 'wore', 'core', 'corm', 'aloof'];
  const li = buildLadderIndex(lw);
  const b = ladderBFS(li, 'cold');
  assert.strictEqual(b.dist.get('warm'), 4);
  assert.strictEqual(ladderPath(b, 'warm').length, 5);
  assert.ok(!b.dist.has('aloof'));
  // 4 shortest ladders: cord-card-ward, cord-word-ward, cord-word-worm, cord-corm-worm (each then -> warm)
  assert.strictEqual(b.count.get('warm'), 4);
  // --- anagrams / scramble ---
  const ai = anagramIndex(['listen', 'silent', 'enlist', 'tinsel', 'garden', 'danger', 'ranged', 'planet']);
  assert.strictEqual(ai.get(signature('planet')).length, 1);
  assert.strictEqual(ai.get(signature('silent')).length, 4);
  const set = new Set(['planet', 'platen']);
  const sc = scramble('planet', w => set.has(w), mulberry32(9), 0);
  assert.ok(sc && signature(sc) === signature('planet') && !set.has(sc) && [...sc].every((ch, i) => ch !== 'planet'[i]));
  // --- letter hive ---
  const hw = ['cabin', 'bacon', 'banc', 'cobia', 'coin', 'icon', 'bionic', 'conic', 'nabob', 'cabinet', 'abbot', 'iconic', 'bannock', 'tonic', 'action', 'cation', 'bonita', 'obtain', 'baton', 'cantonbic'];
  const hp = hivePuzzles(hw, { minWords: 5, maxWords: 50 });
  assert.ok(hp.length > 0);
  for (const p of hp) for (const w of p.words) {
    assert.ok(w.includes(p.center) && [...w].every(ch => p.letters.includes(ch)));
    assert.ok(p.pangrams.every(pg => new Set(pg).size === 7));
  }
  // --- cryptogram ---
  const key = derangedKey(mulberry32(5));
  assert.strictEqual(new Set(key).size, 26);
  for (let i = 0; i < 26; i++) assert.notStrictEqual(key[i], String.fromCharCode(97 + i));
  const ct = encipher('Hello, World!', key);
  const inv = {}; for (let i = 0; i < 26; i++) inv[key[i]] = String.fromCharCode(97 + i);
  assert.strictEqual(ct.replace(/[a-z]/gi, ch => { const d = inv[ch.toLowerCase()]; return ch === ch.toLowerCase() ? d : d.toUpperCase(); }), 'Hello, World!');
  // --- daily rotation ---
  const items = [...Array(50).keys()].map(i => 'w' + i);
  const lastSeen = new Map();
  for (let d = 0; d < 50 * 4; d++) {
    const it = dailyPick(items, d, { seed: 'test', gap: 20 });
    if (lastSeen.has(it)) assert.ok(d - lastSeen.get(it) > 20, `repeat too soon on day ${d}`);
    lastSeen.set(it, d);
  }
  for (let c = 0; c < 4; c++) {                     // every cycle uses every item exactly once
    const s = new Set(); for (let d = c * 50; d < (c + 1) * 50; d++) s.add(dailyPick(items, d, { seed: 'test', gap: 20 }));
    assert.strictEqual(s.size, 50);
  }
  assert.strictEqual(localDayNumber(new Date(2026, 11, 10, 23, 59)), localDayNumber(new Date(2026, 11, 10, 0, 1)));
  // --- crossword fill ---
  const square = ['heart', 'ember', 'abuse', 'resin', 'trend'];          // a known double word square
  const extra = ['hears', 'embed', 'abase', 'reins', 'tread', 'hater', 'eaten', 'arson', 'debts', 'rents'];
  const filled = fillCrossword(['.....', '.....', '.....', '.....', '.....'], [...extra, ...square], { allowRepeats: true });
  assert.ok(filled);
  const rowsOk = filled.rows.every(r => [...extra, ...square].includes(r));
  const colsOk = [0, 1, 2, 3, 4].every(c => [...extra, ...square].includes(filled.rows.map(r => r[c]).join('')));
  assert.ok(rowsOk && colsOk);
  // fixed letters are respected, every slot is a dictionary word, no repeats
  const vocab = [...extra, ...square];
  const fixed = fillCrossword(['h....', '.....', '..u..', '.....', '.....'], vocab, { allowRepeats: true });
  assert.ok(fixed && fixed.rows[0][0] === 'h' && fixed.rows[2][2] === 'u');
  for (const s of findSlots(fixed.rows.map(r => r.replace(/[a-z]/g, '.')))) assert.ok(vocab.includes(s.cells.map(([r, c]) => fixed.rows[r][c]).join('')));
  assert.strictEqual(fillCrossword(['.....', '.....', '.....', '.....', '.....'], vocab), null); // the only fills reuse words
  // --- grouping validator ---
  const pz = { groups: [
    { label: 'Things with keys', items: ['PIANO', 'MAP', 'LOCK', 'KEYBOARD'] },
    { label: 'Bird actions', items: ['FLY', 'PECK', 'NEST', 'PERCH'] },
    { label: 'Fish', items: ['BASS', 'SOLE', 'PERCH2', 'PIKE'] },
    { label: 'Card games', items: ['SNAP', 'RUMMY', 'POKER', 'BRIDGE'] }] };
  assert.deepStrictEqual(validateGroupingPuzzle(pz), []);
  const bad = JSON.parse(JSON.stringify(pz)); bad.groups[0].items[1] = 'PIANO';
  assert.ok(validateGroupingPuzzle(bad).some(p => p.startsWith('duplicate')));
  // --- clue hygiene ---
  assert.deepStrictEqual(clueRuleViolations('Place to buy bread', 'bakery'), []);
  assert.ok(clueRuleViolations('Where a baker works', 'bakery').some(p => p.includes('root')));
  assert.ok(clueRuleViolations('Ocean liner', 'liner').some(p => p.includes('inside')));
  assert.ok(clueRuleViolations('Opposite of cold', 'warm', ['cold']).some(p => p.includes('another grid answer')));
  assert.deepStrictEqual(clueRuleViolations('Opposite of cold', 'warm', ['heat']), []);
  // --- packing round trip (sync part here, async gzip part below) ---
  const sample = ['a', 'aa', 'aah', 'aahed', 'abacus', 'abaci', 'zebra', 'zebras'].sort();
  assert.deepStrictEqual(frontDecode(frontEncode(sample)), sample);
  const zlib = require('zlib');
  const packed = zlib.gzipSync(Buffer.from(frontEncode(sample))).toString('base64');
  gunzipBase64(packed).then(txt => {
    assert.deepStrictEqual(frontDecode(txt), sample);
    console.log('word-puzzles.code.js: all self-tests passed');
  }).catch(e => { console.error(e); process.exit(1); });
}
