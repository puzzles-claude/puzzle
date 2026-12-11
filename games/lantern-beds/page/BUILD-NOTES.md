# Lantern Beds: build notes (mock d3, "The Moth Book")

Built with build-page.mjs on pz-core 0.2.0. Scratch sources and tools: `/tmp/claude-0/s/745098434361/scratchpad/build-lantern-beds/`.

## Sizes (KiB)

| Block | Size |
|---|---|
| Page | 277.0 (gzip 94.5) |
| Core | 160.0 (byte-identical) |
| Engine | 60.6 (compacted) |
| CONFIG | 14.5 |
| Game JS | 23.3 (compacted) |
| CSS | 12.2 |
| Sprite | 1.6 |
| Head and REMIX GUIDE | 4.7 |
| **UI** (game, CSS, sprite) | **37.1** |
| **Game part** | **117.1** |

## QA

- **check-page:** 0 FAIL, 3 WARN:
  - Core is 160 KiB (warn line 150). This is core's own size and cannot be changed here.
  - The page is 277 KiB (warn line 256). This follows from the core plus the engine.
  - The game part is 117.1 KiB (warn line 100). It is under the 120 cap, and the brief accepts it.
- **engine-test:** PASS. selfTest takes ~280 ms and is deterministic.
- **meta-check:** PASS. One item to review: "Gran's" is capitalised in claude:search. It is a fictional character.
- **name-lint:** PASS on 13 surfaces. The trademark search is still owed.
- **test/run.js:** 1510/1510 checks in 18 groups (44.9 s).
- **Emulator** (ports 6101 and 6102), all with 0 errors:
  - **qa-steps-win** (owner and anon, light and dark, 360/390/1240): 12 runs PASS. No horizontal scroll. The share text holds no URL.
  - **Story tour** (owner and anon, light and dark, 390/1240): 8 runs PASS. The tour covers:
    - Tutorial 1 solved to its card (4 moths).
    - The Friday offer, shown and then retired on the first move.
    - A hint with its bed outline.
    - Contents, then Gran's list (7 nights).
    - Settings, then Skip story, which shows the plain hook.
- **Small targets:** only the 8×8 cells, at 41.6 px below 380 wide. The loupe covers them (brief ruling 2).

## Timings (in-page)

- **Solve card:** 813 ms (brief: 760–820).
- **Reduced motion:** 312 ms (brief: 300–450).
- **Tap to skip:** the card appears 14 ms after the tap.
- **After the solve:** 0 animations and 0 rAF at 2 s.
- **Idle demo:** one pass at 5–6 s. Still from 10 s on.
- **Daily after a hint:** still after 7 s.

## Checks

- **Layout:**
  - scrollWidth equals the viewport in every solve frame, so the moths do not widen the page.
  - At 360×640 the board spans 150–478 px.
  - The fold holds 21 words.
- **Poster:** 1200×630 and the 1:1 crop work in both themes.
- **Card placement:** the card clears the board at 360–1440, including 1000×800 and 1024×768.
- **Input:**
  - A tap places the current tool (`primary` maps to `{type: tool}`). Mark switches between Lantern and Dot.
  - A keyboard-only solve works.
  - The loupe is touch only (150 ms hold or a drag). It never appears on a quick tap.
- **Forced colours:** work in light and dark. `regions: 4` is set.
- **Moths off:** halos only. Notes off gives the plain card title.
- **Reveal:** a plain card with no light.
- **Persistence:** a reload restores the board still, with no animation.
- **Board codes:** a broken `#play-` code opens tonight's garden with a toast.
- **Share text:** "Lantern Beds · Night 5 · Thundery night / ▁▁▂▃▄▅▅▆▇█ 0:01 / no hints · 41 moths, 14 kinds · @puzzle". It holds no cells and no code.
- **No pz-story block:** build-page leaves it out because the key is `notebook`.

## Changes outside page/

The behaviour of engine.js and content.js is unchanged:

- **content.js and engine.js:** 24 new `text.ui` keys (30 → 54) so that every page string lives in CONFIG (card alt text, hint count, move labels, Gran's list pages). Their slot specs are in `TEXT.ui`.
- **content.js:** comments trimmed to fit 14.5 KiB.
- **test/run.js:** the E4 count changed from 30 to 54.
- **README.md:** the key count and slots updated.

## Deviations

1. **UI is 37.1 KiB, over the 28 KiB cap (hard 30).**
   - The full cut order was applied:
     1. No Gran's list preview at 1240.
     2. A one-pass demo.
     3. No Statistics dialog.
     4. CONFIG comments trimmed.
   - The game part meets its cap only because the engine and game blocks ship compacted (whitespace and comments stripped by a tokenizer pass). A banner says so.
   - CONFIG, the block remixers edit, stays commented.
2. **`rules.symbol`** is not implemented.
3. **Notebook modes:** "short" and "full" render the same; the brief defines no difference.
4. **Tablets 700–1179 px wide:** the board is capped at `100svh − 380px` so the bottom-sheet card clears it.
5. **The Warm week icon** is an orb with rays. A lantern read as a bug at 14 px.
6. **Head and REMIX GUIDE** are 4.7 KiB, against the 4 KiB line. The REMIX GUIDE is 2,998 characters.

## Known gaps

- **Side card at 1180–1240:** it is 260–292 px wide, so its buttons wrap. It covers Mon–Thu of the week strip.
- **Daily card on phones:** the Gran's list link can need a small scroll.
- **After a hint:** a daily card shows notes a and b, not `notebook.helped`.
- **Cursor ring:** core's dashed cursor ring stays on the last tapped cell.

## Core workarounds

None.

## Screenshots

32 PNGs in `page/shots/`, plus `contact.png` (1.1 MB): posters, first frames, contrast modes, hints, solve frames, cards and story surfaces.
