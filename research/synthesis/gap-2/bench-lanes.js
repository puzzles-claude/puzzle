// bench-lanes.js - (f) practice-generation timing per lane band, 200 sfc32 seeds each:
//   Node (fresh process per lane) and headless Chromium (fresh page per lane) at CPU throttle 1x, 4x and 6x
//   via CDP Emulation.setCPUThrottlingRate. Also checks the throttle factor, whether a blob: Worker is
//   throttled too, and that Node and Chromium build identical boards (goldens).
// Run: node research/synthesis/gap-2/bench-lanes.js [seeds=200]     (about 5-10 minutes)
'use strict';
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const here = __dirname;
const files = ['../../algorithms/shading-region/starbattle.js', '../../../core/src/rng.js', 'lantern-kit.js', 'bench-core.js'].map((f) => path.join(here, f));

if (process.argv[2] === '--node-lane') {             // child: one lane in a fresh Node process
  const S = require(files[0]); require(files[1]); const K = require(files[2]); const B = require(files[3]);
  process.stdout.write(JSON.stringify(B.runLane(process.argv[3], +process.argv[4], { S, K, PZ: globalThis.PZ })));
  process.exit(0);
}

const SEEDS = +(process.argv[2] || 200);
const LANES = ['relaxed', 'standard', 'tricky', 'expert', 'expert2000'];
(async () => {
  const out = { host: { node: process.version, cpus: require('os').cpus()[0].model, cores: require('os').cpus().length }, node: {}, chromium: {} };
  for (const lane of LANES) {
    out.node[lane] = JSON.parse(execFileSync(process.execPath, [__filename, '--node-lane', lane, String(SEEDS)], { timeout: 600000 }).toString());
    console.error(`node ${lane}: gen p50 ${out.node[lane].gen.p50} p95 ${out.node[lane].gen.p95} ms`);
  }
  const { chromium } = require('/opt/node-tools/node_modules/playwright');
  const browser = await chromium.launch({ headless: true });
  out.host.chromium = browser.version();
  const scripts = files.map((f) => fs.readFileSync(f, 'utf8'));
  async function freshPage(rate) {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.setContent('<!DOCTYPE html><html><head><meta charset="utf-8"></head><body></body></html>');
    for (const s of scripts) await page.addScriptTag({ content: s });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    return { ctx, page };
  }
  // throttle calibration: same fixed work on the main thread and inside a blob: Worker, per rate
  out.calibration = {};
  for (const rate of [1, 4, 6]) {
    const { ctx, page } = await freshPage(rate);
    out.calibration[rate] = await page.evaluate(async () => {
      const main = []; for (let i = 0; i < 5; i++) main.push(LaneBench.calibrate());
      const src = 'const f = ' + LaneBench.CALIBRATE + '; onmessage = () => { const r = []; for (let i = 0; i < 5; i++) r.push(f()); postMessage(r); };';
      const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      const worker = await new Promise((res) => { w.onmessage = (e) => res(e.data); w.postMessage(0); });
      w.terminate();
      const med = (xs) => xs.slice().sort((a, b) => a - b)[2];
      return { mainMedianMs: med(main), workerMedianMs: med(worker) };
    });
    await ctx.close();
  }
  for (const rate of [1, 4, 6]) {
    out.chromium[rate] = {};
    for (const lane of LANES) {
      const { ctx, page } = await freshPage(rate);
      out.chromium[rate][lane] = await page.evaluate(([l, n]) => LaneBench.runLane(l, n, { S: StarPlacement, K: LanternKit, PZ }), [lane, SEEDS]);
      await ctx.close();
      console.error(`chromium ${rate}x ${lane}: gen p50 ${out.chromium[rate][lane].gen.p50} p95 ${out.chromium[rate][lane].gen.p95} ms`);
    }
  }
  await browser.close();
  // goldens: the same seeds give the same boards in Node and Chromium
  out.goldens = LANES.map((l) => ({ lane: l, node: out.node[l].boardsHash, chromium: [1, 4, 6].map((r) => out.chromium[r][l].boardsHash) }));
  out.goldensMatch = out.goldens.every((g) => g.chromium.every((h) => h === g.node));
  fs.writeFileSync(path.join(here, 'bench-results.json'), JSON.stringify(out, null, 1));
  const row = (env, r) => `| ${env} | ${r.lane} ${r.n}×${r.n} T${r.tiers[0]}${r.tiers[1] !== r.tiers[0] ? '–T' + r.tiers[1] : ''} (maxTries ${r.maxTries}) | ${r.gen.p50} | ${r.gen.p95} | ${r.gen.max} | ${r.firstCall} | ${r.attempts.p50} / ${r.attempts.p95} | ${r.over50} | ${r.aborts} | ${r.verdict.p95} | ${r.trace.p95} | ${r.hint.p95} | ${r.repair ? r.repair.p95 : '-'} |`;
  console.log('| runtime | lane band | gen p50 ms | gen p95 ms | gen max ms | first call ms | attempts p50 / p95 | seeds > 50 ms | aborts | verdict p95 ms | full trace p95 ms | next hint p95 ms | repair p95 ms |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const l of LANES) console.log(row('Node ' + process.version, out.node[l]));
  for (const rate of [1, 4, 6]) for (const l of LANES) console.log(row(`Chromium ${out.host.chromium} ${rate}×`, out.chromium[rate][l]));
  console.log('\ncalibration (fixed loop, median of 5):', JSON.stringify(out.calibration));
  console.log('goldens match (Node == Chromium at every rate):', out.goldensMatch, JSON.stringify(out.goldens));
  console.log('host:', JSON.stringify(out.host));
})().catch((e) => { console.error(e); process.exit(1); });
