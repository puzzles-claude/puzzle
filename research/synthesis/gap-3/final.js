// gap-3 final verification: the recommended phone lane (#r11c11-f28, auto chrome) vs alternatives, per tier/visit x size x theme,
// plus the live compact->min switch on the anon first visit, 20 paced CDP taps and axe after the switch. Heredoc run; ports 5921/5922.
const STEP1 = { command: "/usr/local/bin/frame-emulator", shellDir: "/opt/frame-emulator/cache/shell/from-fad1c211dce9b5a8/faf5880affd755240d36d803a9680aae89fdb254", runtimeDir: "/opt/frame-emulator/cache/runtime-checked-8c27e07157be02c7", workDir: "/opt/frame-emulator/run", playwright: "/opt/node-tools/node_modules/playwright-core" };
const SOURCE = "/home/user/puzzle/probes/keyboard", PORT = 5921, CONTENT_PORT = 5922;
const SIZES = [[360, 640], [390, 844], [1240, 800], [320, 568]], THEMES = ["light", "dark"];
const REC = "#r11c11-f28", CASES = { "11x11 f28 (rec)": REC, "10x12 f24 (gap-1 phone)": "#r10c12-f24", "13x13 f24 (gap-1 zoom)": "#r13c13-f24", "10x10 f32": "#r10c10-f32", "10x12 f32 (SYNTHESIS)": "#r12c10-f32" };
const AXE = require("node:fs").readFileSync("/home/user/puzzle/probes/qa-harness/node_modules/axe-core/axe.min.js", "utf8");
const { spawn } = require("node:child_process"), { once } = require("node:events");
const fs = require("node:fs"), path = require("node:path"), readline = require("node:readline");
process.env.NO_PROXY ??= "127.0.0.1,localhost"; delete process.env.NODE_OPTIONS;
const Module = require("node:module"), lookIn = Module._resolveLookupPaths;
Module._resolveLookupPaths = (...a) => lookIn(...a)?.filter((d) => (d + "/").startsWith(STEP1.playwright + "/")) ?? null;
process.env.WS_NO_BUFFER_UTIL = process.env.WS_NO_UTF_8_VALIDATE = "1";
const { chromium } = require(STEP1.playwright + "/index.js");
const out = fs.mkdtempSync(path.join(STEP1.workDir, "look-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function withServe(viewer, fn) {
  const serve = spawn(STEP1.command, ["serve", SOURCE, "--shell-dir", STEP1.shellDir, "--runtime-dir", STEP1.runtimeDir, "--port", String(PORT), "--content-port", String(CONTENT_PORT), "--viewer", viewer, "--quiet", "--title", "Keyboard probe"], { stdio: ["ignore", "pipe", "inherit"] });
  const ended = once(serve, "exit");
  try {
    const [line] = await Promise.race([once(readline.createInterface({ input: serve.stdout }), "line"), ended.then(() => [""])]);
    if (!line) throw new Error("serve did not start");
    const ready = JSON.parse(line), browser = await chromium.connectOverCDP(ready.cdp);
    const page = await browser.contexts()[0].newPage(), cdp = await page.context().newCDPSession(page);
    const load = async (theme, w, h, hash, dwell) => {
      await page.setViewportSize({ width: w, height: h }); await page.emulateMedia({ colorScheme: theme });
      await page.goto(ready.shellUrl + (ready.shellUrl.includes("?") ? "&" : "?") + "m=" + theme + hash);
      await page.waitForFunction(() => (window.__frameEmulator?.diag()?.marks ?? []).some((m) => m.ev === "ready"), null, { timeout: 15000 });
      const artifact = page.frames().find((f) => f.url().startsWith(ready.contentOrigin + "/_f/"));
      if (w < 600) { await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }); await (await page.context().newCDPSession(artifact)).send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }); }
      await artifact.waitForFunction(() => window.__qa?.ready === true, null, { timeout: 15000 });
      const atReady = await artifact.evaluate(() => ({ frame: [innerWidth, innerHeight], chrome: window.__qa.chrome, cell: window.__qa.cell }));
      await page.waitForTimeout(dwell);
      return { artifact, atReady };
    };
    return await fn({ page, cdp, ready, load });
  } finally { serve.kill("SIGTERM"); await Promise.race([ended, new Promise((r) => setTimeout(r, 10000))]); }
}
const st = () => ({ frame: [innerWidth, innerHeight], chrome: window.__qa.chrome, floorUsed: window.__qa.floorUsed, cell: window.__qa.cell, vScroll: window.__qa.fit.vScroll, hScroll: window.__qa.fit.hScroll, inStage: window.__qa.fit.boardInStage, board: window.__qa.fit.board });
async function runOne(ctx, tier, theme, w, h, dwell, extra) {
  const { artifact, atReady } = await ctx.load(theme, w, h, REC, dwell);
  const run = { tier, theme, w, h, atReady, resizes: await artifact.evaluate(() => window.__qa.resizes), rec: await artifact.evaluate(st), cases: {} };
  const shot = `${out}/kbfinal-${tier}-${theme}-${w}x${h}.png`; await ctx.page.screenshot({ path: shot }); run.shot = shot;
  for (const [name, hash] of Object.entries(CASES)) run.cases[name] = await artifact.evaluate((hh) => { window.__kb.configure(window.__kb.parseHash(hh)); return { chrome: window.__qa.chrome, floorUsed: window.__qa.floorUsed, cell: window.__qa.cell, fits: !window.__qa.fit.vScroll && !window.__qa.fit.hScroll && window.__qa.fit.boardInStage }; }, hash);
  if (extra) run.measure = await artifact.evaluate(() => { const m = window.__kb.measure({ floors: [24, 28, 32, 36], keyCases: [] }); return { search: m.search.map((s) => ({ L: s.layout, f: s.floor, max: s.maxRows + "x" + s.maxCols, stage: s.stage, clueLines: s.clueLines120, clue2: s.clueFits2Lines, clueW: s.clueW })), key: m.keyGeom.rows[0] }; });
  await artifact.evaluate((hh) => window.__kb.configure(window.__kb.parseHash(hh)), REC);
  run.pageErrors = await artifact.evaluate(() => window.__qaErrors || []);
  return { run, artifact };
}
async function axe(artifact, label) {
  await artifact.evaluate((src) => { if (!window.axe) (0, eval)(src); }, AXE);
  return artifact.evaluate(async (label) => {
    const w = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
    const bp = await window.axe.run(document, { runOnly: { type: "tag", values: ["best-practice"] } });
    return { label, wcagViolations: w.violations.map((v) => v.id + " x" + v.nodes.length), wcagPasses: w.passes.length, incomplete: w.incomplete.map((v) => v.id + " x" + v.nodes.length), bpViolations: bp.violations.map((v) => v.id + " x" + v.nodes.length) };
  }, label);
}
async function paced20(ctx, artifact) {
  const box = await (await artifact.frameElement()).boundingBox();
  const keys = await artifact.evaluate(() => { const o = {}; document.querySelectorAll("#kbd .k").forEach((k) => { const r = k.getBoundingClientRect(); o[k.dataset.k] = [r.left + r.width / 2, r.top + r.height / 2]; }); return o; });
  await artifact.evaluate(() => { window.__kb.reset(); });
  const W = "PUZZLESANDCROSSWORDS", t0 = Date.now();
  for (let i = 0; i < W.length; i++) { const wt = t0 + i * 50 - Date.now(); if (wt > 0) await sleep(wt); const [x, y] = keys[W[i]];
    await ctx.cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x + box.x, y: y + box.y, id: 1 }] }); await sleep(25); await ctx.cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); }
  const ms = Date.now() - t0; await sleep(400);
  return artifact.evaluate((ms) => ({ ms, letters: window.__qa.typed.map((x) => x[0]).join(""), n: window.__qa.typed.length, pointercancel: window.__qa.counts.pointercancel, pointerdown: window.__qa.counts.pointerdown }), ms);
}
(async () => {
  const report = { out, runs: [], axe: [] };
  await withServe("owner", async (ctx) => {
    for (const [w, h] of SIZES) for (const th of THEMES) { const { run, artifact } = await runOne(ctx, "owner", th, w, h, 500, (w === 360 || w === 320) && th === "light"); report.runs.push(run);
      if (w === 360) report.axe.push(await axe(artifact, `owner ${th} 360x640 ${REC} chrome=${run.rec.chrome}`)); }
  });
  for (const [w, h] of SIZES) for (const th of THEMES) await withServe("anon", async (ctx) => {
    const { run, artifact } = await runOne(ctx, "anonFirst", th, w, h, 1300, (w === 360 || w === 320) && th === "light"); report.runs.push(run);
    if (w === 360 && th === "dark") { report.anonFirstTaps = await paced20(ctx, artifact); report.axe.push(await axe(artifact, `anonFirst dark 360x640 ${REC} chrome=${run.rec.chrome} after taps`)); }
  });
  await withServe("anon", async (ctx) => {
    await ctx.load("light", 360, 640, REC, 2500);
    for (const [w, h] of SIZES) for (const th of THEMES) report.runs.push((await runOne(ctx, "anonLater", th, w, h, 500, false)).run);
  });
  fs.writeFileSync(out + "/report.json", JSON.stringify(report, null, 1));
  for (const r of report.runs) console.log(`${r.tier}/${r.theme}/${r.w}x${r.h} ready ${r.atReady.frame[1]}:${r.atReady.chrome}/${r.atReady.cell} -> ${r.rec.frame[1]}:${r.rec.chrome}/${r.rec.cell}px f${r.rec.floorUsed} v${+r.rec.vScroll} h${+r.rec.hScroll} in${+r.rec.inStage} | ` +
    Object.entries(r.cases).map(([k, v]) => `${k.split(" ")[0]}${k.includes("SYNTH") ? "S" : ""}:${v.chrome[0]}${v.cell}${v.fits ? "" : "!"}`).join(" ") + ` | errs ${r.pageErrors.length}`);
  for (const r of report.runs.filter((x) => x.measure)) console.log("MEASURE", r.tier, r.w + "x" + r.h, JSON.stringify(r.measure));
  console.log("TAPS anonFirst 360 dark after switch", JSON.stringify(report.anonFirstTaps));
  for (const a of report.axe) console.log("AXE", JSON.stringify(a));
  console.log(out);
  process.exit(0);
})().catch((e) => { console.error(String(e.stack || e).slice(0, 2000)); process.exit(1); });
