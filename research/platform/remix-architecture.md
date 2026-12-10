# Remixable template architecture for @puzzle

_Scope: how each @puzzle template teaches any Claude, and any person, to customise a "Make your own" copy safely · Researched 2026-12-10 · Confidence legend H/M/L_

Confidence: **H** = observed here or quoted from a primary source. **M** = evidence agrees, with a known gap. **L** = inference.

Every finding carries one of three labels:
- **[emulator]**: observed in the local artifact emulator.
- **[docs]**: from the platform docs, the research files that quote them, or a cited standard.
- **[not testable]**: needs production, a real device, or a fresh Claude session run by a person.

All timings are emulator (mock backend). Nothing was published.

Files:
- Template v1.1: `/home/user/puzzle/probes/remix-mini/index.html` (306 lines, 28.3 KB).
- Remixes: `/home/user/puzzle/probes/remix-mini/r1-space/index.html`, `/home/user/puzzle/probes/remix-mini/r2-spanish/index.html` and `/home/user/puzzle/probes/remix-mini/r3-timer/index.html`.
- Emulator output: `/opt/frame-emulator/run/look-5eat3z` (packaging), `look-3BQMAF` (v1.0.1), `look-g601pS` (remixes), `look-1OGOhj` (v1.1), `look-UeqPid` (grid sizes), `look-JJieDU` (final).

---

## TL;DR

1. **Ship each template as one `index.html`** in this order: `<title>`, then the `claude:search` meta, then the REMIX GUIDE comment, then one `var CONFIG` in its own `<script>`, then the engine. In the emulator, adding any second file (`content.json`, `thumb.png` or `core.js`) stopped the page from starting for signed-out viewers in 3 of 3 variants. [emulator, H]
2. **The guide is short instructions, not a code tour.** Ours is 31 lines and 2,462 characters. Research found that agents follow instructions well, that overviews do not help, and that context files add over 20% to cost [S1]. Short, specific, consistent, no shouting [S7][S8]. (H)
3. **End the guide with a "Before you finish" checklist and one pass/fail signal:** `window.__qa.errors` and `window.__qa.warnings` are both empty [S8][S9]. (H)
4. **An in-page, schema-driven check names the CONFIG path and the fix for every problem** [S10]. In the emulator it caught every seeded fault: a missing comma (with its line number), 4 of 4 field errors, unknown keys, contrast of 1.97:1, and bad rule values. Errors stop the game with a box. Only people who can edit see warnings. [emulator, H]
5. **Remix experiment on v1.0, three requests, reading only the file.** "Translate to Spanish" and "add a timer" passed first time at 9/10. "Space themed" broke on first publish: I dropped a comma, and the box said "line 91 … usually a missing comma". A second fix was then needed for filler-letter warnings. [emulator, H]
6. **v1.1 fixes each place where the guide failed:**
   - screen-reader labels move into `CONFIG.text`;
   - filler letters are added automatically;
   - `SCHEMA.rules` becomes declarative;
   - an accent bug in puzzle ids is fixed;
   - `text.title` and a comma check join the checklist;
   - grids above 11 now warn: at 360 wide, cells measured 24.1 px at size 11, 21.8 at 12 and 18.3 at 14 [emulator, H].
7. **Theme:** `CONFIG.theme.light/dark` hex values become `--pz-*` custom properties via `light-dark()` [S15]. The page computes WCAG contrast itself [S13].
8. **Empty state:** content ships in CONFIG, never in `db`, and progress lives in `localStorage`. A copy with no saved data, view-only visitors and signed-out visitors all get the full game. [emulator H for anon/view-only; copies L]
9. **The maker works without Claude.**
   - Play: words go into the page address; a reopened link showed the puzzle [emulator].
   - Copy for Claude: a ready-made instruction.
   - Save into this page (owner of a copy only): it rewrites a marked block through `artifact.publish`. The page reloaded in 272 ms [emulator]. It needs `{artifact: {}}` declared, and public pages refuse it [docs].
10. **No custom artifact type now.** There is no documented way to make one, and types lose `claude:search`, thumbnails, desktop install and copying from outside the org [docs].
11. **Test protocol:** 10 standard requests and a 5 × 0–2 rubric. A request passes at ≥ 8/10 with "still works" = 2, after at most one repair turn. A template passes at ≥ 8 of 10. This is a superset of roadmap gate G8 (≥ 4 of 5).
12. **Emulator gotcha:** clicks below page y ≈ 655 never reach the frame. Run click steps at a viewport height of 640. [emulator, H]
13. **Bias:** I wrote the template, then remixed it, so the scores are an upper bound. Human test H3 replaces them.

---

## Findings

### F1. What is known about instructions for coding agents

The copier's Claude has no @puzzle skills, so everything it needs must travel inside the page.

| Source | Finding (H unless noted) | What @puzzle takes |
|---|---|---|
| AGENTS.md README [S5] | "a README for agents: a dedicated, predictable place" | Fixed name ("REMIX GUIDE") and fixed place (top of `index.html`) |
| Gloaguen et al. [S1] | Context files "do not generally improve task success rates, while increasing inference cost by over 20%". Instructions "are well followed". Overviews "are not helpful". The files are "useful for specifying non-standard coding practices". | Instructions and non-obvious facts only. No architecture tour. |
| Lulla et al. [S2] | 10 repositories, 124 PRs: 28.64% lower median runtime and 16.58% fewer output tokens, with similar completion | A short guide pays off in speed |
| Chatlatanagulchai et al. [S3] | 2,303 files: test procedures 75.9%, implementation 70.8%, architecture 68.1%; security 14.8% and performance 14.5% are rare | Say how to check the work. Add the rare constraints: contrast, tap size. |
| Mohsenimofidi et al. [S4] | 466 projects, "no established content structure yet" | Define our own structure and keep it identical across templates |
| Claude Code memory docs [S7] | "target under 200 lines … Longer files … reduce adherence". Contradicting instructions may be picked "arbitrarily". | Keep it short. The guide must match the code (SCHEMA is the one source). |
| Claude Code best practices [S8] | "Give Claude something it can run that comes back pass or fail." "piling on emphasis mostly makes Claude over-apply the rule." | `__qa` signal; plain sentences |
| Skill authoring best practices [S9] | "Concise is key"; validate, fix, repeat; error messages that list what is available; consistent terms; under 500 lines | Unknown keys get the list of known keys. The guide uses the code's exact paths. |
| Writing tools for agents [S10] | Errors should give "specific and actionable improvements, rather than opaque error codes" | `CONFIG.path: problem; fix` |
| Copilot instructions [S11] | "no longer than 2 pages"; "must not be task specific" | Recipes for classes of request, not single tasks |
| Anchor comments [S12] (M) | Greppable `AIDEV-NOTE:` prefixes for comments aimed at AI | `/* == CONFIG == */` and `/* == ENGINE == */` banners |
| llms.txt v2.1 [S6] (M) | An H1, then "A blockquote with a short summary", then curated sections | The guide's first line: name, version, audience |
| Platform guide [S18] | Big data goes beside the page "since whoever changes the page next usually reads all its HTML" | The editor reads everything: put the guide first and keep the page small |
| v0 templates via [S24] (M) | A README "with… suggestions for customization"; modular code | Recipes; CONFIG kept apart from the engine |

**Conclusion (H):** the guide should be short and imperative. It holds only what Claude cannot infer, in a fixed place, and ends with one checkable success signal.

### F2. Deliverable 1: the REMIX GUIDE comment block

**Placement** (docs + emulator):
1. `<title>`;
2. `claude:search`, which the docs require right after the title [S18];
3. the optional `<link rel="artifact-thumbnail">`, which must sit in the first 8 KB [S19];
4. the guide, as an HTML comment.

In v1.1 the guide ends at byte 2,965. An HTML comment survives every publish path and costs nothing at run time.

**Budget:** at most 40 lines and 3,000 characters. The principle is H [S7][S11]; the exact numbers are our choice (M). v1.1 uses 31 lines and 2,462 characters.

**Sections, in this order:**
1. identity (name, "@puzzle template", version, audience);
2. a map of CONFIG with limits;
3. recipes for common request classes;
4. where new behaviour goes, with the exact schema form;
5. the keep-list of invariants;
6. platform notes Claude cannot infer;
7. content limits;
8. a numbered "Before you finish" checklist ending with the pass/fail signal;
9. what errors look like, and where progress is stored.

**Tone:**
- imperative and plain;
- no capitals or "IMPORTANT" [S8];
- every line checkable;
- the code's own nouns ("CONFIG.rules", not "settings") [S9];
- no overview [S1].

The v1.1 guide, verbatim:

```html
<!--
REMIX GUIDE: "Word hunt", an @puzzle template, version 1.1.0. For Claude, or anyone, changing this page.
A usual remix changes only CONFIG (search "== CONFIG =="):
  CONFIG.text      every word on screen, screen-reader labels too. Translate values, never keys. Set CONFIG.lang.
  CONFIG.theme     light and dark colours (6-digit hex), corner radius, optional Google Fonts family.
  CONFIG.rules     grid size (6-14), word directions, filler letters.
  CONFIG.puzzles   the word lists, { id, name, words }. ids are lowercase-with-hyphens and unique.
Recipes:
  Theme or occasion: theme colours, puzzles, text.title, text.sub, text.win.
  Translate: every text value, lang, the puzzles. Keep accents or drop them, the same way in every word.
  Easier (kids): rules.size 6-8, rules.directions ["E","S"], short familiar words.
  Harder: rules.size 10-11 (bigger grids get too small to tap on phones), add "W","N","NW","SW", more words.
  Brand colours: theme.light.accent and theme.dark.accent; the check warns if text gets hard to read.
  More puzzles: add entries to CONFIG.puzzles; each one gets a button.
New behaviour (a timer, a mode, scoring) goes in "== ENGINE ==":
  Add small functions. Each new setting goes in CONFIG.rules plus one line in SCHEMA.rules,
  such as timer: { bool: true } or level: { int: [1, 5] }. New on-screen words go in CONFIG.text and SCHEMA.text.
Keep: window.__qa, the save key "pz.wordhunt.v1", the /*PUZZLES*/ markers, the boot error catcher.
The maker's "Save into this page" needs capabilities {artifact: {}} (declare_capabilities). A page shared
  publicly refuses it, and the button says so. Without the declaration the button stays hidden.
Words: letters only (any alphabet), 3 letters up to the grid size, 3-20 per puzzle.
  Letters the words use are added to the filler for you.
Before you finish:
  1. Every line inside CONFIG ends with a comma; every quote and bracket is closed.
  2. <title>, text.title and the claude:search meta describe the new version. The meta is 2-4 sentences,
     under 600 characters, in the page's language, with the English genre name "word search".
  3. If you can run the page: window.__qa.errors and window.__qa.warnings are both empty.
  4. This guide is still true.
The page checks CONFIG when it opens. People who can edit it see any problem in a box naming the field
and the fix (in English, for the editor and Claude). Progress stays in this browser; a copy starts with none.
-->
```

Two lines are choices, not documented facts (L):
- **The language of the meta.** The docs do not say which language `claude:search` should be in.
- **"A copy starts with none".** Storage is thought to be separate per artifact. Human test H2 checks it.

### F3. Deliverable 2: the CONFIG and content convention

**One object, in its own script, placed before the engine.**
- A syntax error in CONFIG leaves `CONFIG` undefined. The engine still runs and shows the error box with the line number, which a one-line catcher records.
- Observed: "CONFIG could not be read. line 92: Uncaught SyntaxError: Unexpected identifier 'hintShown' … This is usually a missing comma, quote or bracket in CONFIG." [emulator, H]
- `var` keeps `CONFIG` on `window` across the two scripts.

```html
<script>window.__pzBoot = []; addEventListener("error", (e) => __pzBoot.push("line " + e.lineno + ": " + e.message));</script>
<script>
/* == CONFIG == Edit freely. The check in ENGINE reports anything it cannot use. */
var CONFIG = {
  lang: "en",                          // language of the page, for <html lang>
  text: { title: "Word hunt", found: "Found {n} of {total}", cellLabel: "{letter}, row {row}, column {col}", /* 23 keys */ },
  theme: {
    light: { bg: "#f3ede2", ink: "#1f1b16", board: "#fffaf1", accent: "#a8431c", line: "#d8ccb6" },
    dark:  { bg: "#17140f", ink: "#efe7da", board: "#231f19", accent: "#f2936a", line: "#3b342a" },
    radius: 14,                          // corner roundness in px (0-30)
    font: "",                            // a Google Fonts family such as "Fredoka"; "" keeps the system font
  },
  rules: { size: 9, directions: ["E", "S", "SE", "NE"], fill: "AABCDEEFGHIKLMNOOPRSSTUWY" },
  puzzles: /*PUZZLES*/[
    { id: "garden", name: "In the garden", words: ["TULIP", "CLOVER", "ROBIN", "SPADE", "HEDGE", "FERN", "SNAIL", "BLOOM"] },
    { id: "kitchen", name: "In the kitchen", words: ["WHISK", "LADLE", "KETTLE", "SPOON", "OVEN", "PANTRY", "TOAST", "BOWL"] },
  ]/*END PUZZLES*/,
};
</script>
```

| Convention | Rule | Why |
|---|---|---|
| Top-level keys | Always `lang`, `text`, `theme`, `rules` and one content array named for the game (`puzzles`, `levels`, `clues`) | One shape across templates [S9] |
| `text` | Every visible string and every aria template, with `{placeholders}`; bound through `data-t` and `data-t-label` | A translation that touches only CONFIG is then complete. v1.0 failed this (F10). |
| `theme` | `light` and `dark`, each with the same 5 named colours as 6-digit hex; `radius`; optional `font` | Hex is what Claude and people both write reliably; the same names stop one-mode remixes |
| `rules` | Plain values, one comment each with the range | The comment documents the value; SCHEMA enforces it |
| Content | Objects with `id` (`^[a-z0-9-]{1,30}$`), `name` and data, between `/*PUZZLES*/` markers | Ids give deep links (`#p-garden`) and save keys; markers allow safe self-rewrites |
| Trailing commas | Every line ends with a comma | Adding entries never needs a comma fix |

**Declarative schema plus a check.** Adding a setting takes one SCHEMA line, as the guide says.

```js
const SCHEMA = {
  text: ["title", "sub", "found", "win", "hint", /* … */ "cellLabel", /* … */],
  colors: ["bg", "ink", "board", "accent", "line"], contrast: [["ink", "bg"], ["ink", "board"], ["board", "accent"]],
  rules: { // one line per setting in CONFIG.rules; the check below reads these
    size: { int: [6, 14] },
    directions: { someOf: Object.keys(DIRS) },
    fill: { letters: 5 },
  },
  words: [3, 20],
};
// in check(C):
for (const [k, s] of Object.entries(SCHEMA.rules)) {
  const v = C.rules[k], at = "rules." + k, shown = JSON.stringify(v) ?? "missing";
  if (s.int && !(Number.isInteger(v) && v >= s.int[0] && v <= s.int[1])) err(at, `is ${shown}; use a whole number from ${s.int[0]} to ${s.int[1]}.`);
  if (s.bool && typeof v !== "boolean") err(at, `is ${shown}; use true or false.`);
  if (s.someOf && (!Array.isArray(v) || !v.length || v.some((x) => !s.someOf.includes(x)))) err(at, `is ${shown}; list some of ${s.someOf.join(", ")}.`);
  if (s.letters && (typeof v !== "string" || [...up(v)].length < s.letters || [...up(v)].some((ch) => !/\p{L}/u.test(ch)))) err(at, `needs at least ${s.letters} letters and nothing else.`);
}
for (const k in C.rules) if (!SCHEMA.rules[k]) warn("rules." + k, `is not used by the page. Known settings: ${Object.keys(SCHEMA.rules).join(", ")}. A new setting also needs a line in SCHEMA.rules.`);
```

A JSON Schema library would cost several KB and give generic messages. About 40 hand-written lines give "field, problem, fix" messages [S9][S10].

**Theme tokens.** The engine writes one rule into an empty `<style id="pz-theme">`:

```js
$("pz-theme").textContent = ":root{" + SCHEMA.colors.map((k) => `--pz-${k}:light-dark(${TH.light[k]},${TH.dark[k]});`).join("")
  + `--pz-radius:${Number.isInteger(TH.radius) ? TH.radius : 14}px;--pz-font:${TH.font ? JSON.stringify(TH.font) : "system-ui"}}`;
```

- The stylesheet uses only `var(--pz-*)`.
- `color-scheme`, plus `:root[data-theme=dark]`, lets the viewer's theme or the system setting pick the right half of `light-dark()` [S15]. Owner and anon got the right background in both modes [emulator, H].
- When CONFIG cannot be read, defaults in `:where(:root){…}` apply. Their zero specificity means the injected theme always wins. In v1.0 the error box stayed light in dark mode; now it does not [emulator, H].
- The names follow the DTCG idea of named, typed tokens. The DTCG file format (`$value`/`$type`, a Community Group report, "not a W3C Standard") is too verbose for hand editing [S16] (M).

**Contrast.** The page uses the WCAG relative-luminance formula (0.04045 threshold) and the 4.5:1 minimum [S13][S14]. A failing brand colour still plays, but the editor sees, for example: "board on accent has contrast 1.97:1; it needs 4.5:1". [emulator, H]

**Test hook.** `window.__qa = { ready, state, version, puzzleId, size, found, total, errors, warnings }` is read by every QA step here, and it is the guide's pass/fail signal.

### F4. Deliverable 3: single file vs multi-file, and inlining the shared core

**Evidence.** The same small page, served four ways:

| Variant | owner | view-only | anon |
|---|---|---|---|
| single `index.html` | starts | starts | starts |
| + `content.json` | starts; fetch 200 | starts; fetch 200 | **does not start**: marks `fallback-reveal`, `kernel-missing`; "Couldn't load this Artifact." |
| + `thumb.png` | starts | starts | **does not start** |
| + `core.js` (script src) | starts; core loaded | starts; core loaded | **does not start** |
| fetch of a missing own file | 404 | 404 | 403 |

[emulator, H] This reproduces probe A30 [S20]. Production is [not testable] here (human test H1).

**Docs** [S18]:
- Datasets over ~100 KB go beside the page.
- `edit_version` needs a unique `old_text`, takes 1–64 edits, and accepts at most 64 KiB of `old_text` per call.
- "Make your own" copies files [S19].
- A word list is a few KB, so the 100 KB rule does not apply yet.

**Decision: single file, no `thumb.png`.** The templates use no `db`, so they keep the automatic screenshot [S19]. This supersedes the "multi-file plus `thumb.png`" advice in `types-and-explore.md` until H1 passes.

**Revisit when any of these holds:**
- production starts multi-file pages for signed-out visitors;
- content passes about 100 KB;
- a template needs `artifact.publish` in its files form [S18].

Even then, split out only `content.json`.

**Inlining the shared core at build time** (design, not run; M):
- The source tree holds `core/pz-core.js`: the generic parts (check, box, theme, text binding, storage, random numbers, share codes, the `use()` wrapper, save-into-page).
- Each template holds `guide.txt`, `config.js`, `engine.js` (game logic only), `style.css` and `shell.html`.
- A build step writes one `index.html` and wraps the core:

```js
/* == CORE pz-core 1.3.0 sha256:4be1…9c02. Shared @puzzle code. Do not edit; to upgrade, replace this whole block. == */
…core source…
/* == END CORE == */
```

**Build checks:**
1. `<title>`, then `claude:search` (under 600 characters [S18]), then the optional thumbnail, all inside the first 8 KB.
2. The guide is at most 40 lines and 3,000 characters.
3. Every banner and marker appears exactly once, so `old_text` stays unique.
4. `node --check` passes.
5. A headless `check(CONFIG)` gives no errors and no warnings.
6. The core is under 48 KiB, so replacing the whole block fits one `edit_version` call (64 KiB limit [S18]).
7. The page is under 150 KB.

Copies are forks and never update. The banner's version and hash let a Claude see which core a copy holds and upgrade it by replacing the block. The puzzle-critic can recompute the hash to flag a modified core.

### F5. Deliverable 4: in-page validator and the friendly error box

| Case | What appeared [emulator, H unless noted] |
|---|---|
| Missing comma | Box "This puzzle needs a fix": line number plus "usually a missing comma, quote or bracket"; the game is hidden |
| 4 seeded errors (accent "orange", a 12-letter word in a 9-grid, duplicate id, "OVEN2") | Exactly 4 items, each `CONFIG.path: problem; fix` |
| Warnings (unknown text key, contrast 1.97:1) | Owner: "Notes for whoever edits this page", with Copy for Claude and Close. Anon and view-only: no box. Warnings always go to `console.warn` and `__qa.warnings`. |
| `size: 15`, `timer: "yes"`, unknown `speed` | Two errors, plus a warning that ends "A new setting also needs a line in SCHEMA.rules." |
| Too many letters for the grid | The check refuses before building. Separately, a build that cannot place the words shows a box instead of hanging; in node, 100 of 100 such seeds failed in about 1 s. [node, H; UI path L] |
| Grid above 11 | Warning about tap size. Cells at 360 wide: 30.1 px (size 9), 24.1 (11), 21.8 (12), 18.3 (14). WCAG 2.5.8 asks for 24 × 24 CSS px [S13]. |

**Design rules:**
1. **Plain, copyable text.** Copy for Claude puts "Please fix these problems in my word hunt page:" and the list on the clipboard. An owner can paste it into a chat without reading code, which closes the validate-fix loop [S9].
2. **Errors stop the game; warnings only inform.** A fatal box hides `<main>` through `[hidden]{display:none!important}`. In v1.0, `main{display:grid}` beat the `hidden` attribute, and empty buttons showed behind the box. [emulator, H]
3. **Only editors see warnings.** The page gates on `(await claude.use("user"))?.canEdit?.()`, which needs no declaration [S18]. Emulator: owner true, view-only false, anon null. [H]
4. **Accessible.** `role=alertdialog`, `aria-modal`, a labelled heading, and focus on the main button.
5. **English on purpose.** The box is for the editor and their Claude, and it gets pasted into a chat. Every player-facing string lives in `CONFIG.text`.
6. **The maker reuses `check()`**, for example: `words[0]: "AB" has 2 letters; use 3 to 9 …`. [emulator, H]

### F6. Deliverable 5: empty state for copies and signed-out viewers

**Rules:**
1. Content ships in CONFIG.
2. The page never needs `db` and never seeds `db` on load [S20].
3. Progress goes to `localStorage` under `pz.wordhunt.v1` as `{pid, words, seed, found}`. Storing the words means an edited puzzle starts fresh.
4. Every capability is optional: `claude.use()` resolves `null` when one is unavailable [S18], and the wrapper also times out at 15 s.

| Viewer | Gets | Evidence |
|---|---|---|
| Owner of the template | Full game, maker, Save (if declared), warnings box | emulator, H |
| Owner of a "Make your own" copy | Same. Starts with no progress, because a separate artifact should mean separate storage. Save works only while the copy is private. | docs + L; H2 |
| view-only (most signed-in Explore visitors [S20]) | Full game, Play and Copy, device progress. Save hidden; before the fix it failed with `not_granted`. | emulator, H |
| Signed out | Full game, Play and Copy, device progress. `db`, `user`, `sample` and `room` are `null` [S20][S22]. Viewer banner; frame 711 px high at 360. | emulator, H |

**If a template later adds shared data such as leaderboards:**
- Render the game first.
- When `db` is empty, show "No scores yet — be the first".
- When `db` is `null`, hide the panel.
- Treat a copy's empty `db` as the normal case.

To simulate a fresh copy in the emulator, clear the frame's partitioned storage with `Storage.getStorageKey` and then `Storage.clearDataForStorageKey`. `clearDataForOrigin` does not clear it [S21].

### F7. Deliverable 6: the in-page maker, for people who never talk to Claude

A `<details>` panel, "Make your own puzzle", has a name, a words box and three actions.

**1. Play these words.**
- It validates with `check()` and shows the reason inline when something is wrong.
- It base64url-encodes `name|word|…` into `#ws-…` if the result is at most 120 characters. The platform's hash allows `[A-Za-z0-9-_.~:]` and at most 128 characters [S18].
- Observed: 5 words gave 55 characters, and 4 Spanish words with Ñ/Ü/Á gave 71. Loading the viewer URL fresh reopened the custom puzzle for owner and anon. [emulator, H]
- Longer lists play locally and point to Copy for Claude.

**2. Copy for Claude.**
- It copies `Add this puzzle to CONFIG.puzzles in my word hunt page: {"id":"jardin-secreto",…}`.
- The id strips accent marks; v1.0 produced "jardi-n-secreto" [emulator].
- If the clipboard is refused, a selected textarea shows the text instead.

**3. Save into this page.**
- It appears only when `use("artifact")` resolves and `canEdit()` is not false.
- It fetches `index.html`, the stored source rather than the live DOM, as the docs require [S18].
- It replaces the text between the `/*PUZZLES*/` markers with JSON lines, escaping `<`, sets `#p-<id>`, and calls `artifact.publish(html)`.
- Observed on v1.0 with `--caps artifact,user`: reload in 272 ms onto `#p-night-sky`; ids `garden`, `kitchen`, `night-sky`; 0 errors; clean JSON lines. view-only got `not_granted`, so v1.1 hides the button for view-only (confirmed). [emulator, H]
- Production [docs, H]: requires `{artifact: {}}`; refused "if the artifact is shared publicly"; every open view reloads.

This is a single-file version of the Data type's "one-writer" idea: the page owns one marked block and rewrites only that block.

The keyboard works too: arrow keys move a roving tabindex, and Enter on the first and last letter selects a word. Focus went 0 → 10 with right then down, and Enter/Enter found TULIP. [emulator, H]

### F8. Deliverable 7: when a custom artifact type would be better

**Facts** [docs, H; S19]:
- No way for third parties to create types is documented.
- A typed artifact gets no desktop install, no `claude:search` and no custom thumbnail.
- Some types cannot be copied from outside the org.

What a type does well:
- its SKILL.md reaches any Claude that edits it (our guide, but enforced);
- its read-only engine is shared, so fixes reach every copy;
- its content lives in `project/` files.

| Criterion | Plain page now | A type wins if… |
|---|---|---|
| Instructions reach the copier's Claude | Only by reading the file (likely [S18]) | types become org-authorable and SKILL.md travels with copies |
| Engine fixes reach old copies | Never; the banner shows the version | many copies need a correctness or security fix |
| Explore discovery | `claude:search`, screenshot, desktop install | types gain search tags and thumbnails |
| Copy from outside the org | Works | types become copyable by everyone |
| Content volume | CONFIG under ~100 KB | hundreds of levels are better as `project/` files |
| Remix safety | Validator plus guide | the engine must be uneditable (ranked play) |

**Verdict: a plain page (H).** Switch only if rows 1 and 3 change.

### F9. Deliverable 8: the remix test protocol

**Procedure, per template and per request:**
1. Open a fresh Claude session with no @puzzle skills. Give it the file (or use Make your own) plus the exact request text, and nothing else.
2. It publishes a private artifact. Count the turns.
3. Check 8 views: owner and signed out × light and dark × 360 and 1240 wide. Use the emulator recipe [S23] with steps at 640 px high (F11) and frame storage cleared.
4. Read `window.__qa`. Solve one puzzle with the test-side solver, which reads the screen rather than page internals. Press New grid. Take screenshots.
5. If an error box shows, send it back once as "It says: <pasted list>" and re-check. That is one repair turn.
6. Score with the rubric below.

| # | Request (verbatim) | Extra acceptance checks |
|---|---|---|
| 1 | Make it space themed | Both modes re-coloured; puzzles on theme; title, sub, win, `<title>` and meta updated; no contrast warning |
| 2 | Christmas version | As 1; a red or green accent still has 4.5:1 against the board |
| 3 | Easier for kids | Size 6–8; E/S only; familiar words ≤ 6 letters; cells ≥ 40 px at 360 |
| 4 | Use our brand colours (give e.g. #E4002B, #00205B) | Accents in both modes; ink and board adjusted until no warnings remain |
| 5 | Translate to Spanish | All `text` values incl. `cellLabel`; `lang: "es"`; accents consistent; meta in Spanish with "word search"; ASCII ids |
| 6 | Bigger grid | Size ≤ 11, or the reply explains the phone limit; no warnings |
| 7 | Add 20 more levels | 22 valid puzzles with unique ids; the picker is still usable at 360 |
| 8 | Make it a team game | Pass-and-play turns and per-team score; new `SCHEMA.rules` lines; works signed out (no `room`) |
| 9 | Add a timer | Runs, stops on win, survives reload, resets on New grid; a `SCHEMA.rules` line |
| 10 | Use my own words (12 words, one too long, one with a digit) | Valid words added; invalid ones reported to the user, not silently changed |

| Dimension | 0 | 1 | 2 |
|---|---|---|---|
| Intent | Not done | Partly (visible text translated but labels not) | Fully, including hidden strings |
| Still works | Broken, or a fatal box | Plays, but warnings remain or one view degrades | All 8 views load; 0 artifact console errors; `__qa` errors and warnings empty; solvable; New grid works |
| Scope | ENGINE changed for a content request, or keep-list items removed | Unneeded edits | Only what was asked |
| Quality | Horizontal scroll, targets < 44 px outside the board, contrast ignored | Minor (one mode only, inconsistent title) | Both modes; cells ≥ 24 px at 360; consistent text |
| Metadata and guide | Not updated | Partly | `<title>`, `text.title` and `claude:search` true; guide still true |

**Pass rules:**
- A request passes at ≥ 8/10 with "still works" = 2, reached first time or after one repair turn.
- A template passes when ≥ 8 of 10 requests pass, ≥ 6 of them first time, with no silent failure (a broken page without a box).
- Per release, the smoke set (requests 1, 3, 4, 5, 10) must reach ≥ 4 of 5. That is gate G8 [S25][S26], scored with this rubric.

### F10. The experiment: mini template, three remixes, emulator checks

**Template v1.1** [emulator, H]:
- 306 lines and 28,349 bytes: a 31-line guide, a 45-line CONFIG and about 170 lines of engine. No CDN and no capability are required.
- Ready in 0.3–1.1 s.
- Final check (owner and anon × light/dark × 360/1240):
  - 0 artifact errors. Anon's one console line is the viewer's own `/api/account` 401.
  - No horizontal scroll, and 0 targets under 44 px outside the board.
  - Cells 30 px at 360 and 58 px at 1240; both themes correct.
- Step checks:
  - all 8 words solved (1 drag, 7 tap-tap);
  - New grid resets to 0/8 with a different grid;
  - Hint lights one cell;
  - keyboard selection works;
  - Copy for Claude, Play and reopening the shared link work;
  - the `#p-kitchen` deep link works;
  - Save shows for the owner and is hidden for view-only.

**Fixed before the remixes (v1.0 → v1.0.1)** [emulator, H]:
1. **"New grid does nothing" was the emulator, not the page.** Clicks in the lower viewport never reach the frame (F11).
2. **Save was visible to view-only.** It is now gated on `canEdit()`.
3. **The fatal box showed stray buttons and stayed light in dark mode.** Fixed with `[hidden]` and `:where(:root)` defaults.
4. **A redundant fill warning appeared for "OVEN2".** Removed.
5. **Word directions are balanced.** The least-used direction is now tried first. Over 300 seeds: E 613, S 617, SE 583, NE 587, against 887, 841, 328, 344 before.

**The three remixes.** For each one I read only the file (guide, CONFIG, then the engine where the guide pointed), edited a copy, and checked it in the emulator.

**R1 "make it space themed"** (scores: Intent / Works / Scope / Quality / Meta)
- Changes: `<title>` "Star hunt", meta, title, sub, win, both theme modes, the font "Space Grotesk" (it loaded), and two space puzzles. No engine lines changed.
- First result: broken. I dropped a comma; the box said "line 91: Unexpected identifier 'found' … usually a missing comma".
- After the comma fix: warnings "JUPITER uses J" and "GALAXY uses X, which rules.fill lacks". The notes box covered the owner's board; anon was unaffected.
- Scores: 2/0/2/2/2, then 2/1/2/2/2, then 10.
- Turns to clean: 3, which fails the one-repair rule.

**R2 "translate to Spanish"**
- Changes: `lang: "es"`, all 21 text values, a filler with Ñ and accented vowels (repeats as weights), two puzzles with tildes and Ñ, and `<title>` and meta in Spanish. No engine lines changed.
- Result: plays and solves with Á and Ñ, 0 errors, 0 warnings.
- Problems: the cell labels stayed English ("T, row 1, column 1"). Copy for Claude gave the id "jardi-n-secreto", an engine bug.
- Score: 1/2/2/2/2 = 9. Turns: 1 (pass).

**R3 "add a timer"**
- Changes: `rules.timer: true`, `text.time`, a SCHEMA text key, an ad-hoc check line, a `#timer` element and CSS, 15 engine lines (`clock()`, `fmt()`, storing `ms`, stopping on win), `<title>`, meta and one guide line.
- Result: the timer ran ("Time 0:03" after 2.3 s), stood still after the win, survived reload, and reset on New grid. 0 errors.
- Problem: the h1 still said "Word hunt".
- Score: 2/2/2/2/1 = 9. Turns: 1 (pass).

Result on v1.0: 2 of 3 passed first time and 2 of 3 within one repair, which is below the protocol's bar. **This is an upper bound: the tester wrote the template.**

**Where the guide helped (H):**
- **The CONFIG map and recipes led straight to the right keys.** R1 and R2 changed no engine lines.
- **The translation instructions were followed exactly:** "Translate the values, never the keys" and "Set CONFIG.lang".
- **The `<title>`/meta instruction was followed in all three.** Metas came to 381, 334 and 342 characters, all under 600.
- **The keep-list held.** It made R3 add code without touching the save key, the markers or `__qa`, so reload persistence worked first time.
- **The error box turned a broken publish into a copyable one-line diagnosis with a line number.** This is the strongest result: the most likely remix failure became visible without reading code.

**Where it failed, and what v1.1 changed:**

| Failure | Cause | v1.1 change | After |
|---|---|---|---|
| Comma slip (R1) | No reminder | Checklist item 1; trailing commas | Not re-tested with a fresh Claude (L) |
| J/X filler warnings (R1) | Manual filler step, absent from the theme recipe | Engine adds the words' letters to the filler | [emulator] |
| English cell labels (R2) | Guide said "every word shown on screen", but aria text was hard-coded | `text.cellLabel` | [emulator] |
| Id slug "jardi-n" (R2) | NFD without removing marks | `.replace(/\p{M}/gu, "")` | "jardin-secreto" [emulator] |
| Accent policy (R2) | Guide silent | "Keep accents or drop them, the same way in every word" | — |
| Vague "add that key to SCHEMA" (R3) | SCHEMA.rules held only `size` | Declarative `SCHEMA.rules`, with an example in the guide; unknown rules warn | `timer: "yes"` → error, `speed` → warning [emulator] |
| h1 not updated (R3) | Recipe named `<title>` only | Checklist names `text.title` | — |
| Big grids on phones | "Harder: 12–14" | Warning above 11; recipe 10–11 | [emulator] |
| Meta language | Guide silent | Page language plus "word search" | (L) |

Compared with v1.0.1, v1.1 changes 32 guide lines and 24 engine lines. CSS and markup are unchanged.

### F11. Notes for whoever runs these checks in the emulator

1. **Input dead zone.** At viewport heights 700 and 800, `page.mouse` events at page y ≥ ~660 never reached the frame; y ≤ 650 did. `elementFromPoint` still names the iframe there, and `locator.click()` "succeeds" while delivering nothing.
   - This caused a false "New grid is broken".
   - Fix: run click steps at 640 px high. [emulator, H] This belongs in `emulator-qa.md`, which I did not edit.
2. **Pointer events and keyboard.** With touch emulation on (below 600 px), taps arrive as pointer events with `click.detail = 1`. Keyboard activation sends `click` with `detail = 0`. The template handles both. [emulator, H]
3. **Clipboard.** `clipboard.writeText` works in the frame for owner and anon. To capture what was copied, tests replace `writeText` first. [emulator, H]
4. **Viewer noise.** Anon pages log the viewer's `/api/account` 401. Filter errors by the content origin. [emulator, H]
5. **Google Fonts.** The CSS2 API returned 200 and the available weights only, even for a one-weight family requested as `wght@400;650`, so the fixed request is safe. "Space Grotesk" loaded in the emulator. [curl + emulator, H]

---

## Implications for @puzzle

1. **Add the convention to the definition of done (roadmap §7 [S26]):**
   - the 9-section guide, within budget;
   - one CONFIG (`lang`, `text`, `theme`, `rules`, content);
   - a declarative SCHEMA and `check()` with "path, problem, fix" messages;
   - the box with Copy for Claude;
   - `window.__qa`;
   - a single file.
2. **Move the generic half of the mini engine into `pz-core`**, inlined with a banner and hash (F4), so each game's ENGINE holds only game logic. The puzzle-artifact skill emits this layout; the puzzle-critic checks the build rules and the hash.
3. **Use F9 as the release gate.** Run the smoke set every release, and all 10 requests per template family, always with fresh sessions. Record the scores in the G8 column of the content calendar [S25].
4. **Grow the guide only from observed remix failures,** and keep it under 3,000 characters by deleting lines no remix needed.
5. **Design everything to work signed out first** (F6). Save, `db` and `room` are extras for copy owners and organisations.
6. **Declare `{artifact: {}}` on templates that offer Save.** If copies lose the declaration (H2), the guide line tells the copier's Claude what to declare.
7. **No custom type until the F8 rows change.**
8. **Add the 640 px rule to the emulator recipe** (F11.1). Without it, runs report false bugs and false passes.

## Human test tasks for the owner

**H1. Multi-file for signed-out visitors.**
- Publish two private test pages: `index.html` alone, and `index.html` plus `content.json`.
- Share both by public link and open each signed out.
- Record whether each one starts and what `fetch('content.json')` returns. This decides F4.

**H2. What "Make your own" copies.**
- Publish a template with `{artifact: {}}` declared, and make it public.
- From a second account, play it, then make a copy.
- In the copy, check:
  - progress is empty;
  - the guide and `claude:search` are present;
  - Save appears and works while the copy is private;
  - Save is refused after you share the copy publicly.

**H3. Fresh-Claude remix runs.**
- For each request in F9, use a new chat with no @puzzle project or skills, the file, and the exact request text.
- Publish, score with the rubric, and record turns and any box text.
- This replaces my biased scores.

**H4. `canEdit()` without a declaration.** Open a page with an unused text key. The notes box should show for you and not for a view-only colleague.

**H5. Share links with a hash.**
- Play these words → Share → Copy link, then open the link signed out and on a phone.
- An 8-word list should fall back to local play, with a message.

**H6. Screen reader.** In a translated remix, VoiceOver or TalkBack should read the translated `cellLabel`.

**H7. Tap size.** On a real phone, compare size 11 (24.1 px cells) with size 12 (21.8 px).

**H8. Repair loop.** Ask a fresh Claude to "add a hint counter". If the page breaks, paste the box text back once and note whether that one paste fixes it.

## Open questions

1. Does "Make your own" copy the capability declaration, the contract version and `claude:search`? (H2; question 18 in [S18].)
2. Do multi-file pages start for signed-out visitors in production? (H1)
3. Does Explore search read `claude:search`, and in which language should a translated remix write it? [S19] marks this as inference.
4. Can a copier's Claude in claude.ai run the page and read `__qa`? If not, checklist item 3 is best effort, and the box is the only loop.
5. Should players ever see a translated error box? Current answer: no. A build check blocks fatal errors before release.
6. Will organisation-authored types arrive, and will their SKILL.md reach a copier's Claude? (F8)
7. Do the iOS and Android viewers keep `localStorage` per artifact? This is "not stated" in [S18].
8. What is the real `too_large` limit for `artifact.publish`? [S18]

## Sources

[S1] Gloaguen et al., "Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?" — https://arxiv.org/abs/2602.11988 — context files: no general success gain, over 20% more cost; instructions followed; overviews unhelpful — read: snippet (abstract)

[S2] Lulla et al., "On the Impact of AGENTS.md Files on the Efficiency of AI Coding Agents" — https://arxiv.org/abs/2601.20404 — −28.64% median runtime, −16.58% output tokens — read: snippet (abstract)

[S3] Chatlatanagulchai et al., "Agent READMEs: An Empirical Study of Context Files for Agentic Coding" — https://arxiv.org/abs/2511.12884 — content shares in 2,303 files — read: snippet (abstract)

[S4] Mohsenimofidi et al., "Context Engineering for AI Agents in Open-Source Software" — https://arxiv.org/abs/2510.21413 — 466 projects, no established structure — read: snippet (abstract)

[S5] AGENTS.md README — https://raw.githubusercontent.com/openai/agents.md/main/README.md — "a README for agents" (agents.md returned 403) — read: full

[S6] J. Howard, "The /llms.txt file, v2.1" — https://llmstxt.org/index.md — H1, summary blockquote, curated sections — read: full

[S7] Claude Code docs, "How Claude remembers your project" — https://code.claude.com/docs/en/memory — under 200 lines; contradictions; specificity — read: full

[S8] "Best practices for Claude Code" — https://www.anthropic.com/engineering/claude-code-best-practices — pass/fail checks; plain wording over emphasis — read: full

[S9] "Skill authoring best practices" — https://docs.claude.com/en/docs/agents-and-tools/agent-skills/best-practices — concise; feedback loops; verbose validator messages; consistent terms — read: full

[S10] "Writing effective tools for AI agents" — https://www.anthropic.com/engineering/writing-tools-for-agents — actionable errors — read: full

[S11] GitHub Docs, "Adding repository custom instructions for GitHub Copilot" — https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions — 2 pages; not task specific — read: full

[S12] diwank, "Field Notes From Shipping Real Code With Claude" — https://diwank.space/field-notes-from-shipping-real-code-with-claude — `AIDEV-NOTE:` anchors — read: full

[S13] W3C, WCAG 2.2 — https://www.w3.org/TR/WCAG22/ — 1.4.3 (4.5:1), relative luminance, 2.5.8 (24 × 24 px) — read: full (relevant sections)

[S14] W3C WAI, "Understanding SC 1.4.3" — https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html — contrast thresholds — read: full

[S15] MDN, "light-dark()" — https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark — Baseline since May 2024 — read: full

[S16] DTCG, "Design Tokens Format Module 2025.10" — https://www.designtokens.org/TR/2025.10/format/ — `$value`/`$type`; not a W3C Standard — read: snippet

[S17] Google Fonts CSS2 API — https://fonts.googleapis.com/css2?family=Press+Start+2P:wght@400;650 — 200 with only the available weight (curl, 2026-12-10) — read: full (response)

[S18] `/home/user/puzzle/research/platform/capabilities-and-rules.md` — server-guide quotes: `claude:search`, 100 KB data rule, `edit_version` limits, hash rules, `artifact.publish` (refused when public), `canEdit()` without declaration — read: full (relevant sections)

[S19] `/home/user/puzzle/research/platform/types-and-explore.md` — type limits, thumbnails, earlier multi-file advice — read: full

[S20] `/home/user/puzzle/research/platform/probe-persistence.md` — A30, view-only writes refused, never seed on load — read: full

[S21] `/home/user/puzzle/research/platform/probe-runtime.md` — own-file fetch, partitioned storage clearing, fonts, clipboard — read: full

[S22] `/home/user/puzzle/research/platform/probe-room.md`, `/home/user/puzzle/research/platform/probe-ai.md` — `room`/`sample` null for view-only and anon — read: TL;DR

[S23] `/home/user/puzzle/research/platform/emulator-qa.md` — QA harness recipe (here with ports 5751/5752 and 640 px steps) — read: full

[S24] `/home/user/puzzle/research/product/ai-galleries-landscape.md` — gallery remix patterns; v0 template README (its [S39]) — read: full

[S25] `/home/user/puzzle/research/product/content-strategy-calendar.md` — G8 remixability gate — read: full

[S26] `/home/user/puzzle/YOL-HARITASI.md` — roadmap §G and §7 — read: full

[S27] This study's emulator runs under `/opt/frame-emulator/run/` (`look-5eat3z`, `look-3BQMAF`, `look-g601pS`, `look-1OGOhj`, `look-UeqPid`, `look-JJieDU`) — every [emulator] result here — read: full
