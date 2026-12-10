'use strict';
const S = require('./sudoku.js'); const { makeRng } = require('./rng.js');
const now = () => Number(process.hrtime.bigint()) / 1e6;
for (const [label, opts, tiers, n] of [['9x9', { size: 9, boxW: 3, boxH: 3 }, [1, 2, 3, 4], 30], ['6x6', { size: 6, boxW: 3, boxH: 2 }, [1, 2, 3], 30]]) {
  const geo = S.makeGeometry(opts), rng = makeRng('tiers-' + label);
  for (const t of tiers) {
    const clues = [], avail = [], score = [], ms = []; let fb = 0;
    for (let i = 0; i < n; i++) { const t0 = now(); const r = S.generateRated(geo, rng, t, { maxAttempts: 300 }); ms.push(now() - t0); if (r.fallback) fb++; clues.push(r.puzzle.filter(Boolean).length); avail.push(r.rating.availability); score.push(r.rating.score); }
    const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
    console.log(`${label} tier ${t} ${S.TIER_NAMES[t].padEnd(6)}: clues median ${med(clues)} (min ${Math.min(...clues)}, max ${Math.max(...clues)}) | HoDoKu-style score median ${med(score)} | singles availability median ${med(avail).toFixed(1)} | ms median ${med(ms).toFixed(0)} max ${Math.max(...ms).toFixed(0)} | fallbacks ${fb}`);
  }
}
