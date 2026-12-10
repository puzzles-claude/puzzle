'use strict';
// The contrast check for CI (jury-2 graft 8): sweeps the theme derivation over many seeds, every hue, the C2 proof
// fills (pink #FF4F9A, lemon #FFF27A) and hostile owner inputs, and fails if any pair in any mode (light, dark and
// both high-contrast layers) misses its need from API.md §2.7. Run: node --test core/test/contrast.test.js
// For a table of the worst ratio per pair: node core/test/contrast.test.js --report
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

require(path.join(__dirname, '..', 'src', 'rng.js'));
require(path.join(__dirname, '..', 'src', 'theme.js'));
const T = globalThis.PZ.theme;

const SEEDS = Array.from({ length: 60 }, (_, i) => 'seed-' + i).concat(['pz', 'garden-path', 'ünïcode', '']);
const HUES = Array.from({ length: 72 }, (_, i) => i * 5);
const PROOFS = [{ fill: '#FF4F9A' }, { fill: '#FFF27A' }, { fill: '#FF4F9A', glow: '#FFF27A' }, { band: '#FF4F9A', fill: '#FFF27A' }];
const HOSTILE = ['#000000', '#ffffff', '#808080', '#ffff00', '#00ffff', '#ff00ff', '#0000ff', '#7f7f00'];
const hostile = () => T.INPUTS.flatMap((k) => HOSTILE.map((c) => ({ [k]: c })));
const quiet = (fn) => { const w = console.warn; console.warn = () => {}; try { return fn(); } finally { console.warn = w; } };

const check = (opts) => quiet(() => T.palette(opts)).audit;

test('every seed: all pairs pass in light, dark and high contrast', () => {
  for (const seed of SEEDS) { const a = check({ seed }); assert.ok(a.ok, 'seed ' + JSON.stringify(seed) + ': ' + JSON.stringify(a.failures.slice(0, 3))); }
});

test('every hue (5 degree steps): all pairs pass', () => {
  for (const hue of HUES) { const a = check({ hue }); assert.ok(a.ok, 'hue ' + hue + ': ' + JSON.stringify(a.failures.slice(0, 3))); }
});

test('high contrast (C2 §11): every 4.5:1 text pair is held at 7:1 in both high-contrast layers (piece labels keep 4.5)', () => {
  const TEXT = [['ink-muted', 'bg'], ['on-band', 'band'], ['on-band-2', 'band'], ['on-primary', 'primary'], ['accent-text', 'bg'], ['entry', 'cell'], ['entry', 'sel'], ['on-fill', 'fill'], ['bad', 'cell']];
  for (const o of [...SEEDS.slice(0, 20).map((seed) => ({ seed })), ...PROOFS.map((inputs) => ({ inputs })), ...hostile().map((inputs) => ({ inputs }))]) {
    const p = quiet(() => T.palette(o));
    for (const mode of ['light', 'dark']) {
      const t = Object.assign({}, p[mode], p.contrast[mode]);
      for (const [a, b] of TEXT) assert.ok(T.contrast(t[a], t[b]) >= 7, mode + ' high contrast ' + a + '/' + b + ' ' + T.contrast(t[a], t[b]).toFixed(2) + ' for ' + JSON.stringify(o));
    }
    assert.equal(T.audit(Object.assign({}, p.light, p.contrast.light), true).ok, true);
  }
});

test('the C2 proofs: a pink and a lemon fill keep every pair, with no notes', () => {
  for (const inputs of PROOFS) {
    const p = quiet(() => T.palette({ seed: 'proof', inputs }));
    assert.ok(p.audit.ok, JSON.stringify(inputs) + ': ' + JSON.stringify(p.audit.failures.slice(0, 3)));
    assert.equal(p.light.fill, inputs.fill.toLowerCase(), 'the owner fill is kept');
    assert.deepEqual([...p.notes], [], 'nothing moved');
  }
});

test('hostile owner inputs (black, white, grey, neon on each of the five inputs): the audit moves them, every pair passes', () => {
  for (const inputs of hostile()) {
    const p = quiet(() => T.palette({ seed: 'hostile', inputs }));
    assert.ok(p.audit.ok, JSON.stringify(inputs) + ': ' + JSON.stringify(p.audit.failures.slice(0, 3)));
  }
});

if (require.main === module && process.argv.includes('--report')) {
  // the smallest ratio each text pair reaches across the sweep, against its need
  const rows = {};
  const runs = [...SEEDS.map((seed) => ({ seed })), ...HUES.map((hue) => ({ hue })), ...PROOFS.map((inputs) => ({ inputs })), ...hostile().map((inputs) => ({ inputs }))];
  for (const o of runs) {
    const p = quiet(() => T.palette(o));
    for (const mode of ['light', 'dark']) {
      for (const [m, t] of [[mode, p[mode]], ['hc-' + mode, Object.assign({}, p[mode], p.contrast[mode])]]) {
        for (const [a, b] of [['ink', 'bg'], ['ink-muted', 'bg'], ['ink', 'surface'], ['on-band', 'band'], ['on-band-2', 'band'], ['on-fill', 'fill'], ['entry', 'cell'], ['entry', 'sel'], ['accent-text', 'bg'], ['on-primary', 'primary'], ['focus', 'bg'], ['ink', 'mark']]) {
          if (!t[a] || !t[b]) continue;
          const r = T.contrast(t[a], t[b]), k = m + ' ' + a + '/' + b;
          rows[k] = Math.min(rows[k] || 99, r);
        }
      }
    }
  }
  console.log(runs.length + ' palettes');
  for (const k of Object.keys(rows).sort()) console.log(k.padEnd(26) + rows[k].toFixed(2));
}
