# Platform rules and viewer tiers

Sources: `research/platform/capabilities-and-rules.md` (CAP), `probe-runtime.md` (RT), `probe-persistence.md` (PER),
`native-features.md` (NF), `remix-architecture.md` (REMIX), `research/synthesis/digest-platform.md`, `research/synthesis/gap-3.md` (GF3).
Evidence labels: D = platform docs, E = observed in the frame emulator (mock backends; not production).

## Contents
1. Who sees what (tiers) · 2. The file · 3. Browser APIs in the frame · 4. Storage and saves · 5. Links and the hash ·
6. Theme · 7. Frame size and layout · 8. Capabilities (team copies only) · 9. Publishing

## 1. Tiers: design for T0

| Tier | Who | Capabilities | Source |
|---|---|---|---|
| T0 | signed out (anon) | every `claude.use()` → `null` | PER A1; NF TL;DR 1 (E) |
| T1 | signed-in outsider on Explore / public link, org Viewer | `view-only`: `null` for sample, room, downloads, assets, tts; every `db` write refused | AI 2.1; ROOM 2.9 (E) |
| T2 | owner, org Contributor+, copy owner | declared capabilities | NF tiers |

Explore "Everyone" visitors "can't ask Claude, use connected apps, download files, use live features, save changes, or
comment" (types-and-explore.md B10, D). So: **the whole game, including winning and a text share, must work with every
capability `null`** (check 4). The top native features all reach T0: photo-to-jigsaw (file input, never uploaded),
hint ladder, seed-code challenges, daily + streaks (NF ranking). "Code decides, Claude describes" (NF F1).

## 2. The file

- One complete HTML document, `<!DOCTYPE html>` first, ≤16 MiB (CAP 1.1, 1.6). Ship **one `index.html` only**: adding
  `content.json`, `thumb.png` or `core.js` made the page fail to start for signed-out viewers, 3 of 3 variants (PER A30, E).
- No CDN for the game; inline or vendor (RT 3; emulator-qa.md §8). No remote images (`img-src 'self' data: blob:`), no
  `fetch`/XHR/WebSocket to other hosts (CAP 1.2). The one allowed outside request: a pinned Google Fonts stylesheet.
- Never ship AVIF/HEIC/M4A, an `<iframe srcdoc>` holding a `<head>`, or "several hundred" distinct `data:` URIs: one such
  file blocks the **whole version** for outsiders (CAP 1.10).
- Script last in `<body>`, wrapped in a function, declare before use: one error "blanks every graphic" (CAP 1.12). The
  early error trap plus `PZ.config.guard` turn any error into a readable box instead (core/API.md §3.1).
- "Every viewer receives IDENTICAL HTML": never embed a secret you want hidden (CAP 2.0.3). Answer locks in mysteries are
  deterrence, not security; say "spoiler protection", never "secure" (digest-product R38).

## 3. Browser APIs inside the frame (E unless marked)

- `alert`/`confirm`/`prompt` return at once (and the viewer shows a toast); `window.print` too. Use `<dialog>.showModal()`
  (`PZ.shell.ask/dialog`) (CAP 1.3; RT 2 #35).
- `window.open` returns `null` even when the link opens; use `<a href target="_blank" rel="noopener">` (RT 6.1 #4).
- Audio, clipboard write, fullscreen and pointer lock only from `click`/`keydown`/`pointerup`, never touch `pointerdown`;
  catch refusal; show copy text on screen as a fallback (CAP 1.3; digest-engineering rule 3). Web Share is blocked.
- Work: Google Fonts, `localStorage`, blob Workers (10-26 ms start), `new Function`, `crypto.subtle`, `<dialog>` (RT TL;DR 1).
  Do not depend on `'unsafe-eval'` or WASM until production is probed (digest-engineering rule 33).
- `focus()` before a user gesture is refused by the frame's permissions policy (core/API.md §3.1 Degrades). Show a
  "tap or click the board to play" affordance; focus the board on first pointerdown (digest-engineering rule 8).
- `preventDefault()` arrows/Space only while the board has focus (CAP; digest-platform rule 23).
- Never rely on `screen.*`, `location.search`, `(hover: hover)` or `(pointer: fine)` for essential layout (RT 4).

## 4. Storage and saves

- `localStorage` works for every tier, partitioned per artifact origin **and** top-level site, and "may be missing or
  throw" (CAP 1.4 D; RT 2 #11). Always go through `PZ.state.store({app, version})`: account → device → memory, never
  throws, and its status line says where progress lives (check 6).
- Keys `pz.<app>.*`; save `{app, v, gen, savedAt, data}` with migrations; refuse newer versions; store the generated
  puzzle description, not only the seed (digest-engineering rules 16-19). Boot order: `claude.hot` snapshot → local
  save → new puzzle (`PZ.state.boot`).
- A remix copy starts with no progress (REMIX F6; human test H2 pending).

## 5. Links and the hash

- The frame cannot see the viewer's address. The only URL channel is a plain `#name` of `[A-Za-z0-9-_.~:]`, ≤120 chars
  for our payloads (ROOM H2-H3, E; check 7). Anything else arrives empty. Never `#key=value`, `#/path`, query strings,
  `pushState`, or the reserved names `settings`, `sidebar`, `customize`, `upgrade`, `downloads`, `comment-*` (CAP 1.5).
- Use `PZ.rng.route` (it refuses payloads over 120 chars → fall back to a text code via `PZ.rng.code`/`PZ.state.exportCode`).
  Share **codes as text**; links only when `CONFIG.shareUrl` is set (ROOM H6).

## 6. Theme

- Follow the host: `data-theme="light"|"dark"` on `<html>`, or no attribute → `prefers-color-scheme`. `data-theme`
  arrived 50-181 ms after script start in 9/10 loads, so read it with a MutationObserver plus `matchMedia`, never once
  (RT 6.1 #1-2). `PZ.theme.init` does this. Canvas colours via `getComputedStyle(el).color`.
- Explicit body background in every theme; **never add a theme switch** (CAP 1.11).

## 7. Frame size and layout

- `height:100%` on `html, body` (not `100vh`); no sideways scroll; 16 px gutters; correct at 400 px (docs) and 360 px
  (tests) (CAP 1.12).
- The frame is smaller than the window and **changes after load**: at 360×640 it is 360×592; an anon first visit
  shrinks to 551 about 0.35 s after ready (41 px "Content is user-generated…" banner); 390×844 → 796 (755 first visit);
  1240×800 → 752 (GF3 TL;DR 1). Re-fit on every `resize` (check 35). In the emulator's default 800 px window the anon
  frame is 711 px at 360.
- Usable board width at 360 px: 360 − 2×16 gutter − 2×8 frame = 312 px → 7 columns of 44 px (digest-design).

## 8. Capabilities (team copies only)

Gallery edition: declare nothing (check 8). Team features (`db` leaderboards, `room` co-op, `assets`) stay behind
`CONFIG.rules.teamFeatures: false`; a copier's Claude turns it on and declares in that copy (SYNTHESIS §4.1). If you build one:
render first, then `claude.use(name)` in the background (it can take 60+ s, CAP 2.0.1); gate each control on its own
result, not `canEdit()`; branch on `e.code`; `sample` only on an explicit click, never in loops or timers, with a circuit
breaker after consent dismissal; never write model output to shared `db`; one doc per player, `acquire()` for one-winner
claims; store user ids only (digest-platform rules 9-36). Declaration order: new page publish → declare; gaining a
capability declare → publish; losing one publish → declare (CAP 1.15).

## 9. Publishing

- Only when the person asked. Never in unattended runs. Publish privately; sharing is the person's decision.
- Single `index.html`. `edit_version` takes ≤64 KiB of `old_text` per call and each `old_text` must be unique: anchor
  edits on whole CONFIG lines (bare keys like `title:` also occur inside the core) (gap-4.md TL;DR 7, 9).
- No custom artifact type: types lose `claude:search`, thumbnails, desktop install and outside copying (REMIX F8).
- Explore is hand-picked; route: Ultra account → username → public profile → "Anyone with the link" artifacts
  (digest-platform TL;DR 10). A profile holds at most 100 artifacts, so prefer Drops into existing games (digest-product TL;DR 8).
