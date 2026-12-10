// gap-3: when does the anon "user-generated and unverified" banner stop costing frame height? Run from a heredoc.
const STEP1 = { command: "/usr/local/bin/frame-emulator", shellDir: "/opt/frame-emulator/cache/shell/from-fad1c211dce9b5a8/faf5880affd755240d36d803a9680aae89fdb254", runtimeDir: "/opt/frame-emulator/cache/runtime-checked-8c27e07157be02c7", workDir: "/opt/frame-emulator/run", playwright: "/opt/node-tools/node_modules/playwright-core" };
const SOURCE = "/home/user/puzzle/probes/keyboard", PORT = 5921, CONTENT_PORT = 5922;
const { spawn } = require("node:child_process"), { once } = require("node:events"), readline = require("node:readline");
process.env.NO_PROXY ??= "127.0.0.1,localhost"; delete process.env.NODE_OPTIONS;
const Module = require("node:module"), lookIn = Module._resolveLookupPaths;
Module._resolveLookupPaths = (...a) => lookIn(...a)?.filter((d) => (d + "/").startsWith(STEP1.playwright + "/")) ?? null;
process.env.WS_NO_BUFFER_UTIL = process.env.WS_NO_UTF_8_VALIDATE = "1";
const { chromium } = require(STEP1.playwright + "/index.js");
(async () => {
  for (const viewer of ["anon", "view-only"]) {
    const serve = spawn(STEP1.command, ["serve", SOURCE, "--shell-dir", STEP1.shellDir, "--runtime-dir", STEP1.runtimeDir, "--port", String(PORT), "--content-port", String(CONTENT_PORT), "--viewer", viewer, "--quiet"], { stdio: ["ignore", "pipe", "inherit"] });
    const ended = once(serve, "exit");
    try {
      const [line] = await Promise.race([once(readline.createInterface({ input: serve.stdout }), "line"), ended.then(() => [""])]);
      const ready = JSON.parse(line), browser = await chromium.connectOverCDP(ready.cdp), page = await browser.contexts()[0].newPage();
      await page.setViewportSize({ width: 360, height: 640 });
      const load = async (dwell) => {
        const t = Date.now();
        await page.goto(ready.shellUrl + "&m=light");
        await page.waitForFunction(() => (window.__frameEmulator?.diag()?.marks ?? []).some((m) => m.ev === "ready"), null, { timeout: 15000 });
        const f = page.frames().find((x) => x.url().startsWith(ready.contentOrigin + "/_f/"));
        await f.waitForFunction(() => window.__qa?.ready === true, null, { timeout: 15000 });
        const h0 = await f.evaluate(() => innerHeight);
        await page.waitForTimeout(dwell);
        const h1 = await f.evaluate(() => innerHeight);
        const ls = await page.evaluate(() => { try { return localStorage.getItem("frame:creator-terms"); } catch (e) { return "err " + e.message; } });
        const terms = await page.evaluate(() => !!document.querySelector("[data-visitor-terms]"));
        return { viewer, dwellMs: dwell, frameHAtReady: h0, frameHAfterDwell: h1, termsEl: terms, lsCreatorTerms: ls, ms: Date.now() - t };
      };
      for (const d of [300, 300, 2500, 300, 300]) console.log(JSON.stringify(await load(d)));
    } catch (e) { console.log(viewer, "failed", String(e.stack || e).slice(0, 600)); }
    finally { serve.kill("SIGTERM"); await Promise.race([ended, new Promise((r) => setTimeout(r, 10000))]); }
  }
  process.exit(0);
})();
