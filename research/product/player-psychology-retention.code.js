/* player-psychology-retention.code.js
 * Companion code for research/product/player-psychology-retention.md.
 * Three small, dependency-free modules that turn the report's design rules into code.
 * Everything stays on the device: no ids, no timestamps leave the page.
 *
 *   PZPsych.createDifficultyPicker()  transparent lanes + sawtooth pacing + rescue after a give-up
 *   PZPsych.createStuckDetector()     decides WHEN to offer the next hint rung (never shows it by itself)
 *   PZPsych.dailyGreeting()           loss-free copy for the daily screen (streaks, absences, "done for today")
 *
 * Run `node player-psychology-retention.code.js` to execute the self-test.
 */
(function (root) {
  'use strict';

  // ---------- 1. Difficulty picker ----------------------------------------
  // P(solve) uses the same logistic form as Elo: 1 / (1 + 10^((d - s) / 400)).
  // Lanes are chosen by the player and always visible (report section 3.3).
  var LANES = {
    relaxed:  { target: 0.92, label: 'Relaxed' },
    standard: { target: 0.80, label: 'Standard' },
    spicy:    { target: 0.60, label: 'Spicy' }
  };
  var BREATHER_EVERY = 4;     // every 4th pick is easier (sawtooth pacing) [assumption]
  var BREATHER_BONUS = 0.08;  // breather target = lane target + 0.08
  var RESCUE_BONUS = 0.10;    // one easier pick right after a give-up, offered not forced

  function pSolve(skill, difficulty) {
    return 1 / (1 + Math.pow(10, (difficulty - skill) / 400));
  }
  // Difficulty whose expected solve probability equals p for this skill.
  function difficultyFor(skill, p) {
    var q = Math.min(0.99, Math.max(0.01, p));
    return skill - 400 * Math.log10(q / (1 - q));
  }

  // Skill = MAP estimate of a one-parameter logistic (Rasch/Elo) model over the player's
  // first attempts, with a normal prior. Unlike a small-K Elo update, it still converges
  // when the player stays in an easy lane where almost every puzzle is solved.
  var LN10_400 = Math.LN10 / 400;
  function mapSkill(history, mu, sigma, start) {
    var s = start, inv = 1 / (sigma * sigma);
    for (var it = 0; it < 30; it++) {
      var g = -(s - mu) * inv, h = -inv;
      for (var i = 0; i < history.length; i++) {
        var p = pSolve(s, history[i][0]);
        g += (history[i][1] - p) * LN10_400;
        h -= p * (1 - p) * LN10_400 * LN10_400;
      }
      var step = Math.max(-400, Math.min(400, -g / h));
      s += step;
      if (Math.abs(step) < 0.01) break;
    }
    return s;
  }

  function createDifficultyPicker(opts) {
    opts = opts || {};
    var prior = { mu: typeof opts.skill === 'number' ? opts.skill : 1200, sigma: opts.priorSigma || 350 };
    var state = {
      lane: LANES[opts.lane] ? opts.lane : 'relaxed', // first visit starts gentle
      skill: prior.mu,
      prior: prior,         // persisted so a restored picker keeps the same prior (fixed in verification)
      history: [],          // [difficulty, solved 0/1] for first attempts only, newest last
      picks: 0,
      rescuePending: false
    };
    var MAX_HISTORY = 200;  // bounded storage; old evidence ages out as the player improves
    // Restore a saved state (from toJSON(), e.g. read from localStorage inside try/catch).
    var saved = opts.state;
    if (saved && typeof saved.skill === 'number' && Array.isArray(saved.history)) {
      if (LANES[saved.lane]) state.lane = saved.lane;
      if (saved.prior && typeof saved.prior.mu === 'number' && saved.prior.sigma > 0) {
        prior = { mu: saved.prior.mu, sigma: saved.prior.sigma };
        state.prior = prior;
      }
      state.skill = saved.skill;
      state.history = saved.history.filter(function (h) {
        return Array.isArray(h) && typeof h[0] === 'number' && (h[1] === 0 || h[1] === 1);
      }).slice(-MAX_HISTORY);
      state.picks = saved.picks | 0;
      state.rescuePending = !!saved.rescuePending;
    }

    return {
      setLane: function (lane) { if (LANES[lane]) state.lane = lane; },
      // pool: [{id, d}] with static difficulty ratings shipped in puzzles.json.
      next: function (pool, playedIds) {
        var played = new Set(playedIds || []);
        var cands = pool.filter(function (p) { return !played.has(p.id); });
        if (!cands.length) return null;
        state.picks += 1;
        var target = LANES[state.lane].target;
        var reason = 'lane';
        if (state.rescuePending) { target += RESCUE_BONUS; reason = 'rescue'; state.rescuePending = false; }
        else if (state.picks % BREATHER_EVERY === 0) { target += BREATHER_BONUS; reason = 'breather'; }
        target = Math.min(0.97, target);
        var want = difficultyFor(state.skill, target);
        cands.sort(function (a, b) { return Math.abs(a.d - want) - Math.abs(b.d - want); });
        var pick = cands[0];
        return { id: pick.id, d: pick.d, expected: pSolve(state.skill, pick.d), reason: reason,
                 lane: LANES[state.lane].label };
      },
      // Only the first attempt at a puzzle moves the skill estimate (as Lichess does).
      record: function (puzzle, outcome /* 'solved' | 'gaveUp' */, firstAttempt) {
        var solved = outcome === 'solved' ? 1 : 0;
        if (firstAttempt) {
          state.history.push([puzzle.d, solved]);
          if (state.history.length > MAX_HISTORY) state.history.shift();
          state.skill = mapSkill(state.history, prior.mu, prior.sigma, state.skill);
        }
        if (!solved) state.rescuePending = true;
      },
      // Pool coverage check: is there a puzzle near the lane target at all?
      // Pass playedIds to check the puzzles still unplayed (the pool can run out over time;
      // without it, coverage() looks at the whole pool). playedIds added in verification.
      coverage: function (pool, playedIds) {
        var played = new Set(playedIds || []);
        var want = difficultyFor(state.skill, LANES[state.lane].target);
        var best = pool.reduce(function (m, p) {
          return played.has(p.id) ? m : Math.min(m, Math.abs(p.d - want));
        }, Infinity);
        return { wantD: want, gap: best, ok: best <= 50 };
      },
      toJSON: function () { return JSON.parse(JSON.stringify(state)); }
    };
  }

  // ---------- 2. Stuck detector --------------------------------------------
  // Feed it board events; it returns 'offer' when a hint rung should be OFFERED
  // (a quiet button pulse), never auto-revealed. Thresholds are [assumption]s to tune.
  function createStuckDetector(opts) {
    opts = opts || {};
    var cfg = {
      noProgressMs: opts.noProgressMs || 90000,   // 90 s of active time without progress
      errorBurst: opts.errorBurst || 3,           // 3 errors ...
      errorWindowMs: opts.errorWindowMs || 60000, // ... within 60 s
      undoLoop: opts.undoLoop || 6,               // 6 undos ...
      undoWindowMs: opts.undoWindowMs || 30000,   // ... within 30 s
      cooldownMs: opts.cooldownMs || 120000,      // at most one offer per 2 min
      maxOffersPerPuzzle: opts.maxOffersPerPuzzle || 3,
      purist: !!opts.purist                       // purist mode: never offer
    };
    var activeMs = 0, lastProgressActive = 0, lastOfferActive = -Infinity, offers = 0;
    var errors = [], undos = [];
    function prune(list, windowMs) { while (list.length && activeMs - list[0] > windowMs) list.shift(); }

    function check() {
      if (cfg.purist || offers >= cfg.maxOffersPerPuzzle) return null;
      if (activeMs - lastOfferActive < cfg.cooldownMs) return null;
      prune(errors, cfg.errorWindowMs); prune(undos, cfg.undoWindowMs);
      var why = null;
      if (activeMs - lastProgressActive >= cfg.noProgressMs) why = 'noProgress';
      else if (errors.length >= cfg.errorBurst) why = 'errorBurst';
      else if (undos.length >= cfg.undoLoop) why = 'undoLoop';
      if (!why) return null;
      offers += 1; lastOfferActive = activeMs; errors.length = 0; undos.length = 0;
      return { action: 'offer', why: why, offerNumber: offers };
    }
    return {
      // dtActiveMs: active time since the previous event (the caller pauses on hide / idle).
      event: function (type, dtActiveMs) {
        activeMs += Math.max(0, dtActiveMs || 0);
        if (type === 'progress') lastProgressActive = activeMs;   // a cell newly and correctly fixed
        else if (type === 'error') errors.push(activeMs);
        else if (type === 'undo') undos.push(activeMs);
        else if (type === 'hintTaken') lastProgressActive = activeMs; // taking help resets the clock
        return check();
      },
      reset: function () { activeMs = 0; lastProgressActive = 0; lastOfferActive = -Infinity; offers = 0; errors = []; undos = []; }
    };
  }

  // ---------- 3. Daily greeting (loss-free copy) ---------------------------
  // dayIndex: integer days (use Date.UTC(y, m, d) / 864e5 on the LOCAL date; see game-feel report).
  // history: sorted unique dayIndex values on which the player solved >= 1 puzzle.
  function dailyGreeting(today, history, opts) {
    opts = opts || {};
    var dailyLimit = opts.dailyLimit || 1;
    var solvedToday = opts.solvedToday || 0;
    var days = (history || []).filter(function (d) { return d <= today; });
    var last = days.length ? days[days.length - 1] : null;
    var run = 0;
    if (last !== null && today - last <= 1) {
      run = 1;
      for (var i = days.length - 1; i > 0 && days[i] - days[i - 1] === 1; i--) run++;
    }
    var month = days.filter(function (d) { return today - d < 30; }).length;
    var out = { state: 'fresh', headline: '', detail: '', showRun: false };

    if (solvedToday >= dailyLimit) {
      out.state = 'done';
      out.headline = 'Done for today.';
      out.detail = 'New puzzle tomorrow. The archive is open if you want more.';
    } else if (last === null) {
      out.state = 'first';
      out.headline = 'Today’s puzzle';
      out.detail = 'About 5 minutes. No timer unless you want one.';
    } else if (today - last >= 2) {
      out.state = 'welcomeBack';            // never "streak lost"
      out.headline = 'Welcome back.';
      out.detail = month > 0 ? ('You have played ' + month + ' of the last 30 days.') : 'Pick up wherever you like.';
    } else {
      out.state = 'fresh';
      out.headline = 'Today’s puzzle';
      out.detail = '';
    }
    // Show the run only from 2 days, only as a neutral fact (game-feel report section 14).
    if (run >= 2 && out.state !== 'welcomeBack') { out.showRun = true; out.run = run; out.runText = run + ' days in a row'; }
    out.daysThisMonth = month;
    return out;
  }

  var api = { LANES: LANES, pSolve: pSolve, difficultyFor: difficultyFor,
              createDifficultyPicker: createDifficultyPicker,
              createStuckDetector: createStuckDetector, dailyGreeting: dailyGreeting };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PZPsych = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ---------- self-test (node) ------------------------------------------------
if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
  var assert = require('assert');
  var P = module.exports;

  // pSolve / difficultyFor are inverses
  [0.6, 0.8, 0.92].forEach(function (p) {
    assert(Math.abs(P.pSolve(1200, P.difficultyFor(1200, p)) - p) < 1e-9);
  });

  // Picker: lanes, breather and rescue
  var pool = [];
  for (var i = 0; i < 400; i++) pool.push({ id: 'p' + i, d: 600 + i * 4 });   // d from 600 to 2196
  var pk = P.createDifficultyPicker({ lane: 'standard', skill: 1400 });
  var played = [], reasons = [];
  for (var n = 1; n <= 8; n++) {
    var x = pk.next(pool, played); played.push(x.id); reasons.push(x.reason);
    if (x.reason === 'lane') assert(Math.abs(x.expected - 0.80) < 0.02, 'lane target ' + x.expected);
    if (x.reason === 'breather') assert(Math.abs(x.expected - 0.88) < 0.02, 'breather ' + x.expected);
  }
  assert.deepStrictEqual(reasons, ['lane', 'lane', 'lane', 'breather', 'lane', 'lane', 'lane', 'breather']);
  pk.record({ d: 1300 }, 'gaveUp', true);
  var r = pk.next(pool, played);
  assert.strictEqual(r.reason, 'rescue');
  assert(r.expected > 0.85, 'rescue is easier: ' + r.expected);
  // Only first attempts move skill
  var s0 = pk.toJSON().skill; pk.record({ d: 1300 }, 'solved', false);
  assert.strictEqual(pk.toJSON().skill, s0);

  // Skill converges toward a simulated player's true skill (first attempts only)
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  var rand = rng(42), trueSkill = 1650, sim = P.createDifficultyPicker({ lane: 'standard', skill: 1200 }), seen = [];
  for (var t = 0; t < 150; t++) {
    var q = sim.next(pool, seen); seen.push(q.id);
    sim.record(q, rand() < P.pSolve(trueSkill, q.d) ? 'solved' : 'gaveUp', true);
  }
  var est = sim.toJSON().skill;
  assert(Math.abs(est - trueSkill) < 150, 'skill estimate ' + est.toFixed(0));
  // Save / restore round trip keeps lane, skill, history and the pending rescue
  var restored = P.createDifficultyPicker({ state: JSON.parse(JSON.stringify(sim.toJSON())) });
  assert.deepStrictEqual(restored.toJSON(), sim.toJSON());
  // Garbage in storage falls back to defaults instead of throwing
  assert.strictEqual(P.createDifficultyPicker({ state: { skill: 'x' } }).toJSON().skill, 1200);
  // Coverage: a weak player in the relaxed lane needs puzzles below this pool's floor (d = 600)
  var weak = P.createDifficultyPicker({ lane: 'relaxed', skill: 700 });
  assert.strictEqual(weak.coverage(pool).ok, false);
  assert.strictEqual(P.createDifficultyPicker({ lane: 'standard', skill: 1200 }).coverage(pool).ok, true);
  // Coverage over unplayed puzzles only: once the easy end is used up, a relaxed 1200 player is not covered
  var mid = P.createDifficultyPicker({ lane: 'relaxed', skill: 1200 });
  var usedEasy = pool.filter(function (p) { return p.d <= 900; }).map(function (p) { return p.id; });
  assert.strictEqual(mid.coverage(pool).ok, true);
  assert.strictEqual(mid.coverage(pool, usedEasy).ok, false);
  // A custom prior survives save / restore
  var custom = P.createDifficultyPicker({ lane: 'standard', skill: 1500, priorSigma: 200 });
  custom.record({ d: 1500 }, 'solved', true);
  var back = P.createDifficultyPicker({ state: JSON.parse(JSON.stringify(custom.toJSON())) });
  assert.deepStrictEqual(back.toJSON().prior, { mu: 1500, sigma: 200 });
  back.record({ d: 1600 }, 'gaveUp', true); custom.record({ d: 1600 }, 'gaveUp', true);
  assert(Math.abs(back.toJSON().skill - custom.toJSON().skill) < 1e-6, 'restored picker updates like the original');

  // Stuck detector
  var sd = P.createStuckDetector();
  assert.strictEqual(sd.event('progress', 10000), null);
  assert.strictEqual(sd.event('move', 50000), null);            // 50 s without progress
  var o1 = sd.event('move', 41000);                              // 91 s -> offer
  assert(o1 && o1.why === 'noProgress');
  assert.strictEqual(sd.event('move', 60000), null);            // cooldown (2 min) blocks a repeat
  sd.reset();
  sd.event('error', 1000); sd.event('error', 1000);
  var o2 = sd.event('error', 1000);
  assert(o2 && o2.why === 'errorBurst');
  sd.reset();
  for (var u = 0; u < 5; u++) assert.strictEqual(sd.event('undo', 2000), null);
  assert.strictEqual(sd.event('undo', 2000).why, 'undoLoop');
  var pur = P.createStuckDetector({ purist: true });
  assert.strictEqual(pur.event('move', 999999), null);

  // Daily greeting: never loss-framed
  var g1 = P.dailyGreeting(100, [], {});
  assert.strictEqual(g1.state, 'first');
  var g2 = P.dailyGreeting(100, [97, 98, 99], {});
  assert(g2.showRun && g2.run === 3 && g2.runText === '3 days in a row');
  var g3 = P.dailyGreeting(100, [90, 91, 92, 93, 94, 95], {});
  assert.strictEqual(g3.state, 'welcomeBack');
  assert(!/lost|broke|miss|fail/i.test(g3.headline + g3.detail), 'no loss framing');
  assert.strictEqual(g3.daysThisMonth, 6);
  var g4 = P.dailyGreeting(100, [99, 100], { solvedToday: 1 });
  assert.strictEqual(g4.state, 'done');
  assert(g4.showRun && g4.run === 2);
  var g5 = P.dailyGreeting(100, [98], {});            // last played the day before yesterday
  assert.strictEqual(g5.state, 'welcomeBack');

  console.log('player-psychology-retention.code.js: all self-tests passed (skill estimate ' + est.toFixed(0) + ' vs true 1650)');
}
