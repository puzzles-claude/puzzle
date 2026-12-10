// maze.js - perfect-maze generators on a w x h cell grid plus texture metrics.
// Passages: Uint8Array of bit flags per cell (1 = N, 2 = S, 4 = E, 8 = W).
// All generators are seeded (./rng.js) so a maze can be shared as (algorithm, w, h, seed).
'use strict';
const { makeRng } = require('./rng.js');

const N = 1, S = 2, E = 4, Wd = 8;
const DIRS = [[N, 0, -1, S], [S, 0, 1, N], [E, 1, 0, Wd], [Wd, -1, 0, E]];

function grid(w, h) { return { w, h, cells: new Uint8Array(w * h) }; }
function carve(m, a, b) {                    // open the wall between adjacent cells a and b
  const { w } = m;
  const d = b - a;
  const [fa, fb] = d === 1 ? [E, Wd] : d === -1 ? [Wd, E] : d === w ? [S, N] : [N, S];
  m.cells[a] |= fa; m.cells[b] |= fb;
}
function neighbours(m, i) {
  const { w, h } = m, x = i % w, y = (i / w) | 0, out = [];
  for (const [, dx, dy] of DIRS) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < w && yy >= 0 && yy < h) out.push(yy * w + xx); }
  return out;
}

// Recursive backtracker (iterative stack): long winding corridors, few dead ends.
function backtracker(w, h, seed) {
  const rng = makeRng(seed), m = grid(w, h), seen = new Uint8Array(w * h);
  const stack = [rng.int(w * h)]; seen[stack[0]] = 1;
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const opts = neighbours(m, cur).filter((j) => !seen[j]);
    if (!opts.length) { stack.pop(); continue; }
    const nx = rng.pick(opts); carve(m, cur, nx); seen[nx] = 1; stack.push(nx);
  }
  return m;
}

// Wilson: loop-erased random walks; uniform over all spanning trees.
function wilson(w, h, seed) {
  const rng = makeRng(seed), m = grid(w, h), n = w * h;
  const inTree = new Uint8Array(n), next = new Int32Array(n).fill(-1);
  inTree[rng.int(n)] = 1;
  const order = rng.shuffle([...Array(n).keys()]);
  for (const start of order) {
    if (inTree[start]) continue;
    let u = start;
    while (!inTree[u]) { const nb = neighbours(m, u); next[u] = rng.pick(nb); u = next[u]; } // remembers last exit only
    for (u = start; !inTree[u]; u = next[u]) { carve(m, u, next[u]); inTree[u] = 1; }
  }
  return m;
}

// Aldous-Broder: plain random walk, carve on first entry; uniform but slow (cover time).
function aldousBroder(w, h, seed) {
  const rng = makeRng(seed), m = grid(w, h), n = w * h, seen = new Uint8Array(n);
  let u = rng.int(n), left = n - 1; seen[u] = 1;
  while (left) { const v = rng.pick(neighbours(m, u)); if (!seen[v]) { carve(m, u, v); seen[v] = 1; left--; } u = v; }
  return m;
}

// Kruskal with random edge order + union-find.
function kruskal(w, h, seed) {
  const rng = makeRng(seed), m = grid(w, h), n = w * h;
  const par = new Int32Array(n).map((_, i) => i);
  const find = (x) => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
  const edges = [];
  for (let i = 0; i < n; i++) { if (i % w < w - 1) edges.push([i, i + 1]); if (i + w < n) edges.push([i, i + w]); }
  for (const [a, b] of rng.shuffle(edges)) { const ra = find(a), rb = find(b); if (ra !== rb) { par[ra] = rb; carve(m, a, b); } }
  return m;
}

// "Modified" Prim (Pullen's name; this is the version in Jamis Buck's article): random frontier CELL.
function primCells(w, h, seed) {
  const rng = makeRng(seed), m = grid(w, h), n = w * h;
  const state = new Uint8Array(n);                     // 0 out, 1 frontier, 2 in
  const frontier = [];
  const mark = (i) => { state[i] = 2; for (const j of neighbours(m, i)) if (!state[j]) { state[j] = 1; frontier.push(j); } };
  mark(rng.int(n));
  while (frontier.length) {
    const k = rng.int(frontier.length), f = frontier[k];
    frontier[k] = frontier[frontier.length - 1]; frontier.pop();
    const ins = neighbours(m, f).filter((j) => state[j] === 2);
    carve(m, f, rng.pick(ins)); mark(f);
  }
  return m;
}

// "Simplified" Prim: random frontier EDGE (a cell with three edges into the tree is three times as likely).
function primEdges(w, h, seed) {
  const rng = makeRng(seed), m = grid(w, h), n = w * h, inT = new Uint8Array(n);
  const edges = [];
  const add = (i) => { inT[i] = 1; for (const j of neighbours(m, i)) if (!inT[j]) edges.push([i, j]); };
  add(rng.int(n));
  while (edges.length) {
    const k = rng.int(edges.length), [a, b] = edges[k];
    edges[k] = edges[edges.length - 1]; edges.pop();
    if (inT[b]) continue;
    carve(m, a, b); add(b);
  }
  return m;
}

// Growing tree: pick newest with probability pNewest, else a random active cell.
// pNewest = 1 -> recursive backtracker texture; pNewest = 0 -> Prim-like texture.
function growingTree(w, h, seed, pNewest = 0.5) {
  const rng = makeRng(seed), m = grid(w, h), n = w * h, seen = new Uint8Array(n);
  const active = [rng.int(n)]; seen[active[0]] = 1;
  while (active.length) {
    const k = rng.next() < pNewest ? active.length - 1 : rng.int(active.length);
    const cur = active[k];
    const opts = neighbours(m, cur).filter((j) => !seen[j]);
    if (!opts.length) { active.splice(k, 1); continue; }
    const nx = rng.pick(opts); carve(m, cur, nx); seen[nx] = 1; active.push(nx);
  }
  return m;
}

// Binary tree (each cell opens north or east): trivially simple, strongly biased.
function binaryTree(w, h, seed) {
  const rng = makeRng(seed), m = grid(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, opts = [];
    if (y > 0) opts.push(i - w); if (x < w - 1) opts.push(i + 1);
    if (opts.length) carve(m, i, rng.pick(opts));
  }
  return m;
}

// Braiding: remove a fraction of dead ends by knocking through one wall (creates loops -> several routes).
function braid(m, seed, fraction = 1) {
  const rng = makeRng(seed);
  const deg = (i) => [N, S, E, Wd].filter((b) => m.cells[i] & b).length;
  for (const i of rng.shuffle([...Array(m.w * m.h).keys()])) {
    if (deg(i) !== 1 || rng.next() >= fraction) continue;
    const closed = neighbours(m, i).filter((j) => !connected(m, i, j));
    const pref = closed.filter((j) => deg(j) === 1);        // prefer joining two dead ends
    if (closed.length) carve(m, i, rng.pick(pref.length ? pref : closed));
  }
  return m;
}
function connected(m, a, b) {
  const d = b - a;
  return !!(m.cells[a] & (d === 1 ? E : d === -1 ? Wd : d === m.w ? S : N));
}

// Texture metrics (start = top-left, goal = bottom-right unless given).
function metrics(m, start = 0, goal = m.w * m.h - 1) {
  const n = m.w * m.h;
  const adj = (i) => neighbours(m, i).filter((j) => connected(m, i, j));
  const deg = new Uint8Array(n); let edges = 0;
  for (let i = 0; i < n; i++) { deg[i] = adj(i).length; edges += deg[i]; }
  edges /= 2;
  const prev = new Int32Array(n).fill(-2); prev[start] = -1;
  const q = [start];
  for (let k = 0; k < q.length; k++) for (const j of adj(q[k])) if (prev[j] === -2) { prev[j] = q[k]; q.push(j); }
  const path = [];
  for (let u = goal; u !== -1; u = prev[u]) path.push(u);
  let turns = 0, decisions = 0;
  for (let k = 1; k + 1 < path.length; k++) if (path[k] - path[k - 1] !== path[k + 1] - path[k]) turns++;
  for (let k = 1; k < path.length - 1; k++) if (deg[path[k]] >= 3) decisions++;
  return {
    perfect: edges === n - 1 && q.length === n,
    deadEndPct: +(100 * deg.filter((d) => d === 1).length / n).toFixed(1),
    junctionPct: +(100 * deg.filter((d) => d >= 3).length / n).toFixed(1),
    solutionPct: +(100 * path.length / n).toFixed(1),
    solutionLen: path.length,
    turnsPerStep: +(turns / Math.max(1, path.length - 1)).toFixed(3),
    decisionPoints: decisions,
  };
}

function toAscii(m) {
  const { w, h, cells } = m;
  let s = '+' + '--+'.repeat(w) + '\n';
  for (let y = 0; y < h; y++) {
    let a = '|', b = '+';
    for (let x = 0; x < w; x++) { const c = cells[y * w + x]; a += '  ' + (c & E ? ' ' : '|'); b += (c & S ? '  ' : '--') + '+'; }
    s += a + '\n' + b + '\n';
  }
  return s;
}

if (typeof module !== 'undefined') {
  module.exports = { backtracker, wilson, aldousBroder, kruskal, primCells, primEdges, growingTree, binaryTree, braid, metrics, toAscii, N, S, E, W: Wd };
}
