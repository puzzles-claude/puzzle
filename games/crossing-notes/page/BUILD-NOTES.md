# Crossing Notes: build notes (D2 "Onion Skin", core 0.2.1, shell 0.3.2) · round 4 (final) + round-5 spot-check fixes

Page: `page/index.html`. Readable UI sources and build scripts: `ui-src/` (see its README). The `ui-src/` scripts rebuild
the page byte for byte (checked on the final build). Engine 1.2.3, GAME 1.2.0, core and `pz-words` 0.2.1.

## Sizes (bytes)

- **Page:** 304,893 (297.7 KiB; cap 300).
- **Game part: 141,093 (137.8 KiB).** 219 B under the 138 KiB hard cap (141,312).
- **Parts:** CONFIG 20,701; ENGINE (minified, with its comment line) 54,045; GAME 38,053; style 15,578; guide 2,997
  chars (32 lines).

## Byte ledger, round 4 (game part 139,714 → 141,082, +1,368)

The start is the coordinator's shell-0.3.2 rebuild (page 303,514), which my sources reproduce byte for byte.

| Item | Δ B |
|---|---|
| 1 ★66: `helpText()` names Gentle (existing `ui.gentle`) | +45 |
| 2 Row 50: `offN ? 12e4 : 9e4`; the offer's comment | +14, +31 |
| 3 Card: art director's compact-when-overflowing fix (CSS +101, GAME +153) | +254 |
| 3 Card: under-360 rule (story editor's floor 268 and line 14/18, adapted to `.cn-tight`; stat values 18 px) | +234 |
| 4 Help row: live apply (+191), No hints stops offers (+34), note (CONFIG +165, engine +9), the row's `help`, `'standard'` and the `RU.assist` default (+33) | +432 |
| 5 `giveHint()` writes its sentence | +71 |
| 6 Close never leaves the bar sliced | +189 |
| 7 `draw()` after Start again | −1 |
| 8 Wrong letter under the cursor: ring and triangle on-fill | +125 |
| 9 Dark primary hairline removed | −87 |
| 10 Hint ring solid | −1 |
| 11 `text-wrap:pretty` on the slip | +17 |
| 12 Week-4 Reveal line keeps the plant | +17 |
| 13 `ui.result` "See the result" | +8 |
| 14 `text.config` in the SPEC (engine 1.2.3) | +9 |
| 15 Guide (lines 16, 25, 33, 34, 37) | +15 |

## Round-5 spot-check fixes (+11 B: 141,082 → 141,093)

- **R1 (+15):** `open()` keeps the offer count when the same grid re-opens (`offN = k == key && offN`). Gentle on an
  untouched grid after an offer: next offer 121 s later (was 91). New `test/page.js` check; it fails on the round-4 page.
- **Gift card (−5):** a compact card drops its turn button for gifts too; the example gift shows all three stats.
- **`ui.shareGift` (+1):** "Solved your crossing in {time} ({help})."

## Round 4 fixes

| Item | Status | Evidence |
|---|---|---|
| 1 ★66 Gentle | done | Card and share: Standard "no hints" / "2 hints"; Gentle "Gentle" / "Gentle, 2 hints"; No hints "no hints". Gift shares use the same text. `test/page.js`. |
| 2 Row 50 | done | Fake clock, a key a second after each offer: offers at 90, 211, 332 s (gaps 121), 3 at most. `test/page.js`. |
| 3 Card | done | Compacts only when it overflows (preview, then curve). Then 320×568 still hid week 6's stats (28 px) and Gentle with hints wrapped the stats to two rows, so the under-360 rule is in. Sweep `r4/cards.js`, weeks 1–6, solved, revealed and Gentle + 2 bulbs, at 390×844/796/755, 393×852, 412×915, 390×760, 375×667, 390×640/592/551, 360×640/551, 320×568: kicker, line and stats above the buttons, note and signature uncovered (week 2's signature clear) in every case; 1240 untouched. No 296 px floor. |
| 4 Help row | done | A change applies at once to a grid with no moves (poster or play; saved, survives a reload); with moves it waits for the next crossing or Start again. No hints stops offers at once. Note under the row (`ui.laneNote`, `aria-describedby`). `lane` defaults to `rules.assist`; Standard is `'standard'`: a remixed "relaxed" shows Gentle and Standard gives 0 letters; "expert" shows No hints and Standard brings the bulb back. `test/page.js`. |
| 5 Bulb sentence | done | After the offer: "One letter of 1 Down is in."; after a hint: "1 Down is filled in."; full grid with a wrong letter: "Marked what’s wrong in 8 Down." `test/page.js`. |
| 6 Sliced bar after Close | done | In the same CORE-WORKAROUND: on Close, a band cut by the top edge scrolls fully into view. Viewer 390×551: owner and anon band fully out after Close; local 320×568, 390×551/640/844 never sliced. |
| 7 Wash after Start again | done | `.is-word` at once (viewer owner and anon; `test/page.js`). |
| 8 Wrong under cursor | done | Ring and triangle #faf9ff on #1d153b (light), #1a160b on #e0d7c2 (dark). |
| 9 Hairline | done | Dark "Make a gift" is one flat pill (tour shot). |
| 10 Hint ring | done | `solid`. |
| 11 `text-wrap:pretty` | done | Slip check, six weeks × 8 sizes, with and without web fonts: no overflow, height never changes. |
| 12 Week-4 Reveal | done | "Solved with help. The last boat comes in. Three flashes would mean come across." Revealed sweep: whole line above the buttons at every size. |
| 13 "See the result" | done | One line in the after-bar at 320. |
| 14 `text.config` | done | Engine bumped to **1.2.3** (also `ui.laneNote`). New run.js test; README §7.5. |
| 15 Guide | done | 16 `text.shell, input, save, config`; 25 "(Help's default)"; 34 "a story problem only turns the story off"; 37 `text.page.wrap`, "<600 chars"; 33 shortened to pay. 2,997 chars. |

## Checks (final build)

- **check-page:** PASS, 0 fail, 3 warn (#58 sizes). **meta-check:** PASS (1 warn: #62 key-name false positive; #63 to
  review: "Merrin Reach" is invented). **name-lint:** PASS. **engine-test:** PASS (selfTest 42–43 ms).
- **`test/run.js`:** source 202 passed, 0 failed (new suite: `test/page.js`, 28 checks on the built page in Chromium);
  minified mirror 201 passed, 1 failed (the expected leak negative control). `test/page.js` on the round-3 page fails
  14 of its 27 checks (every round-4 regression trips one), so it guards musts 1, 2, 4 and 5.
- **axe:** 0 violations in 24 states (Settings with the note included). Round-2/3 regressions re-run: Undo chip, late
  starter, gifts and visitor labels, S11 story faults, card kicker, journal, edge, dark focus, local win scroll: all hold.
  Gift cards: the visitor line is whole everywhere; the hostile title's stats now clear at 390×844.

## Emulator (ports 6111/6112)

- **Tour:** owner and anon × light and dark × 320/360/390/1240: 16 runs, PASS, 0 errors, no horizontal scroll, 0 small
  targets, ready in 283–617 ms.
- **390×844 and 390×551** (`r4/tall-steps.js`, owner and anon): play, card (stats above the buttons, no overflow, band
  never cut), Close, Start again (wash): PASS.
- **Win run:** PASS as owner and as anon (re-run after the round-5 fixes).
- **Cold solve, week 1 at 390×844,** the slower stranger (model B): 3:46 on the clock, 3:58 from open, 47 keys, no
  help, 0 errors.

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

## For the coordinator

- **Engine 1.2.3** (two text keys; no rule, layout or code change; goldens unchanged).
- **Under-360 rule:** needed (week 6 and Gentle with hints); it raises the card floor 18 px only below 360 × 700.
- **`shareUrl`:** set it at publish.

## Band

The band is `oklch(.23 .07 290)`, a deep postal violet, OKLab ΔE .069–.172 from every taken band (round 2 table);
the derived dark card surface is `#1b1a25`.

## Earlier rounds (summary)

Rounds 1–3 hold (round-3 table: Help row, 90 s offer, dated kicker, slip fit, edge in play, dark focus, Delete trap,
full-grid line, solved sheet, OWL, journal type, visitor line; core 0.2.1 migration C.2–C.12). Still declined: P6/★47
(genre waiver), rows 44 and 56, and the old nits.

## CORE-WORKAROUNDs

1. **Card height (CSS):** core 0.2.1's sheet fit sets the phone card's `max-height` to the room under the board and
   hides the line and stats; the page's `max(250px, room)` carries `!important` (268 px below 360 × 700).
2. **Win scroll (GAME, `showCard`):** core 0.2.1's sheet fit scrolls only until the card clears the sheet, which can
   stop part-way through the band; the page finishes it, and on Close scrolls a cut band fully into view.

## Core issues (for 0.2.2)

- **Phone result sheet:** the inline `max-height` (room under the board) overrides a page's own card height, so a
  page that needs a taller card must use `!important`; the win scroll can then stop part-way through the band
  (both are CORE-WORKAROUNDs here; Marrowby needed the same override).
- **Card title font:** the card's h2 defaults to Archivo 800 condensed, so the page overrides it.
- **Light-mode curve:** the card's curve is a solid band-coloured slab.
- **Stat roll-up:** the values show the final number for one frame, then roll up from 0:00 (`shell.win`).
- **Forced colours:** the cursor is a Highlight outline with `!important`, so the unplayed poster shows it.
- **`__qa`:** no `seek`, `shots` or `metrics`.

## Known gaps

- **Gift cards below 700 px tall** (three stats plus the turn button): Time/Help scroll under the buttons at 320×568
  and with a two-line title at 390×551/360×640; the visitor line is whole. Unchanged in kind from round 3.
- **Viewer frames at a 320×568 device** (520/465 px): weeks 4 and 6 cover the back's last line until Close.
- **320 play bar:** the title ends "CROSSING…" (it fits from 360). **Desktop card kicker:** two lines.
- **Not met as written (round 1, unchanged):** ruling 9's ≤25 words above the fold at 390 is 31.

## Screenshots

`page/shots/`: 48 PNGs plus `contact.png`, all re-shot this round (local Chromium, 1×, real web fonts). Card shots are
taken after the turn has settled in real time. `40` now shows the Help row's note. `blind/` re-shot (key above).
