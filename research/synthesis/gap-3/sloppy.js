// gap-3: "sloppy" taps (the finger slides 4/10/20/40 px before lifting) on keys with touch-action manipulation (default) vs auto (#ta).
// Records the in-frame event stream: does pointercancel fire, does a click still arrive (a click-commit keyboard would need it), and
// does the commit-on-pointerdown keyboard type exactly one letter? Heredoc run; ports 5921/5922.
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
    for (const hash of ["#r11c11-f28", "#r11c11-f28-ta"]) {
      await page.goto(ready.shellUrl + "&m=light" + hash);
      await page.waitForFunction(() => (window.__frameEmulator?.diag()?.marks ?? []).some((m) => m.ev === "ready"), null, { timeout: 15000 });
      const f = page.frames().find((x) => x.url().startsWith(ready.contentOrigin + "/_f/"));
      await f.waitForFunction(() => window.__qa?.ready === true, null, { timeout: 15000 });
      await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }); await (await page.context().newCDPSession(f)).send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
      await f.evaluate(() => { window.__ev = []; for (const t of ["pointerdown", "pointercancel", "pointerup", "click"]) document.addEventListener(t, () => window.__ev.push(t), { capture: true, passive: true }); });
      const box = await (await f.frameElement()).boundingBox();
      const keys = await f.evaluate(() => { const o = {}; document.querySelectorAll("#kbd .k").forEach((k) => { const r = k.getBoundingClientRect(); o[k.dataset.k] = [r.left + r.width / 2, r.top + r.height / 2]; }); return o; });
      const res = [];
      for (const [dx, dy, key] of [[0, 4, "G"], [0, 10, "H"], [0, 20, "J"], [0, 40, "K"], [10, 0, "F"], [20, 0, "D"]]) {
        await f.evaluate(() => { window.__ev = []; window.__kb.reset(); });
        const [x, y] = [keys[key][0] + box.x, keys[key][1] + box.y];
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1 }] }); await sleep(30);
        for (let s = 1; s <= 4; s++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + (dx * s) / 4, y: y + (dy * s) / 4, id: 1 }] }); await sleep(16); }
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(350);
        res.push(await f.evaluate(([d, k]) => ({ slide: d, key: k, events: window.__ev.join(","), typed: window.__qa.typed.join(" ") }), [dx ? dx + "px x" : dy + "px y", key]));
      }
      console.log(hash, JSON.stringify(res));
    }
  } catch (e) { console.log("failed", String(e.stack || e).slice(0, 800)); }
  finally { serve.kill("SIGTERM"); await Promise.race([ended, new Promise((r) => setTimeout(r, 10000))]); }
  process.exit(0);
})();
