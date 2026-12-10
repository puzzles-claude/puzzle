// boxes.js - box-pushing ("warehouse") puzzles: push-optimal BFS solver, dead-square detection,
// and reverse-play ("pull") generation that can only produce solvable levels.
// Level text: '#' wall, ' ' or '-' floor, '.' goal, '$' box, '*' box on goal, '@' player, '+' player on goal.
'use strict';
const { makeRng } = require('./rng.js');

function parse(lines) {
  const h = lines.length, w = Math.max(...lines.map((l) => l.length));
  const wall = new Uint8Array(w * h), goal = new Uint8Array(w * h);
  const boxes = []; let player = -1;
  lines.forEach((l, y) => { for (let x = 0; x < w; x++) {
    const ch = l[x] || '#', i = y * w + x;
    if (ch === '#') wall[i] = 1;
    if ('.*+'.includes(ch)) goal[i] = 1;
    if ('$*'.includes(ch)) boxes.push(i);
    if ('@+'.includes(ch)) player = i;
  } });
  return { w, h, wall, goal, boxes: boxes.sort((a, b) => a - b), player };
}
function toText(L, boxes = L.boxes, player = L.player) {
  const out = [];
  const bs = new Set(boxes);
  for (let y = 0; y < L.h; y++) {
    let s = '';
    for (let x = 0; x < L.w; x++) {
      const i = y * L.w + x;
      s += L.wall[i] ? '#' : bs.has(i) ? (L.goal[i] ? '*' : '$') : i === player ? (L.goal[i] ? '+' : '@') : L.goal[i] ? '.' : ' ';
    }
    out.push(s);
  }
  return out;
}

// Player reachability (boxes block); returns { mark, min } where min is the canonical player cell.
function reach(L, boxSet, from, mark) {
  mark.fill(0);
  const q = [from]; mark[from] = 1; let min = from;
  for (let k = 0; k < q.length; k++) {
    const u = q[k];
    for (const d of [1, -1, L.w, -L.w]) {
      const v = u + d;
      if (!L.wall[v] && !boxSet.has(v) && !mark[v]) { mark[v] = 1; q.push(v); if (v < min) min = v; }
    }
  }
  return min;
}

// Dead squares: a box there can never reach any goal (computed by "pulling" from every goal).
function deadSquares(L) {
  const live = new Uint8Array(L.w * L.h), q = [];
  for (let i = 0; i < live.length; i++) if (L.goal[i]) { live[i] = 1; q.push(i); }
  for (let k = 0; k < q.length; k++) {
    const b = q[k];
    for (const d of [1, -1, L.w, -L.w]) {
      // box pulled from b to b+d needs floor at b+d (box) and b+2d (player)
      if (!L.wall[b + d] && !L.wall[b + 2 * d] && !live[b + d]) { live[b + d] = 1; q.push(b + d); }
    }
  }
  const dead = new Uint8Array(L.w * L.h);
  for (let i = 0; i < dead.length; i++) if (!L.wall[i] && !live[i]) dead[i] = 1;
  return dead;
}

// Push-optimal forward BFS. Returns { pushes, explored } or null.
function solve(L, { maxStates = 2e6 } = {}) {
  const dead = deadSquares(L);
  const mark = new Uint8Array(L.w * L.h);
  const key = (bs, p) => bs.join(',') + '|' + p;
  const isDone = (bs) => bs.every((b) => L.goal[b]);
  let p0 = reach(L, new Set(L.boxes), L.player, mark);
  if (isDone(L.boxes)) return { pushes: 0, explored: 1 };
  const seen = new Set([key(L.boxes, p0)]);
  let frontier = [[L.boxes, p0]];
  for (let depth = 1; frontier.length; depth++) {
    const next = [];
    for (const [bs, p] of frontier) {
      const set = new Set(bs);
      reach(L, set, p, mark);
      const canStand = mark.slice();
      for (let bi = 0; bi < bs.length; bi++) for (const d of [1, -1, L.w, -L.w]) {
        const b = bs[bi], to = b + d, from = b - d;
        if (!canStand[from] || L.wall[to] || set.has(to) || dead[to]) continue;
        const nb = bs.slice(); nb[bi] = to; nb.sort((x, y) => x - y);
        const np = reach(L, new Set(nb), b, mark);
        const k = key(nb, np);
        if (seen.has(k)) continue;
        if (isDone(nb)) return { pushes: depth, explored: seen.size };
        seen.add(k); next.push([nb, np]);
        if (seen.size > maxStates) return null;
      }
    }
    frontier = next;
  }
  return null;
}

// Reverse play: BFS of pulls from the solved state (boxes on goals, player anywhere).
// Every state reached is solvable, and its BFS depth equals its minimum number of pushes.
// Returns the deepest states (the hardest starts for these goals).
function farthestFromGoals(L, { maxStates = 5e5 } = {}) {
  const mark = new Uint8Array(L.w * L.h);
  const goals = []; for (let i = 0; i < L.goal.length; i++) if (L.goal[i]) goals.push(i);
  const gs = new Set(goals);
  const key = (bs, p) => bs.join(',') + '|' + p;
  const seen = new Set();
  let frontier = [];
  // player may finish in any region of free floor next to the boxes
  for (let i = 0; i < L.wall.length; i++) {
    if (L.wall[i] || gs.has(i)) continue;
    const p = reach(L, gs, i, mark);
    const k = key(goals, p);
    if (!seen.has(k)) { seen.add(k); frontier.push([goals, p]); }
  }
  let depth = 0, last = frontier;
  while (frontier.length) {
    const next = [];
    for (const [bs, p] of frontier) {
      const set = new Set(bs);
      reach(L, set, p, mark);
      const canStand = mark.slice();
      for (let bi = 0; bi < bs.length; bi++) for (const d of [1, -1, L.w, -L.w]) {
        // player stands at b+d, steps to b+2d, dragging the box from b to b+d
        const b = bs[bi], pc = b + d, pd = b + 2 * d;
        if (!canStand[pc] || L.wall[pd] || set.has(pd)) continue;
        const nb = bs.slice(); nb[bi] = pc; nb.sort((x, y) => x - y);
        const np = reach(L, new Set(nb), pd, mark);
        const k = key(nb, np);
        if (!seen.has(k)) { seen.add(k); next.push([nb, np]); }
      }
      if (seen.size > maxStates) return null;
    }
    if (next.length) { depth++; last = next; }
    frontier = next;
  }
  return { pushes: depth, states: last, explored: seen.size };
}

// Tiny room generator: random rectangles of floor inside a wall border, then random goals.
function generate(seed, { w = 8, h = 8, boxes = 3, rooms = 5, tries = 200 } = {}) {
  const rng = makeRng(seed);
  let best = null;
  for (let t = 0; t < tries; t++) {
    const wall = new Uint8Array(w * h).fill(1);
    for (let r = 0; r < rooms; r++) {
      const rw = 2 + rng.int(3), rh = 2 + rng.int(3), x0 = 1 + rng.int(w - 1 - rw), y0 = 1 + rng.int(h - 1 - rh);
      for (let y = y0; y < y0 + rh; y++) for (let x = x0; x < x0 + rw; x++) wall[y * w + x] = 0;
    }
    const floor = []; for (let i = 0; i < w * h; i++) if (!wall[i]) floor.push(i);
    if (floor.length < boxes + 6) continue;
    // connected floor only
    const L0 = { w, h, wall, goal: new Uint8Array(w * h) };
    const mark = new Uint8Array(w * h);
    reach(L0, new Set(), floor[0], mark);
    if (floor.some((i) => !mark[i])) continue;
    const goals = rng.shuffle(floor.slice()).slice(0, boxes);
    const goal = new Uint8Array(w * h); goals.forEach((g) => { goal[g] = 1; });
    const L = { w, h, wall, goal };
    const res = farthestFromGoals(L);
    if (!res || (best && res.pushes <= best.pushes)) continue;
    const [bs, p] = res.states[rng.int(res.states.length)];
    if (bs.every((b) => goal[b])) continue;
    best = { level: toText({ ...L, boxes: bs, player: p }, bs, p), pushes: res.pushes, explored: res.explored };
  }
  return best;
}

if (typeof module !== 'undefined') module.exports = { parse, toText, solve, deadSquares, farthestFromGoals, generate };
