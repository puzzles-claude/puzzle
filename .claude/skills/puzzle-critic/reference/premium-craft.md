# Premium craft bar (C01-C34) and the originality method

Verbatim from `research/craft/global-exemplars.md` §5 and §6 (lines 543-656, read 2026-12-10). Technique ids (W01-W49)
and patterns (P1-P49) refer to the same file's §2 and §4; the demos are `research/craft/poc/01-…10-*.html`. Evidence
letters: S screenshot, R recording (use a sequence of emu-qa step shots), C code.

How the critic uses it: every **must** row is scored PASS/FAIL/N-A with evidence; **stretch** rows are counted. A page is
**premium** only if it fails no must row. "Must where it applies" rows are N/A when the page has no such element (say why).

These checks are written for an AI critic working from screenshots (S), recordings (R) or code (C).
- **Must** = ship-blocking. **Stretch** = what separates premium from good.
- A template that fails any must-check is not premium, whatever else it does.

| # | Check | Pass threshold | Evidence | Level |
|---|---|---|---|---|
| C01 | First paint is a composed poster | The frame at first paint shows the board and title, with no spinner and no blank frame longer than 100 ms, at 390 and 1240 | S, R | must |
| C02 | Input is never blocked | Ready within 1.5 s; the first tap during the entrance is honoured | R, C | must |
| C03 | Words before play | ≤ 25 words above the fold before the first move; the goal line ≤ 45 characters | S | must |
| C04 | Fits the phone | No horizontal scroll at 390; every target ≥ 44×44 on a coarse pointer; pinch-zoom not blocked | C (harness) | must |
| C05 | The board dominates | At 390 the board is ≥ 85% of the viewport width; at 1240 the board is the largest object | S | must |
| C06 | Restrained chrome | ≤ 2 overlays; chrome HSL saturation ≤ 8% or a tinted neutral of the world | S | must |
| C07 | Readable text | Body text ≥ 4.5:1, large text and marks ≥ 3:1; nothing under 12 px; instructions ≥ 14 px | S, C | must |
| C08 | States survive any eyes | Minimum OKLab ΔE between state fills ≥ 15 in greyscale and ≥ 20 under deutan, protan and tritan simulation, *and* a shape or pattern cue per state | C (W36) | must |
| C09 | Keyboard and focus | The whole game is playable by keyboard; the focus ring is ≥ 2 px and ≥ 3:1 against both neighbours | R, C | must |
| C10 | Reduced motion is designed | Under `reduce`, no transform travel after a move or a win; substitutes are fades ≤ 150 ms; the same information is still shown | C, R | must |
| C11 | Instant press | A visible press of ≥ 2 px depth within one frame of `pointerdown` | R, C | must |
| C12 | One motion vocabulary | ≤ 9 named duration/easing tokens; nothing frequent > 400 ms; exits ≤ entries | C | must |
| C13 | Visible causality | A consequence that spans several cells travels by distance at 30–70 ms per cell, not all in one frame | R | must where it applies |
| C14 | Numbers never jump | Score, time and moves count or roll in ≤ 600 ms; tabular figures; digit column width varies by 0 px | R, C | must |
| C15 | The solve sequence | A hold of ≥ 100 ms before celebrating; result card at 600–900 ms; focus moves to the primary next action | R, C | must |
| C16 | Clean celebration | No particle pixel overlaps a text box; total ≤ 1.5 s; a tap skips it | S, R | must |
| C17 | Forgiving undo | Undo is unlimited or ≥ 80 steps, and labelled; reset is reversible, with an Undo chip for ≥ 10 s | R, C | must |
| C18 | Teaches without reading | Level 1 solvable in ≤ 30 s without the text; the idle demo appears after 4–6 s, at most twice, and cancels within one frame | R | must |
| C19 | Hints teach | The first hint tier names a region or technique; only the last tier reveals the move; skipping is allowed | R | stretch |
| C20 | Sound etiquette | Off by default; when on, first audio ≤ 50 ms after input; peak ≤ −6 dBFS, 0 clipped samples (offline render); music and effects toggled separately | C | must |
| C21 | Adaptive music | Layers follow progress; a duck of ≥ 6 dB within 6–10 s idle; no audible loop seam in 60 s | R, C | stretch |
| C22 | Coherent materials | One material per world, consistent across look, release spring and sound (named ζ per material) | S, C | stretch |
| C23 | Coherent light | One light direction; contact shadows on pieces; any dynamic light holds ≥ 3:1 on identifying marks across a 101-step scan | S, C | must where it applies |
| C24 | A real palette | ≤ 10 colours plus neutrals, as OKLCH tokens; none of the machine-default looks (P31) | S, C | must |
| C25 | Type discipline | ≤ 6 sizes; the display face only on title and result; tabular figures for all live numbers | S, C | must |
| C26 | Idle costs nothing | No rAF or timers while nothing animates (apart from W07 decor, which stops after 30 s) | C | must |
| C27 | Smooth under load | p95 frame time ≤ 16.7 ms during the solve on a mid phone, or adaptive tiers with hysteresis | R, C | stretch |
| C28 | Continuity | Screen changes keep a shared element or crossfade in 150–250 ms; no hard cuts | R | stretch |
| C29 | No dark patterns | No energy, guilt streaks, countdown offers, confirmshaming or manufactured near-misses; failure copy informs | S, R | must |
| C30 | High-contrast and forced colours | A designed HC theme under `prefers-contrast: more`; marks survive `forced-colors` | S, C | stretch |
| C31 | Shareable result | A spoiler-free result line plus a deterministic replay in a plain `#hash` | C | stretch |
| C32 | A signature moment | One memorable, world-specific beat (for example ink bleed, glaze chime, drum roll) that no other template uses | R | stretch |
| C33 | Original | Shown the 390 screenshot, an AI critic cannot name an existing game it imitates; the §6 distance checklist passes on all five axes | S | must |
| C34 | Testable and light | `__qa` exposes `ready`, `seek`, `shots` and `metrics`; seeded content; a single file ≤ 300 KB; works without WebGL | C | must |

---

## 6. How to be original: a method

**Why this matters.** The rules of a puzzle are free to use; their look and feel is not.
- In *Tetris Holding v. Xio* (D.N.J. 2012) the court held that "the style, design, shape, and movement of the pieces are expression". It granted summary judgment on both copyright and trade dress.
- *Spry Fox v. Lolapps* (a reskin of Triple Town) survived dismissal and settled, with the IP transferred to Spry Fox.
- Several genre names are registered marks (ZIP among them).
- See `/home/user/puzzle/research/legal/ip-trademarks-licensing.md`, §1.2–1.3 and the trade-dress table.

**Step 1. Start from a verb and a material, not from a game.**
- Write the player's verb ("press", "pour", "turn", "tie", "glaze") and pick a material that has that verb in real life. The world follows from the material:
  - pressing flowers gives the herbarium of POC 10;
  - pouring ink gives the Riso print of POC 03;
  - firing a kiln gives the glaze of POC 01.
- Use the six world families from `visual-art-direction.md` as seeds. Then mutate one axis — era, climate, scale or time of day — so two templates never share a world. Sea-glass (POC 04) is glaze/ceramic moved to a tide pool.

**Step 2. Write the direction card before any code.** One short block in the template's header comment:

| Axis | Content |
|---|---|
| World | One sentence: where are we, at what scale, at what hour? |
| Material | What the pieces are made of; release spring (ζ, duration, squash); which surfaces carry texture (housing only) |
| Light | Direction, the e-range (W27), what emits at night, contact shadow |
| Palette | ≤ 10 OKLCH tokens: one hue ramp, ≤ 2 accents, state colours triple-coded |
| Sound | Synthesis recipe per action (W10), scale, tempo, layer plan (W31), duck rule |
| Motion | Personality in three words (for example "heavy, patient, warm"), the duration ladder, the signature beat (C32) |
| Type | Display face for the title and result only; UI face; numeral style |
| Forbidden | The machine defaults (P31), plus the nearest exemplar's signature elements |

**Step 3. Derive everything from the card.**
- **Motion** comes from the material: "how does this thing fall, stop and settle?" Felt squashes, ceramic rings, wood thuds.
- **Sound** comes from the same material, so look, feel and voice agree (C22).
- **Colour** comes from the light: a time of day, not a mood board of other games.

**Step 4. Run the distance test.** For each of five axes, write down the nearest exemplar and how we differ:
1. board proportions and grid size;
2. palette;
3. piece art;
4. feedback encoding (how right, wrong and partial are shown);
5. layout of the chrome.

Do not combine the known traps:
- the 10×20 well with a seven-colour tetromino set;
- a 5×6 grey/yellow/green letter grid;
- a 4×4 grid of word tiles in four colour bands;
- 4×4 beige number tiles;
- grey bevels with a smiley.

When the genre is famous, also change a rule: strong trade dress needs a new rule as well as a new look.

**Step 5. Run the "name that game" test.**
- Show the 390 screenshot and a 5 s recording to an AI critic and to one person, and ask "what existing game is this?"
- If two out of three answers name the same title, change two axes of the card and test again (C33).

**Step 6. One signature per template.**
- Choose one beat that belongs only to this world, and give it the best craft: the glaze chime, the drum roll, the ink bleed.
- Everything else stays quiet and consistent. Premium comes from restraint plus one memorable moment, not ten effects.

**Step 7. Record it.**
- The card lives in the file header.
- The QA hooks capture the signature beat as a named shot, so the critic can score it from a still.

**Worked examples from the demos** (one line each, to show the method yields distinct worlds):
- **Kiln 01:** celadon night, glaze tiles, ring-wave entrance, ceramic tink.
- **Pour:** cool paper, Riso blue and pink, misregistered title, ink travelling along the grid lines.
- **Tidepool:** sea slate, sea-glass shards, shape-marked tiles.
- **Pressings:** sage herbarium paper, moss ink, persimmon dot, leaves as pieces.
- **Readouts:** pale terrazzo stone, plum enamel plate, tomato chip.

None of these uses a machine-default palette, and none matches a trade-dress trap.

---

## Craft lessons from the three studied artifacts (testable, condensed)

From `research/craft/brightloom.md` §7, `deep-time.md` and `sheet-city.md` LESSONS sections:

- Chrome saturation ≤5% HSL from a 20-pixel sample; saturated colour only on content and state (brightloom 1).
- No text under 12 px at 390; instructions ≥14 px; every text token ≥4.5:1 (brightloom 2).
- Light and dark body backgrounds differ; the board reads the same in both (brightloom 3).
- Playable within 10 s: first paint at 390×800 shows a board or one Play button above the fold; ≤25 words before play;
  ready ≤1.5 s (brightloom 4).
- Contextual hints shown ≤2 times; no modal tutorial (brightloom 5).
- Every committed move has a human label; Undo names the step; history ≥80 steps (brightloom 7).
- Machines animate (300-600 ms), humans are instant (brightloom 8); ≤9 motion tokens; under reduced motion no animations
  after a move or a win (brightloom 9).
- Honest copy: a "How this works" line; no engine jargon in toasts (pipeline, canvas, render, token…) (brightloom 12).
- Simple vs expert modes keep the exact state (brightloom 16); 44 px targets on coarse pointers (brightloom 17).
- Destructive actions are visible reversals with an Undo chip; numbers roll; consequences travel (deep-time, sheet-city).
