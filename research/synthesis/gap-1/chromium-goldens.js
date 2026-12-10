'use strict';
// Re-runs the 20 goldens inside headless Chromium (Playwright) and compares digests with goldens.json,
// then times worst-case builds at 1x, 4x and 6x CPU throttling (the repo's phone proxy, see
// research/engineering/qa-automation.md and html5-puzzle-engineering.md [M4]).
// Run: timeout 300 node chromium-goldens.js      (uses the preinstalled Playwright; never runs `playwright install`)
const fs = require('node:fs');
const path = require('node:path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }

const LIB = fs.readFileSync(path.join(__dirname, 'crossing-layout.js'), 'utf8');
const RNG = fs.readFileSync(path.join(__dirname, '../../algorithms/number-latin-square/rng.js'), 'utf8');
const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'goldens.json'), 'utf8'));
const TIMING = JSON.parse(fs.readFileSync(path.join(__dirname, 'timing-lists.json'), 'utf8'));

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setContent('<!DOCTYPE html><html><body>crossing-layout goldens</body></html>');
  await page.addScriptTag({ content: RNG });
  await page.addScriptTag({ content: LIB });
  const ua = await page.evaluate(() => navigator.userAgent);
  const got = await page.evaluate((cases) => {
    const X = globalThis.CrossingLayout;
    let calls = 0; const real = Math.random; Math.random = () => { calls++; return real(); };
    const out = cases.map((g) => {
      const entries = g.answers.map((a) => ({ answer: a, clue: 'clue for ' + a }));
      const L = X.layoutCrossword(entries, Object.assign({ maxCols: 10, maxRows: 12, minCrossings: 1 }, g.opts));
      if (!L.ok) return { name: g.name, ok: false, errors: L.errors };
      const d = X.hash32(JSON.stringify([L.cols, L.rows, L.placements.map((p) => [p.entry, p.row, p.col, p.dir[0], p.number])])).toString(16).padStart(8, '0');
      return { name: g.name, ok: true, digest: d, valid: X.validateLayout(L, entries, Object.assign({ maxCols: 10, maxRows: 12 }, g.opts)).length === 0 };
    });
    Math.random = real;
    return { out, calls };
  }, G.cases);
  let same = 0;
  for (let i = 0; i < G.cases.length; i++) {
    const g = G.cases[i], c = got.out[i];
    const match = g.ok ? (c.ok && c.digest === g.digest && c.valid) : (!c.ok && JSON.stringify(c.errors) === JSON.stringify(g.errors));
    if (match) same++; else console.log('MISMATCH', g.name, JSON.stringify(c));
  }
  console.log('Chromium: ' + ua.match(/HeadlessChrome\/[\d.]+|Chrome\/[\d.]+/)[0] + ' - goldens identical to Node: ' + same + '/' + G.cases.length + '; Math.random calls: ' + got.calls);

  // timing under CPU throttling
  const cdp = await page.context().newCDPSession(page);
  for (const rate of [1, 4, 6]) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    const res = await page.evaluate((lists) => {
      const X = globalThis.CrossingLayout, out = [];
      for (const t of lists) {
        const ms = [];
        for (let rep = 0; rep < 3; rep++) {
          const t0 = performance.now();
          const L = X.layoutCrossword(t.answers, { maxCols: t.cols, maxRows: t.rows });
          ms.push(performance.now() - t0);
          if (rep === 0) t.ok = L.ok;
        }
        ms.sort((a, b) => a - b);
        out.push({ name: t.name, ok: t.ok, ms: +ms[1].toFixed(1) });
      }
      return out;
    }, TIMING.lists);
    console.log('CPU x' + rate + ': ' + res.map((r) => r.name + (r.ok ? '' : ' (fails)') + ' ' + r.ms + ' ms').join(' | '));
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exitCode = 1; });
