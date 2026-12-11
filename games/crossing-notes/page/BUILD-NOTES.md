# Crossing Notes: build notes (D2 "Onion Skin", core 0.2.0) · round 1

Page: `page/index.html`. Readable UI sources and build scripts: `ui-src/` (see its README).

## Sizes (bytes)

- **Page:** 305,050 (297.9 KiB; cap 300).
- **Core block:** 163,802, verified.
- **Game part: 141,248 (137.9 KiB).** That is 64 B under the 138 KiB hard cap (141,312) and 960 B over the 137 KiB target. It is made of:
  - `pz-words` 6.9 KiB;
  - CONFIG 20.5 KiB;
  - ENGINE (minified, as ruled) 54.0 KiB;
  - GAME 36.9 KiB;
  - style 14.8 KiB;
  - head 4.5 KiB, of which the REMIX GUIDE is 2,830 B.
- **Where the 4.6 KiB came from** (145,920 → 141,248). First, things nothing read:
  - CONFIG fields and their SPEC entries;
  - comments;
  - CONFIG indentation.

  Then code with the same output:
  - an `h()` class shorthand;
  - object spread;
  - one shared label-face CSS rule.

  Players lost the four declined features listed below.

## Checks (final build)

- **check-page:** PASS, 0 fail, 3 warn. All three warnings are #58 sizes: the core is 159.9 KiB, the page is over 256, and the game part is over 100.
- **meta-check:** PASS, 1 warn and 1 review.
  - The warning is #62, no `text.subtitle`: compliance had it removed as unread.
  - The review is #63: "Merrin Reach" is invented.
- **name-lint:** PASS, 0 warn.
- **engine-test:** PASS, 34 checks, including 9 fault fixtures. selfTest takes 47 ms and its output is identical across fresh contexts.
- **`test/run.js` on source:** 171 passed, 0 failed.
- **The same suite on the shipped minified ENGINE (scratch mirror):** 170 passed, 1 failed. The failure is the expected one: the leak negative control patches source lines that minified code does not have.

## Emulator (ports 6111/6112)

- **Tour:** owner and anon × light and dark × 320/360/390/1240, 16 runs, PASS.
  - 0 errors, no horizontal scroll, 0 small targets.
  - Ready in 289–545 ms.
  - Smoke test: a tap moves 0 letters (it selects the square) and a key types one.
- **Generic win run** (`qa-steps-win.js`, `__qa.answer()` → `{sel,key}`): PASS as owner and as anon.
  - The dialog opens, focus lands on Share, the share text shows, and there are 0 errors.
  - "copyResult: no copy button" is a harness note: the house card's copy button is labelled Share.
- **Frame shots:** the desktop card opens at 891 ms; 0 animations are running 6 s later.
  - The dark-capture step ends in "frame gone" because it reloads the viewer with `m=dark`. Its shots are fine.

## Timings and fit

| Moment | Target | Measured |
|---|---|---|
| Card | 600–900 ms | 890–892 ms (local and emulator) |
| Card, reduced motion | ~540 ms | 565 ms |
| Skip to card | ≤ 20 ms | 11.5 ms |

At 360×640: cells are 33.6 px, the dock is 232 px, keys are 31×44, and every tool is 44×44 (also at 320 and 390).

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

## Round 1 fixes

The fix ids are P (playtester), A (art director), S (story editor) and C (compliance).

| Id | Status | What changed |
|---|---|---|
| P1 | done | Keys commit on `pointerdown` (CORE-WORKAROUND), and the first tap never types. CDP touch shows the letter typed while the key is still down. |
| P2 | done | Redo is in the toolbar, 44×44 at 320–390. Keyboard undo and redo also work while the toolbar has focus. |
| P3 | done | `data-n` with `::before` on the cell numbers; axe reports 0. |
| P4 | changed | Under 700 px tall, the share text and the journal button are hidden on the card, and the status line hides beneath it. Under 360 px wide, the button icons are dropped. The stats are now in view at 360×640 and 390×551. At 320×568 the stats still sit under the action row until the card is scrolled. |
| P5 | done | `page.full` now reads "Every square is filled. Check shows what to fix." |
| P6 | declined | ★47 (a 60-second first puzzle): a genre waiver is asked for. Week 1 is the shortest note crossing (9 clues), and a smaller house grid would break the story arc. |
| P7, S4 | changed | The goal line "Fill the grid. Teodor writes on the back." sits under the sheet on phones and in How it works on desktop. `page.howItWorks` was removed. With story off, or no note, it shows `page.goal`. |
| P8, A6 | done | The show-through uses `scale:-1 1`, so it reads mirrored throughout. The cursor is cleared on the solved sheet. The back's h2 has `min-height:46px`. |
| P9 | done | The card now opens at 891 ms. |
| P10 | changed | The wording follows story editor fixes 6 and 7: `wordsFor`, `hints.fix` and `hints.check`. |
| P11 | declined | No idle help offer and no Help lane in Settings, for bytes. `rules.assist` stays an owner setting, and Hint hides on expert. |
| P12 | done | The tools are hidden after the solve. |
| A1 | done | The current word has a deeper wash (light `oklch(.74 .08 232)`, dark `oklch(.13 .04 240)`) and a 3 px fill-coloured foot as a shape cue. The "confirmed" triangle moves to the bottom-left. |
| A2 | done | Nothing is under 12 px (emulator count 0/84), and the instruction is 14 px. |
| A3 | done | The 1200×630 card holds 42 words, with one "Open a gift" and the hook on one line. The clean 1:1 crop is `05`/`06`. |
| A4 | done | The airmail edge is on the sheet and on the back (ruling 2). |
| A5 | done | The first paint is dark (`oklch(.165 .021 290)`) until ready, with no white flash. |
| A7 | done | The status line hides under the card. On desktop the card is 300 px wide with its right margin aligned, so nothing peeks out. The short-height stats are covered under P4. |
| A8 | done | In play, the chevron strip becomes the meter. |
| A9 | done | The card title and kicker use Plex Mono, and the labels share one 12 px rule. |
| A10 | done | The named colours are oklch tokens. The surface is fixed through the band. Four near-neutral hex stops remain (glow gradient, back ink) to save bytes. |
| A11 | done | No keys on desktop with a fine pointer, and the chevron strip runs edge to edge. |
| A12 | declined | No date on the kicker, postmark or share text, for bytes. The postmark is now wordless. |
| S1 | done | The result card has `aria-describedby` pointing to the note and the solved line, and focus lands on Share. |
| S2, C2 | done | "Made by a visitor, not by @puzzle" appears on the gift's band, envelope and back. `rules.blocklist` (ROT13 words, reviewed) is passed to decoding and checking. A blocked note disables Send, and a blocked code gets `gift.blocked`. |
| S3 | done | "written by hand" is gone. |
| S5, C4 | done | The arc follows ruling 4, checked with a fake clock from 2026-12-11 to 2027-03-01: each player gets the earliest unsolved posted week, "Go to week {n}" appears, "That's every crossing so far." shows with Make a gift, replays carry "From the archive", and "Week 7" never appears. The help line and `claude:search` are rewritten. |
| S6–S9 | done | The opener, hint and maker copy is replaced. There is no red on a fresh maker. The button labels are "Try the example" and "Copy a reply". The week 5 note now carries the letter. |
| S10 | done | The journal order is kicker, title, hook, note, signature, "Also that week", solved line. |
| S11 | done | A story-only CONFIG fault falls back to story "off", and its errors go to `__qa.errors`. |
| S12, C7 | done | The unread fields are removed from CONFIG and SPEC: cast roles, beat `who`, `text.ui` forClaude×3, lane×4, `offer`, `postmark`, `page.howItWorks`, `gift.empty`, weekly and status. The CONFIG header no longer makes false claims. |
| C1 | done | Close is outside the tablist, which has `aria-controls`. axe reports 0 at every width and state checked, desktop included: the meter and tools now sit inside the dock's named region. |
| C3 | done | The credits name Archivo, IBM Plex Mono and Newsreader under the SIL OFL, and the public-domain xmur3 and fmix32. |
| C5 | done | `text.ui` is a SPEC `textGroup`: every key is required, and placeholders are checked. |
| C6 | done | The guide is rewritten from compliance's base: 32 lines, 2,830 chars. It explains the minified ENGINE and how to add a SPEC line beside a sibling. |
| C8 | ruling | Ruling 1 re-based the caps, so GAME is not collapsed. |
| C9 | declined | No Copy for Claude in the maker, for bytes. The error box keeps its own. |

**Nits done:**
- the desktop band fade is guarded;
- the Start again chip no longer covers a square;
- Help gains a worked example (OTTER) and "Reveal, under Check";
- the keys line adds "Cmd on a Mac";
- `pii` gets a next step;
- the TORCH clue is reworded;
- the gift card is titled with the gift's own title;
- the hook is balanced;
- the cross line shows at 390;
- the maker's Close is `cn-close`;
- README.md:341 now says the page has no permalinks.

**Nits declined:**
- the envelope keeps "{n} words", which is useful for most titles;
- the "The backs so far" button keeps its destination label;
- tab arrow keys, the cache for the 4× first-tap long task, and the B3LL cascade, which would change engine behaviour;
- the word stagger, sound and the idle cue: owner's call, or bytes.

**Not met as written:**
- **Ruling 9's ≤25 words above the fold at 390.** It is 31. The chrome takes 13 words ("@puzzle", "Open a gift", the kicker, "Crossing Notes", "Make a gift") and the hook 10, so 23 are spent before any goal line. The brief's own example line is 15 words. The goal line here is 8.

**Engine 1.2.0 has SPEC changes only.** The rules, goldens, codes and seeds are unchanged. `test/run.js` pins the new `inline` copy.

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

## Known gaps

- **320×568 card:** the stats need a short scroll inside the card.
- **Bytes:** the game part has 64 B of headroom under the hard cap.

## Screenshots

`page/shots/`: 39 PNGs plus `contact.png` (1.3 MB).
- 01–26 are round 0's set, refreshed.
- 27–34 are new: the card at 360×640 and 390×551, the visitor gift (poster and back), all six solved, from the archive, the fresh maker and desktop mid-solve.
- Frame-exact shots come from the emulator. Flows come from local Chromium, where web fonts are blocked, so fallback faces show.
