# Crossing Notes: build notes (D2 "Onion Skin", core 0.2.0) · round 2

Page: `page/index.html`. Readable UI sources and build scripts: `ui-src/` (see its README). The `ui-src/` scripts rebuild
the page byte for byte (checked). Engine 1.2.1, GAME 1.2.0.

## Sizes (bytes)

- **Page:** 304,945 (297.8 KiB; cap 300).
- **Game part: 141,143 (137.8 KiB).** 169 B under the 138 KiB hard cap (141,312), 855 B over the 137 KiB target.
- **Parts:** CONFIG 20,431; ENGINE (minified) 54,401; GAME 38,771; style 15,231; head 4,779 (guide 2,994 chars);
  `pz-words` 6.9 KiB.

## Byte ledger, round 2 (game part 141,248 → 141,143)

| Fix group | Where | Δ B |
|---|---|---|
| Art director 1 (confirmed mark in the word) | CSS | +67 |
| Art director 2 (postal violet, airmail-slip clue bar, forced colours) | CSS +106, CONFIG −1 | +105 |
| Art director 3 (`.pz-root{overflow:clip}`) | CSS | −2 |
| Art director 4 (22 px hook, dialog h2 22 px, small 14 px) | CSS | +48 |
| Ruling 2, Undo chip in the dock (band rule out, stale chip cleared on open) | CSS −73, GAME +40 | −33 |
| Ruling 3, active word clear of the dock, sticky play bar | GAME +445, CSS +64 | +509 |
| Ruling 4a, "Stuck?" offer | GAME +396, CONFIG +46, ENGINE +6 | +448 |
| Compliance 2 (visitor label: card, Your gifts) | GAME | +107 |
| Compliance 3 (kicker "crossword", Help item 1 names the genre) | CONFIG | +15 |
| Compliance 4 (`overflow-wrap:anywhere` on the back) | CSS | +23 |
| Compliance 5+6 (weekly() without the shuffle, selfTest #20, SPEC: triggers, who/alt, "full"; hue) | ENGINE −748, CONFIG −19 | −767 |
| Compliance 7 (three guide lines) | head | +173 |
| Story 2 (firstWeek), Story 5 (shareUrl left empty) | CONFIG | 0 |
| Story 3 (late starter's card) + status after "Go to week" shows the week's kicker | GAME | +84 |
| Story 4 (archive label in the status on replay) | GAME | +45 |
| Story 6 (note lint only after Fold and copy) | GAME +19, CONFIG −6 | +13 |
| Playtester 5 (15 px bar title) / 6 (list rows left) / 8 (shorter tip) | CSS 0 / CSS +22 / CONFIG −6 | +16 |
| Nit: "Next crossing on Monday." | CONFIG | +4 |
| Cut: CONFIG comments the guide already states | CONFIG | −619 |
| Cut: seven CSS section comments, `scale:-1 1` | CSS | −213 |
| Cut: two unread GAME comments | GAME | −129 |
| **Total** (1 B is the assembly newline) | | **−105** |

Per part: CONFIG 21,017 → 20,431; ENGINE 55,143 → 54,401; GAME 37,764 → 38,771; style 15,189 → 15,231;
head 4,606 → 4,779.

**Declined for bytes: the Help row in Settings (ruling 4b). Exact cost +296 B**, measured on a working scratch
copy: a `lane` pref, the row Standard / Gentle / No hints (reusing `ui.help` as its label), the lane saved per
puzzle and applied on the next puzzle or Start again (No hints hides the bulb, checked), three `text.ui` keys and
their SPEC words. Headroom is 169 B, so it needs 127 B more cuts.

**Declined: row 44 (sound).** The page does not carry the 9 KiB `pz-sound` kit, and the game part cannot take it.

## Checks (final build)

- **check-page:** PASS, 0 fail, 3 warn (all #58 sizes). Guide 32 lines, 2,994 chars.
- **meta-check:** PASS, 1 warn, 1 review. The #62 warning ("no CONFIG.text.subtitle") is a key-name false positive:
  the genre line is the kicker, "Merrin Reach crossword · Week {n}", and `text.subtitle` stays out as ruled.
  #63: "Merrin Reach" is invented.
- **name-lint:** PASS. **engine-test:** PASS (9/9 fault fixtures; selfTest 39–45 ms).
- **`test/run.js`:** source 171 passed, 0 failed; minified mirror 170 passed, 1 failed (the expected leak negative
  control, which patches source lines the minified engine does not have). The three rerun tests are rewritten for
  1.2.1 (week n on its Monday; index = min(week − 1, count − 1), never shuffled; every 2027 date moves on only on
  Mondays and never back) and the TZ sweep compares weeks.
- **axe:** 0 violations on poster, play with the chip, card, Settings, Open a gift and the maker after a try,
  light and dark, 360 and 1240.

## Emulator (ports 6111/6112)

- **Tour:** owner and anon × light and dark × 320/360/390/1240: 16 runs, PASS, 0 errors, no horizontal scroll,
  0 small targets, ready in 321–531 ms.
- **Win run** (`qa-steps-win.js`): PASS as owner and as anon.
- **Cold solve, week 1 at 390×844** (the playtester's modelled solver, real touch and waits): 2:36 on the clock,
  2:46 from page open, 33 letters, 0 errors; the card offers Make a gift.

## Round 2 fixes

| Id | Status | Evidence |
|---|---|---|
| A1 confirmed mark | done | In the word the triangle sits at 5 px/5 px in `currentColor`: ink on the wash, paper on the cursor, CanvasText in forced colours (checked on screenshot crops, light, dark and forced colours). |
| A2 postal violet, airmail slip | done | fill `.23 .07 290`, mark `.76 .06 290`; dark fill `.88 .03 88`, mark `.13 .04 290`; slip clue bar with the forced-colours rule. `__qa.warnings` []. |
| A3 overflow | done | scrollHeight 630 at 1200×630, light and dark. |
| A4 type | done | Census 1200×630: 12, 14, 15, 16, 17, 22, 64. All dialogs: 12, 14, 15, 16, 17, 22 + title. The hook is one line at 1200 (x 362–774). |
| Ruling 2, Undo chip | done | In the dock in both modes, counted before `fit()`. At 390×640, 360×640, 390×551, 320×568, mid-solve and solved: ≡ hit test returns Contents, no overlap with any button or square, a visible 68×48 pill, and tapping it restores the board (3 and 33 moves back). |
| Ruling 3, active word | done | `draw()` scrolls the word 8 px clear of the dock's final rect (not its entry animation) and below the sticky bar. 0 words under the dock for all six weeks at 360×551, 390×551 and 320×568, both clue by clue and on the first tap of every numbered square from the poster; scrollY 0 throughout at 360×640, 390×640 and 390×844. The card frame is unchanged from round 1 (same rects at 390×551, 390×844, 360×640). |
| Ruling 4a, "Stuck?" | done | Fake clock: the offer shows at 120 s and not at 119 s, does not repeat while idle, shows 3 times a puzzle at most, and never with assist "expert" (Hint hidden). It names the bulb. |
| Ruling 4b, Help row | declined | Bytes (above). |
| Row 44, sound | declined | No sound kit on the page. |
| C2 visitor label | done | On the envelope, the gift's band, the result card line and under Your gifts. |
| C3 genre | done | Kicker "Merrin Reach crossword · Week {n}", one line at 320/360/390; Help item 1 starts "Fill the crossword from the clues." |
| C4 back wrap | done | `overflow-wrap:anywhere` on the back's paragraphs. |
| C5 weekly | done | Shuffle removed, engine 1.2.1, three tests rewritten, README §1.6 and §7.3 updated. Goldens unchanged. |
| C6 unread inputs | done | Beats take unit/solved/revealed only; `who`/`alt` now warn as unknown; mode "full" errors and story falls back to off (S11 still holds); `hue` deleted from CONFIG. |
| C7 guide | done | Three lines added; 2,994 chars; check-page re-run. |
| C8 Copy for Claude | declined | As ruled. |
| S2 firstWeek | done | "2026-12-07": on Friday 11 Dec it is week 1, and "Next crossing on Monday." is true. |
| S3 late starter | done | 2027-02-08: cards offer Go to week 2…6, then Make a gift on week 6. 2026-12-21: weeks 2, 3, then Make a gift. After "Go to week" the status shows that week's kicker (it showed the game title). |
| S4 archive status | done | Start again on a solved week: "Merrin Reach crossword · Week 6 · From the archive", one line at 320, 360 and 390. An unsolved week still says "Started again." |
| S5 shareUrl | done (test) | Left empty. On a copy with `https://example.invalid/x` the wrap reads "…Open https://example.invalid/x, tap Open a gift, and paste this whole message." and pasting the whole message opens the envelope. |
| S6 maker lint | done | No "Write a note for the back." on a fresh maker or after visiting Back; it shows after Fold and copy is tried, and goes when the note is written. |
| P5 bar title | done | 15 px; fits at 360 (126/126 px). At 320 it still ends "CROSSING…". |
| P6 list rows | done | Every row's number at one x (16 px) at 1240. |
| P7 | done | Same as S2. |
| P8 tip | done | "Tap a square twice to switch direction.", one line at 320–1240. |

## Blind shots (`page/shots/blind/`)

Local Chromium at 1×, real web fonts. The game's name appears only in the title; in these five it is covered by a
translucent bar of its own width. The mid-solve shots are touch-typed (KETTLE, TIDE, LANTERN, ROPE; cursor on 5 Across).

| File | Shot |
|---|---|
| `a.png` | mid-solve play, 390×844, dark |
| `b.png` | the 1200×630 card (first frame), light |
| `c.png` | first frame, 390×844, light |
| `d.png` | the 1:1 crop of the card (630×630 from x 285), light |
| `e.png` | mid-solve play, 390×844, light |

## For the owner

- **Help row:** 296 B against 169 B of headroom.
- **Dark cursor ring:** in dark the cursor (lit paper) carries core's sky-blue focus ring, the one light blue left in
  play (it is in the art director's mock too). A game-side override would cost about 40 B.
- **`shareUrl`:** set it at publish.
- **`theme.hue`:** core still accepts it silently when the five world inputs are given (core-side).

## Band (ruling 3)

The band is `oklch(.23 .07 290)`, a deep postal violet. OKLab ΔE from each taken band:

| Taken band | ΔE |
|---|---|
| Template plum `#40243c` | .090 |
| Harbour lights `#182a3a` | .069 |
| Lantern Beds umber | .103 |
| Marrowby green | .161 |
| Lantern Garden oxblood | .172 |
| Our dark sheet `oklch(.34 .014 80)` | .137 |

The derived dark card surface is `#1b1a25`. It is .063 from the umber and .060 from Harbour lights, so it reads charcoal-violet, not brown.

## Round 1 (summary)

Done in round 1 and still holding: P1–P5, P7–P10, P12, A2–A11, S1–S12, C1–C7 (each is judged in the round-2
lens reports). Round 2 supersedes A1 (selection now postal violet) and P11 (the offer is in). Still declined from round 1:
- **P6 / ★47** (a 60-second first puzzle): a genre waiver is asked for; week 1 is already the shortest note crossing.
- **A12:** no date on the kicker, postmark or share text (bytes).
- **C9 / round-2 C8:** no Copy for Claude in the maker (bytes; accepted by the owner).
- **Nits:** tab arrow keys, the 4× first-tap long task cache and the B3LL cascade (engine behaviour), the word
  stagger and the envelope's "{n} words".

## CORE-WORKAROUNDs

1. **Keyboard kit (★38/★41):** keys commit on press, and the first tap only selects.
2. **`PZ.feel.solve` clamps `cardAt` to 800 ms.** GAME waits until 880 ms (540 with reduced motion), and a tap still skips.
3. **`PZ.words.cluebar` has no live region.** Clue changes go through `PZ.input.announce`.
4. **Core's side column is not a landmark.** GAME sets `role=complementary` on it.

## Core issues (for 0.2.1)

- **★38/★41:** `PZ.words` keys commit on `click`, so a two-thumb rollover drops or misplaces letters. `.pz-key` has a .42 s press transition (fix: .12 s).
- **Not landmarks:** `.pz-l` and `.pz-r` are not landmarks. On desktop, axe flags `region` on the meter and `.pz-tools`. Making `.pz-r` a region nests the footer, which raises `landmark-contentinfo-is-top-level`. The page moves those two nodes into its own region instead.
- **Card title font:** the card's h2 defaults to Archivo 800 condensed, so the page overrides it.
- **Light-mode curve:** the card's curve is a solid band-coloured slab.
- **`PZ.feel.solve` clamps `cardAt` at 800 ms.**
- **`PZ.words.cluebar` has no live region.**
- **Stat roll-up:** the stat values show the final number for one frame, then roll up from 0:00 (`shell.win`).
- **Forced colours:** the cursor is a Highlight outline applied with `!important`, so the unplayed poster shows it.
- **`.is-bad` triangle:** core's red `.is-bad` triangle uses the bottom-right corner, which games reach for first, so the page moved its own "confirmed" mark to the bottom-left.
- **`__qa`:** it has no `seek`, `shots` or `metrics`.
- **Generic win step:** `/copy/i` finds no button on cards whose copy button is labelled "Share".
- **`theme.hue`:** accepted with no warning even when the five world inputs make it unused.
- **Focus ring in dark:** the grid cursor shows the sky-blue focus token on a tap, so the dark cursor reads lit paper inside a light-blue ring.

## Known gaps

- **320×568 card:** the stats need a short scroll inside the card (unchanged from round 1).
- **320 play bar:** the title ends "CROSSING…" (it fits from 360).
- **Bytes:** 169 B of headroom under the hard cap.
- **Not met as written (round 1, unchanged):** ruling 9's ≤25 words above the fold at 390 is 31.

## Screenshots

`page/shots/`: 45 PNGs plus `contact.png` (1.5 MB), all made this round in local Chromium at 1× with the real web
fonts. 01–34 are the round-1 set, re-shot. New: `09b` mid-play dark, `35` the Undo chip at 320×568, `36` the
"Stuck?" offer, `37` a late starter's card ("Go to week 2"), `38` week 6 at 390×551 with the sticky bar and the
word clear of the dock, `39` the maker's note line after Fold and copy. `blind/` holds the five blind shots (key above).
