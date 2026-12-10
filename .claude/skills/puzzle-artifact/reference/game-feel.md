# Game feel: motion, sound, the win, hints, onboarding, share

Sources: `research/synthesis/digest-design.md` (GFX = `research/design/game-feel-and-ux.md`; PDT = `puzzle-design-theory.md`),
`research/craft/global-exemplars.md` (W-techniques, C-checks, POCs in `research/craft/poc/`), `research/craft/brightloom.md`,
`deep-time.md`, `sheet-city.md` (LESSONS sections), `core/API.md` §3.6 (`PZ.feel`). Quality bar checks 41-51, 66.

## 1. Feel budget (check 41)

- State changes in the same frame as the input; feedback ≤100 ms; nothing frequent takes >400 ms; input is never
  blocked except by the win flash. "Machines animate, humans are instant": the player's own move applies at once; changes
  made by the game (hint reveal, auto-fill, reset) tween 300-600 ms (brightloom lesson 8).
- A visible press of ≥2 px depth within one frame of `pointerdown`; release true to the material (global-exemplars C11, TL;DR 4).
- Core constants (`PZ.feel.MOTION`, ms): press 80, select 100, place 140, error 300, line 350, rippleStep 45, rippleMax 900,
  winSettle 150, winPanel 700; `PZ.feel.EASE`; SERIES default 180 ms `cubic-bezier(.2,.8,.2,1)`. Use these tokens; at most
  ~9 named durations/easings in a template (C12). Exits ≤ entries (about 0.75×).
- Frame-rate independent: time from the rAF timestamp; continuous follow `v += (t - v) * (1 - exp(-dt*k))`, k ≈ 6-9 for UI.
- No perpetual rAF loop; zero rAF callbacks while idle (check 46; C26).

## 2. Visible causality

- Consequences that span cells travel by grid distance at 30-70 ms per cell (core ripple 45 ms/ring), each target gets a
  short flash and a spring; numbers count or roll to the new value in ≤600 ms with tabular figures, never jump
  (global-exemplars TL;DR 3, C13-C14; sheet-city lessons 5-6; POC 03, 09).
- Destructive actions are visible reversals: New puzzle / Reset crossfade a snapshot ~1.1 s and leave an Undo chip ≥10 s
  (deep-time lessons 7-8; C17).

## 3. The win (check 42; global-exemplars TL;DR 6, C15-C16; POC 04)

Land → hold ≥100-150 ms (`winSettle`) → ripple across the board (each cell 1 → 1.08 → 1 over 320 ms, 45 ms per ring) →
resolving arpeggio → result card at ~700 ms (600-900) → focus on the primary next action. Total ≈2 s; a tap skips it;
no particle over any text box. Reduced motion: ~300 ms, no travel. Large boards: `max(700, 150 + maxDelay + 320)`.
Nothing is celebrated after Reveal or Solve: show a quieter "with help" ending. `PZ.feel.win({cellEl, rows, cols, from})`
then `PZ.shell.win({stats, share, link, code, next, revealed})` does this.

One **signature moment** per template, specific to its world (glaze chime, ink bleed, lantern halo): the best craft goes
there, everything else stays quiet (global-exemplars §6 step 6; C32).

## 4. Sound and haptics (check 44)

- Synthesized only (oscillators/noise, 0 asset bytes), created or resumed inside a click/keydown/pointerup, with a mute
  toggle; never the only feedback. Recipes: `PZ.feel.play('tap'|'place'|'remove'|'undo'|'error'|'hint'|'line'|'solve'|'edge')`.
- @puzzle default: sound on at 70% with mute persisting; haptics off by default (GFX calm bundle; check 44).
  The premium bar prefers sound off until the player turns it on (C20); if a template ships sound on, keep it gentle and
  say how to mute in Help. Peak ≤ −6 dBFS, no clipping; cap 8 voices; first audio ≤50 ms after input.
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
  words above the fold; after ~4-6 s idle a ghost demo plays on a copy of the piece, at most twice, cancelled within one
  frame by any input; contextual hints shown ≤2 times; no modal tutorial (global-exemplars TL;DR 2, C18; brightloom 4-5;
  deep-time 9-11; POC 05).
- Continue comes first: a returning player lands on their saved puzzle; finishing the daily shows "done for today".
- Retention without manipulation: "days played in the last 30" as the headline; no streak-loss copy, no streak
  notifications, no fake scarcity, no manufactured near-misses, no brain-health claims (digest-product R20-R24).

## 7. Share text (check 66; digest-product R26)

Opt-in from the result screen, non-modal, spoiler-free, URL-free by default, using the contrast glyph set, with title,
number, lane, time and honest help count, e.g. `Lantern Beds #39 · Thu 11 Feb · Standard 4:12 · no hints · ◆◆◇`.
`PZ.shell.shareText` / `shareGrid` default to these rules. Copy happens in the click via `clipboard.writeText`, with the
text shown selectably as a fallback.

## 8. Copy voice

Plain, present tense, second person, verb first then consequence, numbers with units, no exclamation marks, no emoji,
no engine jargon in toasts (pipeline, canvas, render, token…). An honest "How this works" line: how puzzles are made and
checked, and what Claude did (deep-time lesson 19; brightloom lesson 12; check 67).
