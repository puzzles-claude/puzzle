# Runtime probe: what a puzzle page can do inside the artifact frame

_Scope: browser runtime of a page artifact with no capabilities (libraries, fonts, storage, theme, viewport, frame rate, board rendering, input, audio, worker, clipboard, fullscreen, pop-ups, dialogs, hash), owner vs signed-out viewer · Tested 2026-12-10 in the local artifact viewer emulator · Labels: **observed-in-emulator**, **from-docs**, **not-testable**_

Tested against: frame-emulator `4eeb1880802e`, contract 0.2.109, shell bundle `9fccaae118a0`, HeadlessChrome 158.0.0.0, playwright-core from `/opt/node-tools`. The emulator runs the real claude.ai viewer and the real frame runtime with mocked backends. Every timing below is **emulator (mock backend)** on a headless desktop Chromium. These are not production or phone numbers.

---

## TL;DR

1. **A puzzle page needs no CDN and no capability for anything in this list.** Fonts from Google Fonts, `localStorage`/`sessionStorage`/IndexedDB, blob: Workers, WASM, `new Function`, Web Audio, clipboard write, fullscreen, pointer lock, `<dialog>`, `crypto.randomUUID` and `fetch()` of the page's own files all worked for both the owner and a signed-out (`anon`) viewer. [observed-in-emulator]
2. **CDN scripts could not be measured.** cdnjs, jsDelivr and unpkg were all refused by this machine's egress guard (`ERR_TUNNEL_CONNECTION_FAILED`, script `error` event in 2–44 ms). The frame's CSP does allow all three hosts. Production loading is **not-testable** here, so templates should inline or ship libraries as their own files. [observed-in-emulator + from-docs]
3. **`alert` is silently ignored. `confirm` returns `false` and `prompt` returns `null` at once, and the viewer shows a toast:** "This artifact asked you a question that can't be shown here." This happened in all five tiers. Use an in-page `<dialog>` with `showModal()`, which works. [observed-in-emulator]
4. **`window.open` always returns `null` to the page, but the viewer still opens the URL.** For signed-in tiers (owner, editor, viewer, view-only), a new tab opens at once. For `anon`, the viewer first shows "Open external link / You're leaving Claude…" with Cancel / Open link. Plain `<a href>` links (with or without `target=_blank`) behave the same way, and the frame is never navigated away. Never branch on `window.open`'s return value. [observed-in-emulator]
5. **Click-gated APIs work from a click and fail without one.** Audio: `suspended` → `running` in about 1.5 ms when resumed in a click; without a click, `resume()` stays pending. Clipboard: resolves from a click; at load it throws `NotAllowedError: Document is not focused`. Fullscreen: works from a click; at load it throws `TypeError: Permissions check failed`. Pointer lock: works from a click. [observed-in-emulator]
6. **`data-theme` can arrive after your script starts.** In 9 of 10 light/dark loads, the runtime added `data-theme` (plus an inline `style="color-scheme: …"`) 50–181 ms after the page's script began, usually after DOMContentLoaded. With no `data-theme`, a system light/dark switch reached the frame live (`change` event fired, colours flipped). Read the theme through a MutationObserver plus a `matchMedia` listener, never once at boot. [observed-in-emulator]
7. **Hash routing:** plain names (`#level-12`, `#Level_12`) pass both ways: the frame's write shows in the viewer URL, and the viewer's hash reaches the frame at load and live (with `hashchange`). `#n=4` and `#/path/x` do not pass: the viewer URL drops them when the frame writes them, and the frame gets `""` at load. [observed-in-emulator; matches from-docs]
8. **Storage is per artifact and per top-level site.** The frame origin is `<artifact-uuid>.frame.<host>`. The storage key was `http://<uuid>.frame.localhost:5712/^0http://localhost`, i.e. partitioned by the embedding site. `localStorage` and IndexedDB persisted across reloads and were shared with a second tab. `sessionStorage` persisted across reloads in one tab, and a new tab started empty. [observed-in-emulator]
9. **Rendering a 30×30 board is cheap on desktop Chromium** (medians of 18 runs). Rebuilding all 900 cells took 3.2 ms with DOM, 4.0 ms with SVG and 0.4 ms with Canvas 2D. One-cell updates took under 0.01 ms each in all three. rAF held 60 fps (181 frames in 3 s, worst gap 16.8 ms) in every run. Phone numbers are **not-testable** here. [observed-in-emulator]
10. **A blob: Worker** started in 10–26 ms and ran a 200 ms CPU task with a 200.6 ms round trip. The main thread kept painting (12–13 frames during the task). [observed-in-emulator]
11. **Keyboard:** the viewer focuses the artifact iframe, so the frame received arrow keys and Space before any click. ArrowDown and Space scrolled the frame document (0 → 738 px), never the viewer; `preventDefault()` on the board stopped it. Whether claude.ai beside a chat gives the frame focus is **not-testable**. [observed-in-emulator]
12. **`anon` differs from the owner in only four ways:**
    - the external-link confirmation dialog;
    - a first-visit banner that shrinks the frame to 711 px high at 360 px wide (752 px on later loads);
    - an extra `__frame_v` query parameter on the frame URL;
    - `window.open` was already wrapped by the runtime at script start.

    Storage, fonts, audio, clipboard, fullscreen, workers, hash and frame rate were identical. [observed-in-emulator]
13. **Emulator limits:** devicePixelRatio is always 1, and a DPR 2 override reached the viewer page but not the frame. WebGL is off. Headless Chromium reports `(pointer: fine)` and `(hover: hover)` as false. Escape does not exit fullscreen. Real phones, Safari/Firefox, the iOS/Android apps and production CDN loading are **human test tasks** (last section).
14. **Four emulator-harness corrections** for `emulator-qa.md` (section 7):
    - `Storage.clearDataForOrigin` does **not** clear the frame's partitioned storage;
    - the iframe's `sandbox` attribute has no `allow-popups`;
    - append `m=` with `&`, because `shellUrl` already carries `?org=…`;
    - call `page.bringToFront()` after anything that opens a tab.

---

## 1. What was tested and how

### 1.1 Probe page

`/home/user/puzzle/probes/runtime/index.html` is a self-reporting page. It exposes `window.__probe = {done, results[{id, name, status, value, ms, note}], errors, csp, cspPolicy, themeChanges, hashEvents, visibility, keys, clicks}` and renders the same data as a table plus raw JSON. A "Copy results" button lets a human paste the results into chat.

It was extended in this session with:

- an unpkg library row;
- a "no-click control" row that calls clipboard, fullscreen, audio resume, vibrate and `window.open` before any user gesture;
- extras: `crypto`, BroadcastChannel / SharedArrayBuffer / OffscreenCanvas / Notification / wakeLock / gamepads, WebGL contexts, `<dialog>.showModal()`, `fetch()` of its own `index.html`, and `fetch()` to another host;
- a keydown log;
- click buttons for `alert`/`confirm`/`prompt` and pointer lock.

The automatic tests take about 5 s, mostly the 3 s frame-rate sample. The folder holds only `index.html`, so it can be served (and published, if the owner wants a phone test) as is.

### 1.2 Runs (all on ports 5711/5712, own `serve` per tier, stopped with SIGTERM)

| Run | Output | What |
|---|---|---|
| A | `/opt/frame-emulator/run/look-qDsrMb/` | Matrix of 18 loads: owner × {light, dark, unset (system dark), unset-light} × {360, 720, 1240}, and anon × {light, dark, unset} × {360, 1240}. Then a step script per tier: keys before any click, every click-gated button, hash live tests, frame tree and sandbox attributes, hash-on-load, storage persistence across reloads and a second tab, live theme, DPR 2 override, visibility. 299 s. |
| B | `/opt/frame-emulator/run/look-Izpm9r/` | Targeted re-run, owner and anon: storage clearing methods, keys and scroll, fullscreen alone, pointer lock / audio / clipboard / vibrate / canvas pointer, `alert`/`confirm`/`prompt` one at a time with the viewer's reaction, `window.open` with the viewer dialog (Cancel, then Open link), injected `<a>` links, DPR override. 133 s. |
| C | (no folder) | Theme parameter check: 9 loads in a row, reading the viewer's real navigation URL. |
| D | (no folder) | `viewer`, `view-only` and `editor` tiers: `window.open` and `confirm` reactions. |
| E | `/opt/frame-emulator/run/look-HwyD1P/` | The code patterns in section 5, injected into the live frame and exercised with real clicks and keys. |

The harness was the reference script from `emulator-qa.md` §3.7. Its extensions were a per-tier plan, a `dialog` listener, popup tracking on the browser context, the viewer URL hash, and full `__probe` capture into `report.json`. Screenshots were opened and checked: the probe fits at 360/720/1240 in light, dark and unset; the anon first-visit banner shows; the viewer link dialog and the "asked you a question" toast are visible; fullscreen fills the viewport.

---

## 2. Raw results

Ranges are over the runs that measured the item. "Click" means a trusted Playwright click inside the frame.

| # | Item | Result | Label |
|---|---|---|---|
| 1 | Script from cdnjs (canvas-confetti 1.9.3, with and without CommonJS shim) | `error` event in 2–44 ms; console `net::ERR_TUNNEL_CONNECTION_FAILED`; 18/18 runs | observed-in-emulator (egress guard) |
| 2 | Script from jsDelivr `/npm/` | same as 1 | observed-in-emulator (egress guard) |
| 3 | Script from unpkg | same as 1 | observed-in-emulator (egress guard) |
| 4 | Those three hosts in the frame CSP `script-src` | allowed: `'self' 'unsafe-inline' 'unsafe-eval' blob: https://cdnjs.cloudflare.com https://cdn.jsdelivr.net/pyodide/ https://cdn.jsdelivr.net/gh/python-visualization/ https://cdn.jsdelivr.net/npm/ https://cdn.tailwindcss.com https://code.jquery.com https://unpkg.com https://cdn.plot.ly` | observed-in-emulator (policy text); from-docs |
| 5 | CDN script loading in production | unknown | not-testable |
| 6 | Google Font via `<link>` (Fredoka 600) | stylesheet 474–774 B and woff2 16,468 B loaded; text measured 205.5 px vs 240.8 px fallback, so the font really renders; 18/18 | observed-in-emulator |
| 7 | `localStorage` | round trip ok, 0.1–3.5 ms; persists across reloads and is shared with a second tab | observed-in-emulator |
| 8 | `sessionStorage` | round trip ok; persists across reloads in the same tab; a second tab starts at 1 | observed-in-emulator |
| 9 | IndexedDB | open + read + write ok in 2.7–19.5 ms; persists across reloads and tabs | observed-in-emulator |
| 10 | `navigator.storage.estimate()` | quota 10240 MB, `persisted: false` | observed-in-emulator (headless disk; real devices differ) |
| 11 | Storage partitioning | frame origin `http://<artifact-uuid>.frame.localhost:5712`; storage key `http://<uuid>.frame.localhost:5712/^0http://localhost` (partitioned by top-level site) | observed-in-emulator |
| 12 | `data-theme` with viewer light/dark | `light`/`dark` on `<html>`, plus inline `style="color-scheme: light\|dark"`; added 50–181 ms after script start in 9 of 10 loads, present at start in 1 | observed-in-emulator |
| 13 | No `data-theme` (unset) | attribute absent; `prefers-color-scheme` follows the system; a live system switch fired `change` and flipped the computed background (`rgb(22, 24, 29)` → `rgb(246, 244, 238)`) | observed-in-emulator |
| 14 | Viewer theme changed while the page is open | no emulator control for it | not-testable |
| 15 | `devicePixelRatio` | 1 in every run; a CDP override to 2 changed the viewer page (2) but not the frame (1); the frame's own CDP session refuses (`Command can only be executed on top-level targets`) | observed-in-emulator; DPR > 1 not-testable |
| 16 | Viewport inside the frame | `innerWidth` = viewport width (360/720/1240); `innerHeight` 752 with an 800 px window (48 px viewer header); anon first visit 711 at 360 px wide, then 752; `clientWidth` 15 px less with a classic scrollbar; `screen` 800×600 `landscape-primary` whatever the width | observed-in-emulator |
| 17 | rAF over 3 s | 60 fps, 181 frames, worst gap 16.8 ms, 18/18 | observed-in-emulator |
| 18 | 30×30 DOM grid (900 `<i>` in CSS grid) | first render median 3.5 ms (2.7–7.8); 100 full rebuilds 322 ms (265–550), so 3.2 ms each; 100 one-cell updates 0.5 ms | observed-in-emulator |
| 19 | 30×30 SVG (900 `<rect>`) | first render 5.1 ms (3.3–9.4); 100 full rebuilds 396 ms (316–562), so 4.0 ms each; 100 one-cell updates 0.6 ms | observed-in-emulator |
| 20 | 30×30 Canvas 2D | first render 2.1 ms (1.3–11.8); 100 full redraws 36 ms (34–54), so 0.4 ms each; 100 one-cell updates 0.0–0.2 ms | observed-in-emulator |
| 21 | Pointer Events | `PointerEvent` present; click on canvas gave `pointerType: "mouse"`, `pressure: 0.5`, the correct cell; `maxTouchPoints` 0; `(pointer: fine)` and `(hover: hover)` both **false** in headless | observed-in-emulator |
| 22 | Web Audio | context `suspended` at load; `resume()` without a gesture still pending after 500 ms; in a click, `running` after 1.2–1.6 ms; `sampleRate` 44100, `baseLatency` 0.01 | observed-in-emulator |
| 23 | Worker from a blob: URL, 200 ms CPU task | ok; startup 10–26 ms (median 18); round trip 200.3–203.6 ms; 12–13 main-thread frames during the task | observed-in-emulator |
| 24 | `navigator.clipboard.writeText` | from a click: resolved in 12–19 ms; at load: `NotAllowedError: … Document is not focused.` | observed-in-emulator |
| 25 | `requestFullscreen` | from a click: resolved in 7–9 ms, and the element fills the whole browser viewport (1240×800, over the viewer header); at load: `TypeError: Permissions check failed`; after a viewer-opened tab took focus: `TypeError: not granted` | observed-in-emulator |
| 26 | Pointer lock | from a click: locked, `pointerlockchange` within 150 ms; after focus loss: `WrongDocumentError` | observed-in-emulator |
| 27 | `navigator.vibrate` | present; returns `true` with or without a click; before any activation Chrome logs "Blocked call to navigator.vibrate inside a cross-origin iframe because the frame has never been activated by the user" | observed-in-emulator; real vibration not-testable |
| 28 | `location.hash` write from the page | `#probe-12`, `#level-12`, `#Level_12` show in the viewer URL; `#n=4` and `#/path/x` stay in the frame but the viewer URL hash becomes empty; `hashchange` fires in the frame | observed-in-emulator |
| 29 | Hash in the viewer URL at load | `#level-12`, `#Level_12` and `#probe-hash` reach the frame; `#n=4` arrives as `""` | observed-in-emulator |
| 30 | Viewer-side hash change while open | frame `location.hash` updated, `hashchange` fired | observed-in-emulator |
| 31 | `window.open(url)` | returns `null` every time (with or without a click). The iframe sandbox has no `allow-popups`. Signed-in tiers: the viewer opens the URL in a new tab right away. `anon`: the viewer shows "Open external link" with Cancel / Open link. | observed-in-emulator |
| 32 | `<a href="https://…">` with or without `target=_blank` | same viewer behaviour as 31; the frame stays on the page | observed-in-emulator |
| 33 | `<a href="#level-3">` | frame and viewer hash become `#level-3`, no reload | observed-in-emulator |
| 34 | `alert()` | returns `undefined` in 0.1–0.3 ms; nothing shown; console "Ignored call to 'alert()'. The document is sandboxed, and the 'allow-modals' keyword is not set." | observed-in-emulator |
| 35 | `confirm()` / `prompt()` | `false` / `null` at once; the viewer shows the toast "This artifact asked you a question that can't be shown here." (all five tiers) | observed-in-emulator |
| 36 | `<dialog>.showModal()` | `open: true`, `:modal` matches | observed-in-emulator |
| 37 | `performance.memory` | present (Chrome only): 2–13 MB used, limit 4192 MB | observed-in-emulator |
| 38 | `new Function` / `eval` | allowed (`'unsafe-eval'` in CSP) | observed-in-emulator |
| 39 | `WebAssembly.instantiate` | allowed | observed-in-emulator |
| 40 | `crypto.randomUUID`, `getRandomValues`, `subtle.digest` | all ok; `isSecureContext` true | observed-in-emulator |
| 41 | `fetch('index.html')` (own file) | 200, `text/html; charset=utf-8`, served at `/_f/v1/index.html`, 3.4–13.3 ms | observed-in-emulator |
| 42 | `fetch('https://example.com/')` | `TypeError: Failed to fetch`; CSP `connect-src 'self' blob: https://fonts.googleapis.com https://fonts.gstatic.com` | observed-in-emulator |
| 43 | Remote `<img>` | blocked by CSP `img-src 'self' data: blob:` | observed-in-emulator; from-docs |
| 44 | WebGL / WebGL2 | `getContext` returned null (the emulator turns WebGL off); 2D ok | observed-in-emulator; production not-testable |
| 45 | Keys before any click | delivered to the frame (`document.hasFocus()` true; viewer `activeElement` is the IFRAME) | observed-in-emulator |
| 46 | Arrow / Space scrolling | scroll the frame document (0 → 738 px), never the viewer; `preventDefault()` keeps it at 0 | observed-in-emulator |
| 47 | Another tab in front | `visibilityState` stayed `visible` and no `visibilitychange` fired in headless; once (run A, owner) rAF fell to about 1 fps until `page.bringToFront()` | observed-in-emulator; real tab switch not-testable |
| 48 | Other APIs | BroadcastChannel ok; `SharedArrayBuffer` undefined (`crossOriginIsolated` false); OffscreenCanvas present; `Notification.permission` "denied"; `navigator.share` undefined; `getGamepads()` returns 8 slots; `navigator.wakeLock` present but not in allowed features (not requested) | observed-in-emulator |
| 49 | Frame permissions | iframe `allow="fullscreen; clipboard-write; gamepad; xr-spatial-tracking; screen-wake-lock; autoplay"`; `featurePolicy.allowedFeatures()` includes clipboard-write, fullscreen, gamepad, picture-in-picture, storage-access, sync-xhr, but not autoplay or screen-wake-lock | observed-in-emulator |
| 50 | Frame sandbox | iframe attribute `allow-scripts allow-same-origin allow-forms allow-pointer-lock`; the CSP header's `sandbox` also lists `allow-popups`, but the attribute wins (no pop-ups) | observed-in-emulator |
| 51 | `window.claude` with no capabilities | object with no enumerable keys; `window.claude.hot` keys `accept, data, from, gen, ready, restart, signal, snapshot` | observed-in-emulator |
| 52 | Behaviour on a real phone, Safari, Firefox, the Claude apps, signed out in production, a second account, after "Make your own" | — | not-testable (section 8) |

---

## 3. Conclusions per item

**CDN libraries: conditional (production unknown).**
- The CSP allows cdnjs, jsDelivr `/npm/` and unpkg, so loading is not blocked by the page frame.
- In the emulator, all three were refused by the session's egress guard, so no library ever ran (rows 1–3).
- The docs digest says libraries should be UMD builds pinned to exact versions. The cdnjs canvas-confetti 1.9.3 URL is a CommonJS build that needs a `module` shim, which shows that cdnjs files can differ from the npm `dist/` files.
- **Decision for templates:** inline small helpers, or ship any library as one of the artifact's own files. `'self'` is in `script-src`, and `fetch('index.html')` proves own files are served. Test vendored copies with the recipe in `emulator-qa.md` §8.

**Google Fonts: works.**
- The `<link>` stylesheet and the woff2 loaded, and the glyph widths prove the face rendered.
- The stylesheet had already loaded before the inline script ran.
- Use `display=swap` and a close system fallback, because production latency is unknown.

**Storage: works, with three caveats.**
- All three stores worked for owner and anon in every run.
- Caveat 1: data is keyed by artifact origin **and** top-level site. Copies and other surfaces probably start empty (inference; human test 6).
- Caveat 2: `sessionStorage` is per tab.
- Caveat 3: the docs still say storage "may be missing or throw", so wrap every access (pattern 5.1).

**Theme: works, but timing is conditional.**
- `data-theme` was usually set after the page's script started, and the runtime also writes an inline `color-scheme` style on `<html>`.
- A page that reads the theme once at boot, for example to pick canvas colours, can draw with the wrong palette until the next redraw.
- Unset mode followed a live system change.
- The CSS starter from the docs (`light-dark()` variables plus `:root[data-theme=…]{color-scheme:…}`) produced the right computed background in all 18 runs.

**devicePixelRatio and viewport: emulator gives DPR 1 only.**
- Canvas sizing must read `devicePixelRatio` at draw time and on resize (pattern 5.9).
- Frame width equals the available width. Frame height is the window minus the viewer header, and the anon first-visit banner takes about 41 px more at 360 px wide.
- Do not use `screen.*` or `screen.orientation` for layout: the emulator reported 800×600 landscape at every width.

**Frame rate and rendering: works.**
- At 900 cells, DOM is fine for click-driven puzzles: a full rebuild costs 3.2 ms and a one-cell update about 5 µs. This is with a forced layout on every step, which is a worst case.
- Canvas is about 8× cheaper for full redraws. Prefer it for animated or very large boards; keep DOM for accessibility-first grids (focusable cells, ARIA).
- SVG was the slowest for full rebuilds but fine for one-cell updates.
- Phones are slower by an unknown factor (human test 1).

**Pointer Events: works.**
- Use `pointerdown`/`pointerup` with `touch-action: none` on the board.
- Do not gate essential UI on `(hover: hover)` or `(pointer: fine)`: both were false in headless desktop Chromium.

**Web Audio: works from a gesture.**
- Create or resume the context inside the first `pointerdown` or `keydown`. Pattern 5.4 was verified: the context created in `pointerdown` was `running`.
- A context created at load stays `suspended` until resumed in a gesture.

**Worker: works.**
- Blob workers start in about 20 ms and do not block painting.
- An error inside the worker rejected the promise with "Uncaught Error: boom" (pattern 5.7).

**Clipboard write: works when the document is focused, which in practice means from a click.**
- At load it threw "Document is not focused".
- Called from `evaluate` right after clicks, while the frame had focus, it resolved. So focus is what Chrome checks here; a click is the reliable way to have it.
- Always show the text on screen as a fallback.

**Fullscreen: works from a click.**
- It covers the whole browser viewport, viewer header included.
- **Put the exit control inside the fullscreen element.** In run E a toggle button outside the fullscreened `#boards` could not be clicked ("subtree intercepts pointer events"); moved inside, it toggled on, off and on.
- Escape did not exit in headless; listen for `fullscreenchange` and keep the UI correct either way.

**Pointer lock: works from a click.** It is not useful for grid puzzles. It is listed only because the sandbox allows it.

**Vibration: present but meaningless as a signal.**
- `vibrate()` returned `true` even when Chrome blocked it.
- iOS Safari has no `navigator.vibrate` at all (general web knowledge, not measured).
- Treat haptics as a bonus and never as feedback the player relies on.

**Hash: works for plain names (letters, digits, hyphen; underscore also passed).**
- Values with `=` or `/` are dropped by the viewer.
- The viewer can change the hash while the page is open, so handle `hashchange`.
- The reserved names from the docs (`settings`, `sidebar`, `customize`, `upgrade`, `downloads`, `comment-*`) were not tested.

**`window.open` and links: the viewer handles them.**
- The page always gets `null`. The link still opens: in a new tab for signed-in tiers, or after a confirmation for signed-out visitors.
- Use a plain `<a href target="_blank" rel="noopener">`. Never show "pop-up blocked" errors based on the return value.

**`alert`/`confirm`/`prompt`: do not work.**
- `alert` is ignored. `confirm` and `prompt` also return at once, and the viewer shows a "can't be shown here" toast that makes the page look broken.
- Build in-page dialogs with `<dialog>.showModal()`.

**`performance.memory`: Chrome-only diagnostics.** Never depend on it.

**`anon` (signed out): same runtime.** The differences are listed in the TL;DR (item 12). None of them affects a no-capability puzzle, except that external links cost a signed-out player one more click.

---

## 4. What the frame looks like from the inside [observed-in-emulator]

- **URL:** `http://<artifact-uuid>.frame.localhost:5712/_f/v1/`. For `anon` there is also a `?__frame_v=…` parameter, so do not read `location.search`.
- **Production origin:** the CSP's `font-src` names `https://fonts.frame.claudeusercontent.com`, which suggests production frames live under `claudeusercontent.com` (inference).
- **Referrer:** none (`referrerpolicy="no-referrer"`). `isSecureContext` is true; `crossOriginIsolated` is false.
- **Full CSP (emulator):** `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: <CDN list>; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net/npm/ https://unpkg.com; img-src 'self' data: blob:; font-src 'self' data: blob: https://fonts.gstatic.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net/npm/ https://unpkg.com https://fonts.frame.claudeusercontent.com; media-src 'self' data: blob:; connect-src 'self' blob: https://fonts.googleapis.com https://fonts.gstatic.com; worker-src 'self' blob:; form-action 'self'; frame-src 'self' blob: data:; object-src 'none'; webrtc 'block'; base-uri 'self'; sandbox allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-popups; frame-ancestors 'self' https://claude.ai https://*.claude.ai …`
- **Consequences:**
  - `media-src 'self' data: blob:` means sound files shipped with the artifact may play (not tested here).
  - `frame-src 'self' blob: data:` means sub-pages of the artifact can be framed.
- **The runtime rewrites some globals.** `window.open` became a wrapper (`function(...o){…}`), and the blocked `confirm`/`prompt`/`window.open` console lines come from `/_runtime/_transforms.*.js`. Do not monkey-patch these yourself.

---

## 5. Copy-pasteable code patterns that worked

All of section 5.1–5.9 is one block, verified in run E. It was injected into the live frame and exercised with real clicks and keys. Verified results:

- `store.set` / `get` round trip and fallback;
- theme callback fired `dark` then `light` on a live system switch, with `resolveColor('var(--bg)')` returning `rgb(22, 24, 29)` then `rgb(246, 244, 238)`, while `getPropertyValue('--bg')` returned the raw `light-dark(#f6f4ee,#16181d)`;
- `setRoute('level-12')` reached the viewer URL; `setRoute('n=4')` was ignored;
- the audio context created in `pointerdown` was `running`;
- three key presses were logged on the board and the frame scroll stayed at 0;
- `copyText` → `true`;
- fullscreen toggled `true`, `false`, `true`;
- the worker summed 2,000,000 terms in 10 ms, and a throwing worker rejected;
- `fitCanvas` sized a 300×150 CSS canvas to 300×150 at DPR 1 and painted the resolved ink colour `rgb(236, 235, 230)`.

The file also sits at `/tmp/claude-0/s/745098434361/scratchpad/rtprobe/patterns.js` (scratch). `node --check` passes.

```js
// Runtime helpers for puzzle pages: no capabilities, no CDN.
const PZ = (() => {
  // 1. Storage that never throws (localStorage may be missing or throw).
  const store = {
    get(key, fallback) { try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; } },
  };

  // 2. Theme. data-theme can arrive after your script starts, and with no
  // data-theme the system scheme can change while the page is open.
  function onThemeChange(cb) {
    const run = () => cb(document.documentElement.getAttribute('data-theme') ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', run);
    run();
  }
  // Canvas needs a resolved colour: read a computed colour, not the custom property's text.
  function resolveColor(cssColor, host = document.body) {
    const el = document.createElement('span');
    el.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;color:' + cssColor;
    host.appendChild(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  }

  // 3. Hash routes: plain names only (letters, digits, hyphen, underscore).
  const ROUTE = /^[A-Za-z0-9_-]{1,64}$/;
  function getRoute() { const h = location.hash.slice(1); return ROUTE.test(h) ? h : ''; }
  function setRoute(name) { if (ROUTE.test(name) && location.hash !== '#' + name) location.hash = name; }
  function onRoute(cb) { addEventListener('hashchange', () => cb(getRoute())); cb(getRoute()); }

  // 4. Audio: create or resume the context inside the first gesture.
  let actx = null;
  function audio() {
    if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; actx = new AC(); }
    if (actx.state === 'suspended') actx.resume().catch(() => {});
    return actx;
  }
  function beep(freq = 660, ms = 80, vol = 0.05) {
    const a = audio(); if (!a) return;
    try {
      const o = a.createOscillator(), g = a.createGain();
      g.gain.value = vol; o.frequency.value = freq; o.connect(g).connect(a.destination);
      o.start(); o.stop(a.currentTime + ms / 1000);
    } catch (e) { /* stay silent */ }
  }
  addEventListener('pointerdown', () => audio(), { once: true, capture: true });
  addEventListener('keydown', () => audio(), { once: true, capture: true });

  // 5. Copy from a click, with an on-screen fallback (a <textarea hidden readonly>).
  async function copyText(text, fallbackEl) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      if (fallbackEl) { fallbackEl.value = text; fallbackEl.hidden = false; fallbackEl.focus(); fallbackEl.select(); }
      return false;
    }
  }

  // 6. Fullscreen toggle, from a click only.
  async function toggleFullscreen(el) {
    try {
      if (document.fullscreenElement) await document.exitFullscreen(); else await el.requestFullscreen();
      return !!document.fullscreenElement;
    } catch (e) { return false; }
  }

  // 7. Run a self-contained function in a Worker made from a blob: URL.
  function runInWorker(fn, input) {
    const src = 'onmessage=function(e){var f=(' + fn.toString() + ');postMessage(f(e.data))}';
    const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
    const w = new Worker(url);
    const done = () => { w.terminate(); URL.revokeObjectURL(url); };
    return new Promise((resolve, reject) => {
      w.onmessage = (e) => { done(); resolve(e.data); };
      w.onerror = (e) => { e.preventDefault(); done(); reject(new Error(e.message || 'worker failed')); };
      w.postMessage(input);
    });
  }

  // 8. Keys: stop arrows and space from scrolling the page while the board has focus.
  function captureBoardKeys(board, onKey) {
    if (board.tabIndex < 0) board.tabIndex = 0;
    board.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      onKey(e);
    });
  }

  // 9. Crisp canvas at any size and devicePixelRatio; redraws on resize.
  function fitCanvas(canvas, draw) {
    const fit = () => {
      const d = window.devicePixelRatio || 1, r = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      draw(canvas.getContext('2d'), w, h, d);
    };
    new ResizeObserver(fit).observe(canvas);
    fit();
    return fit;
  }

  return { store, onThemeChange, resolveColor, getRoute, setRoute, onRoute, audio, beep, copyText, toggleFullscreen, runInWorker, captureBoardKeys, fitCanvas };
})();
```

Notes on use:

- **Theme + canvas:** call `fitCanvas(canvas, draw)`, and inside `draw` resolve colours with `PZ.resolveColor('var(--ink)')`. Register `PZ.onThemeChange(() => fit())` so a late `data-theme` or a system switch redraws the board.
- **Routes:** the docs name letters, digits and hyphens. Underscore also passed in the emulator; drop `_` from `ROUTE` to stay strictly within the docs.
- **Fullscreen:** pass the element that **contains** the toggle button, for example a wrapper around the board and its toolbar.
- **Dialogs:** replace `confirm("Restart?")` with an in-page `<dialog>`. `showModal()` worked:

  ```html
  <dialog id="restart"><form method="dialog"><p>Restart this puzzle?</p>
    <button value="no">Keep playing</button> <button value="yes">Restart</button></form></dialog>
  <script>
    const d = document.getElementById('restart');
    d.addEventListener('close', () => { if (d.returnValue === 'yes') restartPuzzle(); });
    // open it from a button: d.showModal();
  </script>
  ```

  Only `showModal()` was measured here. The `form method="dialog"` / `returnValue` flow is standard HTML and was not exercised. `restartPuzzle` stands for the page's own function.
- **External links:** `<a href="https://example.org/rules" target="_blank" rel="noopener">Rules</a>`. The viewer opens it (signed-out visitors confirm first). Do not use `window.open`.
- **Theme CSS** (from the docs, used by the probe; correct in all 18 runs):

  ```css
  :root{color-scheme:light dark;--bg:light-dark(#f6f4ee,#16181d);--ink:light-dark(#1b1b1f,#ecebe6)}
  :root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
  html,body{background:var(--bg);color:var(--ink)}
  ```

---

## 6. Pitfalls

### 6.1 Platform pitfalls (affect players)

1. **Reading the theme once at boot.** `data-theme` arrived 50–181 ms after script start in 9 of 10 loads. A canvas drawn at boot with system-derived colours stays wrong. Use `onThemeChange` + redraw.
2. **`getPropertyValue('--bg')` is not a colour.** It returned the raw `light-dark(#f6f4ee,#16181d)`. Canvas needs `getComputedStyle(el).color`.
3. **`confirm`/`prompt` show a viewer toast.** Besides returning `false`/`null`, they make the viewer announce that the artifact "asked you a question that can't be shown here". Never call them, even as a fallback.
4. **`window.open` returns `null` even though the link opens.** Code like `if (!window.open(u)) showError()` shows a false error while the tab opens anyway.
5. **Fullscreen covers the viewer.** Any control outside the fullscreen element becomes unclickable. Escape handling belongs to the browser; listen for `fullscreenchange`.
6. **Arrow keys and Space scroll the frame** if the page is taller than the frame. Prevent default only while the board has focus, so the page stays scrollable for keyboard users elsewhere.
7. **Do not rely on `(hover: hover)` or `(pointer: fine)` for essential UI.** Both were false in headless desktop Chromium. Design for touch first and add hover as decoration.
8. **`navigator.vibrate()` returns `true` even when blocked.** Never use it as a success signal.
9. **Hash values with `=` or `/` are silently dropped** by the viewer, in both directions at load. Encode seeds as plain names (`#p-8f3k2q`).
10. **Storage is per artifact origin and per top-level site,** and `sessionStorage` is per tab. Copies, other surfaces and new tabs can start empty (inference for copies and surfaces). Keep the game fully playable from an empty store.
11. **`screen.width`/`height` and `screen.orientation` do not describe the frame** (800×600 landscape at 360 px wide). Lay out from the element's own size (`ResizeObserver`) or `innerWidth`.
12. **CDN libraries cannot be verified before publishing** from a session like this one. Vendor them.

### 6.2 Emulator and harness pitfalls (affect QA runs)

1. **`Storage.clearDataForOrigin` does not clear the frame's storage.** The frame's storage is partitioned (key `…frame.localhost:5712/^0http://localhost`). In run A the visit counter climbed 1 → 17 across "cleaned" loads. What worked (run B, counter back to 1), on a CDP session attached to the **frame**:

   ```js
   const fs = await page.context().newCDPSession(artifact);           // artifact = the /_f/ frame
   const { frameTree } = await fs.send("Page.getFrameTree");
   const { storageKey } = await fs.send("Storage.getStorageKey", { frameId: frameTree.frame.id });
   await fs.send("Storage.clearDataForStorageKey", { storageKey, storageTypes: "local_storage,indexeddb,cache_storage" });
   await fs.detach();
   ```

   Clearing from inside the frame (`localStorage.clear(); sessionStorage.clear();` plus `indexedDB.deleteDatabase` for each name from `indexedDB.databases()`) also worked. Each `serve` starts a fresh browser profile, so storage never leaks between tiers.
2. **`shellUrl` already has a query** (`…/code/artifact/<uuid>?org=<id>`). Appending `?m=dark` produced `?org=…?m=dark`, and the theme was silently not applied (run C: 9 of 9 loads had no `data-theme`). Always append `(shellUrl.includes("?") ? "&" : "?") + "m=dark"`; with `&` the theme applied (run E). The reference harness does this. Ad-hoc reload helpers must too.
3. **Viewer-opened tabs steal focus.** After the owner's `window.open` click, the viewer opened a tab. In run A that left the probe page behind it:
   - rAF dropped to about 1 fps while `visibilityState` stayed `visible`;
   - a screenshot took 28 s;
   - fullscreen failed with `TypeError: not granted`;
   - pointer lock failed with `WrongDocumentError`.

   Call `page.bringToFront()` after any step that may open a tab. Run B did this and kept 61–62 fps.
4. **The anon external-link dialog blocks later clicks** ("subtree intercepts pointer events" / "not stable", 5 s timeouts on four steps in run A). Add a step that clicks `getByRole("button", { name: /^Cancel$/ })` (or `/^Open link$/`) after any click that opens a link as `anon`.
5. **DPR cannot be raised for the frame.** The top page accepts `Emulation.setDeviceMetricsOverride` with `deviceScaleFactor: 2`, but the frame stays at 1, and the frame's own session refuses the command. Retina rendering is a human test.
6. **Escape does not exit fullscreen** via `page.keyboard.press("Escape")` in headless.
7. **The anon first-visit banner** ("Content is user-generated and unverified. By using it, you agree others may see what you submit. Learn more or report.") shrinks the frame to 711 px at 360 px wide on the **first** load of a serve only. Later loads show a one-line note in the header and a 752 px frame. Expect one odd screenshot per anon run.
8. **Console noise to ignore:**
   - Permissions-Policy warnings for `attribution-reporting`, `bluetooth`, `web-share`;
   - "Unrecognized Content-Security-Policy directive 'webrtc'";
   - "Allow attribute will take precedence over 'allowfullscreen'".

---

## 7. Corrections and additions for `emulator-qa.md`

These are recorded here because this task may write only this report.

| `emulator-qa.md` says | Observed in this session |
|---|---|
| §3.2/§11: `CLEAN_STORAGE` clears localStorage, IndexedDB and Cache Storage of the frame origin | It does not: the frame's storage is partitioned by top-level site. Use `Storage.getStorageKey` + `Storage.clearDataForStorageKey` on the frame session (6.2 item 1). |
| §8: sandbox `allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-popups` | That is the CSP header's `sandbox` directive. The iframe's `sandbox` **attribute** has no `allow-popups`, so pop-ups are blocked and the viewer opens links instead. |
| §4.1: anon frame is 711 px high at 360 px and 715 at 720 | Only on the first load of a serve (banner). Later anon loads were 752 px. |
| §6.5: `requestFullscreen` resolved | Confirmed from a click, but it fails (`not granted`) if a viewer-opened tab has taken focus. Add `page.bringToFront()`. |
| (not covered) `window.open`, links, `confirm`/`prompt` reactions | See rows 31–35. Anon needs a Cancel step. |

---

## 8. Human test tasks for the owner

To get the probe onto a device, ask Claude to publish `/home/user/puzzle/probes/runtime/index.html` as a **private** artifact; do not share it. Open it, tap every button, press **Copy results**, and paste the JSON into the chat. If copying is refused, the JSON is selected on screen for manual copying. Each task lists what to look for in the results.

1. **iPhone (Claude app and Safari) and Android phone (Claude app and Chrome)**, portrait.
   - Record `dpr`, `viewport.inner`, `fps`, and the three `board-*` rows.
   - Audio: does a tap on "Audio beep" give `afterResume: running` and an audible beep?
   - Vibrate: Android only; iOS should show `present: false`.
   - Fullscreen: expected to fail on iPhone Safari.
   - "Copy text".
   - Scroll the page with a finger over the boards. Board elements carry `touch-action: none`, so check that page scrolling still works from the table area and that pull-to-refresh does not trigger.
2. **Desktop Chrome, Safari and Firefox on claude.ai.**
   - Read rows `lib-cdnjs`, `lib-jsdelivr`, `lib-unpkg` (the only way to know whether CDN scripts load in production), `font`, `fetch-own`, `quota`, and `theme`.
   - Do the click tests.
3. **Theme live switch.** With the probe open, switch claude.ai between light, dark and system, and the OS between light and dark. The "data-theme and prefers-color-scheme" row should report "N live changes seen", and the page colours should follow without a reload.
4. **Keyboard focus beside a chat.** Open the artifact beside a conversation without clicking it and press ArrowDown. Do the keys reach the page (the `keys` array in the JSON), or stay in the chat box? Then click a board and press arrows and Space: the page should scroll only when the probe allows it.
5. **Hash links.**
   - Open the artifact link with `#level-12` and with `#n=4` appended; read the `hash` row (`initial`) and whether the address bar keeps the hash.
   - Use Share → Copy link after the probe has written `#probe-12`, open that link in a new window, and check the hash arrives.
6. **Storage across surfaces.**
   - Reload twice: `visitsCounted` in `ls`/`idb` should increase.
   - Open the same artifact in the Claude desktop app and in a second browser: does the count continue or restart? (The storage key includes the top-level site.)
   - After a republish, does it continue?
7. **Signed-out browser** (private window, public link).
   - Confirm every automatic row matches the signed-in run.
   - Clicking "window.open" should show "Open external link" with Cancel / Open link.
   - Note whether the storage rows work in the public view and in the Explore preview, if the page is ever listed.
8. **Second account outside the organization.** Same as 7, signed in. The emulator's signed-in tiers opened links without a confirmation. Check whether a real outside viewer also skips it.
9. **"Make your own".** On a template copy, confirm the copy starts with `visitsCounted: 1` (fresh origin) and works without the original's data.
10. **Background tab.** Switch to another tab for 10 s and back. The `visibility` array should show `hidden` then `visible`. Note whether the probe's frame-rate test, if re-run, shows throttling. Pause game timers on `hidden`.
11. **alert / confirm / prompt on mobile.** Tap the button and note whether the "asked you a question that can't be shown here" message appears in the apps too.

---

## 9. Evidence

- **Probe:** `/home/user/puzzle/probes/runtime/index.html`, updated in this session as described in 1.1.
- **Run A:** `/opt/frame-emulator/run/look-qDsrMb/`. Contains `report.json` (full `__probe` for 18 runs plus step results) and screenshots:
  - `rt-<viewer>-<theme>-<width>.png`;
  - `rt-owner-step-fullscreen.png` (owner: "asked you a question" toast);
  - `rt-anon-step-fullscreen.png` (anon: "Open external link" dialog);
  - `rt-*-step-after-clicks.png`.
- **Run B:** `/opt/frame-emulator/run/look-Izpm9r/`. Contains `report.json` and:
  - `rt2-<viewer>-fullscreen.png` (boards filling the viewport);
  - `rt2-<viewer>-after-confirm.png` (toast);
  - `rt2-<viewer>-after-open.png`;
  - `rt2-<viewer>-link-xlb.png`, `rt2-<viewer>-link-xl.png` (link dialog for anon).
- **Run E:** `/opt/frame-emulator/run/look-HwyD1P/pz-fullscreen.png` (fullscreen with the toggle inside).
- **Pattern source:** `/tmp/claude-0/s/745098434361/scratchpad/rtprobe/patterns.js` (scratch; may be cleared).
- **Earlier runs of the previous probe version:** `look-itjLeZ` (runtime), `look-9caSDg` (vendored confetti), described in `emulator-qa.md` §10.
