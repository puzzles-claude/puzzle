# Critic report: Marrowby Lost Property (New) — NO-GO (partial verdict: STORY EDITOR lens only)

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html · **Evidence:** /home/user/puzzle/games/marrowby-lost-property/page/review/round-1/evidence/evidence.json, plus my own file:// Playwright runs (Skip story, Short shift 1, Short and Full through shift 3 on a fake date of 2027-03-10) · **Lenses:** STORY EDITOR (§3.3) only · **Date:** 2026-12-11
**Scores:** story musts 14/19, stretch 3/3 · quality-bar rows on story strings (11, 16, 57, 62, 63, 64, 66): 7/7 PASS · ★, non-★ and craft totals belong to the other lenses
**Verdict:** NO-GO, partial: this covers this lens's gate only. The writing is the best in the house. Five must rows fail on how the story reaches the player:
- the "Sign for it" page closes itself 800 ms after the tap (S16);
- after Skip story, the last page and the signature are lost, while the result says they are kept (S15);
- the win kicker and the casebook label read as machine output (S21);
- one button is over the 18-character cap (S04);
- shift 3's last lamp goes out with no alternative text (S17).
**Core-side (not counted):** "Story so far · 7 of 8" on a finished shift comes from core's `PZ.story` journalItem, which counts both the solved and the Reveal ending. The page can override it (fix 7).
**Owed before public release:** none from this lens. There are no previous rounds, so there are no regressions to check.

Seals hold (JUDGE risk 4). `seal.js --check` gives 0 problems, and `test/run.js --quick` passes 226/226. No ending string appears in index.html: I grepped for "whoever comes next", "passenger", "Spring, perhaps", "pigeons" and "That was for me", and each has 0 hits. Before the solve, the live region carries only `sceneAlt.dawn`/`keep` and `sealedWait`. `__qa.answer` returns taps only. The share text names no hook, person or item.

## Top fixes (by player impact)

1. **[7 · S16, S22] "Sign for it", the climax of the flagship shift, is on screen for under a second, and the handover never reads as two signatures.**
   - Evidence:
     - `page/src/game.js:239` runs `setTimeout(() => b.click(), 800)` after inking "you", so the page closes by timer after a tap that was not "close".
     - Marsh's sign-off runs on inside the paragraph ("…Leave something for the next one. — O. Marsh, night clerk, last shift.").
     - Shots: `page/shots/story-last-page-2.png`, `story-sign-2-written.png`.
   - Fix:
     - (a) In `game.js:239`, replace `setTimeout(() => b.click(), 800);` with `b.previousElementSibling.remove(); b.textContent = U.closeBook;`. That removes the "Not yet" button, and the second tap then closes with value 1, because `signed` is already set.
     - (b) In `authoring/endings.js:10`, change `" — O. Marsh, night clerk, last shift."` to `"\n— O. Marsh, night clerk, last shift."`.
     - (c) In `authoring/endings.js:31`, change `" — O. Marsh, passenger, first train."` to `"\n— O. Marsh, passenger, first train."`. Word counts do not change.
     - (d) In `game.css`, set `.lpg .pz-chap p{font-size:20px;white-space:pre-line}`.
     - (e) Run `node authoring/seal.js`, then `--check`, then `test/run.js`.
   - Verify:
     - Shift 1, Full: tap "Sign for it". "you" inks under "— O. Marsh, night clerk, last shift.", which now sits on its own line, and the page stays until "Close the logbook".
     - Tag 5 and the lamp row read "you".
     - Update Tour D's "closes at 856 ms" expectation.

2. **[7 · S15, S10] Skip story throws away the last page and the signature, and the result says the opposite.**
   - Evidence:
     - My Skip run: the result shows "The last page is in Story so far." (`review/round-1/story-editor-skip-result.png`).
     - Story so far then holds only the one-line log "Ticket E is for whoever comes next: you…". It has no last-page text and no "Received by" line (`story-editor-skip-journal.png`).
     - Tag 5 stays "Ticket E" and its lamp stays lit for good, because Restart is disabled once the shift is done.
     - Causes: `game.js:228` drops the pages when `S.sk` is set, and `game.js:289` offers the sign line only when `q.sg != null`.
   - Fix:
     - In `game.js:288`, append `b.sealed ? Y.prose(p.text) : h('p', '', p.log || p.text)`, so the last page itself is what Story so far keeps.
     - In `game.js:289`, change `sg && sg.player && q.sg != null` to `sg && sg.player`.
   - Verify: Skip story at the start card, solve shift 1, then open Story so far. Both last-page paragraphs and "Received by ____ [Sign for it]" show. Signing turns tag 5 into "you".

3. **[7 · S21] "Casebook 2026-W50" is an ISO week key, and every shift-1 finisher sees it until February.**
   - Evidence: it appears on the result's next button (`page/shots/result-card.png`), in the Contents, Statistics and casebook kicker (`first-casebook.png`, `statistics.png`), and in the share text.
   - Fix:
     - In story.js:82 and :94 (index.html:142, :154), use `"Casebook, week {week}"`.
     - Pass the week number, not the key: in `engine.js:484`, `fmt(P.title, { week: o.week ? +o.week.slice(6) : '' })`; in `game.js:96`, `{ week: +week().slice(6) }`.
     - Then run `test/run.js`, read the casebook golden diff, and run `--update-goldens`.
   - Verify: the result's next button reads "Casebook, week 50" (or "Casebook, week 8"), and the share line reads "Marrowby Lost Property · Casebook, week 50 · …".

4. **[7 · S21] The win kicker repeats itself and is wrong off-shift: "End of the night shift · Shift 1", "End of the night shift · Three hooks".**
   - Evidence: `page/shots/result-card.png`, `result-practice.png`.
   - Fix: in story.js:37 (index.html:97), set `endKicker: "Morning · {label}"`. It is 17 characters, keeps `{label}`, and matches the light moment.
   - Verify: the result kickers read "MORNING · SHIFT 1" and "MORNING · THREE HOOKS".

5. **[7 · S22] Every counterfoil names its owner three times in four lines, and each Ticket E card says "nobody" twice.**
   - Evidence: "Mr Abara comes to the window." / "Received by Mr Abara" / "Mr Abara opens the umbrella…" (`page/shots/story-counterfoil.png`). "The window stays empty." sits above "…Nobody comes to the window. Not yet." (`story-kept-counterfoil-shift3.png`).
   - Fix: in `game.js:171`, change the class `'sc'` to `'sc pz-sr'`. The sentence stays as the S17 alternative for screen readers, and the card goes straight from header, Item/Found and signature to the prose.
   - Verify: the counterfoil shot shows no italic scene line, and axe stays at 0.

6. **[7 · S21] "Leave it" beside the line field reads as "never mind".**
   - Evidence: `page/shots/wide-1240-result.png` and `result-card-scrolled.png` show the "Leave a line for the next clerk" field with a [Leave it] button.
   - Fix: in story.js:40 (index.html:100), set `leave: "Write it in"`. It is 11 characters and starts with a verb. Keep `lineLeft`.
   - Verify: the result reads [Write it in], and after a tap it shows "Left on the next shift's first page."

7. **[7 · S15, S21] Story so far reads like a draft.**
   - Problems, with evidence (`page/shots/story-journal.png`, `review/round-1/story-editor-full3-journal.png`):
     - Each owner is named twice: "Mr Abara · Mr Abara takes home…".
     - The shift-1 recap and the opening log say the same thing back to back.
     - The player's own line ("The kettle sticks. Thump it twice!") sits unlabelled in body type, as if Marsh wrote it, because `.pz-dlg p` overrides `.hd`.
     - The Contents shows "Story so far · 7 of 8" on a finished, signed shift (`contents.png`). The 8th card is the Reveal ending, which a solver can never see. This is core-side.
   - Fix:
     - In `game.js:288`, delete `b.on == 'unit' && b.who && h('b', '', who(b.who) + ' · '),`. That saves about 45 B.
     - In story.js:147, set the open beat's `log: "The clerk before you has gone home."`.
     - In `game.css`, add `.pz-dlg .hd{font:italic 20px/1.3 var(--v)}`.
     - In `game.js:306`, use `note: j && j.note.replace(/\d+$/, (m) => m - (ep.beats || []).some((b) => b.on == 'revealed'))`.
   - Verify: after shift 1 is signed, the Contents reads "7 of 7", and the journal shows one name per entry, with the player's line and the sign line in the pencil hand.

8. **[7 · S07 continuity, S22] The result promises "Tomasz has promised to play something.", but he never promises anything on screen, and his simile makes Tomasz the dog.**
   - Evidence: story.js:149 says "…He hugs the case like a dog that found its way home." with no promise. story.js:161 has the `next` line.
   - Fix: replace the tomasz-1 `text` with: "Tomasz runs the length of the platform. He played his audition on a borrowed violin, he says, and they took him anyway. He hugs the case like a lost dog come home, and promises you a tune." It is 37 words and 188 characters, and it names no label that hook 2 doesn't reveal. Shift 2's "'Dawn,' he says. 'I promised.'" then pays it off.
   - Verify: `test/run.js` passes the story fixtures and the reveal check.

9. **[7 · S04] "Practise on three hooks" is a 23-character button, over the 18 cap.**
   - Evidence: the How to play button and the Contents row (`page/shots/contents.png`); story.js:30.
   - Fix: set `practise: "Practise first"` (14 characters, starts with a verb).
   - Verify: How to play and Contents show [Practise first].

10. **[7 · S17, S10] Shift 3's series ending happens off-stage.**
    - Evidence:
      - The lamp over Ticket E snaps out in `after()` (`game.js:214`) behind the result sheet.
      - The live region's last words are "One stays on." (my Short run ends with lamp 5 `[out]` while the polite region still holds "…One stays on.").
      - The suitcase's counterfoil had a blank "Received by", and the last page never fills it in (`page/shots/story-shift3-page2.png`, `result-shift3.png`).
    - Fix:
      - In `finale` (`game.js:234`), when `end && sg && sg.name`, append `h('p', 'sg', h('small', '', U.receivedBy), h('span', 'hd', sg.name))`. Shift 1 has "— O. Marsh, night clerk, last shift" over "Received by you"; shift 3 then has "— O. Marsh, passenger, first train" over "Received by O. Marsh".
      - After that page closes, douse `cols[kept].hl` (300 ms; snap under reduced motion) and `say(T.sceneAlt.out)` with a new `sceneAlt.out: "The last lamp goes out."` (23 characters; add `out: 90` to SPEC sceneAlt).
    - Verify: in Full and Short shift 3, the last card shows "Received by *O. Marsh*", lamp 5 dims before the result, and the live region reads "The last lamp goes out."

11. **[7 · S10] Short mode asks the player to "Sign for it" with nothing to sign for.**
    - Evidence: my Short run shows "Dawn. Four owners have been to the window, and the seed tray stays on the sill." over "Received by ____ [Not yet] [Sign for it]" (`review/round-1/story-editor-short1-lastpage-0.png`).
    - Fix: in story.js:159 (index.html:219), set `short: "Dawn. Four owners came to the window. The seed tray waits on the sill for a name."`. It is 17 words and 81 characters, and it invites the signature without stating the twist, so it is safe as plaintext.
    - Verify: in Short mode, shift 1's last page reads that line above the sign line.

12. **[7 · S01, 67] The provenance clause in the credits breaks the voice, and its scope is wrong.**
    - Evidence: "Credits: story and drawings by the @puzzle house; each shift solver-checked. Fonts: …" (story.js:41; `page/shots/contents.png`).
    - Problems:
      - "solver-checked" is engine-room jargon in a verbless clause.
      - It sits between the story credit and the fonts.
      - It says nothing about the weekly casebook, which is generated.
    - Where it belongs: in How to play, next to the promise it backs.
    - Fix:
      - In story.js:9, replace "There is one answer, and you never need to guess." with "A solver checks every shift and makes the weekly casebook, so there is one answer and you never need to guess." The rule becomes 89 words and 435 characters.
      - In story.js:41, set `credits: "Credits: words and drawings by the @puzzle house. Fonts: Newsreader, Archivo, IBM Plex Mono."` (92 characters).
    - Verify: `meta-check` #67 still passes (it matches "solver"/"checks" in CONFIG.text), and check-page #15 still finds "Credits".

**Further nits:**
- The rail reads "0 of five home", mixing a figure and a word. Pass `T.numbers[home]` for `{n}` so it reads "none of five home".
- Naming Marsh in shift 1's recap would let the shift 2 hook ("Marsh has retired…") land for Short and Skip players, who never see the sealed sign-off: "Your first shift: five lost things, O. Marsh's careful logbook, and one ticket with no name." (16 words, 92 characters).
- The practice page shows "Last page · sealed", although its ending isn't sealed.
- Shift 3 ends on "The logbook has blank pages." but offers no "Leave a line". Showing the field there, kept in Story so far, would give the series one last thing to do.
- In Short mode the journal never records "You signed for the seed tray…", because the sealed beat isn't marked seen.
- The teach caption says "strikes/ring" while How to play and the cell names say "rule out/choose". This is defensible (it names the look), but one set of verbs would be cleaner.
- Reach depends on `serial.start` 2027-01-27. A stranger who finishes today is told "Next shift: Wednesday 10 February". Shift 1 stands alone, but most gallery players will never meet shift 3. That is the owner's call.

## Story (STORY EDITOR)

This is the strongest story copy on any @puzzle page so far, and it does the hard thing: the logbook lines are fair clues and character writing at the same time.

**Lines that clue and characterise at once.** "Priya rang about a tin. Birthday tomorrow, so it had better be in one piece." is both a deduction and a person. The counterfoils pay off what each line plants:
- Priya: "Still in one piece", and a slice with the candle still in it.
- Kofi: forty-one herons become forty-two.
- Wen: her line demands it "written down", and she signs with a W as big as the form.
- June: her tea goes cold on page 212.
- Mr Abara: his "It is not raining" runs through two shifts.

**Marsh's voice.** Marsh has a verbal habit (the crossed-out word, the trailing "…"), and the crossings-out are plants: "my ~~last~~ shift", "Somebody is ~~leaving~~ hoping".

**The twists are planted twice or more and land.**
- Shift 1: "her logbook says whose they are, if you read it carefully" and "Don't let anyone talk you out of it" both read differently once Ticket E says "For whoever comes next".
- Shift 3: the line and the trailing "never…" are completed aloud by Marsh, and "That was for me" turns a rule into a confession.

**Quotable lines.** "'Forty years I've watched the 06:12 leave,' she says, 'and never once got on it.'" is a line players will quote. "— O. Marsh, night clerk, last shift" / "— O. Marsh, passenger, first train" is the series' rhyme.

**How the last pages land.**
- Shift 1 lands hardest: the page turn into "That's you." is the best beat in the game.
- Shift 2 deepens the open question at two-thirds, as S06 asks ("Spring, perhaps. Or the one after. Or…").
- Shift 3 closes every loop. On my runs, lamp 5 ends out and the tag reads "O. Marsh" in both Full and Short (`review/round-1/story-editor-short3-result.png`), but it happens off-stage (fix 10).

**The "you" on the signature line.** It lands in concept: the one thing with no name gets a name, the name is the reader, and the lamp row then shows "you" lit beside four owners. It tips toward gimmick only through staging. The page snatches it away after 800 ms, and Marsh's sign-off is run into the paragraph, so the handover (her signature above, yours below) never reads as a pair. Fix 1 makes it the moment the game is built for. Keep the lower-case "you": "Received by you" should read as a sentence.

**Short mode and Skip story.** These are where the story leaks:
- Short has no counterfoils, by core's design, and a sign line with no setup (fix 11).
- Skip story silently loses the ending and the signature (fix 2).

**The credits line.** "each shift solver-checked" reads like a tool's output in the middle of a colophon. Its honest, player-facing form already half-exists in How to play, so it belongs there (fix 12).

## Quality bar (story strings only)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 11 | ★ | S | PASS | name-lint: no third-party names on 15 surfaces; I read every CONFIG string and the 3 sealed endings: none |
| 16 | | S | PASS | name-lint: no health/brain/IQ claims, scarcity or email; no such claims in story text either |
| 57 | ★ | S | PASS | the player's line: `textContent` (game.js:127, 294), maxlength 90 and slice(0,90), kept on device, never shared; compliance owns the rest of the row |
| 62 | ★ | S | PASS | `<title>` "Marrowby Lost Property", 3 words, the coined name only |
| 63 | ★ | S | PASS | claude:search, 3 sentences and 452 chars: names the counterfoils and the lamps-out signature, never the twist |
| 64 | ★ | S | PASS | first frames (`first-360x640-light.png`, `first-390x844-light.png`): hook only, no dialog, no ending text |
| 66 | ★ | S | PASS | share "Marrowby Lost Property · Shift 1 · 0:16 · 1 hint · all five home" + bars: no hook, person, item or signature (the casebook label is fix 3) |

## Story (S01-S22)
| # | Level | Status | Evidence |
|---|---|---|---|
| S01 | must | PASS | present tense, second person, British spelling, no "!", no claims; "with help" on every helped path; the credits clause is a voice nit (fix 12) |
| S02 | must | PASS | beats keyed to start (first mark), unit, progress 0.5, mistake, hint, solved, revealed; no timer beats (game.js:151-161) |
| S03 | must | PASS | first frame shows the board, kicker and hook (12 words); start card only after the first mark (`story-start-card.png`) |
| S04 | must | FAIL | all caps met (hooks 12/10/11 words, ≤70 chars; cards ≤42 words; endings 52/42/60 words on 2 cards; recaps ≤18; ≤332 story words per shift), but the `ui.practise` button is 23 chars (>18): fix 9 |
| S05 | must | PASS | "Five lost things hang at Marrowby Halt tonight. One has no name.": concrete place and object, one oddity, no question, no twist |
| S06 | stretch | PASS | start card on the first mark, five counterfoils, a progress note, an open question deepened in shift 2; cards back to back only at the ending |
| S07 | must | PASS | shift 1 planted by "~~last~~", line 6 and the opening "if you read it carefully"; shift 3 by the cottage gate, "Spring, perhaps", "never…" and line 9 |
| S08 | must | PASS | the lamps douse first, then ≤2 last-page cards; no answers mid-puzzle; Marsh established from shift 1 |
| S09 | must | PASS | title, claude:search, first frame and share text are twist-free; no ending strings in index.html (grep, 0 hits) |
| S10 | must | PASS | each ending closes its hook and returns to the hooks and sill; soft doors ("Next shift…", "The logbook has blank pages."); helped endings quiet (`F.still`, no chime); fixes 10 and 11 tighten it |
| S11 | stretch | PASS | one wistful, dry register throughout; hints and errors are plain |
| S12 | must | PASS | names from many cultures, no phonetic accents; age, bereavement and the hospital job are colour, never clue or twist |
| S13 | must | PASS | all-ages, a fictional halt, no real brands or places |
| S14 | must | PASS | name-lint clean; the deduction UI is a logbook and hooks |
| S15 | must | FAIL | after Skip story, the last page and "Sign for it" are unrecoverable while the result says "The last page is in Story so far." (`story-editor-skip-journal.png`); last-page cards carry no Skip story |
| S16 | must | FAIL | cards are dialogs with focus on the heading, but the sign page auto-closes 800 ms after "Sign for it" (game.js:239): fix 1 |
| S17 | must | FAIL | reduced motion and sceneAlt dawn/keep/window/empty are present, but shift 3's last lamp going out has no alternative and the live region still says "One stays on.": fix 10 |
| S18 | must | PASS | `textContent` throughout; `~~x~~` renders as `<s>` with "crossed out:" (line 1's name reads "…my crossed out: last shift…") |
| S19 | must | PASS | engine-test: "story never reaches the solver: identical puzzles in full, short and off" |
| S20 | must | PASS | test/run.js story validation 38/38, with 23 fault fixtures (bad who, unknown key, over-long card…) in CONFIG.path … Fix: … form; story off on error |
| S21 | must | FAIL | errors say what to do next ("Look at that hook again."), but the win kicker reads "End of the night shift · Three hooks" and the casebook is "Casebook 2026-W50" in the win, share, Contents and Statistics: fixes 3, 4 (and 6) |
| S22 | stretch | PASS | a specific detail per beat (candle in the slice, W as big as the form, page 212); Marsh's verbal habit; the endings name "welcome" and "release" |

LENS VERDICT: NO-GO
