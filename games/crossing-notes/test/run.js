'use strict';
// Crossing Notes engine + content tests. Run: timeout 900 node games/crossing-notes/test/run.js [--quick]
// Node 22, no npm installs. Loads core/dist/pz-core.js (PZ) and the shipped engine.js / content.js bytes.
// --quick skips the Chromium runs (goldens and test/page.js, the page's Help row, offers and card), the time-zone child
// processes and the timing sweep.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '../../..'), GAME = path.join(__dirname, '..');
const CORE = path.join(ROOT, 'core/dist/pz-core.js'), SKILL = path.join(ROOT, '.claude/skills/puzzle-artifact/scripts');
require(CORE);
const PZ = globalThis.PZ, R = PZ.rng;
const realRandom = Math.random;
let randomCalls = 0;
Math.random = () => { randomCalls++; return realRandom(); }; // tripwire: the engine must never call it
const E = require(path.join(GAME, 'engine.js')), render = require('./render.js');
const CONFIG = require(path.join(GAME, 'content.js'));
globalThis.Engine = E;
const QUICK = process.argv.includes('--quick');

const suites = [];
let cur = null;
function suite(name) { cur = { name, pass: 0, fail: 0, fails: [] }; suites.push(cur); console.log('\n== ' + name); }
function t(name, fn) {
  try { const note = fn(); cur.pass++; console.log('ok   ' + name + (typeof note === 'string' ? '  [' + note + ']' : '')); }
  catch (e) { cur.fail++; cur.fails.push(name); console.log('FAIL ' + name + '\n     ' + String(e && e.message).split('\n').slice(0, 6).join('\n     ')); }
}
async function ta(name, fn) {
  try { const note = await fn(); cur.pass++; console.log('ok   ' + name + (typeof note === 'string' ? '  [' + note + ']' : '')); }
  catch (e) { cur.fail++; cur.fails.push(name); console.log('FAIL ' + name + '\n     ' + String(e && e.message).split('\n').slice(0, 6).join('\n     ')); }
}
const ERR_RE = /^CONFIG\.puzzles\[\d+\]\.(entries(\[\d+\]\.answer)?|layout(\.gen)?): .+; fix: .+$/;
const ents = (answers) => answers.map((a) => ({ answer: a, clue: 'clue for ' + a }));
const box = (o = {}) => Object.assign({ maxCols: 10, maxRows: 12, minCrossings: 1 }, o);
function okLayout(entries, opts = {}) {
  const L = E.layout(R, entries, box(opts));
  assert.equal(L.ok, true, 'expected a layout, got ' + JSON.stringify(L.errors && L.errors.map((e) => e.message)));
  const v = E.validateLayout(L, entries, box(opts));
  assert.deepEqual(v, [], 'validator: ' + v.join(' | '));
  return L;
}
function errLayout(entries, re, opts = {}, fn = E.layout) {
  const L = fn(R, entries, box(opts));
  assert.equal(L.ok, false, 'expected named errors, got a layout');
  for (const e of L.errors) assert.match(e.message, ERR_RE, 'not in "CONFIG.path: problem; fix: ..." form: ' + e.message);
  assert.ok(L.errors.some((e) => re.test(e.message)), 'no error matches ' + re + ': ' + L.errors.map((e) => e.message).join(' | '));
  return L;
}
const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const words = (s) => (String(s).match(/\S+/g) || []).length;

// ======================================================================== 1. answers
suite('answers: normAnswer');
t('Café -> CAFE, Crème brûlée -> CREMEBRULEE, Straße -> STRASSE, ice-cream -> ICECREAM, St. Ives -> STIVES', () => {
  for (const [a, b] of [['Café', 'CAFE'], ['Crème brûlée', 'CREMEBRULEE'], ['Straße', 'STRASSE'], ['ice-cream', 'ICECREAM'], ['St. Ives', 'STIVES'], ['rock’n’roll', 'ROCKNROLL']]) {
    const r = E.normAnswer(a); assert.equal(r.error, null, a); assert.equal(r.answer, b);
  }
});
t('compatibility forms fold: full-width ＣＡＴ, ligature ﬁsh', () => { assert.equal(E.normAnswer('ＣＡＴ').answer, 'CAT'); assert.equal(E.normAnswer('ﬁsh').answer, 'FISH'); });
t('Æ Œ Ø Ł Þ Đ and non-Latin letters are named errors with a spelling fix, never dropped', () => {
  for (const [w, ch] of [['Æsir', 'Æ'], ['Œuvre', 'Œ'], ['Ørsted', 'Ø'], ['Łódź', 'Ł'], ['Þór', 'Þ'], ['Đakovo', 'Đ'], ['東京', '東'], ['Москва', 'М']]) {
    const r = E.normAnswer(w); assert.equal(r.error && r.error.code, 'lost', w); assert.ok(r.error.chars.includes(ch), w);
  }
  const L = errLayout(ents(['Ørsted', 'WIND', 'POWER', 'TURBINE', 'ENERGY']), /"Ørsted" has letters that are not A-Z after removing accents \(Ø\); fix: spell it in plain A-Z, e\.g\. Ø->O\./);
  assert.equal(L.errors[0].code, 'lost');
  errLayout(ents(['Æsir', 'ODIN', 'THOR', 'LOKI', 'FREYA']), /\(Æ\).*Æ->AE/);
  errLayout(ents(['東京', 'TOKYO', 'OSAKA', 'KYOTO', 'NARA']), /"東京" has letters that are not A-Z/);
});
t('digits and symbols are named errors (R2D2, 4x4, fish & chips), not silently dropped', () => {
  assert.equal(E.normAnswer('R2D2').error.code, 'digit');
  assert.equal(E.normAnswer('4x4').error.code, 'digit');
  assert.equal(E.normAnswer('fish & chips').error.code, 'symbol');
  errLayout(ents(['R2D2', 'ROBOT', 'DROID', 'TIN', 'BOLT']), /"R2D2" has digits \(2\); fix: spell numbers as words/);
});
t('two-letter answers are rejected by name; empty and missing answers too', () => {
  errLayout(ents(['OX', 'BOX', 'FOX', 'SOX', 'LOX']), /entries\[0\]\.answer: "OX" has 2 letters; fix: use 3 or more letters\./);
  errLayout(ents(['   ', 'BOX', 'FOX', 'SOX', 'LOX']), /entries\[0\]\.answer: missing; fix: give a word of letters A-Z\./);
  errLayout([{ clue: 'x' }, ...ents(['BOX', 'FOX', 'SOX', 'LOX'])], /entries\[0\]\.answer: missing/);
});

// ======================================================================== 2. gap-1 adversarial lists, ported
suite('builder: adversarial lists (ported from gap-1)');
t('nested CAT / CATS: both placed, never colinear', () => {
  const L = okLayout(ents(['CAT', 'CATS', 'SCAT', 'TACO', 'COAST'])), a = L.placements[0], b = L.placements[1];
  assert.ok(!(a.dir === b.dir && (a.dir === 'across' ? a.row === b.row : a.col === b.col) && Math.abs(a.dir === 'across' ? a.col - b.col : a.row - b.row) < 4));
});
t('reversals and anagrams STAR / RATS / ARTS / TSAR / TARS', () => { okLayout(ents(['STAR', 'RATS', 'ARTS', 'TSAR', 'TARS'])); });
t('palindromes and shared-everything list', () => { okLayout(ents(['LEVEL', 'RADAR', 'REFER', 'CIVIC', 'ROTOR', 'RACECAR'])); });
t('duplicate answer is a named error', () => { errLayout(ents(['APPLE', 'PEAR', 'APPLE', 'PLUM', 'GRAPE']), /entries\[2\]\.answer: APPLE repeats entries\[0\]/); });
t('duplicate after accent folding (Café / CAFE) is a named error', () => { errLayout(ents(['Café', 'CAFE', 'LATTE', 'MOCHA', 'TEA']), /entries\[1\]\.answer: CAFE repeats entries\[0\]/); });
t('a word with no shared letters: "add a word that shares letters with it"', () => {
  errLayout(ents(['QUIZ', 'BAKED', 'BREAD', 'DEAR', 'READ']), /entries\[0\]\.answer: QUIZ shares no letters with the other answers; fix: add a word that shares letters with it, or remove it\./);
});
t('two letter-disjoint groups are a named error', () => { errLayout(ents(['MOON', 'NOON', 'MONO', 'BEER', 'REED', 'DEER']), /group of answers that shares no letters with the rest/); });
t('word longer than maxCols but within maxRows is placed down', () => { assert.equal(okLayout(ents(['CHAMPIONSHIP', 'CHAMP', 'PIANO', 'SHIP', 'OPERA', 'HONEY'])).placements[0].dir, 'down'); });
t('word longer than both bounds is a named error', () => { errLayout(ents(['ENCYCLOPEDIAS', 'CAT', 'DOG', 'COD', 'GOAT']), /ENCYCLOPEDIAS has 13 letters but the grid is 10x12 \(longest fit 12\)/); });
t('accented input folds and builds (Café, Crème brûlée, Jalapeño, Smörgåsbord, Piñata, naïve)', () => {
  assert.deepEqual(okLayout(ents(['Café', 'Crème brûlée', 'Jalapeño', 'Smörgåsbord', 'Piñata', 'naïve'])).placements.map((p) => p.answer), ['CAFE', 'CREMEBRULEE', 'JALAPENO', 'SMORGASBORD', 'PINATA', 'NAIVE']);
});
t('too few (4) and too many (21, 31) entries are named errors', () => {
  errLayout(ents(['CAT', 'ACT', 'TAC', 'CAB']), /^CONFIG\.puzzles\[0\]\.entries: 4 entries; fix: use 5 to 20\./);
  for (const n of [21, 31]) {
    const many = []; for (let i = 0; i < n; i++) many.push('AB' + String.fromCharCode(65 + (i % 26)) + String.fromCharCode(65 + ((i / 26) | 0)) + 'E');
    errLayout(ents(many), new RegExp('entries: ' + n + ' entries; fix: use 5 to 20\\.'));
  }
});
t('a list that cannot fit names the left-out entries and a words fix (not "bigger grid")', () => {
  const long = ['ABSOLUTE', 'BACKBONE', 'CALENDAR', 'DAUGHTER', 'ELECTRIC', 'FESTIVAL', 'GENEROUS', 'HOSPITAL', 'INDUSTRY', 'JUDGMENT',
    'KEYBOARD', 'LANGUAGE', 'MOUNTAIN', 'NATIONAL', 'OBSTACLE', 'PAINTING', 'QUESTION', 'RAINBOWS', 'SANDWICH', 'TERRIBLE'];
  const L = errLayout(ents(long), /did not fit in a 10x12 grid \(best layout placed \d+ of 20 entries; also left out: .+\); fix: add a word that shares letters with it, change it, or remove \d+ entries\./);
  assert.ok(L.best.placed < 20);
  assert.ok(!/bigger grid|larger grid/.test(L.errors[0].message));
});
t('puzzle index flows into the error path', () => { assert.match(E.layout(R, ents(['QUIZ', 'BAKED', 'BREAD', 'DEAR', 'READ']), box({ path: 'CONFIG.puzzles[3]' })).errors[0].message, /^CONFIG\.puzzles\[3\]\.entries\[0\]\.answer: /); });
t('minCrossings 2 is honoured (every entry crosses 2) or named', () => {
  for (const list of [['BASIL', 'THYME', 'PARSLEY', 'MINT', 'SAGE', 'CHIVES'], ['STAR', 'RATS', 'ARTS', 'TSAR', 'TARS', 'RAT']]) {
    const L = E.layout(R, ents(list), box({ minCrossings: 2 }));
    if (L.ok) assert.deepEqual(E.validateLayout(L, ents(list), box({ minCrossings: 2 })), []);
    else for (const e of L.errors) assert.match(e.message, ERR_RE);
  }
});
t('structured errors carry code, entry index, word and maker params', () => {
  const e = E.build(R, ents(['QUIZ', 'BAKED', 'BREAD', 'DEAR', 'READ'])).errors[0];
  assert.deepEqual([e.code, e.j, e.word], ['island', 0, 'QUIZ']);
  assert.equal(E.say(CONFIG.text.maker[e.code], e.params), 'QUIZ shares no letters with the other words. Add a word that shares letters with it.');
  const b = E.build(R, ents(['NOVEL', 'AUTHOR', 'CHAPTER', 'PLOT', 'HERO', 'VILLAIN', 'SETTING', 'THEME', 'GENRE', 'POETRY', 'PROSE', 'DRAMA', 'FABLE', 'MYTH', 'LEGEND', 'SAGA', 'EPIC', 'VERSE', 'RHYME', 'STANZA'])).errors[0];
  assert.equal(E.say(CONFIG.text.maker[b.code], b.params), 'That’s 105 letters; the grid holds about 72. Cut 33 letters.');
});
t('every maker template exists for every error code the engine can emit', () => {
  const codes = ['missing', 'lost', 'digit', 'symbol', 'short', 'long', 'repeat', 'count', 'island', 'group', 'budget', 'stuck', 'nofit', 'crossings', 'clueEmpty', 'clueLong',
    'clueBar', 'giveaway', 'root', 'other', 'link', 'messageEmpty', 'messageLong', 'titleLong', 'toLong', 'fromLong', 'lines', 'blocked', 'pii', 'tooLong', 'shape', 'list', 'layout'];
  for (const c of codes) assert.ok(typeof CONFIG.text.maker[c] === 'string', c);
});

// ======================================================================== 3. lanes
suite('lane policy and live letter counter');
const HERBS = ['BASIL', 'THYME', 'PARSLEY', 'MINT', 'SAGE', 'CHIVES', 'OREGANO', 'DILL'];
t('a short list stays in the phone lane (10x12)', () => { const L = E.build(R, ents(HERBS)); assert.equal(L.ok, true); assert.equal(L.lane, 'phone'); assert.ok(L.cols <= 10 && L.rows <= 12); });
t('64 letters goes to the 13x13 zoom lane and validates there', () => {
  const e = ents(['BECAUSE', 'FRIEND', 'AGAIN', 'SAID', 'PEOPLE', 'WOULD', 'COULD', 'SHOULD', 'THEIR', 'THERE', 'WHICH', 'WHERE']), L = E.build(R, e);
  assert.equal(L.ok, true); assert.equal(L.lane, 'zoom'); assert.equal(L.letters, 64); assert.deepEqual(L.tried, ['zoom']);
  assert.deepEqual(E.validateLayout(L, e, box({ maxCols: 13, maxRows: 13 })), []);
});
t('over the letter budget is one named error before any search', () => {
  const L = E.build(R, ents(['NOVEL', 'AUTHOR', 'CHAPTER', 'PLOT', 'HERO', 'VILLAIN', 'SETTING', 'THEME', 'GENRE', 'POETRY', 'PROSE', 'DRAMA', 'FABLE', 'MYTH', 'LEGEND', 'SAGA', 'EPIC', 'VERSE', 'RHYME', 'STANZA']));
  assert.equal(L.ok, false);
  assert.equal(L.errors[0].message, 'CONFIG.puzzles[0].entries: 20 answers with 105 letters in total; a 13x13 grid reliably holds about 72; fix: remove words or use shorter answers to cut 33 letters.');
});
t('a list that fits no grid gets a words-not-size fix (family names, up to 15x15)', () => {
  const L = E.build(R, ents(['MARGARET', 'JOHN', 'SARAH', 'DAVID', 'EMMA', 'LUCY', 'PETER', 'GRACE']), { maxLane: 'large' });
  assert.equal(L.ok, false);
  assert.match(L.errors[0].message, /entries\[5\]\.answer: LUCY could not cross the other answers in any grid up to 15x15 \(best layout placed 7 of 8\); fix: add a word that shares letters with it, change it, or remove it\./);
  assert.deepEqual(L.tried, ['phone', 'zoom', 'large']);
});
t('13 letters needs the zoom lane; 14-15 letters need maxLane "large" (named fix)', () => {
  const L = E.build(R, ents(['ENCYCLOPEDIAS', 'CAT', 'DOG', 'COD', 'GOAT', 'ACE']));
  assert.equal(L.ok, true); assert.equal(L.lane, 'zoom');
  errLayout(ents(['CONGRATULATIONS', 'CAT', 'DOG', 'COD', 'GOAT']), /CONGRATULATIONS has 15 letters but the grid is 13x13 \(longest fit 13\); fix: use a shorter answer, or set rules\.maxLane to "large"/, {}, E.build);
  assert.equal(E.build(R, ents(['CONGRATULATIONS', 'CAT', 'GOAT', 'TOAST', 'SALT', 'NUT']), { maxLane: 'large' }).ok, true);
});
t('phoneGrid "11x11" swaps the phone lane to 11x11 / 55 letters', () => {
  const L = E.build(R, ents(HERBS), { phoneGrid: '11x11' });
  assert.equal(L.lane, 'phone'); assert.ok(L.cols <= 11 && L.rows <= 11);
  assert.equal(E.counter(ents(HERBS), { phoneGrid: '11x11' }).max, 55);
});
t('counter: letters, lane, room left and letters over, live while typing', () => {
  assert.deepEqual(E.counter(ents(HERBS)), { entries: 8, letters: 42, lane: 'phone', max: 60, top: 72, left: 30, over: 0 });
  const c = E.counter(ents(['BECAUSE', 'FRIEND', 'AGAIN', 'SAID', 'PEOPLE', 'WOULD', 'COULD', 'SHOULD', 'THEIR', 'THERE', 'WHICH', 'WHERE']));
  assert.equal(c.lane, 'zoom'); assert.equal(c.letters, 64); assert.equal(c.max, 72);
  const big = E.counter(ents(Array(20).fill('ABCDEFG')));
  assert.equal(big.lane, null); assert.equal(big.over, 140 - 72);
  assert.equal(E.counter([{ answer: 'Ca' }, { answer: '' }, null, 'Café']).letters, 6);
});

// ======================================================================== 4. validator negative controls
suite('validator: negative controls');
const baseEntries = ents(HERBS), base = okLayout(baseEntries), clone = (L) => JSON.parse(JSON.stringify(L));
function mustFail(name, mutate, re, rules = {}) {
  t('catches ' + name, () => {
    const L = clone(base); mutate(L);
    const v = E.validateLayout(L, baseEntries, box(rules));
    assert.ok(v.length > 0, 'validator accepted a broken layout');
    for (const e of v) assert.match(e, ERR_RE);
    if (re) assert.ok(v.some((e) => re.test(e)), 'expected ' + re + ' in ' + v.join(' | '));
  });
}
mustFail('a shifted word', (L) => { L.placements[0].col += 1; });
mustFail('a wrong number', (L) => { L.placements[2].number += 1; }, /standard numbering/);
mustFail('a missing entry', (L) => { L.placements.pop(); }, /DILL is not placed/);
mustFail('an entry placed twice', (L) => { L.placements.push(clone(L.placements[0])); }, /placed more than once/);
mustFail('a flipped direction', (L) => { const p = L.placements[3]; p.dir = p.dir === 'across' ? 'down' : 'across'; });
mustFail('a wrong answer text', (L) => { L.placements[0].answer = 'BASIN'; }, /layout says BASIN/);
mustFail('a box larger than the rules', () => {}, /larger than 8x8/, { maxCols: 8, maxRows: 8 });
mustFail('minCrossings above what the layout has', () => {}, /needs 2/, { minCrossings: 2 });
mustFail('a wrong GEN', (L) => { L.gen = 'cn:g0'; }, /not cn:g1/);
mustFail('a loose (non-tight) box', (L) => { L.cols += 1; }, /not tight/, { maxCols: 15, maxRows: 15 });
mustFail('a string row (would concatenate)', (L) => { L.placements[1].row = String(L.placements[1].row); }, /not two whole numbers/);
mustFail('no placements at all', (L) => { L.placements = []; }, /is not placed/);
t('catches two words side by side (accidental 2-letter words)', () => {
  const v = E.validateLayout({ gen: E.GEN, cols: 3, rows: 2, placements: [{ entry: 0, answer: 'CAT', row: 0, col: 0, dir: 'across', number: 1 }, { entry: 1, answer: 'DOG', row: 1, col: 0, dir: 'across', number: 4 }] }, ents(['CAT', 'DOG']), box());
  assert.ok(v.some((e) => /accidental down word CD/.test(e)), v.join(' | '));
});
t('catches two separate pieces', () => {
  const v = E.validateLayout({ gen: E.GEN, cols: 3, rows: 3, placements: [{ entry: 0, answer: 'CAT', row: 0, col: 0, dir: 'across', number: 1 }, { entry: 1, answer: 'DOG', row: 2, col: 0, dir: 'across', number: 2 }] }, ents(['CAT', 'DOG']), box({ minCrossings: 0 }));
  assert.ok(v.some((e) => /separate pieces/.test(e)), v.join(' | '));
});
t('catches a word extended by a touching letter (CAT + S makes CATS)', () => {
  const v = E.validateLayout({ gen: E.GEN, cols: 4, rows: 3, placements: [{ entry: 0, answer: 'CAT', row: 0, col: 0, dir: 'across', number: 1 }, { entry: 1, answer: 'SAD', row: 0, col: 3, dir: 'down', number: 2 }] }, ents(['CAT', 'SAD']), box({ minCrossings: 0 }));
  assert.ok(v.some((e) => /accidental across word CATS/.test(e)), v.join(' | '));
});
t('garbage layouts never throw (null, {}, bad sizes, null placements)', () => {
  for (const L of [null, {}, { gen: E.GEN, cols: 0, rows: 0 }, { gen: E.GEN, cols: 3, rows: 3, placements: [null, 5, {}] }, { gen: E.GEN, cols: 2, rows: 2, placements: 'x' }]) {
    const v = E.validateLayout(L, baseEntries, box()); assert.ok(Array.isArray(v) && v.length > 0);
  }
});

// ======================================================================== 5. friendliness
suite('friendliness meter');
t('crossings per entry = 2 x crossings / entries; bands follow GF3 R6', () => {
  const f = E.friendliness(base), cells = new Map();
  for (const p of base.placements) for (let i = 0; i < p.answer.length; i++) { const k = p.dir === 'down' ? (p.row + i) + ',' + p.col : p.row + ',' + (p.col + i); cells.set(k, (cells.get(k) || 0) + 1); }
  assert.equal(f.crossingsPerEntry, +(2 * [...cells.values()].filter((v) => v > 1).length / 8).toFixed(2));
  assert.equal(f.band, f.longestUnchecked >= 6 || f.crossingsPerEntry < 1.6 ? 'tough' : f.crossingsPerEntry >= 2 && f.longestUnchecked <= 4 ? 'friendly' : 'typical');
});
t('a tough layout names the word to cross ("add a word that crosses X")', () => {
  const L = okLayout(ents(['ABCDEFGH', 'HUH', 'AWAY', 'YUM', 'MAW']), { maxCols: 15, maxRows: 15 }), f = E.friendliness(L);
  assert.equal(f.band, 'tough'); assert.equal(f.word, 'ABCDEFGH');
  assert.equal(E.say(CONFIG.text.bands.tough, f), 'Tough: ABCDEFGH barely crosses. Add a word that crosses it.');
});

// ======================================================================== 6. determinism and goldens
suite('determinism and goldens (PZ.rng.create)');
const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'goldens.json'), 'utf8'));
t('same list + seed + GEN -> same layout; Math.random never called', () => {
  const before = randomCalls, a = okLayout(baseEntries), b = okLayout(baseEntries);
  assert.equal(E.digest(a), E.digest(b));
  const c = E.layout((seed) => R.create(seed), baseEntries, box());
  assert.equal(E.digest(c), E.digest(a), 'rng as a factory function gives the same layout');
  assert.equal(randomCalls, before);
});
t('seed string has the PZ.rng.seed shape cn:g1:<hash>:<layoutSeed>', () => {
  assert.match(E.seedFor(['BASIL', 'THYME'], 7), /^cn:g1:[0-9a-f]{8}:7$/);
  assert.equal(E.seedFor(['BASIL', 'THYME'], 7), R.seed('cn', 1, E.hash32('BASIL|THYME').toString(16).padStart(8, '0'), 7));
  assert.equal(E.hash32('BASIL|THYME'), R.hash('BASIL|THYME'));
});
t('Shuffle: layoutSeed 1-5 gives >= 4 distinct layouts', () => {
  for (const list of [HERBS, ['CAT', 'CATS', 'SCAT', 'TACO', 'COAST'], ['APPLE', 'PEAR', 'PLUM', 'GRAPE', 'LEMON', 'MANGO']]) {
    const ds = new Set([1, 2, 3, 4, 5].map((s) => E.digest(okLayout(ents(list), { layoutSeed: s }))));
    assert.ok(ds.size >= 4, list[0] + ': only ' + ds.size);
  }
});
t(G.cases.length + ' goldens match in Node (digest, picture, error text)', () => {
  for (const g of G.cases) {
    const entries = ents(g.answers), L = g.opts.house ? E.build(R, entries, { maxLane: 'phone' }) : E.layout(R, entries, g.opts);
    assert.equal(L.ok, g.ok, g.name);
    if (L.ok) { assert.deepEqual(E.validateLayout(L, entries, box(Object.assign({ maxCols: 15, maxRows: 15 }))), [], g.name); assert.equal(E.digest(L), g.digest, g.name); assert.equal(render(L), g.picture, g.name); }
    else assert.deepEqual(L.errors.map((e) => e.message), g.errors, g.name);
  }
  return G.cases.filter((g) => g.ok).length + ' layouts, ' + G.cases.filter((g) => !g.ok).length + ' named failures';
});
t('demo gift code matches its golden byte for byte', () => { assert.equal(E.encodeGift(R, CONFIG.demoGift).code, G.demoGiftCode); });
t('selfTest goldens agree with goldens.json', () => {
  const src = fs.readFileSync(path.join(GAME, 'engine.js'), 'utf8');
  for (const [name, d] of [['herbs-s1', 1], ['nested', 2], ['accents', 3], ['herbs-s3', 4]]) assert.ok(src.includes("'" + G.cases.find((c) => c.name === name).digest + "'"), name + ' (GOLDENS[' + (d - 1) + '])');
});
t('port fidelity: same layouts as research gap-1 crossing-layout.js whenever the greedy phase decides', () => {
  const X = require(path.join(ROOT, 'research/synthesis/gap-1/crossing-layout.js'));
  let greedy = 0, same = 0, all = 0, agree = 0;
  const lists = G.cases.filter((g) => !g.opts.house).map((g) => [g.answers, g.opts]).concat([[HERBS, {}], [['APPLE', 'PEAR', 'PLUM', 'GRAPE', 'LEMON', 'MANGO'], {}]]);
  for (const [answers, opts] of lists) for (const s of [1, 2]) {
    if (answers.length > 20) continue;
    const o = Object.assign({}, opts, { layoutSeed: s }), a = E.layout(R, ents(answers), box(o)), b = X.layoutCrossword(ents(answers), Object.assign(box(o), { rngFactory: R.create }));
    all++; agree += a.ok === b.ok;
    if (b.ok && b.stats.phase === 'greedy') { greedy++; if (a.ok && E.digest(a) === E.digest(b)) same++; }
  }
  assert.equal(same, greedy);
  return greedy + '/' + greedy + ' greedy-phase layouts identical; ok/fail agrees on ' + agree + '/' + all;
});

// ======================================================================== 7. house crossings (content)
suite('house crossings: build, friendliness and story caps');
const houseStats = [];
for (const [i, p] of CONFIG.puzzles.entries()) {
  t(p.id + ': 8-10 entries, <= 55 letters, builds and validates in 10x12 and 11x11', () => {
    const letters = p.entries.reduce((s, e) => s + E.normAnswer(e.answer).answer.length, 0);
    assert.ok(p.entries.length >= 8 && p.entries.length <= 10, p.entries.length + ' entries'); assert.ok(letters <= 55, letters + ' letters');
    const row = { id: p.id, entries: p.entries.length, letters };
    for (const grid of ['10x12', '11x11']) {
      const L = E.build(R, p.entries, { maxLane: 'phone', phoneGrid: grid, path: 'CONFIG.puzzles[' + i + ']' });
      assert.equal(L.ok, true, grid + ': ' + (L.errors && L.errors[0].message));
      assert.deepEqual(E.validateLayout(L, p.entries, { maxCols: +grid.split('x')[0], maxRows: +grid.split('x')[1], path: 'CONFIG.puzzles[' + i + ']' }), []);
      const f = E.friendliness(L);
      row[grid] = { size: L.cols + 'x' + L.rows, band: f.band, cpe: f.crossingsPerEntry, run: f.longestUnchecked, checked: f.checkedPct, density: f.density };
    }
    houseStats.push(row);
    return row['10x12'].size + ' ' + row['10x12'].band + ' ' + row['10x12'].cpe + '/run ' + row['10x12'].run + '; 11x11 ' + row['11x11'].size + ' ' + row['11x11'].band;
  });
  t(p.id + ': clues fit the 46-character bar, none empty, none giving themselves or another answer away', () => {
    const l = E.lint(p.entries, { clueBar: 46, path: 'CONFIG.puzzles[' + i + ']' });
    assert.deepEqual(l.map((x) => x.message), []);
    for (const e of p.entries) assert.ok([...e.clue].length <= 46, e.answer + ': ' + [...e.clue].length);
  });
  t(p.id + ': title 2-4 words, hook <= 12 words and <= 70 chars, note <= 60 words, ending <= 80 words', () => {
    assert.ok(words(p.title) >= 2 && words(p.title) <= 4, p.title);
    assert.ok(words(p.hook) <= 12 && p.hook.length <= 70 && !/[?!]/.test(p.hook), p.hook);
    assert.ok(words(p.note) <= 60, 'note ' + words(p.note) + ' words');
    const solved = p.beats.find((b) => b.on === 'solved'), helped = p.beats.find((b) => b.on === 'revealed');
    assert.ok(solved && helped, 'needs solved and revealed beats');
    assert.ok(words(solved.text) + words(p.note) <= 80, 'ending ' + (words(solved.text) + words(p.note)) + ' words');
    assert.ok(words(helped.text) + words(p.note) <= 80, 'ending with help ' + (words(helped.text) + words(p.note)) + ' words');
    assert.match(helped.text, /with help/);
    for (const b of p.beats) if (b.on === 'unit') assert.ok(b.text.length <= 90, b.id + ' ' + b.text.length);
    for (const b of p.beats) if (b.on === 'unit') assert.ok(p.entries.some((e) => e.answer === b.key), b.key);
    return words(p.note) + '-word note';
  });
}
t('house voice: no exclamation marks, questions only in clues, no emoji, British spelling, no banned words', () => {
  const texts = [];
  for (const p of CONFIG.puzzles) texts.push(p.title, p.hook, p.note, ...p.beats.map((b) => b.text), ...p.entries.map((e) => e.clue));
  const all = texts.join('\n');
  assert.ok(!/!/.test(all), 'exclamation mark');
  assert.ok(!/\p{Extended_Pictographic}/u.test(all), 'emoji');
  assert.ok(!/\b(color|favorite|center|gray|organize|theater|traveled|mom|neighbor|flavor)\b/i.test(all), 'American spelling');
  assert.ok(!/\b(AI|genius|fail|failed|hurry|last chance|brain|IQ)\b/i.test(all), 'banned word');
});
t('C2, C3: the week-1 hook and the far-lamp arc are the judge\'s text; the week-6 beat is <= 37 words and its ending <= 80', () => {
  const P = CONFIG.puzzles, beat = (i, id) => P[i].beats.find((b) => b.id === id).text;
  assert.equal(P[0].hook, 'The first boat leaves at six. The bell is missing.');
  assert.equal(P[1].note, 'SCONE stays because of a long argument on the 7:40. I have not taken a side in print. The goose in the SUGAR clue is real. At six Nkem flashed twice from the hatch: the kettle is on. Tide: low and turning.');
  assert.equal(beat(3, 'in'), 'From the far bank the green lamp looks like a star somebody kept. Three flashes would mean come across. Nobody has sent three in years. The last boat comes in.');
  assert.equal(beat(5, 'step'), 'The boat goes anyway. Halfway over, a lamp on the far bank flashes three times. Teodor has the letter from the shelf in his coat, the one nobody claimed. It was always addressed to the tea hatch.');
  assert.equal(beat(5, 'helped'), 'Solved with help. Halfway over, a lamp on the far bank flashes three times. Teodor has the letter from the shelf in his coat. It was addressed to the tea hatch.');
  assert.match(P[2].note, /The real one is on the shelf in the hut, sealed and stamped/, 'the week-3 plant is unchanged');
  assert.ok(words(beat(5, 'step')) <= 37, words(beat(5, 'step')) + ' words');
  assert.deepEqual([words(P[1].note), words(beat(3, 'in')), words(beat(5, 'step'))], [42, 30, 37]);
  assert.deepEqual([[1, 'open'], [3, 'in'], [5, 'step'], [5, 'helped']].map(([i, id]) => words(beat(i, id)) + words(P[i].note)), [57, 73, 76, 70], 'endings (note + beat) under the 80-word cap'); // 73: "OWL is the shortest word on this sheet" (round 3)
});
t('story never feeds the layout: puzzles with beats, note and hook removed build the same grid', () => {
  for (const p of CONFIG.puzzles) {
    const a = E.build(R, p.entries, { maxLane: 'phone' }), b = E.build(R, p.entries.map((e) => ({ answer: e.answer, clue: e.clue })), { maxLane: 'phone' });
    assert.equal(E.digest(a), E.digest(b));
  }
});
t('name-lint (skill script) passes on every CONFIG string', () => {
  const strings = [];
  (function walk(v) { if (typeof v === 'string') strings.push(v); else if (v && typeof v === 'object') for (const k in v) walk(v[k]); })(CONFIG);
  const r = spawnSync(process.execPath, [path.join(SKILL, 'name-lint.mjs'), '--text', strings.join('\n')], { encoding: 'utf8', timeout: 60000 });
  assert.match(r.stdout, /VERDICT: PASS \(0 fail, 0 warn\)/, r.stdout + r.stderr);
  return strings.length + ' strings';
});

// ======================================================================== 8. CONFIG and SPEC
suite('CONFIG: PZ.config.check with Engine.SPEC, fault fixtures');
const check = (c) => PZ.config.check(c, E.SPEC);
const fresh = () => JSON.parse(JSON.stringify(CONFIG));
t('shipped CONFIG: 0 errors, 0 warnings', () => { const r = check(CONFIG); assert.deepEqual(r.errors, []); assert.deepEqual(r.warnings, []); });
t('story.mode "off" and no story at all both pass, and build the same grids', () => {
  const a = fresh(); a.story.mode = 'off'; assert.equal(check(a).ok, true);
  const b = fresh(); delete b.story; for (const p of b.puzzles) delete p.beats; assert.equal(check(b).ok, true, check(b).errors.join(' | '));
});
const FAULTS = [
  ['an answer that shares no letters', (c) => { c.puzzles[0].entries[0].answer = 'QQQ'; }, /^CONFIG\.puzzles\[0\]\.entries\[0\] answer: QQQ shares no letters with the other answers; fix: add a word that shares letters with it/],
  ['an answer with Æ', (c) => { c.puzzles[1].entries[2].answer = 'Ærø'; }, /^CONFIG\.puzzles\[1\]\.entries\[2\] answer: "Ærø" has letters that are not A-Z.*fix: spell it in plain A-Z, e\.g\. Æ->AE, Ø->O/],
  ['a two-letter answer', (c) => { c.puzzles[0].entries[3].answer = 'OX'; }, /^CONFIG\.puzzles\[0\]\.entries\[3\] answer: "OX" has 2 letters; fix: use 3 or more letters/],
  ['a repeated answer', (c) => { c.puzzles[0].entries[1].answer = 'bell'; }, /^CONFIG\.puzzles\[0\]\.entries\[1\] answer: BELL repeats entries\[0\]/],
  ['a clue that gives its answer away', (c) => { c.puzzles[0].entries[0].clue = 'The bell by the jetty'; }, /^CONFIG\.puzzles\[0\]\.entries\[0\] clue: contains the answer BELL/],
  ['too many letters for the grid', (c) => { c.puzzles[2].entries = Array.from({ length: 12 }, (_, k) => ({ answer: 'TREASURE' + 'ABCDEFGHIJKL'[k], clue: 'x' })); }, /^CONFIG\.puzzles\[2\]\.entries list: 12 answers with 108 letters in total/],
  ['a page string (text.ui) that dropped its {n}', (c) => { c.text.ui.kicker = 'Merrin Reach'; }, /^CONFIG\.text\.ui\.kicker must keep \{n\}/],
  ['a page string (text.ui) that is missing', (c) => { delete c.text.ui.unfold; }, /^CONFIG\.text\.ui\.unfold is missing/],
  ['a blocklist that is not ROT13 lowercase words', (c) => { c.rules.blocklist = 'Bad, words'; }, /^CONFIG\.rules\.blocklist must be lowercase words in ROT13/],
  ['four entries', (c) => { c.puzzles[0].entries.length = 4; }, /^CONFIG\.puzzles\[0\]\.entries must be a list of 5 to 20 items/],
  ['a stored layout that does not match', (c) => { c.puzzles[0].layout = 'cn:g1/3x3/0.0a 0.0d'; }, /^CONFIG\.puzzles\[0\]\.entries list: does not match the entries .*fix: delete the layout line/],
  ['a unit beat keyed to a word not in the puzzle', (c) => { c.puzzles[0].beats[0].key = 'ANCHOR'; }, /^CONFIG\.puzzles\[0\]\.beats\[0\] key "ANCHOR" is not an answer of this puzzle; fix: use one of BELL, ROPE/],
  ['a beat on a trigger the page never shows', (c) => { c.puzzles[0].beats[0].on = 'start'; }, /^CONFIG\.puzzles\[0\]\.beats\[0\]\.on must be one of "unit", "solved", "revealed"/],
  ['an editor note over 60 words', (c) => { c.puzzles[0].note = 'word '.repeat(61).trim(); }, /^CONFIG\.puzzles\[0\]\.note is 61 words; the limit is 60/],
  ['firstWeek not a Monday', (c) => { c.rules.firstWeek = '2026-12-15'; }, /^CONFIG\.rules\.firstWeek must be a Monday/],
  ['firstWeek not a real date', (c) => { c.rules.firstWeek = '2026-02-30'; }, /^CONFIG\.rules\.firstWeek must be a real date/],
  ['a puzzle id the page reserves', (c) => { c.puzzles[0].id = 'settings'; }, /^CONFIG\.puzzles\[0\]\.id is a name the page uses for something else/],
  ['a puzzle id in the platform comment-* names', (c) => { c.puzzles[0].id = 'comment-1'; }, /^CONFIG\.puzzles\[0\]\.id is a name the page uses for something else/],
  ['a puzzle id that looks like a week permalink', (c) => { c.puzzles[0].id = 'wk-3'; }, /^CONFIG\.puzzles\[0\]\.id is a name the page uses for something else/],
  ['story.mode "on"', (c) => { c.story.mode = 'on'; }, /^CONFIG\.story\.mode must be one of "short", "off"/],
  ['an emptied story.cast with the story on', (c) => { c.story.cast = []; }, /^CONFIG\.story needs at least one person in cast \(cast\[0\] signs the notes\)\. Fix: add one/],
  ['a demo gift with a web address', (c) => { c.demoGift.message += ' See www.example.com'; }, /^CONFIG\.demoGift has a problem: CONFIG\.demoGift\.message: has a web address/],
  ['a maker text that lost its placeholder', (c) => { c.text.maker.island = 'No shared letters.'; }, /^CONFIG\.text\.maker\.island must keep \{word\}/],
  ['an inline beat over 90 characters', (c) => { c.puzzles[3].beats[0].text = 'x'.repeat(91); }, /^CONFIG\.puzzles\[3\]\.beats\[0\] text is 91 characters; an inline note holds 90/],
  ['a page line that lost its placeholders', (c) => { c.text.page.wrap = 'Open a gift and paste this.'; }, /^CONFIG\.text\.page\.wrap must keep \{from\} and \{title\}/],
  ['no text.page group', (c) => { delete c.text.page; }, /^CONFIG\.text\.page is missing/],
  ['a button label over 18 characters', (c) => { c.text.page.make = 'Write a crossing for someone'; }, /^CONFIG\.text\.page\.make must be text of 1 to 18 characters/],
  ['a theme input that is not a colour', (c) => { c.theme.band = 'charcoal'; }, /^CONFIG\.theme\.band must be a colour like "#3a7bd5", "oklch\(0\.6 0\.15 250\)" or \[0\.6, 0\.15, 250\]\. It is "charcoal"/],
  ['an oklch lightness written as 34 instead of 0.34', (c) => { c.theme.dark = { tile: 'oklch(34 0.014 80)' }; }, /^CONFIG\.theme\.dark has tile: "oklch\(34 0\.014 80\)"\. Each colour must be a colour like/],
  ['a mode colour with a name the theme does not know', (c) => { c.theme.light = { paper: '#ffffff' }; }, /^CONFIG\.theme\.light has "paper", which is not a colour name this page uses \(band, tile, ink, fill, glow or PZ\.theme\.TOKENS\)/],
];
for (const [name, mutate, re] of FAULTS) {
  t('fault: ' + name, () => {
    const c = fresh(); mutate(c);
    const r = check(c);
    assert.equal(r.ok, false, 'not reported');
    assert.ok(r.errors.some((m) => re.test(m)), 'expected ' + re + '\n got ' + r.errors.join(' | '));
    return r.errors.find((m) => re.test(m)).slice(0, 110);
  });
}
t('1.2.2: a stray theme.hue (core reads the five world inputs) warns as unknown; the shipped CONFIG has no warnings', () => {
  const c = fresh(); c.theme.hue = 20;
  const r = check(c); assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, ['CONFIG.theme.hue is not a setting this game reads. Fix: delete it, or check its spelling.']);
  assert.deepEqual(check(fresh()).warnings, []);
});
t('1.2.3: core 0.2.1\'s error-box words (text.config) are accepted with no warning; text.ui.laneNote (the Help row\'s note) is required', () => {
  const c = fresh(); c.text.config = { heading: 'X', claude: 'Y', copied: 'Z', select: 'W', ask: 'V' };
  const r = check(c); assert.deepEqual(r.errors, []); assert.deepEqual(r.warnings, []);
  const d = fresh(); delete d.text.ui.laneNote;
  assert.ok(check(d).errors.some((m) => /text\.ui\.laneNote/.test(m)), 'a missing laneNote is not reported');
});
t('E6: theme takes core 0.2\'s five world inputs (the Onion Skin §3.2 values) as oklch(), #hex or [L, C, h], and core reads them all', () => {
  const c = fresh();
  Object.assign(c.theme, { band: 'oklch(.25 .008 62)', tile: 'oklch(.97 .022 86)', ink: 'oklch(.24 .045 258)', fill: [0.30, 0.07, 258], glow: 'oklch(88% 0.11 232)',
    dark: { tile: 'oklch(.34 .014 80)', ink: 'oklch(.95 .012 86)', fill: 'oklch(.82 .08 232)', cell: '#4a463f' }, light: { peer: '#dfe9f6' } });
  const r = check(c); assert.deepEqual(r.errors, []); assert.deepEqual(r.warnings, []);
  const T = r.value.theme, ins = {};
  for (const k of PZ.theme.INPUTS) ins[k] = T[k];
  assert.deepEqual(PZ.theme.INPUTS, ['band', 'tile', 'ink', 'fill', 'glow'], 'core inputs unchanged');
  const p = PZ.theme.palette({ seed: 'cn', inputs: ins, world: { light: T.light, dark: T.dark } });
  assert.deepEqual(p.notes.filter((x) => /is not a colour|Fix: write a colour/.test(x)), [], 'every accepted value is one PZ.theme reads');
  return p.notes.length + ' palette note(s) about contrast moves (the UI re-runs PZ.theme.audit)';
});
t('C4, C7, C8: text.page and the hint wording are the judge\'s text, as revised in the round-1 fix brief', () => {
  const P = CONFIG.text.page;
  assert.deepEqual(P, {
    wrap: '{from} made you a crossword, “{title}”. Open Crossing Notes, tap Open a gift, and paste this whole message.',
    wrapUrl: '{from} made you a crossword, “{title}”. Open {url}, tap Open a gift, and paste this whole message.',
    copied: 'Copied. Paste it into any message to {to}.', copyFailed: 'Copy didn’t work here. The text is selected: copy it from the box.',
    held: 'Solved. The sheet turns over.', full: 'Every square is filled. Check shows what to fix.',
    checkBad: '{n} letters need another look.', checkBad1: '1 letter needs another look.', checkGood: 'Those letters are right.',
    goal: 'Fill the grid, then hold it to the light.',
    inline: 'Fill the grid. {name} writes on the back.', make: 'Make a gift', open: 'Open a gift',
    journal: 'The backs so far', journalCount: '{n} of {total}' });
  assert.equal(CONFIG.text.hints.check, 'Marked what’s wrong in {clue}.');
  assert.equal(E.say(P.journalCount, { n: 2, total: 6 }), '2 of 6');
});
t('a valid stored layout is used as is (no rebuild) and a deleted one rebuilds the same grid', () => {
  const c = fresh(), L = E.build(R, c.puzzles[0].entries, { maxLane: 'phone' });
  c.puzzles[0].layout = E.packLayout(L);
  const v = check(c); assert.equal(v.ok, true, v.errors.join(' | '));
  const p = E.prepare(R, v.value, 0);
  assert.equal(p.seed, 'stored'); assert.equal(E.digest(p), E.digest(L));
});

// ======================================================================== 9. solving model and cursor
suite('solving model: apply, cursor, keys, hints, events');
// Hand-made 5x3 layout:  C A T . .   1a CAT, 3a EGG, 1d CAB, 2d TOE
//                        A . O . .
//                        B . E G G
const MINI = { gen: E.GEN, cols: 5, rows: 3, placements: [
  { entry: 0, answer: 'CAT', row: 0, col: 0, dir: 'across', number: 1 }, { entry: 1, answer: 'CAB', row: 0, col: 0, dir: 'down', number: 1 },
  { entry: 2, answer: 'TOE', row: 0, col: 2, dir: 'down', number: 2 }, { entry: 3, answer: 'EGG', row: 2, col: 2, dir: 'across', number: 3 }] };
const MINI_E = ents(['CAT', 'CAB', 'TOE', 'EGG']);
const m = E.model(MINI, MINI_E), s0 = E.start(m);
const play = (s, v, ...intents) => { for (const it of intents) { const r = E.input(m, s, v, it); if (r.action) s = E.apply(s, r.action) || s; v = r.view; } return { s, v }; };
const L = (ch) => ({ type: 'letter', ch }), cv = (v) => ({ cur: v.cur, dir: v.dir }); // cv: the cursor without view.back
t('the hand-made layout validates; model numbers, clue order and cells', () => {
  assert.deepEqual(E.validateLayout(MINI, MINI_E, box({ minCrossings: 1 })), []);
  assert.deepEqual(m.entries.map((x) => x.id + ' ' + x.answer), ['1a CAT', '3a EGG', '1d CAB', '2d TOE']);
  assert.equal(m.sol, 'CAT..A.O..B.EGG'); assert.deepEqual(m.cells, [0, 1, 2, 5, 7, 10, 12, 13, 14]);
  assert.equal(m.num[0], 1); assert.equal(m.num[2], 2); assert.equal(m.num[12], 3);
  assert.deepEqual(E.units(m), ['CAT', 'EGG', 'CAB', 'TOE']);
});
t('start view: first empty cell of 1 Across', () => { assert.deepEqual(E.startView(m, s0), { cur: 0, dir: 'across' }); });
t('typing fills and advances; a finished word jumps to the next unfinished word', () => {
  let r = play(s0, { cur: 0, dir: 'across' }, L('c'));
  assert.equal(r.s.fill[0], 'C'); assert.deepEqual(cv(r.v), { cur: 1, dir: 'across' });
  r = play(r.s, r.v, L('A'), L('T'));
  assert.equal(r.s.fill.slice(0, 3), 'CAT'); assert.deepEqual(cv(r.v), { cur: 12, dir: 'across' }, 'jumps to 3 Across');
});
t('skip filled: typing passes over filled cells and wraps to the word start', () => {
  let s = E.apply(s0, { type: 'letter', i: 1, ch: 'A' });
  let r = play(s, { cur: 0, dir: 'across' }, L('C'));
  assert.deepEqual(cv(r.v), { cur: 2, dir: 'across' });
  s = E.apply(s0, { type: 'letter', i: 2, ch: 'T' });
  r = play(s, { cur: 1, dir: 'across' }, L('A'));
  assert.deepEqual(cv(r.v), { cur: 0, dir: 'across' }, 'wraps back to the empty first cell');
});
t('correcting a full word moves one cell on (no jump); skipFilled:false always moves one cell on', () => {
  const full = ['C', 'A', 'X'].reduce((s, ch, i) => E.apply(s, { type: 'letter', i, ch }), s0);
  let r = E.input(m, full, { cur: 0, dir: 'across' }, L('C'));
  assert.equal(r.action, null, 'same letter: no history step'); assert.deepEqual(cv(r.view), { cur: 1, dir: 'across' });
  r = E.input(m, E.apply(s0, { type: 'letter', i: 1, ch: 'A' }), { cur: 0, dir: 'across' }, L('C'), { skipFilled: false });
  assert.deepEqual(cv(r.view), { cur: 1, dir: 'across' });
});
t('Backspace clears the current letter, else steps back and clears; at a word start it goes to the previous word', () => {
  const s = ['C', 'A'].reduce((x, ch, i) => E.apply(x, { type: 'letter', i, ch }), s0);
  let r = E.input(m, s, { cur: 1, dir: 'across' }, { type: 'backspace' });
  assert.deepEqual(r.action, { type: 'clear', i: 1 }); assert.deepEqual(r.view, { cur: 1, dir: 'across' });
  r = E.input(m, s, { cur: 2, dir: 'across' }, { type: 'backspace' });
  assert.deepEqual(r.action, { type: 'clear', i: 1 }); assert.deepEqual(r.view, { cur: 1, dir: 'across' });
  r = E.input(m, s0, { cur: 12, dir: 'across' }, { type: 'backspace' });
  assert.equal(r.action, null); assert.deepEqual(r.view, { cur: 2, dir: 'across' }, 'previous word, last cell, nothing cleared');
  r = E.input(m, s, { cur: 0, dir: 'across' }, { type: 'delete' });
  assert.deepEqual(r.action, { type: 'clear', i: 0 }); assert.deepEqual(r.view, { cur: 0, dir: 'across' });
});
t('1.2.2: Delete straight after a letter clears that letter, so the next letter never lands on a crossing word', () => {
  // 2 Down TOE is in, so its E (square 12) belongs to 3 Across too. C then the typo X fill 1 Across and jump to 3 Across.
  const toe = [[2, 'T'], [7, 'O'], [12, 'E']].reduce((x, [i, ch]) => E.apply(x, { type: 'letter', i, ch }), s0);
  let r = play(toe, { cur: 0, dir: 'across' }, L('C'), L('X'));
  assert.deepEqual(cv(r.v), { cur: 13, dir: 'across' }, 'the word is full: the cursor jumps to 3 Across');
  r = play(r.s, r.v, { type: 'backspace' });
  assert.equal(r.s.fill, 'C.T....O....E..', 'the X is cleared; TOE keeps its E'); assert.deepEqual(r.v, { cur: 1, dir: 'across' });
  r = play(r.s, r.v, L('A'));
  assert.equal(r.s.fill, 'CAT....O....E..'); assert.deepEqual(cv(r.v), { cur: 13, dir: 'across' });
  // the old path (a Backspace from 13 with no view.back) steps back onto TOE's E: the trap this guards
  assert.deepEqual(E.input(m, play(toe, { cur: 0, dir: 'across' }, L('C'), L('X')).s, { cur: 13, dir: 'across' }, { type: 'backspace' }).action, { type: 'clear', i: 12 });
  // the last empty square of the grid: the cursor stays in the word on a crossing letter (T); Backspace still clears the typo
  const last = m.cells.reduce((x, i) => (i === 1 ? x : E.apply(x, { type: 'letter', i, ch: m.sol[i] })), s0);
  r = play(last, { cur: 1, dir: 'across' }, L('X'), { type: 'backspace' }, L('A'));
  assert.equal(r.s.fill, m.sol); assert.equal(r.s.done, true, 'solved, the T untouched');
  // a plain Backspace after a letter that moved one square on behaves as before
  r = play(s0, { cur: 0, dir: 'across' }, L('C'), { type: 'backspace' });
  assert.equal(r.s.fill, s0.fill); assert.deepEqual(r.v, { cur: 0, dir: 'across' });
  // a locked square keeps no view.back: typing over a checked letter changes nothing, and Backspace works as before
  const chk = E.apply(E.apply(s0, { type: 'letter', i: 0, ch: 'C' }), { type: 'check', cells: [0] });
  assert.equal(E.input(m, chk, { cur: 0, dir: 'across' }, L('Q')).view.back, undefined);
});
t('tap: a new cell keeps the direction when it can; the selected cell turns it; Space turns it', () => {
  let r = E.input(m, s0, { cur: 2, dir: 'across' }, { type: 'tap', i: 0 });
  assert.deepEqual(r.view, { cur: 0, dir: 'across' });
  r = E.input(m, s0, r.view, { type: 'tap', i: 0 }); assert.deepEqual(r.view, { cur: 0, dir: 'down' });
  r = E.input(m, s0, r.view, E.keyIntent({ key: ' ' })); assert.deepEqual(r.view, { cur: 0, dir: 'across' });
  r = E.input(m, s0, { cur: 1, dir: 'across' }, { type: 'toggle' }); assert.deepEqual(r.view, { cur: 1, dir: 'across' }, 'no down word at 1');
  r = E.input(m, s0, { cur: 0, dir: 'across' }, { type: 'tap', i: 5 }); assert.deepEqual(r.view, { cur: 5, dir: 'down' }, 'only a down word at 5');
  assert.deepEqual(E.input(m, s0, { cur: 0, dir: 'across' }, { type: 'tap', i: 3 }).view, { cur: 0, dir: 'across' }, 'a block is ignored');
});
t('arrows: across the current direction turns first, then moves; along it moves and jumps gaps', () => {
  let r = E.input(m, s0, { cur: 0, dir: 'across' }, E.keyIntent({ key: 'ArrowDown' }));
  assert.deepEqual(r.view, { cur: 0, dir: 'down' });
  r = E.input(m, s0, r.view, E.keyIntent({ key: 'ArrowDown' })); assert.deepEqual(r.view, { cur: 5, dir: 'down' });
  r = E.input(m, s0, r.view, E.keyIntent({ key: 'ArrowRight' })); assert.deepEqual(r.view, { cur: 7, dir: 'down' }, 'jumps the gap; 7 has only a down word');
  r = E.input(m, s0, { cur: 0, dir: 'down' }, E.keyIntent({ key: 'ArrowUp' })); assert.deepEqual(r.view, { cur: 0, dir: 'down' }, 'edge: stays');
});
t('Enter / Shift+Enter / clue tap / Home / End', () => {
  let r = E.input(m, s0, { cur: 0, dir: 'across' }, E.keyIntent({ key: 'Enter' })); assert.deepEqual(r.view, { cur: 12, dir: 'across' });
  r = E.input(m, s0, r.view, E.keyIntent({ key: 'Enter', shiftKey: true })); assert.deepEqual(r.view, { cur: 0, dir: 'across' });
  r = E.input(m, s0, r.view, { type: 'clue', k: 3 }); assert.deepEqual(r.view, { cur: 2, dir: 'down' });
  r = E.input(m, s0, r.view, E.keyIntent({ key: 'End' })); assert.deepEqual(r.view, { cur: 12, dir: 'down' });
  r = E.input(m, s0, r.view, E.keyIntent({ key: 'Home' })); assert.deepEqual(r.view, { cur: 2, dir: 'down' });
});
t('locked cells (checked right, revealed, given) are skipped by typing and never cleared', () => {
  const s = E.apply(E.apply(s0, { type: 'letter', i: 1, ch: 'A' }), { type: 'check', cells: [1] });
  assert.equal(s.mark[1], 'c');
  assert.equal(E.apply(s, { type: 'letter', i: 1, ch: 'Z' }), null);
  assert.equal(E.apply(s, { type: 'clear', i: 1 }), null);
  let r = E.input(m, s, { cur: 1, dir: 'across' }, L('Z')); assert.equal(r.action, null); assert.deepEqual(r.view, { cur: 2, dir: 'across' });
  r = E.input(m, s, { cur: 2, dir: 'across' }, { type: 'backspace' }); assert.equal(r.action, null); assert.deepEqual(r.view, { cur: 1, dir: 'across' });
});
t('keyIntent: letters (accents fold), undo/redo chords, Tab left to the page unless asked, junk ignored', () => {
  assert.deepEqual(E.keyIntent({ key: 'é' }), { type: 'letter', ch: 'E' });
  assert.deepEqual(E.keyIntent({ key: 'q' }), { type: 'letter', ch: 'Q' });
  assert.deepEqual(E.keyIntent({ key: 'z', ctrlKey: true }), { type: 'undo' });
  assert.deepEqual(E.keyIntent({ key: 'Z', metaKey: true, shiftKey: true }), { type: 'redo' });
  assert.deepEqual(E.keyIntent({ key: 'y', ctrlKey: true }), { type: 'redo' });
  assert.equal(E.keyIntent({ key: 'Tab' }), null);
  assert.deepEqual(E.keyIntent({ key: 'Tab', shiftKey: true }, { tabMovesClue: true }), { type: 'prev' });
  for (const k of ['1', 'ß', 'Shift', 'Dead', 'F5', '?']) assert.equal(E.keyIntent({ key: k }), null, k);
  assert.equal(E.keyIntent({ key: 'c', ctrlKey: true }), null, 'copy stays with the browser');
  assert.equal(E.keyIntent({ key: 'a', altKey: true }), null);
  assert.equal(E.keyIntent(null), null);
});
t('on-screen keys map to the same intents', () => {
  assert.deepEqual(E.softKey('k'), { type: 'letter', ch: 'K' });
  assert.deepEqual(['back', 'turn', 'next', 'prev'].map((k) => E.softKey(k).type), ['backspace', 'toggle', 'next', 'prev']);
  assert.equal(E.softKey('nope'), null);
});
t('scope: letter, word and grid cells for Check and Reveal', () => {
  const v = { cur: 2, dir: 'down' };
  assert.deepEqual(E.scope(m, v, 'letter'), [2]);
  assert.deepEqual(E.scope(m, v, 'word'), [2, 7, 12]);
  assert.deepEqual(E.scope(m, v, 'grid'), m.cells);
  assert.notEqual(E.scope(m, v, 'grid'), m.cells, 'a copy, never the model array');
  const s = E.apply(E.apply(s0, { type: 'letter', i: 7, ch: 'X' }), { type: 'check', cells: E.scope(m, v, 'word') });
  assert.equal(s.mark[7], 'x'); assert.equal(E.apply(s0, { type: 'reveal', cells: E.scope(m, v, 'word') }).fill.replace(/\./g, ''), 'TOE');
});
t('apply: same letter is a no-op (same object), bad actions are null, states never mutate', () => {
  const s1 = E.apply(s0, { type: 'letter', i: 0, ch: 'C' });
  assert.equal(E.apply(s1, { type: 'letter', i: 0, ch: 'C' }), s1);
  assert.equal(E.apply(s0, { type: 'clear', i: 0 }), s0);
  for (const a of [{ type: 'letter', i: 3, ch: 'A' }, { type: 'letter', i: 0, ch: 'AB' }, { type: 'letter', i: 99, ch: 'A' }, { type: 'letter', i: 0.5, ch: 'A' }, { type: 'jump' }, null, { type: 'check', cells: [3] }, { type: 'reveal', cells: 'all' }]) assert.equal(E.apply(s0, a), null, JSON.stringify(a));
  assert.equal(s0.fill, '...............'.replace(/./g, (c, i) => (m.sol[i] === '.' ? '.' : '.')));
  const frozen = Object.freeze(Object.assign({}, s0)); assert.ok(E.apply(frozen, { type: 'letter', i: 0, ch: 'C' }));
});
t('check marks wrong (x) and right (c, locked); typing over a wrong letter clears its mark', () => {
  let s = E.apply(E.apply(s0, { type: 'letter', i: 0, ch: 'C' }), { type: 'letter', i: 1, ch: 'X' });
  s = E.apply(s, { type: 'check', cells: m.entries[0].cells });
  assert.equal(s.mark.slice(0, 3), 'cx.'); assert.equal(s.checks, 1); assert.equal(s.mistakes, 1);
  assert.equal(E.apply(s, { type: 'check', cells: m.entries[0].cells }), s, 'nothing new to check');
  s = E.apply(s, { type: 'letter', i: 1, ch: 'A' }); assert.equal(s.mark[1], '.');
});
t('reveal fills and locks, counts as help; isSolved and outcome', () => {
  const s = E.apply(s0, { type: 'reveal' });
  assert.equal(E.isSolved(s), true); assert.equal(s.reveals, 9); assert.equal(E.outcome(s), 'revealed');
  assert.equal(E.apply(s, { type: 'letter', i: 0, ch: 'Q' }), null, 'a finished grid is locked');
  const typed = m.cells.reduce((x, i) => E.apply(x, { type: 'letter', i, ch: m.sol[i] }), s0);
  assert.equal(E.isSolved(typed), true); assert.equal(E.outcome(typed), 'clean');
  assert.equal(E.input(m, typed, { cur: 0, dir: 'across' }, L('Q')).action, null);
});
t('hint ladder: a crossing letter first, then the word, then the next word', () => {
  let h = E.hint(m, s0, { cur: 1, dir: 'across' });
  assert.deepEqual([h.kind, h.k, h.cells], ['letter', 0, [0]], 'cell 0 crosses 1 Down');
  let s = E.apply(s0, E.hintAction(h)); assert.equal(s.fill[0], 'C'); assert.equal(s.mark[0], 'r'); assert.equal(s.hints, 1);
  h = E.hint(m, s, { cur: 1, dir: 'across' }); assert.deepEqual([h.kind, h.cells], ['word', [1, 2]]);
  s = E.apply(s, E.hintAction(h)); assert.equal(s.fill.slice(0, 3), 'CAT'); assert.equal(s.hints, 2); assert.equal(E.outcome(s), 'playing');
  h = E.hint(m, s, { cur: 1, dir: 'across' }); assert.deepEqual([h.kind, h.k], ['letter', 1], 'moves on to 3 Across');
});
t('hint routes to Check when letters are wrong, then to "fix" once they are marked (QB24)', () => {
  let s = E.apply(s0, { type: 'letter', i: 13, ch: 'X' });
  let h = E.hint(m, s, { cur: 0, dir: 'across' });
  assert.equal(h.kind, 'check'); assert.equal(h.k, 1); assert.deepEqual(E.hintAction(h), { type: 'check', cells: [12, 13, 14] }); assert.equal(h.n, 1);
  s = E.apply(s, E.hintAction(h)); assert.equal(s.mark[13], 'x');
  h = E.hint(m, s, { cur: 0, dir: 'across' }); assert.equal(h.kind, 'fix'); assert.equal(E.hintAction(h), null);
  assert.equal(h.cells.length, 1);
});
t('a Check hint counts only the marks it adds in its own word, never wrong letters elsewhere in the grid', () => {
  const s = [[0, 'Q'], [1, 'Q'], [12, 'Q'], [13, 'Q'], [14, 'Q']].reduce((x, [i, ch]) => E.apply(x, { type: 'letter', i, ch }), s0);
  const h = E.hint(m, s, { cur: 0, dir: 'across' });
  assert.deepEqual([h.kind, h.k, h.n], ['check', 0, 2], '2 wrong in CAT; the 3 wrong in EGG are not counted');
  const after = E.apply(s, E.hintAction(h));
  assert.equal([...after.mark].filter((x) => x === 'x').length, h.n, 'n equals the marks the check adds');
  assert.equal(E.say(CONFIG.text.hints.check, { clue: '1 Across' }), 'Marked what’s wrong in 1 Across.');
});
t('assist lanes: relaxed gives first letters; expert allows no hint or reveal, and Check only on a full grid', () => {
  const rx = E.start(m, { assist: 'relaxed' });
  assert.equal(rx.fill, 'C.T.......B.E..'.replace('B', '.')); assert.equal(rx.mark[0], 'g');
  const ex = E.start(m, { assist: 'expert' });
  assert.equal(E.hint(m, ex, { cur: 0, dir: 'across' }), null);
  assert.equal(E.apply(ex, { type: 'reveal' }), null); assert.equal(E.apply(ex, { type: 'hint', cells: [0] }), null);
  assert.equal(E.apply(E.apply(ex, { type: 'letter', i: 0, ch: 'C' }), { type: 'check' }), null);
  const full = m.cells.reduce((x, i) => E.apply(x, { type: 'letter', i, ch: i === 14 ? 'X' : m.sol[i] }), ex);
  assert.equal(E.apply(full, { type: 'check' }).mark[14], 'x');
});
t('story events (E2): unit only when Check, Hint or Reveal confirms a word; progress follows letters filled; mistake, hint, solved vs revealed', () => {
  const a = ['C', 'A'].reduce((x, ch, i) => E.apply(x, { type: 'letter', i, ch }), s0), b = E.apply(a, { type: 'letter', i: 2, ch: 'T' });
  assert.deepEqual(E.events(m, a, b), [{ on: 'progress', key: '0.25' }], 'typing the last letter of CAT fires no unit');
  const c = E.apply(b, { type: 'check', cells: m.entries[0].cells });
  assert.deepEqual(E.events(m, b, c), [{ on: 'unit', key: 'CAT' }], 'Check on CAT confirms CAT');
  assert.deepEqual(E.events(m, c, E.apply(c, { type: 'check', cells: m.entries[0].cells })), [], 'nothing new on a second Check');
  const wa = ['X', 'Y'].reduce((x, ch, i) => E.apply(x, { type: 'letter', i, ch }), s0);
  assert.deepEqual(E.events(m, wa, E.apply(wa, { type: 'letter', i: 2, ch: 'Z' })), [{ on: 'progress', key: '0.25' }], "'0.25' follows letters filled, right or wrong");
  assert.deepEqual(E.events(m, E.apply(wa, { type: 'letter', i: 2, ch: 'Z' }), E.apply(E.apply(wa, { type: 'letter', i: 2, ch: 'Z' }), { type: 'check', cells: m.entries[0].cells })), [{ on: 'mistake' }]);
  const w = E.apply(b, { type: 'letter', i: 12, ch: 'X' });
  assert.deepEqual(E.events(m, w, E.apply(w, { type: 'check' })), [{ on: 'unit', key: 'CAT' }, { on: 'mistake' }], 'Check the grid: CAT confirmed, X wrong');
  assert.deepEqual(E.events(m, b, E.apply(b, { type: 'hint', cells: [12] })), [{ on: 'hint' }]);
  assert.deepEqual(E.events(m, b, E.apply(b, { type: 'hint', cells: m.entries[0].cells })), [{ on: 'unit', key: 'CAT' }, { on: 'hint' }], 'a hint over a right word confirms it');
  assert.deepEqual(E.events(m, s0, E.apply(s0, { type: 'reveal', cells: E.scope(m, { cur: 2, dir: 'down' }, 'word') })), [{ on: 'unit', key: 'TOE' }, { on: 'progress', key: '0.25' }]);
  const nearly = m.cells.slice(0, -1).reduce((x, i) => E.apply(x, { type: 'letter', i, ch: m.sol[i] }), s0);
  assert.deepEqual(E.events(m, nearly, E.apply(nearly, { type: 'letter', i: 14, ch: 'G' })), [{ on: 'solved' }], 'typing the last letter gives only solved');
  assert.deepEqual(E.events(m, nearly, E.apply(nearly, { type: 'letter', i: 14, ch: 'Q' })), [], 'a wrong last letter: nothing');
  assert.deepEqual(E.events(m, nearly, E.apply(nearly, { type: 'reveal' })), ['CAT', 'EGG', 'CAB', 'TOE'].map((key) => ({ on: 'unit', key })).concat([{ on: 'revealed' }]));
  const rx = E.start(m, { assist: 'relaxed' });
  assert.deepEqual(E.events(m, rx, E.apply(rx, { type: 'letter', i: 1, ch: 'A' })), [], 'relaxed: given letters alone confirm nothing');
  assert.deepEqual(E.SPEC.puzzles.items.props.beats.items.props.on.enum, ['unit', 'solved', 'revealed'], 'CONFIG beats take the triggers the page shows');
  assert.equal(E.TRIGGERS, undefined, '1.2.2: no test-only exports'); assert.equal(E.render, undefined); assert.equal(E.textIntents, undefined);
});
t('letters (E1): filled and total, right or wrong alike; progress is filled / total', () => {
  assert.deepEqual(E.letters(m, s0), { filled: 0, total: 9 });
  const r = ['C', 'A', 'T'].reduce((x, ch, i) => E.apply(x, { type: 'letter', i, ch }), s0), w = ['Q', 'Q', 'Q'].reduce((x, ch, i) => E.apply(x, { type: 'letter', i, ch }), s0);
  assert.deepEqual(E.letters(m, r), { filled: 3, total: 9 }); assert.deepEqual(E.letters(m, w), E.letters(m, r));
  assert.equal(E.progress(m, w), 3 / 9); assert.equal(E.progress(m, r), E.progress(m, w));
  assert.deepEqual(E.letters(m, E.start(m, { assist: 'relaxed' })), { filled: 3, total: 9 }, 'given first letters count as filled');
  const full = m.cells.reduce((x, i) => E.apply(x, { type: 'letter', i, ch: i === 14 ? 'X' : m.sol[i] }), s0);
  assert.deepEqual([E.letters(m, full), E.progress(m, full), E.isSolved(full)], [{ filled: 9, total: 9 }, 1, false], 'full but wrong: every letter counts, nothing solved');
});
// E4 no-leak: a right and a wrong letter typed into the same cell must give equal progress, letters, events, outcome and
// cursor. Only Check, Hint, Reveal (marks) and the solve (state.done) may show correctness. `leakDiffs` returns the states
// that differ, so a leak that comes back fails here; the negative control below proves the probe catches the old engine.
function leakDiffs(X, mm, seed, assist, n = 50) {
  const r = R.create(seed), J = JSON.stringify, bad = [];
  for (let t = 0; t < n; t++) {
    let s = X.start(mm, { assist });
    for (const c of mm.cells) { const u = r.next(); if (u < 0.65) s = X.apply(s, { type: 'letter', i: c, ch: u < 0.4 ? mm.sol[c] : String.fromCharCode(65 + ((mm.sol.charCodeAt(c) - 64 + r.int(25)) % 26)) }) || s; }
    const k = r.int(mm.entries.length), act = ['check', 'hint', 'reveal', 'none'][r.int(4)];
    if (act !== 'none') s = X.apply(s, { type: act, cells: mm.entries[k].cells }) || s;
    const open = mm.cells.filter((c) => !/[crg]/.test(s.mark[c]));
    if (!open.length || s.done) continue;
    const c = open[r.int(open.length)], good = mm.sol[c], wrong = good === 'E' ? 'S' : 'E';
    const a = X.apply(s, { type: 'letter', i: c, ch: good }) || s, b = X.apply(s, { type: 'letter', i: c, ch: wrong }) || s, v = { cur: c, dir: mm.acr[c] >= 0 ? 'across' : 'down' };
    // at the solve (a.done) only the last event (solved, or revealed after help) and what follows (outcome, a locked grid) may differ
    const seen = (y) => J([X.progress(mm, y), X.letters ? X.letters(mm, y) : null, X.events(mm, s, y).slice(0, y.done ? -1 : undefined),
      ...(a.done ? [] : [X.outcome(y), X.startView(mm, y), X.input(mm, y, v, { type: 'next' }).view, X.input(mm, y, v, { type: 'letter', ch: 'K' }).view])]);
    if (seen(a) !== seen(b)) bad.push(t + ': ' + seen(a) + ' vs ' + seen(b));
  }
  return bad;
}
t('no leak (E4): from 50 seeded states per grid and assist level, a right and a wrong letter look the same until Check, Hint, Reveal or the solve', () => {
  const grids = [['mini', m]].concat(CONFIG.puzzles.map((p, i) => [p.id, E.prepare(R, check(CONFIG).value, i).model]));
  let n = 0;
  for (const [id, mm] of grids) for (const assist of ['relaxed', 'standard', 'expert']) {
    const bad = leakDiffs(E, mm, 'cn:noleak:' + id + ':' + assist, assist);
    assert.deepEqual(bad.slice(0, 2), [], id + ' ' + assist); n += 50;
  }
  return n + ' states, 0 differ';
});
t('no leak: the probe and selfTest catch the old leak (negative control: progress counting right letters, unit on typing)', () => {
  const vm = require('node:vm'), src = fs.readFileSync(path.join(GAME, 'engine.js'), 'utf8');
  const oldP = "const progress = (m, s) => m.cells.reduce((t, i) => t + (s.fill[i] === m.sol[i] ? 1 : 0), 0) / m.cells.length;";
  const oldU = 'const sure = (s, E) => E.cells.every((i) => s.fill[i] === s.sol[i]);';
  const leaky = src.replace(/const progress = \(m, s\) => .*;/, oldP).replace(/const sure = \(s, E\) => .*;/, oldU);
  assert.ok(leaky.includes(oldP) && leaky.includes(oldU), 'patch points moved: update this control');
  const ctx = { PZ }; vm.createContext(ctx); vm.runInContext(leaky, ctx);
  const X = ctx.Engine;
  assert.ok(leakDiffs(X, m, 'cn:noleak:control', 'standard').length > 0, 'the probe misses a leak');
  const st = X.selfTest(check(CONFIG).value, PZ).find((c) => c.ref === 45);
  assert.equal(st && st.ok, false, 'selfTest no-leak check misses a leak');
  return st.detail;
});
t('with PZ.state.history: cursor moves add no undo steps; undo restores letters', () => {
  const h = PZ.state.history(E.apply, s0);
  let v = E.startView(m, s0);
  const go = (it) => { const r = E.input(m, h.state, v, it); if (r.action) h.dispatch(r.action); v = r.view; };
  [L('C'), { type: 'move', dr: 1, dc: 0 }, { type: 'toggle' }, { type: 'tap', i: 1 }, L('A'), L('T'), { type: 'next' }, { type: 'prev' }].forEach(go);
  assert.equal(h.moves, 3); assert.equal(h.state.fill.slice(0, 3), 'CAT');
  h.undo(); assert.equal(h.state.fill.slice(0, 3), 'CA.'); assert.equal(h.moves, 2);
  v = { cur: 1, dir: 'across' }; go({ type: 'backspace' }); assert.equal(h.state.fill.slice(0, 3), 'C..'); assert.equal(h.moves, 3, 'a clear is one step');
  go({ type: 'backspace' }); assert.equal(h.moves, 4); assert.deepEqual(v, { cur: 0, dir: 'across' });
});
t('a house crossing plays end to end through the model', () => {
  const p = E.prepare(R, check(CONFIG).value, 0), mm = p.model;
  let s = E.start(mm), v = E.startView(mm, s), n = 0;
  while (!s.done && n++ < 500) { const r = E.input(mm, s, v, L(mm.sol[v.cur])); if (r.action) s = E.apply(s, r.action); v = r.view; }
  assert.equal(E.isSolved(s), true); assert.ok(n <= mm.cells.length + 1, n + ' keystrokes for ' + mm.cells.length + ' letters');
  return n + ' keystrokes, no cursor moves';
});

// ======================================================================== 10. gifts
suite('gifts: sanitizer, code round-trip, hostile and oversized input');
const DEMO = CONFIG.demoGift;
const gift = (over = {}) => Object.assign(JSON.parse(JSON.stringify(DEMO)), over);
t('sanitizer strips controls, bidi overrides, zero-width and tag characters; folds < and >; keeps emoji', () => {
  const s = E.sanitizeGift(gift({ message: 'Hi\u202e there\u0000\u200b <b>x</b>\ufeff \u{1F468}\u200d\u{1F469}\u200d\u{1F467} \u{E0041}ok', title: ' Two   spaces\tand tab ' }));
  assert.equal(s.ok, true, s.errors.map((e) => e.message).join(' | '));
  assert.equal(s.gift.message, 'Hi there ‹b›x‹/b› \u{1F468}\u200d\u{1F469}\u200d\u{1F467} ok');
  assert.equal(s.gift.title, 'Two spaces and tab');
});
t('nothing is truncated: every cap is a named error', () => {
  const s = E.sanitizeGift(gift({ title: 'x'.repeat(41), to: 'y'.repeat(31), message: 'z'.repeat(281), entries: gift().entries.concat(Array(12).fill({ answer: 'QUEUE', clue: 'q' })) }));
  const codes = s.errors.map((e) => e.code);
  for (const c of ['titleLong', 'toLong', 'messageLong', 'count']) assert.ok(codes.includes(c), c);
  assert.equal(s.gift.title.length, 41, 'kept whole');
  const long = E.sanitizeGift(gift({ entries: gift().entries.map((e, j) => (j ? e : { answer: e.answer, clue: 'w'.repeat(93) })) }));
  assert.equal(long.errors[0].code, 'clueLong'); assert.equal(long.gift.entries[0].clue.length, 93);
  const lines = E.sanitizeGift(gift({ message: 'a\nb\nc\nd\ne\nf\ng' })); assert.equal(lines.errors[0].code, 'lines');
});
t('links are refused in every field; contact details warn; giveaway clues are errors', () => {
  for (const msg of ['see https://example.com', 'www.example.org/x', 'go to fish.co today', 'javascript://x']) assert.equal(E.sanitizeGift(gift({ message: msg })).errors[0].code, 'link', msg);
  assert.equal(E.sanitizeGift(gift({ from: 'evil.ru' })).errors[0].code, 'link');
  const w = E.sanitizeGift(gift({ message: 'Call 07700 900123 or a@b.co.uk' }));
  assert.ok(w.errors.some((e) => e.code === 'link'), 'b.co.uk is a domain');
  assert.ok(E.sanitizeGift(gift({ message: 'Call 07700 900123' })).warnings.some((e) => e.code === 'pii'));
  const g = E.sanitizeGift(gift({ entries: gift().entries.map((e, j) => (j ? e : { answer: 'KITE', clue: 'We flew kites' })) }));
  assert.equal(g.errors[0].code, 'giveaway');
});
t('blocklist hook: whole words after folding, in any field (no list ships: see README)', () => {
  const s = E.sanitizeGift(gift({ message: 'A BADWÖRD here' }), { blocklist: ['badword'] });
  assert.equal(s.errors[0].code, 'blocked');
  assert.equal(E.sanitizeGift(gift({ message: 'badwords' }), { blocklist: ['badword'] }).ok, true, 'whole words only');
});
t('the shipped blocklist (CONFIG.rules.blocklist, ROT13) refuses a gift in the maker and in the opener', () => {
  const list = CONFIG.rules.blocklist.split(' ').map((w) => w.replace(/[a-z]/g, (c) => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97)));
  assert.ok(list.length >= 20 && list.every((w) => /^[a-z]+$/.test(w)));
  const bad = gift({ message: 'Love you lots, ' + list[0].toUpperCase() + '.' });
  assert.equal(E.sanitizeGift(bad, { mode: 'make', blocklist: list }).errors[0].code, 'blocked');
  const lay = E.build(R, bad.entries, {}), code = E.encodeGift(R, Object.assign({}, bad, { layout: lay })).code;
  assert.equal(E.decodeGift(R, code, { blocklist: list }).reason, 'blocked');
  assert.equal(E.decodeGift(R, code).ok, true, 'without the list the same code opens');
  assert.equal(E.sanitizeGift(DEMO, { mode: 'make', blocklist: list }).ok, true, 'the demo gift passes');
});
t('demo gift: encode -> decode round-trip keeps every field and the exact layout', () => {
  const e = E.encodeGift(R, DEMO), d = E.decodeGift(R, e.code);
  assert.equal(d.ok, true, d.reason + ' ' + d.detail);
  assert.deepEqual(d.gift, E.sanitizeGift(DEMO).gift); assert.equal(E.digest(d.layout), E.digest(e.layout)); assert.equal(d.rebuilt, false);
  assert.match(e.code, /^CN1-[0-9A-HJKMNP-TV-Z]+$/);
  return e.code.length + ' characters';
});
const UNI = [
  ['emoji and ZWJ family', { message: 'For you \u{1F49B}\u{1F468}\u200d\u{1F469}\u200d\u{1F467} and ❤\ufe0f' }],
  ['CJK, Arabic and Hebrew text', { message: '東京で会いましょう شكرا תודה', to: '花子' }],
  ['combining marks stay as typed (NFC)', { message: 'Cafe\u0301 au lait, Zoe\u0308, n\u0303' }],
  ['curly quotes, dashes, ellipsis, newlines', { message: '“Yes,” you said — twice…\n\nThen: ‘no’.' }],
  ['astral letters and digits', { message: '\u{1D400}\u{1D401} 12:30, 3/4 & 50%', title: 'Ünïcödé ÄÖÜ ß' }],
  ['capitals throughout', { message: 'WE DID IT. ALL NINE.' }],
];
for (const [name, over] of UNI) {
  t('round-trip: ' + name, () => {
    const g = gift(over), e = E.encodeGift(R, g); assert.equal(e.ok, true, e.errors && e.errors[0].message);
    const d = E.decodeGift(R, e.code); assert.equal(d.ok, true, d.reason + ' ' + d.detail);
    assert.deepEqual(d.gift, E.sanitizeGift(g).gift);
    return e.code.length + ' chars';
  });
}
t('codes are read forgivingly: lower case, O/I/L, spaces, hyphens, line breaks, text around them', () => {
  const c = E.encodeGift(R, DEMO).code, body = c.slice(4);
  const variants = [c.toLowerCase(), 'CN1-' + body.replace(/0/g, 'O').replace(/1/g, 'l'), 'CN1-' + body.match(/.{1,5}/g).join('-'), 'CN1-' + body.match(/.{1,60}/g).join('\n'),
    'Open this: ' + c + '\nLove, Kit', 'cn1- ' + body.match(/.{1,8}/g).join(' ')];
  for (const v of variants) assert.equal(E.decodeGift(R, v).ok, true, v.slice(0, 40));
  const wide = c.replace(/[0-9A-Z]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 0xfee0));
  assert.equal(E.decodeGift(R, wide).ok, true, 'full-width characters');
  assert.equal(E.decodeGift(R, 'CN1\u2013' + body.match(/.{1,5}/g).join('\u2013')).ok, true, 'dashes a phone autocorrected');
});
t('E5: email-quoted pastes (> and >> on every line) and invisible characters inside the code still read', () => {
  const c = E.encodeGift(R, DEMO).code, wrap = E.say(CONFIG.text.page.wrap, { from: 'Kit', title: DEMO.title }) + '\n\n' + c;
  const quote = (text, q, w) => text.split('\n').flatMap((l) => (l.match(new RegExp('.{1,' + w + '}', 'g')) || [''])).map((l) => q + l).join('\n');
  const variants = {
    'quoted at 56': 'On Tuesday, Kit wrote:\n' + quote(wrap, '> ', 56),
    'quoted twice at 40': 'Forwarded:\n' + quote(quote(wrap, '> ', 40), '> ', 76),
    'quoted, no space': quote(wrap, '>', 72),
    'invisible characters': c.replace(/(.{7})/g, (x, g, k) => g + ['­', '​', '‌', '‍', '⁠', '﻿'][(k / 7) % 6]),
    'wrapped at 40, grouped in fives, lower case, bold, emoji': '*' + c.toLowerCase().match(/.{1,5}/g).join(' ').match(/.{1,40}/g).join('\n') + '* \u{1F381}❤️',
  };
  for (const [name, v] of Object.entries(variants)) { const d = E.decodeGift(R, v); assert.equal(d.ok, true, name + ': ' + d.reason + ' ' + d.detail); assert.equal(d.gift.message, E.sanitizeGift(DEMO).gift.message, name); }
  assert.equal(E.decodeGift(R, E.say(CONFIG.text.page.wrapUrl, { from: 'Kit', title: DEMO.title, url: 'https://example.org/crossing-notes' }) + '\n\n' + c).ok, true, 'wrapUrl text');
  const cut = quote('CN1-' + c.slice(4, 300), '> ', 56);
  assert.equal(E.decodeGift(R, cut).reason, 'incomplete', 'a quoted code that is cut short is still named as cut');
  return Object.keys(variants).length + 2 + ' pastes';
});
const OLD = JSON.parse(fs.readFileSync(path.join(__dirname, 'old-codes.json'), 'utf8'));
t('backward compatible: ' + OLD.codes.length + ' frozen CN1- codes from engine 1.0.0 open with the same gift and grid, and re-encode byte for byte', () => {
  for (const o of OLD.codes) {
    for (const [how, text] of [['as sent', o.code], ['lower case', o.code.toLowerCase()], ['email-quoted', '> ' + o.code.match(/.{1,60}/g).join('\n> ')]]) {
      const d = E.decodeGift(R, text);
      assert.equal(d.ok, true, o.name + ' ' + how + ': ' + d.reason + ' ' + d.detail);
      assert.deepEqual(d.gift, o.gift, o.name + ' ' + how); assert.equal(d.rebuilt, false, o.name);
      assert.deepEqual([d.layout.cols, d.layout.rows, E.digest(d.layout)], [o.cols, o.rows, o.digest], o.name + ' ' + how);
    }
    const d = E.decodeGift(R, o.code), again = E.encodeGift(R, Object.assign({}, d.gift, { layout: d.layout }));
    assert.equal(again.ok && again.code, o.code, o.name + ': the encoder still writes the same CN1- code');
  }
  assert.equal(OLD.codes.find((o) => o.name === 'demo').code, G.demoGiftCode, 'the demo golden is the frozen 1.0.0 code');
  return OLD.codes.map((o) => o.name + ' ' + o.code.length).join(', ');
});
t('only plain letters and digits count as code symbols (no case-mapping tricks)', () => {
  const c = E.encodeGift(R, DEMO).code;
  const i = c.indexOf('S', 8), j = c.indexOf('T', 8);
  for (const [k, ch] of [[i, '\ufb06'], [j, '\u0131'], [8, '\u017f']].filter(([k]) => k > 0)) {
    const d = E.decodeGift(R, c.slice(0, k) + ch + c.slice(k + 1)); assert.equal(d.ok, false, 'U+' + ch.charCodeAt(0).toString(16));
  }
});
t('every single-character change and every neighbour swap is caught (typo), never silently decoded', () => {
  const c = E.encodeGift(R, DEMO).code, A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  let n = 0;
  for (let i = 4; i < c.length; i++) {
    const alt = A[(A.indexOf(c[i]) + 1 + (i % 31)) % 32];
    const d = E.decodeGift(R, c.slice(0, i) + alt + c.slice(i + 1)); assert.equal(d.ok, false, 'pos ' + i); assert.ok(['typo', 'incomplete', 'tooLong'].includes(d.reason), i + ' ' + d.reason); n++;
    if (i + 1 < c.length && c[i] !== c[i + 1]) { const s = E.decodeGift(R, c.slice(0, i) + c[i + 1] + c[i] + c.slice(i + 2)); assert.equal(s.ok, false, 'swap ' + i); n++; }
  }
  return n + ' corrupted codes refused';
});
t('decode reasons: empty, notCode, newer, incomplete, tooLong', () => {
  const c = E.encodeGift(R, DEMO).code;
  assert.equal(E.decodeGift(R, '').reason, 'empty'); assert.equal(E.decodeGift(R, null).reason, 'empty');
  assert.equal(E.decodeGift(R, 'hello there').reason, 'notCode');
  assert.equal(E.decodeGift(R, 'CN2-' + c.slice(4)).reason, 'newer');
  assert.equal(E.decodeGift(R, c.slice(0, c.length - 1)).reason, 'incomplete');
  assert.equal(E.decodeGift(R, c.slice(0, 7)).reason, 'incomplete');
  assert.equal(E.decodeGift(R, 'x'.repeat(12001)).reason, 'tooLong');
  assert.equal(E.decodeGift(R, 'CN1-ZZZ' + 'Z').reason === 'typo' || E.decodeGift(R, 'CN1-ZZZZ').reason === 'tooLong', true);
  const head = (L) => { const h = [(L >> 10) & 31, (L >> 5) & 31, L & 31]; h.push((h[0] + 3 * h[1] + 5 * h[2]) % 32); return 'CN1-' + h.map((v) => '0123456789ABCDEFGHJKMNPQRSTVWXYZ'[v]).join(''); };
  assert.equal(E.decodeGift(R, head(30000) + '0'.repeat(50)).reason, 'tooLong', 'hard cap on decoded size, checked before reading the body');
});
// Hostile codes: valid checksums around bad content, built with the unchecked packer.
const lay = E.encodeGift(R, DEMO).layout, sg = E.sanitizeGift(DEMO).gift;
const hostile = (g, l = lay) => E.decodeGift(R, E.encodeRaw(g, l));
t('hostile: script tags and bidi in a crafted code come out as inert text', () => {
  const d = hostile(Object.assign({}, sg, { message: '<img src=x onerror=alert(1)>\u202egnp.exe' }));
  assert.equal(d.ok, true); assert.ok(!/[<>\u202e]/.test(d.gift.message), d.gift.message);
});
t('hostile: links, over-long text, bad letters, too many entries are refused (invalid)', () => {
  assert.equal(hostile(Object.assign({}, sg, { message: 'free stuff at www.example.com' })).reason, 'invalid');
  assert.equal(hostile(Object.assign({}, sg, { message: 'x'.repeat(400) })).reason, 'invalid');
  assert.equal(hostile(Object.assign({}, sg, { entries: sg.entries.map((e, j) => (j ? e : { answer: 'KITE', clue: 'a kite' })) })).reason, 'invalid', 'giveaway clue');
  const raw = E.encodeRaw(sg, lay), body = raw.slice(8, -5);
  const bits = [...body].flatMap((ch) => { const v = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'.indexOf(ch); return [4, 3, 2, 1, 0].map((b) => (v >> b) & 1); });
  const pack = (b) => { const syms = []; for (let i = 0; i < b.length; i += 5) syms.push(b.slice(i, i + 5).reduce((v, x) => v * 2 + x, 0)); const L = syms.length, h = [(L >> 10) & 31, (L >> 5) & 31, L & 31]; h.push((h[0] + 3 * h[1] + 5 * h[2]) % 32);
    const all = h.concat(syms); let c = 0xb704ce; for (const v of all) for (let k = 4; k >= 0; k--) { const bit = ((v >> k) & 1) ^ ((c >> 23) & 1); c = (c << 1) & 0xffffff; if (bit) c ^= 0x864cfb; }
    return 'CN1-' + all.concat([20, 15, 10, 5, 0].map((s) => (c >> s) & 31)).map((v) => '0123456789ABCDEFGHJKMNPQRSTVWXYZ'[v]).join(''); };
  const n31 = bits.slice(); for (let k = 0; k < 5; k++) n31[9 + k] = 1;
  assert.equal(E.decodeGift(R, pack(n31)).reason, 'invalid', '31 entries');
  const letter = bits.slice(); for (let k = 0; k < 5; k++) letter[27 + 4 + k] = 1;
  assert.equal(E.decodeGift(R, pack(letter)).reason, 'invalid', 'letter value 31');
  const ver = bits.slice(); ver[0] = 1; ver[1] = 1; assert.equal(E.decodeGift(R, pack(ver)).reason, 'newer');
  assert.equal(E.decodeGift(R, pack(bits.concat([1, 0, 1, 0, 1]))).reason, 'invalid', 'trailing bits');
});
t('hostile: a layout that does not fit the words is rebuilt with cn:g1, never trusted', () => {
  const bad = JSON.parse(JSON.stringify(lay)); bad.placements[0].col = (bad.placements[0].col + 3) % 10;
  const d = hostile(sg, bad); assert.equal(d.ok, true); assert.equal(d.rebuilt, true);
  assert.deepEqual(E.validateLayout(d.layout, d.gift.entries, { maxCols: 15, maxRows: 15 }), []);
});
t('oversized: a gift whose code would pass the cap is refused at encode time by name', () => {
  const g = gift({ entries: Array.from({ length: 20 }, (_, j) => ({ answer: 'TREASURE' + 'ABCDEFGHIJKLMNOPQRST'[j], clue: '\u{1F600}'.repeat(90) })) });
  const e = E.encodeGift(R, g, { maxLane: 'large', maxLen: 15 });
  assert.equal(e.ok, false); assert.ok(['tooLong', 'budget'].includes(e.errors[0].code), e.errors[0].code);
});
const codeLens = {};
t('measured code lengths', () => {
  const minimal = { message: 'Thank you.', entries: ['CAT', 'ACT', 'TAC', 'CAB', 'BAT'].map((a) => ({ answer: a, clue: 'A clue' })) };
  const max = { title: 'T'.repeat(40), to: 'A'.repeat(30), from: 'B'.repeat(30), message: 'Every word here is a small thing from our year together and I hope you find them all. '.repeat(4).slice(0, 280).trim(),
    entries: ['TEAPOT', 'SCONE', 'HONEY', 'LEMON', 'SPOON', 'TOAST', 'STEAM', 'CRUMB', 'SAUCER', 'SUGAR', 'NAPKIN', 'TRAY', 'MUG', 'CREAM', 'JAM', 'KETTLE', 'CUP', 'TEA', 'PLATE', 'CAKE']
      .map((a, j) => ({ answer: a, clue: ('Something we shared on the long walk home ' + j + ' and laughed about for weeks afterwards').slice(0, 92) })) };
  for (const [name, g, o] of [['minimal (5 words, short clues)', minimal], ['demo (9 words)', DEMO], ['house-style (9 words, 37-char clues)', Object.assign({ message: 'Happy birthday. Every word here is ours.' }, { entries: CONFIG.puzzles[1].entries })], ['maximum text (20 words, 92-char clues, 280-char message)', max, { maxLane: 'large' }]]) {
    const e = E.encodeGift(R, g, o); assert.equal(e.ok, true, name + ': ' + (e.errors && e.errors[0].message)); codeLens[name] = e.code.length;
  }
  assert.ok(codeLens['minimal (5 words, short clues)'] > 64, 'even the smallest gift is longer than a route hash allows (64)');
  return Object.entries(codeLens).map(([k, v]) => k + ' ' + v).join('; ');
});

// ======================================================================== 11. weekly
suite('weekly house crossing: local dates, Mondays, DST');
const FIRST = CONFIG.rules.firstWeek, NP = CONFIG.puzzles.length;
t('week n starts on its Monday; before the first week it is week 1', () => {
  const f = R.daily.number(FIRST);
  assert.equal(E.weekly(R, NP, R.daily.fromNumber(f - 3), FIRST).week, 1, 'before firstWeek');
  for (let n = 1; n <= NP + 3; n++) {
    const mon = R.daily.fromNumber(f + 7 * (n - 1)), x = E.weekly(R, NP, mon, FIRST);
    assert.deepEqual([x.week, x.monday], [n, mon], 'week ' + n);
    assert.equal(E.weekly(R, NP, R.daily.fromNumber(f + 7 * (n - 1) - 1), FIRST).week, Math.max(1, n - 1), 'the Sunday before week ' + n);
  }
});
t('index is min(week - 1, count - 1): the list is never shuffled or repeated', () => {
  const f = R.daily.number(FIRST);
  for (let w = 0; w < 520; w++) { const x = E.weekly(R, NP, R.daily.fromNumber(f + 7 * w + 2), FIRST); assert.deepEqual([x.index, x.repeat], [Math.min(w, NP - 1), undefined], 'week ' + (w + 1)); }
});
t('every date of 2027: one posted week, moving on only on Mondays and never back (incl. Mar 14, Mar 28, Oct 31, Nov 7)', () => {
  let prev = null, n = 0;
  for (let d = R.daily.number('2027-01-01'); d <= R.daily.number('2027-12-31'); d++) {
    const key = R.daily.fromNumber(d), x = E.weekly(R, NP, key, FIRST), monday = ((d + 3) % 7 + 7) % 7 === 0;
    if (prev) { assert.equal(prev.week === x.week, !monday, key); assert.ok(x.week >= prev.week, key); }
    prev = x; n++;
  }
  for (const k of ['2027-03-14', '2027-03-28', '2027-10-31', '2027-11-07']) assert.equal(E.weekly(R, NP, k, FIRST).monday, R.daily.fromNumber(R.daily.number(k) - ((R.daily.number(k) + 3) % 7 + 7) % 7));
  return n + ' dates';
});
if (!QUICK) {
  t('local-time sweep in 6 time zones (child processes, TZ set): key and week from new Date() at 00:00-23:59 around DST', () => {
    const script = `require(${JSON.stringify(CORE)}); const E = require(${JSON.stringify(path.join(GAME, 'engine.js'))}); const R = PZ.rng; let bad = [], n = 0;
      for (let d = new Date(2027, 0, 1); d.getFullYear() === 2027; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
        const want = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        const ref = E.weekly(R, ${NP}, want, '${FIRST}').week;
        for (const h of [0, 1, 2, 3, 12, 23]) { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, 30), k = R.daily.key(t); n++;
          if (k !== want || E.weekly(R, ${NP}, k, '${FIRST}').week !== ref) bad.push(want + 'T' + h); } }
      console.log(JSON.stringify({ n, bad: bad.slice(0, 5) }));`;
    const out = [];
    for (const tz of ['UTC', 'America/New_York', 'Europe/London', 'Australia/Lord_Howe', 'Pacific/Chatham', 'Asia/Kolkata']) {
      const r = spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', timeout: 60000, env: Object.assign({}, process.env, { TZ: tz }) });
      const j = JSON.parse(r.stdout.trim().split('\n').pop()); assert.deepEqual(j.bad, [], tz); out.push(tz + ' ' + j.n);
    }
    return out.join(', ');
  });
}

// ======================================================================== 12. off-thread and selfTest
suite('off-thread builds, selfTest, page harness');
t('buildSteps yields progress and returns exactly what build() returns', () => {
  const list = ents(['WOAD', 'ANADEM', 'VINOUSLY', 'CRABBING', 'REHEM', 'ANANKES', 'INTUITS', 'PERICOPE', 'ZEBRA']);
  const it = E.buildSteps(R, list, {}); let steps = 0, s;
  while (!(s = it.next()).done) { steps++; assert.ok(s.value && typeof s.value.phase === 'string'); }
  assert.equal(JSON.stringify(s.value), JSON.stringify(E.build(R, list, {})));
  assert.equal(JSON.stringify(structuredClone(s.value)), JSON.stringify(s.value), 'result survives structured clone (Worker postMessage)');
  return steps + ' yields';
});
const offThreadTest = ta('PZ.rng.offThread runs the builder (main-thread fallback in node) and gives the same layout', async () => {
  const input = { entries: ents(HERBS), opts: { maxLane: 'zoom' } };
  const got = await PZ.rng.offThread(function* (inp) { return yield* Engine.buildSteps(PZ.rng, inp.entries, inp.opts); }, input, { scripts: ['pz-core', 'engine'], timeoutMs: 20000 });
  assert.equal(E.digest(got), E.digest(E.build(R, input.entries, input.opts)));
});
const after = offThreadTest.then(() => {
  t('selfTest: all checks pass, output identical on a second run, under 1 s', () => {
    const v = check(CONFIG).value, t0 = performance.now(), a = E.selfTest(v, PZ), ms = performance.now() - t0, b = E.selfTest(v, PZ);
    assert.deepEqual(a.filter((c) => !c.ok), []); assert.equal(JSON.stringify(a), JSON.stringify(b)); assert.ok(ms < 1000, ms + ' ms');
    assert.equal(a.length, 21, '21 checks (E7 added the no-leak check)'); assert.ok(a.some((c) => c.ref === 45 && /no leak/.test(c.name)));
    return a.length + '/' + a.length + ' checks, ' + ms.toFixed(0) + ' ms';
  });
  t('skill harness engine-test.mjs passes on a page assembled from the shipped bytes', () => {
    const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Crossing Notes</title></head><body>\n<script id="config">\n' + fs.readFileSync(path.join(GAME, 'content.js'), 'utf8') +
      '\n</script>\n<script id="pz-core">\n' + fs.readFileSync(CORE, 'utf8') + '\n</script>\n<script id="engine">\n' + fs.readFileSync(path.join(GAME, 'engine.js'), 'utf8') + '\n</script>\n</body></html>\n';
    const file = path.join(os.tmpdir(), 'crossing-notes-engine-test-' + process.pid + '.html');
    fs.writeFileSync(file, html);
    try {
      const r = spawnSync(process.execPath, [path.join(SKILL, 'engine-test.mjs'), file], { encoding: 'utf8', timeout: 120000 });
      assert.match(r.stdout, /VERDICT: PASS/, r.stdout.split('\n').filter((l) => /FAIL|WARN/.test(l)).join('\n') + r.stderr);
      return (r.stdout.match(/\[PASS\]/g) || []).length + ' PASS lines';
    } finally { fs.unlinkSync(file); }
  });
  t('Math.random was never called by the engine during these tests', () => { assert.equal(randomCalls, 0); });

  // ====================================================================== 13. Chromium, timings, sizes
  suite('Chromium goldens, timings and sizes');
  let chrome = null;
  if (!QUICK) {
    t('headless Chromium: every golden and the demo gift code byte-identical; selfTest passes; no Math.random', () => {
      let resolved = true;
      try { require.resolve('playwright'); } catch (e) { resolved = fs.existsSync('/opt/node22/lib/node_modules/playwright'); }
      if (!resolved) return 'SKIPPED: playwright not installed';
      const r = spawnSync(process.execPath, [path.join(__dirname, 'chromium.js')], { encoding: 'utf8', timeout: 300000 });
      chrome = JSON.parse(r.stdout.trim().split('\n').pop());
      assert.ok(!chrome.error, chrome.error);
      assert.equal(chrome.same, chrome.cases, 'mismatches: ' + chrome.bad.join(', '));
      assert.equal(chrome.giftCodeSame, true); assert.equal(chrome.selfTestOk, true, chrome.selfTestFails.join('; ')); assert.equal(chrome.mathRandomCalls, 0);
      return chrome.same + '/' + chrome.cases + ' in ' + chrome.ua.replace(/^.*(HeadlessChrome\/\S+).*$/, '$1');
    });
  }
  const timing = {};
  if (!QUICK) {
    t('builder timings in node (5 runs per list after a warm-up)', () => {
      const sets = {
        'house + demo + herbs (realistic)': CONFIG.puzzles.map((p) => [p.entries, { maxLane: 'phone' }]).concat([[DEMO.entries, {}], [ents(HERBS), {}]]),
        'goldens (random ENABLE lists, single box)': G.cases.filter((g) => !g.opts.house).map((g) => [ents(g.answers), g.opts, true]),
        'gap-1 timing lists (worst cases)': JSON.parse(fs.readFileSync(path.join(ROOT, 'research/synthesis/gap-1/timing-lists.json'), 'utf8')).lists.map((l) => [ents(l.answers), { maxCols: l.cols, maxRows: l.rows }, true]),
      };
      for (const [name, lists] of Object.entries(sets)) {
        const ms = [];
        for (const [e, o, one] of lists) { const run = () => (one ? E.layout(R, e, o) : E.build(R, e, o)); run(); for (let i = 0; i < 5; i++) { const t0 = performance.now(); run(); ms.push(performance.now() - t0); } }
        timing[name] = { n: ms.length, p50: +pct(ms, 0.5).toFixed(2), p95: +pct(ms, 0.95).toFixed(2), max: +Math.max(...ms).toFixed(2) };
      }
      return Object.entries(timing).map(([k, v]) => k + ': p50 ' + v.p50 + ' ms, p95 ' + v.p95 + ' ms, max ' + v.max + ' ms').join(' | ');
    });
  }
  const sizes = {};
  t('sizes: raw and gzip of engine.js + content.js (target 45 KiB raw)', () => {
    for (const f of ['engine.js', 'content.js']) { const b = fs.readFileSync(path.join(GAME, f)); sizes[f] = { raw: b.length, gzip: zlib.gzipSync(b, { level: 9 }).length }; }
    sizes.total = { raw: sizes['engine.js'].raw + sizes['content.js'].raw, gzip: sizes['engine.js'].gzip + sizes['content.js'].gzip };
    const kb = (n) => (n / 1024).toFixed(1) + ' KiB';
    return Object.entries(sizes).map(([k, v]) => k + ' ' + kb(v.raw) + ' raw / ' + kb(v.gzip) + ' gzip').join('; ') + (sizes.total.raw > 45 * 1024 ? ' (OVER the 45 KiB raw target)' : '');
  });

  // ====================================================================== 14. The page in Chromium (test/page.js)
  suite('Page in Chromium: Help row, offers, card Help value, bulb sentence');
  if (!QUICK) {
    let resolved = true;
    try { require.resolve('playwright'); } catch (e) { resolved = fs.existsSync('/opt/node22/lib/node_modules/playwright'); }
    if (!resolved || !fs.existsSync(path.join(GAME, 'page/index.html'))) t('page tests', () => 'SKIPPED: ' + (resolved ? 'no page/index.html' : 'playwright not installed'));
    else {
      const r = spawnSync(process.execPath, [path.join(__dirname, 'page.js')], { encoding: 'utf8', timeout: 400000 });
      let pr;
      try { pr = JSON.parse(r.stdout.trim().split('\n').pop()); } catch (e) { pr = { error: 'no result line from page.js: ' + String(r.stderr || r.stdout).slice(-400) }; }
      if (pr.error) t('page tests ran', () => { throw new Error(pr.error); });
      else for (const x of pr.results) t(x.name, () => { assert.ok(x.ok, x.note); return x.note || undefined; });
    }
  }

  // ====================================================================== summary
  console.log('\n== summary');
  let P = 0, F = 0;
  for (const s of suites) { P += s.pass; F += s.fail; console.log((s.fail ? 'FAIL ' : 'ok   ') + s.name + ': ' + s.pass + ' passed' + (s.fail ? ', ' + s.fail + ' failed (' + s.fails.join('; ') + ')' : '')); }
  console.log('\nhouse crossings (10x12 | 11x11):');
  for (const h of houseStats) console.log('  ' + h.id.padEnd(15) + h.entries + ' entries, ' + h.letters + ' letters | ' + ['10x12', '11x11'].map((g) => h[g].size + ' ' + h[g].band + ' ' + h[g].cpe + ' crossings/entry, run ' + h[g].run + ', ' + h[g].checked + '% checked').join(' | '));
  if (Object.keys(codeLens).length) console.log('gift code lengths: ' + Object.entries(codeLens).map(([k, v]) => k + ' = ' + v).join('; '));
  if (Object.keys(timing).length) console.log('node timings: ' + JSON.stringify(timing));
  if (chrome && chrome.timing) for (const r of ['1', '4']) console.log('chromium ' + r + 'x: ' + chrome.timing[r].map((x) => x.name + ' ' + x.median + 'ms').join('; '));
  console.log('sizes: ' + JSON.stringify(sizes));
  console.log('\n' + P + ' passed, ' + F + ' failed');
  process.exitCode = F ? 1 : 0;
});
