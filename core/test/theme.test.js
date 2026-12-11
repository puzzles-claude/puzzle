'use strict';
// Unit tests for core/src/theme.js. Run: node --test core/test/theme.test.js   (node 22, no npm deps)
// Covers API.md §5.2 "theme › node": the 500-seed audit sweep per ground, golden hex, WCAG reference contrast, gamut
// clamping, onColor, css() shape, TOKENS against the §2.7 table, the audit rule table, the cross-check against the
// research code, and the DOM-facing parts (mode resolution, late data-theme, prefs, subscribe) against stubs,
// including sandbox failures: storage throwing SecurityError, matchMedia throwing, MutationObserver missing.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const CORE = path.join(__dirname, '..');
const FILE = path.join(CORE, 'src', 'theme.js');
const SRC = fs.readFileSync(FILE, 'utf8');
const API = fs.readFileSync(path.join(CORE, 'API.md'), 'utf8');
require(path.join(CORE, 'src', 'rng.js')); // the seed's hue is PZ.rng.hash(seed) % 360: rng loads before theme in the core
require(FILE); // main-realm copy for the pure tests
const T = globalThis.PZ.theme;
const J = (v) => JSON.parse(JSON.stringify(v)); // cross-realm values -> plain data
const RESEARCH = path.join(CORE, '..', 'research', 'design', 'procedural-theming.code.js');
const HEX = /^#[0-9a-f]{6}$/;
const labOf = (x) => { // OKLab of a hex, for hue checks
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(x.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
};

// Fresh vm context with only the given globals (plus console). Math.random is a tripwire.
function load(globals = {}) {
  const calls = { random: 0, warn: [], error: [] };
  const SafeMath = Object.create(Math);
  SafeMath.random = () => { calls.random++; throw new Error('Math.random called'); };
  const ctx = { console: { warn: (...a) => calls.warn.push(a.map(String).join(' ')), error: (...a) => calls.error.push(a.map(String).join(' ')), log() {} }, Math: SafeMath };
  Object.defineProperties(ctx, Object.getOwnPropertyDescriptors(globals)); // keeps getters (e.g. a throwing localStorage) unevaluated
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(CORE, 'src', 'rng.js'), 'utf8'), ctx, { filename: 'rng.js' });
  vm.runInContext(SRC, ctx, { filename: 'theme.js' });
  load.last = { ctx, PZ: ctx.PZ, calls };
  return load.last;
}

// A stub of the bits of the browser theme.js touches: <html> attributes, <head>, <style>, MutationObserver, matchMedia.
function fakeBrowser({ theme = null, dark = false, reduce = false, observer = true, media = true } = {}) {
  const attrs = new Map(theme ? [['data-theme', theme]] : []), observers = [], styles = [], writes = [];
  const mq = { '(prefers-color-scheme: dark)': { matches: dark, fns: [] }, '(prefers-reduced-motion: reduce)': { matches: reduce, fns: [] } };
  const html = {
    getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
    setAttribute(k, v) { attrs.set(k, String(v)); writes.push(k); },
    removeAttribute(k) { attrs.delete(k); },
  };
  const document = {
    documentElement: html,
    head: { appendChild(el) { styles.push(el); } },
    createElement: (tag) => ({ tag, attrs: {}, textContent: '', setAttribute(k, v) { this.attrs[k] = v; } }),
    querySelector: (sel) => (sel === 'style[data-pz-css="theme"]' ? styles.find((s) => s.attrs['data-pz-css'] === 'theme') || null : null),
  };
  class MutationObserver {
    constructor(cb) { this.cb = cb; }
    observe(target, opts) { observers.push({ cb: this.cb, target, opts }); }
  }
  const globals = { document };
  if (observer) globals.MutationObserver = MutationObserver;
  if (media) globals.matchMedia = (q) => ({ media: q, get matches() { return !!(mq[q] && mq[q].matches); }, addEventListener(type, fn) { if (mq[q]) mq[q].fns.push(fn); } });
  return {
    globals, attrs, styles, writes, observers,
    setTheme(v) { // what the platform does: set data-theme; observers with a matching filter get a record
      if (v == null) attrs.delete('data-theme'); else attrs.set('data-theme', v);
      for (const o of observers) if (!o.opts.attributeFilter || o.opts.attributeFilter.includes('data-theme')) o.cb([{ type: 'attributes', attributeName: 'data-theme' }]);
    },
    setMedia(q, v) { mq[q].matches = v; mq[q].fns.forEach((fn) => fn({ matches: v, media: q })); },
    html: (k) => attrs.get(k),
  };
}

// The prefs bus shape (PZ.state.prefs): get throws TypeError for unknown names.
function fakePrefs(values = {}) {
  const subs = new Set();
  return {
    values, subs,
    get(k) { if (!(k in values)) throw new TypeError('unknown pref ' + k); return values[k]; },
    set(k, v) { values[k] = v; subs.forEach((fn) => fn(k, v, { ...values })); return true; },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  };
}

// ---------------------------------------------------------------- module shape

test('module shape: node-safe load, frozen API, version, double load keeps the first copy', () => {
  const { PZ, calls } = load();
  const th = PZ.theme;
  assert.ok(Object.isFrozen(th));
  assert.match(th.version, /^\d+\.\d+\.\d+(-[\w.]+)?$/);
  for (const k of ['init', 'palette', 'css', 'mode', 'color', 'tokens', 'reducedMotion', 'subscribe', 'contrast', 'oklch', 'deltaE', 'onColor', 'audit']) assert.equal(typeof th[k], 'function', k);
  assert.ok(Array.isArray(th.TOKENS) && Object.isFrozen(th.TOKENS));
  assert.throws(() => { th.palette = null; }, TypeError);
  assert.deepEqual(calls.warn, []);
  // a second evaluation in the same context keeps the first copy and warns
  const { ctx } = load.last;
  vm.runInContext(SRC, ctx);
  assert.equal(ctx.PZ.theme, th);
  assert.ok(calls.warn.some((m) => /PZ\.theme loaded twice/.test(m)));
});

test('header names the module, its API and the ENGINE line', () => {
  const header = SRC.slice(0, SRC.indexOf('*/'));
  assert.match(header, /PZ\.theme/);
  assert.match(header, /\n \* API\n/);
  assert.ok(header.includes('ENGINE: games call this API; change CONFIG in the game, not this code'));
  assert.match(SRC, /^\(function \(PZ\) \{$/m);
  assert.match(SRC, /\}\)\(globalThis\.PZ = globalThis\.PZ \|\| \{\}\);\s*$/);
});

test('forbidden APIs are absent (comments stripped)', () => {
  const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  for (const bad of ['alert(', 'confirm(', 'prompt(', 'window.open', 'Math.random', '.innerHTML', 'outerHTML =', 'insertAdjacentHTML',
    'document.write', 'eval(', 'new Function', 'fetch(', 'XMLHttpRequest', 'WebSocket', 'light-dark(', 'localStorage', 'http://', 'https://']) {
    assert.ok(!code.includes(bad), 'found ' + bad);
  }
});

test('palette() never touches Math.random, Date or storage (vm tripwire)', () => {
  const { PZ, calls } = load({ get localStorage() { throw new Error('storage touched'); }, Date: undefined });
  const p = PZ.theme.palette({ seed: 'tripwire', ground: 'field' });
  assert.equal(calls.random, 0);
  assert.ok(p.audit.ok);
  assert.deepEqual(J(p), J(T.palette({ seed: 'tripwire', ground: 'field' })), 'a vm realm gives the same palette');
});

// ---------------------------------------------------------------- the audit guarantee and determinism

test('500 seeds x each ground pass the audit in light, dark and both contrast variants', () => {
  for (const ground of ['tint', 'white', 'field']) {
    for (let i = 0; i < 500; i++) {
      const p = T.palette({ seed: 'seed-' + i, ground });
      assert.ok(p.audit.ok, ground + ' seed-' + i + ': ' + JSON.stringify(p.audit.failures.slice(0, 3)));
    }
  }
});

test('every half-degree hue x ground (both piece sets) passes the audit', () => {
  for (const ground of ['tint', 'white', 'field']) {
    for (let hue = 0; hue < 360; hue += 0.5) {
      const p = T.palette({ seed: 'h' + (hue % 3), hue, ground, pieces: hue % 2 ? 'okabe' : 'tol' });
      assert.ok(p.audit.ok, ground + ' hue ' + hue + ': ' + JSON.stringify(p.audit.failures.slice(0, 3)));
    }
  }
});

test('the audit really is independent: re-auditing every variant from scratch agrees', () => {
  for (let i = 0; i < 40; i++) {
    const p = T.palette({ seed: 'x' + i, ground: ['tint', 'white', 'field'][i % 3] });
    for (const t of [p.light, p.dark, { ...p.light, ...p.contrast.light }, { ...p.dark, ...p.contrast.dark }]) {
      assert.deepEqual(T.audit(t), { ok: true, failures: [] });
      for (const k of T.TOKENS) assert.match(t[k], HEX, k);
    }
  }
});

// Golden fingerprints (sha256 of the light, dark and contrast tokens): a determinism lock. If the generator changes on
// purpose, update these and bump the module version; seeded themes in published games change with it.
// 0.2.0: ink-muted is also solved against cell-alt, sel, peer and same (pencil marks in a selected cell), which changed 3 of 5.
// 0.4.0 (core 0.2.0): one C2 derivation from five inputs replaced the generator, so every value changed; the fingerprint
// now covers every token, on-accent included.
// Then high contrast held its text at 7:1 (C2 §11): a darker band and walked text in the contrast layer.
// 0.2.1: dark primary lifted to 3:1 on surface (Lantern: the dark primary button was 1.01:1); High contrast glow is a gold ring and dark HC primary is the glow
const GOLDEN = [
  ['pz', 'tint', 11, 'c436c23e212cba0f', { lightInk: '#271517', darkInk: '#f7edee', lightBg: '#faf5eb', darkBg: '#19090b', lightPrimary: '#6a1d2f' }],
  ['a', 'white', 146, 'b53b58a0e45255ef', { lightInk: '#111e12', darkInk: '#ecf2ec', lightBg: '#fffefc', darkBg: '#061207', lightPrimary: '#004b13' }],
  ['garden-path:g1', 'field', 269, '73eacd6aabafd90f', { lightInk: '#151a29', darkInk: '#edf0f7', lightBg: '#eee7d9', darkBg: '#090e1a', lightPrimary: '#263776' }],
  ['pz:g1:daily:2026-12-10', 'tint', 116, 'f3375b7889ded5d9', { lightInk: '#1a1c0c', darkInk: '#eff1ea', lightBg: '#faf5eb', darkBg: '#0e1003', lightPrimary: '#3b4200' }],
  ['ünïcode ✓', 'white', 48, '7cd88e03ec831683', { lightInk: '#26160e', darkInk: '#f6eeea', lightBg: '#fffefc', darkBg: '#180a04', lightPrimary: '#642900' }],
];
const fingerprint = (p) => crypto.createHash('sha256').update(JSON.stringify({ light: p.light, dark: p.dark, contrast: p.contrast })).digest('hex').slice(0, 16);

test('golden hex for 5 seeds (determinism lock)', () => {
  for (const [seed, ground, hue, fp, x] of GOLDEN) {
    const p = T.palette({ seed, ground });
    assert.equal(p.hue, hue, seed);
    assert.deepEqual({ lightInk: p.light.ink, darkInk: p.dark.ink, lightBg: p.light.bg, darkBg: p.dark.bg, lightPrimary: p.light.primary }, x, seed);
    assert.equal(fingerprint(p), fp, seed);
  }
});

test('same options give the same palette; different seeds differ; the hue equals PZ.rng.hash(seed) % 360', () => {
  assert.deepEqual(J(T.palette({ seed: 'q' })), J(T.palette({ seed: 'q' })));
  assert.notEqual(T.palette({ seed: 'q' }).light.primary, T.palette({ seed: 'r' }).light.primary);
  assert.equal(T.palette().seed, 'pz');
  assert.deepEqual(J(T.palette()), J(T.palette({ seed: 'pz', ground: 'tint', pieces: 'tol', regions: 8 })));
  assert.equal(T.palette({ seed: 42 }).seed, '42');
  const rngFile = path.join(CORE, 'src', 'rng.js');
  if (fs.existsSync(rngFile)) {
    const ctx = vm.createContext({ console });
    vm.runInContext(fs.readFileSync(rngFile, 'utf8'), ctx);
    for (const s of ['pz', 'a', 'ünïcode ✓', 'pz:g1:daily:2026-12-10']) assert.equal(T.palette({ seed: s }).hue, ctx.PZ.rng.hash(s) % 360, s);
  }
});

test('hue option: wraps, keeps fractions, and overrides the seed hue', () => {
  assert.equal(T.palette({ hue: -30 }).hue, 330);
  assert.equal(T.palette({ hue: 720 }).hue, 0);
  assert.equal(T.palette({ hue: 123.25 }).hue, 123.25);
  assert.deepEqual(J(T.palette({ seed: 'a', hue: 200 }).light), J(T.palette({ seed: 'a', hue: 560 }).light));
  assert.notEqual(T.palette({ seed: 'a', hue: 10 }).light.primary, T.palette({ seed: 'a', hue: 200 }).light.primary);
});

test('palette shape: frozen, all TOKENS per mode, contrast layer holds only state colours and pieces', () => {
  const p = T.palette({ seed: 'shape' });
  assert.ok(Object.isFrozen(p) && Object.isFrozen(p.light) && Object.isFrozen(p.contrast.dark) && Object.isFrozen(p.audit.failures));
  assert.deepEqual(Object.keys(p).sort(), ['audit', 'contrast', 'dark', 'hue', 'inputs', 'light', 'notes', 'seed', 'weak']);
  assert.deepEqual(Object.keys(p.inputs), ['band', 'tile', 'ink', 'fill', 'glow']);
  for (const k of T.INPUTS) assert.match(p.inputs[k], HEX, k);
  assert.deepEqual([...p.notes], [], 'no world, no notes');
  for (const m of ['light', 'dark']) {
    assert.deepEqual(Object.keys(p[m]).sort(), [...T.TOKENS].sort(), m);
    const keys = Object.keys(p.contrast[m]);
    for (const k of keys) assert.notEqual(p.contrast[m][k], p[m][k], m + ' ' + k + ': the contrast layer holds only tokens that differ');
    for (const k of ['ink', 'bg', 'cell', 'ok', 'bad', 'piece-1', 'on-piece-1']) assert.ok(keys.includes(k), m + ' ' + k);
    const t = { ...p[m], ...p.contrast[m] }; // C2 §11: the poles
    assert.ok(T.contrast(t.ink, t.bg) >= 15 && T.contrast(t.ink, t.cell) >= 15, m + ' high contrast ink ' + T.contrast(t.ink, t.bg).toFixed(1));
    assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => p.contrast[m]['piece-' + n]), ['#e69f00', '#56b4e9', '#009e73', '#f0e442', '#0072b2', '#d55e00'], 'Okabe–Ito');
    assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => p[m]['piece-' + n]), ['#4477aa', '#ee6677', '#228833', '#ccbb44', '#66ccee', '#aa3377'], 'Tol bright');
  }
  assert.ok(T.contrast(p.light.ink, p.light.bg) >= 7.02 && T.contrast(p.dark.ink, p.dark.bg) >= 7.02, 'solved with the 0.02 margin');
  assert.ok(T.contrast(p.light.bg, '#000000') > T.contrast(p.dark.bg, '#000000'), 'light ground is lighter than dark ground');
  assert.equal(p.light.primary, p.light.band, 'the primary button is the band');
});

test('pieces: okabe, custom hex (normalised), bad sets throw; regions 0..12', () => {
  const ok = T.palette({ pieces: 'okabe' });
  assert.equal(ok.light['piece-1'], '#e69f00');
  const custom = T.palette({ pieces: ['#ABC', '#0072B2', '#d55e00', '#f0e442', '#009e73', '#cc79a7'] });
  assert.equal(custom.light['piece-1'], '#aabbcc');
  assert.equal(custom.light['piece-2'], '#0072b2');
  const close = T.palette({ pieces: ['#ff0000', '#fe0000', '#00ff00', '#0000ff', '#ffff00', '#00ffff'] });
  assert.equal(close.audit.ok, false);
  assert.ok(close.audit.failures.some((f) => f.mode === 'light' && f.pair === 'pieces' && f.need === 0.1 && f.ratio < 0.1));
  assert.ok(!close.audit.failures.some((f) => f.mode === 'light-contrast' && /^pieces/.test(f.pair)), 'contrast mode swaps in Okabe–Ito');
  assert.throws(() => T.palette({ pieces: ['#fff'] }), /PZ\.theme\.palette: pieces must be/);
  assert.throws(() => T.palette({ pieces: 'rainbow' }), TypeError);
  assert.throws(() => T.palette({ pieces: ['#fff', '#000', 'red', '#111', '#222', '#333'] }), /PZ\.theme\.palette: each piece must be #rgb or #rrggbb \(got red\)/);
  assert.equal(Object.keys(T.palette({ regions: 0 }).light).filter((k) => k.startsWith('region-')).length, 0);
  const twelve = T.palette({ regions: 12 });
  assert.ok(twelve.light['region-12'] && twelve.audit.ok, JSON.stringify(twelve.audit.failures.slice(0, 3)));
  for (const r of [-1, 13, 2.5, '8']) assert.throws(() => T.palette({ regions: r }), RangeError);
});

test('argument errors use the PZ.theme.<fn>: <what> (got <value>) form', () => {
  assert.throws(() => T.palette({ ground: 'marble' }), { name: 'RangeError', message: "PZ.theme.palette: ground must be 'tint', 'white' or 'field' (got marble)" });
  assert.throws(() => T.palette({ hue: NaN }), { name: 'TypeError', message: /^PZ\.theme\.palette: hue must be a number/ });
  assert.throws(() => T.palette({ hue: '30' }), TypeError);
  assert.throws(() => T.oklch(0.5, NaN, 10), { name: 'TypeError', message: /^PZ\.theme\.oklch: / });
  assert.throws(() => T.contrast('#fff', 'white'), /PZ\.theme\.color: expected #rgb or #rrggbb \(got white\)/);
  assert.throws(() => T.deltaE('#12345', '#fff'), TypeError);
  assert.throws(() => T.color('nope'), { name: 'TypeError', message: 'PZ.theme.color: unknown token (got nope)' });
  assert.throws(() => T.tokens('sepia'), { name: 'RangeError', message: "PZ.theme.tokens: mode must be 'light' or 'dark' (got sepia)" });
  assert.throws(() => T.color('ink', 'Dark'), RangeError);
  assert.throws(() => T.subscribe('fn'), /PZ\.theme\.subscribe: fn must be a function/);
  assert.throws(() => T.audit({ 'ink}': '#000' }), /PZ\.theme\.tokens: bad token name/);
});

// ---------------------------------------------------------------- colour maths

test('contrast() matches WCAG reference pairs', () => {
  assert.equal(T.contrast('#777777', '#ffffff').toFixed(2), '4.48');
  assert.equal(T.contrast('#000000', '#ffffff'), 21);
  assert.equal(T.contrast('#ffffff', '#000000'), 21);
  assert.equal(T.contrast('#3a7bd5', '#3a7bd5'), 1);
  assert.equal(T.contrast('#767676', '#ffffff').toFixed(2), '4.54'); // the classic smallest AA grey on white
  assert.equal(T.contrast('#595959', '#ffffff').toFixed(2), '7.00');
  assert.equal(T.contrast('#777', '#FFF'), T.contrast('#777777', '#ffffff'), 'shorthand and case');
  assert.ok(T.contrast('#777777', '#ffffff') < 4.5, 'never rounded up: 4.478 fails 4.5');
});

test('oklch() returns in-gamut hex and clamps out-of-gamut chroma at constant L and h', () => {
  assert.equal(T.oklch(1, 0, 0), '#ffffff');
  assert.equal(T.oklch(0, 0, 0), '#000000');
  assert.equal(T.oklch(1.7, 0.1, 30), '#ffffff', 'L clamps to 1');
  assert.equal(T.oklch(-1, 0.1, 30), '#000000', 'L clamps to 0');
  assert.equal(T.oklch(0.6, -1, 30), T.oklch(0.6, 0, 30), 'negative chroma is grey');
  for (let h = 0; h < 360; h += 7.5) for (const L of [0.2, 0.5, 0.8, 0.95]) {
    const x = T.oklch(L, 0.5, h); // far out of gamut everywhere
    assert.match(x, HEX);
    assert.ok(T.deltaE(x, T.oklch(L, 0, h)) > 0.01 || L > 0.94, 'keeps some chroma at ' + L + '/' + h);
  }
  // in-gamut colours round-trip to within one 8-bit step of the research conversion
  const PT = require(RESEARCH);
  for (const [L, C, h] of [[0.7, 0.1, 145], [0.45, 0.2, 264], [0.9, 0.15, 100], [0.62, 0.3, 30], [0.3, 0.4, 300]]) {
    assert.equal(T.oklch(L, C, h), PT.oklch(L, C, h), [L, C, h].join());
  }
});

test('deltaE() is OKLab distance: 0 for equal, 1 for black/white, symmetric; matches the research deltaEOK', () => {
  assert.equal(T.deltaE('#123456', '#123456'), 0);
  assert.ok(Math.abs(T.deltaE('#000000', '#ffffff') - 1) < 1e-6);
  assert.equal(T.deltaE('#ff0000', '#00ff00'), T.deltaE('#00ff00', '#ff0000'));
  const PT = require(RESEARCH);
  for (const [a, b] of [['#4477aa', '#ee6677'], ['#228833', '#ccbb44'], ['#fafafa', '#f5f5f5']]) assert.ok(Math.abs(T.deltaE(a, b) - PT.deltaEOK(a, b)) < 1e-12);
});

test('research cross-check: contrast and the protan/deutan simulation agree with procedural-theming.code.js', () => {
  const PT = require(RESEARCH);
  const hexes = []; // a fixed sample of colours from an integer LCG (no Math.random)
  let s = 7;
  for (let i = 0; i < 300; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; hexes.push('#' + (s >>> 8).toString(16).padStart(6, '0').slice(0, 6)); }
  for (let i = 0; i < hexes.length - 1; i++) assert.ok(Math.abs(T.contrast(hexes[i], hexes[i + 1]) - PT.contrast(hexes[i], hexes[i + 1])) < 1e-12);
  // Six colours that are distinct for normal vision but collapse under CVD; the audit's reported minimum must equal
  // the research minPairDE (floored to 3 decimals) for both simulations.
  for (let k = 0; k < 40; k++) {
    const set = hexes.slice(k * 6, k * 6 + 6);
    const a = T.audit(Object.fromEntries(set.map((x, i) => ['piece-' + (i + 1), x])));
    for (const kind of ['protan', 'deutan']) {
      const want = PT.minPairDE(set, kind), f = a.failures.find((x) => x.pair === 'pieces ' + kind);
      if (want < 0.04) assert.equal(f.ratio, Math.floor(want * 1000) / 1000, kind + ' ' + set);
      else assert.equal(f, undefined, kind + ' ' + set);
    }
  }
});

test('onColor() always reaches the target (4.5 default, or a custom one), tinted by hue when it can', () => {
  for (let r = 0; r < 16; r++) for (let g = 0; g < 16; g++) for (let b = 0; b < 16; b++) {
    const fill = '#' + [r, g, b].map((v) => v.toString(16)).join('');
    const on = T.onColor(fill);
    assert.match(on, HEX);
    assert.ok(T.contrast(on, fill) >= 4.5, fill + ' -> ' + on);
  }
  assert.equal(T.onColor('#000000'), T.oklch(0.985, 0.01, 0));
  assert.equal(T.onColor('#ffffff', { hue: 200 }), T.oklch(0.2, 0.02, 200));
  assert.ok(T.contrast(T.onColor('#808080', { target: 7 }), '#808080') >= 4.5, 'impossible targets give the better of white and black');
  assert.equal(T.onColor('#808080', { target: 7 }), '#000000');
  for (const fill of ['#4477aa', '#ccbb44', '#1e1e1e']) assert.ok(T.contrast(T.onColor(fill, { target: 7 }), fill) >= 7.02 || T.onColor(fill, { target: 7 }).match(/^#(000000|ffffff)$/));
});

// ---------------------------------------------------------------- audit rules = the §2.7 table

// The §2.7 "must meet" column, written out by hand from the doc (fg, need, backgrounds).
const DOC_RULES = [
  ['ink', 7, ['bg', 'surface', 'mark', 'cell', 'cell-alt', 'sel', 'peer', 'same', 'region-1', 'region-2', 'region-3', 'region-4', 'region-5', 'region-6', 'region-7', 'region-8']],
  ['ink-muted', 4.5, ['bg', 'surface', 'cell', 'cell-alt', 'sel', 'peer', 'same']], ['edge', 3, ['bg', 'surface']],
  ['on-band', 4.5, ['band']], ['on-band-2', 4.5, ['band']], ['on-primary', 4.5, ['primary']], ['primary', 3, ['surface']],
  ['accent', 3, ['bg', 'surface']], ['on-accent', 4.5, ['accent']], ['accent-text', 4.5, ['bg', 'surface']], ['focus', 3, ['bg', 'surface', 'cell']],
  ['grid', 3, ['cell', 'cell-alt']], ['grid-strong', 3, ['cell']], ['entry', 4.5, ['cell', 'cell-alt', 'sel', 'peer', 'same']],
  ['fill-edge', 3, ['cell']], ['on-fill', 4.5, ['fill']], ['sel-ring', 3, ['sel', 'cell']],
  ['ok', 4.5, ['bg', 'surface', 'cell']], ['warn', 4.5, ['bg', 'surface', 'cell']], ['bad', 4.5, ['bg', 'surface', 'cell', 'cell-alt', 'sel', 'peer', 'same']],
  ...[1, 2, 3, 4, 5, 6].map((n) => ['on-piece-' + n, 4.5, ['piece-' + n]]), ['piece-edge', 3, ['cell']],
];

test('audit() checks exactly the §2.7 contrast pairs, plus the deltaE floors', () => {
  const grey = Object.fromEntries(T.TOKENS.map((k) => [k, '#808080']));
  const a = T.audit(grey);
  assert.equal(a.ok, false);
  const want = DOC_RULES.flatMap(([fg, need, bgs]) => bgs.map((b) => fg + '/' + b + '@' + need));
  const got = a.failures.filter((f) => f.pair.includes('/') && !f.pair.startsWith('region-')).map((f) => f.pair + '@' + f.need);
  assert.deepEqual(got.sort(), want.sort());
  for (const f of a.failures.filter((x) => !x.pair.startsWith('region-') && x.pair.includes('/'))) assert.equal(f.ratio, 1);
  assert.deepEqual(a.failures.filter((f) => f.pair.startsWith('pieces')).map((f) => [f.pair, f.ratio, f.need]),
    [['pieces', 0, 0.1], ['pieces protan', 0, 0.04], ['pieces deutan', 0, 0.04]]);
  assert.deepEqual(a.failures.filter((f) => f.pair.startsWith('region-')).map((f) => f.pair),
    [1, 2, 3, 4, 5, 6, 7].flatMap((n) => [8, 7, 6, 5, 4, 3, 2].filter((m) => m > n).reverse().map((m) => 'region-' + n + '/region-' + m)), 'every pair of regions (C9)');
});

test('audit() flags one broken pair at a time with its ratio, and missing tokens as ratio 0', () => {
  const p = T.palette({ seed: 'one' });
  for (const [fg, need, bgs] of DOC_RULES) {
    const t = { ...p.light, [fg]: p.light[bgs[0]] };
    const f = T.audit(t).failures.find((x) => x.pair === fg + '/' + bgs[0]);
    assert.deepEqual(f, { pair: fg + '/' + bgs[0], ratio: 1, need }, fg);
  }
  const t = { ...p.dark }; delete t['grid-strong'];
  assert.deepEqual(T.audit(t).failures, [{ pair: 'grid-strong/cell', ratio: 0, need: 3 }]);
  const near = { ...p.light, 'region-3': p.light['region-2'] };
  assert.deepEqual(T.audit(near).failures, [{ pair: 'region-2/region-3', ratio: 0, need: 0.03 }]);
  // camelCase names are accepted and mean the same tokens
  const camel = {}; for (const [k, v] of Object.entries(p.light)) camel[k.replace(/-([a-z])/g, (m, c) => c.toUpperCase()).replace(/-(\d)/, '$1')] = v;
  assert.deepEqual(T.audit(camel), { ok: true, failures: [] });
  // a ratio just under the need is reported floored, never rounded up to pass-looking numbers
  const f = T.audit({ ...p.light, 'ink-muted': '#777777', bg: '#ffffff' }).failures.find((x) => x.pair === 'ink-muted/bg');
  assert.equal(f.ratio, 4.478);
});

// ---------------------------------------------------------------- css() and TOKENS

test('css() is one @layer pz with exactly 5 rule blocks, no light-dark(), every TOKENS name, and fallbacks on var()', () => {
  const p = T.palette({ seed: 'css' }), out = T.css(p);
  assert.ok(out.startsWith('@layer pz{'));
  assert.ok(!out.includes('light-dark('));
  const inner = out.slice('@layer pz{'.length, -1);
  const blocks = inner.match(/[^{}]+\{[^{}]*\}/g);
  assert.equal(blocks.length, 5);
  assert.equal(inner.replace(/[^{}]+\{[^{}]*\}/g, '').trim(), '', 'nothing outside the 5 blocks');
  assert.deepEqual(blocks.map((b) => b.slice(0, b.indexOf('{')).trim()), [':root', ':root[data-pz-mode=dark]',
    ':root:not([data-pz-mode=dark])[data-pz-colors=contrast]', ':root[data-pz-mode=dark][data-pz-colors=contrast]', ':root[data-pz-motion=reduce]']);
  for (const k of T.TOKENS) {
    assert.ok(blocks[0].includes('--pz-' + k + ':' + p.light[k] + ';') || blocks[0].endsWith('--pz-' + k + ':' + p.light[k] + '}'), 'light ' + k);
    assert.ok(blocks[1].includes('--pz-' + k + ':' + p.dark[k]), 'dark ' + k);
  }
  for (const k of ['radius', 'radius-sm', 'focus-w', 'font', 'font-num', 'font-display', 'font-voice', 'font-mono', 'dur', 'dur-fast', 'ease', 'spring', 'target']) {
    assert.match(blocks[0], new RegExp('--pz-' + k + ':'), 'fixed ' + k);
  }
  assert.match(blocks[0], /--pz-radius:14px;--pz-radius-sm:10px;--pz-focus-w:3px;--pz-font:"Archivo",system-ui,sans-serif;/);
  assert.match(blocks[0], /--pz-font-voice:"Newsreader","Iowan Old Style",Charter,Georgia,serif;--pz-font-mono:"IBM Plex Mono",ui-monospace,Menlo,monospace;/);
  assert.match(blocks[0], /--pz-dur:180ms;--pz-dur-fast:100ms;--pz-ease:cubic-bezier\(\.16,1,\.3,1\);--pz-target:44px;--pz-spring:/);
  assert.match(blocks[0], /--pz-spring:linear\(0,[\d.,]+,1\)/);
  assert.match(blocks[0], /color-scheme:light/);
  assert.match(blocks[1], /color-scheme:dark/);
  assert.equal(blocks[4].trim(), ':root[data-pz-motion=reduce]{--pz-dur:0ms;--pz-dur-fast:0ms}');
  for (const k of Object.keys(p.contrast.light)) assert.ok(blocks[2].includes('--pz-' + k + ':' + p.contrast.light[k]));
  for (const k of Object.keys(p.contrast.dark)) assert.ok(blocks[3].includes('--pz-' + k + ':' + p.contrast.dark[k]));
  for (const m of out.matchAll(/var\(--pz-[a-z-]+(,)?/g)) assert.ok(m[1], 'var() without fallback: ' + m[0]);
});

test('css() accepts a hand-made palette (no contrast layer, camelCase, #rgb) and refuses values that would break the CSS', () => {
  const out = T.css({ light: { inkMuted: '#ABC' }, dark: { ink: '#fff' } });
  assert.match(out, /:root\{color-scheme:light;[^}]*--pz-ink-muted:#aabbcc\}/);
  assert.match(out, /:root\[data-pz-mode=dark\]\{color-scheme:dark;--pz-ink:#ffffff\}/);
  assert.match(out, /:root:not\(\[data-pz-mode=dark\]\)\[data-pz-colors=contrast\]\{\}/);
  assert.throws(() => T.css({ light: { ink: '#000;}body{display:none' }, dark: {} }), TypeError);
  assert.throws(() => T.css({ light: { 'ink}': '#000' }, dark: {} }), /bad token name/);
});

test('TOKENS equals the §2.7 per-mode colour token table in API.md', () => {
  const start = API.indexOf('**Per-mode colour tokens**'), end = API.indexOf('**Fixed tokens**');
  assert.ok(start > 0 && end > start, 'API.md §2.7 table found');
  const names = [];
  for (const line of API.slice(start, end).split('\n')) {
    if (!line.startsWith('| `')) continue;
    const cell = line.split('|')[1];
    const range = /`([a-z-]+)-(\d+)`\.\.`\1-(\d+)`/.exec(cell);
    if (range) { for (let n = +range[2]; n <= +range[3]; n++) names.push(range[1] + '-' + n); continue; }
    for (const m of cell.matchAll(/`([a-z][a-z0-9-]*)`/g)) names.push(m[1]);
  }
  assert.equal(names.length, 61);
  assert.deepEqual([...T.TOKENS].sort(), names.sort());
});

// ---------------------------------------------------------------- live state with stubs (DOM-facing parts)

test('without a DOM (node): init returns the palette and light mode, never throws', () => {
  const { PZ, calls } = load();
  const r = PZ.theme.init();
  assert.equal(r.mode, 'light');
  assert.ok(r.palette.audit.ok);
  assert.equal(PZ.theme.mode(), 'light');
  assert.equal(PZ.theme.reducedMotion(), false);
  assert.equal(PZ.theme.color('ink'), r.palette.light.ink);
  assert.equal(PZ.theme.color('inkMuted', 'dark'), r.palette.dark['ink-muted']);
  assert.equal(PZ.theme.color('onPiece3'), r.palette.light['on-piece-3']);
  assert.deepEqual(J(PZ.theme.tokens('dark')), J(r.palette.dark));
  assert.deepEqual(calls.error, []);
});

test('color() and tokens() work before init (default palette) and return copies', () => {
  const { PZ } = load();
  assert.equal(PZ.theme.color('bg'), T.palette().light.bg);
  const t = PZ.theme.tokens();
  t.ink = '#000000';
  assert.notEqual(PZ.theme.tokens().ink, '#000000', 'callers cannot change the palette');
});

test('mode(): data-theme first, then prefers-color-scheme, then light; unknown data-theme values are ignored', () => {
  for (const [opts, want] of [[{ theme: 'dark' }, 'dark'], [{ theme: 'light', dark: true }, 'light'], [{ dark: true }, 'dark'],
    [{}, 'light'], [{ theme: 'sepia', dark: true }, 'dark'], [{ theme: 'DARK' }, 'light'], [{ dark: true, media: false }, 'light']]) {
    const b = fakeBrowser(opts), { PZ } = load(b.globals);
    assert.equal(PZ.theme.mode(), want, JSON.stringify(opts));
  }
});

test('init writes data-pz-mode/motion/colors, injects one <style data-pz-css="theme">, and re-init replaces it', () => {
  const b = fakeBrowser({ dark: true }), { PZ } = load(b.globals);
  const r = PZ.theme.init({ seed: 'dom' });
  assert.equal(r.mode, 'dark');
  assert.equal(b.html('data-pz-mode'), 'dark');
  assert.equal(b.html('data-pz-motion'), 'full');
  assert.equal(b.html('data-pz-colors'), 'standard');
  assert.equal(b.styles.length, 1);
  assert.equal(b.styles[0].attrs['data-pz-css'], 'theme');
  assert.equal(b.styles[0].textContent, PZ.theme.css(r.palette));
  const r2 = PZ.theme.init({ seed: 'other', ground: 'white' });
  assert.equal(b.styles.length, 1, 'still one style element');
  assert.equal(b.styles[0].textContent, PZ.theme.css(r2.palette));
  assert.equal(PZ.theme.color('bg', 'light'), T.palette({ seed: 'other', ground: 'white' }).light.bg);
  assert.ok(T.contrast(PZ.theme.color('bg', 'light'), '#ffffff') < 1.02, 'the white ground is white (a breath of the tile hue)');
  assert.equal(b.observers.length, 1, 'one watcher, even after re-init');
  assert.deepEqual(J(b.observers[0].opts), { attributes: true, attributeFilter: ['data-theme'] });
  assert.ok(!b.writes.includes('data-theme'), 'theme never writes data-theme');
});

test('late data-theme flips the mode once; repeats and the same value do not fire again', () => {
  const b = fakeBrowser(), { PZ } = load(b.globals);
  PZ.theme.init({ seed: 'late' });
  const seen = [];
  PZ.theme.subscribe((s) => seen.push({ ...s }));
  assert.equal(PZ.theme.mode(), 'light');
  b.setTheme('dark'); // 50-181 ms after start on the platform
  assert.equal(b.html('data-pz-mode'), 'dark');
  assert.deepEqual(seen, [{ mode: 'dark', colors: 'standard', motion: 'full' }]);
  b.setTheme('dark'); b.setTheme('dark');
  assert.equal(seen.length, 1);
  assert.equal(PZ.theme.color('ink'), PZ.theme.tokens('dark').ink);
  b.setTheme('light');
  assert.equal(seen.length, 2);
  assert.equal(seen[1].mode, 'light');
  b.setTheme(null); // attribute removed: back to the system scheme (light here), no change
  assert.equal(seen.length, 2);
});

test('a system light/dark switch with no data-theme is followed live; with data-theme it is ignored', () => {
  const b = fakeBrowser(), { PZ } = load(b.globals);
  PZ.theme.init();
  const seen = [];
  PZ.theme.subscribe((s) => seen.push(s.mode));
  b.setMedia('(prefers-color-scheme: dark)', true);
  assert.deepEqual(seen, ['dark']);
  b.setTheme('light');
  b.setMedia('(prefers-color-scheme: dark)', false);
  b.setMedia('(prefers-color-scheme: dark)', true);
  assert.deepEqual(seen, ['dark', 'light']);
});

test('prefs: colors=contrast switches pieces and state colours; motion reduce/full/auto; prefs subscription is replaced on re-init', () => {
  const b = fakeBrowser({ reduce: true }), { PZ } = load(b.globals);
  const prefs = fakePrefs({ motion: 'auto', colors: 'standard' });
  const r = PZ.theme.init({ prefs, seed: 'prefs' });
  const seen = [];
  PZ.theme.subscribe((s) => seen.push({ ...s }));
  assert.equal(PZ.theme.reducedMotion(), true, 'auto follows the OS');
  assert.equal(b.html('data-pz-motion'), 'reduce');
  prefs.set('motion', 'full');
  assert.equal(PZ.theme.reducedMotion(), false);
  assert.equal(b.html('data-pz-motion'), 'full');
  prefs.set('colors', 'contrast');
  assert.equal(b.html('data-pz-colors'), 'contrast');
  assert.equal(PZ.theme.color('piece-1'), '#e69f00');
  assert.equal(PZ.theme.color('ok'), r.palette.contrast.light.ok);
  assert.equal(PZ.theme.color('ink'), r.palette.contrast.light.ink, 'C2 §11: high contrast ink is a pole');
  const same = PZ.theme.TOKENS.find((k) => !(k in r.palette.contrast.light));
  assert.equal(PZ.theme.color(same), r.palette.light[same], 'tokens not in the contrast layer are unchanged');
  assert.equal(PZ.theme.tokens().bad, r.palette.contrast.light.bad);
  prefs.set('motion', 'reduce');
  assert.equal(PZ.theme.reducedMotion(), true);
  prefs.set('sound', false); // unrelated pref: no event
  assert.deepEqual(seen.map((s) => s.colors + '/' + s.motion), ['standard/full', 'contrast/full', 'contrast/reduce']);
  b.setMedia('(prefers-reduced-motion: reduce)', false); // motion pinned to 'reduce' by prefs: no change
  assert.equal(seen.length, 3);
  // re-init with new prefs drops the old subscription
  const prefs2 = fakePrefs({ motion: 'auto', colors: 'standard' });
  PZ.theme.init({ prefs: prefs2, seed: 'prefs' });
  assert.equal(prefs.subs.size, 0);
  assert.equal(prefs2.subs.size, 1);
  assert.equal(b.html('data-pz-colors'), 'standard');
  prefs.set('colors', 'contrast');
  assert.equal(b.html('data-pz-colors'), 'standard', 'old prefs no longer apply');
});

test('prefs without motion/colors keys, prefs whose get throws, and prefs without subscribe use the defaults', () => {
  const b = fakeBrowser({ reduce: true }), { PZ, calls } = load(b.globals);
  PZ.theme.init({ prefs: fakePrefs({ sound: true }) });
  assert.equal(b.html('data-pz-colors'), 'standard');
  assert.equal(PZ.theme.reducedMotion(), true);
  PZ.theme.init({ prefs: { get() { throw new Error('broken'); } } });
  assert.equal(b.html('data-pz-motion'), 'reduce');
  PZ.theme.init({ prefs: { get: (k) => (k === 'colors' ? 'contrast' : 'full') } });
  assert.equal(b.html('data-pz-colors'), 'contrast');
  assert.equal(b.html('data-pz-motion'), 'full');
  assert.deepEqual(calls.error, []);
});

test('subscribe: unsubscribe twice is harmless; a throwing subscriber is reported and the others still run', () => {
  const qa = { errors: [], warnings: [] };
  const b = fakeBrowser(), { PZ, calls } = load(b.globals);
  PZ.config = { qa: () => qa };
  PZ.theme.init();
  const got = [];
  const un1 = PZ.theme.subscribe(() => { throw new Error('boom'); });
  const un2 = PZ.theme.subscribe((s) => got.push(s.mode));
  b.setTheme('dark');
  assert.deepEqual(got, ['dark']);
  assert.ok(calls.error.some((m) => /boom/.test(m)));
  assert.ok(qa.errors.some((m) => /boom/.test(m)));
  un1(); un1(); un2(); un2();
  b.setTheme('light');
  assert.deepEqual(got, ['dark']);
  const frozen = []; // a frozen payload: one subscriber can't change what the next one sees
  PZ.theme.subscribe((s) => frozen.push(Object.isFrozen(s)));
  b.setTheme('dark');
  assert.deepEqual(frozen, [true]);
});

test('theme.light/dark: an owner token for one mode is used, solved like the rest, and a moved one is a note', () => {
  const qa = { errors: [], warnings: [] };
  const b = fakeBrowser(), { PZ, calls } = load(b.globals);
  PZ.config = { qa: () => qa };
  const base = T.palette({ seed: 'game' });
  const r = PZ.theme.init({ seed: 'game', theme: { light: { bg: '#FFF', inkMuted: '#5a5a5a', entry: '#ddd' }, dark: { bg: '#000000' } } });
  assert.equal(r.palette.light.bg, '#ffffff');
  assert.equal(r.palette.light.inkMuted, undefined, 'tokens are kebab-case');
  assert.equal(r.palette.dark.bg, '#000000');
  assert.equal(r.palette.light.ink, base.light.ink, 'unlisted tokens come from the derivation');
  assert.notEqual(r.palette.light.entry, '#dddddd');
  assert.ok(T.contrast(r.palette.light.entry, r.palette.light.cell) >= 4.5);
  assert.ok(r.palette.audit.ok, JSON.stringify(r.palette.audit.failures.slice(0, 3)));
  const n = `CONFIG.theme.light.entry "#ddd" was changed to "${r.palette.light.entry}" so it keeps 4.5:1 on cell, cell-alt, sel, peer and same. Fix: use "${r.palette.light.entry}", or a colour further from its background.`;
  assert.ok(r.notes.includes(n), r.notes.join('\n'));
  assert.ok(calls.warn.includes(n) && qa.warnings.includes(n), 'notes go to console.warn and __qa.warnings');
  assert.ok(r.notes.some((m) => /^CONFIG\.theme\.light\.inkMuted is not a colour name\. Fix: use band, tile, ink, fill, glow or a PZ\.theme\.TOKENS name\.$/.test(m)));
  assert.match(b.styles[0].textContent, /--pz-bg:#ffffff/);
});

test('sandbox failures: storage throwing SecurityError, matchMedia throwing, no MutationObserver, no matchMedia', () => {
  const security = () => { const e = new Error('The operation is insecure.'); e.name = 'SecurityError'; throw e; };
  { // storage throws on access: theme never touches it
    const b = fakeBrowser({ dark: true });
    const g = { ...b.globals };
    Object.defineProperty(g, 'localStorage', { get: security, enumerable: true });
    Object.defineProperty(g, 'sessionStorage', { get: security, enumerable: true });
    const { PZ, calls } = load(g);
    assert.equal(PZ.theme.init().mode, 'dark');
    assert.deepEqual(calls.error, []);
  }
  { // matchMedia throws (old or locked-down engines): light, unless data-theme says otherwise
    const b = fakeBrowser({ theme: 'dark' });
    b.globals.matchMedia = () => { throw new Error('nope'); };
    const { PZ } = load(b.globals);
    assert.equal(PZ.theme.init().mode, 'dark');
    assert.equal(PZ.theme.reducedMotion(), false);
    b.setTheme('light');
    assert.equal(b.html('data-pz-mode'), 'light');
  }
  { // no MutationObserver: no crash; the attribute present at init is used, later changes are picked up on the next apply
    const b = fakeBrowser({ theme: 'dark', observer: false });
    const { PZ, calls } = load(b.globals);
    assert.equal(PZ.theme.init().mode, 'dark');
    assert.equal(b.html('data-pz-mode'), 'dark');
    assert.deepEqual(calls.error, []);
  }
  { // neither MutationObserver nor matchMedia: light mode only, no crash
    const b = fakeBrowser({ observer: false, media: false, dark: true });
    const { PZ } = load(b.globals);
    assert.equal(PZ.theme.init().mode, 'light');
    assert.equal(b.html('data-pz-mode'), 'light');
  }
  { // a document without <head> (odd hosts): the style goes on <html>
    const b = fakeBrowser();
    const appended = [];
    b.globals.document.head = null;
    b.globals.document.documentElement.appendChild = (el) => appended.push(el);
    const { PZ } = load(b.globals);
    PZ.theme.init();
    assert.equal(appended.length, 1);
  }
});

// ---------------------------------------------------------------- review regressions (each failed before its fix)

test('pencil marks (ink-muted) and conflict digits (bad) reach 4.5:1 on every cell state, sel included', () => {
  // visual-art-direction.md: "Pencil | inkMuted | 4.5:1 on all states". ink-muted on sel was 4.12 in about a third of light palettes.
  for (const ground of ['tint', 'white', 'field']) for (let i = 0; i < 200; i++) {
    const p = T.palette({ seed: 'pencil-' + i, ground });
    for (const t of [p.light, p.dark, { ...p.light, ...p.contrast.light }, { ...p.dark, ...p.contrast.dark }]) {
      for (const fg of ['ink-muted', 'bad']) for (const bg of ['cell', 'cell-alt', 'sel', 'peer', 'same']) {
        assert.ok(T.contrast(t[fg], t[bg]) >= 4.5, ground + ' pencil-' + i + ' ' + fg + '/' + bg + ' ' + T.contrast(t[fg], t[bg]).toFixed(3));
      }
    }
  }
});

test('color() throws for names that exist only on Object.prototype (constructor, __proto__, valueOf)', () => {
  for (const name of ['constructor', '__proto__', 'valueOf', 'hasOwnProperty']) {
    assert.throws(() => T.color(name), { name: 'TypeError', message: /PZ\.theme\.color: unknown token/ }, name);
  }
});

test('audit() checks every pair of regions by number, whatever order the keys come in (C9)', () => {
  const t = { 'region-1': '#aaaaaa', 'region-3': '#335577', 'region-2': '#aaaaaa' };
  const f = T.audit(t).failures.filter((x) => x.pair.startsWith('region-'));
  assert.deepEqual(f, [{ pair: 'region-1/region-2', ratio: 0, need: 0.03 }]);
  const p = T.palette({ seed: 'order', regions: 12 }), rev = {};
  for (let n = 12; n >= 1; n--) rev['region-' + n] = p.light['region-' + n];
  rev['region-7'] = rev['region-6'];
  assert.deepEqual(T.audit(rev).failures.filter((x) => x.pair.startsWith('region-')).map((x) => x.pair), ['region-6/region-7']);
  // a graph colouring can put tints 1 and 3 side by side: non-neighbours in number are checked too
  const far = { ...p.light, 'region-9': p.light['region-2'] };
  assert.deepEqual(T.audit(far).failures.map((x) => x.pair), ['region-2/region-9']);
});

test('oklch() clamps any chroma to the gamut edge, however large', () => {
  for (const C of [0.5, 5, 1e3, 1e9]) assert.equal(T.oklch(0.6, C, 30), T.oklch(0.6, 0.5, 30), String(C));
  assert.equal(T.oklch(0.6, 1e9, 30), '#ee1300');
});

test('palette(null) and init(null) use the defaults instead of throwing a destructuring error', () => {
  assert.deepEqual(J(T.palette(null)), J(T.palette()));
  const { PZ } = load();
  assert.equal(PZ.theme.init(null).palette.seed, 'pz');
});

test('0.2.1: stroke, gutter, target-min and ease-back are gone (no rule read them); init({tokens}) is ignored, as in 0.2', () => {
  const css = T.css(T.palette());
  for (const k of ['stroke', 'gutter', 'target-min', 'ease-back']) assert.ok(!css.includes('--pz-' + k + ':'), k);
  const { PZ } = load();
  assert.deepEqual(J(PZ.theme.init({ tokens: { ink: '#ff0000' } }).palette), J(PZ.theme.init({}).palette));
});

test('0.2.1: theme.hue is a note when band, ink and fill set every hue; a dark focus also moves the cursor ring', () => {
  const ins = { band: '#334455', tile: '#f4efe4', ink: '#1a1f2b', fill: '#2a3550', glow: '#a9dcf5' };
  const p = T.palette({ hue: 192, inputs: ins });
  assert.deepEqual([...p.notes], ['CONFIG.theme.hue is not read: band, ink and fill are set. Fix: delete it.']);
  assert.deepEqual([...T.palette({ hue: 192, inputs: { ...ins, fill: undefined } }).notes], [], 'hue colours a missing fill');
  assert.deepEqual([...T.palette({ inputs: ins }).notes], []);
  const q = T.palette({ inputs: ins, world: { dark: { focus: '#f2c14e' } } });
  assert.equal(q.dark.focus, '#f2c14e');
  assert.equal(q.dark['sel-ring'], '#f2c14e', 'the cursor ring follows the focus colour');
  assert.notEqual(T.palette({ inputs: ins }).dark.focus, '#f2c14e');
  assert.ok(T.contrast(q.dark.focus, q.dark.cell) >= 3 && T.contrast(q.dark['sel-ring'], q.dark.sel) >= 3);
  const r = T.palette({ inputs: ins, world: { dark: { focus: '#3a3f4a' } } }); // too dark on the dark cell: walked to 3:1 and noted
  assert.ok(T.contrast(r.dark.focus, r.dark.cell) >= 3 && T.contrast(r.dark['sel-ring'], r.dark.cell) >= 3);
  assert.ok(r.notes.some((m) => /^CONFIG\.theme\.dark\.focus "#3a3f4a" was changed to/.test(m)));
  assert.equal(q.audit.ok, true);
});

test('init warns about audit failures of the palette it applies', () => {
  const qa = { errors: [], warnings: [] };
  const { PZ, calls } = load();
  PZ.config = { qa: () => qa };
  PZ.theme.init({ pieces: ['#ff0000', '#fe0000', '#00ff00', '#0000ff', '#ffff00', '#00ffff'] });
  assert.ok(calls.warn.some((m) => /^PZ\.theme: light pieces is 0\.\d+, needs 0\.1$/.test(m)), calls.warn.join('\n'));
  assert.ok(qa.warnings.length >= 1 && qa.warnings.length <= 5);
  const n = calls.warn.length;
  PZ.theme.init({ seed: 'clean' });
  assert.equal(calls.warn.length, n, 'a generated palette passes and stays quiet');
});

test('reducedMotion(): a motion value other than reduce/full follows the OS (fails safe)', () => {
  const b = fakeBrowser({ reduce: true }), { PZ } = load(b.globals);
  PZ.theme.init({ prefs: fakePrefs({ motion: 'sometimes', colors: 'standard' }) });
  assert.equal(PZ.theme.reducedMotion(), true);
  assert.equal(b.html('data-pz-motion'), 'reduce');
});

test('unrelated pref changes write nothing to <html>; data-pz-* are written only when they change', () => {
  const b = fakeBrowser(), { PZ } = load(b.globals);
  const prefs = fakePrefs({ motion: 'auto', colors: 'standard', volume: 0.5 });
  PZ.theme.init({ prefs });
  const n = b.writes.length;
  for (let i = 0; i < 50; i++) prefs.set('volume', i / 50); // a volume slider being dragged
  assert.equal(b.writes.length, n);
  prefs.set('colors', 'contrast');
  assert.deepEqual(b.writes.slice(n), ['data-pz-colors']);
});

test('color() is cheap enough for a canvas redraw: no matchMedia call and no token copy per call', () => {
  const b = fakeBrowser();
  let mm = 0;
  const real = b.globals.matchMedia;
  b.globals.matchMedia = (q) => { mm++; return real(q); };
  const { PZ } = load(b.globals);
  PZ.theme.init();
  const before = mm;
  for (let i = 0; i < 900; i++) PZ.theme.color('cell');
  assert.ok(mm - before <= 2, (mm - before) + ' matchMedia calls for 900 color() calls');
  b.setMedia('(prefers-color-scheme: dark)', true); // the cached MediaQueryList is live
  assert.equal(PZ.theme.mode(), 'dark');
  assert.equal(PZ.theme.color('cell'), PZ.theme.tokens('dark').cell);
});

test('with no prefs, color() costs about what it costs with prefs (no throw-and-catch per call)', () => {
  // A thrown-and-caught TypeError per color() call made a 30x30 canvas redraw take about 14 ms in Chromium.
  const b = fakeBrowser(), { PZ } = load(b.globals);
  const time = () => { const runs = []; for (let f = 0; f < 7; f++) { const t0 = process.hrtime.bigint(); for (let i = 0; i < 2700; i++) PZ.theme.color('cell'); runs.push(Number(process.hrtime.bigint() - t0)); } return runs.sort((x, y) => x - y)[3]; };
  PZ.theme.init({ prefs: fakePrefs({ motion: 'auto', colors: 'standard' }) });
  time();
  const withPrefs = time();
  PZ.theme.init();
  const noPrefs = time();
  assert.ok(noPrefs < 3 * withPrefs, 'no prefs ' + noPrefs + ' ns vs prefs ' + withPrefs + ' ns');
});

// ---------------------------------------------------------------- C2: five world inputs, with hostile ones
const WORLD = { band: '#681d3b', tile: '#f8f1e3', ink: '#26151a', fill: '#9c3e60', glow: '#ffd16b' }; // the template's world
const pairsOk = (t) => DOC_RULES.every(([fg, need, bgs]) => bgs.every((b) => !t[b] || T.contrast(t[fg], t[b]) >= need));
const variants = (p) => [p.light, p.dark, { ...p.light, ...p.contrast.light }, { ...p.dark, ...p.contrast.dark }];

test('C2: five inputs give every token in light, dark and high contrast, and every pair passes in all four variants', () => {
  const p = T.palette({ seed: 'w', inputs: WORLD });
  assert.ok(p.audit.ok, JSON.stringify(p.audit.failures.slice(0, 3)));
  for (const t of variants(p)) { assert.deepEqual(Object.keys(t).sort(), [...T.TOKENS].sort()); assert.ok(pairsOk(t)); }
  assert.deepEqual(J(p.inputs), WORLD);
  for (const [k, tk] of [['band', 'band'], ['tile', 'cell'], ['ink', 'ink'], ['fill', 'fill'], ['glow', 'glow']]) assert.equal(p.light[tk], WORLD[k], 'light ' + tk + ' is the input');
  assert.deepEqual([...p.notes], [], 'a good world gives no notes');
  assert.equal(T.palette({ inputs: { band: 'oklch(0.6 0.2 33)' } }).hue, 33, 'the hue follows the band');
  // dark derives from the light inputs: a darker band, dark tiles, light ink, the fill and the light kept bright
  const [bd, td, id] = [p.dark.band, p.dark.cell, p.dark.ink].map((x) => T.contrast(x, '#000000'));
  assert.ok(bd < T.contrast(p.light.band, '#000000') + 0.01 && td < 1.6 && id > 15, [bd, td, id].join(' '));
  assert.ok(T.contrast(p.dark.fill, p.dark.cell) >= 3 && T.contrast(p.dark.glow, '#000000') > 10);
});

test('C2: the brief\'s proof, a pink #FF4F9A and a lemon #FFF27A fill keep their colour, get an ink edge, and digits on them read', () => {
  for (const fill of ['#FF4F9A', '#FFF27A']) {
    const p = T.palette({ seed: 'proof', inputs: { ...WORLD, fill } });
    assert.ok(p.audit.ok, fill + ': ' + JSON.stringify(p.audit.failures.slice(0, 3)));
    for (const t of variants(p)) assert.ok(pairsOk(t), fill);
    assert.equal(p.light.fill, fill.toLowerCase(), fill + ' kept as given: never darkened into mud');
    assert.equal(p.weak.light, true, fill + ' is pale on the tile');
    assert.equal(p.light['fill-edge'], p.light.ink, 'a pale fill gets an ink edge');
    assert.ok(T.contrast(p.light['on-fill'], p.light.fill) >= 4.5 && T.contrast(p.dark['on-fill'], p.dark.fill) >= 4.5, fill + ' on-fill');
    assert.deepEqual([...p.notes], [], fill + ': nothing to fix, so no note');
  }
  const strong = T.palette({ seed: 'proof', inputs: WORLD });
  assert.equal(strong.weak.light, false);
  assert.equal(strong.light['fill-edge'], strong.light.fill, 'a strong fill is its own edge');
});

test('C2: hostile inputs move with a note: a near-black tile in light mode; the dark highlighter takes the band hue, never olive', () => {
  const blk = T.palette({ inputs: { tile: '#0a0a0a' } });
  assert.ok(blk.audit.ok);
  assert.deepEqual([...blk.notes], [`CONFIG.theme.tile "#0a0a0a" was changed to "${blk.light.cell}" in light mode so text keeps 7:1 on it. Fix: use that colour, or one further from the ink.`]);
  assert.ok(T.contrast(blk.light.ink, blk.light.cell) >= 7);
  // jury-2: the dark word highlight was a muddy olive (the glow's hue at low lightness). Now it is the band's hue.
  for (const hue of [0, 60, 140, 220, 300]) {
    const p = T.palette({ hue }), hm = (x) => { const [L, a, b] = labOf(x); return [L, (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; };
    const [, hMark] = hm(p.dark.mark), [, hBand] = hm(p.dark.band);
    assert.ok(Math.min(Math.abs(hMark - hBand), 360 - Math.abs(hMark - hBand)) < 20, 'hue ' + hue + ': mark ' + hMark.toFixed(0) + ' band ' + hBand.toFixed(0));
    assert.ok(T.contrast(p.dark.ink, p.dark.mark) >= 7);
  }
});

test('C2: oklch() and [L, C, h] inputs, junk values and unknown names give notes, never a throw', () => {
  const ok = T.palette({ inputs: { tile: 'oklch(0.97 0.01 90)', ink: 'oklch(20% 0.02 90)', band: [0.4, 0.12, 30] } });
  assert.ok(ok.audit.ok);
  assert.equal(ok.light.cell, T.oklch(0.97, 0.01, 90));
  assert.equal(ok.light.ink, T.oklch(0.2, 0.02, 90));
  assert.equal(ok.light.band, T.oklch(0.4, 0.12, 30));
  const junk = T.palette({ inputs: { band: 'red', tile: 'oklch(1 2)', glow: 7 }, world: { light: { bogus: '#fff' }, extra: {} } });
  assert.ok(junk.audit.ok);
  assert.deepEqual([...junk.notes], [
    'CONFIG.theme.band is "red". Fix: write a colour like "#3a7bd5" or "oklch(0.6 0.15 250)".',
    'CONFIG.theme.tile is "oklch(1 2)". Fix: write a colour like "#3a7bd5" or "oklch(0.6 0.15 250)".',
    'CONFIG.theme.glow is 7. Fix: write a colour like "#3a7bd5" or "oklch(0.6 0.15 250)".',
    'CONFIG.theme.light.bogus is not a colour name. Fix: use band, tile, ink, fill, glow or a PZ.theme.TOKENS name.',
    'CONFIG.theme.extra is not a mode. Fix: put colours in light and dark.']);
  assert.doesNotThrow(() => T.palette({ world: { light: 'pink', dark: null } }));
  assert.deepEqual(J(T.palette({ seed: 's', world: {} }).light), J(T.palette({ seed: 's' }).light), 'an empty world is the derived palette');
});

test('C2: init({theme}) applies the inputs, radius and font; notes go to console and __qa.warnings, never the page', () => {
  const b = fakeBrowser(), { PZ, calls } = load(b.globals);
  const r = PZ.theme.init({ seed: 'i', theme: { ...WORLD, tile: '#0a0a0a', light: { entry: '#eee' }, radius: 21, font: 'Fredoka' } });
  assert.equal(r.palette.light.band, WORLD.band);
  assert.ok(r.notes.length >= 2 && r.notes.every((n) => /^CONFIG\.theme\./.test(n)), r.notes.join('\n'));
  for (const n of r.notes) assert.ok(calls.warn.includes(n), 'console.warn: ' + n);
  const css = b.styles[0].textContent;
  assert.match(css, /@layer pz\{:root\{--pz-radius:21px;--pz-radius-sm:15px;--pz-font:"Fredoka",system-ui,sans-serif;\}\}$/);
  assert.equal(PZ.theme.color('fill', 'light'), r.palette.light.fill);
  // a font or radius that could break the CSS is refused with a note
  const c = fakeBrowser(), q = load(c.globals);
  q.PZ.theme.init({ theme: { radius: 99, font: 'x;}body{display:none' } });
  assert.ok(!/display:none|--pz-radius:99/.test(c.styles[0].textContent));
  assert.ok(q.calls.warn.some((w) => /^CONFIG\.theme\.radius is 99\. Fix: use a whole number from 0 to 30\.$/.test(w)));
  assert.ok(q.calls.warn.some((w) => /^CONFIG\.theme\.font is "x;\}body\{display:none"\. Fix: /.test(w)));
});
