'use strict';
// Unit tests for core/src/input.js. Run: node --test core/test/input.test.js   (node 22, no npm deps)
// Covers API.md §5.2 "input › node": the keyIntent table (incl. readout keys moving to Alt when they clash with values),
// moveCursor edges and paging, cellLabel for every coords / style / state, lineSummary, cellsOnLine as an exhaustive
// property (adjacent steps, ends included, 8- and 4-connected), extendPath backtracking, helpText; plus the static checks
// of API.md §4, node-safe loading in a bare vm (Math.random tripwire), the announcer against a stub document, the
// pointer() binder against an EventTarget stub (tap, slop, drag with gap-fill, long-press, right-click, cancel) and
// sandbox failure modes: storage throwing SecurityError, missing setPointerCapture / getCoalescedEvents, no document.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const FILE = path.join(__dirname, '..', 'src', 'input.js');
const SRC = fs.readFileSync(FILE, 'utf8');
require(FILE); // main-realm copy (so node:test mock timers apply)
const I = globalThis.PZ.input;
const K = (key, m = {}) => Object.assign({ key, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false }, m);

// Fresh vm context with only the given globals (plus console). Math.random is a tripwire.
function load(globals = {}) {
  const calls = { random: 0, warn: [], error: [] };
  const SafeMath = Object.create(Math);
  SafeMath.random = () => { calls.random++; throw new Error('Math.random called'); };
  const ctx = { console: { warn: (...a) => calls.warn.push(a.map(String).join(' ')), error: (...a) => calls.error.push(a.map(String).join(' ')), log() {} }, Math: SafeMath };
  Object.defineProperties(ctx, Object.getOwnPropertyDescriptors(globals)); // keeps throwing getters unevaluated
  vm.createContext(ctx);
  vm.runInContext(SRC, ctx, { filename: 'input.js' });
  return { ctx, PZ: ctx.PZ, calls };
}

test('static checks (API.md §4): header, ENGINE line, IIFE shape, forbidden APIs, no storage', () => {
  const header = SRC.slice(0, SRC.indexOf('*/'));
  assert.match(header, /PZ\.input/);
  assert.match(header, /\n \* API\n/);
  assert.ok(header.includes('ENGINE: games call this API; change CONFIG in the game, not this code'));
  assert.match(SRC, /^\/\*[\s\S]*?\*\/\n\(function \(PZ\) \{\n  'use strict';\n  if \(PZ\.input\)/);
  assert.match(SRC.trimEnd(), /\}\)\(globalThis\.PZ = globalThis\.PZ \|\| \{\}\);$/);
  const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
  for (const bad of ['alert(', 'confirm(', 'prompt(', 'window.open', 'Math.random', '.innerHTML', 'outerHTML =', 'insertAdjacentHTML',
    'document.write', 'eval(', 'new Function', 'fetch(', 'XMLHttpRequest', 'WebSocket', 'light-dark(', 'localStorage', 'sessionStorage']) {
    assert.ok(!code.includes(bad), 'forbidden: ' + bad);
  }
  assert.doesNotMatch(code, /https?:\/\//);
  assert.doesNotMatch(code, /^\s*(import|export)\s/m);
});

test('loads node-safe in a bare vm: no window/document/navigator, no Math.random; frozen API; second copy ignored', () => {
  const { PZ, calls, ctx } = load();
  assert.equal(PZ.input.version, '0.3.1');
  assert.ok(Object.isFrozen(PZ.input) && Object.isFrozen(PZ.input.TEXT) && Object.isFrozen(PZ.input.DEFAULT_KEYS) && Object.isFrozen(PZ.input.TEXT.help));
  for (const n of ['grid', 'pointer', 'press', 'style', 'announce', 'echo', 'keyIntent', 'moveCursor', 'coordText', 'cellLabel', 'lineSummary', 'cellsOnLine', 'extendPath', 'helpText']) {
    assert.equal(typeof PZ.input[n], 'function', n);
  }
  assert.equal(PZ.input.mirror, undefined, 'mirror() went in 0.2.1: no page used it');
  // the pure helpers run in the bare context too
  assert.equal(PZ.input.cellLabel({ text: '5', given: true }, 2, 1), '5, given, row 3, column 2');
  PZ.input.announce('nothing to write to'); // no document: a silent no-op
  const first = PZ.input;
  vm.runInContext(SRC, ctx);
  assert.equal(ctx.PZ.input, first);
  assert.equal(calls.warn.length, 1);
  assert.match(calls.warn[0], /loaded twice/);
  assert.equal(calls.random, 0);
  assert.deepEqual(calls.error, []);
});

test('sandbox: storage throwing SecurityError and missing DOM APIs never reach input', () => {
  const throwing = { get() { throw Object.assign(new Error('The operation is insecure.'), { name: 'SecurityError' }); } };
  const { PZ, calls } = load(Object.defineProperties({}, { localStorage: throwing, sessionStorage: throwing, indexedDB: throwing }));
  const I2 = PZ.input;
  assert.deepEqual(JSON.parse(JSON.stringify(I2.keyIntent(K('ArrowUp'), {}))), { type: 'move', to: 'up', paint: false });
  assert.equal(I2.lineSummary([{ text: '1' }, {}]), '1, blank. 1 blank.');
  I2.announce('hi'); I2.echo('hi');
  assert.throws(() => I2.grid({ ownerDocument: {} }, { rows: 2, cols: 2, label: 'x' }), (e) => e instanceof TypeError || e.name === 'TypeError');
  assert.deepEqual(calls.error, []);
});

test('keyIntent: arrows, Home/End, Ctrl+Home/End, PgUp/PgDn; modifiers that belong to the OS or browser pass through', () => {
  const o = { values: ['1', '2', '3', '4'] };
  assert.deepEqual(I.keyIntent(K('ArrowRight'), o), { type: 'move', to: 'right', paint: false });
  assert.deepEqual(I.keyIntent(K('ArrowUp', { shiftKey: true }), o), { type: 'move', to: 'up', paint: true });
  assert.deepEqual(I.keyIntent(K('ArrowDown'), o), { type: 'move', to: 'down', paint: false });
  assert.deepEqual(I.keyIntent(K('ArrowLeft'), o), { type: 'move', to: 'left', paint: false });
  assert.equal(I.keyIntent(K('ArrowLeft', { ctrlKey: true }), o), null, 'Ctrl+Arrow: macOS desktops');
  assert.equal(I.keyIntent(K('ArrowLeft', { altKey: true }), o), null, 'Alt+Arrow: browser history');
  assert.deepEqual(I.keyIntent(K('Home'), o), { type: 'move', to: 'home', paint: false });
  assert.deepEqual(I.keyIntent(K('End'), o), { type: 'move', to: 'end', paint: false });
  assert.deepEqual(I.keyIntent(K('Home', { ctrlKey: true }), o), { type: 'move', to: 'first', paint: false });
  assert.deepEqual(I.keyIntent(K('End', { metaKey: true }), o), { type: 'move', to: 'last', paint: false });
  assert.equal(I.keyIntent(K('PageUp'), o), null, 'PageUp/PageDown were cut in 0.2: the key goes to the browser');
  assert.equal(I.keyIntent(K('PageDown', { ctrlKey: true }), o), null, 'Ctrl+PageDown switches tabs');
  assert.equal(I.keyIntent(K('Tab'), o), null);
  assert.equal(I.keyIntent(K('Escape'), o), null, 'Escape is the grid\'s, only while a stroke is active');
  assert.equal(I.keyIntent(K('F5'), o), null);
  assert.equal(I.keyIntent(K('a', { isComposing: true }), { values: ['a'] }), null, 'IME composition');
  assert.equal(I.keyIntent({}, o), null, 'no key at all');
});

test('keyIntent: Enter/Space, Shift for secondary, values, Backspace/Delete, undo/redo', () => {
  const o = { values: ['1', '2', '3', '4'] };
  assert.deepEqual(I.keyIntent(K('Enter'), o), { type: 'act', name: 'primary' });
  assert.deepEqual(I.keyIntent(K(' '), o), { type: 'act', name: 'primary' });
  assert.deepEqual(I.keyIntent(K('Enter', { shiftKey: true }), o), { type: 'act', name: 'secondary' });
  assert.deepEqual(I.keyIntent(K(' ', { shiftKey: true }), o), { type: 'act', name: 'secondary' });
  assert.equal(I.keyIntent(K('Enter', { altKey: true }), o), null);
  assert.deepEqual(I.keyIntent(K('Backspace'), o), { type: 'act', name: 'clear' });
  assert.deepEqual(I.keyIntent(K('Delete'), o), { type: 'act', name: 'clear' });
  assert.deepEqual(I.keyIntent(K('3'), o), { type: 'act', name: 'value', value: '3' });
  assert.equal(I.keyIntent(K('9'), o), null, 'outside the value set');
  assert.deepEqual(I.keyIntent(K('3'), { values: [1, 2, 3] }), { type: 'act', name: 'value', value: '3' }, 'numbers are compared as strings');
  assert.deepEqual(I.keyIntent(K('b'), { values: ['A', 'B'] }), { type: 'act', name: 'value', value: 'B' }, 'letters match either case');
  assert.deepEqual(I.keyIntent(K('B', { shiftKey: true }), { values: ['a', 'b'] }), { type: 'act', name: 'value', value: 'b' });
  assert.deepEqual(I.keyIntent(K('z', { ctrlKey: true }), o), { type: 'command', name: 'undo' });
  assert.deepEqual(I.keyIntent(K('z', { metaKey: true }), o), { type: 'command', name: 'undo' });
  assert.deepEqual(I.keyIntent(K('Z', { ctrlKey: true, shiftKey: true }), o), { type: 'command', name: 'redo' });
  assert.deepEqual(I.keyIntent(K('Z', { metaKey: true, shiftKey: true }), o), { type: 'command', name: 'redo' });
  assert.deepEqual(I.keyIntent(K('y', { ctrlKey: true }), o), { type: 'command', name: 'redo' });
  assert.equal(I.keyIntent(K('c', { ctrlKey: true }), o), null, 'Ctrl+C is the browser\'s copy');
  assert.equal(I.keyIntent(K('3', { ctrlKey: true }), o), null);
  assert.equal(I.keyIntent(K('z', { ctrlKey: true, altKey: true }), o), null);
});

test('keyIntent: readout keys, Shift+N, remapping, removal, and the automatic move to Alt on a clash with values', () => {
  const o = { values: ['1', '2', '3', '4'] };
  assert.deepEqual(I.keyIntent(K('r'), o), { type: 'read', what: 'row' });
  assert.deepEqual(I.keyIntent(K('R', { shiftKey: true }), o), { type: 'read', what: 'row' });
  assert.deepEqual(I.keyIntent(K('c'), o), { type: 'read', what: 'col' });
  assert.deepEqual(I.keyIntent(K('g'), o), { type: 'read', what: 'region' });
  assert.deepEqual(I.keyIntent(K('s'), o), { type: 'read', what: 'status' });
  assert.deepEqual(I.keyIntent(K('n'), o), { type: 'read', what: 'next' });
  assert.deepEqual(I.keyIntent(K('N', { shiftKey: true }), o), { type: 'read', what: 'prev' });
  assert.deepEqual(I.keyIntent(K('?', { shiftKey: true }), o), { type: 'read', what: 'help' });
  assert.equal(I.keyIntent(K('r', { altKey: true, code: 'KeyR' }), o), null, 'no clash: Alt+R is not a readout');
  assert.equal(I.keyIntent(K('x'), o), null);
  assert.equal(I.keyIntent(K('g'), { keys: { readRegion: null } }), null, 'removed');
  assert.deepEqual(I.keyIntent(K('w'), { keys: { readRow: 'w' } }), { type: 'read', what: 'row' }, 'remapped');
  assert.equal(I.keyIntent(K('r'), { keys: { readRow: 'w' } }), null);
  // a word game: every letter is a value, so the letter readouts move to Alt+letter
  const w = { values: 'abcdefghijklmnopqrstuvwxyz'.split('') };
  assert.deepEqual(I.keyIntent(K('r'), w), { type: 'act', name: 'value', value: 'r' });
  assert.deepEqual(I.keyIntent(K('r', { altKey: true, code: 'KeyR' }), w), { type: 'read', what: 'row' });
  assert.deepEqual(I.keyIntent(K('®', { altKey: true, code: 'KeyR' }), w), { type: 'read', what: 'row' }, 'macOS Option+R types ®');
  assert.deepEqual(I.keyIntent(K('N', { altKey: true, shiftKey: true, code: 'KeyN' }), w), { type: 'read', what: 'prev' });
  assert.deepEqual(I.keyIntent(K('?', { shiftKey: true }), w), { type: 'read', what: 'help' }, '? is not a letter: no clash');
  assert.equal(I.keyIntent(K('a', { altKey: true, code: 'KeyA' }), w), null, 'Alt+value is not a value');
  // digits as readout keys collide with a digit game
  const d = { values: ['1', '2'], keys: { readRow: '1' } };
  assert.deepEqual(I.keyIntent(K('1'), d), { type: 'act', name: 'value', value: '1' });
  assert.deepEqual(I.keyIntent(K('¡', { altKey: true, code: 'Digit1' }), d), { type: 'read', what: 'row' });
});

test('moveCursor: one step, stops at every edge, never wraps, jumps', () => {
  const d = { rows: 6, cols: 5 };
  assert.deepEqual(I.moveCursor({ r: 2, c: 2 }, 'down', d), { r: 3, c: 2, edge: false });
  assert.deepEqual(I.moveCursor({ r: 0, c: 4 }, 'right', d), { r: 0, c: 4, edge: true });
  assert.deepEqual(I.moveCursor({ r: 1, c: 0 }, 'left', d), { r: 1, c: 0, edge: true }, 'no wrap to the row above');
  assert.deepEqual(I.moveCursor({ r: 0, c: 3 }, 'up', d), { r: 0, c: 3, edge: true });
  assert.deepEqual(I.moveCursor({ r: 5, c: 3 }, 'down', d), { r: 5, c: 3, edge: true });
  assert.deepEqual(I.moveCursor({ r: 3, c: 3 }, 'home', d), { r: 3, c: 0, edge: false });
  assert.deepEqual(I.moveCursor({ r: 3, c: 0 }, 'home', d), { r: 3, c: 0, edge: true });
  assert.deepEqual(I.moveCursor({ r: 3, c: 1 }, 'end', d), { r: 3, c: 4, edge: false });
  assert.deepEqual(I.moveCursor({ r: 3, c: 3 }, 'first', d), { r: 0, c: 0, edge: false });
  assert.deepEqual(I.moveCursor({ r: 3, c: 3 }, 'last', d), { r: 5, c: 4, edge: false });
  assert.throws(() => I.moveCursor({ r: 1, c: 1 }, 'pageDown', d), RangeError, 'cut in 0.2');
  assert.deepEqual(I.moveCursor({ r: 0, c: 0 }, 'right', { rows: 1, cols: 1 }), { r: 0, c: 0, edge: true }, '1x1 board');
  assert.throws(() => I.moveCursor({ r: 0, c: 0 }, 'sideways', d), RangeError);
});

test('coordText and cellLabel: every coords option, every state word, TEXT overrides', () => {
  assert.equal(I.coordText(2, 4), 'row 3, column 5');
  assert.equal(I.coordText(2, 4, 'a1'), 'row 3, column 5', "the 'a1' style was cut in 0.2; an old style argument is ignored");
  assert.equal(I.coordText(2, 4, { row: 'ligne', column: 'colonne' }), 'ligne 3, colonne 5');
  assert.equal(I.cellLabel({ text: '5', given: true }, 2, 1), '5, given, row 3, column 2');
  assert.equal(I.cellLabel({ text: '5', given: true }, 2, 1, { coords: 'before' }), 'row 3, column 2, 5, given');
  assert.equal(I.cellLabel({ text: '5', bad: true }, 0, 0, { coords: 'none' }), '5, wrong');
  assert.equal(I.cellLabel({}, 0, 0), 'blank, row 1, column 1');
  assert.equal(I.cellLabel(null, 0, 0, { coords: 'none' }), 'blank');
  assert.equal(I.cellLabel({ filled: true }, 0, 0, { coords: 'none' }), 'filled');
  assert.equal(I.cellLabel({ marked: true }, 0, 0, { coords: 'none' }), 'marked');
  assert.equal(I.cellLabel({ text: 0 }, 0, 0, { coords: 'none' }), '0', 'a 0 value is not blank');
  assert.equal(I.cellLabel({ text: '', spoken: 'black square', filled: true }, 0, 0, { coords: 'none' }), 'black square', 'spoken wins');
  assert.equal(I.cellLabel({ text: 'A', given: true, bad: true }, 1, 1), 'A, given, wrong, row 2, column 2');
  const fr = { blank: 'vide', given: 'donné', row: 'ligne', column: 'colonne' };
  assert.equal(I.cellLabel({ given: true, text: '2' }, 0, 1, { text: fr }), '2, donné, ligne 1, colonne 2');
  assert.equal(I.cellLabel({}, 0, 1, { text: fr, coords: 'none' }), 'vide');
});

test('lineSummary: runs of words counted, numbers never merged, blanks counted, short wins', () => {
  assert.equal(I.lineSummary([{ text: '5' }, {}, { text: '7' }, {}, { text: '2' }], { name: 'Row 3' }), 'Row 3: 5, blank, 7, blank, 2. 2 blanks.');
  assert.equal(I.lineSummary([{ text: '5' }, {}, {}, { text: '7' }, { text: '7' }, {}], { name: 'Row 3' }), 'Row 3: 5, 2 blank, 7, 7, blank. 3 blanks.');
  assert.equal(I.lineSummary([{ filled: true }, { filled: true }, { filled: true }, {}, { marked: true }]), '3 filled, blank, marked. 1 blank.');
  assert.equal(I.lineSummary([{ text: '1' }, { text: '2' }], { name: 'Column 1' }), 'Column 1: 1, 2. No blanks.');
  assert.equal(I.lineSummary([{ text: 'x', short: 'X' }, { short: 'dot', empty: true }]), 'X, dot. 1 blank.', 'short and empty from the view');
  assert.equal(I.lineSummary([null, undefined]), '2 blank. 2 blanks.');
  assert.equal(I.lineSummary([{}], { text: { blank: 'vide', blanks: (n) => n + ' vide' } }), 'vide. 1 vide.');
});

const adjacent = (p, q, four) => { const dr = Math.abs(p.r - q.r), dc = Math.abs(p.c - q.c); return four ? dr + dc === 1 : Math.max(dr, dc) === 1; };
test('cellsOnLine property (exhaustive over a 7x7 box): ends included, every step adjacent, length minimal', () => {
  let lines = 0;
  for (const four of [false, true]) {
    for (let r0 = 0; r0 < 7; r0++) for (let c0 = 0; c0 < 7; c0++) for (let r1 = 0; r1 < 7; r1++) for (let c1 = 0; c1 < 7; c1++) {
      const L = I.cellsOnLine(r0, c0, r1, c1, four);
      lines++;
      assert.deepEqual(L[0], { r: r0, c: c0 });
      assert.deepEqual(L[L.length - 1], { r: r1, c: c1 });
      for (let i = 1; i < L.length; i++) assert.ok(adjacent(L[i - 1], L[i], four), JSON.stringify([r0, c0, r1, c1, four, L]));
      const dr = Math.abs(r1 - r0), dc = Math.abs(c1 - c0);
      assert.equal(L.length, (four ? dr + dc : Math.max(dr, dc)) + 1);
    }
  }
  assert.equal(lines, 2 * 7 ** 4);
  assert.deepEqual(I.cellsOnLine(0, 0, 0, 0), [{ r: 0, c: 0 }]);
  assert.deepEqual(I.cellsOnLine(0, 0, 3, 5), [{ r: 0, c: 0 }, { r: 1, c: 1 }, { r: 1, c: 2 }, { r: 2, c: 3 }, { r: 2, c: 4 }, { r: 3, c: 5 }]);
  assert.deepEqual(I.cellsOnLine(5, 5, 5, 2), [{ r: 5, c: 5 }, { r: 5, c: 4 }, { r: 5, c: 3 }, { r: 5, c: 2 }]);
  assert.throws(() => I.cellsOnLine(0, 0, 1.5, 2), TypeError, 'a float would never reach its end');
});

test('extendPath: extends, backtracks, ignores jumps, self-crossings and repeats (same array back)', () => {
  let p = I.extendPath([], { r: 0, c: 0 });
  assert.deepEqual(p, [{ r: 0, c: 0 }]);
  p = I.extendPath(p, { r: 0, c: 1 }); p = I.extendPath(p, { r: 1, c: 1 }); p = I.extendPath(p, { r: 1, c: 0 });
  assert.equal(p.length, 4);
  assert.equal(I.extendPath(p, { r: 1, c: 0 }), p, 'same cell');
  assert.equal(I.extendPath(p, { r: 0, c: 0 }), p, 'self-crossing');
  assert.equal(I.extendPath(p, { r: 3, c: 0 }), p, 'jump');
  assert.equal(I.extendPath(p, { r: 2, c: 1 }), p, 'diagonal under 4-connectivity');
  const back = I.extendPath(p, { r: 1, c: 1 });
  assert.deepEqual(back, p.slice(0, 3), 'stepping back pops');
  assert.equal(p.length, 4, 'input untouched');
  assert.equal(I.extendPath(p, { r: 1, c: 1 }, { backtrack: false }), p, 'no backtrack: a visited cell is ignored');
  assert.deepEqual(I.extendPath(p, { r: 2, c: 1 }, { four: false }).length, 5, '8-connected allows a diagonal');
  const cell = { r: 2, c: 0, extra: 1 };
  assert.deepEqual(I.extendPath(p, cell).pop(), { r: 2, c: 0 }, 'stores plain {r, c}');
});

test('helpText: lines follow the options; removed keys and missing commands are left out; clashes say Alt+', () => {
  const all = I.helpText({ values: ['1', '2', '3', '4', '5', '6', '7', '8', '9'], drag: 'paint', commands: { undo() {}, status() {}, region() {} } });
  assert.match(all[0], /^Arrow keys move one cell and stop at the edge/);
  assert.ok(all.some((l) => /Type 1 to 9/.test(l)));
  assert.ok(all.some((l) => /Shift and press the arrow keys, to paint/.test(l)));
  assert.ok(all.some((l) => /Control\+Z undoes/.test(l)));
  const keys = all[all.length - 1];
  assert.equal(keys, 'On the board: R reads the row, C reads the column, G reads the region, S reads the status, N goes to the next empty cell (Shift+N the previous one), ? reads this help.');
  const bare = I.helpText({ tap: 'select', keys: { readRow: null, nextEmpty: null }, rightClick: false, longPress: false });
  assert.ok(!bare.some((l) => /acts on the cell|marks it|Type|undoes|reads the row|region|status/.test(l)), bare.join(' | '));
  assert.ok(bare[bare.length - 1].includes('C reads the column'));
  assert.ok(I.helpText({ values: ['1', '2'] }).some((l) => l.startsWith('Type 1, 2 to fill')));
  assert.ok(I.helpText({ drag: 'path' }).some((l) => /draw a path/.test(l)));
  const word = I.helpText({ values: 'abcdefghijklmnopqrstuvwxyz'.split('') });
  assert.match(word[word.length - 1], /Alt\+R reads the row, Alt\+C reads the column, Alt\+N goes to the next empty cell \(Shift\+Alt\+N the previous one\), \? reads this help\./);
  assert.ok(I.helpText({ text: { help: { move: 'Flèches.' } } })[0] === 'Flèches.', 'help text overrides');
});

// ---- a stub document, enough for the announcer and the injected CSS
function stubDoc() {
  const nodes = [];
  const mk = (tag) => {
    const n = { tag, attrs: {}, className: '', textContent: '', parent: null,
      setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; },
      append(...kids) { for (const k of kids) { k.parent = this; nodes.push(k); } }, remove() { nodes.splice(nodes.indexOf(this), 1); } };
    return n;
  };
  const doc = { head: mk('head'), body: mk('body'), createElement: mk, nodes,
    querySelector(sel) {
      const m = /^(\w+)?\[([\w-]+)="([^"]*)"\]$/.exec(sel);
      return nodes.find((n) => (!m[1] || n.tag === m[1]) && n.attrs[m[2]] === m[3]) || null;
    } };
  return doc;
}

test('announce: creates both regions on demand (and the CSS), NBSP repeat, assertive, polite clears after 5 s', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const doc = stubDoc();
  globalThis.document = doc;
  try {
    I.announce('Hello');
    const pol = doc.querySelector('[data-pz-live="polite"]');
    assert.deepEqual([pol.attrs['aria-live'], pol.attrs['aria-atomic'], pol.className, pol.parent, pol.textContent], ['polite', 'true', 'pz-sr', doc.body, 'Hello']);
    const style = doc.querySelector('style[data-pz-css="input"]');
    assert.ok(style && style.textContent.startsWith('@layer pz{'), 'CSS injected once, inside @layer pz');
    assert.equal((style.textContent.match(/var\(--pz-[a-z0-9-]+\)/g) || []).length, 0, 'every var(--pz-*) has a fallback');
    assert.equal(style.textContent.split('{').length, style.textContent.split('}').length, 'balanced braces');
    I.announce('Hello'); assert.equal(pol.textContent, 'Hello ');
    I.announce('Hello'); assert.equal(pol.textContent, 'Hello');
    I.announce(''); I.announce(null); assert.equal(pol.textContent, 'Hello', 'empty messages are ignored');
    I.announce('Solved', 'assertive');
    const as = doc.querySelector('[data-pz-live="assertive"]');
    assert.deepEqual([as.attrs['aria-live'], as.textContent], ['assertive', 'Solved']);
    assert.throws(() => I.announce('x', 'loud'), RangeError);
    I.announce(42); assert.equal(pol.textContent, '42');
    I.announce('42');
    t.mock.timers.tick(4999); assert.equal(pol.textContent, '42 ');
    t.mock.timers.tick(2); assert.equal(pol.textContent, '', 'polite clears after 5 s');
    assert.equal(as.textContent, 'Solved', 'assertive is not cleared');
    assert.equal(doc.nodes.filter((n) => n.tag === 'style').length, 1);
  } finally { delete globalThis.document; }
});

test('echo (0.2.1): core\'s own line gives way to anything announced in the same task, and speaks in the next one', async () => {
  const doc = stubDoc();
  globalThis.document = doc;
  try {
    I.announce('Placed. 3 lit.'); I.echo('Undone');
    const pol = doc.querySelector('[data-pz-live="polite"]');
    assert.equal(pol.textContent, 'Placed. 3 lit.', 'the game line from this task stays');
    await Promise.resolve(); await Promise.resolve();
    I.echo('Undone'); assert.equal(pol.textContent, 'Undone', 'a new task: echo speaks');
    I.echo('Redone'); assert.equal(pol.textContent, 'Undone', 'its own line counts too');
    await Promise.resolve();
    I.announce(''); I.echo('Redone'); assert.equal(pol.textContent, 'Redone', 'an empty announce does not count');
  } finally { delete globalThis.document; }
});

test('grid: programmer errors throw TypeError / RangeError with the module prefix', () => {
  const host = { ownerDocument: {} };
  const ok = { rows: 3, cols: 3, label: 'b', cell: () => ({}) };
  assert.throws(() => I.grid(null, ok), /PZ\.input\.grid: host must be an element/);
  assert.throws(() => I.grid(host, { ...ok, cell: null }), TypeError);
  assert.throws(() => I.grid(host, { ...ok, label: '' }), TypeError);
  assert.throws(() => I.grid(host, { ...ok, rows: 0 }), RangeError);
  assert.throws(() => I.grid(host, { ...ok, cols: 61 }), RangeError);
  assert.throws(() => I.grid(host, { ...ok, rows: 2.5 }), RangeError);
  assert.throws(() => I.grid(host, { ...ok, render: 'svg' }), RangeError);
  assert.throws(() => I.grid(host, { ...ok, drag: 'scribble' }), RangeError);
  assert.throws(() => I.pointer(null, {}), /PZ\.input\.pointer: el must be an element/);
});

// ---- pointer() against an EventTarget stub: a 4x4 board, 100 px per cell, at the origin
function board({ capture = true } = {}) {
  const el = new EventTarget();
  el.style = {};
  el.captured = [];
  if (capture) el.setPointerCapture = (id) => el.captured.push(id);
  else el.setPointerCapture = () => { throw Object.assign(new Error('InvalidPointerId'), { name: 'NotFoundError' }); };
  el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 400 });
  return el;
}
function fire(el, type, x, y, o = {}) {
  const ev = new Event(type, { cancelable: true });
  Object.assign(ev, { clientX: x, clientY: y, pointerId: 1, isPrimary: true, pointerType: 'mouse', button: 0 }, o);
  el.dispatchEvent(ev);
  return ev;
}
function rec(extra = {}) {
  const log = [];
  const p = (n) => (c) => log.push(n + ' ' + (c ? c.r + ',' + c.c : ''));
  return { log, opts: Object.assign({ rows: 4, cols: 4, onDown: p('down'), onTap: p('tap'), onLongPress: p('long'), onDragStart: p('start'),
    onDrag: p('drag'), onDragEnd: (cells) => log.push('end ' + cells.map((c) => c.r + ',' + c.c).join(' ')), onCancel: () => log.push('cancel') }, extra) };
}

test('pointer: tap, slop within a cell, capture, preventDefault, touch-action, and taps that leave the cell', () => {
  const el = board(), { log, opts } = rec();
  I.pointer(el, opts);
  assert.equal(el.style.touchAction, 'pinch-zoom');
  const d = fire(el, 'pointerdown', 150, 150);
  assert.ok(d.defaultPrevented);
  assert.deepEqual(el.captured, [1]);
  fire(el, 'pointermove', 170, 160); // 22 px, still in cell 1,1
  fire(el, 'pointerup', 170, 160);
  assert.deepEqual(log, ['down 1,1', 'tap 1,1']);
  // tiny jitter across a border stays a tap on the first cell
  log.length = 0;
  fire(el, 'pointerdown', 198, 50); fire(el, 'pointermove', 203, 50); fire(el, 'pointerup', 203, 50);
  assert.deepEqual(log, ['down 0,1', 'tap 0,1']);
  // non-primary, right and middle buttons and presses outside every cell are ignored
  log.length = 0;
  fire(el, 'pointerdown', 50, 50, { isPrimary: false });
  fire(el, 'pointerdown', 50, 50, { button: 2 }); fire(el, 'pointerup', 50, 50, { button: 2 });
  fire(el, 'pointerdown', 50, 50, { button: 1 });
  const out = fire(el, 'pointerdown', 450, 50); fire(el, 'pointerup', 450, 50);
  assert.deepEqual(log, []);
  assert.equal(out.defaultPrevented, false);
});

test('pointer: drag starts on leaving the cell, gap-fills fast moves (8- and 4-connected), uses coalesced samples', () => {
  const el = board(), { log, opts } = rec();
  I.pointer(el, opts);
  fire(el, 'pointerdown', 50, 50);
  fire(el, 'pointermove', 350, 250); // a jump from 0,0 to 2,3
  fire(el, 'pointerup', 350, 250);
  assert.deepEqual(log, ['down 0,0', 'start 0,0', 'drag 1,1', 'drag 1,2', 'drag 2,3', 'end 0,0 1,1 1,2 2,3']);
  const el4 = board(), r4 = rec({ four: true });
  I.pointer(el4, r4.opts);
  fire(el4, 'pointerdown', 50, 50); fire(el4, 'pointermove', 150, 150); fire(el4, 'pointerup', 150, 150);
  assert.deepEqual(r4.log, ['down 0,0', 'start 0,0', 'drag 1,0', 'drag 1,1', 'end 0,0 1,0 1,1']);
  // coalesced samples: every hardware sample in the frame is visited, in order
  const el3 = board(), r3 = rec();
  I.pointer(el3, r3.opts);
  fire(el3, 'pointerdown', 50, 50);
  fire(el3, 'pointermove', 50, 350, { getCoalescedEvents: () => [{ clientX: 150, clientY: 50 }, { clientX: 150, clientY: 150 }, { clientX: 50, clientY: 150 }] });
  fire(el3, 'pointerup', 50, 150);
  assert.deepEqual(r3.log, ['down 0,0', 'start 0,0', 'drag 0,1', 'drag 1,1', 'drag 1,0', 'end 0,0 0,1 1,1 1,0']);
  // getCoalescedEvents throwing (not a secure context) falls back to the event itself
  const el2 = board(), r2 = rec();
  I.pointer(el2, r2.opts);
  fire(el2, 'pointerdown', 50, 50);
  fire(el2, 'pointermove', 250, 50, { getCoalescedEvents: () => { throw new Error('SecurityError'); } });
  fire(el2, 'pointerup', 250, 50);
  assert.deepEqual(r2.log, ['down 0,0', 'start 0,0', 'drag 0,1', 'drag 0,2', 'end 0,0 0,1 0,2']);
});

test('pointer: onDown false ignores the press; onDragStart false or no drag handlers mean no drag and no tap', () => {
  const el = board(), r = rec({ onDown: () => false });
  I.pointer(el, r.opts);
  const d = fire(el, 'pointerdown', 50, 50); fire(el, 'pointerup', 50, 50);
  assert.deepEqual(r.log, []); assert.equal(d.defaultPrevented, false); assert.deepEqual(el.captured, []);
  const el2 = board(), r2 = rec({ onDragStart: () => false });
  I.pointer(el2, r2.opts);
  fire(el2, 'pointerdown', 50, 50); fire(el2, 'pointermove', 250, 50); fire(el2, 'pointermove', 50, 50); fire(el2, 'pointerup', 50, 50);
  assert.deepEqual(r2.log, ['down 0,0']);
  const el3 = board(), r3 = rec({ onDragStart: undefined, onDrag: undefined });
  I.pointer(el3, r3.opts);
  fire(el3, 'pointerdown', 50, 50); fire(el3, 'pointermove', 250, 50); fire(el3, 'pointerup', 250, 50);
  assert.deepEqual(r3.log, ['down 0,0']);
});

test('pointer: touch long-press after 450 ms within the slop gives onLongPress and no tap; movement cancels it; mouse has none', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const el = board(), { log, opts } = rec();
  I.pointer(el, opts);
  fire(el, 'pointerdown', 50, 50, { pointerType: 'touch' });
  t.mock.timers.tick(449); assert.deepEqual(log, ['down 0,0']);
  t.mock.timers.tick(1); assert.deepEqual(log, ['down 0,0', 'long 0,0']);
  fire(el, 'pointermove', 52, 52, { pointerType: 'touch' });
  fire(el, 'pointerup', 52, 52, { pointerType: 'touch' });
  assert.deepEqual(log, ['down 0,0', 'long 0,0'], 'no tap after the long press');
  // Android fires contextmenu for the same press: ignored, but its menu is still prevented
  const m = fire(el, 'contextmenu', 52, 52, { pointerType: 'touch' });
  assert.ok(m.defaultPrevented); assert.equal(log.length, 2);
  // moving beyond the slop cancels the timer
  log.length = 0;
  fire(el, 'pointerdown', 50, 50, { pointerType: 'pen' });
  fire(el, 'pointermove', 70, 50, { pointerType: 'pen' });
  t.mock.timers.tick(1000);
  fire(el, 'pointerup', 70, 50, { pointerType: 'pen' });
  assert.deepEqual(log, ['down 0,0', 'tap 0,0']);
  // mouse: holding is just a slow click
  log.length = 0;
  fire(el, 'pointerdown', 50, 50); t.mock.timers.tick(2000); fire(el, 'pointerup', 50, 50);
  assert.deepEqual(log, ['down 0,0', 'tap 0,0']);
  // longPressMs 0 turns the long press off; the press stays a tap
  const el2 = board(), r2 = rec({ longPressMs: 0 });
  I.pointer(el2, r2.opts);
  fire(el2, 'pointerdown', 50, 50, { pointerType: 'touch' }); t.mock.timers.tick(2000); fire(el2, 'pointerup', 50, 50, { pointerType: 'touch' });
  assert.deepEqual(r2.log, ['down 0,0', 'tap 0,0']);
});

test('pointer: right-click and macOS Ctrl+click give onLongPress at that cell; rightClick false keeps the native menu', () => {
  const el = board(), { log, opts } = rec();
  I.pointer(el, opts);
  const m = fire(el, 'contextmenu', 250, 350);
  assert.ok(m.defaultPrevented); assert.deepEqual(log, ['long 3,2']);
  log.length = 0; // Ctrl+click: pointerdown (button 0), contextmenu, pointerup -> one mark, no tap
  fire(el, 'pointerdown', 50, 50, { ctrlKey: true }); fire(el, 'contextmenu', 50, 50); fire(el, 'pointerup', 50, 50);
  assert.deepEqual(log, ['down 0,0', 'long 0,0']);
  log.length = 0; // a contextmenu after a touch press is the touch's own long-press menu (Android)
  fire(el, 'pointerdown', 50, 50, { pointerType: 'touch' }); fire(el, 'pointerup', 50, 50, { pointerType: 'touch' });
  fire(el, 'contextmenu', 50, 50, { pointerType: undefined }); assert.deepEqual(log, ['down 0,0', 'tap 0,0'], 'a MouseEvent without pointerType');
  fire(el, 'contextmenu', 50, 50, { pointerType: 'touch' }); assert.deepEqual(log, ['down 0,0', 'tap 0,0']);
  // ...but a right-click straight after a touch tap is a mouse: its pointerdown (button 2) says so
  fire(el, 'pointerdown', 50, 50, { button: 2 }); fire(el, 'contextmenu', 50, 50, { button: 2 });
  assert.deepEqual(log, ['down 0,0', 'tap 0,0', 'long 0,0']);
  const el2 = board(), r2 = rec({ rightClick: false });
  I.pointer(el2, r2.opts);
  const m2 = fire(el2, 'contextmenu', 50, 50);
  assert.equal(m2.defaultPrevented, false); assert.deepEqual(r2.log, []);
});

test('pointer: pointercancel gives onCancel and nothing else; lostpointercapture cancels the press; destroy unbinds', () => {
  const el = board(), { log, opts } = rec();
  const ptr = I.pointer(el, opts);
  fire(el, 'pointerdown', 50, 50); fire(el, 'pointermove', 250, 50); fire(el, 'pointercancel', 250, 50); fire(el, 'pointerup', 250, 50);
  assert.deepEqual(log, ['down 0,0', 'start 0,0', 'drag 0,1', 'drag 0,2', 'cancel']);
  log.length = 0; // a lostpointercapture bubbling up from a child (implicit capture handed over) is not the end
  fire(el, 'pointerdown', 50, 50);
  const child = new Event('lostpointercapture'); Object.defineProperty(child, 'target', { value: {} }); child.pointerId = 1;
  el.dispatchEvent(child);
  fire(el, 'pointermove', 150, 50);
  // review fix: the board's own capture lost before pointerup (removed, released, taken) is a cancel (API.md §3.5), not a
  // commit. Browsers fire it after pointerup on a normal release, when the press is already over.
  fire(el, 'lostpointercapture', 150, 50);
  fire(el, 'pointerup', 150, 50);
  assert.deepEqual(log, ['down 0,0', 'start 0,0', 'drag 0,1', 'cancel']);
  log.length = 0; // the normal order, pointerup then lostpointercapture, is one clean end
  fire(el, 'pointerdown', 50, 50); fire(el, 'pointermove', 150, 50); fire(el, 'pointerup', 150, 50); fire(el, 'lostpointercapture', 150, 50);
  assert.deepEqual(log, ['down 0,0', 'start 0,0', 'drag 0,1', 'end 0,0 0,1']);
  // only one pointer drives the board: a second pointer (never primary while the first is down) is ignored mid-press
  log.length = 0;
  fire(el, 'pointerdown', 50, 50); fire(el, 'pointerdown', 250, 250, { pointerId: 2, isPrimary: false }); fire(el, 'pointerup', 250, 250, { pointerId: 2, isPrimary: false });
  fire(el, 'pointerup', 50, 50);
  assert.deepEqual(log, ['down 0,0', 'tap 0,0']);
  ptr.destroy();
  log.length = 0;
  fire(el, 'pointerdown', 50, 50); fire(el, 'pointerup', 50, 50); fire(el, 'contextmenu', 50, 50);
  assert.deepEqual(log, []);
});

test('pointer: missing setPointerCapture, custom cellAt in client coordinates, touchAction null, throwing cellAt and callbacks', (t) => {
  const errors = [];
  t.mock.method(console, 'error', (...a) => errors.push(a.join(' ')));
  const el = board({ capture: false }), { log, opts } = rec({ cellAt: (x, y) => (x < 200 ? { r: 0, c: 0 } : null), touchAction: null });
  I.pointer(el, opts);
  assert.equal(el.style.touchAction, undefined, 'touchAction null leaves the element alone');
  fire(el, 'pointerdown', 50, 50); fire(el, 'pointerup', 50, 50);
  fire(el, 'pointerdown', 300, 50);
  assert.deepEqual(log, ['down 0,0', 'tap 0,0']);
  const el3 = board(), r3 = rec({ cellAt: () => { throw new Error('bad maths'); } });
  I.pointer(el3, r3.opts);
  const d3 = fire(el3, 'pointerdown', 50, 50); fire(el3, 'pointerup', 50, 50);
  assert.deepEqual(r3.log, [], 'a throwing cellAt is no cell'); assert.equal(d3.defaultPrevented, false);
  assert.equal(errors.length, 1); errors.length = 0;
  const el2 = board(), r2 = rec({ onTap: () => { throw new Error('game bug'); } });
  I.pointer(el2, r2.opts);
  fire(el2, 'pointerdown', 50, 50); fire(el2, 'pointerup', 50, 50);
  fire(el2, 'pointerdown', 150, 50); fire(el2, 'pointermove', 250, 50); fire(el2, 'pointerup', 250, 50);
  assert.equal(errors.length, 1); assert.match(errors[0], /a game callback threw/);
  assert.deepEqual(r2.log, ['down 0,0', 'down 0,1', 'start 0,1', 'drag 0,2', 'end 0,1 0,2'], 'input keeps working after a throw');
});

// ---- review regressions (each failed before its fix)
test('review: a press whose pointerup was missed (no capture, released outside) neither blocks nor misfires the next press', () => {
  const el = board({ capture: false }), { log, opts } = rec();
  I.pointer(el, opts);
  fire(el, 'pointerdown', 50, 50); // its pointerup happens outside the element and never arrives
  fire(el, 'pointerdown', 250, 250); fire(el, 'pointerup', 250, 250);
  assert.deepEqual(log, ['down 0,0', 'cancel', 'down 2,2', 'tap 2,2'], 'the stale press is cancelled; the new one taps its own cell');
  log.length = 0; // the same for a stale drag: it is cancelled, never committed by the next press's pointerup
  fire(el, 'pointerdown', 50, 50); fire(el, 'pointermove', 150, 50);
  fire(el, 'pointerdown', 350, 350); fire(el, 'pointerup', 350, 350);
  assert.deepEqual(log, ['down 0,0', 'start 0,0', 'drag 0,1', 'cancel', 'down 3,3', 'tap 3,3']);
  log.length = 0; // a second primary of another pointer type (a finger during a mouse drag) still does not take over
  fire(el, 'pointerdown', 50, 50); fire(el, 'pointerdown', 250, 250, { pointerId: 9, pointerType: 'touch' }); fire(el, 'pointerup', 50, 50);
  assert.deepEqual(log, ['down 0,0', 'tap 0,0']);
});

test('review: a right-click in the middle of a left-button drag neither marks nor leaves the drag unfinished', () => {
  const el = board(), { log, opts } = rec();
  I.pointer(el, opts);
  fire(el, 'pointerdown', 50, 50); fire(el, 'pointermove', 150, 50);
  const m = fire(el, 'contextmenu', 150, 50, { button: 2 });
  fire(el, 'pointermove', 250, 50); fire(el, 'pointerup', 250, 50);
  assert.ok(m.defaultPrevented, 'no browser menu over the board');
  assert.deepEqual(log, ['down 0,0', 'start 0,0', 'drag 0,1', 'drag 0,2', 'end 0,0 0,1 0,2'], 'the drag ends with onDragEnd');
});

test('review: pointer() without cellAt or integer rows/cols is a programmer error (TypeError), not a silent dead board', () => {
  assert.throws(() => I.pointer(board(), {}), /PZ\.input\.pointer: give cellAt\(x, y\) or integer rows and cols/);
  assert.throws(() => I.pointer(board(), { rows: 3 }), TypeError);
  assert.throws(() => I.pointer(board(), { rows: 3, cols: 2.5 }), TypeError);
  assert.doesNotThrow(() => I.pointer(board(), { cellAt: () => null }));
});
