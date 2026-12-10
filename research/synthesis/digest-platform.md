# Digest: artifact platform (rules, capabilities by tier, probes, remix, native features, QA, Explore)

_Nine reports in `research/platform/` · 2026-12-10 · contract 0.2.109 · emulator 4eeb1880802e · labels are the sources' own · **[inference]** = added here_

**File keys.** CAP = `capabilities-and-rules.md` · TYP = `types-and-explore.md` · RT = `probe-runtime.md` · PER = `probe-persistence.md` · AI = `probe-ai.md` · ROOM = `probe-room.md` · EQA = `emulator-qa.md` · REMIX = `remix-architecture.md` · NF = `native-features.md`.
**Evidence labels.** D = platform docs or official help pages · E = observed in the emulator (real viewer shell and frame runtime, **mock backends**; every E timing is "emulator, mock backend", never production) · N = node-tested code · n/t = not testable yet (human test).
**Tiers.** Emulator `owner`/`editor`/`viewer`/`view-only`/`anon` = db levels `owner`/`admin`/`interact`/`view`/none; the emulator `viewer` is a **Contributor**, not the share-menu "Viewer". NF tiers: **T0** signed out; **T1** signed-in outsider (Explore, public link) or org Viewer; **T2** owner, org Contributor+, copy owner.

---

## 1. TL;DR

1. **The public audience gets almost nothing from the platform.** On Explore "Everyone", viewers "can't ask Claude, use connected apps, download files, use live features, save changes, or comment" (TYP B10, D). In the emulator, `view-only` got `null` for `sample`, `room`, `downloads`, `assets`, `tts` and was refused every `db` write; `anon` got `null` for every capability (PER A1; AI 2.1; ROOM 2.9; NF TL;DR 1; E). **Every game must be complete with zero capabilities**; capabilities only light up for T2.
2. **Ship one self-contained `index.html`, no CDN, no `thumb.png`.** Multi-file artifacts (adding `content.json`, `thumb.png` or `core.js`) did not start for signed-out viewers in the emulator, 3 of 3 variants (PER A30; REMIX F4; E, H). CDN loading could not be verified at all (egress guard), so vendor or inline (RT 3; EQA 8).
3. **Progress for the public lives on the device.** `localStorage` works for every tier, is partitioned per artifact origin **and** top-level site, and "may be missing or throw" (CAP 1.4 D; RT 2 #11 E). Use PER's tested save layer: account → device → memory, with a status line saying which.
4. **Render first, light up later.** `claude.use(name)` resolves a frozen namespace or `null`, which "can take 60+ s" (CAP 2.0.1 D); ~100 ms in the emulator (EQA 7.1).
5. **The browser runtime is generous:** Google Fonts, storage, blob Workers, WASM, `new Function`, click-gated audio/clipboard/fullscreen, `<dialog>.showModal()`, `crypto.subtle`, own-file `fetch` all worked for owner and anon (RT TL;DR 1, E). `confirm`/`prompt` return at once **and the viewer shows a toast** (RT 2 #35).
6. **Hash is the only URL channel:** plain `#name` of `[A-Za-z0-9-_.~:]`, ≤128 chars, reaches the frame at load and live; anything else arrives empty (ROOM H2–H3, E). The frame cannot see the viewer's address, so share **codes as text**, not links (ROOM H6).
7. **AI is a T2 enhancement behind one Hint button with a code fallback.** "Code decides, Claude describes" (NF F1). The tested hint client handles consent, cache, caps, rate limits and a consent-dismissal trap (AI 4.4).
8. **Remix convention is settled:** `<title>` → `claude:search` → REMIX GUIDE comment (≤40 lines/3,000 chars) → `var CONFIG` → ENGINE, plus SCHEMA, in-page `check()`, an error box with "Copy for Claude", and `window.__qa` (REMIX TL;DR).
9. **Native-feature ranking:** photo-to-jigsaw 240, hint ladder 192, seed-code challenges 180, daily puzzle + streaks 180, live co-op 60, AI-generated packs 45, printable sheet 32, spoken riddles 32, AI mystery 30 (NF 2). The top four reach every tier.
10. **Explore "Everyone" is hand-picked, with no application process**; route: Ultra account → permanent username → public profile → add "Anyone with the link" artifacts (safety check on each update) → maybe featured (TYP B3–B4, D).

---

## 2. Hard rules (MUST / NEVER)

**Page structure and build**
1. MUST start with `<!DOCTYPE html>`; one complete HTML document ≤16 MiB (CAP 1.1, 1.6).
2. MUST give a 2–4-word sentence-case `<title>` and, right after it, `<meta name="claude:search">`: 2–4 plain sentences, <600 chars, naming what it is, what you do, how it looks, genre names; no private facts; fix it on every edit (CAP 1.9; TYP B6).
3. MUST ship each game as a single `index.html` until human test H1 shows multi-file pages start for signed-out viewers (PER 6; REMIX F4).
4. NEVER depend on a CDN for the core game; inline or vendor (RT 3; EQA 8). Libraries, if used, are UMD builds pinned to an exact version ≥2 weeks old (CAP 1.2).
5. NEVER load remote images (`img-src 'self' data: blob:`) or `fetch`/XHR/WebSocket other hosts (CAP 1.2; RT 2 #42–43).
6. NEVER ship AVIF/HEIC/M4A files, an `<iframe srcdoc>` holding a `<head>`, or "several hundred" distinct `data:` URIs in one file: one such file blocks the **whole version** for outsiders (CAP 1.10).
7. MUST wrap the script in `{ }`, declare before use, put the script last in `<body>`; one error "blanks every graphic" (CAP 1.12). In render-first pages, declare every `let`/`const` above the first render call (TDZ broke ROOM twice, ROOM 5 #20).
8. NEVER embed a solution you want hidden: "Every viewer receives IDENTICAL HTML" (CAP 2.0.3). Never put the solution in `__qa` (EQA 5).

**Capabilities and tiers**
9. MUST render the full game synchronously, then call `claude.use()` in the background, show a control only when its namespace is non-null, and never read `window.claude.db`/`.room`/etc. (CAP 2.0.1; NF 1.2).
10. MUST gate each control on its own call result, not on `canEdit()`: a Contributor has `canEdit() === false` yet can write `db` and send on opened topics, and gets `downloads` but not `assets` (NF 4 #5; ROOM 5 #11–12).
11. NEVER show a disabled "AI" control to people who can never use it; one Hint button, labelled "Claude" or "Built-in hint" (AI 3.1; NF 4 #2).
12. MUST branch on `e.code`, never `e.message`; `sample` errors are plain objects, not `Error`s (CAP 2.0.2; AI 5.1 #7).
13. NEVER use the `self` capability name; declare `artifact` (CAP 2.15). `downloads` is declared `true`, not `{}` (CAP 2.8).
14. MUST follow declaration order: new page publish → declare; gaining a capability declare → publish; losing one publish → declare (CAP 1.15).

**Browser APIs**
15. NEVER call `alert`, `confirm`, `prompt`, `window.print`; use `<dialog>.showModal()` (CAP 1.3; RT 6.1 #3).
16. NEVER branch on `window.open`'s return value (always `null` while the link still opens); use `<a href target="_blank" rel="noopener">` (RT 6.1 #4).
17. MUST start audio, fullscreen, pointer lock and `clipboard.writeText` from a click and catch refusal; show copy text on screen as fallback (CAP 1.3; RT 3).
18. MUST put the fullscreen exit control **inside** the fullscreen element (RT 6.1 #5).
19. MUST read the theme with a MutationObserver on `data-theme` plus a `matchMedia` listener, never once at boot (`data-theme` arrived 50–181 ms after script start in 9/10 loads); canvas colours via `getComputedStyle(el).color`, not `getPropertyValue` (RT 6.1 #1–2).
20. MUST read well in light, dark and unset themes with an explicit body background; NEVER add a theme switch (CAP 1.11).
21. MUST fit 400 px (docs; tests use 360) without sideways scroll, with 44 px targets and `prefers-reduced-motion` respected; `height:100%`, not `100vh` (CAP 1.12).
22. NEVER rely on `screen.*`, `location.search`, `(hover: hover)` or `(pointer: fine)` for essential layout (RT 4, 6.1 #7, #11).
23. MUST `preventDefault()` arrows/Space only while the board has focus (RT 6.1 #6).
24. MUST use plain-name hash routes only; never `#key=value`, `#/path`, query strings, pushState, reserved names (`settings`, `sidebar`, `customize`, `upgrade`, `downloads`, `comment-*`) or private values (CAP 1.5; ROOM 5 #14).
25. MUST derive day keys from the local date, never `toISOString` (CAP 1.12; PER 4.5).

**Data**
26. MUST wrap every storage access in try/catch, keep save keys stable and versioned (`pz.<game>.save.v1`), key progress by stable puzzle id (CAP 1.4; PER 4.1).
27. NEVER seed `db` on load or treat a timeout / empty `fromCache` read as "nothing stored"; one write at a time per doc; subscribe once; 10 s loading timer (CAP 2.2; PER 5 #7).
28. NEVER build shared counters or one shared board doc: page writes are last-writer-wins and `ifVersion` is silently ignored (PER B9–B11). Use one doc per player plus `acquire()` leases for one-winner claims.
29. MUST declare leaderboard rules `{path:"scores",read:"view",write:"owner"}` + `{path:"scores/{self}",write:"interact"}`; default rules let any writer overwrite any row (PER 5 #3).
30. MUST store only user ids, never names/avatars/emails; resolve with `profiles()` at render (CAP 2.3).
31. MUST render values from `db`, other people, rooms and Claude as text (`textContent`) (CAP 1.13; AI 4.6).
32. NEVER write model output to shared `db` paths; keep it per user until an owner promotes it (NF 4 #4).

**Room and AI**
33. MUST treat a resolved `emit()` as unsent: dropped emits (over ~40/s or while disconnected) still resolve. Use an outbox re-sent until the own echo, plus digest anti-entropy; stay ≤20 msg/s; chunk to ≤3,500 bytes (limit 4,096 UTF-8 bytes) (ROOM 5 #1–4).
34. MUST call `sample` only on an explicit viewer action (or once at load with a stable prompt), never from a loop or timer; never retry from a loop; never abort on a timer that starts before the first text (CAP 2.5; AI 3.5, 5.1 #11).
35. MUST add a circuit breaker: closing the consent dialog (X/Escape) makes every later call in that page load fail `upstream_error` at once (AI 5.1 #1).
36. MUST call `dictation.start()` and `room.sendToClaudeSession()` synchronously in the click, nothing awaited first (CAP 2.4, 2.7). NEVER fall back to the browser's voice after `tts` `not_granted` (CAP 2.6).

**QA (shared machine)**
37. MUST use your own ports, stop only your own `serve` (no `pkill`), run the harness from a heredoc, never publish (EQA 1). Run click steps at viewport height 640: clicks below page y≈655 never reach the frame (REMIX F11).

---

## 3. Key numbers and facts

**Page and publishing (D, CAP 1.6–1.8)**
| Item | Value |
|---|---|
| Page size | ≤16 MiB; data >~100 KB belongs beside the page as `.json`/`.csv` (needs multi-file) |
| `publish_files` | 256 files, 32 MiB/file, 64 MiB per call |
| `edit_version` | 1–64 edits; ≤64 KiB total `old_text`; each `old_text` unique |
| Thumbnail | PNG/JPEG ~1200×630, ≤2048 px/side, ≤1 MB, tag in first 8 KB; a `db` page gets **no** auto screenshot |
| Script length guidance | 240–320 lines, up to 450 for a game (pages topic) |
| Contract | 0.2.109; types pin 0.2.47 (Design) and 0.2.67 (Data) (TYP A1) |

**Frame runtime (E unless marked; RT 2, 4)**
- CSP `script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:` + CDN list; `connect-src 'self' blob:` + Google Fonts; `media-src 'self' data: blob:`; `worker-src 'self' blob:`; `frame-src 'self' blob: data:`.
- Sandbox **attribute** `allow-scripts allow-same-origin allow-forms allow-pointer-lock` (no `allow-popups`).
- Frame origin `<artifact-uuid>.frame.<host>`; production fonts host `fonts.frame.claudeusercontent.com` [RT: inference].
- 30×30 board full rebuild: DOM 3.2 ms, SVG 4.0 ms, Canvas 0.4 ms; one-cell update <0.01 ms; rAF 60 fps (desktop headless; phones n/t).
- Blob Worker start 10–26 ms; Web Audio `running` 1.2–1.6 ms after resume in a click.
- Frame 752 px high in an 800 px window (48 px header); anon first visit 711 px at 360 wide.
- `window.claude` own props `use`, `hot`; `hot` keys `accept, data, from, gen, ready, restart, signal, snapshot` (RT 2 #51; AI 2.2).

**`db` (D CAP 2.2; E PER)**
| Item | Value |
|---|---|
| Docs per artifact | 25,000 |
| Doc body | ≤256 KiB serialized (255 KiB accepted, 257 KiB refused, E); ≤32 levels; object at top; `Date` refused, `undefined` dropped, `NaN`→`null` (E) |
| Subscriptions / query | 64 per view; ≤10 filters; `in` ≤30; one `orderBy` (a second silently wins, E); `limit` 1–1000 |
| Rules | ≤64; path ≤16 segments, ≤1000 bytes, segment ≤200 bytes |
| Lease | `ttlMs` default 30,000, clamped 1,000–600,000; `version` always 0 (E) |
| Delivery to `view` readers | periodic refresh ~30 s (D); 23.6–31.8 s (E); writers <10 ms (E) |
| Emulator op times | `set`/`get` 1 KB ~3–4 ms; 50 KB ~4–7 ms |

**`room` (D CAP 2.4; E ROOM)**: emit and merged presence ≤4,096 UTF-8 bytes; budget ~40/s, burst 80, shared by emit and presence, excess silently dropped (E: 60/s → 317/374 delivered); presence coalesced ~30/s (A→B 37–39 ms, E); emit A→B p50 3.0 ms (E); `peers()` complete to ~256; topics ≤16 opened; topic regex `^[a-z][a-z0-9_.-]{0,47}$`; named rooms ≤16 (but `join` → `not_permitted` in E); reconnect 0.3–0.4 s (E).

**`sample` (D CAP 2.5, AI 3.5; E AI 2)**: input ≤256 KiB; cache on by default, 5 min, ≤24 h, per viewer/artifact/browser; 10 calls at once → 2 ran, 4 waited, 4 `rate_limited` (E); `quick` "a second or two"; `default`/`complex` first text 5–60 s (≤2 min); 3-round tool call 30–90 s; ≤4 images per call (E), ≤20 MB, downsized ~1.2 MP; tool calls never cached, 1 request per round. **The viewer pays** ("spends the VIEWER's own Claude usage").

**Other capabilities (D)**: `tts` 1–2,000 chars/line, ≤100 lines, rate 0.7–1.5, Chromium + org only. `dictation` ≤60 min/session. `downloads` base allowlist `gif png jpg jpeg webp mp4 webm mov txt json md` (a switchable second list adds `pdf csv svg zip ics mp3 …`); Android ≤200 MiB. `assets` 32 MiB/file, **no audio** (MP3 → `unsupported_type`, NF E). `user.profiles` ≤32 ids/call.

**Explore and types (D, TYP)**
- Everyone is "a small exhibition" picked by Anthropic; launched with staff and "a few creators we invited". Beta on web and desktop, **not mobile**; public page and profiles not in EU/UK; search engines asked **not** to index Explore or profiles.
- Profile: create it and add artifacts only on **Ultra**; making it public needs Pro/Max/Ultra. Username `claude.ai/u/<name>`, 2–30 chars of lowercase, digits, single hyphens, **cannot be changed or transferred**. ≤100 profile artifacts. Each must be "Anyone with the link" and passes a safety check, re-run on **every update**; visitors see the old version until it passes.
- Profiles show view, reuse and heart counts, not visitors; the MCP server cannot read view counts.
- Make your own: "a private copy of the original's files"; public copies get **no saved data and no comments**; "some uploaded files may not be copied"; may show "Based on". Docs, Sheets, Whiteboards, Data, Motion cannot be copied from outside the org.
- 7 types, none a game type; no documented way for third parties to make one; typed artifacts lose `claude:search`, custom thumbnail and desktop install.
- "Artifacts that connect to other websites … can't use 'Anyone with the link'" (undefined scope).
- Your org (Team/Enterprise only) search reads titles, descriptions, categories, "not what's inside"; Featured ≤15. Desktop install is beta; full access is refused when an outsider wrote part of the app.

---

## 4. Decisions already made, and recommended defaults

| Area | Decision / default | Source, confidence |
|---|---|---|
| Vehicle | Plain page, not a type; single `index.html`; no `thumb.png` (keeps auto screenshot as long as no `db`) | REMIX F4, F8 (H); TYP A9 |
| Capabilities on the gallery edition | Declare nothing, or at most `sample` and `downloads`; ship `CONFIG.teamFeatures` with the exact declaration objects for the copier's Claude to apply | NF 4 #1 (M) |
| Tier plan | Every feature has T0 floor (device + `#hash`), T1 (read-only `db`, stable `user.id()`), T2 extras | NF 1 (H) |
| Boot | Render solo board → `claude.use()` in background (wrapped in 15 s timeout) → light up | PER 4.1–4.2; NF 1.2 |
| Save | `createSaveStore`: key `pz.<game>.save.v1`, doc `data/users/<id>/save`, state <~10 KB, plain JSON with `savedAt: Date.now()` on every change, streak inside state; immediate device write + 600 ms debounced account write; `pagehide`/`visibilitychange` flush; adopt newest `savedAt` across tabs | PER 4.1, 6 (E) |
| Status line | "Progress is saved to your account." / "…on this device only." / "Progress isn't saved in this view…" / read-only and unreachable variants (verbatim PER 4.3) | PER 4.3 (E) |
| Leaderboard | `scores/<uid>` keep-best via `submitBest`; `watchTop10` (`orderBy("best","desc").limit(10)`); "You" for own row, "Player N" for others; names only by opt-in + `profiles()`; label "claimed times"; reject `ms < moves×150` | PER 4.4; NF F4 |
| Daily | Seed `fnv(gameId + ":" + dayKey())`; `dailyNumber` epoch 2026-12-01; local day; history pruned to 60 days | NF F4 (N) |
| Hints | One Hint button; 4-rung ladder from the solver (where → why → which cell → answer); Claude rewords rungs 1–2 only, through `createHintClient` (tier `quick`, 12 calls/view, 3/puzzle, soft timeout 15 s, cooldown 60 s / 30 min on `usage_limit`, breaker after 3 `upstream_error`s) + `leaks()` check | AI 4.4; NF F1 |
| AI content | Validate everything; puzzle state in the prompt (new board = new cache key); bad-shaped answer → next call `{refresh:true}`; no tools for hints | AI 3.3–3.4, 5.1 #6 |
| Codes | Alphabet `23456789ABCDEFGHJKMNPQRSTUVWXYZ` (31, no 0/1/I/L/O). Board code `L6-XXXXXX` (+ optional `.base62` progress, ≤56 chars for 10×10). Challenge `PZ-<seed6>-<time>-<moves>-<check>` ≤19 chars, catches every single-symbol typo and adjacent swap. "Copy code", never "Copy link" | ROOM 4.11; NF F6 (N) |
| Co-op (T2) | Lamport LWW per cell, outbox, presence `{b,cur,who,nick,dg,ed}`, leader anti-entropy, `coop/<uid>` docs, spectator via `{hello:1}` emit, multiplex boards by `b` | ROOM 4 (E) |
| Remix layout | Guide ≤40 lines/3,000 chars, 9 fixed sections, imperative, no caps/"IMPORTANT", ends with "Before you finish" + pass signal `__qa.errors`/`__qa.warnings` empty; CONFIG keys `lang`, `text` (every string incl. aria templates), `theme.light/dark` (5 hex colours each) + `radius` + `font`, `rules`, one content array between `/*PUZZLES*/` markers; ids `^[a-z0-9-]{1,30}$`; trailing commas | REMIX F2–F3 (H) |
| Validation UX | Declarative `SCHEMA` + hand-written `check()` (~40 lines) emitting `CONFIG.path: problem; fix`; errors stop the game in a `role=alertdialog` box; warnings only for `canEdit()` users; box text in English; Copy for Claude; WCAG contrast check (4.5:1) | REMIX F3, F5 |
| Shared core | Inline `pz-core` at build time between a versioned banner with sha256; core <48 KiB; page <150 KB; copies are forks and never update | REMIX F4 (M, design not run) |
| Release gate | 10 standard remix requests × 5-dimension 0–2 rubric; request passes ≥8/10 with "still works"=2 after ≤1 repair turn; template passes ≥8/10 (≥6 first time); smoke set (1,3,4,5,10) ≥4/5 = G8 | REMIX F9 |
| Rendering | DOM is fine for click puzzles ≤900 cells; Canvas for animated or huge boards; no per-cell 3D past ~300 cells. Word hunt ≤11 wide at 360 px (cells 24.1 px) | RT 3; CAP 1.12; REMIX F5 |
| Account | Personal Ultra outside any Team/Enterprise org; username chosen once | TYP checklist |

---

## 5. Reusable assets inventory

| Path | Contents (function names) | Status |
|---|---|---|
| `probes/runtime/index.html` | Self-reporting runtime probe (`window.__probe`, Copy results) | E-tested 5 tiers; ready for owner device tests (RT 8) |
| `/tmp/claude-0/s/745098434361/scratchpad/rtprobe/patterns.js` | `PZ` helpers: `store`, `onThemeChange`, `resolveColor`, `getRoute`/`setRoute`/`onRoute`, `audio`/`beep`, `copyText`, `toggleFullscreen`, `runInWorker`, `captureBoardKeys`, `fitCanvas` | E-verified (run E); scratch, may be cleared; code verbatim in RT 5 |
| `probes/persistence/save-pattern.html` | `withTimeout`, `useCap`, `localBackend`, `memoryBackend`, `cloudBackend`, `createSaveStore`, `saveText`, `renderSubmit`, `submitBest`, `watchTop10` | E: 10/10 final regression (`look-V2Atoy`) |
| `probes/persistence/index.html` (+ `probe-seed.json`) | Full db probe; `bumpStreak`, `dayKey`, `prevDay`, lease `claim` | E; diagnostic only, keep private |
| `probes/ai/index.html` `<script id="lib">` + `hint-client.test.js` | `extractJson`, `balancedEnd`, `createHintClient`, `localHint`, `hintPrompt`, `validateHint` (4×4) | N 72/72; E final regression `look-izU2CF` |
| `probes/room/index.html` | Co-op protocol: `merge`, `digest`, `validStamp`, `edit`, `flushOutbox`, `onMsg`, `sendFull`, `onNewcomer`, anti-entropy loop, `mergeDbSnap`, `hello`; codes `parseCode`, `randomCode`, `mulberry32`, `givensFor`, `openBoard` | E (2–5 pages, drops, late join, republish) |
| `/tmp/…/scratchpad/roomprobe/codec/` | `encodeFills`, `decodeFills`, `parseHash` (progress suffix) | N 10,000 round trips; **not yet in the page**; scratch |
| `probes/remix-mini/index.html` (v1.1, 306 lines, 28,349 B) + `r1-space/`, `r2-spanish/`, `r3-timer/` | REMIX GUIDE, `CONFIG`, `SCHEMA`, `check()`, error box, maker (Play / Copy for Claude / Save into this page), `__qa` | E final `look-JJieDU`; remixes scored by the author (upper bound) |
| `probes/qa-harness/puzzle.html` | "Number Grid" QA reference page exposing `window.Engine.solve` | E 27-run pass `look-JN0SMP` |
| EQA §3.7 (text) | Reference Playwright harness (`COLLECT`, `CHECKS`, step kinds, verdict) | E; paste into heredoc only; md5 of harness part `ca0687d7…` |
| NF code blocks (scratch copies in `/tmp/…/scratchpad/nativefx/test/`) | F1 `nextStep`, `ladder`, `leaks`, `acceptHint` (9×9); F2 `validateTheme`, `buildWordSearch`, `verifyWordSearch`, `proposeVerifyRetry`; F3 `acceptPersona`, `sealText`/`openText`; F4 `dailySeed`, `dailyNumber`, `todayBoard`; F6 `makeChallenge`/`readChallenge`; F8 `gridPdf`; F9 `loadImage`/`slice`; `lightUp` | N 97/97; F9 and downloads E (`look-sRqJee`); F7 docs-only |
| Emulator | `bootstrap.py` (EQA §2); `frame-emulator serve … --caps --caps-from-meta --cap-config --viewer --knob`; evidence `/opt/frame-emulator/run/look-*` | Working; never serves tts/dictation/paste/call |
| `core/` at repo root (`src/config.js`, `feel.js`, `input.js`, `rng.js`, `state.js`, `theme.js`) | Seen at digest time; not described in any platform report | [inference] probably `pz-core` in progress; check before reuse |

---

## 6. Conflicts and corrections

1. **Multi-file + thumbnail vs single file.** TYP checklist 2/4: "a plain multi-file artifact … ship `thumb.png`"; CAP 1.1/1.8: put packs in `puzzles.json` and `fetch()` it, ship `thumb.png` and `thumb-dark.png`. PER A30 / REMIX F4: multi-file "does not start" for anon (E); REMIX: "Decision: single file, no `thumb.png` … supersedes". **Current rule: single file** until H1.
2. **Signed-out `user`.** Docs: "`me()` works, id null". Emulator: `use("user")` → `null` (PER B25; EQA 7.2). Handle both.
3. **Outsider `can("data.write")`.** Docs: `null` for outsiders. Emulator `view-only`: `false` (PER B26). Pattern treats `null` as "try once; a refusal decides".
4. **Refused publish code.** Docs `not_writer`; emulator `not_granted` (PER B27). Also files-form publish → `capability_disabled` for non-editors (E).
5. **Org Viewer/Commenter and `room`.** Docs: can connect, presence only. Emulator `view-only` → `null` (ROOM 1.2). Untested in production (ROOM 6.4).
6. **Republish and the room.** Docs: "A new version reloads every view and empties the room". Emulator: frames reloaded, room **not** emptied (ROOM N4). Restore from `db`.
7. **`claude.hot`.** CAP fact 7 and 1.4: register `hot.snapshot()` so a game survives a republish. PER B21: after a republish the new frame got `gen 0` and empty data every time (runtime source caps the snapshot at 262,144 bytes). Treat `hot` as a bonus, never the save.
8. **Storage clearing in QA.** EQA 3.2: `CLEAN_STORAGE` (`Storage.clearDataForOrigin`) clears the frame. RT 6.2 #1 and PER B34: it does not (partitioned storage); use `Storage.getStorageKey` + `clearDataForStorageKey` on the frame session, or clear from inside the frame.
9. **Pop-ups.** EQA 8 lists `allow-popups` in the sandbox. RT: that is the CSP header; the iframe **attribute** lacks it, so the viewer opens links instead.
10. **Anon frame height.** EQA 4.1: 711 px at 360 and 715 at 720. RT: only on the first load of a serve (banner); later 752 px.
11. **Hash charset.** CAP 1.5 (docs): ASCII letters, digits, hyphens. RT: underscore also passes. ROOM H2: `[A-Za-z0-9-_.~:]`, ≤128 chars. Docs set is the safe subset.
12. **Day key inside PER itself.** PER 4.4 submit handler uses `new Date().toISOString().slice(0, 10)` for `day`; PER 4.5, CAP 1.12 and NF F4 require the local `dayKey()`. Use `dayKey()`.
13. **Capabilities declared on templates.** NF 4 #1: the gallery edition declares nothing, or at most `sample`/`downloads`. REMIX Implications 6: "Declare `{artifact: {}}` on templates that offer Save" (refused while public). [inference] Declare `artifact` only if the Save button ships.
14. **Public `sample`/`downloads`.** CAP 2.0.5: public-gallery features "possibly `sample`, possibly `downloads`". TYP B10 (help page): Everyone viewers can't ask Claude or download. E: both `null` for `view-only` (AI 2.1; NF TL;DR 5). Still open for a signed-in outsider on a plain public link (NF "biggest swing factor", H5).
15. **Consent outcomes.** Docs: `upstream_error` is transient, "offer a manual retry". AI 2.4 (E + shell source): X/Escape gives a sticky `upstream_error` for the page load; "Don't allow" is re-asked after a reload; Allow persists.
16. **Emulator tier naming.** EQA 7.2: "the docs say an org Viewer cannot write db, while the emulator `viewer` can". PER 1.2 and ROOM 1.2 map emulator `viewer` to `interact` (Contributor): a naming mismatch, not a platform conflict.
17. **Resolved `[not stated]` items.** CAP left `'unsafe-eval'`, WASM and live theme changes open; RT observed all three working (E). CAP quotes "work at 400px wide"; tests use 360 px (stricter).

---

## 7. Open questions and gaps that matter

**Decide packaging and reach**
1. Do multi-file artifacts start for signed-out viewers in production? Decides `thumb.png`, `content.json`, shared `core.js` (REMIX H1; PER 7.2).
2. What does Make your own copy: declaration, contract version, `db` rules, assets, `claude:search`, thumbnail? Is the copier `isOwner()`? Does the copy start with empty `localStorage`? (CAP 4.2 #18; REMIX H2; NF H14).
3. Does a signed-in outsider on a public link (not Explore) get `sample`? (NF H5; AI 7 #5).
4. Does `localStorage` persist in the iOS/Android apps across restarts, and inside the Explore preview? (RT 8 #6; NF H7; TYP open questions).
5. Does the hash survive Share → Copy link, the Explore URL and app deep links; does the real viewer mirror `replaceState`? (RT 8 #5; NF H9; ROOM 6.5).
6. What exactly counts as "connect to other websites" for "Anyone with the link"? Do CDN scripts, or declared-but-unusable capabilities, count? (TYP B9; NF OQ 5).
7. Does Explore read `claude:search`, and in which language should a translated remix write it? (REMIX OQ 3).
8. How Anthropic picks for Everyone; no criteria, cadence or ranking documented (TYP B6).

**Runtime on real devices**
9. CDN loading, WebGL, devicePixelRatio >1, phone performance at 400–900 cells, real touch and virtual keyboard, keyboard focus beside a chat, hidden-tab throttling (RT 8; EQA 12–13).

**Capabilities in production**
10. Real latency and rate limits for `db`, `room`, `sample`; `usage_limit` behaviour (AI 7 #7; ROOM 6.1).
11. Hint quality: valid-JSON, forced-cell and leak rates with `quick` vs `default` (AI 7 #1; NF H1).
12. Real `tts`/`dictation`; does a copy count as "edited by someone outside its organization", making `tts` `null` on every copy? (NF H10–H11).
13. Named rooms, `by` identity, org-Viewer presence, personal-plan guests (ROOM 6).
14. `downloads` dialog-skip rule; `/_blob/` display to outsiders; whether uploads copy (NF H12–H14).
15. Privacy of viewers' `sample` prompts: undocumented (AI 3.5). `{self}` under a variable segment: undocumented (NF OQ 6). `speechSynthesis` for T0/T1: unresolved policy (NF OQ 3).
16. Can a copier's Claude run the page and read `__qa`? If not, the error box is the only loop (REMIX OQ 4).
17. Unstated limits: `artifact.publish` `too_large` and file count, per-viewer `db` write rate, asset quota, tts hourly allowance, contract "supported window" (CAP 3, 4.4).

---

## 8. Where to read more

- **Page rules:** CAP §1.1–1.15. **Who gets what:** CAP §2.0.4–2.0.5; NF §1.1; PER §2.1.
- **Capability APIs, codes, limits:** CAP §2.1 artifact, §2.2 db, §2.3 user, §2.4 room, §2.5 sample, §2.6 tts, §2.7 dictation, §2.8 downloads, §2.9 comments, §2.10 ui, §2.11 assets, §2.12 mcp, §2.14 desktop.
- **Boot skeleton:** CAP Appendix A (unverified); tested versions PER §4.2, ROOM §4.3.
- **Runtime results and helpers:** RT §2 (52 rows), §5, §6.
- **Save layer, status texts, leaderboard, streak, lease:** PER §4.1–4.7, §5.
- **Hint client, consent, error codes:** AI §2.4–2.5, §4.4–4.6, §5.1.
- **Co-op protocol, seed and progress codes:** ROOM §4.1–4.11, §5.
- **QA harness:** EQA §0, §3.2–3.7, §4, §11, plus corrections RT §7 and REMIX F11.
- **Remix guide, CONFIG, SCHEMA, error box, maker, test protocol:** REMIX F2–F7, F9, F10.
- **Feature designs with code:** NF §3 (F1–F9), §2, §4.
- **Explore, profiles, Make your own:** TYP Part B and its checklist. **Types:** TYP A1–A9; REMIX F8.
- **Human test lists:** RT §8; PER §7; AI §7; ROOM §6; EQA §13; REMIX H1–H8; NF §5.
