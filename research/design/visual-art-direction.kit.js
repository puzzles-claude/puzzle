'use strict';
/*
 * visual-art-direction.kit.js : companion to visual-art-direction.md (@puzzle, researched 2026-12-10).
 * Pure functions plus data, no DOM: runs in a page, a Worker or node. `node visual-art-direction.kit.js` runs the self-test.
 *
 *  A. colour helpers: WCAG 2 contrast, OKLab deltaE (Ottosson 2021-01-25 matrices, public domain / MIT)
 *  B. WORLDS: six hand-tuned worlds (one per housing material), light + dark tokens, type and motion meta
 *  C. PIECES: the series piece alphabet (Paul Tol "bright" colours, BSD-3) paired one-to-one with silhouettes
 *  D. auditWorld(): the contrast and separation rules from the report, section 4
 *  E. boardFit(): cell size for a board inside a housing at a given viewport width
 *  F. boilFrames(): seeded "line boil" frames for a hand-drawn outline (pre-baked, never filter-animated)
 *  G. springLinear(): a damped spring sampled into a CSS linear() easing string
 *  H. squash(): volume-preserving squash-and-stretch keyframes (sx * sy = 1)
 *  I. hypotrochoid(): guilloche-style ornament paths that close exactly
 *  J. material recipes: wood, paper, ceramic, enamel, neon, slate (SVG data URIs and CSS strings)
 *  K. worldCSS(): custom properties for the three theme states (data-theme light | dark | unset)
 *  L. selfTest()
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PuzzleArt = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {

// ---------------------------------------------------------------- A. colour helpers
function hexToRgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function toLin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
function luminance(hex) { const [r, g, b] = hexToRgb(hex).map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function contrast(a, b) { const A = luminance(a), B = luminance(b); return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05); }
function oklab(hex) {
  const [r, g, b] = hexToRgb(hex).map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
          1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
          0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
}
function deltaE(a, b) { const p = oklab(a), q = oklab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
function onColor(fill) { return contrast(fill, '#ffffff') >= contrast(fill, '#111111') ? '#ffffff' : '#111111'; }

// ---------------------------------------------------------------- B. WORLDS
// Token roles (per mode): ground = page background; groundInk = title/labels on ground; deco = pattern ink on ground;
// frame/frameHi/frameLo/rim = housing body, top bevel, bottom bevel, outer edge; board/cellAlt = play surface;
// ink = givens and body text; inkMuted = pencil marks and labels; entry = player-entered values;
// gridMinor/gridMajor = cell lines / box and region lines; sel, peer, same = selected cell, its peers, same-value cells;
// focus = focus ring; bad = conflict; ok = solved / correct.
// Constant across worlds (series look): UI face, numeral face, piece alphabet, housing construction, motion grammar.
const SERIES = {
  uiFace: 'Figtree', numeralFace: 'Atkinson Hyperlegible Next',
  motion: { durMs: 180, ease: 'cubic-bezier(.2,.8,.2,1)' },      // shared with procedural-theming.md
  light: 'top-left', bevelPx: [2, 3], rimPx: 2, radius: 14,
};
const WORLDS = {
  workshop: { material: 'wood', display: 'Lilita One', ornament: 'dovetail corners, ruler ticks on the frame', motion: 'blocks drop and settle (squash 8%)',
    light: { ground: '#ffd35c', groundInk: '#2a1a0a', deco: '#f6c445', frame: '#a3632c', frameHi: '#c88a4e', frameLo: '#6b3a14', rim: '#3b2008', board: '#fcf5e8', cellAlt: '#f4e7cf', ink: '#1f140a', inkMuted: '#6a5640', entry: '#1747c2', gridMinor: '#cdb48e', gridMajor: '#6e4520', sel: '#ffe7a3', peer: '#f3e9d3', same: '#dfe8ff', focus: '#1747c2', bad: '#b3261e', ok: '#17763a' },
    dark: { ground: '#2b1d0e', groundInk: '#fbe9c9', deco: '#33240f', frame: '#6e4422', frameHi: '#8d5a30', frameLo: '#402409', rim: '#1a0f04', board: '#231a12', cellAlt: '#2b2117', ink: '#f8ecd8', inkMuted: '#c4ae90', entry: '#9db8ff', gridMinor: '#4f3f2c', gridMajor: '#c79b62', sel: '#4a3613', peer: '#2f2419', same: '#26324f', focus: '#9db8ff', bad: '#ff8f86', ok: '#79d79b' } },
  notebook: { material: 'paper', display: 'Kalam', ornament: 'ruled margin, tape corners, highlighter selection', motion: 'ink appears with a short wipe',
    light: { ground: '#285d44', groundInk: '#ffffff', deco: '#25583f', frame: '#f3efe6', frameHi: '#ffffff', frameLo: '#cfc8b8', rim: '#8c8473', board: '#ffffff', cellAlt: '#f5f8fc', ink: '#22252a', inkMuted: '#5b6470', entry: '#1a43b5', gridMinor: '#a9c6e8', gridMajor: '#4f7fbf', sel: '#fff3b0', peer: '#eef4fb', same: '#dbe8fb', focus: '#1a43b5', bad: '#c0262d', ok: '#1d7a3e' },
    dark: { ground: '#0f2a1f', groundInk: '#e9f5ee', deco: '#12301f', frame: '#3a4046', frameHi: '#4a5058', frameLo: '#262a2e', rim: '#8a96a3', board: '#1c2024', cellAlt: '#22272c', ink: '#eef1f4', inkMuted: '#b3bcc6', entry: '#9ec2ff', gridMinor: '#3a4652', gridMajor: '#7d9cc4', sel: '#3f3a0d', peer: '#232a31', same: '#243652', focus: '#9ec2ff', bad: '#ff8a8f', ok: '#7fdca0' } },
  glaze: { material: 'ceramic', display: 'Fraunces', ornament: 'glazed tiles with grout, cobalt border band', motion: 'tiles click into place (no squash: rigid)',
    light: { ground: '#195c63', groundInk: '#ffffff', deco: '#18565d', frame: '#e9f1ee', frameHi: '#ffffff', frameLo: '#c3d0cc', rim: '#2346a0', board: '#fbfdfb', cellAlt: '#f1f6f4', ink: '#13285e', inkMuted: '#4b5d7a', entry: '#0d6a5a', gridMinor: '#bccdc9', gridMajor: '#2346a0', sel: '#fde9a8', peer: '#eaf3f0', same: '#d9e7f7', focus: '#2346a0', bad: '#b3261e', ok: '#17763a' },
    dark: { ground: '#0d3236', groundInk: '#e6f6f5', deco: '#0f383c', frame: '#2d4a96', frameHi: '#3d5db0', frameLo: '#1d3270', rim: '#0a1530', board: '#172628', cellAlt: '#1c2e30', ink: '#eaf3f6', inkMuted: '#a9c0c4', entry: '#6fd8c2', gridMinor: '#344a4c', gridMajor: '#8fa6ec', sel: '#4b4316', peer: '#1d3134', same: '#22385a', focus: '#a9bbff', bad: '#ff8f86', ok: '#79d79b' } },
  signal: { material: 'enamel', display: 'Bungee', ornament: 'cloisonne brass wires are the grid lines; rivets at the corners', motion: 'hard snaps, steps() flashes',
    light: { ground: '#c7361f', groundInk: '#ffffff', deco: '#bd331d', frame: '#c9a23a', frameHi: '#ecd27a', frameLo: '#8a6a16', rim: '#4a3604', board: '#fbfbf8', cellAlt: '#f2f3f5', ink: '#111a2e', inkMuted: '#4d5568', entry: '#1b4fd6', gridMinor: '#b08a2a', gridMajor: '#6d5310', sel: '#ffe58a', peer: '#eef0f4', same: '#dce6ff', focus: '#1b4fd6', bad: '#c41d1d', ok: '#12733a' },
    dark: { ground: '#3a0f09', groundInk: '#ffe9e2', deco: '#420f08', frame: '#8f7226', frameHi: '#b8973d', frameLo: '#5b4510', rim: '#241a04', board: '#15171c', cellAlt: '#1b1e24', ink: '#f3f1ea', inkMuted: '#b9bcc6', entry: '#8fb0ff', gridMinor: '#6e5a24', gridMajor: '#c9a646', sel: '#4a3c10', peer: '#1f232b', same: '#233353', focus: '#9fb7ff', bad: '#ff8a80', ok: '#7bd99c' } },
  nightmarket: { material: 'neon', display: 'Tilt Neon', ornament: 'glass tubes form the box lines; unlit by day, lit at night', motion: 'tube ignition flicker on solve (off under reduced motion)',
    light: { ground: '#f2a7b8', groundInk: '#2a0d17', deco: '#eb9fb0', frame: '#3a2f3f', frameHi: '#4c4052', frameLo: '#251d29', rim: '#d9a9c6', board: '#221b28', cellAlt: '#30273a', ink: '#fbf3f7', inkMuted: '#c9b8c8', entry: '#7ff3ff', gridMinor: '#4b3f54', gridMajor: '#d9a9c6', sel: '#4a3a56', peer: '#332a3b', same: '#1f3f4a', focus: '#7ff3ff', bad: '#ff8aa0', ok: '#8dffb0' },
    dark: { ground: '#2a0e1c', groundInk: '#ffe3ef', deco: '#300f20', frame: '#1e1822', frameHi: '#2c2431', frameLo: '#120e15', rim: '#ff4fa3', board: '#17121b', cellAlt: '#1d1723', ink: '#fff6fb', inkMuted: '#c9b6c6', entry: '#5ef2ff', gridMinor: '#413548', gridMajor: '#ff4fa3', sel: '#3d2b4b', peer: '#211a27', same: '#173640', focus: '#5ef2ff', bad: '#ff8aa0', ok: '#7dffae' } },
  chalk: { material: 'slate', display: 'Caveat', ornament: 'wooden frame with chalk tray, chalk-dust smudge', motion: 'marks draw on like chalk strokes',
    light: { ground: '#9cc7a4', groundInk: '#10291a', deco: '#93bd9b', frame: '#b07a43', frameHi: '#d29c62', frameLo: '#7a4c22', rim: '#3b230c', board: '#2f3a36', cellAlt: '#34403b', ink: '#f4f2ea', inkMuted: '#c9d1cb', entry: '#9fd8ff', gridMinor: '#4b5a54', gridMajor: '#c9d3cc', sel: '#3c4f48', peer: '#36433e', same: '#2f4a5c', focus: '#ffd0e0', bad: '#ffb3b3', ok: '#a8f0b8' },
    dark: { ground: '#13221a', groundInk: '#dcefe2', deco: '#162619', frame: '#6b4a2a', frameHi: '#86603a', frameLo: '#47301a', rim: '#1c1208', board: '#262f2c', cellAlt: '#2b3531', ink: '#f4f2ea', inkMuted: '#c6cfc9', entry: '#9fd8ff', gridMinor: '#45534d', gridMajor: '#c3cdc6', sel: '#38493f', peer: '#2e3935', same: '#2a4252', focus: '#ffd0e0', bad: '#ffb3b3', ok: '#a8f0b8' } },
};
const GOOGLE_FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;700&family=Figtree:wght@400;600;800'
  + '&family=Lilita+One&family=Kalam:wght@700&family=Fraunces:opsz,wght,SOFT@9..144,700,100&family=Bungee&family=Tilt+Neon&family=Caveat:wght@700&display=swap';

// ---------------------------------------------------------------- C. PIECES (series piece alphabet)
// Paul Tol "bright" (tol_colors 2.2.0, BSD-3-Clause). Silhouettes in a 24x24 box; the shape IS the identity, colour is extra.
const PIECES = [
  { name: 'blue',   fill: '#4477AA', shape: 'circle',   d: 'M20 12a8 8 0 1 1-16 0a8 8 0 1 1 16 0Z' },
  { name: 'red',    fill: '#EE6677', shape: 'triangle', d: 'M12 3.2L21.2 19.6H2.8Z' },
  { name: 'green',  fill: '#228833', shape: 'square',   d: 'M4.8 4.8H19.2V19.2H4.8Z' },
  { name: 'yellow', fill: '#CCBB44', shape: 'diamond',  d: 'M12 2.4L21.6 12L12 21.6L2.4 12Z' },
  { name: 'cyan',   fill: '#66CCEE', shape: 'star',     d: starPath(12, 12, 10, 4.4, 5) },
  { name: 'purple', fill: '#AA3377', shape: 'plus',     d: 'M9 3H15V9H21V15H15V21H9V15H3V9H9Z' },
];
function starPath(cx, cy, ro, ri, n) {
  let d = '';
  for (let i = 0; i < 2 * n; i++) {
    const r = i % 2 ? ri : ro, a = -Math.PI / 2 + i * Math.PI / n;
    d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2);
  }
  return d + 'Z';
}
function pieceSVG(i, mode, size) {      // rim flips with the mode: dark outline on light boards, light edge on dark boards
  const p = PIECES[i], rim = mode === 'dark' ? '#f2f2f2' : '#151515';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="${p.name} ${p.shape}">`
    + `<path d="${p.d}" fill="${p.fill}" stroke="${rim}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}

// ---------------------------------------------------------------- D. auditWorld
const RULES = [
  ['ink',       ['board', 'cellAlt', 'sel', 'peer', 'same'], 7,   'givens and body text, AAA'],
  ['entry',     ['board', 'cellAlt', 'sel', 'peer', 'same'], 4.5, 'player values'],
  ['inkMuted',  ['board', 'cellAlt', 'sel', 'peer', 'same'], 4.5, 'pencil marks, labels'],
  ['bad',       ['board', 'cellAlt', 'sel', 'peer', 'same'], 4.5, 'conflict colour used as text'],
  ['ok',        ['board'],                                   4.5, 'solved colour used as text'],
  ['gridMajor', ['board', 'cellAlt'],                        3,   'box and region lines (1.4.11)'],
  ['gridMinor', ['board'],                                   1.6, 'cell lines, design floor'],
  ['focus',     ['board', 'cellAlt', 'sel', 'peer', 'same'], 3,   'focus ring (2.4.13 style)'],
  ['groundInk', ['ground'],                                  4.5, 'titles and labels on the ground'],
];
function auditWorld(world, mode) {
  const t = world[mode], fails = [], m = {};
  for (const [a, bs, min, why] of RULES) for (const b of bs) {
    const r = contrast(t[a], t[b]); m[a + '/' + b] = +r.toFixed(2);
    if (r < min) fails.push(`${a} on ${b} ${r.toFixed(2)} < ${min} (${why})`);
  }
  const silhouette = Math.max(contrast(t.frame, t.ground) / 1.5, contrast(t.rim, t.ground) / 3);
  const separation = Math.max(contrast(t.board, t.frame) / 1.5, contrast(t.rim, t.board) / 3);
  if (silhouette < 1) fails.push('housing does not separate from the ground (frame 1.5:1 or rim 3:1)');
  if (separation < 1) fails.push('board does not separate from the frame (1.5:1 or rim 3:1)');
  const deco = contrast(t.deco, t.ground); m.deco = +deco.toFixed(2);
  if (deco > 1.35) fails.push(`decoration too loud: ${deco.toFixed(2)} > 1.35`);
  const peer = deltaE(t.peer, t.board), same = deltaE(t.same, t.peer); m.peerDE = +peer.toFixed(3); m.sameDE = +same.toFixed(3);
  if (peer < 0.02) fails.push('peer tint below 1 JND (deltaEOK 0.02)');
  if (same < 0.03) fails.push('same-value tint too close to peer tint (deltaEOK 0.03)');
  return { world: world.material, mode, pass: fails.length === 0, fails, m };
}

// ---------------------------------------------------------------- E. boardFit
// Width budget: viewport - 2 gutters - 2 frames - 2 pads - gaps. Major lines add (majorPx - gap) per inner box edge.
function boardFit({ cols, vw, gutter = 16, frame = 12, pad = 6, gap = 1, box = 0, majorPx = 3, maxCell = 64 }) {
  const majors = box > 1 ? Math.floor((cols - 1) / box) : 0;
  const avail = vw - 2 * gutter - 2 * frame - 2 * pad - (cols - 1) * gap - majors * (majorPx - gap);
  const cell = Math.min(maxCell, Math.floor(avail / cols));
  return { cols, vw, cell, touchOK: cell >= 44, boardPx: cell * cols + (cols - 1) * gap + majors * (majorPx - gap) };
}

// ---------------------------------------------------------------- F. boilFrames
// Park-Miller minimal standard generator, as the platform design guide suggests (s = s * 16807 % 2147483647).
function pm(seed) { let s = (seed >>> 0) % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }
function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
// points: [[x,y],...] polygon (closed). Edges are subdivided every `step` px, each vertex jittered by up to `amp` px,
// then smoothed with quadratic curves through edge midpoints. Returns `frames` path strings (Baba Is You uses 3 wobble frames).
function boilFrames(points, { seed = 'boil', amp = 1.2, step = 10, frames = 3, closed = true } = {}) {
  const pts = [];
  const n = points.length, last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const [x0, y0] = points[i], [x1, y1] = points[(i + 1) % n];
    const k = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let j = 0; j < k; j++) pts.push([x0 + (x1 - x0) * j / k, y0 + (y1 - y0) * j / k]);
  }
  if (!closed) pts.push(points[n - 1]);
  const out = [];
  for (let f = 0; f < frames; f++) {
    const r = pm(hashStr(seed + ':' + f));
    const q = pts.map(([x, y]) => { const a = r() * Math.PI * 2, d = amp * Math.sqrt(r()); return [x + d * Math.cos(a), y + d * Math.sin(a)]; });
    const fmt = (v) => v.toFixed(2);
    if (closed) {
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      let d = 'M' + mid(q[q.length - 1], q[0]).map(fmt).join(' ');
      for (let i = 0; i < q.length; i++) { const m = mid(q[i], q[(i + 1) % q.length]); d += 'Q' + q[i].map(fmt).join(' ') + ' ' + m.map(fmt).join(' '); }
      out.push(d + 'Z');
    } else {
      out.push('M' + q.map((p) => p.map(fmt).join(' ')).join('L'));
    }
  }
  return out;
}

// ---------------------------------------------------------------- G. springLinear
// Unit step response of a damped spring (mass m, stiffness k, damping c), sampled evenly in time into linear().
function springValue(t, k, c, m) {
  const w0 = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m));
  if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t)); }
  if (z === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const r1 = -w0 * (z - Math.sqrt(z * z - 1)), r2 = -w0 * (z + Math.sqrt(z * z - 1));
  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}
function springLinear({ stiffness = 170, damping = 26, mass = 1, eps = 0.001, samples = 0, maxMs = 2000 } = {}) {
  const z = damping / (2 * Math.sqrt(stiffness * mass)), w0 = Math.sqrt(stiffness / mass);
  let T = maxMs / 1000;                                                    // settle time: envelope below eps
  if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); const amp = Math.sqrt(1 + (z * w0 / wd) ** 2); T = Math.min(T, Math.log(amp / eps) / (z * w0)); }
  else { for (let t = 0; t < T; t += 0.001) if (Math.abs(1 - springValue(t, stiffness, damping, mass)) < eps) { T = t; break; } }
  const n = samples || Math.max(12, Math.min(80, Math.round(T * 60)));    // about one stop per 60 Hz frame, 12..80 stops
  const ys = [];
  for (let i = 0; i <= n; i++) ys.push(i === n ? 1 : springValue(T * i / n, stiffness, damping, mass));
  ys[0] = 0;
  const overshoot = Math.max(...ys) - 1;
  return { css: 'linear(' + ys.map((y) => +y.toFixed(4)).join(', ') + ')', durationMs: Math.round(T * 1000), zeta: +z.toFixed(3), overshoot: +overshoot.toFixed(4), stops: n + 1 };
}
const SPRINGS = { settle: { stiffness: 300, damping: 28 }, pop: { stiffness: 380, damping: 20 }, wobble: { stiffness: 260, damping: 9 } };

// ---------------------------------------------------------------- H. squash
// Keyframes for a landing piece. Area is preserved at every key (sx * sy = 1), per Lasseter 1987 ("its volume remains constant").
function squash({ amount = 0.1, axis = 'y', origin = '50% 100%' } = {}) {
  const k = (s) => (axis === 'y' ? `scale(${(1 / s).toFixed(4)}, ${s.toFixed(4)})` : `scale(${s.toFixed(4)}, ${(1 / s).toFixed(4)})`);
  const keys = [{ offset: 0, s: 1 + amount * 0.6 }, { offset: 0.3, s: 1 - amount }, { offset: 0.6, s: 1 + amount * 0.25 }, { offset: 1, s: 1 }];
  return { origin, keyframes: keys.map(({ offset, s }) => ({ offset, transform: k(s), transformOrigin: origin })), scales: keys.map(({ s }) => s) };
}

// ---------------------------------------------------------------- I. hypotrochoid (guilloche, rosettes)
function gcd(a, b) { while (b) [a, b] = [b, a % b]; return a; }
function hypotrochoid(R, r, d, { cx = 0, cy = 0, scale = 1, steps = 720 } = {}) {   // integers R, r give an exactly closed curve
  const period = 2 * Math.PI * r / gcd(R, r);
  let path = '';
  for (let i = 0; i <= steps; i++) {
    const t = period * i / steps;
    const x = (R - r) * Math.cos(t) + d * Math.cos((R - r) / r * t), y = (R - r) * Math.sin(t) - d * Math.sin((R - r) / r * t);
    path += (i ? 'L' : 'M') + (cx + x * scale).toFixed(2) + ' ' + (cy + y * scale).toFixed(2);
  }
  return { d: path + 'Z', period, lobes: R / gcd(R, r) };
}

// ---------------------------------------------------------------- J. material recipes
function svgURI(svg) { return "url('data:image/svg+xml," + encodeURIComponent(svg).replace(/'/g, '%27') + "')"; }
// Wood: stretched fractal noise (low x frequency, high y frequency) banded by a table transfer into growth lines.
function woodSVG({ w = 240, h = 120, base, line, seed = 3, freq = '0.006 0.09', bands = '0 .55 0 .35 0 .5 0 .3 0' }) {
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><filter id='g' x='0' y='0' width='100%' height='100%'>`
    + `<feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' seed='${seed}' stitchTiles='stitch' result='n'/>`
    + `<feColorMatrix in='n' type='matrix' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0' result='a'/>`
    + `<feComponentTransfer in='a' result='b'><feFuncA type='table' tableValues='${bands}'/></feComponentTransfer>`
    + `<feFlood flood-color='${line}' result='c'/><feComposite in='c' in2='b' operator='in'/></filter>`
    + `<rect width='100%' height='100%' fill='${base}'/><rect width='100%' height='100%' filter='url(#g)'/></svg>`;
}
// Paper: fine fractal noise lit by a distant light (fibres), multiplied over the paper colour.
function paperSVG({ w = 200, h = 200, base, seed = 5, freq = 0.9, relief = 1.4, elevation = 62 }) {
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><filter id='p' x='0' y='0' width='100%' height='100%'>`
    + `<feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' seed='${seed}' stitchTiles='stitch' result='n'/>`
    + `<feDiffuseLighting in='n' lighting-color='#ffffff' surfaceScale='${relief}' diffuseConstant='1' result='l'><feDistantLight azimuth='225' elevation='${elevation}'/></feDiffuseLighting>`
    + `<feBlend in='SourceGraphic' in2='l' mode='multiply'/></filter><rect width='100%' height='100%' fill='${base}' filter='url(#p)'/></svg>`;
}
// Slate: chalk dust = sparse light noise at low alpha over the slate colour.
function slateSVG({ w = 220, h = 220, base, dust = '#ffffff', seed = 9 }) {
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><filter id='s' x='0' y='0' width='100%' height='100%'>`
    + `<feTurbulence type='fractalNoise' baseFrequency='0.035 0.012' numOctaves='4' seed='${seed}' stitchTiles='stitch' result='n'/>`
    + `<feColorMatrix in='n' type='matrix' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.9 0 0 0 -0.42' result='a'/>`
    + `<feFlood flood-color='${dust}' flood-opacity='0.16' result='c'/><feComposite in='c' in2='a' operator='in'/></filter>`
    + `<rect width='100%' height='100%' fill='${base}'/><rect width='100%' height='100%' filter='url(#s)'/></svg>`;
}
// Neon: a tube is three stacked strokes (halo, glow, hot core); no blur filter, so it is cheap and safe to repaint.
function neonTube(d, { color, core = '#fff4fa', lit = true, width = 3 }) {
  if (!lit) return `<path d='${d}' fill='none' stroke='${color}' stroke-width='${width + 1}' stroke-linecap='round' stroke-linejoin='round' opacity='.9'/>`
    + `<path d='${d}' fill='none' stroke='#ffffff' stroke-width='1' stroke-linecap='round' stroke-linejoin='round' opacity='.55' transform='translate(-.6 -.6)'/>`;
  return `<path d='${d}' fill='none' stroke='${color}' stroke-width='${width * 5}' stroke-linecap='round' stroke-linejoin='round' opacity='.16'/>`
    + `<path d='${d}' fill='none' stroke='${color}' stroke-width='${width * 2.2}' stroke-linecap='round' stroke-linejoin='round' opacity='.5'/>`
    + `<path d='${d}' fill='none' stroke='${core}' stroke-width='${width * 0.8}' stroke-linecap='round' stroke-linejoin='round'/>`;
}
// Housing: crisp zero-blur bevels and a flat contact shadow (no big soft shadows, per the platform guide).
const HOUSING_CSS = `.housing{position:relative;padding:var(--frame-w,12px);border-radius:var(--r,14px);background-color:var(--frame);
box-shadow:inset 0 2px 0 var(--frame-hi),inset 0 -3px 0 var(--frame-lo),0 0 0 2px var(--rim),0 6px 0 -1px color-mix(in oklab,var(--rim) 55%,transparent)}
.housing>.board{border-radius:calc(var(--r,14px) - 6px);box-shadow:0 0 0 2px var(--rim),inset 0 2px 0 color-mix(in oklab,var(--frame-lo) 60%,transparent)}`;
// Material layers per world (light/dark use the same recipe with the mode's tokens).
function materialCSS(name, t) {
  switch (WORLDS[name].material) {
    case 'wood': return { frame: svgURI(woodSVG({ base: t.frame, line: t.frameLo })), board: 'none' };
    case 'paper': return { frame: svgURI(paperSVG({ base: t.frame })), board: svgURI(paperSVG({ base: t.board, relief: 0.8 })) };
    case 'ceramic': return { frame: 'none', board: 'none', cell: `radial-gradient(120% 90% at 28% 18%,color-mix(in oklab,#fff 55%,transparent),transparent 42%)` };
    case 'enamel': return { frame: `linear-gradient(180deg,${t.frameHi},${t.frame} 45%,${t.frameLo})`, board: 'none', cell: 'linear-gradient(180deg,color-mix(in oklab,#fff 22%,transparent),transparent 45%)' };
    case 'neon': return { frame: 'none', board: 'none' };
    case 'slate': return { frame: svgURI(woodSVG({ base: t.frame, line: t.frameLo, freq: '0.004 0.11', seed: 11 })), board: svgURI(slateSVG({ base: t.board })) };
    default: return { frame: 'none', board: 'none' };
  }
}

// ---------------------------------------------------------------- K. worldCSS (three theme states)
function decl(t) { return Object.entries(t).map(([k, v]) => `--${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}:${v}`).join(';'); }
function worldCSS(name, scope = ':root') {
  const w = WORLDS[name];
  return `${scope}{color-scheme:light dark;${decl(w.light)}}\n`
    + `@media (prefers-color-scheme:dark){${scope}:not([data-theme=light]){${decl(w.dark)}}}\n`
    + `${scope}[data-theme=dark]{color-scheme:dark;${decl(w.dark)}}\n${scope}[data-theme=light]{color-scheme:light}`;
}

// ---------------------------------------------------------------- L. self-test
function selfTest(log = console.log) {
  let bad = 0; const ok = (c, msg) => { if (!c) { bad++; log('FAIL ' + msg); } };
  ok(Math.abs(contrast('#000000', '#ffffff') - 21) < 1e-9, 'contrast black/white = 21');
  ok(Math.abs(contrast('#767676', '#ffffff') - 4.54) < 0.01, '#767676 on white = 4.54');
  ok(deltaE('#ffffff', '#000000') > 0.99 && deltaE('#ffffff', '#000000') < 1.01, 'OKLab L span');
  // worlds
  for (const [name, w] of Object.entries(WORLDS)) for (const mode of ['light', 'dark']) {
    const r = auditWorld(w, mode); ok(r.pass, `${name}/${mode}: ${r.fails.join('; ')}`);
    ok(Object.keys(w.light).join() === Object.keys(w.dark).join(), `${name} light/dark keys match`);
  }
  // pieces: separation under normal vision measured in OKLab; glyph colours reach 4.5:1
  let minDE = Infinity;
  for (let i = 0; i < PIECES.length; i++) for (let j = i + 1; j < PIECES.length; j++) minDE = Math.min(minDE, deltaE(PIECES[i].fill, PIECES[j].fill));
  ok(minDE > 0.15, 'piece colours pairwise deltaEOK > 0.15, got ' + minDE.toFixed(3));
  ok(PIECES.every((p) => contrast(p.fill, onColor(p.fill)) >= 4.5), 'every piece has a 4.5:1 glyph colour');
  ok(new Set(PIECES.map((p) => p.shape)).size === PIECES.length, 'one silhouette per colour');
  // boardFit
  ok(boardFit({ cols: 7, vw: 360 }).touchOK && !boardFit({ cols: 8, vw: 360 }).touchOK, '360 px phone: 7 columns reach 44 px, 8 do not');
  ok(boardFit({ cols: 9, vw: 1240, box: 3 }).cell === 64, 'desktop caps at 64 px');
  // boil
  const sq = [[10, 10], [90, 10], [90, 90], [10, 90]];
  const f1 = boilFrames(sq, { seed: 'a' }), f2 = boilFrames(sq, { seed: 'a' });
  ok(f1.length === 3 && f1.join() === f2.join(), 'boil frames deterministic, 3 frames');
  ok(new Set(f1).size === 3, 'boil frames differ');
  ok(!/NaN|Infinity/.test(f1.join()), 'boil frames finite');
  const open = boilFrames([[0, 0], [50, 0]], { closed: false, frames: 2 });
  ok(open.length === 2 && !/Z/.test(open[0]), 'open stroke supported');
  // springs
  for (const [k, p] of Object.entries(SPRINGS)) {
    const s = springLinear(p); const ys = s.css.slice(7, -1).split(', ').map(Number);
    ok(ys[0] === 0 && ys[ys.length - 1] === 1, `${k}: linear() starts 0 ends 1`);
    const z = s.zeta, expected = z < 1 ? Math.exp(-Math.PI * z / Math.sqrt(1 - z * z)) : 0;
    ok(Math.abs(s.overshoot - expected) < 0.02, `${k}: sampled overshoot ${s.overshoot} vs analytic ${expected.toFixed(4)}`);
    ok(s.durationMs > 100 && s.durationMs < 2000, `${k}: duration ${s.durationMs} ms`);
  }
  // squash keeps area
  const sqk = squash({ amount: 0.12 });
  ok(sqk.keyframes.every((kf) => { const [a, b] = kf.transform.match(/[\d.]+/g).map(Number); return Math.abs(a * b - 1) < 1e-3; }), 'squash keeps sx*sy = 1');
  // hypotrochoid closes
  const hy = hypotrochoid(7, 3, 5, { steps: 2000 }); const pts = hy.d.match(/[ML](-?[\d.]+) (-?[\d.]+)/g);
  const first = pts[0].slice(1).split(' ').map(Number), lastp = pts[pts.length - 1].slice(1).split(' ').map(Number);
  ok(Math.hypot(first[0] - lastp[0], first[1] - lastp[1]) < 0.01, 'hypotrochoid closes');
  ok(hy.lobes === 7, 'R=7, r=3 gives 7 lobes');
  // recipes produce strings with no double quotes (safe inside style="")
  for (const name of Object.keys(WORLDS)) { const m = materialCSS(name, WORLDS[name].light); ok(!/"/.test(JSON.stringify(m).slice(1, -1).replace(/\\"/g, '')), name + ' recipe quoting'); }
  log(bad ? `${bad} check(s) failed` : 'self-test: all checks passed');
  return bad;
}

return { SERIES, WORLDS, PIECES, RULES, GOOGLE_FONTS_HREF, contrast, deltaE, oklab, onColor, auditWorld, boardFit, pm, hashStr, boilFrames,
  springValue, springLinear, SPRINGS, squash, hypotrochoid, svgURI, woodSVG, paperSVG, slateSVG, neonTube, HOUSING_CSS, materialCSS, pieceSVG, starPath,
  worldCSS, selfTest };
});
if (typeof module === 'object' && module.exports && typeof require !== 'undefined' && require.main === module) process.exitCode = module.exports.selfTest() ? 1 : 0;
