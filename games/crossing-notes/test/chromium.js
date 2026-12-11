'use strict';
// Runs the goldens inside headless Chromium (Playwright, preinstalled; never installs anything) and compares them
// byte for byte with test/goldens.json, then times builds at 1x and 4x CPU throttling (the phone proxy used across
// @puzzle research). Prints one JSON line last. Run: timeout 300 node games/crossing-notes/test/chromium.js
const fs = require('node:fs');
const path = require('node:path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const read = (p) => fs.readFileSync(path.join(__dirname, p), 'utf8');
const CORE = read('../../../core/dist/pz-core.js'), ENGINE = read('../engine.js'), CONTENT = read('../content.js');
const G = JSON.parse(read('goldens.json')), render = require('./render.js');
const TIMING = JSON.parse(read('../../../research/synthesis/gap-1/timing-lists.json')).lists;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>crossing-notes goldens</body></html>');
  for (const src of [CONTENT, CORE, ENGINE]) await page.addScriptTag({ content: src });
  const ua = await page.evaluate(() => navigator.userAgent);
  const got = await page.evaluate(({ cases }) => {
    let calls = 0;
    const real = Math.random;
    Math.random = () => { calls++; return real(); };
    const out = cases.map((g) => {
      const entries = g.answers.map((a) => ({ answer: a, clue: 'clue for ' + a }));
      const L = g.opts.house ? Engine.build(PZ.rng, entries, { maxLane: 'phone' }) : Engine.layout(PZ.rng, entries, g.opts);
      return { name: g.name, ok: L.ok, digest: L.ok ? Engine.digest(L) : null, lay: L.ok ? { rows: L.rows, cols: L.cols, placements: L.placements } : null, errors: L.ok ? null : L.errors.map((e) => e.message) };
    });
    const gift = Engine.encodeGift(PZ.rng, CONFIG.demoGift);
    const back = Engine.decodeGift(PZ.rng, gift.code);
    const self = Engine.selfTest(PZ.config.check(CONFIG, Engine.SPEC).value, PZ);
    Math.random = real;
    return { out, calls, code: gift.code, back: back.ok && back.gift.message, self };
  }, { cases: G.cases });
  let same = 0;
  const bad = [];
  G.cases.forEach((g, i) => {
    const c = got.out[i];
    const match = c.ok === g.ok && (g.ok ? c.digest === g.digest && render(c.lay) === g.picture : JSON.stringify(c.errors) === JSON.stringify(g.errors));
    if (match) same++; else bad.push(g.name);
  });
  // timing: each list built 5 times per throttle level, after one warm-up build
  const cdp = await page.context().newCDPSession(page);
  const lists = TIMING.map((t) => ({ name: 'gap1 ' + t.name, answers: t.answers, opts: { maxCols: t.cols, maxRows: t.rows }, one: true }))
    .concat(G.cases.filter((g) => g.opts.house).map((g) => ({ name: g.name, answers: g.answers, opts: { maxLane: 'phone' } })))
    .concat([{ name: 'herbs lanes', answers: G.cases[0].answers, opts: {} }, { name: 'demo gift', answers: G.cases[0].answers.slice(0, 0).concat(['KITE', 'PANCAKES', 'TENT', 'ATTIC', 'PUDDLE', 'LIGHTHOUSE', 'TRAIN', 'PIANO', 'OWL']), opts: {} }]);
  const timing = {};
  for (const rate of [1, 4]) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    timing[rate] = await page.evaluate((lists) => {
      const res = [];
      for (const l of lists) {
        const entries = l.answers.map((a) => ({ answer: a, clue: 'c' }));
        const run = () => (l.one ? Engine.layout(PZ.rng, entries, l.opts) : Engine.build(PZ.rng, entries, l.opts));
        run();
        const ms = [];
        for (let i = 0; i < 5; i++) { const t = performance.now(); run(); ms.push(performance.now() - t); }
        ms.sort((a, z) => a - z);
        res.push({ name: l.name, median: +ms[2].toFixed(1), max: +ms[4].toFixed(1) });
      }
      const t = performance.now();
      Engine.selfTest(PZ.config.check(CONFIG, Engine.SPEC).value, PZ);
      res.push({ name: 'selfTest', median: +(performance.now() - t).toFixed(1), max: 0 });
      return res;
    }, lists);
  }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await browser.close();
  const result = { ua, cases: G.cases.length, same, bad, mathRandomCalls: got.calls, giftCodeSame: got.code === G.demoGiftCode, giftBack: !!got.back,
    selfTestOk: got.self.every((c) => c.ok), selfTestFails: got.self.filter((c) => !c.ok).map((c) => c.name), timing };
  console.log('Chromium ' + ua.replace(/^.*(HeadlessChrome\/\S+).*$/, '$1') + ': ' + same + '/' + G.cases.length + ' goldens byte-identical; demo gift code ' + (result.giftCodeSame ? 'identical' : 'DIFFERENT'));
  for (const r of [1, 4]) console.log('  ' + r + 'x: ' + timing[r].map((t) => t.name + ' ' + t.median + 'ms (max ' + t.max + ')').join('; '));
  console.log(JSON.stringify(result));
})().catch((e) => { console.log(JSON.stringify({ error: String(e && e.stack || e) })); process.exitCode = 1; });
