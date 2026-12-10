// merge.js - generic slide-and-merge mechanic on a grid: every tile slides as far as possible in the
// chosen direction; two equal tiles that meet merge into the next tier (each tile merges at most once
// per move). Tiles are stored as tiers (1, 2, 3, ...) so a template can render shapes, colours or
// words instead of powers of two. Includes seeded spawning and a deterministic no-spawn puzzle mode
// with an exact BFS solver. Plain ES2020.
'use strict';

const DIRS = { left: [0, -1], right: [0, 1], up: [-1, 0], down: [1, 0] };

/** Slide one line toward index 0. Returns {line, moved, merges, gained}. 0 = empty, -1 = wall (tiles stop at walls). */
function slideLine(line) {
  const w = line.indexOf(-1);
  if (w >= 0) { // split at the first wall and slide each part independently
    const a = slideLine(line.slice(0, w)), b = slideLine(line.slice(w + 1));
    return { line: a.line.concat([-1], b.line), moved: a.moved || b.moved, merges: a.merges + b.merges, gained: a.gained + b.gained };
  }
  const tiles = line.filter((v) => v > 0), out = [];
  let merges = 0, gained = 0;
  for (let i = 0; i < tiles.length; i++) {
    if (i + 1 < tiles.length && tiles[i] === tiles[i + 1]) { out.push(tiles[i] + 1); merges++; gained += 2 ** (tiles[i] + 1); i++; }
    else out.push(tiles[i]);
  }
  while (out.length < line.length) out.push(0);
  const moved = out.some((v, i) => v !== line[i]);
  return { line: out, moved, merges, gained };
}
/** Apply a move to a rows x cols board (array of arrays). Returns {board, moved, merges, gained}. */
function move(board, dir) {
  const R = board.length, C = board[0].length, b = board.map((r) => r.slice());
  let moved = false, merges = 0, gained = 0;
  const lines = dir === 'left' || dir === 'right' ? R : C, n = dir === 'left' || dir === 'right' ? C : R;
  for (let k = 0; k < lines; k++) {
    const idx = Array.from({ length: n }, (_, i) => {
      const j = dir === 'right' || dir === 'down' ? n - 1 - i : i;
      return dir === 'left' || dir === 'right' ? [k, j] : [j, k];
    });
    const res = slideLine(idx.map(([r, c]) => board[r][c]));
    res.line.forEach((v, i) => { const [r, c] = idx[i]; b[r][c] = v; });
    moved = moved || res.moved; merges += res.merges; gained += res.gained;
  }
  return { board: b, moved, merges, gained };
}
const canMove = (b) => Object.keys(DIRS).some((d) => move(b, d).moved);
/** Spawn one tile on a random empty cell. tierProbs e.g. [[1, 0.9], [2, 0.1]]. */
function spawn(rng, board, tierProbs = [[1, 0.9], [2, 0.1]]) {
  const empty = []; board.forEach((row, r) => row.forEach((v, c) => { if (!v) empty.push([r, c]); }));
  if (!empty.length) return false;
  const [r, c] = rng.pick(empty);
  let x = rng.next(), t = tierProbs[tierProbs.length - 1][0];
  for (const [tier, p] of tierProbs) { if (x < p) { t = tier; break; } x -= p; }
  board[r][c] = t; return true;
}

// ---------- deterministic puzzle mode (no spawns) ----------
const key = (b) => b.map((r) => r.join('.')).join('/');
/**
 * BFS for the fewest moves to satisfy goal(board) with no spawning (fully deterministic).
 * Returns {moves, path:[dirs], states} or {moves:-1}.
 */
function solve(board, goal, maxStates = 2e5) {
  const start = key(board);
  const prev = new Map([[start, null]]);
  let frontier = [board];
  for (let depth = 0; frontier.length; depth++) {
    const next = [];
    for (const b of frontier) {
      if (goal(b)) {
        const path = []; let k = key(b);
        while (prev.get(k)) { const [pk, d] = prev.get(k); path.unshift(d); k = pk; }
        return { moves: depth, path, states: prev.size };
      }
      for (const d of Object.keys(DIRS)) {
        const res = move(b, d); if (!res.moved) continue;
        const k = key(res.board); if (prev.has(k)) continue;
        prev.set(k, [key(b), d]); next.push(res.board);
        if (prev.size > maxStates) return { moves: -1, aborted: true, states: prev.size };
      }
    }
    frontier = next;
  }
  return { moves: -1, states: prev.size };
}
const maxTier = (b) => Math.max(0, ...b.flat());
const tileCount = (b) => b.flat().filter((v) => v > 0).length; // walls (-1) and empties (0) excluded
/** Number of distinct shortest solutions (difficulty signal: 1 = a single narrow line). */
function countShortest(board, goal, depth) {
  let count = 0;
  (function dfs(b, d) {
    if (goal(b)) { if (d === 0) count++; return; }
    if (d === 0) return;
    for (const dir of Object.keys(DIRS)) { const r = move(b, dir); if (r.moved) dfs(r.board, d - 1); }
  })(board, depth);
  return count;
}

if (typeof module !== 'undefined') module.exports = { DIRS, slideLine, move, canMove, spawn, solve, maxTier, tileCount, countShortest, key };
