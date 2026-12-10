# Crossing Notes · engine notes for the Onion Skin build

Engine 1.0.0 → **1.1.0**. `GEN` stays `cn:g1`; the gift code format is unchanged.

## What changed

- **E1.** `progress(m, s)` is letters filled ÷ total; the new `letters(m, s)` gives the counts. Nothing exported counts right letters.
- **E2.** `unit` fires only when every square of a word is marked `c`, `r` or `g` (Check, Hint or Reveal confirmed it). Typing the last letter gives exactly `[{on:'solved'}]`.
- **E3.** The `TRIGGERS` comment and README §1.3 say so.
- **E4.** A no-leak probe covers 1,050 seeded states (7 grids × 3 assists × 50), comparing `progress`, `letters`, `events`, `outcome` and the cursor. A negative control restores the 1.0.0 leak; the probe and `selfTest` both catch it.
- **E5.** The decoder now skips `>`, soft hyphens, U+200B–200D, U+2060 and U+FEFF. 1.0.0 read a quoted demo code as "incomplete, 52 of 600"; it now opens.
- **E6.** The SPEC adds `text.page` (placeholders checked; `make` and `open` ≤ 18 characters). `theme` takes `band tile ink fill glow` as `#hex`, `oklch()` or `[L,C,h]`; each mode takes inputs or TOKENS names.
- **E7.** `selfTest` gains check 45, "no leak": 21/21.
- **Content.** C2 (week-1 hook); C3 (week-2 note, week-4 `in`, week-6 `step` and `helped`, word for word: the week-6 beat is 37 words, 76 with the note, 70 with help); C4, C7, C8.
- **Extra.** A check-kind hint's `n` now counts only the marks its own Check adds. Before, it counted wrong letters across the whole grid.
- **Old codes.** `test/old-codes.json` freezes four 1.0.0 codes (96–2,123 characters). Each opens as sent, lower-cased and email-quoted, and re-encodes byte for byte.
- **Goldens.** `make-goldens.js` reports **no golden changed**. Only the `engine` label in `goldens.json` moved (README §7.1).

## API for the UI

```js
Engine.letters(m, s)     // -> { filled, total }: meter, "28 of 42 letters", screen-reader text, share curve
Engine.progress(m, s)    // -> filled / total
Engine.events(m, a, b)   // unit only after Check/Hint/Reveal; progress keys follow letters filled
Engine.hint(m, s, view)  // check-kind: { kind, k, cells, n }; hintAction(h) is that word's Check
Engine.decodeGift(PZ.rng, pasted) // unchanged; reads quoted pastes
```

**`text.page`** (fill with `Engine.say`): `wrap{from,title}`, `wrapUrl{from,title,url}`, `copied{to}`, `copyFailed`, `held`, `full`, `checkBad{n}`, `checkBad1`, `checkGood`, `howItWorks`, `inline`, `make`, `open`, `journal`, `journalCount{n,total}`.

The play read-out is `say(text.counter, {letters: filled, max: total})`.

Draw right and wrong letters alike; show `unit` beats only in the journal.

**Theme.** The SPEC accepts the §3.2 values as written (`theme.dark.tile: 'oklch(.34 .014 80)'`). Through `PZ.theme.palette` they give one note: with the tile at L .34, dark ink `.95 .012 86` moves to `#ffffff` to keep 7:1. `content.js` has no theme values yet; the UI sets the world.

## Tests

| Run | Before | After |
|---|---|---|
| Full `run.js` | 152 | **167, 0 failed** |
| `run.js --quick` | 149 | 164 |
| `selfTest` | 20 | **21/21** |

`selfTest`: 13 ms Node, 18 ms Chromium, 62 ms at 4×. `engine-test.mjs`, CONFIG (0/0) and name-lint pass.

## Sizes

Bytes; stripped = `stripInline`.

| File | Raw | gzip | Stripped | Stripped gzip |
|---|---|---|---|---|
| engine.js | 91,846 | 30,389 | 80,777 | 25,598 |
| content.js | 19,327 | 6,832 | 17,291 | 6,090 |
| Total | 111,173 | 37,221 | 98,068 | 31,688 |

**Against the brief's estimates:**

- The engine is 78.9 KiB, 1.5 KiB over ≈ 77.4. The colour reader, `text.page` and the self-check add 2,007 B.
- Content is 16.9 KiB, 1.1 KiB under ≈ 18.0.
- Together they are 95.8 against 95.4 KiB.
