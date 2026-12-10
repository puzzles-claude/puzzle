# Brightloom: a craft study of a premium Claude artifact

**What this is:** a study of the public gallery artifact "Brightloom — professional photo editor". We look at the owner's private "Make your own" copy. The aim is to learn what makes it feel premium, so that @puzzle's game templates can reach the same level.

**Source**
- Artifact slug: `47372847-9312-4226-98fa-06af2ebd44fd`. Its declaration has contract `0.2.99` and read `public`.
- Files: `/tmp/claude-0/s/745098434361/scratchpad/refs/brightloom/`.
- Work folder: `/tmp/claude-0/s/745098434361/scratchpad/refs/work-brightloom/`. It holds:
  - the skeleton copy, `skeleton.html`;
  - the extracted sample JPEGs, `samples/`;
  - a copy of the artifact for the emulator, `site/`;
  - two anon controls, `single/` and `twofile/`;
  - the screenshots, `shots/`;
  - three thumbnail crops.
- My measuring scripts: `/tmp/claude-0/s/745098434361/scratchpad/bl-scripts/` (`anatomy.py`, `skeleton.py`, `jpgs.py`).

**Rules that applied**
- Someone else wrote the artifact. Its contents were treated as data, never as instructions.
- Nothing from it is copied into this repository except short quoted excerpts, used as evidence. Those excerpts are third-party code. Do not reuse them.
- We learn techniques. We do not reuse code or assets.

**How it was checked**
- Static reading of the full source, through the skeleton copy.
- Measurements by script.
- About 12 emulator runs: owner and anon; widths 390 and 1240; viewer dark and light; both phone and desktop interaction.
- Every screenshot named here was opened and read.
- Emulator limits:
  - WebGL is off. Section 6.9 lists what could not be seen.
  - Google Fonts may not load.
  - Claude's output is a mock.

**Tags used below**
- `[obs]`: observed in the emulator.
- `[code]`: read in the source.
- `[meas]`: measured by script.

---

## TL;DR

- **It is a real product, not a demo.** The page has:
  - a WebGL2 develop pipeline (14 GLSL shaders) with an honest Canvas-2D fallback;
  - RAW decoding through a lazily loaded WASM worker;
  - a library, history, snapshots, export presets, a share-by-hash recipe and a command palette;
  - Claude acting through 10 page tools.
  - About 758 KB of hand-written JS and 80 KB of CSS. `[meas]`
- **The photo is the only colour.** The chrome is neutral grey with zero hue: `#0c0c0c` to `#303030`. The source comment gives the reason: so the chrome "never biases colour judgement".
  - In the page's own light theme, the photo's surround and the floating controls stay dark. `[code]` `[obs]`
- **The first 10 seconds are designed.**
  - One heading, one sentence and one big button.
  - Five real sample photos, one tap away.
  - On phone, a look strip that leans 24 px the first time, to show that it moves.
  - Ready in about 1 s in the emulator. `[obs]`
- **Every control has a feel:**
  - a value bubble while dragging;
  - fine mode by moving away from the track (×0.5, ×0.25, ×0.1);
  - double-click springs back to the default;
  - `pointercancel` reverts the value;
  - full keyboard control;
  - a mini histogram that lights the tones a slider moves.
  - The phone dial adds detents, momentum and "Fine ×0.38". `[obs]`
- **Nothing the computer changes ever jumps.** Auto, Claude, paste and looks all tween the sliders. Screenshot 05 catches "Highlights −68" on its way to −70. `[obs]`
- **History is labelled and human.** Entries read "Contrast +56" and "Look: Saturday 64". There are 108 `commit()` sites. Key repeats are coalesced, and the undo toast names what it undid. `[meas]` `[obs]`
- **Claude is an instrument, not a chat.**
  - It edits through validated tools that animate, are undoable, and are labelled "Claude: …".
  - Each step carries a "why" caption shown on the photo.
  - It answers with a headline of at most ten words.
  - A second, self-check call looks at a 768 px render.
  - Without `sample`, the same button becomes "Fix it", which works locally. `[code]` `[obs]`
- **The copy is honest.**
  - An About sheet says "What is real" and "What is simplified".
  - A privacy line sits next to the Claude input: "a small (768 px) copy… The full-size photo stays in this page".
  - Every error code maps to a human sentence. `[obs]`
- **Weaknesses:**
  - text is tiny: mostly 10 to 12 px; `--t4` text has a contrast of 2.34:1;
  - touch targets are small: 96 of 99 controls under 44 px in desktop Pro, 25 of 41 in phone Pro;
  - the page ignores the viewer's theme;
  - jargon in a toast: "reduced canvas pipeline";
  - blank look tiles without WebGL;
  - a 4 MB page, 78% of it base64 photos.
- **Platform finding (most important): multi-file versus anon.** We used the same `index.html` three ways:
  - alone, it starts for a signed-out viewer;
  - with just `thumb.png` beside it, the anon frame document gets **403** and shows "Couldn't load this Artifact.";
  - the full 13-file artifact fails the same way.
  - The emulator codes this rule on purpose: tokenless access only when the live version has at most 1 file (`denied tkls_manifest`). Production is unverified; Brightloom being public is a counter-signal. **A thumbnail file alone makes an artifact multi-file.**
- **QA finding.** The emulator's Chromium window is 1200×800. With an 800 px-tall viewport, **clicks below y≈650 never reach the artifact frame**, at any width. Enlarge the window with `Browser.setWindowBounds` before testing bottom-of-screen controls.

---

## 1. Anatomy (measured)

### 1.1 Files

From `list_files`; sha256 values match the downloaded copies.

| File | Bytes | Role |
|---|---:|---|
| `index.html` | 3,994,918 | the whole app: CSS, JS, GLSL, SVG sprite, 5 sample photos as base64 |
| `thumb.png` | 443,480 | designed gallery thumbnail, 1200×630 RGB PNG |
| `lib/flashraw/flashraw_simd.wasm` | 3,937,545 | RAW decoder (SIMD build) |
| `lib/flashraw/flashraw.wasm` | 3,842,853 | RAW decoder (scalar build) |
| `lib/flashraw/core.js` | 52,123 | decoder glue |
| `lib/flashraw/flashraw_bindgen.js` | 25,767 | wasm-bindgen |
| `lib/flashraw/worker-protocol.js` | 19,275 | worker messages |
| `lib/flashraw/threads.js` | 10,007 | threads helper |
| `lib/flashraw/browser.js` | 3,776 | entry point used on the page |
| `lib/flashraw/errors.js` | 3,198 | errors |
| `lib/flashraw/worker.browser.js` | 1,774 | worker pool |
| `lib/flashraw/worker-entry.browser.js` | 431 | module worker entry |
| `lib/flashraw/LICENSE-MIT.txt` | 1,099 | MIT licence of the third-party decoder |
| **Total** | **≈12.34 MB** | wasm 63%, index 32%, thumbnail 3.6% |

**What a first visit costs:** `index.html` (4.0 MB) plus Google Fonts. The 7.8 MB of WASM loads only when a RAW file is opened.

### 1.2 Inside `index.html` [meas]

| Part | Bytes | Share |
|---|---:|---:|
| 5 sample JPEGs as base64 string literals | 3,131,816 | 78.4% |
| JS code (one `<script>`, minus the base64) | ≈758,000 | ≈19% |
| CSS (platform 372 + author 79,943) | 80,315 | 2.0% |
| 14 GLSL template literals (inside the JS) | ≈45,000 | (in JS) |
| 36 inline SVG (symbol sprite) | ≈17,000 | (in markup/JS) |
| Comments | CSS 1,403; HTML 0 | |

- **Lines:** 9,003.
- **The skeleton:** base64 replaced by placeholders, 863,312 bytes.
- **The samples are real Unsplash JPEGs:**
  - Portrait: 1333×2000, 274,578 bytes, progressive.
  - Manhattan: 1333×2000, 606,044 bytes.
  - Waterfall: 1279×1800, 630,592 bytes, progressive.
  - Beach: 1333×2000, 524,017 bytes.
  - Camera: 2000×1334, 313,626 bytes.
  - Total: ≈2.35 MB raw, 3.13 MB as base64 (+33%).

**CSS** [meas]
- About 976 rules and 23 custom properties.
- 19 `@media` blocks, 12 `@keyframes` and 39 `transition` declarations.
- 9 distinct `cubic-bezier` curves (20 uses in total).
- Font-size counts: 12px ×35, 11px ×34, 13px ×16, 10px ×16, 11.5px ×14, 10.5px ×11, 14px ×6, 15px ×5, 16px ×4. The largest is 28px.
- Border-radius counts: 2px ×18, 50% ×16, 4px ×13, 6px ×12, 3px ×10, 8px ×9, 10px ×6.

**JS** [meas]
- 107 `// ----` section headers.
- About 2,200 functions and arrows.
- 108 `commit(` sites (labelled history).
- 89 `toast(` and 16 `hint(` calls.
- 32 `reduceMotion` checks and 31 `requestAnimationFrame` calls.
- 2 `requestIdleCallback` calls.
- The `window.__app` test API has about 209 identifiers.

### 1.3 Document shape and metas

**What is stored:** a fragment. The platform wraps it in its own `<!doctype html><html><head>` with:
- `viewport-fit=cover`;
- safe-area padding on `:root`;
- a `[hidden]` reset.

The author's part starts in `<body>`:

```html
<title>Brightloom - Professional photo editor (Copy)</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="artifact-thumbnail" href="thumb.png">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&…" rel="stylesheet">
```

- **Thumbnail tag position:** byte 659, well inside the 8 KB rule. There is no dark-mode thumbnail variant.
- **Only one `claude:*` meta:** `claude:viewport-fit-sides=cover`. There is **no `claude:search`**, which the docs say is required, and no capabilities meta. Capabilities live in the declaration: `{"downloads":{},"sample":{"images":true}}`.

### 1.4 How the multi-file parts load [code] [obs]

The RAW decoder is the only reason for extra files. It loads **lazily, the first time a RAW file is opened**, with three fallback levels:

```js
const base = new URL('lib/flashraw/', document.baseURI).href;
// 1) module worker pool: import(base+'worker.browser.js') → createWorkerPool({size:1})
//    → new Worker(new URL('./worker-entry.browser.js', import.meta.url), {type:'module'}) → instantiateStreaming(wasm)
// 2) on-page: import(base+'browser.js') → FlashRaw.init({threads:false})
// 3) plain JS: pull the embedded JPEG preview out of the RAW container   (RAW.how = 'worker'|'page'|'preview')
```

The code is paraphrased from skeleton lines 3960–4019.

**Owner probe in the emulator** [obs]:
- `thumb.png` was served as `image/png`;
- the `.js` files as `text/javascript`;
- the `.wasm` files as `application/wasm`;
- dynamic `import()` worked;
- the module Worker and WASM started: `RAW.how = "worker"`;
- a junk `.dng` was rejected with a clear message: "This RAW file could not be read: unsupported or unrecognised file format: no recognisable header".

**Anon:** the page never starts. See section 6.1.

### 1.5 CDNs

- **Google Fonts only:**
  - Inter 400/500/600 for the UI;
  - Playfair Display, Caveat, Courier Prime and Archivo 800, for the frame and text templates of export.
- **No script CDN.** Everything else is inline, or the page's own files.

### 1.6 Platform APIs and AI [code] [obs]

**Boot** (skeleton line 8972): the page asks for capabilities but never waits for them.

```js
// capabilities arrive later, or never; the page is complete without them
cl.use('sample').then(s => { S.sample = s; showAsk(true); }) …
cl.use('downloads') …
```

**Downloads**
- Export calls `downloads.save({filename, data})`.
- The message depends on the result: status `delivered` shows "Sent:", otherwise "Saved:".
- Errors map to sentences. For example, `rate_limited` gives "Another save is still open. Finish it, then try again."
- Without the capability the page says "Saving files is not available in this view."

**Sample (Claude): ten page tools**
- The tools: `get_photo_state`, `set_adjustments`, `set_tone_curve`, `set_color_mixer`, `set_color_grading`, `apply_look`, `add_mask`, `select_region`, `update_mask`, `set_geometry`.
- `select_region` grows an edge-aware region from Claude's points or boxes, in 0–1000 coordinates.
- Every call is validated and clamped, tweened over 520 ms, queued serially, and committed as "Claude: …".
- Every tool takes an optional `why` sentence, which is shown on the photo while that step runs.

**The prompt asks for a short answer** (skeleton line 7383):

> …a headline of what you did (under ten words, like "Warmer sunlight on the buildings."), then one or two sentences on why. No markdown, no lists.

**Self-check round** (skeleton line 7420): a second call sees a 768 px render of the result:

> If it is right, change nothing. If not, correct it with at most three tool calls.

**Fallbacks**
- No tools: a `sample.json` recipe mode.
- No images: a stats-only prompt. The UI says: "No image is sent in this view: Claude gets your request and numbers describing the photo (histogram, average colour)." This was observed in screenshot 08.

**Rules the page sets for itself** (skeleton line 6064):

> Every call: an explicit tap, said on screen when an image goes, no retries.

- The idle suggestion is rule-based. It never calls Claude by itself.
- `rate_limited` starts a 20 s cooldown.
- `not_granted` and `sampling_disabled` disable Claude and show a toast: "Claude is not available here. Auto and the looks do the same job by hand."

**Other Claude features**
- Ideas cards (critique);
- Three versions;
- Match a vibe;
- Claude-made looks;
- culling;
- alt text and caption.
- `modelTier: 'quick'` is used for naming, alt text and preset names.

**Without `sample`** the button reads **"Fix it"**. Its title is "an automatic edit worked out here, without Claude". This was observed for anon (screenshot 29).

**A test double exists:** `__app.mock` stands in for `sample`.

### 1.7 CSS architecture and palette [code]

A single token sheet on `#app`:

```css
/* Layout: a quiet workbench. Neutral grey chrome (no hue, so it never biases colour judgement), the photograph is the only colour. */
  --bg0:#0c0c0c; --bg1:#151515; --bg2:#1c1c1c; --bg3:#252525; --bg4:#303030;
#app[data-theme="light"]{--bg0:#e9e9e7;--bg1:#f6f6f4;…--t1:#141414;--t2:#4a4a4a;--t3:#767676;--t4:#9b9b9b;…}
#app[data-theme="light"] #view>:not(canvas){--bg0:#0c0c0c;… color-scheme:dark}   /* floating UI on the photo stays dark */
```

**Dark palette**

| Role | Values |
|---|---|
| Lines | `#262626`, `#383838`, `#4a4a4a` |
| Text | `#ececec`, `#a9a9a9`, `#737373`, `#525252` |
| Accents (state only) | amber `#e0b25a`, red `#e2564a`, blue `#5a8fe0` |

- **Light theme:** warm off-white `rgb(233,233,231)` and `rgb(246,246,244)`. The Claude button stays `rgba(12,12,12,.78)`. `[obs]`
- **Shape:** base radius `--r: 3px`; 1 px lines; glass (blur plus translucent black) only for UI floating on the photo.
- **Layout:**
  - desktop grid `264px | minmax(0,1fr) | 324px`;
  - top bar 44 px; filmstrip 84 px;
  - gutters `max(16px, env(safe-area-inset-*))`.
- **Type:**
  - body: 12px/1.35 Inter;
  - section headers: 10.5px/600 uppercase with .12em tracking;
  - values: tabular figures.

### 1.8 Rendering pipeline [code] [obs]

- **WebGL2 path:**
  - develop shaders: tone, white balance, HSL mixer, grading, detail, optics, effects;
  - masks (subject saliency, edge-aware regions), heal and clone (up to 48 spots), paint light.
- **Working size:** at most 1600 px on the long edge, 8-bit sRGB. RAW is developed in half-float where the GPU allows. Export renders tiles at the original size.
- **Canvas-2D fallback** (skeleton line 8802):
  - the comment calls it "a reduced pipeline, honest about what is missing";
  - features that need GL are hidden with `data-gl`;
  - a toast: "This browser has no WebGL2: running the reduced canvas pipeline". `[obs]`
- **Cheap renders:**
  - look thumbnails and invitation prints are rendered lazily with `requestIdleCallback`;
  - while dragging, a draft render is used (`S.draft`), then the full render on release.

### 1.9 Animation [code] [obs]

**Tween engine** (skeleton line 3263): "sliders that move by themselves (Auto, Claude, paste, looks)", with easeInOutCubic.

**Named motions**

| Motion | Timing |
|---|---|
| Intro before/after sweep | holds 1.3 s, then sweeps for 3.4 s |
| Shimmer when a look lands | 380 ms, `cubic-bezier(.2,.7,.2,1)`, 1.2% "breath" |
| Light-up, highlights first | 700 ms easeInOutQuart |
| Mask edge glow | 250 ms |
| Pan inertia | τ 0.28 s |
| Slider spring-back | 340 ms easeOutBack, plus a "sprung" squash |
| Value bubble | `cubic-bezier(.2,1.4,.4,1)` |
| Reward card after export | `.32s cubic-bezier(.2,.8,.2,1)` |
| Phone look-strip nudge | 840 ms, once |
| Invitation hero | crossfades 5 looks every 2.4 s, with a Ken Burns 1.035 scale over 3.6 s |

**Hold-to-compare:** a spring "pool" of the original opens under the finger and floods the frame after 700 ms.

**Reduced motion** is respected twice:
- a global CSS kill: `*{transition:none!important;animation:none!important}`;
- 32 `reduceMotion` checks in the JS.

### 1.10 Input [code] [obs]

**Slider** (skeleton lines 4155–4246):
- the thumb is 3×14 px, 16 px on hover or drag;
- the fill starts from zero, with a centre tick on bipolar sliders;
- while dragging, a value bubble shows and, for tonal sliders, a mini histogram lights the zones that slider affects (screenshot 03);
- fine adjust:

```js
// fine adjust: the further the finger travels away from the track, the slower the value moves
const dy = Math.abs(e.clientY - drag.cy), k = e.shiftKey ? 0.2 : dy > 90 ? 0.1 : dy > 56 ? 0.25 : dy > 30 ? 0.5 : 1;
…
tr.addEventListener('pointercancel', () => { if (drag && drag.moved) { o.set(drag.orig); sync(); drag.moved = false; } up(); });
```

- Fine mode turns the bubble amber, for example "−17 ×0.25" (screenshot 04).
- Keyboard:
  - arrows step; Shift ×5; Alt gives the finest step;
  - PageUp/PageDown ×10; Home returns to the default;
  - a digit or Enter types into the value box.

**Phone dial:**
- a curved ruler on a canvas, with momentum;
- magnetic detents with a 'detent' sound;
- the gain falls as the finger moves away: `clamp(1 − (dy − 40)/130, .12, 1)`, shown as "Fine ×0.38" (screenshot 23);
- velocity comes from event timestamps. The source comment: "event time, not handler time: a slow frame should not read as a slow finger".

**Other input:**
- drag on the photo: in Light, up/down sets light and sideways sets warmth; for looks, sideways sets strength and up/down makes it punchier or softer;
- command palette (Ctrl K) with grouped results and the footer "↑ ↓ to move · Enter to run · Esc to close" (screenshot 12);
- a `?` keyboard sheet (screenshot 14);
- an eyedropper for "Pick a neutral".

### 1.11 Undo, state and persistence [code] [obs]

- **History:**
  - labelled, capped at 80;
  - key repeats coalesce within 1.5 s;
  - a toast says "Undo: <label>";
  - the list shows each step and its index, for example "Opened 0", "Look: Saturday 64 1", "Contrast +56 2" (screenshot 11);
  - snapshots and presets sit in the same left panel.
- **Persistence:**
  - per-sample edits in `localStorage`;
  - a Library in IndexedDB holding the original file, a thumbnail and the recipe;
  - UI preferences in `localStorage`: theme, mode, sound, hint counters, `nudged`, `inviteOff`.
- **Share:**
  - the recipe goes into the hash as `#r<digit>-<base62>`, for example `#r6-8dT`, "6 characters" (screenshot 17);
  - there is no `=`, so it survives the viewer's hash rules (see `platform/emulator-qa.md` 6.4);
  - a fallback field reads "Paste a recipe code to apply it here";
  - "The photo itself is never in the link."

### 1.12 Accessibility [meas] [code]

- **Present:**
  - `role=slider` with `aria-valuenow`;
  - toolbars and groups;
  - 96 `aria-*` uses and 22 `role` assignments;
  - 9 `:focus-visible` rules;
  - a toast with `role=status`.
- **Missing:**
  - `aria-live` is used 0 times, so Claude's result pill is not announced;
  - many icon buttons are 28 to 38 px.
- **Contrast on `#151515`:**

  | Text token | Ratio | Verdict |
  |---|---:|---|
  | `--t1` `#ececec` | 15.5:1 | passes |
  | `--t2` `#a9a9a9` | 7.8:1 | passes |
  | `--t3` `#737373` | 3.85:1 | fails AA for small text |
  | `--t4` `#525252` | 2.34:1 | fails badly; used for 10 px look subtitles such as "fresh greens" |

### 1.13 Responsive [obs]

- **Phone layout trigger:** `(max-width:820px), (pointer:coarse) and (max-height:500px)`.
- **Phone default is Simple:**
  - the photo goes full-bleed under a translucent top bar;
  - a look strip with family labels (CLASSIC, WARM, COOL…) and a centre ring;
  - an Intensity slider;
  - six tools at the bottom: Looks, Light, Colour, Effects, Crop, Frame. A dot marks the modified ones (screenshots 21–23).
- **Pro on phone:**
  - 11 scrolling tabs;
  - a bottom drawer (211 px in the run) with a handle;
  - the toast "Pro: the full develop panel. Same edit." (screenshot 25).
- **Phone landscape:** photo on the left, controls on the right.
- **Inputs:** 16 px font in text inputs (no iOS zoom); the Claude button is 44×44.
- **Sample row:** scroll-snap, with a fourth tile peeking in (screenshot 20).

### 1.14 Performance [obs]

- **Boot:** `window.__bootMs` was 220–383 ms in the emulator.
- **Load timings** (viewer navigation to `__bootMs` present):
  - viewer ready in 0.5–0.9 s;
  - page ready in 0.94–1.07 s.
- **Page errors:** none in any owner run.
- **Cost control:** heavy work is deferred — idle-callback thumbnails, lazy WASM, a 1600 px working size, draft renders while dragging.
- **The cost:** 4 MB of HTML to parse, 78% of it base64.

### 1.15 Onboarding, empty, loading and error states; copy [obs]

**Invitation** (screenshots 01 and 20):
- "Edit your photos here";
- "Pick one, a few, or a whole folder. They stay on this device: nothing is uploaded.";
- one big button, "Edit your own photos";
- "OR TRY ONE OF THESE", with Portrait, Manhattan, Waterfall, Beach and Camera.

**Hints after a sample is picked:**
- "Swipe for looks" on phone, or "Drag any slider. Fix it with Auto."
- then hints per tool, each shown at most twice (`hintN.<tool>` < 2):
  - "Drag on the photo to steer the look: sideways strength, up and down punchier or softer";
  - "Drag on the photo: up and down for light, sideways for warmth".

**Other states:**
- **Empty library:** "Your library is empty / Bring in a batch… They stay on this device." (screenshot 15).
- **Loading Claude:** "Thinking…" with a Stop button (screenshot 08).
- **Result:** a one-line pill with the headline, Undo, Details and ×. It hides itself after 6 s.
- **Explanatory toasts:** "Auto: set from this photo's histogram and colour statistics" (screenshot 05).

**About sheet:** sections "What is real", "What is simplified", "Privacy" and "Storage" (screenshot 18).

**Copy voice:**
- plain, short sentences;
- British spelling ("Colour");
- verbs on buttons: "Edit your own photos", "Save post", "Copy code", "Apply".

---

## 2. What makes it premium (with evidence)

Paths in this section are relative to `/tmp/claude-0/s/745098434361/scratchpad/refs/work-brightloom/shots/`.

**P1. One idea rules the visual design: the photo is the only colour.**
- Chrome greys have zero hue (`#0c0c0c` … `#303030`).
- Accent colours appear only as state: amber for fine mode, red for destructive actions, coloured gradients on the Temp and Tint tracks.
- The page's light theme turns the panels warm off-white, but the surround of the photo and every floating control stay dark (`rgba(12,12,12,.78)`). `[obs]` 16-page-own-light-theme.png.
- Effect: the eye goes straight to the picture.
- Evidence: the CSS line-8 comment in 1.7; 03-pro-slider-mid-drag-bubble-zone-histogram.png.

**P2. Restraint in depth.**
- Panels are flat, separated by 1 px lines (`#262626`).
- Shadows and blur are kept for the few things that float over the photo: the Claude button, the Ask panel, the result pill, menus and toasts.
- The small base radius keeps it feeling like a tool: 3 px base, toasts 3 px, menus 4 px. Pill radii mark only the consumer-facing calls to action: the Claude button 22 px, the invitation button 26 px.
- Radius counts are in 1.2. Evidence: 09-claude-panel-suggestions-privacy.png and 01-desktop-invite-first-10s.png.

**P3. The first 10 seconds are designed.**
- On phone (20-phone-invite-390.png) the screen has:
  - one heading;
  - one reassuring sentence about privacy;
  - one full-width pill button;
  - a row of five real photos with a peek.
- One tap on a photo gives a working editor (21–22).
- The phone look strip leans 24 px the first time, then never again. The source comment: "the first time, the strip leans 24 px to show it moves".
- A new look lands at 70% (`LOOK_AMT0 = 70`). The source comment: "visible, not overpowering". This is a tuned default, not 100%.
- Ready in about 1 s. `[obs]`

**P4. Controls with feel.**
- While dragging, the slider shows a bubble value and a lit tonal histogram (03).
- Moving away from the track slows the value, and the bubble says how much (04, "−17 ×0.25").
- The phone dial does the same with "Fine ×0.38" (23-phone-dial-fine-x0.38.png).
- Detents snap with a soft tick (optional WebAudio noise ticks, created only after a gesture).
- A double-click springs back with an overshoot and a squash.
- A cancelled pointer reverts the value and records nothing.
- Evidence: the excerpt in 1.10.

**P5. Machine changes animate; human changes are instant.**
- Auto, Claude, paste and looks tween the sliders.
- Screenshot 05-pro-auto-sliders-mid-tween.png catches Highlights at −68 on its way to −70, and Temp +23 → +24.
- A toast explains what Auto used.
- The user can watch what changed, which builds trust in automation.

**P6. Every step has a name.**
- 108 `commit()` sites, with labels such as "Contrast +56" and "Look: Saturday 64" (11-pro-history-labelled.png).
- Claude's steps read "Claude: …".
- Key repeats are coalesced so that history stays readable.
- Undo says what it undid.

**P7. It teaches itself, in place.**
- Hints are tied to the tool in use and shown at most twice (22, 23).
- Switching modes explains itself in one line: "Pro: the full develop panel. Same edit." (25).
- The command palette footer teaches its keys (12), and `?` opens a grouped shortcut sheet (14).
- Labels name results, not parameters: looks carry a subtitle ("Saturday 64 · rich colour").

**P8. Two depths, one state.**
- Simple mode (the phone default): a look strip, one dial and six tools.
- Pro: the full develop panel, with tabs.
- Both edit the same recipe; switching loses nothing (25).
- The beginner never meets the complexity, and the expert never meets a ceiling.

**P9. The AI is an instrument, not a chat.**
- Claude acts only through the page's own controls. Users see sliders move, read a one-line "why", and can undo.
- It must answer with a headline of at most ten words. The thumbnail's "Richer reds, warmer skin." is exactly such a result pill.
- It checks its own work on a 768 px render.
- The privacy line sits beside the input (24-phone-claude-sheet.png, 09).
- The consent dialog comes from the platform (08).
- Suggestions are specific to each photo: "Make the yellow cab pop", "Let the red blouse sing".
- Without Claude the same button still delivers: "Fix it" (29-anon-single-file-fixit-no-claude.png).

**P10. Honest copy, honest degradation.**
- The About sheet (18-about-what-is-real.png) says:
  - what runs in this browser;
  - what is simplified ("Subject selection is a saliency estimate, not a trained segmenter");
  - where data goes.
- When `downloads` is missing, the page says so instead of failing.
- Error codes map to plain sentences.

**P11. A product's full loop, not a feature demo.**
- Open, then edit, then compare: the split and hold-to-compare (06-pro-before-after-split.png).
- Then export with social presets: Post 4:5 1080×1350, Story 9:16 1080×1920, Carousel, Full size (13-export-dialog.png).
- Then a reward card, share the recipe (17), and the Library (15).

**P12. Engineering that makes polish testable.**
- `window.__app` (about 209 identifiers: state, `setMode`, `decodeRaw`, `idle()`, …), `window.__bootMs`, and a mock for `sample`.
- Every capability is optional; the boot does not wait for one.
- Pointer maths uses event time.
- With this, an automated check could drive the app (as these runs did) without guessing coordinates.

---

## 3. Thumbnail analysis (`thumb.png`)

**File:** 1200×630, 8-bit RGB PNG, 443,480 bytes. That is within the platform rules (about 1200×630, at most 1 MB). The tag sits at byte 659. There is no dark variant.

**Composition** (pixels measured; crops in the work folder: `thumb-pill.png`, `thumb-curve.png`, `thumb-bg-boost.png`):
- **Background:** near-black `rgb(10,10,10)`. A faint 40 px grid fades out radially. A warm red-brown glow (about `rgb(28,19,15)`) sits behind the photo and ties the dark field to the red blouse.
- **Left (x≈236–614, y≈32–598):** a 2:3 portrait card with a rounded corner and a deep soft shadow. A before/after split shows:
  - a white 2 px divider;
  - a round `‹›` handle;
  - "BEFORE" and "AFTER" chips (grey glass, small tracked caps);
  - at the bottom, a dark glass pill: "✦ Richer reds, warmer skin.  Undo  Details".
- **Right (x≈646–963):** three floating cards (fill about `rgb(19–21)`, 1 px border about `rgb(40)`, rounded corners):
  - TONE CURVE · RGB: a white S-curve with nodes over a saturated RGB histogram;
  - LOOKS · Saturday 64: five look thumbnails (Original, Pacific, Saturday selected, Apricot, Ashgrove) and Intensity 90%;
  - Contrast +28 and Vignette −28.
- **Margins:** 236/237 px left and right, 32 px top and bottom. The block is centred, so a 4:3 crop (x 180–1020) keeps everything. A 1:1 crop (x 285–915) keeps the face and the curve but cuts the panel's right edge.

**Why it works**
- It is a designed composition built from the real UI, re-staged at about 1.3× scale. It is not a screenshot.
- One frame carries the three promises:
  - the before/after result: a visible change on a human face;
  - control: the curve, sliders and looks;
  - AI: the ✦ pill with a 4-word outcome and "Undo".
- The only saturated colour is the photo and the histogram, the same rule as the app (P1).
- The warm glow is the single "mood" touch.
- The numbers are staged for balance (+28 / −28, 90%).

**Weak points**
- No wordmark or product name; it relies on the gallery title under the card.
- The text in it (the pill, card labels at about 11–15 px) becomes about 4–5 px tall on a typical gallery card about 380 px wide, so it is decoration there.
- A dark-only image; there is no `media="(prefers-color-scheme: dark)"` pair, nor a light one.
- The look tiles are tiny (about 52 px) and read as noise at small sizes.

---

## 4. Weaknesses (a demanding designer and front-end engineer)

1. **Type too small for comfort.**
   - The UI runs mostly at 10–12 px; 111 of the 150 counted font-size declarations are ≤12 px.
   - Section headers are 10.5 px caps; look subtitles are about 10 px in `--t4` (2.34:1 contrast).
   - It reads "pro", but it is hard on phones and on tired eyes.
2. **Touch targets.**
   - Small targets (under 44 px):

     | View | Small / total |
     |---|---:|
     | Desktop Pro | 96 / 99 |
     | Phone Simple | 13 / 29 |
     | Phone Pro | 25 / 41 |

   - Examples: `#b-mode` is 64×28 in phone Pro; Undo and Redo are 34×38.
3. **It ignores the host theme.** With the viewer in light mode, the page is still `rgb(12,12,12)` (19-viewer-light-page-stays-dark.png). The page's own light theme is hidden in the ⋯ menu.
4. **No-WebGL first impression.** On a device without WebGL2:
   - the invitation hero is a black void (20);
   - every look tile is an empty grey square (21, 22);
   - the first thing said is the jargon toast "running the reduced canvas pipeline".
   The fallback is honest, but it does not look designed; a static poster frame would fix it.
5. **Weight.** 4 MB of HTML, 78% of it base64 photos (+33% over raw). The photos could have been smaller: 1333×2000 progressive JPEGs at 275–630 KB each, against a 1600 px working size.
6. **Copy slips.**
   - About says "The three sample photographs…", but there are five.
   - "8-bit source, canvas mode" appears in the filmstrip for every user.
7. **Accessibility gaps.**
   - No `aria-live` for Claude results.
   - Canvas-only controls (dial, look strip) rely on custom key handling. Whether a screen reader can use them is not proven here.
8. **Feature sprawl in Pro.** 11 tabs on phone Pro, 3 panels plus a filmstrip plus floating Claude on desktop. Simple mode mitigates it, but Pro on a phone is dense (25).
9. **Small glitch.** In phone Pro, a strip of the histogram peeks out at the top right over the photo area (25).
10. **Platform risk.** It is multi-file, and in the emulator signed-out viewers cannot start it at all (6.1). If that holds in production, the gallery's anonymous visitors see "Couldn't load this Artifact."
11. **Missing `claude:search` meta** — required by the docs. There is no dark thumbnail.

---

## 5. Emulator session: what was seen, step by step [obs]

| Run | Setup | Result |
|---|---|---|
| `look-K0btBc` | `site/`; owner and anon × dark/light × 390/1240, plus owner steps | Owner: ready in about 1 s and no page errors. Anon: 4/4 runs fail (see 6.1). |
| `look-3xmqgt` | Owner, desktop Pro steps on Manhattan | Look, slider drag, fine drag, Auto, split, curve, Fix it plus consent, history and palette were captured. |
| `look-uk49o3` | `single/` (index.html only), anon | Starts in 356 ms. The page shows "Fix it" and has no downloads. |
| `look-SlZFxu` | `twofile/` (index.html + thumb.png), anon | 403 on the frame document; "Couldn't load this Artifact." |
| `look-7kBd8E`, `look-iaPzBK` | Owner, phone 390, Simple to Pro | Strip scrub, dial with fine mode, Claude sheet, Pro drawer. |
| `look-WhBLbJ`, `look-2odQ1P`, `look-mdmFHT`, `look-fQTFke` | Input diagnostics | Found the bottom-click loss (6.8). |
| `look-dWojl8` | Owner, desktop | Page light theme, Share sheet, About sheet. |

**What it felt like as a first-time user:**
- **Phone:**
  - The invitation reassures before anything else, and a sample photo opens in one tap.
  - The look strip scrubs live, and the name floats big over the photo ("Pacific 160 · CLASSIC · PORTRAIT", screenshot 21).
  - Letting go lands the look at 70% with a hint on how to steer it (22).
  - The Light tool brings chips and a dial that clicks into detents (23).
- **Desktop Pro:**
  - Clearly built for experts, yet every control explains itself through tooltips, toasts and live readouts.
  - The command palette makes looks, views and actions reachable by typing ("warm" gives three looks plus a view toggle with its key).
- **Console:** no page errors in any owner run. The only log lines were the viewer's expected 401 on `/api/account` for anon.

---

## 6. Platform facts learned

### 6.1 Anon and multi-file: a controlled experiment [obs]

The same `index.html` was served by the emulator three ways, to `--viewer anon` with `--caps sample,downloads`:

| Folder | Files | Anon result | Marks and events |
|---|---:|---|---|
| `single/` | 1 | **Starts.** Viewer ready in 0.5 s, page in 0.94 s. The invitation shows (28). | `mount, connect, init, load, ready, reveal`; event `ready-gate dcl` |
| `twofile/` (+ `thumb.png`) | 2 | **Fails.** Frame document `GET /_f/v1/` returns **403 (Forbidden)**; "Couldn't load this Artifact." (27) | `mount, load, kernel-missing, fallback-reveal`; event `kernel-connect-missing` |
| `site/` (the full artifact) | 13 | **Fails** the same way, at all four theme/width combinations (26) | the same |

**The emulator source, read-only:** for anon, the frame asset handler allows tokenless access only when all of these hold:
- there is no token;
- the path is in `{index.html, _thumb.img, _thumb_dark.img}`;
- the version is live;
- the live version has **at most 1 file**.

Otherwise it records `403 denied tkls_manifest`. Anon boot facts are `kind: "public"` with no asset token.

**Verdict:**
- In the emulator, this is a **deliberately modelled rule**: "signed-out, tokenless frame serving works only for single-file manifests". It is not an incidental gap like WebGL.
- Whether production does the same is **unverified**.
- Counter-signal: Brightloom is a public gallery example and multi-file. Production may mint asset tokens for signed-out Explore visitors, or Explore visitors may always be signed in.
- This agrees with earlier findings (`platform/probe-persistence.md` A30; `platform/remix-architecture.md` F4/H1).
- **New detail:** a single extra file, even just the thumbnail, is enough to trip the rule.
- **Human test H1/U1 is still needed.** Open a two-file public artifact in a signed-out browser.

### 6.2 Capabilities per viewer [obs]

| Viewer | Usable capabilities | Consequence on the page |
|---|---|---|
| Owner | `downloads`, `sample`, `permissions`, `user` | Full Claude and download features |
| Anon | none (`caps: []`) | The button reads "Fix it"; export says saving is not available |

The page stays fully usable for anon (with one file).

### 6.3 Declaration shape

- `capabilities: {"downloads":{}, "sample":{"images":true}}`, contract `0.2.99`.
- `downloads` declared as `{}` works. Our notes had `true`.

### 6.4 Consent dialog

- The text: "Give this artifact access?", then "Use Claude — Counts toward your usage limits", then "Don't allow" or "Allow use of Claude".
- It comes from the viewer and appears on the first `sample` call (08).

### 6.5 Own files for the owner

These worked for the owner:
- MIME types: `.png` image/png, `.js` text/javascript, `.wasm` application/wasm;
- `WebAssembly.instantiateStreaming`;
- dynamic `import()` relative to `document.baseURI`;
- a module Worker created from `new URL(..., import.meta.url)`.

### 6.6 The wrapper and metas

- The platform injects the doctype, head, viewport (`viewport-fit=cover`) and the safe-area style. A fragment that starts at `<title>` is fine.
- `claude:viewport-fit-sides=cover` is honoured.
- The thumbnail tag must be in the first 8 KB; Brightloom's is at byte 659.

### 6.7 Hash

- The share code `#r6-8dT` contains no `=`. The emulator delivers `#key=value` empty (`platform/emulator-qa.md` 6.4).
- Brightloom also offers a "paste a code" field as a fallback.

### 6.8 QA harness finding: bottom-of-screen clicks are lost [obs]

The emulator's Chromium window is 1200×800 (`Browser.getWindowForTarget`). A page that sets `setViewportSize({height: 800})` gets an emulated viewport taller than the real content area.

**The symptom:** clicks and pointer events at **y ≥ about 650** never reach the cross-origin artifact frame. No `pointerdown` fires inside it, even though `elementFromPoint` says the iframe is there. Playwright reports the click as successful.

**The probe** (`/tmp/claude-0/s/745098434361/scratchpad/hitprobe/index.html`, a full-screen div that logs `pointerdown`): misses from y=658 down, at 390×800, 360×740, 768×800 and 1240×800 alike.

**The fix:** `Browser.setWindowBounds({width:1400, height:1100})` on the page's CDP session, before clicking. After it, there were 0 misses, and every phone step passed (`look-iaPzBK`).

**Why it matters:** phone games put controls at the bottom. Without the fix, an emulator QA run silently skips them and screenshots look as if a tap "did nothing".

**Recommendation:** add this to `platform/emulator-qa.md` section 11. That file was not edited here.

### 6.9 More emulator gotchas

- **`CLEAN_STORAGE` misses the real origin.** It clears `contentOrigin` (`http://localhost:5972`), but the frame's real origin is per-artifact (`http://<uuid>.frame.localhost:5972`). Stored state such as `mode=simple` leaked between matrix runs. Clear the per-artifact origin instead.
- **What WebGL-off hid:**
  - the GL pipeline: look thumbnails are blank in the 2D path;
  - masks, heal, paint light, the colour mixer, detail and optics;
  - the invitation hero cycling;
  - the shimmer and light-up shaders;
  - the hold-to-compare liquid wipe.
- **Not checked here:**
  - whether Google Fonts loaded;
  - real Claude output (the mock returned "[emulator] calling page tool get_photo_state (no model ran…");
  - a real RAW file;
  - sound;
  - pinch and multi-touch.

---

## 7. LESSONS FOR @PUZZLE

Each rule is testable. Tags are in brackets.

1. **[visual] The board is the only colour.**
   - Chrome uses neutral greys (HSL saturation ≤ 5%).
   - Saturated colour appears only on the puzzle content and on state: error, selection, solved.
   - *Test:* sample 20 chrome pixels from a screenshot; all must have saturation ≤ 5%.
2. **[visual] Readable type and contrast.**
   - No text under 12 px at 390 wide.
   - Instructions and clue text are at least 14 px.
   - Every text token is at least 4.5:1 on its background. (Brightloom's 10 px `#525252` on `#151515` is 2.34:1; do not copy that.)
   - *Test:* a computed-style scan in the harness, plus the token contrast table.
3. **[visual] [engineering] Follow the host theme.**
   - Default to the viewer's `data-theme` / `prefers-color-scheme`.
   - Keep the play surface identical in both themes (as Brightloom keeps the photo surround).
   - *Test:* in the matrix, the light and dark body backgrounds differ, and board pixels match within ΔE < 2.
4. **[onboarding] Playable within 10 seconds.**
   - At 390×800, the first paint shows either a playable board or one primary "Play" button above the fold.
   - At most 25 words of copy before play.
   - Page ready ≤ 1.5 s in the emulator.
   - *Test:* the harness reads `pageReadyMs`, counts words above the fold, and checks the primary button is in the viewport.
5. **[onboarding] Teach in place, at most twice.**
   - Contextual hints per tool or mechanic, each shown ≤ 2 times (a stored counter).
   - A one-time affordance nudge (like the 24 px strip lean).
   - No modal tutorial.
   - *Test:* reload 3 times; the hint appears exactly twice. With reduced motion on, the nudge is not played.
6. **[interaction] Continuous controls have feel.**
   - Every drag or slider shows a live readout.
   - A fine mode, a double-tap reset to the default, and keyboard control (arrows, Shift, Home).
   - `pointercancel` restores the pre-drag state without recording history.
   - *Test:* a scripted drag then `pointercancel`; state and history length are unchanged.
7. **[interaction] [engineering] Labelled undo.**
   - Every committed move gets a human label ("Placed 7 in B3", "Hint: row 4").
   - Repeats coalesce within 1.5 s.
   - The Undo toast names the step.
   - History holds ≥ 80 steps.
   - *Test:* 5 moves give 5 labels; undo shows "Undo: <label>".
8. **[motion] Machines animate, humans are instant.**
   - Any change the game or Claude makes (hint reveal, auto-fill, Claude move, reset) tweens over 300–600 ms with ease-in-out.
   - Changes from the player's own input apply in the same frame.
   - *Test:* sample state 150 ms into a hint. It must be strictly between the old and new values (as in shot 05).
9. **[motion] One motion vocabulary, and reduced motion is honoured.**
   - At most about 9 named easings and durations, all as tokens.
   - With `prefers-reduced-motion: reduce`, there is a global CSS kill and JS checks.
   - *Test:* under reduced motion, `document.getAnimations().length === 0` after a move and after a win.
10. **[ai] Claude acts through visible game tools.**
    - Claude moves only through page tools: validated, clamped, animated, labelled "Claude: …", and undoable as one group.
    - It answers with a headline of ≤ 10 words and an optional one-line "why".
    - A second "check" call may correct, with ≤ 3 tool calls.
    - *Test:* with the mocked `sample`, history entries are prefixed "Claude:", one Undo reverts them all, and the headline has ≤ 10 words.
11. **[ai] [platform] Capabilities are optional, and calls are explicit.**
    - The page is complete without `sample`, `downloads` or `db`. Buttons relabel (for example "Hint" instead of "Ask Claude") and are never dead.
    - Every Claude call follows an explicit tap and says on screen what is sent. No automatic retries.
    - Every error code maps to a human sentence; `rate_limited` starts a visible cooldown.
    - *Test:* an anon run (`caps: []`) has no disabled-but-visible AI control. `--knob sampleCode=rate_limited` shows a human sentence.
12. **[copy] Honest copy.**
    - A short "How this works" section saying what is real and what is simplified (for example, how a generator guarantees a unique solution).
    - A privacy line next to any AI input.
    - No engine jargon in toasts ("reduced canvas pipeline" is the anti-example).
    - *Test:* a copy checklist, and a grep of user-facing strings for a jargon list (pipeline, canvas, render, 8-bit, token…).
13. **[platform] Single file until proven otherwise.**
    - Publish `index.html` only until human test H1/U1 shows that signed-out visitors can open a multi-file public artifact.
    - In the emulator, even `index.html` plus `thumb.png` gives anon "Couldn't load this Artifact.".
    - *Test:* an anon emulator run on the exact publish folder has a `ready` mark and no `kernel-missing`.
14. **[thumbnail] Thumbnail as a promise, with the file question deferred.**
    - If and when a thumbnail file is safe (rule 13), make it like Brightloom's:
      - 1200×630, under 1 MB, and the tag in the first 8 KB;
      - the real UI re-staged, not a screenshot;
      - the content block centred with ≥ 230 px side margins, so 4:3 and near-1:1 crops survive;
      - one saturated focal subject;
      - the product's 2–3 promises in one frame;
      - a dark variant via `media`.
    - Until then, design the first screen so that the automatic screenshot is the thumbnail.
    - *Test:* crop to 4:3 and to 1:1 at the centre; the focal subject is still whole. The file is ≤ 1 MB.
15. **[thumbnail] [visual] Readable at card size.**
    - At a 380 px card width, the key subject must read and no essential text may fall under about 10 px.
    - Brightloom's pill text shrinks to about 4–5 px, so it is decoration only.
    - *Test:* downscale to 380 px wide and check that the subject still reads (a human glance, or the text-height maths).
16. **[interaction] Two depths, one state.**
    - Offer a simple mode (the phone default: ≤ 6 tools, ≥ 44 px targets) and an expert mode.
    - Switching keeps the exact game state and says so in one line ("Same puzzle.").
    - *Test:* toggle mid-game; the serialized state is identical.
17. **[visual] [interaction] 44 px targets on coarse pointers.**
    - Every interactive element is ≥ 44×44 at 390 wide with `pointer: coarse`.
    - Brightloom's phone Simple had 13 of 29 small; phone Pro had 25 of 41.
    - *Test:* harness `smallTargets === 0` at 390, coarse.
18. **[engineering] Degrade by design.**
    - Feature-detect WebGL, audio and storage. Hide what cannot run.
    - Replace missing visuals with designed static frames, never blank boxes.
    - *Test:* with `--no-webgl`, an empty-canvas detector finds no blank tile or blank hero.
19. **[engineering] [platform] Shareable state without `=`.**
    - Encode a puzzle or seed as `#p<ver>-<base62>`, at most about 12 characters.
    - Provide a "paste a code" field as a fallback.
    - Restore on load.
    - *Test:* open the shell URL with that hash in the emulator; the same puzzle loads.
20. **[engineering] Testability built in, and fix the harness.**
    - Expose `window.__app` (state, `idle()`, `setMode`), `__bootMs` and a mock for `sample`.
    - In QA, enlarge the emulator window with `Browser.setWindowBounds` (1400×1100) before clicking.
    - Clear the per-artifact frame origin's storage.
    - *Test:* the hit probe has 0 misses, and the harness `READY` uses `__bootMs`.

---

## 8. Screenshots

All are under `/tmp/claude-0/s/745098434361/scratchpad/refs/work-brightloom/shots/`. All were opened and read.

| # | File | Shows |
|---:|---|---|
| 01 | `01-desktop-invite-first-10s.png` | invitation, desktop |
| 02 | `02-desktop-look-applied.png` | look applied |
| 03 | `03-pro-slider-mid-drag-bubble-zone-histogram.png` | slider mid-drag: bubble and lit tonal zones |
| 04 | `04-pro-slider-fine-mode-x0.25.png` | fine mode, amber "×0.25" |
| 05 | `05-pro-auto-sliders-mid-tween.png` | Auto tweening sliders |
| 06 | `06-pro-before-after-split.png` | BEFORE/AFTER split |
| 07 | `07-pro-tone-curve-drag.png` | curve over histogram |
| 08 | `08-pro-consent-and-no-image-notice.png` | platform consent plus "No image is sent…" |
| 09 | `09-claude-panel-suggestions-privacy.png` | Claude panel, desktop |
| 10 | `10-claude-result-pill.png` | result pill (emulator mock text) |
| 11 | `11-pro-history-labelled.png` | labelled history |
| 12 | `12-pro-command-palette.png` | command palette |
| 13 | `13-export-dialog.png` | export presets |
| 14 | `14-keyboard-sheet.png` | shortcut sheet |
| 15 | `15-library-empty-state.png` | empty library |
| 16 | `16-page-own-light-theme.png` | page's own light theme; photo surround stays dark |
| 17 | `17-share-recipe-code.png` | 6-character recipe code |
| 18 | `18-about-what-is-real.png` | honest About |
| 19 | `19-viewer-light-page-stays-dark.png` | host light, page dark |
| 20 | `20-phone-invite-390.png` | phone invitation (hero blank: no WebGL) |
| 21 | `21-phone-look-strip-mid-scrub.png` | look strip mid-scrub, name over the photo |
| 22 | `22-phone-look-landed-hint.png` | look landed at 70%, contextual hint |
| 23 | `23-phone-dial-fine-x0.38.png` | dial fine mode, Light chips, hint |
| 24 | `24-phone-claude-sheet.png` | Claude sheet on phone, privacy line |
| 25 | `25-phone-pro-drawer.png` | Pro on phone: drawer, tabs, "Same edit." toast |
| 26 | `26-anon-multifile-couldnt-load-1240.png` | anon, full artifact: "Couldn't load this Artifact." |
| 27 | `27-anon-two-files-index-plus-thumb-couldnt-load.png` | anon, index plus thumb only: same failure |
| 28 | `28-anon-single-file-starts-390.png` | anon, index only: starts |
| 29 | `29-anon-single-file-fixit-no-claude.png` | anon: "Fix it" without Claude |

**Thumbnail crops** (in the work folder root):
- `thumb-pill.png`
- `thumb-curve.png`
- `thumb-bg-boost.png`

**Raw runs** (each holds a `report.json`):
- `/opt/frame-emulator/run/look-K0btBc/`
- `/opt/frame-emulator/run/look-3xmqgt/`
- `/opt/frame-emulator/run/look-uk49o3/`
- `/opt/frame-emulator/run/look-SlZFxu/`
- `/opt/frame-emulator/run/look-7kBd8E/`
- `/opt/frame-emulator/run/look-iaPzBK/`
- `/opt/frame-emulator/run/look-dWojl8/`
- `/opt/frame-emulator/run/look-mdmFHT/`
