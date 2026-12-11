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
| Game part (page minus core, inlined `data:` assets included) | > 140 KiB | > 100 KiB | your CONFIG + ENGINE + GAME + CSS + guide, **plus every kit block the page carries** |
| `pz-story` kit (CONFIG has a story) | > 24 KiB | > 20 KiB | each kit has its own line; banner sha256 and byte-identity checked like the core's (§2) |
| `pz-words` kit (`PZ.words`) | > 16 KiB | > 12 KiB | letter keys and the clue bar |
| `pz-sound` kit (`PZ.feel.play`, `PZ.sound`) | > 12 KiB | > 10 KiB | missing only WARNs: the page plays silent without it |
| `pz-codes` kit (`PZ.codes`) | > 14 KiB | > 12 KiB | random-puzzle codes, #routes, links, Transfer |
| `pz-canvas` kit (`PZ.canvas`, `render: 'overlay'`) | > 5 KiB | > 4 KiB | the canvas under an overlay board |
| gzip | recorded, not gated | | the wire budget then holds automatically |

Hard platform limits: 16 MiB per page; the pages guide asks for any dataset over ~100 KB to live beside the page "since
whoever changes the page next usually reads all its HTML" (gap-4 [S1]); one file is our rule, so keep data small instead.
Very large pages also lose the gallery screenshot (threshold unknown, U19).

## 2. Today's numbers (2026-12-11, core 0.2.1)

| Page | Raw | Core block | Kits | Game part (kits included) | gzip |
|---|---|---|---|---|---|
| `assets/template.html` | 221.7 KiB | 159.9 KiB (inline build) | sound 8.9, codes 11.5 | 61.8 KiB (own code about 41 KiB) | 74.5 KiB |
| `core/demo/index.html` | 222.7 KiB | 159.9 KiB | sound 8.9, codes 11.5 | 62.8 KiB | 74.8 KiB |
| `core/demo/story.html` | 249.0 KiB | 159.9 KiB | story 23.9, sound 8.9, codes 11.5 | 89.0 KiB | 83.9 KiB |

**Core 0.2.1 passes the gate** (163,763 B; 0.2.0 was 163,772; check 58 WARNs because it is over the 150 KiB warning line). `core/build.js`
fails a release over 160 KiB, and its pre-release ratchet is now 160 KiB too (it was 191, then 172). Never strip or
minify the core block yourself: the sha check fails and remixers lose the anchors they edit by.

Budget the game part against 140 KiB: a 300 KiB page leaves 140 KiB after the core, so the 100 KiB game-part warning is
the line to watch, and every kit comes out of it (a story page with sound and codes spends 44.3 KiB on kits). Carry only
the kits you use: no `PZ.codes` without random puzzles or links, no `pz-sound` for a silent page. The research prototypes
were estimated at 93-97 KiB of game code (Lantern Beds, Crossing Notes); with kits, that is near the warning line.

**Kits.** Optional blocks after `<script id="pz-core">`, in the order story, words, sound, codes, canvas, each
`<script id="pz-<kit>">` with a banner `== <KIT> pz-<kit> <core version> inline sha256:<hash> ==` and an end line
`== END <KIT> ==` (`core/dist/pz-<kit>.inline.js`). Never edit one; replace it whole, like the core. `build-page.mjs` adds
the kits the page uses and removes the rest: story when CONFIG has a top-level `story:` (or a `CONFIG.story = …` line),
words for `PZ.words`, sound for `PZ.feel.play(` or `PZ.sound`, codes for `PZ.codes`, canvas for `PZ.canvas` or
`render: 'overlay'`; `--with <kit>` / `--no <kit>` override (and `--with-story` / `--no-story`). `check-page.mjs`
verifies each banner and its bytes, gives it a size line and counts it in the game part; a kit the page uses but lacks
FAILs #52 (sound only WARNs), and a kit it carries without using WARNs.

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
- Parsing and running ~160-180 KB of core costs about 3 ms at 1× and 25-28 ms at 4× CPU (gap-4); the emulator serves the
  frame uncompressed and injects ~42.5 KB of runtime, so frame sizes in DevTools are larger than the page.
- Zero rAF while idle (#46).
