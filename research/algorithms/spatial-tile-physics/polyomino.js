// polyomino.js - polyomino shapes, symmetry, enumeration, exact-cover packing,
// distinct-solution counting, unique-puzzle generation and a human-style grader.
// Depends on dlx.js (and rng.js for generation). Plain ES2020, browser/Worker-safe.
'use strict';
const { createDLX } = (typeof require !== 'undefined') ? require('./dlx.js') : self;

// Golomb's letter names; '#' = filled. (Shapes are mathematical objects: no IP issue.)
const PENTOMINOES = {
  F: ['.##', '##.', '.#.'], I: ['#####'], L: ['####', '#...'], N: ['##..', '.###'],
  P: ['##', '##', '#.'], T: ['###', '.#.', '.#.'], U: ['#.#', '###'], V: ['#..', '#..', '###'],
  W: ['#..', '##.', '.##'], X: ['.#.', '###', '.#.'], Y: ['####', '.#..'], Z: ['##.', '.#.', '.##'],
};
const TETROMINOES = { I4: ['####'], O4: ['##', '##'], T4: ['###', '.#.'], L4: ['###', '#..'], S4: ['.##', '##.'] };

function parseShape(rows) {
  const cells = [];
  rows.forEach((line, r) => { for (let c = 0; c < line.length; c++) if (line[c] === '#') cells.push([r, c]); });
  return normalize(cells);
}
// The 8 symmetries of the square grid (dihedral group D4). k<4: rotations; k>=4: reflections (det -1).
function transform(cell, k) {
  let [r, c] = cell;
  if (k >= 4) c = -c;
  for (let i = 0; i < (k & 3); i++) { const t = r; r = c; c = -t; }
  return [r, c];
}
function normalize(cells) {
  let mr = Infinity, mc = Infinity;
  for (const [r, c] of cells) { if (r < mr) mr = r; if (c < mc) mc = c; }
  return cells.map(([r, c]) => [r - mr, c - mc]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
const keyOf = (cells) => cells.map(([r, c]) => r + ',' + c).join(' ');

/** Distinct orientations of a shape. Each: {cells, flipped} (flipped = uses a reflection). */
function orientations(cells, allowFlip = true) {
  const seen = new Map();
  for (let k = 0; k < (allowFlip ? 8 : 4); k++) {
    const t = normalize(cells.map((x) => transform(x, k)));
    const key = keyOf(t);
    if (!seen.has(key)) seen.set(key, { cells: t, flipped: k >= 4 });
  }
  return [...seen.values()];
}
/** Order of a shape's own symmetry group (1, 2, 4 or 8). */
function symmetryOrder(cells) { return 8 / orientations(cells, true).length; }
/** Canonical key of a free polyomino (min key over D4). */
function freeKey(cells) {
  let best = null;
  for (let k = 0; k < 8; k++) { const s = keyOf(normalize(cells.map((x) => transform(x, k)))); if (best === null || s < best) best = s; }
  return best;
}
/** Enumerate free polyominoes of size n by growth + canonical dedupe (fine for n <= 9). */
function enumerateFree(n) {
  let level = new Map([[freeKey([[0, 0]]), [[0, 0]]]]);
  for (let size = 2; size <= n; size++) {
    const next = new Map();
    for (const cells of level.values()) {
      const occ = new Set(cells.map(([r, c]) => r + ',' + c));
      for (const [r, c] of cells) {
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const k = (r + dr) + ',' + (c + dc);
          if (occ.has(k)) continue;
          const grown = cells.concat([[r + dr, c + dc]]);
          const fk = freeKey(grown);
          if (!next.has(fk)) next.set(fk, normalize(grown));
        }
      }
    }
    level = next;
  }
  return [...level.values()];
}

// ---------- regions ----------
/** Region from strings: '.' or '#' = cell to fill, ' ' or 'x' = not part of region. */
function parseRegion(rows) {
  const cells = [];
  rows.forEach((line, r) => { for (let c = 0; c < line.length; c++) if (line[c] === '.' || line[c] === '#') cells.push([r, c]); });
  return cells;
}
function rectRegion(h, w, holes = []) {
  const hs = new Set(holes.map(([r, c]) => r + ',' + c));
  const cells = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) if (!hs.has(r + ',' + c)) cells.push([r, c]);
  return cells;
}
/** Symmetries g of the region (as cell-index permutations), always including identity. */
function regionSymmetries(cells) {
  const base = normalize(cells), baseKey = keyOf(base);
  const index = new Map(cells.map(([r, c], i) => [r + ',' + c, i]));
  let mr = Infinity, mc = Infinity;
  for (const [r, c] of cells) { mr = Math.min(mr, r); mc = Math.min(mc, c); }
  const perms = [];
  for (let k = 0; k < 8; k++) {
    const t = cells.map((x) => transform(x, k));
    if (keyOf(normalize(t)) !== baseKey) continue;
    let tr = Infinity, tc = Infinity;
    for (const [r, c] of t) { tr = Math.min(tr, r); tc = Math.min(tc, c); }
    perms.push({ k, perm: t.map(([r, c]) => index.get((r - tr + mr) + ',' + (c - tc + mc))) });
  }
  return perms;
}

// ---------- exact cover model ----------
/**
 * Build the placement list. pieces: array of {name, cells} (cells = normalized shape).
 * Returns {placements:[{piece, cells:[cellIdx...], flipped}], index, cells}
 */
function buildPlacements(regionCells, pieces, { allowFlip = true } = {}) {
  const index = new Map(regionCells.map(([r, c], i) => [r + ',' + c, i]));
  const placements = [];
  pieces.forEach((p, pi) => {
    for (const o of orientations(p.cells, allowFlip)) {
      const [ar, ac] = o.cells[0];
      for (const [r, c] of regionCells) {
        const idx = [];
        let ok = true;
        for (const [dr, dc] of o.cells) {
          const k = (r + dr - ar) + ',' + (c + dc - ac);
          const i = index.get(k);
          if (i === undefined) { ok = false; break; }
          idx.push(i);
        }
        if (ok) placements.push({ piece: pi, cells: idx, flipped: o.flipped });
      }
    }
  });
  return { placements, index, cells: regionCells };
}
/** Rows for DLX: columns 0..P-1 = pieces, P..P+N-1 = cells. Optional pieces/cells become secondary. */
function exactCoverRows(nPieces, placements) {
  return placements.map((pl) => [pl.piece].concat(pl.cells.map((i) => nPieces + i)));
}
function placementKey(pl) { return pl.piece + ':' + pl.cells.slice().sort((a, b) => a - b).join(','); }

/**
 * Solve / count a packing. Every region cell and every piece must be used exactly once.
 * opts: limit, rng (randomise row order => random first solution), hints (placement indices),
 *       allowFlip, maxNodes, filter(placement)->bool
 */
function solvePacking(regionCells, pieces, opts = {}) {
  const area = pieces.reduce((s, p) => s + p.cells.length, 0);
  if (area !== regionCells.length) return { count: 0, solutions: [], reason: 'area mismatch' };
  const model = buildPlacements(regionCells, pieces, opts);
  let pls = model.placements;
  if (opts.filter) pls = pls.filter(opts.filter);
  let order = pls.map((_, i) => i);
  if (opts.rng) opts.rng.shuffle(order);
  const rows = exactCoverRows(pieces.length, order.map((i) => pls[i]));
  const dlx = createDLX(pieces.length + regionCells.length, 0, rows);
  if (opts.hintRows && !dlx.select(opts.hintRows.map((i) => order.indexOf(i)))) return { count: 0, solutions: [] };
  const solutions = [];
  const given = (opts.hintRows || []).map((i) => pls[i]); // pre-selected rows are not reported by DLX
  const res = dlx.solve({
    limit: opts.limit ?? Infinity, maxNodes: opts.maxNodes,
    onSolution: opts.keep === false ? undefined : (rowIds) => { if (solutions.length < (opts.keepMax ?? 16)) solutions.push(given.concat(rowIds.map((r) => pls[order[r]]))); },
  });
  return { count: res.count, solutions, nodes: res.nodes, updates: res.updates, aborted: res.aborted, placements: pls };
}

/**
 * Count solutions that are distinct up to the region's symmetries (the way puzzle books count:
 * 6x10 pentominoes -> 2339). Requires all pieces distinct and at least one piece with trivial symmetry.
 * Uses Knuth/Scott symmetry breaking: keep only orbit-minimal placements of the most symmetric piece;
 * if that placement is itself symmetric, also keep only stabiliser-orbit-minimal placements of an asymmetric piece.
 */
function countDistinct(regionCells, pieces, opts = {}) {
  const G = regionSymmetries(regionCells);
  const model = buildPlacements(regionCells, pieces, opts);
  const symOrder = pieces.map((p) => symmetryOrder(p.cells));
  const A = symOrder.indexOf(Math.max(...symOrder));
  const Q = symOrder.indexOf(1);
  if (Q < 0) throw new Error('need an asymmetric piece');
  const setKey = (cells) => cells.slice().sort((a, b) => a - b).join(',');
  const imageKey = (cells, g) => setKey(cells.map((i) => g.perm[i]));
  let total = 0, nodes = 0, updates = 0, subproblems = 0;
  for (const a of model.placements.filter((p) => p.piece === A)) {
    const own = setKey(a.cells);
    const imgs = G.map((g) => imageKey(a.cells, g));
    if (imgs.some((k) => k < own)) continue; // not the orbit representative
    const H = G.filter((g, i) => imgs[i] === own); // stabiliser of this placement
    const pls = model.placements.filter((p) => {
      if (p.piece === A) return p === a;
      if (p.piece === Q && H.length > 1) { const k = setKey(p.cells); return H.every((h) => imageKey(p.cells, h) >= k); }
      return true;
    });
    const dlx = createDLX(pieces.length + regionCells.length, 0, exactCoverRows(pieces.length, pls));
    const r = dlx.solve({});
    total += r.count; nodes += r.nodes; updates += r.updates; subproblems++;
  }
  return { count: total, symmetries: G.length, subproblems, nodes, updates };
}

// ---------- independent brute-force counter (for cross-checking DLX) ----------
function bruteCount(regionCells, pieces, allowFlip = true) {
  const index = new Map(regionCells.map(([r, c], i) => [r + ',' + c, i]));
  const order = regionCells.map((x, i) => i).sort((i, j) => regionCells[i][0] - regionCells[j][0] || regionCells[i][1] - regionCells[j][1]);
  const filled = new Uint8Array(regionCells.length), used = new Uint8Array(pieces.length);
  const ors = pieces.map((p) => orientations(p.cells, allowFlip).map((o) => o.cells));
  let count = 0;
  (function rec(pos) {
    while (pos < order.length && filled[order[pos]]) pos++;
    if (pos === order.length) { count++; return; }
    const [r, c] = regionCells[order[pos]];
    for (let p = 0; p < pieces.length; p++) {
      if (used[p]) continue;
      for (const o of ors[p]) {
        const [ar, ac] = o[0]; // o is sorted row-major, so o[0] must land on the first empty cell
        const idx = [];
        let ok = true;
        for (const [dr, dc] of o) {
          const i = index.get((r + dr - ar) + ',' + (c + dc - ac));
          if (i === undefined || filled[i]) { ok = false; break; }
          idx.push(i);
        }
        if (!ok) continue;
        for (const i of idx) filled[i] = 1; used[p] = 1;
        rec(pos + 1);
        for (const i of idx) filled[i] = 0; used[p] = 0;
      }
    }
  })(0);
  return count;
}

// ---------- generation of unique-solution packing puzzles ----------
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** Grow a compact random blob by attaching pieces edge-to-edge. Returns {region, solution:[{piece, cellsRC}]}. */
function growBlob(rng, pieces, compactness = 1.0) {
  const occ = new Map(); // "r,c" -> piece
  const solution = [];
  pieces.forEach((p, pi) => {
    const ors = orientations(p.cells, true);
    if (pi === 0) {
      const o = rng.pick(ors);
      o.cells.forEach(([r, c]) => occ.set(r + ',' + c, pi));
      solution.push({ piece: pi, cellsRC: o.cells.map((x) => x.slice()) });
      return;
    }
    // candidate anchors: empty cells adjacent to the blob
    const frontier = new Set();
    for (const k of occ.keys()) { const [r, c] = k.split(',').map(Number); for (const [dr, dc] of N4) { const kk = (r + dr) + ',' + (c + dc); if (!occ.has(kk)) frontier.add(kk); } }
    let best = null, bestScore = -Infinity;
    for (const fk of frontier) {
      const [fr, fc] = fk.split(',').map(Number);
      for (const o of ors) for (const [ar, ac] of o.cells) {
        const cellsRC = o.cells.map(([r, c]) => [r - ar + fr, c - ac + fc]);
        if (cellsRC.some(([r, c]) => occ.has(r + ',' + c))) continue;
        let contacts = 0;
        for (const [r, c] of cellsRC) for (const [dr, dc] of N4) if (occ.has((r + dr) + ',' + (c + dc))) contacts++;
        const score = compactness * contacts + 2 * rng.next();
        if (score > bestScore) { bestScore = score; best = cellsRC; }
      }
    }
    best.forEach(([r, c]) => occ.set(r + ',' + c, pi));
    solution.push({ piece: pi, cellsRC: best });
  });
  // shift to non-negative coordinates
  let mr = Infinity, mc = Infinity;
  for (const k of occ.keys()) { const [r, c] = k.split(',').map(Number); mr = Math.min(mr, r); mc = Math.min(mc, c); }
  const region = [...occ.keys()].map((k) => k.split(',').map(Number)).map(([r, c]) => [r - mr, c - mc])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  solution.forEach((s) => { s.cellsRC = s.cellsRC.map(([r, c]) => [r - mr, c - mc]); });
  return { region, solution };
}

/**
 * Make a packing puzzle whose solution is unique up to the region's own symmetries.
 * Strategy: plant a solution (growBlob), count with DLX (limit = |G|+1); while not unique, reveal
 * ("hint") a planted piece that is placed differently in a rival solution. Hints never remove the
 * planted solution, so the loop always terminates (at worst all pieces revealed).
 * Returns {region, pieces, solution, hints:[pieceIdx], rawSolutionsBeforeHints (capped), tries}
 */
function makeUniquePacking(rng, { pieceNames, count = 6, compactness = 1.0, maxHints = Infinity, cap = 1000 } = {}) {
  const names = pieceNames ? pieceNames.slice() : rng.shuffle(Object.keys(PENTOMINOES).slice()).slice(0, count);
  const pieces = names.map((n) => ({ name: n, cells: parseShape(PENTOMINOES[n]) }));
  const { region, solution } = growBlob(rng, pieces, compactness);
  const G = regionSymmetries(region);
  const model = buildPlacements(region, pieces);
  const idxOf = new Map(region.map(([r, c], i) => [r + ',' + c, i]));
  const plantedKeys = solution.map((s) => placementKey({ piece: s.piece, cells: s.cellsRC.map(([r, c]) => idxOf.get(r + ',' + c)) }));
  const plantedRow = plantedKeys.map((k) => model.placements.findIndex((pl) => placementKey(pl) === k));
  const orbitKeys = new Set(G.map((g) => plantedKeys.map((k) => {
    const [p, cells] = k.split(':'); return p + ':' + cells.split(',').map(Number).map((i) => g.perm[i]).sort((a, b) => a - b).join(',');
  }).sort().join('|')));
  const solKey = (sol) => sol.map(placementKey).sort().join('|');
  const hints = [];
  let first = null;
  for (;;) {
    const res = solvePacking(region, pieces, { limit: hints.length === 0 ? cap : G.length + 1, keepMax: G.length + 1, hintRows: hints.map((p) => plantedRow[p]) });
    if (first === null) first = res.count;
    const rival = res.solutions.find((s) => !orbitKeys.has(solKey(s)));
    if (!rival) return { region, pieces, solution, hints, rawSolutionsBeforeHints: first, symmetries: G.length };
    if (hints.length >= maxHints) return null;
    const rivalKeys = new Set(rival.map(placementKey));
    const candidates = plantedKeys.map((k, p) => p).filter((p) => !hints.includes(p) && !rivalKeys.has(plantedKeys[p]));
    hints.push(rng.pick(candidates));
  }
}

// ---------- human-style grader ----------
/**
 * Logic-only solve: repeatedly (a) drop placements that overlap placed cells or would leave an empty
 * pocket whose size is not a sum of remaining piece sizes (pentominoes: not a multiple of 5) [if prune],
 * (b) place forced moves: a cell with one candidate, or a piece with one candidate.
 * Returns {solved, forcedSteps, stuck}. Tier: 1 = forced only, 2 = needs pocket pruning, 3 = needs search.
 */
function logicSolve(regionCells, pieces, { prune = true, hints = [] } = {}) {
  const model = buildPlacements(regionCells, pieces);
  const N = regionCells.length;
  const nbr = regionCells.map(([r, c]) => N4.map(([dr, dc]) => model.index.get((r + dr) + ',' + (c + dc))).filter((x) => x !== undefined));
  const filled = new Uint8Array(N), placed = new Uint8Array(pieces.length);
  let alive = model.placements.slice();
  const pieceSize = pieces.map((p) => p.cells.length);
  const gcdAll = pieceSize.reduce((a, b) => { while (b) [a, b] = [b, a % b]; return a; });
  const place = (pl) => { pl.cells.forEach((i) => { filled[i] = 1; }); placed[pl.piece] = 1; };
  for (const h of hints) place(h);
  const pocketsOK = (extra) => {
    // flood-fill empty cells assuming `extra` placed; every pocket size must be divisible by gcd of piece sizes
    const tmp = new Uint8Array(filled); extra.forEach((i) => { tmp[i] = 1; });
    const seen = new Uint8Array(N);
    for (let s = 0; s < N; s++) {
      if (tmp[s] || seen[s]) continue;
      let size = 0; const st = [s]; seen[s] = 1;
      while (st.length) { const v = st.pop(); size++; for (const w of nbr[v]) if (!tmp[w] && !seen[w]) { seen[w] = 1; st.push(w); } }
      if (size % gcdAll !== 0) return false;
    }
    return true;
  };
  let forcedSteps = 0;
  for (;;) {
    alive = alive.filter((pl) => !placed[pl.piece] && pl.cells.every((i) => !filled[i]) && (!prune || pocketsOK(pl.cells)));
    if (placed.every((x) => x)) return { solved: true, forcedSteps };
    const byCell = Array.from({ length: N }, () => []), byPiece = Array.from({ length: pieces.length }, () => []);
    for (const pl of alive) { byPiece[pl.piece].push(pl); for (const i of pl.cells) byCell[i].push(pl); }
    let forced = null;
    for (let i = 0; i < N && !forced; i++) if (!filled[i]) { if (byCell[i].length === 0) return { solved: false, contradiction: true, forcedSteps }; if (byCell[i].length === 1) forced = byCell[i][0]; }
    for (let p = 0; p < pieces.length && !forced; p++) if (!placed[p]) { if (byPiece[p].length === 0) return { solved: false, contradiction: true, forcedSteps }; if (byPiece[p].length === 1) forced = byPiece[p][0]; }
    if (!forced) return { solved: false, stuck: true, forcedSteps, remainingPieces: pieces.length - placed.reduce((a, b) => a + b, 0) };
    place(forced); forcedSteps++;
  }
}
function gradePacking(regionCells, pieces, hints = []) {
  if (logicSolve(regionCells, pieces, { prune: false, hints }).solved) return { tier: 1 };
  if (logicSolve(regionCells, pieces, { prune: true, hints }).solved) return { tier: 2 };
  return { tier: 3 };
}

const pentominoSet = (names = Object.keys(PENTOMINOES)) => names.map((n) => ({ name: n, cells: parseShape(PENTOMINOES[n]) }));

if (typeof module !== 'undefined') module.exports = {
  PENTOMINOES, TETROMINOES, parseShape, transform, normalize, orientations, symmetryOrder, freeKey, enumerateFree,
  parseRegion, rectRegion, regionSymmetries, buildPlacements, exactCoverRows, solvePacking, countDistinct, bruteCount,
  growBlob, makeUniquePacking, logicSolve, gradePacking, pentominoSet, placementKey,
};
