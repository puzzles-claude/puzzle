'use strict';
/*
 * procedural-theming.code.js : @puzzle procedural theming core (companion to procedural-theming.md).
 * Pure functions, no DOM: runs in a page, a Worker or node. `node procedural-theming.code.js` runs the self-test.
 *
 *  A. seeded randomness            B. colour math (OKLab/OKLCH, gamut, WCAG 2 contrast, CVD simulation)
 *  C. palette generator with contrast guarantees (light + dark derived from one seed)
 *  D. exports: CSS custom properties, DTCG 2025.10 tokens, JSON Schema + mini validator
 *  E. texture generators: (1) Truchet tiles SVG  (2) tileable periodic-noise pixels: paper, wood, marble, felt
 *     (3) woven cloth SVG (plain, twill, basket; gingham-like setts)
 *  F. extras: Poisson-disk sampling, flow-field lines, isometric box, critter, identicon, rosette badge,
 *     feTurbulence grain, housing CSS
 *  G. self-test
 *
 * Sources (see the report): OKLab matrices from B. Ottosson's "A perceptual color space for image processing"
 * (public domain, or MIT); WCAG 2.2 relative luminance and contrast ratio; CSS Color 4 (JND 0.02 deltaEOK,
 * powerless hue C <= 0.000004); Vienot, Brettel & Mollon 1999 dichromat projection with the sRGB-adapted
 * Smith-Pokorny LMS model as published in DaltonLens-Python (MIT). APCA is deliberately NOT implemented here
 * (licence restrictions); see the report, section 1.6.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PuzzleTheme = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {

// ---------------------------------------------------------------- A. seeded randomness
function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; };
}
function sfc32(a, b, c, d) {
  return function () {
    a |= 0; b |= 0; c |= 0; d |= 0;
    const t = (((a + b) | 0) + d) | 0; d = (d + 1) | 0;
    a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
}
function rngFrom(seed) { const h = xmur3(String(seed)); return sfc32(h(), h(), h(), h()); }
const rr = (r, a, b) => a + (b - a) * r();
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
function wpick(r, weights) { let t = 0; for (const k in weights) t += weights[k]; let x = r() * t; for (const k in weights) { x -= weights[k]; if (x < 0) return k; } return Object.keys(weights).pop(); }
// Integer lattice hash (for noise and per-cell choices); pure 32-bit integer maths, identical in every engine.
function ihash(x, y, s) {
  let h = (s | 0) ^ Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

// ---------------------------------------------------------------- B. colour math
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const wrapH = (h) => ((h % 360) + 360) % 360;
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)); // WCAG 2.2 / sRGB
const toGam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
function linToOklab([r, g, b]) { // Ottosson 2020, matrices updated 2021-01-25
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
          1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
          0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
}
function oklabToLin([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
          -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
          -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
}
const lchToLab = (L, C, h) => [L, C * Math.cos(h * Math.PI / 180), C * Math.sin(h * Math.PI / 180)];
function labToLch([L, a, b]) { const C = Math.hypot(a, b); const h = C <= 0.000004 ? 0 : wrapH(Math.atan2(b, a) * 180 / Math.PI); return [L, C, h]; }
const inGamut = (c) => c[0] >= -1e-6 && c[0] <= 1 + 1e-6 && c[1] >= -1e-6 && c[1] <= 1 + 1e-6 && c[2] >= -1e-6 && c[2] <= 1 + 1e-6;
// Largest sRGB-displayable OKLCH chroma at (L, h): binary search, i.e. the FIRST exit from the gamut along the
// constant-L, constant-h ray. (Verification note: near pure blue the OKLab hue is not monotonic along the blue-cyan
// edge (#0000ff 264.05 deg, #0020ff 264.20 deg, #0040ff 263.82 deg), so at h = 264.05 the ray leaves the gamut
// (linear R dips to -0.0007) and only touches it again at #0000ff: maxChroma(0.452, 264.05) = 0.265, not 0.313.
// A 0.5-degree grid of L 0.2..0.99 found no other hue where first exit and true maximum differ by > 0.001. Every
// returned colour is in gamut, so the contrast guarantees are unaffected; blue is only slightly less vivid.)
function maxChroma(L, h) {
  if (L <= 0 || L >= 1) return 0;
  let lo = 0, hi = 0.4;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (inGamut(oklabToLin(lchToLab(L, m, h)))) lo = m; else hi = m; }
  return lo;
}
const cuspCache = new Map();
// Lightness and chroma of the most chromatic sRGB colour of a hue (the gamut "cusp"), cached per 0.5 degree.
function cusp(h) {
  const k = Math.round(wrapH(h) * 2) / 2;
  if (cuspCache.has(k)) return cuspCache.get(k);
  let best = [0.5, 0];
  for (let L = 0.2; L <= 0.995; L += 0.005) { const c = maxChroma(L, k); if (c > best[1]) best = [L, c]; }
  cuspCache.set(k, best);
  return best;
}
const hex2 = (v) => Math.round(clamp(toGam(clamp(v))) * 255).toString(16).padStart(2, '0');
const linToHex = (c) => '#' + hex2(c[0]) + hex2(c[1]) + hex2(c[2]);
// OKLCH -> sRGB hex, gamut-mapped by chroma reduction at constant L and h (the aim of the CSS gamut-mapping algorithms).
function oklch(L, C, h) { L = clamp(L); const c = Math.min(Math.max(C, 0), maxChroma(L, h)); return linToHex(oklabToLin(lchToLab(L, c, h))); }
function hexToRgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const hexToLin = (hex) => hexToRgb(hex).map((v) => toLin(v / 255));
const hexToLab = (hex) => linToOklab(hexToLin(hex));
const hexToLch = (hex) => labToLch(hexToLab(hex));
function luminance(hex) { const [r, g, b] = hexToLin(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
// WCAG 2.x contrast ratio on the final 8-bit colours. Never round before comparing (4.499 fails 4.5).
function contrast(a, b) { const A = luminance(a), B = luminance(b); return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05); }
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const deltaEOK = (a, b) => dist(hexToLab(a), hexToLab(b)); // CSS Color 4: one JND = 0.02
function shade(hex, dL, cMul = 1) { const [L, C, h] = hexToLch(hex); return oklch(L + dL, C * cMul, h); }

// Colour-vision-deficiency simulation (Vienot, Brettel & Mollon 1999; protan and deutan only; it is not valid for tritan).
const mmul = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, v, k) => s + v * B[k][j], 0)));
const mvec = (M, v) => M.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]);
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
function inv3(m) {
  const [a, b, c] = m[0], [d, e, f] = m[1], [g, h, i] = m[2];
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
  return [[A / det, -(b * i - c * h) / det, (b * f - c * e) / det],
          [B / det, (a * i - c * g) / det, -(a * f - c * d) / det],
          [C / det, -(a * h - b * g) / det, (a * e - b * d) / det]];
}
const LMS_FROM_LIN = mmul([[0.15514, 0.54312, -0.03286], [-0.15514, 0.45684, 0.03286], [0, 0, 0.01608]],
  [[0.409568, 0.355041, 0.179167], [0.213389, 0.706743, 0.079868], [0.0186297, 0.114620, 0.912367]]);
const LIN_FROM_LMS = inv3(LMS_FROM_LIN);
function vienot(kind) {
  const n = cross(mvec(LMS_FROM_LIN, [1, 1, 0]), mvec(LMS_FROM_LIN, [0, 0, 1])); // plane through black, blue, yellow
  const P = kind === 'protan' ? [[0, -n[1] / n[0], -n[2] / n[0]], [0, 1, 0], [0, 0, 1]]
                              : [[1, 0, 0], [-n[0] / n[1], 0, -n[2] / n[1]], [0, 0, 1]];
  return mmul(LIN_FROM_LMS, mmul(P, LMS_FROM_LIN));
}
const CVD = { protan: vienot('protan'), deutan: vienot('deutan') };
const cvdLab = (hex, kind) => linToOklab(mvec(CVD[kind], hexToLin(hex)).map((v) => clamp(v)));
function minPairDE(hexes, kind) { // smallest pairwise deltaEOK, optionally after CVD simulation
  const labs = hexes.map((x) => (kind ? cvdLab(x, kind) : hexToLab(x)));
  let m = Infinity;
  for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) m = Math.min(m, dist(labs[i], labs[j]));
  return m;
}

// ---------------------------------------------------------------- C. palette generator
const GEN_VERSION = 'pt-1.0.0';
const MARGIN = 0.02; // solve to target + 0.02 so other checkers (0.03928 vs 0.04045 threshold, float noise) agree
const SCHEMES = { analogous: [0, 34, 180], mono: [0, 0, 180], split: [0, 150, 210], triad: [0, 120, 240], complement: [0, 180, 40] };
const SCHEME_WEIGHTS = { analogous: 35, mono: 20, split: 20, triad: 15, complement: 10 };
const GROUND_WEIGHTS = { white: 25, tint: 45, field: 30 };
const MATERIALS = ['wood', 'paper', 'felt', 'enamel', 'metal'];
const HUE_NAMES = [[0, 'rose'], [15, 'poppy'], [40, 'coral'], [62, 'amber'], [96, 'lemon'], [125, 'fern'], [165, 'lagoon'],
  [215, 'sky'], [248, 'cobalt'], [278, 'violet'], [312, 'orchid'], [342, 'pink']];
const MATERIAL_NOUN = { wood: 'workshop', paper: 'notebook', felt: 'parlour', enamel: 'arcade', metal: 'console' };
const TYPE_PAIRS = [ // Google Fonts families (display + text); none is on the platform's leave-out list
  ['Fredoka', 'Nunito'], ['Baloo 2', 'Atkinson Hyperlegible'], ['Lilita One', 'Rubik'], ['Grandstander', 'Lexend'],
  ['Sniglet', 'Figtree'], ['Righteous', 'Outfit'], ['Chewy', 'Nunito Sans'], ['Bungee', 'DM Sans']];
const BRAND = { mark: 'puzzle-knot', markInk: 'ink', uiFace: 'Figtree', radiusFamily: 'rounded', motion: 'snap' }; // constant across themes
const hueName = (h) => { let n = HUE_NAMES[0][1]; for (const [d, name] of HUE_NAMES) if (wrapH(h) >= d) n = name; return n; };
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const STEP = 0.005;
// Walk OKLCH lightness from L0 toward dir (-1 darker, +1 lighter) until the colour reaches `target` against every colour in `against`.
function solve(L0, C, h, dir, against, target) {
  for (let L = L0; L >= 0 && L <= 1; L += dir * STEP) {
    const hex = oklch(L, C, h);
    if (against.every((b) => contrast(hex, b) >= target + MARGIN)) return hex;
  }
  return dir < 0 ? '#000000' : '#ffffff';
}
// Text or glyph colour for a fill: tinted near-white/near-black if they pass, else pure white/black (one of them always gives >= 4.58:1).
function onColor(fill, h0, target = 4.5) {
  const cands = [oklch(0.985, 0.01, h0), oklch(0.2, 0.02, h0), '#ffffff', '#000000'];
  for (const c of cands) if (contrast(c, fill) >= target + MARGIN) return c;
  return contrast('#ffffff', fill) >= contrast('#000000', fill) ? '#ffffff' : '#000000';
}
function params(r, o) {
  const h0 = o.hue != null ? wrapH(o.hue) : r() * 360;
  const scheme = o.scheme || wpick(r, SCHEME_WEIGHTS);
  const off = SCHEMES[scheme];
  const j = () => rr(r, -10, 10);
  return {
    h0: +h0.toFixed(2), h1: +wrapH(h0 + off[1] + j()).toFixed(2), h2: +wrapH(h0 + off[2] + j()).toFixed(2),
    scheme, ground: o.ground || wpick(r, GROUND_WEIGHTS), voice: o.voice || (r() < 0.75 ? 'bright' : 'soft'),
    material: o.material || pick(r, MATERIALS), pieces: o.pieces || 6, pieceRot: +r().toFixed(4),
    regionHues: Array.from({ length: 8 }, (_, k) => +wrapH(h0 + k * 45 + rr(r, -8, 8)).toFixed(2)),
  };
}
// Choose piece hues/lightness: start at each hue's cusp (its most vivid sRGB colour), stagger lightness, keep the
// candidate set whose worst pair is most distinct for normal, protan and deutan vision.
function choosePieces(P, r, voice) {
  let best = null;
  for (let t = 0; t < 24; t++) {
    const base = P.h0 + (P.pieceRot + t / 24) * (360 / P.pieces);
    const set = [];
    for (let k = 0; k < P.pieces; k++) {
      const h = wrapH(base + k * 360 / P.pieces + rr(r, -8, 8));
      const [cl, cc] = cusp(h);
      const L = clamp(cl * 0.75 + 0.66 * 0.25 + (k % 2 ? 0.035 : -0.035), 0.45, 0.9);
      set.push({ h: +h.toFixed(2), L: +L.toFixed(3), C: +(cc * (voice === 'soft' ? 0.55 : 0.95)).toFixed(4) });
    }
    const hexes = set.map((p) => oklch(p.L, p.C, p.h));
    const score = Math.min(minPairDE(hexes) / 0.1, minPairDE(hexes, 'protan') / 0.045, minPairDE(hexes, 'deutan') / 0.045);
    if (!best || score > best.score) best = { set, score };
  }
  return best.set;
}
function frameColors(P, mode) {
  const d = mode === 'dark' ? -0.22 : 0;
  let base;
  switch (P.material) {
    case 'wood': base = [0.6 + d, 0.09, 58]; break;
    case 'paper': base = [0.9 + d * 2.2, 0.02, P.h0]; break;
    case 'felt': base = [0.5 + d * 0.6, 0.075, P.h1]; break;
    case 'enamel': base = [0.6 + d * 0.8, cusp(P.h0)[1] * 0.7, P.h0]; break;
    default: base = [0.74 + d * 1.6, 0.014, P.h0]; // metal
  }
  const [L, C, h] = base;
  return { frame: oklch(L, C, h), frameHi: oklch(L + 0.1, C * 0.9, h), frameLo: oklch(L - 0.1, C, h), frameRim: oklch(L - 0.22, C * 0.9, h) };
}
function buildMode(mode, P, r) {
  const D = mode === 'dark', dir = D ? +1 : -1, h0 = P.h0;
  const c = {};
  // grounds
  if (!D) {
    c.bg = P.ground === 'white' ? '#ffffff' : P.ground === 'tint' ? oklch(rr(r, 0.955, 0.975), rr(r, 0.014, 0.03), h0) : oklch(rr(r, 0.86, 0.91), rr(r, 0.05, 0.085), P.h1);
    const bl = hexToLch(c.bg)[0];
    c.surface = P.ground === 'white' ? oklch(0.968, 0.012, h0) : oklch(Math.min(0.99, bl + 0.03), P.ground === 'field' ? 0.03 : 0.01, P.ground === 'field' ? P.h1 : h0);
    c.board = oklch(rr(r, 0.94, 0.97), rr(r, 0.01, 0.025), h0);
  } else {
    c.bg = P.ground === 'white' ? oklch(0.17, 0.012, h0) : P.ground === 'tint' ? oklch(rr(r, 0.18, 0.22), rr(r, 0.015, 0.03), h0) : oklch(rr(r, 0.22, 0.27), rr(r, 0.035, 0.055), P.h1);
    const [bl, bc, bh] = hexToLch(c.bg);
    c.surface = oklch(bl + 0.045, bc, bh);
    c.board = oklch(rr(r, 0.25, 0.29), rr(r, 0.012, 0.025), h0);
  }
  const boardL = hexToLch(c.board)[0];
  c.cellAlt = oklch(boardL + (D ? 0.035 : -0.035), 0.02, h0);
  c.regions = P.regionHues.map((h, k) => oklch((D ? 0.33 : 0.915) + ((k % 3) - 1) * 0.02, P.voice === 'soft' ? 0.04 : 0.055, h));
  // text and UI
  c.ink = solve(D ? 0.95 : 0.25, D ? 0.012 : 0.03, h0, dir, [c.bg, c.surface, c.board, c.cellAlt, ...c.regions], 7);
  // muted text: WCAG floor is 4.5, but solve to 5.0 on light and start at L 0.8 on dark; measured with apca-w3 0.1.9
  // this lifts the APCA worst case from Lc 56.5 to about 60 (light) and from 50 to about 60 (dark). See report 1.6.
  c.inkMuted = solve(D ? 0.8 : 0.47, 0.03, h0, dir, [c.bg, c.surface, c.board], D ? 4.5 : 5);
  c.edge = solve(0.55, 0.03, h0, dir, [c.bg, c.surface], 3);
  c.line = oklch(hexToLch(c.bg)[0] + (D ? 0.1 : -0.12), 0.02, h0); // decorative separators: no contrast duty
  // working colours: one dominates, one supports, one sharp accent
  c.primary = oklch(D ? rr(r, 0.66, 0.74) : rr(r, 0.55, 0.66), cusp(h0)[1] * (D ? 0.75 : 0.85), h0);
  c.onPrimary = onColor(c.primary, h0);
  c.support = oklch(D ? rr(r, 0.55, 0.62) : rr(r, 0.62, 0.76), cusp(P.h1)[1] * 0.6, P.h1);
  const aC = cusp(P.h2)[1] * (D ? 0.85 : 0.95), aL = D ? 0.74 : rr(r, 0.6, 0.7);
  c.accent = solve(aL, aC, P.h2, dir, [c.bg, c.surface], 3);
  c.accentText = solve(hexToLch(c.accent)[0], aC, P.h2, dir, [c.bg, c.surface], 4.5);
  c.focus = [c.bg, c.surface, c.board].every((b) => contrast(c.accent, b) >= 3 + MARGIN) ? c.accent : solve(aL, aC, P.h2, dir, [c.bg, c.surface, c.board], 3);
  // board graphics
  c.gridMajor = solve(D ? 0.62 : 0.45, 0.04, h0, dir, [c.board, c.cellAlt], 3);
  c.gridMinor = solve(boardL + (D ? 0.1 : -0.1), 0.03, h0, dir, [c.board, c.cellAlt], 1.6);
  // pieces: fill, rim (the part that carries the 3:1 against the board) and glyph
  const ps = P._pieces;
  c.pieces = ps.map((p) => (D ? oklch(clamp(Math.max(p.L, 0.62) + 0.03, 0.6, 0.92), p.C * 0.9, p.h) : oklch(p.L, p.C, p.h)));
  c.pieceEdge = c.pieces.map((f, k) => { const [L, C] = hexToLch(f); return solve(L + (D ? 0.18 : -0.22), C * 0.6, ps[k].h, dir, [c.board, c.cellAlt], 3); });
  c.onPiece = c.pieces.map((f) => onColor(f, h0));
  // status colours, usable as text
  c.success = solve(D ? 0.72 : 0.55, 0.14, 150, dir, [c.bg, c.surface], 4.5);
  c.warning = solve(D ? 0.8 : 0.6, 0.14, 75, dir, [c.bg, c.surface], 4.5);
  c.danger = solve(D ? 0.7 : 0.55, 0.17, 27, dir, [c.bg, c.surface], 4.5);
  Object.assign(c, frameColors(P, mode));
  return c;
}
// Hard guarantees (WCAG 2 thresholds) and quality bars (distinctness), per mode.
const RULES = [
  ['ink', ['bg', 'surface', 'board', 'cellAlt', 'regions'], 7, 'body text, AAA'],
  ['inkMuted', ['bg', 'surface', 'board'], 4.5, 'secondary text'],
  ['accentText', ['bg', 'surface'], 4.5, 'accent used as text'],
  ['success', ['bg', 'surface'], 4.5, 'status text'], ['warning', ['bg', 'surface'], 4.5, 'status text'], ['danger', ['bg', 'surface'], 4.5, 'status text'],
  ['onPrimary', ['primary'], 4.5, 'text on primary fill'],
  ['edge', ['bg', 'surface'], 3, 'UI component outline (1.4.11)'],
  ['accent', ['bg', 'surface'], 3, 'accent graphic (1.4.11)'],
  ['focus', ['bg', 'surface', 'board'], 3, 'focus indicator'],
  ['gridMajor', ['board', 'cellAlt'], 3, 'region borders (1.4.11)'],
];
const QUALITY = { piecesNormal: 0.1, piecesCvd: 0.04, regionsNormal: 0.03 };
function audit(theme) {
  const fail = [], summary = {};
  for (const mode of ['light', 'dark']) {
    const c = theme.color[mode], s = (summary[mode] = {});
    const chk = (name, fg, bgs, min) => { let m = Infinity; for (const b of bgs) m = Math.min(m, contrast(fg, b)); s[name] = +m.toFixed(3); if (m < min) fail.push(`${mode}.${name} ${m.toFixed(2)} < ${min}`); };
    for (const [tok, against, min] of RULES) chk(tok, c[tok], against.flatMap((k) => c[k]), min);
    c.pieces.forEach((f, k) => { chk(`pieceEdge${k + 1}`, c.pieceEdge[k], [c.board, c.cellAlt], 3); chk(`onPiece${k + 1}`, c.onPiece[k], [f], 4.5); });
    const pn = minPairDE(c.pieces), pp = minPairDE(c.pieces, 'protan'), pd = minPairDE(c.pieces, 'deutan'), rn = minPairDE(c.regions);
    Object.assign(s, { piecesDE: +pn.toFixed(3), piecesProtanDE: +pp.toFixed(3), piecesDeutanDE: +pd.toFixed(3), regionsDE: +rn.toFixed(3) });
    if (pn < QUALITY.piecesNormal) fail.push(`${mode}.pieces dE ${pn.toFixed(3)}`);
    if (Math.min(pp, pd) < QUALITY.piecesCvd) fail.push(`${mode}.pieces cvd dE ${Math.min(pp, pd).toFixed(3)}`);
    if (rn < QUALITY.regionsNormal) fail.push(`${mode}.regions dE ${rn.toFixed(3)}`);
  }
  return { fail, summary };
}
// Heuristic detector for the platform's "machine-made" palettes (design guide, Leave out). Rejects or warns.
function machineDefault(theme) {
  const reject = [], warn = [];
  const L = theme.color.light, D = theme.color.dark;
  const [bl, bc, bh] = hexToLch(L.bg), [, pc, ph] = hexToLch(L.primary), [al, ac, ah] = hexToLch(L.accent);
  if (bl > 0.93 && bc < 0.02 && (bc < 0.006 || (bh > 200 && bh < 270)) && ph > 180 && ph < 270 && pc < 0.12) reject.push('pale blue-grey or off-white ground with a timid blue or teal');
  if (bl > 0.92 && bc > 0.008 && bc < 0.05 && bh > 60 && bh < 105 && ((ah > 20 && ah < 60 && ac > 0.08) || (ah > 130 && ah < 170 && al < 0.55))) reject.push('cream ground with a rust or forest accent');
  const [dl, dc, dh] = hexToLch(D.bg), [, dac, dah] = hexToLch(D.accent);
  if (dl < 0.3 && (dc < 0.01 || (dh > 240 && dh < 285)) && ((dah > 60 && dah < 90) || dac > 0.25)) warn.push('dark ground reads navy/black with amber or neon accent');
  if (theme.params.gradient && ph > 280 && ph < 325) reject.push('purple gradient');
  return { reject, warn };
}
function makeTheme(seed, opts = {}) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const r = rngFrom(attempt ? `${seed}/${attempt}` : String(seed));
    const P = params(r, opts);
    P._pieces = choosePieces(P, r, P.voice);
    const material = P.material;
    const theme = {
      schema: 'puzzle-theme/1', gen: GEN_VERSION, seed: String(seed), attempt,
      name: `${cap(hueName(P.h0))} ${MATERIAL_NOUN[material]}`,
      params: null, color: { light: buildMode('light', P, r), dark: buildMode('dark', P, r) },
      pattern: { kind: pick(r, ['truchet-arcs', 'truchet-filled', 'truchet-diag', 'truchet-tri', 'weave', 'flow', 'dots']), scale: Math.round(rr(r, 18, 40)), opacity: +rr(r, 0.08, 0.2).toFixed(2), seed: `${seed}:pattern` },
      texture: { kind: { wood: 'wood', paper: 'paper', felt: 'felt', enamel: 'none', metal: 'marble' }[material], scale: 32, seed: `${seed}:texture` },
      housing: { material, radius: P.voice === 'soft' ? 10 : 16, frame: 12, bevel: 3 },
      type: (([display, text]) => ({ display, text }))(pick(r, TYPE_PAIRS)),
      shape: { radius: P.voice === 'soft' ? 8 : 12, stroke: 2 },
      motion: { durationMs: 180, easing: 'cubic-bezier(.2,.8,.2,1)' },
      brand: BRAND,
    };
    const { _pieces, ...pub } = P;
    theme.params = Object.assign(pub, { pieceHues: _pieces.map((p) => p.h) });
    const a = audit(theme), md = machineDefault(theme);
    if (!a.fail.length && !md.reject.length) { theme.audit = a.summary; theme.warnings = md.warn; return theme; }
  }
  throw new Error('makeTheme: no theme met the constraints for seed ' + seed);
}

// ---------------------------------------------------------------- D. exports: CSS, DTCG, schema
const kebab = (s) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
function flatTokens(c) { const out = {}; for (const [k, v] of Object.entries(c)) { if (Array.isArray(v)) v.forEach((x, i) => (out[`${kebab(k).replace(/s$/, '')}-${i + 1}`] = x)); else out[kebab(k)] = v; } return out; }
// Works without light-dark() (Safari < 17.5): light by default, dark from the OS unless the host says light, or from data-theme=dark.
function toCSS(theme, sel = ':root') {
  const decl = (m) => Object.entries(flatTokens(theme.color[m])).map(([k, v]) => `--${k}:${v}`).join(';');
  const misc = `--radius:${theme.shape.radius}px;--stroke:${theme.shape.stroke}px;--font-display:'${theme.type.display}',system-ui,sans-serif;--font-text:'${theme.type.text}',system-ui,sans-serif;--dur:${theme.motion.durationMs}ms;--ease:${theme.motion.easing}`;
  return [`${sel}{color-scheme:light dark;${misc};${decl('light')}}`,
    `@media (prefers-color-scheme:dark){${sel}:not([data-theme=light]){${decl('dark')}}}`,
    `${sel}[data-theme=dark]{color-scheme:dark;${decl('dark')}}`, `${sel}[data-theme=light]{color-scheme:light}`,
    `@media (prefers-reduced-motion:reduce){${sel}{--dur:0ms}}`].join('\n');
}
function toDTCG(theme) {
  const tok = (hex) => { const [L, C, h] = hexToLch(hex); return { $type: 'color', $value: { colorSpace: 'oklch', components: [+L.toFixed(4), +C.toFixed(4), +h.toFixed(2)], hex } }; };
  const color = {};
  for (const m of ['light', 'dark']) {
    color[m] = {};
    for (const [k, v] of Object.entries(theme.color[m])) color[m][k] = Array.isArray(v) ? Object.fromEntries(v.map((x, i) => [String(i + 1), tok(x)])) : tok(v);
  }
  return { $description: `@puzzle theme "${theme.name}" (${theme.gen}, seed ${theme.seed})`, color,
    $extensions: { 'com.puzzle.theme': { seed: theme.seed, gen: theme.gen, params: theme.params } } };
}
const HEX = { type: 'string', pattern: '^#[0-9a-f]{6}$' };
const MODE_KEYS = ['bg', 'surface', 'board', 'cellAlt', 'ink', 'inkMuted', 'edge', 'line', 'primary', 'onPrimary', 'support', 'accent', 'accentText', 'focus', 'gridMajor', 'gridMinor', 'success', 'warning', 'danger', 'frame', 'frameHi', 'frameLo', 'frameRim'];
const MODE_SCHEMA = { type: 'object', required: [...MODE_KEYS, 'regions', 'pieces', 'pieceEdge', 'onPiece'], additionalProperties: false,
  properties: Object.assign(Object.fromEntries(MODE_KEYS.map((k) => [k, HEX])), {
    regions: { type: 'array', items: HEX, minItems: 4, maxItems: 12 }, pieces: { type: 'array', items: HEX, minItems: 2, maxItems: 10 },
    pieceEdge: { type: 'array', items: HEX, minItems: 2, maxItems: 10 }, onPiece: { type: 'array', items: HEX, minItems: 2, maxItems: 10 } }) };
const THEME_SCHEMA = {
  $schema: 'https://json-schema.org/draft/2020-12/schema', $id: 'puzzle-theme/1', title: '@puzzle theme tokens, version 1', type: 'object',
  required: ['schema', 'gen', 'seed', 'name', 'params', 'color', 'pattern', 'texture', 'housing', 'type', 'shape', 'motion', 'brand'],
  properties: {
    schema: { const: 'puzzle-theme/1' }, gen: { type: 'string' }, seed: { type: 'string' }, attempt: { type: 'integer', minimum: 0 },
    name: { type: 'string', maxLength: 40 },
    params: { type: 'object', required: ['h0', 'h1', 'h2', 'scheme', 'ground', 'voice', 'material', 'pieces'], properties: {
      h0: { type: 'number', minimum: 0, maximum: 360 }, h1: { type: 'number', minimum: 0, maximum: 360 }, h2: { type: 'number', minimum: 0, maximum: 360 },
      scheme: { enum: Object.keys(SCHEMES) }, ground: { enum: Object.keys(GROUND_WEIGHTS) }, voice: { enum: ['bright', 'soft'] },
      material: { enum: MATERIALS }, pieces: { type: 'integer', minimum: 2, maximum: 10 } } },
    color: { type: 'object', required: ['light', 'dark'], additionalProperties: false, properties: { light: MODE_SCHEMA, dark: MODE_SCHEMA } },
    pattern: { type: 'object', required: ['kind', 'scale', 'opacity'], properties: { kind: { enum: ['truchet-arcs', 'truchet-filled', 'truchet-diag', 'truchet-tri', 'weave', 'flow', 'dots', 'none'] },
      scale: { type: 'number', minimum: 8, maximum: 96 }, opacity: { type: 'number', minimum: 0, maximum: 0.5 }, seed: { type: 'string' } } },
    texture: { type: 'object', required: ['kind'], properties: { kind: { enum: ['paper', 'wood', 'marble', 'felt', 'none'] }, scale: { type: 'integer', minimum: 8, maximum: 128 }, seed: { type: 'string' } } },
    housing: { type: 'object', required: ['material', 'radius', 'frame', 'bevel'], properties: { material: { enum: MATERIALS }, radius: { type: 'number', minimum: 0, maximum: 40 }, frame: { type: 'number', minimum: 0, maximum: 40 }, bevel: { type: 'number', minimum: 0, maximum: 8 } } },
    type: { type: 'object', required: ['display', 'text'], properties: { display: { type: 'string' }, text: { type: 'string' } } },
    shape: { type: 'object', required: ['radius', 'stroke'], properties: { radius: { type: 'number', minimum: 0, maximum: 32 }, stroke: { type: 'number', minimum: 1, maximum: 6 } } },
    motion: { type: 'object', required: ['durationMs', 'easing'], properties: { durationMs: { type: 'integer', minimum: 0, maximum: 400 }, easing: { type: 'string' } } },
    brand: { type: 'object', required: ['mark', 'markInk', 'uiFace'] },
    audit: { type: 'object' }, warnings: { type: 'array', items: { type: 'string' } },
  },
  additionalProperties: false,
};
// Minimal validator for the JSON Schema subset used above (type, required, properties, additionalProperties:false,
// items, minItems, maxItems, enum, const, pattern, minimum, maximum, maxLength). Returns a list of error strings.
function validate(v, s = THEME_SCHEMA, path = '$') {
  const errs = [], T = (x) => (Array.isArray(x) ? 'array' : x === null ? 'null' : Number.isInteger(x) ? 'integer' : typeof x);
  if (s.const !== undefined && v !== s.const) errs.push(`${path}: expected ${JSON.stringify(s.const)}`);
  if (s.enum && !s.enum.includes(v)) errs.push(`${path}: not in enum`);
  if (s.type) { const t = T(v); if (!(t === s.type || (s.type === 'number' && t === 'integer'))) return [`${path}: expected ${s.type}, got ${t}`]; }
  if (typeof v === 'string') { if (s.pattern && !new RegExp(s.pattern).test(v)) errs.push(`${path}: bad format "${v}"`); if (s.maxLength != null && v.length > s.maxLength) errs.push(`${path}: too long`); }
  if (typeof v === 'number') { if (s.minimum != null && v < s.minimum) errs.push(`${path}: < ${s.minimum}`); if (s.maximum != null && v > s.maximum) errs.push(`${path}: > ${s.maximum}`); }
  if (Array.isArray(v)) { if (s.minItems != null && v.length < s.minItems) errs.push(`${path}: too few items`); if (s.maxItems != null && v.length > s.maxItems) errs.push(`${path}: too many items`); if (s.items) v.forEach((x, i) => errs.push(...validate(x, s.items, `${path}[${i}]`))); }
  if (T(v) === 'object') {
    for (const k of s.required || []) if (!(k in v)) errs.push(`${path}: missing ${k}`);
    for (const [k, x] of Object.entries(v)) { if (s.properties && s.properties[k]) errs.push(...validate(x, s.properties[k], `${path}.${k}`)); else if (s.additionalProperties === false) errs.push(`${path}: unexpected ${k}`); }
  }
  return errs;
}

// ---------------------------------------------------------------- E. texture generators
const f1 = (x) => +x.toFixed(1);
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const svgWrap = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${body}</svg>`;
// CSS url() for an SVG string; single-quoted and with ' escaped, so it is safe in a stylesheet and in a style="" attribute.
const svgDataURI = (svg) => `url('data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}')`;

// E1. Truchet tiles. One <path> per colour (no ids, no <use>), so the SVG works inline and as a data: background.
// Every variant tiles seamlessly: arcs and diagonals meet neighbours at edge midpoints or corners; 'filled' needs even cols/rows.
function truchetSVG({ seed = 't', cols = 8, rows = 8, size = 32, variant = 'arcs', ink = '#000000', paper = null, colors = null, width = null }) {
  if (variant === 'filled' && (cols % 2 || rows % 2)) throw new Error('truchet filled: cols and rows must be even to wrap');
  const s = size, q = s / 2, W = cols * s, H = rows * s, sw = f1(width || s * 0.16), hs = ihash(7, 7, xmur3('truchet:' + seed)());
  const type = (i, j) => ihash(i, j, hs) & (variant === 'tri' ? 3 : 1);
  const paths = { a: '', b: '' };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = i * s, y = j * s, t = type(i, j);
    if (variant === 'arcs') {
      paths.a += t === 0 ? `M${x + q} ${y}A${q} ${q} 0 0 1 ${x} ${y + q}M${x + s} ${y + q}A${q} ${q} 0 0 0 ${x + q} ${y + s}`
                         : `M${x + q} ${y}A${q} ${q} 0 0 0 ${x + s} ${y + q}M${x} ${y + q}A${q} ${q} 0 0 1 ${x + q} ${y + s}`;
    } else if (variant === 'diag') {
      paths.a += t === 0 ? `M${x} ${y}L${x + s} ${y + s}` : `M${x + s} ${y}L${x} ${y + s}`;
    } else if (variant === 'tri') {
      const c = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]]; // the triangle keeps 3 of the 4 corners
      const k = [[0, 1, 3], [1, 2, 0], [2, 3, 1], [3, 0, 2]][t];
      paths.a += `M${c[k[0]].join(' ')}L${c[k[1]].join(' ')}L${c[k[2]].join(' ')}Z`;
    } else { // filled: colour each region by the parity of the lattice corners it touches -> a consistent 2-colouring
      const p = (i + j) % 2, wedge = t === 0 ? p : 1 - p;
      const band = `M${x} ${y}h${s}v${s}h${-s}Z`;
      const w = t === 0 ? `M${x} ${y}L${x + q} ${y}A${q} ${q} 0 0 1 ${x} ${y + q}ZM${x + s} ${y + s}L${x + s} ${y + q}A${q} ${q} 0 0 0 ${x + q} ${y + s}Z`
                        : `M${x + s} ${y}L${x + s} ${y + q}A${q} ${q} 0 0 1 ${x + q} ${y}ZM${x} ${y + s}L${x + q} ${y + s}A${q} ${q} 0 0 0 ${x} ${y + q}Z`;
      paths[wedge ? 'b' : 'a'] += w; paths[wedge ? 'a' : 'b'] += band; // band first in its layer: layers drawn as bands then wedges
    }
  }
  let body = paper ? `<rect width="${W}" height="${H}" fill="${esc(paper)}"/>` : '';
  if (variant === 'filled') {
    const [A, B] = colors || [ink, paper || '#ffffff'];
    // draw bands of both colours first, then wedges of both colours on top
    const split = (d) => ({ bands: (d.match(/M[^MZ]*h[^MZ]*v[^MZ]*h[^MZ]*Z/g) || []).join(''), wedges: (d.match(/M[^MZ]*L[^MZ]*A[^MZ]*Z/g) || []).join('') });
    const a = split(paths.a), b = split(paths.b);
    body += `<path fill="${esc(A)}" d="${a.bands}"/><path fill="${esc(B)}" d="${b.bands}"/><path fill="${esc(A)}" d="${a.wedges}"/><path fill="${esc(B)}" d="${b.wedges}"/>`;
  } else if (variant === 'tri') body += `<path fill="${esc(ink)}" d="${paths.a}"/>`;
  else body += `<path fill="none" stroke="${esc(ink)}" stroke-width="${sw}" stroke-linecap="${variant === 'diag' ? 'square' : 'butt'}" d="${paths.a}"/>`;
  return svgWrap(W, H, body);
}

// E2. Tileable gradient noise: lattice gradients are hashed from (i mod Px, j mod Py), so the field repeats exactly.
const GRAD = [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10); // Perlin 2002 quintic
const lerp = (a, b, t) => a + (b - a) * t;
function makeNoise(seed) {
  const s = xmur3('noise:' + seed)();
  const g = (i, j, Px, Py) => GRAD[ihash(((i % Px) + Px) % Px, ((j % Py) + Py) % Py, s ^ Math.imul(Px, 2654435761) ^ Py) & 7];
  return function noise(x, y, Px, Py = Px) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = fade(xf), v = fade(yf);
    const d = (i, j, dx, dy) => { const G = g(i, j, Px, Py); return G[0] * dx + G[1] * dy; };
    return lerp(lerp(d(xi, yi, xf, yf), d(xi + 1, yi, xf - 1, yf), u), lerp(d(xi, yi + 1, xf, yf - 1), d(xi + 1, yi + 1, xf - 1, yf - 1), u), v);
  };
}
function fbm(noise, x, y, Px, Py, oct = 4, gain = 0.5) {
  let a = 1, f = 1, sum = 0, norm = 0;
  for (let o = 0; o < oct; o++) { sum += a * noise(x * f, y * f, Px * f, Py * f); norm += a; a *= gain; f *= 2; }
  return sum / norm;
}
// 256-entry colour ramp interpolated in OKLab between stops [[t, hex], ...].
function ramp(stops) {
  const lut = new Uint8ClampedArray(256 * 3), labs = stops.map(([t, h]) => [t, hexToLab(h)]);
  for (let i = 0; i < 256; i++) {
    const t = i / 255; let k = 0; while (k < labs.length - 2 && t > labs[k + 1][0]) k++;
    const [t0, a] = labs[k], [t1, b] = labs[k + 1], u = clamp((t - t0) / (t1 - t0 || 1));
    const rgb = hexToRgb(linToHex(oklabToLin([lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)])));
    lut.set(rgb, i * 3);
  }
  return lut;
}
const frac = (x) => x - Math.floor(x);
// Scalar field of a texture kind, exactly periodic with period (w, h); w and h must be multiples of 4*scale.
function textureField({ kind = 'paper', w = 256, h = 256, scale = 32, seed = 'tx' }) {
  if (w % (4 * scale) || h % (4 * scale)) throw new Error('texture: w and h must be multiples of 4*scale');
  const noise = makeNoise(seed + ':' + kind), Px = w / scale, Py = h / scale, hs = xmur3('grain:' + seed)();
  const rings = Math.max(3, Math.round(h / scale * 1.25));
  const grain = (x, y) => (ihash(((x % w) + w) % w, ((y % h) + h) % h, hs) & 255) / 255 - 0.5; // per-pixel, wrapped
  return function (x, y) {
    const nx = x / scale, ny = y / scale;
    if (kind === 'paper') return 0.5 + 0.55 * fbm(noise, nx, ny, Px, Py, 5) + grain(x, y) * 0.18;
    if (kind === 'felt') return 0.5 + 0.35 * fbm(noise, nx * 2, ny * 2, Px * 2, Py * 2, 3) + grain(x, y) * 0.35;
    if (kind === 'wood') {
      const warp = fbm(noise, nx / 4, ny, Px / 4, Py, 3); // slow along x: long, gently wandering grain
      const g = frac(rings * (y / h) + 0.6 * warp);
      const ring = g < 0.8 ? g / 0.8 : (1 - g) / 0.2; // early wood ramps up, late wood falls back: continuous, no hard step
      const streak = noise(x / (4 * scale), y / (scale / 4), Px / 4, Py * 4);
      return 0.2 + 0.62 * Math.pow(ring, 1.6) + 0.18 * streak;
    }
    const t = 2 * x / w + 2 * y / h + 1.2 * fbm(noise, nx, ny, Px, Py, 4); // marble: veins = 1 - |2 frac(t) - 1|, sharpened
    return Math.pow(1 - Math.abs(2 * frac(t) - 1), 4) * 0.85 + 0.1 * fbm(noise, nx * 2, ny * 2, Px * 2, Py * 2, 2);
  };
}
// kind: paper | wood | marble | felt. Returns {width, height, data} ready for new ImageData(data, width, height).
function textureRGBA({ kind = 'paper', w = 256, h = 256, scale = 32, seed = 'tx', base = '#e8dcc8', dark = null, light = null }) {
  const field = textureField({ kind, w, h, scale, seed });
  const dk = dark || shade(base, kind === 'wood' ? -0.16 : kind === 'marble' ? -0.3 : -0.05), lt = light || shade(base, kind === 'paper' ? 0.025 : 0.05);
  const lut = ramp(kind === 'marble' ? [[0, lt], [0.55, base], [1, dk]] : [[0, dk], [0.5, base], [1, lt]]);
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = Math.round(clamp(field(x, y)) * 255) * 3, o = (y * w + x) * 4;
    data[o] = lut[k]; data[o + 1] = lut[k + 1]; data[o + 2] = lut[k + 2]; data[o + 3] = 255;
  }
  return { width: w, height: h, data };
}

// E3. Woven cloth: warp (vertical) and weft (horizontal) threads; `sett` repeats colour indices per thread (gingham, plaid-like).
const WEAVES = { plain: [2, (i, j) => (i + j) % 2 === 0], twill: [4, (i, j) => ((i - j) % 4 + 4) % 4 < 2], basket: [4, (i, j) => ((i >> 1) + (j >> 1)) % 2 === 0] };
const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => a / gcd(a, b) * b;
function weaveSVG({ weave = 'plain', colors = ['#d94c3d', '#ffffff'], warpSett = [0, 0, 1, 1], weftSett = null, cell = 8, gap = 1, gapColor = null }) {
  const [rep, top] = WEAVES[weave]; const wf = weftSett || warpSett;
  const T = lcm(lcm(rep, warpSett.length), wf.length), S = T * cell;
  const under = colors.map((c) => shade(c, -0.08)), hi = colors.map((c) => shade(c, 0.06));
  let body = `<rect width="${S}" height="${S}" fill="${esc(gapColor || shade(colors[0], -0.25))}"/>`;
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
    const x = i * cell, y = j * cell, wc = warpSett[i % warpSett.length], fc = wf[j % wf.length];
    if (top(i, j)) { // warp on top: weft visible underneath, then vertical warp segment with a light edge
      body += `<rect x="${x}" y="${y + gap / 2}" width="${cell}" height="${cell - gap}" fill="${under[fc]}"/><rect x="${x + gap / 2}" y="${y}" width="${cell - gap}" height="${cell}" fill="${colors[wc]}"/><rect x="${x + gap / 2}" y="${y}" width="${f1((cell - gap) * 0.3)}" height="${cell}" fill="${hi[wc]}"/>`;
    } else {
      body += `<rect x="${x + gap / 2}" y="${y}" width="${cell - gap}" height="${cell}" fill="${under[wc]}"/><rect x="${x}" y="${y + gap / 2}" width="${cell}" height="${cell - gap}" fill="${colors[fc]}"/><rect x="${x}" y="${y + gap / 2}" width="${cell}" height="${f1((cell - gap) * 0.3)}" fill="${hi[fc]}"/>`;
    }
  }
  return svgWrap(S, S, body);
}

// ---------------------------------------------------------------- F. extras
// Bridson 2007 Poisson-disk sampling (k = 30 tries per active point).
function poissonDisk(rad, W, H, r, k = 30) {
  const cs = rad / Math.SQRT2, gw = Math.ceil(W / cs), gh = Math.ceil(H / cs), grid = new Int32Array(gw * gh).fill(-1), pts = [], active = [];
  const add = (p) => { pts.push(p); active.push(pts.length - 1); grid[Math.floor(p[1] / cs) * gw + Math.floor(p[0] / cs)] = pts.length - 1; };
  const ok = (p) => { if (p[0] < 0 || p[1] < 0 || p[0] >= W || p[1] >= H) return false; const gx = Math.floor(p[0] / cs), gy = Math.floor(p[1] / cs);
    for (let y = Math.max(0, gy - 2); y <= Math.min(gh - 1, gy + 2); y++) for (let x = Math.max(0, gx - 2); x <= Math.min(gw - 1, gx + 2); x++) { const i = grid[y * gw + x]; if (i >= 0 && Math.hypot(pts[i][0] - p[0], pts[i][1] - p[1]) < rad) return false; } return true; };
  add([r() * W, r() * H]);
  while (active.length) {
    const ai = Math.floor(r() * active.length), c = pts[active[ai]]; let found = false;
    for (let t = 0; t < k; t++) { const a = r() * 2 * Math.PI, d = rad * (1 + r()); const p = [c[0] + d * Math.cos(a), c[1] + d * Math.sin(a)]; if (ok(p)) { add(p); found = true; break; } }
    if (!found) active.splice(ai, 1);
  }
  return pts;
}
// Flow field: angle grid from tileable noise, streamlines from Poisson-disk seeds, stopped near earlier lines (Hobbs-style).
function flowFieldSVG({ seed = 'f', w = 320, h = 320, colors = ['#333333'], spacing = 14, steps = 60, stepLen = 2, scale = 160, width = 2 }) {
  const noise = makeNoise('flow:' + seed), r = rngFrom('flow:' + seed), P = Math.max(1, Math.round(w / scale));
  const dsep = spacing * 0.5, cell = dsep, gw = Math.ceil(w / cell) + 1, used = new Map(), lines = [];
  const key = (x, y) => Math.floor(x / cell) + Math.floor(y / cell) * gw;
  const near = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const b = used.get(key(x + dx * cell, y + dy * cell)); if (b) for (const [px, py] of b) if (Math.hypot(px - x, py - y) < dsep) return true; } return false; };
  for (const [sx, sy] of poissonDisk(spacing, w, h, r)) {
    if (near(sx, sy)) continue;
    const pts = [[sx, sy]];
    for (const dir of [1, -1]) { let [x, y] = [sx, sy];
      for (let n = 0; n < steps; n++) { const a = fbm(noise, (x / w) * P, (y / h) * P, P, P, 3) * Math.PI * 2; x += dir * stepLen * Math.cos(a); y += dir * stepLen * Math.sin(a);
        if (x < 0 || y < 0 || x >= w || y >= h || near(x, y)) break; dir > 0 ? pts.push([x, y]) : pts.unshift([x, y]); } }
    if (pts.length < 6) continue;
    for (const [x, y] of pts) { const kk = key(x, y); if (!used.has(kk)) used.set(kk, []); used.get(kk).push([x, y]); }
    lines.push(pts);
  }
  const body = lines.map((p, i) => `<path d="M${p.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}" stroke="${esc(colors[i % colors.length])}"/>`).join('');
  return svgWrap(w, h, `<g fill="none" stroke-width="${width}" stroke-linecap="round">${body}</g>`);
}
// Isometric (2:1 dimetric) box: top lightest, left face base, right face darkest (one light from the upper left).
function isoBoxSVG({ x = 0, y = 0, z = 0, w = 1, d = 1, h = 1, unit = 24, origin = [0, 0], color = '#4f86c6' }) {
  const p = (X, Y, Z) => `${f1(origin[0] + (X - Y) * unit)},${f1(origin[1] + (X + Y) * unit / 2 - Z * unit)}`;
  const top = [p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)];
  const left = [p(x, y + d, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x, y + d, z + h)];
  const right = [p(x + w, y, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x + w, y, z + h)];
  return `<polygon points="${left.join(' ')}" fill="${shade(color, 0)}"/><polygon points="${right.join(' ')}" fill="${shade(color, -0.1)}"/><polygon points="${top.join(' ')}" fill="${shade(color, 0.1)}"/>`;
}
// A geometric critter from primitives: body, a shadow plane clipped to it, light edge, eyes, feet, one feature.
function critterSVG({ seed = 'c', size = 96, color = '#e8664a', ink = '#1d1a22' }) {
  const r = rngFrom('critter:' + seed), id = 'c' + (xmur3('critter:' + seed)() % 1e8).toString(36), S = size, cx = S / 2;
  const bw = S * rr(r, 0.56, 0.72), bh = S * rr(r, 0.52, 0.66), by = S * 0.9 - bh, body = pick(r, ['bean', 'block', 'drop']);
  const shape = body === 'block' ? `<rect x="${f1(cx - bw / 2)}" y="${f1(by)}" width="${f1(bw)}" height="${f1(bh)}" rx="${f1(bw * 0.28)}"/>`
    : body === 'drop' ? `<path d="M${f1(cx)} ${f1(by - bh * 0.15)}C${f1(cx + bw * 0.2)} ${f1(by + bh * 0.1)} ${f1(cx + bw / 2)} ${f1(by + bh * 0.35)} ${f1(cx + bw / 2)} ${f1(by + bh * 0.62)}A${f1(bw / 2)} ${f1(bh * 0.38)} 0 0 1 ${f1(cx - bw / 2)} ${f1(by + bh * 0.62)}C${f1(cx - bw / 2)} ${f1(by + bh * 0.35)} ${f1(cx - bw * 0.2)} ${f1(by + bh * 0.1)} ${f1(cx)} ${f1(by - bh * 0.15)}Z"/>`
    : `<ellipse cx="${f1(cx)}" cy="${f1(by + bh / 2)}" rx="${f1(bw / 2)}" ry="${f1(bh / 2)}"/>`;
  const dark = shade(color, -0.12), lightE = shade(color, 0.1), ey = by + bh * rr(r, 0.32, 0.45), es = S * rr(r, 0.07, 0.1), ex = bw * rr(r, 0.16, 0.24), look = rr(r, -0.3, 0.3) * es;
  const feature = pick(r, ['ears', 'antennae', 'horn', 'leaf', 'none']);
  const feat = feature === 'ears' ? `<circle cx="${f1(cx - bw * 0.32)}" cy="${f1(by + bh * 0.08)}" r="${f1(S * 0.1)}" fill="${dark}"/><circle cx="${f1(cx + bw * 0.32)}" cy="${f1(by + bh * 0.08)}" r="${f1(S * 0.1)}" fill="${dark}"/>`
    : feature === 'antennae' ? `<path d="M${f1(cx - ex * 0.6)} ${f1(by + 4)}L${f1(cx - ex)} ${f1(by - S * 0.12)}M${f1(cx + ex * 0.6)} ${f1(by + 4)}L${f1(cx + ex)} ${f1(by - S * 0.12)}" stroke="${ink}" stroke-width="${f1(S * 0.03)}" stroke-linecap="round"/><circle cx="${f1(cx - ex)}" cy="${f1(by - S * 0.12)}" r="${f1(S * 0.04)}" fill="${dark}"/><circle cx="${f1(cx + ex)}" cy="${f1(by - S * 0.12)}" r="${f1(S * 0.04)}" fill="${dark}"/>`
    : feature === 'horn' ? `<path d="M${f1(cx - S * 0.05)} ${f1(by + 6)}L${f1(cx)} ${f1(by - S * 0.13)}L${f1(cx + S * 0.05)} ${f1(by + 6)}Z" fill="${shade(color, 0.2, 0.4)}"/>`
    : feature === 'leaf' ? `<path d="M${f1(cx)} ${f1(by + 4)}Q${f1(cx + S * 0.14)} ${f1(by - S * 0.14)} ${f1(cx + S * 0.02)} ${f1(by - S * 0.16)}Q${f1(cx - S * 0.04)} ${f1(by - S * 0.06)} ${f1(cx)} ${f1(by + 4)}Z" fill="${oklch(0.62, 0.15, 140)}"/>` : '';
  const eye = (sx) => `<circle cx="${f1(cx + sx * ex)}" cy="${f1(ey)}" r="${f1(es)}" fill="#ffffff"/><circle cx="${f1(cx + sx * ex + look)}" cy="${f1(ey + es * 0.15)}" r="${f1(es * 0.55)}" fill="${ink}"/>`;
  const feet = `<ellipse cx="${f1(cx - bw * 0.22)}" cy="${f1(S * 0.9)}" rx="${f1(S * 0.09)}" ry="${f1(S * 0.045)}" fill="${dark}"/><ellipse cx="${f1(cx + bw * 0.22)}" cy="${f1(S * 0.9)}" rx="${f1(S * 0.09)}" ry="${f1(S * 0.045)}" fill="${dark}"/>`;
  return svgWrap(S, S, `<defs><clipPath id="${id}">${shape}</clipPath></defs>${feat}${feet}<g fill="${esc(color)}">${shape}</g>` +
    `<g clip-path="url(#${id})"><rect x="${f1(cx + bw * 0.12)}" y="0" width="${S}" height="${S}" fill="${dark}"/><rect x="0" y="${f1(by)}" width="${S}" height="${f1(S * 0.03)}" fill="${lightE}"/></g>` +
    eye(-1) + eye(1) + `<path d="M${f1(cx - es * 0.6)} ${f1(ey + es * 1.9)}q${f1(es * 0.6)} ${f1(es * 0.6)} ${f1(es * 1.2)} 0" fill="none" stroke="${ink}" stroke-width="${f1(S * 0.025)}" stroke-linecap="round"/>`);
}
// Mirrored n x n identicon (GitHub-style 5x5): unique per seed, always left-right symmetric.
function identiconSVG({ seed = 'i', n = 5, cell = 8, fg = '#3366cc', bg = null }) {
  const hs = xmur3('id:' + seed)(), half = Math.ceil(n / 2); let on = [], d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < half; x++) on.push(ihash(x, y, hs) & 1);
  if (on.reduce((a, b) => a + b, 0) < 4) on = on.map((v, i) => v | (i % 3 === 0 ? 1 : 0));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (on[y * half + (x < half ? x : n - 1 - x)]) d += `M${x * cell} ${y * cell}h${cell}v${cell}h${-cell}Z`;
  return svgWrap(n * cell, n * cell, (bg ? `<rect width="${n * cell}" height="${n * cell}" fill="${esc(bg)}"/>` : '') + `<path fill="${esc(fg)}" d="${d}"/>`);
}
// Seeded rosette badge (star polygon + hub): level badges, stars-earned marks.
function rosetteSVG({ seed = 'r', size = 64, fill = '#f2b134', ink = '#1d1a22' }) {
  const r = rngFrom('rosette:' + seed), n = 5 + Math.floor(r() * 8), ratio = rr(r, 0.45, 0.72), rot = r() * 360 / n, R = size * 0.46, c = size / 2, pts = [];
  for (let i = 0; i < 2 * n; i++) { const a = (rot + i * 180 / n - 90) * Math.PI / 180, rad = i % 2 ? R * ratio : R; pts.push(`${f1(c + rad * Math.cos(a))},${f1(c + rad * Math.sin(a))}`); }
  return svgWrap(size, size, `<polygon points="${pts.join(' ')}" fill="${esc(fill)}" stroke="${esc(ink)}" stroke-width="${f1(size * 0.035)}" stroke-linejoin="round"/><circle cx="${c}" cy="${c}" r="${f1(R * ratio * 0.55)}" fill="${shade(fill, 0.12)}" stroke="${esc(ink)}" stroke-width="${f1(size * 0.03)}"/>`);
}
// SVG paper grain via feTurbulence (stitchTiles keeps the tile seamless). Render once; never animate it.
const grainSVG = ({ size = 160, freq = 0.8, octaves = 3, seed = 1, opacity = 0.08 }) =>
  svgWrap(size, size, `<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${octaves}" seed="${seed | 0}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${opacity * 6} ${-opacity * 2}"/></filter><rect width="100%" height="100%" filter="url(#g)"/>`);
// Housing: a framed board with crisp bevels from one light direction (no big soft shadows).
const housingCSS = (sel = '.housing') => [
  `${sel}{background:var(--frame);border-radius:calc(var(--radius) + 10px);padding:clamp(8px,2.2vw,14px);box-shadow:inset 0 2px 0 var(--frame-hi),inset 0 -3px 0 var(--frame-lo),0 3px 0 var(--frame-rim)}`,
  `${sel}>.board{background:var(--board);border-radius:var(--radius);box-shadow:inset 0 3px 0 color-mix(in oklab,var(--frame-rim) 55%,transparent)}`].join('\n');

// ---------------------------------------------------------------- G. self-test
function selfTest(log = console.log) {
  const assert = (c, m) => { if (!c) throw new Error('FAIL: ' + m); };
  const near = (a, b, e, m) => assert(Math.abs(a - b) <= e, `${m}: ${a} vs ${b}`);
  // B. colour maths
  const w = linToOklab([1, 1, 1]); near(w[0], 1, 1e-4, 'white L'); near(Math.hypot(w[1], w[2]), 0, 1e-4, 'white chroma');
  let worst = 0; const rt = rngFrom('rt');
  for (let i = 0; i < 20000; i++) { const hx = '#' + Math.floor(rt() * 16777216).toString(16).padStart(6, '0'); const back = linToHex(oklabToLin(hexToLab(hx))); const d = Math.max(...hexToRgb(hx).map((v, k) => Math.abs(v - hexToRgb(back)[k]))); worst = Math.max(worst, d); }
  assert(worst === 0, 'hex -> OKLab -> hex round trip exact on 20,000 colours'); log('round trip hex->oklab->hex: 20,000/20,000 exact');
  near(contrast('#000000', '#ffffff'), 21, 1e-9, 'black/white 21');
  near(contrast('#0000ff', '#ffffff'), 8.59, 0.005, 'blue/white 8.59 (CSS Color 5 example)');
  near(contrast('#0000ff', '#000000'), 2.44, 0.005, 'blue/black 2.44');
  near(contrast('#81d9fe', '#000000'), 13.28, 0.01, '#81D9FE/black 13.28');
  assert(contrast('#767676', '#ffffff') >= 4.5 && contrast('#777777', '#ffffff') < 4.5, '#767676 is the lightest grey passing 4.5 on white');
  const I = mmul(LMS_FROM_LIN, LIN_FROM_LMS); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) near(I[i][j], i === j ? 1 : 0, 1e-9, 'inv3');
  for (const k of ['protan', 'deutan']) { const wt = mvec(CVD[k], [1, 1, 1]); wt.forEach((v) => near(v, 1, 1e-6, k + ' keeps white')); const bl = mvec(CVD[k], [0, 0, 1]); near(bl[2], 1, 1e-6, k + ' keeps blue'); }
  near(dist(cvdLab('#ff0000', 'deutan'), cvdLab('#00a000', 'deutan')), 0, 0.2, 'sanity'); // red and green collapse toward each other
  log('reference values: 21:1, 8.59:1, 2.44:1, 13.28:1 reproduced; CVD matrices keep white and blue');
  // cusp() rounds the hue to 0.5 deg, so these are the cusps at 29.0, 110.0 and 264.0 deg. At 264.0 the cusp is near
  // #013bff (L 0.495, C 0.284); pure #0000ff (264.05 deg) is L 0.452, C 0.313 (see the maxChroma note).
  log('cusp (L, C) red 29deg', cusp(29.23).map((v) => v.toFixed(3)).join(' '), '| yellow 110deg', cusp(109.77).map((v) => v.toFixed(3)).join(' '), '| blue-side 264.0deg', cusp(264.05).map((v) => v.toFixed(3)).join(' '), '| #0000ff itself', hexToLch('#0000ff').slice(0, 2).map((v) => v.toFixed(3)).join(' '));
  // C. themes: every guarantee holds on N seeds, both modes, and all are valid against the schema
  const N = Number((typeof process !== 'undefined' && process.env.PT_N) || 1000);
  const t0 = Date.now(); let attempts = 0, warns = 0; const min = {}; const names = new Set(); const schemes = {};
  for (let i = 0; i < N; i++) {
    const t = makeTheme('seed-' + i); attempts += t.attempt; warns += t.warnings.length; names.add(t.name); schemes[t.params.scheme] = (schemes[t.params.scheme] || 0) + 1;
    const a = audit(t); assert(a.fail.length === 0, 'audit ' + a.fail.join(', '));
    const errs = validate(JSON.parse(JSON.stringify(t))); assert(errs.length === 0, 'schema: ' + errs.slice(0, 3).join('; '));
    for (const m of ['light', 'dark']) for (const [k, v] of Object.entries(a.summary[m])) { const key = m + '.' + k.replace(/\d+$/, ''); min[key] = Math.min(min[key] ?? Infinity, v); }
    if (i === 0) { assert(JSON.stringify(makeTheme('seed-0')) === JSON.stringify(t), 'deterministic'); }
  }
  const ms = (Date.now() - t0) / N;
  log(`themes: ${N} seeds, all guarantees pass in both modes; mean ${ms.toFixed(1)} ms/theme; re-rolls ${attempts}; dark-mode warnings ${warns}; distinct names ${names.size}`);
  log('scheme mix', JSON.stringify(schemes));
  log('worst case over all seeds:', Object.entries(min).filter(([k]) => /light\.(ink|inkMuted|onPrimary|edge|gridMajor|pieceEdge|onPiece|focus|accentText|pieces|regions)/.test(k)).map(([k, v]) => `${k}=${v}`).join(' '));
  log('worst case dark:', Object.entries(min).filter(([k]) => /dark\.(ink|inkMuted|onPrimary|edge|gridMajor|pieceEdge|onPiece|focus|accentText|pieces|regions)/.test(k)).map(([k, v]) => `${k}=${v}`).join(' '));
  const bad = JSON.parse(JSON.stringify(makeTheme('x'))); bad.color.light.ink = '#ccc'; delete bad.color.dark.bg;
  assert(validate(bad).length >= 2, 'validator catches a bad hex and a missing token');
  const css = toCSS(makeTheme('x')); assert(/--piece-6:#[0-9a-f]{6}/.test(css) && /data-theme=dark/.test(css), 'css export');
  const dt = toDTCG(makeTheme('x')); assert(dt.color.light.ink.$value.colorSpace === 'oklch' && /^#[0-9a-f]{6}$/.test(dt.color.dark.pieces['1'].$value.hex), 'dtcg export');
  // E. textures
  for (const v of ['arcs', 'diag', 'tri', 'filled']) {
    const s1 = truchetSVG({ seed: 'a', variant: v, paper: '#fff' }), s2 = truchetSVG({ seed: 'a', variant: v, paper: '#fff' }), s3 = truchetSVG({ seed: 'b', variant: v, paper: '#fff' });
    assert(s1 === s2 && s1 !== s3 && s1.startsWith('<svg') && !/NaN|undefined/.test(s1), 'truchet ' + v);
  }
  const rp = rngFrom('per');
  for (const kind of ['paper', 'wood', 'marble', 'felt']) {
    const f = textureField({ kind, w: 256, h: 128, scale: 32, seed: 's' }); let md = 0;
    for (let i = 0; i < 2000; i++) { const x = Math.floor(rp() * 256), y = Math.floor(rp() * 128); md = Math.max(md, Math.abs(f(x + 256, y) - f(x, y)), Math.abs(f(x, y + 128) - f(x, y)), Math.abs(f(x - 512, y - 256) - f(x, y))); }
    assert(md < 1e-9, `${kind} field is periodic (max diff ${md})`);
    const t1 = Date.now(); textureRGBA({ kind, w: 256, h: 256, seed: 's', base: kind === 'wood' ? '#b9824f' : kind === 'felt' ? '#2f7d5b' : '#efe6d6' });
    log(`texture ${kind}: field periodic in x and y (max diff ${md.toExponential(1)}); 256x256 RGBA in ${Date.now() - t1} ms`);
  }
  for (const wv of Object.keys(WEAVES)) { const s = weaveSVG({ weave: wv, colors: ['#d94c3d', '#fdf6ec'], warpSett: [0, 0, 0, 1, 1, 1] }); assert(s.includes(`width="${lcm(WEAVES[wv][0], 6) * 8}"`), 'weave tile size = lcm(repeat, sett) * cell for ' + wv); }
  // F. extras
  const pts = poissonDisk(20, 400, 300, rngFrom('pd')); let dmin = Infinity; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) dmin = Math.min(dmin, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
  assert(dmin >= 20, 'poisson min distance'); log(`poisson disk r=20 on 400x300: ${pts.length} points, min distance ${dmin.toFixed(2)}`);
  const ff = flowFieldSVG({ seed: 'q' }); assert((ff.match(/<path/g) || []).length > 20 && !/NaN/.test(ff), 'flow field lines');
  const ic = identiconSVG({ seed: 'z' }); assert(!/NaN/.test(ic), 'identicon');
  assert(!/NaN|undefined/.test(critterSVG({ seed: 'k' }) + rosetteSVG({ seed: 'k' }) + isoBoxSVG({}) + grainSVG({})), 'svg extras');
  log('self-test passed');
  return true;
}

const api = { xmur3, sfc32, rngFrom, ihash, toLin, toGam, linToOklab, oklabToLin, lchToLab, labToLch, maxChroma, cusp, oklch, hexToRgb, hexToLab, hexToLch, linToHex,
  luminance, contrast, deltaEOK, shade, CVD, cvdLab, minPairDE, solve, onColor, makeTheme, audit, machineDefault, RULES, QUALITY, GEN_VERSION,
  toCSS, toDTCG, flatTokens, THEME_SCHEMA, validate, truchetSVG, makeNoise, fbm, ramp, textureField, textureRGBA, weaveSVG, WEAVES, poissonDisk, flowFieldSVG,
  isoBoxSVG, critterSVG, identiconSVG, rosetteSVG, grainSVG, housingCSS, svgDataURI, selfTest };
if (typeof module === 'object' && module.exports && typeof require !== 'undefined' && require.main === module) selfTest();
return api;
});
