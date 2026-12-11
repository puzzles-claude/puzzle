# Crossing Notes: build notes (D2 "Onion Skin", core 0.2.1) · round 3

Page: `page/index.html`. Readable UI sources and build scripts: `ui-src/` (see its README). The `ui-src/` scripts rebuild
the page byte for byte (checked on the final build). Engine 1.2.2, GAME 1.2.0, core and `pz-words` 0.2.1.

## Sizes (bytes)

- **Page:** 303,508 (296.4 KiB; cap 300).
- **Game part: 139,714 (136.4 KiB).** 1,598 B under the 138 KiB hard cap (141,312), 574 B under the 137 KiB target.
- **Parts:** CONFIG 20,510; ENGINE (minified, with its comment line) 54,027; GAME 37,283; style 15,189; guide 2,986
  chars; `pz-words` 0.2.1 7.4 KiB (0.5 KiB more than 0.2.0, counted in the game part).

## Byte ledger, round 3 (game part 141,143 → 139,714)

| Step | Δ B | Game part |
|---|---|---|
| Round 2 final (core 0.2.0) | | 141,143 |
| Engine 1.2.2 cut: `TRIGGERS`, `render`, `textIntents`, theme `hue` out; story `cast` check in | −537 | 140,606 |
| Round-3 fixes (table below): Help row, offer, date, fit, edge, focus, Delete fix (engine), offer clear, clue line, card CSS, visitor line, guide, story fixes | +648 | 141,254 |
| Core 0.2.1 rebuild and migration edits C.2–C.12 | −2,031 | 139,223 |
| Art director 5: borderless < > (still 44×48) | +44 | 139,267 |
| Card height over core 0.2.1's room (`!important`, comment) | +58 | 139,325 |
| CORE-WORKAROUND: finish a part-way win scroll (coordinator's yes); both comments marked | +389 | 139,714 |

Per part, round 2 → now: CONFIG 20,430 → 20,510; ENGINE 54,505 → 54,027; GAME 38,770 → 37,283; style 15,231 → 15,189.

## Round 3 fixes

| Id | Status | Evidence |
|---|---|---|
| C2 engine cut | done | Engine 1.2.2. `render` moved to `test/render.js` (goldens, make-goldens, chromium.js use it); tests assert the three exports are gone; a stray `theme.hue` warns as unknown. README §7.4. Goldens unchanged. |
| C5 empty cast | done | Engine SPEC check: "CONFIG.story needs at least one person in cast (cast[0] signs the notes). Fix: add one, or set mode to "off"." Fault fixture in run.js; in the page the story turns off and `__qa.errors` names it. |
| Gate: Help row | done | Settings: Help · Standard / Gentle / No hints (`lane` pref). It applies from the next puzzle or Start again and is saved per puzzle (`a`). Checked: No hints hides the bulb after Start again and after a reload; Gentle gives first letters (24 of 33 left); Standard gives none. |
| Gate: offer at 90 s | done | Fake clock: nothing at 89 s, "Tap the bulb for one letter." at 91 s; 3 times a puzzle at most; never with No hints. |
| Gate / A4: date | done | Card kicker "Merrin Reach · Week 1 · 2026-12-07" (each week's own Monday). One line at 360, 390 and 390×551; two balanced lines on the 300 px desktop card. |
| A1 / P2 clue slip | done | `fit()` reserves the tallest clue and measures again on `document.fonts` loadingdone. Local, real fonts, all six weeks at 320×568, 360×640, 390×551, 390×844, 768, 1024, 1180, 1240: no clue overflows and the slip never changes height; also with web fonts blocked. Real viewer, owner and anon, 320–1240: same (week 1 live, weeks 2–6 in the viewer's fonts). |
| A2 edge in play | done | `.cn-sheet::before` in every mode, light and dark; hidden in forced colours. |
| A3 dark focus | done | `theme.dark.focus` `oklch(.88 .03 88)` (#e0d7c2). On 0.2.1 the cursor ring follows it: no sky blue left in play. |
| A5 arrows | done | Borderless < >, still 44×48 (bought from the 0.2.1 savings, as allowed). |
| Shots 12, 27, 37 | done | Re-shot in real time after the turn settles (all animations finished). |
| P1 Delete trap | done | In the engine: a letter's view keeps `back`; the next Backspace clears that square. Playtester probe: LANTF, Delete, E gives LANTERN and DAWN stays; 1240 physical key: TIDF → TID_ → TIDE; Delete at an empty word start still steps back first. New run.js test (jump, last empty square, plain step, locked square). |
| P4 full grid | done | "Every square is filled. Check shows what to fix." still shows 200 s later. |
| P5 solved sheet | done | The clue line is hidden after the solve at 390, 360, 390×551 and 1240. |
| S1 cards | done, changed | The kicker stays (it carries the date): on frames under 700 px the kicker and title margins drop to 4 px and the line is 15/19 px. Weeks 1–6 at 390×551, 360×640, 390×640: line and stats clear of the buttons, signature uncovered (week 6 at 390×551 scrolls 9 px of empty space). 320×568: weeks 4 and 6 keep the stats under the buttons. |
| S2 OWL | done | "OWL is the shortest word on this sheet," (note 43 words, ending 73; test updated). |
| S3 desktop status | done | Start again on a solved week at 1240: "Started again."; phones keep the archive kicker. |
| S4 journal | done | Solved line and signature in Newsreader italic. |
| S5 offer text | done | "Tap the bulb for one letter." |
| C1 visitor line | done | On gift cards the line sits above the h2: a two-line hostile title shows all 19 px of it at 390×551, 320×568 and 360×640. |
| C3 guide | done | Line 2 names `<title>`, claude:search, text.title, text.ui.wrap, shareGift and shareHouse; 2,986 chars. |
| Row 44, sound | declined | As ruled: no `pz-sound` kit on the page. |
| Row 56, Copy for Claude in the maker | declined | As ruled. |

## Core 0.2.1 migration (MIGRATION-0.2.1.md §4)

- C.1 (`theme.hue`): nothing to do; CONFIG has had no `hue` since round 2.
- C.2–C.12: applied as written; every find matched once, no target had moved. The 0.2.0 workarounds are gone; two new
  ones for 0.2.1's sheet fit are below.
- **One round-3 fix had to be re-applied by hand.** 0.2.1 sets the phone card's `max-height` inline to the room under
  the board (161–202 px at 390×551 to 390×592), which hid the line and stats again (card sweep). The page's own rule
  `max(250px, room)` now carries `!important`. Core's win scroll then runs where the card overlaps the sheet, and it
  could stop part-way through the band (19–38 px).
- **Compliance 4, the win scroll:** a GAME workaround finishes a part-way scroll (on `scrollend`, else at 900 ms;
  instant with reduced motion): the band is fully in view (no scroll) or fully out, never cut. Verified locally and
  in the real viewer as owner and anon on 390×551 week 1, 320×568 week 1, 390×592 weeks 1 and 4, 360×640 weeks 4
  and 6 (viewer: the frame's clock moved in place to reach weeks 4 and 6), plus 390×551/320×568 weeks 4 and 6,
  390×640 and 390×844 locally.

## Checks (final build)

- **check-page:** PASS, 0 fail, 3 warn (all #58 sizes), on the final build. **meta-check:** PASS (1 warn: the #62 key-name false positive;
  #63 to review: "Merrin Reach" is invented). **name-lint:** PASS. **engine-test:** PASS (selfTest 41–46 ms).
- **`test/run.js`:** source 173 passed, 0 failed; minified mirror 172 passed, 1 failed (the expected leak negative
  control, which patches source lines the minified engine does not have).
- **axe:** 0 violations on poster, play with the chip, card, Settings, Open a gift and the maker, light and dark, 360
  and 1240. Round-2 regressions re-run on 0.2.1: Undo chip, late starter, gifts and visitor labels, census, word clear
  of the dock (six weeks), S11 story faults: all hold.

## Emulator (ports 6111/6112)

- **Tour:** owner and anon × light and dark × 320/360/390/1240: 16 runs, PASS, 0 warnings, 0 errors, no horizontal
  scroll, 0 small targets, ready in 297–678 ms.
- **Win run:** PASS as owner and as anon (re-run on the final build). **Slip steps** (`r3/slip-steps.js`): PASS as owner and anon at six widths.
- **Cold solves, week 1 at 390×844** (the playtester's two solver models, real touch, real waits, web fonts):
  A 2:27 on the clock, 2:36 from open (37 keys); B, the slower stranger, 3:46 / 3:58 (47 keys, 3 typos fixed with
  Delete, LINE for ROPE fixed). Both: 0 errors, scrollY 0, no clue clipped, solved with no help.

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

- **The win scroll:** fixed in GAME as approved (+389 B with its comment, not the ~80 B first estimated).
- **`shareUrl`:** set it at publish.

## Band

The band is `oklch(.23 .07 290)`, a deep postal violet, OKLab ΔE .069–.172 from every taken band (round 2 table);
the derived dark card surface is `#1b1a25`.

## Earlier rounds (summary)

Round 1 and round 2 fixes hold (each judged in the round-3 lens reports). Still declined: P6/★47 (the genre waiver
holds: model B solves in about 3¾ minutes), rows 44 and 56, and the nits (tab arrow keys, the 4× first-tap long task
cache, the B3LL cascade, the word stagger, the envelope's "{n} words").

## CORE-WORKAROUNDs

1. **Card height (CSS):** core 0.2.1's sheet fit sets the phone card's `max-height` to the room under the board and
   hides the line and stats; the page's `max(250px, room)` carries `!important`.
2. **Win scroll (GAME, `showCard`):** core 0.2.1's sheet fit scrolls only until the card clears the sheet, which can
   stop part-way through the band; the page finishes it.

The four from 0.2.0 (keys on press, the 800 ms `cardAt` cap, the cluebar's live region, the side landmark) and the
page's own Copy for Claude went with the 0.2.1 migration.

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

- **320×568 card:** weeks 4 and 6 keep the stats under the buttons (the line is clear).
- **320 play bar:** the title ends "CROSSING…" (it fits from 360).
- **Desktop card kicker:** two lines, broken after "Merrin Reach ·".
- **Not met as written (round 1, unchanged):** ruling 9's ≤25 words above the fold at 390 is 31.

## Screenshots

`page/shots/`: 48 PNGs plus `contact.png`, all re-shot this round in local Chromium at 1× with the real web fonts
(core 0.2.1). Card shots (12, 14, 16, 23, 24, 27, 28, 37, 41) are taken after the turn has settled in real time.
New: `40` the Help row in Settings, `41` week 6's card at 390×551, `42` the offer at 90 s. `blind/` holds the five
blind shots (key above).
