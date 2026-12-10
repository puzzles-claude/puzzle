# Deep Time: craft study

Studied 2026-12-10. Source: the user's private "Make your own" copy of "Deep Time - geological simulator". The stored file is `/tmp/claude-0/s/745098434361/scratchpad/refs/deep-time/index.html` (134,841 bytes). Someone else wrote it. The excerpts below are short quotes kept only as evidence. **Do not reuse its code, shaders, copy or assets in @puzzle.**

**Method**
- **Static measurement** with scripts (`/tmp/claude-0/s/745098434361/scratchpad/scripts-deep-time/anatomy.py`). A skeleton copy replaces the 37 GLSL strings with placeholders: `/tmp/claude-0/s/745098434361/scratchpad/refs/work-deep-time/skeleton.js`, 84,680 B. The UI, loop, input, sound, share and boot code was read in full in that copy.
- **Real artifact viewer.** The page ran in frame-emulator 4eeb1880802e (shell `faf5880affd7`, runtime `8c27e07157be02c7`, contract 0.2.109) on ports 5951/5952, using the harness from `research/platform/emulator-qa.md`.
  - Matrix: viewers owner and anon × light and dark × widths 390, 768 and 1240. That is 12 runs, with no page errors, no horizontal scroll and no ready timeouts.
  - After the matrix, 8 exploratory step runs.
- **Labels:** **[obs]** observed in the emulator; **[code]** read in the source; **[inf]** inference.

**What I could not see.** The whole picture is WebGL2. WebGL is off in the emulator (`confinement.webgl: false`; `getContext('webgl2')` and `getContext('webgl')` both returned null) [obs].
- Every viewer therefore got the page's own "needs WebGL2" screen.
- None of the following could be seen: the terrain, water, clouds, lightning, bloom, the filmstrip thumbnails, the guided film, the raindrop trace, or the frame rate.
- To judge the DOM chrome, I hid the fail card and showed `#ui` over the blank canvas with an in-frame eval. Screenshots marked "chrome" show **the controls without their picture**, which no real user sees.
- Judgements about the rendered picture below come from the source [code], not from a screenshot.

---

## TL;DR

- **One subject, committed all the way down.** Everything comes from geology: the palette (warm parchment ink `#ece6d8` on near-black `#07090c`), the serif voice, a strata-striped error screen, units in years, metres and tonnes, and cited methods in About. Even the unsupported state is on theme [obs: `shots/00-fail-webgl-off-owner-1240.png`].
- **The picture is the whole screen; the chrome floats over it.**
  - Pills with radius 999 px, translucent dark surfaces (`rgba(14,16,19,.78)`) and 1 px hairlines at 13% of the ink colour.
  - Exactly one saturated element, the orange "Watch a canyon being cut" button (`#d9772b` with a 28 px orange glow) [obs: `shots/01-chrome-firstrun-1240.png`].
- **Hierarchy comes from luminance, not size.** Nine warm greys of one hue, from `#f6efdf` to `#8f8b80`, carry title, value, label and hint. Gold `#e9c98a` is kept for focus, live numbers and Undo.
- **The time readout works like an instrument.**
  - A 40 px serif tabular "0" with the unit word "years" under it, then a rate line ("250,000 years a second").
  - When the device lags, the readout says so: "held at 3.2×" [code; layout obs].
- **It teaches itself in beats.**
  - The subtitle names one verb, and Rain is preselected.
  - The first touch gets a confirming caption that also teaches orbiting.
  - Idle hints appear at 5 s and 24 s, and ghost demo storms at 11 s and 36 s (skipped under reduced motion).
  - Every tool gives a one-sentence caption: imperative verb plus visible consequence.
  - A 40 s scripted "film" with timed captions ends "Yours now. Touch the land and it rains."
- **Motion is calm and frame-rate independent.**
  - Exponential smoothing `1-exp(-dt*k)`, with k = 7 for camera follow, 6 for view crossfades and 2.2 for the cinematic.
  - Opacity transitions of 0.6–0.9 s.
  - Reset crossfades a canvas snapshot over 1.1 s `cubic-bezier(.3,0,.2,1)` while the year counter runs back over 1 s.
- **Safety nets make experimenting cheap.**
  - "Undo reset" stays for 12 s.
  - A filmstrip of up to 12 full-state checkpoints gives exact rewind.
  - While paused, the tools still shape the land.
- **The share link is a deterministic replay.**
  - Every stroke goes into a hash of only `[0-9a-zA-Z-]`, which fits the platform's plain-`#name` rule.
  - A friend's tab replays it with a "Rebuilding this land from its strokes: 43%" caption, and drops to a coarser grid if the replay would take more than about 30 s [code + obs: hash `#c00000-m0000500…-2vc0bi54kv-30`].
- **Serious performance engineering.**
  - Adaptive quality tiers with hysteresis, and a step budget kept separate from render quality.
  - Device pixel ratio capped at 1.75 (2 on touch), and a 4.6 MP pixel budget.
  - It pauses when the tab is hidden, and recovers from context loss by replaying.
- **Zero dependencies and zero asset bytes.** It has no libraries, web fonts, images or audio files. Sound is synthesized filtered noise and is off by default. The single file is 135 KB, 22% of it shader text.
- **It fails our standards on accessibility and robustness.**
  - All 26 visible controls are under 44 px (corner links are 28 px tall; time buttons are 34×38 on mobile).
  - Captions and readouts have no `aria-live`. The core action is pointer-only on a canvas.
  - It has no `lang`, no `claude:search` and no CSS custom properties.
  - At 390 px, absolutely positioned layers collide [obs: `shots/w390-02-world.png`].
  - It shows nothing at all without WebGL2 with float render targets.
- **New emulator finding (QA).** On a fresh load, mouse clicks in the lower part of the frame were silently lost, in the bottom ~140 px and beyond x ≈ 1200 at 1240×800. Playwright still reported success. Resizing the viewport by 1 px and back fixed it [obs, reproduced 5×; see Platform facts].

---

## Anatomy

### Where the 134,841 bytes go [obs: `anatomy.py`]

| Part | Bytes | Share | Notes |
|---|---:|---:|---|
| Platform-style wrapper head (`<!doctype>…<style>` before `<body>`) | ~640 | 0.5% | includes a 372 B default `<style>` |
| Main `<style>` | 12,564 | 9.3% | 0 custom properties, 53 distinct colour literals, 19 distinct font sizes |
| Markup outside style/script | 7,390 | 5.5% | 3,735 B of it is the About text (640 words) |
| `<script>` total | 114,468 | 84.9% | 1,026 lines, longest line 1,334 chars |
| ↳ GLSL in 37 template strings | 30,366 | 22.5% | sim passes (flux, water, erode, advect, viscous ice and lava), mesh, curtains, rain, clouds, plume, bloom, composite |
| ↳ JS logic | ~84,100 | 62% | of which: UI 16.5 KB, loop+boot+hooks 11.1 KB, places table 5.7 KB, test hook `window.__dt` 2.8 KB, sound 1.9 KB, tools+views tables 1.6 KB |
| Inline SVG | 746 | 0.6% | 7 icons on a 16×16 viewBox, `fill:currentColor`, `aria-hidden` |
| base64 (images, fonts, audio) | 0 | 0 | none |
| Comments | ~2,740 | 2% | 20 line and 17 block comments, mostly section headers |

### Document and platform surface
- **A wrapped document, not a fragment** [obs]. The stored file starts:
  ```html
  <!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}…[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>
  <title>Deep Time - geological simulator (Copy)</title>
  <meta name="claude:viewport-fit-sides" content="cover">
  ```
  - The author's own content starts at `<title>`, inside `<body>`. The head looks generated: a generic 14 px system font, a white background, and safe-area padding to match `viewport-fit=cover` [inf]. Compare Sheet City, whose stored file is the bare fragment (`research/craft/sheet-city.md`).
  - `document.title` still read correctly from a `<title>` placed in body [obs: state `title`].
- **Metas:** `charset`, viewport (`viewport-fit=cover`) and `claude:viewport-fit-sides=cover`. It has no `claude:search`, no thumbnail link and no `lang` [obs].
- **Libraries, CDNs and fonts:** none. There are no external URLs at all [obs: 0 `http` strings].
  - Fonts are system stacks only: `system-ui,-apple-system,"Segoe UI",Roboto,…` for UI, and `.sf` = `"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif` for title, clock and captions.
  - In the headless Linux viewer the serif fell back to a Times-like face [obs]. The intended Iowan or Palatino look is a Mac/iOS/Windows result [n/t].
- **Platform APIs:** no `window.claude`, db, room, sample or tts, and no localStorage [code]. Owner and anon render identically; the anon frame is 711 px high at 390 wide because of the banner [obs].
- **Browser APIs:** WebGL2 with `EXT_color_buffer_float` or `EXT_color_buffer_half_float`; `WEBGL_debug_renderer_info` to detect software GL; Web Audio; Clipboard; `history.replaceState`; Pointer Events with capture; `visibilitychange`; `matchMedia` for `prefers-reduced-motion` and `pointer:coarse` [code].

### CSS architecture [code]
- **Structure.** The CSS is flat and ID-based (`#tp`, `#clock`, `#dock`). It has **no tokens** (0 custom properties).
- **Layout layers.**
  - `#gl` canvas: `position:fixed; inset:0`.
  - `#ui` overlay: `position:fixed; inset:0; pointer-events:none`. Only the panels re-enable `pointer-events:auto`, so drags on empty space reach the canvas.
  - The corners are positioned absolutely: title top-left, clock top-right, legend bottom-left, dock bottom-centre.
- **Colour:** dark only (`body{color-scheme:dark}`). The page ignores `data-theme` and `prefers-color-scheme`. In light mode the viewer still shows it dark [obs: bodyBg `rgb(7,9,12)` in all 12 runs]. That fits a night subject.
- **State classes on `<body>`:** `touched` (subtitle collapses, mobile stats appear), `paused` (year turns cream `#e9dfc6`), `riding` and `showfilm` (chrome fades during the film). One class flip restyles many parts.
- **Selection state:** `aria-pressed=true` is both the ARIA state and the CSS hook for selected pills (`.grp button[aria-pressed=true]{background:#e9dfc6;color:#17150f}`).
- **Breakpoints and media:** one `@media(max-width:820px)` restructure, plus `@media(hover:hover)` for hover styles and tooltips. `env()` appears 31 times, each wrapped in `max(16–22px, env(safe-area-inset-*))` or `calc(… + env(…))`.

### Rendering [code]
- **Simulation:** GPU ping-pong textures (6 RGBA32F or RGBA16F pairs) on a 256, 384, 512 or 768 grid. One full-screen-triangle pass per stage. Small grids are read back for picking (64×64) and analysis (≤256²).
- **Scene:**
  - A heightfield mesh, in full or half resolution depending on the tier.
  - Side "curtains" showing the strata, and a cut plane that opens a cross-section.
  - Rain streaks as `LINES`, layered cloud sheets, lightning, a lava plume ray-march and bomb trails.
- **Post-processing:**
  - 4× MSAA through multisample renderbuffers on tiers 1–3, none at tier 0. The context itself is created with `antialias:false`.
  - Bloom: a 1/4-resolution bright pass, then a separable 9-tap blur.
  - A vignette `1-.32*pow(len*1.3,2.6)` and ±1% film grain.
  - An ACES-style tone curve (`(c*(2.51c+.03))/(c*(2.43c+.59)+.14)`), distance fog, and a radial sky gradient behind the land.
- **Compare mode:** History splits the screen into "Then" and "Now" panes, vertically in landscape and horizontally in portrait.

### Animation system [code]
- **One `requestAnimationFrame` loop.**
  - `dt` is clamped to 0.1 s. The loop skips work when `document.hidden`.
  - Simulation steps are accumulated at 240 steps per second × the rate multiplier, with a separate per-frame step cap.
  - In slow motion it interpolates between the last two states so the picture stays smooth.
- **Smoothing:** `x = lerp(x, target, 1-exp(-dt*k))` everywhere.
  - Camera k = 7 (2.2 during the film); view blend k = 6; cut plane k = 2.6, its position k = 9; look-at target k = 3.
  - Hover ring alpha uses a fixed per-frame lerp of 0.15–0.2 (frame-rate dependent).
- **CSS:** opacity only, at 0.6, 0.7, 0.8 and 0.9 s, plus `max-height .9s` for the subtitle collapse. It has no `@keyframes` and no transforms except `#ride:active{transform:translateY(1px)}`.
- **Intro:** on load the camera starts 0.25 rad round and 6% further out, then eases to its rest pose. The first second is a slow settling move, not a cut. While untouched it drifts 0.04 rad/s (not under reduced motion).

### Sound [code]
- It is off until "Sound: off" is pressed. The `AudioContext` is created inside that click.
- **Graph:** 2 s of white noise feeding three looped band channels: rain (high-pass 3 kHz), river (low-pass 600 Hz) and rumble (low-pass 85 Hz). They go through a master gain of 0.7 into a compressor (−12 dB, 6:1).
- **Levels** follow the simulation every 6 frames via `setTargetAtTime(…, 0.25)`. Thunder is a one-shot low-pass sweep from 380 to 45 Hz over 1.8 s, timed to the drawn lightning.
- **Lifecycle:** it suspends on `visibilitychange`. It has a headless self-test: `__dt.audioTest()` renders into an `OfflineAudioContext` and returns peak and RMS.
- [obs] The click turned the label into "Sound: on" with `aria-pressed=true`, and raised no error.

### Input [code + obs]
- **Canvas pointer gestures:**
  - One pointer on land uses the tool; on sky, or with right-drag or Shift, it orbits.
  - Two pointers pinch to zoom and orbit. The wheel zooms. The context menu is suppressed.
- **Strokes are sampled** every 8 simulation steps, and only when the pointer moved by more than 0.004 of the block. They are logged as events, which is what makes replay and share links possible.
- **Keyboard:** Space play/pause, `[ , -` slower, `] = +` faster, `\` back to 1×, `.` one step, ⇧R reset, `c` cut, `r` film, `v` next view, `1–7` places. Keys are ignored in inputs and with Ctrl, Meta or Alt [code].
  - [obs] Space followed by `]` ×3 gave Paused, "8×", the note "Paused · the tools still work" and the caption "Time stopped. The tools still work: shape the land, then press play."
  - Six more `]` presses reached 64× and disabled ⏩.
- **Hover tooltips** show the key, e.g. `data-tip="Pause   Space"`, but only under `(hover:hover)`. Headless Chromium reports that as false, so they never showed here [obs: `hoverReset.after = "none"`].

### State, persistence, sharing [code]
- **State:** one mutable `S` object plus small tables (`SC` places, `TOOLS`, `VIEWS`, `RATES`, `TIER`). Every user action becomes an event `[step, kind, u, v]` in `S.ev`, and is applied when the simulation reaches that step.
- **Persistence:** none between visits, by design.
- **History:** up to 12 full-state checkpoints. The interval doubles and every other checkpoint is dropped when full, so the strip always covers the whole run.
- **Copy link** encodes the place, step count, every event (base36, 8 characters each), camera, view, cut, rate and pause into the hash.
  - It calls `history.replaceState` and then `navigator.clipboard.writeText`. If the clipboard fails, a select-all input appears instead.
  - [obs] It wrote the hash and showed the caption "Link copied. It rebuilds this land in a friend's tab."

### Accessibility [code + obs]
- **Present:**
  - Real `<button>`s throughout; `aria-label`s on icon buttons ("Start this place again", "Advance one step").
  - Live `aria-label` on the rate button ("Speed 8×, tap for 1×"); `aria-pressed` on toggles; `role=toolbar aria-label="Time"`.
  - A 2 px gold `:focus-visible` ring; `aria-hidden` on icons; labelled sliders ("Climate, from warm to ice age").
  - Reduced motion turns off the ghost demo, the idle auto-rotate and lightning.
- **Missing:**
  - No `aria-live` on the caption or the clock, so all teaching is silent to a screen reader.
  - No accessible name or description for the canvas, and no keyboard way to rain, dig or orbit.
  - Tool and place groups are `aria-pressed` buttons, not radio groups. The toolbar has no roving tabindex.
  - No `lang`.
  - CSS transitions and the cinematic camera are not reduced.
- **Target sizes [obs, harness checks]:** 26 of 26 visible targets are under 43.5 px at both 1240 and 390.
  - Corner links are 69×28, 49×28 and 76×28. Time buttons are 44×40 on desktop and 34×38 on mobile. Tool pills are about 54×33.
  - Film labels are set at 10.5 px.

### Responsive [obs: `shots/w390-*`, `shots/w768-01-tools.png`]
- **One breakpoint at 820 px restructures the layout.**
  - The time pill moves above the clock, and its separators and "Reset" label drop to icon-only.
  - "Watch a canyon being cut" becomes "Film" through `.lg` and `.sm` spans.
  - World becomes a 2-column grid. Stats stay hidden until the first touch.
  - Title 30 → 23 px; clock 40 → 27 px.
- **The tool strip scrolls sideways** with a hidden scrollbar and `touch-action:pan-x`. At 390 px "Raise … Cut" sit offscreen with no fade or arrow [obs].
- **Layers collide.** Legend (`bottom:112px`), caption (`bottom:142px`), About (`bottom:112px`) and the dock all use fixed offsets.
  - At 390 the World panel covers the legend and the second line of a caption [obs: `shots/w390-02-world.png`].
  - The History panel overlaps the legend [obs: `shots/w390-04-history.png`].
- **Device detection:** grid size comes from `COARSE || Math.min(screen.width,screen.height)<700`. Inside the emulator frame `screen` reported 800×600 [obs], so it would pick the phone grid on desktop.

### Onboarding and first run [code]
1. **t = 0.** Header: "Deep Time" over the subtitle "Rain, rivers and rock on a 512 × 512 grid, simulated live. Touch the land to make it rain." The Rain tool is preselected, so the first touch works.
2. **First touch** collapses the subtitle (opacity and max-height 0.9 s) and says: "Rain. Drag the dark, or right-drag, to turn the land." On touch screens: "Rain. Two fingers turn the land."
3. **Idle 5 s:** "Click the land and drag. It rains where you go." Idle 11 s: a ghost storm is dragged across the land and logged like a real stroke. Idle 24 s: "Then try Drop, Flood and Dam, or watch the film." Idle 36 s: a second ghost.
4. **Tool press:** a one-sentence caption, held 4.5 s. Place press: a hint of about 20 words, held 6 s. History tab: "Tap a moment to set it beside the present."
5. **First pause:** a one-time caption. Ice slider past 45%: "The snow line drops. Ice gathers and begins to flow." (once).
6. **Film:** a 40 s cinematic of the Grand Canyon with 5 timed captions, an automatic cross-section, and a Then/Now split. Any touch ends it with "Yours now. Touch the land and it rains."

### Empty, loading and error states
- **No WebGL2 or float targets:** a full-screen strata background in pure CSS (`repeating-linear-gradient(176deg,…)` in 5 earth tones) with a dark card: the title in serif, then "This piece simulates water and erosion on the graphics chip and needs WebGL2 with floating-point render targets. This browser does not offer them, so there is nothing honest to show here." [obs]
- **Shader compile failure and out of memory** have their own sentences [code].
- **Context loss** is handled by rebuilding and replaying the event log.
- **Feature failures** degrade with a caption:
  - "This device cannot read the land back, so the raindrop cannot be traced."
  - "This browser has no sound output for web pages."
  - "That drop fell straight into the sea."

### Copy tone
- **Style:** plain declarative English, second person, present tense. No exclamation marks, no emoji, no hype. 34 `say()` captions, most 8–18 words.
- **Verb first, then consequence:**
  - "Drag a wall of loose earth across a valley. Watch it fill, then fail."
  - "Paint hard rock. It will stand as cliffs and falls."
- **Honest about limits:** "held at 3.2×"; "rebuilt on a coarser grid to keep the wait short"; About opens with "What is computed. / What is simplified. / Method." and cites five papers. It closes with "One file, no libraries, written by Claude."
- **Weak spot:** the `<title>` uses an explainer after a dash ("Deep Time - geological simulator"), which the current page guide advises against.

---

## What makes it premium (with evidence)

1. **The subject's material is the design system.** Parchment ink on night rock, a book serif, strata stripes, and earth tones in the legends (`#f08a1c` mud, `#8d7650` sediment, `#2a8fd0` water).
   - Nothing generic is left: no default blue links, no system dialog, no spinner.
   - Even the unsupported screen is a geological section [obs: `shots/00-fail-webgl-off-owner-1240.png`, `shots/00-fail-webgl-off-anon-390.png`].
   ```css
   #fail{…background:repeating-linear-gradient(176deg,#3a2620 0 22px,#6a3a28 22px 37px,#8c6a48 37px 60px,#4c4640 60px 71px,#a08a68 71px 96px)}
   ```
2. **A disciplined luminance ramp instead of many colours.**
   - Ink steps, all from the same warm hue: `#f6efdf`, `#f3ecdc` (headings), `#ece6d8` (body), `#cfc8b6` (units and values), `#bdb7a8` (notes), `#b3ad9f` (subtitle), `#a9a497` (labels), `#9a968a` (inactive tabs), `#8f8b80` (stats).
   - The ground is `#07090c`. Surfaces are `rgba(14,16,19,.78)`. Hairlines are `rgba(236,230,216,.13)`, which is the ink at 13%.
   - The only saturated colours are the orange CTA and the gold focus/value accent. The picture has the colour; the chrome stays out of its way [obs: `shots/01-chrome-firstrun-1240.png`].
3. **Pill chrome with clear selected states.**
   - Every group is a capsule with 2–3 px inner padding. The selected item fills with cream `#e9dfc6` and switches to dark ink `#17150f`, a full inversion that reads from across a room.
   - Navigation tabs use a quieter selected state (`rgba(236,230,216,.14)`). The two levels never look alike [obs: `shots/w1240-03-views-water.png`].
   - The time pill has the only drop shadow (`0 6px 24px rgba(0,0,0,.45)`) and a 30% hairline. The CTA has an orange glow (`0 6px 28px rgba(217,119,43,.35)`) plus a 1 px warm ring.
4. **Instrument-grade numbers.**
   - `#yrs` is 40 px serif with `font-variant-numeric:tabular-nums lining-nums`. The unit is a separate 15 px word line ("years", which becomes "million years").
   - Units adapt: thousands of years are rounded to the nearest 1,000, and millions get 2, 1 or 0 decimals as the value grows. Stats round canyon depth to 10 m and use `toLocaleString('en-US')` (6 uses).
   - The rate note tells the truth:
   ```js
   t=fmtRate(ys)+(got<r*.88?' <span>·</span> <b>held at '+fmtX(got)+'</b>':'')
   ```
   [code; `shots/w1240-09-paused-8x.png` shows "Paused · the tools still work" with "Paused" in gold.]
5. **Calm motion, the same at any frame rate.**
   ```js
   const ke=1-Math.exp(-dt*(S.ride?2.2:7));S.caz=lerp(S.caz,S.az,ke);S.cel=lerp(S.cel,S.el,ke);S.czoom=lerp(S.czoom,S.zoom,ke);
   ```
   - UI fades are long (0.6–0.9 s) and opacity-only, so nothing jumps.
   - The mood matches "deep time": slow, inevitable, no bounce.
6. **Reset reads as time running backwards, not a jump cut.**
   ```js
   o.hidden=false;o.style.transition='none';o.style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{o.style.transition='opacity 1.1s cubic-bezier(.3,0,.2,1)';o.style.opacity=0}))
   ```
   - The old frame (a 2D canvas copy at half resolution) dissolves over the new land.
   - The year counter animates from the old value to 0 over 1 s with smoothstep.
   - The caption says "Back to the start of Grand Canyon.", and an "Undo reset" chip stays for 12 s [code].
7. **Teaching through doing, timed by idleness, never modal.** It has no tutorial overlay and no "Got it" button.
   ```js
   if(S.idle>5&&S.lastHint<1){S.lastHint=1;say(COARSE?'Touch the land. It rains where you drag.':'Click the land and drag. It rains where you go.',7)}
   if(S.idle>24&&S.lastHint<2){S.lastHint=2;say('Then try Drop, Flood and Dam, or watch the film.',7)}
   ```
   - There is one caption slot (`#cap`, 21 px serif, double text-shadow `0 1px 14px #000,0 0 3px #000`). The latest message replaces the previous one, so they never stack [obs: `shots/w1240-07-tool-flood.png`, `shots/w1240-06-history.png`].
8. **Every control explains its consequence when pressed.** There are 11 tools, each with a one-sentence caption, e.g. `['d','Dam','Drag a wall of loose earth across a valley. Watch it fill, then fail.']`. The user learns what will happen before touching the land.
9. **A "watch it" path for people who won't experiment.**
   - The film is a scripted camera path built from sums of smoothstep segments, with 5 timed captions.
   - It opens the cross-section and runs a Then/Now comparison automatically, then hands control back with "Yours now."
   - It is the strongest delight moment: it shows features (cut, history) that most people would never find.
10. **Sharing is the game state itself.**
    - Copy link produces a hash of base36 events, e.g. `#c00000-m0000500m0000600…-2vc0bi54kv-30` [obs].
    - It satisfies the platform's "only plain `#name` passes" rule (letters, digits, hyphens) and holds the complete history, not a screenshot.
    - Replay shows progress, and adapts the grid if the replay would take longer than about 30 s [code].
11. **Pacing control a puzzle player would recognise.** It offers Play/Pause, slower and faster over 10 rates (0.1× to 64×), "1×" as its own reset button, single step, and Reset, each with a key.
    - Disabled ends dim to 0.35 [obs: `shots/w1240-10-max-rate.png`].
    - "The tools still work" while paused, so a fast or slow player can plan.
12. **Performance that never degrades silently.**
    ```js
    if(avgQ>24&&S.tier>0){if(now-climbAt<9000)S.maxTier=S.tier-1;S.tier--;qHold=now+2500;avg=avgQ=18}
    else if(avgQ<15.5&&S.tier<S.maxTier){S.tier++;climbAt=now;qHold=now+2600;avg=avgQ=17}
    ```
    - Tiers change render scale (0.5–1.25), mesh density, MSAA, rain count (500–4,600), cloud layers and plume steps.
    - Software GL (SwiftShader or llvmpipe) gets a 256 grid and the lowest tier from the start.
    - The page drops to a coarser grid only after 70 consecutive slow frames at the lowest tier.
13. **Test hooks made for a robot.** `window.__dt` exposes `run(n)`, `hash()` (FNV over all textures), `state()`/`resume()`, `stats()`, `encode`/`decode`, `audioTest()` and `tier()`. The About text states the design rule: "the land depends only on the steps taken, so it comes out the same at any speed". This is how one tests a simulation without eyes.
14. **The first seconds are designed as a reveal.**
    - Load is deferred two frames (`requestAnimationFrame(()=>requestAnimationFrame(boot))`) so the dark page paints first.
    - The land is pre-simulated (60–420 steps), so the first frame already has rivers.
    - The camera then settles in from 0.25 rad off, and a storm or spring is already scripted to act [code]. A gallery screenshot taken at any moment shows a finished landscape, not a loader [inf].

---

## Weaknesses (against @puzzle standards)

1. **Hard dependency on WebGL2 with float render targets.** Without them the page shows only the fail card [obs, all 12 runs]. Our templates must work on DOM, SVG or 2D canvas, with any GPU path as an extra.
2. **Touch targets:** 26 of 26 visible controls are under 44 px [obs]. Corner links are 28 px tall, mobile time buttons 34×38, tool pills 33–35 px. Film labels are 10.5 px and mobile stats 12 px.
3. **Screen readers get nothing of the experience.** There is no `aria-live` caption, no live clock and no canvas description. The core action (rain or tool on land) has no keyboard path. Tool and place groups lack radio semantics, and the page has no `lang`.
4. **Reduced motion is partial.** The JS skips the ghost, the auto-rotate and lightning, but the 40 s film camera, the 1.1 s crossfade and the CSS fades still run.
5. **Mobile layering collides.** Fixed `bottom:` offsets for legend, caption, About and panels overlap at 390 [obs: `shots/w390-02-world.png`, `shots/w390-04-history.png`]. The tool strip hides 5 of 11 tools offscreen with no affordance [obs: `shots/w390-01-tools.png`].
6. **Shortcuts are hover-only.** Tooltips never appear on touch, and never appeared in headless either. There is no visible key list.
7. **The type scale is ad hoc.** It uses 19 distinct sizes (10.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5, 16, 17, 17.5, 20, 21, 23, 25, 27, 30, 40), with half-pixel steps used inconsistently.
8. **Remixability is low.**
   - It has no CSS custom properties, and 53 colour literals are spread through the CSS.
   - The places and tools tables are readable, but the 1,026-line minified-style script and 30 KB of GLSL make it a poor base for "Make your own" edits.
   - It has no config block and no remix guide.
9. **Platform hygiene.** It has no `claude:search` and no thumbnail, and its title has an explainer after a dash. It detects devices by `screen` size, and in the emulator frame `screen` was 800×600.
10. **Focus ring geometry.** The corner links' asymmetric padding (`6px 12px 6px 0`) makes the 2 px ring hug the text's left edge and nearly touch the next link [obs: `shots/01b-focus-ring-1240.png`].

---

## Platform facts learned

1. **A stored page can be a generated wrapper with the author's content inside `<body>`** [obs].
   - The wrapper is a doctype, charset, `viewport-fit=cover`, a `:root` safe-area padding style and a `[hidden]` rule.
   - The author's `<title>` and `claude:` meta sit in body, and both still work: `document.title` is correct, and the runtime reads the meta, as Sheet City's note describes.
   - The generic wrapper satisfies the guide's rule "viewport-fit=cover only with env(safe-area-inset-*) padding" on its own, which suggests the platform wraps fragments this way [inf].
   - Two gallery copies we hold differ: Sheet City is a bare fragment, Deep Time is wrapped.
2. **`claude:viewport-fit-sides=cover`** appears again, here with `max(Npx, env(safe-area-inset-left/right))` on every edge-anchored element. See `research/craft/sheet-city.md`, Platform facts §1, for the runtime reading.
3. **A gallery page with no `claude:search`, no thumbnail and a long title still reached Explore** [inf from the copy's existence]. These tags are not enforced at listing, but the guide asks for `claude:search`.
4. **Hash sharing that fits the platform rule.** A 70+ character hash of `[0-9a-z-]` (plus uppercase event kinds) was written from inside the frame with `history.replaceState`, and `location.hash` reflected it [obs]. Whether the viewer's address bar and Share link pick it up is [n/t] (`emulator-qa.md` §6.4).
5. **`navigator.clipboard.writeText` resolved from a real click in the frame** [obs: caption "Link copied…"]. `AudioContext` creation inside a click raised no error [obs].
6. **Inside the emulator frame, `screen.width/height` = 800×600**, while the shell reported 1240×800 [obs]. Do not use `screen` to detect phones; use `matchMedia('(pointer:coarse)')` and the frame's `innerWidth`.
7. **`(hover:hover)` and `(pointer:fine)` are both false in headless** [obs; matches `research/platform/probe-runtime.md` §13]. Hover-gated tooltips and hover styles cannot be checked in the emulator.
8. **NEW emulator quirk: mouse clicks can be silently lost in part of the frame right after a load** [obs, 5 runs: `report-click-band-probe.json`, `report-click-band-probe2.json` in the work folder, and `look-287Fqa`, `look-MTJw79`, `look-ZG5MJn` under `/opt/frame-emulator/run/`].
   - **What was lost.** After `load()` at 1240×800, `page.mouse.click` reached the frame only for page y ≤ ~655 and x < ~1200.
     - Clicks lower down or further right landed on the shell's `IFRAME#frame-content` element. The shell's capture listeners saw the pointerdown; the frame saw nothing.
     - `locator.click()` still returned success.
     - The same happened at 1200 wide. Earlier probes mapped the edge to page y between 640 and 660 (frame y about 592–612).
   - **What fixed it.** After a viewport resize, for example `setViewportSize({width:1241,height:800})` then back to 1240, every point reached the frame. At 390 wide after a resize, every point down to y = 790 worked.
   - **Other routes are not affected.** DOM `element.click()` and keyboard input are not affected.
   - **Harness advice:**
     - Nudge the viewport by 1 px after each load before mouse-driven steps.
     - Always assert a click's effect from page state, not from Playwright's return value.
     - Put the controls you test by mouse in the top ~600 px, or drive them with DOM clicks.
   - The cause is unknown. Probably the out-of-process frame's hit-test region is stale relative to the emulated viewport (real window 1200×800) [inf]. Production is unaffected as far as we know [n/t].
9. **Anon viewer noise.** The only log line was the expected `401 /api/account` [obs].

---

## LESSONS FOR @PUZZLE

Each rule is meant to be checkable on a template.

1. **[visual] One subject palette, one hue ramp.** Chrome text uses 6–8 lightness steps of a single hue. Two accents at most: one saturated colour reserved for the primary call to action, and one for focus rings and live values. Check: at most 2 saturated hues in the chrome CSS; every grey shares one hue within ±10°.
2. **[visual] Floating pill chrome with two distinct selected levels.**
   - Groups: radius 999 px, surface alpha 0.78–0.92, 1 px hairline at 12–30% of the ink colour, and at most one soft shadow (≈ `0 6px 24px rgba(0,0,0,.45)`).
   - The primary choice inverts fully (fill = light ink, text = ground). Secondary navigation uses a 14% tint.
   - Check: the two selected styles differ in fill luminance by ≥ 50%.
3. **[visual] Display serif plus UI sans, with tabular numbers.** Title, big numbers and narrative captions use a characterful serif. Controls use `system-ui`. Every changing number has `font-variant-numeric: tabular-nums`. Check: no digit-width jitter when a timer or score ticks.
4. **[visual] A disciplined type scale.** Use at most 6 sizes from one ratio (for example 13/15/17/21/27/40 px, ≈1.25). Nothing below 13 px; mobile keeps the same steps. Deep Time's 19 sizes are the counter-example.
5. **[copy] Readouts are instruments.** A big value, its unit as a separate word, and a context line ("3 of 12 solved · best 1:42"). Numbers go through `toLocaleString('en-US')` and are rounded to a meaningful step. When anything degrades, say so in the readout, the way "held at 3.2×" does.
6. **[motion] Frame-rate-independent easing only.**
   - Continuous follow uses `v += (t - v) * (1 - Math.exp(-dt * k))`, with k ≈ 6–9 for UI and ≈ 2–3 for cinematic moves.
   - CSS chrome fades are opacity-only, 0.6–0.9 s; captions 0.7 s.
   - No per-frame fixed lerps, no `setInterval` animation.
   - Check: a 30 fps throttle gives the same motion duration as 60 fps.
7. **[motion] Destructive actions are visible reversals.** "New puzzle" and "Reset" crossfade a snapshot of the old board over ~1.1 s `cubic-bezier(.3,0,.2,1)`, and count the timer or score back over ~1 s. Never a hard cut.
8. **[interaction] Undo is a promise.** Reset and new puzzle leave an inline "Undo" chip for ≥ 10 s beside the readout. Every move is undoable, and the game is fully usable while paused (planning mode).
9. **[onboarding] Three-beat self-teaching.**
   - (a) The subtitle names one verb, and the default tool is preselected, so the first tap does something.
   - (b) The first input triggers a caption that confirms the action and teaches the second gesture.
   - (c) Idle hints follow at ~5 s and ~24 s, plus an optional ghost demo move at ~11 s, skipped under reduced motion.
   - The intro text collapses after the first input.
   - Check: a new player reaches a correct first move with no modal.
10. **[onboarding][copy] Every mode button explains its consequence on press.** One sentence: imperative verb, then visible result ("Tap a cell to mark it. Two marks make a cross."). Show it in a single caption slot (latest wins) for 3–7 s, never stacked, with `aria-live="polite"`.
11. **[onboarding] Offer "watch it".** A 15–40 s scripted demo (solve a tiny board) with 3–5 timed captions. Any input interrupts it and hands back control with a short "Your turn." line.
12. **[platform][engineering] Share the game, not a picture.**
    - Encode seed, size and the move list into a hash of only `[A-Za-z0-9-]`, which fits the platform's plain-`#name` rule.
    - Restore by deterministic replay with a visible percentage.
    - Fall back to a summary if the replay would take more than ~2 s.
    - Copy with `navigator.clipboard.writeText` inside the click, and fall back to a select-all input.
13. **[engineering] Determinism plus a test hook.** Game state depends only on seed and moves, never on frame time. Expose `window.__qa` with `ready`, `state`, `moves`, a state hash and a `run(n)` or `apply(moves)` helper, so QA can assert equal hashes after a replay.
14. **[engineering] Adaptive cost with hysteresis.** Track frame time with an EMA (α ≈ 0.06). Lower the effect tier above 24 ms, raise it below 15.5 ms, hold 2.5 s between changes, and never re-climb to a tier that failed within 9 s. Cap the device pixel ratio at 1.75 on desktop and 2 on touch. Pause when `document.hidden`.
15. **[interaction][engineering] Sound off by default, synthesized, honest label.**
    - A toggle that reads "Sound: off/on" with `aria-pressed`.
    - The `AudioContext` is created in that click. Sounds are built from noise and oscillators (0 asset bytes) through a compressor.
    - Suspend on `visibilitychange`. Test levels offline with `OfflineAudioContext`.
16. **[visual][engineering] An on-theme failure state.** If a feature is missing (storage, clipboard, a GPU extra), show the game's own motif in pure CSS behind a centred card with the title and one plain sentence. Never a blank page or a raw error. Check by forcing each failure path in the emulator.
17. **[visual] One breakpoint that restructures, and layers that flow.**
    - At ~600–820 px, swap long labels for short ones (`.lg`/`.sm` spans), go icon-only on secondary controls, and hide secondary stats until the first input.
    - Edge offsets use `max(16px, env(safe-area-inset-*))`.
    - Stack legend, caption and tray in one flex column instead of separate `bottom:` offsets.
    - Check: 0 overlapping visible boxes at 360/390/768.
18. **[interaction] Meet the bar Deep Time misses.**
    - Every target is ≥ 44×44 px (extend hit areas with padding, not just the visuals).
    - Mutually exclusive tools are `role=radiogroup`/`radio` with arrow keys.
    - The core action has a keyboard path (arrow keys plus Enter or Space on a focused grid cell).
    - Shortcuts are listed in a visible Help panel, not only in hover tooltips.
    - Checks: the harness's `smallTargets` must be 0, and a keyboard-only solve must succeed.
19. **[copy] Voice.** Plain, present tense, second person. No exclamation marks, no emoji. Numbers carry units. Limits are admitted ("This browser has no sound output for web pages."). An About or How-it-works panel says what is computed or generated and what is simplified.
20. **[thumbnail][platform] The first frame is the poster.**
    - Paint the dark ground, then the finished board within two frames: pre-generate, never show a spinner.
    - Ease the camera or board in from slightly off-pose over ~1 s, so a screenshot at any moment looks composed.
    - Ship `<meta name="claude:search">` and a `<title>` without an explainer after a dash; Deep Time has neither.

**QA lesson from this study (for `emulator-qa.md`).** After `load()`, nudge the viewport by 1 px and back before mouse steps, and check every click's effect from page state. Without the nudge, clicks in the frame's lower band or right edge were lost while Playwright reported success (Platform facts §8).

---

## Evidence index

**Screenshots** (`/tmp/claude-0/s/745098434361/scratchpad/refs/work-deep-time/shots/`). "Chrome" shots show the DOM controls forced visible over the blank canvas, because WebGL is off.
- `00-fail-webgl-off-owner-1240.png`: the real first screen in the emulator, the on-theme WebGL fail card.
- `00-fail-webgl-off-anon-390.png`: the same as an anon viewer at 390, below the shell banner.
- `01-chrome-firstrun-1240.png` (and its duplicate `w1240-01-firstrun.png`): first-run chrome, showing hierarchy, pills and the orange call to action.
- `01b-focus-ring-1240.png`: gold `:focus-visible` ring on "Sound: off".
- `w1240-02-world.png`: World sliders and the grid selector; the subtitle collapsing after the first touch.
- `w1240-03-views-water.png`, `w1240-04-views-removed.png`: Views with legend swatches, including gradient swatches.
- `w1240-05-places.png`: six place pills.
- `w1240-06-history.png`: History panel, empty filmstrip (no GL), the caption.
- `w1240-07-tool-flood.png`: the tool caption "Hold to raise a flash flood…".
- `w1240-08-about.png`: the About panel (640 words, scrolls 1,383/460 px).
- `w1240-09-paused-8x.png`: keyboard-driven pause at 8×, the gold "Paused · the tools still work", the caption.
- `w1240-10-max-rate.png`: 64×, with ⏩ disabled at 0.35 opacity.
- `w1240-11-copy-link.png`: Copy link caption.
- `w390-01-tools.png`: mobile restructure ("Film" label, icon-only time pill, offscreen tools).
- `w390-02-world.png`: **collision** of the World panel, legend and caption.
- `w390-03-views-carving.png`, `w390-04-history.png` (**collision**), `w390-05-about.png`.
- `w768-01-tools.png`: tablet width.

**Reports**
- `/tmp/claude-0/s/745098434361/scratchpad/refs/work-deep-time/report-matrix.json`: the 12-run matrix (`look-yZHtvL`).
- `/tmp/claude-0/s/745098434361/scratchpad/refs/work-deep-time/report-steps.json`: the exploratory steps (`look-mbKuRb`).
- `/tmp/claude-0/s/745098434361/scratchpad/refs/work-deep-time/report-click-band-probe.json` and `/tmp/claude-0/s/745098434361/scratchpad/refs/work-deep-time/report-click-band-probe2.json`: the click-routing probes. Further probes are in `/opt/frame-emulator/run/look-287Fqa`, `/opt/frame-emulator/run/look-MTJw79` and `/opt/frame-emulator/run/look-ZG5MJn`.

**Scripts and skeleton**
- `/tmp/claude-0/s/745098434361/scratchpad/scripts-deep-time/anatomy.py` (size and API counts).
- `/tmp/claude-0/s/745098434361/scratchpad/refs/work-deep-time/skeleton.js` (the JS with GLSL removed).
