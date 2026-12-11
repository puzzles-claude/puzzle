# Critic report: Lantern Beds (New) — NO-GO (partial: STORY EDITOR lens only)

**Page:** /home/user/puzzle/games/lantern-beds/page/index.html · **Evidence:** /home/user/puzzle/games/lantern-beds/page/review/round-3/evidence/evidence.json, plus my probes in /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r3-story-editor/ (probe-a-390.json and probe-a-360.json: the story tour; probe-stuck.json: the "Stuck?" toast; probe-clock.json: the second pass through the book; probe-ax.json: dialog descriptions; fit3.out: caption fit with fonts at 320/360/390; emu-t1.json: emulator run on ports 6145/6146; patched/index.html with probe-patched.mjs: the proposed fixes, tried on a scratch copy only) · **Lenses:** STORY EDITOR (§3.3) · **Date:** 2026-12-11
**Scores:** story musts 16/17, stretch 3/3 · story-applied quality-bar rows 7/7 (11, 16, 57, 62, 63, 64, 66). The other lenses score ★, non-★ and craft.
**Verdict:** partial. NO-GO for this lens because S21 fails. If a stranger takes a hint on tutorial 1, the very first result card prints the same sentence twice and contradicts itself: "Every bed is lit. Gran would call that a good night." followed by "Every bed is lit, with a little help. Gran would still call it a good night." Changing one CONFIG string closes it and saves 8 B.
**Core-side (not counted):** core's `shell.win({ line })` does not use its line as the dialog's description, so only the page's daily cards are described (fix 2 is a CORE-WORKAROUND until core 0.2.1). Core clamps the caption to two lines, which is a fair limit.
**Owed before public release:** nothing from this lens. There is one dated item: fix 3 must land before 2027-02-05 (night 61).

My round-2 fixes all held. Fix 3 holds with one regression. That regression is my own: round 2 told the builder to make tutorial 1's line the same as `solved`. The writing is still the best on any @puzzle page, and the five tutorial lines now give the first five minutes a story.

## Previous fixes

| R2 fix | What | Status | Evidence |
|---|---|---|---|
| 1 | Hint "why" lines fit two caption lines | HELD | index.html:280-292 verbatim; test/run.js:374 and :382 limit 88 (longest 85 over 8,085 steps); fit3.out: all 11 templates fit at 360 and 390 at sizes 8 and 10; T1 rung 2 "Row 2: only column 2 is free of light and dots. Its lantern goes there." is uncut in the real viewer (story-editor-emu-t1-hint-why-anon-390.png) |
| 2 | "Stuck?" offer as a toast | HELD | index.html:4473. After three clashes, "Stuck? Hint shows where to look." shows in full at 320, 360 and 390, then the clash line comes back after 6 s (probe-stuck.json; story-editor-stuck-toast-320x640.png) |
| 3 | One line per tutorial | HELD, with regression R1 | five different lines on T1-T5 (probe-a-390.json `tut`); SPEC engine.js:1207; fixture test/run.js:213; guide index.html:20. A hinted T1 card repeats itself (R1, fix 1) |
| 4 | 35-night loop, the fallback | HELD | nights 18, 21 and 26 b (index.html:442, :445, :450). Kicker = Contents on 2027-01-11, -28, -31 and 02-05: Night 1, 18, 21, 26 in both places (probe-clock.json). One a-line I missed in round 2 is fix 3 |
| 5 | Dek claims only what is drawn; pencil tick | HELD | index.html:335 "Gran's book is in ink, from 1974 on. Mine is in pencil."; muted tick (story-editor-grans-list-390.png) |
| 6 | Controls stated once | HELD | index.html:4271 `controls: false`. How to play has the example, the caption, the rule and one Keys line, with no "cell" (probe-a-390.json `howTo`) |
| 7 | `notQuite` never false | HELD | index.html:372 "Every lantern is set, but some are wrong. Check my marks shows which." |
| 8 | Note 4 | HELD | index.html:428 "I copy Gran's margin drawing. Hers is better." |
| nits | "Play this one"; loupe tip; one solve phrasing | HELD | :333; :342 (76 chars, fits as a toast at 320 per fit3.out); :323-324 "Every bed is lit." |
| nit | Short phones: H put the hint below the fold | HELD | `unquiet()` and `lift()` (index.html:4433); story-editor-emu-t1-hint-why-anon-390.png shows the caption in view after H |
| R3 (r2) | Builder's evidence shots | PARTLY | result-card-1240-dark.png is fixed (card, no stray lede). page/shots/story-band-note-390.png still shows the solved band "The moths come in." rather than a night's note a (nit 4) |

## Regressions

- **R1, from my round-2 fix 3: a hinted tutorial 1 card says the same thing twice and contradicts itself.**
  - `notebook.tutorials[0]` (index.html:416) equals `solved` word for word. `win()` appends `helped` below any hinted tutorial line (index.html:4560).
  - So a hinted T1 card reads "Every bed is lit. Gran would call that a good night." / "Every bed is lit, with a little help. Gran would still call it a good night."
  - Seen in Playwright at 360×640 and 390×844 (story-editor-t1-hinted-card-360x640.png) and in the real viewer as anon (story-editor-emu-t1-hinted-card-anon-390.png). Fix 1.
- **No other story regressions.** The new Restart status ("Board cleared. Undo brings every mark back.") and the broken-link line are in voice. The night-garden redesign leaves one stale phrase in claude:search (nit 3).

**Declined items:** BUILD-NOTES declines nothing from this lens. On the owner's open Reveal ruling: the card's "The answer is on the board." stays true with either lantern look.

## Top fixes (by player impact)

1. **[5 first minute · S21 (S01's "with help"); regression R1] The first card a helped stranger sees repeats one sentence and contradicts itself.**
   - **Evidence:**
     - probe-a-360.json and probe-a-390.json `tut[0].card.lines`: "Every bed is lit. Gran would call that a good night.", then "Every bed is lit, with a little help. Gran would still call it a good night."
     - Screenshots: story-editor-t1-hinted-card-360x640.png; story-editor-emu-t1-hinted-card-anon-390.png (emulator, anon, ports 6145/6146).
     - It is reached by H, the bulb, or the 90-second "Stuck?" offer on a one-tap board.
   - **Fix:**
     - index.html:416 (and content.js, the same `notebook.tutorials[0]`): `"Gran's lanterns. She lit them for the moths.",`
       - 44 characters, 8 words; one line at 360.
       - It keeps Gran on the first card and says whose lanterns these are and why. "She lit" quietly plants her absence before T2's "still sits by the shed".
       - The hinted card then reads the premise first, then the help line.
     - test/run.js:899: add `&& !tl.includes(st.solved) && !tl.includes(st.helped)` to the condition, and append ", and none repeats solved or helped" to its label.
     - Bytes: −8 B.
   - **Verify:** I applied this to a scratch copy (patched/index.html, probe-patched.mjs).
     - The hinted T1 card reads "Gran's lanterns. She lit them for the moths." / "Every bed is lit, with a little help. Gran would still call it a good night.", with both lines unscrolled at 360×640 (story-editor-proposed-t1-hinted-360x640.png).
     - `__qa.errors` and `__qa.warnings` are empty. On the page, rerun `node test/run.js --only=words`.

2. **[3 screen reader · S16 (parity with dailies)] The five tutorial lines, which are the premise before the first daily, are never spoken when their card opens.**
   - **Evidence:**
     - probe-ax.json (CDP AX tree): the T1 and T2 dialogs are named "Morning" with description `null`, and focus goes to "Next garden".
     - The daily dialog is described by note b ("Forty-one moths. I stop counting Rustics."), so screen-reader players get every night but not the first five minutes (owner ruling 9).
   - **Fix:** replace index.html:4575 `if (nt) d.setAttribute('aria-describedby', 'lb-b'); // described by note b` with:
     ```
     const ln = nt ? d.querySelector('#lb-b') : d.querySelector('.pz-line'); // CORE-WORKAROUND: core's win() leaves its line undescribed
     if (ln) { ln.id = 'lb-b'; d.setAttribute('aria-describedby', 'lb-b'); } // note b, or the tutorial's (or solved/helped) line
     ```
     - Bytes: +107 B. Pay for them from GAME comments: shorten index.html:4555 to `if (nt) { // note b in ink` (about −48 B) and :4582-4583 to `// -- the light (JUDGE §3.8): halos in reading order, then moths from the nearest edge` (about −90 B).
   - **Verify:** probe-patched.mjs on the scratch copy:
     - T1 is described by "Gran's lanterns. She lit them for the moths."
     - T2 is described by "Her moth trap still sits by the shed, under a sack."
     - The daily is still described by note b. No page errors.

3. **[7 story · owner ruling §2 fix 4; dated: before 2027-02-05] On the second pass, night 26 still claims a record.** I missed this in round 2: my fallback rewrote only night 26's b line.
   - **Evidence:**
     - On 2027-01-01 (night 26), "Thunder all evening. The best night yet, I think." is followed by 94 moths.
     - On 2027-02-05 (night 61) the same card comes back word for word, and 94 only ties the earlier best (probe-clock.json `2027-02-05.card`).
     - The ruling says "nothing may claim a first or a record falling again".
   - **Fix:** index.html:450 (content.js `notes[25].a`): `a: "Thunder all evening. Moths at the window already.",`
     - 49 characters, so a + b = 86. Present tense, a concrete detail, no record claim.
     - b ("Ninety-four moths: past Gran's best.") still lands the record on the first pass.
     - Bytes: 0.
   - **Verify:** `node test/run.js --only=words`. Run a Playwright clock at 2027-01-01 and 2027-02-05 and confirm neither card claims "best yet".

**Further nits (not ranked)**
1. **`trial` at 320 px.** At 320 the New moon `trial` line runs to three lines and is cut: "…leave column 8 no free square. Dot it." is 85 characters (fit3.out). Only New moon practice and friend codes reach it.
   - Change index.html:291 to `trial: "A lantern at {cell} soon leaves {unit} no free square. Dot it.",`. That is 73 characters at size 8 and 76 at size 10, and it fits at 320, 360 and 390 (fit-cand.mjs). −11 B.
   - At 320, size-10 friend codes also cut `attackTouch` and `touch`. That is rare; leave it.
2. **Teach "dot" in the rule.** The rule never says "dot", yet every hint ends on it ("Dot it.", "Dot the rest of column 1."). It also uses "hold" twice in one sentence.
   - index.html:267: change "Hold or drag to mark squares that cannot hold one." to "Hold or drag to dot the squares where no lantern can go." That makes 49 words; +6 B.
3. **claude:search overstates the solve on the night board.** index.html:7 says "The patterned beds glow violet when the moths come in at the solve". In fact the lanterns and their halos glow violet and the beds keep their tints (win-anon-step-win.png).
   - Change the phrase to "At the solve the lanterns glow violet and the moths fly in". −8 B; still 3 sentences, under 600 characters.
4. **Builder's evidence.** Reshoot page/shots/story-band-note-390.png on a returning night mid-play, where the band shows note a (for example Thursday's "Buff-tips on the egg box, posing as twigs.", probe-a-390.json `yStart`).
5. **Cross-lens, for PLAYTESTER fix 6.** On a hinted daily at 390×551 (the anon frame) the "with a little help…" line sits fully under the action bar. At 390×592 (the owner frame) its second line is cut (story-editor-hinted-daily-390x551.png; probe-551.mjs).
   - The visible card is still truthful: title, note a and note b, no praise. So this is not a story failure.
   - PLAYTESTER should rule whether "Gran's line" in their fix 6 meant this line.

## Owner's levers, from the story side (ART DIRECTOR judges them)

- **Moth tally as the headline:**
  - The card already makes the tally its title ("Morning: 41 moths, 14 kinds").
  - The share still leads with time: line 2 is the curve and "0:02", and the tally comes last.
  - The story supports leading with the morning count, which would put the Moth Book into every pasted result. The exact change is at index.html:4567: `text: T.title + ' · ' + meta.kicker + '\n' + (tl ? fill(U.morningTally, { tally: tl }) + '\n' : '') + PZ.shell.shareCurve(bars) + ' ' + time + ' · ' + [hw, '@puzzle'].join(' · '),`
  - About +25 B. Still no grid and no URL (★66). With notes off it falls back to two lines.
- **No Lantern/Dot toggle:** story-neutral to positive. The rule ("Tap a square to set a lantern. Hold or drag…") becomes always true, and three UI strings go (`tool`, `toolLantern`, `toolDot`).
- **The Mon–Sun strip:** keep it. Its weather icons are the diary's weather, and the notes are locked to it.

## Story (STORY EDITOR)

**The notes.** The 35 notes are unchanged apart from nights 4, 18, 21 and 26.
- They are still the best writing on any @puzzle page.
- Every moth is a real UK species, correctly spelt.
- Tally and prose agree 35 times in 35.
- The weather follows the weekday lanes, and the lock still holds on the second pass: 2027-01-28 is Thursday's night 18, 2027-02-05 is Friday's thundery night 26.
- The arc still builds: Gran's ninety is planted on night 12 and passed on night 26, followed by the melanic Peppered Moth and her first page on night 34.
- "Pugs, she writes, and gives up." is still the line a player will quote, and the ending's feeling is "fond".

**The first five minutes are now a story.** This is the round's real gain. The five tutorial lines go Gran → her trap under a sack → her book since 1974 → my pencil → "Tonight the trap goes out on the lawn again."
- That line hands off exactly to night 1's "Gran's trap out on the lawn, her book on my knee." Owner ruling 9 is met for sighted players.
- Fix 2 extends it to screen-reader players.
- Fix 1 removes the one wrong note, which sits on the most-seen card.

**Delivery holds:**
- The 12-word hook is on the first frame.
- Every phone shows the full hint "why" lines and the full "Stuck?" offer.
- The band turns "The moths will come." into "The moths come in."
- A hinted card says "with a little help".
- Reveal is quiet ("Every lantern shown" / "The answer is on the board…").
- Notes off drops the tally from the card and the share.
- The kicker and Contents agree past night 35.

**Caps hold:**
- Hook: 12 words, 62 characters.
- Notes: a + b at most 89 characters.
- Worst hinted daily card: 40 story words (night 25), at the cap.
- Tutorial lines: at most 79 characters.
- Buttons: at most 17 characters, verb first.

## Quality bar (story-applied rows)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 11 | ★ | C/S | PASS | name-lint PASS on 13 surfaces (gather.log); test/run.js words: name-lint clean on every CONFIG word |
| 16 | | C/S | PASS | name-lint: no health/brain claim or scarcity; the notes make no claims |
| 57 | ★ | C/S | PASS | no visitor-written story text; codes carry beds and givens only; kicker "A friend's garden · {size}" (index.html:322) |
| 62 | ★ | A/S | PASS | `<title>` "Lantern Beds" = text.title (meta-check) |
| 63 | ★ | A/S | PASS | claude:search 3 sentences, 476 chars, no twist; "Gran's" intended; one stale phrase (nit 3) |
| 64 | ★ | A/S | PASS | first frame: kicker "First light · 1 of 5", title, 12-word hook, no spoiler (matrix-anon-light-390.png, matrix-owner-dark-1240.png) |
| 66 | ★ | P/S | PASS | share "Lantern Beds · Night 5 · Thundery night / ▁▁▂▃▄▅▅▆▇█ 0:02 / 1 hint · 41 moths, 14 kinds · @puzzle"; no grid or URL; no tally with notes off (probe-a-390.json `offCard`) |

## Story (S01-S22)
| # | Level | Status | Evidence |
|---|---|---|---|
| S01 | must | PASS | no "!", emoji, "AI" or "fail" in CONFIG (test/run.js:891-893); British spelling; every hinted card carries "with a little help" (probe-a `tut[2]`, `dailyCard`, `practiceCard`) |
| S02 | must | PASS | tutorial line, note b and tick keyed to the solve; note a at night start; no timers or bare Next |
| S03 | must | PASS | first screen = board + 12-word, 62-char hook (matrix-anon-light-390.png, w320-anon-light-320.png) |
| S04 | must | PASS | hint why ≤ 88 (max 85; size 10 at most 88); notes ≤ 89; tutorial lines ≤ 79; hinted daily ≤ 40 words; buttons ≤ 17 |
| S05 | must | PASS | concrete lanterns and beds plus one oddity ("The moths will come."); no question, superlative or twist |
| S06 | stretch | PASS | first beat at the T1 solve (one tap); five escalating tutorial beats; record planted at night 12 and passed at night 26 (74%) |
| S07 | must if twist | N/A | no twist; the arc's payoffs are planted (nights 12, 1) |
| S08 | must if twist | N/A | no twist |
| S09 | must | PASS | title, claude:search, first frame and share hold no payoff; tally only |
| S10 | must | PASS | card closes the hook's loop; one door (Gran's list); Reveal quiet with "garden"; second pass consistent (probe-clock.json), fix 3 dated |
| S11 | stretch | PASS | one warm, wry, wistful register; hints and errors plain |
| S12 | must | PASS | Gran: age and absence as detail only ("Gran's hand gets smaller in later pages"), never a twist or clue |
| S13 | must | PASS | all-ages; no real people, brands or towns in the story; Eendebak only in Credits |
| S14 | must | PASS | name-lint clean; no "X-style"; the list is a plain ruled page |
| S15 | must | PASS | Settings "Moth book notes" on/off; journal "Gran's list, and mine"; mode short/off; Close on every card |
| S16 | must | PASS | win card is a dialog; Esc closes; the solve line is assertive; dailies described by note b; tutorial cards undescribed (fix 2) |
| S17 | must | PASS | "The moths come in." alternative; reduced motion paints the end state (reduced-owner-step-win.png) |
| S18 | must | PASS | all text through `el()`/textContent (index.html:4209-4215); no HTML strings |
| S19 | must | PASS | engine-test: "notebook mode short and off give the same daily board" |
| S20 | must | PASS | test/run.js:211-215 fixtures incl. "CONFIG.notebook.tutorials[1] must be text of 1 to 90 characters" |
| S21 | must | FAIL | hinted T1 card: "Every bed is lit. Gran would call that a good night." then "Every bed is lit, with a little help…" (story-editor-t1-hinted-card-360x640.png); all other copy passes |
| S22 | stretch | PASS | a specific detail every night; Gran's habit ("she writes", "Gran would…"); ending feeling "fond" |

Rows: 29 (22 story plus 7 quality bar). 26 PASS, 1 FAIL (S21), 2 N/A (S07, S08), 0 OWED.

LENS VERDICT: NO-GO
