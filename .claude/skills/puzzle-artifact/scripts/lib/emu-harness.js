// emu-harness.js: the frame-emulator harness from research/platform/emulator-qa.md §3.7, extended.
// NEVER run this file by its path. emu-qa.mjs prepends `const CFG = {...}; const STEPS = [...];` and pipes the text
// into `node -` with cwd "/" and a clean environment (the artifact-emulator skill's "heredoc only" rule).
// Changes from §3.7: window enlarged before clicks (click dead zone, craft/brightloom.md §6.8); viewer storage cleared and
// frame storage cleared from inside the frame after each run (partitioned storage, probe-runtime.md §6.2 #1);
// checks measured SETTLE_MS after ready (check 35); board-in-view and qa summary in CHECKS; [data-pz-dense] exempt from
// the 44 px rule (check 37); per-step viewport height (click steps at 640, remix-architecture.md F11); --reduced-motion
// applied again once the artifact frame exists (it did not reach the frame before, core 0.2.0 tour).
const { spawn } = require("node:child_process"), { once } = require("node:events");
const fs = require("node:fs"), path = require("node:path"), readline = require("node:readline"), crypto = require("node:crypto");
process.env.NO_PROXY ??= "127.0.0.1,localhost"; delete process.env.NODE_OPTIONS;
const STEP1 = CFG.step1;
const Module = require("node:module"), lookIn = Module._resolveLookupPaths; // load modules only from the checked Playwright
Module._resolveLookupPaths = (...a) => lookIn(...a)?.filter((d) => (d + "/").startsWith(STEP1.playwright + "/")) ?? null;
process.env.WS_NO_BUFFER_UTIL = process.env.WS_NO_UTF_8_VALIDATE = "1";
const { chromium } = require(STEP1.playwright + "/index.js");
const out = fs.mkdtempSync(path.join(STEP1.workDir, "look-"));
const bare = (t) => String(t).replace(/\?[^\s:)"]*/g, ""), cut = (t, n) => Array.from(String(t)).slice(0, n).join("");
const MODES = { light: { m: "light", system: "light" }, dark: { m: "dark", system: "dark" }, unset: { m: null, system: "dark" }, "unset-light": { m: null, system: "light" } };
const READY = () => window.__qa?.ready === true || document.documentElement.dataset.ready === "1";
const STATE = () => { const q = window.__qa || null; return { qa: q && { ready: q.ready, state: q.state, puzzleId: q.puzzleId, moves: q.moves, errors: q.errors, warnings: q.warnings, caps: q.caps, version: q.version, resizes: q.resizes }, data: { ...document.documentElement.dataset } }; };
const COLLECT = () => {
  if (window.__qaErrors) return;
  const list = (window.__qaErrors = []), push = (s) => list.length < 50 && list.push(String(s).slice(0, 300));
  addEventListener("error", (e) => { const t = e.target; if (t && t !== window && (t.src || t.href)) push(`resource failed: <${t.tagName.toLowerCase()}> ${String(t.src || t.href).split("?")[0]}`); else push(`uncaught: ${e.message} @${String(e.filename || "").split("?")[0]}:${e.lineno}`); }, true);
  addEventListener("unhandledrejection", (e) => push(`unhandled rejection: ${(e.reason && e.reason.message) || e.reason}`));
  document.addEventListener("securitypolicyviolation", (e) => push(`csp blocked: ${e.effectiveDirective} ${e.blockedURI}`));
  const ce = console.error.bind(console); console.error = (...a) => { push("console.error: " + a.map((x) => (x && x.message) || String(x)).join(" ")); ce(...a); };
};
const CHECKS = () => {
  const de = document.documentElement, vw = de.clientWidth, vh = innerHeight;
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== "hidden"; };
  const nm = (el) => el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.classList.length ? "." + [...el.classList].slice(0, 2).join(".") : "") + (el.getAttribute("role") ? `[role=${el.getAttribute("role")}]` : "");
  const contained = (el) => { for (let p = el.parentElement; p && p !== document.body && p !== de; p = p.parentElement) if (getComputedStyle(p).overflowX !== "visible") return true; return false; };
  const wide = [];
  for (const el of document.body.querySelectorAll("*")) { if (wide.length >= 8) break; const r = el.getBoundingClientRect(); if ((r.right > vw + 1 || r.left < -1) && vis(el) && !contained(el)) wide.push({ el: nm(el), left: Math.round(r.left), right: Math.round(r.right) }); }
  const SEL = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=gridcell],[role=checkbox],[role=radio],[role=switch],[role=tab],[role=option],[role=menuitem],[role=slider],[tabindex]:not([tabindex="-1"])';
  const small = []; let targets = 0, dense = 0;
  for (const el of document.querySelectorAll(SEL)) {
    if (!vis(el)) continue; targets++;
    if (el.closest("[data-pz-dense]")) { dense++; continue; }
    const r = el.getBoundingClientRect();
    if (r.width < 43.5 || r.height < 43.5) small.push({ el: nm(el), w: +r.width.toFixed(1), h: +r.height.toFixed(1), text: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 24) });
  }
  // priority, not document order: the stage is an ancestor and can hold more than the board (a logbook of line grids)
  const b = document.querySelector('[data-pz-board]') || document.querySelector('[role=grid]') || document.querySelector('.pz-stage');
  const br = b && b.getBoundingClientRect();
  return { frame: [innerWidth, innerHeight], docHeight: de.scrollHeight, hScroll: de.scrollWidth > vw + 1 || document.body.scrollWidth > vw + 1, scrollWidth: de.scrollWidth, clientWidth: vw, wide,
    targets, dense, smallTargets: small.length, small: small.slice(0, 10),
    board: br ? { el: nm(b), top: Math.round(br.top), bottom: Math.round(br.bottom), inView: br.top >= -1 && br.bottom <= vh + 1 && br.height > 20 } : null,
    theme: { dataTheme: de.getAttribute("data-theme"), prefersDark: matchMedia("(prefers-color-scheme: dark)").matches, colorScheme: getComputedStyle(de).colorScheme, bodyBg: getComputedStyle(document.body).backgroundColor },
    media: { coarse: matchMedia("(pointer: coarse)").matches, reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches } };
};
const CLEAR_IN_FRAME = async () => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} try { for (const d of (await indexedDB.databases?.()) || []) indexedDB.deleteDatabase(d.name); } catch (e) {} return true; };
(async () => {
  const report = { source: CFG.source, out, runs: [], steps: [], timing: {} }, T0 = Date.now();
  for (const viewer of CFG.viewers) {
    const tServe = Date.now();
    const serve = spawn(STEP1.command, ["serve", path.resolve(CFG.source), "--shell-dir", STEP1.shellDir, "--runtime-dir", STEP1.runtimeDir,
      "--port", String(CFG.port), "--content-port", String(CFG.contentPort), "--viewer", viewer, "--quiet", ...CFG.serveFlags], { stdio: ["ignore", "pipe", "inherit"] });
    const ended = once(serve, "exit");
    try {
      const [line] = await Promise.race([once(readline.createInterface({ input: serve.stdout }), "line"), ended.then(() => [""])]);
      if (!line) throw new Error("serve did not start: its reason is in the lines above (a port in use names the port)");
      const ready = JSON.parse(line);
      report.timing["serve-" + viewer] = Date.now() - tServe;
      const browser = await chromium.connectOverCDP(ready.cdp);
      const page = await browser.contexts()[0].newPage(), cdp = await page.context().newCDPSession(page);
      try { const { windowId } = await cdp.send("Browser.getWindowForTarget"); await cdp.send("Browser.setWindowBounds", { windowId, bounds: { width: 1400, height: 1100 } }); } catch (e) { report.timing.windowBounds = "not set: " + cut(e.message, 80); }
      await page.addInitScript(COLLECT);
      let bucket = {};
      const where = (s) => (s.includes(ready.contentOrigin) ? "frameLog" : s.includes(ready.shellOrigin) ? "viewer" : "other");
      const add = (kind, text, url) => { const u = bare(url || ""), k = /ERR_TUNNEL_CONNECTION_FAILED|ERR_NAME_NOT_RESOLVED|ERR_CONNECTION/.test(text) && !u.startsWith(ready.contentOrigin) ? "egress" : where(u || text), msg = cut(`${kind}: ${bare(text)} [${u}]`, 400); bucket[k] ??= []; if (bucket[k].length < 20 && !bucket[k].includes(msg)) bucket[k].push(msg); };
      page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Unrecognized Content-Security-Policy directive") && add("console", m.text(), m.location().url));
      page.on("pageerror", (e) => add("uncaught", e.stack || String(e), ""));
      const load = async (theme, width, run, height = CFG.height) => {
        const t = Date.now(), mode = MODES[theme];
        try { await cdp.send("Storage.clearDataForOrigin", { origin: ready.shellOrigin, storageTypes: "local_storage" }); } catch (e) {} // viewer storage: every anon load is a first visit (banner)
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ colorScheme: mode.system, reducedMotion: CFG.reducedMotion ? "reduce" : "no-preference" });
        await page.goto(ready.shellUrl + (mode.m ? (ready.shellUrl.includes("?") ? "&" : "?") + "m=" + mode.m : ""));
        try { await page.waitForFunction(() => (window.__frameEmulator?.diag()?.marks ?? []).some((m) => m.ev === "ready"), null, { timeout: 15000 }); run.viewerReadyMs = Date.now() - t; } catch { run.viewerReadyMs = "timeout"; }
        try { await page.waitForFunction(() => !document.getElementById("loading"), null, { timeout: 1500 }); } catch {}
        const artifact = page.frames().find((f) => f.url().startsWith(ready.contentOrigin + "/_f/"));
        if (!artifact) return null;
        // the cross-origin artifact frame is made after the emulateMedia above and misses reduced motion (forced colours and
        // the colour scheme reach it): apply it again now. The page's first paint ran without it; play from here on is reduced.
        if (CFG.reducedMotion) await page.emulateMedia({ colorScheme: mode.system, reducedMotion: "reduce" });
        if (width < CFG.touchBelow) {
          // phone widths: touch, and overlay scrollbars as on a phone (a desktop classic scrollbar takes 15 px of a 320 frame
          // and shrinks every cell below 44 px, a harness artefact; Marrowby round 3)
          let s; try { s = await page.context().newCDPSession(artifact); await s.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }); } catch (e) { run.touch = "off: " + cut(e.message, 100); }
          try { if (s) { await s.send("Emulation.setScrollbarsHidden", { hidden: true }); run.scrollbars = "hidden (phone overlay)"; } } catch (e) { run.scrollbars = "classic: " + cut(e.message, 100); }
        }
        try { await artifact.waitForFunction(READY, null, { timeout: CFG.readyTimeout }); run.pageReadyMs = Date.now() - t; } catch { run.pageReadyMs = "timeout"; }
        await page.waitForTimeout(CFG.settleMs);
        return artifact;
      };
      const pageErrors = async (artifact) => { try { return await artifact.evaluate(() => window.__qaErrors ?? ["(collector missing)"]); } catch { return ["(frame gone)"]; } };
      for (const theme of CFG.themes) for (const width of CFG.widths) {
        const run = { viewer, theme, width, log: (bucket = {}) }, t = Date.now();
        const artifact = await load(theme, width, run);
        if (!artifact) { run.note = "artifact frame not found"; report.runs.push(run); continue; }
        run.shot = `${out}/${CFG.label}-${viewer}-${theme}-${width}.png`;
        await page.screenshot({ path: run.shot });
        run.checks = await artifact.evaluate(CHECKS);
        run.pageErrors = await pageErrors(artifact);
        try { run.state = cut(JSON.stringify(await artifact.evaluate(STATE)), CFG.stateMax); } catch (e) { run.state = "unreadable: " + cut(e.message, 200); }
        run.marks = await page.evaluate(() => (window.__frameEmulator?.diag()?.marks ?? []).map((m) => m.ev));
        if (CFG.cleanStorage) { try { await artifact.evaluate(CLEAR_IN_FRAME); } catch (e) {} }
        run.totalMs = Date.now() - t;
        report.runs.push(run);
      }
      if (STEPS.length && CFG.stepsFor.viewers.includes(viewer)) {
        const sr = { viewer, theme: CFG.stepsFor.theme, width: CFG.stepsFor.width, height: CFG.stepsFor.height, results: [], log: (bucket = {}) }, t = Date.now();
        const artifact = await load(CFG.stepsFor.theme, CFG.stepsFor.width, sr, CFG.stepsFor.height);
        if (!artifact) sr.results.push({ step: -1, failed: "artifact frame not found" });
        else {
          await page.setViewportSize({ width: CFG.stepsFor.width + 1, height: CFG.stepsFor.height }); await page.waitForTimeout(100);
          await page.setViewportSize({ width: CFG.stepsFor.width, height: CFG.stepsFor.height }); await page.waitForTimeout(150); // the 1 px nudge (craft/deep-time.md)
          for (const [i, s] of STEPS.entries()) {
            const ts = Date.now();
            try {
              let v;
              if (s.click) await artifact.locator(s.click).first().click({ timeout: 5000 });
              else if (s.press) await page.keyboard.press(s.press);
              else if (s.type) await page.keyboard.type(s.type);
              else if (s.wait) await page.waitForTimeout(s.wait);
              else if (s.waitFor) await artifact.waitForFunction(s.waitFor, null, { timeout: s.timeout ?? 10000 });
              else if (s.consent) await page.getByRole("button", { name: s.consent === "allow" ? /^Allow/ : /^Don.t allow/ }).first().click({ timeout: 5000 });
              else if (s.eval) v = await artifact.evaluate(s.eval);
              else if (s.check) v = await artifact.evaluate(CHECKS);
              else if (s.js) v = await s.js({ page, artifact, browser, ready, cdp });
              else if (s.shot) { await page.waitForTimeout(250); v = `${out}/${CFG.label}-${viewer}-step-${s.shot}.png`; await page.screenshot({ path: v }); }
              if (s.expect && !s.expect(v)) throw new Error(`expectation failed for "${s.as || "step " + i}": got ${cut(JSON.stringify(v), 200)}`);
              sr.results.push({ step: i, ms: Date.now() - ts, ...(v === undefined ? {} : { [s.as || "value"]: v }) });
            } catch (e) { sr.results.push({ step: i, as: s.as, failed: cut(bare(e.message), 300) }); break; }
          }
        }
        sr.pageErrors = artifact ? await pageErrors(artifact) : [];
        try { sr.state = cut(JSON.stringify(await artifact.evaluate(STATE)), CFG.stateMax); } catch { sr.state = "frame gone (a step navigated)"; }
        sr.totalMs = Date.now() - t;
        report.steps.push(sr);
      }
    } catch (e) { report.runs.push({ viewer, failed: cut(bare(e.stack || e), 1500) }); }
    finally { serve.kill("SIGTERM"); await Promise.race([ended, new Promise((r) => setTimeout(r, 10000))]); }
  }
  report.timing.totalMs = Date.now() - T0;
  const ok = report.runs.filter((r) => r.checks), at = (r) => `${r.viewer}/${r.theme}/${r.width}`;
  report.verdict = { runs: report.runs.length, failedRuns: report.runs.filter((r) => r.failed || r.note).map((r) => r.failed ? r.viewer + ": " + cut(r.failed, 200) : at(r)),
    pageReadyTimeouts: ok.filter((r) => r.pageReadyMs === "timeout").map(at),
    pageErrors: [...new Set(ok.flatMap((r) => r.pageErrors))].slice(0, 12),
    hScroll: ok.filter((r) => r.checks.hScroll || r.checks.wide.length).map(at),
    smallTargets: ok.filter((r) => r.checks.smallTargets).map((r) => `${at(r)}: ${r.checks.smallTargets}`),
    stepPageErrors: [...new Set(report.steps.flatMap((s) => s.pageErrors ?? []))].slice(0, 12), stepFailures: report.steps.flatMap((s) => s.results.filter((x) => x.failed)) };
  fs.writeFileSync(out + "/report.json", JSON.stringify(report, null, 1));
  console.log(JSON.stringify({ out, report: out + "/report.json", timing: report.timing }));
  process.exit(0);
})();
