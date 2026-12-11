# Critic report: Crossing Notes (New) — GO (partial: STORY EDITOR lens only)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html (304,945 B) · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-3/evidence/evidence.json, plus this lens's own runs: local Chromium over file:// with a fake clock, node:vm, and one emulator run in the real viewer as anon on ports 6165/6166 (report /opt/frame-emulator/run/look-uuPoqi/report.json). Scripts and raw output are in /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r3-story-editor/: arc-pw.js (→ arc-pw-L/C/S/D.json), chip-pw.js, gift-fault-pw.js (→ gift-fault-pw-G/M/F.json), help-pw.js, offer-pw.js, story-node.mjs, emu-story.js, short-card-pw.js, card-sweep.js, card-measure.js · **Lenses:** STORY EDITOR (§3.3) only, so the verdict is partial · **Date:** 2026-12-11
**Scores (this lens):** story musts 19/19, stretch 2/3 · quality-bar rows applied to story strings: ★ 6/6, non-★ 1/1
**Verdict:** GO (partial). Every story must row passes, and all six round-2 fixes held. The arc plays in order for late starters, current players and returners. A late starter's card leads to the next week. The archive label shows on phones. The story has not regressed. One new problem: on a phone in the anon viewer, the plant and reveal lines touch the button bar. This is fix 1. It is a layout fix, not a story gate.
**Core-side (not counted):** none for this lens.
**Owed before public release:**
- A real screen-reader pass of the result card, by a person with VoiceOver or NVDA. `aria-describedby` resolves to the note and then the solved line.
- A same-day real-place check of "Merrin Reach", done by a person alongside the trademark search (check 10).
- The owner sets `shareUrl` at publish (round-2 ruling 6.5; not failed here).

## Previous fixes (round 2, this lens)

| Round-2 fix | Status | Evidence now |
|---|---|---|
| 1 Undo chip covers Contents after Start again | HELD | chip-pw at 390×640 (mid-solve and solved), 360×640, 390×551 and 320×568: the chip sits in `.cn-dock` at y 499–588 as a 67×48 pill. The ≡ hit test returns `menu`, the chip overlaps no button or gridcell, and a tap restores 3 or 33 moves. In the real viewer as anon (390×551): `menuHit: "menu"`, chip [162,499,67,48] (story-editor-emu-anon-restart-390.png). |
| 2 `firstWeek` "2026-12-07" | HELD | index.html:453. arc-pw C: Sat 12 Dec, week 1 solved, status "Next crossing on Monday."; Mon 14 Dec, a reload opens `h:2:tea-hatch` with the hook "Nkem’s tea hatch opens at seven. Today it has no spoons."; 0 errors. In the real viewer today (Fri 11 Dec), the status after the solve reads "Next crossing on Monday." (story-editor-emu-anon-after-close-390.png). |
| 3 Late starter's card points away from the arc | HELD | arc-pw L (2027-02-08): the cards for weeks 1–5 end "Go to week 2" … "Go to week 6", and week 6 ends "Make a gift". arc-pw C (21 Dec): after week 2 the after-row shows "Go to week 3" (story-editor-late-week1-card-390.png, story-editor-late-week6-card-390.png). |
| 4 "From the archive" never shows on a phone | HELD (one desktop nit, fix 3) | arc-pw L replay: the status reads "Merrin Reach crossword · Week 6 · From the archive" while the kicker is hidden (story-editor-replay-start-390.png). The viewer as anon shows the same for week 1 (story-editor-emu-anon-restart-390.png). At 1240 the status repeats the kicker and is cut short: "…Week 1 · From the..." (story-editor-replay-1240.png). |
| 5 `shareUrl` empty | HELD as ruled | Left empty (index.html:607). BUILD-NOTES records the dummy-URL test: the wrap switches to `wrapUrl`, and the pasted message still opens. Not re-raised (round-3 ruling). |
| 6 The maker shows the note error too early | HELD | gift-fault-pw M: a fresh maker shows no error, and the Back tab shows only "Use 5 to 20 words.". After Fold and copy is tried: "Write a note for the back.". With five words and no note, the line stays until a note is written. |

**Round-2 nits:**
- Done:
  - "Next crossing on Monday." (index.html:346);
  - README.md:239 now describes the catch-up arc, and the "reshuffle" line is gone;
  - the story budget held: endings 57–76 words, weeks 79–99 story words.
- Not done, and still nits (below):
  - `ui.result` "Result";
  - `hints.check`.

**Declined items:** none of this lens's fixes was declined.

**Regressions:** none in story or copy. I diffed CONFIG and GAME against the round-2 page (build scratch `r2/r1/index.html`). The copy changes are:
- help[0] "Fill the crossword…";
- the kicker "Merrin Reach crossword · Week {n}";
- `messageEmpty`, `nextWeek` and `tip`;
- the new `offer`.

All read cleanly. Removing the CONFIG comments dropped no story fact the REMIX GUIDE lacks: "cast[0] signs the notes" and "firstWeek (a Monday)" are in the guide at index.html:18 and :23.

## Top fixes (STORY EDITOR, by player impact)

1. **[3 · cross-lens: Playtester/Art Director; JUDGE §3.10, round-1 playtester fix 4; delivers S07/S10] In the anon phone frame, the plant and reveal lines run under the button bar, and Time/Help vanish.**
   - Why it matters: this frame (390×551, what a stranger sees on Claude Explore on a 390×844 phone) shows the week-4 and week-6 cards 57 px too tall. They are the two weeks that carry the arc.
   - Evidence:
     - card-sweep.js on the shipped page at 390×551, weeks 1–6, gives overflow `8 8 0 57 8 57` px.
     - In weeks 4 and 6, the line's last row (469–486) runs under `.pz-acts` (top 481). The twist itself reads "alwavs addressed to the tea hatch.", with its descenders cut (story-editor-week6-line-390x551-3x.png, story-editor-week6-card-390x551.png, story-editor-week4-card-390x551.png).
     - The stats row (501–526) is fully hidden, and nothing shows that the card scrolls.
     - Week 2's card covers Teodor's signature.
     - At 320×568, weeks 2, 3, 4 and 6 overflow by 24–98 px.
     - The round-1 fix was verified on week 1 only (a 2-row line). Weeks 4 and 6 have 4-row lines (159 and 195 characters), which JUDGE C3 fixes word for word, so the copy cannot be cut.
   - Fix (CSS only):
     - index.html:164 (ui-src/style.css:117): `max(240px,` → `max(250px,`.
     - index.html:190 (ui-src/style.css:143), inside the existing `@media (max-height:699px){…}`:
       - change `:is(.pz-curve,.pz-share)` to `:is(.pz-curve,.pz-share,.pz-kick)`;
       - append `.pz-dlg .pz-line{font-size:15px;line-height:20px}` before the media block's closing brace.
     - On short frames the card's kicker goes, but the back still says "FROM TEODOR". 15 px is already in the type scale.
   - Bytes: +58 B from the 169 B headroom. It need not wait for core 0.2.1.
   - Verify: `node card-sweep.js '<the css>' exact` (scratch). With the CSS injected:
     - 390×551, 360×640 and 390×640 give `0/LSG` for all six weeks: line clear, stats clear, signature uncovered.
     - 320×568 gives 0 for weeks 1–5 and 20 px for week 6 (stats only; the line is clear).
     - See story-editor-week6-card-390x551-proposed.png: the whole reveal, "Time 0:02 Help no hints", and "Teodor" uncovered.

2. **[7 · S22, S07 continuity] Week 4's note says "OWL is the shortest word I have set here", but week 2 set MUG, also three letters.**
   - Evidence: index.html:534 versus index.html:487. A player who reached week 4 in order has solved MUG two weeks earlier, and "I have set" reads as his whole run of crossings.
   - Fix: index.html:534 and content.js:298. Replace `OWL is the shortest word I have set here,` with `OWL is the shortest word on this sheet,`.
     - The note becomes 43 words (cap 60) and the ending 73 (cap 80).
     - "Sheet" is the page's own word ("The sheet turns over").
   - Bytes: −2 B.
   - Verify:
     - the word-count snippet gives night-crossing note 43;
     - `Engine.selfTest` 21/21 with unchanged layout digests (story-node.mjs: digests do not read notes);
     - `__qa.errors` stays empty.

3. **[7 · S21, ruling 4] At 1180 px and wider, Start again on a solved week puts the kicker in the status as well. It is cut to "Merrin Reach crossword · Week 1 · From the..." right under the header that already shows it.**
   - Evidence: story-editor-replay-1240.png; arc-pw D: `status` equals the kicker.
   - Fix: index.html:3565 (ui-src/game.js:315). Change `puz.kicker.includes(T.repeat) ? puz.kicker : U.restarted` to `puz.kicker.includes(T.repeat) && innerWidth < 1180 ? puz.kicker : U.restarted`.
   - Bytes: +20 B. This can wait for core 0.2.1, which frees 451 B when CORE-WORKAROUND 1 goes (index.html:3304-3306).
   - Verify (arc-pw D, then L):
     - at 1240 the status reads "Started again." and the kicker ends "· From the archive";
     - at 390 the status still reads "Merrin Reach crossword · Week 6 · From the archive".

4. **[7 · S22] In The backs so far, the solved line and the signature are set in the UI sans. The card and the back set the same lines in Newsreader italic, so the journal reads like a different letter.**
   - Evidence: story-editor-emu-anon-journal-390.png shows the hook and note in italic serif, then "Teodor" and "Yuki rings the bell twice…" in Archivo. The rules: index.html:178 styles `.cn-note`/`.cn-hook` only, and :116 `.cn-sig` sets alignment only.
   - Fix:
     - index.html:3652 (ui-src/game.js:402): `h('p', {}, f(p, 'solved'))` → `h('p', 'cn-note', f(p, 'solved'))`;
     - index.html:178 (ui-src/style.css:131): add `,.pz-dlg .cn-sig` to the selector list. The `.pz-dlg` scope leaves the back's 24 px line height untouched.
   - Bytes: +23 B. This can wait for core 0.2.1.
   - Verify: open The backs so far after week 1. "Teodor" and the solved line are italic serif, and "Also that week" stays muted sans.

**Bytes for all four:** +99 B of the 169 B headroom; 70 B stay spare. If headroom is needed elsewhere first, fixes 3 and 4 go after the core migration and fix 1 stays.

## Story (STORY EDITOR)

**The arc holds end to end.** The fake-clock runs:

| Player | Date | What happened |
|---|---|---|
| Late starter | 2027-02-08 | Weeks 1→6 in order, each card handing on to the next week. A reload after week 1 lands on week 2. Every plant comes before the reveal: Nkem's two flashes in week 2, the letter on the shelf in week 3, "Three flashes would mean come across" in week 4, "Friday came and went" in week 5. |
| Launch-weekend player | 12/14 Dec | Gets the true "Next crossing on Monday.", then week 2. |
| Current player | 21 Dec | Gets week 3. |
| Mid-arc returner | 2027-02-01 | Gets week 3. |
| All six solved | returning | Sees the week-6 back and "That’s every crossing so far.". Contents has no stray "Go to week". A replay is labelled "From the archive" on the phone status line. |

- No kicker goes above Week 6.
- Story off gives a "SOLVED" card, a back with only "Merrin Reach crossword · Week 1", and a titles-only journal (arc-pw S).
- Faults in copies of the page:
  - a 73-word note, `on: "sloved"`, `mode: "loud"` and a 104-character hook each play story-off with 81 cells and name the field in `__qa.errors` (gift-fault-pw F);
  - `selfTest` passes 21/21, with identical layout digests in short, full, off and stripped modes (story-node.mjs).

**What lands, read fresh:**
- The six hooks still name a place or object plus one oddity, in 8–11 words.
- The notes each pay off a clue the player has just typed.
- The tide sign-off climbs to "higher than I would like" as week 6 floods.
- The week-6 lines match JUDGE C3 word for word (index.html:579-580).
- The reveal is tender, with a soft door. The "I should have realised" sentence writes itself: Teodor fussed over LETTER longest; Nkem flashes to him every morning; three flashes mean come across.
- Hamid's "It will hold." is the cast's one verbal habit.
- The quotable line is still "From the far bank the green lamp looks like a star somebody kept."
- The demo gift from Kit is warm and specific: the kite in the oak, the leaky tent, the missed train and the café. A visitor's gift is labelled on the envelope, in the hook slot, on the card line, on the back and under Your gifts (story-editor-visitor-card-390.png).

**Delivery** still honours acceptance test 9 (offer-pw):
- No note or beat shows between the first tap and the solve. At 390 the only text is the clue.
- At 1240 the band keeps the week's hook, which is the first-frame premise, as accepted in rounds 1–2.
- The new "Stuck?" offer is help copy, not story.
- Reveal gives the quieter "Solved with help. The boat pushes off on time all the same." with the halo at opacity 0 (help-pw).
- Reduced motion paints the turned sheet (reduced-owner-step-win.png).

**Copy voice:**
- British spelling, plain present tense, no "!", no emoji, no "AI", no "fail".
- Errors name a next step.
- The new `offer` names the bulb, as ruled.
- The British lean (TORCH, SCONE, TEAPOT's coat, "trousers") is always crossed.

**For the Art Director's optional levers (round-3 ruling 5):** if "a story line on the play screen" is adopted, it must be the week's hook (or the goal line "Fill the grid. Teodor writes on the back."). Never a note, beat or "Also that week" line: those belong to the solve (S02, JUDGE §3.12, acceptance test 9).

**Non-★ gate (round-3 ruling 4), from this lens:**
- Row 16 passes.
- With 44, 49 and 56 failing, the page clears 90% only if every other non-★ row passes and at most one is N/A: 28/31 = 90.3%, or 27/30 = 90.0%. There is no margin.
- If one must be funded first, fund 49. It is measured (+296 B), and core 0.2.1's removal of CORE-WORKAROUND 1 (451 B) pays for it.
- 44 needs a 9 KiB kit, and 56 is ruled out.

**Meta-check flags:** "Monday" is the schedule's weekday; "Merrin" and "Reach" are the coined setting. All are intended.

## Quality bar (rows applied to story strings)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 11 | ★ | S | PASS | name-lint PASS on 15 surfaces; every story, clue, help and gift string read (index.html:245-607); no third-party names |
| 16 | | S | PASS | name-lint clean; no health, brain, scarcity or lead wording in any story or help string |
| 57 | ★ | S | PASS | visitor label on envelope, hook slot, card line, back and Your gifts, none on Kit's example (gift-fault-pw G1–G3); `h()`/`textContent`; ROT13 blocklist |
| 62 | ★ | S | PASS | `<title>` "Crossing Notes"; week titles 2–4 words; meta-check #62 WARN is the ruled key-name false positive |
| 63 | ★ | S | PASS | `claude:search` 363 chars, 4 sentences; "go up one a week" true under the capped arc (arc-pw L, C) |
| 64 | ★ | S | PASS | first frame: kicker, title, 10-word hook, goal line, no twist or dialog (matrix-anon-light-390.png, matrix-anon-dark-390.png, w320-anon-light-320.png) |
| 66 | ★ | S | PASS | house "Crossing Notes · Merrin Reach · Week n / curve time / help · @puzzle", gift "Solved your crossing in …"; no note, twist or URL (arc-pw L, gift-fault-pw G2, win run `url false`) |

## Story (S01-S22)
| # | Level | Status | Evidence |
|---|---|---|---|
| S01 | must | PASS | British, present tense, no "!", emoji, "AI" or "fail"; provenance line true (index.html:254); "with help" after Reveal (help-pw) |
| S02 | must | PASS | beats keyed to unit/solved/revealed only (index.html:3620, 3649); no timer or bare Next; the offer carries no story |
| S03 | must | PASS | first screen: board plus 10-word hook plus 8-word goal line (matrix-anon-light-390.png) |
| S04 | must | PASS | hooks 8–11 words, ≤58 chars; notes 39–49 words; note plus solved 57–76 (brief's 80-word ending, JUDGE §3.12 C3); buttons ≤18 chars |
| S05 | must | PASS | six hooks: place or object plus one oddity, present tense, no question, superlative or twist |
| S06 | stretch | FAIL | nothing before the solve, by design (JUDGE §4); series escalation W2→W6 is good |
| S07 | must | PASS | three plants before the reveal for every entry path (arc-pw L, C); week-4 continuity slip is fix 2 |
| S08 | must | PASS | the sheet turns, then the back and one card; Teodor and Nkem are known before the reveal |
| S09 | must | PASS | twist absent from title, `claude:search`, first frame and share text |
| S10 | must | PASS | W6 "The boat goes anyway" returns to the hook; Reveal ending quiet, halo 0; all-six state "That’s every crossing so far." plus Make a gift |
| S11 | stretch | PASS | one warm, wry register; hints, errors and the offer plain |
| S12 | must | PASS | Teodor, Nkem, Yuki, Mariana, Hamid, Kit, Rosa; no ethnicity trait, no accents |
| S13 | must | PASS | all-ages; fictional Merrin Reach (real-place check owed with 10); no real people or brands |
| S14 | must | PASS | name-lint clean on all surfaces |
| S15 | must | PASS | Story On/Off (index.html:3284); "The backs so far" in Contents and on tall-phone cards; no card gates play |
| S16 | must | PASS | card `aria-describedby` → note, then line (arc-pw L1–L6); one polite "Solved. Turned over: a note from Teodor."; real SR pass owed |
| S17 | must | PASS | reduced motion paints the end state (reduced-owner-step-win.png); `ui.live` one-sentence alternative |
| S18 | must | PASS | every story and gift string reaches the DOM through `h()` as text (index.html:3268, 3574, 3651); no innerHTML in GAME |
| S19 | must | PASS | selfTest 21/21; identical digests short/full/off/stripped (story-node.mjs); story-off fallback keeps 81 cells |
| S20 | must | PASS | four story faults play story-off with the field named in `__qa.errors` (gift-fault-pw F); SPEC messages carry "fix:" (story-node) |
| S21 | must | PASS | errors say what to do next (index.html:277-321); status lines true on every date tested; desktop archive status nit is fix 3 |
| S22 | stretch | PASS | specific details (spoons in the bread bin, the goose's ticket, a boy who thanks the bench); Hamid's "It will hold."; ending: tenderness |

## Further nits
- **`ui.offer`** "Stuck? The bulb gives one letter." (index.html:357) is not verb-first. "Tap the bulb for one letter." still names the control and is 5 B shorter.
- **`ui.result`** "Result" (index.html:379) is still a noun (carried over). "See the result" costs +8 B.
- **`hints.check`** "Marked what’s wrong in {clue}." (index.html:265) has no subject (carried over). "Wrong letters in {clue} are marked." costs +6 B.
- **`ui.nextWeek`** "Next crossing on Monday.", when read on a Monday after solving that day's week, can sound like today. "A new crossing goes up each Monday." is true every day (+11 B). This is low priority.
- **Your gifts** shows one visitor label under the whole list (index.html:3702). If Kit's example is in the list too, the label seems to cover it. This is compliance's call; it is not a row-57 failure, since it over-labels rather than under-labels.
- **Week-6 card at 390×844** scrolls its stats under the buttons, as in round 2 (story-editor-late-week6-card-390.png). Fix 1's rule covers only frames below 700 px. The Playtester may want the same check at 390×844.

LENS VERDICT: GO
