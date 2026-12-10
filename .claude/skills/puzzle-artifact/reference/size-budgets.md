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
| Game part (page minus core, inlined `data:` assets included) | > 140 KiB | > 100 KiB | your CONFIG + ENGINE + GAME + CSS + guide, **plus the `pz-story` block on story pages** |
| `pz-story` block (story pages only) | > 24 KiB | > 20 KiB | its own line; banner sha256 and byte-identity checked like the core's (§2) |
| gzip | recorded, not gated | | the wire budget then holds automatically |

Hard platform limits: 16 MiB per page; the pages guide asks for any dataset over ~100 KB to live beside the page "since
whoever changes the page next usually reads all its HTML" (gap-4 [S1]); one file is our rule, so keep data small instead.
Very large pages also lose the gallery screenshot (threshold unknown, U19).

## 2. Today's numbers (2026-12-10, core 0.2.0-pre after options A and C)

| Page | Raw | Core block | Story block | Game part | gzip |
|---|---|---|---|---|---|
| `core/demo/index.html` | 205.6 KiB | 171.1 KiB (inline build) | none | 34.6 KiB | 68.2 KiB |
| `core/demo/story.html` | 226.8 KiB | 171.1 KiB | 18.6 KiB | 55.7 KiB (story block included) | 75.5 KiB |
| `assets/template.html` | 215.2 KiB | 177.3 KiB (core 0.1.0, full-comment build; not yet rebuilt) | none | 37.9 KiB | 74.3 KiB |

**Known FAIL:** the inline build ships (`core/dist/pz-core.inline.js`; `build-page.mjs` uses it), but core 0.2.0-pre is
still over the 160 KiB gate, so every page fails "core block ≤160 KiB" until the restyled shell and the owner's next
size decision land (core/CHANGES-0.2.md §4). `core/build.js` builds a pre-release over 160 KiB only up to a ratchet,
now **172 KiB** (it was 191 KiB; it only goes down). Report the FAIL; never strip or minify the core block yourself:
the sha check fails and remixers lose the anchors they edit by.

Budget for the game part as if the core were 172 KiB until then: a 300 KiB page leaves ~128 KiB, so the 100 KiB
game-part warning is the line to watch, and on a story page the story block's 18.6 KiB comes out of the same game part
(~109 KiB left for everything else). With the jury's shell (≤ ~28 KiB) the core is projected at ~163 KiB. The research
prototypes were estimated at 93-97 KiB of game code (Lantern Beds, Crossing Notes).

**The optional story block.** `PZ.story` is not in the core block. Pages whose CONFIG has a story carry it as a second
block, `<script id="pz-story">`, right after `<script id="pz-core">`: `core/dist/pz-story.inline.js`, banner
`== STORY pz-story <version> inline sha256:<hash> ==`, end `== END STORY ==`. Never edit it; replace it whole, like the
core. `build-page.mjs` adds it when CONFIG has a top-level `story:` (or a `CONFIG.story = …` line) and takes it out when
it does not (`--with-story` / `--no-story` override). `check-page.mjs` verifies its banner and bytes, gives it its own
size line (warn > 20 KiB, fail > 24 KiB) and counts it in the game part, FAILs #52 when CONFIG has a story but the
page has no block (the core then skips the story without a word), and warns when a page carries the block without a story. Pages without a story never pay for it.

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
