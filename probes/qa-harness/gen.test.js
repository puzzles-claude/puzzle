'use strict';
// Headless generator/solver tests for puzzle.html's engine block. Run: node --test gen.test.js
// Uses node:test (built in) + fast-check (pinned in package.json). No browser needed.
const test = require('node:test');
const assert = require('node:assert/strict');
const fc = require('fast-check');
const { loadEngine } = require('./engine-loader');

const { Engine: E, calls } = loadEngine(process.env.PUZZLE_HTML || undefined); // PUZZLE_HTML=mutant.html for mutation checks
const plain = (x) => JSON.parse(JSON.stringify(x)); // vm-realm arrays -> this realm (deepStrictEqual compares prototypes)
// Gate runs are reproducible by default; set FC_SEED=random (or a number) to explore new cases.
const FC_SEED = process.env.FC_SEED === 'random' ? Date.now() ^ 0 : Number(process.env.FC_SEED || 20261210);
const SIZES = [4, 5, 6];

function isLatin(grid, n) {
  for (let k = 0; k < n; k++) {
    const row = new Set(), col = new Set();
    for (let j = 0; j < n; j++) { row.add(grid[k * n + j]); col.add(grid[j * n + k]); }
    if (row.size !== n || col.size !== n) return false;
  }
  return grid.every((v) => v >= 1 && v <= n);
}

// Independent oracle: every Latin square of order 4 (there are 576), built by naive permutation stacking.
function allLatin4() {
  const perms = [];
  (function p(a, rest) { if (!rest.length) perms.push(a); rest.forEach((v, i) => p([...a, v], rest.filter((_, j) => j !== i))); })([], [1, 2, 3, 4]);
  const out = [];
  (function stack(rows) {
    if (rows.length === 4) { out.push(rows.flat()); return; }
    for (const p of perms) if (rows.every((r) => r.every((v, c) => v !== p[c]))) stack([...rows, p]);
  })([]);
  return out;
}

test('engine never calls Math.random (reproducible from its seed)', () => {
  E.generate('tripwire', 5);
  assert.equal(calls.random, 0);
});

test('same seed + size => identical puzzle; generator version is stamped', () => {
  const a = plain(E.generate('daily:2026-12-10', 5));
  const b = plain(E.generate('daily:2026-12-10', 5));
  assert.deepEqual(a, b);
  assert.equal(a.gen, E.GEN);
});

test('golden puzzles: a changed generator must bump GEN', () => {
  // Pinned outputs. If these change without a GEN bump, saved games and share codes silently change meaning.
  const GOLDEN = { 1: { 'golden|4': '0041003404100000', 'daily:2026-12-10|5': '4003050001004500020000003' } };
  assert.ok(GOLDEN[E.GEN], 'GEN ' + E.GEN + ' has no golden set: record new strings when bumping GEN');
  for (const [k, want] of Object.entries(GOLDEN[E.GEN])) {
    const [seed, n] = k.split('|');
    assert.equal(E.generate(seed, +n).givens.join(''), want, k);
  }
});

test('solver agrees with an independent brute-force oracle (n=4, 576 squares)', () => {
  const all = allLatin4();
  assert.equal(all.length, 576); // known count of 4x4 Latin squares
  fc.assert(
    fc.property(fc.array(fc.integer({ min: 0, max: 4 }), { minLength: 16, maxLength: 16 }), (partial) => {
      const expected = all.filter((sq) => sq.every((v, i) => partial[i] === 0 || partial[i] === v)).length;
      assert.equal(E.countSolutions(partial, 4, Infinity), expected);
    }),
    { seed: FC_SEED, numRuns: 400 }
  );
});

test('property: every generated puzzle is solvable, unique, consistent and minimal', () => {
  fc.assert(
    fc.property(fc.string({ maxLength: 24 }), fc.constantFrom(...SIZES), (seed, n) => {
      const p = E.generate(seed, n);
      assert.ok(isLatin(p.solution, n), 'solution is a Latin square');
      assert.ok(E.isSolved(p.solution, n) && !E.isSolved(p.givens, n), 'win check accepts the solution, not the start');
      assert.ok(p.givens.every((v, i) => v === 0 || v === p.solution[i]), 'givens agree with solution');
      assert.equal(E.countSolutions(p.givens, n, 2), 1, 'exactly one solution');
      assert.deepEqual(plain(E.solve(p.givens, n)), plain(p.solution), 'solver finds the stored solution');
      for (let i = 0; i < n * n; i++) { // minimal: every remaining clue is necessary
        if (!p.givens[i]) continue;
        const g = p.givens.slice(); g[i] = 0;
        assert.ok(E.countSolutions(g, n, 2) >= 2, 'clue ' + i + ' is redundant');
      }
    }),
    { seed: FC_SEED, numRuns: 1000 }
  );
});

test('exhaustive: every daily puzzle for 366 days x 3 sizes is unique-solvable', (t) => {
  const t0 = performance.now();
  let checked = 0;
  const start = Date.UTC(2026, 11, 10);
  for (let d = 0; d < 366; d++) {
    const key = new Date(start + d * 86400000).toISOString().slice(0, 10);
    for (const n of SIZES) {
      const p = E.generate('daily:' + key, n);
      assert.equal(E.countSolutions(p.givens, n, 2), 1, key + ' n=' + n);
      checked++;
    }
  }
  t.diagnostic(checked + ' daily puzzles verified in ' + (performance.now() - t0).toFixed(0) + ' ms');
});

test('variety: 300 seeds give 300 distinct puzzles; clue counts reported', (t) => {
  const seen = new Set(), clues = [];
  for (let s = 0; s < 300; s++) {
    const p = E.generate('v' + s, 5);
    seen.add(p.givens.join(''));
    clues.push(p.givens.filter(Boolean).length);
  }
  clues.sort((a, b) => a - b);
  assert.equal(seen.size, 300);
  t.diagnostic('n=5 clue count min/median/max: ' + clues[0] + '/' + clues[150] + '/' + clues[299]);
});

// Added after a mutation run: breaking conflicts() (ignoring columns) passed every test above.
test('property: conflicts()/isSolved() match an independent checker on arbitrary grids', () => {
  fc.assert(
    fc.property(fc.constantFrom(4, 5), fc.infiniteStream(fc.integer({ min: 0, max: 5 })), (n, stream) => {
      const grid = [...stream.take(n * n)].map((v) => Math.min(v, n));
      const expected = [];
      for (let i = 0; i < n * n; i++) {
        if (!grid[i]) continue;
        const r = Math.floor(i / n), c = i % n;
        let clash = false;
        for (let j = 0; j < n * n; j++) if (j !== i && grid[j] === grid[i] && (Math.floor(j / n) === r || j % n === c)) clash = true;
        if (clash) expected.push(i);
      }
      assert.deepEqual(plain(E.conflicts(grid, n)).sort((a, b) => a - b), expected);
      assert.equal(E.isSolved(grid, n), isLatin(grid, n));
    }),
    { seed: FC_SEED, numRuns: 500 }
  );
});

test('negative controls: the checker rejects broken inputs', () => {
  assert.ok(E.countSolutions(new Array(16).fill(0), 4, 2) >= 2, 'empty grid is not unique');
  const clash = new Array(16).fill(0); clash[0] = 1; clash[1] = 1;
  assert.equal(E.countSolutions(clash, 4, 2), 0, 'conflicting givens have no solution');
  assert.throws(() => E.generate('x', 9), { name: 'RangeError' }); // vm realm: match by name, not constructor
});
