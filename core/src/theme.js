/* PZ.theme: the house colours, "Light as material": five world inputs (band, tile, ink, fill, glow) or a hue give every
 * --pz-* token for light, dark and high contrast, in @layer pz. One derivation, made in OKLCH and judged on the final
 * hex: a token that fails its §2.7 pair moves in lightness only, and a moved owner colour is a note (console and
 * __qa.warnings, never the page). The mode follows the platform's data-theme, then prefers-color-scheme; no in-page
 * theme switch. High contrast follows the Colours setting or prefers-contrast: more. Contract: core/API.md §3.4, §2.7.
 * API
 *   init({prefs, seed, hue, ground, pieces, regions, theme, tokens}) -> {palette, mode, notes}
 *     theme = CONFIG.theme: {band, tile, ink, fill, glow, hue, ground, light: Mode, dark: Mode, radius: 0-30, font};
 *     a colour is '#rrggbb', 'oklch(L C h)' or [L, C, h]; Mode = {input or TOKENS name: colour} for that mode only.
 *     Missing inputs come from the hue (else the seed's hue); dark derives from the light inputs.
 *   palette({seed, hue, ground, pieces, regions, inputs, world: {light, dark}}) -> {seed, hue, inputs, light, dark,
 *     contrast, weak, audit, notes}   pure; weak.light/dark: the fill is pale on the tiles, so filled tiles get an ink edge
 *   css(palette) -> string; mode() -> 'light'|'dark'; color(name, mode?) -> hex; tokens(mode?) -> {name: hex}
 *   reducedMotion() -> bool; highContrast() -> bool; subscribe(fn({mode, colors, motion})) -> unsubscribe; TOKENS, INPUTS
 *   pure: contrast(a, b), oklch(L, C, h), deltaE(a, b), onColor(fill, {hue, target}), audit(tokens) -> {ok, failures}
 * Game CSS is unlayered and wins over @layer pz: restyle there, and set --pz-dur/--pz-dur-fast only inside
 * :root:not([data-pz-motion=reduce]), or reduced motion stops working.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design-system/direction-c2/DESIGN.md §6 (derive, the 14 pairs, pink and lemon), jury-2/VERDICT.md;
 * research/design/procedural-theming.code.js (maths, CVD); research/platform/probe-runtime.md */
(function (PZ) {
  'use strict';
  if (PZ.theme) { console.warn('PZ.theme loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, T = TypeError) => new T('PZ.theme.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const note = (list, x) => { console[list === 'errors' ? 'error' : 'warn'](x); try { PZ.config.qa()[list].push(String(x)); } catch (e) { /* no config */ } };

  // ---- colour maths on 8-bit hex: linear sRGB, OKLab (Ottosson 2021 matrices), WCAG 2 contrast, deltaEOK
  function norm(x, fn = 'color', name) { // '#rgb' or '#rrggbb' -> '#rrggbb'; fn and name make the error say where
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(x);
    if (!m) throw err(fn, (name ? name + ' must be' : 'expected') + ' #rgb or #rrggbb', x);
    return '#' + (m[1].length < 6 ? m[1].replace(/./g, '$&$&') : m[1]).toLowerCase();
  }
  function rgb(x) { // hex -> linear sRGB
    const s = norm(x);
    return [1, 3, 5].map((i) => { const v = parseInt(s.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  }
  function lab([r, g, b]) {
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
  }
  function lin(L, C, h) { // OKLCH -> linear sRGB, maybe out of gamut
    const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
      s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  }
  const fits = (c) => c.every((v) => v >= -1e-6 && v <= 1 + 1e-6);
  function oklch(L, C, h) { // -> hex; an out-of-gamut colour loses chroma at constant L and h (binary search)
    if (![L, C, h].every(Number.isFinite)) throw err('oklch', 'L, C and h must be numbers', [L, C, h]);
    L = cl(L); let lo = Math.min(Math.max(0, C), 0.5), hi = lo; // sRGB chroma stays under 0.33, so 0.5 is always outside
    if (!fits(lin(L, lo, h))) { lo = 0; for (let j = 0; j < 24; j++) { const m = (lo + hi) / 2; if (fits(lin(L, m, h))) lo = m; else hi = m; } }
    const byte = (v) => Math.round(cl(v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255).toString(16).padStart(2, '0');
    return '#' + lin(L, lo, h).map((v) => byte(cl(v))).join('');
  }
  const lum = (x) => { const [r, g, b] = rgb(x); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  function contrast(a, b) { const A = lum(a), B = lum(b); return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05); }
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const deltaE = (a, b) => dist(lab(rgb(a)), lab(rgb(b))); // CSS Color 4: one just-noticeable difference is 0.02
  // Viénot 1999 protan / deutan simulation (DaltonLens sRGB-adapted LMS): red and green collapse into one value
  const CVD = { protan: [0.1123828, 0.004005768], deutan: [0.2927501, -0.02233659] };
  const sim = ([r, g, b], [k, d]) => { const y = cl(k * r + (1 - k) * g); return [y, y, cl(b + d * (r - g))]; };
  function minDE(hexes, cvd) { // smallest pairwise deltaEOK, optionally under simulation
    const p = hexes.map((x) => lab(cvd ? sim(rgb(x), cvd) : rgb(x)));
    let m = Infinity;
    p.forEach((a, j) => p.slice(j + 1).forEach((b) => { m = Math.min(m, dist(a, b)); }));
    return m;
  }
  const lch = (x) => { const [L, a, b] = lab(rgb(x)); return [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; };

  // ---- the audit contract (API.md §2.7) as 'token need backgrounds'. region-* means every region; on-piece-N pairs
  // with piece-N. The generator, the owner's colours and the audit all read this one table, so they can't drift apart.
  const STATES = 'cell cell-alt sel peer same'; // every tile fill a value, a pencil mark or a conflict digit can sit on
  const RULES = ['ink 7 bg surface mark ' + STATES + ' region-*', 'ink-muted 4.5 bg surface ' + STATES, 'edge 3 bg surface',
    'on-band 4.5 band', 'on-band-2 4.5 band', 'on-primary 4.5 primary', 'accent 3 bg surface', 'on-accent 4.5 accent', 'accent-text 4.5 bg surface',
    'focus 3 bg surface cell', 'grid 3 cell cell-alt', 'grid-strong 3 cell', 'entry 4.5 ' + STATES, 'fill-edge 3 cell', 'on-fill 4.5 fill',
    'sel-ring 3 sel cell', 'ok 4.5 bg surface cell', 'warn 4.5 bg surface cell', 'bad 4.5 bg surface ' + STATES, 'piece-edge 3 cell',
    'on-piece-* 4.5 piece-*'].map((r) => r.split(' '));
  const GROUNDS = ('bg surface mark ' + STATES).split(' '); // each must leave room for 7:1 text
  const Q = { pieces: 0.1, cvd: 0.04, regions: 0.03 }; // deltaEOK floors: pieces, pieces under CVD, adjacent regions
  const many = (t, p) => Object.keys(t).filter((k) => k.startsWith(p) && /^\d+$/.test(k.slice(p.length)));
  const bgs = (bg, t, n) => bg.flatMap((b) => (!b.endsWith('*') ? [b] : n ? [b.replace('*', n)] : many(t, b.slice(0, -1))));
  function audit(tokens) {
    const t = flat(tokens), failures = [];
    const fail = (pair, x, need) => { if (x < need) failures.push({ pair, ratio: Math.floor(x * 1000) / 1000, need }); };
    for (const [fg, need, ...bg] of RULES) {
      const per = fg.endsWith('*');
      for (const f of per ? many(t, fg.slice(0, -1)) : [fg]) {
        for (const b of bgs(bg, t, per && f.slice(fg.length - 1))) fail(f + '/' + b, t[f] && t[b] ? contrast(t[f], t[b]) : 0, +need);
      }
    }
    const ps = many(t, 'piece-').map((k) => t[k]);
    fail('pieces', minDE(ps), Q.pieces); fail('pieces protan', minDE(ps, CVD.protan), Q.cvd); fail('pieces deutan', minDE(ps, CVD.deutan), Q.cvd);
    // every pair of regions, by number (SYNTHESIS C9): a graph colouring can put any two tints side by side
    const rs = many(t, 'region-').sort((a, b) => a.slice(7) - b.slice(7));
    rs.forEach((a, j) => rs.slice(j + 1).forEach((b) => fail(a + '/' + b, deltaE(t[a], t[b]), Q.regions)));
    return { ok: !failures.length, failures };
  }

  // ---- solving: a colour walks OKLCH lightness in 0.005 steps until rule + 0.02 holds on the final hex of every
  // background. Steps and margin keep a last-digit maths difference between engines from flipping a hex.
  const STEP = 0.005, MARGIN = 0.02;
  function walk(x, dir, against, need) { // dir -1 walks darker, +1 lighter
    const [L0, C, h] = lch(x);
    for (let j = 0; j <= 200; j++) {
      const L = L0 + dir * j * STEP; if (L < 0 || L > 1) break;
      const y = j ? oklch(L, C, h) : x; if (against.every((b) => contrast(y, b) >= need + MARGIN)) return y;
    }
    return dir < 0 ? '#000000' : '#ffffff';
  }
  function onColor(fill, { hue = 0, target = 4.5 } = {}) { // tinted near-white, near-black, white, black; the last two always give 4.58+
    for (const c of [oklch(0.985, 0.01, hue), oklch(0.2, 0.02, hue), '#ffffff', '#000000']) if (contrast(c, fill) >= target + MARGIN) return c;
    return contrast('#ffffff', fill) >= contrast('#000000', fill) ? '#ffffff' : '#000000';
  }
  const TOL = ['#4477aa', '#ee6677', '#228833', '#ccbb44', '#66ccee', '#aa3377']; // Paul Tol "bright" without grey
  const OKABE = ['#e69f00', '#56b4e9', '#009e73', '#f0e442', '#0072b2', '#d55e00']; // Okabe–Ito without reddish purple
  const GROUND = { tint: [0.972, 0.014], white: [0.997, 0.003], field: [0.93, 0.045] }; // the light page: L, most C
  const INPUTS = Object.freeze(['band', 'tile', 'ink', 'fill', 'glow']);
  const DEF = (h) => ({ band: [0.36, 0.11, h], tile: [0.96, 0.02, 85], ink: [0.22, 0.03, h], fill: [0.5, 0.13, h], glow: [0.88, 0.14, 85] });
  const DARK = { band: ([L, C, h]) => [Math.min(0.33, L), C * 0.85, h], tile: ([, C, h]) => [0.255, Math.min(0.02, Math.max(0.012, C * 0.4)), h],
    ink: ([, , h]) => [0.955, 0.01, h], fill: ([L, C, h]) => [Math.max(0.74, L), C, h], glow: ([L, C, h]) => [Math.max(0.8, L), C, h] };
  function parse(v) { // '#rgb', '#rrggbb', 'oklch(L C h)' with L as 0-1 or a percentage, or [L, C, h] -> hex, else null
    try {
      if (Array.isArray(v)) return v.length === 3 ? oklch(...v) : null;
      const m = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(deg)?\s*\)$/i.exec(v);
      return m ? oklch(m[1] / (m[2] ? 100 : 1), +m[3], +m[4]) : norm(v);
    } catch (e) { return null; }
  }
  // One mode from its five inputs ([L, C, h] each). Grounds first (each leaves room for 7:1 text), then every RULES
  // foreground in table order, then the on-colours from the final fills. hc: the high-contrast set (C2 §11).
  function build(D, I, hc, ground, pieces, regions, st, own = {}) { // I: hex (used as is) or [L, C, h] per input
    const A = {}, t = {}, dir = D ? 1 : -1, X = (k, v) => { t[k] = Array.isArray(v) ? oklch(...v) : v; };
    for (const k of INPUTS) A[k] = Array.isArray(I[k]) ? I[k] : lch(I[k]);
    const [bL, bC, h] = A.band, g = A.glow, gr = GROUND[ground], pole = hc ? (D ? [0.99, 0, 0] : [0.13, 0, 0]) : null;
    const hf = D ? [0.9, Math.min(0.08, g[1]), g[2]] : [0.3, Math.min(0.08, bC), h]; // high contrast: one light, one fill
    const tile = hc ? [D ? 0.12 : 1, 0, 0] : A.tile, th = tile[2], page = hc ? tile : D ? [0.165, Math.min(0.03, bC * 0.3), h] : [gr[0], Math.min(gr[1], tile[1]), th];
    X('bg', page); X('surface', hc ? tile : D ? [0.225, 0.02, h] : [0.995, 0.004, th]); X('cell', hc ? tile : I.tile);
    X('band', hc && D ? [0.3, bC, h] : I.band); X('board', pole || [D ? 0.12 : 0.27, bC * (D ? 0.35 : 0.55), h]);
    const c = lch(t.cell)[0], [pL, pC] = page, sh = (d, C) => [pL + dir * d, C, th];
    X('cell-alt', [c + dir * 0.035, 0.02, th]); X('peer', [c + dir * 0.04, 0.025, th]); X('same', [c + dir * 0.09, 0.06, g[2]]); X('sel', [c + dir * 0.13, 0.09, h]);
    X('mark', D ? [0.37, Math.min(0.09, bC * 0.8), h] : [0.92, g[1] * 0.6, g[2]]); // dark: the band's hue, never a muddy olive
    for (let k = 0; k < regions; k++) { // regions 9-12 sit between the first 8 hues, in a darker band (C9: every pair differs)
      X('region-' + (k + 1), [(D ? 0.33 : 0.915) + (k < 8 ? ((k % 3) - 1) * 0.02 : -0.055), 0.055, h + k * 45 + (k < 8 ? 0 : 22.5)]);
    }
    for (const k in own) if (GROUNDS.includes(k)) t[k] = own[k];
    const room = (k) => { const p = D ? '#ffffff' : '#000000'; if (t[k] && contrast(t[k], p) < 7 + MARGIN) t[k] = walk(t[k], -dir, [p], 7); };
    GROUNDS.concat(many(t, 'region-')).forEach(room);
    const [iL, iC, ih] = pole || A.ink;
    X('ink', pole || I.ink); X('ink-muted', hc ? t.ink : [iL + (pL - iL) * 0.42, iC, ih]); X('edge', [0.55, 0.03, h]);
    X('grid', [c + dir * 0.2, tile[1], th]); X('grid-strong', [D ? 0.78 : 0.42, 0.03, h]); X('line', sh(0.15, 0.015)); X('rule', sh(0.095, 0.015));
    X('well', sh(0.068, pC + 0.01)); X('tick', sh(0.2, 0.01)); X('art', [bL + (D ? 0.1 : 0.12), bC, h]);
    for (const k of ['glow', 'accent', 'accent-text']) X(k, hc ? hf : I.glow);
    X('focus', D ? t.glow : t.band); X('sel-ring', t.focus); X('entry', [D ? 0.8 : 0.42, Math.min(0.12, bC), h]); X('fill', hc ? hf : I.fill);
    X('ok', [D ? 0.78 : 0.5, 0.14, st[0]]); X('warn', [D ? 0.82 : 0.55, 0.14, st[1]]); X('bad', [D ? 0.72 : 0.5, 0.19, st[2]]);
    const fL = D ? 0.36 : 0.62; X('frame', [fL, 0.06, h]); X('frame-hi', [fL + 0.08, 0.05, h]); X('frame-lo', [fL - 0.08, 0.06, h]);
    pieces.forEach((p, k) => { t['piece-' + (k + 1)] = p; }); X('piece-edge', [D ? 0.9 : 0.25, 0.02, h]);
    for (const k in own) if (!GROUNDS.includes(k)) t[k] = own[k];
    t.primary = t.band;
    const weak = contrast(t.fill, t.cell) < 3; // a pale fill keeps its colour and gets an ink edge (C2: pink, lemon)
    if (!own['fill-edge']) t['fill-edge'] = weak ? t.ink : t.fill;
    for (const [fg, need, ...bg] of RULES) { // every foreground in table order; a failing one walks away from its grounds
      const b = bgs(bg, t).map((k) => t[k]);
      if (!fg.includes('*') && !fg.startsWith('on-') && t[fg] && b.some((y) => contrast(t[fg], y) < +need)) t[fg] = walk(t[fg], dir, b, +need);
    }
    const on = (k, x) => { if (!own['on-' + k]) t['on-' + k] = onColor(t[k], { hue: lch(t[k])[2], target: x }); };
    on('band', hc ? 7 : 4.5); on('primary', hc ? 7 : 4.5); on('accent', 4.5); on('fill', 4.5);
    const ci = contrast(t.ink, t.fill); // ink on the fill when it reads at least as well (C2: best of black, white, ink)
    if (!own['on-fill'] && ci >= 4.5 + MARGIN && ci >= contrast(t['on-fill'], t.fill)) t['on-fill'] = t.ink;
    const ob = lch(t['on-band']), b0 = lch(t.band)[0]; // the band's second voice: as soft as the band allows
    if (!own['on-band-2']) t['on-band-2'] = walk(oklch(ob[0] + (b0 - ob[0]) * 0.3, ob[1], ob[2]), ob[0] > b0 ? 1 : -1, [t.band], hc ? 7 : 4.6);
    pieces.forEach((p, k) => on('piece-' + (k + 1), 4.5));
    return [t, weak];
  }
  function hash(s) { // xmur3's first output, the same as PZ.rng.hash
    let h = 1779033703 ^ s.length;
    for (let j = 0; j < s.length; j++) h = Math.imul(h ^ s.charCodeAt(j), 3432918353), h = h << 13 | h >>> 19;
    h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
    return (h ^ h >>> 16) >>> 0;
  }
  const kebab = (k) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()).replace(/([a-z])(\d)/, '$1-$2');
  function flat(t) { // camelCase or kebab names -> kebab; hex only, so css() output can't be broken by a value
    const o = {};
    for (const k of Object.keys(t || {})) {
      const n = kebab(k);
      if (!/^[a-z][a-z0-9-]*$/.test(n)) throw err('tokens', 'bad token name', k);
      o[n] = norm(t[k], 'tokens', n);
    }
    return o;
  }
  function finish(p, light, dark, con) { // audit all four variants, then freeze
    const failures = [], F = Object.freeze;
    [['light', light], ['dark', dark], ['light-contrast', { ...light, ...con.light }], ['dark-contrast', { ...dark, ...con.dark }]]
      .forEach(([mode, t]) => audit(t).failures.forEach((f) => failures.push({ mode, ...f })));
    return F({ ...p, light: F(light), dark: F(dark), contrast: F({ light: F(con.light), dark: F(con.dark) }),
      audit: F({ ok: !failures.length, failures: F(failures) }), notes: F(p.notes || []) });
  }
  const why = (k) => { const r = RULES.find((x) => x[0] === k); return r ? 'it keeps ' + r[1] + ':1 on ' + r.slice(2).join(', ').replace(/, ([^,]*)$/, ' and $1') : 'its pairs keep WCAG AA contrast'; };
  function palette(o) {
    const { seed = 'pz', hue, ground = 'tint', pieces = 'tol', regions = 8, inputs: In, world: W } = o || {};
    if (!GROUND[ground]) throw err('palette', "ground must be 'tint', 'white' or 'field'", ground, RangeError);
    if (hue != null && !Number.isFinite(hue)) throw err('palette', 'hue must be a number of degrees', hue);
    if (!(Number.isInteger(regions) && regions >= 0 && regions <= 12)) throw err('palette', 'regions must be 0 to 12', regions, RangeError);
    const ps = pieces === 'tol' ? TOL : pieces === 'okabe' ? OKABE : pieces;
    if (!Array.isArray(ps) || ps.length !== 6) throw err('palette', "pieces must be 'tol', 'okabe' or 6 hex colours", pieces);
    const notes = [], say = (m) => notes.push(m), q = JSON.stringify, n = hash(String(seed)), ins = {};
    const read = (v, at) => { const x = parse(v); if (!x) say(`${at} is ${q(v)}. Fix: write a colour like "#3a7bd5" or "oklch(0.6 0.15 250)".`); return x; };
    for (const k of Object.keys(In || {})) if (In[k] != null) { const x = read(In[k], 'CONFIG.theme.' + k); if (x) ins[k] = x; }
    const h = hue != null ? ((hue % 360) + 360) % 360 : ins.band ? Math.round(lch(ins.band)[2]) : n % 360, base = DEF(h), I = {};
    for (const k of INPUTS) I[k] = ins[k] || base[k];
    const arr = (v) => (Array.isArray(v) ? v : lch(v)), ok = ps.map((x) => norm(x, 'palette', 'each piece')), out = {}, con = {}, weak = {};
    for (const [m, D] of [['light', false], ['dark', true]]) { // this mode's inputs and own tokens; dark derives from the light inputs
      const at = 'CONFIG.theme.' + m, w = W && W[m] && typeof W[m] == 'object' ? W[m] : {}, M = {}, own = {};
      for (const k of INPUTS) M[k] = D ? DARK[k](arr(I[k])) : I[k];
      for (const k of Object.keys(w)) {
        if (!INPUTS.includes(k) && !TOKENS.includes(k)) { say(`${at}.${k} is not a colour this page uses. Fix: use ${INPUTS.join(', ')} or a name in PZ.theme.TOKENS.`); continue; }
        const x = read(w[k], at + '.' + k);
        if (x && (k === 'band' || k === 'tile' || k === 'glow')) M[k] = x; else if (x) own[k] = M[k] = x;
      }
      const [t, wk] = build(D, M, false, ground, ok, regions, [150, 70, 27], own), [x] = build(D, M, true, ground, OKABE, regions, [165, 77, 48]);
      for (const k in own) if (t[k] !== own[k]) say(`${at}.${k} ${q(w[k])} was changed to "${t[k]}" so ${why(k)}. Fix: use "${t[k]}", or a colour further from its background.`);
      if (!D) for (const [k, tk] of [['ink', 'ink'], ['tile', 'cell']]) {
        if (ins[k] && !own[k] && t[tk] !== ins[k]) say(`CONFIG.theme.${k} ${q(In[k])} was changed to "${t[tk]}" in light mode so ${k === 'ink' ? why('ink') : 'text keeps 7:1 on it'}. Fix: use that colour, or one further from the ${k === 'ink' ? 'tiles' : 'ink'}.`);
      }
      const c = {};
      for (const k in x) if (x[k] !== t[k]) c[k] = x[k];
      out[m] = t; con[m] = c; weak[m] = wk;
    }
    if (W) for (const k of Object.keys(W)) if (k !== 'light' && k !== 'dark') say(`CONFIG.theme.${k} is not a mode. Fix: put colours in light and dark.`);
    const hexIn = {};
    for (const k of INPUTS) hexIn[k] = Array.isArray(I[k]) ? oklch(...I[k]) : I[k];
    return finish({ seed: String(seed), hue: h, inputs: Object.freeze(hexIn), weak: Object.freeze(weak), notes }, out.light, out.dark, con);
  }
  const FIXED = '--pz-radius:14px;--pz-radius-sm:10px;--pz-stroke:2px;--pz-focus-w:3px;' +
    '--pz-font:"Archivo",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--pz-font-num:var(--pz-font,system-ui);' +
    '--pz-font-display:var(--pz-font,system-ui);--pz-font-voice:"Newsreader","Iowan Old Style",Charter,Georgia,serif;' +
    '--pz-font-mono:"IBM Plex Mono",ui-monospace,Menlo,monospace;--pz-dur:180ms;--pz-dur-fast:100ms;--pz-ease:cubic-bezier(.16,1,.3,1);' +
    '--pz-ease-back:cubic-bezier(.34,1.56,.64,1);--pz-target:44px;--pz-target-min:24px;--pz-gutter:16px;--pz-spring:linear(0,.135,.395,.66,.869,' +
    '1.003,1.069,1.087,1.077,1.055,1.031,1.013,1,.994,.992,.993,.995,.997,.999,1)';
  function css(p) { // 5 blocks keyed on html data-pz-*; no light-dark(), which Safari < 17.5 lacks
    const d = (t) => Object.entries(flat(t)).map(([k, v]) => '--pz-' + k + ':' + v).join(';'), c = p.contrast || {};
    const M = '[data-pz-mode=dark]', K = '[data-pz-colors=contrast]';
    return '@layer pz{:root{color-scheme:light;' + FIXED + ';' + d(p.light) + '}\n:root' + M + '{color-scheme:dark;' + d(p.dark) + '}\n' +
      ':root:not(' + M + ')' + K + '{' + d(c.light) + '}\n:root' + M + K + '{' + d(c.dark) + '}\n' +
      ':root[data-pz-motion=reduce]{--pz-dur:0ms;--pz-dur-fast:0ms}}';
  }

  // ---- live state: effective mode, colours and motion, written to <html> and sent to subscribers on change
  const root = () => (typeof document === 'object' && document ? document.documentElement : null);
  const MQ = {}; // one live MediaQueryList per query, made on first use: color() may run per cell in a canvas redraw
  const mq = (q) => { if (!(q in MQ)) try { MQ[q] = matchMedia(q); } catch (e) { MQ[q] = null; } return MQ[q]; }; // missing or throwing: null
  const QS = ['(prefers-color-scheme: dark)', '(prefers-reduced-motion: reduce)', '(prefers-contrast: more)'];
  let P = null, prefs = null, unPrefs = null, last = '', watching = false;
  const subs = new Set();
  const pref = (k, d) => { if (!prefs) return d; try { return prefs.get(k) || d; } catch (e) { return d; } }; // no throw per color() call
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k); // so 'constructor' is not a token
  const on = (q) => { const m = mq(q); return !!(m && m.matches); };
  function mode() { // data-theme (platform), then prefers-color-scheme, then light
    const el = root(), t = el && el.getAttribute('data-theme');
    return t === 'light' || t === 'dark' ? t : on(QS[0]) ? 'dark' : 'light';
  }
  function reducedMotion() { // prefs 'reduce' or 'full' decide; 'auto', or any unknown value, follows the OS
    const m = pref('motion', 'auto');
    return m === 'reduce' || (m !== 'full' && on(QS[1]));
  }
  const highContrast = () => pref('colors') === 'contrast' || on(QS[2]);
  function apply(force) {
    const s = Object.freeze({ mode: mode(), colors: highContrast() ? 'contrast' : 'standard', motion: reducedMotion() ? 'reduce' : 'full' });
    const el = root(), key = s.mode + s.colors + s.motion;
    if (el) for (const k of ['mode', 'motion', 'colors']) if (el.getAttribute('data-pz-' + k) !== s[k]) el.setAttribute('data-pz-' + k, s[k]); // only on change
    if (key === last && !force) return;
    last = key;
    subs.forEach((fn) => { try { fn(s); } catch (x) { note('errors', x); } });
  }
  function watch(el) { // data-theme arrives 50-181 ms late, and the system scheme can change while the page is open
    if (watching) return;
    watching = true;
    try { new MutationObserver(() => apply()).observe(el, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) { /* none */ }
    for (const q of QS) try { mq(q).addEventListener('change', () => apply()); } catch (e) { /* none */ }
  }
  function init(o) {
    o = o || {};
    const th = o.theme || {}, ins = {};
    for (const k of INPUTS) if (th[k] != null) ins[k] = th[k];
    let p = palette({ ...o, hue: o.hue ?? th.hue, ground: o.ground ?? th.ground, inputs: ins, world: o.world || (o.theme ? { light: th.light, dark: th.dark } : null) });
    if (o.tokens) { // the game's own colours over the generated ones; a mistyped shape throws rather than doing nothing
      const T = o.tokens, C = T.contrast || {}, mix = (a, b) => ({ ...a, ...flat(b) });
      const shape = (x, ok) => { for (const k of Object.keys(x)) if (!ok.includes(k)) throw err('init', 'tokens takes { light, dark, contrast: { light, dark } }', k); };
      shape(T, ['light', 'dark', 'contrast']); shape(C, ['light', 'dark']);
      p = finish(p, mix(p.light, T.light), mix(p.dark, T.dark), { light: mix(p.contrast.light, C.light), dark: mix(p.contrast.dark, C.dark) });
    }
    // radius and font from CONFIG.theme; a value that could break the CSS is refused with a note
    let shape = '';
    const r = th.radius, f = typeof th.font == 'string' ? th.font.trim() : th.font;
    if (Number.isInteger(r) && r >= 0 && r <= 30) shape += '--pz-radius:' + r + 'px;--pz-radius-sm:' + Math.round(r * 5 / 7) + 'px;';
    else if (r != null) note('warnings', `CONFIG.theme.radius is ${JSON.stringify(r)}. Fix: use a whole number from 0 to 30.`);
    if (f && /^[\w -]{1,40}$/.test(f)) shape += '--pz-font:"' + f + '",system-ui,sans-serif;';
    else if (f) note('warnings', `CONFIG.theme.font is ${JSON.stringify(f)}. Fix: use a font family name such as "Fredoka", or "" for the system font.`);
    // owner notes (colours that moved), then audit failures (game tokens, custom pieces too alike); play goes on
    p.notes.forEach((m) => note('warnings', m));
    p.audit.failures.slice(0, 5).forEach((x) => note('warnings', 'PZ.theme: ' + x.mode + ' ' + x.pair + ' is ' + x.ratio + ', needs ' + x.need));
    P = p;
    if (unPrefs) unPrefs();
    prefs = o.prefs || null;
    unPrefs = prefs && typeof prefs.subscribe === 'function' ? prefs.subscribe(() => apply()) : null;
    const el = root();
    if (el) {
      let st = document.querySelector('style[data-pz-css="theme"]');
      if (!st) { st = document.createElement('style'); st.setAttribute('data-pz-css', 'theme'); (document.head || el).appendChild(st); }
      st.textContent = css(P) + (shape ? '\n@layer pz{:root{' + shape + '}}' : '');
      watch(el);
    }
    apply(true);
    return { palette: P, mode: mode(), notes: P.notes };
  }
  function layers(m, fn) { // [the mode's tokens, the contrast layer or null], without copying
    if (m !== 'light' && m !== 'dark') throw err(fn, "mode must be 'light' or 'dark'", m, RangeError);
    P = P || palette();
    return [P[m], highContrast() ? P.contrast[m] : null];
  }
  function tokens(m = mode()) { const [t, c] = layers(m, 'tokens'); return { ...t, ...c }; } // a copy, contrast mode applied
  function color(name, m = mode()) { // resolved hex for canvas code; cheap enough to call per cell
    const [t, c] = layers(m, 'color'), k = kebab(String(name));
    if (c && own(c, k)) return c[k];
    if (own(t, k)) return t[k];
    throw err('color', 'unknown token', name);
  }
  function subscribe(fn) { if (typeof fn !== 'function') throw err('subscribe', 'fn must be a function', fn); subs.add(fn); return () => { subs.delete(fn); }; }
  const upTo = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1)); // ('piece-', 3) -> piece-1, piece-2, piece-3
  const TOKENS = Object.freeze(('bg surface ink ink-muted edge primary on-primary accent on-accent accent-text focus board cell cell-alt grid grid-strong ' +
    'entry fill on-fill sel sel-ring peer same ok warn bad frame frame-hi frame-lo band on-band on-band-2 glow mark well tick line rule art fill-edge').split(' ')
    .concat(upTo('piece-', 6), upTo('on-piece-', 6), 'piece-edge', upTo('region-', 8)));
  PZ.theme = Object.freeze({ version: '0.4.0', init, palette, css, mode, color, tokens, reducedMotion, highContrast, subscribe, contrast, oklch, deltaE, onColor, audit, TOKENS, INPUTS });
})(globalThis.PZ = globalThis.PZ || {});
