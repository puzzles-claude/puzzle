# Critic report: Lantern Beds (New) — NO-GO (partial: STORY EDITOR lens only)

**Page:** /home/user/puzzle/games/lantern-beds/page/index.html · **Evidence:** /home/user/puzzle/games/lantern-beds/page/review/round-2/evidence/evidence.json, plus my probes in /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r2-story-editor/ (probe.json: the story tour; probe2.json: caption fit with the real fonts, live regions, the 1240 and 360×640 cards; fit.mjs: line-fit tester) · **Lenses:** STORY EDITOR (§3.3) · **Date:** 2026-12-11
**Scores:** story musts 15/17, stretch 2/3 · story-applied quality-bar rows 7/7 (11, 16, 57, 62, 63, 64, 66). ★, non-★ and craft are scored by the other lenses.
**Verdict:** partial. NO-GO for this lens: S04 and S21 fail because the phone caption (two lines) cuts the hint's reasoning and the "Stuck?" offer mid-sentence. The cut on the first hint at 360 hides even the square ("…at row 2, colum…").
**Core-side (not counted):** none. Core clamps the caption to two lines (index.html:2502). That is a fair limit, so the fix is shorter copy.
**Owed before public release:** nothing from this lens. One dated must: the 35-night loop (fix 4) before night 36 on 2027-01-11.

All 12 of my round-1 fixes held; one held only partly. The writing is still the best on any @puzzle page.

## Previous fixes

| R1 fix | What | Status | Evidence |
|---|---|---|---|
| 1 | Screen readers hear the solve line | HELD | probe2.json: the cell label goes to polite at +449 ms, then "Every bed has its lantern. The moths come in." to assertive at +599 ms (pointer) and +584 ms (keyboard); both remain in the regions (index.html:4500) |
| 2 | A hinted daily says "with help" | HELD | probe.json `dailyHintCard`: a, b, then "Every bed is lit, with a little help. Gran would still call it a good night." Visible at 390 (story-editor-daily-hint-card-390.png) and at 360×640 (story-editor-hinted-card-360x640.png) |
| 3 | Band no longer repeats note a beside the card | HELD | returning player: the band is note a during play ("Buff-tips on the egg box…"), then "The moths come in." at the solve (probe `thuStart`/`thuBand`; index.html:4561-4563) |
| 4 | Premise before the first daily solve | PARTLY | Gran is on the first card within 30 s (win-anon-step-after-copy.png). But all five tutorial cards (and practice) show the same line (probe `tut[0..4]`). The Moth Book still reaches a stranger only through Contents or the first daily card, so owner ruling 9 is half met → fix 3 |
| 5 | Night 19 renamed | HELD | content.js:175 "A Lime-speck Pug, dressed as a bird dropping." |
| 6 | Offer buttons verb-first, ≤ 18 | HELD | "Try a still night" (17), "Stay with tonight" (17), story-offer-390.png. Nit: at 360 the second one wraps to two lines |
| 7 | Conflict errors say the next step | HELD | midplay-390.png "Two lanterns share column 8. Move one of them." |
| 8 | Night 29 tally | HELD | content.js:185 "6 moths, 3 kinds" |
| 9 | Reveal card speaks "garden" | HELD | story-editor-reveal-card-390.png: "Every lantern shown" / "…Try another garden whenever you like." No light and no moths |
| 10 | How to play example shows "its bed" | HELD | index.html:4221-4233 plus a drawn wall; story-how-to-play-390.png |
| 11 | short/full honesty | HELD (changed) | "full" removed: engine.js:1201 enum `['short','off']`, content.js:149 |
| 12 | Colophon past 35 nights | HELD | index.html:4617-4619 counts this round of the book; probe log "Nights: 1 of 35" |
| nits | Settings label; Gran's list with mode "off" | HELD | "Moth book notes" (probe `settings`); Contents hides Gran's list when the mode is off (index.html:4630) |

## Regressions

- **R1, hint copy (from round-1 playtester fix 11):**
  - `single` grew from 83 to 117 characters at its worst fill, and `singleCorner` and `pigeonhole` grew too. All three now overflow the two-line caption at 360 and 390 (probe2.json `fit360`/`fit390`; story-editor-hint-cut-390.png, story-editor-hint-cut-360.png).
  - `trial`, `confineBed` and `attack` were already too long in round 1. Every lens missed it, mine included.
- **R2, the new "Stuck?" offer (from playtester fix 10):** after a touch clash, the offer is appended to a 76-character clash sentence. The total is 109 characters, so "Stuck? Hint shows where to look." is cut off at every width (probe2.json `cur.nudgeTouch.8`).
- **R3, builder's evidence only (not the page):**
  - page/shots/result-card-1240-dark.png shows "New here? Start on a still night." under the board after the solve. The page clears it (story-editor-card-1240-dark.png: lede empty after the solve).
  - page/shots/story-band-note-390.png shows the solved band, not note a.

## Top fixes (by player impact)

1. **[3 cannot read it · S04, S21 (with P 24, 45)] On a phone, the hint's "why" line is cut before its point.**
   - **What's wrong:** 7 of the 11 hint templates exceed both the S04 inline cap (≤ 90 characters) and the two caption lines. Rungs 2, 3 and 4 all show this same cut line.
   - **Evidence:**
     - Tonight's first hint at 360 reads "Bed C has one square left outside every lantern's light and every dot, at row 2, colum…" (story-editor-hint-cut-360.png). At 390 it ends "so its…" (story-editor-hint-cut-390.png).
     - Worst fills at size 8, measured with Archivo loaded: pigeonhole 138, single 117, singleCorner 115, trial 114, confineBed 101, attack 99, attackTouch 98. All are cut at 360; all but attack are cut at 390 (probe2.json).
     - test/run.js:373 and :380 still allow 140.
   - **Fix:** replace content.js:21-32 (index.html:269-280) with the block below. Each line fits two lines at 360 and 390 for every size from 5 to 10 (fit.mjs, fitlist.json). At 320, `trial` (sizes 8-10) and `attackTouch` (size 10, a friend code) still wrap. The new lines also define "free", which was the playtester's round-1 point. They end on a verb-first next step.
     ```
     hint: { // rung 1 (where) and rung 2 (why); each filled line must fit two caption lines at 360 px (about 85 characters)
       where: "Look at {unit}.",
       whereCell: "Look at {cell}.",
       single: "{Unit}: only {spot} is free of light and dots. Its lantern goes there.",
       singleCorner: "{Unit}: with corners lit too, only {spot} is free. Its lantern goes there.",
       confine: "{Unit} can only take its lantern in {target}. Dot the rest of {target}.",
       confineBed: "{Unit} can only take its lantern in {target}. Dot the rest of {target}.",
       attack: "A lantern at {cell} would leave {unit} no free square. Dot it.",
       attackTouch: "A lantern at {cell} would touch every free square of {unit}. Dot it.",
       pigeonhole: "{Units} fit only in {targets}, so dot the rest of those {kind}.",
       pigeonholeShort: "{Units} fit only in {targets}, so dot the rest of those {kind}.",
       trial: "A lantern at {cell} forces moves that leave {unit} no free square. Dot it.",
     },
     ```
     Then set the limit in test/run.js:373 and :380 from 140 to 88, and relabel the check "every hint sentence fits two caption lines".
   - **Verify:**
     - `node test/run.js` (hints group): longest "why" ≤ 88.
     - At 360 and 390 with fonts, press Hint twice on tonight's garden. The caption ends with a full stop, never "…".
     - Re-run `node /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r2-story-editor/probe2.mjs` and read `fit360`/`fit390`.

2. **[3 cannot read it · S21 (with P 50)] After a touch clash, the "Stuck?" offer is cut off.**
   - **Evidence:** index.html:4436 builds `conflictText + ' ' + U.stuck`. For touch that is 109-111 characters, and the offer falls in the cut at 320, 360 and 390 (probe2.json `cur.nudgeTouch.8`/`.10`). A row, column or bed clash plus the offer (79-80) still fits.
   - **Fix:** replace index.html:4435-4436 (inside the 60 ms timeout) with `if (!done) shell.toast(U.stuck, { ms: 6000 }); // the clash sentence stays in the status and comes back after the toast`.
     - Core's toast shows the offer in the caption, announces it once, then restores the status (index.html:2704-2709).
     - The separate `PZ.input.announce(U.stuck)` goes, so the offer is not spoken twice.
   - **Verify:** at 390, make three touching pairs within 60 s. The caption shows "Stuck? Hint shows where to look." in full, then after 6 s "The lanterns at … touch. Move one of them."

3. **[7 story · owner ruling 9, S06] The Moth Book still does not reach a stranger before the first daily, and the five tutorial cards repeat one line.**
   - **Evidence:**
     - probe.json `tut[0..4]`: every tutorial card reads "Morning" / "Every bed is lit. Gran would call that a good night.", and so does the practice card.
     - The trap, the book and "you in pencil" appear only in Contents → Gran's list.
     - A Friday newcomer is offered Tuesday, so they skip night 1's premise note ("Gran's trap out on the lawn, her book on my knee.").
   - **Fix:** give each tutorial its own line, from the notebook, so story stays out of puzzle data (S19).
     - content.js after line 153 (index.html after 401), add:
       ```
       // One line per tutorial, in order, shown on its card in place of solved (<= 90 characters; a hint adds helped)
       tutorials: [
         "Every bed is lit. Gran would call that a good night.",
         "Her moth trap still sits by the shed, under a sack.",
         "Her moth book is on the shelf: every kind she caught since 1974, ticked in ink.",
         "I find a pencil. My ticks can go in under hers.",
         "Tonight the trap goes out on the lawn again.",
       ],
       ```
       These are 52/51/79/47/44 characters, 58 words over five boards.
     - engine.js:1204 SPEC (page index.html:3997): add `tutorials: { type: 'array', default: [], max: 40, items: { type: 'string', min: 1, max: 90, check: noLink } },`.
     - GAME win() (index.html:4494): add `tut = on && meta.kind === 't' && NB.tutorials && NB.tutorials[meta.i]` to the const list.
     - After index.html:4510: add `if (tut && helped) body.append(el('p', 'pz-line lb-a', NB.helped));`.
     - Make index.html:4514 `line: on && !nt ? (tut || (helped ? NB.helped : NB.solved)) : '',`.
     - REMIX GUIDE notebook line (index.html:21): add "tutorials (a line per tutorial)".
   - **Why this works:**
     - Gran, her absent trap, the book since 1974 and your pencil all land before the first daily.
     - "under hers" plants night 28 ("The week's ticks go in, under Gran's."), and "on the lawn again" hands off to night 1.
   - **Verify:**
     - On a fresh device, solve tutorials 1-5: five different lines.
     - A hint on tutorial 2 adds the helped line.
     - With Moth book notes off, there is no line.
     - Add a test/run.js fault fixture for an over-long tutorials line (S20).

4. **[7 story · S10/S22, dated must: before 2027-01-11] The 35-night loop restarts the book and repeats its "firsts".**
   - **Evidence:**
     - `noteFor` loops at notes.length (engine.js:1026-1028), so night 36 (2027-01-11) shows note 1 again.
     - Night 53 (2027-01-28) repeats "My first one tonight." Night 56 repeats "Three kinds new to me". Night 61 repeats "Gran's record goes" a second time.
     - The kicker reads "Night 36" while Contents reads "Night 1 of 35".
   - **Fix, preferred:** append 35 notes for a second summer to `CONFIG.notebook.notes`.
     - Same caps, same weekday weather, with its own arc.
     - 70 notes keep `weekdayGuard` quiet (a multiple of 7), and the colophon and Contents count against `total` by themselves.
   - **Fix, fallback if that cannot be written in time:** make the three lines that turn false on a re-read true in any round:
     - night 18 (content.js:174, index.html:422) b: `"One comes tonight. I tick it in pencil."` (a + b = 79)
     - night 21 (content.js:177, index.html:425) b: `"Three kinds I had to look up. Gran knew them all."` (81)
     - night 26 (content.js:182, index.html:430) b: `"Ninety-four moths: past Gran's best."` (86)
   - **Verify:**
     - test/run.js words group.
     - With a Playwright clock at 2027-01-28, 2027-01-31 and 2027-02-05, no card claims a first or a record falling for the second time.

5. **[7 copy · S21] Gran's list promises her ink ticks, and "my pencil" tick is ink-black.**
   - **Evidence:**
     - The dek reads "Her ticks are in ink, from 1974 on. Mine are in pencil." (content.js:76, index.html:324).
     - Only one tick is ever drawn, in `--pz-ink` (index.html:192; log.png).
   - **Fix:**
     - `logDek: "Gran's book is in ink, from 1974 on. Mine is in pencil.",` (55 characters; the drop cap becomes "G").
     - index.html:192 `border:solid var(--pz-ink-muted)`. Check it holds 3:1 in light and dark. The forced-colours rule at :229 is unchanged.
   - **Verify:** open Gran's list after a solve. The dek claims only what is on the page, and the tick reads as pencil.

6. **[7 help copy · S21; flags ★53 to COMPLIANCE] How to play states the controls three times, and core's list says "cell", "acts on" and "marks it".**
   - **Evidence:**
     - probe.json `howTo` contains: the rule's tap/hold sentences, the "Keys:" line, and core's six-line Controls list, which is English-only and not in CONFIG (index.html:1617-1625, :4238).
     - At 390 the dialog scrolls (story-how-to-play-390.png).
   - **Fix:**
     - index.html:4238 → `help: { body: [T.rule, U.keys], example, caption: U.howTo, controls: false },`.
     - content.js:95 (index.html:343) → `keys: "Keys: arrows move, Space sets a lantern, X a dot, Backspace clears, Shift+arrows dot a run, Ctrl+Z undoes, H gives a hint, S reads the count.",` (141 characters, one paragraph, all translatable).
   - **Verify:** How to play shows the example, the rule and one Keys line, with no "cell". COMPLIANCE confirms ★26 and ★53.

7. **[7 copy · S21] `notQuite` can say something false.**
   - **Evidence:** "Every row has a lantern, but not every one is right…" fires on `lit === n` with checking off (index.html:4413). Two lanterns can share a row then. At 320 it is also cut (fit.mjs).
   - **Fix:** content.js:113 (index.html:361) → `notQuite: "Every lantern is set, but some are wrong. Check my marks shows which.",` (69 characters; fits at 320). Only remixes that set `checking: "off"` reach it.
   - **Verify:** with `rules.checking: "off"`, set n lanterns with two in one row.

8. **[7 story · S22, owner item] Note 4: "Hers is better" has nothing to compare with.**
   - **Fix:** content.js:160 (index.html:408) b → `"I copy Gran's margin drawing. Hers is better."` (a + b = 88). It gives the narrator a habit and continues the ink and pencil pairing. Optional.
   - **Verify:** test/run.js words group; Gran's list on 2026-12-10.

**Further nits (not ranked)**
- **Offer button:** at 360, "Stay with tonight" wraps to two lines (story-editor-hint-why-360x640.png). "Play this one" (13) fits. Optional.
- **Loupe tip:** `loupeTip` (89) is cut at 320, and "hold on" can read as "wait". It shows once per device: `"Press to see a square close up. Lift to mark it, or hold for the other mark."` (76, fits at 320).
- **Two solve phrasings:** the status and screen reader say "Every bed has its lantern." while the card says "Every bed is lit." Consider `lit: "Every bed is lit."` and `plain: "Every bed is lit"`.
- **Short phones (PLAYTESTER):** at 360×640 with the offer up, a keyboard H press puts the hint caption below the fold (story-editor-hint-why-360x640.png).
- **Builder's evidence:** re-shoot page/shots/result-card-1240-dark.png and story-band-note-390.png (R3), so the owner's contact sheet matches the page.

## Owner's open story items (round-2 rulings)

| Item | Recommendation | Must? |
|---|---|---|
| Season mismatch (summer notes from December) | **Keep.** No month shows on screen: list rows read "7 Mon", and the kicker reads "Night 5". A diary keeps its own season, and the weekday weather still matches. If fix 4 adds a second summer, the problem never compounds. | No |
| 35-night loop | **Fix 4**: a second summer, or the three round-proof lines. | **Yes, before 2027-01-11** |
| Gran's ink ticks | **Fix 5**: the dek claims only what is drawn, and the tick turns pencil grey. | No (cheap; do it) |
| Blank future rows | **Keep.** A diary's future pages are blank, and each row still carries its date and weather (probe `logRows`: "13 Sun · Warm night"), so it does not read as an empty state. | No |
| Repeated controls text | **Fix 6**: one translatable Keys line, with `controls: false`. | No (but COMPLIANCE should weigh ★53) |
| Note 4 | **Fix 8**, optional. It is charming as is. | No |

**Declined by the builder, judged from this lens:**
- **181 ms Friday task at 4× CPU:** accept from story. It happens when the board opens, never at the solve, so it cannot delay "The moths come in." COMPLIANCE owns ★60, which is owed on a real phone anyway.
- **1180–1240 side card over Mon–Thu:** accept. The card is modal and holds the night's story. On Fri–Sun the just-lit plate stays visible (story-editor-card-1240-dark.png). On Mon–Thu it is only hidden until Close.
- **`--lb-globe:#fff`:** no story consequence; it is the ART DIRECTOR's call.

## Story (STORY EDITOR)

**The notes.** The 35 notes are unchanged apart from night 19 and night 29.
- They are still the best writing on any @puzzle page.
- Every moth is a real UK species, correctly spelt, from Heart and Dart to Clifden Nonpareil.
- They come in season order. The weather matches the weekday lanes on all 35 nights: Mon/Tue still or cool, Wed/Thu/Sun warm, Fri/Sat thunder or rain.
- Tally and prose now agree 35 times in 35 (my read of count.cjs output). The cross-night "Six hawk-moths this week" adds up to 1 + 1 + 1 + 3.
- The arc still builds. Gran's ninety is planted on night 12 and beaten on night 26, 74% of the way through. Then come the Garden Tiger first, the melanic Peppered Moth, and the return to her first page on night 34.
- "Pugs, she writes, and gives up." remains the line a player will quote. The ending's feeling is "fond".

**The caps hold.**
- Hook: 12 words, 62 characters.
- Notes: a + b ≤ 89.
- The worst hinted daily card is night 25 at exactly 40 story words, at the daily cap.

**Delivery.** Delivery was the round-1 failure, and it is now mostly right:
- Gran reaches the first card within 30 s.
- A hinted daily says "with help".
- The band never repeats the card.
- Screen readers hear the solve line last.
- Reveal speaks "garden" and stays quiet.
- With notes off, the tally leaves both the card and the share (probe `tueOffCard`, `tueOffShare`). Gran's list stays reachable as an explicit door, which is fine.
- Tutorials, practice and codes carry no notes (index.html:4276).
- The weekday lock holds: Mon 7 "Gran's trap out…", Fri 11 "Thunder about".
- "Gran's" in claude:search is intended and spoils nothing.

**What still fails.** This lens fails on help copy rather than story: the game's best teaching, the hint ladder, is cut mid-sentence on every phone (fixes 1-2). After that, the biggest story gains are fix 3 (the first five minutes) and fix 4 (keeping the book honest past five weeks).

## Quality bar (story-applied rows)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 11 | ★ | C/S | PASS | name-lint PASS on 13 surfaces (gather.log); moth names are species names; night 19 renamed |
| 16 | | C/S | PASS | name-lint: no health/brain claim or scarcity; the notes make no claims |
| 57 | ★ | C/S | PASS | no visitor-written story text: codes carry beds and givens only; kicker "A friend's garden · {size}" (content.js:63) |
| 62 | ★ | A/S | PASS | `<title>` "Lantern Beds" = text.title (meta-check) |
| 63 | ★ | A/S | PASS | claude:search: 3 sentences, 476 chars, no twist; "Gran's" is the fictional character, as intended |
| 64 | ★ | A/S | PASS | first frame: kicker "First light · 1 of 5", title, 12-word hook, no spoiler (matrix-anon-light-390.png, matrix-owner-dark-390.png) |
| 66 | ★ | P/S | PASS | share: "Lantern Beds · Night 5 · Thundery night / ▁▁▂▃▄▅▅▆▇█ 0:02 / 1 hint · 41 moths, 14 kinds · @puzzle"; no grid, no URL; tally dropped with notes off (probe `tueOffShare`) |

## Story (S01-S22)
| # | Level | Status | Evidence |
|---|---|---|---|
| S01 | must | PASS | no "!", emoji, "AI" or "fail" in CONFIG; British spelling; diary "I" accepted; "with help" on hinted tutorials, practice and dailies (probe `tut[1]`, `dailyHintCard`) |
| S02 | must | PASS | note a at night start (band), b at the solve (card), the tick on the solve; no timers, no bare Next |
| S03 | must | PASS | first screen = board + 12-word, 62-character hook (matrix-anon-light-390.png) |
| S04 | must | FAIL | 7 of 11 hint templates exceed the 90-char inline cap (pigeonhole 138 … attackTouch 98) and are cut on phones (story-editor-hint-cut-360.png); other caps hold |
| S05 | must | PASS | concrete lanterns and beds plus one oddity ("The moths will come."); no question, no superlative, no twist |
| S06 | stretch | FAIL | first beat < 30 s and names Gran, but five tutorial cards repeat one line (probe `tut`); the Moth Book lands only at the first daily (fix 3) |
| S07 | must if twist | N/A | no twist; the arc's payoffs (night 26, night 34) are planted (nights 12, 1) |
| S08 | must if twist | N/A | no twist |
| S09 | must | PASS | title, claude:search, first frame and share hold no payoff; tally only |
| S10 | must | PASS | the card closes the hook's loop ("will come" → "Morning: 41 moths"), one door (Gran's list), one primary; Reveal quiet with "garden". Dated: fix 4 before 2027-01-11 |
| S11 | stretch | PASS | one warm, wry, wistful register; hints and errors plain |
| S12 | must | PASS | Gran: no ethnicity, accent or illness as twist; age only as detail; night 19 renamed |
| S13 | must | PASS | all-ages; no real people, brands or towns in story (Eendebak appears only in Credits); "Clifden" only inside a species name |
| S14 | must | PASS | name-lint clean; no "X-style"; the list is a plain ruled page |
| S15 | must | PASS | Settings "Moth book notes" on/off; journal "Gran's list, and mine"; mode short/off; no interrupting cards |
| S16 | must | PASS | win card is a dialog with describedby note b on dailies; the solve line is assertive and lands last (probe2 `live_*`) |
| S17 | must | PASS | "The moths come in." is the alternative; reduced motion paints the end state (reduced-owner-step-win.png) |
| S18 | must | PASS | all text through `el()`/textContent (index.html:4187-4193); no HTML strings |
| S19 | must | PASS | selfTest 9: short and off give the same daily board (engine.js:1293-1294); engine-test PASS |
| S20 | must | PASS | test/run.js:211-215: an over-long note, a link, a 13-word hook and an over-long tally each name a CONFIG path and a fix |
| S21 | must | FAIL | hint "why" and the "Stuck?" offer are cut before their next step on phones (story-editor-hint-cut-390.png; probe2 `cur.nudgeTouch.8`); `notQuite` can state a falsehood |
| S22 | stretch | PASS | a specific detail every night (melanic Peppered Moth, Old Lady on the shed door); Gran's habit ("she writes"); ending feeling "fond" |

Rows: 29 (22 story plus 7 quality bar). 24 PASS, 3 FAIL (S04, S21, S06 stretch), 2 N/A, 0 OWED.

LENS VERDICT: NO-GO
