# REMIX GUIDE, CONFIG, validation and the remix test

Sources: `research/platform/remix-architecture.md` (REMIX F1-F11), `core/API.md` §2.3-2.4 and §3.1, `research/SYNTHESIS.md`
§4.1 and §4.3 (C1-C3), `research/synthesis/gap-4.md` §3.2 (GF4). Static checks: `scripts/check-page.mjs` (#52-53),
`scripts/engine-test.mjs` (#23, #54), `scripts/remix-test.mjs` (#55).

## 1. Why this matters

A later Claude (or a person with "Make your own") will read the page cold and change it. The guide is the only
instruction that travels with the file. Most remixes are content, theme or language: they must be possible by editing
CONFIG alone, with every gate still passing (digest-product R3).

## 2. The REMIX GUIDE comment

Placement: right after `<meta name="claude:search">`. Budget: ≤40 lines, ≤3,000 characters (REMIX F2).
Nine sections, in this order:

1. identity: name, "an @puzzle template", version, audience ("For Claude, or anyone, changing this page.");
2. the GF4 reading lines: **skip the core when reading (from "== CORE pz-core" to "== END CORE ==") and never edit it;
   use a whole CONFIG line as `old_text`, because bare keys such as `title:` also occur inside the core** (SYNTHESIS §4.1);
3. a map of CONFIG with limits (`CONFIG.text`, `.theme`, `.rules`, the content array);
4. recipes for common requests (theme or occasion, translate, easier, harder, brand colours, more puzzles);
5. where new behaviour goes ("== ENGINE ==" pure rules; "== GAME ==" wiring) and the exact SPEC line form;
6. the keep-list (core block, APP save key, `window.__qa`, early error trap, `PZ.config.guard`, `/*PUZZLES*/` markers, `Engine.selfTest`);
7. platform notes Claude cannot infer (no alert/confirm/prompt; sound and copying from a click; only a plain `#name` in links; no outside files);
8. content limits (lengths, counts, what the validator refuses);
9. a numbered "Before you finish" checklist ending with **`window.__qa.errors` and `window.__qa.warnings` are both
   empty**, then one line on what errors look like (a box naming each field and fix, with Copy for Claude) and where
   progress is stored (this browser, this device; a copy starts with none).

Story templates add two lines (craft/narrative-puzzles.md §5.6): "Story lives in `story` and in each puzzle's `beats`.
The puzzle never reads them, so rewrite freely; `check()` reports lengths, keys and spoilers." and "To turn the story
off, set `story.mode` to "off"; the puzzles stay the same."

Tone: imperative, plain, no capitals or "IMPORTANT", every line checkable, the code's own nouns ("CONFIG.rules", not
"settings"). `assets/template.html` has a passing example (31 lines, 2,858 chars). Keep it true after every edit.

## 3. CONFIG shape (REMIX F3; SYNTHESIS C1)

```js
/* == CONFIG == Edit freely. The page checks every value when it opens and names anything it cannot use. */
var CONFIG = {
  lang: "en",                                   // language of the page, for <html lang>
  text: { title: "…", subtitle: "…", help: ["…"], /* every visible and screen-reader string, {placeholders} */
          shell: {}, input: {}, save: {} },     // overrides for core's own words (PZ.shell.TEXT, PZ.input.TEXT, PZ.state.TEXT)
  theme: { hue: 205, ground: "tint", light: {}, dark: {}, radius: 14, font: "" },
  rules: { size: 7, gen: 1, teamFeatures: false },   // one comment each with the range
  puzzles: /*PUZZLES*/[
    { id: "garden", name: "In the garden", /* data */ },
  ]/*PUZZLES*/,
};
```

- `var` (not `const`) so CONFIG survives across scripts; every line ends with a comma; one entry per line.
- Top-level keys: always `lang`, `text`, `theme`, `rules`, and **one** content array named for the game (`puzzles`,
  `levels`, `clues`, `episodes`) between two `/*PUZZLES*/` markers (markers allow safe self-rewrites by the maker).
- Ids match `^[a-z0-9-]{1,30}$` and are unique (deep links `#p-garden` and save keys depend on them).
- **Every** player-facing and aria string lives in `CONFIG.text` (check 53). A translation that touches only CONFIG must be complete.
  Core's own words are sections of the same map (core 0.2.1, API.md §2.10): `text.shell`, `.input`, `.save`, `.feel`, `.config`,
  `.story`, `.words`, `.codes`; translate their values from each module's `TEXT` (a function word may be a `{0}` string).
- Theme (core 0.2.0, house style C2 "Light as material"; `design-language.md` §2): five world inputs,
  `theme: { band, tile, ink, fill, glow, ground: "tint"|"white"|"field", radius: 0-30, font: "", light: {}, dark: {} }`.
  `band` is the title band and primary buttons (dark in both modes), `tile` the board's tiles in light mode, `ink` the
  text, `fill` a shaded or placed tile, `glow` the light of the solve and the meter. Each is `"#rrggbb"` or
  `"oklch(L C h)"`; every other role token (61 of them: surfaces, on-colours, grid, selection, regions, focus, …) is
  derived for light, dark and high contrast (7:1). `light`/`dark` hold per-mode overrides by input or `PZ.theme.TOKENS`
  name. The game passes it whole: `PZ.theme.init({ prefs, seed: APP, theme: CONFIG.theme })`; `init({ tokens })` throws
  since 0.2.0. A colour that fails its pair is moved in lightness only and reported to the owner in `__qa.warnings`
  (never on the page), e.g. `CONFIG.theme.tile "#0a0a0a" was changed to "…" in light mode so text keeps 7:1 on it.
  Fix: use that colour, or one further from the ink.` Bright brand colours are fine as `fill`: a pink `#FF4F9A` or a
  lemon `#FFF27A` keeps its colour and gets an ink edge (core's proof). Write examples that already pass.
- Optional `story` key for story templates (craft/narrative-puzzles.md §5.2; see `story.md`).
- `rules.teamFeatures: false` in the gallery edition (SYNTHESIS §4.1).

## 4. `Engine.SPEC` and `PZ.config.check` (core/API.md §3.1)

Rule keys: `type` (`string|number|int|bool|array|object|color|any`), `required`, `default`, `min`/`max` (numbers, or
lengths in graphemes), `enum`, `pattern`, `hint` (plain words for the message), `items`, `props`, `unique` (`true` or a
key such as `'id'`), `check(v, root) → message | undefined` (runs after the other rules; the path is prefixed), `label`,
`example`. Unknown keys warn ("Did you mean …?"). Never throws on hostile input.

Message style, one sentence, path first: `CONFIG.rules.size must be a whole number from 4 to 7. It is 12.`
Content kits add a concrete fix: `CONFIG.puzzles[0].beds has 2 solutions. Fix: move row 1, column 2 from bed a to bed b.`
(gap-2 TL;DR 6). Every CONFIG path must be covered (check 54); a custom `check` should prove solvability/uniqueness of
hand-made content so a remixer's broken level is refused with a fix, never shipped.

`PZ.config.load(CONFIG, Engine.SPEC, {title, app})` runs check, sends warnings to `console.warn` and `__qa.warnings`, and
on errors draws the overlay and throws `PZ.config.STOP`, which `PZ.config.guard` swallows. The shipped page must have
**zero** warnings (check 54).

## 5. The error box (REMIX F5; check 23)

- The early trap in `<head>` records syntax errors with line numbers; with CONFIG before the core, line numbers stay exact
  (GF4 E6). `PZ.config.guard` shows the overlay: heading "<title> couldn't start", the list, technical details, Try again,
  Start fresh. It sets `data-ready="1"` and `data-state="error"`, never a blank page.
- **Copy for Claude** is core's (0.2.1): the box has a button that copies "Please fix these problems in my puzzle page …"
  plus the list, with an on-screen fallback when the clipboard is refused. Its words are `CONFIG.text.config` (`claude`,
  `copied`, `select`, `ask`). A 0.2.0 page's own copy of the button stands down; delete it (core/MIGRATION-0.2.1.md).
- Errors stop the game; warnings only inform, and only editors should see warning boxes (gate on
  `(await claude.use("user"))?.canEdit?.()`); warnings always go to `__qa.warnings`.
- Test with ≥8 fault fixtures (engine-test runs 9 generic ones; add your kit's own named errors in `selfTest`).

## 6. Empty state and the in-page maker (REMIX F6-F7; check 56)

- Content ships in CONFIG, never in `db`; a copy and a signed-out visitor get the full game; `PZ.config.empty` for
  legitimately empty content.
- Content templates ("my list in, puzzle out") ship a maker: validate with the same `check()`, then **Play** via a
  ≤120-char `#name` hash (e.g. base64url payload; longer content becomes a text code), **Copy for Claude** ("Add this
  puzzle to CONFIG.puzzles in my … page: {json}"), and **Save into this page** for owners only (needs `{artifact: {}}`;
  refused when shared publicly; hidden for view-only). Visitor-made content is labelled "Made by a visitor, not by
  @puzzle", rendered with `textContent`, blocklist-scanned, capped at 30 entries of 140 characters (check 57; digest-product R38).
- Codes for generated layouts carry the solved layout itself, not only a seed, and the decoder validates it (check 65).

## 7. The remix test (REMIX F9; check 55)

`node scripts/remix-test.mjs prompts --page page.html` prints the ten standard requests, how to run them and the rubric:

1 space themed · 2 Christmas version · 3 easier for kids · 4 brand colours #E4002B and #00205B · 5 translate to Spanish ·
6 bigger grid · 7 add 20 more levels · 8 team game · 9 add a timer · 10 use my own 12 words (one too long, one with a digit).

Run each in a **fresh** Claude with only the page and the request (no skill, no research). Score each with
`remix-test.mjs score <orig> <remixed> --request N --emu --ports A,B`, then judge Intent and Quality from the reply and
screenshots. Rubric: Intent, Still works, Scope, Quality, Metadata-and-guide, 0-2 each. A request passes at ≥8/10 with
Still works = 2 after ≤1 repair turn; a template passes at ≥8 of 10 requests, ≥6 first time, no silent failure.
Variants and releases run the smoke set (1, 3, 4, 5, 10) and need ≥4 of 5.

In the emulator, run click steps at viewport height 640 (clicks below page y ≈ 655 never reach the frame) and clear the
frame's partitioned storage between runs (REMIX F6, F11) — `emu-qa.mjs` does both.
