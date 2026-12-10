// beam.js - light-beam / mirror puzzles on a square grid.
// Cells: '.' empty, '#' wall (absorbs), '/' '\\' fixed two-sided mirrors, 'T' target (beam passes through),
// 'M' mirror whose orientation the player chooses (rotate mode).
// Two rule sets:
//  - rotate mode: mirror cells are given; the player flips each between '/' and '\\'. Small finite space
//    (2^m), ideal for tap-to-flip on phones.
//  - place mode: the player places up to K mirrors on empty cells. Larger space; needs a node cap.
// In both, a solution only fixes the mirrors the beam actually touches; untouched mirrors are free.
// The solvers decide each choice the first time the beam reaches that cell, so every consistent
// configuration is visited exactly once. Generators plant a path, then add targets/walls that kill
// rival solutions (never the planted one) until the solution is unique.
'use strict';

const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1]; // 0 up, 1 right, 2 down, 3 left
const SLASH = [1, 0, 3, 2], BACK = [3, 2, 1, 0]; // '/' and '\\' reflections of a heading
const turn = (ch, d) => (ch === '/' ? SLASH[d] : ch === '\\' ? BACK[d] : d);

/** Trace from source {r,c,d}: the beam leaves the source cell heading d. */
function trace(grid, src, maxSteps = 100000) {
  const H = grid.length, W = grid[0].length;
  let r = src.r, c = src.c, d = src.d;
  const visited = [], seen = new Set(), lit = new Set();
  for (let step = 0; step < maxSteps; step++) {
    r += DR[d]; c += DC[d];
    if (r < 0 || r >= H || c < 0 || c >= W) return { visited, lit, end: 'exit' };
    const s = r * W + c, ch = grid[r][c];
    if (seen.has(s * 4 + d)) return { visited, lit, end: 'loop' };
    seen.add(s * 4 + d); visited.push(s);
    if (ch === '#') return { visited, lit, end: 'wall' };
    if (ch === 'T') lit.add(s);
    d = turn(ch, d);
  }
  return { visited, lit, end: 'limit' };
}

/**
 * Generic DFS solver. mode 'rotate': cells 'M' are choice points with options ['/', '\\'].
 * mode 'place': cells '.' are choice points with options ['.', '/', '\\'] while mirrors remain.
 * Returns {count, solutions (first `keep`, as [{r,c,ch}] of mirrors the beam touched), nodes, aborted}.
 */
function solve(grid, src, { mode = 'rotate', maxMirrors = Infinity, limit = Infinity, keep = 4, nodeCap = 5e6 } = {}) {
  const H = grid.length, W = grid[0].length;
  const g = grid.map((row) => (typeof row === 'string' ? row.split('') : row.slice()));
  let nTargets = 0; for (const row of g) for (const ch of row) if (ch === 'T') nTargets++;
  const seen = new Uint8Array(H * W * 4), litMark = new Uint8Array(H * W), choice = new Map();
  let count = 0, nodes = 0, aborted = false; const solutions = [];
  const undo = [];
  function finish(lit) {
    if (lit !== nTargets) return;
    count++;
    if (solutions.length < keep) solutions.push([...choice].filter(([, v]) => v !== '.').map(([s, v]) => ({ r: Math.floor(s / W), c: s % W, ch: v })));
  }
  function run(r, c, d, left, lit) {
    const mark = undo.length;
    for (;;) {
      if (++nodes > nodeCap) { aborted = true; break; }
      r += DR[d]; c += DC[d];
      if (r < 0 || r >= H || c < 0 || c >= W) { finish(lit); break; }
      const s = r * W + c, sk = s * 4 + d;
      if (seen[sk]) { finish(lit); break; } // loop: the beam never leaves; judge what it lit
      seen[sk] = 1; undo.push(sk);
      let ch = g[r][c];
      if (ch === '#') { finish(lit); break; }
      if (ch === 'T' && !litMark[s]) { litMark[s] = 1; undo.push(-1 - s); lit++; }
      const isChoice = (mode === 'rotate' && ch === 'M') || (mode === 'place' && ch === '.');
      if (isChoice) {
        if (choice.has(s)) ch = choice.get(s);
        else {
          const opts = mode === 'rotate' ? ['/', '\\'] : left > 0 ? ['.', '/', '\\'] : ['.'];
          if (opts.length === 1) { ch = '.'; }
          else {
            for (const o of opts) {
              choice.set(s, o);
              run(r, c, turn(o, d), left - (o === '.' || mode === 'rotate' ? 0 : 1), lit);
              choice.delete(s);
              if (count >= limit || aborted) break;
            }
            break;
          }
        }
      }
      d = turn(ch, d);
    }
    while (undo.length > mark) { const u = undo.pop(); if (u >= 0) seen[u] = 0; else litMark[-1 - u] = 0; }
  }
  run(src.r, src.c, src.d, maxMirrors, 0);
  return { count, solutions, nodes, aborted };
}

/**
 * Generate a unique puzzle.
 * opts: W, H, mirrors (turns in the planted path), targets (initial), decoys (rotate mode: extra 'M' cells
 * off the path), mode, maxTargets (cap before walls are used), maxTries.
 */
function generate(rng, { W = 7, H = 7, mirrors = 4, targets = 1, decoys = 3, mode = 'rotate', maxTargets = 4, maxTries = 300, nodeCap = 2e6 } = {}) {
  for (let attempt = 1; attempt <= maxTries; attempt++) {
    const plant = Array.from({ length: H }, () => new Array(W).fill('.'));
    const src = { r: rng.int(H), c: -1, d: 1 };
    let r = src.r, c = src.c, d = src.d, turns = 0, ok = false; const path = [], mirrorCells = new Set();
    for (let step = 0; step < W * H * 2; step++) {
      r += DR[d]; c += DC[d];
      if (r < 0 || r >= H || c < 0 || c >= W) { ok = turns === mirrors; break; }
      const s = r * W + c;
      if (mirrorCells.has(s)) break;
      path.push(s);
      if (turns < mirrors && rng.next() < 0.35) { const ch = rng.next() < 0.5 ? '/' : '\\'; plant[r][c] = ch; mirrorCells.add(s); turns++; d = turn(ch, d); }
    }
    if (!ok) continue;
    const onPath = new Set(path), nonMirror = path.filter((s) => !mirrorCells.has(s));
    if (nonMirror.length < targets + 1) continue;
    const puzzle = plant.map((row) => row.map((ch) => (ch === '/' || ch === '\\' ? (mode === 'rotate' ? 'M' : '.') : ch)));
    const setT = (s) => { puzzle[Math.floor(s / W)][s % W] = 'T'; plant[Math.floor(s / W)][s % W] = 'T'; };
    setT(nonMirror[nonMirror.length - 1]);
    let nT = 1; while (nT < targets) { const s = rng.pick(nonMirror); if (puzzle[Math.floor(s / W)][s % W] !== 'T') { setT(s); nT++; } }
    if (mode === 'rotate') { // decoy mirror cells off the planted path
      const free = []; for (let s = 0; s < W * H; s++) if (!onPath.has(s)) free.push(s);
      rng.shuffle(free).slice(0, decoys).forEach((s) => { puzzle[Math.floor(s / W)][s % W] = 'M'; });
    }
    let walls = 0;
    const plantedMatches = (sol) => sol.length === mirrorCells.size && sol.every(({ r, c, ch }) => plant[r][c] === ch);
    for (let guard = 0; guard < W * H; guard++) {
      const res = solve(puzzle, src, { mode, maxMirrors: mirrors, limit: 2, keep: 2, nodeCap });
      if (res.aborted) break;
      if (res.count === 1) {
        const full = solve(puzzle, src, { mode, maxMirrors: mirrors, nodeCap });
        return { grid: puzzle.map((row) => row.join('')), src, mode, mirrors, solution: res.solutions[0], targets: nT, walls, attempt, nodes: full.nodes };
      }
      const rival = res.solutions.find((sol) => !plantedMatches(sol));
      if (!rival) break;
      const rg = puzzle.map((row) => row.map((ch) => (ch === 'M' ? '\\' : ch)));
      for (const { r, c, ch } of rival) rg[r][c] = ch;
      const rivalLit = new Set(trace(rg, src).visited);
      const newTarget = nonMirror.filter((s) => !rivalLit.has(s) && puzzle[Math.floor(s / W)][s % W] === '.');
      if (nT < maxTargets && newTarget.length) { setT(rng.pick(newTarget)); nT++; continue; }
      const wallCells = [...rivalLit].filter((s) => !onPath.has(s) && puzzle[Math.floor(s / W)][s % W] === '.');
      if (!wallCells.length) break;
      const s = rng.pick(wallCells); puzzle[Math.floor(s / W)][s % W] = '#'; walls++;
    }
  }
  return null;
}

if (typeof module !== 'undefined') module.exports = { trace, solve, generate, turn, SLASH, BACK, DR, DC };
