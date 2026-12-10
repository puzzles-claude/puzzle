# Gap 4: an evidence-based page and core size budget

_Scope: why ★ check 58 ("page ≤150 KB raw") and DoD item 11 of both prototypes cannot pass with today's `pz-core`, what each build option really saves (subsets, comment stripping, minifying), how a page with the core inlined behaves (boot, error box, edit anchors, tokens a remixer reads), the platform's hard limits, and replacement thresholds · Researched 2026-12-10 · Confidence legend: **H** = measured here (and re-run where stated) or quoted from a tool description or primary platform text; **M** = derived from measurements plus stated assumptions; **L** = inference or proxy._

Code: `research/synthesis/gap-4/` (MIT; Node 22). Experiment IDs E1–E7 are listed in the log at the end. Every size below is from one snapshot of `core/src`, copied at 12:40:13Z (per-module sha256 in the log). The bundle is 179,709 B. Units follow API.md §4: **1 KiB = 1,024 B**.

## TL;DR

1. **Check 58 cannot pass with any build measured here.**
   - The seven modules total **179,709 B (175.5 KiB)** at the snapshot. The live tree was 180,458 B at 13:03Z.
   - The core grew from 164,384 B (SYNTHESIS §4.3 C3) to 179,709 B the same day, **+9.3%**.
   - The prototypes' game code alone (everything except core) is estimated at **93–97 KiB**, built up from measured kit sizes.
   - The smallest core build measured, the terser-minified Lantern Beds subset, is **94.2 KiB**. Even with it, Lantern Beds would be about 191 KiB, which is over 150 KB.
   - **H** for sizes, **M** for the game-part estimate (E1, E2, E3).
2. **Per-game subsets save little, and per-module `--only` saves nothing.**
   - A function-level reachability analysis (eslint-scope references plus cross-module `PZ.x.y` calls, run to a fixpoint) gives:

     | Subset | Size | Saving |
     |---|---|---|
     | §4.1 minimum | 161.9 KiB | −7.7% |
     | Lantern Beds | 169.3 KiB | −3.5% |
     | Crossing Notes | 166.3 KiB | −5.2% |

   - Both prototypes need all seven modules.
   - Two units, `shell.init` (21,363 B) and `input.grid` (17,103 B), are 21% of the core. Every grid game needs both.
   - **H** (E2)
3. **Comments are 17% of the core, so C3's "move comments to API.md" plan reaches 145.4 KiB, still 2.2× the 66 KB hard limit.**
   - Stripping all comments removes 30,784 B. Keeping the seven module headers (9,510 B) and stripping the rest removes 21,267 B.
   - Gzip: 60.8 KiB raw, 47.3 KiB once comments are stripped. **H** (E1)
4. **Readability costs 77 KiB of bytes, but only 26–35% of the tokens a reader pays for.**
   - terser 5.51.4 gives 98.3 KiB (−44%). Gzip goes from 60.8 to 38.3 KiB.
   - Token proxies fall less than bytes:

     | Proxy | Readable | Minified | Change |
     |---|---|---|---|
     | Legacy Claude tokenizer | 58.9k | 43.8k | −26% |
     | o200k | 55.3k | 36.0k | −35% |

     The brief's chars/4 rule claims −44%.
   - Behaviour is identical: every core node test that passes on the source passes minified. Only the 8 tests that read source text (header and ENGINE line) fail.
   - Boot time does not improve measurably.
   - **Even minified, the core is 98 KiB, over both the 66 KB limit and the 64 KiB `edit_version` cap.** **H** (E3, E6)
5. **Recommended inline build: keep each module's header and strip in-body comments.**
   - Size: **158,442 B (154.7 KiB)**, 51.0 KiB gzip.
   - It passes **every one of the 256 tests** that pass on the source (the 5 shell failures happen on the source too).
   - It saves 21.3 KB and about 5.2k tokens (−9%) per read, with no API decisions.
   - **H** (E3)
6. **Inlining the core does not hurt boot or the error box.**
   - The "fat" page (remix-mini + full core after CONFIG between banners) is 208,477 B and 2,895 lines; the core is 86% of it.
   - In the emulator (owner, 360 px, 10 loads per cell, two runs), against the bare template (difference in medians):

     | CPU | Measure | Full core | All three fat variants |
     |---|---|---|---|
     | 1× | `domInteractive` | +3.0–3.3 ms | +2.7–4.5 ms |
     | 1× | `__qa.ready` | +1.1–1.4 ms | +0.8–3.2 ms |
     | 4× | `domInteractive` | +25–28 ms | +25–29 ms |
     | 4× | `__qa.ready` | +4.9–10.3 ms | +3.6–13.8 ms |

   - The error box text was **identical** for owner and anon in both fault fixtures, including "line 100" for a missing comma.
   - All 7 modules still load when CONFIG fails to parse.
   - **H** (emulator; E6)
7. **Edit anchors stay unique if remixers anchor on whole lines.**
   - 319 candidate anchors are unique in the template; 312 stay unique in the fat page. That includes every guide line, `<title>`, `claude:search`, every `key: value` and every CONFIG string value.
   - All **59 diff hunks (191 lines) of the three recorded remixes** stay unique in every fat variant.
   - What breaks: bare keys (`title:` ×4, `hint:` ×4, `theme:` ×3, `light:` ×5, `dark:` ×5), and one ENGINE line, `return false;` (×24).
   - terser's default double quotes add a `"Hint"` collision; `quote_style: 3` avoids it.
   - **H** (E5)
8. **What a remixer's Claude reads.** Each cell gives chars/4, then the legacy-Claude proxy, then the o200k proxy:

   | Page | chars/4 | Legacy Claude | o200k |
   |---|---|---|---|
   | Template | 7.1k | 9.6k | 8.8k |
   | Fat page, full core | 52.1k | 68.6k | 64.3k |
   | Fat page, inline build | 46.8k | 63.4k | 58.9k |
   | Prototypes (estimated, about 250 KiB) | about 64k | about 87k | — |

   - Both proxies count 23–32% more tokens than chars/4 on the core and the fat page, 28–40% more on ENGINE code, and 43–74% more on minified code.
   - No offline tokenizer exists for current Claude models, and `count_tokens` needs a key this run does not have.
   - **M** for relative numbers, **L** for absolute ones (E4)
9. **None of the platform's hard limits binds.**
   - A page can be 16 MiB.
   - `read_artifact` serves a page whole up to about 1 MiB; the fat page is 0.2 MiB.
   - `edit_version` allows ≤64 KiB of `old_text` per call and 1–64 edits, and each `old_text` must occur exactly once.
   - The screenshot is lost for "very large" pages, but no number is given.
   - What does bind is soft:
     - The platform says the next editor "usually reads all its HTML".
     - The platform's own design guide budgets about 450 lines for a game; the fat page has 2,895.
   - **H** (E7)
10. **REMIX F4's "core <48 KiB, so a whole-core swap fits one `edit_version`" cannot be met, and is the wrong goal.**
    - No build gets there: the smallest is 92.4 KiB minified.
    - The new core would still have to be written out as `new_text`, about 50k output tokens.
    - Every module, by contrast, fits one call: the largest is 38.6 KB raw, or 33.6 KiB in the inline build.
    - Recommendation: @puzzle upgrades its own pages by rebuilding them from the repo; replacing the core is not something a remix does. **H** for sizes, **[D]**
11. **Replacement thresholds [D].**
    - ★58: the page fails above **300 KiB** and warns above 256 KiB. 300 KiB is about 95–101k proxy tokens, at most half of the smallest current context window (200K).
    - The `pz-core` block must be the release's inline build (hash checked), fail above **160 KiB**, warn above 150 KiB. Each module fails above **60 KiB**.
    - The game part (page minus core) fails above **140 KiB** and warns above **100 KiB**.
    - The gzip thresholds are dropped.
    - API.md §4's 60/66 KB budget is replaced by the 150/160 KiB inline-build budget.
    - The prototypes are estimated at 248–252 KiB, which passes with the inline build. With the full readable core they would warn.
12. **Still unmeasured:**
    - the fresh-Claude remix pass rate on a 200 KB+ page (an A/B test is specified in §4);
    - real Claude token counts (one `count_tokens` call per page);
    - the page size at which the gallery screenshot is lost.

## 1. What each prototype calls (E2)

Sources: SYNTHESIS §4.1 ("Every game uses …"), §4.2 rows E1/E5 ("Needs from core"), §4.3 C2/C5/C7, §6.1/§6.2, and the API.md §2.4 wiring example. `PZ.shell.init` returns the `Shell` object, so its methods (`win`, `dialog`, `copy`, `settings`, `help`, `toast`) come with it. The full list is in `games.js`.

| Module | §4.1 minimum (+ §2.4 wiring) | Lantern Beds adds | Crossing Notes adds | Pulled in by cross-module calls |
|---|---|---|---|---|
| config | check, guard, ready, qa, load | — | — | — |
| rng | seed, daily, code, route, create | offThread (E1) | offThread (gap-1 TL;DR 7) | — |
| state | history, store, prefs, boot | cells (E1), streak (C5) | — | storage (from config) |
| theme | init, tokens, audit (C2) | — | — | color, reducedMotion (from feel) |
| input | announce, grid | pointer, cellLabel, keyIntent, moveCursor, lineSummary, cellsOnLine (E1 verbatim) | — | helpText (from shell) |
| feel | win, ripple, play, init, timer, formatTime | pop (lantern bloom) | pop (letter pop) | haptic (from shell) |
| shell | init, shareText | shareGrid (C7 glyphs) | — | — |

**Method.**
1. Each module's IIFE body is split into top-level statements ("units").
2. Edges come from eslint-scope's resolved references, so shadowed locals never count, plus `PZ.<mod>.<name>` member chains across modules.
3. Roots are the directive, the load-twice guard, and the export properties the game uses.
4. The closure is iterated over all seven modules until nothing changes.
5. The subset source drops unkept units and prunes the frozen export object.
6. Each subset was loaded in a bare `node:vm` context. **No used name was missing** in any subset.

A unit is kept whole if any part of it is used, so these sizes are upper bounds for a tree-shaker on today's API.

| Build (snapshot) | Raw B | Raw KiB | No comments KiB | gzip KiB | No-comment gzip KiB | terser KiB | terser gzip KiB |
|---|---|---|---|---|---|---|---|
| all seven modules | 179,709 | 175.5 | 145.4 | 60.8 | 47.3 | 98.3 | 38.3 |
| §4.1 minimum subset | 165,782 | 161.9 | 133.6 | 56.3 | 43.7 | 90.2 | 35.2 |
| **Lantern Beds subset** | 173,393 | 169.3 | 139.8 | 58.8 | 45.7 | 94.2 | 36.7 |
| **Crossing Notes subset** | 170,297 | 166.3 | 137.1 | 57.8 | 44.8 | 92.4 | 36.0 |

**What the subsets drop.**
- Lantern Beds drops 18 units (5,560 B of statements): `rng.link`, `state.exportCode`/`importCode`, `theme.subscribe`, `feel.shake`/`flip`/`pulse`/`motion`, `config.empty` and small helpers.
- Crossing Notes also drops `state.streak` and `state.cells`.
- The §4.1 minimum also drops `rng.offThread`, at 2,685 B the largest optional unit.
- Shell keeps 31 of 31 units in every subset. Input keeps 35 of 36.

**Where the bytes are.**

| Unit | Bytes |
|---|---|
| `shell.init` | 21,363 |
| `input.grid` | 17,103 |
| `state.store` | 8,702 |
| shell CSS | 5,399 |
| `input.pointer` | 4,571 |
| `state.history` | 4,122 |
| `config.check` | 3,823 |
| `feel.play` | 3,375 |
| input CSS | 3,210 |

The first two are monoliths behind one API call each. Shrinking them means removing settings, dialogs, overlay mode, path drag and similar features. That is the "budget decision, not done here" that every module note in API.md §3 already records.

**Consequences.**
- C3's `--only` builds are pointless for games: every game ships all seven modules.
- A function-level subset saves 3.5–7.7%, and costs one core variant per game. That would defeat the banner hash as a release identifier.
- **Ship one identical core build in every template.**

## 2. Comments, minifying, and what readability costs (E1, E3)

| Module | Raw B | No comments KiB | Inline build (header kept) B | gzip KiB | terser KiB | Header B |
|---|---|---|---|---|---|---|
| config | 16,332 | 13.1 | 14,759 | 6.4 | 9.0 | 1,357 |
| rng | 15,720 | 12.1 | 13,229 | 6.3 | 7.9 | 797 |
| state | 28,912 | 23.2 | 25,195 | 9.8 | 14.7 | 1,405 |
| theme | 19,853 | 15.3 | 16,900 | 8.2 | 10.5 | 1,233 |
| input | 38,648 | 31.4 | 33,951 | 13.4 | 21.1 | 1,786 |
| feel | 22,945 | 18.4 | 20,022 | 8.7 | 12.0 | 1,203 |
| shell | 37,293 | 31.9 | 34,386 | 13.0 | 23.1 | 1,729 |
| **all** | **179,709** | **145.4** | **158,442** | **60.8** | **98.3** | **9,510** |

**What readability costs.** Readable is 175.5 KiB; terser output (compress with 2 passes, mangle) is 98.3 KiB. The 77.2 KiB difference splits like this:

| Part | Size |
|---|---|
| Comments | 30.1 KiB |
| Whitespace, long names and statement layout | 47.1 KiB |
| Gzip difference | 22.5 KiB |

- esbuild 0.25.12 lands within 2% of terser, at 99.9 KiB.
- The code is already dense (one-line helpers, short locals), so minifying gains far less than on typical source.

**Behaviour after the build step.** Core's own node tests were run on three builds (`verify-min.js`; tests copied from `core/test` at 12:58Z):

| Build | Pass / fail |
|---|---|
| Source | 256 / 5 |
| Inline build (headers kept) | 256 / 5 |
| terser | 248 / 13 |

- The 5 source failures are shell "review:" tests written after the snapshot. They fail identically in every build.
- The 8 extra terser failures are all source-text checks: "header has the ENGINE line", "IIFE shape".
- The exported API (keys of every `PZ.<id>`) is identical across readable, stripped, inline and minified builds.

**Minified code has two side effects:**
- terser prints one **100,671-character line**. Its per-line mode (`semicolons:false, max_line_len:160`) still leaves a 5,173-character line. Line-oriented reads (`read_artifact` offset/limit counts lines) cannot split it. **L** as a risk.
- terser's default quote style turns `'Hint'` into `"Hint"`, which then collides with the CONFIG value `hint: "Hint"`. `format.quote_style: 1` or `3` removes the collision for +23–52 B.

**Conclusion.** API.md §4's premise ("readable code matters more … than 25 KB") was priced at 25 KB. The measured price is 77 KiB of bytes but only 15–19k tokens per read. In the emulator boot test (E6) it bought no boot time. Stripping in-body comments from the inlined copy is free: 21.3 KB, no behaviour risk, and headers stay as the API index. Keep minifying as a measured lever for later (§5, R-7).

## 3. A "fat" page in the emulator (E5, E6)

**What was built.** `fatpage.js` inserts `<script id="pz-core">` right after the CONFIG `</script>` of `probes/remix-mini/index.html` (v1.1, 28,349 B, 306 lines). Inside the script:
- an opening banner line;
- the core;
- a closing banner line (§5, R-6).

The build refuses any core that contains `</script` or `<!--`. Today's core contains neither; `<script>` appears only in an rng comment and in a string.

| Page | Raw B | Lines | gzip KiB | Core share | Core lines | chars/4 | Legacy Claude | o200k |
|---|---|---|---|---|---|---|---|---|
| template (base) | 28,349 | 306 | 10.7 | 0 | — | 7,087 | 9,620 | 8,811 |
| fat, full readable core | 208,477 | 2,895 | 71.2 | 86.4% | 138–2,727 | 52,105 | 68,606 | 64,287 |
| fat, inline build (headers kept) | 187,208 | 2,766 | 61.6 | 84.8% | 138–2,598 | 46,793 | 63,398 | 58,921 |
| fat, API index + terser | 139,002 | 420 | 52.7 | 79.6% | 138–270 | 34,738 | 56,507 | 47,598 |
| fat, Lantern Beds subset | 202,172 | 2,806 | 69.3 | 85.9% | — | 50,529 | 66,570 | 62,376 |

### 3.1 Boot and error box

**Setup.** Emulator `4eeb1880802e`, owner, 360×640, light theme, ports 5931/5932.
- The CPU throttle was set on the artifact frame's own CDP session, and the frame then reloaded itself, so the whole document ran throttled.
- Timings were read inside the frame with `performance.now()`:
  - `domInteractive`: all inline scripts parsed and run;
  - `readyAt`: the first rAF poll that sees `__qa.ready === true`.
- 10 samples per cell: 2 rounds × 5, with the variant order reversed in round 2.
- "Median" is the lower median, the 5th of the 10 sorted samples, as the harness prints it. Run 2 samples are in `results/emu-boot.json`. Run 1 figures are from the harness printout; its raw file was overwritten by run 2.

Medians, in ms, are shown as "run 1 / run 2" (run 2 used the final banner text):

| Variant | 1× `domInteractive` | 1× `readyAt` | 4× `domInteractive` | 4× `readyAt` | 4× FCP |
|---|---|---|---|---|---|
| base | 21.3 / 22.6 | 124.2 / 124.5 | 76.8 / 80.2 | 139.8 / 133.9 | 100 / 88 |
| fat, full | 24.6 / 25.6 | 125.3 / 125.9 | 104.8 / 105.4 | 144.7 / 144.2 | 116 / 128 |
| fat, inline build | 24.4 / 25.6 | 127.4 / 125.3 | 104.0 / 108.7 | 153.6 / 146.5 | 128 / 128 |
| fat, minified | 25.8 / 25.3 | 126.3 / 127.0 | 102.6 / 109.3 | 143.4 / 143.4 | 120 / 112 |

**Reading the timings.**
- Parsing and running 180 KB of core costs about 3 ms at 1× and 25–28 ms at 4×.
- The mini's own `ready` path, about 100 ms after `domInteractive`, hides most of that cost.
- Minified and readable builds cannot be told apart. In each run, the three fat variants' medians lie within 4 ms of each other for `domInteractive` and within 11 ms for `readyAt`, with no consistent order. Their 4× `readyAt` p90s range from 157 to 191 ms.
- Check 59 (ready within 1 s on desktop) is unaffected. Real phones are still §9 U5.
- The emulator serves the frame document uncompressed: `transferSize` ≈ `decodedBodySize`. It also injects about 42.5 KB of runtime (base page decoded 70,909 B against 28,349 B on disk). The frame document is therefore always larger than the page, and production compression is unknown.

**Error box.** Two fixtures were used, a missing comma in `text.sub`, and three field errors (`size: 15`, `accent: "orange"`, duplicate id).
- Base and fat pages, owner and anon: in all 8 runs, `qa.state = "error"` and the box was visible.
- **The box text was byte-identical between base and fat in all four pairs.** In particular, "CONFIG could not be read. line 100: Uncaught SyntaxError: Unexpected identifier 'found' …" keeps its line number, because the core sits *after* CONFIG.
- The fat page still loaded all 7 modules while CONFIG failed to parse. Each `<script>` element fails alone.
- Screenshots: `fat-full-comma-owner.png` shows the box at 360 px, identical to the base page.

### 3.2 Edit anchors

`edit_version` refuses an `old_text` that does not occur exactly once at the moment it is applied [S2]. `fatpage.js` collected 347 candidate anchors from the template:
- every guide line;
- every CONFIG line;
- every bare key (`key:`);
- every `key: value`;
- every CONFIG string value;
- every ENGINE line of 12 or more characters;
- markers such as `<title>…</title>`, the `claude:search` meta, `var CONFIG = {` and `Before you finish:`.

319 of them were unique in the template.

| Anchor kind (unique in base) | fat, full | fat, inline build | fat, minified |
|---|---|---|---|
| guide lines (29) | 29 stay unique | 29 | 29 |
| CONFIG lines (38) | 37 (`text: {` ×2) | 38 | 38 |
| `key: value` (29) | 29 | 29 | 29 |
| CONFIG string values (51) | 51 | 51 | 50 (`"Hint"` ×2) |
| bare keys (25) | 20 (`title:` ×4, `hint:` ×4, `theme:` ×3, `light:` ×5, `dark:` ×5) | 20 | 18 (also `win:`, `cellLabel:`) |
| ENGINE lines (144) | 143 (`return false;` ×24) | 143 | 144 |
| title, meta, `var CONFIG = {` | unique | unique | unique |
| banner lines `== CORE pz-core`, `== END CORE` | 1 and 1 | 1 and 1 | 1 and 1 |

**Real remixes.** `remix-anchors.js` replays the three recorded remixes (`r1-space`, `r2-spanish`, `r3-timer`). It takes each diff hunk's old lines as the smallest `old_text` such a remix could send:
- **59 of 59 hunks** and **all 191 old lines** (distinct within each remix: 59, 75, 57) are unique in the template. They stay unique in all three fat variants and in the Lantern Beds subset page.

The string `window.__qa` goes from 4 occurrences in the template to 6–7 in the fat pages. `REMIX GUIDE` stays at 2. Both are search terms, not edit anchors.

## 4. Tokens a remixer must read (E4)

No offline tokenizer exists for current Claude models. The claude-api reference says to use `count_tokens`, and that OpenAI's tokenizer "undercounts Claude tokens by ~15-20% on typical text … and by much more on code" [S12]. This run has no API key, so three estimates are given:
- the brief's chars/4;
- the legacy `@anthropic-ai/tokenizer` 0.0.4 (a Claude-2-era tokenizer);
- OpenAI `o200k_base` via js-tiktoken 1.0.21.

| Text | Chars | chars/token (legacy / o200k) | chars/4 | Legacy | o200k |
|---|---|---|---|---|---|
| REMIX GUIDE (template lines 8–38) | 2,462 | 3.81 / 3.93 | 616 | 647 | 626 |
| CONFIG (lines 93–137) | 2,422 | 3.33 / 3.35 | 606 | 727 | 722 |
| ENGINE (lines 138–304) | 18,371 | 2.87 / 3.12 | 4,593 | 6,410 | 5,888 |
| core, readable | 179,653 | 3.05 / 3.25 | 44,913 | 58,852 | 55,349 |
| core, inline build | 158,404 | 2.95 / 3.17 | 39,601 | 53,640 | 49,979 |
| core, terser | 100,641 | 2.30 / 2.80 | 25,160 | 43,777 | 35,971 |
| core API index (headers only) | 9,497 | 3.21 / 3.55 | 2,374 | 2,959 | 2,676 |
| core as base64 of gzip | 82,968 | 1.42 / 1.47 | 20,742 | 58,451 | 56,580 |

**Reading the token table.**
- **chars/4 under-counts code.** Both proxies count:
  - 23–32% more tokens than chars/4 on the readable core and the fat pages;
  - 28–40% more on ENGINE;
  - 43–74% more on minified code;
  - 173–182% more on base64.

  Prose in the guide is close: 2–5%. Do not set budgets in chars/4.
- Base64 storage of a compressed core costs as many tokens as the readable core, and is opaque. Reject it.
- The inline build saves about 5.2k legacy tokens per read.
- Minifying saves about another 10k, but loses readability and runs into the single-line issue (§2).

**Per-read cost.**
- The template costs about 9.6k tokens per read; the fat page with the inline build about 63k. Inlining the core multiplies a remix read by about **6.6×** (legacy proxy).
- For the prototypes (§5), the estimate is about 87–88k legacy-proxy tokens per full read.
- If the real tokenizer is 15–20% above o200k as [S12] states, a fat page is about 68–71k real tokens and a prototype 90–95k. **L**
- Context windows of current Claude models are 200K (Haiku 4.5) to 1M (all others) [S12]. One prototype read is about 45% of the smallest window. A second full read, for example after a version conflict, would exceed 85% of it.

## 5. Platform limits (E7) and the budget they imply

| Limit | Value | Source | Fat page today |
|---|---|---|---|
| Page size | ≤16 MiB ("Content is capped at 16 MiB") | pages guide; `publish_version` [S1][S4] | 0.20 MiB |
| `read_artifact` | served whole up to ~1 MiB; otherwise in parts by line `offset`/`limit` | tool description [S3] | 20% of that |
| `edit_version` | 1–64 edits a call; "All old_text of one call together: at most 64 KiB"; each `old_text` "must occur exactly once in the document as it stands when that edit is applied" | tool description [S2] | each module ≤ 33.6 KiB in the inline build; the whole core 154.7 KiB |
| Gallery screenshot | none for "a page that uses the database or has very large or very many files" | pages guide [S1] | threshold not stated |
| Data inline vs file | "put any dataset over about 100 KB beside the page … since whoever changes the page next usually reads all its HTML" | pages guide [S1] | — |
| Platform's own length for a Claude-written game | "about 240 to 320 lines … up to 450 for a website, game, form or mock-up" | pages guide, design section [S1] | 2,895 lines (template 306) |
| `artifact.publish` (Save into this page) | `too_large` exists, size not stated | capabilities-and-rules §2 [S5] | — |
| Multi-file (core as `pz-core.js`) | anon viewers' pages did not start in 3 of 3 variants | REMIX F4 [S6] | inline is the only option |

**The binding cost is reading, not a hard cap.** Hence the budget [D]:

- **Whole page: fail above 300 KiB (307,200 B), warn above 256 KiB.**
  - 300 KiB is about 101k legacy-proxy or 95k o200k tokens, at the densities measured on the fat page (3.04 and 3.24 chars/token).
  - That is at most half of a 200K window per read.
  - 256 KiB is about 86k / 81k tokens.
- **Core block: fail above 160 KiB, warn above 150 KiB, measured on the inline build that is pasted.**
  - Today it is 154.7 KiB (158,820 B with banners and the `<script>` tags).
  - So it warns, and 160 KiB leaves 3.4% headroom against a core that grew 9.3% in one day.
  - The "cut first" lists in API.md §3 add up to about 9.5 KB: config `near` 0.75 (measured), rng 0.7, state 2.5, theme <0.5, input 1.5, feel 1.1, shell 2.5. Landing them reaches about 145 KiB with **no API decision**, which clears the warning.
- **Each module: fail above 60 KiB in the inline build.** Then any one module can be replaced in one `edit_version` call (64 KiB of `old_text`) with room for banner context. Today's largest is shell at 33.6 KiB.
- **Game part (page minus core block): fail above 140 KiB (300 − 160), warn above 100 KiB.**
  - 100 KiB is the platform's "about 100 KB" line for what the next editor has to read as data.
  - It also matches the prototype estimates below.

**Prototype estimates.** Measured kits plus stated assumptions; **M**/**L**:

| Part | Lantern Beds B | Crossing Notes B | Basis |
|---|---|---|---|
| Template chrome (head, guide, style, markup, boot catcher) | 7,554 | 7,554 | measured on remix-mini (28,349 − CONFIG 2,423 − ENGINE 18,372) |
| CONFIG and content | ~4,000 + DAILY 22,350 | ~11,000 | §6.1 "150 days come to about 22 KB" (149 chars × 150); CN: 13 weeks ≈ 130 entries × ~60 B, plus text (estimate) |
| Engine kit | 34,377 + 12,308 | 39,015 + 12,736 + ~3,500 | `lantern-kit.js` + `starbattle.js` (gap-2 says load starbattle first); `crossing-layout.js` + USE code + blocklist (blocklist size **L**) |
| ENGINE wiring and UI | ~18,372 | ~18,372 + ~3,000 | the mini's ENGINE as proxy; the CN on-screen keyboard (**L**) |
| **Game part** | **≈ 98,961 (96.6 KiB)** | **≈ 95,177 (92.9 KiB)** | under the 100 KiB warning |
| + core block, inline build | 158,820 | 158,820 | measured |
| **Page** | **≈ 251.9 KiB** | **≈ 247.9 KiB** | under the 256 KiB warning; about 88k / 87k legacy-proxy tokens |
| Page with the full readable core instead | ≈ 272.6 KiB | ≈ 268.7 KiB | warns |
| Page with the smallest core measured (terser subset) | ≈ 191 KiB | ≈ 186 KiB | still over the old 150 KB |

## 6. Implications for @puzzle: recommendations, and what each one changes

**R-1. SYNTHESIS §7 check 58 (★), replace the line with:**

> 58. ★ **Size budget.**
> - **Page** ≤ 300 KiB raw (fail), warn above 256 KiB.
> - **The `pz-core` block** is byte-identical to the release's inline build: the sha256 in its banner matches a recomputation. It is ≤ 160 KiB (warn above 150 KiB), and no module in it exceeds 60 KiB.
> - **Game part** (page minus the core block, inlined `data:` assets included) ≤ 140 KiB, warn above 100 KiB.
> - Gzip is recorded, not gated. QB4's wire ≤350 KB holds automatically.
>
> *Test:* size step in the pipeline; critic recomputes the banner hash. (gap-4 §5; REMIX F4; QA §12; BIC QB4)

The "fail above 150 KB gzip" clause is removed, because gzip is always smaller than raw. The separate "inlined `data:` ≤256 KB" is removed too: `data:` assets now count in the game part.

**R-2. §6.1 and §6.2 Definition of done, item 11, becomes:** "Page passes check 58 (page ≤300 KiB, core block = release inline build ≤160 KiB, game part ≤140 KiB); G0 name search logged." Both prototypes are estimated to pass (§5).

**R-3. §4.3 C3, rewritten:** "**Size.** Inline one identical core build in every page: module headers kept, in-body comments stripped (154.7 KiB at 2026-12-10; source 175.5 KiB). Land the API.md §3 'cut first' items to get under the 150 KiB warning. Do not build per game: subsets save 3.5–7.7% (gap-4 §1) and would break the banner hash as a release id. Minifying is not used. It saves 44% of bytes but only 26–35% of tokens, and puts the whole core on one line (gap-4 §2)."

**R-4. §4.1 "Page" bullet.** Keep the order. CONFIG before core keeps error line numbers and puts guide and CONFIG in the first ~140 lines. Name the build: "inlined `pz-core` **inline build** between the R-6 banners".

**R-5. §8 R4, new numbers.**
- "Core size: 154.7 KiB inline build, about 54k tokens per remix read."
- Mitigation: R-3 plus the 160 KiB fail.
- Trigger: inline build above 150 KiB → land the cut-first items. Fat-page A/B below 8/10 → switch to the minified inline build (R-7) and re-test.

**R-6. Banner and REMIX GUIDE convention.** Measured in E5/E6; both banner lines were unique in every variant.

```html
<script id="pz-core">
/* == CORE pz-core 0.1.0 inline sha256:9a740b1a57b9 154.7 KiB == Shared @puzzle code, identical in every template. Never edit it and skip it when reading: a remix changes only the guide and CONFIG above it, or ENGINE below END CORE. To upgrade, replace this whole block, from this line to END CORE, with a newer pz-core build. */
…inline build…
/* == END CORE pz-core 0.1.0 sha256:9a740b1a57b9 == */
</script>
```

- The sha256 is taken over the body between the two banner lines, UTF-8, first 12 hex digits.
- "Do not read" cannot be obeyed: `read_artifact` returns the whole page. "Skip it when reading" is the honest instruction.
- Add two lines to every REMIX GUIDE. That puts the template's guide at 33 lines and about 2,720 characters, inside check 52's 40 lines / 3,000:
  - `Shared code: everything between "== CORE" and "== END CORE" is pz-core, the same in every @puzzle template. Never edit it; skip it when reading.`
  - `Edits: use a whole CONFIG line as old_text. A bare key such as title: also appears inside the core.`

**R-7. Minify only on evidence.** If the R-9 A/B shows the inline build hurts remixes, the fallback is a block made of:
- the module headers as an API index (9,516 B);
- terser with `format.quote_style: 3` and `max_line_len` wrapping (98.6 KiB).

That costs about 107 KiB and 47k legacy tokens. Its effect on remix pass rates is untested.

**R-8. API.md §4 and §0, and core/README.md ("about 60 KB").**
- Replace the 60 KB target / 66 KB hard limit and the per-module 4/6/12/7/14/6/11 KB budgets, which today are 2.1–3.9× over. Use:
  - inline build total: warn above 150 KiB, fail above 160 KiB;
  - each module: fail above 60 KiB.
- Replace "Minification is not used: readable code matters more … than 25 KB" with the measured price (77 KiB of bytes, 26–35% of tokens).
- **`core/build.js`, which does not exist yet**, should:
  1. write `dist/pz-core.js` (source concatenation) and `dist/pz-core.inline.js` (`stripKeepHeaders` in `gap-4/lib.js` is a reference implementation);
  2. compute the banner hash;
  3. refuse `</script` and `<!--` (case-insensitive) in the inline build;
  4. run the size gates above;
  5. check that the exported key sets are identical between the two outputs (as `measure.js` does);
  6. drop `--only` for games and keep it only for engine-only test pages.

**R-9. REMIX F4 build checks #6 and #7 (platform/remix-architecture.md, for its owner).**
- #6 "core under 48 KiB" becomes "each module of the inline build ≤60 KiB".
- #7 "page under 150 KB" becomes check 58 (R-1).
- Add one sentence: whole-core upgrades of a copy are not a remix. @puzzle updates its own pages by rebuilding from the repo and publishing the whole file.

**R-10. QA §12** (engineering/qa-automation.md, for its owner): its proposed tiers ("≤150 KB gzip fail, warn above 60 KB gzip") become the R-1 raw tiers. Gzip is recorded, not gated.

## 7. Open questions and the tests that answer them

1. **Do remixes succeed as often on a 200 KB+ page?** This is the decisive unknown; nothing here measures model behaviour.
   - Test: the REMIX 10-request protocol (check 55) on `pages/base` against `pages/fat-headers-kept`. Regenerate both with `measure.js` + `fatpage.js`.
   - Fresh Claude sessions, the same 10 requests, scored with the REMIX rubric. Record tokens read per request.
   - Pass: the fat page scores ≥8/10 and within 1 of base. Otherwise apply R-7 and re-run.
   - Needs a fresh Claude and a person (REMIX H3).
2. **Real token counts.** One `count_tokens` call per page: base, fat-full, fat-headers-kept, fat-min, `claude-opus-5-5`. Needs a key (`ant auth login` or `ANTHROPIC_API_KEY`). This calibrates the chars-per-token figures behind the 300 KiB / 256 KiB lines.
3. **At what size does the gallery lose its screenshot?** Publish private test copies at about 200 KB and about 1 MB and look at the gallery card. Owner task; publishing is off-limits in this run.
4. **Does `artifact.publish` ("Save into this page") accept a 250 KiB page?** `too_large` has no stated size. Test it on the owner's private copy of a fat page.
5. **Real phones.** The +25–28 ms at 4× CPU is a desktop emulation (§9 U5).
6. **Live drift.** The core was 180,458 B at 13:03Z (+749 B over the snapshot, in input and shell). Re-run `measure.js` on `core/src` after each review round.

## Sources

- [S1] claude-artifacts `guide` topic "pages", read through the tool 2026-12-10. Supports: 16 MiB page; "dataset over about 100 KB … whoever changes the page next usually reads all its HTML"; screenshot rule for "very large or very many files"; "about 240 to 320 lines … up to 450 for a … game". Read: full.
- [S2] `edit_version` tool description (this session's tool schema). Supports: `old_text` "must occur exactly once in the document as it stands when that edit is applied"; "All old_text of one call together: at most 64 KiB"; 1–64 edits. Read: full.
- [S3] `read_artifact` tool description. Supports: "A document over ~1 MiB is not served whole: read it in parts with offset and limit, which count lines." Read: full.
- [S4] `publish_version` tool description. Supports: "Content is capped at 16 MiB." Read: full.
- [S5] research/platform/capabilities-and-rules.md §1.6 (limits table) and the `artifact` capability section (`too_large` unstated). Read: the sections.
- [S6] research/platform/remix-architecture.md TL;DR, F4 (multi-file start failure; build checks #6 "<48 KiB", #7 "<150 KB"), F5. Read: full sections.
- [S7] core/API.md §0, §2.1–2.4, §3.1–3.7 size notes and "cut first" lists, §4. Read: the sections.
- [S8] research/SYNTHESIS.md §4.1–4.3, §6.1, §6.2, §7 (check 58), §8 R4. Read: full sections.
- [S9] research/engineering/qa-automation.md §12 (origin of the 60/150 KB gzip tiers). Read: the section.
- [S10] research/product/best-in-class-web-puzzles.md QB4 (wire ≤350 KB). Read: the row.
- [S11] research/platform/emulator-qa.md §1–3 (harness, rules, ports). Read: the sections.
- [S12] claude-api skill bundled with Claude Code 2.1.341 (model table cached 2026-11-03; `shared/token-counting.md`). Supports: context windows 200K (Haiku 4.5) and 1M (others); use `count_tokens`; tiktoken "undercounts Claude tokens by ~15-20% on typical text, and by much more on code". Read: the sections.
- [S13] `@anthropic-ai/tokenizer` 0.0.4 (npm; README "Claude tokenizer", beta, pre-Claude-3 vocabulary) and `js-tiktoken` 1.0.21 `o200k_base`. Used only as relative proxies.
- [S14] terser 5.51.4, esbuild 0.25.12, acorn 8.18.0, eslint-scope 9.1.2 (npm).
- [S15] research/synthesis/gap-1/crossing-layout.js, gap-2/lantern-kit.js (header: "Browser: load starbattle.js first"), research/algorithms/shading-region/starbattle.js, research/product/use-cases-workplace-education-gifts.code.js. Used for game-part sizes.

## Experiment log

All runs were on 2026-12-10, Node 22.23.5. Tools were installed in a scratch folder: `npm i terser@5.51.4 esbuild@0.25.12 @anthropic-ai/tokenizer@0.0.4 js-tiktoken@1.0.21`, with `TOOLS` pointing there. acorn and eslint-scope come from `/opt/node-tools`.

**Core snapshot.** 12:40:13Z, sha256 prefixes:

| Module | sha256 prefix |
|---|---|
| config | `a191bcbb4e87e080` |
| rng | `86d851ad53cd10d4` |
| state | `f897066420e839e4` |
| theme | `0887176948e40889` |
| input | `976d098e118fc4c8` |
| feel | `9acbbddc87229359` |
| shell | `d81aae052faf6e72` |

**Experiments.**
- **E1 sizes.** `OUT=<scratch>/out node measure.js <snapshot>`. Writes `results/sizes.json` and `results/measure.log`. Raw, comment-stripped (acorn comment ranges, `/*!` kept), gzip level 9, brotli q11, terser (compress with 2 passes, mangle), esbuild `--minify`. A `node:vm` load check confirmed identical exported keys for stripped, inline and minified builds.
- **E2 subsets.** `subset.js` + `games.js`, run inside `measure.js`. Unit sizes and dropped units are in `sizes.json` (`games.*.droppedUnits`).
- **E3 tests on builds.** `node verify-min.js <snapshot> <scratch>/mintest`. Writes `results/verify-min.json` and `.log`. Tests were copied from `core/test` at 12:58Z; `research/` and `probes/` are symlinked.
- **E4 tokens.** `lib.js tokens()` for every row. The part densities were computed in an inline Node call over the same files: guide, CONFIG and ENGINE slices of the template; `core.*` outputs; base64 of the gzip of `core.full.js`.
- **E5 fat pages and anchors.** `node fatpage.js <scratch>/out` writes `pages/<variant>/index.html`, `results/anchors.json` and `fatpage.log`. `node remix-anchors.js <scratch>/out` writes `results/remix-anchors.json` and `.log`. The inline build body hash is `9a740b1a57b9`.
- **E6 emulator.** `emu-boot.heredoc.js`, pasted into a heredoc per emulator-qa §3.1. Shell `faf5880affd755240d36d803a9680aae89fdb254`, runtime `runtime-checked-8c27e07157be02c7`, ports 5931/5932.
  - Run 1: 12:51:14–12:52:24Z, first banner wording.
  - Run 2: final banner, 13:0xZ.
  - `results/emu-boot.json` holds run 2. Run 1 medians are the first figures in §3.1.
  - Screenshots are in `<scratch>/emu/*.png`.
  - No publish, edit or share tool was called; only my own serve processes were started and stopped.
- **E7 limits.** Read from the claude-artifacts `guide` (topic pages) and this session's tool descriptions; cross-checked with capabilities-and-rules §1.6.

**Reproduce.**
1. `measure.js` (sizes and core builds)
2. `fatpage.js` (pages and anchors)
3. `remix-anchors.js`
4. `verify-min.js`
5. the E6 heredoc

Generated pages go to `$OUT` (default `gap-4/out/`, git-ignored).
