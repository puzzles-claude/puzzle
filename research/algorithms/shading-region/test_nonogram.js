// test_nonogram.js - self-tests for nonogram.js.  Run: node test_nonogram.js   (prints "all nonogram tests passed")
'use strict';
const assert = require('assert');
const N = require('./nonogram.js');
const { UNK, FILL, EMPTY } = N;
const rng = N.defaultRng(12345);
const t0 = Date.now();

// 1. Line solver == brute force on 200k random partial lines (n <= 12), incl. infeasible ones.
function bruteSettle(line, clue) {
  const n = line.length;
  let any = false; const canF = new Array(n).fill(false), canE = new Array(n).fill(false);
  for (let m = 0; m < (1 << n); m++) {
    let ok = true;
    for (let i = 0; i < n && ok; i++) {
      const v = (m >> i) & 1 ? FILL : EMPTY;
      if (line[i] !== UNK && line[i] !== v) ok = false;
    }
    if (!ok) continue;
    const cells = Array.from({ length: n }, (_, i) => ((m >> i) & 1 ? FILL : EMPTY));
    const c = N.lineClue(cells, 0, 1, n);
    if (c.length !== clue.length || c.some((v, i) => v !== clue[i])) continue;
    any = true;
    for (let i = 0; i < n; i++) (cells[i] === FILL ? canF : canE)[i] = true;
  }
  if (!any) return null;
  return Uint8Array.from({ length: n }, (_, i) => (canF[i] && canE[i] ? UNK : canF[i] ? FILL : EMPTY));
}
let infeasible = 0;
for (let t = 0; t < 200000; t++) {
  const n = 1 + rng.int(12);
  const full = Array.from({ length: n }, () => (rng.next() < 0.55 ? FILL : EMPTY));
  let clue = N.lineClue(full, 0, 1, n);
  if (rng.next() < 0.2) clue = clue.map((v) => Math.max(1, v + rng.int(3) - 1)); // sometimes perturb -> often infeasible
  const line = Uint8Array.from(full, (v) => (rng.next() < 0.35 ? (rng.next() < 0.85 ? v : 3 - v) : UNK));
  const a = N.solveLine(line, clue), b = bruteSettle(line, clue);
  if (b === null) { infeasible++; assert.strictEqual(a, null, `expected contradiction ${line} ${clue}`); continue; }
  assert.ok(a, `unexpected contradiction ${Array.from(line)} [${clue}]`);
  assert.deepStrictEqual(Array.from(a), Array.from(b), `line ${Array.from(line)} clue [${clue}]`);
}
console.log(`line solver matches brute force on 200000 random lines (${infeasible} infeasible)`);

// 2. Exhaustive 4x4: every one of the 65,536 pictures. Count line-solvable ("simple") pictures and
//    pictures with a unique solution; the uniqueness checker must agree with clue-collision counting.
{
  const w = 4, h = 4, groups = new Map(), keys = [];
  let simple = 0, probe = 0;
  for (let m = 0; m < 65536; m++) {
    const pic = Uint8Array.from({ length: 16 }, (_, i) => ((m >> i) & 1 ? FILL : EMPTY));
    const p = N.cluesFromGrid(pic, w, h);
    const key = N.encodeId(p); keys.push(key);
    groups.set(key, (groups.get(key) || 0) + 1);
    if (N.lineSolve(p).status === 'solved') simple++;
  }
  let unique = 0, checked = 0;
  for (let m = 0; m < 65536; m++) {
    const expectUnique = groups.get(keys[m]) === 1;
    if (expectUnique) unique++;
    if (m % 7 === 0 || expectUnique) {          // check all unique ones and a 1/7 sample of the rest
      const r = N.countSolutions(N.decodeId(keys[m]), { limit: 2 });
      assert.strictEqual(r.count === 1, expectUnique, `uniqueness mismatch for ${keys[m]}`);
      checked++;
    }
    if (expectUnique) { const g = N.grade(N.decodeId(keys[m])); if (g.level === 'probe') probe++; }
  }
  console.log(`4x4 exhaustive: line-solvable ${simple}/65536 (${(100 * simple / 65536).toFixed(2)}%), unique ${unique}, ` +
    `unique-but-not-line-solvable ${unique - simple} (of which probe-solvable ${probe}); checker verified on ${checked}`);
  assert.strictEqual(simple, 51234);   // Wensveen 2022, Table 3: 51,234 Simple 4x4 nonograms
}

// 3. Tatham's hand example (pattern.c comment): unique but not line-solvable; one probe cracks it.
{
  const p = N.decodeId('4x4:2/1/2/1/1.1/2/1/1');
  assert.strictEqual(N.lineSolve(p).status, 'stuck');
  assert.strictEqual(N.countSolutions(p).count, 1);
  const g = N.grade(p);
  assert.strictEqual(g.level, 'probe');
  console.log('Tatham 4x4:2/1/2/1/1.1/2/1/1 ->', g.level, 'unknown after line solving:', g.unknownAfterLine);
}

// 4. Switching component: two solutions; diffCells pinpoints the ambiguity.
{
  const p = N.cluesFromGrid(Uint8Array.from([1, 2, 2, 1].map((v) => v)), 2, 2);
  const r = N.countSolutions(p, { limit: 5 });
  assert.strictEqual(r.count, 2);
  assert.deepStrictEqual(N.diffCells(r.solutions[0], r.solutions[1]), [0, 1, 2, 3]);
}

// 5. Random generator: puzzles are unique (by independent search) and solve back to the picture.
for (const [w, h] of [[5, 5], [10, 10], [15, 15], [20, 20]]) {
  const g = N.generateRandom(w, h, N.defaultRng(w * 100 + h));
  assert.ok(g);
  const r = N.countSolutions(g.puzzle, { limit: 2 });
  assert.strictEqual(r.count, 1);
  assert.deepStrictEqual(Array.from(r.solutions[0]), Array.from(g.solution));
  const id = N.encodeId(g.puzzle);
  assert.deepStrictEqual(N.decodeId(id), g.puzzle);
}
console.log('random generator: unique + round-trip ids OK for 5x5..20x20');

// 6. Picture repair. Two original 12x12 pictures that are NOT uniquely solvable as drawn.
const PICTURES = {
  sailboat: [
    '............', '.....#......', '.....##.....', '.....#.#....', '.....#..#...', '.....#...#..',
    '.....#####..', '.....#......', '############', '.##########.', '..########..', '............'],
  key: [
    '............', '..####......', '.#....#.....', '.#.##.#.....', '.#....######', '..####..#.#.',
    '........#.#.', '............', '..#.#.#.#.#.', '.#.#.#.#.#..', '............', '............'],
};
for (const [name, rows] of Object.entries(PICTURES)) {
  const w = 12, h = 12;
  const pic = Uint8Array.from(rows.join(''), (ch) => (ch === '#' ? FILL : EMPTY));
  const p = N.cluesFromGrid(pic, w, h);
  const base = N.grade(p);
  assert.strictEqual(base.level, 'multiple');
  const nsol = N.countSolutions(p, { limit: 1000 }).count;
  const mg = N.minimalGivens(pic, w, h, N.defaultRng(7));
  assert.strictEqual(N.lineSolve(mg.puzzle, mg.givens).status, 'solved');
  const mgCheck = N.countSolutions(mg.puzzle, { limit: 2, givens: mg.givens });
  assert.strictEqual(mgCheck.count, 1);
  const ad = N.adaptPicture(pic, w, h, N.defaultRng(7));
  assert.strictEqual(N.lineSolve(ad.puzzle).status, 'solved');
  assert.strictEqual(N.countSolutions(ad.puzzle).count, 1);
  console.log(`${name} 12x12 as drawn: ${nsol} solutions; minimalGivens -> ${mg.nGivens} pre-filled cells; ` +
    `adaptPicture -> ${ad.changed} extra black pixels (sweep difficulty ${N.sweepDifficulty(ad.puzzle)})`);
}

// 7. Sweep difficulty sanity: a full-row puzzle is difficulty 1 (Corollary 4.4 of Batenburg et al.).
{
  const pic = new Uint8Array(25).fill(EMPTY); for (let x = 0; x < 5; x++) pic[2 * 5 + x] = FILL;
  const p = N.cluesFromGrid(pic, 5, 5);
  assert.strictEqual(N.sweepDifficulty(p), 1);
}
console.log(`all nonogram tests passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
