# Core 0.2.1 (2026-12-11)

A fix release.

> **Late fix (shell 0.3.2, before any page shipped on 0.2.1).** The theme solved `primary` to 3:1 in dark, but the shell still painted `.pz-btn.is-primary` with `band`/`on-band`, so the dark primary button stayed at 1.42:1 on Marrowby's surface (Marrowby round 4, art director). The shell now paints it with `primary`/`on-primary`. Light is unchanged wherever the band already clears 3:1 on the surface (all three games). The inline core is 163,769 B. A page takes the fix by rebuilding with `build-page.mjs`; there are no page edits. shell.browser.js checks that the button wears `primary`. It fixes the 0.2.0 backlog (`BACKLOG-0.2.1.md`, items 1–19) and the core issues that the Lantern Beds, Crossing Notes and Marrowby Lost Property builds and critics found. Pages built on 0.2.0 run unchanged. Each page's workarounds come out with the edits in `MIGRATION-0.2.1.md`.

## Sizes (inline, bytes)

| block | 0.2.0 | 0.2.1 | |
|---|---|---|---|
| **core** (dated dist block; dev build 163,772 → 163,757) | 163,771 | **163,763** | −8; cap 163,840 |
| config | 16,795 | 16,656 | −139 |
| rng | 9,211 | 9,183 | −28 |
| state | 20,853 | 20,727 | −126 |
| theme 0.4.1 | 22,655 | 22,790 | +135 |
| input 0.3.1 | 35,248 | 35,161 | −87 |
| feel 0.4.1 | 17,591 | 17,542 | −49 |
| shell 0.3.1 | 40,800 | 41,079 | +279 |
| story | 23,782 | 24,487 | +705; gate 24,576 |
| words | 7,046 | 7,545 | +499 |
| sound | 9,179 | 9,124 | −55 |
| codes | 11,815 | 11,815 | 0 |
| canvas | 3,081 | 3,057 | −24 |

Most of the room came from removing code that was dead or duplicated: `PZ.config.remix()`, `PZ.input.mirror()`, four tokens nothing read, the 0.1 shims, and repeated error strings and copies. The same room paid for the fixes. Nothing was minified or renamed, and every module keeps its header.

## Text: one map (backlog 12, 13)

- Every word core shows comes from `CONFIG.text.<section>`. The sections are `config`, `save`, `input`, `feel`, `shell`, `story`, `words` and `codes` (API.md §2.10). `PZ.config.load` registers the map before it checks anything, so the error box is already in the page's language. A function word may be given as a `{0}`/`{1}` string.
- New keys: `shell.panel`, `input.help.alt`, `input.help.range`, `feel.unit`, and `config.claude`/`copied`/`select`/`ask`.
- **Copy for Claude** is core's own button on the error box. A page's own copy of it (the 0.2.0 template) sees core's button and stands down.
- `core/test/text.browser.js` pseudo-localises the whole map, plays the story demo (with the words kit) through every surface, and fails on any English left. A control run shows that it does catch English. The exceptions are the `@puzzle` mark, roman numerals, share codes, URLs, and the error box's validation list, which is English by design for the owner and Claude.

## Shell 0.3.1

- **Layout.** The sheet, the side column and the wide layout all switch on `@media (min-width:1180px)` (Lantern). They used to disagree at 1180 px with a scrollbar.
- **Landmarks** (backlog 9). The meter, caption, toolbar and controls sit in `.pz-play` (`role=region`, `display:contents`, named by `text.shell.panel`). The footer stays outside it. `.pz-side` is `complementary`.
- **The phone sheet.**
  - It takes the room under the stage when that room is 150 px or more, and then nothing scrolls, so the band's top line stays in view (Crossing r3: 23 px at 390×592).
  - Otherwise it takes the room the board leaves, and the band scrolls away only as far as the stage needs, never past the stage's top.
- **Toolbar.** Undo and Redo speak through `PZ.input.echo`, so the game's status line from the same tick stays. Buttons pad 9 px, so five fit at 390 px (backlog 11).
- **Result card.**
  - Figures count up from 0, with no one-frame flash of the final value.
  - The light-mode curve is drawn in well, fill and ink, no longer as a solid slab.
  - The kicker is 12 px and How to play's h3 is 1em (backlog 19).
  - In forced colours the primary button gets a 2px `ButtonText` edge.
- **Removed.** The 0.1 shims went. `shareText({grid})` is ignored, and a `'volume'` settings row now throws "unknown settings row".
- Without `PZ.theme`, a module set only tests use, the page follows the OS colour scheme. 0.2.0's root `color-scheme` rules could override PZ.theme's own and were dropped.

## Input 0.3.1

- The tap ring is solid and shows only while the grid has focus (backlog 17). In forced colours it is `Highlight` with focus only, never at rest (backlog 10). The `.is-bad` triangle sits top-right.
- `cellLabel` says "given" once, even when the game's `spoken` already has it.
- New `PZ.input.echo(text)`: it announces only if nothing else spoke in this task. `mirror()` is gone (games show their own status).
- The grid's width counts its gaps, so cells reach `--pz-fit` (backlog 16). The nested `help` words fall back key by key.

## Feel 0.4.1

- `solve`/`win` take `cardAt` up to 1200 ms (`MOTION.cardMax`); before, they were capped at 800 (backlog 2). The skip guard swallows only a tap's click, never a key, so Enter is not lost for 800 ms.
- `demo(play, {hold})`: the layer stays `hold` ms after the last animation (default 50, as before; Lantern uses 1200).
- `.is-out{opacity:0}` ships with the light events, so `douse` works anywhere (backlog 3).
- `TEXT.unit(n, i)` is the long time form ("1 hour 5 seconds").

## Theme 0.4.1

- The dark primary button is solved to 3:1 on the surface (Lantern: it was 1.01:1).
- In HC light, the glow is solved apart from the band; the audit checks glow on band and cell at 3:1 (backlog 18). In HC dark, primary is the glow.
- An own `focus` (`theme.dark.focus`, `theme.light.focus`) also sets `sel-ring`, the cursor ring. The audit still walks both to 3:1 with a note. This lets a page set its focus colour apart from the glow (Crossing).
- `theme.hue` is a note when it is not read: "CONFIG.theme.hue is not read: band, ink and fill are set. Fix: delete it."
- Removed tokens `stroke`, `gutter`, `target-min` and `ease-back` (nothing read them). `init({tokens})` is ignored. Menlo stays in the mono stack.

## Config 0.2.1

- `__qa.resizes` records up to 20 `[ms, width, height]` (backlog 14).
- After a SyntaxError in CONFIG, the box no longer lists the "CONFIG is not defined" ReferenceError that follows it.
- `remix()` is gone; the template and pages build their own spec.

## Story 0.2.1

- In short mode the sealed ending is opened. `short-end` carries its `sign`, and the ending goes into Story so far, also in off mode (backlog 7).
- `journal()` items carry `sign` (backlog 6). A plain-text beat may have a `sign` (Marrowby).
- The Story so far count matches the journal: a solved and a revealed ending count once (backlog 8).
- `chapter(text, words)` takes the text. A one-letter first word is an aria-hidden cap plus the letter for readers, so Chrome no longer reads "Atap". There is no visual change, but `textContent` now holds the letter twice.
- `after.max` must be 1–90 (backlog 5). An ending is said aloud, and the status line keeps the game's own line (backlog 15).

## Words 0.1.1

- `keyboard({down: true})` commits on pointerdown and drops the click that follows; keys ease over .12 s (backlog 1).
- `cluebar({live: true})` announces each new clue and stays silent while the bar is hidden (backlog 4).

## Declined

- **C34 `__qa` seek, shots and metrics:** about 250–400 B, and the core block has no room.
- **"Copied" shown on phones:** about 115 B. Lantern keeps its own tick. Both are listed for 0.2.2 in the backlog.

## Tests

- `run-all.js`: 26 steps and 586 checks, all passing on `src/` and with `--inline` (0.2.0: 25 steps, 570 checks).
- The shell axe check now waits for a dialog's entrance animation to end; a mid-fade frame read as low contrast in one full run.
- Changed for 0.2.1: the version literals, the theme goldens (the new primary, HC glow and focus), the export lists (`echo`, `TEXT`), the volume row, the drop cap and `mirror`.
- New:
  - `text.browser.js`;
  - forced-colours cursor focus-only (input);
  - the phone sheet's scroll (shell);
  - the hue note and focus moving sel-ring (theme);
  - `demo` hold (feel);
  - the short and off mode journal and count (story);
  - keyboard `down` and cluebar `live` (words).
