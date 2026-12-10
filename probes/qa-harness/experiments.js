'use strict';
/* experiments.js: one-off measurements behind claims in research/engineering/qa-automation.md.
 *   node experiments.js   -> out/experiments.json
 * 1. rAF frame pacing: headless shell (default) vs new headless (channel 'chromium'), with/without page.clock, 4x CPU throttle.
 * 2. Are screenshots pixel-identical between the two headless modes?
 * 3. How many pixels do small, deliberate CSS regressions change (does a 0.1% budget catch them)?
 * 4. What does one axe-core run cost on this page?
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const pm = require('pixelmatch');
const pixelmatch = pm.default || pm;

const URL_ = 'file://' + path.join(__dirname, 'puzzle.html') + '#seed=qa-fixed&n=5';
const OUT = path.join(__dirname, 'out');
const res = {};

const sampleFrames = (ms) => new Promise((done) => {
  const t = []; let first;
  const f = (ts) => { if (first === undefined) first = ts; t.push(ts); if (ts - first < ms) requestAnimationFrame(f); else done(t); };
  requestAnimationFrame(f);
});
function stats(frames) {
  const d = frames.slice(1).map((x, i) => x - frames[i]).sort((a, b) => a - b);
  if (!d.length) return { frames: frames.length };
  return { frames: frames.length, fps: +(d.length / ((frames[frames.length - 1] - frames[0]) / 1000)).toFixed(1), p50: +d[Math.floor(d.length / 2)].toFixed(2), p95: +d[Math.floor(d.length * 0.95)].toFixed(2), max: +d[d.length - 1].toFixed(2) };
}
const png = (buf) => PNG.sync.read(buf);
function diff(a, b, threshold = 0.1) {
  const A = png(a), B = png(b);
  if (A.width !== B.width || A.height !== B.height) return { sizeMismatch: [A.width, A.height, B.width, B.height] };
  const px = pixelmatch(A.data, B.data, null, A.width, A.height, { threshold });
  return { pixels: px, pct: +(100 * px / (A.width * A.height)).toFixed(3) };
}
const diff3 = (a, b) => ({ 't0.2(Playwright default)': diff(a, b, 0.2).pixels, 't0.1(pixelmatch default)': diff(a, b, 0.1).pixels, 't0': diff(a, b, 0).pixels });

(async () => {
  const shell = await chromium.launch();
  const real = await chromium.launch({ channel: 'chromium' });
  res.versions = { shell: shell.version(), newHeadless: real.version() };

  // 1. frame pacing
  res.frames = {};
  for (const [label, browser] of [['headless-shell', shell], ['new-headless', real]]) {
    const page = await browser.newPage({ viewport: { width: 720, height: 800 } });
    await page.goto(URL_);
    res.frames[label] = stats(await page.evaluate(sampleFrames, 1000));
    // a FIXED amount of work per frame (calibrated to ~8 ms at 1x), at 1x and 4x CPU throttle.
    // (A loop that spins until performance.now() advances 8 ms is not slowed by throttling: it measures wall time.)
    const { iters, workMs } = await page.evaluate(() => { let n = 1e5, x = 0; for (;;) { const s = performance.now(); for (let i = 0; i < n; i++) x += Math.sqrt(i ^ x); const ms = performance.now() - s; if (ms >= 8) return { iters: n, workMs: +ms.toFixed(1) }; n *= 2; } });
    res.frames[`${label} calibrated work per frame at 1x (ms)`] = workMs;
    const cdp = await page.context().newCDPSession(page);
    for (const rate of [1, 4]) {
      await cdp.send('Emulation.setCPUThrottlingRate', { rate });
      res.frames[`${label} fixed-work cpu${rate}x`] = stats(await page.evaluate(({ ms, iters }) => new Promise((done) => {
        const t = []; let first, x = 0;
        const f = (ts) => { for (let i = 0; i < iters; i++) x += Math.sqrt(i ^ x); if (first === undefined) first = ts; t.push(ts); if (ts - first < ms) requestAnimationFrame(f); else done(t); };
        requestAnimationFrame(f);
      }), { ms: 1000, iters }));
    }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await page.close();
  }
  // page.clock replaces requestAnimationFrame and performance; what does a frame sampler see?
  for (const mode of ['setFixedTime', 'install', 'install+runFor(1000)']) {
    const page = await shell.newPage({ viewport: { width: 720, height: 800 } });
    if (mode === 'setFixedTime') await page.clock.setFixedTime(new Date('2026-12-10T12:00:00Z'));
    else await page.clock.install({ time: new Date('2026-12-10T12:00:00Z') });
    await page.goto(URL_);
    const p = page.evaluate(() => Promise.race([
      new Promise((done) => { const t = []; let first; const f = (ts) => { if (first === undefined) first = ts; t.push(ts); if (ts - first < 1000) requestAnimationFrame(f); else done(t); }; requestAnimationFrame(f); }),
      new Promise((done) => setTimeout(() => done('timeout'), 1500)),
    ]));
    const watchdog = new Promise((done) => setTimeout(() => done('no result after 4 s wall time'), 4000));
    if (mode === 'install+runFor(1000)') { await page.waitForTimeout(100); await page.clock.runFor(1600); }
    const r = await Promise.race([p, watchdog]);
    res.frames['clock ' + mode] = Array.isArray(r) ? stats(r) : r;
    await page.close();
  }

  // 2. screenshots across headless modes, same page and settings
  const shot = async (browser, opts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 720, height: 800 }, deviceScaleFactor: 1, reducedMotion: 'reduce', ...opts });
    const page = await ctx.newPage();
    await page.goto(URL_);
    await page.waitForSelector('html[data-ready="1"]');
    const b = await page.screenshot({ animations: 'disabled', caret: 'hide' });
    await ctx.close();
    return b;
  };
  const sShell = await shot(shell), sReal = await shot(real), sShell2 = await shot(shell);
  res.crossMode = { shellVsShell_720_t0: diff(sShell, sShell2, 0), shellVsNewHeadless_720_t0: diff(sShell, sReal, 0) };
  for (const [w, scheme] of [[360, 'light'], [1240, 'dark']]) {
    const o = { viewport: { width: w, height: 800 }, colorScheme: scheme };
    res.crossMode[`shellVsNewHeadless_${w}_${scheme}_t0`] = diff(await shot(shell, o), await shot(real, o), 0);
  }
  fs.writeFileSync(path.join(OUT, 'mode-new-headless-720.png'), sReal);

  // 3. seeded visual regressions vs the clean render
  res.regressions = {};
  const mutations = {
    'border-radius 10px -> 8px': ':root{--radius:8px}',
    'ink #1c1e22 -> #2a2d33 (all body text)': ':root{--ink:light-dark(#2a2d33,#e8e9ec)}',
    'cell background #ffffff -> #f7f7f7': ':root{--cell:light-dark(#f7f7f7,#1f2227)}',
    'board shifted 1px right': '.board{transform:translateX(1px)}',
    'cell font-weight 600 -> 700': '.cell{font-weight:700}',
    'pad gap 8px -> 6px': '.pad{gap:6px}',
    'muted text #585d68 -> #5f6470': ':root{--muted:light-dark(#5f6470,#a6abb5)}',
  };
  for (const [name, css] of Object.entries(mutations)) {
    const ctx = await shell.newContext({ viewport: { width: 720, height: 800 }, deviceScaleFactor: 1, reducedMotion: 'reduce', colorScheme: 'light' });
    const page = await ctx.newPage();
    await page.goto(URL_);
    await page.waitForSelector('html[data-ready="1"]');
    await page.addStyleTag({ content: css });
    res.regressions[name] = diff3(sShell, await page.screenshot({ animations: 'disabled', caret: 'hide' }));
    await ctx.close();
  }

  // 4. axe-core cost on this page (5 runs)
  {
    const page = await shell.newPage({ viewport: { width: 720, height: 800 } });
    await page.goto(URL_);
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    res.axeMs = await page.evaluate(async () => {
      const out = [];
      for (let i = 0; i < 5; i++) {
        const t = performance.now();
        await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
        out.push(Math.round(performance.now() - t));
      }
      return out;
    });
    await page.close();
  }
  await shell.close(); await real.close();
  fs.writeFileSync(path.join(OUT, 'experiments.json'), JSON.stringify(res, null, 2));
  console.log(JSON.stringify(res, null, 2));
})().catch((e) => { console.error(e); process.exit(2); });
