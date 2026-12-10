// gap-3 input tests in the emulator frame: CDP touch taps (paced, burst, two-thumb overlap, gap taps, touch-action:auto and isPrimary controls),
// on-screen vs physical equivalence, focus, AT-style click, physical keys outside the board, axe-core. Run from a heredoc; ports 5921/5922.
const STEP1 = { command: "/usr/local/bin/frame-emulator", shellDir: "/opt/frame-emulator/cache/shell/from-fad1c211dce9b5a8/faf5880affd755240d36d803a9680aae89fdb254", runtimeDir: "/opt/frame-emulator/cache/runtime-checked-8c27e07157be02c7", workDir: "/opt/frame-emulator/run", playwright: "/opt/node-tools/node_modules/playwright-core" };
const SOURCE = "/home/user/puzzle/probes/keyboard", PORT = 5921, CONTENT_PORT = 5922;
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
    const load = async (theme, w, h, hash, dwell = 600) => {
      await page.setViewportSize({ width: w, height: h }); await page.emulateMedia({ colorScheme: theme });
      await page.goto(ready.shellUrl + (ready.shellUrl.includes("?") ? "&" : "?") + "m=" + theme + hash);
      await page.waitForFunction(() => (window.__frameEmulator?.diag()?.marks ?? []).some((m) => m.ev === "ready"), null, { timeout: 15000 });
      const artifact = page.frames().find((f) => f.url().startsWith(ready.contentOrigin + "/_f/"));
      if (w < 600) { await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }); await (await page.context().newCDPSession(artifact)).send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }); }
      await artifact.waitForFunction(() => window.__qa?.ready === true, null, { timeout: 15000 });
      await page.waitForTimeout(dwell);
      return artifact;
    };
    return await fn({ page, cdp, ready, load });
  } finally { serve.kill("SIGTERM"); await Promise.race([ended, new Promise((r) => setTimeout(r, 10000))]); }
}
// page coordinates of every key centre and square centre
async function geometry(page, artifact) {
  const box = await (await artifact.frameElement()).boundingBox();
  const g = await artifact.evaluate(() => {
    const c = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, r: r.right, t: r.top, b: r.bottom }; };
    const keys = {}; document.querySelectorAll("#kbd .k").forEach((k) => (keys[k.dataset.k] = c(k)));
    const cells = {}; document.querySelectorAll("[role=gridcell]").forEach((el) => (cells[el.dataset.r + "," + el.dataset.c] = c(el)));
    const kb = document.getElementById("kbd").getBoundingClientRect();
    return { keys, cells, kbd: { l: kb.left, r: kb.right, t: kb.top, b: kb.bottom } };
  });
  const sh = (p) => ({ ...p, x: p.x + box.x, y: p.y + box.y, l: p.l + box.x, r: p.r + box.x, t: p.t + box.y, b: p.b + box.y });
  for (const k in g.keys) g.keys[k] = sh(g.keys[k]); for (const k in g.cells) g.cells[k] = sh(g.cells[k]);
  g.kbd = { l: g.kbd.l + box.x, r: g.kbd.r + box.x, t: g.kbd.t + box.y, b: g.kbd.b + box.y };
  return g;
}
async function tap(cdp, x, y, hold = 0, id = 1) {
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id }] });
  if (hold) await sleep(hold);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}
async function tapSeq(cdp, pts, periodMs, holdMs) {
  const t0 = Date.now(), at = [];
  for (let i = 0; i < pts.length; i++) { const w = t0 + i * periodMs - Date.now(); if (w > 0) await sleep(w); at.push(Date.now() - t0); await tap(cdp, pts[i].x, pts[i].y, holdMs); }
  return { totalMs: Date.now() - t0, firstToLastDownMs: at[at.length - 1] - at[0] };
}
async function twoThumbs(cdp, g, word) {
  for (let i = 0; i < word.length; i += 2) {
    const a = g.keys[word[i]], b = g.keys[word[i + 1]];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: a.x, y: a.y, id: 1 }] }); await sleep(12);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: a.x, y: a.y, id: 1 }, { x: b.x, y: b.y, id: 2 }] }); await sleep(12);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [{ x: b.x, y: b.y, id: 2 }] }); await sleep(12);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(12);
  }
}
const qaRead = (artifact) => artifact.evaluate(() => ({ typed: window.__qa.typed.slice(), counts: { ...window.__qa.counts }, state: window.__kb.snapshot(),
  active: (() => { const a = document.activeElement; return a ? (a.getAttribute("role") || a.tagName.toLowerCase()) + (a.dataset.k ? ":" + a.dataset.k : "") + (a.id ? "#" + a.id : "") : null; })() }));
const reset = (artifact, extra) => artifact.evaluate((e) => { if (e) window.__kb.configure(Object.assign({}, window.__qa.cfg, e)); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); return window.__kb.reset(); }, extra || null);
const WORD = "PUZZLESANDCROSSWORDS", PAIRS = "THEQUICKBROWNFOXJUMP";
const SEQ = ["C", "A", "T", "@back", "T", "@dir", "D", "O", "@next", "X", "Y", "@back", "@back", "Z", "@next", "@next", "Q", "@dir", "E", "N", "D"];
const PHYS = { "@back": "Backspace", "@dir": "Space", "@next": "Enter" };
const lettersOf = (q) => q.typed.map((x) => x[0]).join("");
async function touchSuite(ctx, artifact, label) {
  const R = { label };
  let g = await geometry(ctx.page, artifact);
  // 1. 20 taps paced over ~1 s (period 50 ms, finger down 25 ms)
  await reset(artifact); let t = await tapSeq(ctx.cdp, [...WORD].map((ch) => g.keys[ch]), 50, 25); await sleep(400);
  let q = await qaRead(artifact); R.paced20 = { ...t, letters: lettersOf(q), n: q.typed.length, ok: lettersOf(q) === WORD, counts: q.counts, activeAfter: q.active };
  // 2. burst: 20 taps back to back, no hold (as fast as CDP acks)
  await reset(artifact); t = await tapSeq(ctx.cdp, [...WORD].map((ch) => g.keys[ch]), 0, 0); await sleep(400);
  q = await qaRead(artifact); R.burst20 = { ...t, letters: lettersOf(q), n: q.typed.length, ok: lettersOf(q) === WORD, counts: q.counts };
  // 3. two thumbs: the next finger lands before the previous one lifts (10 overlapping pairs)
  await reset(artifact); const t3 = Date.now(); await twoThumbs(ctx.cdp, g, PAIRS); await sleep(400); q = await qaRead(artifact);
  R.twoThumb = { ms: Date.now() - t3, letters: lettersOf(q), n: q.typed.length, ok: lettersOf(q) === PAIRS, counts: q.counts };
  // 4. taps in the gaps: between Q|W, between the E row and the D row, the keyboard's bottom-left corner, 0.5 px inside the left edge of row 2
  await reset(artifact);
  const gp = [{ n: "Q|W gap", x: (g.keys.Q.r + g.keys.W.l) / 2, y: g.keys.Q.y }, { n: "E/D row gap", x: g.keys.E.x, y: (g.keys.E.b + g.keys.D.t) / 2 },
    { n: "kbd bottom-left", x: g.kbd.l + 1, y: g.kbd.b - 1 }, { n: "row2 left edge", x: g.kbd.l + 0.5, y: g.keys.A.y }];
  R.gaps = [];
  for (const p of gp) { const b0 = await qaRead(artifact); await tap(ctx.cdp, p.x, p.y, 20); await sleep(120); const a = await qaRead(artifact);
    R.gaps.push({ n: p.n, actionsDelta: a.counts.keyPointer - b0.counts.keyPointer, typedDelta: a.typed.length - b0.typed.length, last: a.typed.slice(-1)[0] || null, dirBefore: b0.state.dir, dirAfter: a.state.dir }); }
  // 5. negative control: touch-action:auto on the keyboard and keys
  await reset(artifact, { ta: true }); g = await geometry(ctx.page, artifact);
  t = await tapSeq(ctx.cdp, [...WORD].map((ch) => g.keys[ch]), 50, 25); await sleep(400); q = await qaRead(artifact);
  R.touchActionAuto = { ...t, letters: lettersOf(q), n: q.typed.length, ok: lettersOf(q) === WORD, counts: q.counts };
  // 6. negative control: the board rule "isPrimary only" applied to the keyboard
  await reset(artifact, { ta: false, po: true }); g = await geometry(ctx.page, artifact);
  await twoThumbs(ctx.cdp, g, PAIRS); await sleep(400); q = await qaRead(artifact);
  R.twoThumbPrimaryOnly = { letters: lettersOf(q), n: q.typed.length, counts: q.counts };
  await reset(artifact, { ta: false, po: false });
  return R;
}
async function equivalence(ctx, artifact) {
  const R = {}; const g = await geometry(ctx.page, artifact);
  // A. on-screen via CDP touch: tap square (0,1), then (0,0), then the key sequence
  await reset(artifact);
  await tap(ctx.cdp, g.cells["0,1"].x, g.cells["0,1"].y, 20); await sleep(60); await tap(ctx.cdp, g.cells["0,0"].x, g.cells["0,0"].y, 20); await sleep(60);
  for (const k of SEQ) { await tap(ctx.cdp, g.keys[k].x, g.keys[k].y, 20); await sleep(40); }
  await sleep(300); const A = await qaRead(artifact);
  // B. physical: mouse click (0,1) then (0,0) (focuses the board), then the same sequence as keys
  await reset(artifact);
  await artifact.locator('[data-r="0"][data-c="1"]').click(); await artifact.locator('[data-r="0"][data-c="0"]').click();
  for (const k of SEQ) await ctx.page.keyboard.press(PHYS[k] || k.toLowerCase());
  await sleep(300); const B = await qaRead(artifact);
  // C. on-screen with NO focus anywhere and no square tap (fresh cursor is (0,0) Across)
  await reset(artifact);
  for (const k of SEQ) { await tap(ctx.cdp, g.keys[k].x, g.keys[k].y, 20); await sleep(40); }
  await sleep(300); const C = await qaRead(artifact);
  R.onScreen = { state: A.state, typed: A.typed.join(" "), active: A.active, counts: A.counts };
  R.physical = { state: B.state, typed: B.typed.join(" "), active: B.active, counts: B.counts };
  R.onScreenNoFocus = { state: C.state, active: C.active };
  R.identical = JSON.stringify(A.state) === JSON.stringify(B.state) && JSON.stringify(A.state) === JSON.stringify(C.state);
  R.sameLetters = lettersOf(A) === lettersOf(B);
  // D. desktop mix: mouse-click an on-screen key, then type physically: does focus stay on the board?
  await reset(artifact); await artifact.locator('[data-r="0"][data-c="1"]').click(); await artifact.locator('[data-r="0"][data-c="0"]').click();
  await ctx.page.mouse.click(g.keys.M.x, g.keys.M.y); const afterMouseKey = await qaRead(artifact);
  await ctx.page.keyboard.press("k"); const afterPhys = await qaRead(artifact);
  R.mouseKeyThenPhysical = { activeAfterMouseKey: afterMouseKey.active, typed: afterPhys.typed.join(" "), physWorked: afterPhys.typed.length === 2 };
  // E. physical keys while focus is NOT on the board are ignored
  await reset(artifact, { layout: "full" }); const s0 = (await qaRead(artifact)).state;
  await artifact.locator("#t-help").click(); await ctx.page.keyboard.press("q"); await ctx.page.keyboard.press("Backspace"); await ctx.page.keyboard.press("Enter");
  const e1 = await qaRead(artifact);
  R.physicalOffBoard = { active: e1.active, stateUnchanged: JSON.stringify(e1.state) === JSON.stringify(s0), typed: e1.typed.length, physIgnored: e1.counts.physIgnored, physHandled: e1.counts.physHandled };
  // F. AT-style activation: element.click() with no pointerdown (VoiceOver/TalkBack/switch path) types exactly one letter, also right after a tap
  await reset(artifact, { layout: "compact" }); await sleep(1100);
  await artifact.evaluate(() => document.querySelector('#kbd [data-k="Q"]').click()); await sleep(100);
  const f1 = await qaRead(artifact); R.atClick = { typed: f1.typed.join(" "), clickFallback: f1.counts.keyClickFallback, keyPointer: f1.counts.keyPointer };
  // G. a real touch tap must not ALSO count the click that follows it; then an AT click 150 ms later still counts
  const g2 = await geometry(ctx.page, artifact);
  await tap(ctx.cdp, g2.keys.W.x, g2.keys.W.y, 20); await sleep(150);
  await artifact.evaluate(() => document.querySelector('#kbd [data-k="E"]').click()); await sleep(300); const g1 = await qaRead(artifact);
  R.tapThenAtClick = { typed: g1.typed.join(" "), clickFallback: g1.counts.keyClickFallback, keyPointer: g1.counts.keyPointer, ok: lettersOf(g1) === "QWE" };
  R.nativeEditable = await artifact.evaluate(() => ({ editable: document.querySelectorAll("input,textarea,select,[contenteditable]:not([contenteditable=false])").length, inputmode: document.querySelectorAll("[inputmode]").length,
    keysTouchAction: getComputedStyle(document.querySelector("#kbd .k")).touchAction, kbdTouchAction: getComputedStyle(document.getElementById("kbd")).touchAction, boardTouchAction: getComputedStyle(document.getElementById("board")).touchAction }));
  return R;
}
async function axe(artifact, label) {
  await artifact.evaluate((src) => { if (!window.axe) (0, eval)(src); }, AXE);
  return artifact.evaluate(async (label) => {
    const fmt = (r) => r.violations.map((v) => `${v.id}(${v.impact}) x${v.nodes.length}: ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(", ")}`);
    const wcag = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
    const bp = await window.axe.run(document, { runOnly: { type: "tag", values: ["best-practice"] } });
    return { label, axe: window.axe.version, wcag: { violations: fmt(wcag), passes: wcag.passes.length,
      incomplete: wcag.incomplete.map((v) => v.id + " x" + v.nodes.length + ": " + v.nodes.slice(0, 2).map((n) => n.target.join(" ") + " [" + String((n.any[0] || n.all[0] || n.none[0] || {}).message || "").slice(0, 120) + "]").join(" | ")) },
      bestPractice: { violations: fmt(bp), passes: bp.passes.length } };
  }, label);
}
(async () => {
  const report = { out, axe: [] };
  await withServe("owner", async (ctx) => {
    let a = await ctx.load("light", 360, 640, "#r10c10-compact");
    report.owner360touch = await touchSuite(ctx, a, "owner light 360x640 compact");
    report.owner360equiv = await equivalence(ctx, a);
    for (const th of ["light", "dark"]) for (const [w, h] of [[360, 640], [390, 844], [1240, 800]]) for (const hash of ["#r10c10-compact", "#r10c10-min", "#r12c10-full", "#r10c10-abc-compact"]) {
      if (w !== 360 && hash !== "#r10c10-compact") continue;
      a = await ctx.load(th, w, h, hash, 300); report.axe.push(await axe(a, `owner ${th} ${w}x${h} ${hash}`));
    }
    a = await ctx.load("dark", 1240, 800, "#r10c10-compact", 300);
    await a.locator('[data-r="2"][data-c="4"]').click(); await ctx.page.keyboard.type("hello"); await a.locator('[data-r="0"][data-c="0"]').click(); await ctx.page.keyboard.type("crane");
    report.axe.push(await axe(a, "owner dark 1240x800 mid-solve"));
  });
  await withServe("anon", async (ctx) => {
    const a = await ctx.load("dark", 360, 640, "#r10c10-min", 1200);
    report.anonFirst360frame = await a.evaluate(() => [innerWidth, innerHeight, window.__qa.cell, JSON.stringify(window.__qa.fit)]);
    report.anonFirst360touch = await touchSuite(ctx, a, "anon first visit dark 360x640 min");
    report.anonFirst360equiv = await equivalence(ctx, a);
    report.axe.push(await axe(a, "anonFirst dark 360x640 after tests (mid-solve)"));
    await ctx.page.screenshot({ path: out + "/input-anonfirst-360-after.png" });
  });
  fs.writeFileSync(out + "/report.json", JSON.stringify(report, null, 1));
  const brief = (s) => s && { ok: s.ok, n: s.n, letters: s.letters, ms: s.totalMs ?? s.ms, cancel: s.counts?.pointercancel, down: s.counts?.pointerdown, clickFallback: s.counts?.keyClickFallback };
  for (const k of ["owner360touch", "anonFirst360touch"]) { const T = report[k]; console.log(k, JSON.stringify({ paced20: brief(T.paced20), activeAfterPaced: T.paced20.activeAfter, burst20: brief(T.burst20), twoThumb: brief(T.twoThumb), touchActionAuto: brief(T.touchActionAuto), twoThumbPrimaryOnly: brief(T.twoThumbPrimaryOnly), gaps: T.gaps })); }
  for (const k of ["owner360equiv", "anonFirst360equiv"]) { const E = report[k]; console.log(k, JSON.stringify({ identical: E.identical, sameLetters: E.sameLetters, final: E.onScreen.state, activeOnScreen: E.onScreen.active, activeNoFocus: E.onScreenNoFocus.active, mouseKeyThenPhysical: E.mouseKeyThenPhysical, physicalOffBoard: E.physicalOffBoard, atClick: E.atClick, tapThenAtClick: E.tapThenAtClick, nativeEditable: E.nativeEditable })); }
  console.log("anonFirst360frame", JSON.stringify(report.anonFirst360frame));
  for (const x of report.axe) console.log("AXE", x.label, "| wcag viol", JSON.stringify(x.wcag.violations), "passes", x.wcag.passes, "| incomplete", JSON.stringify(x.wcag.incomplete), "| bp viol", JSON.stringify(x.bestPractice.violations));
  console.log(out);
  process.exit(0);
})().catch((e) => { console.error(String(e.stack || e).slice(0, 2000)); process.exit(1); });
