// rAF fps with a fixed amount of work per frame, at 1x and 4x CPU throttling, in both headless modes. Run from probes/qa-harness: timeout 120 node verification/throttle-raf.mjs 400000
import { createRequire } from 'module';
const req = createRequire(new URL('../package.json', import.meta.url).pathname);
const { chromium } = req('playwright');
const ITERS = +process.argv[2] || 1e6;
const out = [];
for (const [label, opts] of [['shell', {}], ['new', { channel: 'chromium' }]]) {
  const browser = await chromium.launch(opts);
  for (let run = 0; run < 3; run++) {
    const page = await browser.newPage({ viewport: { width: 720, height: 800 } });
    await page.goto(new URL('../puzzle.html', import.meta.url).href + '#seed=qa-fixed&n=5');
    const cdp = await page.context().newCDPSession(page);
    const row = { label, run };
    for (const rate of [1, 4]) {
      await cdp.send('Emulation.setCPUThrottlingRate', { rate });
      row['x' + rate] = await page.evaluate((iters) => new Promise((done) => {
        const t = [], w = []; let first, x = 0;
        const f = (ts) => { const s = performance.now(); for (let i = 0; i < iters; i++) x += Math.sqrt(i ^ x); w.push(performance.now() - s); if (first === undefined) first = ts; t.push(ts); if (ts - first < 1000) requestAnimationFrame(f); else { const d = t.slice(1).map((v, i) => v - t[i]); done({ frames: t.length, fps: +(d.length / ((t[t.length - 1] - t[0]) / 1000)).toFixed(1), workMedianMs: +w.sort((a, b) => a - b)[w.length >> 1].toFixed(1) }); } };
        requestAnimationFrame(f);
      }), ITERS);
    }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    out.push(row);
    await page.close();
  }
  await browser.close();
}
for (const r of out) console.log(JSON.stringify(r));
