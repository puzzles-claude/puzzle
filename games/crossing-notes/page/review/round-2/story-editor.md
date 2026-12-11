# Critic report: Crossing Notes (New) — GO (partial: STORY EDITOR lens only)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-2/evidence/evidence.json, plus this lens's runs (local Chromium over file:// with a fake clock, node:vm). Scripts and raw output are in /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r2-story-editor/: arc-pw.js (→ arc-pw-L/C/S/D.json), gift-fault-pw.js (→ gift-fault-pw.json), chip-pw.js, help-pw.js, story-node.mjs, fw-pw.js, mkfix.js, fix34-pw.js · **Lenses:** STORY EDITOR (§3.3) only, so this verdict is partial · **Date:** 2026-12-11
**Scores (this lens):** story musts 19/19, stretch 2/3 · quality-bar rows applied to story strings: ★ 6/6, non-★ 1/1
**Verdict:** GO (partial). Every story must row now passes. The six-week arc plays in order for a late starter, for a current player and for a player who has solved all six, and it never shows a "Week 7". The fixes below are should-fixes, with one timing condition: if the page goes live before Monday 14 December 2026, land fix 2 first.
**Core-side (not counted):** none for this lens.
**Owed before public release:**
- A real screen-reader pass of the result card (VoiceOver or NVDA, by a person). `aria-describedby` now resolves to the note and the solved line.
- A same-day real-place check of "Merrin Reach", done alongside the trademark search (check 10, by a person).
- If the page is published before 14 December 2026: fix 2.

## Previous fixes (round 1, this lens)

| Round-1 fix | Status | Evidence now |
|---|---|---|
| 1 S16: screen readers never hear the note | HELD | arc-pw L1–L6: the card's `aria-describedby` resolves to the note and then the solved line on every week; focus is on Share (index.html:3621-3622). A gift card resolves to the message (gift-fault-pw G2). |
| 2 ★57: gift text has no visitor label | HELD | gift-fault-pw G2: a code made with the page's engine shows "Made by a visitor, not by @puzzle" on the envelope, as the band's hook line and on the back. The built-in example from Kit shows none (G1). See story-editor-visitor-envelope-390.png, story-editor-visitor-poster-390.png and story-editor-visitor-card-390.png. |
| 3 S01: "written by hand" | HELD | index.html:256 now reads "the words and clues are written for each crossing; your browser lays out the grid…". |
| 4 S21: the poster explains gifts, not Teodor | HELD (changed) | `page.inline` "Fill the grid. Teodor writes on the back." sits under the sheet at 390 and in How it works at 1240 (matrix-anon-light-390.png, matrix-owner-light-1240.png). A gift shows "…Jonas writes on the back"; story off shows `page.goal`. The changed wording is accepted. |
| 5 S07/★63: the arc only works for week-1 starters | HELD, except the archive label (PARTLY; fix 4) | **Late starter, 2027-02-08:** gets weeks 1→6 in order, and a reload after week 1 lands on week 2. **All six solved:** "That's every crossing so far." plus Make a gift. **Week numbers:** none above 6. **Copy:** help[5] and `claude:search` are rewritten. **Archive label:** on a phone it never shows during a replay (fix 4). |
| 6 S21: opener and hint copy has no next step | HELD | index.html:315-321, 268, 328-329. On screen, one wrong letter gives "Fix the marked letters first: 1 still wrong." (help-pw). |
| 7 S21: early red and a grammar slip in the maker | HELD | A fresh maker shows no red text, and its heading reads "Words you share with them" (gift-fault-pw M; shots/33). There is one small leftover in the nits. |
| 8 S04: two buttons over 18 characters | HELD | `ui.example` "Try the example"; `ui.copyNote` "Copy a reply" (index.html:406, 395). |
| 9 S07: the letter vanishes in weeks 4-5 | HELD | Week 5's note (index.html:558) now ends "The letter is still on the shelf. Friday came and went. Tide: full." That is 49 words; with its solved line, 63 of the 80-word cap. |
| 10 S22: the journal is out of order | HELD | arc-pw "L journal" runs kicker, title, hook, note, "Teodor", "Also that week", solved line, for all six weeks. |
| 11 S20: a story typo stops the page | HELD | gift-fault-pw F covers four faults in copies of the page: a 73-word note, `on: "sloved"`, `mode: "loud"` and a 104-character hook. Each reaches `data-state=playing` with 81 cells and story off, and `__qa.errors` names the field. |
| 12 S02/53: CONFIG describes behaviour the page lacks | HELD | The header comment (index.html:242-244) is now true. `text.weekly` and `text.status` are gone, and `text.repeat` and `page.inline` are read. Every `text.*` key is referenced by GAME or reached through `T.maker[code]`, `T.gift[reason]` or `T.bands[band]`. |

**Round-1 nits.** Done:
- the hook is balanced;
- TORCH's clue is reworded;
- the gift card carries the gift's own title;
- Help says Reveal sits under Check;
- the keys line adds Cmd;
- `hints.check` works for one letter;
- `pii` gets a next step.

Two nits were declined, and both reasons are accepted. `envMeta` keeps "{n} words": the count only repeats when a title holds it, as the demo's does. The "The backs so far" label stays: it is the brief's own wording (JUDGE §3.12 C4).

**Regressions:** one, outside this lens's rows (fix 1). The "Start again" Undo chip no longer covers a square (the round-1 nit), but it now covers the Contents button and the title on every phone. No story regression was found.

## Top fixes (STORY EDITOR, by player impact)

1. **[3 · cross-lens, Playtester/Art Director · 37, 43] After "Start again", the Undo chip sits on the Contents button and the title for 10 s on every phone. A tap on ≡ hits Undo and silently restores the old state.**
   - Evidence (chip-pw.js):
     - At 390×844 and at 360×640, the chip is at [8, 6, 67, 48] and the menu button at [4, 12, 44, 44].
     - `elementFromPoint` at the menu button's centre returns `.cn-chip "Undo"`, both mid-solve and on a solved week.
     - See story-editor-restart-chip-390.png, story-editor-replay-start-390.png and the builder's own shots/32-from-the-archive.png ("≡Undo" overprinted on "CROSSING NOTES").
   - Cause: index.html:136 `.pz-band>.cn-chip{position:absolute;left:8px;top:6px;…}` plus index.html:3558, which appends the chip to `X.header` in bar mode.
   - Fix (Playtester/Art Director to place it): move the chip out of the band to a spot that covers no control and no square. One option is the dock, beside "Started again.": `dock.append(b)` in both modes, with the dock's extra height counted before `fit()`. Dropping the 69 B band rule pays for the new placement.
   - Verify: for the whole 10 s, `elementFromPoint` at the ≡ centre returns the menu button, and a hit test on every cell centre returns its cell.

2. **[7 · S21, 51] "Next crossing Monday" is untrue for anyone who solves week 1 before Monday 14 December.**
   - Evidence: arc-pw C.
     - On Saturday 12 Dec, solving week 1 sets the status to "Next crossing Monday".
     - On Monday 14 Dec, a reload shows the same solved week 1 and the same line, because week 1 runs until 20 Dec (engine.js:780, `week: max(0, w) + 1`). Week 2 arrives only on 21 Dec.
     - Today is Friday 11 December, so launch-weekend players hit this.
   - Fix: index.html:455 and content.js:217 become `firstWeek: "2026-12-07", // the Monday week 1 goes up; one more each Monday`.
     - This costs 0 bytes, and 7 December is a Monday.
     - Late starters still begin at week 1, because `houseKey()` serves the earliest unsolved week.
     - It is harmless if the page goes live after 14 December.
   - Verify: run fw-pw.js on a scratch copy.
     - Saturday 12 Dec gives "Next crossing Monday".
     - Monday 14 Dec opens `h:2:tea-hatch` with "Nkem's tea hatch opens at seven. Today it has no spoons."
     - `__qa.errors` and `__qa.warnings` are both empty.
     - Then re-run test/run.js, which reads `CONFIG.rules.firstWeek`.

3. **[6 · S10, S06 stretch] A late starter's card for weeks 1-5 offers only "Make a gift"; the next Teodor week appears only after the card is closed.** Late starters are every stranger who arrives after 21 December, and most of the page's gallery life.
   - Evidence:
     - arc-pw L1-L5: the card buttons are always ["Close", "Share*", "The backs so far n of 6", "Make a gift"].
     - After the card closes, the after-row says "Go to week 2" and the status line is empty (story-editor-late-week1-card-390.png, story-editor-late-week1-after-390.png).
     - The letter arc pulls hardest at the card, and the card points away from it.
   - Fix: index.html:3619. Replace `: { label: P.make, run: () => maker() } });` with `: goB.k ? { label: goB.textContent, run: () => go(goB.k) } : { label: P.make, run: () => maker() } });`.
     - `nextLine()` at index.html:3609 has already set `goB.k` and its label.
     - "Make a gift" comes back on the week the player catches up, and on week 6, where the delivered letter makes the best gift pitch. It stays in Contents throughout.
     - The brief's house-card list (JUDGE §3.10) predates ruling 4's catch-up arc.
   - Verify (fix34-pw.js on a scratch copy):
     - Weeks 1-5 end "Go to week 2" … "Go to week 6".
     - The button opens the next week with its hook.
     - Week 6 ends "Make a gift".
     - 0 page errors.

4. **[7 · ruling 4, S21] On a phone, "From the archive" never shows during a replay.**
   - Evidence:
     - Start again jumps straight into play mode, where the kicker is hidden. arc-pw "L replay start": the kicker text is "Merrin Reach · Week 6 · From the archive" but `kickerVisible` is false, and the status says "Started again." (story-editor-replay-start-390.png).
     - The replay's card kicker reads "MERRIN REACH · WEEK 6 · THE BACK".
     - The label shows only after a reload, on the poster (story-editor-replay-reload-390.png), or at 1240 (story-editor-replay-1240.png).
   - Fix: index.html:3559. Replace `shell.setStatus(U.restarted);` with `shell.setStatus(puz.kicker.includes(T.repeat) ? puz.kicker : U.restarted);`.
   - Verify: story-editor-fix-replay-status-390.png (scratch copy). The status above the clue bar reads "Merrin Reach · Week 6 · From the archive". Restarting an unsolved week still says "Started again."

   **Bytes for fixes 3 and 4:** together they add 104 B against 64 B of game-part headroom. Remove two GAME comments that nothing reads:
   - index.html:3504's trailing `// the goal: How it works (wide), under the sheet (phones)`;
   - index.html:3399's `// inside the dock's region: core's .pz-r is no landmark (axe region)`. This is not a CORE-WORKAROUND marker, and BUILD-NOTES keeps the reasoning.

   Net: −25 B (mkfix.js on a scratch copy).

5. **[6 · S21, 65] A gift's wrap text sends the recipient to "Open Crossing Notes" with no address.**
   - Cause: `CONFIG.shareUrl` is empty (index.html:610), so `page.wrap` is used rather than `wrapUrl`. A friend who receives the message has to find the page in the gallery by name.
   - Fix (owner, at publish): set `shareUrl: "https://…"` to the published page's address. The SPEC already accepts it (pattern `^(https://\S+)?$`), and the wrap line then reads "Open {url}, tap Open a gift, and paste this whole message." This costs 0 bytes beyond the address.
   - Verify: Fold and copy in the maker. The copied text starts "Kit made you a crossword, … Open https://…".

6. **[7 · S21] The maker shows "Write your note on the Back tab." in error text the moment the Back tab opens, before the giver has typed anything.**
   - Evidence: gift-fault-pw M ("M back tab texts"). This is the round-1 early-red problem, moved one tap later.
   - Fix (index.html:3764): gate `messageEmpty` on Fold and copy only.
     - Add `let tried = false`.
     - In `send()` (index.html:3785), set `tried = true` before `rebuild()`.
     - In `lint()`, skip `messageEmpty` while `!tried`.
     - Change `maker.messageEmpty` (index.html:300) to "Write a note for the back." It is shorter, so it pays for part of the change.
   - Verify: opening the Back tab shows no lint text. Pressing Fold and copy with an empty note shows the line.

## Story (STORY EDITOR)

**The arc now works for everyone.** Fake-clock runs:

| Player | Date | What happened |
|---|---|---|
| Late starter | 2027-02-08 | Got "Merrin Reach · Week 1" with the bell hook. Played weeks 1→6 in order, with a reload after week 1 that landed on week 2. Every plant (Nkem's two flashes, the letter on the shelf, "three flashes would mean come across", "Friday came and went") came before the week-6 reveal. |
| Current player | 2026-12-21 | Got week 2, then "Next crossing Monday". |
| Mid-arc returner | 2027-02-01 | Got week 3. |
| All six solved | returning | Sees the week-6 back, the hook, "That's every crossing so far." and Make a gift. Contents has no stray "Go to week". Start again gives the archive-labelled replay, after a reload. |

No kicker went above Week 6. Story off gives a clean "Solved" card, a back showing only "Merrin Reach · Week 1", a titles-only journal and the same "Go to week 2" (arc-pw S).

**What still lands.** The six hooks:
- name a concrete place or object plus one oddity;
- run 8-11 words and 50-58 characters;
- mostly hand the player a gimme answer.

The notes and endings:
- Each note pays off a clue the player has just solved.
- The tide sign-off rises to "higher than I would like" as week 6 floods.
- The week-6 lines match JUDGE C3 word for word (index.html:582-583).
- The reveal reads as tenderness, with a soft door.
- The quotable line is still "From the far bank the green lamp looks like a star somebody kept."
- The "I should have realised" sentence writes itself: Teodor fussed over LETTER longest, Nkem flashes to him every morning, and three flashes mean come across.

**Delivery** still honours acceptance test 9.
- No story text shows between the first tap and the solve.
- The journal lists only solved weeks.
- Reveal gives the quieter "Solved with help…" line with no halo (help-pw: halo opacity 0).
- Reduced motion snaps the turn (reduced-owner-step-win.png).
- `selfTest` passes 21/21, with identical layout digests in short, full, off and stripped modes (story-node.mjs).

**What is left is around the edges.**
- On a late starter's card, the onward path points to the gift maker rather than the next week (fix 3).
- One status line is untrue for launch-weekend players (fix 2).
- The archive label is invisible on phones (fix 4).
- The gift wrap has no address until the owner sets `shareUrl` (fix 5).

None of these breaks the story. Fixes 2 and 3 are the two that most strangers would meet.

**Copy voice.** Every visible string is in British spelling, plain and present tense, with no "!", no emoji and no "AI". Errors name a next step. Clues keep one warm voice with no crossword-ese. The British lean (TORCH, SCONE, TEAPOT's coat, "trousers") is always crossed.

**Meta-check flags.** "Monday" is the schedule's weekday, and "Merrin" and "Reach" are the coined setting. All are intended.

## Quality bar (rows applied to story strings)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 11 | ★ | S | PASS | name-lint PASS on 15 surfaces; every story, clue and gift string read (index.html:245-611); no third-party names |
| 16 | | S | PASS | name-lint clean; no health, brain, scarcity or lead wording in any story string |
| 57 | ★ | S | PASS | visitor label on envelope, band and back, not on the built-in example (gift-fault-pw G1/G2); `textContent` via `h()`; ROT13 blocklist and caps reviewed |
| 62 | ★ | S | PASS | `<title>` "Crossing Notes" (2 words); week titles 2-4 words |
| 63 | ★ | S | PASS | `claude:search` (363 chars, 4 sentences) "Six crossings … go up one a week"; true under the capped arc (arc-pw L) |
| 64 | ★ | S | PASS | first frame: kicker, 10-word hook, 8-word goal line; no twist, no dialog (matrix-anon-light-390.png, story-editor-late-first-390.png) |
| 66 | ★ | S | PASS | house share "Crossing Notes · Merrin Reach · Week n / curve time / help · @puzzle"; gift share "Solved your crossing in …"; no note, twist or answer (arc-pw L, gift-fault-pw G2) |

## Story (S01-S22)
| # | Level | Status | Evidence |
|---|---|---|---|
| S01 | must | PASS | British spelling, no "!", emoji, "AI" or "fail" in visible copy; "written by hand" gone (index.html:256); "with help" after Reveal |
| S02 | must | PASS | beats keyed to unit, solved and revealed only (index.html:3614, 3643); no timer, no bare Next |
| S03 | must | PASS | first screen: board plus a 10-word hook plus an 8-word goal line (story-editor-late-first-390.png) |
| S04 | must | PASS | hooks 8-11 words / ≤58 chars; notes 39-49 words; note plus solved 57-76 (brief's 80-word ending, JUDGE §3.12); all buttons ≤18 chars; "Result" noun label is a nit |
| S05 | must | PASS | six hooks: place or object plus one oddity, present tense, no question, superlative or twist |
| S06 | stretch | FAIL | nothing before the solve by design (JUDGE §4); series-level escalation W2→W3→W4→W5→W6 is good |
| S07 | must | PASS | every player now gets the plants in order before the reveal (arc-pw L: late starter W1→W6; C: current; mid-arc returner → W3) |
| S08 | must | PASS | the sheet turns, then the back plus one card; Teodor signs every back, so he is not new at the reveal |
| S09 | must | PASS | twist absent from title, `claude:search`, first frame and share text |
| S10 | must | PASS | W6 closes "The boat goes anyway"; Reveal ending quiet, halo 0 (help-pw); no loss copy; all-six state: "That's every crossing so far." plus Make a gift |
| S11 | stretch | PASS | one wry, warm register; hints and errors plain |
| S12 | must | PASS | Teodor, Nkem, Yuki, Mariana, Hamid, Kit, Rosa; no trait by ethnicity; no accents |
| S13 | must | PASS | all-ages; fictional Merrin Reach (real-place check owed with check 10); no real people or brands in story |
| S14 | must | PASS | name-lint clean on all surfaces |
| S15 | must | PASS | Story On/Off (index.html:3287); journal "The backs so far"; no story card gates play |
| S16 | must | PASS | result card `aria-describedby` → note, then solved line (arc-pw L1-L6); focus on Share; real screen-reader pass owed |
| S17 | must | PASS | reduced motion snaps the turn (reduced-owner-step-win.png); `ui.live` "Solved. Turned over: a note from {name}." |
| S18 | must | PASS | every story and gift string reaches the DOM as text via `h()` (index.html:3271, 3568, 3645); no innerHTML in the page |
| S19 | must | PASS | `selfTest` 21/21 and identical digests in short, full, off and stripped (story-node.mjs); the story-off fallback keeps 81 cells (gift-fault-pw F) |
| S20 | must | PASS | four story faults play story-off with `CONFIG.puzzles[0]… fix: …` messages in `__qa.errors` (gift-fault-pw F; story-node S20) |
| S21 | must | PASS | errors say what to do next (index.html:279-321); see fix 2 (launch-window status) and fix 6 (maker timing) |
| S22 | stretch | PASS | specific details (spoons in the bread bin, the goose's ticket, a boy who thanks the bench); verbal habits; the ending's feeling is tenderness |

## Further nits
- **`ui.nextWeek`** "Next crossing Monday" (index.html:348) has no full stop, while "That's every crossing so far." has one. Use "Next crossing on Monday." (+4 B).
- **`ui.result`** "Result" (index.html:380) is not verb-first (S04). Use "See the result" (+8 B).
- **`hints.check`** "Marked what's wrong in {clue}." has no subject. "Wrong letters in {clue} are marked." reads as plain present tense.
- **README.md:239** says "Go to week {n}" keeps earlier weeks reachable, but it moves forward to the earliest unsolved week. Earlier weeks are readable in the journal, not playable. README.md:379's "reshuffle future archive repeats" describes repeats the page never shows.
- **Story budget.** Each week runs 68-87 story words (hook, note and solved line), which the brief's 80-word ending allows. Keep weeks 7+ within it.

LENS VERDICT: GO
