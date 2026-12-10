# The @puzzle quality bar: 68 checks

Verbatim from `research/SYNTHESIS.md` §7 (lines 829-925, read 2026-12-10). Do not edit the checks here; if SYNTHESIS
changes, re-extract them with `sed -n '/^## 7. The @puzzle quality bar/,/^68\./p' research/SYNTHESIS.md`. The lens and
evidence map after the list says who judges each check and from what.

**Use.** 68 checks. A **New** release must pass every check marked ★ and at least 90% of the rest. A **Variant** must pass every ★ check. A **Drop** reruns checks 17–20, 58 and 62–64. Each line says how to test it.

**A. Platform compliance**
1. ★ A single self-contained `index.html` that starts with `<!DOCTYPE html>`, no other files, no `thumb.png`, ≤16 MiB. *Test:* file listing plus a doctype regex. (CAP 1.1, 1.6; PER A30; REMIX F4)
2. ★ No network beyond the page itself: no `fetch`/XHR/WebSocket and no CDN scripts. The only allowed exception is a pinned Google Fonts stylesheet. *Test:* static lint plus the emulator network log. (RT TL;DR 5; LIB; EQA 8)
3. ★ No `alert`/`confirm`/`prompt`/`window.open`. Audio, clipboard and fullscreen start only inside click, keydown or pointerup handlers. *Test:* forbidden-pattern lint; emulator console clean. (RT 2 #35; HPE §5.4; API §4)
4. ★ Fully playable with zero capabilities: with every `use()` returning null, the first puzzle can be finished, won and shared as text. *Test:* anon emulator run to the win. (TYP B10; PER A1)
5. ★ Render first: with `use()` stubbed never to resolve, `data-ready="1"` appears and the board accepts input within 1 s. *Test:* QA fixture. (CAP 2.0.1; SM R1)
6. Every storage access goes through `PZ.state.store` with try/catch, and a status line says where progress lives (account, device or this tab only). *Test:* run with storage throwing; no page error. (CAP 1.4; PER)
7. ★ Hash payloads are ≤120 chars of `[A-Za-z0-9-_.~:]`, and longer content becomes a text code. *Test:* fuzz every builder at its maximum content; assert hash length. (ROOM H2–H3)
8. The gallery edition declares no capabilities (at most `sample` and `downloads`, with fallbacks). `ui` claims only after the private test in §9 U8. *Test:* read the declaration. (NF TL;DR; CAP §2.10)
9. ★ Deterministic: no `Math.random`, `GEN` appears in every seed, and goldens match in Node and Chromium. Goldens are generated with the shipped `PZ.rng.create`, never a research `makeRng`: their warm-ups differ, 15 draws against 12. *Test:* lint plus a golden test. (HPE §1.4; QA §4; ALG A-rules; GF1 E11)

**B. Legal**
10. ★ The title is an own coinage plus a plain genre subtitle. A same-day USPTO + TMview search (classes 9/16/28/41/42) is logged with no live exact-string mark. Not a single dictionary word, no `-dle`. *Test:* log entry with date and links. (LEG §2.4, §7)
11. ★ No third-party game or brand name on any surface: title, `claude:search`, UI text, REMIX GUIDE, comments, share text. No "like X" or "X-style". *Test:* `markHits` lint extended with Bridges, Loopy, Keen, Unruly, Pips, Calcudoku, Word Wheel, Color Link, Codebreaker and one-letter variants. (LEG §2.3, conflict list)
12. ★ Look-trap review: none of the six traps (10×20 tetromino well; 5×6 grey/yellow/green grid with keyboard; 4×4 four-band grid; beige merge tiles; 3×3 six-colour cube; 15×15 premium board), nor the mine-grid bevel and smiley, honeycomb letters, dice tray, or yellow→purple tier board. Trade-dress genres change the look **and** add a rule. *Test:* reviewer plus a fresh Claude asked "what existing game does this resemble?" (CAL G0). (LEG §7 item 4)
13. ★ Inlined code is only MIT/BSD/ISC/Apache-2.0/CC0/Unlicense, each in a `/*! … */` notice. Tatham-derived code carries the full notice. Nothing with unresolved provenance ships. *Test:* licence scan of the inlined blocks. (LEG §5.1)
14. Data provenance: word lists are ENABLE, 12dicts or SCOWL (with its notice). Quotes were published ≤1930 by authors who died ≤1955 (1931/1956 from 1 Jan 2027). An inlined font carries the OFL notice. *Test:* a provenance manifest per content array. (LEG §5.2–5.4)
15. A Credits panel inside the file lists every notice, font and data source, so it survives "Make your own". *Test:* DOM check. (LEG §5.6)
16. No health, brain-training or IQ claims; no fake scarcity; no lead generation. *Test:* copy lint for a banned-word list. (atlas TL;DR 10; PSY Impl A; USE)

**C. Correctness**
17. ★ Every shipped or stored puzzle is proved unique (counter capped at 2, or a completing deduction solver), counted with its givens if it has any; `aborted` counts as a failure. This includes **every CONFIG example in the docs**: SYNTHESIS's own first Lantern Beds sample had 2 solutions (GF2 E3). *Test:* the whole pool, not samples, plus every sample in SYNTHESIS, API.md and the REMIX GUIDE. (ALG A1–A2; CAL G2; GF2)
18. ★ Every puzzle is solvable without guessing at its stated tier, and two-sided (tier T solves, T−1 doesn't), graded with its givens (e.g. `traceSolve(…, {maxTier: T−1}).solved === false`). *Test:* a grade report per puzzle. (PDT TL;DR 2; ALG TL;DR 1; GF2 §6)
19. ★ Live generation is node-capped, p95 ≤50 ms on desktop (else `offThread` or precompute), and falls back to a stored puzzle, never a blank board. Throttled phone proxies are judged on main-thread runs, because CDP CPU throttling does not reach Workers. A lane that misses the bar on desktop (Lantern Beds Expert: 98.7 ms) goes off-thread with prefetch and a stored pool. *Test:* 1,000 seeds per lane, in Node and in Chromium at 4×. (ALG A2; NLS §6; GF2 §8)
20. ★ Dailies key on the viewer's local date. A one-year sweep shows no gaps or repeats and handles 2027 DST dates (Mar 14, Mar 28, Oct 31, Nov 7). *Test:* sweep script. (CAL G6; PSY)
21. Win detection accepts every valid solution the genre allows and re-checks after undo, redo, import and restore. *Test:* property test. (BC A1; HPE §1.1)
22. Save → reload → identical state; saves include `GEN` and the puzzle description. *Test:* round-trip test. (HPE §1.4)
23. ★ `check()` runs on load. A CONFIG error shows the error box with "Copy for Claude" and sets `data-ready`, never a blank page. Content errors name a concrete fix: a square to move, a word to add, or letters to cut. *Test:* ≥8 fault fixtures, including the content kit's own, such as `validateBeds`' six and `checkEntries`' named errors. With the core inlined, the box text and the CONFIG line numbers stay identical (GF4 E6). (REMIX F5–F6; API §3.1; GF1 R5; GF2 §5)
24. Each hint rung is derived from the solver trace. A board with a wrong mark routes to Check, never to a hint built on it. AI-worded text passes the leak check and never decides. *Test:* hint fixture with a stubbed `sample`; a hint-following player solves from empty. (NF F1; AI 4.4; GF2 §4)
25. Any shown par or optimum comes from exhaustive search, or is labelled "target". *Test:* BFS/IDA* per shipped level. (BIC QB10; PLC)

**D. Accessibility**
26. ★ The board is an APG grid with one Tab stop, arrow-key navigation and value-first names. *Test:* keyboard-only solve plus a label snapshot. (A11Y Impl 1–3)
27. Two live regions exist before first use. Moves and wins are announced once, with no spam. *Test:* announcer log. (A11Y; API input)
28. ★ Every drag has a tap or key alternative, and the secondary action works without a context menu (Mark mode). *Test:* scripted tap-only solve. (A11Y; QB13)
29. ★ No colour-only cue: every state has a shape, glyph or pattern, and a contrast mode (Okabe–Ito) exists. *Test:* grayscale screenshot still separates the states. (PTH; A11Y; API theme)
30. ★ `theme.audit()` passes on the shipped hex with a +0.02 margin: ink 7:1, text 4.5:1, marks and UI 3:1, in light and dark, including remixed `CONFIG.theme`. Region tints that a graph colouring may put side by side are compared in **all** pairs (ΔE_OK ≥ 0.03), not only N with N+1. *Test:* audit in CI. (PTH TL;DR 8; GF2 §7; core C9)
31. Reduced motion is respected, with an in-page toggle; ≤3 flashes per second. *Test:* emulated reduced motion; flash count. (GFX; A11Y; WCAG 2.3.1)
32. Forced-colours mode keeps the board and marks visible. *Test:* forced-colors screenshot. (A11Y)
33. ★ axe-core (WCAG 2.2 A/AA) reports 0 violations at start, mid-solve, solved and in every dialog. *Test:* pipeline. (QA)
34. No default timers or time pressure; timer, move counter and mistake count can be hidden. *Test:* default-settings snapshot. (BIC QB11; KE)

**E. Mobile**
35. ★ Board first at 360×640 and 390×844: the board and the live goal line are visible without scrolling. The layout re-fits on every `resize`, because the anon first-visit frame shrinks after ready: 592 → 551 px at 360×640, 796 → 755 px at 390×844. *Test:* screenshot geometry in both frames, ≥1 s after ready, with `__qa.resizes` recorded. (BIC QB1–QB2; GF3 TL;DR 1, R7)
36. Works at 320×568 with pinch zoom and no horizontal scroll. *Test:* matrix context. (BIC QB19)
37. ★ Targets are ≥44 px by default and never below 24 px. **Dense letter controls are an exception:** crossword cells may be ≥28 px where the frame allows and never below 24 px, and on-screen keys ≥29 px visible on a ≥33 px pitch at 360 px (≥25/29 at 320). Boards wider than 7 columns at 360 px keep pinch zoom on. *Test:* computed cell and key sizes; axe `target-size`; elements tagged `data-pz-dense` are exempt from the 44 px harness check. (A11Y §7; HPE §2.2; GF3 R2)
38. ★ One pointer listener with capture. A drag paints every cell crossed. Zero `pointercancel`. `touch-action: pinch-zoom` on drag boards and on keyboard strips. **On-screen keyboards:** one capture `pointerdown` listener, commit on press, no `isPrimary` filter, one click consumed per press. *Test:* CDP touch drag across 8 cells. For keyboards: 20 paced, 20 burst and 20 two-thumb taps give 20 letters each, and a 20 px slide types exactly one. (HPE §3; API §5.2; GF3 R5)
39. Letter-entry templates use the in-page keyboard and never rely on the native virtual keyboard. *Test:* touch-only solve with page-level CDP `Input.dispatchTouchEvent`. The editable-element count (`input`, `textarea`, `contenteditable`, `inputmode`) must be 0. (this doc §6.2; GF3 §10)
40. Burst-safe: 20 taps in 1 s produce exactly 20 state changes. *Test:* input fixture. Letter-entry templates also run the paced, burst and two-thumb runs in both the 592 and 551 px frames. (BIC QB14; GF3 R5)

**F. Game feel**
41. ★ State changes in the same frame, feedback in ≤100 ms, nothing frequent takes >400 ms, and input is never blocked except by the win flash. *Test:* performance marks. (GFX §2)
42. The win runs ≈2 s (settle → ripple at 45 ms/ring → arpeggio → dialog at ~700 ms). Nothing is celebrated after Reveal or Solve. *Test:* timeline capture. (GFX §4)
43. ★ Unlimited undo and redo; Restart is undoable; one drag is one undo step. *Test:* history fixture. (GFX §8–10; API state)
44. Synthesized sound is on at 70% and mute persists; haptics are off by default. *Test:* prefs snapshot. (GFX calm bundle)
45. Rule highlighting is on and answer checking is opt-in. Errors are explained in a sentence, not only by colour. *Test:* error fixture. (GFX §8)
46. Zero `requestAnimationFrame` calls while idle. *Test:* rAF counter over 5 s idle = 0. (BIC QB18)

**G. Onboarding**
47. ★ A new player finishes the first puzzle in under 60 s. The first five levels follow learn → develop → twist → mastery, with ≤1 new concept each. *Test:* `lintProgression` with concepts read from the solver trace, not declared, run over the first five levels plus the next three. A concept first used in level 4 can only be reused once within five levels. (PDT §7; GFX §7; GF2 §6)
48. Rules text is ≤120 words with a validated worked example. *Test:* word count; the example passes `check()`. (BIC QB3)
49. Visible lanes start at Relaxed, with ≥3 honest presets ranked by solver effort or playtest. *Test:* grade report per lane. (BIC QB9; PSY)
50. Hints are offered, never forced: after 90 s without progress, 3 errors in 60 s or 6 undos in 30 s; ≤1 offer per 2 min and ≤3 per puzzle; a purist toggle. *Test:* fake-clock fixture. (PSY Impl)
51. Continue comes first: a returning player lands on their saved puzzle, and finishing the daily shows "done for today". *Test:* reload fixture. (PSY Impl A)

**H. Remixability**
52. ★ Page order: `<title>` → `claude:search` → REMIX GUIDE (≤40 lines, ≤3,000 chars, 9 sections, ending with "Before you finish") → `var CONFIG` → ENGINE. *Test:* static check. (REMIX F2–F3)
53. ★ Every user-facing and aria string lives in `CONFIG.text`, the theme in `CONFIG.theme` (5 hex per mode plus radius and font), and the content in one array between `/*PUZZLES*/` markers, with ids matching `^[a-z0-9-]{1,30}$`. *Test:* static scan finds no user-facing literal in ENGINE. (REMIX F3; BIC QB28)
54. ★ `check()` covers every CONFIG path with "CONFIG.path: problem; fix" messages; `window.__qa.errors` and `.warnings` are empty on the shipped page. *Test:* QA read. (REMIX F5–F6)
55. ★ Fresh-Claude remix test: 10 standard requests; ≥8/10 pass with still-works = 2 after ≤1 repair, ≥6 first time. Variants run the smoke set (requests 1, 3, 4, 5, 10) and need ≥4/5. *Test:* logged run. (REMIX test protocol; CAL G8)
56. Content templates ship an in-page maker: play via a ≤120-char hash or a text code, "Copy for Claude", and "Save into this page" for owners only. *Test:* maker fixture per tier. (REMIX F7–F9; USE)
57. ★ Visitor-made content is labelled "Made by a visitor, not by @puzzle", rendered with `textContent`, blocklist-scanned and length-capped. *Test:* XSS and sanitizer fixtures. (USE `sanitizeGift`; REMIX)

**I. Performance**
58. ★ **Size budget (replaced after GF4).**
    - **Page:** ≤300 KiB raw (fail); warn above 256 KiB.
    - **Core block:** the `pz-core` block is byte-identical to the release's inline build, and the sha256 in its banner matches a recomputation. It is ≤160 KiB (warn above 150 KiB), and no module in it exceeds 60 KiB.
    - **Game part:** the page minus the core block, inlined `data:` assets included, is ≤140 KiB; warn above 100 KiB.
    - Gzip is recorded, not gated. QB4's wire ≤350 KB then holds automatically.

    *Test:* size step in the pipeline; the critic recomputes the banner hash. (GF4 R-1, §5; REMIX F4; QA §12; BIC QB4)
59. `data-ready="1"` within 1 s on desktop headless, plus one measured run on a real mid-range phone before the first public release. *Test:* QA timing plus a device log. (QA; §9 U5)
60. No long task >50 ms in response to input. Generation above 50 ms runs `offThread` or is precomputed. *Test:* long-task observer. (NLS §6; HPE)
61. Works offline after load: no request after the first frame. *Test:* emulator offline toggle. (BIC QB21)

**J. Metadata (title, `claude:search`, thumbnail, description)**
62. ★ `<title>` is 2–4 words in sentence case: the coined name only (a coined name counts as a proper noun, so "Lantern Beds" is fine). The generic subtitle appears in the page header and in `claude:search`. *Test:* static check. (CAP 1.9; LEG §2.4)
63. ★ `claude:search` comes right after `<title>`: 2–4 plain sentences, <600 chars, saying what it is, what you do and how it looks, with generic genre names. No third-party names, no private facts, updated on every edit. *Test:* static length check and name lint. (CAP 1.9; TYP B6; LEG §2.3)
64. ★ The start position is the thumbnail. The first frame, before any interaction and in both light and dark, shows the board, the title and a readable goal line, with no spinner, dialog, empty state or cookie-style overlay. Gift templates show a neutral poster, never the reveal. *Test:* screenshot at load in both themes, reviewed at 400 px wide. (digest-design poster rule; USE R41; Finding 2)
65. Visible puzzle ID or number plus date plus credit, and links and codes rebuild the same board after a release. Codes for generated layouts carry the solved layout itself, not only a seed, and the decoder validates it. *Test:* old-code fixture. (BIC QB5–QB7; GF1 R4)
66. ★ Share text is opt-in, spoiler-free, URL-free by default and uses the contrast glyph set. It includes title, number, lane, time and hints. *Test:* share fixture. (GFX; PSY; BIC QB26–QB27)
67. Provenance line: one honest sentence on how instances are made ("generated and solver-checked; daily boards reviewed by a person"). Lab items show their review date. *Test:* DOM check. (BIC QB23; CAL tier rule 3)
68. The profile/collection description is 1–2 sentences, consistent with `claude:search`, generic genre only, no AI-first framing. *Test:* review at publish; no length limit is known (§9 U12). (GRO; AIN; LEG)

---

## Lens and evidence map

Lens: **P** PLAYTESTER · **A** ART DIRECTOR · **S** STORY EDITOR (story strings only: 11, 16, 57, 62-64, 66 also apply
to story text) · **C** COMPLIANCE. Evidence: **auto** = `scripts/gather-evidence.mjs` decides it from a script or an
emulator step (still glance at the evidence line); **judge** = read code or look at screenshots and decide; **owed** = a
person or a tool this session lacks (say so, never mark PASS).

| # | ★ | Lens | Evidence | Where the evidence comes from |
|---|---|---|---|---|
| 1 | ★ | C | auto | check-page #1 |
| 2 | ★ | C | auto + judge | check-page #2/#3 (external refs, fetch); the network log is not captured: read the code |
| 3 | ★ | C | auto + judge | check-page forbidden APIs; read that audio/clipboard start inside click/keydown/pointerup |
| 4 | ★ | P | auto | win run as anon (`qa-steps-win.js`); OWED if the page lacks `__qa.answer()` and you wrote no win steps |
| 5 | ★ | C | auto + judge | emu ready ms; read that nothing awaits `claude.use()` before `PZ.config.ready` |
| 6 | | C | judge | check-page direct-storage warning; the save line on screen |
| 7 | ★ | C | judge | read every hash/route builder; max content length → hash length |
| 8 | | C | judge | page declares nothing (no `<meta name="claude:capabilities">` for gallery) |
| 9 | ★ | C | auto | check-page Math.random/Date in ENGINE; engine-test tripwire + twice-run selfTest |
| 10 | ★ | C | owed | trademark search log (an unattended run cannot search) |
| 11 | ★ | C | auto | name-lint (all surfaces), meta-check; read every REVIEW |
| 12 | ★ | A | judge | screenshots + distance test + "name that game" (premium-craft.md C33) |
| 13 | ★ | C | auto + judge | name-lint `/*! */` notices; read any vendored code's origin |
| 14 | | C | judge | word list / quote / font sources named in comments and Credits |
| 15 | | C | auto + judge | check-page Credits text; open Help and read it |
| 16 | | C | auto | name-lint claims/scarcity/email |
| 17 | ★ | C | auto + judge | engine-test selfTest; read that it covers EVERY stored level, tutorial and guide example |
| 18 | ★ | C | judge | selfTest two-sided tier rows, or read the grader |
| 19 | ★ | C | judge | selfTest timings; read for `offThread` + stored fallback |
| 20 | ★ | C | judge | `PZ.rng.daily.*` used, no `toISOString` (check-page); a selfTest year sweep if dailies |
| 21 | | P | judge | read win detection (rule check vs stored answer); play an alternative valid solution if the genre allows |
| 22 | | P | judge | read snapshot/restore; reload during play in the emulator if in doubt |
| 23 | ★ | C | auto | engine-test 9 fault fixtures; error box + "Copy for Claude" (qa-recipe fault step) |
| 24 | | P | judge | hint text from the critic steps; read that hints come from the solver trace |
| 25 | | C | judge | any par/target shown: read how it is computed |
| 26 | ★ | P | auto | critic steps keyboard row: one Tab stop, arrows move, value-first label |
| 27 | | C | auto | check-page live regions + critic steps count |
| 28 | ★ | P | judge | read input wiring: tap/keys for every drag; Mark mode or secondary without context menu |
| 29 | ★ | A | judge | greyscale screenshot: every state distinct; contrast mode in settings |
| 30 | ★ | A | auto | `__qa.warnings` has no `PZ.theme` audit line in light or dark; light ≠ dark backgrounds |
| 31 | | A | judge | reduced-motion run screenshots; read that win/ripple shrink to fades |
| 32 | | A | judge | forced-colours screenshot |
| 33 | ★ | C | auto + owed | axe at start (critic steps); mid-solve, solved and dialogs owed unless you add steps |
| 34 | | P | judge | defaults: timer relaxed and hideable, no countdown, counters hideable |
| 35 | ★ | A | auto | emu board-in-view at 360/390 in owner and anon frames |
| 36 | | A | auto | 320 px run; no horizontal scroll; viewport allows zoom (check-page) |
| 37 | ★ | A | auto | emu small targets (dense exceptions tagged) |
| 38 | ★ | P | judge | read pointer wiring (core `PZ.input` does it; custom boards must too); drag test owed for custom input |
| 39 | | C | auto | check-page editable count (letter games) |
| 40 | | P | auto | critic steps burst: 20 taps → 20 moves |
| 41 | ★ | P | judge | read that state changes before animation; durations ≤400 ms for frequent actions; feel while playing |
| 42 | | P | judge | win screenshots and code: settle → ripple → panel ~700 ms; Reveal path quiet |
| 43 | ★ | P | auto | critic steps undo row; read Restart is undoable and one drag is one step |
| 44 | | P | judge | settings defaults in code (sound 70%, haptics off, mute persists) |
| 45 | | P | judge | checking defaults; an error explained in a sentence |
| 46 | | C | auto | critic steps rafIdle = 0 |
| 47 | ★ | P | judge | play the first puzzle; read the first five levels' concepts |
| 48 | | P | judge | word-count the rules text |
| 49 | | P | judge | lanes in CONFIG and how they are ranked |
| 50 | | P | judge | read help-offer triggers and caps |
| 51 | | P | judge | read boot: saved puzzle first; finished daily shows "done for today" |
| 52 | ★ | C | auto | check-page order + guide |
| 53 | ★ | C | auto + judge | check-page markers/ids; read ENGINE/GAME for user-facing literals |
| 54 | ★ | C | auto | engine-test check + emu `__qa` lists |
| 55 | ★ | C | owed | `puzzle-artifact/scripts/remix-test.mjs` with fresh subagents (see SKILL.md) |
| 56 | | C | judge | content templates: maker present, hash ≤120, Copy for Claude |
| 57 | ★ | C | judge | read every place visitor text reaches the DOM (`textContent`, label, blocklist, cap) |
| 58 | ★ | C | auto | check-page sizes + core hash (the core-block sub-item fails for every page until the inline build ships) |
| 59 | | C | auto + owed | emu ready ms; real phone owed |
| 60 | | C | owed | long-task observer not wired |
| 61 | | C | owed | offline toggle not wired |
| 62 | ★ | A | auto | check-page + meta-check |
| 63 | ★ | A | auto + judge | check-page + meta-check; read it for private facts and accuracy |
| 64 | ★ | A | judge | matrix load screenshots, light + dark, judged at ~400 px |
| 65 | | A | judge | puzzle number/date/credit on screen; code import rebuilds |
| 66 | ★ | P | auto + judge | win run after Copy (no URL); read share builder for spoilers |
| 67 | | C | auto | meta-check provenance line |
| 68 | | C | judge | the description proposed in the report (meta-check suggests one) |
