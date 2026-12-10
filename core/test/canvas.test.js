'use strict';
// Unit tests for core/src/canvas.js, the optional pz-canvas block (canvas-drawn boards under transparent cells).
// Run: node --test core/test/canvas.test.js   (node 22, no npm deps)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { fakeDocument } = require('./fake-dom.js');

const SRC = (id) => fs.readFileSync(path.join(__dirname, '..', 'src', id + '.js'), 'utf8');
const CANVAS = SRC('canvas');

function load(ids = ['input', 'canvas'], doc = fakeDocument()) {
  const calls = { random: 0, warn: [] };
  const SafeMath = Object.create(Math);
  SafeMath.random = () => { calls.random++; throw new Error('Math.random called'); };
  const ctx = { console: { warn: (...a) => calls.warn.push(a.join(' ')), error() {}, log() {} }, Math: SafeMath, document: doc };
  vm.createContext(ctx);
  for (const id of ids) vm.runInContext(SRC(id), ctx, { filename: id + '.js' });
  return { ctx, PZ: ctx.PZ, K: ctx.PZ.canvas, doc, calls };
}
// a window whose resolution media query can be fired by hand
function fakeWin(dpr) {
  const mqs = [];
  return {
    mqs, devicePixelRatio: dpr,
    matchMedia(q) { const m = { q, fns: [], addEventListener(t, f) { this.fns.push(f); }, removeEventListener(t, f) { this.fns = this.fns.filter((x) => x !== f); } }; mqs.push(m); return m; },
  };
}

test('module shape: header, node-safe load, frozen API, loading twice keeps the first copy; no Math.random', () => {
  assert.match(CANVAS.slice(0, 1200), /^\/\* PZ\.canvas:[\s\S]*\n \* API\n[\s\S]*ENGINE: games call this API; change CONFIG in the game, not this code/);
  const { K, ctx, calls } = load(['canvas'], undefined);
  assert.equal(K.version, '0.1.0');
  assert.deepEqual(Object.keys(K).sort(), ['attach', 'version']);
  assert.ok(Object.isFrozen(K));
  vm.runInContext(CANVAS, ctx);
  assert.equal(ctx.PZ.canvas, K);
  assert.match(calls.warn.join('\n'), /PZ\.canvas loaded twice/);
  assert.equal(calls.random, 0);
  assert.doesNotMatch(require('../build.js').stripComments(CANVAS), /Math\.random|innerHTML|eval\(|new Function|fetch\(|localStorage|https?:\/\//);
});

test('attach: an aria-hidden canvas, the overlay class, styles once; size() in device pixels; ctx() scaled to CSS px', () => {
  const { K, doc } = load();
  const board = doc.createElement('div'); board.clientWidth = 300; board.clientHeight = 200;
  const set = [];
  const win = fakeWin(2);
  const c = K.attach(board, { win, layout() {} });
  assert.equal(c.el.tagName, 'CANVAS');
  assert.equal(c.el.getAttribute('aria-hidden'), 'true');
  assert.ok(board.classList.contains('is-overlay'));
  assert.ok(doc.head.querySelector('style[data-pz-css="canvas"]'));
  K.attach(doc.createElement('div'), { win });
  assert.equal(doc.head.querySelectorAll('style[data-pz-css="canvas"]').length, 1, 'once per page');
  c.size(300, 200, 2);
  assert.equal(c.el.width, 600); assert.equal(c.el.height, 400);
  c.el.getContext = () => ({ setTransform: (...a) => set.push(a) });
  assert.ok(c.ctx());
  assert.deepEqual(set[0], [2, 0, 0, 2, 0, 0]);
  const bare = K.attach(doc.createElement('div'), { win });
  assert.equal(bare.ctx(), null, 'no 2D context (node): null, no throw');
});

test('a change of devicePixelRatio (zoom, another screen) re-arms the media query and calls layout; destroy stops it', () => {
  const { K, doc } = load();
  const win = fakeWin(1);
  let n = 0;
  const c = K.attach(doc.createElement('div'), { win, layout: () => n++ });
  assert.equal(win.mqs.length, 1);
  assert.equal(win.mqs[0].q, '(resolution: 1dppx)');
  win.devicePixelRatio = 2;
  win.mqs[0].fns[0]();
  assert.equal(n, 1);
  assert.equal(win.mqs[0].fns.length, 0, 'the old query is let go');
  assert.equal(win.mqs[1].q, '(resolution: 2dppx)');
  c.destroy();
  assert.equal(win.mqs[1].fns.length, 0);
  const noMq = K.attach(doc.createElement('div'), { win: {} });
  noMq.destroy(); // no matchMedia: nothing to watch, no throw
});
