# Lantern Beds: build notes (mock d3, "The Moth Book")

pz-core 0.2.0, built with build-page.mjs. Round 1 applies FIX-BRIEF and the four reports. Scratch: `/tmp/claude-0/s/745098434361/scratchpad/build-lantern-beds/`.

## Sizes (KiB)

| Block | Size |
|---|---|
| Page | 294.4 (gzip 99.9) |
| Core | 159.9 (byte-identical) |
| Engine | 60.6 (compacted, as ruled) |
| CONFIG | 15.6 |
| Game JS | 36.3 (readable) |
| CSS | 15.2 (readable) |
| Head and guide | 4.7 |
| Sprite | 1.7 |
| **Game part** | **134.4** (target 137) |

## QA (final page, ports 6101/6102)

- **check-page:** 0 FAIL, 3 WARN (core, page and game part over their warn lines, under their fail lines).
- **engine-test:** PASS, selfTest ~280 ms. **meta-check:** PASS, one review ("Gran's" is fictional). **name-lint:** PASS.
- **test/run.js:** 1511/1511 in 18 groups.
- **Emulator** (owner/anon × light/dark × 320/360/390/1240, 16 runs each): smoke, qa-steps-win and the story tour all PASS, 0 errors, no sideways scroll.
- **axe:** 0 violations in 15 states. **Type:** 6 sizes.
- **Card vs board:** 0 px overlap at 360×640, 390×640, 375×667, 390×844 and 1240×800 (owner/anon, light/dark), and at 551–592 px frames.

## Round 1 fixes

**Playtester**
1. Done. After a still night from the offer, the card offers "Try a warm night", then tonight. Hints name the reasoning in plain words.
2. Done. The card takes only the room under the board.
3. Done. One capped scroll after the first move; the board top stays on screen.
4. Done: the new tip, and the loupe redraws after each mark.
5. Done: "flagged".
6. Done. The offer retires only once seen, or on a solve.
7. Done: a ~1.1 s hold, two passes.
8. Done: the ring shows on keyboard focus only.
9. Done: Restart in Contents, one Undo brings it back.
10. Done. Offers after 90 s quiet, 3 clashes in 60 s or 6 undos in 30 s (one per 2 min, three per board). Settings: "Offer a hint when I'm stuck".
11. Done, worded as in 1.
12. Done: "Every bed is lit. Tomorrow: Thundery night."; same-day past nights reopen.
Nits done: the helped line, focus after an offer, the strip marks the open night, a full wrong board speaks when checking is off, the balanced card title. Kept: the side card over Mon–Thu (it is modal).

**Art director**
1. Done: walls in ink-muted, above the light layer.
2. Done: given double rim.
3. Done (playtester 8).
4. Done: 4-column strip under 340 px.
5. Done: printed beds, a pale low-chroma wash with a deep same-hue pattern; region 4 dashed.
6. Done (playtester 2).
7. Done: the board fills the poster height.
8. Done: brown moths, stronger halos.
9. Done: 6 sizes.
10. Done: card buttons stack, primary full width.
11. Changed: crescent, lit lamp and storm icons; lane names as tooltips and spoken text. No on-screen legend.
Nits done: 22% hairlines, 2 px today ring, smaller shadow, restyled curve (hidden under 700 px tall), moth colours from tokens, the claude:search look clause, the forced-colours letter, no duplicate "given". Kept: `--lb-globe:#fff`.

**Story editor**
1–10 and 12. Done with the suggested lines, plus a drawn wall round bed A in How to play.
11. Changed: "full" removed, so the mode is "short" or "off".
Nits done: "Moth book notes"; Gran's list hides when the mode is off. Kept for the owner: the season, the 35-night loop, Gran's ink ticks, blank future rows, the controls repeated in How to play, and note 4.

**Compliance**
1. Done. decode() refuses unsolvable gardens; the link opens tonight with a toast.
2. Done: visible labels, with details in a hidden tail.
3. Done (story editor 1).
4. Done: the provenance line is rewritten.
5. Done: How to play and Settings read `text.shell`.
6. Done: the `== GAME ==` banner and a rewritten guide.
7. Done: `maker`, `symbol` and "full" removed.
8. Done as ruled.
9. Done: the Eendebak credit.
Nits done: the week dialog at 390, the verdict comment, the `shareUrl` comment. Declined: tier notation (the engine already writes "T2"); the 181 ms 4×-CPU task.

## Declined (bytes)

The Gran's list preview at 1240 and the Statistics dialog stay cut.

## Core issues (core not edited; game workarounds marked `CORE-WORKAROUND`)

- The sheet and side card switch by media query, the layout by container query; at 1180 with a scrollbar they disagree.
- The sheet height ignores the board.
- The dashed tap ring looks like the conflict mark.
- `cellLabel` adds "given" a second time.
- Undo's status overwrites game status from the same tick.
- The cell label overwrites a polite win line.
- `demo` clears 50 ms after the last animation.
- Dark primary button: #2d170a on #241913 (1.01:1).
- `__qa` lacks seek, shots and metrics (C34).
- Core is 159.9 KiB, 0.1 under its fail line.

## Changes outside page/

- **engine.js:** decode() returns 'unsolvable' unless the garden has one answer; SPEC drops `maker`/`symbol`; five new TEXT.ui slots.
- **content.js:** the copy above, new tints, 59 UI keys.
- **test/run.js and README.md:** updated to match (16 KiB CONFIG budget, unsolvable-code fixture).

## Screenshots

42 PNGs in `page/shots/`, plus `contact.png` (1.8 MB).
