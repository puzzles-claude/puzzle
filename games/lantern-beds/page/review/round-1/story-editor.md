# Critic report: Lantern Beds (New) — NO-GO (partial: STORY EDITOR lens only)

**Page:** /home/user/puzzle/games/lantern-beds/page/index.html · **Evidence:** /home/user/puzzle/games/lantern-beds/page/review/round-1/evidence/evidence.json, plus my probes in /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r1-story-editor/ (probe.json, probe2.json, probe-patched.json, probe2-patched.json) · **Lenses:** STORY EDITOR (§3.3) · **Date:** 2026-12-11
**Scores:** story musts 13/17, stretch 2/3 · story-applied quality-bar rows 7/7 (11, 16, 57, 62, 63, 64, 66). ★, non-★ and craft are scored by the other lenses.
**Verdict:** partial. NO-GO for this lens because four story musts fail:
- S16: the solve line for screen readers is overwritten in the same task.
- S01: a hinted daily never says "with help".
- S04: an offer button is 19 characters.
- S21: the conflict errors give no next step, and the Reveal card says "puzzle".

The writing itself is the best on any @puzzle page so far.
**Core-side (not counted):** none for this lens.
**Owed before public release:** nothing from this lens. Row 10 (trademark search) is owed per gather.log.

There are no previous rounds, so there are no regressions to check.

## Top fixes (by player impact)

1. **[3 screen reader · S16, QB 27] Screen-reader players never hear the solve or "The moths come in."**
   - Evidence: probe2.json.
     - At the solve, the polite region receives "Every bed has its lantern. The moths come in.".
     - In the same task (21 ms keyboard, 55 ms pointer), core's cell label "lantern, bed C, row 4, column 2" replaces it.
     - The region is `aria-atomic` and ends on the cell label, so the story's one-sentence alternative (S17) is never spoken.
   - Cause: index.html:4271 announces synchronously inside the move.
   - Fix: replace index.html:4271 with `setTimeout(()=>PZ.input.announce(on&&pf('moths')?U.lit+' '+U.comeIn:U.lit),150);`
   - Verified on a scratch copy (probe2-patched.json): the cell label lands at 23/71 ms, then the solve line at 173/220 ms and stays.
   - Verify: run `node /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r1-story-editor/probe2.mjs`. The last polite text after the solve must be the solve line, for both pointer and keyboard.

2. **[7 story · S01, brief §3.9] A hinted daily card never says "with help".**
   - Evidence: probe.json `dailyHintCard` after one hint shows:
     - title "Morning: 41 moths, 14 kinds";
     - lines "Thunder about. Best moth weather there is." and "Forty-one moths. I stop counting Rustics.";
     - only the stats ("Hints 1") admit help.
   - Screenshots: story-editor-daily-hint-card.png and shots/result-card-390.png.
   - Cause: index.html:4281 `line:on&&!nt&&NB?…` drops `notebook.helped` whenever the night has a note, and every daily has one. This is the builder's known gap.
   - Copy consequence: the most-played path is the only one that never says "with help". Tutorials and practice do say it (probe `t2card`: "Every bed is lit, with a little help. The garden settles.").
   - Fix: after index.html:4278, add `if(nt&&(hints||S().help))body.append(el('p','pz-line lb-a',NB.helped));`. This keeps a and b and closes the card with the helped line in muted italic.
   - Verified on a scratch copy (probe-patched.json).
   - Word count: the worst hinted card (night 25) has title 5 + note 19 + helped 16 = 40 story words, at the S04 daily cap, and 215 characters.
   - Verify: hint once on tonight's daily, then solve. The card ends with the helped line. An unhinted daily has no helped line.

3. **[7 story · S22, S10] The band repeats note a beside the card, so the same sentence shows twice.**
   - Evidence: in shots/result-card-390.png and shots/result-card-1240-dark.png, "Thunder about. Best moth weather there is." is both the band line and the card's first line. probe.json `dailyHintBand` confirms it.
   - Cause: `band()` runs at the solve (index.html:4274) and returns `meta.note.a` (index.html:4315). It hits every returning player's daily solve at 390×844 and wider.
   - Keep a on the card. At 360×640 the band has scrolled away (shots/result-card-360x640.png), and about ten of the b lines lean on a ("Two, pink as sugared almonds.", "So do her moths.", "says I shouldn't.").
   - Fix, part 1: replace index.html:4315 with `const band=()=>shell.setHook(!notesOn()?T.subtitle:done&&!S().revealed?(pf('moths')?U.comeIn:T.subtitle):meta.kind==='d'&&meta.note&&count(snap.book)?meta.note.a:NB.hook);`
   - Fix, part 2: at index.html:4458, change `if(k==='notes')band();` to `if(k==='notes'||k==='moths')band();`
   - Result: the hook's "The moths will come." becomes "The moths come in." in the same spot as they land. The band keeps the promise without repeating the card.
   - Verified on a scratch copy: band "The moths come in." under the card.
   - Verify: solve a daily at 390 and 1240 as a returning player. No sentence appears twice on screen.

4. **[7 story · S06, S22] The premise (Gran, her trap, her book, you in pencil) is invisible until the first daily solve.**
   - Evidence: probe.json `t1card`, `t2card` and `practiceCard` all read "Morning" / "Every bed is lit. The garden settles.".
   - The first frame (evidence/shots/matrix-anon-light-390.png) and the 1200×630 card mention no Gran, trap or book.
   - "The Moth Book" appears nowhere on screen; it is only in the REMIX GUIDE and a CSS comment.
   - Gran is explained only by the Gran's list dek, inside Contents.
   - A stranger who arrives on a Friday meets "Thunder about… I stop counting Rustics." with an unnamed "I" and no Gran.
   - Fix: change content.js:149-150 and index.html:300-301 to:
     - `solved: "Every bed is lit. Gran would call that a good night."` (11 words, 52 characters)
     - `helped: "Every bed is lit, with a little help. Gran would still call it a good night."` (16 words, 76 characters; the 90 cap holds)
   - Also update the locks at test/run.js:873 and :887.
   - Gran then reaches the first card a stranger sees, at under 30 s. Her "would" plants the absence that night 6 ("Gran would laugh") and night 35 ("Gran would pretend not to mind") pay off.
   - The "Morning" title then reads as looking back on the night, which fits better than "The garden settles".
   - Verify: solve tutorial 1 and the card names Gran. With Gran's notes off, the card has no line.

5. **[4/7 public-gallery risk · S12, S13] Night 19 can read as a slur out of context.**
   - Evidence: index.html:323 (content.js:172) reads "Thundery and sticky. The beans droop. A Chinese Character, dressed as a bird dropping.". Night 19 is 2026-12-25.
   - The moth is real and correctly named. A screenshot of the card or the Gran's list row, read by someone who does not know the moth, reads as a person being mocked.
   - Fix: change the note to `{ id: "lime-speck-pug", a: "Thundery and sticky. The beans droop.", b: "A Lime-speck Pug, dressed as a bird dropping.", tally: "52 moths, 17 kinds" }` (83 characters).
     - The Lime-speck Pug is a common UK garden moth known for resting like a bird dropping.
     - It also sets up night 23's "Pugs, she writes, and gives up.": you can name one pug, and Gran gave up on the rest.
   - Keep night 33's "Setaceous Hebrew Characters". After "Forty moths, half of them…" it can only read as a moth.
   - Verify: run `node test/run.js` (words group) and `name-lint --text` on CONFIG, then open Gran's list for the week of 2026-12-21.

6. **[7 story · S04] An offer button is over the cap, and neither offer button leads with a verb.**
   - Evidence: content.js:73 / index.html:224: `offerEasy` "A still night first" is 19 characters (the cap is 18, verb first). `offerToday` "Tonight's garden" leads with a noun. See shots/story-offer-390.png.
   - Fix: `offerEasy: "Try a still night",` (17) and `offerToday: "Stay with tonight",` (17). Keep `offerLine` as it is.
   - Verify: open a fresh device on a Friday or Saturday. Both buttons fit in one row at 360.

7. **[7 copy · S21] The conflict errors name the clash but not the next step.**
   - Evidence: shots/midplay-390.png shows "Two lanterns share column 8.". The strings are at index.html:186-192 (content.js:35-41). The house copy voice asks errors to say what to do next.
   - Fix:
     - `row`, `column`, `bed`: `"Two lanterns share {unit}. Move one of them."`
     - `touch`: `"The lanterns at {cell} and {other} touch. Move one of them."` (the worst case at 9×9 is 76 characters, two caption lines)
     - `full`: `"{Unit} has no open square left. Clear a dot in it."`
   - Verify: at 360, set two lanterns in a column, then a touching pair, then dot out a whole row. Each caption fits the two reserved lines.

8. **[7 story data] Night 29's text and tally disagree.**
   - Evidence: index.html:333 (content.js:182) says "Five moths and a Herald, asking after summer.", which reads as six. The tally is "5 moths, 3 kinds".
   - So the card says "Morning: 5 moths, 3 kinds", and 5 moths land on a 6×6 with 6 lanterns.
   - This is the only one of the 35 notes where prose and tally disagree.
   - Fix: change the tally to `"6 moths, 3 kinds"`.
   - Verify: test/run.js tally check passes, and the solve on 2027-01-04 draws 6 moths.

9. **[7 copy · S21, S10] The Reveal card drops the world's word.**
   - Evidence: story-editor-reveal-card.png shows core's "Solution shown" and "…Try another puzzle whenever you like." (index.html:2334-2335). Everywhere else the page says "garden".
   - The card is quiet, as it should be: no light, no moths, no tick in Gran's list.
   - Fix: change index.html:261 (content.js:110) to `shell: { revealed: "Every lantern shown", revealedText: "The answer is on the board. Try another garden whenever you like." },`. Core merges `text.shell` over its own TEXT (index.html:2483).
   - Verify: on a daily, open Contents, then Show the answer, and read the card.

10. **[7 help copy · S21, QB 48] The How to play example cannot show the "its bed" its caption promises.**
    - Evidence: story-editor-howto-example.png.
      - The lantern's bed is the top-left 2×2, entirely inside its 3×3, so no square is lit by the bed alone.
      - The caption (index.html:235) names row, column, bed and the eight squares.
      - The top-left and bottom-right blocks also share one tint, so they read as one bed.
    - Fix: replace index.html:4101 with `const r=i>>2,c=i&3,A=r===0||(r===1&&c<2),x=el('i',(A?'':'b')+(i===5?' l':A||r===1||c===1||(r<3&&c<3)?' o':''));`. Bed A becomes the top row plus two squares, and row 1, column 4 lights only through the bed.
    - Verified on a scratch copy (story-editor-howto-example-fixed.png). An ink outline round bed A would make it plainer still.
    - Verify: open How to play at 390 and look at the 1240 side column.

11. **[8 remix honesty · S15] "short" and "full" notebook modes are the same.**
    - Ruling: this is fine for players. Settings has Gran's notes on/off, and two lines a night have nothing to shorten. It is not a story failure.
    - The CONFIG comment still promises a difference. Evidence:
      - index.html:297 reads `mode: "full", "short" or "off"`;
      - engine.js:1195 takes all three values;
      - the game reads only "off" (engine.js:1024, index.html:4090).
    - Fix: change the comment at index.html:297 (content.js:146) to `// Gran's moth book. mode: "short" (on; "full" is the same here) or "off"`.
    - Leave the REMIX GUIDE alone. It is 2,998 of 3,000 characters.
    - Verify: check-page still shows the guide at 2,998 characters or fewer.

12. **[8 longevity · S21] After five weeks the colophon overflows: "Nights: 36 of 35".**
    - Evidence: index.html:4357 `done:count(snap.book)` counts every daily ever solved against `total` 35.
    - On night 36, Contents restarts at "Night 1 of 35" while the kicker says "Night 36" (index.html:4365).
    - It hits only the most loyal players.
    - Fix: replace that argument with `done:Object.keys(snap.book).filter(k=>dnum(k)>=dnum(today())-dnum(today())%NB.notes.length).length`, which counts the current 35-night book.
    - Verify: seed the store with 36 solved dates. The colophon then reads "Nights: 1 of 35".

**Further nits (not ranked)**
- **Settings label:** "Gran's notes" (index.html:231) names the narrator's pencil lines about Gran. "Moth book notes" (15 characters) is accurate.
- **Season:** the arc runs from early summer to autumn, but launches on 2026-12-07. "Warm, and the buddleia still in flower" lands on 2026-12-30. The weekday lock makes "tonight" feel real, so a winter player may notice. It is acceptable as fiction; just name it in the brief.
- **The 35-night loop:** from 2027-01-11 the season restarts. "My first one tonight" (Garden Tiger) and "Gran's record goes" repeat on nights 53 and 61. A second 35 notes, or a "next summer" framing, is owed before then.
- **Bed letters in hints:** hints name "bed E" while bed letters are off by default (shots/hint-rung3-390.png). The outline carries it for sighted players. This is the PLAYTESTER's call.
- **How to play:** it states the controls three times: the rule's last two sentences, the "Keys:" line and core's Controls list (shots/story-how-to-play-390.png).
- **Gran's list:**
  - Rows after tomorrow are blank (probe.json `log`, Sun 13).
  - The dek promises Gran's ink ticks, but only your tick is drawn.
  - With CONFIG `notebook.mode: "off"`, Contents still lists Gran's list with empty rows (index.html:4363-4365 checks `notes.length`, not mode).
- **Note 4:** "Hers is better." Better than whose drawing? The narrator never drew one. It is charming; leave it or make it "Mine is worse." if a + b stays at 90 characters or fewer.
- **Card buttons:** "Practice garden", "Tonight's garden" and "Next garden" lead with nouns. Core's own "Next puzzle" sets that convention, so this is acceptable.

## Story (STORY EDITOR)

The Moth Book's writing is the strongest on any @puzzle page.

**The notes.** There are 35 notes averaging 15 words, all at or under 89 characters for a + b (my count; test/run.js agrees).
- **Real moths:** every moth is a real UK species, correctly named and spelt. Among them: Heart and Dart, Peach Blossom, Buff-tip, The Uncertain, Peppered Moth, Burnished Brass, Spectacle, Old Lady, Canary-shouldered Thorn, Setaceous Hebrew Character and Clifden Nonpareil.
- **Season order:** they come in the right order for the season. Peach Blossom and Lime Hawk-moth come early. Garden Tiger and Old Lady come midsummer. Herald, Copper Underwing and Clifden Nonpareil come in autumn.
- **Weather:** it matches the weekday lanes every night. Mon/Tue are still or cool, Fri/Sat are thunder or rain, and Wed/Thu/Sun are warm.
- **Tallies:** they agree with the prose 34 times in 35. That includes the cross-night "Six hawk-moths this week" (Poplar 1 + Lime 1 + Privet 1 + Small Elephant 3) and night 6's single moth drawn as a single moth. Night 29 is the exception (fix 8).

**The arc.** The notes build an arc rather than repeat.
- Gran's record of 90 is set up on night 12 and falls on night 26 at 94. That is 74% of the way through: the two-thirds turn.
- The Garden Tiger Gran ticked "most summers" is the narrator's first, a true decline.
- The Peppered Moth is black in her book and pale tonight, which is real industrial melanism.
- The last weekend returns to her first page, "1974: one Heart and Dart", echoing night 1's six.
- Quotable lines: "Pugs, she writes, and gives up." and "Only an Uncertain. Gran would laugh."
- The ending's feeling, in one word, is "fond". It is one register throughout: warm, wry and lightly grieving. There is no humour in hints or errors.

**Voice.** The notes are a first-person diary (the "mine" of "Gran's list, and mine"), and all UI copy is plain imperative or present. I accept that as S01-compliant: the diarist is the player's character. "The moths will come" is a promise, not narration, so I accept it in the hook.

**Delivery is where it fails.**
- A stranger meets none of the premise until their first daily solve (fix 4).
- At 390 px and wider, the band repeats note a beside the card (fix 3).
- A hinted daily hides its help (fix 2).
- Screen-reader players never hear the solve line (fix 1).
- One moth name reads badly out of context (fix 5).

**The builder's questions:**
- **Short vs full:** fine for players; it needs a comment fix only (fix 11).
- **After a hint:** it is a must failure of S01's "with help" rule. Keep a and b and add the helped line (fix 2).
- **Notes off:** the tally leaves both card and share (probe `wedOffCard`: title "Every bed has its lantern", share "no hints · @puzzle").
- **Non-daily boards:** there are no notes on tutorials, practice or codes (probe `t1card` and `practiceCard`; index.html:4141-4145 sets `note` only for kind `d`).
- **Weekday lock:** it holds. Gran's list shows Mon 7 "Gran's trap out on the lawn" and Fri 11 "Thunder about". The guard is at index.html:4074-4075, and `dailyStart` 2026-12-07 is a Monday.
- **"Gran's" in claude:search:** it is intended. It is a fictional name, and it gives away no twist.

## Quality bar (story-applied rows)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 11 | ★ | C/S | PASS | name-lint PASS on 13 surfaces; moth names are species names; test/run.js words group runs name-lint on every CONFIG word |
| 16 | | C/S | PASS | name-lint: no health/brain claim or scarcity; notes make no claims |
| 57 | ★ | C/S | PASS | no visitor-written story text: codes carry beds and givens only (engine.js:970-1000), kicker "A friend's garden · {size}" |
| 62 | ★ | A/S | PASS | `<title>` "Lantern Beds" matches text.title (meta-check) |
| 63 | ★ | A/S | PASS | claude:search: 3 sentences, 404 characters, no twist; "Gran's" is the fictional character, intended |
| 64 | ★ | A/S | PASS | first frame: kicker "First light · 1 of 5", title and 12-word hook, no story spoiler (matrix-anon-light-390.png, card-1200x630-light.png) |
| 66 | ★ | P/S | PASS | share text "Night 5 · Thundery night / curve / 1 hint · 41 moths, 14 kinds · @puzzle": no grid, honest hints; tally dropped when notes are off (probe) |

## Story (S01-S22)
| # | Level | Status | Evidence |
|---|---|---|---|
| S01 | must | FAIL | no "!", emoji, "AI" or "fail"; British spelling; diary "I" accepted. But a hinted daily card has no "with help" (probe `dailyHintCard`; index.html:4281) |
| S02 | must | PASS | note a at night start (band, index.html:4315), b at the solve (card), list ticks on solve; no timers, no bare Next |
| S03 | must | PASS | first screen is board plus a 12-word, 62-character hook (matrix-anon-light-390.png) |
| S04 | must | FAIL | `offerEasy` "A still night first" is 19 characters (cap 18) and noun-first; other caps hold (a + b ≤ 89, card ≤ 29 words, hook 12/62) |
| S05 | must | PASS | concrete lantern and beds plus one oddity ("The moths will come"); no question, no superlative, no twist |
| S06 | stretch | FAIL | first solve-earned beat is generic ("The garden settles"); the premise first lands at the first daily solve; arc turn at night 26 (74%) is good |
| S07 | must if twist | N/A | no twist; the arc's payoffs (record night 26, first page night 34) are planted (nights 12, 1) |
| S08 | must if twist | N/A | no twist |
| S09 | must | PASS | title, claude:search, first frame and share hold no payoff; tally only |
| S10 | must | PASS | the daily card closes the hook's loop ("will come" → "Morning: 41 moths") with moths in band and board, one door (Gran's list), one primary; Reveal is quiet (story-editor-reveal-card.png) |
| S11 | stretch | PASS | one warm, wry, wistful register; hints and errors are plain |
| S12 | must | PASS | Gran: no ethnicity, accent or illness as twist; age only as detail ("hand gets smaller"). Night 19 misread risk → fix 5 |
| S13 | must | PASS | all-ages; no real people, brands or towns; "Clifden" only inside a species name |
| S14 | must | PASS | name-lint clean; no "X-style"; list UI is a plain ruled page |
| S15 | must | PASS | Settings "Gran's notes" on/off; journal "Gran's list, and mine" readable with notes off; no interrupting story cards; short = full (fix 11, comment only) |
| S16 | must | FAIL | win card is a dialog (focus "Next garden", describedby note b), but the solve line is overwritten in the polite region in the same task (probe2.json) |
| S17 | must | PASS | `text.ui.comeIn` "The moths come in." is the alternative; reduced motion paints the end state (reduced-owner-step-win.png); band swap is a snap |
| S18 | must | PASS | every string goes through `el()` with textContent (index.html:4077); no HTML strings, no `~~` |
| S19 | must | PASS | selfTest proof 9: full, short and off give the same daily board (engine.js:1287-1288); engine-test PASS |
| S20 | must | PASS | test/run.js:211-215: over-long note, link, 13-word hook and over-long tally each give a CONFIG path and a fix |
| S21 | must | FAIL | conflict errors give no next step (midplay-390.png); Reveal card says "puzzle" (index.html:2335); How to play example cannot show "its bed" |
| S22 | stretch | PASS | a specific real detail per night (melanic Peppered Moth, Old Lady on the shed door); Gran's habit ("she writes"); ending feeling "fond" |

Rows: 29 (22 story plus 7 quality bar). 22 PASS, 5 FAIL (S01, S04, S06 stretch, S16, S21), 2 N/A, 0 OWED.

LENS VERDICT: NO-GO
