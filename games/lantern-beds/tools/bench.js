// Timings: generate per lane in Node (practice seeds 1..N) and in headless Chromium on the main thread, unthrottled
// and at 4x CPU throttle (CDP Emulation.setCPUThrottlingRate; it does not reach Workers, so the off-thread number
// is the unthrottled one). Also selfTest, hint, suggestRepair and engine parse+eval. Writes test/audit/bench.txt.
// Run: node tools/bench.js [seedsPerLane=300]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
require(path.join(ROOT, 'core/src/rng.js'));
const PZ = globalThis.PZ, E = require('../engine.js');
const N = Number(process.argv[2]) || 300, lines = [];
const log = (s) => { console.log(s); lines.push(s); };
const q = (xs, p) => { const s = xs.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const now = () => Number(process.hrtime.bigint()) / 1e6;
log(`Lantern Beds bench: Node ${process.version}, ${require('os').cpus()[0].model}, ${N} practice seeds per lane`);
for (const lane of E.LANES) {
  const ms = [], att = [];
  E.generate(PZ.rng.create('warm'), { lane: lane.id });
  for (let i = 1; i <= N; i++) { const t0 = now(), p = E.generate(PZ.rng.create(E.practiceSeed(PZ.rng, lane.id, i)), { lane: lane.id }); ms.push(now() - t0); att.push(p.attempts); }
  log(`node     ${lane.id.padEnd(8)} generate p50 ${q(ms, 0.5).toFixed(1)} ms, p95 ${q(ms, 0.95).toFixed(1)} ms, max ${Math.max(...ms).toFixed(1)} ms; attempts p50 ${q(att, 0.5)}, p95 ${q(att, 0.95)}`);
}
(async () => {
  const { chromium } = require('playwright'), browser = await chromium.launch();
  for (const rate of [1, 4]) {
    const page = await browser.newPage();
    await page.setContent('<!doctype html><html><body></body></html>');
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    await page.addScriptTag({ content: fs.readFileSync(path.join(ROOT, 'core/dist/pz-core.js'), 'utf8') });
    await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '..', 'content.js'), 'utf8') });
    const src = fs.readFileSync(path.join(__dirname, '..', 'engine.js'), 'utf8');
    const res = await page.evaluate(({ src, N }) => {
      const q = (xs, p) => { const s = xs.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
      let t0 = performance.now();
      (0, eval)(src);
      const evalMs = performance.now() - t0, E = window.Engine, R = window.PZ.rng, out = { evalMs, lanes: {} };
      for (const lane of E.LANES) {
        const ms = [], count = lane.id === 'expert' ? Math.min(N, 120) : N;
        for (let i = 1; i <= count; i++) { const t = performance.now(); E.generate(R.create(E.practiceSeed(R, lane.id, i)), { lane: lane.id }); ms.push(performance.now() - t); }
        out.lanes[lane.id] = { n: count, p50: q(ms, 0.5), p95: q(ms, 0.95), max: Math.max(...ms) };
      }
      const v = window.PZ.config.check(window.CONFIG, E.SPEC);
      t0 = performance.now(); E.selfTest(v.value, window.PZ); out.selfTest = performance.now() - t0;
      t0 = performance.now(); E.poolBoard(R.create('bench')); out.poolBoard = performance.now() - t0;
      t0 = performance.now(); E.dailyBoard(R, '2027-01-08', {}); out.dailyTricky = performance.now() - t0;
      const hint = [];
      for (const id of ['tricky', 'expert']) for (let i = 1; i <= 10; i++) {
        let s = E.generate(R.create(E.practiceSeed(R, id, i)), { lane: id }).start;
        for (let k = 0; k < 200 && !E.isSolved(s); k++) { const t = performance.now(), h = E.hint(s, window.CONFIG.text); hint.push(performance.now() - t); if (h.kind !== 'step') break; s = E.apply(s, h.action); }
      }
      out.hint = { p50: q(hint, 0.5), p95: q(hint, 0.95), max: Math.max(...hint) };
      const rep = [];
      for (let i = 0; i < 20; i++) { const r = R.create('bench-repair-' + i), pos = E.randomStars(8, r), g = E.growRegions(8, pos, r); const t = performance.now(); E.suggestRepair(8, g, { depth: 2 }); rep.push(performance.now() - t); }
      out.repair = { p50: q(rep, 0.5), p95: q(rep, 0.95), max: Math.max(...rep) };
      const vt = performance.now(); window.PZ.config.check(window.CONFIG, E.SPEC); out.configCheck = performance.now() - vt;
      return out;
    }, { src, N: Math.min(N, 200) });
    const tag = rate === 1 ? 'chromium' : 'chrom 4x';
    log(`${tag} engine.js parse+eval ${res.evalMs.toFixed(1)} ms; PZ.config.check(CONFIG) ${res.configCheck.toFixed(1)} ms; selfTest ${res.selfTest.toFixed(0)} ms; poolBoard ${res.poolBoard.toFixed(1)} ms; daily 2027-01-08 (Tricky) ${res.dailyTricky.toFixed(1)} ms`);
    for (const [id, r] of Object.entries(res.lanes)) log(`${tag} ${id.padEnd(8)} generate p50 ${r.p50.toFixed(1)} ms, p95 ${r.p95.toFixed(1)} ms, max ${r.max.toFixed(1)} ms (${r.n} seeds, main thread)`);
    log(`${tag} hint (Tricky + Expert boards) p50 ${res.hint.p50.toFixed(2)} ms, p95 ${res.hint.p95.toFixed(2)} ms, max ${res.hint.max.toFixed(1)} ms; suggestRepair depth 2 on painted 8x8 p50 ${res.repair.p50.toFixed(0)} ms, p95 ${res.repair.p95.toFixed(0)} ms, max ${res.repair.max.toFixed(0)} ms`);
    await page.close();
  }
  await browser.close();
  fs.mkdirSync(path.join(__dirname, '..', 'test', 'audit'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, '..', 'test', 'audit', 'bench.txt'), lines.join('\n') + '\n');
})();
