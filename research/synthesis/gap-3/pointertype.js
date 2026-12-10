// gap-3: what event stream does a CDP Input.dispatchTouchEvent tap (top-level page session) produce inside the artifact frame,
// with and without Emulation.setTouchEmulationEnabled? Compared with a Playwright mouse click. Heredoc run; ports 5921/5922.
const STEP1 = { command: "/usr/local/bin/frame-emulator", shellDir: "/opt/frame-emulator/cache/shell/from-fad1c211dce9b5a8/faf5880affd755240d36d803a9680aae89fdb254", runtimeDir: "/opt/frame-emulator/cache/runtime-checked-8c27e07157be02c7", workDir: "/opt/frame-emulator/run", playwright: "/opt/node-tools/node_modules/playwright-core" };
const SOURCE = "/home/user/puzzle/probes/keyboard", PORT = 5921, CONTENT_PORT = 5922;
const { spawn } = require("node:child_process"), { once } = require("node:events"), readline = require("node:readline");
process.env.NO_PROXY ??= "127.0.0.1,localhost"; delete process.env.NODE_OPTIONS;
const Module = require("node:module"), lookIn = Module._resolveLookupPaths;
Module._resolveLookupPaths = (...a) => lookIn(...a)?.filter((d) => (d + "/").startsWith(STEP1.playwright + "/")) ?? null;
process.env.WS_NO_BUFFER_UTIL = process.env.WS_NO_UTF_8_VALIDATE = "1";
const { chromium } = require(STEP1.playwright + "/index.js");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const serve = spawn(STEP1.command, ["serve", SOURCE, "--shell-dir", STEP1.shellDir, "--runtime-dir", STEP1.runtimeDir, "--port", String(PORT), "--content-port", String(CONTENT_PORT), "--viewer", "owner", "--quiet"], { stdio: ["ignore", "pipe", "inherit"] });
  const ended = once(serve, "exit");
  try {
    const [line] = await Promise.race([once(readline.createInterface({ input: serve.stdout }), "line"), ended.then(() => [""])]);
    const ready = JSON.parse(line), browser = await chromium.connectOverCDP(ready.cdp);
    const page = await browser.contexts()[0].newPage(), cdp = await page.context().newCDPSession(page);
    await page.setViewportSize({ width: 360, height: 640 });
    for (const touchEmu of [false, true]) {
      await page.goto(ready.shellUrl + "&m=light#r11c11-f28");
      await page.waitForFunction(() => (window.__frameEmulator?.diag()?.marks ?? []).some((m) => m.ev === "ready"), null, { timeout: 15000 });
      const f = page.frames().find((x) => x.url().startsWith(ready.contentOrigin + "/_f/"));
      await f.waitForFunction(() => window.__qa?.ready === true, null, { timeout: 15000 });
      if (touchEmu) { await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }); await (await page.context().newCDPSession(f)).send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }); }
      await f.evaluate(() => { window.__ev = []; for (const t of ["pointerdown", "pointerup", "pointercancel", "touchstart", "touchend", "mousedown", "mouseup", "click"]) document.addEventListener(t, (e) => window.__ev.push(t + (e.pointerType !== undefined ? ":" + e.pointerType + (e.isPrimary ? ":P" : ":nP") : "") + (t === "click" ? ":d" + e.detail : "")), { capture: true, passive: true }); });
      const box = await (await f.frameElement()).boundingBox();
      const k = await f.evaluate(() => { const r = document.querySelector('#kbd [data-k="Q"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: k[0] + box.x, y: k[1] + box.y, id: 1 }] }); await sleep(25);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(400);
      const touchEv = await f.evaluate(() => window.__ev.splice(0));
      await f.locator('#kbd [data-k="W"]').click(); await sleep(300);
      const mouseEv = await f.evaluate(() => window.__ev.splice(0));
      const st = await f.evaluate(() => ({ typed: window.__qa.typed.join(" "), coarse: matchMedia("(pointer: coarse)").matches, maxTouchPoints: navigator.maxTouchPoints }));
      console.log(JSON.stringify({ touchEmulation: touchEmu, cdpTouchTap: touchEv, playwrightClick: mouseEv, ...st }));
    }
  } catch (e) { console.log("failed", String(e.stack || e).slice(0, 800)); }
  finally { serve.kill("SIGTERM"); await Promise.race([ended, new Promise((r) => setTimeout(r, 10000))]); }
  process.exit(0);
})();
