/* PZ.theme: accessible light/dark palettes from a seed, a hue or a small world of colours (CONFIG.theme), as --pz-*
 * tokens in @layer pz. Made in OKLCH, judged on the final hex. The mode follows the platform's data-theme, then
 * prefers-color-scheme; no in-page theme switch. Contract: core/API.md §3.4; token table and audit rules §2.7.
 * API
 *   init({prefs, seed, hue, ground, pieces, regions, theme, tokens}) -> {palette, mode, notes}
 *     theme = CONFIG.theme: {hue, ground, light: World, dark: World, radius: 0-30, font}; sets html data-pz-*
 *     World = {bg, ink, board, accent, line, fill?} as '#rrggbb' or 'oklch(L C h)'; every other token is derived and
 *     every §2.7 pair solved; a world colour that fails moves in lightness only, and notes tell the owner (console and
 *     __qa.warnings, never the page)
 *   palette({seed, hue, ground, pieces, regions, world}) -> {seed, hue, light, dark, contrast, audit, notes}   pure
 *   css(palette) -> string; mode() -> 'light'|'dark'; color(name, mode?) -> hex; tokens(mode?) -> {name: hex}
 *   reducedMotion() -> bool; subscribe(fn({mode, colors, motion})) -> unsubscribe; TOKENS
 *   pure: contrast(a, b), oklch(L, C, h), deltaE(a, b), onColor(fill, {hue, target}), audit(tokens) -> {ok, failures}
 * Game CSS is unlayered and wins over @layer pz: restyle there, and set --pz-dur/--pz-dur-fast only inside
 * :root:not([data-pz-motion=reduce]), or reduced motion stops working.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design/procedural-theming.code.js, visual-art-direction.kit.js; research/platform/probe-runtime.md;
 * the world input and its hostile cases: research/design-system/jury/VERDICT.md (remix safety), SYNTHESIS C2 and C9 */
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

  // ---- the audit contract (API.md §2.7) as 'token need backgrounds'. region-* means every region; on-piece-N pairs
  // with piece-N. The solver reads the same table, so the generator and the audit can't drift apart.
  const STATES = 'cell cell-alt sel peer same'; // every cell fill a value, a pencil mark or a conflict digit can sit on
  const RULES = ['ink 7 bg surface board ' + STATES + ' region-*', 'ink-muted 4.5 bg surface board ' + STATES,
    'edge 3 bg surface', 'on-primary 4.5 primary', 'on-accent 4.5 accent', 'accent-text 4.5 bg surface', 'focus 3 bg surface board cell',
    'grid 3 board cell-alt', 'grid-strong 3 board cell', 'entry 4.5 ' + STATES, 'fill 3 board cell',
    'on-fill 4.5 fill', 'sel-ring 3 sel cell', 'ok 4.5 bg surface cell', 'warn 4.5 bg surface cell',
    'bad 4.5 bg surface ' + STATES, 'piece-edge 3 board cell', 'on-piece-* 4.5 piece-*'].map((r) => r.split(' '));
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

  // ---- the generator. A token with a rule walks OKLCH lightness in 0.005 steps until rule + 0.02 holds on the final
  // hex of every background. Steps and margin keep a last-digit maths difference between engines from flipping a hex.
  const STEP = 0.005, MARGIN = 0.02;
  function solve(L0, C, h, dir, against, need) { // dir -1 walks darker, +1 lighter
    for (let j = 0; j <= 200; j++) {
      const L = L0 + dir * j * STEP; if (L < 0 || L > 1) break;
      const x = oklch(L, C, h); if (against.every((b) => contrast(x, b) >= need + MARGIN)) return x;
    }
    return dir < 0 ? '#000000' : '#ffffff';
  }
  function onColor(fill, { hue = 0, target = 4.5 } = {}) { // tinted near-white, near-black, white, black; the last two always give 4.58+
    for (const c of [oklch(0.985, 0.01, hue), oklch(0.2, 0.02, hue), '#ffffff', '#000000']) if (contrast(c, fill) >= target + MARGIN) return c;
    return contrast('#ffffff', fill) >= contrast('#000000', fill) ? '#ffffff' : '#000000';
  }
  const TOL = ['#4477aa', '#ee6677', '#228833', '#ccbb44', '#66ccee', '#aa3377']; // Paul Tol "bright" without grey
  const OKABE = ['#e69f00', '#56b4e9', '#009e73', '#f0e442', '#0072b2', '#d55e00']; // Okabe–Ito without reddish purple
  const GROUND = { tint: [0.965, 0.02, 0.2, 0.022], white: [1, 0, 0.17, 0.012], field: [0.885, 0.065, 0.245, 0.045] }; // bg L, C: light, dark
  const near = (a, b) => Math.abs(((a - b + 540) % 360) - 180) < 50;
  function build(D, h, ha, ground, pieces, regions, st) { // one mode; h main hue, ha accent hue, st = [ok, warn, bad] hues
    const t = {}, dir = D ? 1 : -1, g = GROUND[ground], bgL = D ? g[2] : g[0], c = D ? 0.27 : 0.985, bL = D ? 0.22 : 0.93;
    const set = (k, L, C, hh = h) => { t[k] = oklch(L, C, hh); };
    const S = (k, L0, C, hh = h) => { const [, n, ...bg] = RULES.find((r) => r[0] === k); t[k] = solve(L0, C, hh, dir, bgs(bg, t).map((b) => t[b]), +n); };
    set('bg', bgL, g[D ? 3 : 1]);
    set('surface', D ? bgL + 0.045 : bgL > 0.99 ? 0.97 : Math.min(0.99, bgL + 0.025), D ? g[3] : g[1] / 2 + 0.006);
    set('board', bL, 0.02); set('cell', c, D ? 0.015 : 0.008); set('cell-alt', c + dir * 0.035, 0.02); // tints step toward the ink
    set('peer', c + dir * 0.04, 0.025); set('same', c + dir * 0.09, 0.06); set('sel', c + dir * 0.13, 0.09, ha);
    for (let k = 0; k < regions; k++) { // regions 9-12 sit between the first 8 hues, in a darker band (C9: every pair differs)
      set('region-' + (k + 1), (D ? 0.33 : 0.915) + (k < 8 ? ((k % 3) - 1) * 0.02 : -0.055), 0.055, h + k * 45 + (k < 8 ? 0 : 22.5));
    }
    S('ink', D ? 0.95 : 0.25, D ? 0.012 : 0.03); S('ink-muted', D ? 0.8 : 0.47, 0.03); S('edge', 0.55, 0.03);
    set('primary', D ? 0.72 : 0.52, 0.2); t['on-primary'] = onColor(t.primary, { hue: h });
    set('accent', D ? 0.74 : 0.64, 0.2, ha); t['on-accent'] = onColor(t.accent, { hue: h }); S('accent-text', D ? 0.74 : 0.6, 0.2, ha); S('focus', D ? 0.72 : 0.55, 0.2, ha);
    S('grid', bL + dir * 0.12, 0.02); S('grid-strong', D ? 0.78 : 0.42, 0.03);
    S('entry', D ? 0.78 : 0.5, 0.15, near(h, 27) || near(h, 150) ? 255 : h); // entries never look like an error or success
    S('fill', D ? 0.85 : 0.3, 0.04); t['on-fill'] = onColor(t.fill, { hue: h }); S('sel-ring', D ? 0.75 : 0.45, 0.2, ha);
    S('ok', D ? 0.78 : 0.5, 0.14, st[0]); S('warn', D ? 0.82 : 0.55, 0.14, st[1]); S('bad', D ? 0.75 : 0.5, 0.18, st[2]);
    const fL = D ? 0.36 : 0.62; set('frame', fL, 0.06); set('frame-hi', fL + 0.08, 0.05); set('frame-lo', fL - 0.08, 0.06);
    pieces.forEach((p, k) => { t['piece-' + (k + 1)] = p; t['on-piece-' + (k + 1)] = onColor(p, { hue: h }); });
    S('piece-edge', D ? 0.9 : 0.25, 0.02); // the rim carries 3:1 against the board, whatever the piece colour
    return t;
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
  function finish(seed, hue, light, dark, con, notes = []) { // audit all four variants, then freeze
    const failures = [], F = Object.freeze;
    [['light', light], ['dark', dark], ['light-contrast', { ...light, ...con.light }], ['dark-contrast', { ...dark, ...con.dark }]]
      .forEach(([mode, t]) => audit(t).failures.forEach((f) => failures.push({ mode, ...f })));
    return F({ seed, hue, light: F(light), dark: F(dark), contrast: F({ light: F(con.light), dark: F(con.dark) }),
      audit: F({ ok: !failures.length, failures: F(failures) }), notes: F(notes) });
  }
  // ---- a world (SYNTHESIS C2, REMIX F3): bg (page), ink (text), board (the playing surface; cells are board),
  // accent (brand), line (grid lines and edges), fill (a filled cell; default ink). Everything else derives from them:
  // surface, ink-muted, cell-alt, peer, same, sel (highlights), grid-strong, primary, on-accent, on-primary,
  // accent-text, focus, sel-ring, on-fill. Then every §2.7 pair is solved, grounds first (each must leave room for 7:1
  // text), then each foreground in table order; a colour moves in OKLCH lightness only.
  const WORLD = ['bg', 'ink', 'board', 'accent', 'line', 'fill'];
  const lch = (x) => { const [L, a, b] = lab(rgb(x)); return [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; };
  const walk = (x, dir, against, need) => { const [L, C, h] = lch(x); return solve(L, C, h, dir, against, need); };
  function parse(v) { // '#rgb', '#rrggbb' or 'oklch(L C h)' with L as 0-1 or a percentage -> hex, else null
    try {
      const m = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(deg)?\s*\)$/i.exec(v);
      return m ? oklch(m[1] / (m[2] ? 100 : 1), +m[3], +m[4]) : norm(v);
    } catch (e) { return null; }
  }
  const WHY = { bg: 'text keeps 7:1 on it', board: 'text keeps 7:1 on it', ink: 'it keeps 7:1 on bg and board',
    line: 'grid lines keep 3:1 on the board', fill: 'filled cells keep 3:1 on the board' };
  function world(D, t, con, w, note, at) { // t, con: this mode's generated tokens and contrast layer (copies)
    const ti = D ? 1 : -1, pole = D ? '#ffffff' : '#000000', own = {}, n = (k) => (k === 'line' ? 'grid' : k);
    for (const k of Object.keys(w && typeof w == 'object' ? w : {})) {
      const x = parse(w[k]);
      if (!WORLD.includes(k)) note(`${at}.${k} is not a colour this page uses. Fix: use ${WORLD.join(', ')}.`);
      else if (!x) note(`${at}.${k} is ${JSON.stringify(w[k])}. Fix: write a colour like "#3a7bd5" or "oklch(0.6 0.15 250)".`);
      else own[k] = x;
    }
    if (!Object.keys(own).length) return [t, con];
    const step = (x, dL, C, hh) => { const [L, c, h] = lch(x); return oklch(L + dL, C ?? c, hh ?? h); };
    const ground = (k) => { if (contrast(t[k], pole) < 7 + MARGIN) t[k] = walk(t[k], -ti, [pole], 7); };
    if (own.bg) { t.bg = own.bg; ground('bg'); t.surface = step(t.bg, D ? 0.04 : lch(t.bg)[0] > 0.97 ? -0.03 : 0.02); }
    if (own.board) {
      t.board = own.board; ground('board'); t.cell = t.board;
      const [, c] = lch(t.board), ha = own.accent ? lch(own.accent)[2] : lch(t.sel)[2];
      t['cell-alt'] = step(t.board, ti * 0.035, Math.max(c, 0.02)); t.peer = step(t.board, ti * 0.04, Math.max(c, 0.025));
      t.same = step(t.board, ti * 0.09, Math.max(c, 0.06)); t.sel = step(t.board, ti * 0.13, 0.09, ha);
    }
    for (const k of ['surface', 'cell-alt', 'peer', 'same', 'sel', ...many(t, 'region-')]) ground(k);
    if (own.ink) { t.ink = own.ink; const [L, C, h] = lch(own.ink); t['ink-muted'] = oklch(L + (lch(t.bg)[0] - L) * 0.35, C, h); }
    if (own.accent) { t.accent = t.primary = own.accent; for (const k of ['accent-text', 'focus', 'sel-ring']) t[k] = own.accent; }
    if (own.line) { t.grid = t.edge = own.line; t['grid-strong'] = step(own.line, ti * 0.15); }
    t.fill = own.fill || own.ink || t.fill;
    const fix = (x) => { // every foreground rule in table order; the on-colours last, from the final fills
      for (const [fg, need, ...bg] of RULES) {
        const b = bgs(bg, x).map((k) => x[k]);
        if (!fg.includes('*') && !fg.startsWith('on-') && x[fg] && b.some((y) => contrast(x[fg], y) < +need)) x[fg] = walk(x[fg], ti, b, +need);
      }
      for (const k of ['primary', 'accent', 'fill']) x['on-' + k] = onColor(x[k], { hue: lch(x[k])[2] });
      return x;
    };
    fix(t);
    const merged = fix({ ...t, ...con }), c2 = {};
    for (const k in con) c2[k] = merged[k];
    for (const k of Object.keys(own)) {
      if (t[n(k)] !== own[k]) note(`${at}.${k} ${JSON.stringify(w[k])} was changed to "${t[n(k)]}" so ${WHY[k] || 'its pairs keep WCAG AA contrast'}. Fix: use "${t[n(k)]}", or a colour further from the ${k === 'bg' || k === 'board' ? 'ink' : 'board'}.`);
    }
    return [t, c2];
  }
  function palette(o) {
    const { seed = 'pz', hue, ground = 'tint', pieces = 'tol', regions = 8, world: W } = o || {};
    if (!GROUND[ground]) throw err('palette', "ground must be 'tint', 'white' or 'field'", ground, RangeError);
    if (hue != null && !Number.isFinite(hue)) throw err('palette', 'hue must be a number of degrees', hue);
    if (!(Number.isInteger(regions) && regions >= 0 && regions <= 12)) throw err('palette', 'regions must be 0 to 12', regions, RangeError);
    const ps = pieces === 'tol' ? TOL : pieces === 'okabe' ? OKABE : pieces;
    if (!Array.isArray(ps) || ps.length !== 6) throw err('palette', "pieces must be 'tol', 'okabe' or 6 hex colours", pieces);
    const acc = W && W.light && parse(W.light.accent), n = hash(String(seed));
    const h = hue != null ? ((hue % 360) + 360) % 360 : acc ? Math.round(lch(acc)[2]) : n % 360, ha = (h + [150, 180, 210][(n >>> 9) % 3]) % 360;
    const mk = (D, cvd) => build(D, h, ha, ground, cvd ? OKABE : ps.map((x) => norm(x, 'palette', 'each piece')), regions, cvd ? [165, 77, 48] : [150, 70, 27]);
    const part = (t) => { const o = {}; for (const k in t) if (/^(ok|warn|bad|(on-)?piece-\d+)$/.test(k)) o[k] = t[k]; return o; };
    const notes = [], note = (m) => notes.push(m);
    const [l, cl] = world(false, mk(false), part(mk(false, true)), W && W.light, note, 'CONFIG.theme.light');
    const [d, cd] = world(true, mk(true), part(mk(true, true)), W && W.dark, note, 'CONFIG.theme.dark');
    if (W) for (const k of Object.keys(W)) if (k !== 'light' && k !== 'dark') note(`CONFIG.theme.${k} is not a mode. Fix: put colours in light and dark.`);
    return finish(String(seed), h, l, d, { light: cl, dark: cd }, notes);
  }
  const FIXED = '--pz-radius:14px;--pz-radius-sm:8px;--pz-stroke:2px;--pz-focus-w:3px;' +
    '--pz-font:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--pz-font-num:var(--pz-font,system-ui);' +
    '--pz-font-display:var(--pz-font,system-ui);--pz-dur:180ms;--pz-dur-fast:100ms;--pz-ease:cubic-bezier(.2,.8,.2,1);' +
    '--pz-ease-back:cubic-bezier(.34,1.56,.64,1);--pz-target:44px;--pz-target-min:24px;--pz-gutter:16px';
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
  let P = null, prefs = null, unPrefs = null, last = '', watching = false;
  const subs = new Set();
  const pref = (k, d) => { if (!prefs) return d; try { return prefs.get(k) || d; } catch (e) { return d; } }; // no throw per color() call
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k); // so 'constructor' is not a token
  function mode() { // data-theme (platform), then prefers-color-scheme, then light
    const el = root(), t = el && el.getAttribute('data-theme'), m = mq('(prefers-color-scheme: dark)');
    return t === 'light' || t === 'dark' ? t : m && m.matches ? 'dark' : 'light';
  }
  function reducedMotion() { // prefs 'reduce' or 'full' decide; 'auto', or any unknown value, follows the OS
    const m = pref('motion', 'auto'), q = mq('(prefers-reduced-motion: reduce)');
    return m === 'reduce' || (m !== 'full' && !!(q && q.matches));
  }
  function apply(force) {
    const s = Object.freeze({ mode: mode(), colors: pref('colors') === 'contrast' ? 'contrast' : 'standard', motion: reducedMotion() ? 'reduce' : 'full' });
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
    for (const q of ['(prefers-color-scheme: dark)', '(prefers-reduced-motion: reduce)']) try { mq(q).addEventListener('change', () => apply()); } catch (e) { /* none */ }
  }
  function init(o) {
    o = o || {};
    const th = o.theme || {};
    let p = palette({ ...o, hue: o.hue ?? th.hue, ground: o.ground ?? th.ground, world: o.world || (o.theme ? { light: th.light, dark: th.dark } : null) });
    if (o.tokens) { // the game's own colours over the generated ones; a mistyped shape throws rather than doing nothing
      const T = o.tokens, C = T.contrast || {}, mix = (a, b) => ({ ...a, ...flat(b) });
      const shape = (x, ok) => { for (const k of Object.keys(x)) if (!ok.includes(k)) throw err('init', 'tokens takes { light, dark, contrast: { light, dark } }', k); };
      shape(T, ['light', 'dark', 'contrast']); shape(C, ['light', 'dark']);
      p = finish(p.seed, p.hue, mix(p.light, T.light), mix(p.dark, T.dark), { light: mix(p.contrast.light, C.light), dark: mix(p.contrast.dark, C.dark) }, p.notes);
    }
    // radius and font from CONFIG.theme; a value that could break the CSS is refused with a note
    let shape = '';
    const r = th.radius, f = typeof th.font == 'string' ? th.font.trim() : th.font;
    if (Number.isInteger(r) && r >= 0 && r <= 30) shape += '--pz-radius:' + r + 'px;--pz-radius-sm:' + Math.round(r * 4 / 7) + 'px;';
    else if (r != null) note('warnings', `CONFIG.theme.radius is ${JSON.stringify(r)}. Fix: use a whole number from 0 to 30.`);
    if (f && /^[\w -]{1,40}$/.test(f)) shape += '--pz-font:"' + f + '",system-ui,sans-serif;';
    else if (f) note('warnings', `CONFIG.theme.font is ${JSON.stringify(f)}. Fix: use a font family name such as "Fredoka", or "" for the system font.`);
    // owner notes (world colours that moved), then audit failures (game tokens, custom pieces too alike); play goes on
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
    return [P[m], pref('colors') === 'contrast' ? P.contrast[m] : null];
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
    'entry fill on-fill sel sel-ring peer same ok warn bad frame frame-hi frame-lo').split(' ').concat(upTo('piece-', 6), upTo('on-piece-', 6), 'piece-edge', upTo('region-', 8)));
  PZ.theme = Object.freeze({ version: '0.3.0-pre', init, palette, css, mode, color, tokens, reducedMotion, subscribe, contrast, oklch, deltaE, onColor, audit, TOKENS });
})(globalThis.PZ = globalThis.PZ || {});
