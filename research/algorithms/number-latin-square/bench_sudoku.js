'use strict';
const S = require('./sudoku.js');
const { makeRng } = require('./rng.js');
const now = () => Number(process.hrtime.bigint()) / 1e6;
const stats = (a) => { const s = a.slice().sort((x, y) => x - y); const q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))]; return `median ${q(0.5).toFixed(1)}ms p90 ${q(0.9).toFixed(1)}ms max ${s[s.length - 1].toFixed(1)}ms`; };
function bench(label, n, fn) { const t = []; for (let i = 0; i < n; i++) { const t0 = now(); fn(i); t.push(now() - t0); } console.log(label.padEnd(44), stats(t)); }

const geo9 = S.makeGeometry({ size: 9, boxW: 3, boxH: 3 });
const geo6 = S.makeGeometry({ size: 6, boxW: 3, boxH: 2 });
const geo4 = S.makeGeometry({ size: 4, boxW: 2, boxH: 2 });
const rng = makeRng('bench');
bench('9x9 solved grid', 300, () => S.generateSolved(geo9, rng));
bench('9x9 puzzle, uniqueness-only dig (rot180)', 100, () => S.generatePuzzle(geo9, rng));
bench('6x6 puzzle, uniqueness-only dig', 200, () => S.generatePuzzle(geo6, rng));
bench('4x4 puzzle, uniqueness-only dig', 200, () => S.generatePuzzle(geo4, rng));
for (const tier of [1, 2, 3, 4]) {
  const att = []; let fb = 0;
  bench(`9x9 rated generation tier ${tier} (${S.TIER_NAMES[tier]})`, tier >= 3 ? 25 : 40, () => {
    const r = S.generateRated(geo9, rng, tier, { maxAttempts: 200 }); att.push(r.attempts); if (r.fallback) fb++;
  });
  att.sort((a, b) => a - b);
  console.log('   attempts median', att[att.length >> 1], 'max', att[att.length - 1], 'fallbacks', fb);
}
