// gap-4 emulator boot check. Paste into a heredoc (emulator-qa.md §3.1); never run from this file. MIT.
//   ( cd / && HOME=/ NODE_OPTIONS= NODE_PATH= NODE_COMPILE_CACHE= NODE_DISABLE_COMPILE_CACHE=1 timeout 900 /opt/node22/bin/node - ) <<'EOF'
//   ...this file...
//   EOF
// For each page variant: one owner serve; ROUNDS x N loads at CPU 1x and 4x (throttle set on the artifact frame's
// own CDP session, then the frame reloads itself so the whole document runs throttled). In-frame timings come
// from performance.now() in the frame: domInteractive (all inline scripts parsed and run), and readyAt (first
// rAF poll that sees window.__qa.ready === true). Then the CONFIG fault fixtures, owner and anon: is the error box
// shown, and is its text identical with and without the inlined core?
const STEP1 = { command: "/usr/local/bin/frame-emulator", shellDir: "/opt/frame-emulator/cache/shell/from-fad1c211dce9b5a8/faf5880affd755240d36d803a9680aae89fdb254", runtimeDir: "/opt/frame-emulator/cache/runtime-checked-8c27e07157be02c7", workDir: "/opt/frame-emulator/run", playwright: "/opt/node-tools/node_modules/playwright-core" };
const PAGES = "/tmp/claude-0/s/745098434361/scratchpad/gap4/out/pages", OUTFILE = "/tmp/claude-0/s/745098434361/scratchpad/gap4/emu/boot.json";
const PORT = 5931, CONTENT_PORT = 5932;
const TIMING = ["base", "fat-full", "fat-headers-kept", "fat-min"], RATES = [1, 4], ROUNDS = 2, N = 5;
const FAULTS = ["base-comma", "fat-full-comma", "base-field", "fat-full-field"];
const { spawn } = require("node:child_process"), { once } = require("node:events"), readline = require("node:readline"), fs = require("node:fs");
process.env.NO_PROXY ??= "127.0.0.1,localhost"; delete process.env.NODE_OPTIONS;
const Module = require("node:module"), lookIn = Module._resolveLookupPaths;
Module._resolveLookupPaths = (...a) => lookIn(...a)?.filter((d) => (d + "/").startsWith(STEP1.playwright + "/")) ?? null;
process.env.WS_NO_BUFFER_UTIL = process.env.WS_NO_UTF_8_VALIDATE = "1";
const { chromium } = require(STEP1.playwright + "/index.js");
const READY = () => { if (window.__qa?.ready === true) { window.__readyAt ??= performance.now(); return true; } return false; };
const METRICS = () => {
  const n = performance.getEntriesByType("navigation")[0], fcp = performance.getEntriesByName("first-contentful-paint")[0];
  const box = document.getElementById("pz-err");
  return { readyAt: window.__readyAt, domInteractive: n?.domInteractive, dcl: n?.domContentLoadedEventEnd, responseEnd: n?.responseEnd, decoded: n?.decodedBodySize,
    transfer: n?.transferSize, fcp: fcp?.startTime, qaState: window.__qa?.state, qaErrors: window.__qa?.errors ?? null, qaWarnings: window.__qa?.warnings ?? null,
    pzModules: typeof PZ === "object" ? Object.keys(PZ).sort() : null, coreVersions: typeof PZ === "object" ? Object.fromEntries(Object.keys(PZ).map((k) => [k, PZ[k]?.version])) : null,
    box: box ? { hidden: box.hidden, shown: !box.hidden && box.getBoundingClientRect().height > 0, text: box.innerText } : null, errs: window.__qaErrors ?? null };
};
const COLLECT = () => { if (window.__qaErrors) return; const list = (window.__qaErrors = []); addEventListener("error", (e) => list.push(`uncaught: ${e.message} @${e.lineno}`), true); const ce = console.error.bind(console); console.error = (...a) => { list.push("console.error: " + a.map(String).join(" ")); ce(...a); }; };
async function withServe(dir, viewer, fn) {
  const serve = spawn(STEP1.command, ["serve", dir, "--shell-dir", STEP1.shellDir, "--runtime-dir", STEP1.runtimeDir, "--port", String(PORT), "--content-port", String(CONTENT_PORT), "--viewer", viewer, "--quiet"], { stdio: ["ignore", "pipe", "inherit"] });
  const ended = once(serve, "exit");
  try {
    const [line] = await Promise.race([once(readline.createInterface({ input: serve.stdout }), "line"), ended.then(() => [""])]);
    if (!line) throw new Error("serve did not start for " + dir);
    const ready = JSON.parse(line), browser = await chromium.connectOverCDP(ready.cdp), page = await browser.contexts()[0].newPage();
    await page.addInitScript(COLLECT);
    try { return await fn(page, ready); } finally { await page.close(); }
  } finally { serve.kill("SIGTERM"); await Promise.race([ended, new Promise((r) => setTimeout(r, 10000))]); }
}
async function sample(page, ready, rate) {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(ready.shellUrl + (ready.shellUrl.includes("?") ? "&" : "?") + "m=light");
  await page.waitForFunction(() => (window.__frameEmulator?.diag()?.marks ?? []).some((m) => m.ev === "ready"), null, { timeout: 15000 });
  const f = page.frames().find((x) => x.url().startsWith(ready.contentOrigin + "/_f/"));
  await f.waitForFunction(READY, null, { timeout: 15000 });
  const s = await page.context().newCDPSession(f);
  await s.send("Emulation.setCPUThrottlingRate", { rate });
  await f.evaluate(() => { location.reload(); }).catch(() => {});
  await f.waitForLoadState("load").catch(() => {});
  await f.waitForFunction(READY, null, { timeout: 30000 });
  const m = await f.evaluate(METRICS);
  await s.send("Emulation.setCPUThrottlingRate", { rate: 1 }).catch(() => {});
  await s.detach().catch(() => {});
  return m;
}
(async () => {
  const out = { started: new Date().toISOString(), timing: {}, faults: {} };
  for (const v of TIMING) out.timing[v] = { 1: [], 4: [] };
  for (let r = 0; r < ROUNDS; r++) for (const v of (r % 2 ? [...TIMING].reverse() : TIMING)) {
    await withServe(`${PAGES}/${v}`, "owner", async (page, ready) => {
      for (let i = 0; i < N; i++) for (const rate of RATES) {
        try { out.timing[v][rate].push(await sample(page, ready, rate)); } catch (e) { out.timing[v][rate].push({ failed: String(e.message).slice(0, 200) }); }
      }
    });
  }
  for (const v of FAULTS) for (const viewer of ["owner", "anon"]) {
    await withServe(`${PAGES}/${v}`, viewer, async (page, ready) => {
      try { const m = await sample(page, ready, 1); await page.screenshot({ path: `/tmp/claude-0/s/745098434361/scratchpad/gap4/emu/${v}-${viewer}.png` }); out.faults[`${v}/${viewer}`] = m; }
      catch (e) { out.faults[`${v}/${viewer}`] = { failed: String(e.message).slice(0, 200) }; }
    });
  }
  out.finished = new Date().toISOString();
  fs.writeFileSync(OUTFILE, JSON.stringify(out, null, 1));
  const med = (a) => { const s = a.filter((x) => typeof x === "number").sort((x, y) => x - y); return s.length ? +s[Math.floor((s.length - 1) / 2)].toFixed(1) : null; };
  const p90 = (a) => { const s = a.filter((x) => typeof x === "number").sort((x, y) => x - y); return s.length ? +s[Math.min(s.length - 1, Math.ceil(s.length * 0.9) - 1)].toFixed(1) : null; };
  for (const v of TIMING) for (const rate of RATES) {
    const xs = out.timing[v][rate], ok = xs.filter((x) => !x.failed);
    console.log(`${v} @${rate}x n=${ok.length}/${xs.length}: domInteractive med ${med(ok.map((x) => x.domInteractive))} p90 ${p90(ok.map((x) => x.domInteractive))} | readyAt med ${med(ok.map((x) => x.readyAt))} p90 ${p90(ok.map((x) => x.readyAt))} | fcp med ${med(ok.map((x) => x.fcp))} | decoded ${ok[0]?.decoded} | modules ${ok[0]?.pzModules?.length ?? 0} | errs ${[...new Set(ok.flatMap((x) => x.errs || []))].slice(0, 3)}`);
  }
  for (const [k, m] of Object.entries(out.faults)) console.log(k, JSON.stringify({ state: m.qaState, shown: m.box?.shown, errors: m.qaErrors, modules: m.pzModules?.length ?? 0, errs: m.errs, failed: m.failed }));
  const t = (k) => out.faults[k]?.box?.text;
  console.log("box text identical base vs fat: comma owner", t("base-comma/owner") === t("fat-full-comma/owner"), "comma anon", t("base-comma/anon") === t("fat-full-comma/anon"), "field owner", t("base-field/owner") === t("fat-full-field/owner"), "field anon", t("base-field/anon") === t("fat-full-field/anon"));
  process.exit(0);
})();
