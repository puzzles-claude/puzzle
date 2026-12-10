// starbattle.js - one-star "star placement" puzzles (Star Battle family, 1 star per row/column/region,
// stars never touch, not even diagonally) for @puzzle artifacts. Plain ES2020, no dependencies.
//
//   countSolutions(n, regions, limit=2)   -> { count, solutions:[Int8Array colOfRow] }   exact backtracking
//   generate(n, rng, opts)                -> { regions:Int8Array(n*n), solution:Int8Array(n), steps, grade }
//   humanSolve(n, regions)                -> { solved, maxTier, tierCounts }  technique-tier grader
//
// regions: Int8Array of length n*n with region ids 0..n-1 (each region orthogonally connected).
'use strict';

function defaultRng(seed = 1) {
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { next, int: (k) => Math.floor(next() * k), shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; } };
}

// ---------------------------------------------------------------- exact counter
function countSolutions(n, regions, limit = 2) {
  const colUsed = new Uint8Array(n), regUsed = new Uint8Array(n), pos = new Int8Array(n);
  const solutions = [];
  let nodes = 0;
  // simple forward check: every unplaced region must still have a free cell in rows >= r
  function regionsAlive(r) {
    const ok = new Uint8Array(n);
    for (let y = r; y < n; y++) for (let x = 0; x < n; x++) if (!colUsed[x]) ok[regions[y * n + x]] = 1;
    for (let g = 0; g < n; g++) if (!regUsed[g] && !ok[g]) return false;
    return true;
  }
  (function rec(r) {
    if (solutions.length >= limit) return;
    nodes++;
    if (r === n) { solutions.push(pos.slice()); return; }
    if (!regionsAlive(r)) return;
    for (let x = 0; x < n; x++) {
      if (colUsed[x]) continue;
      if (r > 0 && Math.abs(pos[r - 1] - x) <= 1) continue;
      const g = regions[r * n + x];
      if (regUsed[g]) continue;
      colUsed[x] = 1; regUsed[g] = 1; pos[r] = x;
      rec(r + 1);
      colUsed[x] = 0; regUsed[g] = 0;
      if (solutions.length >= limit) return;
    }
  })(0);
  return { count: solutions.length, solutions, nodes };
}

// ---------------------------------------------------------------- human-technique grader
// Tier 1: a row/column/region with one candidate left gets the star; a star removes its row,
//         column, region and 8 neighbours.
// Tier 2: confinement - a region whose candidates lie in one row (column) clears the rest of that
//         row (column); a row (column) whose candidates lie in one region clears the rest of the region.
// Tier 3: "attack" - a cell whose star would wipe out every candidate of some row/column/region
//         cannot be a star.
// Tier 4: pigeonhole - k regions confined to k rows (columns) clear those rows (columns) of other
//         regions, and k rows (columns) confined to k regions clear those regions (k = 2..3).
// Tier 5: trial - a candidate whose star leads to a contradiction under tiers 1-2 is removed.
function humanSolve(n, regions, opts = {}) {
  const N = n * n;
  const cand = new Uint8Array(N).fill(1), star = new Uint8Array(N);
  const units = [];
  for (let y = 0; y < n; y++) units.push(Array.from({ length: n }, (_, x) => y * n + x));
  for (let x = 0; x < n; x++) units.push(Array.from({ length: n }, (_, y) => y * n + x));
  for (let g = 0; g < n; g++) units.push([]);
  for (let i = 0; i < N; i++) units[2 * n + regions[i]].push(i);
  const unitsOf = Array.from({ length: N }, (_, i) => [Math.floor(i / n), n + (i % n), 2 * n + regions[i]]);
  const attack = Array.from({ length: N }, (_, i) => {
    const s = new Set(); const y = Math.floor(i / n), x = i % n;
    for (const u of unitsOf[i]) for (const c of units[u]) s.add(c);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < n && xx >= 0 && xx < n) s.add(yy * n + xx); }
    s.delete(i); return Array.from(s);
  });
  const tierCounts = [0, 0, 0, 0, 0, 0];
  const maxTierAllowed = opts.maxTier || 5;

  function place(c, cnd, st) { st[c] = 1; cnd[c] = 0; for (const a of attack[c]) cnd[a] = 0; }
  function unitDone(u, st) { for (const c of units[u]) if (st[c]) return true; return false; }
  function candsOf(u, cnd) { const out = []; for (const c of units[u]) if (cnd[c]) out.push(c); return out; }
  // returns false on contradiction (a unit with no star and no candidate)
  function check(cnd, st) { for (let u = 0; u < 3 * n; u++) if (!unitDone(u, st) && candsOf(u, cnd).length === 0) return false; return true; }
  function tier1(cnd, st) {
    for (let u = 0; u < 3 * n; u++) {
      if (unitDone(u, st)) continue;
      const cs = candsOf(u, cnd);
      if (cs.length === 1) { place(cs[0], cnd, st); return true; }
    }
    return false;
  }
  function tier2(cnd, st) {
    let did = false;
    for (let u = 0; u < 3 * n; u++) {
      if (unitDone(u, st)) continue;
      const cs = candsOf(u, cnd); if (!cs.length) continue;
      for (let kind = 0; kind < 3; kind++) {              // which other unit kind all candidates share
        const target = unitsOf[cs[0]][kind];
        if (target === u || !cs.every((c) => unitsOf[c][kind] === target)) continue;
        const inU = new Set(cs);
        for (const c of units[target]) if (cnd[c] && !inU.has(c)) { cnd[c] = 0; did = true; }
      }
    }
    return did;
  }
  function tier3(cnd, st) {
    let did = false;
    for (let c = 0; c < N; c++) {
      if (!cnd[c]) continue;
      const hit = new Set(attack[c]);
      for (let u = 0; u < 3 * n; u++) {
        if (unitDone(u, st) || unitsOf[c].includes(u)) continue;
        const cs = candsOf(u, cnd);
        if (cs.length && cs.every((x) => hit.has(x))) { cnd[c] = 0; did = true; break; }
      }
    }
    return did;
  }
  function tier4(cnd, st) {
    let did = false;
    const groups = [[2 * n, 0], [2 * n, n], [0, 2 * n], [n, 2 * n], [0, n], [n, 0]];  // [source kind, target kind]
    for (const [src, tgt] of groups) {
      const open = [];
      for (let k = 0; k < n; k++) if (!unitDone(src + k, st)) open.push(src + k);
      const kindOf = tgt === 0 ? 0 : tgt === n ? 1 : 2;
      for (const k of [2, 3]) {
        const combo = (start, chosen) => {
          if (chosen.length === k) {
            const tset = new Set(), mine = new Set();
            for (const u of chosen) for (const c of candsOf(u, cnd)) { tset.add(unitsOf[c][kindOf]); mine.add(c); }
            if (tset.size !== k) return;
            for (const t of tset) for (const c of units[t]) if (cnd[c] && !mine.has(c)) { cnd[c] = 0; did = true; }
            return;
          }
          for (let i = start; i < open.length; i++) { chosen.push(open[i]); combo(i + 1, chosen); chosen.pop(); if (did) return; }
        };
        combo(0, []);
        if (did) return true;
      }
    }
    return did;
  }
  function easyClose(cnd, st) {                         // tiers 1-2 to fixpoint; false on contradiction
    for (let guard = 0; guard < 4 * N; guard++) {
      if (!check(cnd, st)) return false;
      if (tier1(cnd, st) || tier2(cnd, st)) continue;
      return true;
    }
    return true;
  }
  function tier5(cnd, st) {
    for (let c = 0; c < N; c++) {
      if (!cnd[c]) continue;
      const c2 = cnd.slice(), s2 = st.slice();
      place(c, c2, s2);
      if (!easyClose(c2, s2)) { cnd[c] = 0; return true; }
    }
    return false;
  }
  const tiers = [null, tier1, tier2, tier3, tier4, tier5];
  let maxTier = 0;
  for (let guard = 0; guard < 10 * N; guard++) {
    if (!check(cand, star)) return { solved: false, contradiction: true, maxTier, tierCounts };
    let starsPlaced = 0; for (let i = 0; i < N; i++) starsPlaced += star[i];
    if (starsPlaced === n) return { solved: true, maxTier, tierCounts, star };
    let used = 0;
    for (let t = 1; t <= maxTierAllowed; t++) if (tiers[t](cand, star)) { used = t; break; }
    if (!used) return { solved: false, maxTier, tierCounts };
    tierCounts[used]++; maxTier = Math.max(maxTier, used);
  }
  return { solved: false, maxTier, tierCounts };
}

// ---------------------------------------------------------------- generator
function randomStars(n, rng) {
  const pos = new Int8Array(n), used = new Uint8Array(n);
  return (function rec(r) {
    if (r === n) return true;
    const xs = rng.shuffle(Array.from({ length: n }, (_, i) => i));
    for (const x of xs) {
      if (used[x] || (r > 0 && Math.abs(pos[r - 1] - x) <= 1)) continue;
      used[x] = 1; pos[r] = x;
      if (rec(r + 1)) return true;
      used[x] = 0;
    }
    return false;
  })(0) ? pos : null;
}

function growRegions(n, pos, rng) {
  const regions = new Int8Array(n * n).fill(-1);
  for (let y = 0; y < n; y++) regions[y * n + pos[y]] = y;     // region id = row of its star
  let left = n * n - n;
  while (left > 0) {
    const g = rng.int(n);                                         // pick a random region, grow by one cell
    const front = [];
    for (let i = 0; i < n * n; i++) {
      if (regions[i] !== g) continue;
      const y = Math.floor(i / n), x = i % n;
      for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const yy = y + dy, xx = x + dx;
        if (yy >= 0 && yy < n && xx >= 0 && xx < n && regions[yy * n + xx] === -1) front.push(yy * n + xx);
      }
    }
    if (!front.length) continue;
    regions[front[rng.int(front.length)]] = g; left--;
  }
  return regions;
}

function connectedWithout(n, regions, g, removed) {
  const cells = []; for (let i = 0; i < n * n; i++) if (regions[i] === g && i !== removed) cells.push(i);
  if (!cells.length) return false;
  const seen = new Set([cells[0]]), st = [cells[0]];
  while (st.length) {
    const i = st.pop(), y = Math.floor(i / n), x = i % n;
    for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const yy = y + dy, xx = x + dx, j = yy * n + xx;
      if (yy >= 0 && yy < n && xx >= 0 && xx < n && j !== removed && regions[j] === g && !seen.has(j)) { seen.add(j); st.push(j); }
    }
  }
  return seen.size === cells.length;
}

// Repair loop: while a second solution S' exists, move one of S''s stars (a cell that is empty in
// the intended solution S) into an orthogonally adjacent region that already holds another star of
// S', keeping every region connected. S stays valid; S' is destroyed. Then grade by techniques.
function generate(n, rng = defaultRng(), opts = {}) {
  const maxTier = opts.maxTier || 5, minTier = opts.minTier || 1, maxTries = opts.maxTries || 200;
  for (let attempt = 1; attempt <= maxTries; attempt++) {
    const pos = randomStars(n, rng); if (!pos) continue;
    const regions = growRegions(n, pos, rng);
    let steps = 0, ok = false;
    for (; steps < 20 * n; steps++) {
      const r = countSolutions(n, regions, 2);
      if (r.count === 1) { ok = true; break; }
      const other = r.solutions.find((s) => s.some((x, y) => x !== pos[y]));
      const moves = [];
      for (let y = 0; y < n; y++) {
        const c = y * n + other[y];
        if (other[y] === pos[y]) continue;                     // a star of S too: leave it
        const g0 = regions[c];
        for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const yy = y + dy, xx = other[y] + dx;
          if (yy < 0 || yy >= n || xx < 0 || xx >= n) continue;
          const g1 = regions[yy * n + xx];
          if (g1 === g0) continue;
          const g1HasOtherStar = other.some((ox, oy) => oy !== y && regions[oy * n + ox] === g1);
          if (g1HasOtherStar && connectedWithout(n, regions, g0, c)) moves.push([c, g1]);
        }
      }
      if (!moves.length) break;
      const [c, g1] = moves[rng.int(moves.length)];
      regions[c] = g1;
    }
    if (!ok) continue;
    const grade = humanSolve(n, regions);
    if (!grade.solved || grade.maxTier < minTier || grade.maxTier > maxTier) continue;
    return { regions, solution: pos, attempts: attempt, repairSteps: steps, grade };
  }
  return null;
}

const api = { countSolutions, humanSolve, generate, randomStars, growRegions, defaultRng };
if (typeof module !== 'undefined') module.exports = api;
else if (typeof self !== 'undefined') self.StarPlacement = api;
