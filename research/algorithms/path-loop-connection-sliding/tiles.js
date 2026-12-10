// tiles.js - numbered sliding-tile puzzles (8-, 15-, 24-puzzle family) on a w x h board.
// Solvability parity test, uniform random solvable start, optimal IDA* solver with
// Manhattan distance + linear conflict (admissible: 2 moves per tile that must leave its line).
// Board: array of length w*h, values 1..n-1 for tiles, 0 for the blank; goal = 1..n-1 then blank.
'use strict';
const { makeRng } = require('./rng.js');

function permParity(a) {           // parity of the permutation a (values 0..n-1), via cycle count
  const n = a.length, seen = new Uint8Array(n);
  let cycles = 0;
  for (let i = 0; i < n; i++) if (!seen[i]) { cycles++; for (let j = i; !seen[j]; j = a[j]) seen[j] = 1; }
  return (n - cycles) & 1;
}

// Johnson & Story invariant: (permutation parity of all w*h squares, blank included) XOR
// (taxicab distance of the blank from its goal corner) is preserved by every move.
// Goal: tile t at index t-1, blank at index n-1.
function isSolvable(board, w, h) {
  const n = w * h;
  const perm = board.map((v) => (v === 0 ? n - 1 : v - 1));   // where each square's content belongs
  const b = board.indexOf(0);
  const taxi = (w - 1 - (b % w)) + (h - 1 - ((b / w) | 0));
  return (permParity(perm) ^ (taxi & 1)) === 0;
}

// Uniform over solvable boards: random permutation; if unsolvable, swap two tiles (not the blank).
function randomSolvable(w, h, seed) {
  const rng = makeRng(seed);
  const n = w * h;
  for (;;) {
    const b = rng.shuffle([...Array(n).keys()]);
    if (!isSolvable(b, w, h)) {                 // swapping two tiles flips the permutation parity
      const i = b[0] !== 0 ? 0 : 1;
      const j = b[i + 1] !== 0 ? i + 1 : i + 2;
      [b[i], b[j]] = [b[j], b[i]];
    }
    if (b.some((v, i) => v !== (i === n - 1 ? 0 : i + 1))) return b;
  }
}

function makeHeuristic(w, h) {
  const n = w * h;
  const gr = (t) => ((t - 1) / w) | 0, gc = (t) => (t - 1) % w;
  const lis = (seq) => {               // longest increasing subsequence length (tiny inputs)
    const tails = [];
    for (const x of seq) { let lo = 0, hi = tails.length; while (lo < hi) { const m = (lo + hi) >> 1; if (tails[m] < x) lo = m + 1; else hi = m; } tails[lo] = x; }
    return tails.length;
  };
  const rowLC = (b, r) => { const s = []; for (let c = 0; c < w; c++) { const t = b[r * w + c]; if (t && gr(t) === r) s.push(gc(t)); } return 2 * (s.length - lis(s)); };
  const colLC = (b, c) => { const s = []; for (let r = 0; r < h; r++) { const t = b[r * w + c]; if (t && gc(t) === c) s.push(gr(t)); } return 2 * (s.length - lis(s)); };
  const md = (t, i) => Math.abs(gr(t) - ((i / w) | 0)) + Math.abs(gc(t) - (i % w));
  const full = (b, useLC = true) => {
    let s = 0;
    for (let i = 0; i < n; i++) if (b[i]) s += md(b[i], i);
    if (useLC) { for (let r = 0; r < h; r++) s += rowLC(b, r); for (let c = 0; c < w; c++) s += colLC(b, c); }
    return s;
  };
  return { md, rowLC, colLC, full };
}

// Optimal solver. Returns { moves, path: [tile numbers moved], nodes }.
function solveIDA(board, w, h, { useLC = true, maxNodes = 5e8 } = {}) {
  const b = board.slice();
  const H = makeHeuristic(w, h);
  let blank = b.indexOf(0), nodes = 0;
  const path = [];
  const FOUND = -1;
  const dirs = [-w, w, -1, 1];
  const search = (g, bound, hval, prevBlank) => {
    nodes++;
    const f = g + hval;
    if (f > bound) return f;
    if (hval === 0) return FOUND;
    if (nodes > maxNodes) throw new Error('node limit');
    let min = Infinity;
    const br = (blank / w) | 0, bc = blank % w;
    for (const d of dirs) {
      const q = blank + d;
      if (q === prevBlank) continue;                               // never undo the last move
      if (d === -1 && bc === 0) continue; if (d === 1 && bc === w - 1) continue;
      if (q < 0 || q >= w * h) continue;
      const t = b[q];
      // tile t moves from q to blank
      let nh = hval - H.md(t, q) + H.md(t, blank);
      if (useLC) {
        if (d === -1 || d === 1) nh -= H.colLC(b, q % w) + H.colLC(b, bc);
        else nh -= H.rowLC(b, (q / w) | 0) + H.rowLC(b, br);
      }
      b[blank] = t; b[q] = 0; const old = blank; blank = q;
      if (useLC) {
        if (d === -1 || d === 1) nh += H.colLC(b, q % w) + H.colLC(b, bc);
        else nh += H.rowLC(b, (q / w) | 0) + H.rowLC(b, br);
      }
      path.push(t);
      const res = search(g + 1, bound, nh, old);
      if (res === FOUND) return FOUND;
      if (res < min) min = res;
      path.pop();
      blank = old; b[q] = t; b[blank] = 0;
    }
    return min;
  };
  if (!isSolvable(board, w, h)) return null;
  let h0 = H.full(b, useLC), bound = h0;
  for (;;) {
    const res = search(0, bound, h0, -1);
    if (res === FOUND) return { moves: path.length, path: path.slice(), nodes };
    bound = res;
  }
}

if (typeof module !== 'undefined') module.exports = { permParity, isSolvable, randomSolvable, makeHeuristic, solveIDA };
