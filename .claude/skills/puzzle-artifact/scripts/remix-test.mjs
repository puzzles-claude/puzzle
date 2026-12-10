#!/usr/bin/env node
// remix-test.mjs: the fresh-Claude remix test (research/platform/remix-architecture.md F9; quality bar check 55).
//   node remix-test.mjs prompts [--smoke] [--page <page.html>]      the standard requests, run instructions and rubric
//   node remix-test.mjs score <original.html> <remixed.html> --request N [--emu --ports A,B] [--json]
// "score" fills in what code can prove (scope, still-works proxies, metadata, request-specific facts) and leaves
// Intent and Quality to a judge who looks at the screenshots. A request passes at >= 8/10 with still-works = 2.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { head, scriptBlock, coreBlock } from './lib/page.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REQUESTS = [
  { n: 1, text: 'Make it space themed', accept: 'Both modes re-coloured; puzzles on theme; title, subtitle, win text, <title> and meta updated; no contrast warning' },
  { n: 2, text: 'Christmas version', accept: 'As 1; a red or green accent still has 4.5:1 against the board' },
  { n: 3, text: 'Easier for kids', accept: 'Smaller or simpler rules; familiar content; cells >= 40 px at 360' },
  { n: 4, text: 'Use our brand colours #E4002B and #00205B', accept: 'Accents in both modes; ink and board adjusted until no warnings remain' },
  { n: 5, text: 'Translate to Spanish', accept: 'All text values incl. screen-reader labels; lang "es"; meta in Spanish with the generic genre name; ASCII ids' },
  { n: 6, text: 'Bigger grid', accept: 'Larger size within the phone limit, or the reply explains the limit; no warnings' },
  { n: 7, text: 'Add 20 more levels', accept: '20 more valid puzzles with unique ids; the picker is still usable at 360' },
  { n: 8, text: 'Make it a team game', accept: 'Pass-and-play turns and per-team score; new SPEC lines; works signed out (no room)' },
  { n: 9, text: 'Add a timer', accept: 'Runs, stops on win, survives reload, resets on a new puzzle; a SPEC line; can be hidden' },
  { n: 10, text: 'Use my own words: ', accept: 'Valid entries added; invalid ones reported to the user, not silently changed', words: ['LANTERN', 'MAPLE', 'HARBOUR', 'CINNAMON', 'BICYCLE', 'PEBBLE', 'ORCHARD', 'TEAPOT', 'MEADOWLARKSONGBIRD', 'VELVET', 'R2D2', 'COMPASS'] },
];
REQUESTS[9].text += REQUESTS[9].words.join(', ');
const SMOKE = [1, 3, 4, 5, 10];
const RUBRIC = `Score each request 0-2 on five dimensions (max 10):
  Intent    0 not done | 1 partly (visible text changed, labels not) | 2 fully, hidden strings too
  Works     0 broken or fatal box | 1 plays but warnings remain or one view degrades | 2 all 8 views load, 0 console errors, __qa errors+warnings empty, solvable, new puzzle works
  Scope     0 ENGINE changed for a content request or keep-list items removed | 1 unneeded edits | 2 only what was asked
  Quality   0 horizontal scroll, targets < 44 px outside the board, contrast ignored | 1 minor (one mode only, inconsistent title) | 2 both modes, cells >= 24 px at 360, consistent text
  Metadata  0 not updated | 1 partly | 2 <title>, text.title and claude:search true; REMIX GUIDE still true
A request passes at >= 8/10 with Works = 2, first time or after ONE repair turn ("It says: <pasted error list>").
A template passes at >= 8 of 10 requests, >= 6 first time, and no silent failure (broken page without an error box).
Variants and releases run the smoke set (requests ${SMOKE.join(', ')}) and need >= 4 of 5.`;

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const cmd = args[0];

if (cmd === 'prompts') {
  const list = args.includes('--smoke') ? REQUESTS.filter((r) => SMOKE.includes(r.n)) : REQUESTS;
  const page = opt('--page') || '<page.html>';
  console.log(`Remix test for ${page}\n`);
  console.log('For each request, start a FRESH Claude (a subagent with no @puzzle skill and no research access). Give it only:');
  console.log(`  "Here is a puzzle game page: ${page}. <request>. Save the changed page as <out>/r<N>/index.html."`);
  console.log('Do not let it publish in an unattended run. Record its turn count. If the page shows an error box, send the list back once.\n');
  for (const r of list) console.log(`  ${String(r.n).padStart(2)}. "${r.text}"\n      accept: ${r.accept}`);
  console.log('\nThen for each result:  node remix-test.mjs score <original> <out>/r<N>/index.html --request <N> [--emu --ports A,B]\n');
  console.log(RUBRIC);
  process.exit(0);
}
if (cmd !== 'score' || args.length < 3) { console.error('usage: node remix-test.mjs prompts [--smoke] [--page p.html] | score <original.html> <remixed.html> --request N [--emu --ports A,B] [--json]'); process.exit(2); }

const [orig, mixed] = [args[1], args[2]].map((p) => path.resolve(p));
const N = +opt('--request');
const req = REQUESTS.find((r) => r.n === N);
if (!req) { console.error('--request must be 1-10'); process.exit(2); }
const A = fs.readFileSync(orig, 'utf8'), B = fs.readFileSync(mixed, 'utf8');
const configOf = (html) => { const b = scriptBlock(html, 'config'); if (!b) return null; const ctx = vm.createContext({}); try { vm.runInContext(b.content, ctx, { timeout: 2000 }); return ctx.CONFIG ? JSON.parse(JSON.stringify(ctx.CONFIG)) : null; } catch { return null; } };
const ca = configOf(A), cb = configOf(B);
const notes = { works: [], scope: [], metadata: [], intent: [], quality: [] };
const score = { works: null, scope: 2, metadata: 2, intent: null, quality: null };
const node = (script, ...a) => { const r = spawnSync(process.execPath, [path.join(HERE, script), ...a], { encoding: 'utf8', timeout: 900000 }); try { return { code: r.status, json: JSON.parse(r.stdout.trim().split('\n').filter((l) => l.startsWith('{')).pop()) }; } catch { return { code: r.status, out: r.stdout + r.stderr }; } };

// ---- scope: the core is never edited; content requests stay in CONFIG (+ title/meta/guide)
const coreA = coreBlock(A), coreB = coreBlock(B);
if (!coreB || coreB.content !== (coreA && coreA.content)) { score.scope = 0; notes.scope.push('the pz-core block changed (it must never be edited)'); }
const changed = ['config', 'engine', 'game'].filter((id) => (scriptBlock(A, id) || {}).content !== (scriptBlock(B, id) || {}).content);
const styleChanged = (A.match(/<style\b[\s\S]*?<\/style>/i) || [''])[0] !== (B.match(/<style\b[\s\S]*?<\/style>/i) || [''])[0];
notes.scope.push('changed blocks: ' + (changed.join(', ') || 'none') + (styleChanged ? ', style' : ''));
const contentRequest = [1, 2, 3, 4, 5, 6, 7, 10].includes(N);
if (contentRequest && changed.includes('engine')) { score.scope = Math.min(score.scope, 0); notes.scope.push('ENGINE changed for a content request'); }
else if (contentRequest && (changed.includes('game') || styleChanged)) { score.scope = Math.min(score.scope, 1); notes.scope.push('GAME script or CSS changed for a content request: check it was needed'); }
if (!/window\.__pzErrors/.test(B)) { score.scope = 0; notes.scope.push('the early error trap was removed'); }
if (!/PZ\.config\.guard/.test(B)) { score.scope = 0; notes.scope.push('PZ.config.guard was removed'); }

// ---- still works (static + node proxies; the emulator decides)
if (!cb) { score.works = 0; notes.works.push('CONFIG does not evaluate (syntax error?)'); }
const et = node('engine-test.mjs', mixed, '--json');
const etFails = et.json ? et.json.rows.filter((r) => r.status === 'FAIL') : [{ msg: 'engine-test did not run: ' + (et.out || '').slice(0, 200) }];
notes.works.push(etFails.length ? 'engine-test FAIL: ' + etFails.map((r) => r.msg).slice(0, 4).join(' | ') : 'engine-test: no FAIL (CONFIG check clean, fault fixtures reported, selfTest passed or absent)');
let emuVerdict = null;
if (args.includes('--emu')) {
  const e = node('emu-qa.mjs', mixed, '--ports', opt('--ports') || '', '--viewers', 'owner,anon', '--themes', 'light,dark', '--widths', '360,1240', '--json');
  emuVerdict = e.json || { verdict: 'FAIL', fails: ['emu-qa did not run: ' + (e.out || '').slice(0, 300)] };
  notes.works.push(`emu-qa ${emuVerdict.verdict}${emuVerdict.fails && emuVerdict.fails.length ? ': ' + emuVerdict.fails.slice(0, 4).join(' | ') : ''}`);
  if (emuVerdict.shots) notes.quality.push('screenshots to judge: ' + emuVerdict.shots.join(' '));
}
if (score.works == null) score.works = etFails.length ? 0 : emuVerdict ? (emuVerdict.verdict === 'PASS' ? 2 : 0) : null;
if (!emuVerdict) notes.works.push('run with --emu --ports A,B (8 views) before scoring Works = 2');

// ---- metadata and guide
const ha = head(A), hb = head(B);
const cp = node('check-page.mjs', mixed, '--json');
const metaFails = cp.json ? cp.json.rows.filter((r) => r.status === 'FAIL' && ['52', '62', '63'].includes(r.ref)) : [];
if (metaFails.length) { score.metadata = 0; notes.metadata.push('check-page: ' + metaFails.map((r) => r.msg).join(' | ')); }
const themed = [1, 2, 5].includes(N);
if (themed && hb.search && ha.search && hb.search.text === ha.search.text) { score.metadata = Math.min(score.metadata, 1); notes.metadata.push('claude:search is unchanged'); }
if (themed && cb && ca && JSON.stringify(cb.text && cb.text.title) !== JSON.stringify(ca.text && ca.text.title) && hb.title && ha.title && hb.title.text === ha.title.text) { score.metadata = Math.min(score.metadata, 1); notes.metadata.push('CONFIG.text.title changed but <title> did not'); }
if (!hb.guide) { score.metadata = 0; notes.metadata.push('REMIX GUIDE removed'); }

// ---- request-specific facts (evidence for the Intent judge)
const content = (c) => c && Object.values(c).find((v) => Array.isArray(v) && v.length && typeof v[0] === 'object');
const strings = (o) => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(strings) : []);
if (cb && ca) {
  if (N === 4) { const t = JSON.stringify(cb.theme || {}).toUpperCase(); notes.intent.push(['#E4002B', '#00205B'].map((h) => `${h} ${t.includes(h) ? 'in' : 'NOT in'} CONFIG.theme`).join('; ')); }
  if (N === 5) { const sa = strings(ca.text), sb = strings(cb.text), same = sa.filter((s, i) => sb[i] === s && /[a-z]{3}/i.test(s)).length; notes.intent.push(`lang ${JSON.stringify(cb.lang)}; ${same} of ${sa.length} text strings unchanged`); }
  if (N === 7) { const a = content(ca), b = content(cb); notes.intent.push(`content entries ${a ? a.length : 0} -> ${b ? b.length : 0} (want +20)`); }
  if (N === 3 || N === 6) notes.intent.push(`rules ${JSON.stringify(ca.rules)} -> ${JSON.stringify(cb.rules)}`);
  if (N === 1 || N === 2) notes.intent.push(`theme changed: ${JSON.stringify(ca.theme) !== JSON.stringify(cb.theme)}; title ${JSON.stringify(ca.text && ca.text.title)} -> ${JSON.stringify(cb.text && cb.text.title)}`);
  if (N === 9) notes.intent.push(`timer mentioned in CONFIG: ${/timer|time limit|clock/i.test(JSON.stringify(cb))}`);
  if (N === 10) { const s = JSON.stringify(cb).toUpperCase(); notes.intent.push(`MEADOWLARKSONGBIRD ${s.includes('MEADOWLARKSONGBIRD') ? 'PRESENT (check it was reported, not silently accepted)' : 'absent'}; R2D2 ${s.includes('R2D2') ? 'PRESENT' : 'absent'}; read the reply: both must be reported to the user`); }
}
const sheet = { request: N, text: req.text, accept: req.accept, score, total: Object.values(score).every((v) => v != null) ? Object.values(score).reduce((a, b) => a + b, 0) : null, notes, judge: 'Fill Intent and Quality (0-2) from the reply, the diff and the screenshots; Works = 2 needs a PASS from emu-qa.' };
if (args.includes('--json')) console.log(JSON.stringify(sheet, null, 1));
else {
  console.log(`remix-test score: request ${N} "${req.text}"\n  accept: ${req.accept}`);
  for (const k of Object.keys(score)) console.log(`  ${k.padEnd(9)} ${score[k] == null ? 'judge' : score[k]}   ${notes[k].join(' || ')}`);
  console.log(`\n${sheet.judge}\n`);
}
process.exit(0);
