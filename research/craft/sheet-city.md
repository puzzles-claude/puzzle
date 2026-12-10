# Sheet City: craft study

Studied 2026-12-10. Source: the user's private "Make your own" copy of "Sheet City" (stored file `/tmp/claude-0/s/745098434361/scratchpad/refs/sheet-city/index.html`, 2,764,114 bytes). Someone else wrote it. The excerpts below are quoted only as evidence for this study. **Do not reuse its code or assets in @puzzle.**

Method:
- Static measurement with scripts. A skeleton copy has every base64 blob replaced by a placeholder; the full JS/CSS was read in that copy.
- The embedded poster and video were decoded and frames extracted with ffmpeg.
- The page ran in the real artifact viewer (frame-emulator, shell `faf5880affd7`, runtime `8c27e07157be02c7`, HeadlessChrome 158) on ports 5961/5962. Viewers owner and anon; widths 390, 768 and 1240; light and dark; plus exploratory steps.
- Labels: **[obs]** observed here; **[code]** read in the source; **[inf]** inference.

**What I could not see live.** WebGL is off in the emulator. Every viewer therefore got the page's own "unsupported" screen, not the 3D city [obs].
- Evidence for the real experience comes from two places: the page's own embedded recording (an 11.2 s capture of the real build, plus a poster still), and the source.
- I also mounted the plain-DOM spreadsheet outside the canvas as a debug view. This let me exercise its formula engine and keyboard handling. That view is labelled "debug" below. Users never see it.

---

## TL;DR

- **It is a toy, not a puzzle.** A real 14×14 spreadsheet, a gelato stand's year, is drawn as a miniature city on a desk. Each number cell is a building one storey tall per 1,000. A loss digs a red pit. Edit a cell: dependent buildings rise or fall, and light runs along the "streets" to them.
- **Concept discipline is the premium core.** Every visual channel encodes data:
  - height = value; red excavation = loss;
  - façade style = row type (glass ribbons for totals, tall bays for profit);
  - lit windows = how good that month is.
  - Nothing is decoration only. Even the props (a pencil, a gelato cup) explain the scale and the subject.
- **The first 10 seconds are directed like a film.** It opens flat on January, "plainly a spreadsheet, for a blink". Then the city erupts in a left-to-right wave while the camera swoops low through the streets. A modelled pencil types `1200` into January's rent, and the January loss pit (−340) rises into a green +860 building with a count-up. The camera pulls back and a single hint pill appears. Any input skips to the end.
- **Juice that teaches.** A change travels from the edited cell to each dependent at 950 sheet-px/s, sorted by distance. Each dependent waits for the light, then flashes, springs and counts its number up over 0.55 s. The animation *is* the explanation of formula dependency.
- **The sound is music, not SFX.** Value maps to a 13-note G-major pentatonic, so cascades become arpeggios. Everything is synthesised (no samples), with a generated reverb, a compressor, an 8-voice cap and duplicate thinning. Offline render measured: peak −10.5 dBFS, tail 1.13 s [obs].
- **Physically plausible miniature art.**
  - One low warm "window" light, PCSS-style soft shadows (2048 map, 8-tap blocker search + 12-tap disc) and height-grid ambient occlusion.
  - Card-stock grain, parapets, plinths and roof plant.
  - Tilt-shift depth of field that focuses on whatever the pointer is over, with **live text masked out of the blur**. Then a vignette (22 %), an S-curve (20 %) and dither.
- **The rules always favour legibility.** Roofs take less shadow "so their numbers stay dark on light". Half-hidden numbers fade out whole ("all or nothing: never a ghost"). Figures are IBM Plex Sans Condensed 600 at 26 px, tabular, with a true minus sign.
- **Engineering polish:**
  - render-on-demand with dirty flags; fixed 1/120 s substeps; adaptive resolution (quality ×0.8 down to 0.5 after 24 slow frames);
  - a cap of DPR 2 and 4.2 MP;
  - instanced boxes, so one unit box draws all 143 towers;
  - feature detection rather than browser sniffing;
  - its own ray-pick that cross-checks the browser's hit test;
  - QA hooks (`window.SheetCity.advance/settle/project`, `#still`, `#rec`). It recorded its own promo video deterministically at 1/30 s.
- **The cost is that it only runs on desktop Chrome/Edge 157+ or the Claude desktop app.** It needs HTML-in-Canvas plus WebGL2 and blocks phones outright (`computerOnly`). Everyone else gets a well-made fallback screen: title, autoplaying muted loop video, one line of advice and "What is this?".
- **It would fail our standards on size:**
  - 95.4 % of the file is base64 blobs, and 85.0 % is the fallback video alone (2.35 MB of base64).
  - The code is 119 KB; the CSS is 7 KB.
  - The 2.5 MB single line makes "Make your own" edits by Claude expensive.
- **It would also fail on accessibility, goals and diagnosis:**
  - No grid roles, no focusable cells and no live announcements.
  - No goal, win state, persistence or visible undo.
  - The fallback names the wrong cause when only WebGL is missing [obs].
- **It is a good model for @puzzle's** opening demo, cause-and-effect propagation, musical feedback, legibility rules and minimal chrome. It is a bad model for size, reach and accessibility.

---

## Anatomy

### Where the 2.76 MB goes [obs: `scripts/anatomy.py`]

| Part | Bytes in file | % of file | Decoded |
|---|---:|---:|---|
| Fallback video, `data:video/mp4;base64` | 2,350,272 | 85.0 % | 1,762,702 B: H.264 High, 1280×660, 30 fps, 11.2 s (336 frames), 1.26 Mb/s |
| Fallback poster, `data:image/jpeg;base64` | 170,480 | 6.2 % | 127,860 B baseline JPEG, 1280×660 |
| Inter variable (wght 100–900), woff2 | 64,344 | 2.3 % | 48,256 B; 230 code points (Latin-1 + punctuation + U+2212) |
| IBM Plex Sans Condensed SemiBold, woff2 | 26,424 | 1.0 % | 19,816 B |
| IBM Plex Sans Condensed Bold, woff2 | 25,804 | 0.9 % | 19,352 B |
| **All blobs** | **2,637,324** | **95.4 %** | 1,977,986 B; base64 overhead ≈ 659 KB |
| JS, 4 classic `<script>` blocks | 119,002 | 4.3 % | gate 20,277; sound 5,683; sheet 18,057; WebGL scene 74,985 (GLSL ≈ 18.5 KB of it) |
| JS comments | ≈ 10,435 | (8.8 % of JS) | Mostly one-line "why" comments |
| CSS (one `<style>`, without the font data) | 7,344 | 0.3 % | Plus about 6.6 KB of shadow-DOM CSS inside the gate script |
| HTML markup outside script/style | 606 | 0.02 % | Title, one meta, `#stage`, canvas, hint, link |
| Inline SVG | 2 × 186 | – | The same 12×12 "↗" arrow |

The line structure makes editing hard: the whole video and poster sit on **one 2,520,959-character line** (line 1085), inside the `gateOptions` object literal.

### Document and platform surface
- **A fragment, not a full page** [obs].
  - The stored file starts `<title>Sheet City (Copy)</title><meta name="claude:viewport-fit-sides" content="cover"><style>…`. It has no doctype and no `<html>`, `<head>` or `<body>`.
  - The viewer served it normally; the parser builds the head and body.
  - The " (Copy)" suffix comes from "Make your own".
- **Metas.** There is only one, `claude:viewport-fit-sides`; see "Platform facts" below. There is **no `claude:search`**, **no `artifact-thumbnail` link** and no viewport meta.
- **Libraries and CDNs.** None. There are no external requests at all.
  - The one external URL is the "What is this?" link to another claude.ai artifact, `https://claude.ai/artifact/7cCNqKnoFSoib9SuNLB3vk` (an explainer).
- **Platform APIs.** It uses no `window.claude`, no db, room, sample or tts, and no storage at all [code].
- **Fonts.** Inter Variable (UI and labels) and IBM Plex Sans Condensed 600/700 (numbers) are base64 woff2 `@font-face` rules with `font-display: block`.
  - They are renamed `'Inter Sheet'` and `'Plex Cond Sheet'` so they cannot collide with installed copies.
  - Start waits for `document.fonts.load()` of the 4 faces, with a 1.5 s cap, before the sheet texture is first captured.
- **Browser features.** It uses **HTML-in-Canvas**: `<canvas content="drawable" layoutsubtree>` with the live DOM table as its child; `canvas.requestPaint()` / `onpaint`; `gl.texElementSubImage2D(…, sheetEl, …)` to upload the DOM as a texture; and `canvas.updateElementGeometry(sheetEl, {canvasTransform})` so the browser's hit testing follows the 3D projection.
  - It handles two generations of the API (`texElementImage2D` / `layoutsubtree` for Chromium before 157).
  - It probes at run time which placement mode the build honours: it moves the element by (37, 53) and checks whether its box follows.

### CSS architecture
- **Tokens on `:root`:** `--ink #1b2333`, `--ink-soft #5d677c`, `--paper #fff`, `--backdrop #3c4a4c`, `--grid #d5dae4`, `--chrome #eef0f5`, `--accent #2b5cff`, `--loss #b3261e`. Font stacks are `--num` and `--font`. The page sets `color-scheme: light` and has **no dark theme**, by design: it is an object on a desk.
- **Layout.** `#stage` is `position:fixed; inset:0`. The canvas fills it. The 1404×870 px sheet is a fixed-pixel table (`table-layout: fixed`): 92 px columns, a 168 px label column and 60 px rows.
- **Row-group fills** carry the meaning:
  - income `#edf2ff`, with its total row `#c5d5ff`;
  - costs `#fff2e3`, total `#ffd6a8`;
  - profit `#c4eed6`;
  - loss cell `#ffd0cf` with ink `#b3261e`.
- **The selection frame is drawn *inside* the cell** (`inset: 7px; border: 3px solid var(--accent)`), "so that on a building it is on the roof and not on the street" [code comment].
- **Only two overlay elements, "the two things outside the artwork":**
  - a bottom hint pill: `rgba(255,255,255,.84)`, radius 999, `font: 550 13px/1.2`, a 1 px ring at `rgba(27,35,51,.10)` plus `0 4px 14px -6px` shadow, fading in over 0.6 s;
  - a top-right "What is this?" pill, 36 px tall.
- **Safe areas.** `padding-left/right: max(0px, env(safe-area-inset-left/right))` on `body`, and `env(safe-area-inset-top/bottom)` on both pills.

### Rendering and art pipeline (WebGL2, all procedural) [code]
- There are **no sprites and no textures except the live DOM sheet.** Everything is generated:
  - Towers, the sheet slab and the desk are one instanced unit box; per-instance data is `rect, y0/y1, flash, selected, tintUV` (10 floats).
  - Roof plant, podium and mast are the same box redrawn in "kit" modes 1–4 and appear only above height thresholds: plant > 2 storeys, podium > 5, mast > 9.
  - The pencil and the gelato cup are lathe meshes (`tube`, `disc`, `ball`) with per-vertex colour plus gloss.
- **Passes:**
  1. a sun shadow map, 2048² depth, re-rendered only when heights change;
  2. a gradient sky background;
  3. a 4× MSAA scene;
  4. pencil and cup;
  5. blended "glass lids" that keep a loss's number at sheet level over its pit;
  6. resolve;
  7. a lens post pass.
- **Lighting:**
  - linear-space albedo `pow(c, 2.2)`;
  - a sun colour `(1.22, .95, .52)` over sky `(.36, .43, .62)` and bounce `(.52, .43, .33)`;
  - a "window pane" mask so the sun lands as one big soft patch on the desk;
  - PCSS-like soft shadows;
  - ambient occlusion from the 3×3 neighbouring tower heights;
  - Fresnel sky reflection in the windows;
  - a soft shoulder tone curve above 0.8.
- **Façades are data:**
  - "Storeys are real: one per 1,000. Total rows are glass ribbons, profit has tall bays, the rest punched windows."
  - The share of lit windows comes from that month's profit (`clamp(profit/5 storeys, .015, .17)`): "more lights on in a good month".
- **Post:** depth of field with 16 golden-angle taps, focused on the hovered or edited cell, with the text mask excluded; a 20 % S-curve; a 22 % vignette; ±0.007 dither.
- **Palette in the poster** [obs: pixel samples of `poster-home-view.jpg`]: desk `#45595a` (dark teal cutting mat with a faint printed grid that continues the sheet's lines); pastel tower tints taken straight from the cell fills (income roofs ≈ `#c6ccec`, profit ≈ `#cbe6d3`, loss pit ≈ `#ca7a79`); a yellow lacquer pencil and a pink, pistachio and vanilla gelato cup as the only saturated props.

### Animation system [code]
- **The clock and simulation step:**
  - Everything runs on one animation clock: `dt = min(0.05, frame time)`, split into substeps of at most 1/120 s.
  - The intro is scripted on that clock (`later(ms, fn)`), not with `setTimeout`, so it pauses and records deterministically.
- **Towers are springs.** Stiffness is 130. Damping is 10.5 during the opening eruption (damping ratio ≈ 0.46, bouncy) and 15 afterwards (≈ 0.66). Overshoot never crosses zero: a tower must not dip into a fake "loss".
- **Camera** tweens use quintic smootherstep `t³(6t²−15t+10)`, with an optional quadratic Bézier "via" point for the swoop.
- **Numbers count up** with ease-out cubic over 0.55 s, rounded to tens, *after* the travelling light arrives.
- **Other smoothing:**
  - flashes decay as e^(−2.6t);
  - rings expand over 0.8 s;
  - visibility fades at rate 16/s;
  - focus follows at rate 7/s;
  - orbit inertia decays as e^(−5t).
- **Idle drift** (before the first input): yaw ±0.06 rad on a 28.6 s sine, plus a 3.5 % push-in with a 9 s time constant.

### Sound: `CitySound`, 122 lines, no samples [code + obs]
- **Graph:** input → highpass 90 Hz → lowpass 6.5 kHz → compressor (−20 dB, ratio 12, attack 3 ms, release 140 ms), with a parallel 0.42 s **generated noise-impulse convolution reverb** at 20 % wet. Output gain is 0.57.
- **A note** is a sine plus a "mallet" partial at 4× (rising) or 3× (falling). A rising note scoops up from 0.985 f; a falling note settles from 1.012 f. The envelope is a raised-cosine attack, then an exponential decay, then a linear ramp to exactly 0, so nothing clicks.
- **Cascade control:** at most 8 voices (the oldest fades in 50 ms); the same note within 160 ms is dropped; a minimum gap of 30 ms rises to 85 ms when dense; anything more than 200 ms behind is dropped, not queued.
- **Other sounds:** a key tick at 587 Hz ± 1/6 octave of random detune; select at 392 Hz; slider notes throttled to 70 ms.
- **Silent until the first pointer or key** (`act()` → `unlock()`). The opening demo is silent.
- **Measured** by rendering into an `OfflineAudioContext` through its `_attach` test hook [obs]: peak 0.297 (−10.5 dBFS), RMS −27.4 dB over 3 s, last audible sample at 1.13 s. The 4th, duplicate move call was thinned as designed.

### Input [code + obs on the debug sheet]
- **Pointer:**
  - a 5 px threshold separates a press (select) from a drag (orbit: yaw 0.0045 rad/px, pitch 0.0035 rad/px, clamped to 0.2–1.22 rad);
  - wheel zoom is exponential (×e^(0.0016·deltaY), stronger with Ctrl, so pinch works), clamped to 0.22–1.6× of the flat distance.
- **Its own double-press detection** (500 ms, 8 px), because "the browser's own double-click does not reach elements drawn inside a canvas in every Chrome version".
- **Its own ray-pick against tower boxes cross-checks the browser's hit test** and wins when they disagree (counted in `Sheet.misses`).
- **Spreadsheet keyboard:**
  - arrows, Tab and Shift+Tab, Enter and Shift+Enter (commit and move), F2, Escape, Delete/Backspace, Ctrl/Cmd+Z (undo stack of 200);
  - typing any character on a selected cell starts editing with that character;
  - IME-safe (`isComposing || keyCode === 229`);
  - leaving the window does not commit.
- **Observed on the debug sheet:** click B10 → type `1200` → Enter set January profit −340 → 860 and moved the selection to B11. Ctrl+Z restored `=$B$14` and −340. `=SUM(` showed `#ERR`; `=B2` in B3 showed `#LOOP` and propagated to B2 and B12. Dragging the rent slider to 600 recalculated every month [obs].
- **A cell is selected on load** (B10), so arrow keys work before any click [code].

### Game loop, state and persistence
- **The model** (`Sheet`): 196 cells with `raw`, `val` and `shown` arrays.
  - A recursive-descent formula parser with SUM, AVERAGE, MIN, MAX, ABS, ROUND, absolute `$` refs and ranges.
  - Cycle detection uses a 3-state marker.
  - A full recalculation on each change notifies listeners with `(changed, source, kind)`.
- **The scene** (`start()`) listens to those changes and turns them into height goals, pulses, count-ups and notes.
- **Rendering** happens only when something is dirty: `tick` runs every frame, but `canvas.requestPaint()` is called only if `dirty || uploadNeeded`, and `onpaint` re-uploads the DOM texture only for `changedElements`.
- **Persistence: none.** A reload or a lost WebGL context (which reloads after 600 ms) resets to the seed.

### Accessibility [code + obs]
- **What it has:** the canvas has `aria-label="Sheet City: a spreadsheet whose cells are buildings"`; the range input has `aria-label="Rent per month"`; the editor input has `aria-label="Cell contents"`; the gate's video has an aria-label; focus-visible rings on the links; reduced-motion handling.
- **What it lacks:** no roles (`role=grid/gridcell`), no `tabindex` on cells, no `aria-live`. A change such as "January profit is now 860" is never announced.
- **Small target:** the "What is this?" pill is 133.5×36 px, flagged as a small target in all 12 runs [obs].
- **Reduced motion** (`calm`) does four things:
  - the intro is skipped and heights are set instantly;
  - the travelling light and count-ups are off;
  - the hint shows at once;
  - the fallback video is paused, with controls, showing the poster [obs: `paused:true, controls:true, autoplay:false`].

### Responsive and mobile
- **`cityView()` fits the whole model to any aspect ratio.** It runs 6 iterations that solve for distance and centring so the four sheet corners and every tower top up to 460 px fit within 95 % horizontally and 84 % vertically. It re-homes on resize until the user touches the camera [code].
- **No phone or tablet support.** `computerOnly: true` sends iPhone, iPad and Android to the fallback even if the APIs exist [code]. At 390 px the emulator showed the fallback stacked cleanly, with no horizontal scroll [obs].

### Onboarding and first run
These timings come from the code and match the embedded video.

| t (s) | What happens |
|---|---|
| 0.00 | Camera close and nearly flat on January: a plain spreadsheet (`video-0.0s-flat-open.png`) |
| 0.06 | 2.9 s camera swoop via a low point (pitch 0.02, close to the rows) to the home view |
| 0.09 | The city erupts in a wave: delay 0.048 s/column + 0.020 s/row + 0–0.04 s jitter, springier damping |
| 2.70 | Camera moves close to the Rent row (1.4 s); the pencil glides in (0.95 s) |
| 3.75 | B10 opens for editing; the pencil wiggles as if writing |
| 3.95–4.64 | `1`, `2`, `0`, `0` typed at 230 ms per character |
| 5.20 | Commit; the camera follows down the column. The −340 pit rises into a green building counting 760 → 860 (`video-5.6s-pit-to-profit-countup.png`) |
| 8.20 | 2.2 s pull back to the home view |
| 10.40 | The hint pill fades in: "Click a rooftop, type a number, press Enter" |
| after | Idle drift and push-in until the first input |

- **The first input at any time** calls `stopDemo()`: the script is cleared, the pencil retracts, a half-typed edit is cancelled, the camera tweens home in 1.4 s and the hint appears.
- **The hint hides after the first real edit.**
- **The seed data is a story.** January, February and November are losses (−340, −240, −160) [obs]. The obvious first goal, "make every month green", is never stated, but the data invites it.

### Empty, loading and error states
- **Loading:** nothing visible; fonts are awaited for up to 1.5 s before the first frame.
- **Unsupported:** an `<unsupported-page>` custom element with an open shadow root covers everything and sets `inert` on the other body children.
  - It shows the title, the media (an autoplaying muted looping video; with reduced motion, poster and controls), one line of advice and the "What is this?" link.
  - It has a "full" mode with numbered "How to see it" steps and a "Copy link" button. Sheet City does not use full mode; I rendered it for study [obs: `gate-full-safari-1240.png`].
- **Formula errors:** `#ERR` and `#LOOP` in red 14 px text inside the cell [obs].

### Copy tone
- **The game hint** is imperative, 3 verbs, 43 characters: "Click a rooftop, type a number, press Enter".
- **Labels** are plain nouns: "Milk and cream", "Rent per month", "Profit".
- **Fallback copy** is specific, gives numbers and is kind:
  - "Your browser is one update away. You have version 150 and this needs 157."
  - "This iPhone cannot show it yet. It takes a minute on a computer."
- **Code comments** read like design notes: "a loss keeps its number: printed on glass at sheet level, over the hole".

---

## What makes it premium (with evidence)

**1. One metaphor carried through every detail.** A spreadsheet cell is a lot, its value is a building, and a loss is a hole. Each visual variable is a data variable:
```glsl
// Facade. Storeys are real: one per 1,000. Total rows are glass ribbons, profit has tall bays, the rest punched windows.
int style = (c.y == 0 || c.y == 5) ? 1 : (c.y == 10 ? 2 : 0);
float lit = clamp(cellH(ivec2(c.x, int(uCells.y) - 1)) / (FLOOR_H * 5.0), 0.015, 0.17);   // more lights on in a good month
```
Evidence: `shots/poster-home-view.jpg`. The income towers (blue) stand behind costs (peach) and profit (green), because "totals sit above their items, so from the front each total stands behind the rows it adds up" (seed comment).

**2. A directed opening that performs the first move for you.** Within 5 s the viewer has seen three things: what the thing is (a spreadsheet), what it becomes (a city), and the core verb done by a visible agent (the pencil types). Then it hands over with one hint. Evidence: `shots/video-contact-sheet.png` and `shots/video-4.0s-pencil-types.png`.
```js
later(2700, () => { holdCam = true; tween = { from: { ...cam }, to: near, t: 0, dur: 1.4 }; pen.cell = cell; pen.goal = 1; });
'1200'.split('').forEach((ch, n) => later(3950 + n * 230, () => { if (demoTyping) Sheet.editor.value += ch; }));
```

**3. Cause and effect drawn in space and time.** Dependents are ordered by Manhattan distance from the edited cell, and each waits `len / 950` s. A light pulse runs along the grid lines (column first, then row). On arrival the dependent flashes and springs, and its number counts from the old value to the new one. This turns an invisible recalculation into a readable chain reaction. Evidence: `shots/video-5.6s-pit-to-profit-countup.png`, where profit reads 760 on its way from −340 to 860.
```js
moved.sort((a, b) => a.len - b.len);
wait[m.k] = m.len / SPEED; flash[m.k] = -1;                       // flashes when the light arrives
```

**4. Feedback you can hear as a melody.** Pitch is the height of the building that moved; the direction is a scoop up or a settle down. Because notes are scheduled at each building's arrival time, one edit plays a short pentatonic arpeggio that cannot sound wrong. There is no audio before the first gesture, and the demo stays silent. Measured: peak −10.5 dBFS, no clipping, 3 distinct notes kept out of 4 calls [obs].
```js
var SC = [0, 2, 4, 7, 9], BASE = 196, N = 13, MAXV = 8, OUT = 0.57; // G major pentatonic, G3..B5
if (i === lastI && t < last + 0.16) return;  // thin near-duplicates: no machine-gun / phasing
```

**5. Miniature realism with restraint.**
- Soft shadows whose penumbra widens with blocker distance, a window-shaped sun patch, AO from neighbouring heights and card-stock grain at ±3.5 %.
- A tilt-shift lens that focuses where you point but never blurs text.
- A vignette (22 %) and a mild S-curve (20 %), so it reads as a photograph of a model.
- The props are on-story: the pencil is the editing tool, the gelato cup is the business, and both give scale.

Evidence: `shots/poster-home-view.jpg` and `shots/video-1.2s-eruption-swoop.png`.

**6. Legibility outranks beauty, written down as rules.**
```glsl
alb = mix(toLin(vTint), alb, cellSeen(c));                                     // a half-hidden number bows out whole
col = lightK(alb, UP, vP, ao, 0.62);     // roofs take less shadow, so their numbers stay dark on light
mask = 1.0;                              // live text stays sharp (excluded from depth of field)
```
Numbers are set in condensed tabular figures: Plex Sans Condensed 600 at 26 px fits "16,610" in a 92 px column (`shots/sheetcity-owner-step-flat-sheet-debug-initial.png`, the debug view). Negative values use U+2212, which the font subset includes [obs: fontTools].

**7. Minimal chrome; the controls are part of the world.** There is no toolbar, menu or score panel. The only control that is not a cell, the rent slider, is a cell of the sheet itself, so it is lifted into 3D with everything else. Outside the artwork there are just two translucent pills. Evidence: `shots/poster-home-view.jpg` (the hint pill at the bottom).

**8. Input that respects existing muscle memory.** It is a real spreadsheet: type-to-edit, Enter moves down, Tab moves right, F2, Escape and undo all work. Arrow keys work from the first frame because B10 starts selected. Verified on the debug sheet: the edit → recalculation → undo cycle and the `#ERR`/`#LOOP` states (`shots/sheetcity-owner-step-flat-sheet-errors.png`) [obs].

**9. Robustness work you never see.**
- It probes at run time which geometry API this Chrome build honours.
- Its ray-pick cross-checks the browser's hit test.
- It guards the IME.
- It keeps the caret's plane under the editor while editing, so IME boxes stay on screen.
- It handles context loss.
- Support is decided "only by probing for the feature itself: never by browser name or version"; the user agent is used only to choose wording.

**10. Performance budgets built in.**
```js
let s = Math.min(window.devicePixelRatio || 1, 2) * quality;
const budget = 4.2e6;
if (cssW * cssH * s * s > budget) s = Math.sqrt(budget / (cssW * cssH));
if (ms > 24) { if (++slowFrames > 24 && quality > 0.5) { quality = Math.max(0.5, quality * 0.8); slowFrames = 0; resize(); } }
```
On top of that: paint only when dirty, re-render shadows only when heights change, and draw all towers instanced.

**11. Built for its own QA and its own marketing.**
- `window.SheetCity` exposes `view`, `settle`, `advance` (one fixed step, resolved after the paint), `skip`, `pick`, `project(cell)` and `ways`.
- `#still` gives a settled final frame.
- `#rec` gives fixed 1/30 s steps. The embedded loop is 30 fps / 11.2 s and covers the intro, so it was recorded frame-by-frame from the real build [inf, from matching numbers].
- The poster is the settled home view with the hint visible: a ready-made thumbnail.

**12. Graceful degradation that still sells the idea.** The fallback screen is a small product of its own [obs: all 12 matrix shots]:
- a centred title (`clamp(28px, 5.2vw, 46px)`, weight 650, −0.022em, `text-wrap: balance`);
- a 14 px-radius media card with a two-layer shadow (`0 1px 2px rgba(0,0,0,.06), 0 18px 48px -18px rgba(0,0,0,.35)`);
- a muted line of advice;
- a 44 px dark pill link.

It plays the real thing as video, isolates its styles in shadow DOM, makes the page behind it inert, and converts the data: video to a Blob because "sandboxed pages … refuse fetch() and XHR of data: addresses" and Safari will not play a data: video. Evidence: `shots/sheetcity-owner-light-1240.png` and `shots/sheetcity-owner-step-gate-iphone-full-390.png`.

---

## Weaknesses (against @puzzle standards)

1. **Size and remixability.** 2.76 MB, of which 91.2 % is the fallback poster and video, which supported viewers never see. Base64 overhead alone is ≈ 659 KB. The 2.5 MB single line makes a "Make your own" edit by Claude costly and fragile. The real code, CSS and markup total about 127 KB.
2. **Reach.** It runs only in desktop Chrome/Edge 157+ or the Claude desktop app. It needs HTML-in-Canvas plus WebGL2 (`needs: ['webgl']`) and gates every phone and tablet (`computerOnly`). On Explore most mobile visitors will get a video [inf].
3. **Wrong diagnosis in the fallback copy** [obs]. In the emulator every HTML-in-Canvas feature was present (`markup: "drawable"`, `paint`, `geometry`, `texElementSubImage2D`, `drawElementImage`, WebGPU `drawElementImageToTexture`). Only WebGL2 was missing (`webgl2: false`). The screen still said "HTML-in-Canvas is switched off in this browser". `line()` and `steps()` never see *which* need failed.
4. **Accessibility gaps:**
   - the cells have no grid semantics and are not focusable, so nothing can be reached with Tab except the slider;
   - there are no live announcements of consequential changes;
   - meaning relies partly on colour (red pits), although the "−" sign survives;
   - the info pill is 36 px tall, under 44;
   - there is no dark theme (acceptable under the platform's "one visual world" allowance, but the fallback is also forced light inside a dark viewer: `shots/sheetcity-owner-dark-768.png`).
5. **No game structure:** no stated goal, win detection, celebration, persistence or reset. Undo exists only as an unannounced Ctrl/Cmd+Z. The planted losses are a goal the player must infer.
6. **Perspective legibility.** Rooftop numbers are lifted by their height, so in oblique views a roof sits beside the *wrong* row label. In `video-4.0s-pencil-types.png` the B10 (Rent) roof appears next to "Milk and cream"/"Staff". Occluded numbers vanish completely, by design, so some values are hidden in some views.
7. **Discoverability.** The orbit drag, wheel zoom, double-press-to-edit and the fact that the slider drives rent are never taught. The only hint disappears after the first edit.
8. **Small defects:**
   - `font-feature-settings: 'cv11'` asks for an Inter feature that the subset dropped (its GSUB has only calt, ccmp, dnom, frac, locl, numr, pnum and tnum) [obs].
   - Formula error cells drop their row fill (`#ERR` in C10 shows on white) [obs].
   - Its `#unsupported=…` test hooks use `key=value` hashes, which do not reach the frame inside the claude.ai viewer (see `research/platform/emulator-qa.md` §6.4) [inf].
9. **Gallery metadata:** no `claude:search`, no `artifact-thumbnail` link. If the gallery screenshotter lacks WebGL, the gallery would show the fallback page; that happens to look decent [inf].

---

## Platform facts learned

1. **`<meta name="claude:viewport-fit-sides" content="cover">` is a real runtime flag** [obs: emulator runtime code].
   - The frame runtime reads it (`declaresSides`) next to `viewport-fit=cover` from the viewport meta (`declaresCover`) and `<meta name="claude:fragment" content="no-jump">` (`declaresNoJump`).
   - It then posts `{__frame_layout: {cover, sides?, noJump?}}` to the host. `sides` is sent only when the host advertises `hostSides`.
   - Reading: it tells the viewer the page handles the left and right safe areas itself (landscape notch), so the frame may extend edge to edge horizontally without the iOS top-bar overlap that full `viewport-fit=cover` causes.
   - Sheet City pairs it with `env(safe-area-inset-left/right)` padding.
   - The production effect is [n/t].
2. **`claude:fragment=no-jump`** exists. It appears to stop the frame scrolling when the hash names no element in the page [obs: runtime code; effect n/t].
3. **The stored file can be a fragment** with no doctype, html, head or body, starting at `<title>`. The viewer runs it fine [obs]. "Make your own" appends " (Copy)" to `<title>` [obs].
4. **CSP inside the frame** [obs: `shots/report-csp-probe.json`]:
   - `fetch('data:…')` is **blocked** (`connect-src 'self' blob: https://fonts.googleapis.com https://fonts.gstatic.com`);
   - `fetch(blob:)` works;
   - data: woff2 fonts load;
   - `new Audio()` loads from both `data:audio/wav` and `blob:`;
   - a muted blob: video autoplays without a gesture (it was playing at t = 3.07 s after a 2.5 s wait).
5. **HeadlessChrome 158 in the emulator exposes HTML-in-Canvas** (`content="drawable"`, `requestPaint/onpaint`, `updateElementGeometry`, `drawElementImage`, `texElementSubImage2D`, WebGPU `drawElementImageToTexture`) **but not WebGL2** [obs]. A 2D-canvas HTML-in-Canvas page could therefore be tested here; a WebGL one cannot.
6. **A gallery artifact can link to another claude.ai artifact** as its explainer (`target=_blank rel=noopener`) [code].
7. **A 2.76 MB single-file page with no `claude:search` and no thumbnail tag reached the public gallery** (the user copied it from there) [inf]. Neither tag is enforced for listing; size up to 16 MiB is accepted.
8. **The page never calls `window.claude`.** Owner and anon render identically. The anon frame is 711 px high at 390 wide (the shell banner) [obs].

---

## LESSONS FOR @PUZZLE

Each rule is testable. Tags: [visual] [motion] [juice] [interaction] [onboarding] [progression] [copy] [engineering] [platform] [thumbnail].

1. **[visual] Every visual channel encodes game state.**
   - Rule: for each piece, list colour, size, height, texture and glow, and say which state variable each one shows. Decoration only appears where it carries story or scale.
   - Test: a written channel → state table in the template README; a reviewer can name the meaning of every distinct look in a screenshot.
2. **[onboarding] Self-playing intro of at most 10 s that performs the first real move, then hands over.**
   - Rule: show the board, then a visible agent (cursor, pencil, finger) makes one legal move and its consequence plays out. The intro ends on the home view plus one hint.
   - Test: any pointerdown or keydown during the intro cancels it within 1 frame, and the board is idle and fully interactive within 1.5 s.
3. **[onboarding] [copy] One hint and one verb chain, at most 45 characters,** shown when the demo ends or on first input and hidden after the first successful move.
   - Example form: "Tap a cell, pick a number".
   - Test: the hint string is ≤ 45 characters, is visible within 11 s of load and is gone after the first valid move.
4. **[progression] Seed the first puzzle with a visible "wrong" that invites the first fix,** as Sheet City plants three losses. The first move should be obvious from the board itself.
   - Test: on puzzle #1 at least one forced or single-candidate move exists, and it is highlighted by state (not by text) at load.
5. **[juice] Propagate consequences in space and time.**
   - Rule: when a move affects other cells (lines cleared, constraints satisfied, regions filled), stagger the reactions by distance from the source (about 30–60 ms per cell). On arrival each target gets a short flash (decay ≈ e^(−2.6t)) and a spring.
   - Test: record timestamps of the reaction start per affected cell; they must increase monotonically with distance.
6. **[juice] Numbers never jump: count to the new value** (ease-out cubic, 0.4–0.6 s, rounded to the display step) and start only when the visual cause arrives.
   - Test: in a frame capture, a changing score or counter shows at least 3 intermediate values; with reduced motion it changes in 1 frame.
7. **[juice] Sound is synthesised music.**
   - Rule: map the value or position of the affected piece to a pentatonic scale, schedule notes on arrival times so cascades become arpeggios, cap at 8 voices, thin identical notes within 160 ms, and drop rather than queue past 200 ms. Use a master compressor, play no sound before the first gesture and keep demos silent.
   - Test: render a 20-event cascade in `OfflineAudioContext`; the peak must be ≤ −9 dBFS, there is no clipping, and at most 8 overlapping voices.
8. **[motion] One motion vocabulary, written as constants:**
   - springs for physical pieces (stiffness ≈ 130; damping ratio ≈ 0.45 for an entrance, ≈ 0.65 for moves; no overshoot across a state boundary);
   - smootherstep for camera and board moves;
   - ease-out cubic for numbers;
   - exponential smoothing (7–16/s) for focus and fades;
   - the simulation on fixed 1/120 s substeps with dt capped at 50 ms.
   - Test: a lint search finds no linear `transition` on game pieces; a tab switch (a large dt) causes no jump.
9. **[motion] Reduced motion is a designed mode.**
   - Rule: skip the intro and show the final state at once, with no travelling effects and no count-ups. The hint shows immediately. Any media is paused with controls.
   - Test: in the emulator with `reducedMotion: 'reduce'`, `__qa.state === "playing"` within 500 ms and no rAF animation runs after an idle second.
10. **[visual] Legibility contract for clues.**
    - Rule: clue and number text is never blurred, shaded below 4.5:1 or partly hidden. If occluded it fades out whole. Numbers use tabular figures (a condensed face in tight cells) and U+2212 for minus.
    - Test: an automated contrast check of every clue state (normal, selected, error, solved, hint) in light and dark is ≥ 4.5:1, and `font-variant-numeric: tabular-nums` is set on number cells.
11. **[visual] "Object on a table" depth without WebGL.**
    - Rule: one light direction across the whole board, soft contact shadows, inner shadow or AO where pieces meet, grain at ≤ 4 % and a vignette at ≤ 22 %, plus one or two on-story props for scale. In DOM/SVG this means layered `box-shadow`, an SVG `feTurbulence` grain at low opacity, and a consistent shadow offset vector.
    - Test: all shadows share one offset direction (lint the shadow tokens); the screenshot passes a "looks like an object" review at 1240 and 390.
12. **[visual] [interaction] Chrome budget: at most 2 overlays outside the board; controls live on or in the board.**
    - Overlay style: a pill with `rgba(255,255,255,.84)` (a dark equivalent in dark mode), radius 999, a 1 px ring and a soft drop shadow, 13–14 px semibold, positioned with `env(safe-area-inset-*)`.
    - Test: count fixed or absolute UI elements that are not part of the board; there must be ≤ 2, all ≥ 44 px tall.
13. **[interaction] Input craft checklist:**
    - a 5 px tap/drag threshold;
    - your own double-tap timer (500 ms / 8 px) if you need it;
    - a selected cell on load so the keyboard works immediately;
    - typing on a selected cell enters the value;
    - Enter, Tab and arrows move the way spreadsheet users expect;
    - Escape cancels; undo is on Ctrl/Cmd+Z **and** on a visible button;
    - IME-safe text entry.
    - Test: a keyboard-only solve passes in the emulator; a 4 px drag does not count as a drag; a composition event does not commit.
14. **[interaction] [engineering] Accessibility Sheet City lacks, which we require:**
    - `role=grid` with roving `tabindex` on `gridcell`s;
    - an `aria-label` per cell with its value and state;
    - one polite `aria-live` region that announces consequences ("Row 3 complete", "Solved in 2:14");
    - 44 px minimum targets.
    - Test: the harness checks `smallTargets == 0`, finds the live region, and a Tab-only path reaches the board.
15. **[engineering] Render on demand, with budgets.**
    - Rule: a dirty-flag loop with no work while idle; cap DPR at 2; a pixel budget for canvas layers; degrade resolution after a run of frames over 24 ms.
    - Test: with the page idle for 2 s, no `requestAnimationFrame` callback does work (a counter in `__qa` stays flat); Lighthouse-style CPU idle ≈ 0.
16. **[engineering] [thumbnail] Ship QA and recording hooks:** `window.__qa` plus `settle()`, `advance()` (one fixed step, resolved after the paint) and `project(cell)`, and a `#still`-style mode reachable by a plain hash (only `#name` hashes reach the frame).
    - Use the same deterministic mode to produce the thumbnail and any promo loop from the real build.
    - Test: the harness can step 60 fixed frames and get identical screenshots on two runs.
17. **[platform] Size budget: fallback and media never dominate.**
    - Rule: a single-file template stays ≤ 300 KB. Fonts are subset (≤ 50 KB each) and preferably system or platform fonts. No base64 video or audio: synthesise sound and draw art in code. If media is unavoidable, ship it as separate files of a multi-file artifact.
    - Test: the `anatomy.py` method reports blob bytes / total ≤ 30 % and no line over 10,000 characters.
18. **[platform] No exotic API, so no gate. If a gate is ever needed, diagnose the actual missing feature.**
    - Rule: puzzles must run on iPhone Safari at 390 px and in the Claude mobile apps. Any capability check must report which check failed and word its advice from that.
    - Test: the matrix of 390/768/1240 × light/dark × owner/anon is all playable; there is no `computerOnly`.
19. **[thumbnail] [copy] Compose the resting home view as the thumbnail and describe it.**
    - Rule: the settled board shows the whole puzzle, a mid-solve moment, and the hint pill or title. The aspect ratio is ≈ 1.9:1 (Sheet City's poster is 1280×660). Add `<link rel="artifact-thumbnail">` (where publishing from files) and a `claude:search` meta, both of which Sheet City lacks.
    - Test: the `claude:search` meta exists right after `<title>` and is under 600 characters; a thumbnail at 1200×630 ≤ 1 MB exists or the home view passes a screenshot review.
20. **[progression] Add the structure a toy does not need but a puzzle does:**
    - a stated goal on screen;
    - win detection with a celebration that reuses the propagation juice (a wave across the solved board plus a resolving arpeggio, 1.5–2.5 s);
    - progress saved (local storage or db);
    - a visible reset;
    - a next-puzzle call to action.
    - Test: solving puzzle #1 in the harness sets `__qa.state = "solved"`, plays the finale once, and a reload restores progress.

---

## Evidence index

The work folder is `/tmp/claude-0/s/745098434361/scratchpad/refs/work-sheet-city/`.

**Most telling images:**
- `shots/poster-home-view.jpg`: the real 3D home view, with the hint pill, desk, pencil and cup (the page's own poster).
- `shots/video-4.0s-pencil-types.png`: the self-demo, with the pencil typing into January's rent and the loss pits visible.
- `shots/video-5.6s-pit-to-profit-countup.png`: the January loss becoming a green building, counting 760 → 860.
- `shots/sheetcity-owner-light-1240.png`: what the emulator (no WebGL) shows: the fallback screen with the wrong-cause line.

**Opening sequence:**
- `shots/video-0.0s-flat-open.png` (the flat open)
- `shots/video-1.2s-eruption-swoop.png` (eruption and swoop)
- `shots/video-contact-sheet.png` (16 frames at 1.5 fps)

**Matrix** (fallback screen; owner and anon × light and dark × 390/768/1240): `shots/sheetcity-{owner,anon}-{light,dark}-{390,768,1240}.png`.

**Steps:**
- `shots/sheetcity-owner-step-gate-video-2_5s.png`
- `shots/sheetcity-owner-step-gate-full-safari-1240.png`
- `shots/sheetcity-owner-step-gate-iphone-minimal-390.png`
- `shots/sheetcity-owner-step-gate-iphone-full-390.png`
- `shots/sheetcity-owner-step-gate-reduced-motion.png`

**Debug sheet** (not what users see):
- `shots/sheetcity-owner-step-flat-sheet-debug-initial.png`
- `shots/sheetcity-owner-step-flat-sheet-after-edit.png`
- `shots/sheetcity-owner-step-flat-sheet-errors.png`

**Reports:**
- `shots/report.json` (matrix and steps, `look-GLIPlA`): 12 runs, no page errors, no horizontal scroll, 1 small target per run (`a#what` 133.5×36).
- `shots/report-csp-probe.json` (`look-sKEqlc`).

**Scripts and extracted media:**
- `scripts/anatomy.py` (size breakdown and skeleton)
- `scripts/extract.py`
- `scripts/fonts.py`
- `scripts/measure.py`
- `skeleton.html`
- `media/` (decoded fonts, poster, video, frames)
