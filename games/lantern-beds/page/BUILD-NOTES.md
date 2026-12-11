# Lantern Beds: build notes (mock d3, "The Moth Book")

pz-core 0.2.0. Round 3 applies `review/round-2/FIX-BRIEF.md`. Scratch: `/tmp/claude-0/s/745098434361/scratchpad/build-lantern-beds/`.

## Sizes

The game part is the page minus core.

| Stage | Game part | Page |
|---|---|---|
| Start of round 3 | 134.4 KiB | 294.4 KiB |
| After the fixes | 139.3 KiB | 299.3 KiB |
| **Final** | **136.4 KiB (139,642 B)** | **296.3 KiB** |

Per fix group (from the diffs): art +2.1 KB, story +0.9, compliance +0.5, playtester +1.5; cuts −3.0 (shorter comments: JS −2.2, CSS −0.8).

The engine stays compacted, and the JS and CSS stay readable.

## QA (ports 6101/6102)

- **Checks:** check-page 0 FAIL, 3 WARN (sizes); meta-check, name-lint and engine-test PASS; test/run.js 1513/1513.
- **Emulator** (owner/anon × light/dark × 320/360/390/1240): the smoke, win and story tours all PASS.
- **Card:** 0 px overlap after solve and Reveal in all 40 cases (owner/anon × light/dark × 360×640, 390×640, 375×667, 390×844, 1240×800). Note b and Gran's line show unscrolled at 360×640 and 390×551.
- **axe (WCAG):** 0 violations in 23 states.
- **Contrast on every bed:** paths 4.6–6.1:1, ink 7.3–9.7:1, shown lanterns 3.7–4.9:1.
- **Dot:** `elementFromPoint` hits Dot, never Hint, at 320, 360, 375 and 390.
- **Performance:** the Tonight's garden tap has 0 long tasks at 1×, one of 121 ms at 4×. Idle rAF 0.
- **Clock** at 2027-01-11, 01-28, 01-31, 02-05: kicker = Contents (nights 1, 18, 21, 26); no first or record repeats.

## Round 3 fixes

**Owner musts and art director**

1. **Done, night board** in both modes (`night()`); light tints deleted; guide and DIRECTION updated; high contrast keeps its light board.
2. **Done, no plates.** Placed: the glyph in ink with a small glow. Given: plus a base ring and a wider glow. Shown: hollow, unlit, muted. Distinct in greyscale, forced colours and at 1× on 8×8 at 360.
3. **Done, hurricane lantern.** It has a bail, hood, glass, flame and base, with a cropped viewBox. **The three rays were dropped because the blind test read them as a plane.**
4. **Done, first frame and poster:** tutorial 1 is a 5×5 with irregular beds (an L, a long bed, a bed inside another), seed 1975 of `tools/make-first-light.js`, unique and all T1 (seed 506 has an 11-square blob). Givens: every lantern but the first off the edge, printed by the tool.
5. **Done, gravel paths:** 3–7 px (4 px at 8×8 on 360), round joins, stipple; hairlines inside beds; forced colours solid CanvasText.

Also done: the Warm moth icon, no-break spaces in the card title, bed classes in the example, the demo shot after it settles.

**Story editor**

1. **Done:** the hint block verbatim, test limit 88; no caption cut at 360 or 390.
2. **Done:** "Stuck?" is a toast.
3. **Done:** `notebook.tutorials`, a line each, with SPEC and fixture.
4. **Done:** nights 18, 21, 26 rewritten; the kicker shows the book number. Night 21 is left out of the present-tense check.
5–8. **Done:** the dek and muted tick; controls once; `notQuite`; note 4. Nits done.

**Compliance**

1. **Done:** a broken link opens a normal visit with a line under the board, in view at 360×551, 390×592, 1240×752.
2. **Done:** tonight's board is built at idle.
3. **Done:** the compliance wording for provenance, true against `gap-2/make-tutorials.log` and `tools/make-first-light.js`.
4. **Done:** the Translate recipe names the tutorials.
5. **Done:** the compactor is fixed; 0 "T ${".

**Playtester**

1. **Done:** after 95 s idle the toast shows with Hint in view; H on a fresh board shows "Look at bed E."
2. **Done:** story editor fix 1.
3. **Done:** the round-2 rule sat before the base rule and did nothing; it now sits after it.
4. **Done:** one shared `fitCard()`.
5. **Done:** the desktop offer tops the left column (`shots/offer-desktop-*`).
6. **Done:** notes a and b in one paragraph; the kicker drops only on overflow.
7–8. **Done:** the Copy tick; the Restart status (Undo restores).

## Blind-test key (`page/shots/blind/`, title hidden)

a: first frame, 390, light. b: mid-play 8×8, 390, light. c: 1200×630 card, light. d: 1:1 crop, light. e: first frame, 390, dark. f: solved card, 390, dark.

## Core issues

Core is not edited. The workarounds are marked `CORE-WORKAROUND`.

From round 1: sheet media query vs layout container query; the sheet height ignores the board; the dashed tap ring looks like a conflict; `cellLabel` repeats "given"; Undo's status overwrites the game's; the cell label overwrites a polite win line; `demo` clears too early; the dark primary button is 1.01:1; `__qa` lacks seek, shots and metrics; core is 159.9 KiB.

New in round 3:
- "Copied" goes only to a hidden label, and only when the clipboard write succeeds.
- There is no scoped dark-token API, so `night()` copies the tokens inline.
- axe's best-practice `region` rule flags the meter, caption, toolbar and controls, which sit outside a landmark.

## For the owner

- Reveal draws every lantern hollow, including the player's own.
- At 1×, a given's ring sits partly under the dashed conflict outline.
- `page/index.png` was stale, so I reshot it.

## Outside page/

`engine.js` 1.1.0 (`notebook.tutorials`, 61 UI keys); `content.js`, `test/run.js` and `README.md` updated; `tools/make-first-light.js` new.

## Screenshots

There are 48 PNGs, plus `contact.png` (1.5 MB) and `blind/a–f`.
