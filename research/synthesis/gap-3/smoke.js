// gap-3 smoke run: frame geometry per tier and visit (owner; anon first visit; anon later visits). Run from a heredoc (emulator-qa §1).
const STEP1 = { command: "/usr/local/bin/frame-emulator", shellDir: "/opt/frame-emulator/cache/shell/from-fad1c211dce9b5a8/faf5880affd755240d36d803a9680aae89fdb254", runtimeDir: "/opt/frame-emulator/cache/runtime-checked-8c27e07157be02c7", workDir: "/opt/frame-emulator/run", playwright: "/opt/node-tools/node_modules/playwright-core" };
const SOURCE = "/home/user/puzzle/probes/keyboard", PORT = 5921, CONTENT_PORT = 5922;
const { spawn } = require("node:child_process"), { once } = require("node:events");
const fs = require("node:fs"), path = require("node:path"), readline = require("node:readline");
process.env.NO_PROXY ??= "127.0.0.1,localhost"; delete process.env.NODE_OPTIONS;
const Module = require("node:module"), lookIn = Module._resolveLookupPaths;
Module._resolveLookupPaths = (...a) => lookIn(...a)?.filter((d) => (d + "/").startsWith(STEP1.playwright + "/")) ?? null;
process.env.WS_NO_BUFFER_UTIL = process.env.WS_NO_UTF_8_VALIDATE = "1";
const { chromium } = require(STEP1.playwright + "/index.js");
const out = fs.mkdtempSync(path.join(STEP1.workDir, "look-"));
async function withServe(viewer, fn) {
  const serve = spawn(STEP1.command, ["serve", SOURCE, "--shell-dir", STEP1.shellDir, "--runtime-dir", STEP1.runtimeDir, "--port", String(PORT), "--content-port", String(CONTENT_PORT), "--viewer", viewer, "--quiet", "--title", "Keyboard probe"], { stdio: ["ignore", "pipe", "inherit"] });
  const ended = once(serve, "exit");
  try {
    const [line] = await Promise.race([once(readline.createInterface({ input: serve.stdout }), "line"), ended.then(() => [""])]);
    if (!line) throw new Error("serve did not start");
    const ready = JSON.parse(line), browser = await chromium.connectOverCDP(ready.cdp);
    const page = await browser.contexts()[0].newPage();
    const load = async (theme, w, h, hash = "") => {
      await page.setViewportSize({ width: w, height: h }); await page.emulateMedia({ colorScheme: theme });
      await page.goto(ready.shellUrl + (ready.shellUrl.includes("?") ? "&" : "?") + "m=" + theme + hash);
      await page.waitForFunction(() => (window.__frameEmulator?.diag()?.marks ?? []).some((m) => m.ev === "ready"), null, { timeout: 15000 });
      const artifact = page.frames().find((f) => f.url().startsWith(ready.contentOrigin + "/_f/"));
      await artifact.waitForFunction(() => window.__qa?.ready === true, null, { timeout: 15000 });
      await page.waitForTimeout(300);
      const box = await (await artifact.frameElement()).boundingBox();
      const qa = await artifact.evaluate(() => ({ frame: [innerWidth, innerHeight], fit: window.__qa.fit, cell: window.__qa.cell, hash: location.hash, dataTheme: document.documentElement.dataset.theme }));
      const banner = await page.evaluate(() => { const t = document.body.innerText; return /user-generated and unverified/i.test(t) ? "banner text present" : "no banner text"; });
      return { artifact, box: [box.x, box.y, box.width, box.height].map(Math.round), qa, banner };
    };
    return await fn({ page, ready, load });
  } finally { serve.kill("SIGTERM"); await Promise.race([ended, new Promise((r) => setTimeout(r, 10000))]); }
}
(async () => {
  const res = [];
  await withServe("owner", async ({ page, load }) => {
    for (const [w, h] of [[360, 640], [390, 844], [1240, 800]]) { const r = await load("light", w, h); res.push({ tier: "owner", w, h, box: r.box, frame: r.qa.frame, banner: r.banner, theme: r.qa.dataTheme }); }
    await page.screenshot({ path: out + "/smoke-owner-1240.png" });
  });
  for (const [w, h] of [[360, 640], [390, 844], [1240, 800]]) await withServe("anon", async ({ page, load }) => {
    const a = await load("light", w, h); res.push({ tier: "anon#1", w, h, box: a.box, frame: a.qa.frame, banner: a.banner });
    await page.screenshot({ path: out + `/smoke-anon1-${w}.png` });
    const b = await load("dark", w, h); res.push({ tier: "anon#2", w, h, box: b.box, frame: b.qa.frame, banner: b.banner, theme: b.qa.dataTheme });
    await page.screenshot({ path: out + `/smoke-anon2-${w}.png` });
    const c = await load("light", w, h, "#r10c8-abc-compact"); res.push({ tier: "anon#3 hash", w, h, box: c.box, frame: c.qa.frame, hash: c.qa.hash, cfgCell: c.qa.cell });
  });
  console.log(out); for (const r of res) console.log(JSON.stringify(r));
  process.exit(0);
})().catch((e) => { console.error(String(e.stack || e).slice(0, 1500)); process.exit(1); });
