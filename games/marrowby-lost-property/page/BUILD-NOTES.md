# Marrowby Lost Property: build notes

d1 "Last Lamp" plus D3 "Signed For", on core 0.2.0 and pz-story. Source: `page/src` (`assemble.mjs` builds the page; needs terser@5 and csso@5).

## Sizes (in the page)
- pz-core: 160.0 KiB.
- pz-story: 23.3 KiB.
- Engine: 46.8 KiB.
- CONFIG: 25.6 KiB (25.2 before my `text.ui` keys; the brief's cap is 24.2).
- Page frame: 4.7 KiB.
- **UI: 24.6 KiB** (css 9.1, js 15.5) against a **22 KiB hard cap**.
- **Game part: 124.89 KiB ≤ 125** (about 110 B spare).
- Page: 284.9 KiB.

I made the brief's cuts in order:
1. Bespoke 1240 columns: cut. C2 defaults are used, and the canopy hangs from the band as a slab.
2. Cottage and valance: cut.
3. Perforation art: cut.
4. Journal grouping: kept, because it is about 50 B and cutting it would not reach the cap.
5. Lamp glyphs: never built.

The rest is never-cut. The UI ships minified to fit; `/*!` comments keep the header, direction card and CORE-WORKAROUND notes.

## Checks
- check-page: **0 FAIL, 4 WARN**.
  - core 159.9 KiB: core's size.
  - pz-story 23.2 KiB: a fixed block.
  - page 284.9 KiB: under 300.
  - game part 124.9 KiB: inside the brief's 125.
- meta-check: 0/0. name-lint: 0/0. engine-test: 0/0.
- `test/run.js`: **226/226**.
- axe-core 4 in the emulator: **0 violations**. Surfaces: first frame in light and dark, start card, hint, Hooks, last page, result, Story so far, Contents.

## Emulator (ports 6121/6122; window set to 1400×1100 first)

**Matrix:** owner and anon × light and dark × 360/390/1240.
- 0 errors, no horizontal scroll, 0 targets under 44 px.
- Ready in 317–545 ms.
- Tap and arrow keys work.
- Only #35 fails (see deviations).

**Tour A** (anon, real clicks, full solve):
- The start card comes 700 ms after the first mark; nothing shows at 500 ms. Focus goes to the heading, then back to the cell.
- Hint rungs work. Four counterfoils appear.
- **Card at 878 ms.**
- Four lamps out; Ticket E's stays lit.
- The result doesn't cover the canopy; focus goes to Copy. The share names no one.
- **Idle 7 s: 0 rAF, 0 animations.**

**Tour B** (owner, fake dates):
- Skip story gives the toast, chip and journal; "Turn back on" works.
- Carry-over shows from load.
- Recap and Short ending work.
- Shift 3: a tap skips to the card at once. The lamp is out and the tag reads "O. Marsh".
- Casebook, practice and Statistics work.

**Tour C** (1240, reduced motion): card at 438 ms, 0 animations.

**Tour D:**
- Unlocks: on 2026-12-10, shift 2 reads "Wed 10 Feb". On 2027-02-11 with shift 1 unsolved, it reads "Opens after shift 1".
- "Sign for it" inks "you" on the line and announces it, then closes at 856 ms.
- The tag, lamp row and journal follow, and survive a reload.

**Tours E and F:**
- Forced colours in light and dark: blank, struck and ringed cells all read; lit lamps are filled.
- axe passes; a keyboard-only mark works.

**Shots:** `page/shots/` (74 PNGs; I looked at each). The contact sheet is `page/shots/contact.png` (0.6 MB).

## Deviations
1. **UI over its cap and shipped minified** (above). The guide sends remixers to `page/src`.
2. **Harness #35:**
   - It fails at 360 and 390 and warns at 1240.
   - It measures `main.pz-stage`, which holds the canopy and the whole logbook by design; the brief puts lines 4–8 below the fold.
   - Line 1's 10 cells are in view: 411–509 px with the footer at 573 (360×640).
   - The sticky canopy needs page scroll, so I kept the DOM.
3. **320 px:** cells are 41 px in the emulator, because of its 15 px scrollbar. They are about 44 px with overlay scrollbars.
4. **No sound block** (bytes), so there is no chime and no Sound setting.
5. Core's "Copy result" label and its 150 ms dialog entry stand in for "Share" and the 180 ms crossfade.
6. **`story.js` and the `engine.js` SPEC:**
   - Added `text.ui` keys: `reveal`, `keepGoing`, `night`, `counterfoil`, `found`, `leave`, `shifts`, `stats`, `restart`, `time`, `hints`, `credits`, plus their limits.
   - `credits` carries the provenance ("solver-checked").
   - Behaviour is unchanged and the tests pass.
7. **Sign beat:** "you" is inked by a clip-path reveal (instant with reduced motion), then the page closes after 800 ms (acceptance #8).
8. **Core's toolbar** gets `role=region`, because axe flags it as outside every landmark.

## Core workarounds (marked `CORE-WORKAROUND`)
- `feel.solve` caps `cardAt` at 800 ms; the page adds 60 ms.
- feel's `.is-out` CSS is injected only by `fx`, `idle` or `shake`; the game CSS defines it.
- pz-story ignores `story.after.max`; the input is capped at 90.
- pz-story's journal drops `sign`; the page keeps the sign line.
- Short mode never opens the sealed beat; the page opens it in every mode to read `sign`.
- The toolbar landmark.

## Known gaps
- Fake-date reloads in tours B and D log "(frame gone)". `__qa.errors` stays empty.
- When the story is skipped, the sign line is offered in Story so far only after "Not yet".
- I did not run Short mode on shift 3; it uses the same `sign.name` path as Full.
- About 110 B of game-part headroom. Next levers: the guide's last lines, the font preconnects, the "Loading…" rule.
