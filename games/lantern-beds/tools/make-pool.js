// Builds Engine.POOL: 24 Expert boards (8x8, T5, unique, two-sided, distinct under turns and mirrors) from seeds
// lantern-beds:g1:pool:<i>, i = 1, 2, ... Run: node tools/make-pool.js [--write]   (--write patches engine.js)
'use strict';
const fs = require('fs'), path = require('path');
require('../../../core/src/rng.js');
const PZ = globalThis.PZ, E = require('../engine.js');
const expert = E.LANES.find((l) => l.id === 'expert'), out = [], keys = new Set();
const t0 = Date.now();
for (let i = 1; out.length < 24 && i <= 200; i++) {
  const seed = PZ.rng.seed(E.APP, E.GEN, 'pool', i), p = E.generate(PZ.rng.create(seed), { lane: expert });
  if (p.source !== 'generated' && p.source !== 'pool') continue;
  if (p.source === 'pool') continue; // only freshly generated boards go in
  const g = E.grade(8, p.regions), k = E.canonical(8, p.regions);
  if (!g.unique || g.maxTier !== 5 || !g.twoSided || keys.has(k)) { console.log('skip', seed); continue; }
  keys.add(k);
  out.push(p.regions.join(''));
  console.log(seed, p.beds, 'T' + p.tier, p.attempts + ' attempts');
}
console.log(out.length + ' boards in ' + (Date.now() - t0) + ' ms');
const POOL = out.join(' ');
if (process.argv.includes('--write')) {
  const f = path.join(__dirname, '..', 'engine.js'), src = fs.readFileSync(f, 'utf8');
  const next = src.replace(/const POOL = '[^']*';/, () => `const POOL = '${POOL}';`);
  if (next === src) console.log('engine.js already holds this POOL'); else { fs.writeFileSync(f, next); console.log('engine.js POOL updated (' + POOL.length + ' chars)'); }
} else console.log(POOL);
