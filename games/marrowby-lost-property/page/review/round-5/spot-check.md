# Marrowby Lost Property: round 5 spot check

One critic for all four lenses (PLAYTESTER, ART DIRECTOR, STORY EDITOR, COMPLIANCE), on what changed since round 4 only.

**Build tested.** page/index.html, 301,271 B. Core 0.2.1, shell 0.3.2 (sha256:67430b98412b69cd), pz-story 0.2.1 (edfbb829e901fad3). For A/B, the round-4 page (300,076 B) was used read-only.

**How it was tested.**
- **Real viewer** (emu-qa, ports 6133/6134, owner and anon): the result sheet, Settings after a skip, and the cold session.
- **Playwright on file://** with the web fonts loaded: the size sweeps and the probes. Its geometry matches the viewer to the pixel at every frame compared. With the fonts blocked, 320 px gets three action rows and false failures, so every number below was taken with fonts on.
- **Scratch files** are in /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r5-spot-check/ (`pw/*.log`, `emu/*.out`).
- **A fix copy** is at fix/index.html in the same folder: the shipped page plus fixes 1–3 below, +156 B. It is scratch only; the page was not touched.

**"Clear"** means the gap in px between the bottom of the figures (the Time / Hints / Crossings-out values) and the top of the action row. A negative number means the figures are cut.

## Brief items

| # | Item | Status | Evidence |
|---|---|---|---|
| **M1** | Result-sheet figures above the actions | **PARTLY** | Four of the five paths clear at every frame, in the real viewer and on file:// (table below). **One case fails:** a player who took a hint's last rung ("Do it for me", `B.hp`) or Reveal, and then Skip story, Not yet or Escape. The line then runs to two lines ("Every item is home, with help. The last page is in Story so far."), and the figures are cut: **−5 at 390×551** (viewer, owner and anon: emu r1) and **−2 at 320×554** anon. Shot: spot-check-m1-helped-note-390x551-anon-viewer.png ("0:05 1 0" sliced by the action row). Fix 1 gives +13 / +16 (spot-check-m1-helped-note-390x551-FIXED.png). |
| **M2** | The hint switches to the tab that holds its cell | **PARTLY** | **The tab switch is HELD on every rung.** Mr Abara, the seed tray and the cake tin, from crafted states starting on either tab, go to Hooks at rung 1 and stay there through rungs 2–4. Line hints open the Logbook (pw/must2.mjs, cake.mjs). **The player still does not see the ring at the viewer's short frame.** At 390×592, 47 of 49 rung-3 rings sit under the hint sheet, and 26 of 49 rung-1 lines are out of view (pw/must2-r5-592.log). Shot: spot-check-m2-cake-tin-rung3-390x592.png (the "cake tin, hook 4" ring is under the sheet). This is the same as round 4 (pw/hintscroll.mjs, identical A/B), so it is not a regression. Fix 2: 49/49 rings and 49/49 lines in view (must2-fix-592.log; spot-check-m2-cake-tin-rung3-390x592-FIXED.png). |
| **M3** | Settings after a skip | **HELD** | In the viewer (owner and anon) and on file://, after Skip story the Story row has no mode checked and the note "Story skipped. It stays in Story so far." (spot-check-m3-settings-after-skip-anon-viewer.png). Choosing Full (click, or Space) checks Full, removes the note, the caption and the chip, and Full shows on reopen (…-after-full-anon-viewer.png). Five counterfoil cards then came back. ArrowDown to Short also ends the skip. Closing without a choice keeps it. Full in the journal ends it too. axe 0 in light and dark. **Nit:** at the viewer's frame the note sits below the fold, under "Off". |
| **M4** | The clock: paused under cards, stopped at the last mark, honest across a reload; share time = card time | **PARTLY** | **Test A:** 46.4 s of play with five cards up for 29.9 s saves 16,863 ms (expected 16.5 s). The clock is completed at the last mark and is the same after a reload. **Test B:** a reload with a card up for 8 s adds only 2,551 ms. **Share time = card time** everywhere: 1:47/1:47 cold, 0:06/0:06, 0:01/0:01. **Leak (test C):** a mark in a card's first 1.5 s calls `timer.input()` (src/game.js:234) and restarts the clock under the card, which stays up: 6 s under a card counted 7,062 ms. The cold stranger hit this on the first card (+9 s, see Cold session). Fix 3 gives 818 ms and keeps A (16,792) and B (2,590). |
| 5 | Story so far per shift | HELD | Contents: "Story so far — Shift 1 · 0 of 7"; practice: "Three hooks · 0 of 2" |
| 6 | How to play controls | HELD | index.html:339 `values: "Type x to strike a hook out or o to ring it; Backspace clears it."` |
| 7 | One label for one setting | HELD | `storyModes.full: "Full"`. Motion and Story each have a "Full" under their own legend, which is fine. |
| 8 | Forced colours: edges on the card and the hint sheet | HELD | 2 px solid top edge, black in forced light and white in forced dark (spot-check-rg-forced-light-card-edge.png) |
| 9 | Wrong triangle on ringed cells | HELD | rgb(178,16,23) on the cell rgb(250,247,238): 6.58:1 in light, 7.74:1 in dark. Forced colours use core's own (spot-check-rg-wrong-ring-triangle-light.png). |
| 10 | Undo/Redo announced | HELD | Toolbar Undo says "Undone" and Redo says "Redone", once each. Ctrl+Z and Ctrl+Y say the same. A disabled Undo says nothing. Marked `CORE-WORKAROUND (core 0.2.2)`, index.html:3546. |
| 11 | REMIX GUIDE lines 14–15 | HELD | The replacement line is verbatim. The guide is 35 lines and 2,992 characters (cap 40 / 3,000). |
| 12 | Dark primary button | HELD | Core sha matches. Go on, Tell me why and Show which in dark: fill on surface 3.02:1, label on fill 5.39:1. Copy result in dark is right at 1240 (spot-check-rg-dark-primary-go-on.png). |
| opt | Hairline above the card buttons | HELD | Visible in light and dark. In forced colours the border takes its place (same shot). |
| opt | Practice teach line | HELD | One line at 360 and 320 in the gather shots |
| opt | Progress note clears at the next mark | HELD (by code) | src/game.js:231 clears `nt` on the next mark. Not seen live. |

**M1 sweep: clear, in px** (pw/must1-net.log, must1-skipreveal.log, must1-fix.log; viewer: emu/r1.out, r2b.out)

| Path and line | 390×592 | 390×551 | 412×600 | 360×640 | 320×568 | 320×554 anon |
|---|---|---|---|---|---|---|
| Signed: "Every hook is right. The logbook agrees." | +59 | +18 | +67 | +35 | +35 | +21 |
| Not yet / Escape / Skip story: "The last page is in Story so far." | +59 | +18 | +67 | +35 | +35 | +21 |
| Reveal (shift 1 has no sign): "Every item is home, with help." | +59 | +18 | +67 | +35 | +35 | +21 |
| Helped, then Skip, Not yet or Escape (two-line line) | +36 | **−5** | +44 | +12 | +12 | **−2** |
| The same with fix 1 | +54 | +13 | +62 | +12 | +30 | +16 |
| Signed, with fix 1 | +77 | +36 | +85 | +35 | +53 | +39 |

- **Real viewer:** the Not yet path (emu/r2b.out: Skip, then Full, then the cards, then Not yet) gives the same +59 / +18 / +67 / +35 / +35 (owner) and +21 (anon at 320×554). Skip then Reveal (emu/r1.out) gives −5 at 390×551 for owner and anon.
- **Dark, forced light and forced dark** at 390×551 and 320×568 on the note path: +14 to +35.
- **1240** (native run, not resized): a 710 px dialog with the figures well above the actions.
- **axe** on the result sheet: 0 in light and 0 in dark.

## Regressions

**None found.** For each area the change touched, here is what was checked, at 320, 360, 390 (and 412) and 1240, in light, dark and forced colours where it applies.

- **Result sheet:**
  - every path and frame above;
  - dark, forced light and forced dark on the note path;
  - native 1240 in light and dark;
  - axe 0.
  - The helped + note case is a gap in must 1, not a regression: round 4 failed every note path.
- **Hint:**
  - the tab is right on every rung;
  - ring and line visibility at 390×592 is identical to round 4 (A/B);
  - axe 0 at rung 3 in light and dark;
  - the 1240 hint sheet is unchanged.
- **Settings:**
  - the Motion and Colours rows are untouched;
  - closing without a choice keeps the skip;
  - no page errors;
  - axe 0 in light and dark.
- **Clock:**
  - tests A, B and C as above;
  - a reload mid-play, with a card up and after the solve;
  - share = card;
  - after the reload the shift reads solved and tag 5 reads "seed tray / you".
- **Undo/Redo:** one announcement each, with no doubles alongside Ctrl+Z and Ctrl+Y, and silence when disabled. Gather: 22 undos back to 0, redo on.
- **Forced-colours edges:** the card and the hint sheet both show the edge. The focused ringed cell is the same as round 4 (pw/forcedring.mjs). The cursor ring and hint ring look alike in forced colours, which is core-side and already known.
- **Wrong triangle on ringed cells:** light and dark contrast as above. Forced colours are core's.
- **Dark primary:** Go on, Tell me why, Show which and Copy result, all checked.
- **Whole page:**
  - first frames at 1240 identical to round 4;
  - gather: 34 auto PASS, 0 FAIL, matrix all PASS, ready 309–688 ms, small targets 0/24, no horizontal scroll at 320/360/390/1240;
  - axe 0 in light and dark at start, a card after its fade, hint rung 3, Contents, the journal, Settings after a skip, and the result;
  - 0 page errors in every viewer run. The cold runs' "(frame gone)" is the harness's own reload step, and both runs then read the shift as solved.

## ★ table

37 ★ rows: **34 PASS, 1 N/A, 2 OWED (human-only)**. "Gather" means round-5/evidence/evidence.json.

| ★ | Status | Proof |
|---|---|---|
| 1, 2, 3 | PASS | gather check-page (Google Fonts is the only outside load) |
| 4 | PASS | gather win run, owner and anon. My cold anon run also reached the win. |
| 5 | PASS | gather: ready 309–688 ms |
| 7 | N/A | no hash or route builder (round 4) |
| 9, 17, 18, 19, 20, 23, 54 | PASS | gather engine-test: tripwire, selfTest, 9 faults, `check()` clean |
| 10 | OWED | same-day trademark search: an unattended run cannot do it |
| 11, 13 | PASS | gather name-lint: 15 surfaces; notices clean |
| 12 | PASS | round 4 carried; the look is unchanged (1240 first frames identical) |
| 26 | PASS | gather keyboard row: one Tab stop per visible grid (the harness fix) |
| 28, 38, 41 | PASS | round 4 carried; input and pointer wiring unchanged |
| 29 | PASS | round 4 plus the gather greyscale shot; the wrong triangle keeps its shape and now also has its colour |
| 30 | PASS | gather: no `PZ.theme` audit line in light or dark |
| 33 | PASS | gather: 0 at start. Mine: 0 in light and dark at a card, hint rung 3, Contents, the journal, Settings after a skip, and the result. |
| 35, 37 | PASS | gather matrix: board in view at 360/390, owner and anon; small targets 0/24 |
| 43 | PASS | gather: 22 undos back to 0, redo on. Undo and Redo are now spoken (fix 10). |
| 47 | PASS | round 4 carried (practice 32.6 s); the practice puzzle is unchanged and only its teach line was reworded, to one line |
| 52 | PASS | gather order; the guide is 35 lines and 2,992 characters |
| 53 | PASS | gather. New strings are in CONFIG text (`lastPageKept`, `skipToast`; "Undone"/"Redone" are core TEXT that `text.input` overrides). |
| 55 | OWED | the remix test needs fresh subagents |
| 57 | PASS | round 4 carried; "Leave a line" is unchanged |
| 58 | PASS (page) | page 294.2 KiB, game part 134.28 KiB, CONFIG 27,569 B. The core block at 159.9 KiB is the core-side WARN that every page carries. |
| 62, 63 | PASS | gather check-page and meta-check |
| 64 | PASS | round 4 plus the gather matrix shots |
| 66 | PASS | gather; share time = card time; no URL; no spoiler (the share line names no owner) |

## Gate count (non-★, 90%)

**26 applicable / 26 PASS = 100%** (the gate needs 24). Five rows are N/A as in round 4: 25, 39, 56, 44 and 49.

- **Re-confirmed this round** (touched by the change):
  - 21 and 22: the clock and state survive a reload, with a card up and mid-play;
  - 24: the ladder still has four rungs on the right tab;
  - 27: two live regions; Undo and Redo are now spoken;
  - 31: gather, reduced motion;
  - 32: forced colours, with the edges added;
  - 34: the timer is hidden by default;
  - 36: no horizontal scroll at 320–1240;
  - 40: the burst, 20 taps give 20 moves;
  - 42: the result lines above;
  - 45: the Check note;
  - 46: 0 rAF while idle;
  - 59: ready 309–688 ms;
  - 65: "Shift 1" and the per-shift Story so far.
- **Carried from round 4:** 6, 8, 14, 15, 16, 48, 50, 51, 60, 61, 67, 68.

None of the three PARTLY items is a gate row.

## Cold session

One stranger model: the round-4 t1 playtester steps. Anon, the real viewer, 390×844, a fresh store, shift 1 to solved, no hints. Page ready at 391 ms (frame 96 ms).

| | Shipped page | Fix copy (fix 3 in) |
|---|---|---|
| Time shown (card = share) | **1:47** | **1:38** |
| First frame read | 16.1 s | 16.1 s |
| Last mark, from open | **155.9 s (2:36)** | 156.1 s (2:36) |
| Story cards up before the last mark | 58.1 s (5 cards) | 58.1 s |
| Last mark minus card time | 97.8 s (1:38) | 98.0 s (1:38) |
| Result open, from open | **188.4 s (3:08)** | 188.5 s (3:08) |
| Session done | 192.9 s | 193.1 s |
| After a reload | solved; tag 5 "seed tray / you" | the same |

- **The shipped clock is about 9 s over.** The start card ("The seed tray") opened at 17.31 s, and the stranger's second ring landed about 0.2 s later. That is a mark inside the first 1.5 s, so the clock restarted under a card that stayed up 10.3 s.
- **With fix 3 the clock is exact.** On the fix copy the second ring came 0.36 s after the card, and the clock stayed paused.
- **The clock starts at load** (src/game.js:220), so the 16 s spent reading the first frame counts. That reading is the logbook, which is solving, so it is right.
- **Round 4 showed 2:46** for the same model.

Files: emu/t1.out and emu/t1fix.out. Shot: spot-check-cold-result-390x844-anon-viewer.png (Time 1:47, the share line, "all five home").

## Ranked fixes

All four were measured on the fix copy (1–3) or read from the code (4). Bytes are as built: terser keeps the names.

1. **The figures on the helped + note result (M1), src/game.css:85, +68 B.** Inside the existing short-phone block, after the `max-height` rule, add:
   ```css
   .pz-dlg[data-pz-dialog=win] :is(.pz-line,.lr,.lv){margin-bottom:6px}
   ```
   Result: 390×551 goes from −5 to +13, and 320×554 from −2 to +16. Every other path gains 18 px. 360×640 and 1240 are unchanged (outside the query).
2. **The hint ring under the hint sheet (M2 residual), src/game.js:312 and :314, +79 B.** Rung 1:
   ```js
   lb.children[q.line - 1].firstChild.scrollIntoView({ block: 'center' });
   ```
   This replaces `lb.children[q.line - 1].scrollIntoView({ block: 'nearest' })`, +10 B. Rung 3:
   ```js
   if (r == 'which') { q.which.cells.forEach((c) => hc.add(cid(c))); refresh(); D.querySelector('.pg.on .is-hint')?.scrollIntoView({ block: 'center' }); }
   ```
   This is +69 B. At 390×592 the rings out of view go from 47/49 to 0/49, and the lines from 26/49 to 0/49.
3. **The clock leak under a fresh card (M4), src/game.js:234 and :237, +9 B.** Drop `timer.input(); ` from line 234, and after line 237 (`if (cardCur && (…)) cardCur.end('g');`) add:
   ```js
   cardCur || timer.input(); // a mark under a card that stays up does not restart the clock
   ```
   Test C goes from 7,062 to 818 ms, and the cold time from 1:47 to 1:38. A and B are unchanged.
4. **"Turn back on" stays in the journal after choosing a mode there, src/game.js:431, +26 B.**
   ```js
   r.onchange = () => { prefs.set('story', v); S.sk && (skip(0), fs.nextSibling.remove()); };
   ```
   `fs.nextSibling` is the button, from `body.append(fs, S.sk ? btn(…) : '')`.

**All four: +182 B.** The page becomes 301,453 B (294.39 KiB) and the game part 137,683 B (134.46 KiB, under the 135 KiB target). CONFIG is unchanged at 27,569 B.

**Nits, no fix asked.**
- The Settings note after a skip is below the fold at the viewer's frame. The empty Story row above it is in view and is honest on its own.
- There are two "Full" options (Motion and Story), each under its own legend.

## Verdict

- No regression.
- Every gate holds: ★ 34/37 with 1 N/A and 2 human-only OWED; non-★ 26/26.
- Musts 3 and 5–12 and the three optional items HELD.
- Musts 1, 2 and 4 are PARTLY:
  - M1 fails only on the helped + skip path at the two smallest frames, by 2–5 px;
  - M2 has the tab right, but the ring is hidden at the short frame, as in round 4;
  - M4 is about 9 s over when a mark lands in a card's first 1.5 s.
- None of these blocks publishing. Fixes 1–3 cost 156 B together and close all three.

SPOT-CHECK VERDICT: GO
