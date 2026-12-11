'use strict';
// Unit tests for core/src/words.js, the optional pz-words block (the clue bar and the letter keys of a word game).
// Run: node --test core/test/words.test.js   (node 22, no npm deps)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { ev, fakeDocument } = require('./fake-dom.js');

const SRC = (id) => fs.readFileSync(path.join(__dirname, '..', 'src', id + '.js'), 'utf8');
const WORDS = SRC('words');

function load(ids = ['input', 'words'], doc = fakeDocument()) {
  const calls = { random: 0, warn: [] };
  const SafeMath = Object.create(Math);
  SafeMath.random = () => { calls.random++; throw new Error('Math.random called'); };
  const ctx = { console: { warn: (...a) => calls.warn.push(a.join(' ')), error() {}, log() {} }, Math: SafeMath, document: doc, setTimeout, clearTimeout };
  vm.createContext(ctx);
  for (const id of ids) vm.runInContext(SRC(id), ctx, { filename: id + '.js' });
  return { ctx, PZ: ctx.PZ, W: ctx.PZ.words, doc, calls };
}

test('module shape: header, node-safe load, frozen API, loading twice keeps the first copy; no Math.random', () => {
  assert.match(WORDS.slice(0, 1500), /^\/\* PZ\.words:[\s\S]*\n \* API\n[\s\S]*ENGINE: games call this API; change CONFIG in the game, not this code/);
  const { W, ctx, calls } = load(['words'], undefined);
  assert.equal(W.version, '0.1.1');
  assert.deepEqual(Object.keys(W).sort(), ['TEXT', 'cluebar', 'keyboard', 'version']);
  assert.ok(Object.isFrozen(W) && Object.isFrozen(W.TEXT));
  vm.runInContext(WORDS, ctx);
  assert.equal(ctx.PZ.words, W);
  assert.match(calls.warn.join('\n'), /PZ\.words loaded twice/);
  assert.equal(calls.random, 0);
  assert.doesNotMatch(require('../build.js').stripComments(WORDS), /Math\.random|innerHTML|eval\(|new Function|fetch\(|localStorage|https?:\/\/(?!www\.w3\.org\/2000\/svg)/);
});

test('keyboard: three rows, letters and Delete, named keys; a press keeps focus on the board; keycap travel from pointer events', () => {
  const { W, doc } = load();
  const host = doc.createElement('div'); doc.body.append(host);
  const got = [];
  const kb = W.keyboard(host, { onKey: (k) => got.push(k), onDelete: () => got.push('DEL') });
  assert.equal(kb.el.getAttribute('role'), 'group');
  assert.equal(kb.el.getAttribute('aria-label'), 'Letters');
  const rows = kb.el.children;
  assert.equal(rows.length, 3);
  assert.deepEqual(rows.map((r) => r.children.length), [10, 9, 8]);
  const keys = kb.el.querySelectorAll('.pz-key');
  assert.equal(keys[0].textContent, 'Q');
  assert.equal(keys[0].getAttribute('aria-label'), 'Q');
  assert.equal(keys[0].getAttribute('type'), 'button');
  const del = keys[keys.length - 1];
  assert.equal(del.getAttribute('aria-label'), 'Delete');
  assert.ok(del.classList.contains('is-wide'));
  assert.ok(del.querySelector('svg'), 'an icon, not a glyph');
  const board = doc.createElement('div'); board.setAttribute('tabindex', '0'); doc.body.append(board); board.focus();
  const down = ev('pointerdown', { isPrimary: true, pointerType: 'touch', button: 0 });
  down.target = keys[0];
  keys[0].dispatchEvent(down);
  assert.ok(down.defaultPrevented, 'pointerdown is cancelled so the board keeps focus');
  assert.ok(keys[0].classList.contains('is-down'), 'keycap travel (PZ.input.press)');
  const up = ev('pointerup'); up.target = keys[0]; keys[0].dispatchEvent(up);
  assert.ok(!keys[0].classList.contains('is-down'));
  keys[0].click(); del.click();
  assert.deepEqual(got, ['q', 'DEL']);
  assert.equal(doc.activeElement, board);
  assert.ok(doc.head.querySelector('style[data-pz-css="words"]'), 'the kit styles itself once');
  kb.hide(); assert.ok(kb.el.classList.contains('pz-words-off'));
  kb.hide(false); assert.ok(!kb.el.classList.contains('pz-words-off'));
  kb.destroy(); assert.equal(kb.el.parentNode, null);
});

test('keyboard: custom rows and text; errors name the call', () => {
  const { W, doc } = load();
  const host = doc.createElement('div');
  const kb = W.keyboard(host, { onKey() {}, rows: ['abc', '⌫'], text: { del: 'Back' } });
  assert.deepEqual(kb.el.children.map((r) => r.children.length), [3, 1]);
  assert.equal(kb.el.querySelector('.is-wide').getAttribute('aria-label'), 'Back');
  assert.throws(() => W.keyboard(host, {}), (e) => e.name === 'TypeError' && /PZ\.words\.keyboard: onKey/.test(e.message));
  assert.throws(() => W.keyboard(null, { onKey() {} }), (e) => /host must be an element/.test(e.message));
  const bare = load(['words']);
  assert.throws(() => bare.W.keyboard(bare.doc.body, { onKey() {} }), (e) => /needs PZ\.input/.test(e.message));
});

test('cluebar: previous, clue (turns direction), next; set() writes number and clue as text', () => {
  const { W, doc } = load();
  const host = doc.createElement('div');
  const got = [];
  const cb = W.cluebar(host, { onPrev: () => got.push('prev'), onNext: () => got.push('next'), onTurn: () => got.push('turn') });
  const [prev, t, next] = cb.el.children;
  assert.equal(prev.getAttribute('aria-label'), 'Previous clue');
  assert.equal(next.getAttribute('aria-label'), 'Next clue');
  cb.set('4 Across', '<b>Lamp</b> oil');
  assert.equal(t.querySelector('b').textContent, '4 Across');
  assert.ok(t.textContent.includes('<b>Lamp</b> oil'), 'text, never markup');
  assert.ok(t.textContent.endsWith('(switch direction)'), 'the turn is spoken');
  prev.click(); t.click(); next.click();
  assert.deepEqual(got, ['prev', 'turn', 'next']);
  cb.destroy(); assert.equal(cb.el.parentNode, null);
});

test('keyboard down (0.2.1): a key types on pointerdown, its click is not a second letter, a keyboard click still types', () => {
  const { W, doc } = load();
  const host = doc.createElement('div'); doc.body.append(host);
  const got = [];
  const kb = W.keyboard(host, { onKey: (k) => got.push(k), onDelete: () => got.push('DEL'), down: true });
  const [q] = kb.el.querySelectorAll('.pz-key');
  const press = (button) => { const e = ev('pointerdown', { isPrimary: true, pointerType: 'touch', button }); e.target = q; q.dispatchEvent(e); };
  press(0);
  assert.deepEqual(got, ['q'], 'typed on press');
  const tap = ev('click', { detail: 1 }); tap.target = q; q.dispatchEvent(tap);
  assert.deepEqual(got, ['q'], "the press's own click types nothing");
  press(2); assert.deepEqual(got, ['q'], 'a secondary button types nothing');
  q.click(); assert.deepEqual(got, ['q', 'q'], 'Enter or Space on a focused key (click with detail 0) types');
  const plain = W.keyboard(host, { onKey: (k) => got.push('plain-' + k) });
  const p = plain.el.querySelectorAll('.pz-key')[0], e = ev('pointerdown', { isPrimary: true, pointerType: 'touch', button: 0 }); e.target = p; p.dispatchEvent(e);
  assert.equal(got.length, 2, 'without down, a press waits for the click (0.2.0 behaviour)');
});

test('cluebar live (0.2.1): the clue a task ends on is announced once; repeats and a hidden bar say nothing', async () => {
  const { W, PZ, doc } = load();
  const said = [];
  PZ.input = { ...PZ.input, announce: (t) => said.push(t) };
  const host = doc.createElement('div');
  const cb = W.cluebar(host, { live: true });
  let shown = true;
  cb.el.getClientRects = () => (shown ? [{}] : []);
  cb.set('1 Across', 'Lamp oil'); cb.set('2 Across', 'Wick');
  await Promise.resolve(); await Promise.resolve();
  assert.deepEqual(said, ['2 Across: Wick'], 'only the clue the task ended on');
  cb.set('2 Across', 'Wick'); await Promise.resolve();
  assert.deepEqual(said, ['2 Across: Wick'], 'the same clue is not repeated');
  shown = false; cb.set('3 Down', 'Moth'); await Promise.resolve();
  assert.equal(said.length, 1, 'a hidden bar (the poster, the solved page) says nothing');
  shown = true; cb.set('3 Down', 'Moth'); await Promise.resolve();
  assert.deepEqual(said, ['2 Across: Wick', '3 Down: Moth'], 'shown again: the clue is read');
  const quiet = W.cluebar(host, {}); quiet.set('4 Down', 'Oil'); await Promise.resolve();
  assert.equal(said.length, 2, 'without live, nothing is announced');
});

test('CSS: keys at least 44 px tall (48 by default), at least 24 px wide with 4 px gaps (WCAG 2.5.8), hidden with a fine pointer; mark-coloured current word; forced colours', () => {
  const css = WORDS.match(/const CSS = ([\s\S]*?);\n/)[1];
  assert.match(css, /\.pz-key\{[^}]*height:48px/);
  assert.match(css, /data-pz-density=min\] \.pz-key\{height:44px\}/);
  assert.match(css, /min-width:24px/);
  assert.match(css, /\.pz-keys>div\{display:flex;gap:4px/);
  assert.match(css, /\(hover:hover\) and \(pointer:fine\)\{\.pz-keys\{display:none\}/);
  assert.match(css, /\.pz-cell\.is-word\{background:\$mark\}/, 'the current word wears the theme mark (no olive in dark)');
  assert.match(css, /forced-colors:active/);
});
