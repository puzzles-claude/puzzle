# Jury: brand and first impression

**Judge:** brand and first-impression lens (a senior product and brand designer, and a visitor scrolling Explore).
**Date:** 2026-12-10.
**Blind:** I read nothing else under `jury/`; this file and the `brand-*.png` sheets are mine.
**Read in full:** all three `DESIGN.md` files.
**Skimmed:** the bar documents: `global-exemplars.md` (TL;DR, §2, §4–6), the TL;DRs and thumbnail notes of `sheet-city.md`, `deep-time.md` and `brightloom.md`, `SYNTHESIS.md` §7, and `narrative-puzzles.md` §4 and §7.5.

## Verdict in one line

**Winner: A "Folio" (113/150 weighted). Runner-up: B "Case & Inlay" (102). Third: C "Light as material" (97).**
- No tie.
- A wins on the four double-weighted brand criteria where the gap is real: range, longevity, distinctiveness and the real gallery card.
- B wins on feel and accessibility.
- C wins the single most spectacular moment (its dark-mode dawn), but its look is the least ownable and it costs the most.

---

## What I looked at

**Designer screenshots viewed with the Read tool: 40 in all.**
- **A (14):** `lantern-light-390--1-first`, `lantern-dark-390--1-first`, `-2-play`, `-3-contents`, `-5-impression`, `-6-colophon`, `-7-solved`, `tide-light-390--2-play`, `tide-dark-390--1-first`, `tide-light-390--4-settings`, `lantern-light-1240--1-first`, `--2-play`, `lantern-dark-1240--6-colophon`, `tide-light-1240--7-solved`.
- **B (13):** `B-light-390-1-intro`, `B-dark-390-1-intro`, `-2-play`, `B-dark-390-2-play`, `-3-menu`, `-8-help`, `-15-solve-mid`, `-4-win-glaze`, `-5-seed-play`, `B-dark-390-7-win-seed`, `B-light-1240-1-intro`, `-2-play`, `B-dark-1240-11-solved`, `B-light-1240-7-win-seed`.
- **C (13):** `lantern-390-light-1-first-screen`, `lantern-390-dark-1-first-screen`, `-2-play` (light and dark), `-4-dawn`, `-5-win`, `lantern-390-dark-6-day`, `-3-dialog-menu`, `-3-dialog-help`, `-3-dialog-stats`, `fern-390-dark-2-play`, `fern-1240-light-2-play`, `lantern-1240-dark-5-win`, `lantern-1240-light-1-first-screen`, `local-thumbnail-at-card-size-and-crops`, `local-conflict-states-4-worlds`.

**My own renders.** Playwright, `file://`, fonts loaded from Google Fonts, `colorScheme` emulated, and `data-theme` set on `<html>` both at init and after load.
- Each showcase at 390×844 (touch) and 1240×800, in light and dark. Each was shot on its first screen, then again after Begin plus the same 4 taps (cells 0, 4, 9, 10).
- Each first frame again at 1200×630, light and dark, with the showcase scaffolding hidden.
- Cell size measured from the DOM at 390 and 360 px.
- Each `thumbnail.png` at 380 px, as a 1:1 crop (300 and 200 px), at 180 px, and in greyscale.

### Contact sheets

| Sheet | Copy in `jury/` | Scratch original |
|---|---|---|
| Designed thumbnails at card size, 1:1 crops, 180 px and greyscale | `/home/user/puzzle/research/design-system/jury/brand-gallery-thumbnails.png` | `/tmp/claude-0/s/745098434361/scratchpad/jury-brand/sheet-gallery.png` |
| **The real gallery card:** the start position at 1200×630, as a 380 px grid, light and dark | `/home/user/puzzle/research/design-system/jury/brand-start-position-cards.png` | `/tmp/claude-0/s/745098434361/scratchpad/jury-brand/sheet-explore-grid.png` (with 1:1 crops: `/tmp/claude-0/s/745098434361/scratchpad/jury-brand/sheet-start-thumb.png`) |
| Phone first screen, 390×844, light and dark | `/home/user/puzzle/research/design-system/jury/brand-phone-first.png` | `/tmp/claude-0/s/745098434361/scratchpad/jury-brand/sheet-phone-first.png` |
| Phone in play, light and dark, plus greyscale | — | `/tmp/claude-0/s/745098434361/scratchpad/jury-brand/sheet-phone-play.png` |
| Desktop 1240×800, first screen and play, light and dark | — | `/tmp/claude-0/s/745098434361/scratchpad/jury-brand/sheet-desktop.png` |

The scripts are `render.js`, `render2.js`, `sheets.js`, `mk3.js` and `measure.js`, all in `/tmp/claude-0/s/745098434361/scratchpad/jury-brand/`.

**Fairness note.** My phone and desktop renders still show B's "Showcase inlay" bar and C's desktop world switch. I judged as if they were absent, and hid them in the 1200×630 renders.

### A finding that changes how thumbnails must be judged

Under SYNTHESIS check ★1 no page may ship a `thumb.png`, and under ★64 **the start position is the gallery thumbnail**. So none of the three designed `thumbnail.png` files can ship.

I therefore scored criterion 2 two-thirds on the real start position (`brand-start-position-cards.png`) and one-third on the designed card (`brand-gallery-thumbnails.png`). The real cards reorder the field:
- **A** keeps its identity. It has the biggest legible title on the card (a book spread), and the plate already carries colour before any move.
- **B** loses its colour. The light start frame is a grey slab around an empty white grid with a small title.
- **C** at light level 0.06 is a dark slab on pale grey in light mode, a generic hero layout. Its 1:1 crop cuts the title ("rn Count").

---

## Scores

Weights: criteria 1, 2, 3, 4 and 10 count double. The weighted maximum is 150.

| # | Criterion | Wt | A Folio | B Case & Inlay | C Light |
|---|---|---|---|---|---|
| 1 | First impression, phone, 3 s | ×2 | **8** | 7 | 7 |
| 2 | Gallery thumbnail pull | ×2 | **7** | 6 | **7** |
| 3 | Distinctiveness, ownability | ×2 | **7** | 6 | 6 |
| 4 | Range across 50+ games | ×2 | **8** | 6 | 6 |
| 5 | Puzzle-first clarity | ×1 | 7 | **8** | **8** |
| 6 | Feel (input, solve, motion) | ×1 | 6 | **9** | 8 |
| 7 | Story hosting | ×1 | **9** | 6 | 7 |
| 8 | Accessibility | ×1 | 8 | **9** | 7 |
| 9 | Engineering cost, remix safety | ×1 | 7 | **8** | 5 |
| 10 | Longevity (the 30th game) | ×2 | **8** | 6 | 5 |
| | **Raw total (of 100)** | | **75** | 71 | 66 |
| | **Weighted total (of 150)** | | **113** | 102 | 97 |

---

## Evidence, one line per score

### 1. First impression on a phone
- **A 8.** `lantern-light-390--1-first.png`: a composed title page.
  - "Shade *count*" at 54 px with the italic last word, a 25-word standfirst, a plate with a ribbon, and one ink button. You know it is a made thing in a second.
  - It is quieter than "wow": the plate and its margins leave the board as the second-largest object.
  - Dark (`lantern-dark-390--1-first.png`) is equally composed.
- **B 7.** `B-light-390-1-intro.png`: a friendly, legible slab with a big board and a black key, but it reads as a well-made app.
  - The empty Glazework inlay is all white, so the first screen has almost no colour.
  - Dark (`B-dark-390-1-intro.png`) is a navy grid on black, and dim.
- **C 7.** Dark (`lantern-390-dark-1-first-screen.png`) is the most cinematic first screen of the three: shafts, motes and a glowing plate (9 on its own).
  - Light (`lantern-390-light-1-first-screen.png` and my `c-390-light-2-play.png`) is pale grey-blue with about 220 px of empty sky above the board at 844 px tall (measured: grid top at y 328), so it scores about 5–6.

### 2. Gallery thumbnail pull
- **A 7.**
  - **Real card:** the most legible and recognisable start frame (`brand-start-position-cards.png`).
  - **Designed card:** the title is 37 px at card size, but the 1:1 crop shows broken word fragments ("de … co") around the plate (`brand-gallery-thumbnails.png`). That reads as a mistake in a square tile.
- **B 6.**
  - **Designed card:** the best of the three: bold cobalt, a mid-press tile, two props promising range and a souvenir, and it is crop-safe.
  - **Real start frame:** colourless in light, dim in dark (`brand-start-position-cards.png`).
- **C 7.**
  - **Designed card:** cinematic and crop-safe (`local-thumbnail-at-card-size-and-crops.png`). But its rule "always the world at mid-dawn, dark" cannot ship as an image.
  - **Real start frame:** the dark version keeps the atmosphere; the light version is a stock two-column hero. The 1:1 crop cuts the title.

### 3. Distinctiveness and ownability
- **A 7.** The whole system is one ownable idea: a small press. It has plates, a platemark, a ribbon, a Contents page, a colophon, a blind stamp and a pencilled edition line (`lantern-light-390--3-contents.png`, `-6-colophon.png`).
  - **Risk:** near-neutral off-white paper `#F3F2EE`, a serif voice and an orange ribbon sit close to the ivory-and-serif look of Claude's own interface. Explore lives inside that interface. They are also close to the common AI default of a serif on cream (P31). This is my judgement (L), but a visitor could read @puzzle as an Anthropic page or a stock template.
- **B 6.** "Every game is an inlay seated in the same case" is ownable as a concept. On screen, though:
  - the skirted keys that sink on press are the widely known chunky-3D-button pattern (`B-light-390-2-play.png`);
  - the Seedling "print" (a 5-wide grid of green, pale-green and empty squares, `B-dark-390-7-win-seed.png`) evokes the most famous word-game share grid;
  - the grey slab reads as generic device UI.
- **C 6.** Light-as-progress (`--lx`) is the most original *mechanic* of the three. The *surface* is the least ownable:
  - navy plus amber glow is literally on the P31 machine-default list;
  - add a glass dock pill, iOS-style sheets, Fraunces on a gradient and fireflies (`lantern-1240-dark-5-win.png`).
  - With the light mechanic switched off, it could be any premium dark template.

### 4. Range (50+ games)
- **A 8.** Every genre on the slate has a native book form:
  - a crossword is a printed grid with an Across/Down list on the recto;
  - word search is a puzzle page;
  - Marrowby's logbook is a ledger page;
  - a picture or sliding puzzle is literally a plate;
  - a ten-minute hunt is a folio with a Contents page.
  - Worlds keep full colour and material inside the plate: Lantern night and Tidepool are opposites in `tide-light-390--2-play.png`.
  - **Cost:** the square-led plate fights non-square layouts (see weakness 3).
- **B 6.** It is excellent for physical genres (sliding, tiles, mines, keyboard word games) and limited for story. Every game is the same grey gadget, and the case is square-well-led and compact on the phone (`B-light-390-5-seed-play.png`).
- **C 6.** Every game must end in dawn, and the room may only light for progress (DESIGN §9).
  - That forces one emotional arc onto mysteries, crosswords, hunts and humour alike.
  - In a crossword, "letters right" would leak answer-checking (check 45), so every game needs a progress measure that is safe to show.

### 5. Puzzle-first clarity
- **A 7.** The chrome is three words and an italic status note (`lantern-light-390--2-play.png`).
  - But the platemark, print padding and caption strip shrink the board: **cells are 53 px at 390 and 47 px at 360 (A), against 60/54 (B) and 64/58 (C)** (`measure.js`). This matters for dense grids.
- **B 8.** The largest high-contrast board, a clear readout window and five controls. The case-within-a-case frame adds visual weight (`B-light-390-2-play.png`).
- **C 8.** The largest board (92% of the width at 390) and a three-control dock. Status lives in the horizon and the pill. The atmosphere sits behind, not over, the board (`lantern-390-dark-2-play.png`).

### 6. Feel
- **A 6.** The chrome press is 1 px (§3.5 `--d-tick`), under C11's ≥2 px.
  - The solve (impression, blind stamp, pencil line, colophon at 950 ms) is lovely in intent.
  - But the stamp is barely visible in a still (`lantern-light-390--6-colophon.png`: a faint ring at the plate's corner), and the impression frame shows a half-written pencil line (`-5-impression.png`).
- **B 9.** The best hands-on feel:
  - keys sink 3 px in 50 ms and spring back (ζ .6);
  - tiles press and spring;
  - the solve runs hold, seat, glint, ripple, then the ticket at 630 ms with figures that count up, about 1.2 s in all (`B-light-390-15-solve-mid.png`).
  - It meets C11, C14 and C15.
- **C 8.** Dawn is the biggest emotional beat of the three (`lantern-390-dark-6-day.png`). But:
  - the card arrives at 1,210 ms (C15 asks for 600–900);
  - the sequence runs about 2.5–3.1 s (C16 asks for at most 1.5 s; check 42 for about 2 s);
  - the press is only scale .96.

### 7. Story hosting (story card, hook, chapter end, journal, skip story)
- **A 9.**
  - **Hook:** the standfirst slot.
  - **Story card:** a slip with a drop cap in Newsreader 17/1.5, the best reading face here (`lantern-light-1240--1-first.png`).
  - **Chapter end:** the colophon, which DESIGN §4 says holds the solve beat.
  - **Journal:** a Contents line.
  - **Skip story:** an underlined word.
  - Marrowby's `~~last~~` becomes a real pencil strike.
- **B 6.**
  - **Hook:** a 12-word plate line.
  - **Chapter end:** the ticket, a perfect claim-ticket metaphor for Marrowby.
  - **Story card:** cards are drawers that cover about 60% of the board on the phone (`B-light-390-4-win-glaze.png`).
  - **Reading:** prose is in UI sans inside a gadget, so it is functional, not literary.
- **C 7.** Night to dawn is exactly the shape of Marrowby's ending (§7.5).
  - Sheets read well (`lantern-390-light-3-dialog-help.png`).
  - But every story shares the same arc, and story beats cannot change the light except through progress.

### 8. Accessibility
- **A 8.**
  - 63 contrast pairs checked; chrome uses no hue; errors are typographic; 0 targets under 44 px in the viewer.
  - Reduced motion is designed (`lantern-light-390--5-reduced-motion-at-950ms.png`), and there is a high-contrast mode (`tide-light-390--4-settings.png`).
  - The grey-scale play state separates its states (`sheet-phone-play.png`).
  - Minus: status and toasts are set in italic serif, which is harder for some readers.
- **B 9.** The most rigorous:
  - 288 token pairs plus a rendered-text scan of 8 states, 0 issues;
  - triple-coded states (motif, ring, dashed edge, badge);
  - 0 targets under 44 px;
  - reduced motion measured (`B-light-390-16-reduced-win`);
  - a keyboard pass.
  - It openly accepts a 1.25:1 dark key skirt.
- **C 7.**
  - 168 pairs plus sky-text sampling; conflicts triple-coded (`local-conflict-states-4-worlds.png`).
  - But 13 CSS loops (motes, shafts, flame) run forever by default. They pause only when the tab is hidden or under Reduce, not after 30 s idle (W07, C26).
  - The dock is icon-only on phones.

### 9. Engineering cost and remix safety
- **A 7.** 271.1 KiB.
  - The shell is about 42 KB CSS plus 36 KB game layer, with two worlds.
  - The world contract is tight (`--w-*` plus `.print` scope).
  - **Remix risk:** the `data-folio` grid-area choreography and the FLIPs (title into running head, plate into the room above the colophon) are fragile for a later Claude adding, say, a logbook panel.
- **B 8.** 269.5 KiB.
  - Clean token families (`--c/--e/--m/--w`); springs pre-sampled into `linear()`; one `@keyframes`.
  - A clear MAY / MAY NOT list for worlds, with a contrast acceptance script.
  - The simplest mental model for a remixing Claude.
- **C 5.** **294.8 KiB, 5 KiB under the 300 KiB fail line (check 58)** with only the demo game.
  - 62 KB CSS and 17 `@keyframes`; the shell is about 25 KB heavier than A or B.
  - A Marrowby-sized game part (about 70 KB, §7.5) would not fit without cuts.
  - Light is coupled to progress, so every game must compute a safe `--lx`.

### 10. Longevity
- **A 8.** Books do not date, and the plate gives each game a new world while the page stays still.
  - The ceremony is short and skippable, so the 100th stamp does not grate.
  - Risk: tasteful sameness.
- **B 6.** The same grey case on every game becomes wallpaper by game 30.
  - Skeuomorphic key styles run in trend cycles.
  - The ticket and its print are a good repeatable souvenir.
- **C 5.** The 2.5 s dawn on the 100th daily is a rerun, and the navy and amber glow is the 2025–26 look that will date first.
  - The light-mode "shell" world (bare graphite) is already bland.

---

## Three games imagined in each language

### Marrowby Lost Property (story cards, logbook)

**A.** A natural home.
- **Title page:** "Marrowby Lost *Property*" with the hook as the standfirst.
- **Verso:** the plate is the lamp-lit hook wall at night, with a signal-red ribbon.
- **Recto:** the logbook is a ledger page. Lines l1–l8 are numbered in small caps, Marsh's "06:05" is in tabular figures, and `last` gets a graphite strike.
- **Beats:** slips laid on the page.
- **Journal:** "Story so far" in Contents.
- **Dawn:** the night edition turns into the day edition, and the blind stamp reads MARROWBY HALT · LOST PROPERTY.
- **Phone:** the plate and three log lines must share 640 px, so it needs the compact plate (weakness 3).

**B.**
- **Case:** becomes a counter, with an inlay of hooks and item chips.
- **Readout:** "2 of 5 home".
- **Win:** a claim ticket. It is charming, and "Ticket E" rhymes with the ticket.
- **Logbook:** has nowhere native to live on a phone. It must go into a drawer that covers the board, or push the keybed off screen.
- **Mood:** a night shift inside a porcelain-grey gadget; the mood stops at the inlay edge.

**C.**
- **Room:** the station at night, with each owner home raising the light.
- **Dawn:** the first train passes as the sun rises, the brief's own ending.
- **Logbook:** a sheet over the sky.
- **Verdict:** the single most moving version of this one game, but it spends C's only trick on it.

### Crossword from your own words

**A.**
- **Board:** the plate is the printed grid.
- **Clues:** the clue bar is an italic serif line; on desktop, the recto holds the Across/Down list, as on a printed page.
- **Gap:** there is no key component yet. "Words not icons" does not cover a 26-key keyboard.

**B.**
- **Keyboard:** keys with travel are the best on-screen keyboard here.
- **Clue bar:** the dark readout becomes the clue bar.
- **Cost:** case, well and inlay padding (about 58 px) shrink the cells of a 13×13 grid at 360 px.

**C.**
- **Light:** it must track "cells filled", never "letters right", or it becomes auto-check (check 45).
- **Dawn:** dawn over a crossword feels arbitrary.
- **Layout:** the dock and horizon compete with the keyboard for height.

### Sliding-block puzzle

**A.**
- **Board:** a framed print cut into tiles; springs are allowed inside the plate.
- **Solve:** the picture becomes whole, then stamp and pencil: "Solved in 41 moves".
- **Verdict:** beautiful, but it needs B-grade press physics (graft 1).

**B.** The best fit: tiles in a well, press, spring, and a seat thump.

**C.** Light rises as tiles go home, which is safe because tile positions are visible. Glow on moving tiles adds paint cost.

---

## Winner and runner-up (120 words)

**Winner: A, Folio.**
- It is the only direction whose house style is a publishing idea, not a surface: title page, plate, contents, colophon, stamp.
- That idea stretches across the whole slate. A crossword, a logbook, a picture plate and a hunt's contents page are all native to a book, while each world keeps full colour inside its plate.
- Its real gallery card, the start position, is the most legible and recognisable of the three.
- Its restraint will still feel considered on the 30th game.

**Runner-up: B, Case & Inlay.**
- It has the best hands-on feel, the most rigorous accessibility and the best designed thumbnail.
- But it puts a grey gadget frame around every game, its start frames are colourless, and it hosts story weakly.

**What would flip A and B:** a phone playtest where viewers rate B's start frame and feel well above A's. That would be likely only if A's stamp and press stay as faint as they are now (weakness 1).

## Deal-breakers

- **A:** none. The resemblance to Claude's own ivory-and-serif look must be tested with a "name that brand" panel before launch (weakness 2).
- **B:** none. Its colourless light start frame is a real gallery handicap, but worlds can fix it with coloured grounds.
- **C:** one conditional deal-breaker, plus three ship-blocking misses that can be fixed.
  - **Conditional deal-breaker:**
    - **Budget:** at 294.8 KiB with only a demo game, C's shell cannot host a story game under the 300 KiB page cap (check ★58) without a cut of about 25 KB.
  - **Fixable misses:**
    - **Look:** its flagship look is the P31 "navy + amber" machine default (C24 must).
    - **Timing:** the solve runs over budget (card at 1.21 s; C15 and C16).
    - **Idle cost:** the ambient loops never stop when idle (C26).

## Five grafts into A, from the non-winners

1. **B's press physics, inside A's rules.**
   - Raise A's chrome press from 1 to 2–3 px (C11), on `pointerdown` in 50 ms.
   - Give world tiles B's spring release (ζ .6, sampled into `linear()`). Springs stay inside the plate, as A already allows.
   - Make the colophon figures count up in 420 ms (C14).
2. **B's keycap, as A's "type case".** A key component for word games: Hanken Grotesk on paper keys with a hairline skirt that collapses on press. It is the missing piece for the crossword, word search and hunt answers.
3. **C's light-as-progress, as a world verb.** A world may expose `--w-light` from 0 to 1, driven by progress the player can already see. It warms only the print, never the page. Marrowby's dawn and Lantern night's glow then come for free, and the page stays paper.
4. **C's share-card SVG, as a "proof print".**
   - In the colophon, a small SVG proof: the plate's palette, the progress curve drawn as a pencil line, and the title in Newsreader.
   - It is the shareable souvenir A lacks; today A's share is a text specimen only.
   - It must use ink tints or `○ ◐ ●`, never a green-square grid.
5. **B's seat ring, to make A's solve legible.** At the impression, draw a 1 px ring in the world's ribbon colour 4 px outside the platemark, as B's bezel does. Then the solve reads in a 380 px still and in a screenshot. Add B's rendered-text contrast scan as every world's acceptance gate.

## The winner's three biggest weaknesses, and fixes

1. **The ceremony is too quiet to impress.**
   - **Problem:**
     - The blind stamp is almost invisible (`lantern-light-390--6-colophon.png`).
     - The press is 1 px.
     - The card arrives at 950 ms, outside C15's 600–900 ms window.
   - **Fix:**
     - grafts 1, 3 and 5;
     - give the stamp a deboss with an edge of at least 3:1, and allow an optional foil in the world's ribbon colour;
     - bring the colophon to about 800 ms;
     - add a "readable in a still at 380 px" test for the solved state.
2. **Brand proximity: it may read as Claude's own house look, or as the AI default.**
   - **Problem:** paper `#F3F2EE`, a serif voice and an orange ribbon, inside an interface that uses ivory and a serif.
   - **Fix:**
     - move the paper to an ownable stock: a cooler "proof grey" with a faint blue cast, or a slightly darker uncoated grey;
     - keep the italic-last-word signature;
     - make the platemark plus the @puzzle blind-stamp seal the brand mark;
     - ban clay or orange ribbons in house thumbnails;
     - run the "name that brand" test (C33 method) with Claude and Anthropic on the answer list.
3. **The square-led plate costs board size and fights non-square games.**
   - **Problem:** cells are 53 px at 390 and 47 px at 360, against 60–64 px in B and C (`measure.js`). Crosswords, word searches, logbooks with hooks and keyboards need height and width that the platemark and caption strip consume.
   - **Fix:** a compact plate variant, triggered by `cols > 7`, a keyboard or a story panel:
     - the platemark collapses to 2 px;
     - the caption folds into the running head;
     - the plate takes an aspect token (it need not be square);
     - the keyboard sits under it as the type case (graft 2).
     - On desktop, the recto carries the clues and the logbook.
   - **Accept when:** C05 passes on the grid itself, not on the plate, at 360 px.

## Engineering and size notes (measured)

| | A | B | C |
|---|---|---|---|
| `showcase.html` | 277,622 B (271.1 KiB) | 275,944 B (269.5 KiB) | 301,913 B (294.8 KiB) |
| Shell CSS / game layer | 42.1 KB / 36.2 KB | 35.5 KB / 40.8 KB | 62.4 KB / 36.8 KB + 6.4 KB worlds |
| `@keyframes` | 7 | 1 | 17 |
| Phone cells at 390 / 360 | 53 / 47 px | 60 / 54 px | 64 / 58 px |
| Solve card at | 950 ms | 630 ms | 1,210 ms |

The core block (181,564 B) is identical in all three and is not counted against any of them.
