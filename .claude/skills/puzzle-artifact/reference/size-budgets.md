# Size budgets

Sources: `research/SYNTHESIS.md` §7 check 58 (replaced after GF4), `research/synthesis/gap-4.md` (measurements E1-E7, the
platform's limits), `research/synthesis/digest-algorithms.md` (word-list costs), `core/API.md` §4 (old 60/66 KB budget,
superseded). Units: 1 KiB = 1,024 B. `check-page.mjs` measures all of this.

## 1. The budget (check ★58)

| Part | Fail | Warn | Notes |
|---|---|---|---|
| Whole page | > 300 KiB raw | > 256 KiB | ~95-101k tokens at 300 KiB: at most half of the smallest context window, so a remixing Claude can still read it |
| `pz-core` block | > 160 KiB | > 150 KiB | must be byte-identical to the release's **inline build** and its banner sha256 must match a recomputation |
| any one core module | > 60 KiB | | each module must fit one `edit_version` call (≤64 KiB of old_text) |
| Game part (page minus core, inlined `data:` assets included) | > 140 KiB | > 100 KiB | your CONFIG + ENGINE + GAME + CSS + guide |
| gzip | recorded, not gated | | the wire budget then holds automatically |

Hard platform limits: 16 MiB per page; the pages guide asks for any dataset over ~100 KB to live beside the page "since
whoever changes the page next usually reads all its HTML" (gap-4 [S1]); one file is our rule, so keep data small instead.
Very large pages also lose the gallery screenshot (threshold unknown, U19).

## 2. Today's numbers (2026-12-10, core 0.1.0)

| Page | Raw | Core block | Game part | gzip |
|---|---|---|---|---|
| `core/demo/index.html` | 210.4 KiB | 177.3 KiB (full-comment build) | 33.1 KiB | 72.6 KiB |
| `assets/template.html` | 215.2 KiB | 177.3 KiB | 37.9 KiB | 74.3 KiB |

**Known FAIL:** every page fails "core block ≤160 KiB" until core ships the comments-stripped inline build
(`dist/pz-core.inline.js`, ~154.7 KiB measured in gap-4 E1; SYNTHESIS §4.3 C3/C10). `build-page.mjs` picks the inline
build up automatically the day it appears: re-run `build-page.mjs <page>` and the FAIL clears. Never strip or minify the
core block yourself: the sha check fails and remixers lose the anchors they edit by.

Budget for the game part as if the core were 155 KiB: a page of 300 KiB leaves ~145 KiB, of which the game part may use
≤140 KiB. The research prototypes were estimated at 93-97 KiB of game code (Lantern Beds, Crossing Notes).

## 3. When the game part is over 100 KiB

In order of preference:
1. **Data, not code.** Store puzzles as compact strings (a 7×7 shading as 49 chars or a base-36 bitfield), not nested
   objects. Generated content needs only seeds plus `GEN`; store a pool only for lanes that miss the 50 ms bar.
2. **Smaller word lists.** Ship only the answers you use plus a compact accept list; ENABLE in full is ~297 KB even
   front-coded and gzip+base64 (digest-algorithms), which does not fit. Curate a band (e.g. common 4-8 letter words) and
   front-code it.
3. **Code-drawn art.** SVG paths and CSS gradients instead of `data:` images; a texture is a seeded function, not a PNG.
4. **One engine.** Do not vendor a whole research kit when you use one generator; copy the functions you call and
   their tests into `selfTest`.
5. **Trim the guide and comments in YOUR code** (not the core) only after 1-4; comments are how the next Claude finds its
   way, so keep the REMIX GUIDE and section headers.
6. If a template still cannot fit, it is two templates.

## 4. Speed budgets that interact with size

- `data-ready="1"` within 1 s on desktop headless (#59); render first, generate later.
- Live generation p95 ≤50 ms on desktop, else `PZ.rng.offThread` with a stored fallback (#19, #60).
- Parsing and running ~180 KB of core costs about 3 ms at 1× and 25-28 ms at 4× CPU (gap-4); the emulator serves the
  frame uncompressed and injects ~42.5 KB of runtime, so frame sizes in DevTools are larger than the page.
- Zero rAF while idle (#46).
