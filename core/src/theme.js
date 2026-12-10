/* PZ.theme: accessible light/dark palettes from a seed or hue (OKLCH, judged on the final hex), emitted as --pz-*
 * tokens in @layer pz. Follows the platform's data-theme (it can arrive late), then prefers-color-scheme. There is
 * no in-page light/dark switch: the platform owns the theme. Full contract: core/API.md §3.4, token table §2.7.
 * API
 *   init({prefs, seed='pz', hue, ground='tint', pieces='tol', tokens}) -> {palette, mode}   sets html data-pz-mode/motion/colors
 *   palette({seed, hue, ground, pieces, regions}) -> {seed, hue, light, dark, contrast: {light, dark}, audit}   pure
 *   css(palette) -> string; mode() -> 'light'|'dark'; color(name, mode?) -> '#rrggbb'; tokens(mode?) -> {name: hex}
 *   reducedMotion() -> bool; subscribe(fn({mode, colors, motion})) -> unsubscribe; TOKENS
 *   pure: contrast(a, b), oklch(L, C, h), deltaE(a, b), onColor(fill, {hue, target}), audit(tokens) -> {ok, failures}
 * ENGINE: games call this API; change CONFIG in the game, not this code
 * Sources: research/design/procedural-theming.code.js (colour maths, solve, audit), visual-art-direction.kit.js
 *   (state roles, rims, Tol pieces); research/platform/probe-runtime.md (late data-theme)
 */
(function (PZ) {
  'use strict';
  if (PZ.theme) { console.warn('PZ.theme loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, T = TypeError) => new T('PZ.theme.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const report = (x) => { console.error(x); try { PZ.config.qa().errors.push(String(x)); } catch (e) { /* no config */ } };

  // ---- colour maths: sRGB <-> OKLab (Ottosson 2021 matrices), WCAG 2 contrast, deltaEOK. All on 8-bit hex.
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  function rgb(hex) { // '#rgb' or '#rrggbb' -> linear sRGB
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex);
    if (!m) throw err('color', 'expected #rgb or #rrggbb', hex);
    const s = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
    return [0, 2, 4].map((i) => { const v = parseInt(s.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  }
  function lab([r, g, b]) {
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
  }
  function lin(L, C, h) { // OKLCH -> linear sRGB, possibly out of gamut
    const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
      s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  }
  const fits = (c) => c.every((v) => v >= -1e-6 && v <= 1 + 1e-6);
  function oklch(L, C, h) { // -> hex; out-of-gamut colours lose chroma at constant L and h (binary search)
    if (![L, C, h].every(Number.isFinite)) throw err('oklch', 'L, C and h must be numbers', [L, C, h]);
    L = cl(L); let lo = Math.max(0, C), hi = lo;
    if (!fits(lin(L, lo, h))) { lo = 0; for (let j = 0; j < 24; j++) { const m = (lo + hi) / 2; if (fits(lin(L, m, h))) lo = m; else hi = m; } }
    return '#' + lin(L, lo, h).map((v) => { v = cl(v); return Math.round(cl(v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255).toString(16).padStart(2, '0'); }).join('');
  }
  const lum = (x) => { const [r, g, b] = rgb(x); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  function contrast(a, b) { const A = lum(a), B = lum(b); return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05); }
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const deltaE = (a, b) => dist(lab(rgb(a)), lab(rgb(b))); // CSS Color 4: one just-noticeable difference is 0.02
  // Viénot 1999 protan/deutan simulation (DaltonLens sRGB-adapted LMS): red and green collapse to one value y.
  const CVD = { protan: [0.1123828, 0.004005768], deutan: [0.2927501, -0.02233659] };
  const sim = ([r, g, b], [k, d]) => { const y = cl(k * r + (1 - k) * g); return [y, y, cl(b + d * (r - g))]; };
  function minDE(hexes, kind) { // smallest pairwise deltaEOK, optionally under simulation
    const p = hexes.map((x) => lab(kind ? sim(rgb(x), CVD[kind]) : rgb(x)));
    let m = Infinity;
    p.forEach((a, j) => p.slice(j + 1).forEach((b) => { m = Math.min(m, dist(a, b)); }));
    return m;
  }

  // ---- the contract (API.md §2.7): 'token need backgrounds'. region-* means every region; on-piece-* pairs with piece-*.
  const RULES = ['ink 7 bg surface board cell cell-alt sel peer same region-*', 'ink-muted 4.5 bg surface board cell',
    'edge 3 bg surface', 'on-primary 4.5 primary', 'accent-text 4.5 bg surface', 'focus 3 bg surface board cell',
    'grid 3 board cell-alt', 'grid-strong 3 board cell', 'entry 4.5 cell cell-alt sel peer same', 'fill 3 board cell',
    'on-fill 4.5 fill', 'sel-ring 3 sel cell', 'ok 4.5 bg surface cell', 'warn 4.5 bg surface cell',
    'bad 4.5 bg surface cell sel', 'piece-edge 3 board cell', 'on-piece-* 4.5 piece-*'].map((r) => r.split(' '));
  const RULE = {}; RULES.forEach(([k, n, ...bg]) => { RULE[k] = [+n, bg]; });
  const nums = (t, p) => Object.keys(t).filter((k) => k.startsWith(p) && /^\d+$/.test(k.slice(p.length))).map((k) => k.slice(p.length));
  const expand = (bg, t, n) => bg.flatMap((b) => (!b.endsWith('*') ? [b] : n ? [b.slice(0, -1) + n] : nums(t, b.slice(0, -1)).map((j) => b.slice(0, -1) + j)));
  const QUALITY = { pieces: 0.1, cvd: 0.04, regions: 0.03 }; // deltaEOK floors: normal, protan/deutan simulation, adjacent regions
  function audit(tokens) {
    const t = flat(tokens), failures = [], fail = (pair, ratio, need) => failures.push({ pair, ratio: +ratio.toFixed(3), need });
    for (const [fg, need, ...bg] of RULES) {
      const fgs = fg.endsWith('*') ? nums(t, fg.slice(0, -1)) : [''];
      for (const n of fgs) for (const b of expand(bg, t, n)) {
        const f = n ? fg.slice(0, -1) + n : fg, r = t[f] && t[b] ? contrast(t[f], t[b]) : 0;
        if (r < +need) fail(f + '/' + b, r, +need);
      }
    }
    const pieces = nums(t, 'piece-').map((n) => t['piece-' + n]);
    [['', QUALITY.pieces], ['protan', QUALITY.cvd], ['deutan', QUALITY.cvd]].forEach(([k, need]) => {
      const d = minDE(pieces, k); if (d < need) fail(('pieces ' + k).trim(), d, need);
    });
    const reg = nums(t, 'region-');
    reg.slice(1).forEach((n, j) => { const d = deltaE(t['region-' + reg[j]], t['region-' + n]); if (d < QUALITY.regions) fail('region-' + reg[j] + '/region-' + n, d, QUALITY.regions); });
    return { ok: !failures.length, failures };
  }

  // ---- the generator: every token's lightness is walked in 0.005 steps until its rule (+0.02 margin) holds on final hex
  const STEP = 0.005, MARGIN = 0.02;
  function solve(L0, C, h, dir, bgs, need) {
    for (let j = 0; j <= 200; j++) {
      const L = L0 + dir * j * STEP; if (L < 0 || L > 1) break;
      const x = oklch(L, C, h);
      if (bgs.every((b) => contrast(x, b) >= need + MARGIN)) return x;
    }
    return dir < 0 ? '#000000' : '#ffffff';
  }
  function onColor(fill, { hue = 0, target = 4.5 } = {}) { // tinted near-white or near-black, else the better of #fff/#000 (always >= 4.58)
    for (const c of [oklch(0.985, 0.01, hue), oklch(0.2, 0.02, hue), '#ffffff', '#000000']) if (contrast(c, fill) >= target + MARGIN) return c;
    return contrast('#ffffff', fill) >= contrast('#000000', fill) ? '#ffffff' : '#000000';
  }
  const TOL = ['#4477aa', '#ee6677', '#228833', '#ccbb44', '#66ccee', '#aa3377']; // Paul Tol "bright", grey left out
  const OKABE = ['#e69f00', '#56b4e9', '#009e73', '#f0e442', '#0072b2', '#d55e00']; // Okabe–Ito, reddish purple left out
  const GROUND = { tint: [0.965, 0.02, 0.2, 0.022], white: [1, 0, 0.17, 0.012], field: [0.885, 0.065, 0.245, 0.045] }; // bg L, C light; L, C dark
  const near = (a, b) => Math.abs(((a - b + 540) % 360) - 180) < 50;
  function build(D, h, ha, ground, pieces, regions, st) { // one mode; st = [ok, warn, bad] hues
    const t = {}, dir = D ? 1 : -1, g = GROUND[ground], c = D ? 0.27 : 0.985, bL = D ? 0.22 : 0.93;
    const set = (k, L, C, hh = h) => { t[k] = oklch(L, C, hh); };
    const S = (k, L0, C, hh = h) => { t[k] = solve(L0, C, hh, dir, expand(RULE[k][1], t).map((b) => t[b]), RULE[k][0]); };
    const bgL = D ? g[2] : g[0];
    set('bg', bgL, D ? g[3] : g[1]);
    set('surface', D ? bgL + 0.045 : bgL > 0.99 ? 0.97 : Math.min(0.99, bgL + 0.025), D ? g[3] : g[1] / 2 + 0.006);
    set('board', bL, 0.02); set('cell', c, D ? 0.015 : 0.008); set('cell-alt', c + dir * 0.035, 0.02);
    set('peer', c + dir * 0.04, 0.025); set('same', c + dir * 0.09, 0.06); set('sel', c + dir * 0.13, 0.09, ha);
    for (let k = 0; k < regions; k++) set('region-' + (k + 1), (D ? 0.33 : 0.915) + ((k % 3) - 1) * 0.02, 0.055, h + k * 45);
    S('ink', D ? 0.95 : 0.25, D ? 0.012 : 0.03); S('ink-muted', D ? 0.8 : 0.47, 0.03); S('edge', 0.55, 0.03);
    set('primary', D ? 0.72 : 0.52, 0.2); t['on-primary'] = onColor(t.primary, { hue: h });
    set('accent', D ? 0.74 : 0.64, 0.2, ha); S('accent-text', D ? 0.74 : 0.6, 0.2, ha); S('focus', D ? 0.72 : 0.55, 0.2, ha);
    S('grid', bL + dir * 0.12, 0.02); S('grid-strong', D ? 0.78 : 0.42, 0.03);
    S('entry', D ? 0.78 : 0.5, 0.15, near(h, 27) || near(h, 150) ? 255 : h);
    S('fill', D ? 0.85 : 0.3, 0.04); t['on-fill'] = onColor(t.fill, { hue: h }); S('sel-ring', D ? 0.75 : 0.45, 0.2, ha);
    S('ok', D ? 0.78 : 0.5, 0.14, st[0]); S('warn', D ? 0.82 : 0.55, 0.14, st[1]); S('bad', D ? 0.75 : 0.5, 0.18, st[2]);
    const fL = D ? 0.36 : 0.62; set('frame', fL, 0.06); set('frame-hi', fL + 0.08, 0.05); set('frame-lo', fL - 0.08, 0.06);
    pieces.forEach((p, k) => { t['piece-' + (k + 1)] = p; t['on-piece-' + (k + 1)] = onColor(p, { hue: h }); });
    S('piece-edge', D ? 0.9 : 0.25, 0.02);
    return t;
  }
  function hash(s) { // xmur3 first output, the same as PZ.rng.hash
    let h = 1779033703 ^ s.length;
    for (let j = 0; j < s.length; j++) h = Math.imul(h ^ s.charCodeAt(j), 3432918353), h = h << 13 | h >>> 19;
    h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
    return (h ^ h >>> 16) >>> 0;
  }
  const kebab = (k) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()).replace(/([a-z])(\d)/, '$1-$2');
  function flat(t) { // camelCase or kebab keys -> kebab; values must be hex (so css() cannot be broken by a value)
    const o = {};
    for (const k of Object.keys(t || {})) { const n = kebab(k); rgb(t[k]); if (!/^[a-z][a-z0-9-]*$/.test(n)) throw err('tokens', 'bad token name', k); o[n] = t[k].toLowerCase(); }
    return o;
  }
  function finish(seed, hue, light, dark, con) {
    const failures = [];
    [['light', light], ['dark', dark], ['light-contrast', Object.assign({}, light, con.light)], ['dark-contrast', Object.assign({}, dark, con.dark)]]
      .forEach(([mode, t]) => audit(t).failures.forEach((f) => failures.push(Object.assign({ mode }, f))));
    const F = Object.freeze;
    return F({ seed, hue, light: F(light), dark: F(dark), contrast: F({ light: F(con.light), dark: F(con.dark) }), audit: F({ ok: !failures.length, failures: F(failures) }) });
  }
  function palette({ seed = 'pz', hue, ground = 'tint', pieces = 'tol', regions = 8 } = {}) {
    if (!GROUND[ground]) throw err('palette', "ground must be 'tint', 'white' or 'field'", ground, RangeError);
    if (hue != null && !Number.isFinite(hue)) throw err('palette', 'hue must be a number of degrees', hue);
    if (!(Number.isInteger(regions) && regions >= 0 && regions <= 12)) throw err('palette', 'regions must be an integer 0 to 12', regions, RangeError);
    const set = pieces === 'tol' ? TOL : pieces === 'okabe' ? OKABE : pieces;
    if (!Array.isArray(set) || set.length !== 6) throw err('palette', "pieces must be 'tol', 'okabe' or 6 hex colours", pieces);
    const ps = set.map((x) => (rgb(x), x.toLowerCase())), n = hash(String(seed));
    const h = hue != null ? ((hue % 360) + 360) % 360 : n % 360, ha = (h + [150, 180, 210][(n >>> 9) % 3]) % 360;
    const mk = (D, cvd) => build(D, h, ha, ground, cvd ? OKABE : ps, regions, cvd ? [165, 77, 48] : [150, 70, 27]);
    const part = (t) => { const o = {}; for (const k in t) if (/^(ok|warn|bad|(on-)?piece-\d+)$/.test(k)) o[k] = t[k]; return o; };
    return finish(String(seed), h, mk(false), mk(true), { light: part(mk(false, true)), dark: part(mk(true, true)) });
  }
  const FIXED = '--pz-radius:14px;--pz-radius-sm:8px;--pz-stroke:2px;--pz-focus-w:3px;' +
    '--pz-font:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--pz-font-num:var(--pz-font,system-ui);' +
    '--pz-font-display:var(--pz-font,system-ui);--pz-dur:180ms;--pz-dur-fast:100ms;--pz-ease:cubic-bezier(.2,.8,.2,1);' +
    '--pz-ease-back:cubic-bezier(.34,1.56,.64,1);--pz-target:44px;--pz-target-min:24px;--pz-gutter:16px';
  function css(p) { // 5 blocks keyed on data-pz-mode / data-pz-colors / data-pz-motion; no light-dark() (Safari < 17.5)
    const d = (t) => Object.keys(t).map((k) => '--pz-' + k + ':' + t[k]).join(';'), M = '[data-pz-mode=dark]', K = '[data-pz-colors=contrast]';
    return '@layer pz{:root{color-scheme:light;' + FIXED + ';' + d(p.light) + '}\n:root' + M + '{color-scheme:dark;' + d(p.dark) + '}\n' +
      ':root:not(' + M + ')' + K + '{' + d(p.contrast.light) + '}\n:root' + M + K + '{' + d(p.contrast.dark) + '}\n' +
      ':root[data-pz-motion=reduce]{--pz-dur:0ms;--pz-dur-fast:0ms}}';
  }

  // ---- live state: the effective mode, colours and motion, kept on <html> and announced to subscribers
  const root = () => (typeof document === 'object' && document ? document.documentElement : null);
  const mq = (q) => { try { return typeof matchMedia === 'function' ? matchMedia(q) : null; } catch (e) { return null; } };
  let P = null, prefs = null, unPrefs = null, last = '', watching = false;
  const subs = new Set();
  const pref = (k, d) => { try { return prefs && prefs.get(k) || d; } catch (e) { return d; } }; // prefs without the key: default
  const colors = () => (pref('colors') === 'contrast' ? 'contrast' : 'standard');
  function mode() { // data-theme (platform), then prefers-color-scheme, then light
    const el = root(), t = el && el.getAttribute('data-theme'), m = mq('(prefers-color-scheme: dark)');
    return t === 'light' || t === 'dark' ? t : m && m.matches ? 'dark' : 'light';
  }
  function reducedMotion() { const m = pref('motion', 'auto'), q = mq('(prefers-reduced-motion: reduce)'); return m === 'auto' ? !!(q && q.matches) : m === 'reduce'; }
  function apply(force) {
    const s = Object.freeze({ mode: mode(), colors: colors(), motion: reducedMotion() ? 'reduce' : 'full' }), el = root(), key = s.mode + s.colors + s.motion;
    if (el) { el.setAttribute('data-pz-mode', s.mode); el.setAttribute('data-pz-motion', s.motion); el.setAttribute('data-pz-colors', s.colors); }
    if (key !== last || force) { last = key; subs.forEach((fn) => { try { fn(s); } catch (x) { report(x); } }); }
  }
  function watch(el) { // data-theme arrives 50-181 ms late, and the system scheme can change while the page is open
    if (watching) return; watching = true;
    const on = () => apply();
    try { new MutationObserver(on).observe(el, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) { /* no MutationObserver */ }
    ['(prefers-color-scheme: dark)', '(prefers-reduced-motion: reduce)'].forEach((q) => {
      const m = mq(q); try { if (m.addEventListener) m.addEventListener('change', on); else m.addListener(on); } catch (e) { /* no matchMedia */ }
    });
  }
  function init(o = {}) {
    let p = palette(o);
    if (o.tokens) { // the game's own colours over the generated ones, then audited again
      const T = o.tokens, mix = (a, b) => Object.assign({}, a, flat(b));
      p = finish(p.seed, p.hue, mix(p.light, T.light), mix(p.dark, T.dark), { light: mix(p.contrast.light, T.contrast && T.contrast.light), dark: mix(p.contrast.dark, T.contrast && T.contrast.dark) });
      if (!p.audit.ok) p.audit.failures.slice(0, 5).forEach((f) => console.warn('PZ.theme: ' + f.mode + ' ' + f.pair + ' is ' + f.ratio + ', needs ' + f.need));
    }
    P = p;
    if (unPrefs) unPrefs();
    prefs = o.prefs || null; unPrefs = prefs && prefs.subscribe ? prefs.subscribe(() => apply()) : null;
    const el = root();
    if (el && document.createElement) {
      let st = document.querySelector('style[data-pz-css="theme"]');
      if (!st) { st = document.createElement('style'); st.setAttribute('data-pz-css', 'theme'); (document.head || el).appendChild(st); }
      st.textContent = css(P); watch(el);
    }
    apply(true);
    return { palette: P, mode: mode() };
  }
  function tokens(m = mode()) {
    if (m !== 'light' && m !== 'dark') throw err('tokens', "mode must be 'light' or 'dark'", m, RangeError);
    P = P || palette();
    return Object.assign({}, P[m], colors() === 'contrast' ? P.contrast[m] : {});
  }
  function color(name, m) { const t = tokens(m), k = kebab(String(name)); if (!t[k]) throw err('color', 'unknown token', name); return t[k]; }
  function subscribe(fn) { if (typeof fn !== 'function') throw err('subscribe', 'fn must be a function', fn); subs.add(fn); return () => { subs.delete(fn); }; }
  const TOKENS = Object.freeze(('bg surface ink ink-muted edge primary on-primary accent accent-text focus board cell cell-alt grid ' +
    'grid-strong entry fill on-fill sel sel-ring peer same ok warn bad frame frame-hi frame-lo').split(' ')
    .concat([1, 2, 3, 4, 5, 6].map((n) => 'piece-' + n), [1, 2, 3, 4, 5, 6].map((n) => 'on-piece-' + n), 'piece-edge', [1, 2, 3, 4, 5, 6, 7, 8].map((n) => 'region-' + n)));
  PZ.theme = Object.freeze({ version: '0.1.0', init, palette, css, mode, color, tokens, reducedMotion, subscribe, contrast, oklch, deltaE, onColor, audit, TOKENS });
})(globalThis.PZ = globalThis.PZ || {});
