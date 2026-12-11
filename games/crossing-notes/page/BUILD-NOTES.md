# Crossing Notes: build notes (D2 "Onion Skin", core 0.2.0)

Page: `page/index.html`. Readable UI sources and build scripts: `ui-src/` (see its README).

## Sizes (bytes)

- **Page:** 300,809 (293.8 KiB; cap 300).
- **Core block:** 163,802, verified.
- **Game part: 137,007 (133.8 KiB; cap 134; fails at 140).** It is made of:
  - `pz-words` 7,077;
  - CONFIG 22,439;
  - ENGINE (minified) 54,495;
  - GAME 35,235;
  - style 13,264;
  - REMIX GUIDE 2,467;
  - head 2,030.
- **UI (GAME + style): 47.4 KiB. This misses the 32 KiB cap** (see the known gaps).

## check-page

**0 FAIL, 3 WARN, all #58 sizes:**
- **Core block 159.9 KiB:** this is core's own size.
- **Page 293.8 > 256:** under the 300 cap.
- **Game part 133.8 > 100:** accepted by the brief, since engine plus content alone is over 95.

**Other checks:**
- engine-test: 34 PASS, 0 fail, 0 warn.
- meta-check: 0 fail, 0 warn, 1 REVIEW (Monday, Merrin and Reach are coined or generic).
- name-lint: PASS.

## Tests

- **`test/run.js` on `engine.js`:** 167 passed, 0 failed (`timeout 900`).
- **The same suite on the exact minified ENGINE that ships (scratch mirror):** 166 passed, 1 failed. The one failure is the leak negative control. It patches named source lines, which minified code cannot have.

## Emulator (ports 6111/6112, `emu-qa.mjs`)

**Standard tour:** 12 runs (owner and anon × light and dark × 360, 390, 1240).
- 0 page or console errors.
- No horizontal scroll.
- 0 small targets: the cells and keys are tagged `data-pz-dense`.
- `__qa.errors` and `__qa.warnings` are empty.
- Ready in 323–586 ms.

**House solve (owner and anon), real clicks and keys:**
- one on-screen key, checked against page state;
- Hint: the cell outline, the clue-bar outline and the caption;
- the solve, the card, Share, the journal and Contents;
- the card opens at 910 and 911 ms, with its top below the sheet;
- 0 running animations 6 s later.

**Gifts (owner and anon):**
- A broken code is named after 1.2 s.
- The example envelope fits and "Unfold it" is focused.
- Solving brings the back and the card (Write one back is the primary).
- Turn over works.
- The maker runs "Folding…", then "Typical", then "Folded and copied".
- The code pasted back opens the giver's gift, which is then listed under Your gifts.
- The full 460-character message round trip was checked in local Chromium; the emulator refuses clipboard reads.

**Other emulator checks:**
- **Reduced motion:** the card opens at 552 ms; the end state is painted.
- **Desktop at 1400:** the card opens at 914 ms as a side panel beside the back.
- **Dark capture:** one expected "frame gone" FAIL (the step reloads with `m=dark`).

**Local Chromium:** skip (9–11 ms), keyboard-only play, forced colours and the direction rules all pass.

## Timings

| Moment | Brief | Measured |
|---|---|---|
| Card | 900 ms | 910–917 ms |
| Card, reduced motion | ~540 ms | 550–552 ms |
| Skip to card | ≤ 20 ms | 9–11 ms |

**At 360×640:** cells 33.6 px, dock 232 px, keys 31×44, "Make a gift" ends at y = 573.

## Screenshots

`page/shots/`: 30 PNGs plus `contact.png` (0.8 MB).

## CORE-WORKAROUNDs

1. **`PZ.feel.solve` clamps `cardAt` to 800 ms.** GAME waits out the rest to reach 900 (540 with reduced motion); a tap or key still skips at once.
2. **`PZ.words.cluebar` has no live region.** Clue changes go through `PZ.input.announce`.

## Deviations

1. **ENGINE block minified** (terser; quotes and the `/*!` notice kept; lines ≤ 1,000 characters). This is §3.16 cut 6, **the owner's call, and needs sign-off**.
   - Without it the game part was 164 KiB, which fails check-page. Cuts 1–5 save under 2 KiB.
   - `engine.js` and its tests are unchanged.
2. **`engine.js` line 1136 gains `ui` in the text object groups.** Otherwise `CONFIG.text.ui` raises a `__qa` warning, which fails emu-qa. The suite still passes 167/0.
3. **Cuts 1–5:**
   - no postmark on the envelope;
   - no Back-tab grid ghost;
   - one show-through layer;
   - a single postmark (house weeks only);
   - no "Try it first".
4. **No Sound row** (no `pz-sound`; budget).
5. **Help provenance, page CONFIG only.** It said "No outside fonts", but the page loads Google Fonts.
6. **A first tap lands on the tapped cell.** A first key goes to 1 Across.
7. **Clue text is 15/16 px under 700 px of height**, to keep the dock at 232 px.
8. **Desktop card:** 300 px wide, matching the column, with no veil so the lit back stays bright.
9. **The status line stays through the solve** (to carry `held`); the clue bar and keys are doused.
10. **Kicker and hook stay on the poster** at core's `min` density.
11. **The 1200×630 frame has about 55 words**, against ≤ 45 (How it works and core's save line).

## Known gaps

- **UI cap.** The UI is 47.4 KiB against 32.
  - The next lever is a whitespace-only collapse of the GAME block with names kept: about −6 KiB.
  - The game part is only 209 B under 134 KiB.
- **Short phones (under 700 px tall).** The card's stats and share text need a scroll inside the card, and the curve picture is hidden.
- **Forced colours, poster.** The poster shows core's cursor outline, which core applies with `!important`.
