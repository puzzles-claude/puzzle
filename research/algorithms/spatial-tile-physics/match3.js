// match3.js - generic swap-to-match-3 mechanics: board generation without initial matches,
// move detection, guaranteed-move reshuffle, cascades with seeded refill, and a finite
// "clear the board" puzzle mode (gravity, no refill) with an exact memoised solver.
// Board: array of rows, each an array of ints (colour 0..k-1, -1 = empty). Plain ES2020.
'use strict';

const clone = (b) => b.map((row) => row.slice());

/** Fill row-major; forbid a colour that would complete 3-in-a-row to the left or 3-in-a-column above. */
function generateNoMatch(rng, rows, cols, k) {
  if (k < 3) throw new Error('need k >= 3 colours');
  const b = Array.from({ length: rows }, () => new Array(cols).fill(-1));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const banned = new Set();
    if (c >= 2 && b[r][c - 1] === b[r][c - 2]) banned.add(b[r][c - 1]);
    if (r >= 2 && b[r - 1][c] === b[r - 2][c]) banned.add(b[r - 1][c]);
    let v;
    do { v = rng.int(k); } while (banned.has(v));
    b[r][c] = v;
  }
  return b;
}

/** All cells in horizontal/vertical runs of >= 3 equal non-empty colours. Returns {cells:Set<r*cols+c>, runs}. */
function findMatches(b) {
  const rows = b.length, cols = b[0].length, cells = new Set(), runs = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols;) {
    let e = c + 1; while (e < cols && b[r][e] === b[r][c]) e++;
    if (b[r][c] >= 0 && e - c >= 3) { runs.push({ dir: 'h', r, c, len: e - c, color: b[r][c] }); for (let x = c; x < e; x++) cells.add(r * cols + x); }
    c = e;
  }
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows;) {
    let e = r + 1; while (e < rows && b[e][c] === b[r][c]) e++;
    if (b[r][c] >= 0 && e - r >= 3) { runs.push({ dir: 'v', r, c, len: e - r, color: b[r][c] }); for (let y = r; y < e; y++) cells.add(y * cols + c); }
    r = e;
  }
  return { cells, runs };
}
/** Does cell (r,c) sit in a run of >= 3? (local test, O(1)) */
function matchAt(b, r, c) {
  const v = b[r][c]; if (v < 0) return false;
  const rows = b.length, cols = b[0].length;
  let h = 1; for (let x = c - 1; x >= 0 && b[r][x] === v; x--) h++; for (let x = c + 1; x < cols && b[r][x] === v; x++) h++;
  if (h >= 3) return true;
  let w = 1; for (let y = r - 1; y >= 0 && b[y][c] === v; y--) w++; for (let y = r + 1; y < rows && b[y][c] === v; y++) w++;
  return w >= 3;
}
/** Every adjacent swap that creates at least one match. Returns [[r1,c1,r2,c2],...]. */
function validMoves(b, firstOnly = false) {
  const rows = b.length, cols = b[0].length, out = [];
  const trySwap = (r1, c1, r2, c2) => {
    if (b[r1][c1] === b[r2][c2] || b[r1][c1] < 0 || b[r2][c2] < 0) return false;
    let t = b[r1][c1]; b[r1][c1] = b[r2][c2]; b[r2][c2] = t;
    const ok = matchAt(b, r1, c1) || matchAt(b, r2, c2);
    t = b[r1][c1]; b[r1][c1] = b[r2][c2]; b[r2][c2] = t;
    return ok;
  };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (c + 1 < cols && trySwap(r, c, r, c + 1)) { out.push([r, c, r, c + 1]); if (firstOnly) return out; }
    if (r + 1 < rows && trySwap(r, c, r + 1, c)) { out.push([r, c, r + 1, c]); if (firstOnly) return out; }
  }
  return out;
}
const hasMove = (b) => validMoves(b, true).length > 0;

/** Shuffle the existing pieces until the board has no match and at least one move (keeps colour counts). */
function reshuffle(rng, b, maxTries = 1000) {
  const rows = b.length, cols = b[0].length;
  const flat = b.flat();
  for (let t = 1; t <= maxTries; t++) {
    rng.shuffle(flat);
    const nb = Array.from({ length: rows }, (_, r) => flat.slice(r * cols, r * cols + cols));
    if (findMatches(nb).cells.size === 0 && hasMove(nb)) return { board: nb, tries: t };
  }
  return null;
}
/** Generate a no-match board that has at least one move (regenerate until it does). */
function generatePlayable(rng, rows, cols, k) {
  for (let t = 1; ; t++) { const b = generateNoMatch(rng, rows, cols, k); if (hasMove(b)) return { board: b, tries: t }; }
}

/** Remove matched cells, apply gravity, refill from the top with refill(r,c) (seeded) or leave empty. */
function collapse(b, cells, refill) {
  const rows = b.length, cols = b[0].length;
  for (const id of cells) b[Math.floor(id / cols)][id % cols] = -1;
  for (let c = 0; c < cols; c++) {
    let w = rows - 1;
    for (let r = rows - 1; r >= 0; r--) if (b[r][c] >= 0) { b[w][c] = b[r][c]; if (w !== r) b[r][c] = -1; w--; }
    for (let r = w; r >= 0; r--) b[r][c] = refill ? refill(r, c) : -1;
  }
}
/** Play a swap and resolve cascades. Returns {board, cleared, cascades} (cascades = number of match waves). */
function playMove(b, move, refill) {
  const nb = clone(b), [r1, c1, r2, c2] = move;
  const t = nb[r1][c1]; nb[r1][c1] = nb[r2][c2]; nb[r2][c2] = t;
  let cleared = 0, cascades = 0;
  for (;;) {
    const { cells } = findMatches(nb);
    if (cells.size === 0) break;
    cascades++; cleared += cells.size;
    collapse(nb, cells, refill);
  }
  return { board: nb, cleared, cascades };
}

// ---------- finite puzzle mode: clear every tile, gravity, no refill ----------
const boardKey = (b) => b.map((row) => row.map((v) => (v < 0 ? '.' : String.fromCharCode(97 + v))).join('')).join('/');
/**
 * Minimum number of swaps that clears the whole board (no refill), or -1 if impossible within maxMoves.
 * Also counts how many first moves lead to an optimal win (a difficulty signal). Memoised DFS (IDDFS).
 */
function solveClear(b, maxMoves = 6, nodeCap = 2e6) {
  let nodes = 0;
  const memo = new Map(); // key -> max depth already proven insufficient
  const empty = (x) => x.every((row) => row.every((v) => v < 0));
  function dfs(x, depth) {
    if (empty(x)) return true;
    if (depth === 0 || ++nodes > nodeCap) return false;
    // colour-count pruning: a colour with 1 or 2 tiles left can never be cleared
    const cnt = new Map(); for (const row of x) for (const v of row) if (v >= 0) cnt.set(v, (cnt.get(v) || 0) + 1);
    for (const n of cnt.values()) if (n < 3) return false;
    const k = boardKey(x); if ((memo.get(k) ?? -1) >= depth) return false;
    for (const m of validMoves(x)) if (dfs(playMove(x, m, null).board, depth - 1)) return true;
    memo.set(k, depth);
    return false;
  }
  for (let d = 1; d <= maxMoves; d++) {
    if (dfs(b, d)) {
      const winningFirst = validMoves(b).filter((m) => { memo.clear(); return dfs(playMove(b, m, null).board, d - 1); }).length;
      return { moves: d, winningFirstMoves: winningFirst, totalFirstMoves: validMoves(b).length, nodes };
    }
    if (nodes > nodeCap) return { moves: -1, aborted: true, nodes };
  }
  return { moves: -1, nodes };
}

if (typeof module !== 'undefined') module.exports = { generateNoMatch, findMatches, matchAt, validMoves, hasMove, reshuffle, generatePlayable, collapse, playMove, solveClear, boardKey, clone };
