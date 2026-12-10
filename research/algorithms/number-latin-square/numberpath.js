// numberpath.js - consecutive-number path puzzles on a w x h grid.
// mode 'orth' = 4-neighbour paths (the Numbrix-style rule), 'king' = 8-neighbour (the Hidato-style rule).
// Both product names are registered trademarks: ship under an original name.
// Solution = random Hamiltonian path made by backbite moves (Mansfield; Oberdorf et al. 2006),
// numbered 1..w*h; clues are removed in random order while the solution stays unique.
'use strict';

function makeGrid(w, h, mode = 'orth') {
  const C = w * h, nb = [];
  const dirs = mode === 'king' ? [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]] : [[1,0],[-1,0],[0,1],[0,-1]];
  for (let i = 0; i < C; i++) {
    const x = i % w, y = (i / w) | 0, out = [];
    for (const [dx, dy] of dirs) { const X = x + dx, Y = y + dy; if (X >= 0 && X < w && Y >= 0 && Y < h) out.push(Y * w + X); }
    nb.push(out);
  }
  const dist = mode === 'king'
    ? (a, b) => Math.max(Math.abs(a % w - b % w), Math.abs(((a / w) | 0) - ((b / w) | 0)))
    : (a, b) => Math.abs(a % w - b % w) + Math.abs(((a / w) | 0) - ((b / w) | 0));
  return { w, h, C, nb, dist, parity: mode !== 'king', maxDeg: dirs.length };
}

// Random Hamiltonian path via backbite moves, starting from a serpentine ("plough") path.
// Each step proposes one of maxDeg direction slots (4 or 8) uniformly; an off-board slot or the
// tail's own predecessor means "stay". This makes every move and its inverse equally likely, so the
// chain satisfies detailed balance with a uniform target (the boundary correction of Oberdorf et al.
// 2006). Picking uniformly among on-board neighbours instead over-samples paths whose ends lie in
// the interior (about 2:1 on a 3x3 grid; fixed in verification 2026-12-10).
function randomHamiltonianPath(g, rng, moves = 50 * g.C) {
  const path = [];
  for (let y = 0; y < g.h; y++) for (let k = 0; k < g.w; k++) path.push(y * g.w + (y % 2 ? g.w - 1 - k : k));
  const pos = new Int32Array(g.C); path.forEach((c, i) => { pos[c] = i; });
  const reverse = (i, j) => { while (i < j) { const a = path[i], b = path[j]; path[i] = b; path[j] = a; pos[b] = i; pos[a] = j; i++; j--; } };
  const last = g.C - 1, slots = g.maxDeg || 4;
  for (let m = 0; m < moves; m++) {
    if (rng.next() < 0.5) reverse(0, last);           // act on a random end
    const tail = path[last], k = rng.int(slots);
    if (k >= g.nb[tail].length) continue;             // off-board slot: stay
    const u = g.nb[tail][k];
    const i = pos[u];
    if (i === last - 1) continue;                      // already linked to the tail
    reverse(i + 1, last);                              // add edge tail-u, drop edge (path[i], path[i+1])
  }
  return path;                                         // path[k] = cell holding number k+1
}

// Count solutions (limit 2) of a clue grid: clues[cell] = number or 0.
function countPathSolutions(g, clues, { limit = 2, maxNodes = 2e5 } = {}) {
  const N = g.C, posOf = new Int32Array(N + 2).fill(-1);
  clues.forEach((v, c) => { if (v) posOf[v] = c; });
  const nextClue = new Int32Array(N + 2).fill(0);     // smallest clue value >= k
  for (let k = N, nc = 0; k >= 1; k--) { if (posOf[k] >= 0) nc = k; nextClue[k] = nc; }
  const used = new Uint8Array(N); let count = 0, nodes = 0, aborted = false;
  const reachable = (cell, k) => {                    // can `cell` hold k given the next clue after k?
    const v = nextClue[k + 1]; if (!v) return true;
    const d = g.dist(cell, posOf[v]), steps = v - k;
    return d <= steps && (!g.parity || (steps - d) % 2 === 0);
  };
  function dfs(cell, k) {
    if (++nodes > maxNodes) { aborted = true; return; }
    if (k === N) { count++; return; }
    used[cell] = 1;
    const target = posOf[k + 1];
    if (target >= 0) {
      if (!used[target] && g.nb[cell].includes(target)) dfs(target, k + 1);
    } else {
      for (const nb of g.nb[cell]) {
        if (used[nb] || clues[nb] || !reachable(nb, k + 1)) continue;
        dfs(nb, k + 1);
        if (count >= limit || aborted) break;
      }
    }
    used[cell] = 0;
  }
  const starts = posOf[1] >= 0 ? [posOf[1]] : [...Array(N).keys()].filter((c) => !clues[c] && reachable(c, 1));
  for (const s of starts) { dfs(s, 1); if (count >= limit || aborted) break; }
  return { count, nodes, aborted };
}

function generateNumberPath(w, h, rng, { mode = 'orth', keepEnds = true } = {}) {
  const g = makeGrid(w, h, mode), path = randomHamiltonianPath(g, rng);
  const solution = new Array(g.C); path.forEach((c, k) => { solution[c] = k + 1; });
  const clues = solution.slice();
  for (const c of rng.shuffle([...Array(g.C).keys()])) {
    if (keepEnds && (solution[c] === 1 || solution[c] === g.C)) continue;
    const v = clues[c]; clues[c] = 0;
    const r = countPathSolutions(g, clues);
    if (r.aborted || r.count !== 1) clues[c] = v;     // unproven uniqueness counts as "keep the clue"
  }
  return { w, h, mode, solution, clues };
}

if (typeof module !== 'undefined') module.exports = { makeGrid, randomHamiltonianPath, countPathSolutions, generateNumberPath };
