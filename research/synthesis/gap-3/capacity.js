'use strict';
// gap-3: letter budget of the boxes that FIT a 360x640 phone with the in-page keyboard on screen (10x10, 10x11), next to gap-1's 10x12.
// Reuses research/synthesis/gap-1/crossing-layout.js read-only (prod config = its defaults) and the same seeded lists as gap-1/bench.js,
// so the 10x12 column is a control against gap-1 §2.3.   BOXES=10x10,10x11,10x12 node capacity.js 200 > capacity-<boxes>.log; writes capacity-<boxes>.json
const fs = require('node:fs');
const path = require('node:path');
const X = require('../gap-1/crossing-layout.js');
const { makeRng } = require('../../algorithms/number-latin-square/rng.js');
const ENABLE = process.env.ENABLE || '/tmp/claude-0/s/745098434361/scratchpad/enable/enable1.txt';
const BOXES = (process.env.BOXES || '10x10,10x11,10x12').split(',').map((b) => b.split('x').map(Number)); // [maxCols, maxRows]; BOXES=11x11 node capacity.js
const SIZES = [8, 10, 12];                                // gap-1 pools n >= 8 for the letter budget
const count = +(process.argv[2] || 200);

const words = fs.readFileSync(ENABLE, 'utf8').split(/\r?\n/).filter(Boolean).map((w) => w.toUpperCase());
const byLen = {}; for (const w of words) (byLen[w.length] = byLen[w.length] || []).push(w);
const nat48 = words.filter((w) => w.length >= 4 && w.length <= 8);
function lists(profile, n) { // identical to gap-1/bench.js lists()
  const out = [];
  for (let i = 0; i < count; i++) {
    const r = makeRng('bench:' + profile + ':' + n + ':' + i), s = new Set();
    while (s.size < n) s.add(profile === 'nat48' ? r.pick(nat48) : r.pick(byLen[3 + r.int(6)]));
    out.push([...s]);
  }
  return out;
}
const rows = []; let validatorFail = 0;
const t0 = Date.now();
for (const profile of ['nat48', 'uni38']) for (const n of SIZES) {
  const L = lists(profile, n);
  for (const [c, r] of BOXES) {
    let ok = 0;
    for (const answers of L) {
      const entries = answers.map((a) => ({ answer: a, clue: 'x' }));
      const lay = X.layoutCrossword(entries, { maxCols: c, maxRows: r });
      const letters = answers.reduce((s, a) => s + a.length, 0);
      if (lay.ok) { ok++; if (X.validateLayout(lay, entries, { maxCols: c, maxRows: r }).length) validatorFail++; }
      rows.push([profile, n, c + 'x' + r, letters, lay.ok ? 1 : 0]);
    }
    console.log(profile + ' n=' + n + ' ' + c + 'x' + r + ': ' + ok + '/' + count + ' ok (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s)');
  }
}
const edges = [40, 45, 50, 55, 60, 65, 70, 999];
console.log('\nsuccess by total letters (both profiles, n in ' + SIZES.join('/') + ' pooled; validator failures: ' + validatorFail + ')');
console.log('| total letters | ' + BOXES.map(([c, r]) => c + 'x' + r).join(' | ') + ' |');
let lo = 0;
for (const hi of edges) {
  const cells = BOXES.map(([c, r]) => {
    let ok = 0, tot = 0;
    for (const row of rows) if (row[2] === c + 'x' + r && row[3] > lo && row[3] <= hi) { tot++; ok += row[4]; }
    return tot ? ok + '/' + tot + ' (' + (100 * ok / tot).toFixed(1) + '%)' : '-';
  });
  console.log('| ' + (lo + 1) + '-' + (hi === 999 ? '...' : hi) + ' | ' + cells.join(' | ') + ' |');
  lo = hi;
}
fs.writeFileSync(path.join(__dirname, 'capacity-' + BOXES.map((b) => b.join('x')).join('_') + '.json'), JSON.stringify({ count, sizes: SIZES, boxes: BOXES, validatorFail, node: process.version, rows }) + '\n');
