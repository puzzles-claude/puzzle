# Game feel: motion, sound, the win, hints, onboarding, share

Sources: `research/synthesis/digest-design.md` (GFX = `research/design/game-feel-and-ux.md`; PDT = `puzzle-design-theory.md`),
`research/craft/global-exemplars.md` (W-techniques, C-checks, POCs in `research/craft/poc/`), `research/craft/brightloom.md`,
`deep-time.md`, `sheet-city.md` (LESSONS sections), `core/API.md` §3.6 (`PZ.feel`). Quality bar checks 41-51, 66.

## 1. Feel budget (check 41)

- State changes in the same frame as the input; feedback ≤100 ms; nothing frequent takes >400 ms; input is never
  blocked except by the win flash. "Machines animate, humans are instant": the player's own move applies at once; changes
  made by the game (hint reveal, auto-fill, reset) tween 300-600 ms (brightloom lesson 8).
- A visible press of ≥2 px depth within one frame of `pointerdown`; release true to the material (global-exemplars C11, TL;DR 4).
- Core constants (`PZ.feel.MOTION`, ms, core 0.2): press 80, select 100, place 140, error 300, line 350, rippleStep 45,
  rippleMax 560, winSettle 120 (the held breath), winHold 300, winPanel 760, cardMax 800; `PZ.feel.EASE` (out
  `cubic-bezier(.16,1,.3,1)`); dialogs enter in 150 ms (opacity and an 8 px rise) and crossfade in 120 ms; keycaps travel
  2 px in 50 ms and spring back over 420 ms. Use these tokens; at most
  ~9 named durations/easings in a template (C12). Exits ≤ entries (about 0.75×).
- Frame-rate independent: time from the rAF timestamp; continuous follow `v += (t - v) * (1 - exp(-dt*k))`, k ≈ 6-9 for UI.
- No perpetual rAF loop; zero rAF callbacks while idle (check 46; C26).

## 2. Visible causality

- Consequences that span cells travel by grid distance at 30-70 ms per cell (`PZ.feel.rippleDelays`, 45 ms/ring), each
  target gets a short flash and a spring; numbers count or roll to the new value in ≤600 ms with tabular figures, never jump
  (global-exemplars TL;DR 3, C13-C14; sheet-city lessons 5-6; POC 03, 09).
- Destructive actions are visible reversals: New puzzle / Reset crossfade a snapshot ~1.1 s and leave an Undo chip ≥10 s
  (deep-time lessons 7-8; C17).

## 3. The win (check 42; global-exemplars TL;DR 6, C15-C16; POC 04)

The house style ("Light as material", `design-language.md` §4) celebrates with light, never confetti:
land → a **120 ms held breath** → the world's **light moment** (`ignite`, `expose`, `douse`, `sweep`, `stars`; about 1 s at
most) with the solve sound (if Sound is on) → the result card at **760 ms** (never after 800) → focus on the primary next
action. A tap or key skips straight to the card and is swallowed. Reduced motion: the lit end state at once, a 300 ms
hold, then the card. After it: zero running animations, the timer stopped, the board lit and still; a reload brings it
back lit with `PZ.feel.still`. Nothing is celebrated after Reveal or Solve: show a quieter "with help" ending.
`PZ.feel.win({cellEl, rows, cols, from, compose})` then `PZ.shell.win({kicker, line, stats, share, curve, link, code,
next, revealed})` does this; the card's figures count up, and on phones it is a bottom sheet that never covers the board.

One **signature moment** per template, specific to its world (the picture develops, lamps go out at morning, a
constellation draws): the best craft goes there, everything else stays quiet (global-exemplars §6 step 6; C32). The idle
demo (C18) is the only other light: `PZ.feel.demo`, at most twice on an untouched board, cancelled within one frame by any
input, then never again.

## 4. Sound and haptics (check 44)

- Synthesized only (oscillators/noise, 0 asset bytes), created or resumed inside a click/keydown/pointerup, with a mute
  toggle; never the only feedback. Recipes: `PZ.feel.play('tap'|'place'|'remove'|'undo'|'error'|'hint'|'line'|'solve'|'edge')`,
  from the optional `pz-sound` block (build-page adds it when the game calls `PZ.feel.play`); without it play is silent.
- @puzzle default (core 0.2, C20): **sound off until the player turns it on** in Settings (that click unlocks audio); no
  volume slider; haptics off by default. Peak ≤ −6 dBFS, no clipping; cap 8 voices; first audio ≤50 ms after input.
- Optional adaptive music: layers enter with progress, duck ≥6 dB after 6-10 s idle, no loop seam (C21; POC 07).

## 5. Hints and help offers (checks 24, 45, 50)

- Hint ladder from the solver trace: **Where** (region) → **Why** (rule/technique) → **Which** (cell) → **What** (the move)
  → **Check** (mark mistakes) → **Reveal**. A board with a wrong mark routes to Check, never to a hint built on it. Rung-2
  sentences ≤140 chars, naming regions by their visible label (gap-2 TL;DR 4-5).
- Hint cache: 3, refilling 1 per 30 s (GFX). Offers, never forced: after 90 s without progress, 3 errors in 60 s, or 6
  undos in 30 s; ≤1 offer per 2 min, ≤3 per puzzle; a purist toggle.
- Rule highlighting on, answer checking opt-in; errors explained in a sentence, not only colour.

## 6. Onboarding (checks 47-51)

- A new player finishes the first puzzle in under 60 s; the first is trivially easy; the default lane is Relaxed.
- First five levels: learn → develop → twist → mastery, ≤1 new concept each, concepts read from the solver trace;
  a concept first used in level 4 is reused at most once within five levels (`lintProgression`, PDT §7; gap-2 TL;DR 9).
- Teach in place: ≤45 characters of instruction before play (one verb chain, e.g. "Tap a cell, pick a number"), ≤25
  words above the fold (core's first frame: title, a hook of ≤12 words, the board); after a few seconds idle a light demo plays
  (`PZ.feel.demo`, the template lights one number's block), at most twice, cancelled within one frame by any input, zero
  animations afterwards; How to play has a worked-example tile; contextual hints shown ≤2 times; no modal tutorial (global-exemplars TL;DR 2, C18; brightloom 4-5;
  deep-time 9-11; POC 05).
- Continue comes first: a returning player lands on their saved puzzle; finishing the daily shows "done for today".
- Retention without manipulation: "days played in the last 30" as the headline; no streak-loss copy, no streak
  notifications, no fake scarcity, no manufactured near-misses, no brain-health claims (digest-product R20-R24).

## 7. Share text (check 66; digest-product R26)

Opt-in from the result screen, spoiler-free, URL-free by default, with title, number, time, honest help count and the
**light curve** (the shape of the solve: progress after each move, as `▁▂▄▆█`), never a grid of the board, e.g.
`Shade count #344 · 1:47 · 9 moves · 1 hint` then `▁▂▄▄▆██`. `PZ.shell.shareText({title, number, time, moves, hints, curve})`
does this; core 0.2 refuses a `grid`. Copy happens in the click via `clipboard.writeText`, with the
text shown selectably as a fallback.

## 8. Copy voice

Plain, present tense, second person, verb first then consequence, numbers with units, no exclamation marks, no emoji,
no engine jargon in toasts (pipeline, canvas, render, token…). An honest "How this works" line: how puzzles are made and
checked, and what Claude did (deep-time lesson 19; brightloom lesson 12; check 67).
