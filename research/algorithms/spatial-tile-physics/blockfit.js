// blockfit.js - generic "place polyomino pieces on a grid, full rows/columns clear" mechanic.
// Board = Int32Array of row bitmasks (cols <= 30). Includes: placement enumeration, line clears,
// a "fair dealer" that only offers triples that can all be placed in some order, and a greedy bot
// used to measure how dealing policy changes game length. Plain ES2020.
'use strict';

// A generic piece family (shapes are plain polyominoes; colours/skins are the template's own).
const SHAPES = {
  dot: ['#'], i2: ['##'], i3: ['###'], i4: ['####'], i5: ['#####'],
  sq2: ['##', '##'], sq3: ['###', '###', '###'], l3: ['##', '#.'], l4: ['#.', '#.', '##'], j4: ['.#', '.#', '##'],
  t4: ['###', '.#.'], s4: ['.##', '##.'], z4: ['##.', '.##'], bigL: ['#..', '#..', '###'], r2x3: ['###', '###'],
};
function shapeMasks(rows) {
  // all distinct rotations (no reflections needed: the family already includes mirror shapes)
  let cells = []; rows.forEach((line, r) => { for (let c = 0; c < line.length; c++) if (line[c] === '#') cells.push([r, c]); });
  const out = new Map();
  for (let k = 0; k < 4; k++) {
    let mr = Infinity, mc = Infinity; for (const [r, c] of cells) { mr = Math.min(mr, r); mc = Math.min(mc, c); }
    const norm = cells.map(([r, c]) => [r - mr, c - mc]);
    const h = Math.max(...norm.map((x) => x[0])) + 1, w = Math.max(...norm.map((x) => x[1])) + 1;
    const masks = new Array(h).fill(0); for (const [r, c] of norm) masks[r] |= 1 << c;
    out.set(masks.join(','), { masks, h, w, size: cells.length });
    cells = cells.map(([r, c]) => [c, -r]);
  }
  return [...out.values()];
}
/** Pieces as offered to players. rotate=false means each piece has one fixed orientation (common in this genre). */
function makePieceSet(rotate = false) {
  const set = [];
  for (const [name, rows] of Object.entries(SHAPES)) {
    const ors = shapeMasks(rows);
    if (rotate) set.push({ name, ors });
    else ors.forEach((o, i) => set.push({ name: name + (ors.length > 1 ? '/' + i : ''), ors: [o] }));
  }
  return set;
}
const newBoard = (rows) => new Int32Array(rows);
function fits(board, cols, o, r, c) {
  if (r + o.h > board.length || c + o.w > cols) return false;
  for (let i = 0; i < o.h; i++) if (board[r + i] & (o.masks[i] << c)) return false;
  return true;
}
function placements(board, cols, piece) {
  const out = [];
  for (const o of piece.ors) for (let r = 0; r + o.h <= board.length; r++) for (let c = 0; c + o.w <= cols; c++) if (fits(board, cols, o, r, c)) out.push({ o, r, c });
  return out;
}
/** Place, then clear every full row and full column simultaneously. Returns {board, lines}. */
function place(board, cols, { o, r, c }) {
  const b = Int32Array.from(board);
  for (let i = 0; i < o.h; i++) b[r + i] |= o.masks[i] << c;
  const full = (1 << cols) - 1;
  let colMask = full; for (let i = 0; i < b.length; i++) colMask &= b[i];
  const fullRows = []; for (let i = 0; i < b.length; i++) if (b[i] === full) fullRows.push(i);
  for (const i of fullRows) b[i] = 0;
  if (colMask) for (let i = 0; i < b.length; i++) b[i] &= ~colMask;
  let ncols = 0; for (let x = colMask; x; x &= x - 1) ncols++;
  return { board: b, lines: fullRows.length + ncols };
}
/** Can all pieces be placed in some order (clears applied between placements)? Early-exit DFS. */
function canPlaceAll(board, cols, pieces) {
  if (pieces.length === 0) return true;
  for (let i = 0; i < pieces.length; i++) {
    const rest = pieces.slice(0, i).concat(pieces.slice(i + 1));
    for (const pl of placements(board, cols, pieces[i])) if (canPlaceAll(place(board, cols, pl).board, cols, rest)) return true;
  }
  return false;
}
function anyFits(board, cols, piece) { for (const o of piece.ors) for (let r = 0; r + o.h <= board.length; r++) for (let c = 0; c + o.w <= cols; c++) if (fits(board, cols, o, r, c)) return true; return false; }

/** Dealers. weights: optional per-piece weights. fair: resample (up to maxTries) until canPlaceAll. */
function deal(rng, board, cols, set, { fair = false, maxTries = 50, weights = null } = {}) {
  const pick = () => { if (!weights) return rng.pick(set); let x = rng.next() * weights.reduce((a, b) => a + b, 0); for (let i = 0; i < set.length; i++) { x -= weights[i]; if (x < 0) return set[i]; } return set[set.length - 1]; };
  let triple = [pick(), pick(), pick()];
  if (!fair) return { triple, tries: 1 };
  for (let t = 1; t <= maxTries; t++) { if (canPlaceAll(board, cols, triple)) return { triple, tries: t }; triple = [pick(), pick(), pick()]; }
  return { triple, tries: maxTries, unfair: true };
}

/** Greedy evaluation: lines cleared first, then contact with walls/blocks, then penalise isolated holes. */
function evaluate(before, after, cols, lines) {
  let filled = 0, isolated = 0;
  const rows = after.length, at = (r, c) => r < 0 || r >= rows || c < 0 || c >= cols || ((after[r] >> c) & 1) === 1;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (at(r, c)) { filled++; continue; }
    if (at(r - 1, c) && at(r + 1, c) && at(r, c - 1) && at(r, c + 1)) isolated++;
  }
  return lines * 100 - filled - isolated * 8;
}
function botTurn(board, cols, triple) {
  // try all orders of the three pieces greedily (one placement at a time), keep the best final score
  let best = null;
  const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (const ord of orders) {
    let b = board, score = 0, ok = true, lines = 0;
    for (const i of ord) {
      let bp = null, bs = -Infinity;
      for (const pl of placements(b, cols, triple[i])) { const res = place(b, cols, pl); const s = evaluate(b, res.board, cols, res.lines); if (s > bs) { bs = s; bp = res; } }
      if (!bp) { ok = false; break; }
      b = bp.board; score += bs; lines += bp.lines;
    }
    if (ok && (!best || score > best.score)) best = { board: b, score, lines };
  }
  return best; // null = game over
}
function playGame(rng, { rows = 8, cols = 8, fair = false, rotate = false, maxTurns = 1000 } = {}) {
  const set = makePieceSet(rotate);
  let board = newBoard(rows), turns = 0, lines = 0, dealTries = 0;
  while (turns < maxTurns) {
    const { triple, tries } = deal(rng, board, cols, set, { fair });
    dealTries += tries;
    const res = botTurn(board, cols, triple);
    if (!res) break;
    board = res.board; lines += res.lines; turns++;
  }
  return { turns, lines, dealTries };
}

if (typeof module !== 'undefined') module.exports = { SHAPES, shapeMasks, makePieceSet, newBoard, fits, placements, place, canPlaceAll, anyFits, deal, botTurn, playGame };
