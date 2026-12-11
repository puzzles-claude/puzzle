#!/usr/bin/env node
/* Marrowby Lost Property: the full test run (node, then headless Chromium for byte-identical goldens).
 *   timeout 900 node games/marrowby-lost-property/test/run.js [--update-goldens] [--no-browser] [--quick] [--page-engine]
 * --page-engine runs every check on the engine as page/index.html ships it (terser, names kept: the minified mirror).
 * The browser sections load the built page itself: rebuild it (page/src/assemble.mjs) before a run.
 * Loads core's pz-core and the optional pz-story block (PZ.story checks, runs and opens the story; the engine does not).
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
const STORY = path.join(REPO, 'core', 'dist', 'pz-story.js');
const NAME_LINT = path.join(REPO, '.claude', 'skills', 'puzzle-artifact', 'scripts', 'name-lint.mjs');
const GOLDEN_FILE = path.join(__dirname, 'goldens.json');
const args = process.argv.slice(2);
const QUICK = args.includes('--quick');
const HOOK = /\bhooks? \d/i; // Where and Why never name a hook (E2)

require(CORE);
require(STORY);
const PZ = globalThis.PZ;
const PAGE_ENGINE = args.includes('--page-engine');
const ENGINE_SRC = PAGE_ENGINE ? (() => { // the <script id="engine"> block, as shipped
  const m = /<script id="engine">\n([\s\S]*?)\n<\/script>/.exec(fs.readFileSync(path.join(ROOT, 'page', 'index.html'), 'utf8'));
  if (!m) throw new Error('no <script id="engine"> block in page/index.html');
  return m[1].replace(/<\\\/script/gi, '</script');
})() : fs.readFileSync(path.join(ROOT, 'engine.js'), 'utf8');
const Engine = PAGE_ENGINE ? (() => { const M = require('module'), m = new M(path.join(ROOT, 'engine.page.js'), module); m.filename = m.id; m.paths = module.paths; m._compile(ENGINE_SRC, m.filename); return m.exports; })() : require(path.join(ROOT, 'engine.js'));
const RAW_CONFIG = require(path.join(ROOT, 'story.js'));
const ENDINGS = require(path.join(ROOT, 'authoring', 'endings.js'));
const SRC = { engine: ENGINE_SRC, story: fs.readFileSync(path.join(ROOT, 'story.js'), 'utf8') };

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
const v = PZ.config.check(RAW_CONFIG, Engine.SPEC, { story: Engine.storyOpts });
ok(v.errors.length === 0, 'PZ.config.check(CONFIG, Engine.SPEC): no errors', v.errors.slice(0, 3).join(' | ') || '0');
ok(v.warnings.length === 0, 'no warnings', v.warnings.slice(0, 3).join(' | ') || '0');
ok(v.story && v.story.errors.length === 0 && v.story.warnings.length === 0 && v.story.mode === 'full', 'the story passes PZ.story.check (run by PZ.config.check with Engine.storyOpts): no errors, no warnings, mode full', v.story && v.story.errors.concat(v.story.warnings).slice(0, 2).join(' | '));
const CONFIG = v.ok ? v.value : RAW_CONFIG;
const TEXT = CONFIG.text;
const EPS = CONFIG.episodes;
const shifts = EPS.map((e, i) => i).filter((i) => !EPS[i].practice);
{ // E3: SPEC knows text.ui, sceneAlt.keep and the five theme inputs, with the brief's exact strings in CONFIG
  const U = TEXT.ui;
  ok(U && U.receivedBy === 'Received by' && U.sign === 'Sign for it' && U.goal === "Find each lost thing's hook, owner and place." && U.noted === 'Noted.' && U.yourLine === 'Your line from last shift' && U.shiftLocked === 'Opens after shift {n}' && U.endKicker === 'Morning · {label}', 'text.ui carries the brief\'s strings (C1)', U && Object.keys(U).length + ' keys');
  ok(TEXT.sceneAlt.dawn === 'Morning. The lamps go out in the order the owners came.' && TEXT.sceneAlt.keep === 'One stays on.', 'sceneAlt.dawn and sceneAlt.keep (C1)');
  ok(['band', 'tile', 'ink', 'fill', 'glow'].every((k) => /^oklch\(/.test(CONFIG.theme[k])), 'CONFIG.theme holds the five world inputs (brief §3.2)', Object.values(CONFIG.theme).join(' '));
  const bad = (f) => { const c = JSON.parse(JSON.stringify(RAW_CONFIG)); f(c); return PZ.config.check(c, Engine.SPEC).errors; };
  const fx = [
    ['a text.ui key missing', (c) => { delete c.text.ui.goal; }, /^CONFIG\.text\.ui\.goal is missing/],
    ['a text.ui button over 18 characters', (c) => { c.text.ui.sign = 'Sign for it with your name'; }, /^CONFIG\.text\.ui\.sign must be text of 1 to 18 characters/],
    ['shiftLocked without {n}', (c) => { c.text.ui.shiftLocked = 'Opens later'; }, /^CONFIG\.text\.ui\.shiftLocked must keep \{n\}\.$/],
    ['sceneAlt.keep missing', (c) => { delete c.text.sceneAlt.keep; }, /^CONFIG\.text\.sceneAlt\.keep is missing/],
    ['a theme input that is not a colour', (c) => { c.theme.band = 'bottle green'; }, /^CONFIG\.theme\.band must be a colour/],
    ['a Where that names a hook', (c) => { c.text.hints.where.only = 'Look at hook {hook}.'; }, /^CONFIG\.text\.hints where\.only names a hook \("Look at hook \{hook\}\."\)\. Fix: /],
    ['a Why that names a hook number', (c) => { c.text.hints.rel.notAt = 'So {X} is not on hook 5.'; }, /^CONFIG\.text\.hints rel\.notAt names a hook/],
    ['a rel without its {Y}', (c) => { c.text.hints.rel.leftOf = 'So {X} hangs earlier.'; }, /^CONFIG\.text\.hints\.rel\.leftOf must keep \{Y\}\.$/],
  ];
  for (const [name, mutate, re] of fx) { const e = bad(mutate), hit = e.find((m) => re.test(m)); ok(hit, 'SPEC fixture "' + name + '"', hit || e[0] || 'not reported'); }
}

// ------------------------------------------------------------------ 1. purity of the shipped files
sec('Purity');
const code = SRC.engine.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
ok(!/Math\.random/.test(code), 'engine.js never calls Math.random');
ok(!/mulberry32/.test(code), 'engine.js has no mulberry32');
ok(!/Date\.now|new Date\b/.test(code), 'engine.js never reads the clock');
ok(!/\b(document|window|localStorage|sessionStorage|navigator)\s*\.|\bfetch\s*\(|XMLHttpRequest/.test(code), 'engine.js touches no DOM, storage or network');
ok(!/\b(crypto|subtle)\b|AES-GCM|PBKDF2/.test(code) && Engine.open === undefined && Engine.seal === undefined, 'E1: engine.js has no crypto (PZ.story.seal/open do it; sealing lives in authoring/seal.js)');
ok(!/\b(storyCheck|beatsFor|storyMode|markHits|MARKS|journal)\b\s*[=(]/.test(code) && ['storyCheck', 'storyMode', 'beatsFor', 'journal', 'markup', 'TRIGGERS', 'CAPS'].every((k) => Engine[k] === undefined), 'E1: engine.js carries no story check or runner (core\'s PZ.story does)');
ok(typeof PZ.story === 'object' && ['check', 'run', 'journal', 'seal', 'open', 'norm', 'beats', 'mode', 'markup'].every((k) => typeof PZ.story[k] === 'function'), 'core\'s PZ.story (pz-story block) has check, run, journal, seal, open, norm, beats, mode and markup', PZ.story.version);
ok(/^\/\*! == ENGINE == Marrowby Lost Property engine[\s\S]*?MIT/.test(SRC.engine), 'engine.js keeps its /*! … MIT */ notice for the vendored research code');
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
{ // E4: lineValues(puz, i) -> the value ids line i names, from the facts only (never the solution)
  const { puz } = Engine.compile(EPS[shifts[0]]), names = (i) => Engine.lineValues(puz, i).map((x) => puz.values[Math.floor(x / puz.N)][x % puz.N]);
  ok(JSON.stringify(names(0)) === '["umbrella","waiting room"]' && JSON.stringify(names(2)) === '["Tomasz","carriage 2"]', 'lineValues: shift 1 line 1 opens the umbrella and waiting room rows; line 3 Tomasz and carriage 2 (board order)', JSON.stringify([names(0), names(2)]));
  let all = 0, wide = [];
  for (const ep of EPS) { const p = Engine.compile(ep).puz; p.lines.forEach((L, i) => { const k = Engine.lineValues(p, i).length; all++; if (k < 1 || k > 3) wide.push(ep.id + ' ' + L.id + ': ' + k); }); }
  ok(!wide.length, 'lineValues: every house line names 1 to 3 values', wide[0] || all + ' lines');
  ok(puz.solution === undefined && Engine.lineValues(puz, 0).length === 2, 'lineValues works on a compiled shift with no solution (facts only)');
}

// ------------------------------------------------------------------ 4. hint-following players
sec('Hint ladder');
let hookChecks = 0; // every Where and Why any test player reads is checked against HOOK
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
    if (HOOK.test(h.where + ' ' + h.why) || /\{\w+\}/.test(h.where + h.why)) out.bad.push('Where/Why names a hook or keeps a placeholder: ' + h.where + ' ' + h.why);
    hookChecks++;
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
{ // E2: the brief's worked example (C2), word for word, and the rel/known forms
  const want = 'Line 2 says the red glove turned up straight after the violin case. So the red glove always hangs one hook on from the violin case.';
  ok(transcripts['seed-tray'].some((t) => t.split(' | ')[1] === want), 'E2: shift 1 line 2 reads "' + want + '"');
  const all = Object.values(transcripts).flat().map((t) => t.split(' | ').slice(0, 2).join(' | '));
  ok(all.some((t) => /Your marks already place /.test(t)) && all.some((t) => /Your marks already narrow down /.test(t)) && all.some((t) => /Whatever hook one is on, so is the other\.$/.test(t)), 'E2: Why fills {known} (place / narrow down) and {rel} from the line\'s relation');
  ok(!Object.values(TEXT.hints).some((g) => g && typeof g === 'object' && 'on' in g && 'leaves' in g) && TEXT.hints.then === undefined, 'E2: hints.then is gone');
}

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
  ok(Engine.chipLabel(puz, s1, 0, 0, 2, TEXT) === 'red glove, hook 3, ruled out', 'chip names are value-first for screen readers', Engine.chipLabel(puz, s1, 0, 0, 2, TEXT));
  // the story runner is core's PZ.story now (E1): the same selection, modes, journal and markup, on the house story
  const ep = EPS[shifts[0]], B = PZ.story.beats;
  ok(B(ep, { on: 'start' }, [], 'full')[0].id === 'open' && B(ep, { on: 'unit', key: 'hook-3' }, [], 'full')[0].id === 'june-1', 'PZ.story.beats, full mode: start and unit beats by key');
  ok(B(ep, { on: 'mistake' }, ['slip-1'], 'full').length === 0, 'a seen beat does not repeat (mistake fires once)');
  ok(B(ep, { on: 'start' }, [], 'short')[0].text === ep.hook && B(ep, { on: 'solved' }, [], 'short')[0].text === ep.short && B(ep, { on: 'unit', key: 'hook-1' }, [], 'short').length === 0, 'short mode: the hook, then one line at the solve');
  ok(['start', 'unit', 'solved', 'revealed', 'mistake', 'hint'].every((on) => B(ep, { on, key: 'hook-1' }, [], 'off').length === 0), 'off mode: no story at all');
  ok(PZ.story.mode('full', 'short') === 'short' && PZ.story.mode('short', 'full') === 'short' && PZ.story.mode('full', 'full', false) === 'off', 'PZ.story.mode: the viewer can only lower the story mode; a broken story plays off');
  const j = PZ.story.journal(ep, ['open', 'abara-1', 'dawn-1'], {});
  ok(j.length === 2 && j[1].log.startsWith('Mr Abara'), 'PZ.story.journal lists seen beats in order and skips unopened sealed endings');
  ok(JSON.stringify(PZ.story.markup('my ~~last~~ shift')) === JSON.stringify([{ text: 'my ', struck: false }, { text: 'last', struck: true }, { text: ' shift', struck: false }]), 'PZ.story.markup: ~~word~~ becomes a struck part');
  ok(PZ.story.norm('Waiting room') === 'WAITINGROOM' && Engine.solutionKey(puz, puz.solution).startsWith('1:UMBRELLA:MRABARA:WAITINGROOM|'), 'the seal key: Engine.solutionKey, normalised like PZ.story.norm', Engine.solutionKey(puz, puz.solution).slice(0, 40));
  ok(Engine.formatDate(Engine.serialDate(CONFIG.story.serial, 1), TEXT) === 'Wednesday 10 February' && Engine.formatDate('2027-02-10', TEXT, true) === 'Wed 10 Feb', 'dates: "Wednesday 10 February" for next; "Wed 10 Feb" short');
  ok(Engine.serialIndex(CONFIG.story.serial, '2027-02-23', shifts.length) === 1 && Engine.serialIndex(CONFIG.story.serial, '2026-12-10', shifts.length) === 0, 'serialIndex: shift 2 by 10 February; 0, never -1, before 27 January (shift 1 is open on every date)');
  // the Shifts list (brief §3.12, acceptance 10): shift 1 always open; later shifts need their date and the shift before
  const S = (day, done) => Engine.shifts(CONFIG, day, done).filter((e) => !e.practice).map((e) => e.state + ':' + e.note).join(' / ');
  ok(S('2026-12-10', {}) === 'open:New / waiting:Wed 10 Feb / waiting:Wed 24 Feb', 'shifts on 2026-12-10: shift 1 open; shift 2 shows "Wed 10 Feb"', S('2026-12-10', {}));
  ok(S('2027-02-11', {}) === 'open:New / waiting:Opens after shift 1 / waiting:Wed 24 Feb', 'shifts on 2027-02-11, shift 1 unsolved: shift 2 shows "Opens after shift 1"', S('2027-02-11', {}));
  ok(S('2027-02-11', { 'seed-tray': true }) === 'done:All home / open:New / waiting:Wed 24 Feb' && S('2027-03-01', { 'seed-tray': true }) === 'done:All home / open:New / waiting:Opens after shift 2', 'shifts: done is "All home"; shift 2 opens once its date has come and shift 1 is done', S('2027-03-01', { 'seed-tray': true }));
  ok(S('2030-01-01', { 'seed-tray': true, 'sun-hat': true, suitcase: true }) === 'done:All home / done:All home / done:All home' && Engine.shifts(CONFIG, '2026-12-10', {})[0].state === 'open' && Engine.shifts(CONFIG, '2026-12-10', { 'three-hooks': true })[0].note === 'Done', 'shifts: practice is always open and reads "Done" when done');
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
  for (const t of [body, p.sign && p.sign.log].filter(Boolean)) { // the ending and the signed journal line (C3)
    const ws = t.replace(/\s+/g, ' ').split(' ');
    for (let k = 0; k + 5 <= ws.length; k += 1) if (!ws.slice(k, k + 5).includes('|')) phrases.push({ epId, bid, s: ws.slice(k, k + 5).join(' ') });
  }
  phrases.push({ epId, bid, s: p.log });
  if (p.sign && p.sign.log) phrases.push({ epId, bid, s: p.sign.log });
}
const shippedText = SRC.engine + '\n' + SRC.story;
const leaks = phrases.filter((q) => shippedText.includes(q.s));
ok(leaks.length === 0, 'no 5-word run of any ending, its journal line or its signed journal line appears in engine.js or story.js', leaks.length ? leaks[0].bid + ': "' + leaks[0].s + '"' : phrases.length + ' phrases checked');
{ // C3: who signs the last page (sealed, so it opens only from the solved board)
  const sg = (e, b) => (ENDINGS[e] && ENDINGS[e][b] && ENDINGS[e][b].sign) || null, cast = CONFIG.story.cast.map((c) => c.name);
  ok(sg('seed-tray', 'dawn-1') && sg('seed-tray', 'dawn-1').player === true && sg('seed-tray', 'dawn-1').log === 'You signed for the seed tray. It stays on the sill, which is where it lives.', 'C3: dawn-1 offers "Sign for it", with the signed journal line sealed inside it');
  ok(['dawn-3', 'helped-3'].every((b) => sg('suitcase', b) && sg('suitcase', b).name === 'O. Marsh') && cast.includes('O. Marsh'), 'C3: dawn-3 and helped-3 are signed "O. Marsh", the cast name verbatim');
  const signed = Object.entries(ENDINGS).flatMap(([e, bs]) => Object.keys(bs).filter((b) => sg(e, b)).map((b) => e + ' ' + b));
  ok(signed.join() === 'seed-tray dawn-1,suitcase dawn-3,suitcase helped-3', 'C3: no other ending carries a sign', signed.join(', '));
  ok(!/signed for the seed tray/i.test(SRC.story) && !/O\. Marsh, passenger/.test(SRC.story), 'C3: the signed journal line is not in story.js as plain text (it would spoil "That\'s you")');
}
const sealedRuns = async () => {
  sec('Sealed endings, opened');
  for (const i of shifts) {
    const ep = EPS[i], r = Engine.load(ep, Engine.band(EPS, i), TEXT), puz = r.puz;
    const solvedState = Engine.reveal(puz, Engine.newState(puz)).reduce((s, a) => Engine.apply(s, a), Engine.newState(puz));
    const key = Engine.sealKey(puz, solvedState);
    ok(key === Engine.solutionKey(puz, puz.solution), ep.id + ': the key comes only from the solved board', key);
    for (const b of ep.beats.filter((q) => q.sealed)) {
      const opened = await PZ.story.open(b.sealed, key, { subtle });
      ok(JSON.stringify(opened) === JSON.stringify(ENDINGS[ep.id][b.id]), ep.id + ' ' + b.id + ': PZ.story.open opens it from the solved board to the authored text', words(opened.text) + ' words' + (opened.sign ? ', sign ' + JSON.stringify(opened.sign).slice(0, 40) : ''));
      const swapped = key.split('|'); [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
      let refused = false;
      try { await PZ.story.open(b.sealed, swapped.join('|'), { subtle }); } catch (e) { refused = true; }
      ok(refused, ep.id + ' ' + b.id + ': a wrong board does not open it');
    }
    // nothing the QA hook or the hint ladder returns carries ending text, a seal or a key
    const qa = JSON.stringify({ answer: Engine.reveal(puz, Engine.newState(puz)) });
    const hintsJson = JSON.stringify(playByHints(puz, { transcript: true }).transcript) + JSON.stringify(Engine.hint(puz, solvedState, TEXT)) + JSON.stringify(Engine.check(puz, solvedState, TEXT));
    const blob = qa + hintsJson;
    ok(!phrases.some((q) => q.epId === ep.id && blob.includes(q.s)) && !/v1:/.test(blob) && !blob.includes(key), ep.id + ': QA answer, hints and check expose no ending, seal or key');
    ok(PZ.story.beats(ep, { on: 'solved' }, [], 'short').every((b) => !phrases.some((q) => q.epId === ep.id && b.text.includes(q.s))), ep.id + ': the short-mode line gives nothing of the ending away');
  }
  // PZ.story.run, as the page drives it: show() draws every beat, a sealed ending opens with the board's key and
  // carries its sign; a wrong key is a QA error and the beat is skipped, never shown
  const i3 = EPS.findIndex((e) => e.id === 'suitcase'), r3 = Engine.load(EPS[i3], Engine.band(EPS, i3), TEXT);
  const solved3 = Engine.reveal(r3.puz, Engine.newState(r3.puz)).reduce((s, a) => Engine.apply(s, a), Engine.newState(r3.puz));
  const drawn = [], prefs = { v: 'full', get: () => prefs.v, set: (k, x) => { prefs.v = x; } };
  const tale = PZ.story.run({ story: CONFIG.story, item: EPS[i3], app: 'marrowby-test', prefs, ok: true, subtle, show: (b) => { drawn.push(b); } });
  tale.reset();
  await tale.fire('start');
  await tale.fire('unit', 'hook-5');
  const end = await tale.fire('solved', null, { unlock: Engine.sealKey(r3.puz, solved3) });
  ok(drawn.map((b) => b.id).join() === 'open-3,nobody-3,dawn-3' && end[0] && end[0].sign && end[0].sign.name === 'O. Marsh' && end[0].kind === 'ending', 'PZ.story.run: start, unit and the sealed ending reach show(); dawn-3 opens with sign.name "O. Marsh"', drawn.map((b) => b.id + ':' + b.kind).join(' '));
  ok(tale.journal().map((e) => e.id).join() === 'open-3,nobody-3,dawn-3' && !drawn.some((b) => b.who && !CONFIG.story.cast.some((c) => c.id === b.who)), 'PZ.story.run journal: seen beats in order, the opened ending included');
  prefs.v = 'short';
  const t2 = PZ.story.run({ story: CONFIG.story, item: EPS[i3], app: 'marrowby-test-2', prefs, ok: true, subtle, show: () => {} });
  t2.reset();
  const sh = await t2.fire('solved', null, { unlock: Engine.sealKey(r3.puz, solved3) });
  ok(sh.length === 1 && sh[0].id === 'short-end' && sh[0].sign && sh[0].sign.name === 'O. Marsh', 'PZ.story.run, short mode: only the short line, and it carries the sealed ending\'s sign (core 0.2.1)', sh.map((b) => b.id).join());
  const qa0 = PZ.config.qa().errors.length, t3 = PZ.story.run({ story: CONFIG.story, item: EPS[i3], app: 'marrowby-test-3', prefs: { get: () => 'full' }, ok: true, subtle, show: () => {} });
  t3.reset();
  const wrongKey = await t3.fire('solved', null, { unlock: 'not the board' });
  ok(wrongKey.length === 0 && PZ.config.qa().errors.length === qa0 + 1, 'PZ.story.run: a wrong key skips the ending and logs a QA error');
};

// ------------------------------------------------------------------ 7. story validator: the house story and negative fixtures
sec('Story validation');
// E1: core's PZ.story.check with Engine.storyOpts (unit keys, labels, reveals) validates the story, in core's wording
const sc = PZ.story.check(CONFIG, Engine.storyOpts);
ok(sc.errors.length === 0 && sc.warnings.length === 0 && sc.mode === 'full', 'the house story passes PZ.story.check with no errors and no warnings', sc.errors.concat(sc.warnings).slice(0, 2).join(' | ') || 'mode full');
const lint = Engine.lint(CONFIG);
ok(lint.length === 0, 'content lint: no unneeded lines, no shift below its band, every line names its facts\' values', lint[0] || '0');
const S1 = EPS.findIndex((e) => e.id === 'seed-tray');
const storyFixtures = [
  ['over-length card', (c) => { c.episodes[S1].beats[1].text = 'word '.repeat(74).trim(); }, /^CONFIG\.episodes\[1\]\.beats\[1\]\.text is 74 words; the limit is 60\. Fix: cut 14 words or split it into two beats\.$/, 'errors'],
  ['missing ending (no solved beat)', (c) => { c.episodes[S1].beats = c.episodes[S1].beats.filter((b) => b.on !== 'solved'); }, /^CONFIG\.episodes\[1\]\.beats has no "solved" beat, so the default win line shows\. Fix: add/, 'warnings'],
  ['duplicate names in the cast', (c) => { c.story.cast[2].name = 'Mr Abara'; }, /^CONFIG\.story\.cast\[2\]\.name repeats "Mr Abara", the name of story\.cast\[1\]\. Fix: give each person a different name\.$/, 'errors'],
  ['duplicate cast id', (c) => { c.story.cast[3].id = 'abara'; }, /^CONFIG\.story\.cast\[3\]\.id repeats "abara"/, 'errors'],
  ['story mode "on"', (c) => { c.story.mode = 'on'; }, /^CONFIG\.story\.mode is "on"\. Fix: use "full", "short" or "off"\.$/, 'errors'],
  ['unit key past the last hook', (c) => { c.episodes[S1].beats[1].key = 'hook-6'; }, /^CONFIG\.episodes\[1\]\.beats\[1\]\.key "hook-6" is not a unit of this puzzle\. Fix: use one of hook-1, hook-2, hook-3, hook-4, hook-5\. Did you mean "hook-1"\?$/, 'errors'],
  ['who misspelt', (c) => { c.episodes[S1].beats[1].who = 'abarra'; }, /^CONFIG\.episodes\[1\]\.beats\[1\]\.who "abarra" is not in story\.cast\. Fix: did you mean "abara"\?$/, 'errors'],
  ['trigger misspelt', (c) => { c.episodes[S1].beats[1].on = 'solve'; }, /^CONFIG\.episodes\[1\]\.beats\[1\]\.on is "solve", which this game never fires\. Fix: use one of start, unit, progress, mistake, hint, idle, solved, revealed, return\. Did you mean "solved"\?$/, 'errors'],
  ['beat setting misspelt', (c) => { c.episodes[S1].beats[1].whom = 'abara'; }, /^CONFIG\.episodes\[1\]\.beats\[1\]\.whom is not a beat setting\. Fix: did you mean "who"\?$/, 'warnings'],
  ['spoiler in a hook beat', (c) => { c.episodes[S1].beats[1].text += ' He nods at the violin case.'; }, /^CONFIG\.episodes\[1\]\.beats\[1\]\.text mentions "violin case", which hook-1 does not reveal\. Fix: move the line to the beat that reveals it, or remove the word\.$/, 'warnings'],
  ['an answer in a mid-shift note', (c) => { c.episodes[S1].beats.find((b) => b.on === 'progress').text = 'The seed tray waits on the sill.'; }, /^CONFIG\.episodes\[1\]\.beats\[\d+\]\.text mentions "seed tray" before the puzzle is solved\. Fix: keep notes during play free of answers\.$/, 'warnings'],
  ['two cards on one hook', (c) => { c.episodes[S1].beats.push({ id: 'abara-again', on: 'unit', key: 'hook-1', who: 'abara', text: 'He waves.' }); }, /^CONFIG\.episodes\[1\]\.beats\[\d+\] is a second unit card after beats\[1\], so two cards would show back to back\. Fix: join the two beats into one\.$/, 'warnings'],
  ['a web address', (c) => { c.episodes[S1].beats[1].text = 'See www.example.com for more.'; }, /contains a web address/, 'errors'],
  ['unclosed crossing-out in a beat', (c) => { c.episodes[S1].beats[1].text = 'He ~~opens it.'; }, /^CONFIG\.episodes\[1\]\.beats\[1\]\.text has an unclosed ~~/, 'errors'],
  ['hook over 12 words', (c) => { c.episodes[S1].hook = 'Five lost things hang on five hooks at Marrowby Halt tonight and one has no name.'; }, /^CONFIG\.episodes\[1\]\.hook is 16 words; the limit is 12\. Fix: cut 4 words\.$/, 'errors'],
  ['hook missing (core: a warning)', (c) => { delete c.episodes[S1].hook; }, /^CONFIG\.episodes\[1\]\.hook is missing, so this puzzle opens with no story line\. Fix: add a hook of at most 12 words\.$/, 'warnings'],
  ['sealed text broken', (c) => { c.episodes[S1].beats.find((b) => b.sealed).sealed = 'v1:oops'; }, /is not a sealed text \("v1:salt:iv:text"\)/, 'errors'],
  ['both text and sealed', (c) => { c.episodes[S1].beats.find((b) => b.sealed).text = 'Dawn.'; }, /needs either text or sealed \(not both\)/, 'errors'],
  ['ending of three cards', (c) => { const b = c.episodes[S1].beats.find((q) => q.sealed); delete b.sealed; b.text = 'One.\n\nTwo.\n\nThree.'; }, /has 3 cards; an ending has at most 2/, 'errors'],
  ['episode over 450 story words', (c) => { for (const b of c.episodes[S1].beats) if (b.on === 'unit') b.text = 'word '.repeat(58).trim(); for (let k = 0; k < 4; k++) c.episodes[S1].beats.push({ id: 'pad-' + k, on: 'unit', key: 'hook-' + (k + 1), text: 'word '.repeat(40).trim() }); }, /^CONFIG\.episodes\[1\] has \d+ story words; a puzzle holds at most 450\. Fix: cut \d+ words\.$/, 'errors'],
  ['serial start not a date', (c) => { c.story.serial.start = '2027-02-30'; }, /^CONFIG\.story\.serial\.start is "2027-02-30", which is not a real date/, 'errors'],
  ['duplicate beat id', (c) => { c.episodes[S1].beats[2].id = 'abara-1'; }, /^CONFIG\.episodes\[1\]\.beats\[2\]\.id repeats "abara-1"/, 'errors'],
  ['story not an object', (c) => { c.story = 'yes'; }, /^CONFIG\.story must be an object/, 'errors'],
];
for (const [name, mutate, re, kind] of storyFixtures) {
  const c = JSON.parse(JSON.stringify(CONFIG));
  mutate(c);
  let res;
  try { res = PZ.story.check(c, Engine.storyOpts); } catch (e) { res = { errors: ['THREW ' + e.message], warnings: [] }; }
  const hit = res[kind].find((m) => re.test(m));
  ok(hit && res[kind].every((m) => /^CONFIG[.\s]/.test(m)) && (kind === 'warnings' || res.mode === 'off'), 'story fixture "' + name + '" -> ' + kind + (kind === 'errors' ? ', story off' : ''), hit || res.errors.concat(res.warnings)[0] || 'not reported');
}
// the logbook-line and next-line checks moved from the old storyCheck into Engine.lint (editor warnings)
const lintFixtures = [
  ['unclosed crossing-out in a logbook line', (c) => { c.episodes[S1].lines[0].says = 'First find of my ~~last shift, so hook 1. The umbrella came from the waiting room.'; }, /^CONFIG\.episodes\[1\]\.lines\[0\]\.says has an unclosed ~~\. Fix: write a crossed-out word as ~~word~~\.$/],
  ['a line that omits a value its fact names', (c) => { c.episodes[S1].lines[2].says = 'Somebody rang from the city.'; }, /^CONFIG\.episodes\[1\]\.lines\[2\]\.says does not mention "Tomasz", which its facts name\. Fix: name it in the line, or check the fact\.$/],
  ['next with a stray placeholder', (c) => { c.episodes[S1].next = 'Next shift: {day}.'; }, /^CONFIG\.episodes\[1\]\.next uses \{day\}\. Fix: the only placeholder here is \{date\}\.$/],
];
for (const [name, mutate, re] of lintFixtures) {
  const c = JSON.parse(JSON.stringify(CONFIG));
  mutate(c);
  const l = Engine.lint(c), hit = l.find((m) => re.test(m));
  ok(hit, 'lint fixture "' + name + '"', hit || l[0] || 'not reported');
}

// content faults through PZ.config.check: the editor sees the fix; the error never reaches the solver as a crash
const contentFixtures = [
  ['unknown label', (c) => { c.episodes[S1].lines[0].facts[0][1] = 'umbrela'; }, /^CONFIG\.episodes\[1\]\.lines\[0\]\.facts\[0\] names "umbrela", which is not in this shift's sets\. Fix: did you mean "umbrella"\?$/],
  ['two solutions', (c) => { c.episodes[S1].lines.splice(6, 1); }, /^CONFIG\.episodes\[1\] has 2 solutions\. Fix: add a line such as ".+"\.$/],
  ['no solution', (c) => { c.episodes[S1].lines[6].facts = [['hook', 'umbrella', 3]]; }, /^CONFIG\.episodes\[1\] has no solution: lines l1 and l7 cannot both be true\. Fix: /],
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

// ------------------------------------------------------------------ 7b. row order: the Hooks page never shows the answer
sec('Row order');
{
  const f = Engine.rowFault, why = (b) => (f(b) || [])[1];
  ok(why([[0, 1, 2, 3, 4]]) === 'hook order' && why([[4, 3, 2, 1, 0]]) === 'reverse hook order' && why([[1, 2, 3, 4, 0]]) === 'a shifted diagonal' && why([[0, 2, 1]]) === undefined
    && (f([[2, 0, 4, 1, 3], [2, 0, 4, 1, 3]]) || [])[0] === 1 && f([[2, 0, 4, 1, 3], [1, 3, 0, 4, 2]]) === null, 'rowFault rejects hook order, reverse hook order, a shifted diagonal and two blocks in one order');
  for (const i of EPS.keys()) {
    const r = Engine.load(EPS[i], Engine.band(EPS, i), TEXT), b = r.ok && Engine.blocksOf(r.puz, r.puz.solution), rf = b && f(b);
    ok(b && !rf, EPS[i].id + ': no block lists its rows in hook order, reverse hook order or a shifted diagonal', b ? (rf ? 'sets.' + Engine.KEYS[rf[0]] + ' is in ' + rf[1] : 'hooks by row ' + b.map((x) => x.map((h) => h + 1).join('')).join(' ')) : r.message);
  }
  const c = JSON.parse(JSON.stringify(CONFIG)), l = (c.episodes[S1].sets.item = ['umbrella', 'violin case', 'red glove', 'cake tin', 'seed tray'], Engine.lint(c));
  ok(l.some((m) => /^CONFIG\.episodes\[1\]\.sets\.item is listed in hook order, .* Fix: list its values in another order\.$/.test(m)), 'lint (run on load) warns when a remix lists a set in hook order', l[0]);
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
    && Engine.lint({ text: TEXT, episodes: [ep] }).length === 0 && ep.lines.every((l) => [...l.says].length <= 92 && Engine.lineValues(r.puz, ep.lines.indexOf(l)).length >= 1 && Engine.lineValues(r.puz, ep.lines.indexOf(l)).length <= 3);
  gen.tiers[r.proof && r.proof.tier] = (gen.tiers[r.proof && r.proof.tier] || 0) + 1;
  if (good) {
    gen.ok++;
    gen.clues.push(ep.lines.length);
    if (r.proof.essential.every(Boolean)) gen.essential = (gen.essential || 0) + 1;
    if (k < (QUICK ? 40 : 200)) { const p = playByHints(r.puz); if (p.solved && !p.bad.length) gen.hints.push(p.hints); }
  } else if (gen.ok === k) info('week ' + week + ' failed: ' + (r.message || JSON.stringify(r.proof && { tier: r.proof.tier, two: r.proof.twoSided })));
}
ok(gen.ok === N_GEN, N_GEN + ' generated weeks: unique, T2, two-sided, every line needed (for uniqueness or for T2), lint-clean (rows in no giveaway order), lines <= 92 chars naming 1 to 3 values', gen.ok + '/' + N_GEN + ', tiers ' + JSON.stringify(gen.tiers));
ok(gen.hints.length === gen.ok, 'a hint-following player solves every generated week, and no Where or Why names a hook', gen.hints.length + '/' + gen.ok + ', hints p50 ' + pct(gen.hints, 0.5));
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
  const bare = Engine.selfTest(CONFIG, Object.assign({}, PZ, { story: undefined })); // as engine-test.mjs runs it: no pz-story
  ok(bare.every((q) => q.ok) && bare.length === res.length - 2 && bare.some((q) => /identical puzzles in full, short and off/.test(q.name)), 'selfTest without the pz-story block: ' + bare.length + ' checks pass, the engine-only separation check included');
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
    // the page's order: config, pz-core, the pz-story block as pages carry it (inline build), engine
    for (const f of [path.join(ROOT, 'story.js'), CORE, path.join(REPO, 'core', 'dist', 'pz-story.inline.js')]) await page.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
    await page.addScriptTag({ content: ENGINE_SRC });
    const res = await page.evaluate(async ([fnSrc]) => {
      const fn = new Function('return ' + fnSrc)();
      const v = PZ.config.check(CONFIG, Engine.SPEC, { story: Engine.storyOpts });
      const cfg = v.ok ? v.value : CONFIG;
      const t = performance.now();
      const self = Engine.selfTest(cfg, PZ);
      const selfMs = performance.now() - t;
      // the page's own path to an ending: solve, derive the key from the board, open with crypto.subtle
      const i = cfg.episodes.findIndex((e) => e.id === 'suitcase'), r = Engine.load(cfg.episodes[i], Engine.band(cfg.episodes, i), cfg.text);
      const s = Engine.reveal(r.puz, Engine.newState(r.puz)).reduce((st, a) => Engine.apply(st, a), Engine.newState(r.puz));
      const t2 = performance.now();
      const opened = await PZ.story.open(cfg.episodes[i].beats.find((b) => b.id === 'dawn-3').sealed, Engine.sealKey(r.puz, s));
      return { gold: fn(Engine, cfg, PZ), self: self.filter((q) => !q.ok).map((q) => q.name), selfN: self.length, selfMs, opened, openMs: performance.now() - t2,
        errors: v.errors.length + v.warnings.length + (v.story ? v.story.errors.length + v.story.warnings.length : 99) };
    }, [goldenOutput.toString()]);
    ok(res.errors === 0, 'Chromium: CONFIG and its story (PZ.story.check, the inline pz-story block) check clean');
    ok(res.gold === nodeGold, 'Chromium output is byte-identical to node (casebook weeks, hint transcripts, keys)', res.gold.length + ' bytes');
    ok(res.self.length === 0, 'Chromium: selfTest passes', res.self.join(' | ') || res.selfN + ' checks, ' + res.selfMs.toFixed(0) + ' ms');
    ok(JSON.stringify(res.opened) === JSON.stringify(ENDINGS.suitcase['dawn-3']), 'Chromium: PZ.story.open opens the shift 3 ending, sign included, from the solved board with crypto.subtle', res.openMs.toFixed(0) + ' ms');
  } finally { await b.close(); }
}

// ------------------------------------------------------------------ 10b. remix-safety fault fixtures (round 3)
// Each fixture is the built page with one CONFIG slip a remixer might make, loaded in Chromium from memory as
// http://localhost/ (crypto.subtle needs a secure context). The page must name the slip, with no TypeError.
async function fixtures() {
  sec('Remix-safety fixtures');
  if (args.includes('--no-browser')) { info('Chromium skipped (--no-browser)'); return; }
  const pg = fs.readFileSync(path.join(ROOT, 'page', 'index.html'), 'utf8');
  const swap = (from, to) => { const n = typeof from == 'string' ? pg.split(from).length - 1 : (pg.match(new RegExp(from.source, 'g')) || []).length;
    if (n !== 1) throw new Error('fixture anchor found ' + n + ' times: ' + from); return pg.replace(from, to); };
  const dawn1 = /(\{ id: "dawn-1", on: "solved", who: "marsh", )sealed: "[^"]*"/;
  const FX = [
    ['shipped page', pg],
    ['C1 core word written as text with {0} and {1}', swap('save: {}, story: {}', 'save: {}, story: { of: "{0} de {1}" }')],
    ['C1 core word written as text with named slots', swap('save: {}, story: {}', 'save: {}, story: { of: "{n} de {m}" }')],
    ['C1 core word written as a number', swap('save: {}, story: {}', 'save: {}, story: { of: 5 }')],
    ['C2 plain-text ending with misspelt sign keys', swap(dawn1, '$1text: "Fixture morning.", sign: { plyer: true, lg: "You signed." }')],
    ['C2 plain-text ending with a 140-character log', swap(dawn1, '$1text: "Fixture morning.", sign: { player: true, log: "' + 'x'.repeat(140) + '" }')],
    ['C3 beats that are not a list', swap('beats: [\n        { id: "practice", on: "start"', 'beats: { x: 1 }, zz: [\n        { id: "practice", on: "start"')],
    ['C5 np.labels key that matches no label', swap('labels: { "Ticket E": "the item on Ticket E" }', 'labels: { "Tiket E": "the item on Ticket E" }')],
  ];
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (e) { ok(false, 'playwright is available', e.message); return; }
  const b = await chromium.launch(), out = {};
  try {
    for (const [name, html] of FX) {
      const page = await b.newPage(), errs = [];
      page.on('pageerror', (e) => errs.push(String(e)));
      page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
      await page.route('http://localhost/fx.html', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: html }));
      await page.route(/^(?!http:\/\/localhost\/fx\.html)/, (r) => r.abort()); // no network
      await page.goto('http://localhost/fx.html');
      await page.waitForSelector('html[data-ready]', { timeout: 15000 }).catch(() => {});
      out[name] = await page.evaluate(() => ({ state: document.documentElement.dataset.state, errors: (window.__qa || {}).errors || [], warnings: (window.__qa || {}).warnings || [],
        overlay: (document.querySelector('[data-pz-fail=overlay]') || {}).innerText || '' }));
      if (out[name].state !== 'error') { // the Contents: the Story so far row's count, in CONFIG's words
        await page.click('.pz-mast button:last-of-type').catch(() => {}); await page.waitForTimeout(300);
        out[name].journalNote = await page.evaluate(() => { const b = [...document.querySelectorAll('dialog[open] .pz-toc button')].find((x) => /Story so far/.test(x.textContent)); const n = b && b.querySelector('small'); return n ? n.textContent.trim() : null; });
      }
      out[name].type = errs.filter((e) => /TypeError/.test(e));
      await page.close();
    }
  } finally { await b.close(); }
  const r = (k) => out[k], all = (x) => x.errors.concat(x.warnings).join(' | '), clean = (x) => !x.type.length;
  let x = r('shipped page');
  ok(x.state !== 'error' && !x.errors.length && !x.warnings.length && clean(x), 'shipped page: ready, 0 errors, 0 warnings', x.state + ' · ' + (all(x) || 'none'));
  x = r('C1 core word written as text with {0} and {1}');
  ok(x.state !== 'error' && !x.errors.length && !x.warnings.length && /^Shift 1 · 0 de \d$/.test(x.journalNote) && clean(x), 'C1: story.of as "{0} de {1}" is core 0.2.1 text: no warning, and Contents reads it (after the shift\'s name)', x.journalNote || all(x));
  x = r('C1 core word written as text with named slots');
  ok(/CONFIG\.text\.story\.of has \{n\}, which core shows as typed\. Fix: write \{0\}, \{1\}/.test(all(x)) && x.state !== 'error' && clean(x), 'C1: story.of as "{n} de {m}" is warned: core fills only {0} and {1}', x.warnings.find((w) => /story\.of/.test(w)));
  x = r('C1 core word written as a number');
  ok(x.state === 'error' && /CONFIG\.text\.story\.of must be a function, as in core/.test(x.overlay) && /Fix:/.test(x.overlay) && clean(x), 'C1: story.of as a number stops the page with a named fault', x.overlay.split('\n').find((l) => /story\.of/.test(l)) || x.state);
  x = r('C2 plain-text ending with misspelt sign keys');
  ok(/sign\.plyer is not a sign setting/.test(all(x)) && /sign\.lg is not a sign setting/.test(all(x)) && x.state !== 'error' && clean(x), 'C2: a plain-text ending\'s misspelt sign keys are warned, play goes on', x.warnings.filter((w) => /sign/.test(w)).length + ' sign warnings');
  x = r('C2 plain-text ending with a 140-character log');
  ok(/sign\.log must be text of at most 90 characters/.test(all(x)) && clean(x), 'C2: a plain-text ending\'s overlong sign log is warned');
  x = r('C3 beats that are not a list');
  ok(x.state === 'error' && /CONFIG\.episodes\[0\]\.beats/.test(x.overlay) && /list/.test(x.overlay) && !/TypeError/.test(x.overlay) && clean(x), 'C3: beats written as an object get core\'s shape fault, not a TypeError', x.overlay.split('\n').find((l) => /beats/.test(l)) || x.state);
  ok((pg.match(/\/\*! SPEC: CONFIG\.text/g) || []).length === 1 && /search "SPEC: CONFIG\.text"/.test(pg), 'C4: the engine\'s SPEC legend ships once, and the CONFIG header points to it');
  x = r('C5 np.labels key that matches no label');
  ok(/CONFIG\.text\.np\.labels\["Tiket E"\] matches no label/.test(all(x)) && x.state !== 'error' && clean(x), 'C5: an orphaned np.labels key is warned');
}

// ------------------------------------------------------------------ 10c. the round-4 polish musts, on the built page
// The built page in Chromium (served from memory as http://localhost/, fresh storage per run, no network, fallback fonts),
// played with __qa.answer()'s plan. Must 1: the result sheet on the "last page kept" path. Must 2: a hint about a row no
// open line shows goes to the Hooks page, on every rung. Must 3: Settings after Skip story. Must 4: the clock.
async function polish() {
  sec('Round 4 polish (musts 1-4)');
  if (args.includes('--no-browser')) { info('Chromium skipped (--no-browser)'); return; }
  const html = fs.readFileSync(path.join(ROOT, 'page', 'index.html'), 'utf8'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (e) { ok(false, 'playwright is available', e.message); return; }
  const b = await chromium.launch(), errs = [];
  const fresh = async (w, h) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }), page = await ctx.newPage();
    page.on('pageerror', (e) => errs.push(String(e)));
    await page.route('http://localhost/m.html', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: html }));
    await page.route(/^(?!http:\/\/localhost\/m\.html)/, (r) => r.abort());
    await page.goto('http://localhost/m.html'); await page.waitForSelector('html[data-ready]', { timeout: 15000 });
    return page;
  };
  const SKIP = '.cd .pz-acts .pz-btn:not(.is-primary)', save = (page) => page.evaluate(() => JSON.parse(localStorage['pz.marrowby.save'] || '{}').data || {});
  const tap = async (page, [sel, n]) => { for (let k = 0; k < n; k++) { await page.click(sel); await wait(70); } };
  const plan = (page) => page.evaluate(() => window.__qa.answer().filter(([s]) => s.startsWith('#g')));
  const skipNow = async (page, first) => { await page.click('#t1'); await tap(page, first); await page.waitForSelector(SKIP, { timeout: 4000 }); await page.click(SKIP); await wait(200); };
  const qa = (page) => page.evaluate(() => ({ errors: window.__qa.errors, warnings: window.__qa.warnings }));
  try {
    // must 1: Skip story, then the result: the note is the line, and the figures clear the actions in both viewer frames
    let page = await fresh(390, 592), P = await plan(page);
    await skipNow(page, P[0]);
    for (const st of (await plan(page))) await tap(page, st);
    await page.waitForSelector('dialog[data-pz-dialog=win][open]', { timeout: 8000 }); await wait(900);
    const sheet = () => page.evaluate(() => { const d = document.querySelector('dialog[data-pz-dialog=win][open]'); d.scrollTop = 0;
      const st = d.querySelector('.pz-stats').getBoundingClientRect(), ac = d.querySelector('.pz-acts').getBoundingClientRect();
      return { line: (d.querySelector('.pz-line') || {}).textContent, note: !!d.querySelector('.lr ~ .pz-note'), clear: Math.round(ac.top - st.bottom), max: getComputedStyle(d).maxHeight, vh: innerHeight }; });
    let r = await sheet(), lk = RAW_CONFIG.text.ui.lastPageKept;
    ok(r.line === lk && !r.note, 'must 1: after Skip story the result\'s line is "' + lk + '", with no extra note in the body', r.line);
    ok(r.max === (r.vh - 88) + 'px', 'must 1: at 390x592 (the owner frame) the short-phone rule (max-height 600px) lets the sheet rise to the canopy', r.max);
    ok(r.clear >= 0, 'must 1: at 390x592 the figures end above the actions at scroll 0', r.clear + ' px clear');
    await page.setViewportSize({ width: 390, height: 551 }); await wait(400); r = await sheet();
    ok(r.clear >= 0, 'must 1: at 390x551 (the signed-out frame) the figures end above the actions at scroll 0', r.clear + ' px clear');
    let q = await qa(page);
    ok(!q.errors.length && !q.warnings.length, 'must 1: no errors or warnings on the Skip path', (q.errors.concat(q.warnings).join(' | ') || 'none'));
    await page.context().close();

    // must 2: a hint about a row that no open line shows (shift 1: Mr Abara, the seed tray) goes to the Hooks page
    page = await fresh(390, 844); P = await plan(page);
    await skipNow(page, P[0]);
    const look = () => page.evaluate(() => ({ hooks: document.querySelector('#t1').getAttribute('aria-selected') == 'true', text: document.querySelector('.hs .ht').textContent,
      seen: [...document.querySelectorAll('.pg.on .is-hint')].filter((c) => c.getBoundingClientRect().height > 0).length }));
    const probe = async () => { await page.click('#t0'); await wait(100); await page.click('button[data-pz-action=hint]'); await wait(300); return look(); };
    let first = null, found = null, rungs = [];
    for (const st of (await plan(page))) {
      const h1 = await probe();
      first = first || h1;
      if (h1.hooks) { found = h1; break; }
      await page.click('.hs .pz-acts .pz-btn:last-child'); await page.click('#t1'); await tap(page, st);
    }
    ok(first && !first.hooks && /line \d/i.test(first.text), 'must 2: a hint that names a line opens it on the Logbook and stays there', first && first.text);
    ok(found && found.hooks, 'must 2: rung 1 of a hint about a row on no open line switches to the Hooks page', found && found.text);
    if (found) for (let k = 0; k < 3; k++) { await page.click('#t0'); await wait(80); await page.click('.hs .is-primary'); await wait(350); rungs.push(await look()); }
    ok(rungs.length == 3 && rungs.every((x) => x.hooks), 'must 2: rungs 2, 3 and 4, each asked from the Logbook, go to the Hooks page', rungs.map((x) => x.text).join(' / '));
    ok(rungs[1] && rungs[1].seen >= 1, 'must 2: rung 3 outlines cells that are on screen', rungs[1] && rungs[1].seen + ' visible hint cells');
    // the playtester's case: every row placed but the seed tray and Mr Abara, which no logbook line names
    await page.click('.hs .pz-acts .pz-btn:last-child').catch(() => {}); await page.click('#t1');
    const rowOf = (sel) => page.evaluate((x) => { const m = /#g(\d+) \[role=row\]:nth-child\((\d+)\)/.exec(x); return document.querySelector('#g' + m[1]).previousElementSibling.children[m[2] - 1].textContent; }, sel);
    for (const st of (await plan(page))) if (!/^(seed tray|Mr Abara)$/.test(await rowOf(st[0]))) await tap(page, st);
    let off = null; const h1 = await probe();
    if (/seed tray|Mr Abara/.test(h1.text)) { await page.click('.hs .is-primary'); await wait(300); await page.click('#t0'); await page.click('.hs .is-primary'); await wait(350); off = { h1, h3: await look() }; }
    ok(off && off.h1.hooks && off.h3.hooks && off.h3.seen >= 1, 'must 2: a hint about ' + (off ? off.h1.text.replace(/^Look at |\.$/g, '') : 'Mr Abara or the seed tray') + ' (on no logbook line) shows its cell on the Hooks page', off && off.h1.text + ' / ' + off.h3.text + ' · ' + off.h3.seen + ' visible');
    await page.context().close();

    // the next mark clears Check's wrong flags and the hint (a guard for the round-4 progress-note change)
    page = await fresh(390, 844); P = await plan(page);
    await skipNow(page, P[0]);
    const wrong = P[1][0].replace(/nth-child\((\d)\)$/, (m, d) => 'nth-child(' + (d % 5 + 1) + ')');
    await page.click(wrong); await wait(80); await page.click(wrong); await wait(500);
    await page.click('button[data-pz-action=hint]'); await wait(300); await page.click('.hs:not(.cd) .pz-acts button:has-text("' + RAW_CONFIG.text.rungs.check + '")'); await wait(300);
    const flagged = await page.evaluate(() => document.querySelectorAll('.is-bad').length);
    await page.click('.hs:not(.cd) .pz-acts .pz-btn:last-child'); await page.click(wrong); await wait(300);
    ok(flagged > 0 && !(await page.evaluate(() => document.querySelectorAll('.is-bad').length)), 'a mark after Check my marks clears its wrong flags', flagged + ' flagged, then 0');
    await page.context().close();

    // must 3: Skip story, then Settings: no Story mode is shown as chosen, it says why, and choosing Full brings the cards back
    page = await fresh(390, 844); P = await plan(page);
    await skipNow(page, P[0]);
    const settings = async () => { await page.click('.pz-mast button:last-of-type'); await wait(250); await page.click('dialog[open] .pz-toc button:has-text("Settings")'); await wait(300);
      return page.evaluate(() => { const fs = document.querySelector('dialog[data-pz-dialog=settings][open] [value=short]').closest('fieldset');
        return { checked: [...fs.querySelectorAll('input')].filter((x) => x.checked).map((x) => x.value), note: (fs.querySelector('.pz-note') || {}).textContent || '' }; }); };
    let s1 = await settings();
    ok(!s1.checked.length && s1.note === RAW_CONFIG.text.ui.skipToast, 'must 3: after Skip story, Settings shows no Story mode chosen, and says the story is skipped', JSON.stringify(s1));
    const capSkip = await page.evaluate(() => document.querySelector('[data-pz-part=status]').textContent), tbo = RAW_CONFIG.text.ui.turnBackOn;
    const chipSkip = await page.evaluate((t) => [...document.querySelectorAll('.chip')].some((c) => c.textContent.includes(t)), tbo);
    await page.click('dialog[data-pz-dialog=settings][open] fieldset:has([value=short]) [value=full]'); await wait(200);
    const sk = (await save(page)).sk;
    await page.keyboard.press('Escape'); await wait(300);
    const capFull = await page.evaluate(() => ({ cap: document.querySelector('[data-pz-part=status]').textContent, chip: [...document.querySelectorAll('.chip')].map((c) => c.textContent) }));
    ok(capSkip === RAW_CONFIG.text.ui.skipToast && chipSkip && capFull.cap !== capSkip && !capFull.chip.some((t) => t.includes(tbo)), 'must 3: once the skip ends, the caption no longer says it is skipped and the Turn back on chip is gone', JSON.stringify({ capSkip, chipSkip, ...capFull }));
    let card = null;
    for (const st of (await plan(page)).slice(1)) { await tap(page, st); await wait(250); card = await page.evaluate(() => { const c = document.querySelector('.cd'); return c && c.getAttribute('aria-label'); }); if (card) break; }
    ok(!sk && card, 'must 3: choosing Full in Settings ends the skip: the next counterfoil comes up as a card', card);
    const s2 = await settings();
    ok(s2.checked.join() === 'full' && !s2.note, 'must 3: Settings then shows Full, with no note', JSON.stringify(s2));
    await page.context().close();

    // must 4: the clock waits while a story card is up, and stops at the last mark
    page = await fresh(390, 844); P = await plan(page);
    const t0 = Date.now(); let held = 0;
    await page.click('#t1');
    for (let i = 0; i < P.length; i++) {
      await tap(page, P[i]); await wait(120);
      if (i < P.length - 1 && await page.$('.cd')) { const t = Date.now(); await wait(1600); held += Date.now() - t; await page.click('.cd .is-primary'); await wait(80); }
    }
    const tLast = Date.now(), atWin = (await save(page)).b['seed-tray'].t;
    await page.waitForSelector('.cd .is-primary', { timeout: 4000 }); await wait(2500); await page.click('.cd .is-primary'); // the final counterfoil, read slowly
    for (let k = 0; k < 4 && !(await page.$('dialog[data-pz-dialog=win][open]')); k++) { await page.waitForSelector('dialog[open] .is-primary', { timeout: 6000 }); await wait(400); await page.click('dialog[open] .is-primary'); await wait(400); }
    const B4 = (await save(page)).b['seed-tray'];
    ok(held >= 3000 && B4.ms <= tLast - t0 - held + 700, 'must 4: the time leaves out the ' + (held / 1000).toFixed(1) + ' s that story cards were up', 'Time ' + B4.ms + ' ms, ' + (tLast - t0) + ' ms from load to the last mark');
    ok(atWin.completed && B4.ms === atWin.ms, 'must 4: the clock stops at the last mark: the final card and the last pages add nothing', atWin.ms + ' ms at the last mark, ' + B4.ms + ' ms on the result');
    await page.context().close();

    // must 4 across a reload: a reload while a card is up neither resets the clock nor counts the card
    page = await fresh(390, 844); P = await plan(page);
    await page.click('#t1'); await tap(page, P[0]); await page.waitForSelector('.cd', { timeout: 4000 });
    const a = (await save(page)).b['seed-tray'].t.ms; await wait(2500);
    await page.reload(); await page.waitForSelector('html[data-ready]', { timeout: 15000 });
    const c = (await save(page)).b['seed-tray'].t.ms;
    ok(c >= a && c - a < 1000, 'must 4: a reload while a card is up keeps the time and does not count the card', a + ' ms before, ' + c + ' ms after');
    await page.context().close();

    // must 4, the spot check's leak: a mark in a card's first 1.5 s leaves the card up, and must not restart the clock under it
    page = await fresh(390, 844); P = await plan(page);
    await page.click('#t1'); await tap(page, P[0]); await page.waitForSelector('.cd', { timeout: 4000 });
    const a4 = (await save(page)).b['seed-tray'].t.ms;
    await page.click(P[1][0].replace(/nth-child\((\d)\)$/, (m, d) => 'nth-child(' + (d % 5 + 1) + ')')); await wait(3000);
    const up = !!(await page.$('.cd'));
    await page.click('.cd .is-primary'); await wait(80); await tap(page, P[1]); await wait(150);
    const c4 = (await save(page)).b['seed-tray'].t.ms;
    ok(up && c4 - a4 < 2000, 'must 4: a mark made in a card\'s first 1.5 s keeps the card up and the clock paused under it (3 s held)', (up ? 'card up' : 'card gone') + ', ' + (c4 - a4) + ' ms counted between the two saves');
    await page.context().close();
  } catch (e) { ok(false, 'round 4 polish run', String(e && e.message || e).slice(0, 300)); } finally { await b.close(); }
  ok(!errs.length, 'round 4 polish: no page errors', errs.join(' | ') || 'none');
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
  { // the later-cast check (core's PZ.story.check leaves it to the house): an episode names no owner who first appears later
    const met = new Set(CONFIG.story.cast.map((c) => c.name)), later = [];
    EPS.forEach((ep, i) => { for (const o of ep.sets.owner) if (/^[A-Z]/.test(o) && !met.has(o)) { met.add(o); EPS.slice(0, i).forEach((e) => (e.beats || []).forEach((b) => { if (b.text && new RegExp('\\b' + o + '\\b').test(b.text)) later.push(e.id + ' ' + b.id + ' names ' + o); })); } });
    ok(!later.length, 'no episode names an owner who first appears in a later episode', later[0] || '0');
  }
  { // 5d: a counterfoil is signed with the cast name verbatim, and it is the owner on that hook; no who = the kept lamp
    const cast = Object.fromEntries(CONFIG.story.cast.map((c) => [c.id, c.name])), bad = [], kept = [];
    EPS.forEach((ep, i) => {
      const r = Engine.load(ep, Engine.band(EPS, i), TEXT), N = r.puz.N;
      for (const b of (ep.beats || []).filter((q) => q.on === 'unit')) {
        const h = +b.key.slice(5) - 1, owner = r.puz.values[1][r.puz.solution.slice(N, 2 * N).indexOf(h)];
        if (b.who) { if (cast[b.who] !== owner) bad.push(ep.id + ' ' + b.id + ': ' + cast[b.who] + ' signs for ' + owner); } else kept.push(ep.id + ':' + owner);
      }
    });
    ok(!bad.length, '5d: every owner card is signed with its cast name, exactly the owner on that hook', bad[0] || EPS.length + ' episodes');
    ok(kept.join() === 'seed-tray:Ticket E,sun-hat:Ticket E,suitcase:Ticket E', 'the kept lamp: in each shift the one unit beat with no who is Ticket E\'s', kept.join(', '));
  }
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
  // JUDGE.md §3.15 (re-based by the owner, 2026-12-11): the game part is page/index.html minus the pz-core block, as
  // check-page measures it: at most 137 KiB (target 135); the page's CONFIG block, comments and all, at most 27 KiB.
  const strip = require(path.join(REPO, 'core', 'build.js')).stripInline, K = (n) => (n / 1024).toFixed(2);
  const se = Buffer.byteLength(strip(fs.readFileSync(path.join(ROOT, 'engine.js'), 'utf8'))), ss = Buffer.byteLength(strip(fs.readFileSync(path.join(ROOT, 'story.js'), 'utf8')));
  const pg = fs.readFileSync(path.join(ROOT, 'page', 'index.html'), 'utf8'), m = /<script\b[^>]*\bid=["']pz-core["'][^>]*>/i.exec(pg);
  const core = m ? pg.indexOf('</script>', m.index + m[0].length) - (m.index + m[0].length) : 0, page = Buffer.byteLength(pg);
  const part = page - (m ? Buffer.byteLength(pg.slice(m.index + m[0].length, m.index + m[0].length + core)) : 0);
  const cm = /<script\b[^>]*\bid=["']config["'][^>]*>/i.exec(pg), cfgB = cm ? Buffer.byteLength(pg.slice(cm.index + cm[0].length, pg.indexOf('</script>', cm.index))) : Infinity;
  info('inline-stripped: engine ' + K(se) + ' KiB, CONFIG ' + K(ss) + ' KiB; page ' + page + ' B (' + K(page) + ' KiB)');
  ok(part <= 137 * 1024, 'game part (page/index.html minus pz-core) within 137 KiB' + (part > 135 * 1024 ? ' (WARN: over the 135 KiB target)' : ''), K(part) + ' KiB');
  ok(cfgB <= 27 * 1024, 'the CONFIG block within 27 KiB', cfgB + ' B (' + K(cfgB) + ' KiB)');
  ok(page <= 300 * 1024, 'page within 300 KiB (307,200 B)', page + ' B');
  ok(both.raw <= 140 * 1024, 'engine + story within the @puzzle game-part budget (fail > 140 KiB, warn > 100 KiB)', (both.raw / 1024).toFixed(1) + ' KiB' + (both.raw > 100 * 1024 ? ' WARN' : ''));
  return { engine: e, story: s, both, stripped: { engine: se, story: ss } };
}

(async () => {
  await sealedRuns();
  await browser();
  await fixtures();
  await polish();
  const table = wordTable();
  nameLint();
  const sz = sizes();
  // ------------------------------------------------------------------ summary
  const fails = rows.filter((r) => !r.ok);
  console.log('\n================ SUMMARY ================');
  for (const p of proofs) console.log((p.id + '            ').slice(0, 13) + ' count ' + p.count + ' · T' + p.tier + ' (band T' + p.band.join('-T') + ') · ' + p.lines + ' lines / ' + p.facts + ' facts · steps ' + JSON.stringify(p.steps) + ' · two-sided ' + p.twoSided + ' · every line needed ' + p.needed.every(Boolean));
  console.log('casebook      ' + gen.ok + '/' + N_GEN + ' generated weeks unique, T2, two-sided; lines p50 ' + pct(gen.clues, 0.5));
  for (const t of table) console.log((t.id + '            ').slice(0, 13) + ' story words ' + t.total + ' (path ' + t.path + ')');
  console.log('sizes         engine ' + sz.engine.raw + ' B / ' + sz.engine.gz + ' gz · story ' + sz.story.raw + ' B / ' + sz.story.gz + ' gz · total ' + (sz.both.raw / 1024).toFixed(1) + ' KiB raw, ' + (sz.both.gz / 1024).toFixed(1) + ' KiB gzip · inline-stripped engine ' + (sz.stripped.engine / 1024).toFixed(1) + ' KiB, CONFIG ' + (sz.stripped.story / 1024).toFixed(1) + ' KiB');
  const bySec = {};
  for (const r of rows) { bySec[r.section] = bySec[r.section] || [0, 0]; bySec[r.section][r.ok ? 0 : 1]++; }
  for (const [k, [p, f]] of Object.entries(bySec)) console.log((k + '                                    ').slice(0, 36) + p + ' pass' + (f ? ', ' + f + ' FAIL' : ''));
  console.log('engine:       ' + (PAGE_ENGINE ? 'the <script id="engine"> block in page/index.html (the minified mirror)' : 'engine.js (the source)'));
  console.log('TOTAL: ' + (rows.length - fails.length) + '/' + rows.length + ' checks pass' + (fails.length ? ' — FAILED: ' + fails.map((f) => f.name).join(' | ') : ''));
  process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
