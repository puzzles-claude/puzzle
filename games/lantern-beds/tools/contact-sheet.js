// Contact sheet: 20 boards per lane as ASCII (test/audit/contact-sheet.txt) and an SVG picture (--svg writes it,
// --png renders it with Chromium to test/audit/contact-sheet.png), with the numbers a reviewer needs to spot a trivial,
// pre-solved or near-duplicate board. Seeds lantern-beds:g1:contact:<i>:<lane>. Run: node tools/contact-sheet.js --png
'use strict';
const fs = require('fs'), path = require('path');
require('../../../core/src/rng.js');
const PZ = globalThis.PZ, E = require('../engine.js');
const OUT = path.join(__dirname, '..', 'test', 'audit');
fs.mkdirSync(OUT, { recursive: true });
const TINT = ['#f3d9a4', '#bfd8c2', '#c9cbe8', '#efc1c1'];
const walls = (p) => { // wall bits for a board, under one symmetry map f
  return (f) => { const n = p.n, R = (y, x) => { const [yy, xx] = f(y, x); return p.regions[yy * n + xx]; }; let s = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (x < n - 1) s += R(y, x) !== R(y, x + 1) ? 1 : 0; if (y < n - 1) s += R(y, x) !== R(y + 1, x) ? 1 : 0; } return s; };
};
const syms = (n) => [(y, x) => [y, x], (y, x) => [x, n - 1 - y], (y, x) => [n - 1 - y, n - 1 - x], (y, x) => [n - 1 - x, y],
  (y, x) => [y, n - 1 - x], (y, x) => [n - 1 - y, x], (y, x) => [x, y], (y, x) => [n - 1 - x, n - 1 - y]];
function stats(p) {
  const n = p.n, sizes = Array(n).fill(0);
  for (const g of p.regions) sizes[g]++;
  const t = E.traceSolve(n, p.regions);
  let opening = 0; // lanterns placed by T1 before any other technique is needed
  for (const s of t.steps) { if (s.technique !== 'single') break; opening++; }
  return { sizes: sizes.slice().sort((a, b) => a - b), ones: sizes.filter((k) => k === 1).length, biggest: Math.max(...sizes),
    opening, steps: t.steps.length, tiers: t.tierCounts.slice(1).join('/') };
}
const lanes = E.LANES, sheet = [], svgParts = [], cell = 14, gap = 22;
let txt = 'Lantern Beds contact sheet: 20 boards per lane, seeds lantern-beds:g1:contact:<i>:<lane>\n' +
  'columns: seed index, tier, passes T1/T2/T3/T4/T5, opening (lanterns by T1 before anything harder), 1-square beds, bed sizes\n';
let y0 = 30;
for (const lane of lanes) {
  const boards = [];
  for (let i = 1; i <= 20; i++) {
    const seed = PZ.rng.seed(E.APP, E.GEN, 'contact', i, lane.id), p = E.generate(PZ.rng.create(seed), { lane: lane.id });
    boards.push({ i, p, s: stats(p), w: syms(p.n).map(walls(p)) });
  }
  // nearest neighbour by wall Hamming distance under the 8 symmetries
  for (const a of boards) {
    a.near = Infinity; a.nearTo = null;
    for (const b of boards) if (a !== b) { const d = Math.min(...b.w.map((w) => { let k = 0; for (let j = 0; j < w.length; j++) if (w[j] !== a.w[0][j]) k++; return k; })); if (d < a.near) { a.near = d; a.nearTo = b.i; } }
    a.nearPct = Math.round((100 * a.near) / a.w[0].length);
  }
  txt += `\n== ${lane.id} (${lane.size}x${lane.size}, T${lane.tiers.join('-T')})\n`;
  const per = 10, n = lane.size;
  boards.forEach((b, k) => {
    const s = b.s;
    txt += `#${String(b.i).padStart(2)} T${b.p.tier} [${s.tiers}] opening ${s.opening}/${n}, 1-square beds ${s.ones}, sizes ${s.sizes.join(',')}, nearest #${b.nearTo} (${b.nearPct}% walls differ)\n`;
    const rows = b.p.beds.split('/'), sol = new Set(b.p.solution.map((x, y) => y * n + x));
    rows.forEach((r, y) => { txt += '    ' + [...r].map((ch, x) => (sol.has(y * n + x) ? ch.toUpperCase() : ch)).join(' ') + '\n'; });
    const ox = 20 + (k % per) * (n * cell + gap), oy = y0 + Math.floor(k / per) * (n * cell + gap + 14);
    let g = `<g transform="translate(${ox},${oy})"><text x="0" y="-4" font-size="10" font-family="sans-serif">#${b.i} T${b.p.tier} o${s.opening}</text>`;
    for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) {
      const bed = b.p.regions[yy * n + xx];
      g += `<rect x="${xx * cell}" y="${yy * cell}" width="${cell}" height="${cell}" fill="${TINT[b.p.tints[bed]]}" stroke="#0002" stroke-width="0.5"/>`;
      if (sol.has(yy * n + xx)) g += `<circle cx="${xx * cell + cell / 2}" cy="${yy * cell + cell / 2}" r="3" fill="#333"/>`;
      if (xx < n - 1 && b.p.regions[yy * n + xx + 1] !== bed) g += `<line x1="${(xx + 1) * cell}" y1="${yy * cell}" x2="${(xx + 1) * cell}" y2="${(yy + 1) * cell}" stroke="#222" stroke-width="2"/>`;
      if (yy < n - 1 && b.p.regions[(yy + 1) * n + xx] !== bed) g += `<line x1="${xx * cell}" y1="${(yy + 1) * cell}" x2="${(xx + 1) * cell}" y2="${(yy + 1) * cell}" stroke="#222" stroke-width="2"/>`;
    }
    g += `<rect x="0" y="0" width="${n * cell}" height="${n * cell}" fill="none" stroke="#222" stroke-width="2"/></g>`;
    svgParts.push(g);
  });
  svgParts.push(`<text x="20" y="${y0 - 16}" font-size="13" font-weight="bold" font-family="sans-serif">${lane.id} ${n}x${n} T${lane.tiers.join('-T')}</text>`);
  y0 += 2 * (n * cell + gap + 14) + 24;
  const ss = boards.map((b) => b.s);
  sheet.push({ lane: lane.id, minNearPct: Math.min(...boards.map((b) => b.nearPct)), maxOpening: Math.max(...ss.map((s) => s.opening)),
    fullyOpening: ss.filter((s) => s.opening >= n).length, maxOnes: Math.max(...ss.map((s) => s.ones)), tiers: [...new Set(boards.map((b) => b.p.tier))] });
}
const W = 20 + 10 * (8 * cell + gap);
fs.writeFileSync(path.join(OUT, 'contact-sheet.txt'), txt);
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${y0}" viewBox="0 0 ${W} ${y0}"><rect width="100%" height="100%" fill="#fff"/>${svgParts.join('')}</svg>`;
if (process.argv.includes('--svg')) fs.writeFileSync(path.join(OUT, 'contact-sheet.svg'), SVG);
for (const s of sheet) console.log(`${s.lane.padEnd(8)} tiers ${s.tiers.join(',')}; boards solved by T1 alone from the first move: ${s.fullyOpening}/20; longest T1 opening ${s.maxOpening}; most 1-square beds ${s.maxOnes}; closest pair ${s.minNearPct}% walls differ`);
if (process.argv.includes('--png')) {
  (async () => {
    const { chromium } = require('playwright'), b = await chromium.launch(), page = await b.newPage({ viewport: { width: W, height: y0 } });
    await page.setContent(SVG);
    await page.screenshot({ path: path.join(OUT, 'contact-sheet.png'), fullPage: true });
    await b.close();
    console.log('wrote test/audit/contact-sheet.png');
  })();
}
