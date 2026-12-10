// gap-3 matrix: owner / anon first visit / anon later visits x 360x640, 390x844, 1240x800 x light, dark.
// Per run: frame size, resize log, __kb.measure() (largest rows/cols per chrome layout and cell floor, key geometry, clue lines),
// harness CHECKS (hScroll, targets under 44 px), three screenshots. Run from a heredoc (emulator-qa §1); ports 5921/5922.
const STEP1 = { command: "/usr/local/bin/frame-emulator", shellDir: "/opt/frame-emulator/cache/shell/from-fad1c211dce9b5a8/faf5880affd755240d36d803a9680aae89fdb254", runtimeDir: "/opt/frame-emulator/cache/runtime-checked-8c27e07157be02c7", workDir: "/opt/frame-emulator/run", playwright: "/opt/node-tools/node_modules/playwright-core" };
const SOURCE = "/home/user/puzzle/probes/keyboard", PORT = 5921, CONTENT_PORT = 5922;
const SIZES = [[360, 640], [390, 844], [1240, 800]], THEMES = ["light", "dark"];
const SHOTS = { synthDefault: "#r12c10-full", compact: "#r10c10-compact", min: "#r10c10-min" };
const { spawn } = require("node:child_process"), { once } = require("node:events");
const fs = require("node:fs"), path = require("node:path"), readline = require("node:readline");
process.env.NO_PROXY ??= "127.0.0.1,localhost"; delete process.env.NODE_OPTIONS;
const Module = require("node:module"), lookIn = Module._resolveLookupPaths;
Module._resolveLookupPaths = (...a) => lookIn(...a)?.filter((d) => (d + "/").startsWith(STEP1.playwright + "/")) ?? null;
process.env.WS_NO_BUFFER_UTIL = process.env.WS_NO_UTF_8_VALIDATE = "1";
const { chromium } = require(STEP1.playwright + "/index.js");
const out = fs.mkdtempSync(path.join(STEP1.workDir, "look-"));
const COLLECT = () => { if (window.__qaErrors) return; const list = (window.__qaErrors = []), push = (s) => list.length < 50 && list.push(String(s).slice(0, 300));
  addEventListener("error", (e) => push("uncaught: " + e.message), true); addEventListener("unhandledrejection", (e) => push("unhandled rejection: " + ((e.reason && e.reason.message) || e.reason)));
  document.addEventListener("securitypolicyviolation", (e) => push(`csp blocked: ${e.effectiveDirective} ${e.blockedURI}`));
  const ce = console.error.bind(console); console.error = (...a) => { push("console.error: " + a.map((x) => (x && x.message) || String(x)).join(" ")); ce(...a); }; };
const CHECKS = () => { const de = document.documentElement, vw = de.clientWidth, small = []; let targets = 0;
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== "hidden"; };
  for (const el of document.querySelectorAll('a[href],button,input,select,textarea,[role=button],[role=gridcell],[tabindex]:not([tabindex="-1"])')) {
    if (!vis(el)) continue; targets++; const r = el.getBoundingClientRect(); if (r.width < 43.5 || r.height < 43.5) small.push((el.dataset.k || el.getAttribute("role") || el.tagName) + ":" + r.width.toFixed(1) + "x" + r.height.toFixed(1)); }
  const kinds = {}; for (const s of small) { const k = s.startsWith("gridcell") ? "gridcell" : /^[A-Z]:/.test(s) ? "letterKey" : s.split(":")[0]; kinds[k] = (kinds[k] || 0) + 1; }
  return { frame: [innerWidth, innerHeight], docH: de.scrollHeight, vScroll: de.scrollHeight > de.clientHeight + 1, hScroll: de.scrollWidth > vw + 1, targets, smallTargets: small.length, smallKinds: kinds, smallSample: small.slice(0, 4),
    coarse: matchMedia("(pointer: coarse)").matches, dataTheme: de.dataset.theme || null, bodyBg: getComputedStyle(document.body).backgroundColor }; };
async function withServe(viewer, fn) {
  const t0 = Date.now();
  const serve = spawn(STEP1.command, ["serve", SOURCE, "--shell-dir", STEP1.shellDir, "--runtime-dir", STEP1.runtimeDir, "--port", String(PORT), "--content-port", String(CONTENT_PORT), "--viewer", viewer, "--quiet", "--title", "Keyboard probe"], { stdio: ["ignore", "pipe", "inherit"] });
  const ended = once(serve, "exit");
  try {
    const [line] = await Promise.race([once(readline.createInterface({ input: serve.stdout }), "line"), ended.then(() => [""])]);
    if (!line) throw new Error("serve did not start");
    const ready = JSON.parse(line), browser = await chromium.connectOverCDP(ready.cdp);
    const page = await browser.contexts()[0].newPage(); await page.addInitScript(COLLECT);
    const load = async (theme, w, h, dwell, hash = "") => {
      await page.setViewportSize({ width: w, height: h }); await page.emulateMedia({ colorScheme: theme });
      await page.goto(ready.shellUrl + (ready.shellUrl.includes("?") ? "&" : "?") + "m=" + theme + hash);
      await page.waitForFunction(() => (window.__frameEmulator?.diag()?.marks ?? []).some((m) => m.ev === "ready"), null, { timeout: 15000 });
      const artifact = page.frames().find((f) => f.url().startsWith(ready.contentOrigin + "/_f/"));
      if (w < 600) await (await page.context().newCDPSession(artifact)).send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
      await artifact.waitForFunction(() => window.__qa?.ready === true, null, { timeout: 15000 });
      await page.waitForTimeout(dwell);
      return artifact;
    };
    return await fn({ page, ready, load, serveMs: Date.now() - t0 });
  } finally { serve.kill("SIGTERM"); await Promise.race([ended, new Promise((r) => setTimeout(r, 10000))]); }
}
async function runOne(ctx, tier, theme, w, h, dwell) {
  const t = Date.now(), artifact = await ctx.load(theme, w, h, dwell);
  const box = await (await artifact.frameElement()).boundingBox();
  const run = { tier, theme, w, h, frameTop: Math.round(box.y), frame: await artifact.evaluate(() => [innerWidth, innerHeight]),
    resizes: await artifact.evaluate(() => window.__qa.resizes), autoFitAfterResize: await artifact.evaluate(() => ({ cell: window.__qa.cell, fit: window.__qa.fit })) };
  run.measure = await artifact.evaluate(() => window.__kb.measure());
  run.shots = {}; run.checks = {};
  for (const [name, hash] of Object.entries(SHOTS)) {
    await artifact.evaluate((hh) => window.__kb.configure(window.__kb.parseHash(hh)), hash); await ctx.page.waitForTimeout(120);
    run.checks[name] = await artifact.evaluate(CHECKS); run.checks[name].cell = await artifact.evaluate(() => window.__qa.cell); run.checks[name].fit = await artifact.evaluate(() => window.__qa.fit);
    const p = `${out}/kb-${tier}-${theme}-${w}x${h}-${name}.png`; await ctx.page.screenshot({ path: p }); run.shots[name] = p;
  }
  run.pageErrors = await artifact.evaluate(() => window.__qaErrors || ["(collector missing)"]);
  run.ms = Date.now() - t;
  return run;
}
(async () => {
  const report = { out, runs: [], t0: Date.now() };
  await withServe("owner", async (ctx) => { for (const [w, h] of SIZES) for (const th of THEMES) report.runs.push(await runOne(ctx, "owner", th, w, h, 600)); });
  for (const [w, h] of SIZES) for (const th of THEMES) await withServe("anon", async (ctx) => { report.runs.push(await runOne(ctx, "anonFirst", th, w, h, 1200)); });
  await withServe("anon", async (ctx) => {
    const warm = await ctx.load("light", 360, 640, 2500); report.warmup = await warm.evaluate(() => [innerWidth, innerHeight]);
    for (const [w, h] of SIZES) for (const th of THEMES) report.runs.push(await runOne(ctx, "anonLater", th, w, h, 600));
  });
  report.totalMs = Date.now() - report.t0;
  fs.writeFileSync(out + "/report.json", JSON.stringify(report, null, 1));
  console.log(JSON.stringify({ out, totalMs: report.totalMs, warmup: report.warmup }));
  for (const r of report.runs) {
    const s = r.measure.search.map((x) => `${x.layout[0]}${x.floor}:${x.maxRows}x${x.maxCols}${x.bothFit ? "" : "!"}`).join(" ");
    const k = r.measure.keyGeom.rows[0];
    console.log(`${r.tier}/${r.theme}/${r.w}x${r.h} frame ${r.frame} top ${r.frameTop} resizes ${JSON.stringify(r.resizes.map((x) => x.slice(1, 3).join("x")))} | ${s} | key ${k.letterW}x${k.keyH} pitch ${k.pitch} | clue120 lines ${r.measure.search.map((x) => x.clueLines120).join("/")} | synthDefault cell ${r.checks.synthDefault.cell} vScroll ${r.checks.synthDefault.vScroll} inStage ${r.checks.synthDefault.fit.boardInStage} | small(compact) ${JSON.stringify(r.checks.compact.smallKinds)} | bg ${r.checks.compact.bodyBg} | errs ${r.pageErrors.length} | ${r.ms} ms`);
  }
  process.exit(0);
})().catch((e) => { console.error(String(e.stack || e).slice(0, 1500)); process.exit(1); });
