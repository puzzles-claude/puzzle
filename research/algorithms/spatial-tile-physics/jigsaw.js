// jigsaw.js - procedural jigsaw cuts (cubic-Bezier tabs), piece outlines, and an assembly model
// with neighbour snapping, group merging (union-find), 90-degree rotation and board snapping.
// Tab geometry follows the control-point layout of Draradech's CC0 jigsaw generator
// (github.com/Draradech/jigsaw), rewritten with a seeded RNG and shared per-edge parameters so the
// two pieces on either side of an edge use the *identical* curve (exact fit by construction).
// Plain ES2020; DOM helpers at the bottom are browser-only and optional.
'use strict';

/**
 * Edge parameters for a cols x rows puzzle.
 * horiz[r][c]: edge between row r-1 and row r at column c (r = 1..rows-1)
 * vert[r][c]:  edge between col c-1 and col c at row r   (c = 1..cols-1)
 * Each edge: {flip: +1|-1 (which side the knob points to), b, c, d: jitter, e0, e1: end-tangent jitter}
 */
function makeEdges(cols, rows, rng, { jitter = 0.04 } = {}) {
  const u = () => (rng.next() * 2 - 1) * jitter;
  const mk = () => ({ flip: rng.next() < 0.5 ? 1 : -1, b: u(), c: u(), d: u(), e0: u(), e1: u() });
  const horiz = [], vert = [];
  for (let r = 0; r <= rows; r++) { horiz.push([]); for (let c = 0; c < cols; c++) horiz[r].push(r === 0 || r === rows ? null : mk()); }
  for (let r = 0; r < rows; r++) { vert.push([]); for (let c = 0; c <= cols; c++) vert[r].push(c === 0 || c === cols ? null : mk()); }
  return { cols, rows, horiz, vert };
}

/**
 * Cubic segments for one edge from P0 to P1 (absolute coords). Local frame: l along the edge (0..1),
 * w perpendicular (fraction of edge length; positive = to the right of the travel direction when flip=+1).
 * tab = knob size (Draradech's "tab size" / 200, i.e. 0.1 for 20%). Straight border edges: one segment.
 * Returns [{c1:[x,y], c2:[x,y], p:[x,y]}...] (start point is P0).
 */
function edgeSegments(P0, P1, e, tab = 0.1) {
  if (!e) return [{ c1: P0.slice(), c2: P1.slice(), p: P1.slice() }];
  const dx = P1[0] - P0[0], dy = P1[1] - P0[1];
  const nx = -dy, ny = dx; // perpendicular (same length as the edge)
  const t = tab, f = e.flip;
  const pt = (l, w) => [P0[0] + dx * l + nx * w * f, P0[1] + dy * l + ny * w * f];
  const P = [
    pt(0.2, e.e0), pt(0.5 + e.b + e.d, -t + e.c), pt(0.5 - t + e.b, t + e.c),
    pt(0.5 - 2 * t + e.b - e.d, 3 * t + e.c), pt(0.5 + 2 * t + e.b - e.d, 3 * t + e.c), pt(0.5 + t + e.b, t + e.c),
    pt(0.5 + e.b + e.d, -t + e.c), pt(0.8, e.e1), P1.slice(),
  ];
  return [{ c1: P[0], c2: P[1], p: P[2] }, { c1: P[3], c2: P[4], p: P[5] }, { c1: P[6], c2: P[7], p: P[8] }];
}
/** Reverse a segment list that starts at P0: returns segments that start at the old end point. */
function reverseSegments(segs, P0) {
  const pts = [P0].concat(segs.map((s) => s.p));
  const out = [];
  for (let i = segs.length - 1; i >= 0; i--) out.push({ c1: segs[i].c2, c2: segs[i].c1, p: pts[i] });
  return out;
}

/** Outline of piece (row r, col c) in board coordinates, clockwise: top, right, bottom, left. */
function pieceSegments(edges, r, c, W, H, tab = 0.1) {
  const x0 = c * W, y0 = r * H, x1 = x0 + W, y1 = y0 + H;
  // Canonical directions: horizontal edges run left->right, vertical edges run top->bottom.
  const top = edgeSegments([x0, y0], [x1, y0], edges.horiz[r][c], tab);
  const right = edgeSegments([x1, y0], [x1, y1], edges.vert[r][c + 1], tab);
  const bottom = reverseSegments(edgeSegments([x0, y1], [x1, y1], edges.horiz[r + 1][c], tab), [x0, y1]);
  const left = reverseSegments(edgeSegments([x0, y0], [x0, y1], edges.vert[r][c], tab), [x0, y0]);
  return { start: [x0, y0], segs: top.concat(right, bottom, left) };
}
const fmt = (v) => Math.round(v * 100) / 100;
function piecePath(edges, r, c, W, H, tab = 0.1) {
  const { start, segs } = pieceSegments(edges, r, c, W, H, tab);
  return 'M' + fmt(start[0]) + ' ' + fmt(start[1]) + segs.map((s) => ' C' + [s.c1, s.c2, s.p].map((q) => fmt(q[0]) + ' ' + fmt(q[1])).join(' ')).join('') + ' Z';
}
/** Conservative padding needed around a W x H cell to contain its knobs (control-hull bound). */
function knobPadding(W, H, tab = 0.1, jitter = 0.04) { return Math.ceil(Math.max(W, H) * (3 * tab + 2 * jitter)); }

// ---------- assembly model ----------
/**
 * Pieces live in board coordinates. A group has a translation (tx, ty) and rotation q (quarter turns,
 * clockwise) about the board origin; a piece's centre is R(q) * home + (tx, ty), where home is its solved
 * centre. Neighbour snapping compares only pieces that are true grid neighbours: shapes and pixels are
 * never compared, so look-alike pieces can never snap wrongly.
 */
function createAssembly(cols, rows, W, H) {
  const n = cols * rows;
  const home = Array.from({ length: n }, (_, i) => [(i % cols) * W + W / 2, Math.floor(i / cols) * H + H / 2]);
  const parent = Array.from({ length: n }, (_, i) => i);
  const group = Array.from({ length: n }, () => ({ tx: 0, ty: 0, q: 0, locked: false }));
  const find = (i) => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
  const rot = ([x, y], q) => { q = ((q % 4) + 4) % 4; return q === 0 ? [x, y] : q === 1 ? [-y, x] : q === 2 ? [-x, -y] : [y, -x]; };
  const center = (i) => { const g = group[find(i)], v = rot(home[i], g.q); return [v[0] + g.tx, v[1] + g.ty]; };
  const members = (root) => { const out = []; for (let i = 0; i < n; i++) if (find(i) === root) out.push(i); return out; };
  function placePiece(i, x, y, q = 0) { // set piece i's group so piece i's centre is (x, y)
    const g = group[find(i)], v = rot(home[i], q); g.q = q; g.tx = x - v[0]; g.ty = y - v[1];
  }
  function moveGroup(i, dx, dy) { const g = group[find(i)]; if (!g.locked) { g.tx += dx; g.ty += dy; } }
  function rotateGroup(i, turns = 1) { // rotate about piece i's current centre
    const g = group[find(i)]; if (g.locked) return;
    const before = center(i); g.q = (((g.q + turns) % 4) + 4) % 4;
    const after = center(i); g.tx += before[0] - after[0]; g.ty += before[1] - after[1];
  }
  const nbrs = (i) => { const r = Math.floor(i / cols), c = i % cols, out = []; if (r > 0) out.push(i - cols); if (r < rows - 1) out.push(i + cols); if (c > 0) out.push(i - 1); if (c < cols - 1) out.push(i + 1); return out; };
  /** After dropping the group containing i: merge with any correctly aligned neighbour group within tol px. */
  function snap(i, tol = 0.18 * Math.min(W, H)) {
    let merged = 0;
    for (let pass = 0; pass < 2; pass++) for (const p of members(find(i))) for (const qn of nbrs(p)) {
      const ra = find(p), rb = find(qn);
      if (ra === rb) continue;
      const ga = group[ra], gb = group[rb];
      if (ga.q !== gb.q) continue;
      const want = rot([home[qn][0] - home[p][0], home[qn][1] - home[p][1]], ga.q);
      const cp = center(p), cq = center(qn);
      const ex = cq[0] - cp[0] - want[0], ey = cq[1] - cp[1] - want[1];
      if (Math.hypot(ex, ey) > tol) continue;
      // move the unlocked / smaller group onto the other one exactly, then union
      const moveA = gb.locked || (!ga.locked && members(ra).length <= members(rb).length);
      if (moveA) { ga.tx += ex; ga.ty += ey; parent[ra] = rb; gb.locked = gb.locked || ga.locked; }
      else { gb.tx -= ex; gb.ty -= ey; parent[rb] = ra; ga.locked = ga.locked || gb.locked; }
      merged++;
    }
    return merged;
  }
  /** Lock a group to the board if it is unrotated and within tol of its solved position. */
  function snapToBoard(i, origin = [0, 0], tol = 0.18 * Math.min(W, H)) {
    const g = group[find(i)];
    if (g.q !== 0) return false;
    const ex = origin[0] - g.tx, ey = origin[1] - g.ty;
    if (Math.hypot(ex, ey) > tol) return false;
    g.tx = origin[0]; g.ty = origin[1]; g.locked = true; return true;
  }
  const groupsCount = () => new Set(Array.from({ length: n }, (_, i) => find(i))).size;
  const isComplete = () => groupsCount() === 1 && group[find(0)].q === 0;
  function scatter(rng, area, { rotate = false } = {}) {
    for (let i = 0; i < n; i++) { parent[i] = i; group[i] = { tx: 0, ty: 0, q: 0, locked: false }; }
    for (let i = 0; i < n; i++) placePiece(i, area.x + rng.next() * area.w, area.y + rng.next() * area.h, rotate ? rng.int(4) : 0);
  }
  return { n, home, find, center, members, placePiece, moveGroup, rotateGroup, snap, snapToBoard, groupsCount, isComplete, scatter, group, nbrs };
}

// ---------- browser-only helpers (not exercised by node tests) ----------
/** Decode a user-picked File into an ImageBitmap honouring EXIF orientation, downscaled to maxSide. */
async function loadUserImage(file, maxSide = 2048) {
  let bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const s = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  if (s < 1) bmp = await createImageBitmap(bmp, { resizeWidth: Math.round(bmp.width * s), resizeHeight: Math.round(bmp.height * s), resizeQuality: 'high' });
  return bmp;
}
/** Pre-render each piece once to its own canvas (clip with Path2D), so drags only move canvases. */
function renderPieceCanvases(img, edges, W, H, tab = 0.1, pad = knobPadding(W, H, tab), dpr = (typeof devicePixelRatio === 'number' ? devicePixelRatio : 1)) {
  const out = [];
  for (let r = 0; r < edges.rows; r++) for (let c = 0; c < edges.cols; c++) {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil((W + 2 * pad) * dpr); cv.height = Math.ceil((H + 2 * pad) * dpr);
    const g = cv.getContext('2d'); g.scale(dpr, dpr); g.translate(pad - c * W, pad - r * H);
    const path = new Path2D(piecePath(edges, r, c, W, H, tab));
    g.save(); g.clip(path); g.drawImage(img, 0, 0, edges.cols * W, edges.rows * H); g.restore();
    g.lineWidth = 1; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke(path);
    out.push(cv);
  }
  return out;
}

if (typeof module !== 'undefined') module.exports = { makeEdges, edgeSegments, reverseSegments, pieceSegments, piecePath, knobPadding, createAssembly, loadUserImage, renderPieceCanvases };
