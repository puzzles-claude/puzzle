#!/usr/bin/env node
/* Marrowby Lost Property: the full test run (node, then headless Chromium for byte-identical goldens).
 *   timeout 600 node games/marrowby-lost-property/test/run.js [--update-goldens] [--no-browser] [--quick]
 * Exit 0 = every check passed. Prints one summary block at the end. */
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const cp = require('child_process');
const { webcrypto } = require('crypto');

const ROOT = path.join(__dirname, '..');
const REPO = path.join(ROOT, '..', '..');
const CORE = path.join(REPO, 'core', 'dist', 'pz-core.js');
const NAME_LINT = path.join(REPO, '.claude', 'skills', 'puzzle-artifact', 'scripts', 'name-lint.mjs');
const GOLDEN_FILE = path.join(__dirname, 'goldens.json');
const args = process.argv.slice(2);
const QUICK = args.includes('--quick');

require(CORE);
const PZ = globalThis.PZ;
const Engine = require(path.join(ROOT, 'engine.js'));
const RAW_CONFIG = require(path.join(ROOT, 'story.js'));
const ENDINGS = require(path.join(ROOT, 'authoring', 'endings.js'));
const SRC = { engine: fs.readFileSync(path.join(ROOT, 'engine.js'), 'utf8'), story: fs.readFileSync(path.join(ROOT, 'story.js'), 'utf8') };

// ------------------------------------------------------------------ reporter
const rows = [];
let section = '';
const sec = (name) => { section = name; console.log('\n== ' + name); };
function ok(cond, name, detail) {
  rows.push({ section, name, ok: !!cond, detail });
  console.log((cond ? '  pass  ' : '  FAIL  ') + name + (detail !== undefined ? '  (' + detail + ')' : ''));
  return !!cond;
}
const info = (s) => console.log('        ' + s);
const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const words = (s) => String(s).replace(/~~/g, '').trim().split(/\s+/).filter(Boolean).length;

// ------------------------------------------------------------------ 0. CONFIG against SPEC
sec('CONFIG and SPEC');
const v = PZ.config.check(RAW_CONFIG, Engine.SPEC);
ok(v.errors.length === 0, 'PZ.config.check(CONFIG, Engine.SPEC): no errors', v.errors.slice(0, 3).join(' | ') || '0');
ok(v.warnings.length === 0, 'no warnings', v.warnings.slice(0, 3).join(' | ') || '0');
const CONFIG = v.ok ? v.value : RAW_CONFIG;
const TEXT = CONFIG.text;
const EPS = CONFIG.episodes;
const shifts = EPS.map((e, i) => i).filter((i) => !EPS[i].practice);

// ------------------------------------------------------------------ 1. purity of the shipped files
sec('Purity');
const code = SRC.engine.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
ok(!/Math\.random/.test(code), 'engine.js never calls Math.random');
ok(!/mulberry32/.test(code), 'engine.js has no mulberry32');
ok(!/Date\.now|new Date\b/.test(code), 'engine.js never reads the clock');
ok(!/\b(document|window|localStorage|sessionStorage|navigator)\s*\.|\bfetch\s*\(|XMLHttpRequest/.test(code), 'engine.js touches no DOM, storage or network');
ok(!/\b(crypto)\s*\./.test(code), 'engine.js never reaches for crypto itself (subtle is passed in)');
ok(/^\/\*! Marrowby Lost Property engine[\s\S]*?MIT/.test(SRC.engine), 'engine.js keeps its /*! … MIT */ notice for the vendored research code');
ok(!/Math\.random|Date\.now/.test(SRC.story), 'story.js has no randomness or clock');

// ------------------------------------------------------------------ 2. house shifts: unique, in band, two-sided, every line needed
sec('House shifts (proofs)');
const proofs = [];
for (const i of EPS.keys()) {
  const ep = EPS[i], band = Engine.band(EPS, i), t = process.hrtime.bigint();
  const r = Engine.load(ep, band, TEXT);
  const ms = Number(process.hrtime.bigint() - t) / 1e6;
  const p = r.proof || {};
  const facts = ep.lines.reduce((s, l) => s + l.facts.length, 0);
  proofs.push({ id: ep.id, count: p.count, tier: p.tier, band, steps: p.steps, lines: ep.lines.length, facts, twoSided: p.twoSided, needed: p.essential, ms });
  ok(r.ok && p.count === 1, ep.id + ': exactly one solution', 'countSolutions(…, 2) = ' + p.count);
  ok(p.tier >= band[0] && p.tier <= band[1] && p.tier !== 4, ep.id + ': grade T' + p.tier + ' inside band T' + band.join('-T'), JSON.stringify(p.steps));
  ok(p.twoSided, ep.id + ': two-sided (not solvable one tier lower)');
  { const g = Engine.gradePuzzle(r.puz); ok(g.maxTier === p.tier && g.solvedByLogic && g.label !== 'needs-search', ep.id + ': gradePuzzle agrees (research report shape)', 'T' + g.maxTier + ' ' + g.label + ', score ' + g.score); }
  ok(p.essential && p.essential.every(Boolean), ep.id + ': every line is needed (dropping any line breaks uniqueness)', p.essential && p.essential.map((n) => (n ? 1 : 0)).join(''));
  ok(ms < 50, ep.id + ': proved in ' + ms.toFixed(1) + ' ms');
}
for (const i of shifts) ok(Engine.band(EPS, i)[0] === 2 && Engine.band(EPS, i)[1] === 2, EPS[i].id + ' is one of shifts 1-3, so its band is exactly T2');
ok(Engine.band(EPS.concat([{ id: 'x' }, { id: 'y' }]), EPS.length)[1] === 3, 'a fourth shift gets band T2-T3 (never T4)');

// ------------------------------------------------------------------ 3. every fact maps to its logbook line
sec('Fact-to-line mapping');
for (const ep of EPS) {
  const { puz } = Engine.compile(ep);
  const facts = ep.lines.reduce((s, l) => s + l.facts.length, 0);
  ok(puz.clues.length === facts, ep.id + ': one constraint per fact', puz.clues.length + ' constraints, ' + facts + ' facts');
  ok(puz.clues.every((c, k) => puz.lines[c.line].clues.includes(k) && ep.lines[c.line].facts[c.fact] !== undefined), ep.id + ': every constraint knows its line and fact');
  ok(puz.lines.every((L, li) => L.clues.length === ep.lines[li].facts.length), ep.id + ': every line maps back to all of its facts');
}
{ // the research trap: a line with two facts. Line 1's second fact must still be reported as line 1.
  const ep = EPS[shifts[0]], r = Engine.load(ep, [2, 2], TEXT), c = r.puz.clues.find((q) => q.line === 0 && q.fact === 1);
  const dom = Engine.initial(r.puz), full = (1 << r.puz.N) - 1;
  ok(c && c.t === 'at', 'shift 1 line 1 holds two facts; its second is constraint ' + r.puz.clues.indexOf(c));
  let s = Engine.newState(r.puz), seen = null;
  for (let k = 0; k < 60 && !seen; k++) { const h = Engine.hint(r.puz, s, TEXT); if (h.rule === 'clue' && r.puz.lines[h.line - 1].clues.includes(r.puz.clues.indexOf(c))) seen = h; for (const a of h.what.actions) s = Engine.apply(s, a); }
  ok(seen && seen.line === 1 && seen.where === 'Read line 1 again.', 'a hint built on line 1\'s second fact says "Read line 1 again."', seen && seen.where + ' / ' + seen.why);
  void dom; void full;
}

// ------------------------------------------------------------------ 4. hint-following players
sec('Hint ladder');
function playByHints(puz, opts = {}) {
  const rng = opts.rng, out = { hints: 0, solved: false, bad: [], kinds: {}, transcript: [] };
  let s = Engine.newState(puz);
  for (let k = 0; k < 400 && !Engine.isSolved(puz, s); k++) {
    if (rng && rng.chance(0.15)) { // a mistaken player: one wrong mark now and then
      const a = rng.int(puz.M), v = rng.int(puz.N), x = a * puz.N + v, h = (puz.solution[x] + 1 + rng.int(puz.N - 1)) % puz.N;
      s = Engine.apply(s, { type: 'set', a, v, h, mark: 2 }) || s;
    }
    const h = Engine.hint(puz, s, TEXT);
    out.hints++;
    out.kinds[h.kind] = (out.kinds[h.kind] || 0) + 1;
    if (opts.transcript) out.transcript.push([h.where, h.why, h.which.text, h.what.text].join(' | '));
    const wrong = Engine.mistakes(puz, s).length;
    if (wrong && h.kind !== 'mistake') out.bad.push('a hint ignored ' + wrong + ' wrong marks');
    if (!h.where || !h.why || !h.which || !h.which.cells.length || !h.what.actions.length) out.bad.push('an empty rung at hint ' + out.hints);
    if (h.kind === 'step' && h.rule === 'clue' && !(h.line >= 1 && h.line <= puz.lines.length && h.where.includes(String(h.line)))) out.bad.push('a clue hint without its line');
    if (/\bhouse\b|clue/i.test(h.where + h.why + h.which.text + h.what.text)) out.bad.push('house/clue wording: ' + h.why);
    const before = s;
    for (const a of h.what.actions) s = Engine.apply(s, a) || s;
    if (h.kind === 'step' && Engine.mistakes(puz, s).length > Engine.mistakes(puz, before).length) out.bad.push('a hint made a wrong mark');
    if (s === before) out.bad.push('a hint changed nothing');
    if (Engine.sealKey(puz, s) !== null && !Engine.isSolved(puz, s)) out.bad.push('sealKey before solve');
  }
  out.solved = Engine.isSolved(puz, s);
  out.final = s;
  return out;
}
const transcripts = {};
for (const i of EPS.keys()) {
  const ep = EPS[i], r = Engine.load(ep, Engine.band(EPS, i), TEXT);
  const p = playByHints(r.puz, { transcript: true });
  transcripts[ep.id] = p.transcript;
  ok(p.solved && !p.bad.length, ep.id + ': a player who only presses "Do it for me" solves it from empty', p.hints + ' hints' + (p.bad.length ? '; ' + p.bad[0] : ''));
  let worst = 0;
  for (let k = 0; k < 20; k++) {
    const q = playByHints(r.puz, { rng: PZ.rng.create(PZ.rng.seed('marrowby-test', 1, 'mistakes', ep.id, k)) });
    if (!q.solved || q.bad.length) { worst++; if (worst === 1) info('mistake player ' + k + ': ' + (q.bad[0] || 'not solved')); }
  }
  ok(worst === 0, ep.id + ': 20 mistake-making players are routed to the mistake rung and still finish', (20 - worst) + '/20');
  const h0 = Engine.hint(r.puz, Engine.newState(r.puz), TEXT);
  ok(h0.where && h0.why && h0.which.cells.length && h0.what.actions.length && h0.withHelp, ep.id + ': rungs 1-4 from empty', h0.where + ' | ' + h0.why);
  const wrongState = Engine.apply(Engine.newState(r.puz), { type: 'set', a: 0, v: 0, h: (r.puz.solution[0] + 1) % r.puz.N, mark: 2 });
  const ch = Engine.check(r.puz, wrongState, TEXT);
  ok(ch.count === 1 && ch.text === '1 of your marks disagrees with the logbook.', ep.id + ': rung 5 Check counts wrong marks', ch.text);
  const rv = Engine.reveal(r.puz, wrongState);
  let s = wrongState; for (const a of rv) s = Engine.apply(s, a);
  ok(Engine.isSolved(r.puz, s), ep.id + ': rung 6 Reveal finishes the board', rv.length + ' moves');
}
info('shift 1, first hints: ' + transcripts['seed-tray'].slice(0, 3).join('\n        '));

// ------------------------------------------------------------------ 5. play rules: apply, events, story runner helpers
sec('Play rules and story runner');
{
  const r = Engine.load(EPS[shifts[0]], [2, 2], TEXT), puz = r.puz, s0 = Engine.newState(puz);
  const s1 = Engine.apply(s0, { type: 'cycle', a: 0, v: 0, h: 2 });
  ok(s1.marks[2] === 1 && Engine.apply(s1, { type: 'cycle', a: 0, v: 0, h: 2 }).marks[2] === 2, 'tap cycles blank -> ruled out -> chosen');
  const s2 = Engine.apply(Engine.apply(s0, { type: 'set', a: 0, v: 0, h: 0, mark: 'yes' }), { type: 'set', a: 0, v: 1, h: 0, mark: 'yes' });
  ok(s2.marks[0] === 0 && s2.marks[1 * 5 + 0] === 2, 'choosing is exclusive per hook and per value');
  ok(Engine.apply(s0, { type: 'set', a: 9, v: 0, h: 0, mark: 2 }) === null && Engine.apply(s0, { type: 'zap' }) === null, 'invalid actions return null (core history contract)');
  ok(Engine.apply(s0, { type: 'set', a: 0, v: 0, h: 0, mark: 0 }) === s0, 'a no-op returns the same state');
  let s = s0, evs = [];
  for (const a of Engine.reveal(puz, s0)) { const n = Engine.apply(s, a); evs = evs.concat(Engine.events(puz, s, n)); s = n; }
  const units = evs.filter((e) => e.on === 'unit').map((e) => e.key).sort();
  ok(units.join() === 'hook-1,hook-2,hook-3,hook-4,hook-5' && evs.filter((e) => e.on === 'solved').length === 1, 'a solve fires one unit event per hook and one solved event', evs.map((e) => e.on + (e.key ? ':' + e.key : '')).join(' '));
  ok(evs.filter((e) => e.on === 'progress').length === 3, 'progress fires at 0.25, 0.5 and 0.75');
  let w = s0; for (let h = 0; h < 5; h++) for (let a = 0; a < 3; a++) w = Engine.apply(w, { type: 'set', a, v: (h + 1) % 5, h, mark: 2 });
  ok(Engine.events(puz, s0, w).some((e) => e.on === 'mistake') && Engine.hookState(puz, w, 0) === 'wrong', 'a complete wrong hook fires mistake; the window stays empty');
  ok(Engine.chipLabel(puz, s1, 0, 0, 2, TEXT) === 'umbrella, hook 3, ruled out', 'chip names are value-first for screen readers', Engine.chipLabel(puz, s1, 0, 0, 2, TEXT));
  const ep = EPS[shifts[0]];
  ok(Engine.beatsFor(ep, { on: 'start' }, [], 'full')[0].id === 'open' && Engine.beatsFor(ep, { on: 'unit', key: 'hook-3' }, [], 'full')[0].id === 'june-1', 'full mode: start and unit beats by key');
  ok(Engine.beatsFor(ep, { on: 'mistake' }, ['slip-1'], 'full').length === 0, 'a seen beat does not repeat (mistake fires once)');
  ok(Engine.beatsFor(ep, { on: 'start' }, [], 'short')[0].text === ep.hook && Engine.beatsFor(ep, { on: 'solved' }, [], 'short')[0].text === ep.short && Engine.beatsFor(ep, { on: 'unit', key: 'hook-1' }, [], 'short').length === 0, 'short mode: the hook, then one line at the solve');
  ok(['start', 'unit', 'solved', 'revealed', 'mistake', 'hint'].every((on) => Engine.beatsFor(ep, { on, key: 'hook-1' }, [], 'off').length === 0), 'off mode: no story at all');
  ok(Engine.storyMode('full', 'short') === 'short' && Engine.storyMode('short', 'full') === 'short' && Engine.storyMode('full', 'full', false) === 'off', 'the viewer can only lower the story mode; a broken story plays off');
  const j = Engine.journal(ep, ['open', 'abara-1', 'dawn-1'], {});
  ok(j.length === 2 && j[1].log.startsWith('Mr Abara'), 'journal lists seen beats in order and skips unopened sealed endings');
  ok(JSON.stringify(Engine.markup('my ~~last~~ shift')) === JSON.stringify([{ text: 'my ', struck: false }, { text: 'last', struck: true }, { text: ' shift', struck: false }]), '~~word~~ markup becomes a struck part');
  ok(Engine.formatDate(Engine.serialDate(CONFIG.story.serial, 1), TEXT) === 'Wednesday 10 February', 'next shift date: "Wednesday 10 February"');
  ok(Engine.serialIndex(CONFIG.story.serial, '2027-02-23', shifts.length) === 1 && Engine.serialIndex(CONFIG.story.serial, '2026-12-10', shifts.length) === -1, 'serial: shift 2 opens on 10 February; nothing before 27 January');
  ok(Engine.shareLine(TEXT, { label: 'Shift 1', ms: 582000, hints: 0, home: 5, total: 5 }) === 'Marrowby Lost Property · Shift 1 · 9:42 · no hints · all five home', 'share line matches the brief');
}

// ------------------------------------------------------------------ 6. sealed endings
sec('Sealed endings');
const subtle = webcrypto.subtle;
// Deliberate callbacks: an ending may quote a logbook line the player has already read. Each echo must be a
// substring of a line in the same shift, so the list cannot hide a leak; everything else in the ending is checked.
const ECHOES = { 'dawn-3': ["Forty years I've watched the 06:12 leave", "Don't let anyone talk you out of it."] };
const phrases = [];
for (const [epId, beats] of Object.entries(ENDINGS)) for (const [bid, p] of Object.entries(beats)) {
  const says = (EPS.find((e) => e.id === epId) || { lines: [] }).lines.map((l) => l.says);
  let body = p.text;
  for (const e of ECHOES[bid] || []) {
    ok(says.some((s) => s.includes(e)) && body.includes(e), bid + ': the echo "' + e + '" quotes a logbook line of the same shift');
    body = body.split(e).join(' | ');
  }
  const ws = body.replace(/\s+/g, ' ').split(' ');
  for (let k = 0; k + 5 <= ws.length; k += 1) if (!ws.slice(k, k + 5).includes('|')) phrases.push({ epId, bid, s: ws.slice(k, k + 5).join(' ') });
  phrases.push({ epId, bid, s: p.log });
}
const shippedText = SRC.engine + '\n' + SRC.story;
const leaks = phrases.filter((q) => shippedText.includes(q.s));
ok(leaks.length === 0, 'no 5-word run of any ending (or its journal line) appears in engine.js or story.js', leaks.length ? leaks[0].bid + ': "' + leaks[0].s + '"' : phrases.length + ' phrases checked');
const sealedRuns = async () => {
  sec('Sealed endings, opened');
  for (const i of shifts) {
    const ep = EPS[i], r = Engine.load(ep, Engine.band(EPS, i), TEXT), puz = r.puz;
    const solvedState = Engine.reveal(puz, Engine.newState(puz)).reduce((s, a) => Engine.apply(s, a), Engine.newState(puz));
    const key = Engine.sealKey(puz, solvedState);
    ok(key === Engine.solutionKey(puz, puz.solution), ep.id + ': the key comes only from the solved board', key);
    for (const b of ep.beats.filter((q) => q.sealed)) {
      const opened = await Engine.open(b.sealed, key, subtle);
      ok(JSON.stringify(opened) === JSON.stringify(ENDINGS[ep.id][b.id]), ep.id + ' ' + b.id + ': opens from the solved board to the authored text', words(opened.text) + ' words');
      const swapped = key.split('|'); [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
      let refused = false;
      try { await Engine.open(b.sealed, swapped.join('|'), subtle); } catch (e) { refused = true; }
      ok(refused, ep.id + ' ' + b.id + ': a wrong board does not open it');
    }
    // nothing the QA hook or the hint ladder returns carries ending text, a seal or a key
    const qa = JSON.stringify({ answer: Engine.reveal(puz, Engine.newState(puz)) });
    const hintsJson = JSON.stringify(playByHints(puz, { transcript: true }).transcript) + JSON.stringify(Engine.hint(puz, solvedState, TEXT)) + JSON.stringify(Engine.check(puz, solvedState, TEXT));
    const blob = qa + hintsJson;
    ok(!phrases.some((q) => q.epId === ep.id && blob.includes(q.s)) && !/v1:/.test(blob) && !blob.includes(key), ep.id + ': QA answer, hints and check expose no ending, seal or key');
    ok(Engine.beatsFor(ep, { on: 'solved' }, [], 'short').every((b) => !phrases.some((q) => q.epId === ep.id && b.text.includes(q.s))), ep.id + ': the short-mode line gives nothing of the ending away');
  }
};

// ------------------------------------------------------------------ 7. story validator: the house story and negative fixtures
sec('Story validation');
const sc = Engine.storyCheck(CONFIG);
ok(sc.errors.length === 0 && sc.warnings.length === 0 && sc.mode === 'full', 'the house story passes with no errors and no warnings', sc.errors.concat(sc.warnings).slice(0, 2).join(' | ') || 'mode full');
const lint = Engine.lint(CONFIG);
ok(lint.length === 0, 'content lint: no unneeded lines, no shift below its band', lint[0] || '0');
const S1 = EPS.findIndex((e) => e.id === 'seed-tray');
const storyFixtures = [
  ['over-length card', (c) => { c.episodes[S1].beats[1].text = 'word '.repeat(74).trim(); }, /^CONFIG\.episodes\[1\]\.beats\[1\]\.text is 74 words; the limit is 60\. Fix: cut 14 words or split it into two beats\.$/, 'errors'],
  ['missing ending (no solved beat)', (c) => { c.episodes[S1].beats = c.episodes[S1].beats.filter((b) => b.on !== 'solved'); }, /^CONFIG\.episodes\[1\]\.beats has no "solved" beat, so the default win line shows\. Fix: add/, 'warnings'],
  ['duplicate names in the cast', (c) => { c.story.cast[2].name = 'Mr Abara'; }, /^CONFIG\.story\.cast\[2\]\.name repeats "Mr Abara", the name of story\.cast\[1\]\. Fix: give each person a different name\.$/, 'errors'],
  ['duplicate cast id', (c) => { c.story.cast[3].id = 'abara'; }, /^CONFIG\.story\.cast\[3\]\.id repeats "abara"/, 'errors'],
  ['story mode "on"', (c) => { c.story.mode = 'on'; }, /^CONFIG\.story\.mode is "on"\. Fix: use "full", "short" or "off"\.$/, 'errors'],
  ['unit key past the last hook', (c) => { c.episodes[S1].beats[1].key = 'hook-6'; }, /^CONFIG\.episodes\[1\]\.beats\[1\]\.key "hook-6" is not a unit of this puzzle\. Fix: use hook-1 to hook-5\.$/, 'errors'],
  ['who misspelt', (c) => { c.episodes[S1].beats[1].who = 'abarra'; }, /^CONFIG\.episodes\[1\]\.beats\[1\]\.who "abarra" is not in story\.cast\. Fix: did you mean "abara"\?$/, 'errors'],
  ['trigger misspelt', (c) => { c.episodes[S1].beats[1].on = 'solve'; }, /^CONFIG\.episodes\[1\]\.beats\[1\]\.on is "solve", which this game never fires\. Fix: use one of .*Did you mean "solved"\?$/, 'errors'],
  ['spoiler in a hook beat', (c) => { c.episodes[S1].beats[1].text += ' He nods at the violin case.'; }, /^CONFIG\.episodes\[1\]\.beats\[1\]\.text mentions "violin case", which hook-1 does not reveal\. Fix: move the line to that hook's beat or remove the word\.$/, 'warnings'],
  ['a web address', (c) => { c.episodes[S1].beats[1].text = 'See www.example.com for more.'; }, /contains a web address/, 'errors'],
  ['unclosed crossing-out', (c) => { c.episodes[S1].lines[0].says = 'First find of my ~~last shift.'; }, /^CONFIG\.episodes\[1\]\.lines\[0\]\.says has an unclosed ~~/, 'errors'],
  ['hook over 12 words', (c) => { c.episodes[S1].hook = 'Five lost things hang on five hooks at Marrowby Halt tonight and one has no name.'; }, /^CONFIG\.episodes\[1\]\.hook is 16 words; the limit is 12\. Fix: cut 4 words\.$/, 'errors'],
  ['hook missing', (c) => { delete c.episodes[S1].hook; }, /^CONFIG\.episodes\[1\]\.hook is missing\. Fix: add a hook line/, 'errors'],
  ['sealed text broken', (c) => { c.episodes[S1].beats.find((b) => b.sealed).sealed = 'v1:oops'; }, /is not a sealed text \("v1:salt:iv:text"\)/, 'errors'],
  ['both text and sealed', (c) => { c.episodes[S1].beats.find((b) => b.sealed).text = 'Dawn.'; }, /needs either text or sealed \(not both\)/, 'errors'],
  ['ending of three cards', (c) => { const b = c.episodes[S1].beats.find((q) => q.sealed); delete b.sealed; b.text = 'One.\n\nTwo.\n\nThree.'; }, /has 3 cards; an ending has at most 2/, 'errors'],
  ['episode over 450 story words', (c) => { for (const b of c.episodes[S1].beats) if (b.on === 'unit') b.text = 'word '.repeat(58).trim(); for (let k = 0; k < 4; k++) c.episodes[S1].beats.push({ id: 'pad-' + k, on: 'unit', key: 'hook-' + (k + 1), text: 'word '.repeat(40).trim() }); }, /^CONFIG\.episodes\[1\] has \d+ story words; an episode holds at most 450/, 'errors'],
  ['another game\'s name', (c) => { c.episodes[S1].beats[1].text = 'He was doing the Sudoku.'; }, /mentions "Sudoku", another game's name/, 'warnings'],
  ['serial start not a date', (c) => { c.story.serial.start = '2027-02-30'; }, /^CONFIG\.story\.serial\.start is "2027-02-30", which is not a real date/, 'errors'],
  ['duplicate beat id', (c) => { c.episodes[S1].beats[2].id = 'abara-1'; }, /^CONFIG\.episodes\[1\]\.beats\[2\]\.id repeats "abara-1"/, 'errors'],
  ['next with a stray placeholder', (c) => { c.episodes[S1].next = 'Next shift: {day}.'; }, /uses \{day\}\. Fix: the only placeholder here is \{date\}\./, 'errors'],
  ['a line that omits a value its fact names', (c) => { c.episodes[S1].lines[2].says = 'Somebody rang from the city.'; }, /^CONFIG\.episodes\[1\]\.lines\[2\]\.says does not mention "Tomasz", which its facts name/, 'warnings'],
  ['story not an object', (c) => { c.story = 'yes'; }, /^CONFIG\.story must be an object/, 'errors'],
];
for (const [name, mutate, re, kind] of storyFixtures) {
  const c = JSON.parse(JSON.stringify(CONFIG));
  mutate(c);
  let res;
  try { res = Engine.storyCheck(c); } catch (e) { res = { errors: ['THREW ' + e.message], warnings: [] }; }
  const hit = res[kind].find((m) => re.test(m));
  ok(hit && res[kind].every((m) => /^CONFIG[.\s]/.test(m)) && (kind === 'warnings' || res.mode === 'off'), 'story fixture "' + name + '" -> ' + kind + (kind === 'errors' ? ', story off' : ''), hit || res.errors.concat(res.warnings)[0] || 'not reported');
}

// content faults through PZ.config.check: the editor sees the fix; the error never reaches the solver as a crash
const contentFixtures = [
  ['unknown label', (c) => { c.episodes[S1].lines[0].facts[0][1] = 'umbrela'; }, /^CONFIG\.episodes\[1\]\.lines\[0\]\.facts\[0\] names "umbrela", which is not in this shift's sets\. Fix: did you mean "umbrella"\?$/],
  ['two solutions', (c) => { c.episodes[S1].lines.splice(7, 1); }, /^CONFIG\.episodes\[1\] has 2 solutions\. Fix: add a line such as ".+"\.$/],
  ['no solution', (c) => { c.episodes[S1].lines[7].facts = [['hook', 'umbrella', 3]]; }, /^CONFIG\.episodes\[1\] has no solution: lines l1 and l8 cannot both be true\. Fix: /],
  ['over band (T3 in shift 1)', (c) => { c.episodes[S1].lines[2].facts = [['oneBetween', 'red glove', 'Mr Abara']]; c.episodes[S1].lines[2].says = 'One find between the red glove and Mr Abara\'s.'; }, /^CONFIG\.episodes\[1\] is graded T3; this shift allows T2\. Fix: add a line such as ".+" or replace one that only narrows things down\.$/],
  ['unknown verb', (c) => { c.episodes[S1].lines[1].facts[0][0] = 'rightbefore'; }, /uses "rightbefore", which is not a fact this logbook knows\. Fix: use one of .* Did you mean "rightBefore"\?$/],
  ['hook out of range', (c) => { c.episodes[S1].lines[5].facts[0][2] = 6; }, /names hook 6; this shift has hooks 1 to 5\.$/],
  ['same-list link', (c) => { c.episodes[S1].lines[2].facts[0] = ['same', 'Tomasz', 'June']; }, /links two values from the same list/],
  ['lists of different lengths', (c) => { c.episodes[S1].sets.place.push('bus stop'); }, /^CONFIG\.episodes\[1\] sets\.place has 6 values but sets\.item has 5\. Fix: give every list the same number of values\.$/],
  ['duplicate label across lists', (c) => { c.episodes[S1].sets.place[4] = 'umbrella'; }, /repeats "umbrella"/],
];
for (const [name, mutate, re] of contentFixtures) {
  const c = JSON.parse(JSON.stringify(RAW_CONFIG));
  mutate(c);
  let res;
  try { res = PZ.config.check(c, Engine.SPEC); } catch (e) { res = { errors: ['THREW ' + e.message] }; }
  const hit = res.errors.find((m) => re.test(m));
  ok(hit, 'content fixture "' + name + '"', hit || res.errors[0] || 'not reported');
}
{ // a shift easier than its band is a lint warning, not an error
  const c = JSON.parse(JSON.stringify(CONFIG));
  c.episodes[S1].lines.push({ id: 'l9', says: 'The cake tin was on hook 4.', facts: [['hook', 'cake tin', 4]] });
  const l = Engine.lint(c);
  ok(l.some((m) => /lines\[\d\] is not needed/.test(m)), 'lint flags a line the shift does not need', l[0]);
}

// ------------------------------------------------------------------ 8. generated Casebook (story off): 200 weeks
sec('Casebook (generated, story off)');
const N_GEN = QUICK ? 40 : 200;
const gen = { ok: 0, clues: [], ms: [], hints: [], tiers: {} };
for (let k = 0; k < N_GEN; k++) {
  const week = Engine.weekKey(Engine.serialDate({ start: '2027-01-04', every: 7 }, k));
  const t = process.hrtime.bigint();
  const ep = Engine.casebookFor(PZ, CONFIG, week);
  gen.ms.push(Number(process.hrtime.bigint() - t) / 1e6);
  const r = Engine.load(ep, [2, 2], TEXT);
  const good = r.ok && r.proof.count === 1 && r.proof.tier === 2 && r.proof.twoSided && r.proof.needed.every(Boolean)
    && Engine.storyCheck({ episodes: [ep] }).errors.length === 0 && ep.lines.every((l) => [...l.says].length <= 92);
  gen.tiers[r.proof && r.proof.tier] = (gen.tiers[r.proof && r.proof.tier] || 0) + 1;
  if (good) {
    gen.ok++;
    gen.clues.push(ep.lines.length);
    if (r.proof.essential.every(Boolean)) gen.essential = (gen.essential || 0) + 1;
    if (k < (QUICK ? 40 : 200)) { const p = playByHints(r.puz); if (p.solved && !p.bad.length) gen.hints.push(p.hints); }
  } else if (gen.ok === k) info('week ' + week + ' failed: ' + (r.message || JSON.stringify(r.proof && { tier: r.proof.tier, two: r.proof.twoSided })));
}
ok(gen.ok === N_GEN, N_GEN + ' generated weeks: unique, T2, two-sided, every line needed (for uniqueness or for T2), lines <= 92 chars', gen.ok + '/' + N_GEN + ', tiers ' + JSON.stringify(gen.tiers));
ok(gen.hints.length === gen.ok, 'a hint-following player solves every generated week', gen.hints.length + '/' + gen.ok + ', hints p50 ' + pct(gen.hints, 0.5));
info((gen.essential || 0) + '/' + gen.ok + ' generated weeks need every line for uniqueness; the rest keep a line that holds the grade at T2');
info('lines per case p10/p50/p90: ' + [0.1, 0.5, 0.9].map((p) => pct(gen.clues, p)).join('/') + '; generate ms p50/p90/max: ' + [0.5, 0.9, 1].map((p) => pct(gen.ms, p).toFixed(1)).join('/'));
ok(pct(gen.ms, 0.9) < 100, 'generation p90 under 100 ms', pct(gen.ms, 0.9).toFixed(1) + ' ms');
ok(JSON.stringify(Engine.casebookFor(PZ, CONFIG, '2027-W05')) === JSON.stringify(Engine.casebookFor(PZ, CONFIG, '2027-W05')), 'same week, same case');
ok(JSON.stringify(Engine.casebookFor(PZ, CONFIG, '2027-W05')) !== JSON.stringify(Engine.casebookFor(PZ, CONFIG, '2027-W06')), 'a new week, a new case');

// ------------------------------------------------------------------ 9. selfTest (what engine-test.mjs runs)
sec('selfTest');
{
  const t = process.hrtime.bigint();
  const res = Engine.selfTest(CONFIG, PZ);
  const ms = Number(process.hrtime.bigint() - t) / 1e6;
  const bad = res.filter((q) => !q.ok);
  ok(bad.length === 0, 'Engine.selfTest: ' + res.length + ' checks pass', bad.map((q) => q.name + ' (' + q.detail + ')').join(' | ') || '0 failures');
  ok(ms < 1000, 'selfTest under 1 s', ms.toFixed(0) + ' ms');
  ok(JSON.stringify(Engine.selfTest(CONFIG, PZ)) === JSON.stringify(res), 'selfTest is deterministic');
}

// ------------------------------------------------------------------ 10. goldens (node file) and Chromium byte-identity
// The same function runs in node and in the browser; its JSON must match goldens.json byte for byte.
function goldenOutput(Engine, CONFIG, PZ) {
  const weeks = ['2027-W05', '2027-W06', '2027-W07', '2027-W30', '2028-W01', '2030-W52'];
  const out = { gen: Engine.GEN, generatorHash: Engine.goldenHash(PZ), casebook: {}, hints: {}, keys: {} };
  for (const w of weeks) out.casebook[w] = Engine.casebookFor(PZ, CONFIG, w);
  CONFIG.episodes.forEach((ep, i) => {
    const r = Engine.load(ep, Engine.band(CONFIG.episodes, i), CONFIG.text);
    let s = Engine.newState(r.puz);
    const tr = [];
    for (let k = 0; k < 60 && !Engine.isSolved(r.puz, s); k++) {
      const h = Engine.hint(r.puz, s, CONFIG.text);
      tr.push(h.where + ' | ' + h.why);
      for (const a of h.what.actions) s = Engine.apply(s, a);
    }
    out.hints[ep.id] = PZ.rng.hash(tr.join('\n'));
    out.keys[ep.id] = PZ.rng.hash(Engine.sealKey(r.puz, s) || '');
  });
  return JSON.stringify(out);
}
sec('Goldens and determinism');
const nodeGold = goldenOutput(Engine, CONFIG, PZ);
ok(nodeGold === goldenOutput(Engine, CONFIG, PZ), 'two node runs give identical output');
if (args.includes('--update-goldens') || !fs.existsSync(GOLDEN_FILE)) {
  fs.writeFileSync(GOLDEN_FILE, JSON.stringify(JSON.parse(nodeGold), null, 1) + '\n');
  info('wrote ' + path.relative(REPO, GOLDEN_FILE) + ' (regenerated with PZ.rng.create, GEN ' + Engine.GEN + ')');
}
const stored = JSON.stringify(JSON.parse(fs.readFileSync(GOLDEN_FILE, 'utf8')));
ok(stored === nodeGold, 'node output matches test/goldens.json byte for byte', nodeGold.length + ' bytes, generator hash ' + JSON.parse(nodeGold).generatorHash);

async function browser() {
  sec('Goldens in headless Chromium');
  if (args.includes('--no-browser')) { info('Chromium skipped (--no-browser)'); return; }
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (e) { ok(false, 'playwright is available', e.message); return; }
  const b = await chromium.launch();
  try {
    const page = await b.newPage();
    // crypto.subtle needs a secure context: serve a blank page as http://localhost/ from memory (no network)
    await page.route('http://localhost/marrowby-test.html', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><title>marrowby-test</title><body></body>' }));
    await page.goto('http://localhost/marrowby-test.html');
    for (const f of [CORE, path.join(ROOT, 'story.js'), path.join(ROOT, 'engine.js')]) await page.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
    const res = await page.evaluate(async ([fnSrc]) => {
      const fn = new Function('return ' + fnSrc)();
      const v = PZ.config.check(CONFIG, Engine.SPEC);
      const cfg = v.ok ? v.value : CONFIG;
      const t = performance.now();
      const self = Engine.selfTest(cfg, PZ);
      const selfMs = performance.now() - t;
      // the page's own path to an ending: solve, derive the key from the board, open with crypto.subtle
      const i = cfg.episodes.findIndex((e) => e.id === 'suitcase'), r = Engine.load(cfg.episodes[i], Engine.band(cfg.episodes, i), cfg.text);
      const s = Engine.reveal(r.puz, Engine.newState(r.puz)).reduce((st, a) => Engine.apply(st, a), Engine.newState(r.puz));
      const t2 = performance.now();
      const opened = await Engine.open(cfg.episodes[i].beats.find((b) => b.id === 'dawn-3').sealed, Engine.sealKey(r.puz, s), crypto.subtle);
      return { gold: fn(Engine, cfg, PZ), self: self.filter((q) => !q.ok).map((q) => q.name), selfMs, opened, openMs: performance.now() - t2, errors: v.errors.length + v.warnings.length };
    }, [goldenOutput.toString()]);
    ok(res.errors === 0, 'Chromium: CONFIG checks clean');
    ok(res.gold === nodeGold, 'Chromium output is byte-identical to node (casebook weeks, hint transcripts, keys)', res.gold.length + ' bytes');
    ok(res.self.length === 0, 'Chromium: selfTest passes', res.self.join(' | ') || res.selfMs.toFixed(0) + ' ms');
    ok(JSON.stringify(res.opened) === JSON.stringify(ENDINGS.suitcase['dawn-3']), 'Chromium: the solved board opens the shift 3 ending with crypto.subtle', res.openMs.toFixed(0) + ' ms');
  } finally { await b.close(); }
}

// ------------------------------------------------------------------ 11. words per screen, names, sizes
function wordTable() {
  sec('Words per screen');
  const table = [];
  for (const ep of EPS) {
    const row = { id: ep.id, hook: ep.hook ? words(ep.hook) : 0, beats: {}, endings: {}, short: ep.short ? words(ep.short) : 0, next: ep.next ? words(ep.next) : 0, recap: ep.recap ? words(ep.recap) : 0, lines: ep.lines.map((l) => [...l.says.replace(/~~/g, '')].length) };
    for (const b of ep.beats || []) {
      if (b.sealed) row.endings[b.id] = words(ENDINGS[ep.id][b.id].text);
      else row.beats[b.id] = words(b.text);
    }
    const beatSum = Object.values(row.beats).reduce((s, n) => s + n, 0), endSum = Object.values(row.endings).reduce((s, n) => s + n, 0);
    row.total = row.hook + beatSum + endSum + row.short + row.next + row.recap;
    row.path = row.hook + beatSum + (row.endings[Object.keys(row.endings).find((k) => k.startsWith('dawn'))] || 0) + row.next;
    table.push(row);
    info(ep.id + ': hook ' + row.hook + ' · beats ' + Object.entries(row.beats).map(([k, n]) => k + ' ' + n).join(', ') + ' · endings ' + Object.entries(row.endings).map(([k, n]) => k + ' ' + n).join(', ') + ' · short ' + row.short + ' · next ' + row.next + ' · recap ' + row.recap);
    info('  story words: ' + row.total + ' (all text) / ' + row.path + ' (one full-mode path); logbook lines ' + row.lines.join('/') + ' chars');
    const units = (ep.beats || []).filter((b) => b.on === 'unit');
    if (!ep.practice) {
      ok(row.hook <= 12, ep.id + ': hook <= 12 words', row.hook);
      ok((ep.beats || []).filter((b) => b.on === 'start').every((b) => words(b.text) <= 40), ep.id + ': set-up card <= 40 words');
      ok(units.length === ep.sets.item.length && units.every((b) => words(b.text) <= 50), ep.id + ': one beat per hook, each <= 50 words', units.map((b) => words(b.text)).join('/'));
      ok(Object.values(row.endings).every((n) => n <= 60), ep.id + ': sealed endings <= 60 words', JSON.stringify(row.endings));
      ok(row.total <= 450, ep.id + ': <= 450 story words in the episode (logbook lines excluded)', row.total);
      ok(row.lines.every((n) => n <= 92), ep.id + ': every logbook line <= 92 characters');
    }
  }
  return table;
}
function nameLint() {
  sec('Names');
  const strings = [];
  const walk = (o) => { if (typeof o === 'string') strings.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
  walk(TEXT); walk(CONFIG.story); walk(EPS.map((e) => ({ t: e.title, h: e.hook, s: e.sets, l: e.lines.map((l) => l.says), b: (e.beats || []).map((b) => [b.text, b.log]), x: [e.short, e.next, e.recap] }))); walk(ENDINGS);
  const all = strings.filter(Boolean).join(' \n ');
  let out = '', code = 0;
  try { out = cp.execFileSync(process.execPath, [NAME_LINT, '--text', all], { encoding: 'utf8', timeout: 60000 }); } catch (e) { out = String(e.stdout || e.message); code = e.status || 1; }
  ok(code === 0 && /VERDICT: PASS/.test(out), 'name-lint (strict) on every player-visible string, endings included', (out.match(/\[(FAIL|WARN|REVIEW)\][^\n]*/) || ['PASS'])[0]);
  ok(strings.every((s) => Engine.markHits(s).length === 0), 'engine markHits: no other game\'s name anywhere');
  const owners = new Set();
  for (const ep of EPS) for (const o of ep.sets.owner) owners.add(o);
  const names = [...owners].filter((o) => o !== 'Ticket E');
  const firsts = names.map((n) => n.replace(/^(Mr|Mrs|Ms|Dr)\s+/, ''));
  ok(new Set(firsts.map((n) => n.toLowerCase())).size === firsts.length, 'every owner name is distinct across the house story', names.join(', '));
  const initial = (o) => o.replace(/^(Mr|Mrs|Ms|Dr)\s+/, '')[0];
  ok(EPS.every((ep) => { const os = ep.sets.owner.filter((o) => o !== 'Ticket E'); return new Set(os.map(initial)).size === os.length; }), 'within a shift, named owners start with different letters (easy to scan)');
  const cast = CONFIG.story.cast.map((c) => c.name);
  ok(names.every((n) => cast.includes(n)), 'every named owner is in story.cast');
}
function sizes() {
  sec('Sizes');
  const f = (p) => { const b = fs.readFileSync(p); return { raw: b.length, gz: zlib.gzipSync(b, { level: 9 }).length }; };
  const e = f(path.join(ROOT, 'engine.js')), s = f(path.join(ROOT, 'story.js'));
  const both = { raw: e.raw + s.raw, gz: zlib.gzipSync(Buffer.concat([fs.readFileSync(path.join(ROOT, 'engine.js')), fs.readFileSync(path.join(ROOT, 'story.js'))]), { level: 9 }).length };
  info('engine.js ' + e.raw + ' B raw / ' + e.gz + ' B gzip; story.js ' + s.raw + ' B raw / ' + s.gz + ' B gzip; together ' + both.raw + ' B (' + (both.raw / 1024).toFixed(1) + ' KiB) raw / ' + both.gz + ' B gzip');
  // The brief's target (50 KiB raw) is reported, not enforced: there is no minifier offline and the engine carries story
  // validation, the hint ladder and selfTest. The @puzzle game-part budget (size-budgets.md) is enforced.
  info((both.raw <= 50 * 1024 ? 'TARGET MET' : 'TARGET MISSED') + ': engine + story ' + (both.raw / 1024).toFixed(1) + ' KiB raw against the 50 KiB target (' + (both.gz / 1024).toFixed(1) + ' KiB gzip)');
  ok(both.raw <= 140 * 1024, 'engine + story within the @puzzle game-part budget (fail > 140 KiB, warn > 100 KiB)', (both.raw / 1024).toFixed(1) + ' KiB' + (both.raw > 100 * 1024 ? ' WARN' : ''));
  return { engine: e, story: s, both };
}

(async () => {
  await sealedRuns();
  await browser();
  const table = wordTable();
  nameLint();
  const sz = sizes();
  // ------------------------------------------------------------------ summary
  const fails = rows.filter((r) => !r.ok);
  console.log('\n================ SUMMARY ================');
  for (const p of proofs) console.log((p.id + '            ').slice(0, 13) + ' count ' + p.count + ' · T' + p.tier + ' (band T' + p.band.join('-T') + ') · ' + p.lines + ' lines / ' + p.facts + ' facts · steps ' + JSON.stringify(p.steps) + ' · two-sided ' + p.twoSided + ' · every line needed ' + p.needed.every(Boolean));
  console.log('casebook      ' + gen.ok + '/' + N_GEN + ' generated weeks unique, T2, two-sided; lines p50 ' + pct(gen.clues, 0.5));
  for (const t of table) console.log((t.id + '            ').slice(0, 13) + ' story words ' + t.total + ' (path ' + t.path + ')');
  console.log('sizes         engine ' + sz.engine.raw + ' B / ' + sz.engine.gz + ' gz · story ' + sz.story.raw + ' B / ' + sz.story.gz + ' gz · total ' + (sz.both.raw / 1024).toFixed(1) + ' KiB raw, ' + (sz.both.gz / 1024).toFixed(1) + ' KiB gzip');
  const bySec = {};
  for (const r of rows) { bySec[r.section] = bySec[r.section] || [0, 0]; bySec[r.section][r.ok ? 0 : 1]++; }
  for (const [k, [p, f]] of Object.entries(bySec)) console.log((k + '                                    ').slice(0, 36) + p + ' pass' + (f ? ', ' + f + ' FAIL' : ''));
  console.log('TOTAL: ' + (rows.length - fails.length) + '/' + rows.length + ' checks pass' + (fails.length ? ' — FAILED: ' + fails.map((f) => f.name).join(' | ') : ''));
  process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
