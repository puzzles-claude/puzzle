'use strict';
// Unit tests for core/src/shell.js. Run: node --test core/test/shell.test.js   (node 22, no npm deps)
// Covers API.md §5.2 "shell › node": shareText tokens, an unknown token throwing, the alt text, shareGrid for both glyph
// sets; plus the static checks of §4 (header, forbidden APIs, node-safe load, CSS layer and var() fallbacks). The DOM
// parts run against a small fake DOM (below), loaded with the real input.js, state.js, config.js and feel.js where a test
// needs them: init validation, layout parts, toolbar, setEnabled, bindHistory, bindStore, timer pref, toasts, ask/dialog
// (native and the no-showModal fallback), settings rows bound to prefs, transfer and reset, win, copy and the '?' key.
// Sandbox failure modes: localStorage throwing SecurityError, no navigator, no clipboard, writeText rejecting, no
// <dialog>.showModal, no navigator.vibrate, game callbacks that throw or reject.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const CORE = path.join(__dirname, '..');
const SRC = (id) => fs.readFileSync(path.join(CORE, 'src', id + '.js'), 'utf8');
const SHELL = SRC('shell');
const isErr = (name, re = /./) => (e) => e.name === name && re.test(e.message); // vm realms have their own Error classes
const tick = () => new Promise((ok) => setImmediate(ok));
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---- a fake DOM (test/fake-dom.js): just what shell.js and input.announce use
const { FEl, ev, fakeDocument } = require('./fake-dom.js');

// ---- load modules into one fresh vm context. Math.random is a tripwire; console output is captured.
function load(ids = ['shell'], globals = {}) {
  const calls = { random: 0, warn: [], error: [] };
  const SafeMath = Object.create(Math);
  SafeMath.random = () => { calls.random++; throw new Error('Math.random called'); };
  const ctx = {
    console: { warn: (...a) => calls.warn.push(a.map(String).join(' ')), error: (...a) => calls.error.push(a.map(String).join(' ')), log() {} },
    Math: SafeMath, setTimeout, clearTimeout, setInterval, clearInterval, setImmediate,
  };
  Object.defineProperties(ctx, Object.getOwnPropertyDescriptors(globals)); // keeps throwing getters unevaluated
  vm.createContext(ctx);
  for (const id of ids) vm.runInContext(SRC(id), ctx, { filename: id + '.js' });
  return { ctx, PZ: ctx.PZ, S: ctx.PZ.shell, calls };
}
// A page: fake document, input + shell (+ others), and a throwing localStorage unless storage is given.
function page({ mods = ['input', 'sound', 'codes', 'shell'], dialogs = true, nav = { vibrate() { return true; } }, storage = 'throw' } = {}) {
  const document = fakeDocument({ dialogs });
  const g = { document };
  if (nav) g.navigator = nav;
  if (storage === 'throw') Object.defineProperty(g, 'localStorage', { get() { const e = new Error('The operation is insecure.'); e.name = 'SecurityError'; throw e; }, configurable: true });
  // every page has the core: state (prefs, ENUM for the settings radios) and feel (formatTime) come before shell
  if (mods.includes('shell')) mods = ['state'].concat(mods.filter((m) => m !== 'state' && m !== 'feel')).flatMap((m) => (m === 'shell' ? ['feel', 'shell'] : [m]));
  const r = load(mods, g);
  r.doc = document;
  r.polite = () => document.querySelector('[data-pz-live="polite"]').textContent;
  r.btn = (a, root = document.body) => root.querySelector('[data-pz-action="' + a + '"]');
  r.dlg = () => document.querySelector('dialog');
  return r;
}
const stubPrefs = (vals = {}) => {
  const v = Object.assign({ sound: true, volume: 0.7, haptics: false, motion: 'auto', colors: 'standard', timer: true, checking: 'rules', coords: 'after', edge: 'speech' }, vals);
  const subs = new Set();
  return { v, get(k) { if (!(k in v)) throw new TypeError('unknown pref ' + k); return v[k]; },
    set(k, x) { if (typeof x !== typeof v[k]) return false; if (v[k] !== x) { v[k] = x; subs.forEach((f) => f(k, x)); } return true; },
    subscribe(f) { subs.add(f); return () => subs.delete(f); }, subs };
};

// =============================================================================================== static checks (§4)
test('static: header names the module, lists the API and ends with the ENGINE line', () => {
  const head = SHELL.slice(0, SHELL.indexOf('*/'));
  assert.match(head, /^\/\* PZ\.shell:/);
  assert.match(head, /\n \* API\n/);
  assert.match(head, /ENGINE: games call this API; change CONFIG in the game, not this code/);
  for (const name of ['init', 'shareText', 'shareCurve', 'ICONS', 'TEXT', 'toast', 'ask', 'dialog', 'menu', 'win', 'copy', 'bindHistory', 'bindStore', 'setMeter', 'setHook']) assert.ok(head.includes(name), name);
});
test('static: one IIFE on globalThis.PZ, no forbidden APIs, no URLs but the SVG namespace, no localStorage', () => {
  const code = SHELL.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
  assert.match(SHELL, /\(function \(PZ\) \{\n  'use strict';\n  if \(PZ\.shell\)/);
  assert.match(SHELL.trimEnd(), /\}\)\(globalThis\.PZ = globalThis\.PZ \|\| \{\}\);$/);
  assert.doesNotMatch(code, /^\s*(import|export)\s/m);
  for (const bad of ['alert(', 'confirm(', 'prompt(', 'window.open', 'Math.random', '.innerHTML', 'outerHTML =', 'insertAdjacentHTML',
    'document.write', 'eval(', 'new Function', 'fetch(', 'XMLHttpRequest', 'WebSocket', 'light-dark(', 'localStorage']) assert.ok(!code.includes(bad), bad);
  const urls = code.match(/https?:\/\/[^\s'"]+/g) || [];
  assert.deepEqual(urls, ['http://www.w3.org/2000/svg']);
});
test('static: node-safe load (no window, document or navigator read while loading), frozen exports, no Math.random', () => {
  const trap = {};
  for (const k of ['window', 'document', 'navigator', 'localStorage', 'location']) Object.defineProperty(trap, k, { get() { throw new Error(k + ' read at load'); } });
  const { S, calls } = load(['shell'], trap);
  assert.equal(S.version, '0.3.2');
  assert.deepEqual(Object.keys(S).sort(), ['ICONS', 'TEXT', 'init', 'shareCurve', 'shareText', 'version'], 'shareGrid and shareLeaks went in 0.2');
  assert.ok(Object.isFrozen(S) && Object.isFrozen(S.ICONS) && Object.isFrozen(S.TEXT) && Object.isFrozen(S.TEXT.actions) && Object.isFrozen(S.TEXT.rows.motion));
  assert.equal(calls.random, 0);
});
test('static: loading twice keeps the first copy and warns', () => {
  const r = load(['shell']);
  const first = r.S;
  vm.runInContext(SHELL, r.ctx);
  assert.equal(r.ctx.PZ.shell, first);
  assert.match(r.calls.warn.join('\n'), /PZ\.shell loaded twice/);
});
test('static: injected CSS is one @layer pz block and every var(--pz-*) has a fallback', () => {
  const p = page();
  p.S.init({ title: 'T' });
  const css = p.doc.querySelector('style[data-pz-css="shell"]').textContent;
  assert.ok(css.startsWith('@layer pz{') && css.endsWith('}'));
  assert.deepEqual(css.match(/var\(--pz-[\w-]+\)/g), null, 'var() without fallback');
  assert.ok(!css.includes('light-dark('));
  for (const must of ['container:pz/inline-size', '@media (min-width:1180px){.pz-shell', '@container pz (min-width:480px)', ':focus-visible', 'forced-colors',
    '@keyframes pz-in{from{opacity:0;transform:translateY(8px)}}', 'animation:pz-in .15s', '[data-pz-motion=reduce] *', '.pz-band .pz-btn{', 'outline-color:', '"l lede r"', 'data-pz-density=min']) assert.ok(css.includes(must), must);
  assert.equal(css.match(/@keyframes/g).length, 1, 'one entry, in one place');
  let open = 0;
  for (const ch of css) { open += ch === '{' ? 1 : ch === '}' ? -1 : 0; assert.ok(open >= 0); }
  assert.equal(open, 0, 'balanced braces');
});

// ========================================================================================================== shareText
// C7: the share is the shape of the solve (time, moves, hints, a light curve of progress), never its cells. shareGrid
// and shareLeaks went in 0.2; a grid option throws. shareText needs PZ.feel (formatTime), as every page has it.
const SH = () => load(['feel', 'shell']);
test('shareText: default header, separators, alt text', () => {
  const { S } = SH();
  const r = S.shareText({ title: 'Lattice', number: 42, time: 125000, moves: 34, hints: 1 });
  assert.equal(r.text, 'Lattice #42 · 2:05 · 34 moves · 1 hint');
  assert.equal(r.alt, 'Lattice #42: solved, time 2 minutes 5 seconds, 34 moves, 1 hint.');
  assert.equal(S.shareText({ title: 'Lattice', moves: 1, hints: 2, time: 3725000 }).text, 'Lattice · 1:02:05 · 1 move · 2 hints');
  assert.equal(S.shareText({ title: 'Lattice', time: 3725000 }).alt, 'Lattice: solved, time 1 hour 2 minutes 5 seconds.');
});
test('shareText: empty tokens drop their separator and their line; hints 0 is left out; number 0 is kept', () => {
  const { S } = SH();
  assert.equal(S.shareText({ title: 'Lattice', hints: 0 }).text, 'Lattice');
  assert.equal(S.shareText({ title: 'Lattice', number: 0, hints: 3 }).text, 'Lattice #0 · 3 hints');
  assert.equal(S.shareText({ title: 'X', moves: 5 }).text, 'X · 5 moves');
  assert.deepEqual(J(S.shareText()), { text: '', alt: 'Puzzle: solved.', curve: [] });
  assert.deepEqual(J(S.shareText({})), { text: '', alt: 'Puzzle: solved.', curve: [] });
  assert.equal(S.shareText({ title: 'X', time: -5, moves: NaN }).text, 'X', 'negative or non-finite counts are left out');
  assert.equal(S.shareText({ title: 'X', time: 0 }).text, 'X · 0:00');
});
test('shareText: C7: no grid (0.2.1: a grid is ignored, never shared); a link only when the template names {link}', () => {
  const { S } = SH();
  assert.deepEqual(J(S.shareText({ title: 'L', grid: [[1, 0]] })), J(S.shareText({ title: 'L' })), 'the 0.1 grid option shares nothing');
  const r = S.shareText({ title: 'Lattice', number: 7, link: 'https://claude.ai/x#p-K7M2QX' });
  assert.equal(r.text, 'Lattice #7', 'no URL by default, even when a link is passed');
  assert.equal(S.shareText({ title: 'L', link: 'https://claude.ai/x', template: '{title}\n{link}' }).text, 'L\nhttps://claude.ai/x', '{link} opts in');
});
test('shareText: custom templates, every token, blank lines kept, unknown token throws TypeError', () => {
  const { S } = SH();
  const all = S.shareText({ title: 'T', number: 3, time: 61000, moves: 2, hints: 1, curve: [1], link: 'L', template: '{title}|{number}|{time}|{moves}|{hints}|{curve}|{link}' });
  assert.equal(all.text, 'T|#3|1:01|2 moves|1 hint|█|L');
  assert.equal(S.shareText({ title: 'T', number: 1, curve: [1], template: '{title} {number}\n\n{curve}' }).text, 'T #1\n\n█');
  assert.equal(S.shareText({ title: 'T', template: 'I solved {title}!\n{link}' }).text, 'I solved T!', 'a line of only empty tokens goes');
  assert.throws(() => S.shareText({ template: '{title} {score}' }), isErr('TypeError', /unknown template token \(got \{score\}\)/));
  assert.throws(() => S.shareText({ template: '{grid}' }), isErr('TypeError', /unknown template token/), '{grid} went with the grid');
  assert.throws(() => S.shareText({ template: '{}' }), isErr('TypeError', /unknown template token/));
  assert.throws(() => S.shareText(5), isErr('TypeError'));
});
test('shareText uses PZ.feel.formatTime, so the clock reads the same everywhere', () => {
  const { S, PZ } = SH();
  for (const t of [0, 59999, 3600000, 3725000, 7 * 3600e3 + 5000]) assert.ok(S.shareText({ title: 'A', time: t }).text.endsWith(PZ.feel.formatTime(t)), String(t));
});
const J = (v) => JSON.parse(JSON.stringify(v));

// ============================================================================================ C7: the shape of the solve
test('C7: shareCurve draws progress samples in time order, scaled to the largest (or to 1), at most width bars', () => {
  const { S } = SH();
  assert.equal(S.shareCurve([0, 0.25, 0.5, 0.75, 1]), '▁▃▅▆█');
  assert.equal(S.shareCurve([0, 3, 6, 9, 12, 15, 18, 21, 24, 25]), '▁▂▃▄▄▅▆▇██', 'counts scale to the largest; 10 samples in 10 slices');
  assert.equal(S.shareCurve([0, 3, 6, 9, 12, 15, 18, 21, 24, 25], { width: 8 }), '▂▃▄▄▆▇██');
  assert.equal(S.shareCurve([5, 2, 9], { width: 2 }), '▃█', 'the last sample of each slice; dips are allowed');
  assert.equal(S.shareCurve([-4, 0.5]), '▁▅', 'negatives draw as the floor');
  assert.equal(S.shareCurve([]), '');
  assert.equal(S.shareCurve(Array.from({ length: 1e5 }, (_, i) => i)).length, 10, 'long logs');
  assert.throws(() => S.shareCurve([1, NaN]), isErr('TypeError'));
  assert.throws(() => S.shareCurve('▁▃'), isErr('TypeError'));
  assert.throws(() => S.shareCurve([1], { width: 0 }), isErr('RangeError'));
  assert.throws(() => S.shareCurve([1], { width: 31 }), isErr('RangeError'));
  const r = S.shareText({ title: 'Lantern Beds', number: 39, time: 252000, hints: 0, curve: [0, 0.1, 0.4, 0.4, 0.8, 1] });
  assert.equal(r.text, 'Lantern Beds #39 · 4:12\n▁▂▄▄▇█', 'the default template: header, then the curve');
  assert.equal(r.alt, 'Lantern Beds #39: solved, time 4 minutes 12 seconds.', 'alt never reads the bars');
  assert.deepEqual(J(r.curve), [0, 0.1, 0.4, 0.4, 0.8, 1], 'the samples the result card draws');
  assert.equal(S.shareText({ title: 'T', curve: '▁█', template: '{title} {curve}' }).text, 'T ▁█', 'a ready-made curve string');
});
test('ICONS and TEXT', () => {
  const { S } = load();
  assert.deepEqual([...S.ICONS], ['undo', 'redo', 'restart', 'hint', 'check', 'new', 'settings', 'help', 'close', 'copy', 'next', 'menu', 'mark']);
  assert.equal(S.TEXT.actions.copy, 'Copy result');
  assert.equal(S.TEXT.actions.mark, 'Mark');
  assert.equal(S.TEXT.contents, 'Contents');
  assert.equal(S.TEXT.moves(1), '1 move');
  assert.equal(S.TEXT.hints(2), '2 hints');
  assert.deepEqual([...S.TEXT.rows.motion], ['Motion', 'Auto (follow device)', 'Reduce', 'Full']);
  assert.ok(!Object.keys(S.TEXT.rows).some((k) => /theme|dark|volume/i.test(k)), 'no theme switch, no volume slider');
});

test('init: programmer errors throw TypeError or RangeError with the module prefix', () => {
  const p = page();
  const S = p.S;
  assert.throws(() => S.init({ title: '' }), isErr('TypeError', /^PZ\.shell\.init: title/));
  assert.throws(() => S.init({}), isErr('TypeError', /title/));
  assert.throws(() => S.init({ title: 'T', root: '#nope' }), isErr('TypeError', /root/));
  assert.throws(() => S.init({ title: 'T', root: {} }), isErr('TypeError', /root/));
  assert.throws(() => S.init({ title: 'T', toolbar: ['undo', 'zoom'] }), isErr('RangeError', /unknown toolbar action \(got zoom\)/));
  assert.throws(() => S.init({ title: 'T', toolbar: ['hint'] }), isErr('TypeError', /needs on\.hint/));
  assert.throws(() => S.init({ title: 'T', toolbar: [{ action: 'x y', label: 'X', run() {} }] }), isErr('TypeError', /custom toolbar/));
  assert.throws(() => S.init({ title: 'T', toolbar: [{ action: 'x', label: 'X' }] }), isErr('TypeError', /custom toolbar/));
  assert.throws(() => S.init({ title: 'T', settings: ['sound', 'theme'] }), isErr('RangeError', /unknown settings row \(got theme\)/));
  assert.throws(() => S.init({ title: 'T', settings: ['toString'] }), isErr('RangeError'));
  assert.throws(() => S.init({ title: 'T', settings: ['transfer'] }), isErr('TypeError', /exportCode/));
  assert.throws(() => S.init({ title: 'T', settings: ['reset'] }), isErr('TypeError', /on\.reset/));
  assert.throws(() => S.init({ title: 'T', prefs: {} }), isErr('TypeError', /prefs/));
  assert.throws(() => S.init({ title: 'T', timer: {} }), isErr('TypeError', /timer/));
  assert.throws(() => S.init({ title: 'T', prefs: stubPrefs(), settings: [{ name: 'autoFill', label: 'Auto fill' }] }), /unknown pref autoFill/);
  assert.equal(p.doc.querySelector('#pz-app').children.length, 0, 'nothing built after a throw');
});
test('init: needs a document and PZ.input (hard dependency)', () => {
  assert.throws(() => load(['shell']).S.init({ title: 'T' }), isErr('TypeError', /document/));
  const p = page({ mods: ['shell'] });
  assert.throws(() => p.S.init({ title: 'T' }), isErr('TypeError', /needs PZ\.input/));
});

// ================================================================================================== init: layout
test('init: builds the parts with data-pz-part, a labelled toolbar of icon buttons, and injects CSS once', () => {
  const p = page();
  const sh = p.S.init({ title: 'Garden', subtitle: 'Daily #4' });
  const root = p.doc.querySelector('#pz-app');
  assert.ok(root.classList.contains('pz-root'));
  for (const part of ['header', 'title', 'timer', 'toolbar', 'stage', 'controls', 'status', 'save']) {
    assert.equal(sh.els[part].getAttribute('data-pz-part'), part, part);
    assert.ok(root.contains(sh.els[part]));
  }
  assert.equal(sh.els.root, root);
  assert.equal(sh.els.title.tagName, 'H1');
  assert.equal(sh.els.title.textContent, 'Garden');
  assert.equal(sh.els.stage.tagName, 'MAIN');
  assert.equal(sh.els.timer.getAttribute('role'), 'timer');
  assert.ok(sh.els.timer.hidden, 'no timer given: hidden');
  assert.equal(sh.els.toolbar.getAttribute('role'), 'group');
  assert.equal(sh.els.toolbar.getAttribute('aria-label'), 'Game controls');
  const btns = sh.els.toolbar.children;
  assert.deepEqual(btns.map((b) => b.getAttribute('data-pz-action')), ['undo', 'redo', 'restart', 'settings', 'help']);
  for (const b of btns) {
    assert.equal(b.tagName, 'BUTTON'); assert.equal(b.getAttribute('type'), 'button');
    assert.equal(b.getAttribute('aria-label'), b.title);
    const svg = b.querySelector('svg');
    assert.equal(svg.ns, 'http://www.w3.org/2000/svg'); assert.equal(svg.getAttribute('aria-hidden'), 'true');
    assert.equal(b.querySelector('.pz-lbl').textContent, b.getAttribute('aria-label'));
  }
  assert.match(p.doc.body.querySelector('.pz-sub').textContent, /Daily #4/);
  sh.setTitle('Garden 2', '');
  assert.equal(sh.els.title.textContent, 'Garden 2');
  assert.equal(p.doc.body.querySelector('.pz-sub').textContent, '', 'empty: hidden by CSS (:empty)');
  sh.destroy();
  p.S.init({ title: 'Again', root: root, toolbar: [] });
  assert.equal(p.doc.querySelectorAll('style[data-pz-css="shell"]').length, 1);
  assert.equal(p.doc.querySelector('[data-pz-part="toolbar"]').children.length, 0);
  assert.ok(Object.isFrozen(sh) && Object.isFrozen(sh.els));
});
test('toolbar: handlers, a returned string is announced, throws are reported, aria-disabled blocks the action', () => {
  const p = page();
  const log = [];
  const sh = p.S.init({ title: 'T', toolbar: ['undo', 'hint', 'check', 'new', { action: 'zoom', label: 'Zoom', icon: 'M1 1h2', run: () => log.push('zoom') }],
    on: { undo: () => log.push('undo'), hint: () => 'Look at row 2', check: () => { throw new Error('engine bug'); }, new: () => Promise.reject(new Error('later')) } });
  p.btn('undo').click();
  assert.deepEqual(log, ['undo']);
  p.btn('hint').click();
  assert.equal(p.polite(), 'Look at row 2');
  assert.equal(sh.els.status.textContent, 'Look at row 2');
  assert.doesNotThrow(() => p.btn('check').click());
  assert.match(p.calls.error.join('\n'), /engine bug/);
  p.btn('new').click();
  return tick().then(() => {
    assert.match(p.calls.error.join('\n'), /later/, 'a rejected promise is reported');
    p.btn('zoom').click();
    assert.deepEqual(log, ['undo', 'zoom']);
    assert.equal(p.btn('zoom').querySelector('path').getAttribute('d'), 'M1 1h2', 'custom icon path');
    sh.setEnabled('undo', false);
    assert.equal(p.btn('undo').getAttribute('aria-disabled'), 'true');
    p.btn('undo').click();
    assert.deepEqual(log, ['undo', 'zoom'], 'disabled: no action');
    sh.setEnabled('undo', true);
    assert.equal(p.btn('undo').getAttribute('aria-disabled'), null);
    assert.doesNotThrow(() => sh.setEnabled('nope"]', false), 'unknown action: no-op');
  });
});

// ============================================================================== bindHistory, bindStore, timer, prefs
test('bindHistory: undo/redo/restart follow the history, toolbar falls back to it, __qa.moves, rebinding replaces', () => {
  const p = page({ mods: ['config', 'state', 'input', 'shell'] });
  const { PZ } = p;
  const apply = (s, a) => (a.type === 'inc' ? s + 1 : null);
  const h = PZ.state.history(apply, 0);
  const sh = p.S.init({ title: 'T' });
  const off = sh.bindHistory(h);
  const dis = (a) => p.btn(a).getAttribute('aria-disabled') === 'true';
  assert.ok(dis('undo') && dis('redo') && dis('restart'));
  h.dispatch({ type: 'inc' }); h.dispatch({ type: 'inc' });
  assert.ok(!dis('undo') && dis('redo') && !dis('restart'));
  assert.equal(PZ.config.qa().moves, 2);
  p.btn('undo').click(); // no on.undo: the bound history undoes
  assert.equal(h.state, 1);
  assert.ok(!dis('redo'));
  assert.equal(PZ.config.qa().moves, 1);
  p.btn('redo').click(); p.btn('restart').click();
  assert.equal(h.state, 0);
  assert.ok(dis('restart'));
  const h2 = PZ.state.history(apply, 10);
  sh.bindHistory(h2);
  h.dispatch({ type: 'inc' });
  assert.equal(PZ.config.qa().moves, 0, 'old history unbound');
  h2.dispatch({ type: 'inc' });
  assert.equal(PZ.config.qa().moves, 1);
  off(); // the first unsubscribe is stale and harmless: binding h3 must still unbind h2
  const h3 = PZ.state.history(apply, 20);
  sh.bindHistory(h3);
  h2.dispatch({ type: 'inc' });
  assert.equal(PZ.config.qa().moves, 0, 'h2 unbound by the next bindHistory');
  sh.bindHistory(null);
  assert.equal(p.btn('undo').getAttribute('aria-disabled'), 'true', 'unbinding leaves the last state');
  assert.throws(() => sh.bindHistory({}), isErr('TypeError', /bindHistory/));
});
test('bindStore and the store option: save line shows store.text(); storage throwing SecurityError gives the memory text', () => {
  const p = page({ mods: ['config', 'state', 'input', 'shell'] });
  const store = p.PZ.state.store({ app: 'shelltest' });
  assert.equal(store.info.mode, 'memory');
  const sh = p.S.init({ title: 'T', store });
  assert.equal(sh.els.save.textContent, "Progress isn't saved in this view. It lasts until you close the page.");
  let fire;
  const fake = { t: 'Progress is saved on this device only.', text() { return this.t; }, subscribe(f) { fire = f; return () => { fire = null; }; } };
  const off = sh.bindStore(fake);
  assert.equal(sh.els.save.textContent, 'Progress is saved on this device only.');
  fake.t = 'Progress is saved to your account.'; fire('status', {});
  assert.equal(sh.els.save.textContent, 'Progress is saved to your account.');
  fake.t = 'ignored'; fire('remote', {});
  assert.equal(sh.els.save.textContent, 'Progress is saved to your account.', "only 'status' events");
  off();
  assert.equal(fire, null);
  sh.bindStore({ text() { throw new Error('boom'); }, subscribe: () => () => {} });
  assert.equal(sh.els.save.textContent, '', 'a throwing text() is reported, never thrown');
  assert.throws(() => sh.bindStore({ text: 'x' }), isErr('TypeError', /bindStore/));
});
test('timer: shown from timer.elapsed(), hidden by prefs.timer (and back), still running', async () => {
  const p = page({ mods: ['state', 'input', 'shell'] });
  const prefs = p.PZ.state.prefs('shelltest'); // localStorage throws: memory only, still works
  let ms = 125000;
  const sh = p.S.init({ title: 'T', prefs, timer: { elapsed: () => ms } });
  assert.equal(sh.els.timer.textContent, '2:05');
  assert.ok(!sh.els.timer.hidden);
  assert.equal(prefs.set('timer', false), true);
  assert.ok(sh.els.timer.hidden);
  ms = 3725000;
  prefs.set('timer', true);
  assert.equal(sh.els.timer.textContent, '1:02:05');
  ms = 3726000;
  await sleep(600);
  assert.equal(sh.els.timer.textContent, '1:02:06', 'ticks while shown');
  sh.destroy();
});
test('haptics row: added when navigator.vibrate exists and prefs have it; not otherwise', async () => {
  const rowsOf = async (opts) => {
    const p = page(opts);
    const sh = p.S.init({ title: 'T', prefs: opts.prefs === undefined ? stubPrefs() : opts.prefs });
    sh.settings();
    const d = p.dlg(); const labels = d.querySelectorAll('label,legend').map((l) => l.textContent);
    p.btn('close', d).click(); await tick();
    return labels;
  };
  assert.ok((await rowsOf({})).includes('Haptics'));
  assert.ok(!(await rowsOf({ nav: null })).includes('Haptics'), 'no navigator');
  assert.ok(!(await rowsOf({ nav: {} })).includes('Haptics'), 'no vibrate (Safari)');
  const noHaptic = stubPrefs(); delete noHaptic.v.haptics;
  assert.ok(!(await rowsOf({ prefs: noHaptic })).includes('Haptics'), 'prefs without haptics');
  assert.ok(!(await rowsOf({ prefs: null })).includes('Sound'), 'no prefs: no pref rows');
});

// ============================================================================================================ dialogs
test('ask: native <dialog>, focus on OK (or Cancel when danger), Escape gives false, focus returns to the opener', async () => {
  const p = page();
  const sh = p.S.init({ title: 'T' });
  const opener = p.btn('settings'); opener.focus();
  let res = sh.ask('Start over?', { title: 'Restart', ok: 'Restart' });
  let d = p.dlg();
  assert.ok(d.modal && d.open);
  assert.equal(d.getAttribute('data-pz-dialog'), 'ask');
  assert.equal(p.doc.querySelector('#' + d.getAttribute('aria-labelledby')).textContent, 'Restart');
  assert.equal(p.doc.activeElement.textContent, 'Restart', 'focus on OK');
  p.doc.activeElement.click();
  assert.equal(await res, true);
  assert.equal(p.dlg(), null, 'removed');
  assert.equal(p.doc.activeElement, opener, 'focus back on the opener');

  res = sh.ask('Delete everything?', { danger: true });
  d = p.dlg();
  assert.equal(p.doc.activeElement.textContent, 'Cancel', 'danger: focus on cancel');
  assert.ok(p.btn('', d) === null);
  assert.ok(d.querySelector('.is-danger'));
  assert.equal(p.doc.querySelector('#' + d.getAttribute('aria-labelledby')).textContent, 'Delete everything?', 'no title: the message labels it');
  const c = ev('cancel'); d.dispatchEvent(c); // Escape
  assert.ok(c.defaultPrevented);
  assert.equal(await res, false);
  assert.equal(p.doc.activeElement, opener);

  res = sh.ask('Closed elsewhere?');
  p.dlg().close(); // e.g. a form method=dialog or the platform
  assert.equal(await res, false);
});
test('ask without <dialog>.showModal (old engines): the dialog is shown, not modal, and still answers; focus returns', async () => {
  const p = page({ dialogs: false });
  const sh = p.S.init({ title: 'T' });
  const opener = p.btn('help'); opener.focus();
  const res = sh.ask('Sure?');
  const d = p.dlg();
  assert.ok(d.open, 'shown');
  assert.ok(!d.classList.contains('is-fallback'), 'the 0.1 focus-trap fallback went in 0.2');
  const [cancel, ok] = d.querySelectorAll('button');
  assert.equal(p.doc.activeElement, ok);
  cancel.click();
  assert.equal(await res, false);
  assert.equal(p.dlg(), null);
  assert.equal(p.doc.activeElement, opener);
});

test('dialog: labelled by its heading, action values, default Close, not dismissible, bad actions throw', async () => {
  const p = page();
  const sh = p.S.init({ title: 'T' });
  let res = sh.dialog({ title: 'Pick a size', body: ['Bigger boards take longer.', 'You can change this later.'], actions: [{ label: 'Small', value: 5 }, { label: 'Large', value: 9, primary: true }] });
  let d = p.dlg();
  assert.equal(d.getAttribute('data-pz-dialog'), 'custom');
  assert.equal(p.doc.querySelector('#' + d.getAttribute('aria-labelledby')).tagName, 'H2');
  assert.equal(d.querySelectorAll('p').length, 2);
  assert.equal(p.doc.activeElement.textContent, 'Large', 'focus on the primary action');
  d.querySelectorAll('button')[0].click();
  assert.equal(await res, 5);
  res = sh.dialog({ title: 'Note', body: 'Plain' });
  assert.equal(p.dlg().querySelector('button').textContent, 'Close');
  p.dlg().querySelector('button').click();
  assert.equal(await res, null);
  res = sh.dialog({ title: 'Must choose', actions: [{ label: 'A' }], dismissible: false });
  d = p.dlg();
  d.dispatchEvent(ev('cancel'));
  assert.ok(d.open, 'Escape does not dismiss');
  d.querySelector('button').click();
  assert.equal(await res, 'A', 'value defaults to the label');
  const node = p.doc.createElement('section'); node.textContent = 'custom node';
  res = sh.dialog({ title: 'Node', body: node });
  assert.ok(p.dlg().contains(node));
  p.dlg().querySelector('button').click(); await res;
  assert.throws(() => sh.dialog({ title: 'x', actions: [{ value: 1 }] }), isErr('TypeError', /actions/));
  assert.throws(() => sh.dialog({ title: 'x', actions: 'go' }), isErr('TypeError', /actions/));
});
test('help: title, body and the input.helpText lines; "?" opens it except in text fields or when the board used the key', async () => {
  const p = page();
  const sh = p.S.init({ title: 'T', help: { title: 'Rules', body: 'Light every lamp.', controls: { values: ['1', '2'], commands: { undo: true } } } });
  const key = (target, o = {}) => { const e = ev('keydown', Object.assign({ key: '?', target }, o)); p.doc.dispatchEvent(e); return e; };
  const inp = p.doc.createElement('input'); p.doc.body.append(inp);
  assert.ok(!key(inp).defaultPrevented); assert.equal(p.dlg(), null, 'not from an input');
  const used = ev('keydown', { key: '?', target: p.doc.body }); used.preventDefault(); p.doc.dispatchEvent(used);
  assert.equal(p.dlg(), null, 'the board handled ?');
  assert.ok(!key(p.doc.body, { ctrlKey: true }).defaultPrevented);
  assert.ok(key(p.doc.body).defaultPrevented);
  const d = p.dlg();
  assert.equal(d.getAttribute('data-pz-dialog'), 'help');
  assert.equal(d.querySelector('h2').textContent, 'Rules');
  const lines = p.PZ.input.helpText({ values: ['1', '2'], commands: { undo: true } });
  assert.deepEqual(d.querySelectorAll('li').map((l) => l.textContent), [...lines]);
  assert.ok(d.textContent.includes('Light every lamp.'));
  key(p.doc.body);
  assert.equal(p.doc.querySelectorAll('dialog').length, 1, 'not while a dialog is open');
  p.btn('close', d).click();
  await tick();
  sh.destroy();
  key(p.doc.body);
  assert.equal(p.dlg(), null, 'destroy removes the key listener');
});

// =========================================================================================================== settings
test('settings: rows bound to prefs both ways (real PZ.state.prefs, storage throwing), no theme switch', async () => {
  const p = page({ mods: ['state', 'input', 'sound', 'shell'], nav: {} });
  const prefs = p.PZ.state.prefs('shelltest');
  const sh = p.S.init({ title: 'T', prefs, settings: ['sound', 'motion', 'colors', 'timer', 'checking', 'coords', 'edge', { name: 'motion', label: 'Animation', options: [{ value: 'auto', label: 'Device' }, { value: 'full', label: 'All' }], help: 'Custom row' }] });
  const done = sh.settings();
  const d = p.dlg();
  assert.equal(d.getAttribute('data-pz-dialog'), 'settings');
  assert.ok(!/theme|dark mode|light mode/i.test(d.textContent));
  const sw = d.querySelectorAll('input[role="switch"]');
  assert.equal(sw.length, 2);
  const [sound, timer] = sw;
  assert.equal(sound.checked, false, 'C20: sound is off by default');
  sound.checked = true; sound.dispatchEvent(ev('change'));
  assert.equal(prefs.get('sound'), true, 'applies at once');
  prefs.set('sound', false);
  assert.equal(sound.checked, false, 'follows changes made elsewhere');
  timer.checked = false; timer.dispatchEvent(ev('change'));
  assert.equal(prefs.get('timer'), false);
  assert.equal(d.querySelector('input[type="range"]'), null, 'the volume slider went in 0.2');
  assert.throws(() => p.S.init({ title: 'T', prefs, settings: ['volume'] }), /unknown settings row \(got volume\)/, "0.2.1: the 0.1 'volume' row is no longer dropped quietly");
  const radios = d.querySelectorAll('input[type="radio"]');
  const byVal = (v, i = 0) => radios.filter((r) => r.value === v)[i];
  assert.equal(byVal('auto').checked, true);
  byVal('reduce').checked = true; byVal('reduce').dispatchEvent(ev('change'));
  assert.equal(prefs.get('motion'), 'reduce');
  prefs.set('motion', 'full');
  assert.equal(byVal('full').checked, true);
  assert.equal(byVal('full', 1).checked, true, 'the custom row shows the same pref');
  assert.equal(byVal('reduce').checked, false);
  for (const [v, pref] of [['contrast', 'colors'], ['answer', 'checking'], ['before', 'coords'], ['none', 'edge']]) {
    const r = radios.filter((x) => x.value === v).pop(); r.checked = true; r.dispatchEvent(ev('change'));
    assert.equal(prefs.get(pref), v);
  }
  const legends = d.querySelectorAll('legend').map((l) => l.textContent);
  assert.deepEqual(legends, ['Motion', 'Colours', 'Error checking', 'Coordinates', 'At the board edge', 'Animation']);
  const custom = d.querySelectorAll('fieldset').pop();
  assert.equal(p.doc.querySelector('#' + custom.getAttribute('aria-describedby')).textContent, 'Custom row');
  const before = [...prefs.subs || []];
  p.btn('close', d).click();
  assert.equal(await done, null);
  prefs.set('sound', true); // the closed dialog's subscription is gone: no throw on detached nodes
  assert.deepEqual(before, []);
});
test('settings: C12 Story row (full, short, off) is stored in prefs, where PZ.story reads it', async () => {
  const p = page({ mods: ['state', 'input', 'shell', 'story'], nav: {} });
  const prefs = p.PZ.state.prefs('storyrow');
  assert.deepEqual([...p.S.TEXT.rows.story], ['Story', 'Full', 'Short', 'Off']);
  const sh = p.S.init({ title: 'T', prefs, settings: ['sound', 'story'] });
  const done = sh.settings();
  const d = p.dlg();
  assert.deepEqual(d.querySelectorAll('legend').map((l) => l.textContent), ['Story']);
  const radios = d.querySelectorAll('input[type="radio"]');
  assert.deepEqual(radios.map((r) => r.value), ['full', 'short', 'off']);
  assert.equal(radios[0].checked, true, 'full by default');
  radios[1].checked = true; radios[1].dispatchEvent(ev('change'));
  assert.equal(prefs.get('story'), 'short');
  prefs.set('story', 'off');
  assert.equal(radios[2].checked, true, 'follows changes made elsewhere');
  p.btn('close', d).click();
  assert.equal(await done, null);
});
test('settings: without the pz-story or pz-sound block the Story or Sound row is hidden, with no error', async () => {
  const p = page({ mods: ['state', 'input', 'shell'], nav: {} });
  assert.equal(p.PZ.story, undefined);
  const sh = p.S.init({ title: 'T', prefs: p.PZ.state.prefs('nostory'), settings: ['sound', 'story', 'timer'] });
  const done = sh.settings();
  const d = p.dlg();
  assert.deepEqual(d.querySelectorAll('input[type="radio"]').map((r) => r.value), [], 'no Story radios');
  assert.deepEqual(d.querySelectorAll('label').map((l) => l.textContent), ['Show timer'], 'no Sound switch without the sound block');
  p.btn('close', d).click();
  assert.equal(await done, null);
  const q = page({ mods: ['state', 'input', 'sound', 'shell'], nav: {} });
  q.S.init({ title: 'T', prefs: q.PZ.state.prefs('withsound'), settings: ['sound', 'story', 'timer'] }).settings();
  assert.deepEqual(q.dlg().querySelectorAll('label').map((l) => l.textContent), ['Sound', 'Show timer'], 'with it, the Sound switch');
});

test('settings: haptics test buzz through PZ.feel when switched on; a refused value re-syncs the control', async () => {
  const p = page({ mods: ['input', 'feel', 'sound', 'shell'] });
  const prefs = stubPrefs();
  const buzz = [];
  p.ctx.navigator.vibrate = (x) => { buzz.push(x); return true; };
  p.PZ.feel.init({ prefs });
  const sh = p.S.init({ title: 'T', prefs });
  sh.settings();
  const d = p.dlg();
  const hap = d.querySelectorAll('input[role="switch"]')[2];
  assert.equal(p.doc.querySelector('#' + hap.getAttribute('aria-describedby')).textContent, 'Works on some Android phones.');
  hap.checked = true; hap.dispatchEvent(ev('change'));
  assert.equal(prefs.get('haptics'), true);
  assert.deepEqual(buzz, [20]);
  prefs.set = () => false; // e.g. a pref that refuses the value
  const sound = d.querySelectorAll('input[role="switch"]')[0];
  sound.checked = false; sound.dispatchEvent(ev('change'));
  assert.equal(sound.checked, true, 'refused: control shows the stored value again');
});
test('settings: transfer (copy and paste save codes) and reset behind a danger ask', async () => {
  const p = page({ nav: { clipboard: { writeText: () => Promise.resolve() } } });
  const log = [];
  const sh = p.S.init({ title: 'T', prefs: stubPrefs(), settings: ['sound', 'transfer', 'reset'],
    on: { exportCode: () => 'PZ1.t.abc.1', importCode: (c) => { log.push(c); return c === 'good' ? true : c === 'msg' ? 'That code is for another game' : false; }, reset: () => log.push('reset') } });
  const done = sh.settings();
  const d = p.dlg();
  assert.equal(await sh.copy('x'), 'clipboard');
  const copyBtn = p.btn('copy-code', d);
  copyBtn.click();
  await tick(); await tick();
  assert.equal(copyBtn.textContent, 'Copied');
  assert.match(d.querySelector('.pz-sr[role="status"]').textContent, /^Copied\u00a0?$/, 'announced inside the open dialog');
  p.btn('paste-code', d).click();
  const pd = p.doc.querySelectorAll('dialog')[1];
  const ta = pd.querySelector('textarea');
  assert.equal(p.doc.activeElement, ta);
  ta.value = ' bad '; p.btn('load', pd).click();
  assert.equal(pd.querySelector('.pz-err').textContent, "That code didn't work. Check that all of it was copied.");
  assert.deepEqual(log, ['bad']);
  ta.value = 'msg'; p.btn('load', pd).click();
  assert.equal(pd.querySelector('.pz-err').textContent, 'That code is for another game');
  ta.value = 'good'; p.btn('load', pd).click();
  await tick();
  assert.equal(p.doc.querySelectorAll('dialog').length, 1, 'paste dialog closed');
  assert.equal(p.doc.querySelector('[data-pz-part="toast"]').textContent, 'Progress loaded', 'the toast in the caption line');
  assert.match(d.querySelector('.pz-sr[role="status"]').textContent, /^Progress loaded/, 'and spoken inside the open settings dialog');
  p.btn('reset', d).click();
  const ad = p.doc.querySelectorAll('dialog')[1];
  assert.equal(ad.getAttribute('data-pz-dialog'), 'ask');
  assert.equal(p.doc.activeElement.textContent, 'Cancel');
  ad.querySelectorAll('button')[1].click();
  await tick(); await tick();
  assert.deepEqual(log.slice(-1), ['reset']);
  assert.equal(await done, null, 'settings closes after a reset');
});

// ===================================================================================================== toast and copy
test('toast: in the caption line in place of the status, announced politely, never takes focus, one at a time, then the status is back', async () => {
  const p = page();
  const sh = p.S.init({ title: 'T' });
  sh.setStatus('3 left');
  const focus = p.btn('undo'); focus.focus();
  sh.toast('Saved', { ms: 30 });
  assert.equal(p.polite(), 'Saved');
  assert.equal(p.doc.activeElement, focus);
  const t = p.doc.querySelector('[data-pz-part="toast"]');
  assert.equal(t.textContent, 'Saved'); assert.ok(!t.hidden); assert.ok(sh.els.status.hidden, 'the status steps aside');
  sh.toast('Saved', { ms: 30, tone: 'ok' });
  assert.equal(p.polite(), 'Saved ', 'a repeat still changes the region');
  assert.equal(p.doc.querySelectorAll('[data-pz-part="toast"]').length, 1, 'one at a time');
  assert.equal(t.getAttribute('data-tone'), 'ok');
  assert.equal(t.querySelectorAll('button').length, 0, 'nothing to press in a toast (the action button went in 0.2)');
  assert.equal(p.doc.activeElement, focus);
  await sleep(60);
  assert.ok(t.hidden, 'hides itself');
  assert.ok(!sh.els.status.hidden); assert.equal(sh.els.status.textContent, '3 left');
  assert.throws(() => sh.toast('x', { tone: 'error' }), isErr('RangeError', /tone/));
});

test('copy: clipboard works -> "clipboard", label "Copied" for 2 s, announced', async () => {
  let got = null;
  const p = page({ nav: { clipboard: { writeText: (t) => { got = t; return Promise.resolve(); } } } });
  const sh = p.S.init({ title: 'T', toolbar: [{ action: 'share', label: 'Share', icon: 'copy', run() {} }] });
  const b = p.btn('share');
  assert.equal(await sh.copy('result text', { button: b }), 'clipboard');
  assert.equal(got, 'result text');
  assert.equal(b.querySelector('.pz-lbl').textContent, 'Copied');
  assert.equal(b.getAttribute('aria-label'), 'Copied');
  assert.equal(p.polite(), 'Copied');
  assert.ok(b.querySelector('svg'), 'icon kept');
  await sh.copy('again', { button: b });
  await sleep(2050);
  assert.equal(b.querySelector('.pz-lbl').textContent, 'Share', 'restored, even after two clicks');
  assert.equal(b.getAttribute('aria-label'), 'Share');
});
test('copy: no navigator, no clipboard, or writeText rejecting -> "manual" with a selected read-only textarea', async () => {
  for (const nav of [null, {}, { clipboard: { writeText: () => Promise.reject(Object.assign(new Error('blocked'), { name: 'NotAllowedError' })) } },
    { clipboard: { writeText() { throw new Error('sync throw'); } } }]) {
    const p = page({ nav });
    const sh = p.S.init({ title: 'T' });
    const res = sh.dialog({ title: 'Share', actions: [{ label: 'Copy', value: 1 }] });
    const b = p.dlg().querySelector('button');
    assert.equal(await sh.copy('my result', { button: b }), 'manual');
    const ta = p.dlg().querySelector('.pz-copy').querySelector('textarea');
    assert.ok(ta, 'textarea shown in the dialog, after the buttons');
    assert.equal(ta.value, 'my result');
    assert.ok(ta.hasAttribute('readonly'));
    assert.equal(p.doc.activeElement, ta);
    assert.deepEqual(ta.selected, [0, 9]);
    assert.equal(p.doc.querySelector('label[for="' + ta.id + '"]').textContent, 'Press Ctrl+C (or long-press) to copy');
    await sh.copy('second', { button: b });
    assert.equal(p.dlg().querySelectorAll('textarea').length, 1, 'replaced, not stacked');
    assert.equal(p.dlg().querySelector('textarea').value, 'second');
    b.click(); await res;
    // a button outside a dialog (toolbar, game controls) or no button: the text appears in its own dialog
    assert.equal(await sh.copy('toolbar', { button: p.btn('undo') }), 'manual');
    assert.equal(p.dlg().querySelector('textarea').value, 'toolbar');
    assert.equal(p.btn('undo').nextElementSibling.getAttribute('data-pz-action'), 'redo', 'nothing inserted into the toolbar');
    p.btn('close', p.dlg()).click(); await tick();
    assert.equal(await sh.copy('loose'), 'manual');
    const d = p.dlg();
    assert.equal(d.querySelector('textarea').value, 'loose');
    assert.equal(p.doc.activeElement, d.querySelector('textarea'));
    p.btn('close', d).click(); await tick();
  }
});

// ================================================================================================================ win
test('win: stats, Copy result and Next, __qa.state solved, revealed has no share', async () => {
  let got = null;
  const p = page({ mods: ['config', 'input', 'shell'], nav: { clipboard: { writeText: (t) => { got = t; return Promise.resolve(); } } } });
  const sh = p.S.init({ title: 'T' });
  const share = p.S.shareText({ title: 'Lattice', number: 3, time: 65000, curve: [0, 0.5, 1] });
  let ran = 0;
  let res = sh.win({ stats: [{ label: 'Time', value: '1:05' }, { label: 'Moves', value: 12 }], share, link: 'https://claude.ai/x#p-AB', code: 'K7M2QX', next: { run: () => ran++ } });
  assert.equal(p.PZ.config.qa().state, 'solved');
  let d = p.dlg();
  assert.equal(d.getAttribute('data-pz-dialog'), 'win');
  assert.equal(d.querySelector('h2').textContent, 'Solved!');
  assert.deepEqual(d.querySelectorAll('dt').map((x) => x.textContent), ['Time', 'Moves']);
  assert.deepEqual(d.querySelectorAll('dd').map((x) => x.textContent), ['1:05', '12']);
  assert.ok(d.textContent.includes('Puzzle code: K7M2QX'));
  assert.equal(d.querySelector('pre').getAttribute('aria-hidden'), 'true');
  assert.equal(d.querySelector('p.pz-sr').textContent, share.alt);
  assert.ok(d.querySelector('.pz-curve'), 'the light curve from share.curve');
  assert.equal(p.doc.activeElement.getAttribute('data-pz-action'), 'next', 'focus on Next');
  assert.equal(p.doc.activeElement.textContent, 'Next puzzle');
  p.btn('copy', d).click();
  await tick(); await tick();
  assert.equal(got, share.text + '\nhttps://claude.ai/x#p-AB');
  assert.ok(d.open, 'copy keeps the panel open');
  p.btn('next', d).click();
  assert.equal(await res, 'next');
  assert.equal(ran, 1);

  res = sh.win({ share: 'Plain share', link: 'L' });
  d = p.dlg();
  assert.equal(p.doc.activeElement.getAttribute('data-pz-action'), 'copy', 'no next: focus on copy');
  p.btn('copy', d).click(); await tick(); await tick();
  assert.equal(got, 'Plain share\nL');
  d.dispatchEvent(ev('cancel'));
  assert.equal(await res, 'close', 'Escape closes');

  res = sh.win({ revealed: true, share, stats: [{ label: 'Time', value: '3:00' }] });
  d = p.dlg();
  assert.equal(d.querySelector('h2').textContent, 'Solution shown');
  assert.equal(p.btn('copy', d), null, 'no share after a reveal');
  assert.equal(d.querySelector('pre'), null);
  assert.ok(d.textContent.includes('The answer is on the board'));
  assert.equal(p.doc.activeElement.getAttribute('data-pz-action'), 'close');
  p.btn('close', d).click();
  assert.equal(await res, 'close');
  res = sh.win({ title: 'Level 3 done', next: { label: 'Level 4', run() { throw new Error('next broke'); } } });
  assert.equal(p.dlg().querySelector('h2').textContent, 'Level 3 done');
  p.btn('next').click();
  assert.equal(await res, 'next');
  assert.match(p.calls.error.join('\n'), /next broke/, 'reported, not thrown');
  // programmer errors throw before anything opens: stats as an object (an easy slip), next without run
  p.PZ.config.qa({ state: 'playing' });
  assert.throws(() => sh.win({ stats: { time: 65000, moves: 3 } }), /^TypeError: PZ\.shell\.win: stats must be an array/);
  assert.throws(() => sh.win({ next: { label: 'Go' } }), /^TypeError: PZ\.shell\.win: next\.run must be a function/);
  assert.equal(p.dlg(), null, 'no panel opened');
  assert.equal(p.PZ.config.qa().state, 'playing', '__qa untouched');
});
test('announce and setStatus: announce speaks and shows; setStatus only shows; inside a dialog speech goes into it', async () => {
  const p = page();
  const sh = p.S.init({ title: 'T' });
  sh.setStatus('3 left');
  assert.equal(sh.els.status.textContent, '3 left');
  assert.equal(p.polite(), '');
  sh.announce('Row 2 done');
  assert.equal(p.polite(), 'Row 2 done');
  assert.equal(sh.els.status.textContent, 'Row 2 done');
  sh.announce('Stop', 'assertive');
  assert.equal(p.doc.querySelector('[data-pz-live="assertive"]').textContent, 'Stop');
  const r = sh.dialog({ title: 'x' });
  sh.announce('While open');
  assert.equal(p.dlg().querySelector('[role="status"]').textContent, 'While open');
  assert.equal(p.polite(), 'Row 2 done', 'the inert page region is not used');
  p.dlg().querySelector('button').click(); await r;
  assert.throws(() => sh.announce('x', 'loud'), isErr('RangeError'));
});
test('destroy: removes the shell, closes open dialogs, stops listening', async () => {
  const p = page({ mods: ['state', 'input', 'shell'] });
  const prefs = p.PZ.state.prefs('shelltest');
  const sh = p.S.init({ title: 'T', prefs, timer: { elapsed: () => 1000 } });
  const open = sh.help();
  sh.toast('bye');
  sh.destroy();
  assert.equal(await open, null);
  assert.equal(p.doc.querySelector('.pz-shell'), null);
  assert.equal(p.doc.querySelector('dialog'), null);
  assert.equal(p.doc.querySelector('.pz-toast'), null);
  assert.ok(!p.doc.querySelector('#pz-app').classList.contains('pz-root'));
  assert.doesNotThrow(() => prefs.set('timer', false));
});

// ======================================================================= review regressions (2026-12-10, each failed first)
test('review: dialogs take focus without a fresh user activation (the viewer frame lacks focus-without-user-activation)', async () => {
  for (const dialogs of [true, false]) { // native <dialog> and the no-showModal fallback
    const p = page({ dialogs, nav: { userActivation: { isActive: false, hasBeenActive: true } } });
    p.doc.featurePolicy = { allowsFeature: () => false }; // as in the artifact frame (probe-runtime.md #49)
    const sh = p.S.init({ title: 'T' });
    const opener = p.btn('undo'); opener.focus();
    let res = sh.ask('Start again?', { ok: 'Yes' });
    assert.equal(p.doc.activeElement.textContent, 'Yes', (dialogs ? 'native' : 'fallback') + ': focus on OK');
    p.doc.activeElement.click();
    assert.equal(await res, true);
    assert.ok(p.doc.activeElement === opener, 'focus back on the opener'); // ok(===): a failing equal() would inspect the whole fake DOM
    res = sh.win({ share: 'x', next: { run() {} } });
    assert.equal(p.doc.activeElement.getAttribute('data-pz-action'), 'next', 'win: focus on Next');
    p.btn('close', p.dlg()).click(); await res;
    assert.ok(p.doc.activeElement === opener);
  }
});
test('review: init on a root that already holds a shell destroys that shell first (no leaked key listener, timer or subscriptions)', async () => {
  const p = page();
  const prefs = stubPrefs();
  let ticks = 0;
  const a = p.S.init({ title: 'A', prefs, timer: { elapsed: () => { ticks++; return 0; } } });
  const store = { text: () => 'x', subscribe: () => () => { store.off = true; } };
  a.bindStore(store);
  const b = p.S.init({ title: 'B', prefs });
  assert.equal(prefs.subs.size, 1, 'only the live shell listens to prefs');
  assert.equal(store.off, true, 'the old store binding ended');
  const before = ticks;
  await sleep(1100);
  assert.equal(ticks, before, 'the old timer interval stopped');
  b.destroy();
  const e = ev('keydown', { key: '?', target: p.doc.body }); p.doc.dispatchEvent(e);
  assert.equal(p.dlg(), null, 'no key listener left behind: "?" opens nothing');
  assert.equal(prefs.subs.size, 0);
});
test('review: bindHistory and bindStore throw on a bad argument before the current binding changes', () => {
  const p = page({ mods: ['state', 'input', 'shell'] });
  const h = p.PZ.state.history((s, a) => s + 1, 0);
  const sh = p.S.init({ title: 'T' });
  sh.bindHistory(h);
  assert.throws(() => sh.bindHistory({}), isErr('TypeError'));
  h.dispatch({});
  assert.equal(p.btn('undo').getAttribute('aria-disabled'), null, 'still bound to h');
  p.btn('undo').click();
  assert.equal(h.state, 0, 'the toolbar still falls back to h');
  let fire;
  sh.bindStore({ t: 'one', text() { return this.t; }, subscribe(f) { fire = f; return () => { fire = null; }; } });
  assert.throws(() => sh.bindStore({ text: 'x' }), isErr('TypeError'));
  assert.ok(fire, 'store still bound');
});
test('review: ask with a title is described by its message, so screen readers read the question', () => {
  const p = page();
  const sh = p.S.init({ title: 'T' });
  sh.ask('Start this puzzle again?', { title: 'Restart' });
  const d = p.dlg();
  assert.equal(p.doc.querySelector('#' + d.getAttribute('aria-labelledby')).textContent, 'Restart');
  assert.ok(d.getAttribute('aria-describedby'), 'aria-describedby set');
  assert.equal(p.doc.querySelector('#' + d.getAttribute('aria-describedby')).textContent, 'Start this puzzle again?');
});
test('review: shareText keeps the whitespace of lines that have no empty token (indented templates)', () => {
  const { S } = load(['feel', 'shell']);
  assert.equal(S.shareText({ title: 'T', template: '  {title}' }).text, '  T');
  assert.equal(S.shareText({ title: 'T', template: '{title}\n  indented {title}' }).text, 'T\n  indented T');
  assert.equal(S.shareText({ title: 'Lattice', number: 42, time: 125000, moves: 34, hints: 1 }).text, 'Lattice #42 · 2:05 · 34 moves · 1 hint', 'default unchanged');
});

test('review: programmer errors throw at the call: win share without text, help that is not an object', () => {
  const p = page();
  assert.throws(() => p.S.init({ title: 'T', help: 'Light every lamp.' }), isErr('TypeError', /help/));
  assert.equal(p.doc.querySelector('#pz-app').children.length, 0);
  const sh = p.S.init({ title: 'T' });
  assert.throws(() => sh.win({ share: { alt: 'only alt' } }), isErr('TypeError', /share/));
  assert.equal(p.dlg(), null);
});
test('review: Next puts __qa.state back to playing before next.run (the new puzzle is not solved)', async () => {
  const p = page({ mods: ['config', 'input', 'shell'] });
  const sh = p.S.init({ title: 'T' });
  let seen = null;
  const res = sh.win({ next: { run: () => { seen = p.PZ.config.qa().state; } } });
  assert.equal(p.PZ.config.qa().state, 'solved');
  p.btn('next', p.dlg()).click();
  assert.equal(await res, 'next');
  assert.equal(seen, 'playing');
  const res2 = sh.win({});
  p.btn('close', p.dlg()).click(); await res2;
  assert.equal(p.PZ.config.qa().state, 'solved', 'Close keeps solved: the board is still solved');
});
test('review: a custom haptics row is not doubled by the automatic one', async () => {
  const p = page();
  const sh = p.S.init({ title: 'T', prefs: stubPrefs(), settings: ['sound', { name: 'haptics', label: 'Buzz on moves' }] });
  sh.settings();
  const labels = p.dlg().querySelectorAll('label').map((l) => l.textContent);
  assert.deepEqual(labels, ['Sound', 'Buzz on moves']);
});
test('review: without a timer row the automatic haptics row goes before transfer and reset, not after the danger button', async () => {
  const p = page();
  const sh = p.S.init({ title: 'T', prefs: stubPrefs(), settings: ['sound', 'transfer', 'reset'], on: { exportCode: () => 'c', importCode: () => true, reset() {} } });
  sh.settings();
  const d = p.dlg();
  const order = d.querySelectorAll('label,legend,button').map((n) => n.getAttribute('data-pz-action') || n.textContent).filter((t) => t !== 'close');
  assert.deepEqual(order, ['Sound', 'Haptics', 'Transfer progress', 'copy-code', 'paste-code', 'reset']);
});
test('review: win stats items must be objects (TypeError before anything opens); the paste error describes the textarea', () => {
  const p = page({ mods: ['config', 'input', 'codes', 'shell'] });
  const sh = p.S.init({ title: 'T', prefs: stubPrefs(), settings: ['transfer'], on: { exportCode: () => 'c', importCode: () => false } });
  assert.throws(() => sh.win({ stats: [null] }), isErr('TypeError', /stats/));
  assert.equal(p.dlg(), null);
  sh.settings();
  p.btn('paste-code', p.dlg()).click();
  const pd = p.doc.querySelectorAll('dialog')[1], ta = pd.querySelector('textarea');
  p.btn('load', pd).click();
  assert.equal(p.doc.querySelector('#' + ta.getAttribute('aria-describedby')).textContent, "That code didn't work. Check that all of it was copied.");
});
test('review: a text.rows override given as a plain string is the row label (not its first letter)', () => {
  const p = page();
  const sh = p.S.init({ title: 'T', prefs: stubPrefs(), settings: ['sound', 'motion'], text: { rows: { sound: 'Audio', motion: ['Animation', 'Device', 'Less', 'More'] } } });
  sh.settings();
  assert.deepEqual(p.dlg().querySelectorAll('label,legend').map((l) => l.textContent).slice(0, 3), ['Audio', 'Animation', 'Device']);
});

// ============================================================================================ .is-down (accessibility b)
test('.is-down: shell buttons (toolbar, dialogs, toasts) and [data-pz-press] get it while held; destroy removes the listeners', async () => {
  const p = page();
  const sh = p.S.init({ title: 'T' });
  const undo = p.btn('undo'), svg = undo.childNodes[0];
  svg.dispatchEvent(ev('pointerdown', { isPrimary: true, pointerType: 'touch', button: 0 }));
  assert.ok(undo.classList.contains('is-down'), 'a press on the icon marks its button');
  p.doc.dispatchEvent(ev('pointerup', { target: undo }));
  assert.ok(!undo.classList.contains('is-down'));
  sh.help(); await tick();
  const close = p.btn('close', p.dlg());
  close.dispatchEvent(ev('keydown', { key: ' ' }));
  assert.ok(close.classList.contains('is-down'), 'Space on a dialog button');
  close.dispatchEvent(ev('keyup', { key: ' ' }));
  assert.ok(!close.classList.contains('is-down'));
  const own = p.doc.createElement('div'); own.setAttribute('data-pz-press', ''); sh.els.controls.append(own);
  own.dispatchEvent(ev('pointerdown', { isPrimary: true, pointerType: 'mouse', button: 2 }));
  assert.ok(!own.classList.contains('is-down'), 'not the right mouse button');
  own.dispatchEvent(ev('pointerdown', { isPrimary: true, pointerType: 'mouse', button: 0 }));
  assert.ok(own.classList.contains('is-down'), 'a game element opts in with data-pz-press');
  sh.destroy();
  assert.deepEqual(['pointerdown', 'pointerup', 'keydown', 'keyup'].map((t) => (p.doc.on[t] || []).length), [0, 0, 0, 0], 'no listeners left on the document');
});
