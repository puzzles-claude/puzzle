# Gap 3: the in-page keyboard and the Crossing Notes phone layout budget, measured in the emulator frame

_Scope: how much of a phone-sized artifact frame a crossword board can have once a clue bar and an in-page keyboard are shown; the largest board per cell floor; key geometry at 360 px; burst, multi-touch and sloppy taps; on-screen vs physical typing; axe; what chrome collapses on short frames; and the SYNTHESIS §6.2/§7 text this changes · Researched 2026-12-10 · Confidence legend: **H** = measured here in the frame emulator (Chromium 158 headless) and re-run, or read in full from the primary source or code; **M** = derived from measurements plus stated assumptions, or true in headless Chromium but not yet seen on a real phone; **L** = inference_

Probe: `probes/keyboard/index.html` (one file, no dependencies). Harness records, logs, capacity runs and screenshots: `research/synthesis/gap-3/`. Experiment IDs E1–E8 are listed in the experiment log at the end.

## TL;DR

1. **The frame is smaller than the window, and it changes after load.** At 360×640 the artifact frame is **360×592** (owner, anon on later visits, view-only). On an anon **first visit** it boots at 592 and shrinks to **551** about 0.34–0.43 s later, when the "Content is user-generated…" banner (41 px) appears. At 390×844 the frame is 796 (755 on a first visit). At 1240×800 it is 752 with no banner. At 320×568 it is 520 for the owner, 502 for anon later visits and 465 for an anon first visit. The layout must therefore re-fit on every `resize`. **H** (E1, E2, E7)
2. **The banner shows until it has been visible for about 1 s, then never again for that artifact.** It is recorded in the viewer's `localStorage` key `frame:creator-terms`. A 300 ms visit did not record it; a 2.5 s visit did. This corrects probe-runtime's "first load of a serve only". **H** (E2) / **M** for the 1 s tick (code reading [S12])
3. **Fixed vertical costs at 360 px** (inside 8 px top and bottom padding):

   | Part | Height |
   |---|---|
   | Keyboard (3 rows at a 48 px pitch) | 144 px |
   | Two-line clue bar | 46 px |
   | Full header (title and subtitle) | 45 px |
   | Compact header | 44 px |
   | Toolbar | 44 px |
   | Status line | 20 px |

   Everything that is not the board costs **355 px (full chrome), 268 px (compact) or 218 px (min)**. At 592 that leaves board heights of 237, 324 and 374 px. **H** (E3)
4. **The SYNTHESIS default cannot fit.** "10×12 with ≥32 px cells at 360 px" needs a 387 px board, which is 605 px of frame even with all chrome hidden. At 360×640 the 12 rows limit the cells to **26–27 px**. The "34 px" in gap-1 is a width-only figure. **H** (E3, E7)
5. **Largest board at 360×640, cell floor 28 px:**
   - 11 cols × 11 rows in compact chrome (frame 592);
   - 11×11 again in min chrome (frame 551).

   At a 32 px floor the limit is 10×10; at 36 px it is 9 cols × 8–10 rows. At 390×844 the 28 px floor gives 12 cols and 14–20 rows. Full tables are in §4. **H** (E3)
6. **Recommended phone lane: an 11×11 board with at most 55 letters**, replacing 10×12 with 60 letters.

   | Context | Cell size |
   |---|---|
   | 360×640, owner and anon first visit | 29 px |
   | 390×844 | 32 px |
   | Desktop | 44 px (cap) |
   | 320×568 | 25 px |

   Builder success rates for 11×11:
   - 51–55 letters: 98.4%;
   - 56–60 letters: 97.0%;
   - pooled 41–55: 99.0%.

   gap-1's lane policy already moves a failed build to 13×13 automatically. 11×11 gives the same cells as 10×11 and holds more (10×11 manages 83.4% at 56–60 letters). **H** (E6, E7, code [S2])
7. **Cell floors: preferred 28 px, hard 24 px, capped at 44 px.** The 13×13 zoom lane gives **24–25 px** at 360×640 and fits with the keyboard. That confirms gap-1's DoD 7 estimate and corrects its "≈26.5 px". **H** (E7)
8. **Collapse order, re-run on every resize:**
   - **full**: title, subtitle, toolbar, status;
   - **compact**: one 44 px row with title, Help and Menu; toolbar and status move into the Menu and a live region;
   - **min**: the h1 is visually hidden and Menu takes the clue bar's previous-clue slot;
   - **last resort**: the stage scrolls, with pinch zoom.

   On phones the clue list never takes board height. It appears only in the wide (≥900 px) layout, and as a sheet on phones. **H** (E7) / **[D]** for the design
9. **Key geometry at 360 with the required 16 px gutter:**
   - Letter keys are **29.2 px wide** (33.2 px pitch) and **44 px tall** (48 px pitch), with 4 px gaps.
   - Direction (⇄) and Backspace (⌫) are 1.5 units (about 44 px).
   - "≥32 px keys with 16 px gutters" leaves 0.89 px per gap, so the §6.2 key spec should name the pitch, not the visible key.

   **H** (E3)
10. **Taps and multi-touch are safe with the recommended listener.**
    - 20 trusted CDP touch taps in 995 ms typed exactly 20 letters with 0 `pointercancel`, in owner compact and in anon-first min after the live 592→551 shrink.
    - A 640 ms burst typed 20/20, and 20 overlapping two-thumb taps typed 20/20.
    - An `isPrimary` filter (negative control) lost **10 of 20**, so do not filter on `isPrimary`.

    **H** (E4, E7)
11. **Sloppy taps.** A finger that slides 20–40 px before lifting gets `pointercancel` and **no `click`** under `touch-action: manipulation` (and under `auto`). Commit-on-press still types exactly one letter, where a click-commit keyboard would drop it. `touch-action: pinch-zoom` (or `none`) on the keyboard strip removes the cancel. **H** (headless Chromium, E8) / **M** for phones
12. **On-screen and physical typing give identical state.** This holds with the board focused, with nothing focused, and with physical typing. Physical keys are ignored when focus is off the board. A screen-reader-style `element.click()` types once. A tap is followed by a real `click` even when `pointerdown` called `preventDefault`, so the code must consume one click per handled press. There are no editable elements, so the native keyboard has nothing to open. **H** (E4, E5)
13. **axe-core 4.14.1 reports 0 violations** (WCAG 2.0–2.2 A/AA plus best-practice) in every context tested, after two probe fixes. Clue numbers moved to CSS `::before`, and the layout uses a `<main>` landmark with a visually hidden h1. The 44 px target rule in check 37★ cannot hold for crossword cells and keys (127 of 133 targets are under 44 px), so it needs a dense-control exception. **H** (E4, E7)
14. **Two harness corrections.**
    - Page-level CDP `Input.dispatchTouchEvent` reaches the cross-origin artifact frame as real touch (`pointerType: "touch"`, then a click). This corrects emulator-qa §6.2 and §11.6.
    - QB1 must be measured at the anon first-visit frame, at least 1 s after ready.

    **H** (E5, E2)

## Findings

### 1. Method

- **Probe.** `probes/keyboard/index.html` is a parametric crossword: a lattice grid (blocks where row and column are both odd), a clue bar, and an in-page keyboard (QWERTY or ABC) with Backspace, Next clue and a direction toggle. All configuration comes from a plain hash of tokens joined by `-` or `.`:

  | Token | Meaning |
  |---|---|
  | `r<rows>c<cols>` | Board size |
  | `f<floor>` | Cell floor in px |
  | `qwerty` / `abc` | Keyboard layout |
  | `auto` / `full` / `compact` / `min` | Chrome mode (`auto` is the default) |
  | `g<gutter>` | Side gutter in px |
  | `kg<gap>` | Gap between keys |
  | `kh<pitch>` | Key row pitch |
  | `kb<bleed>` | How far the keyboard extends into the gutters |
  | `ta`, `po` | Negative controls: `touch-action: auto`; isPrimary-only input |

  Example: `#r11c11-f28`.
- **What the probe exposes.**
  - `window.__qa` holds the typed letters, tagged `s` for on-screen and `p` for physical. It also holds the frame size, overflow flags, chrome mode, resize log, event counts and the number of editable elements.
  - `window.__kb` exposes `measure`, `search`, `configure` and `snapshot`.
- **Environment.**
  - Frame emulator `4eeb1880802e` with shell `faf5880affd7` and HeadlessChrome 158.0.8127.88, on ports 5921/5922.
  - Every harness script was run from a heredoc and saved with `tee` as a record (one exception is noted in E8).
- **Contexts.**
  - Owner, anon first visit (fresh profile) and anon later visit, at 360×640, 390×844 and 1240×800, in light and dark: 18 contexts in E3 and E7.
  - Plus 320×568 in E7.
  - View-only was checked for the banner only (E2).
- **Touch.** CDP `Input.dispatchTouchEvent` on the top-level page session, with coordinates in the viewer page. Physical keys used `page.keyboard`. axe-core 4.14.1 was injected into the artifact frame.

### 2. The frame budget (E1, E2, E7)

| Window | Owner, anon later, view-only | Anon first visit | Frame top (first visit) |
|---|---|---|---|
| 360×640 | 360×592 | 360×551 (boots at 592) | 89 px (48 without banner) |
| 390×844 | 390×796 | 390×755 (boots at 796) | 89 px |
| 1240×800 | 1240×752 | 1240×752 (no banner at this width) | 48 px |
| 320×568 | owner 520, anon later 502 | boots at 502, goes to 520, then 465 | — |

- **Timing.**
  - The shrink arrives after page-ready, so a layout fitted once at load is wrong for every first-time anon visitor.
  - Final-run resize log (`performance.now()` in the frame): 340 and 348 ms at 360; 358 and 432 ms at 390; 351 and 374 ms at 320. **H**
- **Banner memory.**
  - Five anon loads per tier at 360×640:
    - 300 ms dwell: banner shown, `frame:creator-terms` not written;
    - 2,500 ms dwell: key written (artifact id followed by `-`);
    - every later load: 592 px with no banner.
  - View-only never showed the banner in 5 loads.
  - The viewer code checks the banner's visibility on a 1,000 ms interval, and writes the key only through a `mayWrite` callback [S12]. **H** (behaviour) / **M** (mechanism)
- **Wording.**
  - The emulator shows "Content is user-generated and unverified. By using it, you agree others may see what you submit."
  - The same chrome bundle also contains "Made by @{handle}, not Anthropic. By using it, you agree others may see what you submit." [S12]. Which one production shows, and its height, is not verified. **M**
- **320 px.**
  - The banner wraps to three lines (55 px; see `shots/kbfinal-anonFirst-dark-320x568.png`).
  - The 18 px gap between the owner (520) and anon-later (502) frames was measured, but its cause was not identified. **H** (numbers) / open question
- **Corrections.**
  - probe-runtime's correction table says the anon height difference happens "only on the first load of a serve" [S4]. It is per artifact and per browser profile, and lasts until the banner has been on screen for about 1 s.

### 3. What the chrome costs (E3)

Measured at 360 px. The column width inside the gutters is 328 px. The board adds 3 px for its outer lines.

| Mode | Header | Toolbar | Clue bar | Keyboard | Status | Gaps and padding | Non-board total | Board height at 592 / 551 |
|---|---|---|---|---|---|---|---|---|
| full | 45 | 44 | 46 | 144 | 20 | 5×8 + 16 | **355** | 237 / 196 |
| compact | 44 (title, Help, Menu) | 0 | 46 | 144 | 0 (live region) | 3×6 + 16 | **268** | 324 / 283 |
| min | 0 (h1 visually hidden) | 0 | 46 (Menu in the left slot) | 144 | 0 | 2×6 + 16 | **218** | 374 / 333 |

- The frame height a board needs is: non-board total + rows × cell + 3. **H** (the formula reproduces every E7 chrome choice)
- The SYNTHESIS default board (12 rows at 32 px, 387 px tall) needs 742 px of frame in full chrome, 655 in compact and 605 in min. The SYNTHESIS default in full chrome at 360×640 (anon first visit) shows only about 5.5 of 12 rows, with scrollbars (`shots/kb-anonFirst-light-360x640-synthDefault-r12c10-full.png`). **H**
- **Core shell.** In a static reading of `core/src/shell.js` [S11]:
  - `.pz-stage` has `min-height: 18rem` (288 px);
  - the toolbar holds 44 px buttons;
  - the footer has two lines (status and save).

  With a 144 px keyboard and a 46 px clue bar, that grid cannot fit 551 px without a collapse mode. **M** (static reading, not run)

### 4. Largest board per cell floor (test 1; E3, 18 contexts)

Each cell lists the most rows × most columns whose board fits with the cell pinned at the floor. There is no vertical or horizontal scroll, and the board stays inside its stage. Gutter 16 px. Light and dark gave identical numbers, and owner and anon-later frames matched.

| Width | Frame | Floor | full | compact | min |
|---|---|---|---|---|---|
| 360 | 592 | 24 | 9×13 | 13×13 | 15×13 |
| 360 | 592 | **28** | 8×11 | **11×11** | 13×11 |
| 360 | 592 | 32 | 7×10 | 10×10 | 11×10 |
| 360 | 592 | 36 | 6×9 | 8×9 | 10×9 |
| 360 | 551 | 24 | 8×13 | 11×13 | 13×13 |
| 360 | 551 | **28** | 6×11 | 10×11 | **11×11** |
| 360 | 551 | 32 | 6×10 | 8×10 | 10×10 |
| 360 | 551 | 36 | 5×9 | 7×9 | 9×9 |
| 390 | 796 | 28 / 32 / 36 | 15×12 / 13×11 / 12×9 | 18×12 / 16×11 / 14×9 | 20×12 / 17×11 / 15×9 |
| 390 | 755 | 28 / 32 / 36 | 14×12 / 12×11 / 11×9 | 17×12 / 15×11 / 13×9 | 19×12 / 16×11 / 14×9 |
| 1240 | 752 | 28 / 32 / 36 | 24×29 / 21×25 / 18×23 | — | 25×29 / 22×25 / 20×23 |
| 320 | 520 | 24 / 28 | 6×11 / 5×10 | 10×11 / 8×10 | 12×11 / 10×10 |
| 320 | 465 | 24 | 4×11 | 8×11 | 10×11 |

Reading the table:

- **Width caps the columns:** 13 at 24 px, 11 at 28, 10 at 32 and 9 at 36 on a 360 px phone.
- **Height caps the rows:** in compact and min chrome a 360 px phone holds about as many rows as columns. That is why a square box wastes the least at 360.
- At 390 px, height is no longer the limit for the default lanes.
- At 1240×800 the board sits in a two-column layout. The clue list, toolbar, clue bar and keyboard form a 22rem right column, so the board is capped by the 44 px maximum cell (`shots/kbfinal-owner-light-1240x800.png`).

### 5. Capacity of the candidate phone boxes (E6)

- **Method.**
  - gap-1's builder (`crossing-layout.js`, production defaults) was reused read-only.
  - Seeded ENABLE lists were the same as gap-1's `bench.js`: 200 lists per n, n ∈ {8, 10, 12}, profiles nat48 and uni38, pooled.
  - There were 0 validator failures.
  - The 10×12 column reproduces gap-1 §2.3 (99.5% and 99.4%), which validates the reuse.

| Total letters | 10×10 | 10×11 | **11×11** | 10×12 |
|---|---|---|---|---|
| 41–45 | 97.8% | 100% | 100% | 100% |
| 46–50 | 94.0% | 98.3% | 99.1% | 100% |
| 51–55 | 75.9% | 97.9% | **98.4%** | 99.5% |
| 56–60 | 29.6% | 83.4% | **97.0%** | 99.4% |
| 61–65 | 2.5% | 33.3% | 75.0% | 85.0% |
| 66–70 | 0.6% | 3.0% | 16.3% | 24.7% |

- **11×11 versus 10×11.** At 360×640 an 11-row board gets 29 px cells, whether it has 10 or 11 columns, because height is the limit. 11×11 holds more at the same cell size, so it is the better choice.
- **10×10 versus 11×11.** 10×10 is the largest box with 32 px cells at 360×640, but it holds only about 45 letters (94% at 46–50).
- **Fallback.** `buildCrossword` tries each lane from the first whose letter budget covers the list, and moves to the next lane when a build fails [S2]. A phone-lane failure therefore becomes a 13×13 board with 24–25 px cells, never an error. **H** (code read)

### 6. The recommended configuration, verified end to end (E7)

`#r11c11-f28` with automatic chrome, in all 24 contexts (owner, anon first and anon later; 4 sizes; light and dark). Page errors were 0 everywhere.

| Context | Frame | Chrome chosen | Cell | Fits (no scroll, board in stage) |
|---|---|---|---|---|
| 360×640 owner / anon later | 592 | compact | 29 | yes |
| 360×640 anon first | 592 at ready, 551 at 0.34 s | compact, then min | 29 | yes |
| 390×844 all tiers | 796 / 755 | full | 32 | yes |
| 1240×800 all tiers | 752 | full (wide) | 44 (cap) | yes |
| 320×568 owner / anon later | 520 / 502 | min | 25 | yes |
| 320×568 anon first | 465 | min | 24 | **no**: the stage scrolls (last row clipped) |

Other boards at 360×640, with the chrome chosen automatically:

| Board | Cell at 592 | Cell at 551 |
|---|---|---|
| 12 cols × 10 rows (`#r10c12`) | 27, compact | 27, compact |
| 13×13 zoom lane | 24, compact | 25, min |
| 10×10 (f32) | 32, compact | 32, min |
| 10 cols × 12 rows (`#r12c10`, the SYNTHESIS/gap-1 box) | 26, compact | 27, min |

At 390×844 the cells were: 11×11 → 32; 10×12 → 35; 13×13 → 27; 12 cols × 10 rows → 29. **H**

- **The 13×13 lane.** It needs 268 + 13×24 + 3 = 583 px in compact chrome (fits 592) and 218 + 13×25 + 3 = 546 px in min chrome (fits 551). gap-1 estimated about 620 px [S2]. The measured keyboard (144 px, not 165) and the compact chrome make it fit.
- **Rule.** Take the richest chrome that still meets the floor. A frame that is a few pixels short therefore drops to min chrome, never to a scrolling board. For 11×11 at 592 the margin is 2 px (590 needed).

### 7. Key geometry at 360 px (test 2; E3)

| Setting | Letter key, visible | Pitch (hit width) | Key height / row pitch |
|---|---|---|---|
| 16 px gutter, 4 px gap (**recommended**) | **29.19** | **33.19** | 44 / 48 |
| 16 px gutter, 2 px gap | 31.0 | 33.0 | 46 / 48 |
| 16 px gutter, 0 gap | 32.8 | 32.8 | 48 / 48 |
| keyboard bleeds 12 px into the gutters (4 px edges), 4 px gap | 31.59 | 35.59 | 44 / 48 |
| keyboard bleeds 13 px, 6 px gap | 30.0 | 36.0 | 42 / 48 |
| full bleed (0 edge), 4 px gap | 32.39 | 36.39 | 44 / 48 |

- **Other widths** (16 px gutter, 4 px gap):

  | Width | Letter key | Pitch |
  |---|---|---|
  | 390 | 32.19 | 36.19 |
  | 320 | 25.19 | 29.19 |
  | 1240 (22rem column) | 31.59 | 35.59 |

  The 1.5-unit Direction (⇄) and Backspace (⌫) keys are about 44.4 px wide at 360. **H**
- **Arithmetic.** Ten 32 px keys in 328 px leave (328 − 320)/9 = 0.89 px per gap. So the §6.2 promise "Keys are ≥32×48 px at 360 px" holds only as a **hit area**, or by giving up either the visible gaps or the 16 px gutter.
- **Hit area.** The probe maps any touch inside the keyboard to the nearest key, so gaps belong to their neighbours and the hit area is the full 33.2×48 pitch. Gap taps were tested in E4:

  | Tap position | Result |
  |---|---|
  | Q/W gap | Q |
  | E/D row gap | D |
  | Bottom-left corner | ⇄ |
  | Row-2 left edge | A |

  Each tap gave exactly one action.
- **Gutter.** The platform design rules ask for "a side gutter of at least 16px" [S5]. A 4 px edge bleed contradicts that, so the recommendation keeps the gutter.

### 8. Taps: 20 in 1 s, burst, two thumbs (test 3; E4, E7)

| Run (360×640, dark) | Time | Letters typed | pointercancel |
|---|---|---|---|
| Paced: 20 taps, 50 ms period, 25 ms hold, owner compact | 995 ms (first to last down 950) | 20/20 `PUZZLESANDCROSSWORDS` | 0 |
| Same, anon first visit, min chrome | 992 ms | 20/20 | 0 |
| Same, anon first, after the live compact→min switch (E7) | 990 ms | 20/20 | 0 |
| Burst: 20 taps, back to back | 640 ms | 20/20 | 0 |
| Two thumbs: overlapping touches, two ids | 1,062 ms | 20/20 `THEQUICKBROWNFOXJUMP` | 0 |
| Negative control `po` (only `isPrimary` pointers) | — | **10/20** `TEUCBONOJM` | 0 |
| Negative control `ta` (`touch-action: auto` on keys) | 988 ms | 20/20 | 0 |

- **Focus.** Focus stayed on `body` throughout the on-screen runs, so nothing could open a native keyboard.
- **Second thumb.** It lands while the first is still down, so it is never the primary pointer. A keyboard that filters on `isPrimary` (as drag boards usually do, HPE §3.1 [S6]) drops every second letter in fast two-thumb typing.
- **Double-tap zoom.** The `ta` control shows no difference in headless Chromium, so this run cannot show whether `manipulation` matters for double-tap zoom. That stays a device test. **H** for headless; **M** for phones.
- **CDP note.** CDP documents that "TouchEnd and TouchCancel must not contain any touch points" [S13]. The two-thumb run sent `touchEnd` with the remaining point, and Chromium accepted it.

### 9. Sloppy taps and `touch-action` (E8)

One tap per key, sliding before lift (4 × 16 ms `touchMove` steps):

| Keyboard `touch-action` | Slide ≤10 px | Slide 20 or 40 px |
|---|---|---|
| `manipulation` (probe default) | down, up, click; 1 letter | down, **pointercancel**, no click; 1 letter |
| `auto` (`ta`) | down, up, click; 1 letter | down, **pointercancel**, no click; 1 letter |
| `pinch-zoom` (set at runtime) | down, up, click; 1 letter | down, **up**, no click; 1 letter |
| `none` (set at runtime) | down, up, click; 1 letter | down, **up**, no click; 1 letter |

- **Commit on press.** Because letters commit on `pointerdown`, every variant typed exactly one letter. A keyboard that commits on `click` or `pointerup` would have lost all three slid letters under `manipulation`.
- **Matching earlier findings.** This matches qa-automation's drag finding on a `manipulation` board [S8], and SYNTHESIS Appendix A row 8, which chose `pinch-zoom` for drag boards because it "blocks one-finger panning … and keeps zoom" [S1]. **H** (headless Chromium)
- **WebKit.** `touch-action` is listed for Safari 13+ [S6]. Real-device behaviour is untested (U6). **M**

### 10. On-screen and physical typing (test 4; E4)

- **Script.** The same 13 letters and moves were played three ways on a fresh puzzle:
  - on-screen keys with the board focused;
  - on-screen keys with nothing focused;
  - physical keys with the board focused.

  The moves were letters, Backspace, direction toggle, Next clue and arrows.
- **Result.** All three ended in the identical state (`identical: true`, `sameLetters: true`, owner and anon-first runs):

  ```
  letters CATDO...../.#.#.#.#.#/Z........./…/QEND......  cur [6,4]  dir A  entry 8A
  ```
- **Mouse.** A mouse click on an on-screen key left focus on the grid cell, and a following physical `k` typed. **H**
- **Focus off the board.** With focus on the Help button, physical letters were ignored: the state was unchanged, with `physIgnored` 1. Space and Enter therefore stay with the focused button. **H**
- **Click fallback.** In the first run, `element.click()` on a key typed nothing (`input-report-first-run.json`), because a 700 ms window suppressed it. That is the path some screen readers and switch-access users take. After the fix (consume one `click` per handled `pointerdown`, with a 1 s expiry):

  | Input | Typed | Notes |
  |---|---|---|
  | `element.click()` alone | 1 letter | `keyClickFallback` 1 |
  | A tap, then an `element.click()` 150 ms later on another key | `Q W E` | no double count |

  **H**
- **Native keyboard.** The page has 0 `input`, `textarea`, `contenteditable` or `inputmode` elements. Computed `touch-action` is `manipulation` on the keys, the keyboard and the board. **H**
- **Event streams** (E5):

  | Input | Events in the frame |
  |---|---|
  | CDP touch tap | `pointerdown(touch)`, `touchstart`, `pointerup(touch)`, `touchend`, `click(pointerType touch, detail 1)` |
  | Playwright mouse click | `pointerdown/up(mouse)`, `click`; no `mousedown` |

  Calling `preventDefault()` on `pointerdown` stops the mouse compatibility events, but it does **not** stop `click`. That is why the click-consumption step is needed. **H**

### 11. Accessibility (test 5; E4, E7)

- **axe-core 4.14.1** (tags wcag2a/2aa/21a/21aa/22aa, plus best-practice in E4) found **0 violations** in every final run:
  - 360 light/dark in compact, min, full and ABC;
  - 390 and 1240 compact;
  - 1240 dark mid-solve;
  - anon first visit after the tap tests;
  - `#r11c11-f28` owner light/dark and anon-first dark.

  The only "incomplete" result is `label-content-name-mismatch` on squares holding a single letter (axe cannot decide for one character). **H**
- **Fixes needed on the way** (`input-report-first-run.json`):
  1. `label-content-name-mismatch` (serious): a numbered square's visible "1C" was not inside its label. Fixed by rendering the clue number as `.cell[data-n]::before{content:attr(data-n)}`.
  2. `region` (best practice): the clue bar, keyboard and toolbar sat outside landmarks. Fixed by making `#app` a `<main>`; the clue list is a `<nav>`.
  3. `page-has-heading-one` in min chrome: fixed by hiding the header visually instead of with `display:none`.
- **Roles and labels.**
  - Board: `role=grid`, roving `tabindex`, cell labels naming row, column, letter and entries.
  - Keyboard: `role=group aria-label="On-screen keyboard"`; keys are `<button type=button tabindex=-1>`; labels "Backspace", "Next clue" and "Switch direction, now Across".
  - A polite live region.
- **Target size.** axe's `target-size` (WCAG 2.5.8, 24 px) passed on 154 nodes at 360 and 152 at 320. The harness's own 44 px check flagged **127 of 133** targets at 360 compact: 100 grid cells, 26 letter keys and Next. Check 37★'s "≥44 px by default" cannot be met by a crossword grid or a letter keyboard on a phone.
- **Commit on press.** WCAG 2.5.2 treats "functions that emulate a keyboard or numeric keypad key press" as essential [S7]. This is what allows commit on `pointerdown`.

### 12. The clue bar (E3)

- **Size.** It is a two-line clamp (15/19 px type, 46 px tall) between the board and the keyboard, with Previous and Next buttons.
- **Capacity.** It holds about **46 characters at 360**, 56 at 390, 34 at 320 and 56 in the 1240 column. The 120-character limit from SYNTHESIS needs 5 lines at 360 and 7 at 320.
- **Font caveat.** These counts come from Linux headless font metrics; real phone system fonts will differ by a few characters. **H** (here) / **M** (phones)
- **Look trap.** The clue bar also separates the board from the keyboard, which matters for the look-trap rule: NYT claimed "the keyboard directly beneath the grid" together with the 5×6 grid and green/yellow tiles [S10].

### 13. Harness and knowledge-base corrections

| Where | Says | Measured here |
|---|---|---|
| emulator-qa §6.2, §11.6 [S3] | Only `setTouchEmulationEnabled` works; clicks stay `mouse`; no touch events | `Input.dispatchTouchEvent` on the **page** CDP session reaches the frame as trusted touch (`pointerType: "touch"`, `touchstart`/`touchend`, then `click`), with or without touch emulation. Emulation only changes `(pointer: coarse)` and `maxTouchPoints` (E5). |
| probe-runtime correction table [S4] | Anon frame difference only "on the first load of a serve" | Per artifact and browser profile, until the banner has been visible for about 1 s (E2) |
| gap-1 R2 [S2] | Phone 10×12 cells "≈ 34 px wide"; 13×13 "≈ 26.5 px" | Height-limited with the keyboard: 26–27 px and 24–25 px at 360×640 (E7) |
| SYNTHESIS §6.2 [S1] | "maxCols: 10, maxRows: 12 // ≥32 px cells at 360 px"; "Keys are ≥32×48 px at 360 px" | 26–27 px cells; keys 29.2 visible on a 33.2 pitch (E3, E7) |

## Implications for @puzzle: recommendations and what they change

**R1. Phone lane 11×11 with at most 55 letters; zoom lane 13×13 automatic at 56–72; large lane unchanged.**
- If gap-1's `rules.maxLane` is adopted:
  - set `LANES.phone = {maxCols: 11, maxRows: 11, maxLetters: 55}`;
  - the zoom lane starts at 56 letters;
  - the builder counter reads "54 of 55 letters fit a phone grid; 72 with zoom".
- If it is not adopted, the CONFIG line becomes:

  ```js
  maxCols: 11, maxRows: 11, // 29 px cells at 360×640 with the keyboard shown (32 at 390); 13×13 automatic above 55 letters (24–25 px, pinch zoom)
  ```
- Typical phone-lane list: about 8 answers of 6–7 letters, or 11 answers of 5 letters.
- **[D] option:** a 60-letter budget on 11×11 keeps 97% of 56–60-letter lists at 29 px; the other 3% fall back to 13×13 at a cost of about one extra build.
- **Alternatives, if the 29 px trade is rejected:**
  - 10×10 (32 px cells, about 45 letters);
  - keep 10×12 with 60 letters and accept 26–27 px cells.

*(Changes SYNTHESIS §6.2 CONFIG `rules.maxCols/maxRows` and its comment, or gap-1 R2's lane table: phone box, budget, and the cell-size column (34 → 29, 26.5 → 24–25). Also the §6.2 Content format: the longest answer allowed is the top lane's side, which is 13 with the default zoom lane; gap-1 R2 says 12, so check it. Answers gap-1 open question 2 and the measurement gap-1's DoD 7 asked for.)*

**R2. Cell floors: preferred 28 px, hard 24 px, cap 44 px; dense controls are exempt from the 44 px rule.**
- `fit()` picks the cell as min(width-limited, height-limited, 44).
- Order of attempts:
  1. each chrome mode at the preferred floor;
  2. each chrome mode at 24 px;
  3. min chrome with a scrolling, pinch-zoomable stage.

*(Changes §7 check 37★ to: "Targets are ≥44 px by default and never below 24 px. **Dense letter controls — crossword cells and on-screen keyboard keys — may be smaller: cells ≥28 px where the frame allows and never below 24 px; letter keys ≥29 px visible on a ≥33 px pitch at 360 px (≥25/29 at 320).** Boards wider than 7 columns at 360 px keep pinch zoom on." Test: computed cell and key sizes + axe `target-size`. Also changes the §6.2 Accessibility notes bullet "Keys are ≥32×48 px at 360 px" (see R4).)*

**R3. Collapse order, re-run on every resize.**

| Mode | What is shown | Rule |
|---|---|---|
| full | title, subtitle, toolbar, status line | richest mode that meets the floor |
| compact | one 44 px header (title, Help, Menu); toolbar actions in a Menu sheet; status in a visually hidden live region | used when full does not fit |
| min | h1 visually hidden; Menu takes the clue bar's previous-clue slot (previous clue via Shift+Enter or the clue sheet) | used when compact does not fit |
| fallback | min chrome plus a scrolling stage with pinch zoom | only when even min fails at 24 px |

- **The clue list** never takes board height on phones. It shows in the right column at a container width of 900 px or more, and otherwise opens as a sheet from the clue bar or the Menu.
- **Thresholds for 11×11 at 29 px** (frame height needed): full ≥677 px, compact ≥590 px, min ≥540 px. The measured frames therefore get compact (592), min (551) and full (796/755).
- **Title.** On phones the viewer's own header already shows the artifact title (visible in every phone screenshot). That keeps a "modest title" [S5] on screen in min chrome. **M** (design reading)

*(Changes: a new core change request **C8** in §4.3: "`shell` density modes `full|compact|min` chosen by a fit function on every `resize`; stage `min-height` comes from the fit, not from 18rem; the toolbar can move into a Menu sheet." Adds a "Layout" bullet to §6.2. Changes the test for check 35★ and DoD 7 (R7).)*

**R4. Keyboard geometry.**
- Three rows at a 48 px pitch (44 px keys plus 4 px gaps), 144 px in total, inside the 16 px gutters.
- Ten units per row.
- QWERTY: `Q–P / A–L + Next / ⇄ + Z–M + ⌫`.
- ABC: `A–J / K–S + Next / ⇄ + T–Z + ⌫`.
- ⇄ and ⌫ are 1.5 units.
- A touch anywhere in the keyboard maps to the nearest key.
- No green or yellow key states. The clue bar stays between the board and the keyboard (look trap, check 12).
- In the wide layout the keyboard stays visible in the right column; it costs no board height.

*(Changes the §6.2 Accessibility notes to: "Keys are 29×44 px visible on a 33×48 px hit pitch at 360 px (25/29 at 320, 32/36 at 390), with every point of the keyboard mapped to its nearest key".)*

**R5. Input rules for letter-entry templates** (all verified in E4, E5, E7, E8).
1. One `pointerdown` listener on the keyboard, with `{capture: true}`. Ignore `button > 0`. **Do not filter on `isPrimary`.**
2. Commit on press (WCAG 2.5.2 keypad exception [S7]).
3. Call `preventDefault()` on `pointerdown`, so focus never moves to a key and the mouse compatibility events are suppressed.
4. Keep a `click` handler that consumes one click per handled press (counter with a 1 s expiry). Otherwise the click acts: this is the screen-reader, switch and `element.click()` path.
5. Keys are `<button type=button tabindex=-1>`.
6. One `act()` dispatcher shared by the on-screen and physical paths.
7. Physical `keydown` is handled on the grid element only.
8. No `input`, `textarea`, `contenteditable` or `inputmode` anywhere.
9. `touch-action: pinch-zoom` on the keyboard strip (removes slide cancels in Chromium and keeps pinch zoom); `manipulation` on other buttons.

*(Changes §7 check 38★, adding a keyboard clause: "On-screen keyboards: one capture `pointerdown` listener, commit on press, no `isPrimary` filter. Test: 20 paced taps, 20 burst taps and 20 two-thumb taps give 20 letters each with zero `pointercancel`, and a 20 px slide types exactly one letter". Adds the test recipe to check 39: CDP `Input.dispatchTouchEvent` on the page session, with editable-element count = 0. Adds to check 40: paced, burst and two-thumb runs at 592 and 551.)*

**R6. Clue bar: two lines, about 46 characters at 360.**
- Longer clues end in an ellipsis; tapping the bar opens the full clue in the clue sheet.
- The 120-character clue limit stays.
- The builder shows a soft note above 46 characters ("may be shortened on phones; tap shows all"). **[D]**

*(Changes the §6.2 Content format, clue bullet.)*

**R7. QA recipe changes.**
- Measure QB1 (check 35★, DoD 7) at **both** frames: 592 and the anon first-visit 551, at least 1 s after ready. Record `__qa.resizes`, so a layout that fits only at load is caught.
- Exempt cells and keys tagged `data-pz-dense` from the harness's 44 px check, and assert axe `target-size` plus the R2 numbers instead.
- Use page-level CDP `Input.dispatchTouchEvent` for touch tests.

*(Changes SYNTHESIS §6.2 DoD 6:
- add the two-thumb run;
- add the AT-click run;
- add "physical letters with focus off the grid are ignored";
- add "on-screen typing with nothing focused gives the same state".

Changes DoD 7 to: "QB1 at 360×640 in the 592 and 551 frames and 390×844 in the 796 and 755 frames: board, clue bar and keyboard fit with no scroll; 320×568 may scroll the stage at 24 px". Also corrects emulator-qa §6.2/§11.6 and the probe-runtime correction table (§13).)*

**R8. Unchanged.** Check 33★ (axe 0 violations) is met as written. R11 and U6 stay open, because iOS focus, native-keyboard suppression in WebKit, VoiceOver and TalkBack are device tests.

## Open questions

1. **WebKit and iOS** (R11, U6). Three things are untested on a device:
   - whether focusing a `role=gridcell` div ever raises the native keyboard;
   - whether `touch-action: pinch-zoom` on the keyboard strip behaves as in Chromium;
   - whether fast repeated taps on one key ("LL", "SS") can trigger double-tap zoom under each `touch-action` value.

   Headless Chromium showed no difference between `manipulation` and `auto`, so it cannot answer the last one.
2. **Screen readers.** Activating `tabindex=-1` key buttons with VoiceOver and TalkBack is untested. Only the `element.click()` path was verified.
3. **Production chrome.** Open points:
   - the banner's production wording and height (two wordings exist in the bundle);
   - whether view-only stays bannerless;
   - the unexplained 18 px between the owner (520) and anon-later (502) frames at 320×568.
4. **Landscape phones.** Not measured. A frame about 312 px tall (640×360 minus the viewer header) cannot stack the board, clue bar and keyboard. It probably needs the keyboard beside the board.
5. **Fonts.** Clue-bar character counts and header heights use Linux headless font metrics. Re-measure on iOS and Android system fonts.
6. **Player preference.** 11×11 at 29 px vs 10×12 at 26–27 px, and a 55- vs 60-letter phone budget, are not measured with players (G7).

## Sources

- [S1] SYNTHESIS — `/home/user/puzzle/research/SYNTHESIS.md` — §4.3 core requests; §6.2 CONFIG comment, Content format, Accessibility notes, DoD 6–7; §7 checks 12, 33★, 35★–40; §8 R11; §9 U6; Appendix A row 8 (`pinch-zoom` on drag boards) — read: full (those sections)
- [S2] gap-1 report and builder — `research/synthesis/gap-1.md` §2.3, §3 R2/R3, open question 2; `research/synthesis/gap-1/crossing-layout.js` `buildCrossword` (lane fallback) — read: full sections; code read and executed (E6)
- [S3] Emulator QA — `research/platform/emulator-qa.md` §1 rules, §3 harness, §4, §6.2, §11.6 — read: relevant sections
- [S4] Probe runtime — `research/platform/probe-runtime.md` line 156 (banner about 41 px) and the correction table (line 436) — read: relevant parts
- [S5] Capabilities and rules §1.12 — `research/platform/capabilities-and-rules.md` — design quotes: "a side gutter of at least 16px", "board, score and touch controls fit one phone screen", "under a modest title", "44px targets" — read: full section
- [S6] HTML5 puzzle engineering — `research/engineering/html5-puzzle-engineering.md` §2.2 (328 px board), §3.1 (implicit capture, `isPrimary`), the line on `touch-action: manipulation` removing double-tap zoom and the click delay (its [S22]), and the support table (`touch-action` Safari 13+, `manipulation` iOS 9.3) — read: relevant sections
- [S7] Accessibility — `research/engineering/accessibility.md` — WCAG 2.5.2 keypad emulation "considered essential" (its [S1]), 2.5.8 24 px (its [S3]), roving tabindex — read: relevant sections
- [S8] QA automation — `research/engineering/qa-automation.md` (TL;DR line 21, lines 263–266) — CDP drag on a `manipulation` board gives `pointercancel` — read: relevant parts
- [S9] Best-in-class web puzzles — `research/product/best-in-class-web-puzzles.md` — QB1, QB2, QB14, QB19 — read: quality-bar table
- [S10] Word puzzles — `research/algorithms/word-puzzles.md` lines 34 and 390 — NYT DMCA claim including "the keyboard directly beneath the grid" — read: relevant parts
- [S11] Core shell — `core/src/shell.js` — `.pz-stage{min-height:18rem}`, shell padding and gaps, 44 px buttons, footer lines — read: CSS block (static, not run)
- [S12] Viewer shell bundle — `/opt/frame-emulator/cache/shell/from-fad1c211dce9b5a8/faf5880affd755240d36d803a9680aae89fdb254/frame-shell-chrome.js` — banner logic: `frame:creator-terms`, 1,000 ms visibility tick, `mayWrite` gate, both banner wordings — read: relevant functions
- [S13] Chrome DevTools Protocol, `Input.dispatchTouchEvent` doc comments as shipped in playwright-core 1.63.0 — `probes/qa-harness/node_modules/playwright-core/types/protocol.d.ts` lines 9399–9406 — "TouchEnd and TouchCancel must not contain any touch points"; "One event per any changed point" — read: full (Input domain entry)
- [S14] axe-core 4.14.1 — `probes/qa-harness/node_modules/axe-core/axe.min.js` — rules `target-size`, `label-content-name-mismatch`, `region`, `page-has-heading-one` — read: rule metadata; executed (E4, E7)
- **Not reachable:** www.w3.org (WCAG 2.2 Understanding 2.5.2 and 2.5.8), developer.mozilla.org (`touch-action`) and chromedevtools.github.io returned ENOTFOUND from this session. These hosts would need to be allowed in the environment's network settings to re-read them. Claims about them are carried through [S6], [S7] and [S13], which read them or ship their text.

## Experiment log

All runs: frame emulator `4eeb1880802e`, shell `faf5880affd7`, HeadlessChrome 158.0.8127.88, ports 5921/5922. Every script was run as `tee <record> <<'EOF' | node -` (heredoc; saved copy = record), except the one E8 run noted. Folder: `research/synthesis/gap-3/`.

- **E1** `smoke.js` (look-YAnFqV) → `results/smoke.log`. Frame boxes and inner sizes per tier and window; banner present or absent; the plain hash `#r10c8-abc-compact` reaches the frame.
- **E2** `banner-check.js` → `results/banner-check.log`. Five anon and five view-only loads at 360×640, with 300 and 2,500 ms dwell; frame height at ready and after the dwell; `frame:creator-terms`.
- **E3** `matrix.js` (look-z4nwZ7) → `results/matrix-report.json`. 18 contexts; `__kb.measure()` (part heights, max rows × cols per floor and chrome, key geometry cases, clue-bar capacity); 44 px target check; shot `shots/kb-anonFirst-light-360x640-synthDefault-r12c10-full.png`. This ran on the probe before the auto-chrome and landmark fixes; the geometry is unchanged by them.
- **E4** `input.js`, two runs:
  - first run (look-NiBctr) → `results/input-report-first-run.json`, which shows the swallowed AT click and the three axe findings;
  - fixed probe (look-Ndtwa9) → `results/input-report.json`: paced, burst and two-thumb taps; `po` and `ta` controls; gap taps; equivalence; focus; AT click; editable count; axe (7 runs).

  One out-of-memory kill was reported during the first run after its output was complete; later runs used fewer axe passes.
- **E5** `pointertype.js` → `results/pointertype.log`. Event stream for one CDP tap and one Playwright click, with and without touch emulation.
- **E6** `capacity.js` (plain Node; reuses gap-1 read-only):
  - `BOXES=10x10,10x11,10x12` → `capacity-10x10_10x11_10x12.{log,json}`;
  - `BOXES=11x11,10x12` → `capacity-11x11.log`, `capacity-11x11_10x12.json`.

  n ∈ {8, 10, 12} × nat48/uni38 × 200 lists; 0 validator failures.
- **E7** `final.js` (look-5O8cWe) → `results/final-report.json`. `#r11c11-f28` in 24 contexts (owner, anon first and anon later × 360/390/1240/320 × light/dark), plus four alternative boards; anon-first taps after the live resize; axe (3 runs). Shots:
  - `shots/kbfinal-anonFirst-light-360x640.png`;
  - `shots/kbfinal-owner-dark-360x640.png`;
  - `shots/kbfinal-anonFirst-dark-320x568.png`;
  - `shots/kbfinal-owner-light-390x844.png`;
  - `shots/kbfinal-owner-light-1240x800.png`.
- **E8** `sloppy.js` (`manipulation` and `ta`), `sloppy-none.js` and `sloppy-pinch.js` → `results/sloppy.log`. Owner 360×640, `#r11c11-f28`, slides of 4/10/20/40 px. `sloppy-pinch.js` is a `sed` copy of `sloppy-none.js`; it was piped to Node from its saved file, not from a heredoc.
