// Tier reach per board size: how often one generator attempt lands on each tier (T1-T5). Fills Engine's REACH table,
// which refuses a CONFIG lane whose band the generator never reaches. Run: node tools/feasibility.js [attempts]
// Seeds lantern-beds:g1:feasibility:<size>; capped by attempts, never by time.
'use strict';
require('../../../core/src/rng.js');
const PZ = globalThis.PZ, E = require('../engine.js');
const N = Number(process.argv[2]) || 4000;
const rows = [];
for (let n = 5; n <= 10; n++) {
  const rng = PZ.rng.create(PZ.rng.seed(E.APP, E.GEN, 'feasibility', n)), hits = [0, 0, 0, 0, 0, 0];
  let ok = 0;
  const tries = n >= 9 ? Math.min(N, 1000) : N, t0 = process.hrtime.bigint();
  for (let k = 0; k < tries; k++) { const a = E.attempt(n, rng); if (a) { ok++; hits[a.t.maxTier]++; } }
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  rows.push({ n, tries, ok, hits: hits.slice(1), msPerTry: +(ms / tries).toFixed(2) });
  console.log(`${n}x${n}: ${tries} attempts, ${ok} usable; T1..T5 ${hits.slice(1).join(' / ')}; ${(ms / tries).toFixed(2)} ms per attempt`);
}
console.log('REACH = {' + rows.map((r) => `${r.n}: [${r.hits.map((h) => Math.round((h / r.tries) * 1000)).join(', ')}]`).join(', ') + '}; // per 1,000 attempts');
