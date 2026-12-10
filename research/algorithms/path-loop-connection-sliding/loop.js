// loop.js - edge-loop puzzles (numbers in cells count the loop edges around them; draw one closed loop).
// Generator follows Tatham's loopy.c / loopgen.c pipeline: grow an inside/outside face colouring whose
// boundary is a single loop, write every clue, then delete clues in random order while a graded
// deductive solver can still finish the puzzle (deduction-only solvable => unique). An exact DFS
// counter is included for user-edited puzzles.
// Square grid of w x h cells, (w+1) x (h+1) dots. Edge state: 0 unknown, 1 line, 2 cross.
'use strict';
const { makeRng } = require('./rng.js');

function geometry(w, h) {
  const HN = (h + 1) * w;                         // horizontal edges first
  const E = HN + h * (w + 1);
  const Hidx = (r, c) => r * w + c;               // dot (r,c) -> (r,c+1)
  const Vidx = (r, c) => HN + r * (w + 1) + c;    // dot (r,c) -> (r+1,c)
  const cellEdges = [], dotEdges = [], edgeDots = new Array(E), edgeCells = Array.from({ length: E }, () => []);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const es = [Hidx(r, c), Hidx(r + 1, c), Vidx(r, c), Vidx(r, c + 1)];
    cellEdges.push(es);
    for (const e of es) edgeCells[e].push(r * w + c);
  }
  for (let r = 0; r <= h; r++) for (let c = 0; c <= w; c++) {
    const es = [];
    if (c > 0) es.push(Hidx(r, c - 1)); if (c < w) es.push(Hidx(r, c));
    if (r > 0) es.push(Vidx(r - 1, c)); if (r < h) es.push(Vidx(r, c));
    dotEdges.push(es);
  }
  for (let r = 0; r <= h; r++) for (let c = 0; c < w; c++) edgeDots[Hidx(r, c)] = [r * (w + 1) + c, r * (w + 1) + c + 1];
  for (let r = 0; r < h; r++) for (let c = 0; c <= w; c++) edgeDots[Vidx(r, c)] = [r * (w + 1) + c, (r + 1) * (w + 1) + c];
  return { w, h, E, cellEdges, dotEdges, edgeDots, edgeCells };
}

// --- loop generation by face colouring (inside = 1). Outside the grid counts as outside.
// A cell may join the inside only if walking round its 8 neighbours shows exactly 2 inside/outside
// transitions (Tatham's can_colour_face test): keeps the inside free of holes and the outside connected.
function randomLoop(w, h, rng, fill = 0.55) {
  const col = new Uint8Array(w * h);
  const at = (r, c) => (r < 0 || r >= h || c < 0 || c >= w ? 0 : col[r * w + c]);
  const ring = [[-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1]];
  const ok = (r, c, want) => {
    let hasEdgeNb = false;
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (at(r + dr, c + dc) === want) hasEdgeNb = true;
    if (!hasEdgeNb) return false;
    let t = 0;
    for (let k = 0; k < 8; k++) {
      const [a, b] = ring[k], [a2, b2] = ring[(k + 1) & 7];
      if ((at(r + a, c + b) === want) !== (at(r + a2, c + b2) === want)) t++;
    }
    return t === 2;
  };
  col[rng.int(w * h)] = 1;
  const target = Math.round(fill * w * h);
  let inside = 1;
  for (let stall = 0; stall < 4 * w * h;) {
    // alternate between growing the inside and pushing outside inwards (flip an inside cell back)
    const grow = inside < target || rng.next() < 0.5;
    const cands = [];
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      if (grow && !col[r * w + c] && ok(r, c, 1)) cands.push(r * w + c);
      if (!grow && col[r * w + c] && inside > 1) { col[r * w + c] = 0; const fine = ok(r, c, 0); col[r * w + c] = 1; if (fine) cands.push(r * w + c); }
    }
    if (!cands.length) { stall++; continue; }
    const i = rng.pick(cands);
    if (grow) { col[i] = 1; inside++; } else { col[i] = 0; inside--; }
    stall++;
    if (inside >= target && stall > 2 * w * h) break;
  }
  return col;
}
function loopFromColouring(G, col) {
  const { w, h } = G;
  const at = (r, c) => (r < 0 || r >= h || c < 0 || c >= w ? 0 : col[r * w + c]);
  const st = new Uint8Array(G.E).fill(2);
  for (let r = 0; r <= h; r++) for (let c = 0; c < w; c++) if (at(r - 1, c) !== at(r, c)) st[r * w + c] = 1;
  const HN = (h + 1) * w;
  for (let r = 0; r < h; r++) for (let c = 0; c <= w; c++) if (at(r, c - 1) !== at(r, c)) st[HN + r * (w + 1) + c] = 1;
  return st;
}
const cluesOf = (G, st) => G.cellEdges.map((es) => es.filter((e) => st[e] === 1).length);

// --- deductive solver. tier 1: cell counts, dot degree (0 or 2), loop closure rules.
// tier 2: adds one-edge trials (assume a value, propagate tier 1, contradiction => opposite).
function propagate(G, clues, st) {
  const nd = G.dotEdges.length;
  for (let changed = true; changed;) {
    changed = false;
    for (let i = 0; i < clues.length; i++) {
      const k = clues[i]; if (k < 0) continue;
      let on = 0, unk = 0;
      for (const e of G.cellEdges[i]) { if (st[e] === 1) on++; else if (!st[e]) unk++; }
      if (on > k || on + unk < k) return false;
      if (unk && (on === k || on + unk === k)) { const v = on === k ? 2 : 1; for (const e of G.cellEdges[i]) if (!st[e]) { st[e] = v; changed = true; } }
    }
    for (let d = 0; d < nd; d++) {
      let on = 0, unk = 0;
      for (const e of G.dotEdges[d]) { if (st[e] === 1) on++; else if (!st[e]) unk++; }
      if (on > 2 || (on === 1 && unk === 0)) return false;
      if (!unk) continue;
      if (on === 2 || (on === 0 && unk === 1)) { for (const e of G.dotEdges[d]) if (!st[e]) { st[e] = 2; changed = true; } }
      else if (on === 1 && unk === 1) { for (const e of G.dotEdges[d]) if (!st[e]) { st[e] = 1; changed = true; } }
    }
    // loop rules via union-find over dots
    const par = new Int32Array(nd).map((_, i) => i);
    const find = (x) => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
    let onEdges = 0, cycleRoot = -1;
    for (let e = 0; e < G.E; e++) if (st[e] === 1) {
      onEdges++;
      const a = find(G.edgeDots[e][0]), b = find(G.edgeDots[e][1]);
      if (a === b) { if (cycleRoot >= 0) return false; cycleRoot = a; } else par[a] = b;
    }
    if (cycleRoot >= 0) {
      // a closed loop exists: it must be the whole answer
      for (let e = 0; e < G.E; e++) {
        if (st[e] === 1 && find(G.edgeDots[e][0]) !== find(cycleRoot)) return false;
        if (!st[e]) { st[e] = 2; changed = true; }
      }
      continue;
    }
    for (let e = 0; e < G.E; e++) {
      if (st[e]) continue;
      const a = find(G.edgeDots[e][0]);
      if (a !== find(G.edgeDots[e][1])) continue;
      // e would close the chain into a loop: allowed only if that finishes the whole puzzle
      let compEdges = 0;
      for (let f = 0; f < G.E; f++) if (st[f] === 1 && find(G.edgeDots[f][0]) === a) compEdges++;
      let fine = compEdges === onEdges;
      if (fine) for (let i = 0; i < clues.length && fine; i++) {
        if (clues[i] < 0) continue;
        let on = 0; for (const f of G.cellEdges[i]) if (st[f] === 1 || f === e) on++;
        if (on !== clues[i]) fine = false;
      }
      if (!fine) { st[e] = 2; changed = true; }
    }
  }
  return true;
}
function solveGraded(G, clues, maxTier = 2) {
  const st = new Uint8Array(G.E);
  if (!propagate(G, clues, st)) return { ok: false };
  let trials = 0;
  if (maxTier >= 2) {
    for (let progress = true; progress && st.includes(0);) {
      progress = false;
      for (let e = 0; e < G.E; e++) {
        if (st[e]) continue;
        for (const v of [1, 2]) {
          const t = st.slice(); t[e] = v;
          if (!propagate(G, clues, t)) { st[e] = 3 - v; trials++; progress = true; if (!propagate(G, clues, st)) return { ok: false }; break; }
        }
      }
    }
  }
  const solved = !st.includes(0) && st.includes(1);
  return { ok: true, solved, trials, st };
}

// Exact solution count (cap) by DFS + tier-1 propagation; for user-edited puzzles.
function countSolutions(G, clues, cap = 2) {
  let count = 0;
  const dfs = (st) => {
    if (count >= cap) return;
    if (!propagate(G, clues, st)) return;
    let pick = -1;
    for (let d = 0; d < G.dotEdges.length && pick < 0; d++) {
      let on = 0; for (const e of G.dotEdges[d]) if (st[e] === 1) on++;
      if (on === 1) for (const e of G.dotEdges[d]) if (!st[e]) { pick = e; break; }
    }
    if (pick < 0) pick = st.indexOf(0);
    if (pick < 0) { if (st.includes(1)) count++; return; }
    for (const v of [1, 2]) { const t = st.slice(); t[pick] = v; dfs(t); }
  };
  dfs(new Uint8Array(G.E));
  return count;
}

// Generator. tier 1 = "easy" (no trials needed), tier 2 = needs trials (rejected if tier 1 suffices).
function generate(w, h, seed, { tier = 1, fill = 0.55 } = {}) {
  const rng = makeRng(seed);
  const G = geometry(w, h);
  for (let attempt = 0; attempt < 50; attempt++) {
    const col = randomLoop(w, h, rng, fill);
    const sol = loopFromColouring(G, col);
    const clues = cluesOf(G, sol);
    if (!solveGraded(G, clues, tier).solved) continue;
    for (const i of rng.shuffle([...clues.keys()])) {
      const keep = clues[i]; clues[i] = -1;
      if (!solveGraded(G, clues, tier).solved) clues[i] = keep;
    }
    if (tier > 1 && solveGraded(G, clues, tier - 1).solved) continue;   // too easy for the requested tier
    return { w, h, clues, solution: sol, G, given: clues.filter((c) => c >= 0).length };
  }
  return null;
}

function toText(p) {
  const { w, h, clues, solution: st } = p;
  const HN = (h + 1) * w; let out = '';
  for (let r = 0; r <= h; r++) {
    let a = '';
    for (let c = 0; c < w; c++) a += '+' + (st && st[r * w + c] === 1 ? '--' : '  ');
    out += a + '+\n';
    if (r === h) break;
    let b = '';
    for (let c = 0; c <= w; c++) {
      b += st && st[HN + r * (w + 1) + c] === 1 ? '|' : ' ';
      if (c < w) b += clues[r * w + c] >= 0 ? ' ' + clues[r * w + c] : '  ';
    }
    out += b + '\n';
  }
  return out;
}

if (typeof module !== 'undefined') module.exports = { geometry, randomLoop, loopFromColouring, cluesOf, propagate, solveGraded, countSolutions, generate, toText };
