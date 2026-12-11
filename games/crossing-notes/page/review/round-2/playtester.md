# Critic report: Crossing Notes (New), round 2 — NO-GO (PLAYTESTER lens only; the verdict is partial)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-2/evidence/evidence.json, plus my own runs: emulator ports 6151,6152 (owner and anon, 390), and local Playwright with CDP touch at 320×568, 360×551, 360×640, 390×551, 390×592, 390×844 and 1240×800. Scripts: /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r2-playtester/ · **Lenses:** PLAYTESTER (§3.1) only · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 8/8 (★47 under the owner's waiver) · non-★ 9/12 (75%) · craft musts 7/8 applicable (C13 and C18 N/A), stretch 1/2 · story: not this lens
**Verdict:** NO-GO. One gate row fails: C17. The Start again Undo chip is a round-1 fix that regressed (fix 2). It now draws as bare text over the menu icon and the title, and for 10 s a tap on the menu undoes the restart. The worst problem for players is not in my rows (★35 belongs to the art director): in the 551 px signed-out frame, the bottom rows of weeks 2, 4 and 6 sit under the keyboard dock, and the active word goes there with it (fix 1).
**Core-side (not counted):** ★38 and ★41 have their root cause in core (pz-words commits on `click` and eases each key over .42 s). The page's workarounds hold. The stat values still show their final number for one frame before they roll up (`shell.win`, listed in BUILD-NOTES).
**Owed before public release:** typing with two thumbs on a real phone (check 59, compliance's row; see the nit about chained rollovers). Fix 3 is a publish step: set `shareUrl` once the page has its URL.

## Previous fixes

| Id | Status | Evidence (round 2) |
|---|---|---|
| P1 phone keys commit on press; no ghost letters | **HELD** | Two-thumb pairs gave 20/20 at 320×568, 360×640, 390×592 and 390×551, with no `pointercancel`. Slide 1/1, burst 20/20, paced 20/20 (`p1-pairs.mjs`, `p1-keys.mjs`). 0 stray letters in 499 first taps on bottom-region squares across weeks 1–6 at 360×640, 390×592, 390×551 and 360×551 (`ghost.mjs`) |
| P2 redo on touch; keyboard redo on the toolbar | **HELD** | Redo is 44×44 at 320, 360 and 390. Three Undos then two Redos: 4 → 1 → 3 letters, and the label reads "Undo D in 4 Across". At 1240, Ctrl+Shift+Z with focus on Undo redoes, and Enter on Undo still undoes (`redo.mjs`) |
| P3 axe on numbered filled squares | **HELD** | axe found 0 violations on a full grid with one wrong letter, on the card and after Close (`play360.mjs`). The numbers render through `::before` (index.html:103) |
| P4 card hides its stats on short phones | **HELD** (changed) | 360×640: stats at 533–558, buttons at 570–640, no inner scroll. 390×551: stats 452–477, buttons 481–551. 320×568: stats 471–496, buttons 498–568 (local fallback fonts; the builder's "known gap" did not reproduce). `playtester-card-360x640.png` |
| P5 full-grid line cut at 360 | **HELD** | "Every square is filled. Check shows what to fix." fits on one line at 360: 285/285 px (`playtester-fullwrong-360.png`) |
| P6 no 60 s first puzzle | **Ruling: waiver granted, condition met** | A modelled cold solve of week 1 at 390×844 took **2:36 on the card's timer, 2:46 from page open**, with no help (details in the paragraph below; `playtester-cold-solve-card-390.png`) |
| P7 / S4 first frame never says what to do | **HELD** (changed) | "Fill the grid. Teodor writes on the back." (41 characters) sits under the sheet at 320–390 and under How it works at 1240 (matrix shots) |
| P8 show-through readable before the turn | **HELD** | At ≈380 ms, while 7 animations run, `.cn-thru` computes `scale: -1 1`. The note reads mirrored over the lit sheet (`playtester-showthrough-380ms-360.png`) |
| P9 card at 916 ms | **HELD** | The card opens 894 ms after the last key's pointerdown, and the light starts at 122 ms (360×640, CDP touch) |
| P10 three copy lines | **HELD** (changed) | "Words you share with them", "Fix the marked letters first: 1 still wrong.", "Marked what’s wrong in 1 Down." |
| P11 no help offer, no lanes | **Declined; kept as conditional fix 4** | See fix 4. My three non-★ FAILs (44, 49, 50) use up the whole non-★ allowance on their own |
| P12 tools live after the solve | **HELD** | After Close, Undo, Redo, Hint and Check are all hidden. The after row offers Show the answers, Result and Make a gift |
| Nit: band fade on desktop | HELD | Guarded with `innerWidth < 1180` (index.html:3429) |
| Nit: Start again chip covered a square | **REGRESSION** | It moved into the band with no background and now covers the menu (fix 2) |
| Nit: navy cursor through the light moment | HELD | No cursor fill in the 380 ms frame |
| Nit: `.pz-key` .42 s ease (★41) | HELD | `transition-duration:.12s` (index.html:143); the key ledge drops in the first frame |
| Nit: 48 worked example | HELD | `help[0]` has the OTTER example; the rules run 85 words |
| Nits: word stagger (C13), sound (44), idle cue (C18) | Declined | I accept C13 and C18 (see the rows): the brief keeps help actions and the poster still. 44 stays a FAIL |

**Regressions introduced by the fixes:** one, the Start again chip (fix 2). The builder's own `shots/32-from-the-archive.png` shows it.

## Top fixes (by player impact)

1. **[3 · ★35 (art director's row) · brief §3.5 "The active word clears the dock by 8 px"] In short frames, the bottom rows of the grid sit under the keyboard dock, and nothing scrolls the active word back into view.** This affects the signed-out gallery frame on 640 px phones, which is 551 px tall.
   Evidence: `fitall.mjs` measures the bottom of the last letter square against the top of the dock, at the 25 px floor:

   | Weeks | 360/390×551 | 320×568 |
   |---|---|---|
   | 2 | 41 px hidden | 36 px |
   | 4 | 29 px | 12 px |
   | 6 | 42 px | 25 px |
   | 1 and 5 | 5 px (at 360) | — |
   | 3 | 8 px | — |

   In week 6 at 390×551, 5 Down and 7 Down run under the dock, and 9 Across is completely hidden while it is the active clue: the player types into squares they cannot see (`playtester-week6-390x551-word-under-dock.png`). `scrollY` stays 0. The page can scroll (document 630 px tall), but nothing tells the player to.
   Fix:
   - At index.html:3484, after `grid.refresh(); meter(); clueUi(); labels();`, add:
     ```js
      if (mode === 'play' && !done && innerWidth < 1180) { const r = [...front.querySelectorAll('.is-word,.is-current')].map((e) => e.getBoundingClientRect()), lo = Math.max(...r.map((x) => x.bottom)) - dock.getBoundingClientRect().top + 8, hi = Math.min(...r.map((x) => x.top)) - X.header.getBoundingClientRect().bottom - 8; if (lo > 0 || hi < 0) scrollBy(0, lo > 0 ? Math.min(lo, hi) : hi); }
     ```
   - Before index.html:151, add `.cn-bar:not(.cn-done) .pz-band{position:sticky;top:0;z-index:6}` so the play bar and its tools stay in place while the sheet scrolls.
   - Bytes: +454 B as written. Take them from the CONFIG comments that repeat REMIX GUIDE lines 16–18: the theme comments at lines 436–444 (184 B) and the rules comments at lines 450–457 (433 B), 617 B in all. Compliance should confirm which comments can go.

   Verify (done on a scratch copy): `hidden.mjs` finds 0 of 12 clues under the dock for weeks 1, 3 and 6 at 360×551 and 390×551 (`playtester-week6-390x551-fixed.png`). Week 1 still plays to the win at 360×640, 390×551 and 390×844. Nothing scrolls during play at 360×640, and the card frame is unchanged (`playtester-card-390x551-with-fix1.png`).

2. **[3 · C17, ★43 · REGRESSION] After Start again, the Undo chip is bare white text drawn over the menu icon and the title, and for 10 s it swallows taps on the menu.**
   Evidence (emulator, owner and anon, 390): the chip is at x 8, y 6, 67×48, with a background of `rgba(0,0,0,0)`, because core strips button backgrounds in the band. `elementFromPoint` at the centre of the menu returns `.cn-chip`, so a player who opens Contents within 10 s undoes their own restart. Screenshots: `playtester-restart-chip-emu-390.png` and `playtester-restart-chip-360-3x.png` (the chip reads "☰ndo" over "0 of 33 letters").
   Fix (+19 B, inside today's 64 B headroom):
   - index.html:136: change `left:8px` to `left:52px`.
   - index.html:190: make the selector `.pz-dlg[data-pz-dialog=win] .is-primary,.pz-band>.cn-chip{background:var(--pz-glow);color:#0c181e}`.

   Verify (done on a scratch copy): the chip is a glow pill at x 52, and the menu's hit test lands on the menu (`playtester-restart-chip-fixed-360-3x.png`). Tapping the chip still restores the board (3 letters back).

3. **[5 · the gift receiver's first 10 seconds] The gift message gives no way to reach the page.** `shareUrl` is `""` (index.html:610), so the copied text says "Jo made you a crossword, “Six things from the coast”. Open Crossing Notes, tap Open a gift, and paste this whole message." It names no link (my `gift.mjs` clipboard read). A receiver in a chat app cannot open "Crossing Notes" without hunting for it. Everything after that works: a junk paste, a cut code, an email-quoted code, a bare code and the whole message each get the right result, and the receiver's card focuses "Write one back".
   Fix: this is a publish step. Once the page has its https address, set `shareUrl: "<that address>",`, which switches the message to `text.page.wrapUrl` ("Open {url}, …"). The ≈70 B come from the same comments as fix 1.
   Verify: after Fold and copy, the first line of the clipboard holds the URL. Pasting the whole message into Open a gift still shows the envelope (brief §3.0 item 3: the codec decodes after a URL).

4. **[6 · 50, 49 · declined in round 1, kept with a stronger argument] Help is never offered, and there is no player-facing purist or gentle lane.**
   The stronger argument:
   - In the cold solve, the stall point is 1 Down, "On in the hut before the first passenger". LIGHTS and HEATER also fit its 6 letters, and on phones the Hint control is an unlabelled bulb icon.
   - This lens's non-★ FAILs (44, 49, 50) are 3 of 31, the whole allowance a New release has (≥90%). One non-★ FAIL from any other lens misses the gate, and this pair is the cheapest to flip.

   Fix:
   - (a) `text.ui.offer: "Stuck? The bulb gives one letter.",` and in `changed()` and `play()`, re-arm a 120 s timer that sets that status once: at most 3 times per puzzle, and never when Hint is hidden.
   - (b) A Settings row "Help" with Standard, Gentle (first letters given) and No hints, read in `open()` as `E.start(m, { assist: prefs.get('assist') || RU.assist })`. "No hints" is the purist toggle.
   - Bytes: about 450 B. They do not fit: fixes 1–3 leave about 74 B of the 617 B of comments, and fixes 5–8 together add 18 B. This is the owner's call against the 90% gate.

   Verify: after 120 s idle on a fake clock, the offer shows once. With "No hints", the bulb is hidden on the next puzzle.

5. **[6] The play-bar title truncates to "CROSSING NOT…" at 360** (134 px of text in a 128 px box; "CROS…" at 320). It shows in every phone play frame. Fix: at index.html:156, use `font-size:15px` (0 B; about 126 px at 360). Verify: `scrollWidth ≤ clientWidth` for `.cn-bar h1` at 360.

6. **[6 · desktop clue list] The rows of the Across and Down list are centred, so the clue numbers wander.** Evidence: `.cn-list button` inherits `justify-content:center` from `.pz-btn`. At 1240 the numbers sit at x 19–33 px (`desk.mjs`), and the ragged edge shows in the builder's `shots/34-desktop-mid-solve-1240.png`.
   Fix: at index.html:182, add `justify-content:flex-start;` to `.cn-list button{…}` (+25 B).
   Verify: every `.cn-list b` shares one x position at 1240.

7. **[7 · 51] "Next crossing Monday" is false until 21 December for anyone who solves week 1 before Monday the 14th.**
   Evidence: `rules.firstWeek` is `"2026-12-14"` (index.html:455). Fixed-clock runs (`dates.mjs`) with week 1 solved show:
   - 2026-12-14: still week 1;
   - 2026-12-20 23:30: still week 1;
   - 2026-12-21 00:30: week 2.

   Today is Friday 11 December. Anyone who plays now is promised a crossing on the 14th that does not arrive.
   Fix: if the page ships before 14 December, use `firstWeek: "2026-12-07",` (0 B), so that week 2 lands on 14 December. A newcomer still starts at week 1, the earliest unsolved week.
   Verify: engine-test's year sweep. A fixed clock at 2026-12-14 with week 1 solved opens week 2.

8. **[7 · C03, 45] On desktop the one-time tip is cut to "Tap a square twice to switch across and..."** Evidence: the builder's `shots/34-desktop-mid-solve-1240.png` (real fonts): the status line is clamped to 1 line in the 300 px column (index.html:133).
   Fix: at index.html:358, `tip: "Tap a square twice to switch direction.",` (−7 B).
   Verify: it sits on one line at 1240 and at 360.

**Further nits:**
- A chained two-finger rollover over CDP, where a finger is down at every moment, got `pointercancel` after the second key and dropped the rest (`p1-roll.mjs`). The paired rollover, the same method as round 1, is 20/20. This is likely an emulation artifact; check it on a real phone (59).
- The one-time tip stays in the status line for the whole first solve. In the cold run it was still there at the finish.
- Skip to card took 11–28 ms over CDP (the brief asks for ≤ 20 ms, and the 28 ms includes dispatch).
- The cards at 390×551 and 320×568 scroll 8–10 px inside, which is only padding.
- A fresh maker shows the demo as grey placeholders (KITE, Rosa); "0 of 60 letters" tells the player they are empty.
- There is no sound (44). There is no `#hash` replay (C31, gifts are codes by design).

## What a player feels (PLAYTESTER)

Getting going is quick:
- **First letter:** a stranger needs two taps, a square and then a key. The poster's one line says what to do, and the direction model never put a letter in a word I did not choose:
  - a second tap or a tap on the clue bar turns the direction;
  - Delete at an empty word start steps back into the previous word before it clears;
  - Previous and Next wrap.
- **Keyboard:** typing is now trustworthy: paired two-thumb rolls, slides and bursts all land, and no first tap ever types.

The waiver condition holds. My modelled cold solve of week 1 finished in **2:36 on the card, 2:46 from open**, with no help:
- reading at 3.3 words a second;
- 4–10 s of thinking per clue;
- 1 Down skipped after 8 s and filled last from its crossings;
- 0.45 s per key and two typos.

A slower thinker (×1.5) lands near 3:10.

A full grid with one wrong letter says "Every square is filled. Check shows what to fix." It shows 33 of 33 letters, the strip stays at 92% and nothing glows. Check marks the letter, and Hint sends me back to it.

**The moment of delight is still the turn.** At 122 ms the sheet lights. Teodor's note shows through mirrored, and the paper turns over to his note about TIDE, a word I had just typed. On the gift side the back reads "Dear Sam, … Jo", with "Write one back" ready under the thumb.

What spoils it:
- in the signed-out phone frame, later weeks type into squares hidden under the keyboard (fix 1);
- a gift receiver is told to "Open Crossing Notes" with no link (fix 3);
- Start again leaves a garbled "Undo" on top of the menu (fix 2).

There are no streaks, countdowns or guilt.

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 4 | ★ | P | PASS | Win run as owner and anon (look-qOaoci): 33 letters, solved, card, Share, no URL, 0 errors. A gift solve to "Write one back" in `gift.mjs` |
| 21 | | P | PASS | The win is the fill matching the stored answer. A solved week reloads as solved with the back showing (`misc.mjs`) |
| 22 | | P | PASS | Reload mid-puzzle: 6 moves, 5 letters and both wrong marks restored (`playtester-reload-mid-360.png`). The save holds gen `1k14mcs.1` |
| 24 | | P | PASS | Hint on a wrong word: "Marked what’s wrong in 1 Down." with 2 marks, then "Fix the marked letters first: 2 still wrong." Clean word: "One letter of 1 Down is in." |
| 26 | ★ | P | PASS | One Tab stop; value-first label "blank, 1 Down, row 2, column 1"; arrows move (gather keyboard row) |
| 28 | ★ | P | PASS | No drags; tap-only solves at 320–390 with CDP touch and in the emulator |
| 34 | | P | PASS | The timer preference is off by default; time appears only on the card |
| 38 | ★ | P | PASS | Page CORE-WORKAROUND at index.html:3308–3309. Pairs 20/20, slide 1/1, burst 20/20, 0 `pointercancel`. 0 ghost letters in 499 first taps |
| 40 | | P | PASS | Burst: 20 keys give 20 moves (gather 176 ms; CDP touch 665 ms) |
| 41 | ★ | P | PASS | The letter lands and `.is-down` is set while the key is held. The ledge drops at once, the transform takes .12 s, and the cursor fill completes by 66 ms |
| 42 | | P | PASS | Breath 122 ms, card at 894 ms, 0 animations at 1.7 s. Reveal: no halo, "Solved with help", the `revealed` beat |
| 43 | ★ | P | PASS | Unlimited labelled Undo; Redo on touch and on keys. The Start again chip restores the board for owner and anon (its look is fix 2) |
| 44 | | P | FAIL | No sound at all (a BUILD-NOTES deviation); no mute to persist |
| 45 | | P | PASS | Checking is opt-in. A full grid with one wrong letter shows a one-line sentence, 33 of 33, strip at 0.92, light and halo opacity 0 |
| 47 | ★ | P | PASS (waiver) | Owner ruling: the modelled cold solve of week 1 took 2:36 on the timer and 2:46 from load, with no help (`cold.mjs`) |
| 48 | | P | PASS | Rules (`help[0..2]`) run 85 words with the OTTER worked example |
| 49 | | P | FAIL | No player lanes; `assist` is CONFIG-only (declined; fix 4) |
| 50 | | P | FAIL | No help offer and no purist toggle (declined; fix 4) |
| 51 | | P | PASS | Reload lands on the saved board. A solved week shows the back and "Next crossing Monday" (that line is false before 14 December, fix 7) |
| 66 | ★ | P | PASS | Share text: "Crossing Notes · Merrin Reach · Week 1 / ▁▂▃▄▅▅▅▆▇█ 2:36 / no hints · @puzzle"; no URL and no letters |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C02 | must | PASS | Ready in 367–642 ms (emulator); the first tap enters play on the square tapped |
| C03 | must | PASS (ruling) | 31 words above the fold at 390, against 25. Owner ruling: the first frame reads calm (band, one hook, an empty sheet, one line, one button). The goal line has 41 characters |
| C11 | must | PASS | On pointerdown, `.is-down` is set and the 2 px ledge drops in the first frame; the letter is typed before release |
| C13 | must where it applies | N/A | Changed from round 1's FAIL. The only multi-cell results are Check marks and Reveal fills. They persist, and a sentence states them; brief §3.7 keeps help still. The solve is one sheet-wide light, not a cell cascade |
| C14 | must | PASS | Tabular read-out; the stats roll in about 200 ms. The final-value flash for one frame is core-side |
| C15 | must | PASS | Breath 122 ms; card at 894 ms; focus goes to Share (house) or Write one back (gift) |
| C16 | must | PASS | No particles; 0 animations at 1.7 s; a tap at 260 ms brings the card in 11–28 ms |
| C17 | must | **FAIL** | Undo is unlimited and labelled, and the restart chip works. But the chip has no visible body: white text over the menu icon and the title, and it takes the menu's taps for 10 s (regression, fix 2) |
| C18 | must | N/A | Genre: a crossword is solved by reading, which is the basis of the owner's ★47 waiver. Brief §3.4 says "Nothing moves before the first tap", which rules out an idle demo. If the owner wants it scored, it fails |
| C19 | stretch | PASS | A crossing letter first, the whole word last; a wrong word is marked instead. It tells rather than teaches, but this is the genre's gentlest rung |
| C29 | must | PASS | No energy, streak or countdown. "The backs so far 1 of 6" is a collection, not a threat |
| C31 | stretch | FAIL | A spoiler-free share line, but no `#hash` replay (gifts are codes by design) |

LENS VERDICT: NO-GO
