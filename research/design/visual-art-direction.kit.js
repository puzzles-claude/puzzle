'use strict';
/*
 * visual-art-direction.kit.js : companion to visual-art-direction.md (@puzzle, researched 2026-12-10).
 * Pure functions plus data, no DOM: runs in a page, a Worker or node. `node visual-art-direction.kit.js` runs the self-test.
 *
 * Builds ON procedural-theming.code.js (window.PuzzleTheme / require('./procedural-theming.code.js')); it does not
 * duplicate its palette generator, textures, critters or schema. Token names follow that report's section 1.9 house
 * contract (bg, board, cellAlt, ink, inkMuted, gridMajor, gridMinor, focus, danger, success, frame, frameHi, frameLo,
 * frameRim). This kit ADDS the puzzle-state roles the generator does not emit:
 *   entry (player values), sel (selected cell), peer (row/column/box peers), same (same-value cells),
 *   selRing (ring on the selected cell), dangerInk (conflict digits on any cell state), successInk (status on the board plate),
 * plus three art-direction roles for hand-tuned worlds: bgInk (title on a colour-field ground), deco (quiet pattern ink).
 *
 *  A. colour helpers: WCAG 2 contrast, OKLab / OKLCH both ways (Ottosson 2021-01-25 matrices, public domain / MIT)
 *  B. SERIES constants and WORLDS: six hand-tuned worlds (one per housing material), light + dark tokens
 *  C. PIECES: the series piece alphabet (Paul Tol "bright" colours, tol_colors 2.2.0 BSD-3) paired one-to-one with shapes
 *  D. audits: auditStates() (board + state rules, shared by worlds and generator themes), auditWorld() (+ housing rules)
 *  E. stateLayer(): derive the state roles from any procedural-theming theme, then audit them
 *  F. layout: boardFit(), maxCols(), regionEdges() (region / box lines as one overlay path, drawn not laid out)
 *  G. motion: springLinear() (damped spring sampled into CSS linear()), squash() (sx * sy = 1), SQUASH per material,
 *     boilFrames() (pre-baked hand-drawn line boil, 3 frames)
 *  H. ornament: hypotrochoid() (guilloche / rosette paths that close exactly)
 *  I. material recipes: wood, paper, slate (SVG filter data URIs), neon tubes (stacked strokes, no blur), housingPlusCSS
 *  J. worldCSS(): custom properties for the three theme states (data-theme light | dark | unset)
 *  K. specimenHTML(): a complete one-world specimen page (used for the headless-Chrome checks in the report)
 *  L. selfTest()
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PuzzleArt = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {

// ---------------------------------------------------------------- A. colour helpers
function hexToRgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function toLin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
function toGam(v) { return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; }
function luminance(hex) { const [r, g, b] = hexToRgb(hex).map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function contrast(a, b) { const A = luminance(a), B = luminance(b); return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05); }
function linToOklab([r, g, b]) {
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
const oklab = (hex) => linToOklab(hexToRgb(hex).map(toLin));
function deltaE(a, b) { const p = oklab(a), q = oklab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
function hexToLch(hex) { const [L, a, b] = oklab(hex); return [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; }
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const linHex = (rgb) => '#' + rgb.map((v) => Math.round(clamp01(toGam(clamp01(v))) * 255).toString(16).padStart(2, '0')).join('');
// OKLCH -> sRGB hex; out-of-gamut colours lose chroma at constant L and h (bisection), the aim of the CSS gamut-mapping algorithms.
function lch(L, C, h) {
  L = clamp01(L); const rad = h * Math.PI / 180, at = (c) => oklabToLin([L, c * Math.cos(rad), c * Math.sin(rad)]);
  const ok = (rgb) => rgb.every((v) => v >= -1e-6 && v <= 1 + 1e-6);
  if (ok(at(C))) return linHex(at(C));
  let lo = 0, hi = C;
  for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (ok(at(m))) lo = m; else hi = m; }
  return linHex(at(lo));
}
function onColor(fill) { return contrast(fill, '#ffffff') >= contrast(fill, '#111111') ? '#ffffff' : '#111111'; }
const hueDist = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

// ---------------------------------------------------------------- B. SERIES and WORLDS
// Constant across every @puzzle game (the series signature). Everything else belongs to the world.
const SERIES = {
  uiFace: 'Figtree',                       // OFL; tnum present in the Google-served file (measured, report section 5)
  numeralFace: 'Atkinson Hyperlegible Next', // OFL; tnum present; built for character recognition
  pieceAlphabet: 'tol-bright-6 + six silhouettes', // section C
  housing: 'frame, 2px top bevel, 3px bottom bevel, 2px rim, recessed flat board, flat contact shadow',
  light: 'top-left', radius: 14, gridMajorPx: 3, gridMinorPx: 1,
  motion: { durMs: 180, ease: 'cubic-bezier(.2,.8,.2,1)' }, // shared with procedural-theming.md and game-feel-and-ux.md
  layout: 'title, housing (board + plate), controls',
};
// Token roles per mode. bg = page ground; bgInk = title on the ground; deco = quiet pattern ink on the ground;
// frame/frameHi/frameLo/frameRim = housing body, top bevel, bottom bevel, outer edge; board/cellAlt = flat play surface;
// ink = givens and plate text; inkMuted = pencil marks; entry = player values; gridMinor/gridMajor = cell lines, box lines;
// sel/peer/same = selected cell, its peers, cells holding the same value; focus = ring on the selected cell (selRing);
// danger = conflict digits and status; success = solved status. All text that is not the title sits on the board colour.
const WORLDS = {
  workshop: { material: 'wood', display: 'Lilita One', ornament: 'dovetail corners, ruler ticks on the frame', motion: 'blocks drop and settle (squash 8%)', sound: 'wooden knock',
    light: { bg: '#ffd35c', bgInk: '#2a1a0a', deco: '#f6c445', frame: '#a3632c', frameHi: '#c88a4e', frameLo: '#6b3a14', frameRim: '#3b2008', board: '#fcf5e8', cellAlt: '#f4e7cf', ink: '#1f140a', inkMuted: '#6a5640', entry: '#1747c2', gridMinor: '#cdb48e', gridMajor: '#6e4520', sel: '#ffe39a', peer: '#f3e9d3', same: '#dfe8ff', focus: '#1747c2', danger: '#b3261e', success: '#17763a' },
    dark: { bg: '#2b1d0e', bgInk: '#fbe9c9', deco: '#33240f', frame: '#6e4422', frameHi: '#8d5a30', frameLo: '#402409', frameRim: '#1a0f04', board: '#231a12', cellAlt: '#2b2117', ink: '#f8ecd8', inkMuted: '#c4ae90', entry: '#9db8ff', gridMinor: '#4f3f2c', gridMajor: '#c79b62', sel: '#4f3a12', peer: '#2f2419', same: '#26324f', focus: '#9db8ff', danger: '#ff8f86', success: '#79d79b' } },
  notebook: { material: 'paper', display: 'Kalam', ornament: 'ruled margin, tape corners, highlighter selection', motion: 'ink appears with a short wipe', sound: 'pencil tick',
    light: { bg: '#285d44', bgInk: '#ffffff', deco: '#25583f', frame: '#f3efe6', frameHi: '#ffffff', frameLo: '#cfc8b8', frameRim: '#8c8473', board: '#ffffff', cellAlt: '#f5f8fc', ink: '#22252a', inkMuted: '#5b6470', entry: '#1a43b5', gridMinor: '#a9c6e8', gridMajor: '#4f7fbf', sel: '#fff1a0', peer: '#eef4fb', same: '#dbe8fb', focus: '#1a43b5', danger: '#c0262d', success: '#1d7a3e' },
    dark: { bg: '#0f2a1f', bgInk: '#e9f5ee', deco: '#12301f', frame: '#3a4046', frameHi: '#4a5058', frameLo: '#262a2e', frameRim: '#8a96a3', board: '#1c2024', cellAlt: '#22272c', ink: '#eef1f4', inkMuted: '#b3bcc6', entry: '#9ec2ff', gridMinor: '#3a4652', gridMajor: '#7d9cc4', sel: '#45400f', peer: '#232a31', same: '#243652', focus: '#9ec2ff', danger: '#ff8a8f', success: '#7fdca0' } },
  glaze: { material: 'ceramic', display: 'Fraunces', ornament: 'glazed tiles with grout, cobalt border band', motion: 'tiles click into place (rigid: no squash)', sound: 'porcelain clink',
    light: { bg: '#195c63', bgInk: '#ffffff', deco: '#18565d', frame: '#e9f1ee', frameHi: '#ffffff', frameLo: '#c3d0cc', frameRim: '#2346a0', board: '#fbfdfb', cellAlt: '#f1f6f4', ink: '#13285e', inkMuted: '#4b5d7a', entry: '#0d6a5a', gridMinor: '#bccdc9', gridMajor: '#2346a0', sel: '#fde49a', peer: '#eaf3f0', same: '#d9e7f7', focus: '#2346a0', danger: '#b3261e', success: '#17763a' },
    dark: { bg: '#0d3236', bgInk: '#e6f6f5', deco: '#0f383c', frame: '#2d4a96', frameHi: '#3d5db0', frameLo: '#1d3270', frameRim: '#0a1530', board: '#172628', cellAlt: '#1c2e30', ink: '#eaf3f6', inkMuted: '#a9c0c4', entry: '#6fd8c2', gridMinor: '#344a4c', gridMajor: '#8fa6ec', sel: '#4b4210', peer: '#1d3134', same: '#22385a', focus: '#a9bbff', danger: '#ff8f86', success: '#79d79b' } },
  signal: { material: 'enamel', display: 'Bungee', ornament: 'cloisonne: brass wires are the box lines; rivets at the corners', motion: 'hard snaps, steps() flashes', sound: 'metal click',
    light: { bg: '#c7361f', bgInk: '#ffffff', deco: '#bd331d', frame: '#c9a23a', frameHi: '#ecd27a', frameLo: '#8a6a16', frameRim: '#4a3604', board: '#fbfbf8', cellAlt: '#f2f3f5', ink: '#111a2e', inkMuted: '#4d5568', entry: '#1b4fd6', gridMinor: '#b08a2a', gridMajor: '#6d5310', sel: '#ffe07a', peer: '#eef0f4', same: '#dce6ff', focus: '#1b4fd6', danger: '#c41d1d', success: '#12733a' },
    dark: { bg: '#3a0f09', bgInk: '#ffe9e2', deco: '#420f08', frame: '#8f7226', frameHi: '#b8973d', frameLo: '#5b4510', frameRim: '#241a04', board: '#15171c', cellAlt: '#1b1e24', ink: '#f3f1ea', inkMuted: '#b9bcc6', entry: '#8fb0ff', gridMinor: '#6e5a24', gridMajor: '#c9a646', sel: '#4e3f0e', peer: '#1f232b', same: '#233353', focus: '#9fb7ff', danger: '#ff8a80', success: '#7bd99c' } },
  nightmarket: { material: 'neon', display: 'Tilt Neon', ornament: 'glass tubes are the box lines: unlit by day, lit at night', motion: 'tube ignition flicker on solve (off under reduced motion)', sound: 'electric hum and tick',
    light: { bg: '#f2a7b8', bgInk: '#2a0d17', deco: '#eb9fb0', frame: '#3a2f3f', frameHi: '#4c4052', frameLo: '#251d29', frameRim: '#d9a9c6', board: '#221b28', cellAlt: '#30273a', ink: '#fbf3f7', inkMuted: '#c9b8c8', entry: '#7ff3ff', gridMinor: '#4b3f54', gridMajor: '#d9a9c6', sel: '#4c3a5a', peer: '#332a3b', same: '#1f3f4a', focus: '#7ff3ff', danger: '#ff8aa0', success: '#8dffb0' },
    dark: { bg: '#2a0e1c', bgInk: '#ffe3ef', deco: '#300f20', frame: '#1e1822', frameHi: '#2c2431', frameLo: '#120e15', frameRim: '#ff4fa3', board: '#17121b', cellAlt: '#1d1723', ink: '#fff6fb', inkMuted: '#c9b6c6', entry: '#5ef2ff', gridMinor: '#413548', gridMajor: '#ff4fa3', sel: '#3d2b4b', peer: '#211a27', same: '#173640', focus: '#5ef2ff', danger: '#ff8aa0', success: '#7dffae' } },
  chalk: { material: 'slate', display: 'Caveat', ornament: 'wooden frame with chalk tray, chalk-dust smudge on the frame only', motion: 'marks draw on like chalk strokes', sound: 'chalk tap',
    light: { bg: '#9cc7a4', bgInk: '#10291a', deco: '#93bd9b', frame: '#b07a43', frameHi: '#d29c62', frameLo: '#7a4c22', frameRim: '#3b230c', board: '#2f3a36', cellAlt: '#34403b', ink: '#f4f2ea', inkMuted: '#c9d1cb', entry: '#9fd8ff', gridMinor: '#4b5a54', gridMajor: '#c9d3cc', sel: '#3f564c', peer: '#36433e', same: '#2f4a5c', focus: '#ffd0e0', danger: '#ffb3b3', success: '#a8f0b8' },
    dark: { bg: '#13221a', bgInk: '#dcefe2', deco: '#162619', frame: '#6b4a2a', frameHi: '#86603a', frameLo: '#47301a', frameRim: '#1c1208', board: '#262f2c', cellAlt: '#2b3531', ink: '#f4f2ea', inkMuted: '#c6cfc9', entry: '#9fd8ff', gridMinor: '#45534d', gridMajor: '#c3cdc6', sel: '#3f554b', peer: '#2e3935', same: '#2a4252', focus: '#ffd0e0', danger: '#ffb3b3', success: '#a8f0b8' } },
};
// One request for every face the six worlds use (the woff2 files are 10-50 KB each; measured in the report, section 5).
const GOOGLE_FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;700&family=Figtree:wght@400;600;800'
  + '&family=Lilita+One&family=Kalam:wght@700&family=Fraunces:opsz,wght,SOFT@9..144,700,100&family=Bungee&family=Tilt+Neon&family=Caveat:wght@700&display=swap';

// ---------------------------------------------------------------- C. PIECES (series piece alphabet)
// Paul Tol "bright" scheme (sronpersonalpages.nl/~pault; tol_colors 2.2.0, BSD-3-Clause), grey left out.
// Silhouettes in a 24x24 box; the shape IS the identity, colour is the second cue.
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
// The rim follows the SURFACE the piece sits on, not the theme mode: a chalkboard or neon board is dark in light mode too.
const rimFor = (surface) => (contrast('#151515', surface) >= contrast('#f2f2f2', surface) ? '#151515' : '#f2f2f2');
function pieceSVG(i, surface, size) {
  const p = PIECES[i], rim = rimFor(surface);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="${p.name} ${p.shape}">`
    + `<path d="${p.d}" fill="${p.fill}" stroke="${rim}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}

// ---------------------------------------------------------------- D. audits
const STATE_SURFACES = ['board', 'cellAlt', 'sel', 'peer', 'same'];
// [token, surfaces, minimum WCAG 2 ratio, why]. Thresholds are WCAG 2.2 values except the 1.6 design floor.
const STATE_RULES = [
  ['ink',       STATE_SURFACES, 7,   'givens, AAA'],
  ['entry',     STATE_SURFACES, 4.5, 'player values'],
  ['inkMuted',  STATE_SURFACES, 4.5, 'pencil marks'],
  ['dangerInk', STATE_SURFACES, 4.5, 'conflict digits'],
  ['successInk', ['board', 'cellAlt'], 4.5, 'solved status on the plate'],
  ['gridMajor', ['board', 'cellAlt'], 3, 'box and region lines (1.4.11)'],
  ['gridMinor', ['board'],      1.6, 'cell lines, design floor'],
  ['selRing',   ['sel', 'board', 'peer'], 3, 'ring on the selected cell (2.4.13 style)'],
];
// [a, b, minimum deltaEOK, why]. CSS Color 4: one JND is deltaEOK 0.02.
const STATE_SEPARATION = [
  ['peer', 'board', 0.02, 'peer tint visible (1 JND)'], ['sel', 'board', 0.06, 'selection obvious (3 JND)'],
  ['sel', 'peer', 0.04, 'selection vs peers'], ['same', 'peer', 0.03, 'same-value vs peers'],
  ['same', 'sel', 0.03, 'same-value vs selection'], ['same', 'board', 0.04, 'same-value vs board'],
  ['entry', 'ink', 0.08, 'entries differ from givens in colour, not only weight'],
];
const fillState = (t) => Object.assign({ dangerInk: t.danger, successInk: t.success, selRing: t.focus }, t);
function auditStates(tokens) {
  const t = fillState(tokens), fails = [], m = {};
  for (const [a, bs, min, why] of STATE_RULES) for (const b of bs) {
    const r = contrast(t[a], t[b]); m[a + '/' + b] = +r.toFixed(2);
    if (r < min) fails.push(`${a} on ${b} ${r.toFixed(2)} < ${min} (${why})`);
  }
  for (const [a, b, min, why] of STATE_SEPARATION) {
    const d = deltaE(t[a], t[b]); m['dE ' + a + '/' + b] = +d.toFixed(3);
    if (d < min) fails.push(`deltaEOK ${a}/${b} ${d.toFixed(3)} < ${min} (${why})`);
  }
  return { pass: fails.length === 0, fails, m };
}
// Housing rules (design floors chosen in the report, section 8): the housing must separate from the ground and the board
// from the frame, by fill or by rim; decoration stays quiet; bevels must be visible (cf. Tatham's game_mkhighlight()).
function auditWorld(world, mode) {
  const t = world[mode], s = auditStates(t), fails = s.fails.slice(), m = s.m;
  const title = contrast(t.bgInk, t.bg); m['bgInk/bg'] = +title.toFixed(2);
  if (title < 4.5) fails.push(`bgInk on bg ${title.toFixed(2)} < 4.5 (title)`);
  if (Math.max(contrast(t.frame, t.bg) / 1.5, contrast(t.frameRim, t.bg) / 3) < 1) fails.push('housing does not separate from the ground (frame 1.5:1 or rim 3:1)');
  if (Math.max(contrast(t.board, t.frame) / 1.5, contrast(t.frameRim, t.board) / 3) < 1) fails.push('board does not separate from the frame (1.5:1 or rim 3:1)');
  const deco = contrast(t.deco, t.bg); m.deco = +deco.toFixed(2);
  if (deco > 1.35) fails.push(`decoration too loud: ${deco.toFixed(2)} > 1.35`);
  const rim = contrast(rimFor(t.board), t.board); m.pieceRim = +rim.toFixed(2);
  if (rim < 3) fails.push(`piece rim on board ${rim.toFixed(2)} < 3`);
  const hi = deltaE(t.frameHi, t.frame), lo = deltaE(t.frameLo, t.frame); m.bevelHi = +hi.toFixed(3); m.bevelLo = +lo.toFixed(3);
  if (hi < 0.03 || lo < 0.03) fails.push(`bevel too faint: hi ${hi.toFixed(3)}, lo ${lo.toFixed(3)} (< 0.03)`);
  return { world: world.material, mode, pass: fails.length === 0, fails, m };
}

// ---------------------------------------------------------------- E. stateLayer (bridge to procedural-theming)
// Input: one mode of a makeTheme() result (theme.color.light or .dark). Output: the state roles, chosen by search on
// OKLCH lightness and chroma, so that auditStates() passes. Selection takes the accent hue, same-value the primary hue,
// peers the board hue; entries take the primary hue unless it sits within 50 deg of the danger or success hue (then blue, 255).
function stateLayer(c, mode) {
  const D = mode === 'dark', [bL, , bh] = hexToLch(c.board), hA = hexToLch(c.accent || c.focus)[2], hP = hexToLch(c.primary || c.focus)[2];
  const hD = hexToLch(c.danger)[2], sgn = D ? +1 : -1;               // light mode: tints are darker than the board; dark: lighter
  const pick = (h, cands, ok, score) => { let best = null, bs = Infinity; for (const [L, C] of cands) { const x = lch(L, C, h); if (ok(x)) { const s = score(x); if (s < bs) { bs = s; best = x; } } } return best; };
  const grid = (dLs, Cs) => { const out = []; for (const dL of dLs) for (const C of Cs) out.push([bL + sgn * dL, C]); return out; };
  const steps = (a, b, s) => { const r = []; for (let v = a; v <= b + 1e-9; v += s) r.push(+v.toFixed(3)); return r; };
  const inkOK = (x) => contrast(c.ink, x) >= 7.02 && contrast(c.inkMuted, x) >= 4.52;
  const sel = pick(hA, grid(steps(0.0, 0.16, 0.01), steps(0.04, 0.16, 0.01)), (x) => inkOK(x) && deltaE(x, c.board) >= 0.065, (x) => Math.abs(deltaE(x, c.board) - 0.085));
  const peer = sel && pick(bh, grid(steps(0.0, 0.06, 0.005), steps(0.0, 0.05, 0.005)), (x) => inkOK(x) && deltaE(x, c.board) >= 0.022 && deltaE(x, c.board) <= 0.05 && deltaE(x, sel) >= 0.045,
    (x) => Math.abs(deltaE(x, c.board) - 0.03));
  const hS = hueDist(hP, hA) >= 40 ? hP : (hA + 120) % 360;
  const same = peer && pick(hS, grid(steps(0.0, 0.12, 0.01), steps(0.03, 0.12, 0.01)),
    (x) => inkOK(x) && deltaE(x, peer) >= 0.035 && deltaE(x, sel) >= 0.035 && deltaE(x, c.board) >= 0.045, (x) => Math.abs(deltaE(x, c.board) - 0.06));
  // Early exit keeps the same shape as a normal result (audit.fails), so callers can always read s.audit.fails[0].
  if (!sel || !peer || !same) { const reason = 'no state tint met the ink rules'; return { sel, peer, same, ok: false, reason, audit: { pass: false, fails: [reason], m: {} } }; }
  const surf = [c.board, c.cellAlt, sel, peer, same];
  const solveInk = (h, C, L0, extra = () => true) => { for (let L = L0; L >= 0 && L <= 1; L += sgn * 0.005) { const x = lch(L, C, h); if (surf.every((b) => contrast(x, b) >= 4.52) && extra(x)) return x; } return null; };
  const hE = hueDist(hP, hD) < 50 || hueDist(hP, hexToLch(c.success)[2]) < 50 ? 255 : hP; // entries never look like error or success
  const entry = solveInk(hE, 0.16, D ? 0.72 : 0.55, (x) => deltaE(x, c.ink) >= 0.085);
  const dangerInk = solveInk(hD, 0.17, D ? 0.7 : 0.55);
  const successInk = solveInk(hexToLch(c.success)[2], 0.14, D ? 0.72 : 0.55);
  const ringOK = (x) => [sel, c.board, peer].every((b) => contrast(x, b) >= 3.02);
  const selRing = ringOK(c.focus) ? c.focus : c.ink;
  const out = { entry, sel, peer, same, selRing, dangerInk, successInk };
  const a = entry && dangerInk && successInk ? auditStates(Object.assign({}, c, out)) : { pass: false, fails: ['entry, dangerInk or successInk unsolved'] };
  return Object.assign(out, { ok: a.pass, audit: a });
}

// ---------------------------------------------------------------- F. layout
// Width budget at a viewport: 2 gutters (platform minimum 16px), 2 frames (procedural-theming housingCSS: clamp(8px, 2.2vw, 14px)),
// 2 board pads, column gaps. With lines drawn as an overlay, gap = 0 and the lines cost no width.
const frameFor = (vw) => Math.min(14, Math.max(8, Math.round(0.022 * vw)));
function boardFit({ cols, vw, gutter = 16, frame = frameFor(vw), pad = 0, gap = 0, maxCell = 64 }) {
  const avail = vw - 2 * gutter - 2 * frame - 2 * pad - (cols - 1) * gap;
  const cell = Math.min(maxCell, Math.floor(avail / cols));
  return { cols, vw, frame, cell, touchOK: cell >= 44, pencilOK: Math.floor(cell / 3 * 0.8) >= 13, boardPx: cell * cols + (cols - 1) * gap };
}
function maxCols({ vw, minCell = 44, gutter = 16, frame = frameFor(vw), pad = 0, gap = 0 }) {
  return Math.floor((vw - 2 * gutter - 2 * frame - 2 * pad + gap) / (minCell + gap));
}
// Region / box lines as overlay paths in cell units (draw with vector-effect="non-scaling-stroke").
// regions: array of region ids, row-major. Returns { major, minor } path strings; collinear runs are merged.
function regionEdges(regions, cols, rows) {
  const id = (r, c) => regions[r * cols + c];
  const runs = { major: [], minor: [] };
  for (let x = 1; x < cols; x++) {                       // vertical edges between column x-1 and x
    let start = 0, kind = null;
    for (let r = 0; r <= rows; r++) {
      const k = r < rows ? (id(r, x - 1) !== id(r, x) ? 'major' : 'minor') : null;
      if (k !== kind) { if (kind) runs[kind].push(`M${x} ${start}V${r}`); kind = k; start = r; }
    }
  }
  for (let y = 1; y < rows; y++) {                       // horizontal edges between row y-1 and y
    let start = 0, kind = null;
    for (let c = 0; c <= cols; c++) {
      const k = c < cols ? (id(y - 1, c) !== id(y, c) ? 'major' : 'minor') : null;
      if (k !== kind) { if (kind) runs[kind].push(`M${start} ${y}H${c}`); kind = k; start = c; }
    }
  }
  return { major: runs.major.join(''), minor: runs.minor.join(''), counts: { major: runs.major.length, minor: runs.minor.length } };
}
const boxRegions = (cols, rows, bw, bh) => Array.from({ length: cols * rows }, (_, i) => Math.floor(Math.floor(i / cols) / bh) * Math.ceil(cols / bw) + Math.floor((i % cols) / bw));

// ---------------------------------------------------------------- G. motion
// Damped spring (mass m, stiffness k, damping c), unit step response, sampled evenly in time into CSS linear().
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
// place: about 9% overshoot like easeOutBack; settle: heavy, almost no overshoot; pop: celebratory; wobble: win only, never in play.
const SPRINGS = { place: { stiffness: 1200, damping: 42 }, settle: { stiffness: 300, damping: 28 }, pop: { stiffness: 700, damping: 24 }, wobble: { stiffness: 500, damping: 14 } };
// Landing keyframes; area is preserved at every key (sx * sy = 1): Lasseter 1987, "its volume remains constant".
function squash({ amount = 0.1, axis = 'y', origin = '50% 100%' } = {}) {
  const k = (s) => (axis === 'y' ? `scale(${(1 / s).toFixed(4)}, ${s.toFixed(4)})` : `scale(${s.toFixed(4)}, ${(1 / s).toFixed(4)})`);
  const keys = [{ offset: 0, s: 1 + amount * 0.6 }, { offset: 0.3, s: 1 - amount }, { offset: 0.6, s: 1 + amount * 0.25 }, { offset: 1, s: 1 }];
  return { origin, keyframes: keys.map(({ offset, s }) => ({ offset, transform: k(s), transformOrigin: origin })), scales: keys.map(({ s }) => s) };
}
// "Flexible parts should squash more and rigid parts less" (Lasseter 1987). Rigid materials get 0 and a different verb.
const SQUASH = { wood: 0.08, paper: 0.04, felt: 0.1, ceramic: 0, enamel: 0, metal: 0, neon: 0, slate: 0 };
// Park-Miller minimal standard generator, as the platform design guide suggests (s = s * 16807 % 2147483647).
function pm(seed) { let s = (seed >>> 0) % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }
function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
// Hand-drawn "line boil": edges subdivided every `step` px, vertices jittered by up to `amp` px, smoothed with quadratic
// curves through midpoints. Pre-bake `frames` paths and swap them (Baba Is You's sprites have 3 wobble frames, 0-2).
function boilFrames(points, { seed = 'boil', amp = 1.2, step = 10, frames = 3, closed = true } = {}) {
  const pts = [];
  const n = points.length, last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const [x0, y0] = points[i], [x1, y1] = points[(i + 1) % n];
    const k = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let j = 0; j < k; j++) pts.push([x0 + (x1 - x0) * j / k, y0 + (y1 - y0) * j / k]);
  }
  if (!closed) pts.push(points[n - 1]);
  const out = [], fmt = (v) => v.toFixed(2);
  for (let f = 0; f < frames; f++) {
    const r = pm(hashStr(seed + ':' + f));
    const q = pts.map(([x, y]) => { const a = r() * Math.PI * 2, d = amp * Math.sqrt(r()); return [x + d * Math.cos(a), y + d * Math.sin(a)]; });
    if (closed) {
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      let d = 'M' + mid(q[q.length - 1], q[0]).map(fmt).join(' ');
      for (let i = 0; i < q.length; i++) { const m = mid(q[i], q[(i + 1) % q.length]); d += 'Q' + q[i].map(fmt).join(' ') + ' ' + m.map(fmt).join(' '); }
      out.push(d + 'Z');
    } else out.push('M' + q.map((p) => p.map(fmt).join(' ')).join('L'));
  }
  return out;
}

// ---------------------------------------------------------------- H. ornament (guilloche, rosettes)
function gcd(a, b) { while (b) [a, b] = [b, a % b]; return a; }
function hypotrochoid(R, r, d, { cx = 0, cy = 0, scale = 1, steps = 720 } = {}) {   // integer R, r: the curve closes after 2*pi*r/gcd(R,r)
  const period = 2 * Math.PI * r / gcd(R, r);
  let path = '';
  for (let i = 0; i <= steps; i++) {
    const t = period * i / steps;
    const x = (R - r) * Math.cos(t) + d * Math.cos((R - r) / r * t), y = (R - r) * Math.sin(t) - d * Math.sin((R - r) / r * t);
    path += (i ? 'L' : 'M') + (cx + x * scale).toFixed(2) + ' ' + (cy + y * scale).toFixed(2);
  }
  return { d: path + 'Z', period, lobes: R / gcd(R, r) };
}

// ---------------------------------------------------------------- I. material recipes (housing only; the board stays flat)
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
// Slate: chalk dust = sparse light noise at low alpha over the slate colour (frame and tray only, never under digits).
function slateSVG({ w = 220, h = 220, base, dust = '#ffffff', seed = 9 }) {
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><filter id='s' x='0' y='0' width='100%' height='100%'>`
    + `<feTurbulence type='fractalNoise' baseFrequency='0.035 0.012' numOctaves='4' seed='${seed}' stitchTiles='stitch' result='n'/>`
    + `<feColorMatrix in='n' type='matrix' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.9 0 0 0 -0.42' result='a'/>`
    + `<feFlood flood-color='${dust}' flood-opacity='0.16' result='c'/><feComposite in='c' in2='a' operator='in'/></filter>`
    + `<rect width='100%' height='100%' fill='${base}'/><rect width='100%' height='100%' filter='url(#s)'/></svg>`;
}
// Neon: a tube is three stacked strokes (halo, glow, hot core); no blur filter, so it is cheap and safe to repaint.
function neonTube(d, { color, core = '#fff4fa', lit = true, width = 3 }) {
  const a = `fill='none' stroke-linecap='round' stroke-linejoin='round' vector-effect='non-scaling-stroke'`;
  if (!lit) return `<path d='${d}' ${a} stroke='${color}' stroke-width='${width + 1}' opacity='.9'/>`
    + `<path d='${d}' ${a} stroke='#ffffff' stroke-width='1' opacity='.55' transform='translate(-.03 -.03)'/>`;
  return `<path d='${d}' ${a} stroke='${color}' stroke-width='${width * 5}' opacity='.16'/>`
    + `<path d='${d}' ${a} stroke='${color}' stroke-width='${width * 2.2}' opacity='.5'/>`
    + `<path d='${d}' ${a} stroke='${core}' stroke-width='${width * 0.8}'/>`;
}
// Material layers per world (light and dark use the same recipe with the mode's tokens). Frame and ground only.
function materialCSS(name, t) {
  switch (WORLDS[name].material) {
    case 'wood': return { frame: svgURI(woodSVG({ base: t.frame, line: t.frameLo })) };
    case 'paper': return { frame: svgURI(paperSVG({ base: t.frame })) };
    case 'ceramic': return { frame: 'none', cellGloss: `linear-gradient(180deg,color-mix(in oklab,#fff 30%,transparent) 0 10%,transparent 10%)` };
    case 'enamel': return { frame: `linear-gradient(180deg,${t.frameHi},${t.frame} 45%,${t.frameLo})`, cellGloss: `linear-gradient(180deg,color-mix(in oklab,#fff 18%,transparent) 0 10%,transparent 10%)` };
    case 'neon': return { frame: 'none' };
    case 'slate': return { frame: svgURI(woodSVG({ base: t.frame, line: t.frameLo, freq: '0.004 0.11', seed: 11 })) };
    default: return { frame: 'none' };
  }
}
// Extends procedural-theming's housingCSS (same variables: --frame, --frame-hi, --frame-lo, --frame-rim, --radius) with an
// outer rim ring for silhouette on busy grounds, a flat contact shadow (no blur) and a texture slot.
const housingPlusCSS = (sel = '.housing') => `${sel}{position:relative;padding:clamp(8px,2.2vw,14px);border-radius:calc(var(--radius,14px) + 10px);`
  + `background:var(--frame-tex,none),var(--frame);background-size:auto;`
  + `box-shadow:inset 0 2px 0 var(--frame-hi),inset 0 -3px 0 var(--frame-lo),0 0 0 2px var(--frame-rim),0 6px 0 -1px color-mix(in oklab,var(--frame-rim) 55%,transparent)}\n`
  + `${sel}>.board{position:relative;background:var(--board);border-radius:var(--radius,14px);overflow:hidden;box-shadow:0 0 0 2px var(--frame-rim)}`;

// ---------------------------------------------------------------- J. worldCSS (three theme states)
function decl(t) { return Object.entries(t).map(([k, v]) => `--${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}:${v}`).join(';'); }
function worldCSS(name, scope = ':root') {
  const w = WORLDS[name];
  return `${scope}{color-scheme:light dark;${decl(w.light)}}\n`
    + `@media (prefers-color-scheme:dark){${scope}:not([data-theme=light]){${decl(w.dark)}}}\n`
    + `${scope}[data-theme=dark]{color-scheme:dark;${decl(w.dark)}}\n${scope}[data-theme=light]{color-scheme:light}`;
}

// ---------------------------------------------------------------- K. specimenHTML (one world, one mode, one screen)
// A 6x6 Latin-square board with 2x3 boxes showing every state: givens, entries, pencil marks, selection, peers, same value,
// one conflict, plus the piece alphabet, a status plate and a number pad. `fontCSS` lets a test inline @font-face rules.
function specimenHTML(name, mode, { fontCSS = '', cell = 'min(64px, calc((100vw - 2 * 16px - 2 * clamp(8px, 2.2vw, 14px)) / 6))' } = {}) {
  const w = WORLDS[name], t = w[mode], mat = materialCSS(name, t), dark = mode === 'dark';
  const G = [[1, 0, 0, 4, 0, 6], [0, 0, 6, 0, 2, 0], [2, 0, 0, 0, 0, 5], [0, 5, 0, 0, 0, 0], [0, 6, 0, 2, 0, 0], [5, 0, 2, 0, 6, 0]];
  const E = { '0,1': 2, '0,2': 5, '1,0': 4, '3,0': 6, '2,1': 4, '2,3': 6 };                 // player entries; (2,1)=4 clashes with (1,0)=4 in box 2
  const P = { '0,4': [3], '1,1': [1, 3], '1,3': [1, 3, 5], '2,2': [1, 3], '3,2': [1, 3, 4] };
  const sel = [2, 3], val = 6;
  const cells = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
    const g = G[r][c], e = E[r + ',' + c], v = g || e, cls = ['cell'];
    if ((Math.floor(r / 2) + Math.floor(c / 3)) % 2) cls.push('alt');
    const inBox = Math.floor(r / 2) === Math.floor(sel[0] / 2) && Math.floor(c / 3) === Math.floor(sel[1] / 3);
    if (r === sel[0] && c === sel[1]) cls.push('sel'); else if (v === val) cls.push('same'); else if (r === sel[0] || c === sel[1] || inBox) cls.push('peer');
    if (e) cls.push('entry');
    if (r === 2 && c === 1) cls.push('bad');
    const inner = v ? String(v) : (P[r + ',' + c] ? '<span class="pm">' + [1, 2, 3, 4, 5, 6].map((d) => `<i>${P[r + ',' + c].includes(d) ? d : ''}</i>`).join('') + '</span>' : '');
    cells.push(`<button class="${cls.join(' ')}" aria-label="row ${r + 1} column ${c + 1}${v ? ', ' + v : ''}${g ? ', given' : ''}">${inner}</button>`);
  }
  const ed = regionEdges(boxRegions(6, 6, 3, 2), 6, 6);
  const lines = name === 'nightmarket'
    ? `<path d="${ed.minor}" stroke="var(--grid-minor)" stroke-width="1" vector-effect="non-scaling-stroke" fill="none"/>` + neonTube(ed.major, { color: t.gridMajor, lit: dark, width: 2 }).replace(/'/g, '"')
    : `<path d="${ed.minor}" stroke="var(--grid-minor)" stroke-width="1" vector-effect="non-scaling-stroke" shape-rendering="crispEdges" fill="none"/>`
      + `<path d="${ed.major}" stroke="var(--grid-major)" stroke-width="3" stroke-linecap="square" vector-effect="non-scaling-stroke" fill="none"/>`;
  const deco = svgURI(`<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'>` + `<path d='${hypotrochoid(5, 3, 3, { cx: 24, cy: 24, scale: 3.4, steps: 240 }).d}' fill='none' stroke='${t.deco}' stroke-width='2'/></svg>`);
  return `<!DOCTYPE html><html lang="en" data-theme="${mode}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name} specimen</title><style>${fontCSS}
${worldCSS(name)}
*{box-sizing:border-box;min-width:0}
html,body{margin:0;background:var(--bg);color:var(--bg-ink);font:16px/1.5 Figtree,system-ui,sans-serif}
.band{height:40px;background:${deco} 0 0/48px 48px,var(--bg)}
h1{margin:8px 16px 14px;font:400 clamp(30px,7vw,44px)/1.05 '${w.display}',Figtree,sans-serif;letter-spacing:-.02em;color:var(--bg-ink)}
.wrap{padding:0 16px 24px;display:grid;justify-items:center;gap:18px}
${housingPlusCSS('.housing')}
.housing{--frame-tex:${mat.frame || 'none'};--radius:14px}
.grid{display:grid;grid-template-columns:repeat(6,var(--c));--c:${cell}}
.cell{all:unset;box-sizing:border-box;width:var(--c);height:var(--c);display:grid;place-items:center;background:var(--board);color:var(--ink);font:700 calc(var(--c)*.56)/1 'Atkinson Hyperlegible Next',Figtree,sans-serif;font-variant-numeric:tabular-nums;position:relative;cursor:pointer}
.cell.alt{background:var(--cell-alt)}
.cell.peer{background:var(--peer)}.cell.same{background:var(--same)}.cell.sel{background:var(--sel);box-shadow:inset 0 0 0 3px var(--focus)}
${mat.cellGloss ? `.cell{background-image:${mat.cellGloss}}` : ''}
.cell.entry{color:var(--entry);font-weight:400}
.cell.bad{color:var(--danger)}.cell.bad::after{content:"";position:absolute;right:3px;top:3px;border:7px solid transparent;border-top-color:var(--danger);border-right-color:var(--danger)}
.pm{display:grid;grid-template-columns:repeat(3,1fr);width:86%;height:86%;font:400 max(13px,calc(var(--c)*.25))/1 'Atkinson Hyperlegible Next',sans-serif;color:var(--ink-muted)}
.pm i{font-style:normal;display:grid;place-items:center}
.lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.plate{margin-top:10px;background:var(--board);color:var(--ink);border-radius:10px;padding:8px 12px;display:flex;justify-content:space-between;gap:12px;font-size:15px;box-shadow:0 0 0 2px var(--frame-rim)}
.plate b{color:var(--danger)}.plate span{color:var(--success)}
.pieces{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.pad{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.pad button{all:unset;width:44px;height:44px;display:grid;place-items:center;border-radius:12px;background:var(--board);color:var(--ink);font:700 20px 'Atkinson Hyperlegible Next',sans-serif;box-shadow:inset 0 -3px 0 var(--cell-alt),0 0 0 2px var(--frame-rim)}
</style></head><body><div class="band" aria-hidden="true"></div><h1>${name[0].toUpperCase() + name.slice(1)}</h1>
<main class="wrap"><div class="housing"><div class="board"><div class="grid" role="grid">${cells.join('')}</div>
<svg class="lines" viewBox="0 0 6 6" preserveAspectRatio="none" aria-hidden="true">${lines}</svg></div>
<div class="plate"><b>Box 2 has two 4s</b><span>12 of 36</span></div></div>
<div class="pieces">${PIECES.map((_, i) => pieceSVG(i, t.bg, 36)).join('')}</div>
<div class="pad">${[1, 2, 3, 4, 5, 6].map((d) => `<button>${d}</button>`).join('')}</div></main></body></html>`;
}

// ---------------------------------------------------------------- L. self-test
function selfTest(log = console.log, PT = null) {
  let bad = 0; const ok = (c, msg) => { if (!c) { bad++; log('FAIL ' + msg); } };
  ok(Math.abs(contrast('#000000', '#ffffff') - 21) < 1e-9, 'contrast black/white = 21');
  ok(Math.abs(contrast('#767676', '#ffffff') - 4.54) < 0.01, '#767676 on white = 4.54');
  ok(deltaE('#ffffff', '#000000') > 0.99 && deltaE('#ffffff', '#000000') < 1.01, 'OKLab L span');
  let rt = 0; for (const hx of ['#1747c2', '#ffd35c', '#228833', '#7f7f7f', '#ff4fa3']) { const [L, C, h] = hexToLch(hx); rt = Math.max(rt, deltaE(hx, lch(L, C, h))); }
  ok(rt < 0.004, 'hex -> OKLCH -> hex round trip within one 8-bit step, got ' + rt.toFixed(4));
  // worlds
  for (const [name, w] of Object.entries(WORLDS)) for (const mode of ['light', 'dark']) {
    const r = auditWorld(w, mode); ok(r.pass, `${name}/${mode}: ${r.fails.join('; ')}`);
    ok(Object.keys(w.light).join() === Object.keys(w.dark).join(), `${name} light/dark keys match`);
  }
  // pieces
  let minDE = Infinity;
  for (let i = 0; i < PIECES.length; i++) for (let j = i + 1; j < PIECES.length; j++) minDE = Math.min(minDE, deltaE(PIECES[i].fill, PIECES[j].fill));
  ok(minDE > 0.15, 'piece colours pairwise deltaEOK > 0.15, got ' + minDE.toFixed(3));
  ok(PIECES.every((p) => contrast(p.fill, onColor(p.fill)) >= 4.5), 'every piece has a 4.5:1 glyph colour');
  ok(new Set(PIECES.map((p) => p.shape)).size === PIECES.length, 'one silhouette per colour');
  // layout: 360 px phone, platform 16 px gutters, procedural-theming frame (8 px at 360)
  ok(maxCols({ vw: 360 }) === 7 && maxCols({ vw: 360, gap: 1 }) === 6, '360 px: 7 columns at 44 px only when lines are an overlay (gap 0); 6 with 1 px gaps');
  ok(maxCols({ vw: 400 }) === 7 && maxCols({ vw: 412 }) === 8 && maxCols({ vw: 320 }) === 6, '44 px columns: 320 px fits 6, 360-400 px fit 7, 412 px fits 8');
  ok(boardFit({ cols: 9, vw: 360 }).cell === 34 && !boardFit({ cols: 9, vw: 360 }).touchOK, '9x9 at 360 px gives 34 px cells (below 44, above 2.5.8\'s 24)');
  ok(boardFit({ cols: 9, vw: 1240 }).cell === 64, 'desktop caps at 64 px');
  ok(boardFit({ cols: 6, vw: 360 }).cell === 52 && boardFit({ cols: 6, vw: 360 }).pencilOK && !boardFit({ cols: 7, vw: 360 }).pencilOK, '6 columns at 360 px: 52 px cells with 13 px pencil marks; 7 columns: 44 px, pencil marks too small');
  const e6 = regionEdges(boxRegions(6, 6, 3, 2), 6, 6);
  ok(e6.counts.major === 3 && e6.counts.minor === 7, `6x6 with 2x3 boxes: 3 major and 7 minor runs, got ${e6.counts.major}/${e6.counts.minor}`);
  const e9 = regionEdges(boxRegions(9, 9, 3, 3), 9, 9);
  ok(e9.counts.major === 4 && e9.counts.minor === 12, `9x9 sudoku: 4 major and 12 minor runs, got ${e9.counts.major}/${e9.counts.minor}`);
  const jig = [0, 0, 1, 0, 1, 1, 2, 2, 1]; const ej = regionEdges(jig, 3, 3);
  ok(ej.counts.major > 0 && !/NaN/.test(ej.major + ej.minor), 'irregular regions produce edges');
  // boil
  const sq = [[10, 10], [90, 10], [90, 90], [10, 90]];
  const f1 = boilFrames(sq, { seed: 'a' }), f2 = boilFrames(sq, { seed: 'a' });
  ok(f1.length === 3 && f1.join() === f2.join(), 'boil frames deterministic, 3 frames');
  ok(new Set(f1).size === 3 && !/NaN|Infinity/.test(f1.join()), 'boil frames differ and are finite');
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
  const sqk = squash({ amount: 0.12 });
  ok(sqk.keyframes.every((kf) => { const [a, b] = kf.transform.match(/[\d.]+/g).map(Number); return Math.abs(a * b - 1) < 1e-3; }), 'squash keeps sx*sy = 1');
  const hy = hypotrochoid(7, 3, 5, { steps: 2000 }); const pts = hy.d.match(/[ML](-?[\d.]+) (-?[\d.]+)/g);
  const first = pts[0].slice(1).split(' ').map(Number), lastp = pts[pts.length - 1].slice(1).split(' ').map(Number);
  ok(Math.hypot(first[0] - lastp[0], first[1] - lastp[1]) < 0.01 && hy.lobes === 7, 'hypotrochoid closes; R=7, r=3 gives 7 lobes');
  // recipes: no double quote in any value (safe inside style=""), no NaN
  for (const name of Object.keys(WORLDS)) for (const mode of ['light', 'dark']) {
    const vals = Object.values(materialCSS(name, WORLDS[name][mode]));
    ok(vals.every((v) => !v.includes('"') && !/NaN|undefined/.test(v)), `${name}/${mode} recipe quoting`);
    const html = specimenHTML(name, mode); ok(html.startsWith('<!DOCTYPE html>') && !/NaN|undefined/.test(html), `${name}/${mode} specimen`);
  }
  ok(worldCSS('workshop').includes('--frame-rim:#3b2008') && worldCSS('workshop').includes('[data-theme=dark]'), 'worldCSS uses house token names and three states');
  // bridge to procedural-theming: derive state roles for generator themes and audit them
  if (PT && PT.makeTheme) {
    const N = +(typeof process !== 'undefined' && process.env && process.env.VA_N) || 200; let pass = 0, total = 0; const t0 = Date.now(); const fails = [];
    for (let i = 0; i < N; i++) { const th = PT.makeTheme('va-' + i); for (const mode of ['light', 'dark']) { total++; const s = stateLayer(th.color[mode], mode); if (s.ok) pass++; else if (fails.length < 3) fails.push(`va-${i}/${mode}: ${(s.audit ? s.audit.fails : [s.reason]).slice(0, 2).join('; ')}`); } }
    log(`stateLayer over ${N} generator seeds x 2 modes: ${pass}/${total} pass (${((Date.now() - t0) / total).toFixed(1)} ms each)`);
    fails.forEach((f) => log('  ' + f));
    ok(pass === total, 'stateLayer passes on every generator theme');
    if (PT.minPairDE) log(`piece alphabet min deltaEOK: normal ${PT.minPairDE(PIECES.map((p) => p.fill)).toFixed(3)}, protan ${PT.minPairDE(PIECES.map((p) => p.fill), 'protan').toFixed(3)}, deutan ${PT.minPairDE(PIECES.map((p) => p.fill), 'deutan').toFixed(3)}`);
  }
  log(bad ? `${bad} check(s) failed` : 'self-test: all checks passed');
  return bad;
}

return { SERIES, WORLDS, PIECES, STATE_RULES, STATE_SEPARATION, GOOGLE_FONTS_HREF, contrast, deltaE, oklab, hexToLch, lch, onColor,
  auditStates, auditWorld, stateLayer, boardFit, maxCols, frameFor, regionEdges, boxRegions, pm, hashStr, boilFrames,
  springValue, springLinear, SPRINGS, squash, SQUASH, hypotrochoid, svgURI, woodSVG, paperSVG, slateSVG, neonTube, materialCSS,
  housingPlusCSS, pieceSVG, rimFor, starPath, worldCSS, specimenHTML, selfTest };
});
if (typeof module === 'object' && module.exports && typeof require !== 'undefined' && require.main === module) {
  let PT = null; try { PT = require('./procedural-theming.code.js'); } catch (e) { console.log('procedural-theming.code.js not found: bridge test skipped'); }
  process.exitCode = module.exports.selfTest(console.log, PT) ? 1 : 0;
}
