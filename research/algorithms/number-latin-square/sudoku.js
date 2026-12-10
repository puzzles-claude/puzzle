// sudoku.js - generic Latin-square / sudoku engine for puzzle artifacts.
// Geometry (rows, cols, boxes or irregular regions, optional diagonals), bitmask
// propagation solver with MRV branching, solution counting (uniqueness), seeded
// grid generation, symmetric clue removal, and a human-technique difficulty rater.
// Grids are flat arrays of length N*N; 0 = empty, 1..N = digit. Digit d <-> bit (d-1).
'use strict';

const POP = new Uint8Array(1 << 16);
for (let i = 1; i < POP.length; i++) POP[i] = POP[i >> 1] + (i & 1);
const bitIndex = (b) => 31 - Math.clz32(b); // index of a single set bit

// opts: { size, boxW, boxH }            classic (boxW*boxH === size), e.g. 9/3/3, 6/3/2, 4/2/2
//       { size, regions: [...ids] }     irregular ("jigsaw") regions, one id per cell
//       { size }                        no boxes = plain Latin square (cage / inequality / skyscraper puzzles)
//       diagonals: true                 both main diagonals are units ("X" variant)
function makeGeometry(opts) {
  const N = opts.size, C = N * N;
  if (N > 16) throw new Error('size > 16 not supported by the 16-bit popcount table');
  const units = [], kinds = [];
  for (let r = 0; r < N; r++) { const u = []; for (let c = 0; c < N; c++) u.push(r * N + c); units.push(u); kinds.push('row'); }
  for (let c = 0; c < N; c++) { const u = []; for (let r = 0; r < N; r++) u.push(r * N + c); units.push(u); kinds.push('col'); }
  if (opts.regions) {
    const byId = new Map();
    opts.regions.forEach((id, cell) => { if (!byId.has(id)) byId.set(id, []); byId.get(id).push(cell); });
    for (const u of byId.values()) { if (u.length !== N) throw new Error('every region needs N cells'); units.push(u); kinds.push('box'); }
  } else if (opts.boxW) {
    const bw = opts.boxW, bh = opts.boxH;
    for (let br = 0; br < N; br += bh) for (let bc = 0; bc < N; bc += bw) {
      const u = []; for (let r = br; r < br + bh; r++) for (let c = bc; c < bc + bw; c++) u.push(r * N + c);
      units.push(u); kinds.push('box');
    }
  }
  if (opts.diagonals) {
    const d1 = [], d2 = []; for (let i = 0; i < N; i++) { d1.push(i * N + i); d2.push(i * N + (N - 1 - i)); }
    units.push(d1, d2); kinds.push('diag', 'diag');
  }
  const unitsOf = Array.from({ length: C }, () => []);
  units.forEach((u, i) => u.forEach((c) => unitsOf[c].push(i)));
  const isPeer = new Uint8Array(C * C);
  const peers = [];
  for (let c = 0; c < C; c++) {
    const s = new Set();
    for (const ui of unitsOf[c]) for (const p of units[ui]) if (p !== c) s.add(p);
    peers.push(Int16Array.from([...s].sort((a, b) => a - b)));
    for (const p of s) isPeer[c * C + p] = 1;
  }
  return { N, C, ALL: (1 << N) - 1, units: units.map((u) => Int16Array.from(u)), kinds, unitsOf, peers, isPeer };
}

// ---------------------------------------------------------------- propagation
// Naked singles + hidden singles to a fixpoint. `extra(cand)` is an optional hook for
// variant constraints (cages, inequalities, thermometers...): return -1 on contradiction,
// 1 if it removed candidates, 0 otherwise. Returns false on contradiction.
function propagate(geo, cand, placed, extra) {
  const { C, ALL, units, peers } = geo;
  for (;;) {
    let changed = false;
    for (let c = 0; c < C; c++) {
      if (placed[c]) continue;
      const m = cand[c];
      if (m === 0) return false;
      if ((m & (m - 1)) === 0) {
        placed[c] = 1; changed = true;
        const ps = peers[c];
        for (let i = 0; i < ps.length; i++) {
          const p = ps[i];
          if (cand[p] & m) { cand[p] &= ~m; if (cand[p] === 0) return false; }
        }
      }
    }
    if (changed) continue;
    for (let u = 0; u < units.length && !changed; u++) {
      const cs = units[u];
      let once = 0, twice = 0;
      for (let i = 0; i < cs.length; i++) { const m = cand[cs[i]]; twice |= once & m; once |= m; }
      if (once !== ALL) return false; // some digit has no place left in this unit
      let hidden = once & ~twice;
      while (hidden) {
        const b = hidden & -hidden; hidden ^= b;
        for (let i = 0; i < cs.length; i++) {
          const c = cs[i];
          if (cand[c] & b) { if (cand[c] !== b) { cand[c] = b; changed = true; } break; }
        }
      }
    }
    if (changed) continue;
    if (extra) { const r = extra(cand); if (r < 0) return false; if (r > 0) continue; }
    return true;
  }
}

function initCandidates(geo, givens) {
  const cand = new Int32Array(geo.C).fill(geo.ALL);
  for (let c = 0; c < geo.C; c++) if (givens[c]) cand[c] = 1 << (givens[c] - 1);
  return cand;
}
const decode = (cand) => Array.from(cand, (m) => bitIndex(m) + 1);

// Count solutions up to `limit` (2 = uniqueness test). rng -> randomised value order (generation).
// maxNodes caps the search: heavy-tailed run times are real (Norvig), so always cap in a UI thread.
function countSolutions(geo, givens, { limit = 2, rng = null, maxNodes = 1e5, extra = null, unitBranching = true } = {}) {
  const st = { count: 0, solution: null, nodes: 0, aborted: false };
  const { C, units } = geo;
  function search(cand, placed) {
    if (++st.nodes > maxNodes) { st.aborted = true; return; }
    if (!propagate(geo, cand, placed, extra)) return;
    let best = -1, bestN = 99;
    for (let c = 0; c < C; c++) {
      if (placed[c]) continue;
      const n = POP[cand[c]];
      if (n < bestN) { bestN = n; best = c; if (n === 2) break; }
    }
    if (best < 0) { if (st.count++ === 0) st.solution = decode(cand); return; }
    // Knuth's "S heuristic" in bitmask form: if some digit has fewer possible places in a unit
    // than the best cell has candidates, branch on those places instead (cuts heavy tails).
    let unitBranch = null;
    if (unitBranching && bestN > 2) {
      for (let u = 0; u < units.length && bestN > 2; u++) {
        const cs = units[u];
        for (let d = 0; d < geo.N; d++) {
          const bit = 1 << d; let n = 0;
          for (let i = 0; i < cs.length; i++) if (!placed[cs[i]] && (cand[cs[i]] & bit)) n++;
          if (n >= 2 && n < bestN) { bestN = n; unitBranch = [u, bit]; if (n === 2) break; }
        }
      }
    }
    const moves = []; // [cell, bit]
    if (unitBranch) { const [u, bit] = unitBranch; for (const c of units[u]) if (!placed[c] && (cand[c] & bit)) moves.push([c, bit]); }
    else for (let m = cand[best]; m; m &= m - 1) moves.push([best, m & -m]);
    if (rng) rng.shuffle(moves);
    for (const [cell, b] of moves) {
      const c2 = cand.slice(), p2 = placed.slice();
      c2[cell] = b;
      search(c2, p2);
      if (st.count >= limit || st.aborted) return;
    }
  }
  search(initCandidates(geo, givens), new Uint8Array(C));
  return st;
}

// Is the puzzle solved by propagation alone (no guessing)? Useful "no-guess" gate for cage puzzles.
function solvesWithoutGuessing(geo, givens, extra = null) {
  const cand = initCandidates(geo, givens), placed = new Uint8Array(geo.C);
  return propagate(geo, cand, placed, extra) && placed.every((x) => x === 1);
}

// Random complete grid. Retries on the rare capped search.
function generateSolved(geo, rng, extra = null) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const r = countSolutions(geo, new Array(geo.C).fill(0), { limit: 1, rng, maxNodes: 20000, extra });
    if (r.count === 1) return r.solution;
  }
  throw new Error('could not fill grid');
}

// ---------------------------------------------------------------- symmetry + digging
const SYM = {
  none: [],
  rot180: [(r, c, N) => [N - 1 - r, N - 1 - c]],
  rot90: [(r, c, N) => [c, N - 1 - r], (r, c, N) => [N - 1 - r, N - 1 - c], (r, c, N) => [N - 1 - c, r]],
  mirrorLR: [(r, c, N) => [r, N - 1 - c]],
  mirrorTB: [(r, c, N) => [N - 1 - r, c]],
  diagonal: [(r, c) => [c, r]],
};
function symmetryOrbits(N, symmetry) {
  const maps = SYM[symmetry];
  if (!maps) throw new Error('unknown symmetry ' + symmetry);
  const seen = new Uint8Array(N * N), orbits = [];
  for (let cell = 0; cell < N * N; cell++) {
    if (seen[cell]) continue;
    const r = Math.floor(cell / N), c = cell % N, orb = new Set([cell]);
    for (const f of maps) { const [r2, c2] = f(r, c, N); orb.add(r2 * N + c2); }
    for (const x of orb) seen[x] = 1;
    orbits.push([...orb]);
  }
  return orbits;
}

// Remove clue orbits in random order while `keep(puzzle)` holds.
// Default keep = unique solution. Pass a rater-based keep to target difficulty (see generateRated).
function digPuzzle(geo, solution, rng, { symmetry = 'rot180', keep = null, minClues = 0 } = {}) {
  const puzzle = solution.slice();
  const ok = keep || ((p) => { const r = countSolutions(geo, p, { limit: 2, maxNodes: 50000 }); return r.count === 1 && !r.aborted; });
  let clues = geo.C;
  for (const orb of rng.shuffle(symmetryOrbits(geo.N, symmetry))) {
    if (clues - orb.length < minClues) continue;
    const saved = orb.map((c) => puzzle[c]);
    orb.forEach((c) => { puzzle[c] = 0; });
    if (ok(puzzle)) clues -= orb.length;
    else orb.forEach((c, i) => { puzzle[c] = saved[i]; });
  }
  return puzzle;
}

function generatePuzzle(geo, rng, opts = {}) {
  const solution = generateSolved(geo, rng);
  return { solution, puzzle: digPuzzle(geo, solution, rng, opts) };
}

// ---------------------------------------------------------------- human-technique rater
// Each technique: [name, tier, HoDoKu default base score]. Tier = our template difficulty band.
const TECH = {
  nakedSingle: ['Naked single', 1, 4], hiddenSingle: ['Hidden single', 1, 14],
  locked: ['Locked candidates', 2, 50],
  nakedPair: ['Naked pair', 3, 60], hiddenPair: ['Hidden pair', 3, 70],
  nakedTriple: ['Naked triple', 3, 80], hiddenTriple: ['Hidden triple', 3, 100],
  xWing: ['X-Wing', 4, 140], swordfish: ['Swordfish', 4, 150], xyWing: ['XY-Wing', 4, 160],
};
const TIER_NAMES = ['', 'easy', 'medium', 'hard', 'expert', 'beyond'];

function combos(arr, k, start = 0, acc = [], out = []) {
  if (acc.length === k) { out.push(acc.slice()); return out; }
  for (let i = start; i < arr.length; i++) { acc.push(arr[i]); combos(arr, k, i + 1, acc, out); acc.pop(); }
  return out;
}

function makeRater(geo) {
  const { N, C, ALL, units, kinds, peers, isPeer } = geo;
  const member = units.map((u) => { const m = new Uint8Array(C); u.forEach((c) => { m[c] = 1; }); return m; });
  const pairs = []; // intersecting unit pairs with >= 2 shared cells (box/line, line/diagonal, jigsaw...)
  for (let a = 0; a < units.length; a++) for (let b = 0; b < units.length; b++) {
    if (a === b) continue;
    let shared = 0; for (const c of units[a]) if (member[b][c]) shared++;
    if (shared >= 2) pairs.push([a, b]);
  }
  const rowsIdx = [], colsIdx = [];
  kinds.forEach((k, i) => { if (k === 'row') rowsIdx.push(i); if (k === 'col') colsIdx.push(i); });

  return function rate(givens, { maxTier = 4, availabilitySteps = 20 } = {}) {
    const val = Int8Array.from(givens), cand = new Int32Array(C);
    for (let c = 0; c < C; c++) {
      if (val[c]) continue;
      let m = ALL; for (const p of peers[c]) if (val[p]) m &= ~(1 << (val[p] - 1));
      cand[c] = m;
    }
    const counts = {}; let score = 0, tier = 0, steps = 0, broken = false;
    const avail = [];
    const place = (c, d) => {
      val[c] = d; cand[c] = 0; const b = 1 << (d - 1);
      for (const p of peers[c]) if (!val[p] && (cand[p] & b)) { cand[p] &= ~b; if (!cand[p]) broken = true; }
    };
    const elim = (cells, mask) => {
      let n = 0; for (const c of cells) if (!val[c] && (cand[c] & mask)) { cand[c] &= ~mask; n++; if (!cand[c]) broken = true; }
      return n;
    };
    const record = (key) => {
      const [, t, s] = TECH[key]; counts[key] = (counts[key] || 0) + 1; score += s; steps++; if (t > tier) tier = t;
      return true;
    };
    // ---- singles (also measures how many single moves are available: Pelanek's "dependency" idea)
    function singles() {
      const naked = [], hidden = new Map();
      for (let c = 0; c < C; c++) if (!val[c] && POP[cand[c]] === 1) naked.push(c);
      for (const u of units) {
        let once = 0, twice = 0;
        for (const c of u) if (!val[c]) { twice |= once & cand[c]; once |= cand[c]; }
        let h = once & ~twice;
        while (h) { const b = h & -h; h ^= b; for (const c of u) if (!val[c] && (cand[c] & b)) { if (!hidden.has(c)) hidden.set(c, b); break; } }
      }
      const options = new Set([...naked, ...hidden.keys()]).size;
      if (avail.length < availabilitySteps && options) avail.push(options);
      if (naked.length) { const c = naked[0]; place(c, bitIndex(cand[c]) + 1); return record('nakedSingle'); }
      if (hidden.size) { const [c, b] = hidden.entries().next().value; place(c, bitIndex(b) + 1); return record('hiddenSingle'); }
      return false;
    }
    function locked() {
      for (const [a, b] of pairs) for (let d = 0; d < N; d++) {
        const bit = 1 << d; let any = false, inside = true;
        for (const c of units[a]) if (!val[c] && (cand[c] & bit)) { any = true; if (!member[b][c]) { inside = false; break; } }
        if (!any || !inside) continue;
        const targets = []; for (const c of units[b]) if (!member[a][c]) targets.push(c);
        if (elim(targets, bit)) return record('locked');
      }
      return false;
    }
    function nakedSubset(k, key) {
      for (const u of units) {
        const cells = []; for (const c of u) if (!val[c] && POP[cand[c]] >= 2 && POP[cand[c]] <= k) cells.push(c);
        for (const set of combos(cells, k)) {
          let uni = 0; for (const c of set) uni |= cand[c];
          if (POP[uni] !== k) continue;
          const others = []; for (const c of u) if (!set.includes(c)) others.push(c);
          if (elim(others, uni)) return record(key);
        }
      }
      return false;
    }
    function hiddenSubset(k, key) {
      for (const u of units) {
        const pos = []; // [digitBit, positionMask over unit index]
        for (let d = 0; d < N; d++) {
          const bit = 1 << d; let pm = 0, placed = false;
          for (let i = 0; i < u.length; i++) { const c = u[i]; if (val[c] === d + 1) placed = true; else if (!val[c] && (cand[c] & bit)) pm |= 1 << i; }
          if (!placed && POP[pm] >= 2 && POP[pm] <= k) pos.push([bit, pm]);
        }
        for (const set of combos(pos, k)) {
          let uniPos = 0, digits = 0; for (const [bit, pm] of set) { uniPos |= pm; digits |= bit; }
          if (POP[uniPos] !== k) continue;
          let n = 0;
          for (let i = 0; i < u.length; i++) if (uniPos & (1 << i)) { const c = u[i]; if (cand[c] & ~digits) { cand[c] &= digits; n++; } }
          if (n) return record(key);
        }
      }
      return false;
    }
    function fish(k, key) {
      if (rowsIdx.length !== N || colsIdx.length !== N) return false;
      for (let d = 0; d < N; d++) {
        const bit = 1 << d;
        for (const [base, cover] of [[rowsIdx, colsIdx], [colsIdx, rowsIdx]]) {
          const lines = [];
          for (let li = 0; li < N; li++) {
            const u = units[base[li]]; let m = 0;
            for (let i = 0; i < N; i++) if (!val[u[i]] && (cand[u[i]] & bit)) m |= 1 << i;
            if (POP[m] >= 2 && POP[m] <= k) lines.push([li, m]);
          }
          for (const set of combos(lines, k)) {
            let uni = 0; for (const [, m] of set) uni |= m;
            if (POP[uni] !== k) continue;
            const baseSet = new Set(set.map(([li]) => li)), targets = [];
            for (let ci = 0; ci < N; ci++) if (uni & (1 << ci)) {
              const cu = units[cover[ci]];
              for (let j = 0; j < N; j++) if (!baseSet.has(j)) targets.push(cu[j]);
            }
            if (elim(targets, bit)) return record(key);
          }
        }
      }
      return false;
    }
    function xyWing() {
      for (let p = 0; p < C; p++) {
        if (val[p] || POP[cand[p]] !== 2) continue;
        const wings = []; for (const q of peers[p]) if (!val[q] && POP[cand[q]] === 2 && POP[cand[q] & cand[p]] === 1) wings.push(q);
        for (let i = 0; i < wings.length; i++) for (let j = i + 1; j < wings.length; j++) {
          const a = wings[i], b = wings[j];
          const za = cand[a] & ~cand[p], zb = cand[b] & ~cand[p];
          if (za !== zb || (cand[a] & cand[p]) === (cand[b] & cand[p])) continue;
          const targets = []; for (const c of peers[a]) if (c !== b && c !== p && isPeer[b * C + c]) targets.push(c);
          if (elim(targets, za)) return record('xyWing');
        }
      }
      return false;
    }
    const ladder = [
      [1, singles], [2, locked],
      [3, () => nakedSubset(2, 'nakedPair')], [3, () => hiddenSubset(2, 'hiddenPair')],
      [3, () => nakedSubset(3, 'nakedTriple')], [3, () => hiddenSubset(3, 'hiddenTriple')],
      [4, () => fish(2, 'xWing')], [4, xyWing], [4, () => fish(3, 'swordfish')],
    ];
    outer: for (;;) {
      if (broken) return { solved: false, invalid: true };
      if (val.every((x) => x)) break;
      for (const [t, fn] of ladder) { if (t > maxTier) break; if (fn()) continue outer; } // always restart from easiest
      return { solved: false, tier: 5, tierName: TIER_NAMES[5], counts, score, steps, availability: mean(avail), grid: Array.from(val), cand };
    }
    return { solved: true, tier, tierName: TIER_NAMES[tier], counts, score, steps, availability: mean(avail), grid: Array.from(val) };
  };
}
const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);

// Tatham-style difficulty targeting: dig while the puzzle stays solvable with techniques <= target
// (a pure-deduction solve also proves uniqueness), then accept only if the final tier === target.
function generateRated(geo, rng, targetTier, { symmetry = 'rot180', maxAttempts = 200 } = {}) {
  const rate = makeRater(geo);
  let best = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const solution = generateSolved(geo, rng);
    const puzzle = digPuzzle(geo, solution, rng, { symmetry, keep: (p) => rate(p, { maxTier: targetTier }).solved });
    const r = rate(puzzle, { maxTier: targetTier });
    const result = { puzzle, solution, rating: r, attempts: attempt };
    if (r.tier === targetTier) return result;
    if (!best || r.tier > best.rating.tier) best = result; // fallback: hardest found so far
  }
  return { ...best, fallback: true };
}

// Main-thread friendly variant: yields to the event loop between attempts so input and animation
// stay responsive. Output is identical to generateRated for the same seed (yielding never touches rng).
// Never stop on a wall-clock budget: slow phones would then produce a different "daily" puzzle.
async function generateRatedAsync(geo, rng, targetTier, { symmetry = 'rot180', maxAttempts = 200, onProgress = null } = {}) {
  const rate = makeRater(geo);
  let best = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const solution = generateSolved(geo, rng);
    const puzzle = digPuzzle(geo, solution, rng, { symmetry, keep: (p) => rate(p, { maxTier: targetTier }).solved });
    const r = rate(puzzle, { maxTier: targetTier });
    const result = { puzzle, solution, rating: r, attempts: attempt };
    if (r.tier === targetTier) return result;
    if (!best || r.tier > best.rating.tier) best = result;
    if (onProgress) onProgress(attempt);
    await new Promise((res) => setTimeout(res, 0));
  }
  return { ...best, fallback: true };
}

if (typeof module !== 'undefined') module.exports = {
  POP, bitIndex, makeGeometry, propagate, countSolutions, solvesWithoutGuessing, generateSolved,
  symmetryOrbits, digPuzzle, generatePuzzle, makeRater, generateRated, generateRatedAsync, TECH, TIER_NAMES,
};
