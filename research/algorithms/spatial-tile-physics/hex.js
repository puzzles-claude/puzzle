// hex.js - hex-grid math in axial/cube coordinates (after Red Blob Games' "Hexagonal Grids"),
// plus polyhex shapes and an exact-cover packing helper on top of dlx.js.
// Axial (q, r); cube s = -q - r. Plain ES2020, browser/Worker-safe.
'use strict';
const { createDLX } = (typeof require !== 'undefined') ? require('./dlx.js') : self;

const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]]; // E, NE, NW, W, SW, SE (pointy-top)
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const scale = (a, k) => [a[0] * k + 0, a[1] * k + 0]; // + 0 turns -0 into 0
const neighbor = (h, d) => add(h, DIRS[((d % 6) + 6) % 6]);
const neighbors = (h) => DIRS.map((d) => add(h, d));
const len = (h) => (Math.abs(h[0]) + Math.abs(h[1]) + Math.abs(h[0] + h[1])) / 2;
const distance = (a, b) => len(sub(a, b));
const key = (h) => h[0] + ',' + h[1];

// 60-degree rotations of a vector about the origin. Cube [q,r,s] -> [-r,-s,-q] is clockwise on screen
// (y down); in axial that is (q, r) -> (-r, q + r).
const rotCW = ([q, r]) => [0 - r, q + r]; // 0 - x avoids -0, which would break deepEqual/Object.is
const rotCCW = ([q, r]) => [q + r, 0 - q];
// Reflection across the q axis: cube (q, r, s) -> (q, s, r)  =>  axial (q, -q - r)
const reflectQ = ([q, r]) => [q, 0 - q - r];
/** The 12 symmetries of the hex lattice about the origin: k = 0..5 rotations, 6..11 reflect then rotate. */
function hexTransform(h, k) {
  let p = k >= 6 ? reflectQ(h) : h;
  for (let i = 0; i < k % 6; i++) p = rotCW(p);
  return p;
}
/** Beam reflection on a hex grid. Direction d is at 60*d degrees (counter-clockwise, y up; DIRS order).
 * A mirror line at 30*m degrees (m = 0..5) reflects heading d to (m - d) mod 6. With m odd the mirror is
 * perpendicular to two headings (those bounce straight back); with m even it is parallel to two headings. */
const hexReflect = (d, m) => (((m - d) % 6) + 6) % 6;
function rotateAbout(h, center, steps) { let v = sub(h, center); for (let i = 0; i < ((steps % 6) + 6) % 6; i++) v = rotCW(v); return add(v, center); }

function ring(center, radius) {
  if (radius === 0) return [center.slice()];
  const out = [];
  let h = add(center, scale(DIRS[4], radius));
  for (let i = 0; i < 6; i++) for (let j = 0; j < radius; j++) { out.push(h); h = neighbor(h, i); }
  return out;
}
function spiral(center, radius) { let out = []; for (let k = 0; k <= radius; k++) out = out.concat(ring(center, k)); return out; }
function hexagonRegion(radius) { // all hexes with distance <= radius from origin
  const out = [];
  for (let q = -radius; q <= radius; q++) for (let r = Math.max(-radius, -q - radius); r <= Math.min(radius, -q + radius); r++) out.push([q, r]);
  return out;
}
function rhombusRegion(w, h) { const out = []; for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) out.push([q, r]); return out; }

/** Round fractional axial coords to the nearest hex (reset the component with the largest rounding error). */
function round([fq, fr]) {
  const fs = -fq - fr;
  let q = Math.round(fq), r = Math.round(fr), s = Math.round(fs);
  const dq = Math.abs(q - fq), dr = Math.abs(r - fr), ds = Math.abs(s - fs);
  if (dq > dr && dq > ds) q = -r - s; else if (dr > ds) r = -q - s;
  return [q + 0, r + 0]; // +0 turns -0 into 0
}
const SQ3 = Math.sqrt(3);
const LAYOUTS = {
  pointy: { f: [SQ3, SQ3 / 2, 0, 1.5], b: [SQ3 / 3, -1 / 3, 0, 2 / 3], startAngle: 0.5 },
  flat: { f: [1.5, 0, SQ3 / 2, SQ3], b: [2 / 3, 0, -1 / 3, SQ3 / 3], startAngle: 0 },
};
function toPixel([q, r], size = 1, layout = 'pointy', origin = [0, 0]) {
  const M = LAYOUTS[layout].f;
  return [(M[0] * q + M[1] * r) * size + origin[0], (M[2] * q + M[3] * r) * size + origin[1]];
}
function fromPixel([x, y], size = 1, layout = 'pointy', origin = [0, 0]) {
  const M = LAYOUTS[layout].b, px = (x - origin[0]) / size, py = (y - origin[1]) / size;
  return round([M[0] * px + M[1] * py, M[2] * px + M[3] * py]);
}
function corners(h, size = 1, layout = 'pointy', origin = [0, 0]) {
  const [cx, cy] = toPixel(h, size, layout, origin), a0 = LAYOUTS[layout].startAngle;
  return Array.from({ length: 6 }, (_, i) => { const a = 2 * Math.PI * (a0 + i) / 6; return [cx + size * Math.cos(a), cy + size * Math.sin(a)]; });
}
/** Hexes on the segment a..b. A tiny epsilon nudge keeps edge cases consistent (Red Blob's advice). */
function line(a, b) {
  const N = distance(a, b), out = [];
  const a2 = [a[0] + 1e-6, a[1] + 1e-6], b2 = [b[0] + 1e-6, b[1] + 1e-6];
  for (let i = 0; i <= N; i++) { const t = N === 0 ? 0 : i / N; out.push(round([a2[0] + (b2[0] - a2[0]) * t, a2[1] + (b2[1] - a2[1]) * t])); }
  return out;
}

// ---------- polyhexes ----------
function normalizeHex(cells) {
  let mq = Infinity, mr = Infinity;
  for (const [q, r] of cells) { if (q < mq) mq = q; if (r < mr) mr = r; }
  return cells.map(([q, r]) => [q - mq, r - mr]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
const shapeKey = (cells) => cells.map(key).join(' ');
function hexOrientations(cells, allowFlip = true) {
  const seen = new Map();
  for (let k = 0; k < (allowFlip ? 12 : 6); k++) {
    const t = normalizeHex(cells.map((h) => hexTransform(h, k)));
    const kk = shapeKey(t); if (!seen.has(kk)) seen.set(kk, t);
  }
  return [...seen.values()];
}
function freeHexKey(cells) {
  let best = null;
  for (let k = 0; k < 12; k++) { const s = shapeKey(normalizeHex(cells.map((h) => hexTransform(h, k)))); if (best === null || s < best) best = s; }
  return best;
}
function enumerateFreePolyhexes(n) {
  let level = new Map([[freeHexKey([[0, 0]]), [[0, 0]]]]);
  for (let size = 2; size <= n; size++) {
    const next = new Map();
    for (const cells of level.values()) {
      const occ = new Set(cells.map(key));
      for (const c of cells) for (const nb of neighbors(c)) {
        if (occ.has(key(nb))) continue;
        const grown = cells.concat([nb]); const fk = freeHexKey(grown);
        if (!next.has(fk)) next.set(fk, normalizeHex(grown));
      }
    }
    level = next;
  }
  return [...level.values()];
}
/** Exact-cover packing of polyhex pieces (each used once) into a region of hexes. */
function solveHexPacking(region, pieces, { limit = Infinity, allowFlip = true } = {}) {
  const idx = new Map(region.map((h, i) => [key(h), i]));
  const rows = [], meta = [];
  pieces.forEach((p, pi) => {
    for (const o of hexOrientations(p, allowFlip)) for (const anchor of region) {
      const cells = [];
      for (const c of o) { const i = idx.get(key(add(sub(c, o[0]), anchor))); if (i === undefined) { cells.length = 0; break; } cells.push(i); }
      if (cells.length === o.length) { rows.push([pi].concat(cells.map((i) => pieces.length + i))); meta.push({ piece: pi, cells }); }
    }
  });
  const dlx = createDLX(pieces.length + region.length, 0, rows);
  const sols = [];
  const res = dlx.solve({ limit, onSolution: (r) => { if (sols.length < 4) sols.push(r.map((i) => meta[i])); } });
  return { count: res.count, solutions: sols, nodes: res.nodes, rows: rows.length };
}
/** Independent first-empty-cell backtracking counter, for cross-checking. */
function bruteHexCount(region, pieces, allowFlip = true) {
  const idx = new Map(region.map((h, i) => [key(h), i]));
  const order = region.map((_, i) => i).sort((a, b) => region[a][1] - region[b][1] || region[a][0] - region[b][0]);
  const filled = new Uint8Array(region.length), used = new Uint8Array(pieces.length);
  const ors = pieces.map((p) => hexOrientations(p, allowFlip)); // each sorted by (r, q): o[0] is its first cell
  let count = 0;
  (function rec(pos) {
    while (pos < order.length && filled[order[pos]]) pos++;
    if (pos === order.length) { count++; return; }
    const at = region[order[pos]];
    for (let p = 0; p < pieces.length; p++) if (!used[p]) for (const o of ors[p]) {
      const cells = [];
      for (const c of o) { const i = idx.get(key(add(sub(c, o[0]), at))); if (i === undefined || filled[i]) { cells.length = 0; break; } cells.push(i); }
      if (cells.length !== o.length) continue;
      cells.forEach((i) => { filled[i] = 1; }); used[p] = 1; rec(pos + 1); cells.forEach((i) => { filled[i] = 0; }); used[p] = 0;
    }
  })(0);
  return count;
}

if (typeof module !== 'undefined') module.exports = {
  DIRS, hexReflect, add, sub, scale, neighbor, neighbors, len, distance, key, rotCW, rotCCW, reflectQ, hexTransform, rotateAbout,
  ring, spiral, hexagonRegion, rhombusRegion, round, toPixel, fromPixel, corners, line, LAYOUTS,
  normalizeHex, hexOrientations, freeHexKey, enumerateFreePolyhexes, solveHexPacking, bruteHexCount,
};
