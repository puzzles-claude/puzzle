// Is Emulation.setCPUThrottlingRate applied in headless shell vs new headless? Times a fixed 3M-iteration loop at 1x/4x. Run from probes/qa-harness: timeout 120 node verification/throttle-work.mjs
import { createRequire } from 'module';
const req = createRequire(new URL('../package.json', import.meta.url).pathname);
const { chromium } = req('playwright');
const res = [];
for (const [label, opts] of [['shell', {}], ['new', { channel: 'chromium' }]]) {
  const browser = await chromium.launch(opts);
  for (let run = 0; run < 3; run++) {
    const page = await browser.newPage();
    await page.setContent('<p>x</p>');
    const cdp = await page.context().newCDPSession(page);
    const row = { label, run };
    for (const rate of [1, 4, 1, 4]) {
      await cdp.send('Emulation.setCPUThrottlingRate', { rate });
      // fixed work: 3e6 iterations; measure wall ms 5 times
      const ms = await page.evaluate(() => { const out = []; let x = 0; for (let k = 0; k < 5; k++) { const s = performance.now(); for (let i = 0; i < 3e6; i++) x += Math.sqrt(i ^ x); out.push(+(performance.now() - s).toFixed(1)); } return out; });
      row['r' + rate + '_' + Object.keys(row).length] = ms;
    }
    res.push(row);
    await page.close();
  }
  await browser.close();
}
console.log(JSON.stringify(res));
