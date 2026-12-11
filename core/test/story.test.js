'use strict';
// Unit tests for core/src/story.js. Run: node --test core/test/story.test.js   (node 22, no npm deps)
// Covers C12: check() (shape, keys, cast, lengths, links, ~~, sealed, spoilers, messages "CONFIG.path problem. Fix: …"),
// mode(), beats(), journal(), markup(), norm(), seal()/open() (WebCrypto; a fixture sealed by the Marrowby game opens),
// run() with seen beats and the return day kept through PZ.state.storage, the Story pref lowering the mode live, the
// default shell rendering (Skip story, <s> with a hidden prefix) and the show() callback; config.check integration.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SRC = (id) => fs.readFileSync(path.join(__dirname, '..', 'src', id + '.js'), 'utf8');
const STORY = SRC('story');
const J = (v) => JSON.parse(JSON.stringify(v));

function load(ids = ['story'], globals = {}) {
  const calls = { random: 0, warn: [], error: [] };
  const SafeMath = Object.create(Math);
  SafeMath.random = () => { calls.random++; throw new Error('Math.random called'); };
  const ctx = {
    console: { warn: (...a) => calls.warn.push(a.map(String).join(' ')), error: (...a) => calls.error.push(a.map(String).join(' ')), log() {} },
    Math: SafeMath, setTimeout, clearTimeout, TextEncoder, TextDecoder, crypto: globalThis.crypto, btoa, atob,
  };
  Object.defineProperties(ctx, Object.getOwnPropertyDescriptors(globals));
  vm.createContext(ctx);
  for (const id of ids) vm.runInContext(SRC(id), ctx, { filename: id + '.js' });
  return { ctx, PZ: ctx.PZ, S: ctx.PZ.story, calls };
}
const memStorage = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };

// A small, valid story CONFIG in the narrative §5.2 shape
const CFG = () => ({
  lang: 'en',
  story: { mode: 'full', cast: [{ id: 'marsh', name: 'O. Marsh' }, { id: 'abara', name: 'Mrs Abara' }], setting: { place: 'Marrowby Halt' } },
  episodes: [{
    id: 'seed-tray', hook: 'Five lost things hang at the halt tonight.', short: 'The hooks are sorted before the last train.',
    beats: [
      { id: 'open', on: 'start', text: 'Your first night at the halt. The clerk before you has gone home.' },
      { id: 'abara', on: 'unit', key: 'hook-1', who: 'abara', text: 'Mrs Abara takes her umbrella with a nod.' },
      { id: 'slip', on: 'mistake', once: true, who: 'marsh', text: 'The logbook says to read my ~~last~~ line again.' },
      { id: 'half', on: 'progress', key: '0.5', text: 'Halfway. The kettle clicks off.' },
      { id: 'dawn', on: 'solved', text: 'Dawn comes up over the platform.\n\nThe seedlings wait on the sill.', alt: 'Dawn over the platform.' },
      { id: 'helped', on: 'revealed', text: 'The board fills in. The night is over.' },
    ],
  }],
});
const OPTS = { keys: (it) => ['hook-1', 'hook-2', 'hook-3', 'hook-4', 'hook-5'], labels: () => ['umbrella', 'cake tin', 'violin case'], reveals: (it, key) => (key === 'hook-1' ? ['umbrella'] : []) };

// ============================================================================================================ static
test('static: header names the module, lists the API, ends with the ENGINE line; one IIFE; no forbidden APIs', () => {
  const head = STORY.slice(0, STORY.indexOf('*/'));
  assert.match(head, /^\/\* PZ\.story:/);
  assert.match(head, /\n \* API\n/);
  assert.match(head, /ENGINE: games call this API; change CONFIG in the game, not this code/);
  for (const name of ['check', 'mode', 'run', 'beats', 'journal', 'markup', 'norm', 'seal', 'open', 'deterrence, not security']) assert.ok(head.includes(name), name);
  assert.match(STORY, /\(function \(PZ\) \{\n  'use strict';\n  if \(PZ\.story\)/);
  assert.match(STORY.trimEnd(), /\}\)\(globalThis\.PZ = globalThis\.PZ \|\| \{\}\);$/);
  const code = require('../build.js').stripComments(STORY);
  for (const bad of ['Math.random', '.innerHTML', 'outerHTML', 'insertAdjacentHTML', 'eval(', 'new Function', 'fetch(', 'XMLHttpRequest', 'localStorage', 'Marrowby', 'games/']) assert.ok(!code.includes(bad), bad);
  assert.deepEqual(code.match(/https?:\/\/[^\s'"]+/g), null, 'no URLs in code (the URL check is a pattern)');
});
test('static: node-safe load (no window or document read), frozen exports, version, loading twice warns', () => {
  const trap = {};
  for (const k of ['window', 'document', 'navigator', 'localStorage', 'location']) Object.defineProperty(trap, k, { get() { throw new Error(k + ' read at load'); } });
  const { S, PZ, ctx, calls } = load(['story'], trap);
  assert.equal(S.version, '0.2.1');
  assert.deepEqual(Object.keys(S).sort(), ['CAPS', 'TEXT', 'TRIGGERS', 'beats', 'chapter', 'check', 'journal', 'logbook', 'markup', 'mode', 'norm', 'open', 'prose', 'roman', 'run', 'seal', 'style', 'version']);
  assert.ok(Object.isFrozen(S) && Object.isFrozen(S.TRIGGERS) && Object.isFrozen(S.CAPS) && Object.isFrozen(S.TEXT));
  assert.deepEqual(J(S.TRIGGERS), { start: 'card', unit: 'card', node: 'card', progress: 'inline', mistake: 'inline', hint: 'inline', idle: 'inline', return: 'inline', solved: 'ending', revealed: 'ending' });
  vm.runInContext(STORY, ctx);
  assert.equal(PZ.story, S);
  assert.match(calls.warn.join('\n'), /PZ\.story loaded twice/);
  assert.equal(calls.random, 0);
});

// ============================================================================================================= check
test('check: absent story is off with nothing to say; a valid story is clean', () => {
  const { S } = load(['config', 'story']);
  assert.deepEqual(J(S.check({ puzzles: [{ id: 'a' }] })), { errors: [], warnings: [], mode: 'off' });
  assert.deepEqual(J(S.check(CFG(), OPTS)), { errors: [], warnings: [], mode: 'full' });
  const c = CFG(); c.story.mode = 'short';
  assert.deepEqual(J(S.check(c, OPTS)), { errors: [], warnings: [], mode: 'short' });
  delete c.story.mode;
  assert.equal(S.check(c, OPTS).mode, 'full', 'mode defaults to full');
});
test('check: the story.md §5 messages, word for word', () => {
  const { S } = load(['config', 'story']);
  const run = (f, o = OPTS) => { const c = CFG(); f(c); return S.check(c, o); };
  let r = run((c) => { c.story.mode = 'on'; });
  assert.deepEqual(J(r.errors), ['CONFIG.story.mode is "on". Fix: use "full", "short" or "off".']);
  assert.equal(r.mode, 'off', 'errors turn the story off');
  r = run((c) => { c.episodes[0].beats[1].key = 'hook-6'; });
  assert.deepEqual(J(r.errors), ['CONFIG.episodes[0].beats[1].key "hook-6" is not a unit of this puzzle. Fix: use one of hook-1, hook-2, hook-3, hook-4, hook-5. Did you mean "hook-1"?']);
  r = run((c) => { c.episodes[0].beats[1].who = 'abarra'; });
  assert.deepEqual(J(r.errors), ['CONFIG.episodes[0].beats[1].who "abarra" is not in story.cast. Fix: did you mean "abara"?']);
  r = run((c) => { c.episodes[0].beats[1].text = Array(74).fill('word').join(' ').slice(0, 319); });
  assert.match(r.errors[0], /^CONFIG\.episodes\[0\]\.beats\[1\]\.text is \d+ words; the limit is 60\. Fix: cut \d+ words or split it into two beats\.$/);
  r = run((c) => { c.episodes[0].beats[1].text = 'Mrs Abara takes the violin case.'; });
  assert.deepEqual(J(r.warnings), ['CONFIG.episodes[0].beats[1].text mentions "violin case", which hook-1 does not reveal. Fix: move the line to the beat that reveals it, or remove the word.']);
  assert.deepEqual(J(r.errors), [], 'a spoiler is a warning');
  r = run((c) => { c.episodes[0].beats[3].text = 'Halfway. The umbrella dries.'; });
  assert.deepEqual(J(r.warnings), ['CONFIG.episodes[0].beats[3].text mentions "umbrella" before the puzzle is solved. Fix: keep notes during play free of answers.']);
  r = run((c) => { c.story.cats = []; c.episodes[0].beats[0].txet = 'x'; });
  assert.deepEqual(J(r.warnings), ['CONFIG.story.cats is not a story setting. Fix: did you mean "cast"?', 'CONFIG.episodes[0].beats[0].txet is not a beat setting. Fix: did you mean "text"?']);
  r = run((c) => { c.episodes[0].beats[0].on = 'begin'; c.episodes[0].beats[2].on = 'mistakes'; });
  assert.equal(r.errors[0], 'CONFIG.episodes[0].beats[0].on is "begin", which this game never fires. Fix: use one of start, unit, node, progress, mistake, hint, idle, return, solved, revealed.');
  assert.match(r.errors[1], /is "mistakes", which this game never fires\. Fix: use one of .*\. Did you mean "mistake"\?$/, 'one Fix per message, as in story.md');
  for (const m of [...r.errors, ...r.warnings]) assert.match(m, /^CONFIG\.[\w.[\]]+ .+[.?]( Fix: .+)?$/, 'path, problem, fix');
  for (const m of [...r.errors, ...r.warnings]) assert.ok(m.split('Fix:').length <= 2, 'at most one Fix: ' + m);
});
test('check: shape, ids, cast, serial, after, triggers the engine declares, keys, text rules', () => {
  const { S } = load(['story']); // without config: no "did you mean", still every message
  const run = (f, o = OPTS) => { const c = CFG(); f(c); return J(S.check(c, o)); };
  assert.deepEqual(J(S.check({ story: 'on', puzzles: [] }).errors), ['CONFIG.story must be an object such as { mode: "full", cast: [] }. Fix: remove it to play without a story.']);
  assert.deepEqual(run((c) => { c.story.cats = 1; }).warnings, ['CONFIG.story.cats is not a story setting. Fix: delete it.']);
  const e = (f, o) => run(f, o).errors;
  assert.deepEqual(e((c) => { c.story.cast = 'marsh'; }), ['CONFIG.story.cast must be a list like [{ id: "marsh", name: "O. Marsh" }].', 'CONFIG.episodes[0].beats[1].who "abara" is not in story.cast. Fix: add them to story.cast or remove who.', 'CONFIG.episodes[0].beats[2].who "marsh" is not in story.cast. Fix: add them to story.cast or remove who.']);
  assert.deepEqual(e((c) => { c.story.cast.push({ id: 'Marsh!', name: 'X' }, { id: 'abara', name: 'Y' }, { id: 'z', name: 'o. marsh' }); }), [
    'CONFIG.story.cast[2].id must be lowercase letters, digits and hyphens, 1 to 30 long. Fix: use an id such as "marsh".',
    'CONFIG.story.cast[3].id repeats "abara". Fix: give each person their own id.',
    'CONFIG.story.cast[4].name repeats "o. marsh", the name of story.cast[0]. Fix: give each person a different name.']);
  assert.deepEqual(e((c) => { c.story.serial = { id: 'marrowby', start: '2027-02-30', every: 0 }; }), [
    'CONFIG.story.serial.start is "2027-02-30", which is not a real date. Fix: write it as "2027-01-27".', 'CONFIG.story.serial.every must be a whole number of days from 1 to 60.']);
  assert.deepEqual(e((c) => { c.story.serial = { id: 'marrowby', start: '2027-01-27', every: 14 }; c.story.after = { prompt: 'Leave a line', keep: 'device' }; }), []);
  assert.deepEqual(e((c) => { c.story.after = { prompt: '' }; }), ['CONFIG.story.after.prompt must be text of 1 to 90 characters.']);
  assert.deepEqual(e((c) => { c.story.after = { prompt: 'Leave a line', keep: 'cloud' }; }), ['CONFIG.story.after.keep is "cloud". Fix: use "device"; lines stay on the player\'s device.']);
  assert.deepEqual(e((c) => { c.story.after = { prompt: 'Leave a line', keep: 'device', max: 90 }; }), [], '0.2.1: after.max, 1 to 90');
  assert.deepEqual(e((c) => { c.story.after = { prompt: 'Leave a line', max: 91 }; }), ['CONFIG.story.after.max must be a whole number from 1 to 90.']);
  assert.deepEqual(e((c) => { c.episodes[0].beats[1].id = 'open'; c.episodes[0].beats[2].id = 'Slip'; }), ['CONFIG.episodes[0].beats[1].id repeats "open". Fix: give each beat its own id.', 'CONFIG.episodes[0].beats[2].id must be lowercase letters, digits and hyphens, 1 to 30 long. Fix: use an id such as "dawn".']);
  assert.deepEqual(e((c) => {}, { ...OPTS, triggers: ['start', 'unit', 'progress', 'solved', 'revealed'] }), ['CONFIG.episodes[0].beats[2].on is "mistake", which this game never fires. Fix: use one of start, unit, progress, solved, revealed.']);
  assert.deepEqual(e((c) => { c.episodes[0].beats[3].key = 0.4; }), ['CONFIG.episodes[0].beats[3].key 0.4 is not a progress mark. Fix: use "0.25", "0.5" or "0.75".']);
  assert.deepEqual(e((c) => { c.episodes[0].beats[1].key = 'b'; }, { keys: () => ['a'] }), ['CONFIG.episodes[0].beats[1].key "b" is not a unit of this puzzle. Fix: use a.']);
  assert.deepEqual(e((c) => { delete c.episodes[0].beats[1].key; }, {}), ['CONFIG.episodes[0].beats[1].key is missing. Fix: name the unit this beat follows.'], 'no keys(): any key, but one is needed');
  assert.deepEqual(run((c) => { c.episodes[0].beats[0].key = 'x'; }).warnings, ['CONFIG.episodes[0].beats[0].key is ignored: only unit, node and progress beats have a key.']);
  assert.deepEqual(e((c) => { c.episodes[0].beats[0].text = 'See https://example.com for ~~more'; }), ['CONFIG.episodes[0].beats[0].text contains a web address. Fix: story text holds no links.', 'CONFIG.episodes[0].beats[0].text has an unclosed ~~. Fix: write a crossed-out word as ~~word~~.']);
  assert.deepEqual(e((c) => { c.episodes[0].beats[0].sealed = 'v1:a:b:c'; }), ['CONFIG.episodes[0].beats[0] needs either text or sealed (not both). Fix: add text: "…".', ]);
  assert.deepEqual(e((c) => { delete c.episodes[0].beats[4].text; c.episodes[0].beats[4].sealed = 'v2:secret'; }), ['CONFIG.episodes[0].beats[4].sealed is not a sealed text ("v1:salt:iv:text"). Fix: seal the ending again, or write it as text: "…".']);
  assert.deepEqual(run((c) => { delete c.episodes[0].beats[0].text; c.episodes[0].beats[0].sealed = 'v1:a:b:c'; }).warnings, ['CONFIG.episodes[0].beats[0].sealed is sealed, but only solved and revealed beats open from the solved board. Fix: use text.']);
  assert.deepEqual(e((c) => { c.episodes[0].beats[4].text = 'One.\n\nTwo.\n\nThree.'; }), ['CONFIG.episodes[0].beats[4].text has 3 cards; an ending has at most 2. Fix: join or cut a card.']);
  assert.deepEqual(e((c) => { c.episodes[0].beats[4].text = Array(61).fill('w').join(' '); }), ['CONFIG.episodes[0].beats[4].text has a card of 61 words; a card holds at most 60. Fix: cut 1 words.']);
  assert.deepEqual(e((c) => { c.episodes[0].hook = 'one two three four five six seven eight nine ten eleven twelve thirteen'; }), ['CONFIG.episodes[0].hook is 13 words; the limit is 12. Fix: cut 1 words.']);
  assert.deepEqual(e((c) => { c.episodes[0].beats[3].text = 'x'.repeat(91); }), ['CONFIG.episodes[0].beats[3].text is 91 characters; the limit is 90. Fix: cut 1 characters.']);
  assert.deepEqual(e((c) => { c.episodes[0].beats[0].alt = ''; c.episodes[0].beats[0].log = 'y'.repeat(93); }), ['CONFIG.episodes[0].beats[0].alt must be text.', 'CONFIG.episodes[0].beats[0].log is 93 characters; the limit is 92. Fix: cut 1 characters.']);
  assert.deepEqual(e((c) => { c.episodes[0].beats = { open: 1 }; }), ['CONFIG.episodes[0].beats must be a list of beats.']);
  assert.deepEqual(e((c) => { delete c.episodes[0].beats[0].id; c.story.cast[0] = { name: 'Nobody' }; }), ['CONFIG.story.cast[0].id must be lowercase letters, digits and hyphens, 1 to 30 long. Fix: use an id such as "marsh".', 'CONFIG.episodes[0].beats[0].id must be lowercase letters, digits and hyphens, 1 to 30 long. Fix: use an id such as "dawn".', 'CONFIG.episodes[0].beats[2].who "marsh" is not in story.cast. Fix: add them to story.cast or remove who.'], 'a missing id is not the id "undefined"');
  assert.deepEqual(e((c) => { c.episodes[0].beats.push(null); }), ['CONFIG.episodes[0].beats[6] must be an object like { id: "open", on: "start", text: "…" }.']);
  const big = (c) => { for (let i = 0; i < 9; i++) c.episodes[0].beats.push({ id: 'b' + i, on: 'unit', key: 'hook-2', text: Array(55).fill('w').join(' ') }); };
  assert.match(e(big).pop(), /^CONFIG\.episodes\[0\] has \d+ story words; a puzzle holds at most 450\. Fix: cut \d+ words\.$/);
  const w = run((c) => { c.episodes[0].beats.splice(4, 1); delete c.episodes[0].hook; }).warnings;
  assert.deepEqual(w, ['CONFIG.episodes[0].hook is missing, so this puzzle opens with no story line. Fix: add a hook of at most 12 words.', 'CONFIG.episodes[0].beats has no "solved" beat, so the default win line shows. Fix: add { id: "dawn", on: "solved", text: "…" }.']);
  assert.deepEqual(run((c) => { c.story.mode = 'short'; delete c.episodes[0].short; }).warnings, ['CONFIG.episodes[0].short is missing, so short mode shows the default solve line. Fix: add one sentence of at most 90 characters.']);
  assert.deepEqual(J(S.check({ story: {}, levels: [{ beats: [{ id: 'a', on: 'start', text: 'Hi there.' }], hook: 'Go.' }] })), { errors: [], warnings: ['CONFIG.levels[0].beats has no "solved" beat, so the default win line shows. Fix: add { id: "dawn", on: "solved", text: "…" }.'], mode: 'full' }, 'content key found: levels');
  assert.equal(S.check({ story: {}, items: [{ beats: 5 }] }, { content: 'items' }).errors[0], 'CONFIG.items[0].beats must be a list of beats.');
  const twice = [{ id: 'a', on: 'start', text: 'Hi.' }, { id: 'b', on: 'start', text: 'Again.' }, { id: 'c', on: 'unit', key: 'x', text: 'One.' },
    { id: 'd', on: 'unit', key: 'y', text: 'Two.' }, { id: 'e', on: 'progress', key: '0.5', text: 'Half.' }, { id: 'f', on: 'progress', key: '0.5', text: 'Half again.' },
    { id: 'g', on: 'solved', text: 'Done.' }, { id: 'h', on: 'unit', key: 'x', text: 'Once more.' }];
  assert.deepEqual(J(S.check({ story: {}, puzzles: [{ hook: 'Go.', beats: twice }] }).warnings), [
    'CONFIG.puzzles[0].beats[1] is a second start card after beats[0], so two cards would show back to back. Fix: join the two beats into one.',
    'CONFIG.puzzles[0].beats[7] is a second unit card after beats[2], so two cards would show back to back. Fix: join the two beats into one.'],
  'story.md §6: never two cards back to back (inline notes may repeat; other keys are other moments)');
});
test('check: hostile input never throws', () => {
  const { S } = load(['config', 'story']);
  for (const c of [{ story: { cast: [null, 5, { id: 'a' }] }, puzzles: [null, 5, { beats: [5, { on: {} }, { id: 'x', on: 'unit', key: {}, text: 5 }] }] },
    { story: { serial: null, after: null }, episodes: 'x' }, { story: { mode: {} }, puzzles: [{ hook: {}, short: [], recap: 1, next: null, beats: [] }] }, Object.create(null)]) {
    const r = S.check(c, { keys: () => null, labels: () => null, reveals: () => null });
    assert.ok(Array.isArray(r.errors) && Array.isArray(r.warnings) && typeof r.mode === 'string');
  }
});
test('check rides on PZ.config.check and load(): story errors go to __qa.errors and the page still plays', () => {
  const { PZ, calls } = load(['config', 'story'], { window: {} });
  const C = PZ.config, spec = { type: 'object' }; // config.remix() went in 0.2.1; any object spec will do
  const c = Object.assign(CFG(), { text: { title: 'Lost property' } }); c.story.mode = 'on';
  const r = C.check(c, spec, { story: OPTS });
  assert.equal(r.ok, true, 'the puzzle config is fine');
  assert.deepEqual(J(r.story.errors), ['CONFIG.story.mode is "on". Fix: use "full", "short" or "off".']);
  const v = C.load(c, spec, { story: OPTS, app: 'story-test' });
  assert.equal(v.story.mode, 'on', 'load returns the value');
  assert.ok(C.qa().errors.some((m) => m === 'CONFIG.story.mode is "on". Fix: use "full", "short" or "off".'), '__qa.errors');
  assert.ok(calls.error.length >= 1);
});

// ======================================================================================================= pure parts
test('mode: the viewer setting only lowers CONFIG; errors mean off', () => {
  const { S } = load();
  assert.equal(S.mode('full', 'short'), 'short');
  assert.equal(S.mode('short', 'full'), 'short', 'never raised');
  assert.equal(S.mode('full', 'off'), 'off');
  assert.equal(S.mode('off', 'full'), 'off');
  assert.equal(S.mode('full', 'full', false), 'off');
  assert.equal(S.mode(undefined, undefined), 'full');
  assert.equal(S.mode('bogus', 'short'), 'short');
});
test('beats: full by trigger, key and seen; short is hook + solve line; off is nothing', () => {
  const { S } = load();
  const it = CFG().episodes[0];
  assert.deepEqual(J(S.beats(it, { on: 'start' })).map((b) => [b.id, b.kind]), [['open', 'card']]);
  assert.deepEqual(J(S.beats(it, { on: 'unit', key: 'hook-1' })).map((b) => b.id), ['abara']);
  assert.deepEqual(J(S.beats(it, { on: 'unit', key: 'hook-2' })), []);
  assert.deepEqual(J(S.beats(it, { on: 'progress', key: 0.5 })).map((b) => b.id), ['half'], 'keys compare as strings');
  assert.deepEqual(J(S.beats(it, { on: 'start' }, ['open'])), []);
  assert.deepEqual(J(S.beats(it, { on: 'solved' })).map((b) => b.kind), ['ending']);
  assert.deepEqual(J(S.beats(it, { on: 'start' }, [], 'short')), [{ id: 'short-hook', on: 'start', kind: 'inline', text: it.hook }]);
  assert.deepEqual(J(S.beats(it, { on: 'revealed' }, [], 'short')), [{ id: 'short-end', on: 'revealed', kind: 'inline', text: it.short }]);
  assert.deepEqual(J(S.beats(it, { on: 'unit', key: 'hook-1' }, [], 'short')), []);
  assert.deepEqual(J(S.beats(it, { on: 'start' }, [], 'off')), []);
  assert.deepEqual(J(S.beats(null, { on: 'start' })), []);
});
test('journal, markup, norm', () => {
  const { S } = load();
  const it = CFG().episodes[0];
  it.beats[4] = { id: 'dawn', on: 'solved', sealed: 'v1:a:b:c' };
  assert.deepEqual(J(S.journal(it, ['open', 'slip', 'dawn', 'gone'])), [
    { id: 'open', text: it.beats[0].text, log: it.beats[0].text }, { id: 'slip', text: it.beats[2].text, log: it.beats[2].text }]);
  assert.deepEqual(J(S.journal(it, ['dawn'], { dawn: { text: 'Dawn.', log: 'Dawn came.' } })), [{ id: 'dawn', text: 'Dawn.', log: 'Dawn came.' }]);
  assert.deepEqual(J(S.markup('my ~~last~~ shift')), [{ text: 'my ', struck: false }, { text: 'last', struck: true }, { text: ' shift', struck: false }]);
  assert.deepEqual(J(S.markup('~~a~~')), [{ text: 'a', struck: true }]);
  assert.equal(S.norm('Waiting room'), 'WAITINGROOM');
  assert.equal(S.norm('Café, Zoë & Ångström 2'), 'CAFEZOEANGSTROM2');
});

// ====================================================================================================== seal / open
test('seal/open: round trip; a wrong key rejects; bad input throws; a Marrowby-sealed ending opens (same format)', async () => {
  const { S } = load();
  const key = S.norm('1:umbrella:abara|2:tin:priya');
  const sealed = await S.seal({ text: 'For whoever comes next.', log: 'Dawn.' }, key);
  assert.match(sealed, /^v1:[\w-]{22}:[\w-]{16}:[\w-]+$/);
  assert.deepEqual(J(await S.open(sealed, key)), { text: 'For whoever comes next.', log: 'Dawn.' });
  await assert.rejects(S.open(sealed, key + 'X'), 'the GCM tag fails');
  await assert.rejects(S.open('v2:a:b:c', key), /PZ\.story\.open/);
  await assert.rejects(S.open(sealed, ''), /PZ\.story\.seal\/open: needs a key string/);
  await assert.rejects(S.seal({}, ''), /PZ\.story\.seal\/open: needs a key string/);
  await assert.rejects(S.open('v1:@@:b:c', key), /PZ\.story\.open: bad sealed text/);
  const fixed = await S.seal('x', 'k', { bytes: (n) => new Uint8Array(n) });
  assert.equal(fixed.split(':').slice(0, 3).join(':'), 'v1:AAAAAAAAAAAAAAAAAAAAAA:AAAAAAAAAAAAAAAA', 'bytes() is injectable');
  const M = 'v1:CzBVep_E6Q4zWH2ix-wRNg:W4Clyu8UOV6DqM3y:2psfhT1XfNxO-Z4iyJaG2RQujXp3VKFTWPEafMhI5N9sFX5Bo2RPxXiXVlKZv8-Tjngzid24Xbbej_s26Owf9Km1n0bLb2vC72SUk7BLfGCiHtekTtfo-V6E_poX';
  assert.deepEqual(J(await S.open(M, '1:UMBRELLA:ABARA:PLATFORM|2:TIN:PRIYA:CAFE')), { text: 'The last page opens. For ~~you~~ whoever comes next.', log: 'Dawn.' });
  const { S: bare } = load(['story'], { crypto: undefined });
  await assert.rejects(bare.open(sealed, key, {}), /crypto\.subtle/, 'no WebCrypto: a clear error');
  assert.deepEqual(J(await bare.open(sealed, key, { subtle: globalThis.crypto.subtle })), { text: 'For whoever comes next.', log: 'Dawn.' });
});

// ================================================================================================================ run
function page(prefsStory = 'full') {
  const localStorage = memStorage();
  const r = load(['config', 'state', 'story'], { localStorage, window: {} });
  r.localStorage = localStorage;
  r.prefs = r.PZ.state.prefs('story-test');
  r.prefs.set('story', prefsStory);
  return r;
}
test('run: show() gets unseen beats once (frozen, with parts); seen ids persist on the device under the serial id', async () => {
  const p = page(), got = [];
  const cfg = CFG(); cfg.story.serial = { id: 'marrowby', start: '2027-01-27', every: 14 };
  const R = p.S.run({ story: cfg.story, item: cfg.episodes[0], app: 'ignored', prefs: p.prefs, show: (b) => { got.push(b); } });
  assert.equal(R.mode(), 'full');
  assert.deepEqual(J(await R.fire('start')).map((b) => b.id), ['open']);
  assert.deepEqual(J(await R.fire('start')), [], 'once');
  await R.fire('mistake');
  assert.ok(Object.isFrozen(got[0]));
  assert.deepEqual(J(got[1].parts), [{ text: 'The logbook says to read my ', struck: false }, { text: 'last', struck: true }, { text: ' line again.', struck: false }]);
  assert.deepEqual(J(R.seen()), ['open', 'slip']);
  const saved = JSON.parse(p.localStorage.getItem('pz.marrowby.story'));
  assert.deepEqual(saved.seen, { 'seed-tray': ['open', 'slip'] });
  const R2 = p.S.run({ story: cfg.story, item: cfg.episodes[0], prefs: p.prefs, show: () => {} });
  assert.deepEqual(J(await R2.fire('start')), [], 'a new runner (reload) remembers');
  assert.deepEqual(J(R2.journal()).map((j) => j.id), ['open', 'slip']);
  R2.reset();
  assert.deepEqual(J(R2.seen()), []);
  assert.throws(() => p.S.run({ story: CFG().story, item: {} }), /PZ\.story\.run: needs app/);
  assert.throws(() => p.S.run({ story: CFG().story, app: 'x', show: 5 }), /show must be a function/);
  await assert.rejects(async () => R.fire('begin'), /unknown trigger/);
  const bare = load(['story']).S.run({ story: CFG().story, item: CFG().episodes[0], app: 'x', show: () => {} }); // no PZ.state
  assert.deepEqual(J(await bare.fire('start')).map((b) => b.id), ['open']);
  assert.deepEqual(J(await bare.fire('start')), [], 'without PZ.state, seen beats last for the page');
  assert.deepEqual(J(bare.journal()).map((j) => j.id), ['open']);
});
test('run: the Story pref lowers the mode live; ok:false (check errors) plays off; return plays once per local day', async () => {
  const p = page('short'), got = [];
  const cfg = CFG();
  const R = p.S.run({ story: cfg.story, item: cfg.episodes[0], app: 'tray', prefs: p.prefs, show: (b) => got.push(b.id) });
  assert.equal(R.mode(), 'short');
  await R.fire('start'); await R.fire('unit', 'hook-1'); await R.fire('solved');
  assert.deepEqual(got, ['short-hook', 'short-end']);
  p.prefs.set('story', 'off');
  assert.equal(R.mode(), 'off');
  p.prefs.set('story', 'full');
  await R.fire('unit', 'hook-1');
  assert.deepEqual(got.slice(2), ['abara'], 'full again: beats');
  const off = p.S.run({ story: cfg.story, item: cfg.episodes[0], app: 'tray2', prefs: p.prefs, ok: false, show: (b) => got.push(b.id) });
  assert.equal(off.mode(), 'off');
  assert.deepEqual(J(await off.fire('start')), []);
  const cfg2 = CFG(); cfg2.episodes[0].beats.push({ id: 'back', on: 'return', text: 'Welcome back to the halt.' });
  const ret = p.S.run({ story: cfg2.story, item: cfg2.episodes[0], app: 'tray3', show: () => {} });
  assert.deepEqual(J(await ret.fire('return')).map((b) => b.id), ['back']);
  assert.deepEqual(J(await ret.fire('return')), [], 'once today');
  const rec = JSON.parse(p.localStorage.getItem('pz.tray3.story'));
  rec.back['seed-tray'] -= 1; p.localStorage.setItem('pz.tray3.story', JSON.stringify(rec));
  const ret2 = p.S.run({ story: cfg2.story, item: cfg2.episodes[0], app: 'tray3', show: () => {} });
  assert.deepEqual(J(await ret2.fire('return')).map((b) => b.id), ['back'], 'a new local day');
  const none = p.S.run({ story: null, item: cfg.episodes[0], app: 'tray4', show: () => got.push('x') });
  assert.equal(none.mode(), 'off', 'no story: off');
});
test('0.2.1: in short and off mode a solve still puts the ending in Story so far, and the count matches the journal', async () => {
  for (const m of ['short', 'off']) {
    const p = page(m), got = [];
    const cfg = CFG(); cfg.episodes[0].beats[4].sign = { player: true, log: 'Signed at dawn' };
    const R = p.S.run({ story: cfg.story, item: cfg.episodes[0], app: 'count-' + m, prefs: p.prefs, show: (b) => got.push(b) });
    assert.equal(R.journalItem().note, '0 of 3', m);
    await R.fire('start'); await R.fire('unit', 'hook-1'); await R.fire('solved');
    const j = J(R.journal());
    assert.deepEqual(j.map((x) => x.id), ['dawn'], m + ': the ending joins the journal');
    assert.equal(R.journalItem().note, j.length + ' of 3', m + ': the count is the journal\'s');
    if (m === 'short') assert.deepEqual(J(got.map((b) => [b.id, b.sign])), [['short-hook', null], ['short-end', { player: true, log: 'Signed at dawn' }]], 'the short ending carries the sign');
    else assert.deepEqual(got, [], 'off: nothing is shown');
    await R.fire('revealed');
    assert.equal(R.journalItem().note, '1 of 3', m + ': solved and revealed are one ending');
  }
  // a sealed ending opens in short mode too (its text is the journal's), and a plain-text ending may carry a sign
  const p = page('short'), cfg = CFG(), key = p.S.norm('hook-1 umbrella');
  cfg.episodes[0].beats[4] = { id: 'dawn', on: 'solved', sealed: await p.S.seal({ text: 'Dawn comes.', sign: { name: 'Clerk' } }, key) };
  const R = p.S.run({ story: cfg.story, item: cfg.episodes[0], app: 'short-sealed', prefs: p.prefs, show: () => {} });
  const shown = J(await R.fire('solved', null, { unlock: key }));
  assert.deepEqual(shown.map((b) => [b.id, b.sign]), [['short-end', { name: 'Clerk' }]]);
  assert.deepEqual(J(R.journal()), [{ id: 'dawn', text: 'Dawn comes.', log: 'Dawn comes.', sign: { name: 'Clerk' } }]);
  const plain = CFG(); plain.episodes[0].beats[4].sign = { player: true };
  assert.deepEqual(J(p.S.check(plain, OPTS).errors), [], 'sign on a plain-text ending is fine');
});

test('run: a sealed ending opens with unlock and joins the journal; a wrong unlock or a throwing show() is a QA error, play goes on', async () => {
  const p = page();
  const cfg = CFG(), key = p.S.norm('hook-1 umbrella');
  cfg.episodes[0].beats[4] = { id: 'dawn', on: 'solved', sealed: await p.S.seal({ text: 'Dawn comes. ~~Night~~ ends.', log: 'Dawn.' }, key) };
  const got = [];
  const R = p.S.run({ story: cfg.story, item: cfg.episodes[0], app: 'sealed', show: (b) => { if (b.id === 'open') throw new Error('draw failed'); got.push(b); } });
  assert.deepEqual(J(await R.fire('start')).map((b) => b.id), ['open'], 'shown (and seen) even though show threw');
  assert.ok(p.PZ.config.qa().errors.some((m) => /showing beat "open" threw: draw failed/.test(m)));
  assert.deepEqual(J(await R.fire('solved', null, { unlock: key })).map((b) => [b.id, b.text]), [['dawn', 'Dawn comes. ~~Night~~ ends.']]);
  assert.equal(got[0].sealed.slice(0, 3), 'v1:');
  assert.deepEqual(J(R.journal()), [{ id: 'open', text: cfg.episodes[0].beats[0].text, log: cfg.episodes[0].beats[0].text }, { id: 'dawn', text: 'Dawn comes. ~~Night~~ ends.', log: 'Dawn.' }]);
  const W = p.S.run({ story: cfg.story, item: cfg.episodes[0], app: 'sealed2', show: () => {} });
  assert.deepEqual(J(await W.fire('solved', null, { unlock: 'WRONG' })), []);
  assert.ok(p.PZ.config.qa().errors.some((m) => /beat "dawn" did not open/.test(m)));
  assert.deepEqual(J(W.journal()), [], 'not opened: not in the journal');
});
// a small fake DOM: enough for prose(), the inline card and the journal
function fakeDoc() {
  const made = [];
  const el = (tag) => {
    const e = { tag, kids: [], className: '', textContent: '', attrs: {}, on: {}, parent: null,
      append(...k) { for (const x of k) { if (x && typeof x === 'object') { if (x.parent) x.remove(); x.parent = this; } this.kids.push(x); } },
      setAttribute(k, v) { this.attrs[k] = String(v); }, addEventListener(t, f) { this.on[t] = f; },
      remove() { if (this.parent) { this.parent.kids = this.parent.kids.filter((x) => x !== this); this.parent = null; } },
      replaceWith(n) { const p = this.parent; p.kids[p.kids.indexOf(this)] = n; n.parent = p; this.parent = null; },
      contains: () => false, querySelector(q) { return q === '.pz-card' ? this.kids.find((k) => k && k.className === 'pz-card') || null : null; }, get childNodes() { return this.kids.slice(); }, get firstChild() { return this.kids[0]; } };
    made.push(e); return e;
  };
  return { made, document: { createElement: el, activeElement: null }, el };
}
const btns = (card) => card.kids.find((k) => k.className === 'pz-acts').kids;
test('run: the default look: a card is an inline card under the board (no modal), with Skip story and Continue; notes are announced', async () => {
  const p = page();
  const f = fakeDoc();
  p.ctx.document = f.document;
  const calls = [], lede = f.el('div');
  const shell = { els: { lede }, dialog: (o) => { calls.push(['dialog', o]); return Promise.resolve('close'); }, announce: (t) => calls.push(['announce', t]), toast: (t) => calls.push(['toast', t]) };
  const cfg = CFG();
  const R = p.S.run({ story: cfg.story, item: cfg.episodes[0], app: 'look', shell, prefs: p.prefs, kicker: (b) => (b.on === 'unit' ? 'Hook ' + b.key.slice(5) : '') });
  await R.fire('mistake');
  assert.deepEqual(calls[0], ['announce', 'The logbook says to read my last line again.'], 'inline: plain text, announced once');
  await R.fire('start');
  assert.equal(calls.length, 1, 'the start card is no dialog and is not announced: it is read in place, in the first frame');
  assert.equal(lede.kids.length, 1);
  const card = lede.kids[0];
  assert.equal(card.tag, 'section'); assert.equal(card.className, 'pz-card'); assert.equal(card.attrs['data-pz-beat'], 'open');
  assert.equal(card.attrs['aria-label'], 'Story', 'no who: named Story');
  assert.equal(card.kids.find((k) => k.className === 'pz-beat').tag, 'div', 'the serif body');
  assert.deepEqual(btns(card).map((b) => [b.textContent, b.className]), [['Skip story', 'pz-btn'], ['Continue', 'pz-btn is-primary']]);
  btns(card)[1].on.click();
  assert.equal(lede.kids.length, 0, 'Continue takes the card away');
  await R.fire('unit', 'hook-1');
  const owner = lede.kids[0];
  assert.deepEqual(owner.kids.slice(0, 2).map((k) => [k.tag, k.className, k.textContent]), [['p', 'pz-kick', 'Hook 1'], ['h2', '', 'Mrs Abara']], 'kicker, then the owner as title');
  assert.equal(owner.attrs['aria-label'], 'Mrs Abara');
  assert.deepEqual(calls[1], ['announce', 'Mrs Abara: Mrs Abara takes her umbrella with a nod.'], 'later cards are announced');
  btns(owner)[0].on.click();
  assert.equal(p.prefs.get('story'), 'short', 'Skip story lowers the Story setting to short');
  assert.equal(R.mode(), 'short');
  assert.match(calls[2][1], /Story so far/, 'a toast says where the story went');
  assert.deepEqual(J(R.seen()), ['slip', 'open', 'abara']);
  const it = R.journalItem();
  assert.deepEqual([it.label, it.note], ['Story so far', '2 of 3'], 'the Contents line counts cards and the ending (solved or revealed: one), not notes');
  await R.showJournal();
  const j = calls[calls.length - 1][1];
  assert.equal(j.title, 'Story so far');
  assert.deepEqual(j.body.kids.map((k) => [k.tag, k.className]), [['p', ''], ['p', ''], ['p', 'pz-kick'], ['p', '']], 'slip, open, then the kicker and the owner card');
});
test('run: a new card takes the place of the one on show; an ending is announced, not drawn (the card on show goes: it belongs in the result card); ~~ is <s> with a hidden prefix', async () => {
  const p = page();
  const f = fakeDoc();
  p.ctx.document = f.document;
  let heard = '';
  const lede = f.el('div'), shell = { els: { lede }, announce: (x) => (heard = x), dialog() {} };
  const c2 = CFG(); c2.episodes[0].beats[0].text = 'My ~~last~~ first night.\n\nSecond card.';
  const R = p.S.run({ story: c2.story, item: c2.episodes[0], app: 'look2', shell, prefs: p.prefs });
  await R.fire('start');
  const div = lede.kids[0].kids.find((k) => k.className === 'pz-beat');
  assert.deepEqual(div.kids.map((k) => k.tag), ['p', 'p'], 'one <p> per card');
  const first = div.kids[0].kids;
  assert.equal(first[0], 'My ');
  assert.equal(first[1].tag, 's');
  assert.equal(first[1].kids[0].className, 'pz-sr');
  assert.equal(first[1].kids[0].textContent, 'crossed out: ');
  assert.equal(first[1].kids[1], 'last');
  assert.equal(first[2], ' first night.');
  const end = await R.fire('solved');
  assert.deepEqual(J(end.map((b) => [b.id, b.kind])), [['dawn', 'ending']], 'fire resolves with the ending for the result card');
  assert.equal(lede.kids.length, 0, 'not drawn in the lede, and the start card on show went');
  assert.equal(heard, end[0].text, 'announced');
  const t = p.S.run({ story: c2.story, item: c2.episodes[0], app: 'look3', shell, prefs: p.prefs, text: { skip: 'Passer', continue: 'Continuer', struck: 'barré :' } });
  await t.fire('start');
  assert.equal(lede.kids.length, 1, 'a new run (the next puzzle) replaces the card too');
  assert.deepEqual(btns(lede.kids[0]).map((b) => b.textContent), ['Passer', 'Continuer'], 'text overrides');
  assert.equal(lede.kids[0].kids.find((k) => k.className === 'pz-beat').kids[0].kids[1].kids[0].textContent, 'barré : ');
  let said = '';
  await p.S.run({ story: c2.story, item: c2.episodes[0], app: 'look4', shell: { announce: (x) => (said = x) } }).fire('start');
  assert.equal(said, 'My last first night.\n\nSecond card.', 'a shell with no lede: the card is announced');
});
test('look: prose, chapter, logbook and roman build the editorial surfaces', () => {
  const p = page();
  const f = fakeDoc();
  p.ctx.document = f.document;
  assert.deepEqual([1, 2, 3, 4, 5, 7, 9, 14].map(p.S.roman), ['I', 'II', 'III', 'IV', 'V', 'VII', 'IX', 'XIV']);
  assert.equal(p.S.TEXT.plate(2, 5), 'Plate II of V');
  assert.equal(p.S.chapter('One.\n\nTwo.').className, 'pz-chap');
  const ol = p.S.logbook(['Red glove on ~~hook 2~~ hook 3.', 'Blue scarf.'], { fresh: 1 });
  assert.equal(ol.tag, 'ol'); assert.equal(ol.className, 'pz-log');
  assert.deepEqual(ol.kids.map((li) => [li.tag, li.className]), [['li', ''], ['li', 'is-new']]);
  assert.equal(ol.kids[0].kids[1].tag, 's');
});
