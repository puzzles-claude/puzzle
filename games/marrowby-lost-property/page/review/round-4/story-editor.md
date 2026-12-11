# Critic report: Marrowby Lost Property (New) — GO (partial verdict: STORY EDITOR lens only)

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html (core 0.2.1, pz-story 0.2.1) · **Evidence:** /home/user/puzzle/games/marrowby-lost-property/page/review/round-4/evidence/evidence.json, plus my own runs. Scripts and logs are in /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r4-story-editor/:
- `flows.mjs`: full3, short3, skip1, notyet1, practice, and the multi-shift runs multi-skip-skip-skip, multi-reveal-reveal-reveal, multi-reveal-notyet-reveal-short and multi-go-go-go-off.
- `cards.mjs`, `carry.mjs`, `escpage-ax.mjs`, `leak.mjs`, `lvfold4.mjs`, `lvfold4-notyet.mjs`, `plain.mjs`, `ax4.mjs`, `skipsettings.mjs`, `surfaces.mjs`, `shots2.mjs` and `count.js`.
- `steps-short.js` in the real viewer on ports 6135/6136 (`emu-short.log`, PASS for owner and anon; report /opt/frame-emulator/run/look-KLfcNm/report.json).
- The scratch copies `fix1/`, `fix3/` and `fix4/` test fixes 1, 3, 4 and 5. `patched/` is a plain-text-endings remix.

**Lenses:** STORY EDITOR (§3.3) only · **Date:** 2026-12-11
**Scores:** story musts 19/19 · stretch 3/3 · quality-bar rows on story strings (11, 16, 57, 62, 63, 64, 66): 7/7 PASS. The ★, non-★ and craft totals belong to the other lenses.
**Verdict:** GO, partial: this verdict covers only this lens's gate.
- Every story row passes in Full, Short and Off, after Reveal and after Skip story.
- The 0.2.1 story changes all work as the page uses them.
- Every round-3 story fix held.
- One owner check outside my gate fails: ruling (a)'s "figures clear of the actions". It fails on the Skip / Not yet / Escape path, which the builder's tour P did not measure (fix 1).

**Core-side (not counted):**
- 0.2.1's `chapter()` puts a one-letter first word into `textContent` twice: a remix's "A tap…" gives innerText "A A tap…" (ax4.mjs). It is announced correctly, and the shipped text has no such word.
- No core-side story fault remains.

**Owed before public release:** none from this lens.

**Seals hold (JUDGE risk 4):**
- `seal.js --check`: 6 ok, 0 problems.
- `test/run.js --quick`: 243/243, including Story validation 38/38, Sealed endings, opened 25/25 and Remix-safety fixtures 9/9.
- index.html has 0 hits for 16 ending phrases, including "Two taps on the glass", "whoever comes next", "never once got on it" and "Ticket E was hers".
- `leak.mjs` scanned the DOM, the live regions, `__qa` (with `answer()` called) and storage, at load and one move before the solve: 0 hits.

## Previous fixes

| R3 fix | Status | Evidence on the round-4 page |
|---|---|---|
| 1 "Atap" on the shift-3 finale | HELD | escpage-ax.log: the accessibility tree reads `StaticText: Two taps on the glass: Marsh, in the sun`. The seal is current (6 ok). `story-editor-two-taps.png` |
| 2 Leave a line right under the lamp row | HELD (the field) · regression on the note path | lvfold4.log, signed path: the field is above the actions at 320×568, 360×640, 390×592, 390×551, 360×551 and 390×844 (for example 282–350 against 425 at 390×551), and the figures are clear. lvfold4-notyet.log: on Not yet, Skip or Escape, the extra note line pushes the figures under the actions (fix 1). |
| 3 Escape on a first last page | HELD | escpage-ax.log: Escape on shift 3's page 1 leads to a result reading "…June O. Marsh The last page is in Story so far." Shift 1 gets the same note. |
| Nit: credits | HELD as ruled | "Credits: words and CSS drawings by the @puzzle house (MIT)…": the owner accepted "CSS drawings". |
| Nit: shift-1 recap | HELD | "…and a seed tray left on the sill for you." appears on the next-day shift-2 start card (carry.log) and in Story so far. Leak scan: 0. |
| Nit: counterfoils not logged after Reveal | Ruling (d), not re-raised | After Reveal, Contents reads "2 of 7" (reveal3.log). |
| Nit: "0 of 7" in Short and Off over a full journal | PARTLY | On 0.2.1 the count is "1 of 7" after a Short or Off solve (short3.log, off3all.log). Opening shift 2 or 3 still reads "0 of 7" over every earlier shift's entries (fix 3). |

**The owner's round-4 rulings, as my lens sees them:**
- **(b) The fifth tag reads "Ticket E": HELD.**
  - After Skip, Reveal and Off on all three shifts, the tags read "seed tray Ticket E", "sun hat Ticket E" and "suitcase Ticket E" (skip3.log, reveal3.log, off3all.log).
  - The gather's `win-anon-step-win.png` shows it in the real viewer.
- **(c) and (d):** accepted. Not re-raised.
- **(a) The result sheet:**
  - Leave a line is in view at all six sizes on both paths.
  - The figures are clear only on the signed path (fix 1).

**What 0.2.1 changed for the story, checked:**
- **Short mode opens the sealed ending and carries the sign.**
  - Shift 3 reads "Dawn. The 06:12 leaves on time, and the last hook is empty. RECEIVED BY *O. Marsh*". On Close, tag 5 reads "O. Marsh" and the screen reader hears "The last lamp goes out." (`story-editor-short-s3-received-by-marsh.png`)
  - Shift 1 reads "…The seed tray waits on the sill for a name. RECEIVED BY ___" with Not yet / Sign for it. Signing writes "you". The real viewer shows the same for owner and anon (`story-editor-viewer-short-s1-lastpage.png`, `story-editor-viewer-short-s1-signed.png`).
  - Story so far holds the whole sealed ending, opened inside the frame (`story-editor-viewer-short-journal.png`).
- **`sign` on any beat.** On a scratch remix with plain-text endings (plain.mjs):
  - Full and Short both offer Sign for it on shift 1.
  - Shift 3 shows "Received by O. Marsh".
  - The journal keeps "You signed for the seed tray.".
  - `__qa` is clean.
- **The drop cap.**
  - The shipped finale starts "Two taps", so it is unaffected.
  - A remix's "A tap on the glass" now reaches the accessibility tree as "A " + "tap on the glass…", with one visible cap (`story-editor-remix-a-tap-dropcap.png`).
- **The count.** It now matches the current shift's journal:
  - 7 of 7 in Full;
  - 1 of 7 in Short and Off;
  - 2 of 7 after Reveal.

  It does not match across shifts (fix 3).

**Regressions:**
- None in any story string.
- One layout regression, from the round-3 fixes S2 and S3 together, not from 0.2.1: fix 1.

## Top fixes (by player impact)

1. **[3 · owner ruling (a); not a story gate row, for PLAYTESTER and ART DIRECTOR to score] On Skip story, Not yet or Escape, the note "The last page is in Story so far." pushes the figures under the action row in both viewer frames.**
   - Evidence: lvfold4-notyet.log, sheet at scroll 0:

     | Frame | Figures | Actions top |
     |---|---|---|
     | 390×551 (anon viewer) | 397–442 | 425 |
     | 360×551 | 397–442 | 425 |
     | 390×592 (owner viewer) | 457–502 | 466 |

     - Screenshots: `story-editor-figures-under-actions-390x551.png` and `-390x592.png`.
     - The gather's own `evidence/shots/win-anon-step-win.png` and `reduced-owner-step-win.png` show the figures cut off too, because the win run takes the Skip path.
     - Tour P measured only the signed path.
   - Fix: make the note the result's line, so the sheet has the same height as on the signed path.
     - src/game.js:378 (index.html:3697): after `lr = hide(h('div', 'lr')),` add `kp = tale && m != 'off' && !ep.practice && (S.sk || cut || (sg && sg.player && B.sg != 1)),`.
     - :382 (index.html:3700): `line: B.hp || B.rv ? T.helpedLine + (kp ? ' ' + U.lastPageKept : '') : kp ? U.lastPageKept : T.winLine,`
     - :383 (index.html:3701): `body: h('div', '', lr),`
     - Cost: +15 B.
     - The result then reads "All home / The last page is in Story so far.". That is a clearer signpost, right under the title, and screen readers hear it with the win.
   - Verify: on the scratch copy `fix1/`, the Not yet path gives exactly the signed-path numbers:
     - 362–407 against 425 at 390×551;
     - 422–467 against 466 at 390×592, the touch already accepted for the signed path.

     See `story-editor-PATCHED-note-as-line-390x551.png` and `-390x592.png`. Re-run tour P on the Skip and Not yet paths.
   - One case is left: Reveal or "Do it for me" followed by Skip still adds one line ("Every item is home, with help. The last page is in Story so far."). It is rare.

2. **[7 · S15, S21] After Skip story, Settings still shows Story "Full", and choosing Full there never brings the cards back.**
   - Evidence: skipsettings.log:
     - "after Skip story: Settings Story row: Full [x], Short [ ], Off [ ]";
     - after Short and then Full in Settings, no card came at any of the next four counterfoils.
     - See `story-editor-settings-after-skip.png`: the 10 s chip has gone, and Settings reads Full.
   - Only the 10 s chip and Story so far's Turn back on undo the skip.
   - Cause: Skip story is the page's own `S.sk` flag (src/game.js:295, index.html:3668). Settings writes only the `story` pref, and `prefs.set` does nothing when the value is unchanged.
   - Fix (recommended): make the skip a pref that Settings shows.
     - :26 add `cards: true` to the prefs defaults.
     - :52 add `{ name: 'cards', label: U.cards }` after `'story'`.
     - :295 `function skip(on) { prefs.set('cards', !on); on && chip(U.skipToast, U.turnBackOn, () => skip(0)); }`
     - Replace each read of `S.sk` with `!prefs.get('cards')`: :270, :348, :383, :424–425 (radios checked only while cards are on; `onchange` calls `skip(0)`), :447.
     - Add `CONFIG.text.ui.cards: "Story cards"` and `cards:18` in the SPEC table (index.html:3459).
   - Minimum, if no new row: index.html:3585 `prefs.subscribe(k=>k=="hints"&&showHint())` → `prefs.subscribe(k=>{k=="hints"&&showHint();k=="story"&&S.sk&&skip(0)})`, +27 B. Short or Off in Settings then ends the skip, but Full, already checked, still does nothing.
   - Verify: run `node skipsettings.mjs`. After Skip, Settings must show the truth, and one choice there must bring the next counterfoil card back.

3. **[7 · S15] Contents reads "Story so far 0 of 7" on opening shift 2 or 3, while Story so far holds every earlier shift.**
   - Evidence: `story-editor-contents-count-shift2.png` shows "0 of 7" over 11 journal entries. The COUNT lines in skip3.log, reveal3.log and off3all.log show the same.
   - Cause: core's `journalItem` counts the current shift, but the page's journal is the whole series.
   - Fix: src/game.js:432 (index.html:3721): `const note = j && j.note` → `const note = j && label() + ' · ' + j.note`. Cost: +15 B.
   - Verify: on `fix3/` it reads "Story so far Shift 2 · 0 of 7".

4. **[7 · S21] How to play's Controls use core's generic verbs, so a stranger can't tell what x and o do.**
   - Evidence (surfaces.log): "Enter, Space, a click or a tap acts on the cell. Shift+Enter, a right-click or a long press marks it. Type x, o to fill the cell".
   - That is five verbs for the game's two marks, which the page calls strike or rule out, and ring or choose.
   - Fix: CONFIG.text.input (index.html:337): `input: { help: { values: "Type x to strike a hook out or o to ring it; Backspace clears it." } },` Cost: +81 B, so CONFIG stays under 27 KiB.
   - Verify: on `fix4/`, How to play shows the line, and `__qa.errors` and `warnings` are empty.

5. **[7 · S21] The same setting has two sets of labels.** Settings shows "Story: Full / Short / Off", while Story so far shows "Full story / Short / Off" (surfaces.log; the journal fieldset in short3.log).
   - Fix: CONFIG.text.storyModes.full (index.html:249): `"Full"`. Cost: −6 B.
   - Verify: on `fix4/` both read Full.

**Further nits (owner's call):**
- **Quote marks.** The story strings use 77 straight quotes and apostrophes ('Forty years I've…'), which is visible in Newsreader at 18 px. Curly quotes would read as premium, but they cost about 165 B and a reseal, and CONFIG has 160 B left.
- **Short mode after Reveal.** The page shows the shift's one `short` line, which never says "with help". The result line does ("Every item is home, with help."), and nothing celebrates, so S10 holds.

## Story (STORY EDITOR)

**The whole story, read as a stranger.** I read it in Full, Short and Off, after Reveal, after Skip story, after Not yet and after Escape, across all three shifts and the practice. It is still the best writing in the house, and 0.2.1 made Short mode a real way to read it.
- **The logbook lines** are fair clues and character at once: "my ~~last~~ shift", "Somebody is ~~leaving~~ hoping", "I counted twice", and the "and never…" that line 8 trails off on.
- **The counterfoils pay off** what each line planted: the candle in the slice, forty-one herons becoming forty-two, the lamp that "blinks at you twice, like a wink", "That's twice… I may be doing it on purpose."
- **The ending.** "'Forty years I've watched the 06:12 leave,' she says, 'and never once got on it.'" is still the line people will quote. "Two taps on the glass" now echoes the teach line, "Two taps ring it."
- **Sign for it.** On shift 1, "you" inked under "— O. Marsh, night clerk, last shift." lands as a welcome, not a gimmick.
- **The soft door.** Shift 3's "The seedlings want water on Thursdays. The logbook has blank pages." closes the series.

**Short mode** now tells the story in miniature:
- On shift 1, "The seed tray waits on the sill for a name." over a blank "Received by" line with Sign for it is the welcome, compressed.
- On shift 3, "Dawn. The 06:12 leaves on time, and the last hook is empty." over "Received by O. Marsh" lands the twist in two lines. The last lamp then goes out.

**Off mode** shows nothing of the twist on the board: every lamp goes out and tag 5 reads "Ticket E". Story so far still holds every recap and ending, with shift 1's Sign for it waiting.

**Caps** hold throughout (count.js):
- hooks 12/10/11 words;
- cards up to 42 words;
- endings 52/42/60 words over 2 cards;
- recaps up to 20 words;
- lines up to 85 characters;
- story words per shift 304/329/332.

**Provenance** lives in How to play, not in the credits: "A computer solver checks every shift and makes the weekly casebook, so there is one answer and you never need to guess." It keeps the house voice.

**What is left.** The remaining fixes are all in what surrounds the story, not in the text:
- a sheet that hides the figures on the path where the note shows;
- a Settings row that misreports a skip;
- a count that looks like a reset at the start of shift 2.

## Quality bar (story strings only)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 11 | ★ | S | PASS | name-lint: no third-party names on 15 surfaces; I read every CONFIG string and all 6 sealed endings (authoring/endings.js): none |
| 16 | | S | PASS | name-lint: no health/brain claims, scarcity or email field; none in story text |
| 57 | ★ | S | PASS | Player's line: `textContent`, `maxlength` and `slice(0, mx)`, with mx = `ST.after.max \|\| 90` (core caps 1–90) (index.html:3705); device-only, never shared; carry via textContent (:3631) |
| 62 | ★ | S | PASS | `<title>` "Marrowby Lost Property": 3 words, the coined name only (check-page, meta-check) |
| 63 | ★ | S | PASS | claude:search 490 chars, 3 sentences; names counterfoils and lamps-out, never the twist |
| 64 | ★ | S | PASS | matrix-anon-light-390, matrix-owner-dark-360 and matrix-anon-light-1240 show hook, goal, teach and Practise first; no card, no ending |
| 66 | ★ | S | PASS | Share "Marrowby Lost Property · Shift 3 · 0:07 · no hints · all five home" + bars; Reveal shows "revealed"; no person, item or hook text (all flows) |

## Story (S01-S22)
| # | Level | Status | Evidence |
|---|---|---|---|
| S01 | must | PASS | Present tense, second person, British spelling, no "!" in CONFIG (count.js voice scan); "with help" on helped line, hint moves, Reveal ask; honest solver line |
| S02 | must | PASS | Beats on start, unit, progress 0.5, mistake, hint, solved, revealed; no timer beat; start card always first (cards.mjs) |
| S03 | must | PASS | First frame is board + 12-word hook + goal + teach; no card (matrix shots) |
| S04 | must | PASS | count.js: hooks ≤12 w/≤70 c; cards ≤42 w/≤211 c; endings ≤60 w on 2 cards; recaps ≤20 w; lines ≤85 c; ≤332 story words a shift; buttons ≤18 c |
| S05 | must | PASS | "Five lost things hang at Marrowby Halt tonight. One has no name.": a place, an oddity, no question, no twist |
| S06 | stretch | PASS | cards.mjs: max 1 card on screen; start first; cards separated by play; only the final card → last page runs back to back |
| S07 | must | PASS | "~~last~~", "Don't let anyone talk you out of it" (shift 1 l6, shift 3 l9), "and never…" (l8) all pay off in dawn-3 |
| S08 | must | PASS | Lamps douse first, then ≤2 last pages; no mid-puzzle answer; Marsh known since shift 1 |
| S09 | must | PASS | Title, claude:search, first frame and share are twist-free; 0 ending phrases in index.html; leak.mjs 0 hits |
| S10 | must | PASS | Each ending closes its hook and returns to the hooks and sill; Reveal gives quiet helped endings (story-editor-reveal-s3-lastpage.png); Short/Off/Skip keep the ending in Story so far; no loss copy |
| S11 | stretch | PASS | One wistful, dry register; hints and errors plain ("Something on the board disagrees with the logbook.") |
| S12 | must | PASS | Names from many cultures; no phonetic accents; age, widowhood and the hospital job are colour, never clue or twist |
| S13 | must | PASS | All-ages; fictional halt; no real brands, places or people |
| S14 | must | PASS | name-lint clean; the deduction UI is a logbook and hooks |
| S15 | must | PASS | Skip story on every card; Full/Short/Off in Settings and Story so far; journal holds everything in every mode (full3, short3, off3all, skip3, reveal3). Settings misreports after Skip (fix 2) |
| S16 | must | PASS | cards.mjs: one card, read once on arrival, 4 Tabs to the card, Escape closes and focus returns; last pages focus their heading |
| S17 | must | PASS | sceneAlt dawn/keep/window/empty/out spoken in every flow; reduced-motion win PASS (reduced-owner-step-win.png) |
| S18 | must | PASS | `textContent` throughout; `~~x~~` → `<s>` with "crossed out:" (first-frame text "my crossed out: last shift") |
| S19 | must | PASS | engine-test: "story never reaches the solver: identical puzzles in full, short and off" |
| S20 | must | PASS | test/run.js: Story validation 38/38 and Remix-safety fixtures 9/9; plain-text sign keys checked (SW) |
| S21 | must | PASS | "All home", "Not quite…", "Casebook done…", "Nothing yet.", Reveal ask, toasts; errors say what to do next. Controls-help vocabulary is a nit (fixes 4–5) |
| S22 | stretch | PASS | A specific detail per beat (candle in the slice, page 212, a W as big as the form); Marsh's crossings-out; endings land "welcome" and "release" |

LENS VERDICT: GO
