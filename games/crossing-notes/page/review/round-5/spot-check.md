# Spot check: Crossing Notes (New), round 5 (polish) — GO

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html (304,882 B, sha256 9a416337…; unchanged during the review) · **Evidence:** round-5/evidence/ (gather all PASS; the usual #58 size and #62 title WARNs), plus my own runs:
- real viewer on ports 6153/6154, owner and anon: frame 390×551, and a 320×568 device (frames 320×520 and 320×465);
- local Chromium with real web fonts, touch, and a fake clock where timing matters.

Scripts and logs: /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r5-spot-check/ (help66, offer50, cards, regress, remix, gifts, axe, fixcheck, cold; `fix/index.html` is the patched scratch copy for fixes 1–2). · **Lenses:** all four, only for what changed · **Date:** 2026-12-11

**Verdict: GO.**
- All 15 brief items hold, including musts 1–5.
- Every ★ row passes or is on the human-only owed list.
- The non-★ gate is 28/30 (93.3%). Row 50 passes again.
- I found one minor regression (R1, the offer can repeat after 92 s on an edge path). Its fix is +15 B and does not block.
- Neither open item blocks.

**Scores:** ★ 35/37 PASS, 2 OWED (10, 55; human-only) · non-★ 28/30 (93.3%) · craft musts touched by the change: all PASS · story rows touched: PASS
**Core-side (not counted):** #58 core block 159.9 KiB (warn). The Settings dialog has no edge in forced colours, a core 0.3.2 shell nit (`spot-check-settings-note-dark-forced-1240.png`).
**Owed before public release:** 10 (same-day trademark search), 55 (fresh-Claude remix test), 59 (one real mid-range phone run, including two-thumb typing). Also set `shareUrl` at publish.

## Brief items (round-4 FIX-BRIEF)

| # | Item | Status | Evidence (this build) |
|---|---|---|---|
| 1 | ★66: Gentle is named on the card and in the share | **HELD** | `help66.mjs` at 390×844 covered 10 house cases plus a gift, and the card and the clipboard agree in each one:<br>• Standard: "no hints", "2 hints", "1 check" (a check that marked a letter).<br>• Gentle: "Gentle", "Gentle, 1 hint", "Gentle, 2 hints".<br>• No hints: "no hints" with the bulb hidden; "1 check" after Check the grid.<br>• Reveal: "with help" in both Standard and Gentle.<br>• Gift: "Solved your crossing in 0:04, Gentle, 2 hints."<br>Real viewer, owner and anon at 390×551: "Help Gentle, 2 hints" (`spot-check-emu-anon-gentle-card-390x551.png`, `spot-check-emu-owner-gentle-card-390x551.png`). The 72 Gentle sweep cards all read "Gentle, 2 hints" (`spot-check-66-gentle-2hints-card-390x844.png`, `spot-check-66-gift-gentle-2hints-390x844.png`) |
| 2 | Row 50: offers at least 2 minutes apart | **HELD** (one edge case, R1) | `offer50.mjs` on a fake clock:<br>• With a key after each offer, offers came at **90, 211 and 332 s**, and no 4th came in 600 s.<br>• With the bulb 4 s after the offer, offers came at 90 and 215.5 s.<br>• The first offer still comes at 90 s, never at 89 s.<br>Edge case: if the same grid re-opens, the count resets (R1) |
| 3 | The result card on phones | **HELD** | `cards.mjs` ran weeks 1–6 × the six brief sizes plus 1240 × three paths (solved, revealed, and Gentle with 2 bulbs): **126/126** cards, with the kicker, line and stats inside the card and above the buttons.<br>• Teodor's signature and the note's last line are clear at every phone size. **Week 2's signature is clear in all 18 phone runs.**<br>• The band is never cut. At 1240 the card is the side panel, never compacted.<br>• Week 6 scrolls 3–9 px inside the card at 320×568, 390×551 and 390×592, but the stats stay above the buttons.<br>The common viewer-frame sizes (390×755, 390×796, 360×551, 375×578, 360×592, solved and Gentle) pass **60/60** the same way.<br>Screenshots: `spot-check-card-solved-w2-320x568.png`, `spot-check-card-revealed-w4-320x568.png`, `spot-check-card-gentle-w6-320x568.png`, `spot-check-card-solved-w6-412x915.png` |
| 4a | A change applies at once to an untouched grid | **HELD** | Gentle chosen on the poster gives 9 given letters, before and after the first tap. This holds locally and in the real viewer, as owner and anon.<br>In play with 0 moves (`remix.mjs`):<br>• Gentle gives 9 of 33 letters at once.<br>• No hints hides the bulb.<br>• Standard brings the bulb back.<br>With 1 move, the change waits. A reload keeps the saved lane, and Start again applies Gentle |
| 4b | No hints stops the offers | **HELD** | No hints chosen 3 letters in: no offer in 695 s. Chosen right after the first offer: no further offer in 500 s |
| 4c | The row's note | **HELD** | The note is `<p id="pz-s5">`, referenced by the group's `aria-describedby`. It is 16 px, and stays inside the dialog with no horizontal scroll at 320, 390 and 1240, in light, dark and forced colours (`spot-check-settings-note-light-320x568.png`). It is accurate: "Once you’ve filled a square" matches `!hist.moves` (index.html:3438) |
| 4d | `rules.assist` remixed | **HELD** | With "relaxed", Settings opens on Gentle and the poster has 9 letters; Standard gives 0 letters and the bulb. With "expert", Settings opens on No hints with the bulb hidden; Standard brings the bulb back. `__qa` errors and warnings are `[]` |
| 5 | The bulb's sentence always shows | **HELD** | After the offer: "One letter of 1 Down is in.", then "1 Down is filled in.". Three bulbs in a row: each one's sentence shows. On a full grid with a wrong letter: "Marked what’s wrong in 5 Across.", then "Fix the marked letters first: 1 still wrong.". The real viewer shows the same |
| 6 | No sliced bar after Close | **HELD** | Viewer at 390×551, owner and anon: after Close the band is at [-60,-4], fully out and not cut (`spot-check-emu-anon-after-close-390x551.png`). The viewer's 320×568 device: not cut |
| 7 | Word wash after Start again | **HELD** | `.is-word` count is 4 in light, dark and both forced modes |
| 8 | Wrong letter under the cursor | **HELD** | Ring and triangle use the on-fill colour: #faf9ff on #1d153b (light), #1a160b on #e0d7c2 (dark). Forced colours: a dashed CanvasText border, a Highlight outline and a CanvasText triangle. The underline shows in all four modes (`spot-check-wrong-under-cursor-4modes.png`) |
| 9 | Dark primary hairline | **HELD** | Dark "Make a gift": border 0, no shadow, one flat pill (`matrix-owner-dark-390.png`) |
| 10 | Hint ring is solid | **HELD** | The cell ring is 4 px solid on-fill; the slip outline is 2 px solid. Forced colours: 3 px solid Highlight (`spot-check-hint-ring-light-390.png`) |
| 11 | `text-wrap:pretty` on the slip | **HELD** | Every clue of all six weeks at 320×568, 360×640, 390×551, 390×844 and 1240×800, with web fonts: **270 renders, 0 overflow**. The slips are 48–60 px |
| 12 | The week-4 Reveal line keeps the plant | **HELD** | "Solved with help. The last boat comes in. Three flashes would mean come across." It sits above the buttons at all 7 sizes |
| 13 | "See the result" | **HELD** | After Close the button is one line, 128×48, at 320, 360 and 390 |
| 14 | `text.config` | **HELD** | Adding `text.config: {}` or `{ copy: … }` gives no error and no warning. Removing `ui.laneNote` gives the box, which names it and offers Copy for Claude (`cfgtext.mjs`) |
| 15 | REMIX GUIDE matches the page | **HELD** | 2,997 characters and 32 lines (check-page). Each changed line was checked:<br>• 16: core sections.<br>• 18: the three lanes.<br>• 25: "relaxed" is Help's default (4d).<br>• 34: a story fault (misspelt beat `on`, empty cast) plays with the story off: no box, the field named in `__qa.errors`.<br>• 37: `text.page.wrap` exists (index.html:322) |

**Tests:** `test/run.js` gives source **201 passed, 0 failed** (re-run; it includes the Chromium "Page" suite). I did not re-run the minified mirror's 200/1. axe (WCAG 2.2 A/AA) found **0 violations in 21 states**:
- Settings with the note;
- Gentle play after a hint;
- a wrong letter under the cursor;
- the compact card;
- the page after Close;
- each in light and dark, at 390×844 and 320×568;
- plus the gift card at 320.

## Regressions

1. **R1 (minor; row 50, from must 4a's re-open). The offer count resets when the same grid re-opens, so "Tap the bulb for one letter." can come back after 92 s.**
   - Path 1: the offer comes at 90 s on a grid with no letters, the player picks Gentle in Settings, and the next offer comes at **182 s**.
   - Path 2 (older, same cause): Make a gift and back. Three round trips give **four** offers on one puzzle: 90, 182, 314, 446 s.
   - Cause: `open()` sets `offN = 0` (index.html:3367), and must 4a now calls `open(key)`.
   - Harm is low: one quiet line, and No hints still silences it. Fix 1 (+15 B) closes it.
2. **No other regression found.** I looked at the result card, Settings, the offer timer, the hint, the status line, the wrong-under-cursor colours, the hint ring, the slip, the week-4 Reveal line, "See the result" and the guide. I checked them in light, dark and forced colours at 320, 360, 390 and 1240, as described above. The first frames are unchanged in all 12 matrix shots, and `__qa` errors and warnings are empty in every run.
3. **Carried nits (unchanged):**
   - A hint that moves to a new word is announced by the clue bar's live region instead of its own sentence. Screen-reader users miss "One letter of 9 Across is in."; the visible line is right.
   - The light-mode curve is a solid slab (core).

## The two open items

**1. Gift cards at 320×568: does not block.**
- What I measured (`gifts.mjs`):
  - Kit's example has no visitor line and a two-line title at 320. Its card shows the kicker and title, but **all three stats** sit under the buttons, and the card scrolls 67 px inside.
  - A visitor gift with a two-line title also shows only the title's first line, and scrolls 97 px.
  - At 360×640, the example fits. The visitor gift hides Help by 30 px.
  - At 390×551 the visitor gift hides all three stats.
  - **The visitor line is whole in every case** (`spot-check-gift-visitor-2line-320x568-now.png`).
- Why it does not block:
  - The card's job on a gift is to read the note and reply. "Copy a reply" carries the time and help.
  - The stats are one flick away, and nothing is lost or misleading.
- Cheapest fix: fix 2 (**−5 B**). When the card compacts, drop its "Show the answers" button; the after-bar still has it. Effect, verified on `fix/index.html`:
  - the example's three stats are in view at 320×568, 360×640 and 390×551 (`spot-check-gift-demo-gentle-320x568-now.png` vs `…-fix.png`);
  - the visitor gift at 320 shows its whole title plus Words and Time; Help stays under.

**2. The 268 px floor in the viewer's frames on a 320×568 phone: does not block.**
- What I measured in the real viewer, 6 weeks each (`spot-check-emu-owner-320dev-520-week6.png`, `spot-check-emu-anon-320dev-465-week6.png`):
  - Owner frame (320×520): the card covers week 4's note by 1 px and week 6's last line by 16 px.
  - Anon frame (320×465): 11 px and 26 px.
  - Also at 465, week 2's opening line sits above the frame while the card is open. Its signature touches the card's edge, but the glyphs are whole (`spot-check-emu-anon-320dev-465-week2-sig-zoom.png`).
  - **The card's own kicker, line and stats are whole in all 12 runs.**
  - After Close the whole note is readable: owner `scrollY` 0, anon note 31–223 px in a 465 px frame.
- Why it does not block:
  - It needs both a 320 px-wide phone and the viewer's chrome.
  - It costs one line of the back, and only until Close.
- No fix. Anything under 230 B trades back the stats (250 px floor) or Teodor's signature (296 px).

## ★ rows on this build

| # | Status | Evidence |
|---|---|---|
| 1, 2, 3 | PASS | gather check-page: doctype; Google Fonts only; no alert/confirm/prompt/open. Copy started from a click in my 11 local runs |
| 4 | PASS | gather win run, owner and anon. My real-viewer Gentle solves, owner and anon at 390×551 |
| 5 | PASS | gather: ready 274–655 ms |
| 7 | PASS | No hash. All 11 share texts are free of URLs (`help66.mjs`) |
| 9 | PASS | engine-test: tripwire, twice-run and 4 goldens |
| 10 | OWED | Same-day USPTO/TMview search by a person |
| 11, 13 | PASS | name-lint: 15 surfaces; the notices rule |
| 12 | PASS | First frames are unchanged (`matrix-anon-light-390.png`, `matrix-anon-light-1240.png`, `matrix-owner-dark-390.png`) |
| 17, 18, 19 | PASS | engine-test selfTest: friendly grades, 40/41 ms. Engine 1.2.3 adds two text keys only. run.js 201/0 |
| 20 | PASS | engine-test: 365/365 dates in 2027 |
| 23 | PASS | gather: 4 faults. Removing `laneNote` gives the box with Copy for Claude |
| 26 | PASS | gather keyboard row: 1 Tab stop, "blank, 1 Down, row 2, column 1" |
| 28 | PASS | No drags. Every solve in this review was tap-only or keys-only |
| 29 | PASS | gather greyscale. The wrong letter under the cursor is distinct in 4 modes (`spot-check-wrong-under-cursor-4modes.png`) |
| 30 | PASS | gather: no `PZ.theme` audit warning in light or dark |
| 33 | PASS | gather: 0 at start. `axe.mjs`: 0 in 21 changed states |
| 35, 37 | PASS | gather: board in view at 360/390; 0 small targets. After-bar buttons are 48 px |
| 38, 41 | PASS | gather burst: 20 keys → 20 moves. The typing path is unchanged; the lane re-open happens only from Settings |
| 43 | PASS | gather: 20 undos → 0, Redo on. Start again's chip and the wash work |
| 47 | PASS (waiver) | Cold solve, model B: 3:46 on the card, 3:58 from open |
| 52 | PASS | check-page: 32 lines, 2,997 characters, 9 sections |
| 53 | PASS | The new words are in `CONFIG.text.ui` (`laneNote`, `gentle`, `result`). No new literal in GAME |
| 54 | PASS | engine-test check. `__qa` errors and warnings are `[]` in every run of the shipped page, in the emulator and locally |
| 55 | OWED | Fresh-Claude remix test (no subagents in this review) |
| 57 | PASS | The visitor line is whole on all 8 visitor-gift cards (320–390 px, both lanes). Visitor text is still set with `h()`/`textContent` |
| 58 | PASS (page-own) | Page 297.7 KiB (cap 300). Game part 141,082 B (cap 141,312, 230 B left). Core block 159.9 KiB is a core-side warn |
| 62, 63 | PASS | Title has 2 words (the meta-check WARN is the ruled false positive). `claude:search` is 363 characters, 4 sentences |
| 64 | PASS | All 12 matrix first frames: board, title and goal line, with no overlay |
| 66 | PASS | 11 cases, house and gift: the lane and the help are named, with no letters and no URL |

## The 90% non-★ gate

Rows touched by this change, re-judged:
- **24 PASS**: the bulb's sentence now always shows.
- **42 PASS**: Reveal is quiet ("Solved with help", no halo).
- **45 PASS**: the full-grid line.
- **49 PASS**: the ruling, now honest on the card.
- **50 PASS**: 120 s spacing, ≤3 offers, No hints silences; R1 is an edge nit.

Carried from round 4, untouched by the change: 6, 8, 14, 15, 16, 21, 22, 27, 31, 32, 34, 36, 39, 40, 46, 48, 51, 60, 61, 65, 67, 68. Where the round-5 gather covers them, it repeats the result: 27, 31, 32, 36, 40 and 46.

**Count: 28/30 = 93.3%.**
- 27 rows PASS.
- 59 is OWED on the human-only list, so it is not a failure.
- 25 is N/A.
- 44 and 56 FAIL, both declined.
- **The gate is met.**
- Strict counting, with 59 held against the page, gives 27/30 = 90.0%. That still meets the gate.
- Counting R1 as a failure of row 50 gives 27/30 = 90.0% (round-4 convention). The verdict does not turn on it.

## Cold solve, week 1 (slower stranger, model B)

390×844, real touch on the on-screen keys, real waits, real web fonts:

| | |
|---|---|
| **Time on the card** | **3:46** |
| **Time from open** | **3:58** (238.4 s; ready 0.81 s) |
| Input | 33 letters, 47 keys |
| Help used | none |
| Errors | 0 |
| `scrollY` | 0 throughout |
| Clipped clues | none |

- Three typos and LINE-for-ROPE were each fixed with Delete.
- Statuses seen: the tip, then "Solved. The sheet turns over."
- Round 4 gave 3:47 / 3:58, so the ★47 waiver condition holds (`spot-check-cold-B-card-390x844.png`).

## What changed, by lens (spot check)

- **PLAYTESTER:** The Help row now does what its note says.
  - Picking Gentle on a fresh grid lays the first letters in at once.
  - No hints goes quiet at once.
  - A Gentle finish says "Gentle" on the card and in the share. Nobody can pass it off as unaided.
  - The bulb always says what it did.
  - The turn is still the moment of delight.
- **ART DIRECTOR:** The changed states read well.
  - A wrong letter under the cursor keeps its dashed ring, triangle and underline in light, dark and forced colours.
  - The hint ring is solid.
  - The dark primary is one flat pill.
  - The compact card keeps the line and stats above the buttons at every phone size. 1240 is untouched.
- **STORY EDITOR:** The new copy is plain and true.
  - `laneNote` has 28 words and matches the code.
  - The week-4 Reveal line keeps the three-flashes plant.
  - "See the result" fits on one line.
  - One nit: the gift share reads "Solved your crossing in 0:04, Gentle, 2 hints.", where two commas make a list of it (fix 3).
- **COMPLIANCE:**
  - The guide is true and 2,997 characters.
  - `text.config` is accepted.
  - A missing `laneNote` names itself in the box.
  - Story faults turn the story off.
  - axe finds 0.
  - The size is within the caps.

## Fixes (ranked by player impact; 230 B left)

1. **[6 · row 50 · R1] Keep the offer count when the same grid re-opens.**
   - index.html:3367, replace ` puz = p; key = k; moved = hintAt = -1; offN = 0; clearTimeout(offT);` with ` offN = k == key && offN; puz = p; key = k; moved = hintAt = -1; clearTimeout(offT);`.
   - **+15 B.**
   - Verify: `fixcheck.mjs` on `fix/index.html`:
     - offer, then Gentle on the untouched grid: offers at 90 and **212** s (were 90, 182);
     - three maker round trips: **3** offers at 90, 212, 344 (were 4);
     - the plain path is unchanged (90, 211, 333), and Start again is unchanged.
2. **[3 · gift card at 320 · open item 1] Drop the card's turn button when the card compacts.**
   - index.html:3646, replace `if (over()) { d.classList.add('cn-tight'); g || extra.remove();` with `if (over()) { d.classList.add('cn-tight'); extra.remove();`.
   - **−5 B.**
   - Verify: `gifts.mjs` with `CN_PAGE=…/fix/index.html`. The example gift shows all three stats at 320×568, 360×640 and 390×551. At 390×844 the card is not compact, so it keeps "Show the answers". The after-bar still offers it after Close.
3. **[7 · story nit] The gift share reads as a list.**
   - CONFIG `text.ui.shareGift` (index.html:394): `"Solved your crossing in {time}, {help}.\n{curve}\nCrossing Notes · @puzzle"` → `"Solved your crossing in {time} ({help}).\n{curve}\nCrossing Notes · @puzzle"`.
   - It then reads "Solved your crossing in 0:04 (Gentle, 2 hints)." and "… (no hints)."
   - **+1 B.** Update `test/page.js` if it pins the string.

All three together are **+11 B**, leaving 219 B. check-page passes on `fix/index.html` (fixes 1–2).

Not fixed, by ruling: open item 2 (above), and the carried nits.

SPOT-CHECK VERDICT: GO
