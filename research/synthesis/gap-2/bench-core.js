// bench-core.js - one lane of the practice-generation benchmark; runs unchanged in Node and in a browser page.
// runLane(lane, count, {S, K, PZ}) -> stats. Seeds follow SYNTHESIS §6.1: 'lantern:g1:practice:<i>:<lane>' (sfc32).
(function (root) {
  'use strict';
  const LANES = {
    relaxed: { n: 6, tiers: [1, 2] }, standard: { n: 7, tiers: [3, 3] },
    tricky: { n: 8, tiers: [4, 4] }, expert: { n: 8, tiers: [5, 5] },          // generate()'s default maxTries = 200
    expert2000: { n: 8, tiers: [5, 5], maxTries: 2000, seedLane: 'expert' },   // same seeds, no early give-up
  };
  const q = (xs, p) => { const s = xs.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]; };
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  function runLane(id, count, api) {
    const { S, K, PZ } = api, L = LANES[id], n = L.n, clock = () => performance.now();
    const gen = [], attempts = [], verdict = [], trace = [], hint = [], repair = [];
    let aborts = 0, boards = '';
    for (let i = 1; i <= count; i++) {
      const rng = PZ.rng.create(PZ.rng.seed('lantern', 1, 'practice', i, L.seedLane || id));
      let t0 = clock();
      const g = S.generate(n, rng, { minTier: L.tiers[0], maxTier: L.tiers[1], maxTries: L.maxTries || 200 });
      gen.push(clock() - t0);
      if (!g) { aborts++; continue; }
      attempts.push(g.attempts);
      boards += K.formatBeds(n, g.regions) + ';';
      // live verdict for the painter: capped count + grade (what the maker runs after every stroke)
      t0 = clock(); S.countSolutions(n, g.regions, 2); S.humanSolve(n, g.regions); verdict.push(clock() - t0);
      // full step trace (hint ladder source) and the next hint from an empty board
      t0 = clock(); K.traceSolve(n, g.regions); trace.push(clock() - t0);
      t0 = clock(); K.nextHint(n, g.regions, { lit: [], dots: [] }, g.solution); hint.push(clock() - t0);
      // editor repair on a one-slip copy (one random legal border move); skipped when the slip keeps it unique
      const ms = K.borderMoves(n, g.regions), [c, to] = ms[rng.int(ms.length)], r = Int8Array.from(g.regions); r[c] = to;
      if (S.countSolutions(n, r, 2).count !== 1) { t0 = clock(); K.suggestRepair(n, r, { auto: false }); repair.push(clock() - t0); }
    }
    const stat = (xs) => (xs.length ? { p50: +q(xs, 0.5).toFixed(2), p95: +q(xs, 0.95).toFixed(2), max: +Math.max(...xs).toFixed(2), mean: +(sum(xs) / xs.length).toFixed(2) } : null);
    return {
      lane: id, n, tiers: L.tiers, maxTries: L.maxTries || 200, seeds: count, aborts, firstCall: +gen[0].toFixed(2),
      gen: stat(gen), attempts: stat(attempts), verdict: stat(verdict), trace: stat(trace), hint: stat(hint), repair: stat(repair),
      over50: gen.filter((x) => x > 50).length, boardsHash: PZ.rng.hash(boards),
    };
  }
  // fixed integer work, to check the CPU throttle factor; the same source runs on the main thread and in a Worker
  const CALIBRATE = 'function () { let x = 0, k = 0; const t0 = performance.now(); while (k < 8e6) { x = (x * 1103515245 + 12345) | 0; k++; } return +(performance.now() - t0).toFixed(1) + (x & 0) * 0; }';
  const calibrate = new Function('return ' + CALIBRATE)();
  const api = { LANES, runLane, calibrate, CALIBRATE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LaneBench = api;
})(typeof self !== 'undefined' ? self : globalThis);
