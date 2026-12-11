// emu-qa steps for the critic (gather-evidence.mjs fills "/home/user/puzzle/probes/qa-harness/node_modules/axe-core/axe.min.js"; it may be null). Each step records evidence for one
// or more quality-bar checks; none uses `expect`, so one weak spot never hides the rest. Runs on a fresh first visit.
//   keyboard #26 · burst #40 · undoAll #43 · hint #24 #45 · greyscale shot #29 C08 · forced-colors shot #32 C30
//   axe #33 · rafIdle #46 C26 · defaults #27 #34 · checksEnd #35-#37
[
  { waitFor: () => window.__qa && window.__qa.ready, timeout: 10000, as: "ready" },
  { eval: () => ({ moves: window.__qa.moves, state: window.__qa.state }), as: "start" },
  { click: "[role=gridcell] >> nth=0" },
  { press: "ArrowRight" },
  { press: "ArrowDown" },
  { eval: () => {
      // APG: one Tab stop PER GRID. Count in the focused cell's grid, and check every visible grid (a page may hold
      // several, some hidden on another tab; hidden ones are not Tab stops and are not counted).
      const a = document.activeElement, seen = (e) => e.getClientRects().length > 0;
      const stops = (g) => { const cs = [...g.querySelectorAll("[role=gridcell]")]; return cs.filter((e) => e.tabIndex === 0).length + (g.tabIndex === 0 && !cs.some((e) => e.tabIndex === 0) ? 1 : 0); };
      const grids = [...document.querySelectorAll("[role=grid]")].filter(seen);
      const grid = (a && a.closest("[role=grid]")) || grids[0] || null;
      return { role: a && a.getAttribute("role"), label: a && (a.getAttribute("aria-label") || a.textContent.trim()).slice(0, 80),
        tabStops: grid ? stops(grid) : 0, grids: grids.length, worstGrid: Math.max(0, ...grids.map(stops)),
        cells: grid ? grid.querySelectorAll("[role=gridcell]").length : 0, gridLabel: grid && grid.getAttribute("aria-label") };
    }, as: "keyboard" },
  { js: async ({ artifact }) => {
      // 20 fast inputs must make 20 changes. Taps for tap games; for letter-entry games (a tap only selects and moves
      // nothing) 20 typed letters, alternating so each one changes the square.
      const cell = artifact.locator("[role=gridcell]").nth(1);
      const probe = await artifact.evaluate(() => window.__qa.moves);
      await cell.click({ timeout: 3000 });
      await new Promise((r) => setTimeout(r, 200));
      const typing = (await artifact.evaluate(() => window.__qa.moves)) === probe;
      const before = await artifact.evaluate(() => window.__qa.moves);
      const t0 = Date.now();
      for (let i = 0; i < 20; i++) {
        if (typing) await artifact.page().keyboard.press(i % 2 ? "B" : "A");
        else await cell.click({ delay: 0, timeout: 3000 });
      }
      const ms = Date.now() - t0;
      await new Promise((r) => setTimeout(r, 300));
      const after = await artifact.evaluate(() => window.__qa.moves);
      return { mode: typing ? "keys" : "taps", before, after, delta: after - before, ms };
    }, as: "burst" },
  { js: async ({ artifact }) => {
      const undo = artifact.getByRole("button", { name: /^undo/i }).first();
      if (!(await undo.count())) return { found: false };
      let n = 0;
      while (n < 60 && (await undo.isEnabled())) { await undo.click({ timeout: 3000 }); n++; }
      const redo = artifact.getByRole("button", { name: /^redo/i }).first();
      const canRedo = (await redo.count()) ? await redo.isEnabled() : null;
      return { found: true, undos: n, movesAfter: await artifact.evaluate(() => window.__qa.moves), canRedo };
    }, as: "undoAll" },
  { js: async ({ artifact }) => {
      const hint = artifact.getByRole("button", { name: /hint/i }).first();
      if (!(await hint.count())) return { found: false };
      await hint.click({ timeout: 3000 });
      await new Promise((r) => setTimeout(r, 600));
      const said = await artifact.evaluate(() => [...document.querySelectorAll("[aria-live], [role=status], [role=alert], .pz-toast")]
        .map((e) => e.textContent.trim()).filter(Boolean).join(" | ").slice(0, 300));
      return { found: true, said };
    }, as: "hint" },
  { press: "Escape" },
  { wait: 1500 },
  { js: async ({ artifact }) => { await artifact.evaluate(() => { document.documentElement.style.filter = "grayscale(1)"; }); return true; } },
  { shot: "greyscale" },
  { js: async ({ artifact }) => { await artifact.evaluate(() => { document.documentElement.style.filter = ""; }); return true; } },
  { js: async ({ page }) => { await page.emulateMedia({ forcedColors: "active" }); return true; } },
  { wait: 400 },
  { shot: "forced-colors" },
  { js: async ({ page }) => { await page.emulateMedia({ forcedColors: "none" }); return true; } },
  { js: async ({ artifact }) => {
      if (!"/home/user/puzzle/probes/qa-harness/node_modules/axe-core/axe.min.js") return { ran: false, why: "axe-core not found" };
      await artifact.evaluate(fs.readFileSync("/home/user/puzzle/probes/qa-harness/node_modules/axe-core/axe.min.js", "utf8"));
      const r = await artifact.evaluate(() => window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } })
        .then((x) => x.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help, target: v.nodes[0] && v.nodes[0].target.join(" ") }))));
      return { ran: true, violations: r };
    }, as: "axe" },
  { eval: () => {
      window.__pzRaf = 0;
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (f) => { window.__pzRaf++; return raf(f); };
      return true;
    } },
  { wait: 5000 },
  { eval: () => window.__pzRaf, as: "rafIdle" },
  { eval: () => {
      const t = document.querySelector("[role=timer]");
      const shown = !!t && !t.hidden && getComputedStyle(t).display !== "none" && getComputedStyle(t).visibility !== "hidden";
      return { timerShown: shown, liveRegions: document.querySelectorAll("[aria-live]").length, dialogsOpen: document.querySelectorAll("dialog[open]").length,
        errors: (window.__qa.errors || []).slice(0, 5), warnings: (window.__qa.warnings || []).slice(0, 5) };
    }, as: "defaults" },
  { check: true, as: "checksEnd" },
]
