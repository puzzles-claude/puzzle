// slide.js - traffic-jam sliding-block puzzles (cars/trucks slide along their own axis;
// free the primary piece "A" through the exit on the right of its row).
// BFS solver (optimal in "moves": one piece sliding any distance = 1 move), whole-cluster
// analysis (distance-to-goal for every reachable state), and a random generator that returns
// the hardest state of a cluster - the approach Michael Fogleman used to build his database.
// Board text format (Fogleman's): row-major, 'o' or '.' empty, 'x' fixed wall, 'A' primary, 'B'..'Z' others.
'use strict';
const { makeRng } = require('./rng.js');

function parse(text, w = 6, h = 6) {
  const t = text.replace(/\s+/g, '');
  if (t.length !== w * h) throw new Error('bad board length');
  const cells = {};
  const walls = new Uint8Array(w * h);
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === 'o' || ch === '.') continue;
    if (ch === 'x') { walls[i] = 1; continue; }
    (cells[ch] = cells[ch] || []).push(i);
  }
  const letters = Object.keys(cells).sort();      // 'A' first
  if (letters[0] !== 'A') throw new Error('no primary piece A');
  const pieces = letters.map((ch) => {
    const cs = cells[ch];
    const rows = cs.map((i) => (i / w) | 0), cols = cs.map((i) => i % w);
    const horiz = rows.every((r) => r === rows[0]);
    if (!horiz && !cols.every((c) => c === cols[0])) throw new Error('piece ' + ch + ' not straight');
    return horiz
      ? { ch, horiz, len: cs.length, fixed: rows[0], pos: Math.min(...cols) }
      : { ch, horiz, len: cs.length, fixed: cols[0], pos: Math.min(...rows) };
  });
  if (!pieces[0].horiz) throw new Error('primary piece must be horizontal');
  return { w, h, walls, pieces };
}

// state = array of piece offsets; key = mixed-radix integer (exact below 2^53 for <= 18 pieces on 6x6)
function makeCodec(board) {
  const B = Math.max(board.w, board.h);
  const n = board.pieces.length;
  const encode = (pos) => { let k = 0; for (let i = n - 1; i >= 0; i--) k = k * B + pos[i]; return k; };
  const decode = (k, out) => { for (let i = 0; i < n; i++) { out[i] = k % B; k = Math.floor(k / B); } return out; };
  return { encode, decode };
}

// all states one move away: yields [pieceIndex, newPos]
function forEachMove(board, pos, grid, fn) {
  const { w, h, walls, pieces } = board;
  grid.set(walls);
  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i];
    for (let k = 0; k < p.len; k++) grid[p.horiz ? p.fixed * w + pos[i] + k : (pos[i] + k) * w + p.fixed] = 1;
  }
  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i], s = pos[i], lim = p.horiz ? w : h;
    const at = (q) => (p.horiz ? p.fixed * w + q : q * w + p.fixed);
    for (let q = s - 1; q >= 0 && !grid[at(q)]; q--) fn(i, q);                 // left / up
    for (let q = s + p.len; q < lim && !grid[at(q)]; q++) fn(i, q - p.len + 1); // right / down
  }
}

const isGoal = (board, pos) => pos[0] + board.pieces[0].len === board.w;

// Optimal solve by BFS. Returns { moves, solution: [[pieceChar, delta], ...], explored } or null.
function solve(board, startPos = board.pieces.map((p) => p.pos)) {
  const { encode, decode } = makeCodec(board);
  const start = encode(startPos);
  const parent = new Map([[start, -1]]);
  const how = new Map();
  let frontier = [start];
  const pos = new Array(board.pieces.length), grid = new Uint8Array(board.w * board.h);
  if (isGoal(board, startPos)) return { moves: 0, solution: [], explored: 1 };
  for (let depth = 1; frontier.length; depth++) {
    const next = [];
    for (const k of frontier) {
      decode(k, pos);
      let found = -1;
      forEachMove(board, pos, grid, (i, q) => {
        if (found !== -1) return;
        const old = pos[i]; pos[i] = q;
        const nk = encode(pos);
        if (!parent.has(nk)) {
          parent.set(nk, k); how.set(nk, [board.pieces[i].ch, q - old]);
          if (isGoal(board, pos)) found = nk; else next.push(nk);
        }
        pos[i] = old;
      });
      if (found !== -1) {
        const solution = [];
        for (let s = found; parent.get(s) !== -1; s = parent.get(s)) solution.push(how.get(s));
        return { moves: depth, solution: solution.reverse(), explored: parent.size };
      }
    }
    frontier = next;
  }
  return null;
}

// Whole cluster: every state reachable from the start, and its distance (in moves) to the nearest goal.
// Moves are reversible, so one multi-source BFS from all goal states gives exact distances.
function analyzeCluster(board, startPos = board.pieces.map((p) => p.pos), limit = 2e6) {
  const { encode, decode } = makeCodec(board);
  const n = board.pieces.length;
  const pos = new Array(n), grid = new Uint8Array(board.w * board.h);
  const states = [encode(startPos)];
  const index = new Map([[states[0], 0]]);
  for (let qi = 0; qi < states.length; qi++) {          // 1) enumerate the cluster
    decode(states[qi], pos);
    forEachMove(board, pos, grid, (i, q) => {
      const old = pos[i]; pos[i] = q;
      const nk = encode(pos);
      if (!index.has(nk)) { index.set(nk, states.length); states.push(nk); }
      pos[i] = old;
    });
    if (states.length > limit) return null;
  }
  const dist = new Int32Array(states.length).fill(-1);  // 2) BFS backwards from all goals
  let frontier = [];
  for (let s = 0; s < states.length; s++) if (isGoal(board, decode(states[s], pos))) { dist[s] = 0; frontier.push(s); }
  if (!frontier.length) return { size: states.length, solvable: false };
  let maxD = 0;
  while (frontier.length) {
    const next = [];
    for (const s of frontier) {
      decode(states[s], pos);
      forEachMove(board, pos, grid, (i, q) => {
        const old = pos[i]; pos[i] = q;
        const t = index.get(encode(pos));
        if (dist[t] === -1) { dist[t] = dist[s] + 1; if (dist[t] > maxD) maxD = dist[t]; next.push(t); }
        pos[i] = old;
      });
    }
    frontier = next;
  }
  const hardest = [];
  for (let s = 0; s < states.length; s++) if (dist[s] === maxD) hardest.push(decode(states[s], new Array(n)));
  const histogram = new Array(maxD + 1).fill(0);
  for (let s = 0; s < states.length; s++) histogram[dist[s]]++;
  return { size: states.length, solvable: true, startDist: dist[0], maxDist: maxD, hardest, histogram };
}

function toText(board, pos = board.pieces.map((p) => p.pos)) {
  const { w, h, walls, pieces } = board;
  const g = new Array(w * h).fill('o');
  for (let i = 0; i < w * h; i++) if (walls[i]) g[i] = 'x';
  pieces.forEach((p, i) => { for (let k = 0; k < p.len; k++) g[p.horiz ? p.fixed * w + pos[i] + k : (pos[i] + k) * w + p.fixed] = p.ch; });
  return g.join('');
}

// Random generator. Places pieces at random (Fogleman's "interesting" filters: no other horizontal
// piece on the primary row, no full row of horizontals / column of verticals), analyses the cluster,
// keeps its hardest state, then drops pieces that do not change the optimal move count ("minimal").
// Repeats until the time budget is spent and returns the best (most moves) puzzle found.
function generate(seed, { w = 6, h = 6, exitRow = 2, pieces = 13, walls = 0, budgetMs = 500, minMoves = 0, clusterLimit = 5e4 } = {}) {
  const rng = makeRng(seed);
  const t0 = Date.now();
  let best = null, tried = 0;
  while (Date.now() - t0 < budgetMs || !best) {
    tried++;
    const g = new Array(w * h).fill('o');
    const aPos = rng.int(w - 2);                       // primary car somewhere left of the exit
    g[exitRow * w + aPos] = g[exitRow * w + aPos + 1] = 'A';
    for (let k = 0; k < walls; k++) { const i = rng.int(w * h); if (g[i] === 'o' && ((i / w) | 0) !== exitRow) g[i] = 'x'; }
    let letter = 1;
    for (let tries = 0; letter < pieces && tries < 200; tries++) {
      const horiz = rng.next() < 0.5, len = rng.next() < 0.75 ? 2 : 3;
      const r = rng.int(h - (horiz ? 0 : len - 1)), c = rng.int(w - (horiz ? len - 1 : 0));
      if (horiz && r === exitRow) continue;
      const cells = [];
      for (let k = 0; k < len; k++) cells.push(horiz ? r * w + c + k : (r + k) * w + c);
      if (cells.some((i) => g[i] !== 'o')) continue;
      const ch = String.fromCharCode(65 + letter++);
      cells.forEach((i) => { g[i] = ch; });
    }
    let board;
    try { board = parse(g.join(''), w, h); } catch (e) { continue; }
    if (!interesting(board)) continue;
    const an = analyzeCluster(board, undefined, clusterLimit);
    if (!an || !an.solvable || an.maxDist <= (best ? best.moves : minMoves - 1)) continue;
    const pick = an.hardest[rng.int(an.hardest.length)];
    let b2 = parse(toText(board, pick), w, h);
    b2 = minimize(b2, an.maxDist);
    const an2 = analyzeCluster(b2);
    if (an2.startDist !== an2.maxDist) continue;       // after removals it must still be the cluster's hardest state
    best = { board: toText(b2), moves: an2.startDist, clusterSize: an2.size, pieces: b2.pieces.length, tried };
  }
  if (best) { best.tried = tried; best.ms = Date.now() - t0; }
  return best;
}

function interesting(board) {
  const { w, h, pieces, walls } = board;
  const occH = new Uint8Array(w * h), occV = new Uint8Array(w * h);
  pieces.forEach((p) => { for (let k = 0; k < p.len; k++) (p.horiz ? occH : occV)[p.horiz ? p.fixed * w + p.pos + k : (p.pos + k) * w + p.fixed] = 1; });
  for (let r = 0; r < h; r++) { let full = true; for (let c = 0; c < w; c++) if (!occH[r * w + c]) full = false; if (full) return false; }
  for (let c = 0; c < w; c++) { let full = true; for (let r = 0; r < h; r++) if (!occV[r * w + c]) full = false; if (full) return false; }
  return !walls.some((v, i) => v && ((i / w) | 0) === pieces[0].fixed && (i % w) > pieces[0].pos);
}

// Remove pieces whose removal leaves the optimal move count unchanged.
function minimize(board, moves) {
  for (let changed = true; changed;) {
    changed = false;
    for (let i = board.pieces.length - 1; i >= 1; i--) {
      const smaller = { ...board, pieces: board.pieces.filter((_, j) => j !== i) };
      const r = solve(smaller);
      if (r && r.moves === moves) { board = parse(toText(smaller), board.w, board.h); changed = true; break; }
    }
  }
  return board;
}

if (typeof module !== 'undefined') module.exports = { parse, solve, analyzeCluster, generate, minimize, toText, makeCodec };
