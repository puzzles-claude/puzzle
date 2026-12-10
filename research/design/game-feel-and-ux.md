# Game feel, feedback and UX patterns for calm puzzle artifacts

_Juice, micro-interactions, haptics, procedural sound, wordless onboarding, hints, undo, timers, win and share screens, dailies, streaks, settings and pause, for single-page puzzles in the claude.ai artifact frame (360 to 1240 px) · Researched 2026-12-10 · Confidence legend: **H** = primary source read in full, or measured here; **M** = primary read in part, a verbatim quote relayed by a secondary source, or measured only in emulation; **L** = inference or editorial judgement_

Companion code in this folder (original, tested): `game-feel-and-ux.sfx.js` (`PZSfx`, a Web Audio sound module with 11 recipes and no audio files; `node game-feel-and-ux.sfx.js` runs its self-test) and `game-feel-and-ux.ux.js` (`PZUx`, pure logic: motion tokens, error shake, win-ripple delays, spoiler-free share text, streak rules, a hint cache and a pausable timer; `node game-feel-and-ux.ux.js` runs its self-test).

Measurements made for this report: **[M1]** node 22.23.5 self-tests of both modules (the sound test uses a strict mock `AudioContext` that throws where the Web Audio spec requires it). **[M2]** every recipe rendered with `OfflineAudioContext` in headless Chrome 158.0.8127.88, measuring peak level and audible length. **[M3]** a cross-origin sandboxed iframe in headless Chrome 158 (Playwright 1.63.0), testing audio unlock, `navigator.vibrate`, `clipboard.writeText` and media queries before and after a real click. **[M4]** the report's JS snippets run in the same browser. **[M5]** (added in verification) an independent re-run of [M2]–[M4] with the same Chrome 158 build: re-rendered peaks differ from [M2] by up to 1.8 dB and the 12-sound stack figure did not reproduce (both corrected below); the [M3] iframe results and the [M4] dialog timings did reproduce. Headless desktop Chrome is not a phone, so treat [M3] as indicative.

Brand names (Wordle, Connections, Puzzmo, Cross|word, Duolingo, "Streak Freeze", 2048, NYT) appear only as evidence. Templates must not use them in names, copy or look.

---

## TL;DR

1. **Puzzle juice must explain the rules, not bury them.** The one juice study on a puzzle game (Juul & Begy 2016) found players *valued* juicy feedback, but it changed none of the measured experience constructs [S4] M. In an action RPG, medium and high juice beat both none and extreme [S2] M. Rule for @puzzle: every effect points at a rule event (placed, conflict, line done, solved), sized to its importance.
2. **Response budget: under 100 ms, eased, never blocking.** 0.1 s feels instantaneous [S6] H; simple feedback takes about 100 ms and 400 ms is "very slow" [S7] H. 2048 slides in 100 ms and pops in 200 ms [S10] H; Tatham's puzzles slide or rotate in 130 ms [S11] H. Animations jump to their end on new input; only the victory flash cannot be cancelled [S11] H.
3. **The win is a layered sequence of about 2 s**: the last piece lands (140 ms), a board ripple (≤ 900 ms), a rising pentatonic arpeggio, then the result dialog at about 700 ms ([M4]: 704 ms; 303 ms with reduced motion). No celebration after Solve or Reveal [S11] H.
4. **Vibration is an opt-in bonus on Android Chrome only.** Safari has no `navigator.vibrate`; Firefox removed it on desktop (129) and on Android it returns `true` without vibrating [S14] H. In a cross-origin iframe Chrome allows it only after the frame was tapped [S15] H [M3]. Use 10–20 ms pulses synced to the visual; prefer none over "buzzy" [S18] H.
5. **Synthesize sound, unlock it in the first gesture.** Unlock on `pointerup`/`keydown`/`click` [S40][S41] H; never ramp exponentially to 0 (the spec requires a `RangeError`) [S19] H. `PZSfx` gives 11 sounds peaking at −27.0 to −12.3 dBFS. Through its compressor at full volume, 12 overlapping sounds (the most its voice cap allows) peaked at −6.6 to −3.7 dBFS with no clipping. 12 identical wins started at the same instant reach −0.1 dBFS, but `play()`'s 35 ms same-sound gap prevents that case [M5] H (corrected in verification: the earlier figure was −7.9 dBFS). It unlocked inside a cross-origin iframe on the first click and played in that same click [M3][M5] H.
6. **Teach with the first five puzzles, not with text**: learn the mechanic, a harder use, "something crazy happens", then show mastery [S22] M. "The clearer and simpler the puzzle is, the more beautiful and strong that feeling of epiphany can be" [S23] H. No essential information in text alone [S35] H.
7. **Highlight rule breaks by default; check against the answer only on request.** Tatham marks only "obvious errors" that are "definitely an error (as opposed to merely not being finished yet)", and Net can delay loop warnings so they do not act "as a spoiler" [S12] H. Check, Autocheck and Reveal are separate opt-in tools at cell, word or puzzle level [S32] H.
8. **Hints: graduated, teaching, never charged in time.** Puzzmo says its 30 s penalty per hint "can be a deterrent" and players disliked it; v2 (Cross|word) is a cache of 3 that refills one every 30 s, chosen after two playtest rounds [S25] H. Revealing goes onto the undo chain and suppresses the win flash [S11][S12] H.
9. **Unlimited undo and redo; Restart is undoable.** Undo turns look-ahead puzzles into experiments and makes them accessible [S27] H. Restart "can be undone" and is never animated [S11][S12] H. Hint and mistake counters live outside undo [S40] H.
10. **Timers: optional, pausable, frozen at the solve.** 1 of Tatham's 40 games has a timer [S11] H; Adams says track time but never end the game on it [S27] H. Pause on hide, dialogs and idle; let players hide it [S32] H; freeze at first completion [S11] H. A real deadline must be adjustable or removable (WCAG 2.2.1) [S34] H.
11. **Share text: spoiler-free, no URL, plus a text alternative.** Players invented the emoji grid; Wardle left the URL off for looks and so the game would not push sharing [S29][S30] H. Screen readers read every emoji [S38] M. `clipboard.writeText` failed in a cross-origin iframe without `allow="clipboard-write"` [M3], so always show a selectable fallback.
12. **Dailies: local midnight, a few minutes, then stop.** "Just three minutes of your time a day" [S29] H. Wordle releases at local midnight and counts streaks by local day [S31] H; the NYT Crossword allows 48 h [S32] H.
13. **Streaks work, and harm.** Duolingo's streak animation lifted new learners' 7-day retention by 1.7%; allowing 2 freezes lifted daily actives by 0.38% [S33] H. Puzzmo calls streaks "a sort of unhealthy system" and lets you repair one by playing 3 days in a row [S26] H. Default: a soft streak with repair, no loss-framed copy.
14. **One settings panel everywhere**: sound (with volume), reduced motion (follows the OS, overridable), colour-blind-safe palette (shapes always), show timer, error checking mode, haptics (opt-in). About 8%, 5% and 4% of Caucasian, Asian and African men are red-green colour-blind [S36] H; colour may never be the only cue (WCAG 1.4.1) [S34] H.

---

## Findings

### 1. Game feel and juice, translated for calm puzzles

**Canonical sources.** Swink splits feel into Input, Response, Context, Polish, Metaphor and Rules; polish is "the interactive impression of physicality created by the harmony of animation, sounds, and effects with input-driven motion". His method: list the cues that sell a property (for "squishy": motion, touch, visual, sound) and build only those, because "polish is a notorious time sink" [S1] H. For @puzzle: pick one material per template (paper, wood, glass, ink) and derive its pop, sound and settle from it (L). Jonasson & Purho's *Juice it or lose it* (2012) adds layer after layer to a plain game ("keep adding juice") [S2] H. Nijman's *The Art of Screenshake* (2013) spends about 45 minutes on "30 minor tweaks", such as shaking "slightly in the opposite direction of the player's gunfire" and "a 33% chance of enemies exploding harmlessly" [S3] H, and flashing the enemy sprite white "for a frame or two" [S2] H. The talks were not watched for this report. Pichlmair & Johansen's survey of 200+ sources finds three intents: *physicality* (tuning) for predictability, *amplification* (juicing) for "clarity of feedback by communicating the importance of game events", and *support* (streamlining) so the game can "act on the intention of the player". They want shake to use "a carefully selected easing function in a semantically significant direction", not random jitter [S2] H.

**Evidence on dose.**

- **Juul & Begy (2016), a puzzle game:** juiciness "was perceived as important to the players but had no impact on the measured constructs of experience such as ease of use" [S4] M. An abstract seen only in search results adds that players rated the juicy version higher but performed worse in it [S43] [snippet] L.
- **Kao (2020):** "medium and high levels of juiciness outperformed extreme levels and the absence of juiciness" [S2] M.
- **Hicks et al. (action, arcade, shooter):** juice raised "meaning and curiosity" but "did not impact performance" [S4] M.
- **Sound designers:** "You can over juice as well"; repeated sounds need variation so "there's no ear fatigue" [S4] H.
- **Haptics:** juicy haptics improved player experience; haptic and visual embellishments "should be synchronized exactly" [S5] H.
- **Clarity cost:** "Juice-rich interaction makes it hard to learn what aspects of interactivity have mechanical importance", because decoding the system "is cumbersome, when the whole screen is filled with wobbling particle effects" [S2] H. A deduction puzzle *is* decoding a system, so this cost is higher for puzzles (L).

**Synthesis (L).** A five-step intensity ladder: tick < place < conflict < line complete < solved. Nothing below "solved" moves more than the piece itself, and only the win moves the whole board.

| Action-game technique | Calm-puzzle equivalent (defaults L unless cited) |
|---|---|
| Screen shake | No board shake. Shake only the offending piece or row: 6 px, 3 decaying cycles, 300 ms (`PZUx.shakeKeyframes`); off under reduced motion |
| Hit-stop | A 150 ms "settle" between the last move landing and the win cascade, so cause reads before celebration |
| White hit-flash [S2] | Tint the affected cell or line, 100 ms in and 250 ms out; never > 3 flashes per second (WCAG 2.3.1) [S34] |
| Particles | Only on line complete or solve: 6–12 particles, 400–600 ms, travel ≤ 1 cell |
| Recoil | Press feedback: scale 0.96, 80 ms |
| Permanence [S3] | Solved regions keep a calm finished state |
| Squash and stretch | Placement overshoot 0.85 → 1, 140 ms, easeOutBack `cubic-bezier(0.34, 1.56, 0.64, 1)` [S9] |
| Coyote time, input buffering [S2] | Forgiving input: hit areas ≥ 44 px; 6–10 px before a tap becomes a drag; ignore a duplicate tap within 250 ms |

### 2. Timing and easing

| Fact | Value | Source |
|---|---|---|
| Instantaneous / flow / attention | 0.1 s / 1 s / 10 s; animate "according to a real-time clock" | [S6] H |
| Simple feedback; larger change (modal) | ~100 ms; 200–300 ms | [S7] H |
| Ceiling | "100–400 ms is appropriate, with 400ms being a very slow animation"; 500 ms is "a real drag" | [S7] H |
| Enter vs exit; frequency | entering slightly longer than exiting; "the more frequent the animation, the more subtle" and shorter; ease-out by default; ease-in is "sometimes used for elements leaving the screen" but "can feel unresponsive"; linear "looks weird" (corrected in verification: it said "ease-in to leave") | [S7] H |

Material 3 tokens [S8] H: durations short 50/100/150/200 ms, medium 250/300/350/400, long 450–600, extra-long 700–1000; emphasized `cubic-bezier(0.2, 0, 0, 1)`, emphasized-decelerate `cubic-bezier(0.05, 0.7, 0.1, 1)`, emphasized-accelerate `cubic-bezier(0.3, 0, 0.8, 0.15)`. From easings.net [S9] H: easeOutCubic `(0.33, 1, 0.68, 1)`, easeOutQuint `(0.22, 1, 0.36, 1)`, easeOutBack `(0.34, 1.56, 0.64, 1)`, easeInOutBack `(0.68, -0.6, 0.32, 1.6)`. Elastic and bounce curves need CSS `linear()` (Chrome 113, Firefox 112, Safari 17.2 [S14] H) or keyframes.

**What acclaimed puzzle code does:**

| Game | Event | Timing |
|---|---|---|
| 2048 (`main.scss`, MIT) [S10] H | slide | 100 ms `ease-in-out` |
| | new tile | scale 0 → 1, 200 ms, after a 100 ms delay (waits for the slide) |
| | merge pop | scale 0 → 1.2 → 1, 200 ms, after 100 ms |
| | "+N" score | rises 75 px and fades, 600 ms `ease-in` |
| | win / game-over overlay | 800 ms fade after a 1,200 ms delay |
| Tatham (source 20261129) [S11] H | slide / rotate (Fifteen, Sixteen, Netslide, Untangle, Net) | 0.13 s; Flip 0.25 s |
| | completion flash | 0.13 s (Pattern, Rect, Dominosa) · 0.3 s (Light Up, Tents, Slant) · 0.4 s (Solo, Keen, Towers, Unequal) · 0.5 s (Loopy, Pearl, Bridges, Tracks) · 0.7 s (Singles, Range, Magnets, Undead) |
| | Net ripple | rings by Chebyshev distance from the cursor; ring *d* toggles on frames *d*..*d*+3; 70 ms frames; total 0.07 × (max(w,h)+4) s = 0.63 s on 5×5 |
| | Mines | win flash 2 × 0.13 s, death flash 3 × 0.13 s, in different colours |

Tatham's rules [S11] H, to adopt as written: "Move animations do not inhibit further input events"; if the player keeps going "the display will jump straight to the final state". A flash "is *not* interrupted by further user interface activity … The only thing which will rush a flash to completion is another flash" (Net players lock the last tile out of habit, which used to cancel the victory flash). "State changes as a result of a Restart operation are never animated." No flash after Solve: Solo's `flash_length()` checks a `cheated` flag that Solve sets, and Net and Mines check an equivalent `used_solve` flag (the two names appear in 18 and 14 game files; clarified in verification, where the report named only `cheated`). Animations also run backwards on undo: "Failing to animate undo properly seems to be a common error."

### 3. Micro-interaction library

Durations from `PZUx.MOTION`, sounds from `PZSfx` (levels from [M2]); haptic values are editorial (L).

| Interaction | Visual | Reduced motion | Sound | Haptic | A11y |
|---|---|---|---|---|---|
| Press | scale 0.96, 80 ms; visible `:focus-visible` ring | colour only | — | — | ring ≥ 3:1 [S34] |
| Select / cursor | highlight fade 100 ms | same fade | `tick` −27 dBFS, 15 ms | — | roving tabindex |
| Place | scale 0.85 → 1, 140 ms easeOutBack | instant | `place` −15.4 dBFS, 65 ms; `step` climbs the pentatonic on a run of correct moves | 10 ms | announce "A3: 5" |
| Remove | fade out 100 ms (exits faster) | instant | `remove` −18 dBFS | — | announce "A3 cleared" |
| Blocked move | piece shakes 300 ms, then tint 250 ms | tint + icon | `error` −14.6 dBFS low "bonk", 113 ms | 12, gap 60, 12 ms | status text: "Two 5s in row 3" |
| Rule conflict | outline **plus** a non-colour mark (stripe or "!") on every conflicting cell within 100 ms | same, static | none, or `error` when new | — | never colour alone (1.4.1) [S34] |
| Line complete | 350 ms glow sweep, ~25 ms per cell | one 150 ms fade | `chime`, `step` = combo count | 15 ms | announce "Row 4 complete" |
| Undo / redo | the move's own animation, reversed | instant | `undo`/`redo` −20 dBFS, 110 ms | — | announce what changed |
| Hint | target region pulses 2 × 400 ms | static outline | `hint` −24 dBFS | — | text in a live region |
| Solved | §4 | §4 | `win` −12.3 dBFS, 1.4 s | 15, 60, 15, 60, 30 ms | announce time; focus dialog |
| Dead end | board desaturates 300 ms; Undo and Restart pulse once | desaturate | `stuck` −20 dBFS | — | "No moves left. Undo or restart." |

```css
:root { --pz-ease-out: cubic-bezier(0.2, 0, 0, 1); --pz-ease-back: cubic-bezier(0.34, 1.56, 0.64, 1); }
.cell { transition: background-color 100ms var(--pz-ease-out), transform 80ms var(--pz-ease-out); }
.cell:active { transform: scale(0.96); }
.cell.just-placed { animation: pz-place 140ms var(--pz-ease-back); }
@keyframes pz-place { from { transform: scale(0.85); } to { transform: scale(1); } }
.cell.conflict { box-shadow: inset 0 0 0 2px var(--pz-error);
  background-image: repeating-linear-gradient(45deg, transparent 0 6px, var(--pz-error-weak) 6px 8px); }
@media (prefers-reduced-motion: reduce) {
  .cell, .cell.just-placed { animation: none; transition: background-color 100ms linear; }
  .cell:active { transform: none; }
}
```

The platform rule is the same: "One purposeful motion, tied to the picture or the person's action; complete at rest, off under prefers-reduced-motion" [S41] H. In [M3], emulated `prefers-reduced-motion` and `prefers-color-scheme` on the parent were visible inside the cross-origin iframe (M).

### 4. The win sequence

Remembered pain follows the peak and the last 3 minutes, not the duration (colonoscopy n = 154, lithotripsy n = 133) [S37] H. Applying this to puzzle endings is inference (L), but it argues for polishing the last 2 seconds and softening failure endings.

| t (ms) | Board | Sound | UI |
|---|---|---|---|
| 0 | last move lands; `timer.complete()` freezes the time [S11] | `place` | input stays live; the flash cannot be cancelled [S11] |
| 150 | ripple from the last-moved cell: scale 1 → 1.08 → 1 over 320 ms, 45 ms per Chebyshev ring, ≤ 900 ms total | `win`: C5 D5 E5 G5 A5 C6, 85 ms apart, top note held over a soft G4 | — |
| ~700 | ripple finishing | tail | result `<dialog>` opens (250 ms, emphasized-decelerate); focus moves into it |
| reduced motion | all cells brighten once together, 300 ms | same | dialog at ~300 ms |
| after Solve/Reveal | no ripple, no arpeggio | — | dialog says "Revealed", neutrally |

Note (added in verification, L): the fixed 700 ms panel delay only lets the ripple finish on small boards. The ripple ends at 150 + max(delays) + 320 ms: 560 ms on a 5×5 board from the centre, but 1,100 ms on a 15×15 board from a corner. On large boards, open the panel at `Math.max(700, 150 + Math.max(...delays) + 320)` ms, or the modal covers the ripple halfway through.

```js
// Ripple + arpeggio + result dialog. Needs PZUx and PZSfx. Tested in [M4].
async function playWin({ cells, w, h, last, sfx, reduced, panel }) {
  const delays = PZUx.rippleDelays(w, h, last.x, last.y, { reduced });
  if (sfx) sfx.play('win', { delay: 0.15 });
  const anims = cells.map((el, i) => reduced
    ? el.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.2)' }, { filter: 'brightness(1)' }],
                 { duration: 300 })
    : el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: 0.4 }, { transform: 'scale(1)' }],
                 { duration: 320, delay: 150 + delays[i], easing: PZUx.EASE.out }));
  await new Promise(r => setTimeout(r, reduced ? 300 : PZUx.MOTION.winPanelDelay.ms));
  if (panel && !panel.open) panel.showModal();   // <dialog>; alert()/confirm() are blocked
  return Promise.all(anims.map(a => a.finished));
}
```

The result panel (L, drawn from [S29][S31][S32]): time (if timing is on), moves, hints and mistakes stated neutrally; played, solve rate, current and best streak and a time histogram; **Copy result** (§12); **Next** or "Come back tomorrow" with a countdown; **Review**, which closes the panel and leaves the solved board visible. No upsell or "rate us".

### 5. Haptics and the Vibration API in an iframe

| Engine | `navigator.vibrate` | Source |
|---|---|---|
| Chrome / WebView, Android | since 32; needs a user gesture from 60 (else returns `false`); blocked in cross-origin iframes from 55; "As of Chrome 57 this is relaxed to allow vibration after the user has tapped on the frame" | [S14][S15] H |
| Chrome 158 desktop, headless | `false` at load with "Blocked call to navigator.vibrate inside a cross-origin iframe because the frame has never been activated by the user"; `true` after a click (no motor, so `true` ≠ vibration) | [M3] H |
| Firefox | removed on desktop in 129; Android "returns `true`, but no vibration takes place" | [S14] H |
| Safari macOS / iOS | not supported | [S14] H |
| MDN | "Sticky user activation is required"; silent or Do Not Disturb may suppress it | [S13] H |

**The iOS trick is not usable.** Safari 18 "Added haptic feedback for `<input type=checkbox switch>` on iOS" [S16] H, and the `ios-haptics` library clicked a hidden switch to trigger it from script. Its v3.1.1 README (June 2026) said this "only works on ios 17.4 to 26.4, as apple patched it in ios 26.5" [S17] M. **(Corrected in verification:** that is not the current README. From v3.2.0 (2026-09-22) to the latest, v3.3.0 (2026-10-25), the note is gone. The library now lays a transparent `<label>` over the element so that a real tap is forwarded to the hidden switch "as a trusted click" [S44] M. The README does not say which iOS versions this works on, and it was not tested here.) Templates should still not use it. It relies on undocumented behaviour, puts an invisible form control in the way of assistive technology, and its first method was already patched once (L).

**Design rules.** Prefer none over buzzy ("choose no haptics"), and make frequent events the subtlest [S18] H. Sync exactly with the visual [S5] H. Offer a toggle [S35] H. Pattern (L): haptics off by default; turning the toggle on calls `navigator.vibrate(20)` in that click, so the player learns whether the device buzzes (detection is impossible, since Firefox Android returns `true`). Never vibrate on ticks or cursor moves.

```js
const canTryVibrate = typeof navigator.vibrate === 'function';
function haptic(pattern) { if (settings.haptics && canTryVibrate) try { navigator.vibrate(pattern); } catch (_) {} }
```

### 6. Sound

**Principles.** Every sound duplicates a visual; distinct events get distinct sounds; sound has its own volume control [S35] H. Frequent sounds are the quietest and get random micro-variation against "ear fatigue" [S4] H. A tonal effect that "falls in tune with the background music … feels really cool" [S4] H; a major pentatonic has no semitone clashes, so ladders and arpeggios cannot sound wrong (L, music theory). Error sounds inform rather than scold: low, short, muffled, never a buzzer (L).

**Web Audio rules for artifacts.**

| Rule | Detail | Source |
|---|---|---|
| Activation | a context may need sticky activation to be "allowed to start"; Safari: "New audio contexts are suspended until the `resume()` method is called via user action" | [S19][S14] H |
| Events | touch activates on `pointerup`/`touchend`, so unlock on `pointerup`, `keydown`, `click`; platform: "only from a click handler, and catch a refusal" | [S40][S41] H |
| States | `suspended`, `running`, `closed`, `interrupted`; resume on the next gesture | [S19] H |
| Ramps | `exponentialRampToValueAtTime(0)`: "A RangeError exception MUST be thrown"; ramp to 1e-4 instead | [S19] H |
| Sequencing | schedule on `ctx.currentTime`; look-ahead scheduler with a 25 ms timer and 100 ms horizon | [S20] H |
| Iframe | a `PZSfx` context went none → `running` on the first real click in a cross-origin sandboxed iframe | [M3] H |
| Hidden page | "Most browsers stop sending `requestAnimationFrame()` callbacks to background tabs or hidden `<iframe>`s"; timers are throttled | [S39] H |

**`PZSfx` recipes** (peaks re-measured in verification [M5] H; single sounds rendered straight to the output at 48 kHz, intensity 1, step 0; the [M2] values differed by 0.1 to 1.8 dB):

| Name | Use | Construction | Peak dBFS | Audible |
|---|---|---|---|---|
| `tick` | cursor, mark | band-passed noise at 3.2 kHz, 30 ms | −27.0 | 16 ms |
| `pick` | select | triangle 520 → 640 Hz | −17.4 | 51 ms |
| `place` | fill, drop | sine 0.75f → 1.5f in 45 ms + 12 ms high-passed click; f follows pentatonic `step` | −15.4 | 64 ms |
| `remove` | erase | sine 700 → 330 Hz | −17.9 | 56 ms |
| `undo` / `redo` | history | two triangle notes E5→C5 / C5→E5 | −20.3 / −20.4 | 112 ms |
| `error` | blocked move | sine 196 → 147 Hz + triangle 208 → 156 Hz, low-passed at 900 Hz | −14.6 | 113 ms |
| `hint` | hint | C6 E6 G6, 45 ms apart | −23.8 | 182 ms |
| `chime` | line complete | 3 harmonic partials; pentatonic `step` from C5 | −14.6 | 381 ms |
| `win` | solved | 6-note arpeggio + G4 pad | −12.3 | 1,396 ms |
| `stuck` | dead end | G4 → E4 | −20.2 | 335 ms |
| 12 overlapping, staggered 36 ms (what the controller allows) | worst case | master gain 0.9 (volume 1.0) → compressor (−18 dB, 4:1) | −6.6 (11 recipes + `win`) to −3.7 (12 × `win`); −6.6 for 12 × `win` at the default volume 0.7 | — |
| 12 × `win` at the same instant (blocked by the 35 ms gap) | stress only | same chain | −0.1, no clipping | — |

(Corrected in verification: the earlier stack figure, "12 at once: −7.9 dBFS", did not reproduce. Headroom at full volume is 4 to 7 dB, not 8. The compressor is not a brick-wall limiter, so keep `maxGain` ≤ 0.9.)

The controller (`createSfx`) adds ±12 cents of detune to non-melodic sounds, a 35 ms same-sound gap, a 12-voice cap and a squared volume taper. `play()` is a silent no-op before unlock, when muted, or when the page is hidden. **Bug fixed in verification:** `chime` (and so `win`) returned its shortest partial and `error` its shorter voice. The voice counter (`onended`) therefore released `win` after 0.98 s, while it really sounds until 1.76 s, and the 12-voice cap under-counted. The recipes now return the voice that stops last, and the self-test asserts it.

```js
const sfx = PZSfx.createSfx({ volume: settings.volume, muted: !settings.sound }); // unlocks itself on first gesture
board.onPlace = (cell, run) => { sfx.play('place', { step: Math.min(run, 9) }); haptic(10); };
board.onLineDone = (n) => sfx.play('chime', { step: n });
soundToggle.onclick = () => { settings.sound = !settings.sound; sfx.muted = !settings.sound; sfx.unlock(); };
```

**ZzFX** (Frank Force, MIT) is "Less than 1 kilobyte when compressed", has "20 controllable parameters" and a web sound designer [S21] H. Its source defaults to `randomness = .05` (±5% pitch) and 44,100 Hz, and creates `new AudioContext` at load, so in the frame call `resume()` inside the first click (L, from [S19][S41]). It suits prototyping from exported one-liners. `PZSfx` is preferred for templates because it is scale-aware, rate-limited and quiet by default (L).

### 7. Wordless onboarding

- **Hayashida (Super Mario 3D Land):** "First, you have to learn how to use that gameplay mechanic, and then the stage will offer you a slightly more complicated scenario … And then the next step is something crazy happens … And then you get to demonstrate, finally, what sort of mastery you've gained over it", likened to *kishōtenketsu* in four-panel comics [S22] M.
- **Blow:** clarity and simplicity make the epiphany; puzzles should be "about something real and something specific", not an "arbitrary challenge" [S23] H.
- **Gage:** "Every game I design is meant to be a sandbox … someone coming in should just feel comfortable playing around"; "how do I support the player who has nothing?" [S24] H.
- **Wardle:** guessing a word you have never heard of makes you "feel like you've been cheated by the game", so he filtered to known words [S29] H. Early puzzles must use only knowledge players already have (L).
- **Game Accessibility Guidelines:** "Include interactive tutorials"; "Ensure no essential information (especially instructions) is conveyed by text alone"; "Include a means of practicing without failure"; "Allow all narrative and instructions to be replayed" [S35] H.
- **MagicalTimeBean:** puzzles are reparable (Type 1), consequence-based with plan, execute, restart (Type 2), or mixed (Type 3), which "takes the most brainpower and shouldn't be foisted on the player in the first ten minutes" [S28] H.

**The first-five ramp (L):**

| # | Goal | Construction | UI |
|---|---|---|---|
| 0 | What can I touch? | 1–2 moves; the only interactive element pulses twice, then stops; every action moves towards the solution | no text, or a 2–4 word goal ("Fill every row") |
| 1 | Learn rule A | exactly one legal move each step | conflicts show instantly, so the rule is learned by bumping into it |
| 2 | Develop | 2–3 steps of reasoning, small board | — |
| 3 | Twist | rule A in an unexpected setting, or rule B | — |
| 4 | Mastery | a normal easy puzzle | full UI (hints, timer) appears now |

Extras (L): after 6–8 s idle on puzzles 0–1, a translucent "ghost hand" shows the first move (at most twice; a static arrow under reduced motion). Show what "solved" looks like; the engineering report cites a postmortem whose top failure was "no indication of success or failure" [S40] H. Keep full rules in a "How to play" `<dialog>`, always reachable. Make Restart prominent in Type 2 levels.

### 8. Errors and checking modes

| Mode | Compares against | Example |
|---|---|---|
| **Rule-violation highlighting** (default on) | the visible grid and rules only, so it reveals nothing hidden | Light Up: "The game will highlight obvious errors in red" [S12] H |
| **Definitely-wrong only** | rules plus provable dead ends | Bridges flags a shortfall only if it "is definitely an error (as opposed to merely not being finished yet)" [S12] H |
| **Spoiler-aware** | as above, delayed until local completion | Net: highlight a loop only when all its tiles are locked, which "avoids the loop highlighting acting as a spoiler" [S12] H |
| **Check** (on demand) | the stored solution, by cell, word or puzzle | NYT Crossword [S32] H |
| **Autocheck** | the stored solution after every entry | "automatically check each square as you input a letter" [S32] H |
| **Reveal / Solve** | shows the answer | [S32][S12] H |

Rules (L unless cited): default rules highlighting on, answer checking off. Never leave a full but wrong board silent; on the NYT, no congratulations "means there is at least one incorrectly filled square" [S32] H. Say "Not quite: 3 cells are wrong" (a count only) and offer **Check**. Keep mistake limits ("3 strikes") for an opt-in strict mode, since practice without failure is an accessibility guideline [S35] H. Forgiving input: a near-miss tap goes to the nearest cell; a drag that leaves and re-enters continues the same stroke; long-press (touch) or right-click (desktop) enters pencil marks, as in Tatham's Solo [S12] H; destructive actions confirm in a `<dialog>`, because `confirm()` returns `false` in the frame [S40] H.

### 9. Hint systems

Puzzmo's hint style guide [S25] H: a hint seeker "is presumed to be stumped by the original clue and seeks an easier alternative"; the hint must not be "too much of a 'gimme'", must "not make the solver feel like they are cheating", must not be "too similar to the original clue", "should not rely on trivia, nor should it attempt to be clever or misdirecting", and for trivia gives "all or some of the answer". The aim: "to minimize the chance that the solver who has requested the hint gains no information from the hint". "We want you to use the hints!"

The economy [S25] H (Cross|word only): v1 added 30 s per hint. Puzzmo says this "can be a deterrant [sic] to clicking the hint button" and can make a solve feel "lesser", and players said they did not like being penalised. v2: "Every player starts with a full cache of three hints … If the cache is empty, hints replenish after a 30 second waiting period. If the cache has 1 or 2 hints, a hint is added every 30 seconds for a maximum of 3." A per-hint cooldown without a cache tested "less enjoyable". Puzzmo also dropped a lowest-hint-usage stat: "We try to avoid enabling any stats of this nature". `PZUx.createHintCache()` implements v2 and its refill timing is tested [M1].

Other precedents: Puzzled Pint hints are "graduated from gentle nudges to full solutions" [S42] H. Tatham's Solve "adds the solved state to the end of the undo chain", so the player "can just press Undo" to resume [S12] H. NYT solves with Check or Reveal get a blue star instead of gold [S32] H.

**The @puzzle hint ladder (L; needs a solver that names its deductions):**

| Level | Shows | Example (Latin square) |
|---|---|---|
| 1 Where | a region | "Look at row 3." |
| 2 Why | the rule or technique | "Row 3 is missing one number that fits in only one place." |
| 3 Which | the cell | C3 pulses |
| 4 What | value plus reason | "C3 = 4: 1, 2 and 3 are already in row 3." Marks the solve "with help" |
| Check | wrong cells, count first then positions | "2 cells are wrong" → "Show them" |
| Reveal all | the solution, onto the undo chain | no win flash |

Each level is one tap from the last, and the panel says what the next tap gives. Hints are always valid for the current board: if an entry is already wrong, level 1 says "Something on the board is wrong" and offers Check. Hint and mistake counts live outside undo [S40] and appear neutrally on the result. Owner copies may use `sample` to phrase a hint, only from the solver's deduction, never to deduce (L).

### 10. Undo, redo and restart

Evidence: Adams: undo "allows the player to experiment … It permits an empirical, investigative approach", and "Undo/redo is an important part of making such games accessible to non-hardcore puzzle-players"; a no-undo "nightmare mode" belongs only as an option; Sokoban-style save points spare players repeating "easy, obvious moves" [S27] H. Tatham: undo goes "back to the start of the session"; Load/Save "preserve your entire game history"; Restart "(This can be undone.)" and is never animated; Solve goes onto the undo chain [S12][S11] H. MagicalTimeBean adds a restart hotkey because "restarting is a way of life for some of these puzzles and is nothing to be ashamed of" [S28] H. A whole drag is one undo step and the cursor stays out of undo [S40] H.

Specifics (L): Undo, Redo and Restart sit at the bottom on phones, each ≥ 44 px; Undo is disabled, not hidden, at the start. Restart is undoable, so a toast ("Restarted · Undo") replaces a confirmation dialog. Keys: Ctrl/Cmd+Z undo; Ctrl/Cmd+Shift+Z and Ctrl+Y redo; U/R when no text field has focus. Never bind Ctrl+R: Tatham uses it for Redo [S12], but browsers reload on it. Holding Undo repeats at 8–10 steps/s after 400 ms, with ticks rate-limited by `PZSfx`. Optional checkpoints suit long Sokoban-like levels [S27].

### 11. Timers, scoring and pressure

Evidence: only Mines, of Tatham's 40 games, has a timer [S11] H. Adams: "avoid time limits … don't halt the game" [S27] H. The NYT Crossword timer pauses with a button or "leaving the puzzle", and "Show Timer" can be turned off [S32] H. Tatham freezes the timer at first completion "so that the user can undo back through their solution process without altering their time" [S11] H. WCAG 2.2.1 (level A): a time limit must be removable, adjustable to ≥ 10×, or extendable (warning, ≥ 20 s to respond, ≥ 10 extensions), unless essential [S34] H. GAG: "Do not make precise timing essential to gameplay" [S35] H.

| Mode (L) | Timer | Use |
|---|---|---|
| Relaxed (default) | small, muted, hideable, never a limit | all logic templates |
| Timed / daily | visible; pauses on hide, dialogs and 60 s idle | comparison, dailies |
| Countdown | real limit; must offer off, ×10 or extend | only where speed *is* the fun |

```js
const timer = PZUx.createPlayTimer();   // start/pause/resume/complete/elapsed/toJSON/restore
let idle;
function onBoardInput() { timer.resume(); clearTimeout(idle); idle = setTimeout(() => timer.pause(), 60000); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { timer.pause(); save(); } });
board.addEventListener('pointerdown', onBoardInput);
board.addEventListener('keydown', onBoardInput);
```

Persist `toJSON()` in the save; record time even while the timer is hidden. Timed modes cover the board when paused ("Paused · tap to continue"); relaxed mode never does (L).

### 12. Win screens and spoiler-free share strings

The grid's origin: a player "goes to the emoji keyboard and types out the grid … And I see a bunch of other people popping up, doing the same thing … So I implemented it" [S29] H. The early sharers were in New Zealand; Wardle: it "just leaves the colours and it's a way for you to share how you did without ruining the game for others" [S30] H. He left the URL off: with a link it "kind of looks crappy", and he did not want a game with "an agenda to get you to share" [S29] H.

Rules (L unless cited):

1. **Spoiler-free by construction**: per-step feedback or per-region status only, never letters, numbers or positions. `PZUx.shareText` throws on unknown tokens, so an answer cannot leak by accident [M1].
2. **Header**: `Lattice #42 · 3/6 · 2:05 · 1 hint`.
3. **No URL by default**; the platform's `<claude-share>` control handles links [S41].
4. **Text alternative**: assistive technology "reads each and every emoticon. Inline. All of them" [S38] M. Show `shareText().alt` ("Lattice #42: solved in 3 of 6 tries, time 2:05, 1 hint.") and offer "Copy as text".
5. **Colour-blind palette**: orange/blue squares when the setting is on (`palette: 'contrast'`); Wordle's High Contrast Mode exists "for contrast and color blindness improvements" [S31] H.
6. **Basic squares only**: U+1F7E9, U+1F7E8, U+2B1C, U+2B1B, U+1F7E7, U+1F7E6.

**Clipboard.** Browser data: Chrome (from 107), Firefox and Safari all require `writeText` to run in a user gesture [S14] H, and the platform refuses Web Share [S41] H. In [M3], `writeText` inside a real click in a cross-origin iframe was rejected with `NotAllowedError` ("blocked because of a permissions policy") unless the iframe had `allow="clipboard-write"`. A fallback is mandatory:

```js
// Call inside the click handler itself. Fallback path tested in [M4].
async function copyResult(btn, text, fallback /* <textarea hidden readonly> */) {
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; return true; }
  catch (e) { fallback.value = text; fallback.hidden = false; fallback.focus(); fallback.select();
              btn.textContent = 'Select and copy'; return false; }
}
```

### 13. Daily-puzzle UX

| Pattern | Evidence |
|---|---|
| One puzzle a day, the same for everyone, then stop; the limit "very subtly introduced a social element" | Wardle [S29] H |
| Release at local midnight; streak = consecutive wins; solving after midnight breaks it | Wordle [S31] H |
| A 48 h window still counts for the streak | NYT Crossword [S32] H |
| Stats: Played, Win %, Current Streak, Max Streak, guess distribution; archive plays count for logged-in subscribers | Wordle [S31] H |
| A daily set of 2, 4 or 6 puzzles with one prominent site-wide streak (first 2 count); combined leaderboards had become "meaner and meaner" as games were added | Puzzmo [S26] H |
| Day numbers from `Date.UTC(y, m, d)` on the local date; dividing local milliseconds broke on DST days | engineering [S40] H |

Screen states (L): **Unplayed** ("#42 · Tuesday"); **In progress** (restored, timer paused until the first input); **Solved** (board stays visible with the result panel, Copy and "Next puzzle in 7:42:10", ticking only while visible); **Missed days** (a calendar strip; archive plays labelled and never counted towards the streak). Public viewers only have `localStorage`, which may throw; signed-in copy owners can use `db` [S41] H.

### 14. Streaks

Evidence:

- **Duolingo, own data** [S33] H: the streak animation "increased the likelihood a brand new learner was still using Duolingo 7 days later by +1.7%". Equipping "up to two" freezes raised daily active learners by +0.38%. 7-day-streak learners are "3.6 times" more likely to finish a course (correlation). Duolingo also cites a "slack" study.
- **The downside, from Duolingo itself:** the streak relies on "loss aversion", and "the fear of losing a streak could prevent learners from even attempting one" [S33] H.
- **Puzzmo:** "we're not big on streaks and feel they're a sort of unhealthy system", keeps one prominent streak, and "you can always recover a lost streak by playing 3 days in a row" [S26] H.
- **Kids:** the kids atlas rules out streak-loss threats [S42] H.

Policy (L): show the streak only from 2 days, and only in the result panel. Use neutral copy ("3 days in a row"), never threats. Repair is on (3 days in a row restores the streak, `repairDays: 3`). Earn a rest-day token every 7 days and hold at most 2 (`maxFreezes: 2, earnFreezeEvery: 7`); never call it "Streak Freeze". Hints never break a streak; the solve is marked "with help", unlike the NYT's blue star [S32]. Artifacts cannot send notifications, which removes the worst pressure lever. `PZUx.updateStreak` covers start, extend, freeze, break and repair, and its self-test covers each [M1].

### 15. Settings

| Setting | Default | Notes | Source |
|---|---|---|---|
| Sound | on, 70% | toggle plus slider; the first toggle also unlocks audio | [S35][S41] H |
| Reduced motion | Auto (OS) / Reduce / Full | Reduce = no travel, shake or scale; fades ≤ 150 ms remain | WCAG 2.3.3 [S34] H; [S41] H |
| Colours | Standard / High contrast (Okabe–Ito) | shapes or patterns always accompany colour | 1.4.1, 1.4.11 3:1 [S34]; [S36] H |
| Show timer | on (muted style) | time recorded even when hidden | [S32] H |
| Error checking | Rules / Off / Autocheck | §8 | [S12][S32] H |
| Haptics | off; row shown only if `vibrate` exists | test buzz on enable | §5 |
| Theme | follows the platform `data-theme` | not a setting | [S41] H |
| Reset progress | behind a `<dialog>` confirmation | never `confirm()` | [S40] H |

Settings persist through the engineering report's never-throwing store; GAG asks that "all settings are saved/remembered" [S35] H. Okabe–Ito (from R's `palette.colors()` source) [S36] H: black `#000000`, orange `#E69F00`, sky blue `#56B4E9`, bluish green `#009E73`, yellow `#F0E442`, blue `#0072B2`, vermillion `#D55E00`, reddish purple `#CC79A7`, grey `#999999`. Their advice: "for thin lines and small objects, use darker blue and orange" [S36] H. Several of these colours fall below 3:1 as small marks on white or near-black, so check them in both themes (L).

### 16. Pause and resume

Pages become hidden "when the user switches tabs or minimizes the browser window", and timers are throttled [S39] H. So: never derive game time from unclamped `rAF` deltas; pause the timer and save on `visibilitychange`; in timed modes return to "Paused · tap to continue" (the NYT: "Select the Continue button to resume" [S32] H). Autosave on every committed move and on hide; a reload restores board, timer and selection without entry animations (L). An `AudioContext` can become `interrupted` (iOS) after a call or app switch; `PZSfx` resumes it on the next gesture [S19][S40] H.

---

## Juice checklist (layered)

Build in order and A/B test each layer, as the juice talks do [S2][S3]. Layers 0–3 are required; layer 4 is optional.

**Layer 0: correct and immediate**
- [ ] The board changes within one frame; the transition ends within 100 ms [S6][S7].
- [ ] Animations never block input; new input jumps them to the end [S11].
- [ ] Undo, redo and undoable restart; a drag is one step [S12][S27][S40].
- [ ] Conflicts show within 100 ms, by colour **and** shape [S12][S34].
- [ ] An unambiguous solved state; the timer freezes at the solve [S11].

**Layer 1: clarity**
- [ ] Press state (0.96, 80 ms), focus ring, desktop hover.
- [ ] Selection and its peers (row, column, region) tinted differently.
- [ ] Placement overshoot 140 ms; exits faster than entrances [S7][S9].
- [ ] Error shake (300 ms) on the offending piece only.
- [ ] Every effect has a reduced-motion variant that keeps the information [S34][S41].

**Layer 2: physicality and sound**
- [ ] One material per template drives sound and easing [S1].
- [ ] `PZSfx` wired; the quietest sounds go on the most frequent events [S4].
- [ ] Pentatonic ladder on runs of success; micro-detune on repeats [S4].
- [ ] Sound unlocks on the first gesture; mute within reach [S35][S41].

**Layer 3: celebration (scaled to the puzzle)**
- [ ] Line complete: 350 ms sweep + `chime`.
- [ ] Win: 150 ms settle → ripple ≤ 900 ms → arpeggio → dialog at ~700 ms [S10][S11].
- [ ] No celebration after Solve or Reveal [S11].
- [ ] A neutral result panel; spoiler-free Copy result with alt text [S29][S38].

**Layer 4: delight (optional)**
- [ ] 6–12 small particles on line complete; none under reduced motion.
- [ ] Opt-in haptics: 10 ms place, 15 ms line, a short win pattern [S14][S18].
- [ ] One theme detail reacts to progress (a lantern per solved region) [S41].
- [ ] Gentle milestone moments on streak days 7 and 30 (Duolingo uses milestone animations [S33]), never framed as loss.

**Never:** board shake on errors · a buzzer sound · more than 3 flashes per second [S34] · over 400 ms on a frequent action [S7] · time penalties for hints [S25] · a game-ending timer by default [S27][S34] · streak-loss threats [S26][S42] · sound-only signals [S35] · `alert`/`confirm` [S40].

---

## UX pattern library

| # | Pattern | Numbers / defaults | Code | Sources |
|---|---|---|---|---|
| P1 | Instant state, eased visuals | state now; visuals 80–140 ms | `PZUx.MOTION` | [S6][S7][S10][S11] |
| P2 | Non-blocking animation | new input jumps to the end state | engine | [S11] |
| P3 | Uninterruptible win flash | cascade ≤ 900 ms; only another flash rushes it | `rippleDelays` | [S11] |
| P4 | Pentatonic success ladder | +1 step per success; reset on error or 2 s idle | `play('place', {step})` | [S4] |
| P5 | Nope-shake | 6 px, 3 cycles, 300 ms; tint 250 ms | `shakeKeyframes` | [S2] |
| P6 | Rules-only highlighting (default) | definite conflicts only | engine | [S12] |
| P7 | Check / Autocheck / Reveal | opt-in; cell → line → puzzle | engine | [S32] |
| P8 | Graduated hints | Where → Why → Which → What | solver + UI | [S25][S42] |
| P9 | Hint cache | 3 hints, +1 per 30 s, no time penalty | `createHintCache` | [S25] |
| P10 | Unlimited undo, undoable restart | hold-to-rewind 8–10/s after 400 ms | engine | [S12][S27] |
| P11 | Frozen-at-solve timer | pause on hide, dialog, 60 s idle | `createPlayTimer` | [S11][S32][S39] |
| P12 | Hideable timer | relaxed default; time still recorded | settings | [S32] |
| P13 | Settle → ripple → arpeggio → panel | 150 / ≤ 900 / 1,400 / ~700 ms | `playWin` | [S10][S11][S37] |
| P14 | Spoiler-free share + alt text | header + grid, no URL | `shareText`, `copyResult` | [S29][S30][S38] |
| P15 | Local-midnight daily | `Date.UTC` index; countdown only while visible | engineering core | [S31][S40] |
| P16 | Soft streak with repair | shown from 2; 3-day repair; ≤ 2 rest days | `updateStreak` | [S26][S33] |
| P17 | Wordless first five puzzles | learn → develop → twist → mastery; ghost hand after 6–8 s idle | level data | [S22][S23][S24][S35] |
| P18 | Reparable vs consequence-based, made visible | Type 3 only later | level data | [S28] |
| P19 | Opt-in haptics with a test buzz | ≤ 20 ms pulses, synced to the visual | `haptic()` | [S5][S14][S15][S18] |
| P20 | Persisted settings | sound, motion, colours, timer, checking, haptics | store | [S34][S35][S36] |

---

## Implications for @puzzle

**Do**

1. Ship `PZSfx` and `PZUx` in the shared template library next to `PZDom` (engineering report); both unlock audio on `pointerup`/`keydown`/`click`, so they can merge.
2. Add a `feel` block to each template's top `CONFIG`, so one "Make your own" edit changes it: `feel: { juice: 'calm' | 'lively', sound: true, haptics: false, timer: 'relaxed' | 'timed' | 'off', checking: 'rules' | 'off' | 'answers', hints: { cache: 3, refillSec: 30 }, streak: { repairDays: 3, restDays: 2 } }`. `calm` = layers 0–3; `lively` adds particles and the combo ladder.
3. Assign every effect to the intensity ladder (tick < place < conflict < line < solved) before building it.
4. Hand-script the first five puzzles of every template; test them on someone who has never seen the rules, with no text visible.
5. Generate hints from the solver's deduction trace; Claude (`sample`) may only rephrase it.
6. Add to the engineering QA list: all 11 sounds play after the first tap on a phone; fast input never cuts the win short; share text has no spoilers; every effect has its reduced-motion variant.

**Don't**

1. Port action-game juice (board shake, freeze frames, screen-filling particles) [S2].
2. Punish help: no time penalties for hints, no streak loss for checking [S25][S26].
3. Depend on vibration, the iOS switch hack, Web Share or the clipboard; each is missing somewhere [S14][S16][S17][S44][S41][M3].
4. Show game-ending timers by default, or run game time on `rAF` deltas [S27][S34][S39].
5. Use brand or feature names, or copy the green/yellow/grey grid as a template's identity [S29][S33]. Use the generic pattern with your own palette.

**Calm default bundle:** layers 0–3; sound on at 70%; haptics off; relaxed timer; rules highlighting; graduated hints with a 3-hint cache; unlimited undo; soft streak with repair (dailies only); share with alt text; motion follows the OS.

---

## Open questions

1. **Haptics in the Claude Android app.** Does it render artifacts in a WebView inside a cross-origin iframe, and does `vibrate` work there after a tap (the Chrome 57+ rule)? Needs a device probe. iOS has no Vibration API.
2. **Clipboard per surface.** Does the artifact iframe carry `allow="clipboard-write"` on web, desktop, iOS and Android? [M3] shows that without it, `writeText` fails even in a click.
3. **iOS silent switch.** Does it mute Web Audio in the frame, and does `navigator.audioSession.type = 'playback'` help? This decides whether the sound toggle needs a "phone on silent" note.
4. **First-sound latency** on low-end Android: is `PZSfx`'s 5 ms scheduling offset enough, or should unlock pre-warm with a silent buffer?
5. **Minimum perceptible vibration**: are 10 ms pulses felt on common Android motors? The haptic numbers here are editorial.
6. **Calm-puzzle juice has thin direct evidence.** The only puzzle study (Juul & Begy) was read through summaries. A calm vs lively A/B test (completion, return next day via `db`) would give @puzzle its own data.
7. **The original juice talks** were not watched (YouTube refused automated access); claims about them rest on [S2] and [S3].
8. **Streak repair semantics.** Puzzmo does not say whether a repair adds the 3 repair days to the restored count; `PZUx` adds them. Confirm the feel in playtests.
9. **First-tap sound on Safari** (added in verification). In Chrome 158 a new `AudioContext` reads `running` synchronously inside the click, so `PZSfx` plays in the same tap [M5]. The Web Audio spec sets the state to `running` only in a later queued task [S19], and Safari documents contexts as suspended until `resume()` [S14]. On Safari, `play()` may therefore return `false` for the very first tap, because it requires `state === 'running'`. Needs a device check; if it is confirmed, allow scheduling while a gesture-initiated `resume()` is pending.

---

## Sources

- [S1] Steve Swink, "Game Feel: The Secret Ingredient", Game Developer (Gamasutra), 2007-11-23 — https://www.gamedeveloper.com/design/game-feel-the-secret-ingredient — six components; polish definition; cue method; "time sink" — read: full
- [S2] Martin Pichlmair & Mads Johansen, "Designing Game Feel. A Survey", arXiv:2011.09201 (2020) — https://arxiv.org/abs/2011.09201 — physicality/amplification/support; juice clarity cost; Kao 2020 result; Nijman white flash; eased directional shake; coyote time — read: full
- [S3] Alex Wawro, "Vlambeer co-founder shares advice on building better action games", Game Developer, 2014-01-02 — https://www.gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games — *The Art of Screenshake*: ~45 min, 30 tweaks, opposite-direction shake, 33% harmless explosions — read: full
- [S4] Kieran Hicks, Katja Rogers, Kathrin Gerling, Lennart E. Nacke, "Juicy Audio: Audio Designers' Conceptualization of the Term in Video Games", Proc. ACM HCI 8 (CHI PLAY), 2024, doi:10.1145/3677084 — https://eprints.staffs.ac.uk/8527/1/3677084.pdf — over-juicing; ear fatigue and variation; musicality; summaries of Juul & Begy 2016, Kao 2020, Hicks et al. — read: full (background and findings)
- [S5] Singhal & Schneider, "Juicy Haptic Design" (CHI 2021), University of Waterloo Haptic Experience Lab project page — https://uwaterloo.ca/haptic-experience-lab/projects/juicy-haptic-design-vibrotactile-embellishments-can-improve — embellishments improve experience; exact synchronisation — read: full (page, not paper)
- [S6] Jakob Nielsen, "Response Times: The 3 Important Limits", NN/g (1993) — https://www.nngroup.com/articles/response-times-3-important-limits/ — 0.1/1/10 s; real-time-clock animation — read: full
- [S7] Page Laubheimer, "Executing UX Animations: Duration and Motion Characteristics", NN/g, 2020-02-09 — https://www.nngroup.com/articles/animation-duration/ — durations, 400 ms ceiling, enter vs exit, easing, frequency — read: full
- [S8] material-components/material-web, `tokens/versions/v0_192/_md-sys-motion.scss` (Apache-2.0) — https://github.com/material-components/material-web — M3 duration and easing tokens — read: full
- [S9] easings.net — https://easings.net/ — cubic-bezier equivalents of Penner easings — read: full (page source)
- [S10] Gabriele Cirulli, 2048, `style/main.scss` and `js/html_actuator.js` (MIT) — https://github.com/gabrielecirulli/2048 — slide/appear/pop/score/overlay timings — read: full (those files)
- [S11] Simon Tatham's Portable Puzzle Collection, source 20261129.8291b01 (`devel.but`, `net.c`, `mines.c`, `solo.c`, other game files) — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/puzzles.tar.gz — animation and flash constants; Net ripple; flash vs move-animation rules; `cheated`; Restart not animated; undo-animation note; timer freeze; only Mines timed — read: relevant sections in full
- [S12] Simon Tatham, puzzle collection manual (`puzzles.but`; online at https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/) — undo to start, Restart undoable, Solve on the undo chain, Redo keys, Light Up/Bridges error highlighting, Net spoiler preference, pencil marks — read: relevant chapters in full
- [S13] MDN, "Navigator: vibrate() method" (modified 2025-11-30) — https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate — sticky activation; silent/DND — read: full
- [S14] MDN browser-compat-data 8.1.12 (2026-12-03), via unpkg — https://unpkg.com/@mdn/browser-compat-data/data.json — vibrate support and notes; `clipboard.writeText` gesture rules; `linear()` easing versions; Safari AudioContext resume note; `input` switch (Safari 17.4) — read: full entries
- [S15] Chrome Platform Status 5682658461876224 ("Block navigator.vibrate in cross-origin iframes") and 5644273861001216 ("Remove navigator.vibrate without user gesture") — https://chromestatus.com/feature/5682658461876224 , https://chromestatus.com/feature/5644273861001216 — Chrome 57 relaxation after a tap on the frame; gesture rule — read: full
- [S16] Apple, "Safari 18 Release Notes" — https://developer.apple.com/documentation/safari-release-notes/safari-18-release-notes — haptic feedback for `<input type=checkbox switch>` on iOS — read: relevant sections
- [S17] `ios-haptics` README v3.1.1 (published 2026-06-26) — https://unpkg.com/ios-haptics@3.1.1/README.md — switch-haptic trick; "patched in iOS 26.5" note (removed in later versions, see [S44]) — read: full (library's own claims, so M)
- [S18] Android Developers, "Haptics design principles" — https://developer.android.com/develop/ui/views/haptics/haptics-principles — clear vs buzzy; "choose no haptics"; subtle for frequent events — read: full
- [S19] W3C, *Web Audio API* — https://www.w3.org/TR/webaudio/ — "allowed to start"; `interrupted` state; RangeError on exponential ramp to 0 — read: relevant sections
- [S20] MDN, "Advanced techniques: Creating and sequencing audio" and "AudioParam: exponentialRampToValueAtTime()" — https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Advanced_techniques — envelopes; look-ahead scheduler — read: full
- [S21] Frank Force, ZzFX README and `ZzFX.js` (MIT) — https://github.com/KilledByAPixel/ZzFX — size, 20 parameters, designer app, default randomness, sample rate, AudioContext at load — read: full
- [S22] Nintendo Life, "Super Mario 3D Land Director Shares Level Design Inspirations" (2012), quoting Koichi Hayashida's Gamasutra interview — https://www.nintendolife.com/news/2012/04/super_mario_3d_land_director_shares_level_design_inspirations — four-step design; kishōtenketsu — read: full (the original did not load)
- [S23] Leigh Alexander, "The Witness: Modeling epiphany", Game Developer, 2014 — https://www.gamedeveloper.com/design/-i-the-witness-i-modeling-epiphany — Blow on clarity and epiphany — read: full
- [S24] Chris Kerr, "Puzzmo co-creator Zach Gage on building newspaper games that can last forever", Game Developer, 2023-11-09 — https://www.gamedeveloper.com/design/puzzmo-co-creator-zach-gage-on-building-newspaper-games-that-can-last-forever — sandbox; supporting "the player who has nothing" — read: full
- [S25] Brooke Husic, "Hints v2: Moving from a time penalty to a cooldown period", Puzzmo Blog (page dated 2024-07-24; URL slug 2024/07/22) — https://blog.puzzmo.com/posts/2024/07/22/hints-v2/ — Cross|word hint style guide; time penalty → 3-hint cache, 30 s refill; two playtest rounds — read: full (re-read in verification)
- [S26] Puzzmo Blog, "Daily Challenge Release" (2026-10-19) — https://blog.puzzmo.com/posts/2026/10/19/daily-challenge-release/ — daily set; one prominent streak; "unhealthy"; 3-day recovery; "meaner and meaner" leaderboards — read: full
- [S27] Ernest Adams, "The Designer's Notebook: Tuning Puzzle Games for Non-Puzzle Gamers", Game Developer, 2003-08-06 — https://www.gamedeveloper.com/design/the-designer-s-notebook-tuning-puzzle-games-for-non-puzzle-gamers — undo/redo; save points; no time limits — read: full
- [S28] MagicalTimeBean, "Some Thoughts on Puzzle Design" — https://www.magicaltimebean.com/?p=454 — Type 1/2/3 puzzles; restart hotkey — read: full
- [S29] Alissa McAloon, "Josh Wardle reflects on the the unconventional road to Wordle's success" (GDC 2022), Game Developer, 2022-03-25 — https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success — three minutes a day; social limit; grid origin; no URL; known-word fairness — read: full
- [S30] The Spinoff, "Those coloured boxes on Twitter are New Zealand's fault", 2022-01-13 — https://thespinoff.co.nz/media/13-01-2022/those-coloured-boxes-on-twitter-are-new-zealands-fault — grid origin; "without ruining the game" — read: full
- [S31] The New York Times Help Center, "Wordle" — https://thenewyorktimeshelpcenter.helpjuice.com/360011158491-New-York-Times-Games/24611727334932-Wordle — local-midnight release; streak rules; High Contrast Mode; stats; archive — read: full
- [S32] The New York Times Help Center, "The New York Times Crossword Puzzle" — https://thenewyorktimeshelpcenter.helpjuice.com/360011158491-New-York-Times-Games/360052406391-The-New-York-Times-Crossword-Puzzle — Check/Reveal; Autocheck; 48 h streak; stars; timer pause and hide; full-board message — read: full
- [S33] Osman Mansur, "The habit-building research behind your Duolingo streak", Duolingo Blog, 2022-01-31 — https://blog.duolingo.com/how-duolingo-streak-builds-habit/ — +1.7%; up to two freezes +0.38%; 3.6×; loss aversion; slack — read: full
- [S34] W3C, *WCAG 2.2* — https://www.w3.org/TR/WCAG22/ — 1.4.1, 1.4.11, 2.2.1, 2.3.1, 2.3.3 — read: those criteria in full
- [S35] Game Accessibility Guidelines, "Full list" — https://gameaccessibilityguidelines.com/full-list/ — haptics toggle, separate volumes, no text-only instructions, interactive tutorials, practice without failure, saved settings, timing — read: full
- [S36] Masataka Okabe & Kei Ito, "Color Universal Design" — https://jfly.uni-koeln.de/color/ — prevalence; palette usage; hex values from R `grDevices` `colorstuff.R` (https://github.com/wch/r-source) — read: full
- [S37] Redelmeier DA, Kahneman D, *Pain* 66(1):3–8, 1996, PMID 8857625 — https://pubmed.ncbi.nlm.nih.gov/8857625/ (abstract via NCBI E-utilities) — peak and end; duration neglect — read: abstract
- [S38] opensource.com, "Open source tools to make your Wordle results accessible" (2022-01) — https://opensource.com/article/22/1/open-source-accessibility-wordle — screen readers read every emoji — read: full (single secondary source, so M)
- [S39] MDN, "Page Visibility API" — https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API — hidden states; rAF stops in background tabs and hidden iframes; throttled timers — read: full
- [S40] Internal: `research/engineering/html5-puzzle-engineering.md` and `.dom.js` — audio unlock events, `confirm()` false, `<dialog>`, storage that throws, `Date.UTC` days, `game_ui` counters, drag as one undo step, "no indication of success or failure" — read: full
- [S41] Internal: `research/platform/capabilities-and-rules.md` — click-gated and refused APIs, themes, motion rule, `<claude-share>`, `localStorage` vs `db` — read: full
- [S42] Internal: `research/product/content-strategy-calendar.md` (Puzzled Pint graduated hints) and `research/atlas/kids-education.md` (no streak-loss threats) — read: relevant sections
- [S43] Juul & Begy, "Good Feedback for bad Players? A preliminary Study of 'juicy' Interface feedback" (FDG/DiGRA 2016), abstract page on the Royal Danish Academy research portal — https://adk.elsevierpure.com/en/publications/good-feedback-for-bad-players-a-preliminary-study-of-juicy-interf — juicy version rated higher, performance worse — read: snippet
- [S44] `ios-haptics` README v3.2.0 and v3.3.0, plus npm registry metadata — https://unpkg.com/ios-haptics@3.3.0/README.md , https://registry.npmjs.org/ios-haptics — the iOS 26.5 note is removed; a transparent `<label>` forwards a trusted click to the hidden switch; publish dates 3.2.0 = 2026-09-22, 3.3.0 = 2026-10-25 (latest) — read: full (added in verification; library's own claims, so M)
- [M1] node 22.23.5 self-tests of `game-feel-and-ux.sfx.js` and `game-feel-and-ux.ux.js` — this session
- [M2] headless Chrome 158.0.8127.88 `OfflineAudioContext` renders of all 11 recipes at 48 kHz (peak; audible length at −60 dBFS), plus a 12-sound stack through the master chain — this session
- [M3] headless Chrome 158 with Playwright 1.63.0: parent on `localhost`, child iframe on `127.0.0.1`, `sandbox="allow-scripts"` with and without `allow-same-origin`/`allow="clipboard-write"`; state before, during and after a real click; reduced-motion and dark emulation — this session
- [M4] headless Chrome 158: `playWin` and `copyResult` on a 5×5 DOM grid, with and without reduced motion — this session
- [M5] Verification re-run (2026-12-10), Chrome for Testing 158.0.8127.88 with Playwright 1.63.0: `OfflineAudioContext` renders of all 11 recipes and of four 12-sound stacks through the master chain; a cross-origin iframe (`localhost` parent, `127.0.0.1` child, `sandbox="allow-scripts"`) with and without `allow="clipboard-write"`, testing `vibrate` before and after a click, `PZSfx` state and `play()` inside the click, `new AudioContext().state` read synchronously, and `clipboard.writeText`; `playWin` timing (panel at 703 ms, 302 ms reduced); node voice-accounting check of every recipe

---

## Gaps

Compared against the research brief (added in verification; these are not researched here):

1. **Scoring models are thin.** The brief asks for "timers and scoring (pressure vs relaxation)". Timers are covered in depth, but scoring is limited to stating time, moves, hints and mistakes neutrally. Par or move-count targets, star ratings, point systems, and how each affects calm versus pressure are not analysed, and no evidence on them is cited.
2. **The canonical juice sources were not consumed directly.** *Juice it or lose it* and *The Art of Screenshake* were not watched, and Swink's *Game Feel* book was not read; only a 2007 article by Swink [S1] and secondary write-ups [S2][S3] were used. Open question 7 already notes this.
3. **No real-device evidence.** Every haptics, audio-unlock and clipboard result comes from headless desktop Chrome. There is no iOS Safari, Android Chrome or Claude mobile-app WebView test (open questions 1 to 5 and 9).

## Verification log

Adversarial check on 2026-12-10. Every claim the author flagged was re-checked against independent primary sources or by re-running the measurement, plus further high-impact claims.

| # | Claim | Verdict | Sources used |
|---|---|---|---|
| 1 | Chrome Android: `vibrate` blocked in cross-origin iframes from 55; user gesture from 60; Chrome 57 allows it after a tap on the frame; Safari has none; Firefox desktop removed in 129; Firefox Android returns `true` without vibrating | confirmed | MDN BCD 8.1.12 `api.Navigator.vibrate` (downloaded and read); Chrome Platform Status API entries 5682658461876224 and 5644273861001216; [M5] (`false` at load, `true` after click) |
| 2 | In headless Chrome 158, `clipboard.writeText` inside a real click in a cross-origin sandboxed iframe fails with `NotAllowedError` (permissions policy) unless `allow="clipboard-write"` is set | confirmed (reproduced) | [M5]; MDN BCD `api.Clipboard.writeText` (gesture rules) |
| 3 | Tatham: move animations are abandoned on new input; a flash runs to completion and only another flash rushes it; Restart is never animated; Solve suppresses the flash; only Mines of 40 games is timed | confirmed, with one clarification (the flag is `cheated` in Solo and others, `used_solve` in Net, Mines and others) | `devel.but` and `*.c` from puzzles-20261129.8291b01; `CMakeLists.txt` (41 `puzzle()` entries including `nullgame` = 40 games); `is_timed` true only in `mines.c` |
| 4 | 2048: 100 ms ease-in-out slide; 200 ms appear and pop after 100 ms; 600 ms ease-in "+N" float; 800 ms overlay fade after 1,200 ms | confirmed | `style/main.scss` from github.com/gabrielecirulli/2048 (master) |
| 5 | Puzzmo Hints v2: the 30 s penalty was replaced by a 3-hint cache refilling one per 30 s, after two playtest rounds | confirmed; wording softened ("can be a deterrent", not "made players avoid") and the date corrected to 2024-07-24 | Puzzmo blog post, re-read in full |
| 6 | Duolingo: streak animation +1.7% 7-day retention; up to two freezes +0.38% daily actives; 7-day streak learners 3.6× more likely to finish | confirmed (the 3.6× is a correlation; +0.38% is "relative") | Duolingo blog, 2022-01-31, read in full |
| 7 | Puzzmo Daily Challenge: "not big on streaks… a sort of unhealthy system"; one prominent streak; recovery by playing 3 days in a row | confirmed | Puzzmo blog post 2026-10-19 (Zach Gage, Orta Therox), read in full |
| 8 | Web Audio: `exponentialRampToValueAtTime` must throw `RangeError` for 0 | confirmed | W3C TR Web Audio API (current Working Draft), method arguments table |
| 9 | `ios-haptics` README v3.1.1: "only works on ios 17.4 to 26.4, as apple patched it in ios 26.5" | corrected: true for v3.1.1, but the report said the README "now" says it. v3.2.0 and the latest v3.3.0 drop the note and use a label-forwarding method | unpkg READMEs 3.1.1, 3.2.0, 3.3.0; npm registry metadata [S44] |
| 10 | Juul & Begy (2016): juice "perceived as important… but had no impact on the measured constructs" (via Hicks et al. 2024) | confirmed as a quote of Hicks et al.; the original is still unread (the abstract page is behind a Cloudflare check and outside allowed hosts) | Hicks et al. 2024 PDF, §2.2 |
| 11 | `PZSfx` peaks from −27.0 (tick) to −11.8 dBFS (win); 12 overlapping sounds at −7.9 dBFS, no clipping | corrected: re-measured −27.0 to −12.3 dBFS (place, error and chime 0.7 to 1.8 dB quieter than stated). 12-sound stacks reachable through the controller peaked at −6.6 to −3.7 dBFS, and 12 simultaneous wins at −0.1 dBFS. No clipping in any case | [M5] |
| 12 | NN/g: ~100 ms simple feedback, 200–300 ms larger changes, 400 ms "very slow"; Nielsen 0.1 s instantaneous | confirmed; the related "ease-in to leave" line was corrected to NN/g's caveat | NN/g articles, read in full |
| 13 | `playWin` opens the dialog at ~704 ms (303 ms reduced) | confirmed (703 / 302 ms); added a note that large boards need a longer panel delay | [M5] |
| 14 | `PZSfx` unlocks on the first click in a cross-origin iframe | confirmed; it also plays in that same click on Chrome. A Safari first-tap risk was added as open question 9 | [M5]; W3C Web Audio constructor algorithm (state set in a queued task); MDN BCD Safari note |
| 15 | Tatham completion-flash and move-animation constants (0.13 / 0.3 / 0.4 / 0.5 / 0.7 s; Flip 0.25 s; Net ripple 0.07 × (max(w,h)+4) s; Mines 2 or 3 frames of 0.13 s) | confirmed | `#define` constants and `game_flash_length()` in the 20261129 source |
| 16 | Material 3 duration and easing tokens; easings.net cubic-béziers (easeOutCubic, easeOutQuint, easeOutBack, easeInOutBack); CSS `linear()` in Chrome 113, Firefox 112, Safari 17.2 | confirmed | material-web `_md-sys-motion.scss` (v0_192); easings.net page source; MDN BCD `css.types.easing-function.linear-function` |
| 17 | NYT Crossword: Check, Autocheck and Reveal; 48 h streak window; blue vs gold stars; timer pause and "Show Timer"; a full board without a message means a wrong square | confirmed | NYT Help Center crossword page |
| 18 | Wordle: release at local midnight; finishing after midnight breaks the streak; stats; High Contrast Mode "for contrast and color blindness improvements" | confirmed | NYT Help Center Wordle page |
| 19 | Wardle: "three minutes of your time a day"; grid invented by a player; no URL because it "looks crappy" and he disliked an "agenda to get you to share" | confirmed | Game Developer GDC 2022 write-up |
| 20 | Adams: undo enables an "empirical, investigative approach"; "avoid time limits… don't halt the game" | confirmed | Game Developer, 2003 |
| 21 | Okabe & Ito: 8% / 5% / 4% of Caucasian / Asian / African men are red-green colour-blind; prefer darker blue and orange for thin lines | confirmed | jfly.uni-koeln.de/color |
| 22 | Redelmeier & Kahneman 1996: colonoscopy n = 154, lithotripsy n = 133; peak and last 3 minutes | confirmed | PubMed 8857625 abstract (E-utilities) |
| 23 | WCAG 2.2.1: turn off, adjust ≥ 10×, or extend (≥ 20 s warning, ≥ 10 extensions) | confirmed | W3C WCAG 2.2 |
| 24 | Android haptics: "choose no haptics" over buzzy; frequent events "very subtle" | confirmed | developer.android.com haptics principles |
| 25 | Safari 18: haptic feedback for `<input type=checkbox switch>` on iOS; switch input since Safari 17.4 | confirmed | Apple Safari 18 release notes (JSON); MDN BCD `html.elements.input.switch` |
| 26 | ZzFX defaults: `randomness = .05`, 44,100 Hz, `new AudioContext` at load | confirmed | `ZzFX.js` (master) |
| 27 | Vlambeer talk ~45 min, 30 tweaks, opposite-direction shake, 33% harmless explosions; survey quotes (white flash "for a frame or two", Kao's medium/high > extreme, eased directional shake, "wobbling particle effects") | confirmed | Game Developer 2014 article; arXiv:2011.09201 PDF |

**Code checks.** Both module self-tests pass under node 22.23.5 (`timeout 60 node …`). One real bug was found and fixed in `game-feel-and-ux.sfx.js`: `chime()` returned its shortest partial and `error` its shorter voice. The controller's `onended` voice counter therefore released `chime`, `win` and `error` early (`win` at 0.98 s instead of 1.76 s), and the 12-voice cap under-counted. Recipes now return the voice that stops last; the self-test asserts it for all 11 recipes. The audio output is unchanged: peaks were re-rendered after the fix and are identical. `game-feel-and-ux.ux.js` had no defects in the paths tested (streaks, hint cache, timer, ripple, share text).
