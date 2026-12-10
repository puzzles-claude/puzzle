'use strict';
// Tests for crossing-layout.js. Run: node test.js            (node 22, no npm deps)
//                                     node test.js --write-goldens   (rewrite goldens.json; review the diff)
// ENABLE is needed only for --write-goldens and the random smoke: set ENABLE=/path/to/enable1.txt.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const X = require('./crossing-layout.js');
const { makeRng } = require('../../algorithms/number-latin-square/rng.js');

const GOLDEN_FILE = path.join(__dirname, 'goldens.json');
const ENABLE = process.env.ENABLE || '/tmp/claude-0/s/745098434361/scratchpad/enable/enable1.txt';
const ERR_RE = /^CONFIG\.puzzles\[\d+\]\.(entries(\[\d+\]\.answer)?|layout(\.gen)?): .+; fix: .+$/;

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('ok   ' + name); } catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + (e && e.message)); }
}
const E = (answers) => answers.map((a) => ({ answer: a, clue: 'clue for ' + a }));
const R = (o = {}) => Object.assign({ maxCols: 10, maxRows: 12, minCrossings: 1 }, o);
function okLayout(entries, opts = {}) {
  const L = X.layoutCrossword(entries, R(opts));
  assert.equal(L.ok, true, 'expected a layout, got ' + JSON.stringify(L.errors));
  const v = X.validateLayout(L, entries, R(opts));
  assert.deepEqual(v, [], 'validator: ' + v.join(' | '));
  return L;
}
function errLayout(entries, re, opts = {}) {
  const L = X.layoutCrossword(entries, R(opts));
  assert.equal(L.ok, false, 'expected named errors, got a layout');
  for (const e of L.errors) assert.match(e, ERR_RE, 'error not in CONFIG.path: problem; fix: form: ' + e);
  assert.ok(L.errors.some((e) => re.test(e)), 'no error matches ' + re + ': ' + L.errors.join(' | '));
  return L;
}
const digest = (L) => X.hash32(JSON.stringify([L.cols, L.rows, L.placements.map((p) => [p.entry, p.row, p.col, p.dir[0], p.number])])).toString(16).padStart(8, '0');

// ------------------------------------------------------------------ adversarial lists
t('nested CAT / CATS: both placed, never colinear, validator passes', () => {
  const L = okLayout(E(['CAT', 'CATS', 'SCAT', 'TACO', 'COAST']));
  const a = L.placements[0], b = L.placements[1];
  assert.ok(!(a.dir === b.dir && (a.dir === 'across' ? a.row === b.row : a.col === b.col) &&
    Math.abs((a.dir === 'across' ? a.col - b.col : a.row - b.row)) < 4), 'CAT sits inside CATS');
});
t('reversals and anagrams STAR / RATS / ARTS / TSAR / TARS', () => { okLayout(E(['STAR', 'RATS', 'ARTS', 'TSAR', 'TARS'])); });
t('palindromes and shared-everything list', () => { okLayout(E(['LEVEL', 'RADAR', 'REFER', 'CIVIC', 'ROTOR', 'RACECAR'])); });
t('duplicate answer is a named error', () => { errLayout(E(['APPLE', 'PEAR', 'APPLE', 'PLUM', 'GRAPE']), /entries\[2\]\.answer: APPLE repeats entries\[0\]/); });
t('duplicate after accent folding (Café / CAFE) is a named error', () => { errLayout(E(['Café', 'CAFE', 'LATTE', 'MOCHA', 'TEA']), /entries\[1\]\.answer: CAFE repeats entries\[0\]/); });
t('word with no shared letters is a named error (spec wording)', () => {
  errLayout(E(['QUIZ', 'BAKED', 'BREAD', 'DEAR', 'READ']), /entries\[0\]\.answer: QUIZ shares no letters with the other answers; fix: add a word that crosses it or remove it\./);
});
t('two letter-disjoint groups are a named error', () => {
  errLayout(E(['MOON', 'NOON', 'MONO', 'BEER', 'REED', 'DEER']), /group of answers that shares no letters with the rest/);
});
t('word longer than maxCols but within maxRows is placed down', () => {
  const L = okLayout(E(['CHAMPIONSHIP', 'CHAMP', 'PIANO', 'SHIP', 'OPERA', 'HONEY']));
  assert.equal(L.placements[0].dir, 'down');
});
t('word longer than both bounds is a named error', () => { errLayout(E(['ENCYCLOPEDIAS', 'CAT', 'DOG', 'COD', 'GOAT']), /ENCYCLOPEDIAS has 13 letters but the grid is 10x12/); });
t('accented input folds (Café, Crème brûlée, Jalapeño, Smörgåsbord, Piñata, naïve)', () => {
  const entries = E(['Café', 'Crème brûlée', 'Jalapeño', 'Smörgåsbord', 'Piñata', 'naïve']);
  const L = okLayout(entries);
  assert.deepEqual(L.placements.map((p) => p.answer), ['CAFE', 'CREMEBRULEE', 'JALAPENO', 'SMORGASBORD', 'PINATA', 'NAIVE']);
});
t('letters normAnswer would drop (Ø, Æ, Œ, Ł, non-Latin) are named errors, not silent', () => {
  assert.equal(X.normAnswer('Ørsted'), 'RSTED'); // the silent loss this check prevents
  errLayout(E(['Ørsted', 'WIND', 'POWER', 'TURBINE', 'ENERGY']), /"Ørsted" has letters that are not A-Z after removing accents \(Ø\)/);
  errLayout(E(['東京', 'TOKYO', 'OSAKA', 'KYOTO', 'NARA']), /"東京" has letters that are not A-Z/);
  errLayout(E(['Æsir', 'ODIN', 'THOR', 'LOKI', 'FREYA']), /\(Æ\)/);
});
t('ß folds to SS through toUpperCase (Straße -> STRASSE)', () => { assert.equal(X.normAnswer('Straße'), 'STRASSE'); });
t('too short, too few and too many entries are named errors', () => {
  errLayout(E(['OX', 'BOX', 'FOX', 'SOX', 'LOX']), /entries\[0\]\.answer: "OX" has 2 letters; fix: use 3 or more letters/);
  errLayout(E(['CAT', 'ACT', 'TAC', 'CAB']), /^CONFIG\.puzzles\[0\]\.entries: 4 entries; fix: use 5 to 30\./);
  const many = []; for (let i = 0; i < 31; i++) many.push('AB' + String.fromCharCode(65 + (i % 26)) + String.fromCharCode(65 + ((i / 26) | 0)) + 'E');
  errLayout(E(many), /entries: 31 entries; fix: use 5 to 30\./);
});
t('a list that cannot fit names the left-out entries and the fix', () => {
  const long = ['ABSOLUTE', 'BACKBONE', 'CALENDAR', 'DAUGHTER', 'ELECTRIC', 'FESTIVAL', 'GENEROUS', 'HOSPITAL', 'INDUSTRY', 'JUDGMENT',
    'KEYBOARD', 'LANGUAGE', 'MOUNTAIN', 'NATIONAL', 'OBSTACLE', 'PAINTING', 'QUESTION', 'RAINBOWS', 'SANDWICH', 'TERRIBLE'];
  const L = errLayout(E(long), /did not fit in a 10x12 grid \(best layout placed \d+ of 20 entries; also left out: .+\); fix: remove \d+ entries, use shorter answers, or allow a larger grid\./);
  assert.ok(L.best.placed < 20);
});
t('puzzle index flows into the error path', () => {
  const L = X.layoutCrossword(E(['QUIZ', 'BAKED', 'BREAD', 'DEAR', 'READ']), R({ path: 'CONFIG.puzzles[3]' }));
  assert.match(L.errors[0], /^CONFIG\.puzzles\[3\]\.entries\[0\]\.answer: /);
});
t('minCrossings 2 is honoured (every entry crosses 2) or named', () => {
  // regression: the first build ignored minCrossings > 1 and the validator caught it (BASIL, MINT had 1)
  for (const list of [['BASIL', 'THYME', 'PARSLEY', 'MINT', 'SAGE', 'CHIVES'], ['STAR', 'RATS', 'ARTS', 'TSAR', 'TARS', 'RAT']]) {
    const entries = E(list), L = X.layoutCrossword(entries, R({ minCrossings: 2 }));
    if (L.ok) assert.deepEqual(X.validateLayout(L, entries, R({ minCrossings: 2 })), []);
    else for (const e of L.errors) assert.match(e, ERR_RE);
  }
});

// ------------------------------------------------------------------ lane policy (buildCrossword)
t('lanes: a short list stays in the phone lane', () => {
  const L = X.buildCrossword(E(['BASIL', 'THYME', 'PARSLEY', 'MINT', 'SAGE', 'CHIVES', 'OREGANO', 'DILL']));
  assert.equal(L.ok, true); assert.equal(L.lane, 'phone');
});
t('lanes: 64 letters goes to the 13x13 zoom lane and validates there', () => {
  const entries = E(['BECAUSE', 'FRIEND', 'AGAIN', 'SAID', 'PEOPLE', 'WOULD', 'COULD', 'SHOULD', 'THEIR', 'THERE', 'WHICH', 'WHERE']);
  const L = X.buildCrossword(entries);
  assert.equal(L.ok, true); assert.equal(L.lane, 'zoom'); assert.equal(L.letters, 64);
  assert.deepEqual(X.validateLayout(L, entries, R({ maxCols: 13, maxRows: 13 })), []);
});
t('lanes: over the letter budget is one named error before any search', () => {
  const L = X.buildCrossword(E(['NOVEL', 'AUTHOR', 'CHAPTER', 'PLOT', 'HERO', 'VILLAIN', 'SETTING', 'THEME', 'GENRE', 'POETRY', 'PROSE', 'DRAMA', 'FABLE', 'MYTH', 'LEGEND', 'SAGA', 'EPIC', 'VERSE', 'RHYME', 'STANZA']));
  assert.equal(L.ok, false);
  assert.match(L.errors[0], /^CONFIG\.puzzles\[0\]\.entries: 20 answers with 105 letters in total; a 13x13 grid reliably holds about 72; fix: remove words or use shorter answers to cut 33 letters\.$/);
});
t('lanes: a list that fits no grid gets a words-not-size fix (family names, proved impossible up to 15x15)', () => {
  const L = X.buildCrossword(E(['MARGARET', 'JOHN', 'SARAH', 'DAVID', 'EMMA', 'LUCY', 'PETER', 'GRACE']), { maxLane: 'large' });
  assert.equal(L.ok, false);
  assert.match(L.errors[0], /entries\[5\]\.answer: LUCY could not cross the other answers in any grid up to 15x15 \(best layout placed 7 of 8\); fix: add a word that shares letters with it, change it, or remove it\./);
  assert.deepEqual(L.tried, ['phone', 'zoom', 'large']);
});

// ------------------------------------------------------------------ validator negative controls
const base = okLayout(E(['BASIL', 'THYME', 'PARSLEY', 'MINT', 'SAGE', 'CHIVES', 'OREGANO', 'DILL']));
const baseEntries = E(['BASIL', 'THYME', 'PARSLEY', 'MINT', 'SAGE', 'CHIVES', 'OREGANO', 'DILL']);
const clone = (L) => JSON.parse(JSON.stringify(L));
function mustFail(name, mutate, re, rules = {}) {
  t('validator catches: ' + name, () => {
    const L = clone(base); mutate(L);
    const v = X.validateLayout(L, baseEntries, R(rules));
    assert.ok(v.length > 0, 'validator accepted a broken layout');
    for (const e of v) assert.match(e, ERR_RE);
    if (re) assert.ok(v.some((e) => re.test(e)), 'expected ' + re + ' in ' + v.join(' | '));
  });
}
mustFail('a shifted word (clash / accidental run / overlap)', (L) => { L.placements[0].col += 1; });
mustFail('a wrong number', (L) => { L.placements[2].number += 1; }, /standard numbering/);
mustFail('a missing entry', (L) => { L.placements.pop(); }, /DILL is not placed/);
mustFail('an entry placed twice', (L) => { L.placements.push(clone(L.placements[0])); }, /placed more than once/);
mustFail('a flipped direction', (L) => { const p = L.placements[3]; p.dir = p.dir === 'across' ? 'down' : 'across'; });
mustFail('a wrong answer text', (L) => { L.placements[0].answer = 'BASIN'; }, /layout says BASIN/);
mustFail('a box larger than the rules', () => {}, /larger than 8x8/, { maxCols: 8, maxRows: 8 });
mustFail('minCrossings above what the layout has', () => {}, /needs 2/, { minCrossings: 2 });
mustFail('a wrong GEN', (L) => { L.gen = 'cn:g0'; }, /not cn:g1/);
mustFail('a loose (non-tight) box', (L) => { L.cols += 1; }, /not tight/, { maxCols: 15, maxRows: 15 });
t('validator catches: two words that touch side by side (accidental 2-letter words)', () => {
  const ents = E(['CAT', 'DOG']);
  const L = { gen: X.GEN, cols: 3, rows: 2, placements: [
    { entry: 0, answer: 'CAT', row: 0, col: 0, dir: 'across', number: 1 },
    { entry: 1, answer: 'DOG', row: 1, col: 0, dir: 'across', number: 4 }] };
  const v = X.validateLayout(L, ents, R());
  assert.ok(v.some((e) => /accidental down word CD/.test(e)), v.join(' | '));
});
t('validator catches: two separate pieces', () => {
  const ents = E(['CAT', 'DOG']);
  const L = { gen: X.GEN, cols: 3, rows: 3, placements: [
    { entry: 0, answer: 'CAT', row: 0, col: 0, dir: 'across', number: 1 },
    { entry: 1, answer: 'DOG', row: 2, col: 0, dir: 'across', number: 2 }] };
  const v = X.validateLayout(L, ents, R({ minCrossings: 0 }));
  assert.ok(v.some((e) => /separate pieces/.test(e)), v.join(' | '));
});
t('validator catches: a word extended by a touching letter (CAT + S makes CATS)', () => {
  const ents = E(['CAT', 'SAD']);
  const L = { gen: X.GEN, cols: 4, rows: 3, placements: [
    { entry: 0, answer: 'CAT', row: 0, col: 0, dir: 'across', number: 1 },
    { entry: 1, answer: 'SAD', row: 0, col: 3, dir: 'down', number: 2 }] };
  const v = X.validateLayout(L, ents, R({ minCrossings: 0 }));
  assert.ok(v.some((e) => /accidental across word CATS/.test(e)), v.join(' | '));
});

// ------------------------------------------------------------------ friendliness
t('friendliness meter on the herb layout', () => {
  const f = X.friendliness(base);
  assert.equal(f.entries, 8);
  assert.ok(f.crossingsPerEntry >= 1 && f.checkedPct > 0 && f.longestUnchecked >= 1);
  // crossings per entry = 2 x crossings / entries
  const cells = new Map();
  for (const p of base.placements) for (let i = 0; i < p.answer.length; i++) { const k = p.dir === 'down' ? (p.row + i) + ',' + p.col : p.row + ',' + (p.col + i); cells.set(k, (cells.get(k) || 0) + 1); }
  const shared = [...cells.values()].filter((v) => v > 1).length;
  assert.equal(f.crossingsPerEntry, +(2 * shared / 8).toFixed(2));
});

// ------------------------------------------------------------------ determinism
t('same list + seed + GEN -> same layout; rng is injectable and Math.random is never called', () => {
  const real = Math.random; let calls = 0; Math.random = () => { calls++; return real(); };
  try {
    const a = okLayout(baseEntries), b = okLayout(baseEntries);
    assert.equal(digest(a), digest(b));
    const c = X.layoutCrossword(baseEntries, R({ rng: makeRng(X.seedFor(a.placements.map((p) => p.answer), 1)) }));
    assert.equal(digest(c), digest(a));
  } finally { Math.random = real; }
  assert.equal(calls, 0, 'Math.random was called');
});
t('seed string has the PZ.rng.seed shape cn:g1:<hash>:<layoutSeed>', () => {
  assert.match(X.seedFor(['BASIL', 'THYME'], 7), /^cn:g1:[0-9a-f]{8}:7$/);
});
t('layoutSeed changes the layout (Shuffle layout does something): 5 seeds give >= 4 layouts', () => {
  // regression: with "keep the best" only, seeds 1-5 gave 2 distinct layouts for this list
  for (const list of [['BASIL', 'THYME', 'PARSLEY', 'MINT', 'SAGE', 'CHIVES', 'OREGANO', 'DILL'], ['CAT', 'CATS', 'SCAT', 'TACO', 'COAST'], ['APPLE', 'PEAR', 'PLUM', 'GRAPE', 'LEMON', 'MANGO']]) {
    const ds = new Set([1, 2, 3, 4, 5].map((s) => digest(okLayout(E(list), { layoutSeed: s }))));
    assert.ok(ds.size >= 4, list[0] + ': only ' + ds.size + ' distinct layouts');
  }
});

function goldenCases() {
  const words = fs.readFileSync(ENABLE, 'utf8').split(/\r?\n/).filter(Boolean).map((w) => w.toUpperCase());
  const byLen = {}; for (const w of words) (byLen[w.length] = byLen[w.length] || []).push(w);
  const sample = (n, seed, lo = 3, hi = 8) => { const r = makeRng(seed), s = new Set(); while (s.size < n) s.add(r.pick(byLen[lo + r.int(hi - lo + 1)])); return [...s]; };
  const herbs = ['BASIL', 'THYME', 'PARSLEY', 'MINT', 'SAGE', 'CHIVES', 'OREGANO', 'DILL'];
  const cases = [
    ['herbs-s1', herbs, { layoutSeed: 1 }], ['herbs-s2', herbs, { layoutSeed: 2 }], ['herbs-s3', herbs, { layoutSeed: 3 }],
    ['nested', ['CAT', 'CATS', 'SCAT', 'TACO', 'COAST'], {}],
    ['anagrams', ['STAR', 'RATS', 'ARTS', 'TSAR', 'TARS'], {}],
    ['accents', ['Café', 'Crème brûlée', 'Jalapeño', 'Smörgåsbord', 'Piñata', 'naïve'], {}],
    ['long-down', ['CHAMPIONSHIP', 'CHAMP', 'PIANO', 'SHIP', 'OPERA', 'HONEY'], {}],
  ];
  for (const [n, b] of [[5, '10x12'], [8, '10x12'], [10, '10x12'], [12, '10x12'], [10, '13x13'], [12, '13x13'], [15, '13x13'], [15, '15x15'], [20, '15x15'], [12, '10x12']]) {
    const [c, r] = b.split('x').map(Number);
    cases.push(['rand-' + n + '-' + b + '-' + cases.length, sample(n, 'golden:' + cases.length, 3, n >= 15 ? 6 : 8), { maxCols: c, maxRows: r }]);
  }
  cases.push(['seed-7', herbs, { layoutSeed: 7 }], ['herbs-13', herbs, { maxCols: 13, maxRows: 13 }], ['herbs-15', herbs, { maxCols: 15, maxRows: 15 }]);
  return cases;
}

if (process.argv.includes('--write-goldens')) {
  const out = goldenCases().map(([name, answers, opts]) => {
    const entries = E(answers), L = X.layoutCrossword(entries, R(opts));
    return { name, answers, opts, ok: L.ok, seed: L.seed || null, digest: L.ok ? digest(L) : null, errors: L.ok ? null : L.errors, picture: L.ok ? X.render(L) : null };
  });
  fs.writeFileSync(GOLDEN_FILE, JSON.stringify({ gen: X.GEN, rng: 'research/algorithms/number-latin-square/rng.js makeRng', cases: out }, null, 1) + '\n');
  console.log('wrote ' + out.length + ' goldens (' + out.filter((g) => g.ok).length + ' layouts, ' + out.filter((g) => !g.ok).length + ' named failures)');
}

t('20 determinism goldens match (Node)', () => {
  const G = JSON.parse(fs.readFileSync(GOLDEN_FILE, 'utf8'));
  assert.equal(G.cases.length, 20);
  for (const g of G.cases) {
    const entries = E(g.answers), L = X.layoutCrossword(entries, R(g.opts));
    assert.equal(L.ok, g.ok, g.name);
    if (L.ok) {
      assert.deepEqual(X.validateLayout(L, entries, R(g.opts)), [], g.name);
      assert.equal(digest(L), g.digest, g.name + ' digest');
      assert.equal(X.render(L), g.picture, g.name + ' picture');
    } else assert.deepEqual(L.errors, g.errors, g.name);
  }
});

// ------------------------------------------------------------------ random smoke (the full sweep is bench.js)
if (fs.existsSync(ENABLE)) {
  t('random smoke: 30 lists x n in {5,8,10,12,15,20,30} x 3 boxes; every layout validates, every failure is named', () => {
    const words = fs.readFileSync(ENABLE, 'utf8').split(/\r?\n/).filter(Boolean).map((w) => w.toUpperCase()).filter((w) => w.length >= 3 && w.length <= 8);
    let layouts = 0, named = 0;
    for (const n of [5, 8, 10, 12, 15, 20, 30]) for (const [c, r] of [[10, 12], [13, 13], [15, 15]]) for (let i = 0; i < 30; i++) {
      const rr = makeRng('smoke:' + n + ':' + i), s = new Set(); while (s.size < n) s.add(rr.pick(words));
      const entries = E([...s]), L = X.layoutCrossword(entries, R({ maxCols: c, maxRows: r, backtrackNodes: 2000 }));
      if (L.ok) { layouts++; assert.deepEqual(X.validateLayout(L, entries, R({ maxCols: c, maxRows: r })), []); } else { named++; for (const e of L.errors) assert.match(e, ERR_RE); }
    }
    console.log('     smoke: ' + layouts + ' layouts validated, ' + named + ' named failures');
  });
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exitCode = fail ? 1 : 0;
