// timeout 60 node --test core/test/demo.test.js
// The integration demo (core/demo/index.html) without a browser: its CONFIG passes the page's own SPEC with no errors
// and no warnings, the error messages a remixer would see, the engine (seeded, fair, deterministic, hints that never
// mislead), the off-thread fallback giving the same board, and the inlined core matching core/dist/pz-core.js. The story
// variant core/demo/story.html: the same core, engine and game, plus CONFIG.story and the optional pz-story block
// (core/dist/pz-story.inline.js); its story passes PZ.story.check, and without the block it is not checked and is silent.
// Scripts run in one node:vm context with a Math.random tripwire, as probes/qa-harness/engine-loader.js does.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const CORE = path.join(__dirname, '..');
const HTML = fs.readFileSync(path.join(CORE, 'demo', 'index.html'), 'utf8');
const STORY_HTML = fs.readFileSync(path.join(CORE, 'demo', 'story.html'), 'utf8');
const script = (html, id) => {
  const m = new RegExp('<script id="' + id + '">([\\s\\S]*?)</script>').exec(html);
  if (!m) throw new Error('no <script id="' + id + '">');
  return m[1];
};
function load(html = HTML, ids = ['config', 'pz-core', 'engine']) { // -> the vm context's global
  const logs = [];
  const ctx = vm.createContext({ console: { log() {}, warn: (...a) => logs.push(a.join(' ')), error: (...a) => logs.push(a.join(' ')) },
    performance, setTimeout, clearTimeout, structuredClone, queueMicrotask });
  vm.runInContext('Math.random = () => { throw new Error("Math.random was called"); };', ctx);
  for (const id of ids) vm.runInContext(script(html, id), ctx, { filename: 'demo#' + id });
  ctx.__logs = logs;
  return ctx;
}
const G = load();
const { PZ, Engine } = G;
const CONFIG = vm.runInContext('CONFIG', G);
const plain = (x) => JSON.parse(JSON.stringify(x)); // vm-realm arrays and objects -> this realm, for deepEqual
const check = (cfg, g = G) => plain(g.PZ.config.check(cfg, g.Engine.SPEC));
const edit = (fn) => { const c = JSON.parse(JSON.stringify(CONFIG)); fn(c); return c; };

test('the shipped CONFIG passes the SPEC with no errors and no warnings', () => {
  const r = check(CONFIG);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
  assert.equal(r.ok, true);
  assert.ok(Object.isFrozen(G.PZ.config.check(CONFIG, Engine.SPEC).value.rules));
});

test('the commented-out bad CONFIG line gives the readable size message', () => {
  const html = HTML.replace('// CONFIG.rules.size = 12;', 'CONFIG.rules.size = 12;');
  assert.notEqual(html, HTML, 'the demo keeps its commented-out bad line');
  const g = load(html), r = check(vm.runInContext('CONFIG', g), g);
  assert.deepEqual(r.errors, ['CONFIG.rules.size must be a whole number from 4 to 7. It is 12.']);
});

test('remix mistakes give one plain message each, with the path and the fix', () => {
  const cases = [
    [(c) => { c.levels[1].id = 'sailboat'; }, /^CONFIG\.levels\[1\]\.id repeats "sailboat"\. Each one must be different\.$/],
    [(c) => { c.levels[0].picture = ['.#.#.', '#####', '#####', '.###.', '..#..']; }, /^CONFIG\.levels\[0\]\.picture cannot be solved by plain logic/],
    [(c) => { c.levels[0].picture.pop(); }, /^CONFIG\.levels\[0\]\.picture must be 5 rows of 5 characters, to match rules\.size\.$/],
    [(c) => { c.levels[0].picture[0] = '..x..'; }, /^CONFIG\.levels\[0\]\.picture\[0\] must be a row of "\." \(clear\) and "#" \(shaded\)\. It is "\.\.x\.\."\.$/],
    [(c) => { c.text.daily = 'Daily puzzle'; }, /^CONFIG\.text\.daily must keep \{n\}\.$/],
    [(c) => { delete c.text.title; }, /^CONFIG\.text\.title is missing\. Add one, for example: title: "Shade count"\.$/],
    [(c) => { c.theme.light = { ink: 'red' }; }, /^CONFIG\.theme\.light has ink: "red"\. Each colour must look like "#3a7bd5"\.$/],
    [(c) => { c.theme.dark = { inc: '#000000' }; }, /^CONFIG\.theme\.dark has "inc", which is not a colour name this page uses/],
    [(c) => { c.theme.ground = 'grass'; }, /^CONFIG\.theme\.ground must be one of "tint", "white", "field"\. It is "grass"\./],
    [(c) => { c.shareUrl = 'http://example.com'; }, /^CONFIG\.shareUrl must be empty, or the https:\/\/ address of the published page\./],
    [(c) => { c.rules.density = '0.5'; }, /^CONFIG\.rules\.density must be a number from 0\.3 to 0\.7\. It is "0\.5"\.$/],
  ];
  for (const [fn, re] of cases) {
    const r = check(edit(fn));
    assert.equal(r.ok, false, String(re));
    assert.equal(r.errors.length, 1, r.errors.join('\n'));
    assert.match(r.errors[0], re);
  }
  const typo = check(edit((c) => { c.rules.sise = 6; }));
  assert.equal(typo.ok, true);
  assert.deepEqual(typo.warnings, ['CONFIG.rules.sise is not a setting this game reads. Did you mean "size"?']);
});

test('engine: the daily board is pinned (a determinism lock across node and browsers)', () => {
  const seed = PZ.rng.daily.seed('shade-count', 1, '2026-12-10', 'n5');
  assert.equal(seed, 'shade-count:g1:daily:2026-12-10:n5');
  const p = Engine.generate(PZ.rng.create(seed), 5, 0.5);
  assert.equal(p.sol.join(''), '1000100001110000011000000');
  assert.equal(p.clue.map((v) => (v == null ? '.' : v)).join(''), '1.0.2...2..33...3.2.0....');
});

test('engine: every generated board is solved by plain logic, has one answer, and is deterministic', () => {
  for (const n of [4, 5, 6, 7]) for (let s = 0; s < 60; s++) {
    const seed = 'shade-count:g1:' + n + ':p:T' + s;
    const a = Engine.generate(PZ.rng.create(seed), n, 0.5), b = Engine.generate(PZ.rng.create(seed), n, 0.5);
    assert.deepEqual(plain(a), plain(b));
    assert.deepEqual(plain(Engine.logic(n, a.clue)), plain(a.sol), seed);
    assert.ok(a.clue.some((v) => v != null) && a.clue.some((v) => v == null), 'some numbers dropped, some kept');
  }
  for (const l of CONFIG.levels) {
    const p = Engine.fromPicture(PZ.rng.create('shade-count:g1:5:l:' + l.id), l.picture);
    assert.deepEqual(plain(Engine.logic(5, p.clue)), plain(p.sol), l.id);
  }
});

test('engine: apply toggles, marks, paints, refuses moves off the board, and never mutates', () => {
  const s0 = Object.freeze(new Array(25).fill(0));
  const s1 = Engine.apply(s0, { type: 'tap', r: 1, c: 2 });
  assert.equal(s1[7], 1);
  assert.equal(Engine.apply(s1, { type: 'tap', r: 1, c: 2 })[7], 0);
  assert.equal(Engine.apply(s1, { type: 'mark', r: 1, c: 2 })[7], 2);
  assert.equal(Engine.apply(s1, { type: 'set', r: 1, c: 2, v: 1 }), s1, 'same value: the same state, so history records nothing');
  assert.equal(Engine.apply(s0, { type: 'tap', r: 5, c: 0 }), null);
  assert.equal(Engine.apply(s0, { type: 'set', r: 0, c: 0, v: 3 }), null);
  assert.equal(Engine.apply(s0, { type: 'jump', r: 0, c: 0 }), null);
  assert.equal(s0.every((v) => v === 0), true);
});

test('engine: following the hints from any wrong board always reaches the answer', () => {
  for (let s = 0; s < 80; s++) {
    const n = 4 + (s % 4), rng = PZ.rng.create('hint-walk:' + s), puz = Engine.generate(PZ.rng.create('h' + s), n, 0.5);
    let st = new Array(n * n).fill(0).map(() => rng.int(3)); // a messy start: random shading and marks
    let steps = 0;
    for (let h; (h = Engine.hint(st, puz));) {
      assert.ok(++steps <= 2 * n * n, 'hints converge');
      const r = Math.floor(h.i / n), c = h.i % n, before = st[h.i];
      if (h.kind === 'wrongShade') assert.equal(puz.sol[h.i], 0);
      if (h.kind === 'wrongMark') assert.equal(puz.sol[h.i], 1);
      if (h.kind === 'shade') { assert.equal(puz.sol[h.i], 1, 'a shade hint is right'); assert.equal(before, 0); }
      if (h.kind === 'clear') { assert.equal(puz.sol[h.i], 0, 'a clear hint is right'); assert.equal(before, 0); }
      st = Engine.apply(st, h.kind === 'shade' ? { type: 'set', r, c, v: 1 } : h.kind === 'clear' ? { type: 'mark', r, c } : { type: 'set', r, c, v: h.kind === 'wrongMark' ? 1 : 0 });
    }
    assert.equal(Engine.isSolved(st, puz.sol), true);
  }
});

test('engine: conflict and satisfied follow the numbers', () => {
  const puz = Engine.generate(PZ.rng.create('shade-count:g1:daily:2026-12-10:n5'), 5, 0.5);
  const blank = new Array(25).fill(0);
  assert.deepEqual(plain(Engine.satisfied(puz.sol, puz.clue)), { done: 7, total: 7 }, 'the two 0s are left out of the count');
  assert.deepEqual(plain(Engine.satisfied(new Array(25).fill(0), puz.clue)), { done: 0, total: 7 }, 'jury-2 fix 8: a fresh board counts 0');
  assert.equal(puz.clue.some((v, k) => Engine.conflict(puz.sol, puz.clue, k)), false);
  assert.equal(puz.clue.some((v, k) => Engine.conflict(blank, puz.clue, k)), false, 'a blank board has no conflict yet');
  const full = new Array(25).fill(1);
  assert.equal(Engine.conflict(full, puz.clue, 0), true, 'the 1 in the corner sees 4 shaded tiles');
});

test('history replay of a played log rebuilds the board (what a reload does)', () => {
  const puz = Engine.generate(PZ.rng.create('replay'), 5, 0.5), h = PZ.state.history(Engine.apply, new Array(25).fill(0), { limit: 5 });
  h.beginStroke(); for (let c = 0; c < 5; c++) h.dispatch({ type: 'set', r: 2, c, v: 1 }); h.endStroke();
  for (let i = 0; i < 25; i++) if (puz.sol[i]) h.dispatch({ type: 'tap', r: Math.floor(i / 5), c: i % 5 });
  h.undo(); h.undo();
  const h2 = PZ.state.history(Engine.apply, new Array(25).fill(0));
  assert.equal(h2.replay(JSON.parse(JSON.stringify(h.log())), JSON.parse(JSON.stringify(h.redoLog()))).ok, true);
  assert.deepEqual(plain(h2.state), plain(h.state));
  assert.equal(h2.canRedo, true);
});

test('off-thread generation (node fallback) gives the same board as a direct run', async () => {
  const fn = vm.runInContext('(function (x) { return Engine.generate(PZ.rng.create(x.seed), x.n, x.density); })', G);
  const input = { seed: 'shade-count:g1:5:p:K7M2QX', n: 5, density: 0.5 };
  const off = await PZ.rng.offThread(fn, input, { scripts: ['pz-core', 'engine'] });
  assert.deepEqual(JSON.parse(JSON.stringify(off)), JSON.parse(JSON.stringify(Engine.generate(PZ.rng.create(input.seed), 5, 0.5))));
});

test('the inlined core is core/dist/pz-core.inline.js (same body hash), loads once, and has the remix markers', () => {
  const inl = script(HTML, 'pz-core'), dist = fs.readFileSync(path.join(CORE, 'dist', 'pz-core.inline.js'), 'utf8');
  const sha = (t) => (/== CORE pz-core [\w.-]+ inline sha256:([0-9a-f]{16}) ==/.exec(t) || [])[1];
  assert.ok(sha(dist), 'dist banner has the hash');
  assert.equal(sha(inl), sha(dist));
  assert.equal(inl.trim().replace(/built [\w-]+\./, ''), dist.trim().replace(/built [\w-]+\./, ''));
  assert.match(inl, /\/\* == END CORE == \*\//);
  for (const marker of ['/* == CONFIG ==', '/* == ENGINE ==', '/* == GAME ==', '\nREMIX GUIDE:', '/* == END CORE == */']) assert.equal(HTML.split(marker).length - 1, 1, marker + ' appears once');
  assert.deepEqual(plain(G.__logs), [], 'no warnings or errors while loading');
});

test('head: doctype, lang, viewport, a short <title>, then claude:search right after it, guide within budget', () => {
  assert.match(HTML, /^<!DOCTYPE html>\n<html lang="en">/);
  assert.match(HTML, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
  const m = /<title>([^<]+)<\/title>\n<meta name="claude:search" content="([^"]+)">/.exec(HTML);
  assert.ok(m, 'claude:search follows <title>');
  assert.ok(m[1].split(' ').length >= 2 && m[1].split(' ').length <= 4, 'title of 2-4 words');
  assert.ok(m[2].length < 600, 'claude:search under 600 characters');
  const sentences = m[2].split(/(?<=\.)\s+/).length;
  assert.ok(sentences >= 2 && sentences <= 4, 'claude:search of 2-4 sentences (' + sentences + ')');
  const guide = /<!--\nREMIX GUIDE:[\s\S]*?-->/.exec(HTML)[0];
  assert.ok(guide.split('\n').length - 2 <= 40, 'guide at most 40 lines');
  assert.ok(guide.length <= 3000, 'guide at most 3000 characters (' + guide.length + ')');
  assert.ok(HTML.indexOf('REMIX GUIDE') < 8192, 'the guide starts in the first 8 KB');
  const { stripComments } = require('../build.js');
  for (const id of ['config', 'engine', 'game']) {
    const code = stripComments(script(HTML, id)); // a URL with a host would be a fetch target; "https://" in hints is fine
    assert.doesNotMatch(code, /Math\.random|\.innerHTML|(?<![\w$.])(alert|confirm|prompt)\s*\(|window\.open|https?:\/\/[\w-]+\.[\w.-]+|localStorage|Date\.now|new Date/, id + ': no blocked or unseeded APIs');
  }
});

// ============================================================================ the story variant (core/demo/story.html)
test('story.html: the same core, engine and game as index.html; its pz-story block is core/dist/pz-story.inline.js, right after the core', () => {
  for (const id of ['pz-core', 'engine', 'game']) assert.equal(script(STORY_HTML, id), script(HTML, id), id + ' is the same in both pages');
  assert.doesNotMatch(HTML, /<script id="pz-story">/, 'index.html carries no story block');
  const blk = script(STORY_HTML, 'pz-story'), dist = fs.readFileSync(path.join(CORE, 'dist', 'pz-story.inline.js'), 'utf8');
  const sha = (t) => (/== STORY pz-story [\w.-]+ inline sha256:([0-9a-f]{16}) ==/.exec(t) || [])[1];
  assert.ok(sha(dist), 'dist banner has the hash');
  assert.equal(sha(blk), sha(dist));
  assert.equal(blk.trim().replace(/built [\w-]+\./, ''), dist.trim().replace(/built [\w-]+\./, ''));
  const at = ['config', 'pz-core', 'pz-story', 'engine', 'game'].map((id) => STORY_HTML.indexOf('<script id="' + id + '">'));
  assert.deepEqual([...at].sort((a, b) => a - b), at, 'config, pz-core, pz-story, engine, game');
  assert.match(STORY_HTML.slice(STORY_HTML.indexOf('/* == END CORE == */')), /^\/\* == END CORE == \*\/\n<\/script>\n\n<script id="pz-story">\n/, 'the story block follows the core block');
  for (const marker of ['/* == END CORE == */', '/* == END STORY == */', '\nREMIX GUIDE:', '\n  CONFIG.story    mode']) assert.equal(STORY_HTML.split(marker).length - 1, 1, marker + ' appears once');
});

test('story.html: CONFIG passes the SPEC and PZ.story.check with no errors and no warnings; without the block, no story and still no warnings', () => {
  const g = load(STORY_HTML, ['config', 'pz-core', 'pz-story', 'engine']), cfg = vm.runInContext('CONFIG', g);
  const r = check(cfg, g);
  assert.deepEqual([r.errors, r.warnings], [[], []]);
  assert.deepEqual([r.story.errors, r.story.warnings, r.story.mode], [[], [], 'full']);
  assert.deepEqual(plain(g.__logs), [], 'no warnings or errors while loading both blocks');
  assert.equal(plain(cfg.levels.map((l) => l.beats.length)).join(), '3,2,1');
  const bare = load(STORY_HTML, ['config', 'pz-core', 'engine']), r2 = check(vm.runInContext('CONFIG', bare), bare);
  assert.deepEqual(r2.errors, []);
  assert.deepEqual(r2.warnings, []);
  assert.equal(r2.story, undefined, 'no PZ.story: the story is neither checked nor run');
  assert.deepEqual(plain(bare.__logs), [], 'the core alone loads a story CONFIG with no warnings or errors');
  // index.html with the story block pasted in: no story in CONFIG, so nothing changes
  const both = load(HTML.replace('<script id="engine">', () => '<script id="pz-story">' + script(STORY_HTML, 'pz-story') + '</script>\n<script id="engine">'), ['config', 'pz-core', 'pz-story', 'engine']);
  const r3 = check(vm.runInContext('CONFIG', both), both);
  assert.deepEqual([r3.errors, r3.warnings, r3.story], [[], [], undefined]);
});

test('story.html: story mistakes turn the story off with a CONFIG path and one Fix, never the puzzle', () => {
  const g = load(STORY_HTML, ['config', 'pz-core', 'pz-story', 'engine']), cfg = vm.runInContext('CONFIG', g);
  const c = JSON.parse(JSON.stringify(cfg));
  c.levels[0].beats[1].key = '0.6';
  c.levels[2].beats[0].who = 'keepr';
  const r = check(c, g);
  assert.equal(r.ok, true, 'the puzzle still plays');
  assert.equal(r.story.mode, 'off');
  assert.deepEqual(r.story.errors, [
    'CONFIG.levels[0].beats[1].key "0.6" is not a progress mark. Fix: use "0.25", "0.5" or "0.75".',
    'CONFIG.levels[2].beats[0].who "keepr" is not in story.cast. Fix: did you mean "keeper"?',
  ]);
});
