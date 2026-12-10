// emu-qa steps: play the first puzzle to the win like a player, then open and use the result card (checks #4, #42, #66).
// Needs the game to set __qa.answer() -> [[row, col], ...], the taps that finish the current board (assets/template.html
// does; adapt the "tapped" step if your game's moves are not single taps on [role=gridcell][data-r][data-c] cells).
// Run:  node scripts/emu-qa.mjs page.html --ports A,B --steps assets/qa-steps-win.js --steps-as owner,anon
[
  { waitFor: () => window.__qa && window.__qa.ready && typeof window.__qa.answer === "function", timeout: 10000, as: "answerHook" },
  { eval: () => ({ state: window.__qa.state, taps: window.__qa.answer().length }), as: "start", expect: (v) => v.state === "playing" && v.taps > 0 },
  { js: async ({ artifact }) => {
      const taps = await artifact.evaluate(() => window.__qa.answer());
      for (const [r, c] of taps) await artifact.locator(`[role=gridcell][data-r="${r}"][data-c="${c}"]`).first().click({ timeout: 5000 });
      return taps.length;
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
      const b = artifact.getByRole("button", { name: /copy/i });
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
