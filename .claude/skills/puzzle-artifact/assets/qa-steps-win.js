// emu-qa steps: play the first puzzle to the win like a player, then open and use the result card (checks #4, #42, #66).
// Needs the game to set __qa.answer() -> the moves that finish the current board (assets/template.html does). Each move is one of:
//   [row, col]            numbers: one tap on [role=gridcell][data-r][data-c] (the template's form)
//   [selector, taps]      a CSS selector string and a tap count: tap it that many times (marks that cycle)
//   { sel, taps, key }    tap sel `taps` times (default 1), then press `key` if given (a typed letter, "Enter")
//   { key }               press a key on whatever has focus
// Keep the moves real: they go through the same clicks and keys a player uses.
// Run:  node scripts/emu-qa.mjs page.html --ports A,B --steps assets/qa-steps-win.js --steps-as owner,anon
[
  { waitFor: () => window.__qa && window.__qa.ready && typeof window.__qa.answer === "function", timeout: 10000, as: "answerHook" },
  { eval: () => ({ state: window.__qa.state, taps: window.__qa.answer().length }), as: "start", expect: (v) => v.state === "playing" && v.taps > 0 },
  { js: async ({ artifact }) => {
      const moves = await artifact.evaluate(() => window.__qa.answer());
      for (const m of moves) {
        let sel = null, taps = 1, key = null;
        if (Array.isArray(m) && typeof m[0] === "number") sel = `[role=gridcell][data-r="${m[0]}"][data-c="${m[1]}"]`;
        else if (Array.isArray(m)) { sel = m[0]; taps = m[1] == null ? 1 : m[1]; }
        else if (m && typeof m === "object") { sel = m.sel || null; taps = m.sel ? (m.taps == null ? 1 : m.taps) : 0; key = m.key || null; }
        for (let i = 0; i < taps; i++) await artifact.locator(sel).first().click({ timeout: 5000 });
        if (key) await artifact.locator(":focus").first().press(key, { timeout: 5000 }).catch(() => artifact.page().keyboard.press(key));
      }
      return moves.length;
    }, as: "tapped" },
  { waitFor: () => window.__qa.state === "solved", timeout: 8000, as: "solved" },
  { wait: 1500 },
  { shot: "win" },
  { eval: () => {
      const d = document.querySelector("dialog[open]");
      return { state: window.__qa.state, dialog: !!d, buttons: d ? [...d.querySelectorAll("button")].map((b) => b.textContent.trim()).filter(Boolean) : [],
        focus: document.activeElement ? (document.activeElement.textContent || "").trim().slice(0, 40) : null };
    }, as: "winPanel", expect: (v) => v.state === "solved" && v.dialog && v.buttons.length > 0 },
  { js: async ({ artifact }) => {
      let b = artifact.locator("[data-pz-action=copy]"); // core's Copy result button, whatever its words
      if (!(await b.count())) b = artifact.getByRole("button", { name: /copy|share/i });
      if (!(await b.count())) return "no copy button";
      await b.first().click({ timeout: 5000 });
      await new Promise((r) => setTimeout(r, 500));
      return "clicked";
    }, as: "copyResult" },
  { eval: () => {
      const d = document.querySelector("dialog[open]");
      const t = d ? d.innerText : document.body.innerText;
      return { shareShown: /#\d+|\d:\d\d/.test(t), url: /https?:\/\//.test(t), errors: (window.__qa.errors || []).length };
    }, as: "afterCopy", expect: (v) => v.errors === 0 },
  { shot: "after-copy" },
  { check: true, as: "checksAtWin" },
]
