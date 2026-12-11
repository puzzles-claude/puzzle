'use strict';
// Writes test/goldens.json: layouts made with PZ.rng.create (core/dist/pz-core.js) for fixed and random word lists, the
// six house crossings and the demo gift's code. Review the diff before committing; run.js and chromium.js compare
// against it. Run: timeout 120 node games/crossing-notes/test/make-goldens.js [path/to/enable1.txt]
// The random lists are drawn once from the ENABLE word list (public domain) and stored, so tests never need it.
const fs = require('node:fs');
const path = require('node:path');
require(path.join(__dirname, '../../../core/dist/pz-core.js'));
const PZ = globalThis.PZ, E = require('../engine.js'), CONFIG = require('../content.js'), render = require('./render.js');
const ENABLE = process.argv[2] || process.env.ENABLE || '/tmp/claude-0/s/745098434361/scratchpad/enable/enable1.txt';
const OUT = path.join(__dirname, 'goldens.json');
const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null;

function cases() {
  const herbs = ['BASIL', 'THYME', 'PARSLEY', 'MINT', 'SAGE', 'CHIVES', 'OREGANO', 'DILL'];
  const list = [
    ['herbs-s1', herbs, { layoutSeed: 1 }], ['herbs-s2', herbs, { layoutSeed: 2 }], ['herbs-s3', herbs, { layoutSeed: 3 }],
    ['nested', ['CAT', 'CATS', 'SCAT', 'TACO', 'COAST'], {}],
    ['anagrams', ['STAR', 'RATS', 'ARTS', 'TSAR', 'TARS'], {}],
    ['accents', ['Café', 'Crème brûlée', 'Jalapeño', 'Smörgåsbord', 'Piñata', 'naïve'], {}],
    ['long-down', ['CHAMPIONSHIP', 'CHAMP', 'PIANO', 'SHIP', 'OPERA', 'HONEY'], {}],
  ];
  let byLen = null;
  const stored = old && new Map(old.cases.map((c) => [c.name, c.answers]));
  if (fs.existsSync(ENABLE)) {
    byLen = {};
    for (const w of fs.readFileSync(ENABLE, 'utf8').split(/\r?\n/).filter(Boolean)) (byLen[w.length] = byLen[w.length] || []).push(w.toUpperCase());
  }
  const sample = (n, seed, lo, hi) => { const r = PZ.rng.create(seed), s = new Set(); while (s.size < n) s.add(r.pick(byLen[lo + r.int(hi - lo + 1)])); return [...s]; };
  for (const [n, b] of [[5, '10x12'], [8, '10x12'], [10, '10x12'], [12, '10x12'], [10, '13x13'], [12, '13x13'], [15, '13x13'], [15, '15x15'], [20, '15x15'], [12, '10x12']]) {
    const [c, r] = b.split('x').map(Number), name = 'rand-' + n + '-' + b + '-' + list.length;
    const answers = byLen ? sample(n, 'golden:' + list.length, 3, n >= 15 ? 6 : 8) : stored && stored.get(name);
    if (!answers) throw new Error('need the ENABLE list (or an existing goldens.json) for ' + name);
    list.push([name, answers, { maxCols: c, maxRows: r }]);
  }
  list.push(['seed-7', herbs, { layoutSeed: 7 }], ['herbs-13', herbs, { maxCols: 13, maxRows: 13 }], ['herbs-15', herbs, { maxCols: 15, maxRows: 15 }]);
  for (const p of CONFIG.puzzles) list.push(['house-' + p.id, p.entries.map((e) => e.answer), { house: true }]);
  return list;
}

const out = cases().map(([name, answers, opts]) => {
  const entries = answers.map((a) => ({ answer: a, clue: 'clue for ' + a }));
  const L = opts.house ? E.build(PZ.rng, entries, { maxLane: 'phone' }) : E.layout(PZ.rng, entries, opts);
  return { name, answers, opts, ok: L.ok, seed: L.seed || null, digest: L.ok ? E.digest(L) : null, errors: L.ok ? null : L.errors.map((e) => e.message),
    picture: L.ok ? render(L) : null, phase: L.ok ? L.stats.phase : null };
});
const gift = E.encodeGift(PZ.rng, CONFIG.demoGift);
fs.writeFileSync(OUT, JSON.stringify({ gen: E.GEN, engine: E.VERSION, rng: 'PZ.rng.create (core/src/rng.js: xmur3 + sfc32, 15 warm-up draws)',
  digest: 'hash32(JSON.stringify([cols, rows, placements.map(p => [entry, row, col, dir[0], number])])) as 8 hex digits', cases: out,
  demoGiftCode: gift.code }, null, 1) + '\n');
console.log('wrote ' + out.length + ' goldens (' + out.filter((g) => g.ok).length + ' layouts, ' + out.filter((g) => !g.ok).length + ' named failures) and the demo gift code (' + gift.code.length + ' chars)');
if (old) {
  const prev = new Map(old.cases.map((c) => [c.name, c.digest + '|' + (c.errors || []).join()]));
  const changed = out.filter((c) => prev.has(c.name) && prev.get(c.name) !== c.digest + '|' + (c.errors || []).join()).map((c) => c.name);
  console.log(changed.length ? 'CHANGED: ' + changed.join(', ') : 'no golden changed');
}
