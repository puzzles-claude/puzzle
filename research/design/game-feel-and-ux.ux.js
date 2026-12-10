/*
 * game-feel-and-ux.ux.js — pure-logic helpers for puzzle game feel and UX (no DOM access).
 *
 * Part of the @puzzle research notes (research/design/game-feel-and-ux.md). Original code.
 * Works in the page, in a Worker and in node. `node game-feel-and-ux.ux.js` runs the self-test.
 *
 * Contents
 *   MOTION, motion(kind, reduced)       duration/easing tokens for micro-interactions
 *   shakeKeyframes(opts)                 decaying horizontal "nope" shake for Element.animate
 *   rippleDelays(w, h, ox, oy, opts)     per-cell delays for a win cascade, capped in total length
 *   shareText(opts)                      spoiler-free result string + a screen-reader summary
 *   updateStreak(s, dayNo, opts)         streak with optional freezes, grace and "repair" rules
 *   createHintCache(opts)                Puzzmo-style hint cache that refills over time
 *   createPlayTimer(opts)                pausable timer that freezes at first completion
 *   formatTime(ms)                       m:ss / h:mm:ss
 */
(function (root) {
  'use strict';

  // --- 1. Motion tokens ---------------------------------------------------------------------
  // Durations in ms. Easing strings are valid CSS / WAAPI `easing` values.
  // Sources: NN/g (100 ms simple feedback, 200-300 ms larger changes, 400 ms "very slow"),
  // Material 3 tokens (cubic-bezier values), 2048 and Tatham's puzzles (see report).
  var EASE = {
    out: 'cubic-bezier(0.2, 0, 0, 1)',            // Material 3 "standard" / "emphasized"
    decel: 'cubic-bezier(0.05, 0.7, 0.1, 1)',     // Material 3 "emphasized-decelerate": things arriving
    accel: 'cubic-bezier(0.3, 0, 0.8, 0.15)',     // Material 3 "emphasized-accelerate": things leaving
    back: 'cubic-bezier(0.34, 1.56, 0.64, 1)',    // easeOutBack (easings.net): small overshoot "pop"
    linear: 'linear'
  };
  var MOTION = {
    press:     { ms: 80,  easing: EASE.out },    // pressed state on pointerdown (scale 0.96)
    select:    { ms: 100, easing: EASE.out },    // cell highlight, toggle, mark
    place:     { ms: 140, easing: EASE.back },   // piece/number lands: scale 0.85 -> 1 with overshoot
    slide:     { ms: 120, easing: EASE.out },    // tile slides one cell (2048: 100 ms, Tatham: 130 ms)
    merge:     { ms: 200, easing: EASE.out },    // merge pop 1 -> 1.12 -> 1 (2048: 200 ms after the slide)
    error:     { ms: 300, easing: EASE.linear }, // shake; color flag stays until fixed
    lineDone:  { ms: 350, easing: EASE.out },    // row/region glow sweep
    toast:     { ms: 200, easing: EASE.decel },  // enter; exit uses 150 ms accel
    dialogIn:  { ms: 250, easing: EASE.decel },
    dialogOut: { ms: 180, easing: EASE.accel },
    winCascadeMax: { ms: 900, easing: EASE.out }, // whole board ripple, from first to last cell
    winPanelDelay: { ms: 700, easing: EASE.decel } // let the board celebrate before the panel covers it
  };
  // Reduced motion: keep feedback, drop travel. Movement becomes an instant state change or a
  // short opacity/color change; nothing shakes, slides or scales.
  function motion(kind, reduced) {
    var m = MOTION[kind];
    if (!m) throw new Error('unknown motion: ' + kind);
    if (!reduced) return { ms: m.ms, easing: m.easing, move: true };
    var fadeOnly = { select: 1, toast: 1, dialogIn: 1, dialogOut: 1, lineDone: 1 };
    return { ms: fadeOnly[kind] ? Math.min(m.ms, 150) : 0, easing: EASE.linear, move: false };
  }

  // --- 2. Error shake ---------------------------------------------------------------------------
  // Decaying sine in translateX. 3 cycles of 6 px over 300 ms is readable without being violent.
  // Returns null under reduced motion: show the error with color + icon instead.
  function shakeKeyframes(opts) {
    opts = opts || {};
    if (opts.reduced) return null;
    var amp = opts.amplitude == null ? 6 : opts.amplitude, cycles = opts.cycles == null ? 3 : opts.cycles;
    var steps = Math.max(8, Math.round(cycles * 8)), frames = [];
    for (var i = 0; i <= steps; i++) {
      var p = i / steps;
      var x = amp * Math.sin(p * cycles * 2 * Math.PI) * (1 - p); // decays to 0 at the end
      frames.push({ transform: 'translateX(' + (Math.round(x * 100) / 100) + 'px)', offset: p });
    }
    return frames;
  }

  // --- 3. Win cascade ---------------------------------------------------------------------------
  // Delay (ms) per cell for a ripple from (ox, oy). Metric 'chebyshev' gives square rings (as in
  // Simon Tatham's Net), 'manhattan' diamonds, 'euclid' circles. The step shrinks so the whole
  // cascade never exceeds maxTotalMs, whatever the board size.
  function rippleDelays(w, h, ox, oy, opts) {
    opts = opts || {};
    var metric = opts.metric || 'chebyshev', stepMs = opts.stepMs == null ? 45 : opts.stepMs;
    var maxTotal = opts.maxTotalMs == null ? MOTION.winCascadeMax.ms : opts.maxTotalMs;
    function dist(x, y) {
      var dx = Math.abs(x - ox), dy = Math.abs(y - oy);
      return metric === 'manhattan' ? dx + dy : metric === 'euclid' ? Math.sqrt(dx * dx + dy * dy) : Math.max(dx, dy);
    }
    var maxD = 0, x, y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) maxD = Math.max(maxD, dist(x, y));
    var step = maxD > 0 ? Math.min(stepMs, maxTotal / maxD) : 0;
    var out = new Array(w * h);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) out[y * w + x] = Math.round(dist(x, y) * step);
    if (opts.reduced) for (var i = 0; i < out.length; i++) out[i] = 0; // all at once, no travel
    return out;
  }

  // --- 4. Spoiler-free share text -----------------------------------------------------------------
  // rows: array of arrays of tokens from {hit, near, miss, empty, hint} (one row per guess/step),
  // or omit rows and give a one-line summary. No answers, no positions of givens, no URL by default.
  var GLYPH = {
    color: { hit: '🟩', near: '🟨', miss: '⬜', empty: '⬛', hint: '💡' }, // green, yellow, white, black squares, bulb
    contrast: { hit: '🟧', near: '🟦', miss: '⬜', empty: '⬛', hint: '💡' } // orange, blue
  };
  function formatTime(ms) {
    var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    return h > 0 ? h + ':' + pad(m) + ':' + pad(r) : m + ':' + pad(r);
  }
  function shareText(o) {
    var g = GLYPH[o.palette === 'contrast' ? 'contrast' : 'color'];
    var head = o.title + (o.dayNo != null ? ' #' + o.dayNo : '');
    var score = o.solved ? (o.attempts != null ? o.attempts + '/' + (o.maxAttempts == null ? '∞' : o.maxAttempts) : 'solved') : (o.maxAttempts != null ? 'X/' + o.maxAttempts : 'unsolved');
    var bits = [score];
    if (o.timeMs != null) bits.push(formatTime(o.timeMs));
    if (o.hintsUsed) bits.push(o.hintsUsed + ' hint' + (o.hintsUsed === 1 ? '' : 's'));
    if (o.hardMode) bits.push('hard');
    var lines = [head + ' · ' + bits.join(' · ')];
    if (o.rows && o.rows.length) {
      for (var i = 0; i < o.rows.length; i++) lines.push(o.rows[i].map(function (t) { if (!g[t]) throw new Error('bad token ' + t); return g[t]; }).join(''));
    }
    if (o.url) lines.push(o.url);
    // Screen readers read every emoji aloud, so offer this plain summary next to the grid.
    var alt = head + ': ' + (o.solved ? 'solved' : 'not solved') +
      (o.attempts != null && o.solved ? ' in ' + o.attempts + (o.maxAttempts != null ? ' of ' + o.maxAttempts : '') + ' tries' : '') +
      (o.timeMs != null ? ', time ' + formatTime(o.timeMs) : '') +
      (o.hintsUsed ? ', ' + o.hintsUsed + ' hint' + (o.hintsUsed === 1 ? '' : 's') : '') + '.';
    return { text: lines.join('\n'), alt: alt };
  }

  // --- 5. Streaks ------------------------------------------------------------------------------------
  // s = { current, best, lastDay, freezes, repair: {fromStreak, days} | null }. dayNo = integer day
  // index (compute it with Date.UTC on the local calendar date; see the engineering report).
  // opts: { maxFreezes = 0, earnFreezeEvery = 0 (days), repairDays = 0 }.
  //  - freezes: each missed day consumes one stored freeze instead of breaking (Duolingo pattern).
  //  - repairDays: after a break, playing N consecutive days restores the old streak + those days
  //    (Puzzmo pattern: "recover a lost streak by playing 3 days in a row").
  function updateStreak(s, dayNo, opts) {
    opts = opts || {};
    s = s ? JSON.parse(JSON.stringify(s)) : { current: 0, best: 0, lastDay: null, freezes: 0, repair: null };
    if (s.lastDay === dayNo) return { state: s, event: 'already' };
    var event = 'extend';
    if (s.lastDay == null) { s.current = 1; event = 'start'; }
    else if (dayNo < s.lastDay) return { state: s, event: 'past' }; // clock moved back: ignore
    else {
      var missed = dayNo - s.lastDay - 1;
      if (missed === 0) s.current += 1;
      else if (missed <= s.freezes) { s.freezes -= missed; s.current += 1; event = 'frozen'; }
      else {
        s.repair = (opts.repairDays > 0 && s.current > 1) ? { fromStreak: s.current, days: 0 } : null; // a new break cancels an older repair
        s.current = 1; event = 'broken';
      }
    }
    if (s.repair && event !== 'broken') {
      s.repair.days += 1;
      if (s.repair.days >= opts.repairDays) { s.current = s.repair.fromStreak + s.repair.days; s.repair = null; event = 'repaired'; }
    } else if (s.repair && event === 'broken') s.repair.days = 1;
    if (opts.earnFreezeEvery > 0 && s.current % opts.earnFreezeEvery === 0) s.freezes = Math.min((opts.maxFreezes || 0), s.freezes + 1);
    s.best = Math.max(s.best, s.current);
    s.lastDay = dayNo;
    return { state: s, event: event };
  }

  // --- 6. Hint cache -----------------------------------------------------------------------------
  // Puzzmo Cross|word v2: start with 3 hints; while below 3, one hint returns every 30 s. No time
  // penalty. take() returns true if a hint was available.
  function createHintCache(opts) {
    opts = opts || {};
    var size = opts.size == null ? 3 : opts.size, refill = opts.refillMs == null ? 30000 : opts.refillMs;
    var now = opts.now || function () { return Date.now(); };
    var have = size, since = null, used = 0;
    function settle() {
      if (have >= size) { since = null; return; }
      var t = now(), gained = Math.floor((t - since) / refill);
      if (gained > 0) { have = Math.min(size, have + gained); since = have >= size ? null : since + gained * refill; }
    }
    return {
      available: function () { settle(); return have; },
      msUntilNext: function () { settle(); return have >= size ? 0 : refill - (now() - since); },
      take: function () { settle(); if (have <= 0) return false; if (have === size) since = now(); have -= 1; used += 1; return true; },
      get used() { return used; }
    };
  }

  // --- 7. Play timer -----------------------------------------------------------------------------------
  // Counts only while running. pause() on visibilitychange(hidden), on opening a dialog, and after
  // an idle period; resume() on the next input. complete() freezes the time for good (Tatham's
  // timing_state rule: undoing back through a finished solve must not change the time).
  function createPlayTimer(opts) {
    opts = opts || {};
    var now = opts.now || function () { return Date.now(); };
    var acc = 0, startedAt = null, done = false;
    return {
      start: function () { if (!done && startedAt == null) startedAt = now(); },
      pause: function () { if (startedAt != null) { acc += now() - startedAt; startedAt = null; } },
      resume: function () { this.start(); },
      complete: function () { this.pause(); done = true; return acc; },
      elapsed: function () { return acc + (startedAt != null ? now() - startedAt : 0); },
      get running() { return startedAt != null; },
      get completed() { return done; },
      toJSON: function () { return { acc: this.elapsed(), done: done }; },
      restore: function (j) { acc = j && j.acc || 0; done = !!(j && j.done); startedAt = null; }
    };
  }

  var PZUx = { EASE: EASE, MOTION: MOTION, motion: motion, shakeKeyframes: shakeKeyframes, rippleDelays: rippleDelays,
    shareText: shareText, formatTime: formatTime, updateStreak: updateStreak, createHintCache: createHintCache, createPlayTimer: createPlayTimer };
  if (typeof module !== 'undefined' && module.exports) module.exports = PZUx;
  if (root) root.PZUx = PZUx;

  // --- self-test -------------------------------------------------------------------------------------------
  if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
    var assert = require('assert');
    // motion
    assert.strictEqual(motion('place', false).ms, 140);
    assert.deepStrictEqual(motion('place', true), { ms: 0, easing: 'linear', move: false });
    assert.strictEqual(motion('toast', true).ms, 150);
    // shake: starts and ends at 0, peak <= amplitude, null under reduced motion
    var sk = shakeKeyframes();
    assert.strictEqual(sk[0].transform, 'translateX(0px)');
    assert.strictEqual(sk[sk.length - 1].transform, 'translateX(0px)');
    assert.ok(sk.every(function (f) { return Math.abs(parseFloat(f.transform.slice(11))) <= 6; }));
    assert.strictEqual(shakeKeyframes({ reduced: true }), null);
    // ripple: centre first, corners last, total capped
    var r = rippleDelays(5, 5, 2, 2);
    assert.strictEqual(r[12], 0); assert.strictEqual(r[0], 90); assert.strictEqual(Math.max.apply(null, r), 90);
    var big = rippleDelays(30, 30, 0, 0, { metric: 'manhattan' });
    assert.ok(Math.max.apply(null, big) <= 900, 'capped at 900 ms');
    assert.ok(rippleDelays(4, 4, 0, 0, { reduced: true }).every(function (d) { return d === 0; }));
    // share text
    var st = shareText({ title: 'Lattice', dayNo: 42, solved: true, attempts: 3, maxAttempts: 6, timeMs: 125000, hintsUsed: 1,
      rows: [['miss', 'near', 'miss', 'miss', 'hit'], ['hit', 'near', 'miss', 'hit', 'hit'], ['hit', 'hit', 'hit', 'hit', 'hit']] });
    assert.strictEqual(st.text.split('\n')[0], 'Lattice #42 · 3/6 · 2:05 · 1 hint');
    assert.strictEqual(st.text.split('\n').length, 4);
    assert.strictEqual(st.alt, 'Lattice #42: solved in 3 of 6 tries, time 2:05, 1 hint.');
    assert.ok(shareText({ title: 'X', solved: false, maxAttempts: 6, palette: 'contrast', rows: [['hit']] }).text.indexOf('X/6') > 0);
    assert.throws(function () { shareText({ title: 'X', solved: true, rows: [['answer']] }); });
    assert.strictEqual(formatTime(3725000), '1:02:05');
    // streaks
    var s = null, e;
    e = updateStreak(s, 100); s = e.state; assert.strictEqual(e.event, 'start');
    e = updateStreak(s, 100); assert.strictEqual(e.event, 'already');
    e = updateStreak(s, 101); s = e.state; assert.strictEqual(s.current, 2);
    e = updateStreak(s, 104); s = e.state; assert.strictEqual(e.event, 'broken'); assert.strictEqual(s.current, 1); assert.strictEqual(s.best, 2);
    // freezes: earn one every 2 days (max 2), a 1-day gap is absorbed
    var f = null, o = { maxFreezes: 2, earnFreezeEvery: 2 };
    [1, 2, 3, 4].forEach(function (d) { f = updateStreak(f, d, o).state; });
    assert.strictEqual(f.freezes, 2); assert.strictEqual(f.current, 4);
    e = updateStreak(f, 6, o); assert.strictEqual(e.event, 'frozen'); assert.strictEqual(e.state.current, 5); assert.strictEqual(e.state.freezes, 1);
    // repair: break a 10-day streak, then play 3 days in a row -> 10 + 3
    var q = null, ro = { repairDays: 3 };
    for (var d = 1; d <= 10; d++) q = updateStreak(q, d, ro).state;
    e = updateStreak(q, 13, ro); q = e.state; assert.strictEqual(e.event, 'broken'); assert.strictEqual(q.current, 1);
    e = updateStreak(q, 14, ro); q = e.state; assert.strictEqual(q.current, 2);
    e = updateStreak(q, 15, ro); q = e.state; assert.strictEqual(e.event, 'repaired'); assert.strictEqual(q.current, 13); assert.strictEqual(q.best, 13);
    // hint cache with a fake clock
    var t = 0, hc = createHintCache({ now: function () { return t; } });
    assert.ok(hc.take() && hc.take() && hc.take()); assert.strictEqual(hc.take(), false);
    t = 29999; assert.strictEqual(hc.available(), 0); t = 30000; assert.strictEqual(hc.available(), 1);
    t = 90000; assert.strictEqual(hc.available(), 3); assert.strictEqual(hc.msUntilNext(), 0); assert.strictEqual(hc.used, 3);
    // timer: pauses, resumes, freezes at completion
    var c = 0, tm = createPlayTimer({ now: function () { return c; } });
    tm.start(); c = 5000; tm.pause(); c = 60000; assert.strictEqual(tm.elapsed(), 5000);
    tm.resume(); c = 65000; assert.strictEqual(tm.complete(), 10000); tm.resume(); c = 99000; assert.strictEqual(tm.elapsed(), 10000);
    // a second break during a pending repair cancels it
    var z = null; for (var k = 1; k <= 5; k++) z = updateStreak(z, k, ro).state;
    z = updateStreak(z, 8, ro).state; z = updateStreak(z, 11, ro).state;
    assert.strictEqual(z.repair, null); assert.strictEqual(z.current, 1);
    console.log('game-feel-and-ux.ux.js self-test: OK');
  }
})(typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this));
