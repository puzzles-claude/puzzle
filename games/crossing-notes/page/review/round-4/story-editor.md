# Critic report: Crossing Notes (New) — GO (partial: STORY EDITOR lens only)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html (303,514 B, 06:17, unchanged during this review) · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-4/evidence/evidence.json, plus this lens's own runs:
- local Chromium over file:// with real web fonts and a fake clock;
- node:vm;
- the real viewer as anon on ports 6157/6158, at frames 390×551, 360×640, 390×640 and 320×568, with the frame's clock moved in place to reach weeks 2–6.

Scripts and raw output are in /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r4-story-editor/:
- card-sweep.js → card-sweep-solved.log and card-sweep-revealed.json;
- card-sweep2.js and card-sweep3.js (a proposed copy, or injected CSS);
- arc-r4.js → arc-r4-L/T/S/D.json;
- gift-r4.js → gift-r4.json;
- lane-r4.js, offer-r4.js, help-r4.js, fault-r4.js, story-node.mjs;
- emu-cards-*.js → emu-*.json.

**Lenses:** STORY EDITOR (§3.3) only, so the verdict is partial · **Date:** 2026-12-11
**Scores (this lens):** story musts 19/19, stretch 2/3 · quality-bar rows applied to story strings: ★ 6/6, non-★ 1/1
**Verdict:** GO (partial). Every story must row passes. All four round-3 fixes and the offer nit held. At 390×551, 360×640 and 390×640, every plant and reveal card sits whole above the button bar for all six weeks, solved and revealed, both locally and in the real viewer. Three new copy faults are not gate failures but should be fixed before publishing:
- a Gentle solve is reported as "no hints";
- the week-4 Reveal card drops the "three flashes" plant;
- the Help row does not say what its options do.

**Core-side (not counted):** none for this lens.
**Owed before public release:**
- A real screen-reader pass of the result card, by a person with VoiceOver or NVDA (S16). `aria-describedby` resolves to the note, then the line.
- A same-day real-place check of "Merrin Reach", done with the trademark search (check 10).
- `shareUrl` is set at publish (owner ruling; not failed here).

## Previous fixes (round 3, this lens)

| Round-3 fix | Status | Evidence now |
|---|---|---|
| 1 Plant and reveal cards above the button bar at 390×551, 360×640, 390×640 | HELD | card-sweep-solved.log: weeks 1–6 give `0/KLSNG` at all three frames; week 6 at 390×551 gives `9/KLSNG` (9 px of empty scroll). `KLSNG` means the kicker, line and stats are above the bar, and the note and signature are uncovered. The real viewer as anon gives the same numbers (emu-390x551.json, emu-360x640.json, emu-390x640.json). Revealed cards: `0/KLSNG` at all three frames (card-sweep-revealed.json). Shots: story-editor-emu-anon-week6-390x551.png, story-editor-emu-anon-week4-390x551.png, story-editor-emu-anon-week6-390x640.png, story-editor-emu-anon-week6-360x640.png. The builder kept the dated kicker and used margins of 4 px, a 15/19 line, and the `max(250px,…)!important` floor (CORE-WORKAROUND 1, index.html:164). |
| 2 OWL line | HELD | index.html:535 "OWL is the shortest word on this sheet,". The note is 43 words; with the solved beat the ending is 73. |
| 3 Desktop archive status | HELD | arc D: at 1240 the status reads "Started again." and the kicker "…Week 1 · From the archive". arc L: at 390 the status reads "Merrin Reach crossword · Week 6 · From the archive". |
| 4 Journal type | HELD | arc L journal rows: `.cn-note` (solved line) and `.cn-sig` "Teodor" are Newsreader italic 17 px; "Also that week" is Archivo 16 px, muted (story-editor-journal-all-six-390.png). |
| Nit: `ui.offer` verb first | HELD | offer-r4: at 91 s "Tap the bulb for one letter."; nothing at 89 s; never with No hints. |
| Nits not funded | carried | `ui.result` "Result", `hints.check`, `ui.nextWeek`, and the single visitor label under Your gifts (see Further nits). |

**Declined items:** none of this lens's fixes was declined.

**The two CORE-WORKAROUNDs (ruling):** both are safe, marked and do what they say.
- **1 (index.html:164, CSS, commented).** It holds the card at `max(250px, room)`. Without it the line and stats hide. With it they show at all three gate frames, as above.
- **2 (index.html:3634–3636, commented).** After a win the band ends either fully out or fully in, never cut:
  - fully out: band bottom 0, −3 or −4, in every 390×551, 320×568 and 390×844 run;
  - fully in: band bottom 56 with scrollY 0, at 360×640 and 390×640.
  - On the round-3 page at 390×844 the band stopped part-way, at +4 and +13 px.
  - It sets `document.onscrollend` and clears it after 900 ms. That is safe: nothing else on the page uses it.

**Regressions:** none in the arc, the cards, the back, the journal or the gift flow. The diff of CONFIG against the round-3 page (build scratch `r2/index.final.html`) shows only the changes listed in the Round 3 fixes section of BUILD-NOTES:
- `offer`;
- `std`, `gentle` and `noHint`;
- `cardHouse` with `{date}`;
- `theme.dark.focus`;
- the OWL note.

Two copy faults come from round 3's new Help row (fixes 2 and 4). Migration items that touch this lens are clean:
- the clue bar's live region carries only "n Dir · n letters: clue";
- the 12 px kicker reads;
- the live log from the first tap to the card holds no story text other than the solve's own "Solved. Turned over: a note from Teodor." (arc L, weeks 1–6).

## Top fixes (STORY EDITOR, by player impact)

1. **[3 · cross-lens: PLAYTESTER and ART DIRECTOR own the gate call (round-4 ruling); JUDGE §3.10; S07/S10 delivery] At 320×568 the plant and reveal lines are whole, but the cards around them break.** Here is how 320×568 looks, from the local sweep and the real viewer as anon (identical numbers):
   - **Week 4** (story-editor-week4-solved-card-320x568.png, story-editor-emu-anon-week4-320x568.png):
     - The kicker wraps to two lines ("MERRIN REACH · / WEEK 4 · 2026-12-28").
     - The 4-row plant "…Three flashes would mean come across…" is fully readable (line 400–476, bar at 498).
     - "Time 0:01 Help no hints" is sliced through its middle by the button bar (stats 486–511, card overflow 25 px). The half-letters look broken.
   - **Week 6** (story-editor-week6-solved-card-320x568.png, story-editor-emu-anon-week6-320x568.png):
     - The whole 5-row reveal reads, ending "…addressed to the tea hatch." only 3 px above the bar (line 400–495).
     - Time/Help is fully hidden (overflow 44 px), and nothing shows that the card scrolls.
     - The revealed (with help) week-6 card slices its stats the way week 4 does (story-editor-week6-revealed-card-320x568.png).
   - **Week 2:** the card's top edge cuts Teodor's signature (signature 324–348, card top 331; story-editor-week2-solved-card-320x568.png).
   - In all three, the note itself is uncovered.
   - **A story-safe CSS option, verified.**
     - Insert after index.html:191 (ui-src/style.css:144):
       `@media (max-width:359px) and (max-height:699px){.pz-dlg[data-pz-dialog=win]{max-height:max(268px,var(--cn-room,46svh))!important}.pz-dlg[data-pz-dialog=win] .pz-kick{letter-spacing:.02em}.pz-dlg .pz-line{font-size:14px;line-height:18px}}`
     - It costs about 200 B.
     - The kicker fits on one line, the line drops to 14/18 (14 px is already in the type scale), and the floor rises 18 px only below 360 px wide.
     - Nothing changes at 360 px and wider.
   - Verify with `CSS='<rule>' node card-sweep3.js solved 320x568` and then `… revealed 320x568`:
     - weeks 1–6 give `KLSNG`, solved and revealed;
     - week 6 keeps 5 px of empty scroll;
     - week 6's card top meets the signature's bottom at y 300.
     - See story-editor-proposed-week4-320x568.png and story-editor-proposed-week6-320x568.png.

2. **[7 · S01 ("with help" after help) in spirit; cross-lens: row 49 honest presets, row 66 share text] A Gentle solve reports "no hints". This regression came with round 3's Help row.**
   - Evidence (lane-r4.js, week 1):
     - With Help set to Gentle, 9 first letters are given and 24 of 33 squares are left.
     - The card still reads "Help no hints", and Share copies "Crossing Notes · Merrin Reach · Week 1 / ▃▄▄▅▅▆▆▇▇█ 0:01 / no hints · @puzzle".
     - That is word for word what a Standard or No hints solver posts.
     - `helpText()` (index.html:3614–3618) never reads `hist.state.assist`.
   - I do not fail S01: "no hints" is literally true, and Reveal still gives "with help". But a friend comparing shares is misled.
   - Fix:
     - CONFIG `text.ui`, after `noHelp: "no hints",` (index.html:386, content.js:152): add `gentleHelp: "gentle",`.
     - Add `gentleHelp` to the text.ui word list after `noHelp` (index.html:3253, engine.js:1109).
     - index.html:3617 (ui-src/game.js:347): change `return [c && …` to `return [hist.state.assist === 'relaxed' && U.gentleHelp, c && …`.
     - The card then reads "Help gentle" or "gentle, 1 hint", and the share "gentle · @puzzle".
     - "gentle" is as short as "no hints", so the 320 stats row does not wrap. "first letters" would wrap.
     - About +60 B.
   - Verify:
     - `node lane-r4.js`: Gentle gives "Help gentle" and a share ending "gentle · @puzzle";
     - No hints and Standard still give "no hints";
     - a Reveal still gives "with help".

3. **[7 · S07, plant parity on the help path] A player who uses Reveal in week 4 never sees the plant that the week-6 reveal pays off.**
   - Evidence (card-sweep-revealed.json, week 4):
     - The card line is "Solved with help. The last boat comes in under its green lamp." (index.html:539).
     - Of the four plants, only week 4's lives in the `solved` beat. The other three are notes on the back, which always show:
       - week 2: "Nkem flashed twice";
       - week 3: "on the shelf … sealed and stamped";
       - week 5: "Friday came and went".
     - So the week-6 line "a lamp on the far bank flashes three times" reaches that player without "Three flashes would mean come across". The journal does keep it, but only for a player who opens the journal.
   - Fix: index.html:539 (content.js:305). Replace the text with `"Solved with help. The last boat comes in. Three flashes would mean come across."`
     - 14 words and 80 characters; the ending becomes 43 + 14 = 57 words (cap 80).
     - The line stays quiet, with no celebration (S10).
     - +17 B. No test asserts the old line (grep of test/).
   - Verify:
     - `PAGE=<copy> node card-sweep2.js revealed 390x551,360x640,390x640,320x568 4` on the proposed copy (prop-week4-helped.html in scratch) gives week 4 `0/KLSNG` at all four frames, in 2 rows. This is already run.
     - The word-count snippet gives night-crossing note+revealed 57.

4. **[7 · S21, cross-lens: rows 49/50] The Help row offers "Standard / Gentle / No hints" with no word on what they do or when they apply.**
   - Evidence: help-r4 Settings text "Help | Standard | Gentle | No hints | Story | On | Off". A player who switches mid-puzzle sees nothing change: the change applies from the next crossing or Start again (BUILD-NOTES, Round 3 fixes, Gate: Help row). How to play does not mention the setting.
   - Fix (core 0.2.1 already renders a row's `help` as a `.pz-note` linked by `aria-describedby`, index.html:2984, 3008):
     - index.html:3304 (ui-src/game.js:34): `{ name: 'lane', label: U.help, options:` → `{ name: 'lane', label: U.help, help: U.laneHelp, options:`.
     - CONFIG `text.ui`, after `noHint: "No hints",` (index.html:375, content.js:141): `laneHelp: "Gentle gives each word its first letter. No hints hides the bulb. Changes apply from the next crossing or Start again.",`
     - Add `laneHelp` to the text.ui word list (index.html:3253, engine.js:1109).
     - About +150 B.
   - Verify:
     - Settings shows the line under Help, and the fieldset's `aria-describedby` resolves to it;
     - `__qa.warnings` stays empty;
     - axe is clean on Settings.

**Bytes for fixes 1–4:** about +430 B of the 1,598 B headroom under the 138 KiB hard cap (BUILD-NOTES, Sizes).

## Story (STORY EDITOR)

**What I read, in full.** For all six weeks as a late starter (2027-02-08) I read:
- the poster's kicker, hook and goal line;
- every card: the dated kicker, title, line, stats and buttons;
- every back: "FROM TEODOR", the note, and "Teodor" in Newsreader italic;
- the status and after-row;
- the journal after week 3 and after week 6.

I read the same for:
- the revealed path, all six weeks;
- story off;
- today's real date: week 1, then "Next crossing on Monday.", then week 2 on Mon 14 Dec;
- the 1240 replay;
- the gift flow: opener, Kit's envelope, poster, back, card, copied reply, turn, Write one back, a visitor's gift, Your gifts;
- the maker's prompts and errors.

**The arc holds.** Every plant comes before the reveal:
- week 2: "At six Nkem flashed twice from the hatch: the kettle is on.";
- week 3: "LETTER is the clue I fussed over longest… I will post it on Friday if nobody does.";
- week 4: "Three flashes would mean come across. Nobody has sent three in years.";
- week 5: "The letter is still on the shelf. Friday came and went.".

Week 6 shows the board change first, then one card. Both lines match JUDGE C3 word for word (index.html:580–581). "The boat goes anyway" returns to the hook "The ferry runs anyway."

The "I should have realised" sentence writes itself: the letter waiting "for someone to admit it is theirs" was Teodor's, and the flashes were Nkem's.

**What lands:**
- Hamid's "It will hold." is the cast's one verbal habit.
- The tide sign-off climbs from "half and rising" to "higher than I would like".
- The goose recurs (the SUGAR clue, then the ticket).
- The line a player would quote is still "From the far bank the green lamp looks like a star somebody kept."
- The feeling at the end is tenderness.

**Delivery** (acceptance test 9):
- From the first tap to the solve, the screen and live regions carry only clues, counts and the tip.
- The journal lists only solved weeks, with "Also that week" placed before the solved line. That breaks JUDGE §3.12's order, but it reads in time order, so I accept it.
- Story off gives:
  - a "SOLVED" card;
  - a back headed "MERRIN REACH CROSSWORD · WEEK 1";
  - a titles-only journal;
  - "Fill the grid, then hold it to the light." as the goal line.

**Teodor's signature** sits under every note, on the back and in the journal. The phone card never covers it at the three gate frames.

**Gifts:**
- Kit's example is warm and specific: the kite in the oak, the leaky tent, the missed train, the café.
- Its card reads "FROM KIT · ON THE BACK / OUR YEAR IN NINE WORDS / Words 9 · Time · Help". It offers Copy a reply, which copies "Solved your crossing in 0:02, no hints.". It offers Write one back, which opens the maker as "Words you share with Kit".
- A visitor's gift is labelled in five places: on the envelope, in the hook slot, on the card line above the title, on the back, and under Your gifts.
- The maker's errors each name a next step ("OTT3R has a number in it. Spell it out, for example 2 as TWO.").

**Copy voice:** British spelling, present tense, no "!", "?", emoji, "AI" or "fail" in any of the 415 CONFIG strings.

**320×568:** see fix 1. The story text is whole there. The stats and week 2's signature are not.

**Meta-check flags:** "Monday" is the schedule's weekday; "Merrin" and "Reach" are the coined setting. All are intended.

## Quality bar (rows applied to story strings)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 11 | ★ | S | PASS | name-lint PASS on 15 surfaces (gather row 11); every story, clue, help and gift string read (index.html:244–607) |
| 16 | | S | PASS | name-lint: no health, brain, scarcity or lead wording; none in story or help strings |
| 57 | ★ | S | PASS | visitor label on envelope, hook slot, card line (before h2), back and Your gifts; none on Kit's (gift-r4 G1–G3); `h()` text only; ROT13 blocklist :3281 |
| 62 | ★ | S | PASS | `<title>` "Crossing Notes"; week titles 2–4 words; meta-check #62 WARN is the ruled key-name false positive |
| 63 | ★ | S | PASS | `claude:search` 363 chars, 4 sentences, no twist; "go up one a week" true (arc T: Mon 14 Dec opens week 2) |
| 64 | ★ | S | PASS | first frame: kicker, title, 10-word hook, goal line, no twist (matrix-anon-light-390.png, matrix-anon-dark-390.png, w320-anon-light-320.png, matrix-anon-light-1240.png) |
| 66 | ★ | S | PASS | house "Crossing Notes · Merrin Reach · Week 1 / curve time / no hints · @puzzle"; gift "Solved your crossing in …"; no note, twist or URL (gather 66; gift-r4 G1); Gentle wording is fix 2 |

## Story (S01-S22)
| # | Level | Status | Evidence |
|---|---|---|---|
| S01 | must | PASS | British spelling, present tense; no "!", emoji, "AI" or "fail" in 415 strings; "with help" after Reveal (card-sweep-revealed); Gentle "no hints" is fix 2 |
| S02 | must | PASS | beats keyed to unit (journal), solved and revealed (index.html:3626, 3658–3661); no timer or bare Next |
| S03 | must | PASS | first screen: board, 10-word hook, 8-word goal line (matrix-anon-light-390.png; arc L0 visible text) |
| S04 | must | PASS | hooks 8–11 words ≤58 chars; notes 39–49 words; endings 57–76 (brief's 80); clues ≤46 chars; buttons ≤18 chars |
| S05 | must | PASS | six hooks: place or object plus one oddity, present tense, no question, superlative or twist |
| S06 | stretch | FAIL | nothing before the solve, by design (JUDGE §3.12); escalation from W2 to W6 holds |
| S07 | must | PASS | four plants before the reveal on the solved path (arc L); on the Reveal path, three show on the backs, and the fourth is fix 3 |
| S08 | must | PASS | the sheet turns, then the back, then one card; Teodor and Nkem are known before week 6 |
| S09 | must | PASS | twist absent from title, `claude:search`, first frame and share text |
| S10 | must | PASS | W6 returns to the hook; helped endings quiet, halo off (:3607); "That’s every crossing so far." + Make a gift |
| S11 | stretch | PASS | one warm, wry register; hints, errors and the offer are plain |
| S12 | must | PASS | Teodor, Nkem, Yuki, Mariana, Hamid, Kit, Rosa; no ethnicity trait, no accents |
| S13 | must | PASS | all-ages; fictional Merrin Reach (real-place check owed with 10); no real people or brands |
| S14 | must | PASS | name-lint clean on all surfaces |
| S15 | must | PASS | Story On/Off (index.html:3304); "The backs so far" in Contents and on tall cards; no card gates play |
| S16 | must | PASS | card `aria-describedby` points to the note, then the line (arc L1–L6); one polite "Solved. Turned over: a note from Teodor."; real screen-reader pass owed |
| S17 | must | PASS | reduced motion paints the turned sheet (reduced-owner-step-win.png); `ui.live` is the one-sentence alternative |
| S18 | must | PASS | every story and gift string goes through `h()` as text; 0 innerHTML in GAME |
| S19 | must | PASS | selfTest 21/21 with identical digests in short, full, off and stripped modes (story-node.mjs) |
| S20 | must | PASS | 73-word note, empty cast and `on: "sloved"` play story-off with 81 cells and the field named in `__qa.errors` (fault-r4) |
| S21 | must | PASS | errors and maker lint name a next step; status lines true on every date tested; Help-row note is fix 4 |
| S22 | stretch | PASS | spoons in the bread bin, the goose's ticket, the boy who thanks the bench; "It will hold."; tenderness |

## Further nits
- **`ui.result` "Result"** (index.html:380, content.js:146) is a noun. Change it to "See the result" (+8 B). This is the third round it has been raised.
- **`hints.check`** "Marked what’s wrong in {clue}." (index.html:263, content.js:29) has no subject. Change it to "Wrong letters in {clue} are marked." (+6 B).
- **`ui.nextWeek`** "Next crossing on Monday." (index.html:344, content.js:110) can read as today when solved on a Monday. "A new crossing goes up each Monday." is true every day (+11 B).
- **Empty pill tops behind the card (ART DIRECTOR).** At 360×640 and 390×640, weeks 4 and 6, the after-row pills peek out above the card top as empty outlines (story-editor-emu-anon-week6-390x640.png, story-editor-week4-solved-card-360x640.png).
- **390×844 (PLAYTESTER).** Weeks 2, 4 and 6 scroll Time/Help under the button bar (overflow 155, 103 and 142 px). The line is clear (story-editor-week6-solved-card-390x844.png). The round-3 page gives the same numbers, so this is not a regression.
- **The opener after a code is read** still offers "Try the example" under the envelope (story-editor-gift-envelope-390.png).
- **An empty envelope title and name** give the copied wrap "Someone made you a crossword, “Crossing Notes”." (gift-r4 M). The quoted title reads as the gift's name.
- **The GAME literal** "This week’s crossing could not be laid out." (index.html:3364, ui-src/game.js:94) is outside `CONFIG.text` and names no fix (COMPLIANCE, row 53).
- **Your gifts** shows one visitor label under the whole list, Kit's example included (index.html:3711). This is carried; it is COMPLIANCE's call.
- **The desktop card kicker** breaks after "MERRIN REACH ·" (story-editor-card-1240.png). This is a known gap.
- **For COMPLIANCE:** the page is 303,514 B, while BUILD-NOTES says 303,508. The page was saved at 06:17, after the notes at 06:13.

LENS VERDICT: GO
