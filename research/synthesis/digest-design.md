# Digest: design research (puzzle theory, game feel and UX, procedural theming, visual art direction)

_Four reports and four code files in `research/design/` · 2026-12-10 · H/M/L labels are the sources' own · **[inference]** marks reasoning added here; everything else comes from a source report · All four self-tests were re-run for this digest (`timeout 120 node …`) and passed_

**File keys.** PDT = `puzzle-design-theory.md` · GFX = `game-feel-and-ux.md` + `.sfx.js` (`PZSfx`) + `.ux.js` (`PZUx`) · PTH = `procedural-theming.md` + `.code.js` (`PuzzleTheme`) · VAD = `visual-art-direction.md` + `.kit.js` (`PuzzleArt`). VL = verification log. (P) = a platform rule from the artifacts `guide(topic:"design")`, cited by PTH and VAD as [S1].

---

## 1. TL;DR

1. **A template is a machine plus curated instances.** It has a hand-designed ruleset, a hand-checked level pack and an optional seeded daily drawn from a pre-reviewed library. Each level records an idea, a purpose and the concepts it uses. `lintProgression` and `curate` run in development only (PDT §9, Implications).
2. **Deduction puzzles must be unique *and* no-guess, checked separately.** 16–28% of random 5×5–10×10 nonograms (55% fill) are ambiguous, and about 1% are unique but beyond line logic (PDT §4, §9.2, H).
3. **Generate only where a solver or state-space metric can rank instances, and keep a human curator.** Generation fails where an instance's value is a hand-designed idea. Verification corrected the draft here: Grant rated generation "Amazing" for three spatial types and "Mediocre" for logic grids (PDT TL;DR 11).
4. **Teach with levels, not text.** The first level of a mechanic forces it with nothing else around. Use a wordless first-five ramp (learn → develop → twist → mastery), with at most one new concept per teaching level, each reused at least twice (PDT §7; GFX §7).
5. **Feel budget.** State changes at once; feedback takes ≤ 100 ms; nothing frequent exceeds 400 ms. Input is never blocked, and only the win flash is uninterruptible. The win is a ~2 s sequence: settle → ripple → arpeggio → dialog at ~700 ms. Nothing is celebrated after Solve or Reveal (GFX §2, §4).
6. **Help without punishment.** Rule highlighting on, answer checking opt-in; graduated hints (Where → Why → Which → What) from the solver's trace; a 3-hint cache refilling one per 30 s, no time penalty; unlimited undo, and Restart is undoable (GFX §8–10).
7. **Calm defaults.** A relaxed timer the player can hide; haptics off; sound on at 70%, synthesized by `PZSfx`; a soft streak with repair; spoiler-free share text with an alt version and a fallback the player can select and copy (GFX "Calm default bundle").
8. **Colour is generated in OKLCH and judged on the shipped hex** with the WCAG 2 formula plus a 0.02 margin: ink 7:1, text 4.5:1, marks and rims 3:1, glyphs 4.5:1. All 2,000 seeds passed in both modes. APCA is dev-only, after legal review (PTH TL;DR 1–7).
9. **The board is flat; the material lives on the housing.** Overlay grid lines with no layout gap fit 7 × 44 px columns at 360 px. Every state and piece has a cue besides colour (PTH §1.8; VAD §2–4).
10. **A series is construction rules, not a palette.** These stay constant: layout, housing grammar, type stack, piece alphabet, motion grammar and the mark. Each world varies its material, ground, display face, ornament, and motion and sound verbs (VAD §9; PTH §4.1).

---

## 2. Hard rules (MUST / NEVER)

**Puzzle and level design**

| # | Rule | Source |
|---|---|---|
| R1 | MUST give each level a one-sentence idea, stored in its data, that is a true consequence of the rules | PDT §11.1, Q1–2 |
| R2 | MUST make the goal clear before solving ("just how to do it", not what to do), wins unmistakable and impossible actions visibly impossible | PDT §2, §3, Implications |
| R3 | Deduction: MUST confirm exactly one solution (counter capped at 2) and grade each instance solvable at tier T, not T−1 | PDT §4, Q13–14 |
| R4 | NEVER require a guess on the critical path; random input or undo-spamming must not solve key levels; randomness only cosmetic or seeded before play | PDT §3, Q8–9, Q11 |
| R5 | MUST cut every element the solution never mentions, unless it blocks accidental solves | PDT §5, Q17 |
| R6 | MUST give every level a purpose (teach, reinforce, twist, breather, exam); no padding; ≤ 1 new concept per teaching level, each reused ≥ 2 times; prerequisites hold; hard content optional | PDT §7.2, §7.4, Q23–25, Q28 |
| R7 | MUST introduce each mechanic in a level that forces it, with nothing else present; no text tutorials except controls | PDT §7.3, Q26–27; GFX §7 |
| R8 | MUST match pertinence with salience: fewer red herrings than allowed mistakes (Koster, for Connections; wider use [L]); no rabbit trails without a quick negative confirmer | PDT §8, Q30–31 |
| R9 | MUST pass generated instances through the curation gate and a human; NEVER ship unread output or generate levels built around a hand-designed idea | PDT §9.3, Q32–33 |
| R10 | MUST watch ≥ 2 fresh non-expert players play the full build unaided; judge difficulty by ≥ 2 player measures | PDT §10, Q34–35 |
| R11 | NEVER use Sudoku or Sokoban (trademarks in Japan) or Picross in titles or metadata; never copy a level; credit inspirations | PDT header, Don't |

**Feel and UX**

| # | Rule | Source |
|---|---|---|
| R12 | MUST update the board in one frame, finish feedback within 100 ms, NEVER spend > 400 ms on a frequent action | GFX §2, Layer 0 |
| R13 | MUST NOT block input with animation (new input jumps to the end); only the win flash runs to completion; NEVER celebrate after Solve/Reveal or animate Restart | GFX §2, §4 |
| R14 | MUST show conflicts within 100 ms by colour **and** a non-colour mark (WCAG 1.4.1) | GFX §3 |
| R15 | NEVER use board shake, a buzzer, > 3 flashes/s (WCAG 2.3.1) or sound-only signals | GFX Never list |
| R16 | MUST give every effect a reduced-motion variant that keeps its information | GFX Layer 1 (P) |
| R17 | MUST start audio only in a `pointerup`/`keydown`/`click`; NEVER `exponentialRampToValueAtTime(0)` (ramp to 1e-4) | GFX §6 |
| R18 | NEVER depend on vibration, the iOS switch hack, Web Share or the clipboard; copy has a selectable fallback; haptics opt-in, ≤ 20 ms, never on ticks | GFX §5, §12 |
| R19 | NEVER charge time for hints or break a streak for hints or checking; NEVER threaten streak loss or say "Streak Freeze" | GFX §9, §14 |
| R20 | NEVER end the game on a timer by default (a countdown offers off, ×10 or extend, WCAG 2.2.1); freeze at the solve, pause when hidden, never time with `rAF` deltas | GFX §11, §16 |
| R21 | NEVER use `alert`/`confirm`/`prompt`; use `<dialog>` | GFX §8, §15 (P) |
| R22 | MUST keep share text spoiler-free (no letters, numbers or positions), URL-free, with a text alternative | GFX §12 |
| R23 | NEVER leave a full but wrong board silent ("Not quite: N cells are wrong" + Check); NEVER bind Ctrl+R | GFX §8, §10 |

**Colour, art, layout**

| # | Rule | Source |
|---|---|---|
| R24 | MUST pass `audit()` on the final 8-bit hex, unrounded, +0.02 margin, as a release gate: ink 7:1 on bg, surface, board, cellAlt, every region; text 4.5:1; outlines, focus, borders, rims 3:1; glyphs 4.5:1 | PTH §1.4, §1.9, Impl. 2 |
| R25 | MUST give every piece a rim and a glyph; no state depends on hue alone | PTH §1.8; VAD §4 |
| R26 | MUST read well with `data-theme` light, dark or unset; dark is re-solved, not inverted | PTH §1.7 (P); VAD §6 |
| R27 | NEVER put pattern, grain, gloss or gradient behind text; NEVER animate filtered or blended elements; no per-cell 3D flips past ~300 cards | PTH TL;DR 11, §3.5 (P) |
| R28 | MUST use only `data:`, `blob:` or own-file images, single-quoted SVG data URIs; avoid `ctx.filter`, `CSS.paintWorklet` | PTH TL;DR 10 |
| R29 | NEVER ship APCA code, name or logos; dev-time use only after legal sign-off | PTH §1.5 |
| R30 | MUST rename inlined subsets of Lilita One, Righteous, Lexend (Reserved Font Names) and keep the OFL notice | PTH §4.1 |
| R31 | NEVER use emoji icons, big soft shadows, Bricolage Grotesque or machine-default palettes (pale blue-grey + timid blue; cream + serif + rust; navy + amber/neon; purple gradients) | PTH §1.7, §3.6 (P) |
| R32 | MUST keep the board flat (material on frame, ground, bands only); all non-title text on the board colour; decoration ≤ 1.35:1 vs bg; nothing covers the board | VAD §2.1, §3.1 |
| R33 | MUST key rim, ink and ring colours to the surface (`rimFor`), not the theme mode | VAD §4 |
| R34 | MUST give every state two cues: givens weight + colour, conflicts notch + sentence, selection fill + ring | VAD §3.1 |
| R35 | NEVER promise 44 px cells with 1 px layout gaps and a thick frame (draw lines as an overlay); NEVER text < 13 px (P) | VAD §2.3–2.4 |
| R36 | NEVER set timers or counters in DM Sans, Lexend, Fredoka or a display face; never rely on `slashed-zero`, `case`, `ss*` from Google-served files | VAD §5 |
| R37 | NEVER squash rigid materials or run more than one board animation at once | VAD §8 |
| R38 | MUST give colour-as-content puzzles a numbered or lightness-only mode | VAD §4 |
| R39 | NEVER clone: no impossible-architecture heroine, Baba-style rule blocks, Tube roundels or line colours, mascot silhouettes, named tartans, brand or feature names (Wordle, Streak Freeze), the green/yellow/grey grid as identity, or Radix/Leonardo/Material theme names | VAD TL;DR 14; GFX Don't 5; PTH §1.9, §2.7 |

---

## 3. Key numbers and facts

**Difficulty, generation and playtesting (PDT, all H)**

- **4×4 nonogram census** (65,536 pictures): 13,174 ambiguous, 51,234 line-solvable, 1,128 unique but needing one-cell probing, 0 deeper. An independent re-implementation reproduced these counts.
- **Random pictures at 55% fill** (line-solvable / ambiguous / probe-only): 5×5 82.7 / 16.5 / 0.8%, 8×8 76.4 / 22.6 / 1.0%, 10×10 71.0 / 27.8 / 1.3%.
- **Sudoku, correlation with human solve time:** number of givens r = 0.25/0.27; SFRD model of human steps 0.84/0.95. Lesson: grade by modelled human steps, not by clue count.
- **Four difficulty axes** (GO games): number of solutions, steps, options per moment, and mechanics required.
- **Aha dosage:** "No a-has is dull, one a-ha is fun, two a-has is a stretch, and three a-has is a slog."
- **Curation ratios:**
  - Patrick's Parabox shipped 364 puzzles from 600+ drafts.
  - Islands of Insight prototyped ~45 puzzle types and shipped 24. Logic grids were ~25% of puzzles but most of the engagement.
- **Playtesting:**
  - Traynor ran ~15 narrated full-game sessions without hitting diminishing returns.
  - Pusey used 12–15 players and two measures.
  - The target is 1–2 minutes stuck, then the aha.
- **Two-solver delta:** a level needing 17 moves under the real rule but 1 with the rule lifted proves the rule matters. `curate` flags a level when relaxed ≥ 0.5 × intended.

**Timing, easing and sound (GFX)**

| Item | Value | Conf. |
|---|---|---|
| Limits | 0.1 s instant / 1 s flow / 10 s attention; ~100 ms feedback; 200–300 ms modal; 400 ms "very slow" | H |
| `PZUx.MOTION` (ms) | press 80, select 100, place 140 (easeOutBack), slide 120, merge 200, error 300, lineDone 350, toast 200/150, dialog 250/180, winCascadeMax 900, winPanelDelay 700 | code |
| Easings | M3 `(0.2,0,0,1)`, decelerate `(0.05,0.7,0.1,1)`, accelerate `(0.3,0,0.8,0.15)`; easeOutBack `(0.34,1.56,0.64,1)` | H |
| Precedent | 2048: 100 ms slide, 200 ms pop. Tatham: 130 ms slide, completion flash 0.13–0.7 s | H |
| Micro-interactions | press 0.96 / 80 ms; place 0.85→1 / 140 ms; shake 6 px × 3 cycles / 300 ms, then a 250 ms tint; drag starts after 6–10 px; duplicate taps within 250 ms ignored; 6–12 particles, 400–600 ms | L |
| Win | ripple steps 45 ms per Chebyshev ring, each cell 1→1.08→1 over 320 ms; arpeggio C5–C6 notes 85 ms apart; dialog at 703 ms (302 ms with reduced motion). On large boards open the dialog at `max(700, 150 + maxDelay + 320)` ms | H; formula L |
| `PZSfx` | 11 recipes peaking at −27.0 to −12.3 dBFS; 12-voice stacks at full volume peak at −6.6 to −3.7 dBFS; ±12 cent detune; 35 ms gap between repeats of a sound; 12-voice cap; volume 0.7; `maxGain` ≤ 0.9 | H [M5] |
| Haptics, undo, idle | 10 / 15 ms pulses; holding Undo repeats at 8–10 steps/s after 400 ms; the timer pauses after 60 s idle; a ghost hand appears after 6–8 s idle, at most twice | L |
| Device APIs | vibrate works only in Chrome Android, after a tap on the frame. Clipboard `writeText` fails without `allow="clipboard-write"`, even in a click | H (clipboard: headless desktop Chrome) |

**Engagement (GFX):** Duolingo's streak animation +1.7% 7-day retention, two freezes +0.38% daily actives (H). Puzzmo: a 30 s hint penalty "can be a deterrent", so v2 uses a 3-hint cache; streaks "unhealthy", repair after 3 days in a row (H). Wordle: "three minutes … a day", local midnight (H). Juul & Begy: juice valued but changed no measured construct (M).

**Colour (PTH, VAD; all H unless noted)**

- **JND:** ΔEOK 0.02.
- **Generator:** 2.6–2.9 ms per theme; 86.1% pass on the first draft.
- **Dark-mode worst cases:** ink 9.39:1, muted 6.67:1, glyphs 4.87:1, rims 7.02:1.
- **Re-roll bars:** pieces ΔEOK ≥ 0.10 for normal vision and ≥ 0.04 under protan/deutan simulation; regions ≥ 0.03.
- **Tol bright (6 colours), minimum ΔEOK:** 0.180 normal, 0.090 protan, 0.085 deutan. Okabe–Ito: 0.156, 0.090, 0.079.
- **Colour-vision deficiency** affects about 1 in 12 men.
- **Peak-chroma lightness:** yellow ~0.97, red ~0.63, blue 0.45–0.50. Display P3 adds 3–36% chroma.
- **WCAG 2 vs APCA:** a grey pair at 4.5:1 can score only Lc 29.6. Dark grounds need ~9.4–9.55:1 to reach Lc 60 [M].
- **`stateLayer()`:** passed on 1,000 of 1,000 themes, plus 1,400 of 1,400 with forced options.
- **Six worlds:** ink ≥ 7.08:1, conflict ink ≥ 4.51:1, box lines ≥ 3.85:1, bevels ΔEOK 0.049–0.189.
- **Catalogue twins:** 489 of 1,000 seeds had a theme within ΔEOK 0.04 on key colours; only 4 were full-look twins.
- **Size:** a resolved theme is ~3.3 KB of JSON or 3.2 KB of CSS.

**Phone layout maths (VAD)**

- 360 px minus 2 × 16 px gutter minus 2 × 8 px frame (`clamp(8px,2.2vw,14px)`) leaves **312 px**. That fits 7 × 44 px columns only with no layout gap (6 with 1 px gaps) [H].
- The platform starter's gutter, `max(5vw,16px)`, is 18 px at 360 px. The board then gets 308 px: exactly 7 × 44, with no slack [H].
- Columns at 44 px by viewport: 320 px → 6, 360–400 px → 7, 412–430 px → 8.
- 9×9 boards get 34 px cells at 360 px and 38 px at 400 px.
- Digits are 56% of the cell. Pencil marks (3×3, ≥ 13 px) need cells of at least 49 px, so 6 columns fit at 360 px but 7 do not.
- Line weights: cell 1 px, box 3 px (2 px under 40 px cells).

**Fonts (VAD, H)**

- None of 46 Google-served families includes `zero`, `case` or `ss01`–`ss20`.
- Tabular digits via `tnum`: Figtree, Atkinson Hyperlegible Next, Inter, Rubik, Outfit, Baloo 2. By default: Nunito, Nunito Sans, IBM Plex Sans. **None:** DM Sans, Lexend, Fredoka, Quicksand, Comfortaa, Patrick Hand, all display faces.
- Variable woff2: Atkinson Hyperlegible Next 33.2 KB, Figtree 19.7 KB; a single-weight request returns 11.8 / 11.1 KB. `text=` cuts display faces by 72–78% and applies to every family in the request.

**Springs (VAD §8):** place ζ 0.606 (9% overshoot, 340 ms), settle 0.808 (1.3%, 531 ms), pop 0.454 (20.2%, 585 ms), wobble 0.313 (35.5%, 994 ms). `SQUASH`: felt .10, wood .08, paper .04; rigid materials 0.

---

## 4. Decisions already made, and recommended defaults

**Levels and content (PDT, GFX)**

- **Level manifest:** `{id, idea, purpose, uses[], tier, solutionLength, intendedReplay}`. The daily comes from a pre-reviewed library chosen by date seed, never generated live. Add an optional "hard" shelf (PDT Implications).
- **One uniqueness regime per template, stated up front** (PDT §4):
  - deduction: unique and graded;
  - spatial: the idea is unique, and shortcuts are blocked or turned into their own levels;
  - optimisation or sandbox: many solutions, scored against a histogram.
- **Grant's audience-first rules:** "Obvious goals", "No intransparencies", "Visible progress", "Rules on screen when needed", "Lots of easy & fast content" (PDT Implications).
- **First five puzzles** (GFX §7, L):
  0. One or two moves; the one interactive element pulses twice; at most a 2–4 word goal.
  1. Exactly one legal move per step.
  2. Two or three steps of reasoning.
  3. A twist.
  4. A normal easy puzzle; the full UI appears here.

  Full rules sit in a "How to play" `<dialog>`.

**Game feel (GFX)**

- **`feel` config block:**
  ```js
  feel: { juice: 'calm'|'lively', sound: true, haptics: false,
          timer: 'relaxed'|'timed'|'off', checking: 'rules'|'off'|'answers',
          hints: { cache: 3, refillSec: 30 }, streak: { repairDays: 3, restDays: 2 } }
  ```
  `calm` means juice layers 0–3; `lively` adds particles and the combo ladder.
- **Intensity ladder:** tick < place < conflict < line complete < solved. Only the win moves the whole board.
- **Hint ladder:** Where (a region) → Why (the rule) → Which (the cell pulses) → What (the value and its reason; the solve is marked "with help") → Check (a count first) → Reveal (added to the undo chain; no celebration).
  - Grant's Foresight hint stores a human solve order and points at the earliest unfilled step or mistake. Pair it with a "check my work" button.
  - Claude (`sample`) may only reword hints that the solver produced.
- **Settings defaults:** sound on at 70%; motion Auto, Reduce or Full; colours Standard or High contrast, with shapes always on; timer shown; checking set to Rules; haptics off, with a test buzz when enabled; theme follows `data-theme`; Reset sits behind a `<dialog>`; everything persists.
- **Result panel:** time, moves, hints and mistakes stated neutrally, plus stats, Copy, Next or a countdown, and Review. No upsell.
- **Daily and streak:**
  - The day starts at local midnight and is numbered with `Date.UTC` from the local date.
  - Show the streak from day 2, in the result panel only.
  - Playing 3 days in a row repairs a broken streak.
  - Earn one rest-day token per 7 days; hold at most 2.
  - Archive plays never count towards the streak.

**Theming and art (PTH, VAD)**

- **Theme knobs:** `THEME = {seed, hue, scheme, ground, voice, material}`; `makeTheme` re-solves and re-audits from them.
  - Daily and one-off games ship the resolved `toCSS()` plus a comment with the seed and `gen`.
  - Hand-edited hex is re-audited at boot, and a failure names the weak pair in one plain sentence (PTH §4.3).
- **Scheme weights [L]:** analogous 35%, mono 20%, split 20%, triad 15%, complement 10%. Large areas stay near the dominant hue; small figures take the contrast hues.
- **Series constants (`SERIES`):**
  - Layout: title, then the housing (board plus status plate), then controls.
  - Housing: frame `clamp(8px,2.2vw,14px)`, 2 px top bevel, 3 px bottom bevel, 2 px rim, flat shadow `0 6px 0 -1px`, light from the top left.
  - Type: Figtree for UI; Atkinson Hyperlegible Next for numbers, with `tabular-nums` where they change; one display face per world for titles only.
  - Pieces: Tol bright colours paired with six shapes (circle, triangle, square, diamond, star, plus).
  - UI motion: 180 ms `cubic-bezier(.2,.8,.2,1)`.
  - The mark is drawn in `--ink`.
- **Worlds** (VAD §3.3, §9.1; "Fits" is L). Night rule (L): emissive materials brighten, reflective ones darken.

  | World | Material | Display face | Fits |
  |---|---|---|---|
  | workshop | wood | Lilita One | sliding, pushing |
  | notebook | paper | Kalam | pencil logic, nonograms |
  | glaze | ceramic | Fraunces | Latin squares, tiles |
  | signal | enamel; box lines are cloisonné wires | Bungee | regions, map colouring |
  | nightmarket | neon tubes | Tilt Neon | loops, paths |
  | chalk | slate | Caveat 700 | arithmetic, kids |

  PTH adds felt (card tables) and metal (consoles). Choose the material to suit the mechanic; it sets the motion verb, sound verb and night behaviour.
- **Process:**
  - Build a grey-box mechanic, pass the audits, then dress it (Hitman GO's method).
  - The start position is the poster and the gallery thumbnail.
  - Contact-sheet every world × mode × 360/1240 px before release.
  - Keep a theme registry and reject seeds within ~0.06 ΔEOK of recent releases, or step the hue by the golden angle `(n × 137.508) % 360`.
  - Identify themes by `seed` + `gen`.

---

## 5. Reusable assets inventory

Self-tests re-run here: sfx "OK (11 recipes)"; ux "OK"; theming "self-test passed"; kit "all checks passed" (`stateLayer` 400/400 at 4.3 ms).

| Asset | Exports | Status |
|---|---|---|
| `research/design/game-feel-and-ux.sfx.js` → `PZSfx` (383 lines) | `createSfx({volume,muted})` gives `play(name,{step,delay})`, `unlock()`, `muted`; also `renderInto`, `recipes` (tick, pick, place, remove, undo, redo, error, hint, chime, win, stuck), `pentaMidi`, `midiToHz`, `FLOOR` | Tested. The voice-release bug was fixed in verification. Safari first-tap behaviour is unverified |
| `research/design/game-feel-and-ux.ux.js` → `PZUx` (265 lines) | `EASE`, `MOTION`, `motion(kind,reduced)`, `shakeKeyframes`, `rippleDelays`, `shareText` (throws on unknown tokens, returns `.alt`), `updateStreak`, `createHintCache`, `createPlayTimer`, `formatTime` | Tested; no defects |
| `research/design/procedural-theming.code.js` → `PuzzleTheme` (679 lines, 20.7 KB gzipped) | `makeTheme`, `audit`, `machineDefault`, `RULES`, `QUALITY`; colour maths (`oklch`, `contrast`, `deltaEOK`, `CVD`, `onColor`, `solve`, `cusp`, `maxChroma`); `toCSS`, `toDTCG`, `THEME_SCHEMA`, `validate`; `truchetSVG`, `textureRGBA`/`textureField`, `weaveSVG`, `poissonDisk`, `flowFieldSVG`, `isoBoxSVG`, `critterSVG`, `identiconSVG`, `rosetteSVG`, `grainSVG`, `housingCSS`, `svgDataURI`; `xmur3`, `sfc32`, `ihash` | Tested up to 2,000 seeds. Known issues: `maxChroma` underestimates near pure blue (documented); forced `ground:'white'` with hue 195° or 210° throws |
| `research/design/visual-art-direction.kit.js` → `PuzzleArt` (529 lines, 18 KB gzipped; needs `PuzzleTheme`) | `SERIES`, `WORLDS`, `PIECES`, `STATE_RULES`; `auditStates`, `auditWorld`, `stateLayer`; `boardFit`, `maxCols`, `regionEdges`, `boxRegions`; `springLinear`, `SPRINGS`, `squash`, `SQUASH`, `boilFrames`, `hypotrochoid`; `woodSVG`, `paperSVG`, `slateSVG`, `neonTube`, `housingPlusCSS`, `pieceSVG`, `rimFor`; `worldCSS`, `specimenHTML`, `GOOGLE_FONTS_HREF` | Tested. The `stateLayer` early-exit bug was fixed |
| `lintProgression(levels,{prereq,coreq,maxNew=1,minReuse=2})` (PDT §7.4) | — | Node-tested, but it exists **only inside the .md**: extract it [inference] |
| `curate(puzzle,k)` (PDT §9.3) | — | Node-tested, with two edge cases fixed. Also only in the .md. Use it with `research/algorithms/shading-region/nonogram.js` |
| Snippets | `playWin`, `copyResult`, `haptic` (GFX); the theme boot code with `MutationObserver` and blob revoke (PTH §5); `stateLayer` to CSS variables with a fallback seed (VAD §3.2) | Headless Chrome (GFX); node stubs only (PTH, VAD). `playWin` needs the large-board delay fix |
| Data and checklists | Okabe–Ito hexes (GFX §15); Tol bright `#4477AA #EE6677 #228833 #CCBB44 #66CCEE #AA3377` (BSD-3); 8 `TYPE_PAIRS`; 36-question critic checklist (PDT §12); juice checklist and patterns P1–P20 (GFX); world-bible template (VAD §9.2) | Ready to copy |

GFX says to ship `PZSfx` and `PZUx` next to the engineering report's `PZDom`, merging their audio-unlock code. [inference] The kit's colour helpers partly duplicate `PuzzleTheme` and should be de-duplicated in the core library.

---

## 6. Conflicts and corrections

**Between reports**

1. **Piece colours.** PTH: per-seed piece hues ("Varied: hues"; bars 0.10 normal, 0.04 simulated). VAD: "Piece alphabet: Tol bright × six silhouettes" is a series constant (0.180/0.090/0.085). [inference] Tol has about twice the CVD margin.
2. **Rims.** PTH dark mode: "Rims flip from dark outlines to light edges" (by mode). VAD: "Key them to the surface"; a mode-keyed rim measured 1.09:1 on the nightmarket light board.
3. **Motion tokens.** GFX: M3 `(0.2,0,0,1)`, place 140 ms easeOutBack. PTH/VAD: 180 ms `(.2,.8,.2,1)` plus a 340 ms `place` spring. The kit's comment says the token is "shared with … game-feel-and-ux.md", but GFX never states it.
4. **Reduced motion.** GFX: "fades ≤ 150 ms remain". PTH `toCSS()`: `--dur: 0ms`.
5. **Pop on rigid materials.** GFX: every placement pops 0.85→1. VAD: ceramic, enamel, neon, slate have `SQUASH` 0 and other verbs (click, snap, flicker, draw-on). [inference] Whether a uniform pop counts as squash is unstated.
6. **Colour-blind palette.** GFX: "High contrast (Okabe–Ito)" setting, orange/blue share squares. VAD: Tol bright, because Okabe–Ito separates less.
7. **Text faces.** PTH `TYPE_PAIRS` use DM Sans and Lexend as text faces and Fredoka as a display face; VAD: none has tabular digits.
8. **9×9 on phones.** House rule 44 px (GFX, VAD) vs 34–38 px cells. The accessibility report prefers zoom; VAD offers AA cells plus a 44 px pad.
9. **Gutter.** Platform: "at least 16px"; its starter uses 18 px, leaving no slack (VAD VL 2).
10. **`light-dark()`.** The platform starter uses it; the companions emit plain blocks for Safari < 17.5. Both valid.
11. **Undo.** PDT: undo "enables Monte Carlo play". GFX: unlimited undo. [inference] Resolve by level design (Q9), not by capping undo.
12. **Mistake budget.** Koster's rule assumes one; GFX keeps strikes for an opt-in strict mode. [inference] Grouping templates must choose.
13. **Critter view.** Platform: "side view or cropped close"; `critterSVG()` draws front views, so crop them.
14. **Generator robustness.** PTH: no failures after retries over random seeds. VAD: forced white ground at hue 195° or 210° throws.

**Corrected in verification (use the corrected form)**

- **PDT:** generation is not "bad for spatial"; Fractal Match is not described as generated; Wilson says "one 'aha' step"; "shun unique solutions" is the interviewer's phrase; red-herring definitions fixed.
- **GFX:** stack peaks −6.6 to −3.7 dBFS, not −7.9; voice-release bug fixed; the ios-haptics "patched in 26.5" note is gone since v3.2.0; NN/g ease-in claim corrected.
- **PTH:** blue cusp L 0.452, C 0.313; APCA worst cases Lc 29.6 / 32.0; dark ink on all grounds Lc 87.5; APCA commercial-use clause added; orange-blue is preferred, not harmonious; Trax trademark claim removed; blob-URL leak fixed.
- **VAD:** `success` failed the board on 105 of 400 themes (4.15–4.49:1) before the fix; Inter's list is GSUB only; `text=` covers every family in a request.

---

## 7. Open questions and gaps that matter

**Decide now:** Conflicts 1–5 and 8 above. Also whether to self-host renamed font subsets to get `zero`/`case`; nobody has found out whether Google strips them as a policy (VAD OQ2).

**Probe on real devices.** All evidence so far is from headless desktop Chrome.
- Vibrate in the Claude Android WebView.
- `clipboard-write` on each surface.
- Whether the iOS silent switch mutes audio.
- Safari's first tap: `play()` may return `false` (GFX OQ1–4, 9).
- Filter and `blob:` textures on iOS and the Claude apps.
- Whether `data-theme` is set at load and changes live.
- Cross-engine hex determinism (PTH OQ2–4; VAD OQ3).

**Evidence gaps**
- There is no in-artifact metric for "aha" or difficulty, and no telemetry. How many playtests does a ~20-level pack need? (PDT OQ4, 7)
- Pelánek's results cover Sudoku only (PDT OQ6).
- Evidence on calm juice is thin; a calm-vs-lively A/B test through `db` is proposed (GFX OQ6).
- Scoring (par, stars, points) is not analysed (GFX Gaps).
- The haptic values and the design floors (decoration 1.35:1, bevel 0.03, peer 0.022–0.05, selection 0.085) are editorial. No colour-deficient players were tested and there is no tritan simulation (VAD OQ4–5).
- Streak-repair semantics are untested (GFX OQ8).

**Legal:** APCA's licence and patent status; transit-map styling; tartans; the Trax and Black Path Game names (PTH OQ1, 8–9; VAD OQ8).

**Missing inputs:** Lavelle's essays, Juul's book, Kim's essays and thinkygames.com articles; art statements for Snakebird, Two Dots, Islanders and I Love Hue; recipes for gradients, skies and layered scenes; a UI-icon system (PDT, PTH and VAD Gaps).

---

## 8. Where to read more

- **PDT:**
  - §2 anatomy and aha; §3 fairness; §4 uniqueness regimes; §5 the eight virtues and noise.
  - §6 interaction matrix and idea strategies.
  - §7.1 difficulty axes and the Pelánek table; §7.2 ordering; §7.3 teaching; §7.4 `lintProgression`.
  - §8 red herrings; §9 generate vs hand-make; §9.1 techniques; §9.3 `curate`.
  - §10 playtesting; §11 principles; §12 the 36-question checklist.
- **GFX:**
  - §1 juice evidence and the action-to-calm table; §2 timing tables; §3 micro-interactions with sound, haptic and accessibility columns; §4 win sequence.
  - §5 haptics; §6 Web Audio and the `PZSfx` table; §7 onboarding.
  - §8 checking; §9 hints; §10 undo; §11 timers.
  - §12 sharing; §13 dailies; §14 streaks; §15 settings; §16 pause.
  - "Juice checklist"; "UX pattern library" (P1–P20).
- **PTH:**
  - §1.1–1.3 OKLCH, cusps, harmony; §1.4–1.6 WCAG and APCA; §1.7 dark mode and the machine-default detector; §1.8 colour-vision deficiency; §1.9 token contract and pipeline.
  - §2 textures; §3 illustration, housings, icons.
  - §4 brand constants, schema, remix contract; §5 boot snippet.
- **VAD:**
  - §1 lessons from acclaimed games and the seven principles.
  - §2 value ladder, overlay lines, digits, touch maths.
  - §3 states, `stateLayer`, worlds; §4 pieces; §5 fonts; §6 night.
  - §7 illustration; §8 springs and boil; §9 housing, series constants, world bible, contact sheet.
- **Outside this folder:**
  - `research/engineering/html5-puzzle-engineering.md`: PZDom, store, `Date.UTC`.
  - `research/engineering/accessibility.md`: §6 colour-vision deficiency, §7 zoom, §10 motion.
  - `research/platform/capabilities-and-rules.md`: click-gated APIs, `<claude-share>`, `db`.
  - `research/algorithms/shading-region/nonogram.js`.
