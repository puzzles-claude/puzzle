# Lantern Beds: engine notes for the Moth Book build

## What changed
- **E1.** `story` is now `notebook` in SPEC and CONFIG. `noteFor` keeps its logic; selfTest proof 9, the header and the tests are updated. `configHasStory(content.js)` is false, so the page gets no pz-story block. A leftover `CONFIG.story` warns as unread.
- **E2.** `notes[].tally` is optional: at most 24 characters, no links.
- **E3.** `SPEC.theme` takes `band`, `tile`, `ink`, `fill` and `glow` as colours (hex or `oklch()`). `light` and `dark` take an input or a TOKENS name, written as core reads it (`"region-1"`; `region1` is refused with that fix). `radius` runs 0–30. I also aligned `font` with core (one family, at most 40 characters). Fixtures 180 and 214 are unchanged.
- **E4.** The 30 J8 keys are in `TEXT.ui`, one line each.
- **J1–J9** are in content.js, word for word.
- **`weekdayGuard`** (new) gives the brief's weekday warning as a pure function.
- **No-leak test.** The same marks run against each puzzle and against a twin with a wrong stored solution. It covers view, conflicts, progress, status, the meter and isSolved. It caught both leaky mutants I tried.
- **Generator, GEN, POOL and goldens:** untouched.
- **CONFIG comments:** I removed their column padding (838 B) and kept every word.

## API for the UI
| call | returns |
|---|---|
| `Engine.noteFor(cfg.notebook, daily.number)` | `{id, a, b, tally?}`, or `null` for a preview or with notes off. Don't call it for tutorials, practice or codes. |
| `parseInt(note.tally, 10)` | the moth count (`"1 moth, 1 kind"` → 1); draw `min(count, lanterns)` moths |
| `Engine.weekdayGuard(PZ.rng, cfg.rules, cfg.notebook)` | `null`, or the exact warning; push it to `__qa.warnings` and the console |
| `Engine.fill(cfg.text.ui.key, vars)` | the filled text |
| `Engine.progress(s)` | `{lit, n, beds, solved}`. Meter: `solved ? 1 : Math.min(.92, lit / n)` |
| `Engine.daily(PZ.rng, key, rules)` | `{key, number, weekday, lane, seed}`. 2026-12-07 is night 1; the night's name is `text.lanes[lane]`. |
| `PZ.theme.init({prefs, theme: cfg.theme, regions: 4})` | `regions: 4` is required: with core's default 8, one dark pair fails the audit |

**UI slots:**
- `meter` {lit} {n}
- `kickerDaily` {n} {lane}
- `kickerPreview` and `kickerPractice` {lane}
- `kickerTutorial` {name} {i} {count}
- `kickerCode` {size}
- `morningTally` {tally}
- `logColophon` {done} {total}

**Input.** `apply` treats `primary` as `cycle` (empty → dot). Translate before you dispatch:
- `primary` → `{type: tool}`;
- `secondary` → the other mark;
- `clear` → `{type: 'set', value: 'empty'}`.

Pass `autoDots: lane.autoDots`.

**Still for the UI:**
- share and alt lines;
- hint-count words;
- loupe caption;
- the solve's live-region line;
- `PZ.config.qa({answer})`.

## Tests
| | groups | checks | time |
|---|---|---|---|
| before | 18 | 1,473 | 43.2 s |
| after | 18 | 1,510 | 43.9 s |

All pass. New tests:
- **config:** E1–E4, the theme audit, ink at 7:1;
- **daily:** the weekday lock, the guard, J5;
- **state:** no leak;
- **words:** the tally format, the hook, the card at most 60 words.

The size test now checks the brief's caps instead of "raw under 100 KiB".

`engine-test.mjs` on a scratch page passes: 0 fail, 0 warn.

## Sizes
| | raw | stripped | gzip |
|---|---|---|---|
| engine.js | 89,036 B | **74,554 B (72.8 of 73.5 KiB)** | 29,328 B raw / 23,111 B stripped |
| CONFIG block | **14,007 B (13.7 of 14.5 KiB)** | 11,563 B | 5,318 B |

Headroom is 0.7 KiB for the engine and 0.8 KiB for CONFIG.
