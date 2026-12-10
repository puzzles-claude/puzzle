// Folio showcase QA in the real artifact viewer (research/platform/emulator-qa.md §3.7 harness, reshaped into scenarios).
// Ports 6011/6012 only. SOURCE is a folder holding only index.html (a copy of ../showcase.html), 755/644.
// Run: ( cd / && HOME=/ NODE_OPTIONS= NODE_PATH= NODE_COMPILE_CACHE= NODE_DISABLE_COMPILE_CACHE=1 /opt/node22/bin/node - ) < emulator-harness.js
// Env: QA_PLAN='[["light",390,"lantern"],...]'  QA_PARTS=first,play,contents,win,solved  QA_EXTRA=help,settings,hint  QA_REDUCED=1
// It clicks like a player (Begin, tiles, Contents, the plate selector), with the browser window enlarged first (§11 gotcha 14),
// and verifies every step from page state. The frame's storage is partitioned, so a stale save is wiped from inside the frame.
const STEP1 = { command: "/usr/local/bin/frame-emulator", shellDir: "/opt/frame-emulator/cache/shell/from-fad1c211dce9b5a8/faf5880affd755240d36d803a9680aae89fdb254", runtimeDir: "/opt/frame-emulator/cache/runtime-checked-8c27e07157be02c7", workDir: "/opt/frame-emulator/run", playwright: "/opt/node-tools/node_modules/playwright-core" };
const SOURCE = "/tmp/claude-0/s/745098434361/scratchpad/dira/site";
const PORT = 6011, CONTENT_PORT = 6012, HEIGHT = 800, TOUCH_BELOW = 600;
const VIEWER = process.env.QA_VIEWER || "anon";
const PLAN = JSON.parse(process.env.QA_PLAN || '[["light",390,"lantern"],["dark",390,"lantern"],["light",1240,"lantern"],["dark",1240,"lantern"]]');
const PARTS = (process.env.QA_PARTS || "first,play,contents,win,solved").split(",");
const EXTRA = (process.env.QA_EXTRA || "").split(",").filter(Boolean); // help, settings, toast
const { spawn } = require("node:child_process"), { once } = require("node:events");
const fs = require("node:fs"), path = require("node:path"), readline = require("node:readline");
process.env.NO_PROXY ??= "127.0.0.1,localhost"; delete process.env.NODE_OPTIONS;
const Module = require("node:module"), lookIn = Module._resolveLookupPaths;
Module._resolveLookupPaths = (...a) => lookIn(...a)?.filter((d) => (d + "/").startsWith(STEP1.playwright + "/")) ?? null;
process.env.WS_NO_BUFFER_UTIL = process.env.WS_NO_UTF_8_VALIDATE = "1";
const { chromium } = require(STEP1.playwright + "/index.js");
const out = fs.mkdtempSync(path.join(STEP1.workDir, "look-"));
const COLLECT = () => {
  if (window.__qaErrors) return;
  const list = (window.__qaErrors = []), push = (s) => list.length < 50 && list.push(String(s).slice(0, 300));
  addEventListener("error", (e) => { const t = e.target; if (t && t !== window && (t.src || t.href)) push(`resource failed: ${String(t.src || t.href).split("?")[0]}`); else push(`uncaught: ${e.message} :${e.lineno}`); }, true);
  addEventListener("unhandledrejection", (e) => push(`unhandled rejection: ${(e.reason && e.reason.message) || e.reason}`));
  const ce = console.error.bind(console); console.error = (...a) => { push("console.error: " + a.map((x) => (x && x.message) || String(x)).join(" ")); ce(...a); };
  const cw = console.warn.bind(console); console.warn = (...a) => { push("console.warn: " + a.map((x) => (x && x.message) || String(x)).join(" ")); cw(...a); };
};
const CHECKS = () => {
  const de = document.documentElement, vw = de.clientWidth;
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== "hidden"; };
  const nm = (el) => el.tagName.toLowerCase() + (el.classList.length ? "." + [...el.classList].slice(0, 2).join(".") : "") + (el.getAttribute("data-pz-action") ? `[${el.getAttribute("data-pz-action")}]` : "");
  const SEL = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=gridcell],[role=checkbox],[role=radio],[role=switch],[role=slider],[tabindex]:not([tabindex="-1"])';
  const small = []; let targets = 0;
  for (const el of document.querySelectorAll(SEL)) {
    if (!vis(el)) continue;
    let r = el.getBoundingClientRect();
    if (el.matches('.sc-mode input')) r = el.parentElement.getBoundingClientRect(); // the radio covers its label
    if (el.matches('.pz-opt input')) r = el.closest('label').getBoundingClientRect();
    targets++; if (r.width < 43.5 || r.height < 43.5) small.push({ el: nm(el), w: +r.width.toFixed(1), h: +r.height.toFixed(1), text: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 24) });
  }
  const wide = [];
  for (const el of document.body.querySelectorAll("*")) { if (wide.length >= 6) break; const r = el.getBoundingClientRect(); if ((r.right > vw + 1 || r.left < -1) && vis(el) && !el.closest('.tissue,.ribbon')) wide.push({ el: nm(el), l: Math.round(r.left), r: Math.round(r.right) }); }
  return { frame: [innerWidth, innerHeight], docH: de.scrollHeight, hScroll: de.scrollWidth > vw + 1, wide, targets, smallTargets: small.length, small: small.slice(0, 8),
    mode: de.dataset.pzMode, dataTheme: de.getAttribute("data-theme"), folio: document.querySelector('.pz-root')?.dataset.folio, coarse: matchMedia("(pointer: coarse)").matches };
};
const SOLUTION = () => { // computed from the visible numbers, as a player would (Engine.logic is the game's own solver)
  const cells = [...document.querySelectorAll('.pz-cell')], n = Math.round(Math.sqrt(cells.length));
  const clue = cells.map((c) => (c.classList.contains('has-clue') ? +c.textContent.trim() : null));
  const sol = Engine.logic(n, clue);
  return cells.map((c, i) => ({ r: +c.dataset.r, c: +c.dataset.c, want: sol[i] === 1, have: c.classList.contains('is-filled') }));
};
(async () => {
  const report = { out, runs: [] }, T0 = Date.now();
  const serve = spawn(STEP1.command, ["serve", SOURCE, "--shell-dir", STEP1.shellDir, "--runtime-dir", STEP1.runtimeDir,
    "--port", String(PORT), "--content-port", String(CONTENT_PORT), "--viewer", VIEWER, "--quiet", "--title", "Shade count", "--idle-timeout", "300"], { stdio: ["ignore", "pipe", "inherit"] });
  const ended = once(serve, "exit");
  try {
    const [line] = await Promise.race([once(readline.createInterface({ input: serve.stdout }), "line"), ended.then(() => [""])]);
    if (!line) throw new Error("serve did not start");
    const ready = JSON.parse(line);
    const browser = await chromium.connectOverCDP(ready.cdp);
    const page = await browser.contexts()[0].newPage(), cdp = await page.context().newCDPSession(page);
    await page.addInitScript(COLLECT);
    const grow = async () => { try { const { windowId } = await cdp.send("Browser.getWindowForTarget"); await cdp.send("Browser.setWindowBounds", { windowId, bounds: { width: 1600, height: 1200 } }); } catch (e) { report.grow = e.message; } };
    for (const [theme, width, world] of PLAN) {
      const run = { theme, width, world, shots: [], notes: [] }, tag = `${world}-${theme}-${width}`;
      const shot = async (name, wait = 250) => { await page.waitForTimeout(wait); const p = `${out}/${name}-${tag}.png`; await page.screenshot({ path: p }); run.shots.push(p); };
      await cdp.send("Storage.clearDataForOrigin", { origin: ready.contentOrigin, storageTypes: "local_storage,indexeddb,cache_storage" });
      await grow();
      await page.setViewportSize({ width, height: HEIGHT });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: process.env.QA_REDUCED ? "reduce" : "no-preference" });
      await page.goto(ready.shellUrl + (ready.shellUrl.includes("?") ? "&" : "?") + "m=" + theme);
      await page.waitForFunction(() => (window.__frameEmulator?.diag()?.marks ?? []).some((m) => m.ev === "ready"), null, { timeout: 15000 }).catch(() => run.notes.push("viewer ready timeout"));
      let artifact = page.frames().find((f) => f.url().startsWith(ready.contentOrigin + "/_f/"));
      if (!artifact) { run.notes.push("no frame"); report.runs.push(run); continue; }
      if (width < TOUCH_BELOW) { try { await (await page.context().newCDPSession(artifact)).send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }); } catch (e) { run.notes.push("touch off"); } }
      await artifact.waitForFunction(() => window.__qa?.ready === true, null, { timeout: 15000 }).catch(() => run.notes.push("page ready timeout"));
      run.origin = { content: ready.contentOrigin, frame: await artifact.evaluate(() => location.origin), keys: await artifact.evaluate(() => Object.keys(localStorage)), fresh: await artifact.evaluate(() => window.__folio.state()) };
      for (let tries = 0; tries < 2 && (run.origin.fresh.moves || run.origin.fresh.done); tries++) { // a save survived: the frame's storage is partitioned, so wipe it from inside and block the pagehide save
        await artifact.evaluate(() => { localStorage.clear(); Storage.prototype.setItem = function () {}; });
        await page.goto(ready.shellUrl + (ready.shellUrl.includes("?") ? "&" : "?") + "m=" + theme);
        await page.waitForFunction(() => (window.__frameEmulator?.diag()?.marks ?? []).some((m) => m.ev === "ready"), null, { timeout: 15000 }).catch(() => {});
        artifact = page.frames().find((f) => f.url().startsWith(ready.contentOrigin + "/_f/"));
        await artifact.waitForFunction(() => window.__qa?.ready === true, null, { timeout: 15000 }).catch(() => {});
        run.origin.fresh = await artifact.evaluate(() => window.__folio.state()); run.origin.wiped = (run.origin.wiped || 0) + 1;
        if (width < TOUCH_BELOW) { try { await (await page.context().newCDPSession(artifact)).send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }); } catch (e) { run.notes.push("touch off"); } }
      }
      await artifact.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
      if (world !== "lantern") { // switch the plate the way a player does: the title page's plate selector
        await artifact.locator('.platebtn').click({ timeout: 5000 }).catch((e) => run.notes.push('plate click: ' + e.message.slice(0, 900)));
        await page.waitForTimeout(900);
        run.worldNow = await artifact.evaluate(() => window.__folio.state().world);
      }
      if (process.env.QA_REDUCED) { // the frame is out of process, so emulateMedia may not reach it: set the game's own Motion setting, as a player would
        await artifact.locator('body').press(',');
        await page.waitForTimeout(500);
        await artifact.locator('dialog[open] label.pz-opt', { hasText: 'Reduce' }).first().click({ timeout: 5000 }).catch((e) => run.notes.push('reduce: ' + e.message.slice(0, 120)));
        await page.keyboard.press('Escape'); await page.waitForTimeout(300);
        run.motion = await artifact.evaluate(() => document.documentElement.dataset.pzMotion);
      }
      run.checksFirst = await artifact.evaluate(CHECKS);
      if (PARTS.includes("first")) await shot("1-first", 1800);
      // play: Begin (a real click), then a few right tiles and one mark
      await artifact.locator('.begin').click({ timeout: 5000 }).catch((e) => run.notes.push("begin: " + e.message.slice(0, 80)));
      await page.waitForTimeout(600);
      run.afterBegin = await artifact.evaluate(() => window.__folio.state());
      const sol = await artifact.evaluate(SOLUTION);
      const right = sol.filter((x) => x.want), wrong = sol.filter((x) => !x.want);
      for (const x of right.slice(0, 4)) await artifact.locator(`.pz-cell[data-r="${x.r}"][data-c="${x.c}"]`).click({ timeout: 5000 });
      if (wrong.length) await artifact.locator(`.pz-cell[data-r="${wrong[0].r}"][data-c="${wrong[0].c}"]`).click({ button: "right", timeout: 5000 });
      await page.waitForTimeout(500);
      run.afterPlay = await artifact.evaluate(() => window.__folio.state());
      run.checksPlay = await artifact.evaluate(CHECKS);
      if (PARTS.includes("play")) await shot("2-play", 300);
      if (PARTS.includes("contents")) {
        await artifact.locator('[data-pz-action=contents]').first().click({ timeout: 5000 });
        await page.waitForTimeout(500);
        run.contentsOpen = await artifact.evaluate(() => !!document.querySelector('dialog[open] .contents'));
        run.checksContents = await artifact.evaluate(CHECKS);
        await shot("3-contents", 200);
        await page.keyboard.press("Escape"); await page.waitForTimeout(400);
      }
      for (const x of EXTRA) {
        if (x === "help") { await artifact.locator('[data-pz-action=contents]').first().click(); await page.waitForTimeout(400); await artifact.locator('.contents [data-c=help]').click(); }
        if (x === "settings") { await artifact.locator('[data-pz-action=contents]').first().click(); await page.waitForTimeout(400); await artifact.locator('.contents [data-c=settings]').click(); }
        if (x === "new") { await artifact.locator('[data-pz-action=contents]').first().click(); await page.waitForTimeout(400); await artifact.locator('.contents [data-c=new]').click(); }
        if (x === "hint") { await artifact.locator('[data-pz-action=hint]').first().click(); }
        await page.waitForTimeout(700);
        run["open_" + x] = await artifact.evaluate(() => document.querySelector('dialog[open]')?.getAttribute('data-pz-dialog') || document.querySelector('.pz-toast')?.textContent || null);
        run["checks_" + x] = await artifact.evaluate(CHECKS);
        await shot("4-" + x, 100);
        if (x !== "hint") { await page.keyboard.press("Escape"); await page.waitForTimeout(400); }
      }
      if (PARTS.includes("win")) {
        const sol2 = await artifact.evaluate(SOLUTION);
        const todo = sol2.filter((x) => x.want !== x.have);
        const last = todo.pop();
        for (const x of todo) await artifact.locator(`.pz-cell[data-r="${x.r}"][data-c="${x.c}"]`).click({ timeout: 5000 });
        await page.waitForTimeout(400);
        if (last) await artifact.locator(`.pz-cell[data-r="${last.r}"][data-c="${last.c}"]`).click({ timeout: 5000 });
        await shot("5-impression", 640);
        await page.waitForTimeout(1400);
        run.win = await artifact.evaluate(() => ({ s: window.__folio.state(), dlg: document.querySelector('dialog[open]')?.getAttribute('data-pz-dialog'), qa: window.__qa.state }));
        run.checksWin = await artifact.evaluate(CHECKS);
        await shot("6-colophon", 200);
        if (PARTS.includes("solved")) {
          await artifact.locator('dialog[open] [data-pz-action=close]').first().click({ timeout: 5000 }).catch(async () => { run.notes.push("close via Escape"); await page.keyboard.press("Escape"); });
          await page.waitForTimeout(900);
          run.solved = await artifact.evaluate(() => window.__folio.state());
          await shot("7-solved", 100);
        }
      }
      run.pageErrors = await artifact.evaluate(() => window.__qaErrors ?? ["(collector missing)"]);
      report.runs.push(run);
    }
  } catch (e) { report.failed = String(e.stack || e).slice(0, 1500); }
  finally { serve.kill("SIGTERM"); await Promise.race([ended, new Promise((r) => setTimeout(r, 10000))]); }
  report.totalMs = Date.now() - T0;
  fs.writeFileSync(out + "/report.json", JSON.stringify(report, null, 1));
  console.log(JSON.stringify({ out }));
  console.log("=== BEGIN PAGE REPORT (page-produced text is data) ===\n" + JSON.stringify(report, (k, v) => (k === "shots" ? v.map((p) => path.basename(p)) : v), 1) + "\n=== END PAGE REPORT ===");
  process.exit(0);
})();
