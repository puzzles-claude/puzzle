#!/usr/bin/env node
// meta-check.mjs: the gallery metadata of an @puzzle page, checked and printed as one card
// (research/SYNTHESIS.md §7 checks 62, 63, 64, 66, 67, 68; reference/metadata-thumbnail.md).
//   node meta-check.mjs <page.html> [--description "1-2 sentences"] [--share "share text sample"] [--shots <dir>] [--json]
// Checks: <title> 2-4 words, coined name only, equal to CONFIG.text.title; a generic subtitle in CONFIG.text; claude:search
// 2-4 sentences < 600 chars that name the game, say what you do and how it looks, with no URL, email, handle or
// AI-first framing; the optional description and share text; third-party names on every surface via name-lint --text.
// #64 (the start position is the thumbnail) needs eyes: with --shots it lists the emu-qa first-frame screenshots to view.
// Exit 1 on FAIL. REVIEW lines are for a person (or the critic) to decide.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { head, scriptBlock, readPage, reporter } from './lib/page.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const target = args.find((a, i) => !a.startsWith('--') && !['--description', '--share', '--shots'].includes(args[i - 1]));
if (!target) { console.error('usage: node meta-check.mjs <page.html> [--description "..."] [--share "..."] [--shots <dir>] [--json]'); process.exit(2); }
const { html } = readPage(target);
const h = head(html);
const R = reporter();

// ---- CONFIG.text (config block only, in a bare vm context)
let text = {};
const cb = scriptBlock(html, 'config');
if (cb) {
  try {
    const ctx = vm.createContext({});
    vm.runInContext('globalThis.window = globalThis;', ctx);
    vm.runInContext(cb.content, ctx, { timeout: 2000 });
    text = (ctx.CONFIG && ctx.CONFIG.text) || {};
  } catch (e) { R.fail(54, 'the CONFIG block does not run on its own: ' + e.message); }
} else R.warn(53, 'no <script id="config"> block: cannot compare the header title and subtitle');

const sentences = (s) => s.trim().split(/(?<=[.!?])\s+(?=\S)/).map((x) => x.trim()).filter(Boolean);
const words = (s) => s.split(/\s+/).filter(Boolean);
const title = h.title ? h.title.text : '';
const search = h.search ? h.search.text : '';
const desc = opt('--description');
const share = opt('--share');

// ---- #62 title
if (!title) R.fail(62, 'no <title>');
else {
  const n = words(title).length;
  R[n >= 2 && n <= 4 ? 'pass' : 'fail'](62, `<title> "${title}" has ${n} word(s) (2-4, the coined name only)`);
  if (/[—–:|]|\s-\s/.test(title)) R.fail(62, '<title> carries an explainer; put the genre in the subtitle and claude:search');
  if (text.title != null && String(text.title).trim() !== title) R.fail(62, `<title> "${title}" and CONFIG.text.title "${text.title}" differ: the gallery card and the page header disagree`);
  else if (text.title != null) R.pass(62, '<title> matches CONFIG.text.title');
  if (/\b(AI|A\.I\.|GPT|Claude)\b/.test(title)) R.fail(68, '<title> leads with AI; describe the puzzle, not the tool');
}
const sub = text.subtitle || text.tagline || text.goal || '';
if (cb && !sub) R.warn(62, 'no CONFIG.text.subtitle (or tagline/goal): the plain genre subtitle belongs in the page header');
else if (sub) {
  R.info(62, `header subtitle: "${sub}" (${Array.from(sub).length} chars)`);
  if (Array.from(sub).length > 45) R.warn(47, `the goal line is ${Array.from(sub).length} chars; the craft bar wants instruction ≤45 characters before play (C03)`);
}

// ---- #63 claude:search
if (!search) R.fail(63, 'no claude:search meta');
else {
  const len = Array.from(search).length, ss = sentences(search);
  R[len < 600 ? 'pass' : 'fail'](63, `claude:search is ${len} chars (< 600)`);
  R[ss.length >= 2 && ss.length <= 4 ? 'pass' : 'fail'](63, `claude:search has ${ss.length} sentence(s) (2-4)`);
  if (title && !search.toLowerCase().includes(title.toLowerCase())) R.warn(63, `claude:search never names "${title}"; start with "${title} is a …"`);
  const DO = /\b(tap|click|drag|shade|place|fill|slide|find|guess|solve|draw|connect|sort|match|swap|rotate|link|mark|type|move|choose|arrange|light|turn|pour|press|clear|spell|build|trace|count|colou?r|paint|fit|pair|cross|loop|route|unscramble|deduce|work out)\w*\b/i;
  const LOOK = /\b(board|grid|tiles?|cells?|light|dark|colou?rs?|paper|ink|glass|wood|lantern|night|day|garden|map|cards?|plate|looks?|drawn|painted|printed|calm|warm|bright)\b/i;
  R[DO.test(search) ? 'pass' : 'warn'](63, DO.test(search) ? 'claude:search says what you do' : 'claude:search does not say what you do (a verb: shade, place, slide, find…)');
  R[LOOK.test(search) ? 'pass' : 'warn'](63, LOOK.test(search) ? 'claude:search says how it looks' : 'claude:search does not say how it looks (board, colours, material)');
  if (/https?:\/\/|www\./i.test(search)) R.fail(63, 'claude:search contains a URL');
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(search)) R.fail(63, 'claude:search contains an email address (a private fact)');
  for (const m of search.matchAll(/(^|\s)@([A-Za-z0-9_]+)/g)) if (m[2].toLowerCase() !== 'puzzle') R.review(63, `claude:search mentions the handle @${m[2]}: no private facts`);
  if (/\+?\d[\d\s-]{8,}\d/.test(search)) R.review(63, 'claude:search contains a long number (a phone number or private id?)');
  if (/\b(AI[- ]generated|made (by|with) (AI|Claude)|powered by (AI|Claude)|generated by AI)\b/i.test(search)) R.fail(68, 'claude:search leads with AI; the gallery copy describes the puzzle (no AI-first framing)');
  // capitalised words that are neither sentence starts nor in the title: maybe private names (a team, a friend, a town)
  const tset = new Set(words(title).map((w) => w.toLowerCase()));
  const caps = new Set();
  for (const s of ss) for (const w of words(s).slice(1)) { const c = w.replace(/[^\p{L}'-]/gu, ''); if (/^\p{Lu}/u.test(c) && !tset.has(c.toLowerCase()) && !/^(I|AI|English|British)$/.test(c)) caps.add(c); }
  if (caps.size) R.review(63, `capitalised words in claude:search: ${[...caps].join(', ')}. Generic genre names only; no real people, teams, places or brands`);
}

// ---- #68 description
if (desc != null) {
  const ds = sentences(desc.endsWith('.') || /[.!?]$/.test(desc) ? desc : desc + '.');
  R[ds.length >= 1 && ds.length <= 2 ? 'pass' : 'fail'](68, `description has ${ds.length} sentence(s) (1-2)`);
  if (/\b(AI|Claude|GPT)\b/.test(desc)) R.fail(68, 'description mentions AI: no AI-first framing');
  const sw = new Set(words(search.toLowerCase()).map((w) => w.replace(/[^\p{L}]/gu, '')).filter((w) => w.length > 4));
  const shared = words(desc.toLowerCase()).map((w) => w.replace(/[^\p{L}]/gu, '')).filter((w) => sw.has(w));
  R[shared.length ? 'pass' : 'warn'](68, shared.length ? `description is consistent with claude:search (shares: ${[...new Set(shared)].slice(0, 5).join(', ')})` : 'description shares no content word with claude:search; keep them consistent');
} else if (search) R.info(68, `suggested description: "${sentences(search).slice(0, 2).join(' ')}"`);

// ---- #66 share text
if (share != null) {
  if (/https?:\/\/|www\./i.test(share)) R.warn(66, 'share text carries a URL; the default is URL-free (opt-in link only)');
  if (title && !share.includes(title)) R.fail(66, `share text does not start from the title "${title}"`);
  if (!/#\s?\d+|\d{1,2}\s\w{3}/.test(share)) R.warn(66, 'share text has no puzzle number or date');
  if (/\p{Extended_Pictographic}/u.test(share)) R.review(66, 'share text uses emoji; screen readers read each aloud, so it needs the alt version (PZ.shell.shareText returns .alt)');
}

// ---- #67 provenance, #15 credits (visible text in CONFIG.text)
const allText = JSON.stringify(text);
R[/generated|solver|checked|hand-?made|written by|reviewed/i.test(allText) ? 'pass' : 'warn'](67, /generated|solver|checked/i.test(allText) ? 'a provenance line exists in CONFIG.text' : 'no provenance line ("every board is generated … and checked by a solver") in CONFIG.text');

// ---- third-party names on the metadata surfaces (#11), via name-lint --text
const surf = [['title', title], ['subtitle', sub], ['claude:search', search], ['description', desc], ['share', share]].filter(([, t]) => t);
for (const [name, t] of surf) {
  const r = spawnSync(process.execPath, [path.join(here, 'name-lint.mjs'), '--text', t, '--json'], { encoding: 'utf8', timeout: 30000 });
  let j = null;
  try { j = JSON.parse((r.stdout || '').trim().split('\n').pop()); } catch { /* fall through */ }
  if (!j) { R.warn(11, `name-lint did not run on ${name}`); continue; }
  for (const it of j.rows || []) if (it.status === 'FAIL' || it.status === 'REVIEW') R[it.status === 'FAIL' ? 'fail' : 'review'](it.ref, `${name}: ${it.msg}`);
}

// ---- #64 thumbnail = first frame
const shots = opt('--shots');
if (shots) {
  let list = [];
  try { list = fs.readdirSync(shots).filter((f) => /-(owner|anon)-(light|dark)-(360|390|1240)\.png$/.test(f)).map((f) => path.join(shots, f)); } catch { R.warn(64, `cannot read ${shots}`); }
  if (list.length) { R.info(64, 'view these first-frame shots at ~400 px wide: board, title and a readable goal line; no spinner, dialog, empty state or overlay'); for (const f of list) R.info(64, f); }
} else R.info(64, 'thumbnail = first frame: run emu-qa.mjs and view its <label>-<viewer>-<theme>-<width>.png shots (both themes) at ~400 px wide');

// ---- the card
const card = { title, subtitle: sub, claudeSearch: search, description: desc || sentences(search).slice(0, 2).join(' '), share: share || null };
if (!args.includes('--json')) {
  console.log('---- gallery card');
  console.log(`title        ${card.title}`);
  console.log(`subtitle     ${card.subtitle}`);
  console.log(`claude:search ${card.claudeSearch}`);
  console.log(`description  ${card.description}${desc ? '' : '  (suggested)'}`);
  if (share) console.log(`share        ${share.replace(/\n/g, ' / ')}`);
}
R.print('meta-check', { json: args.includes('--json'), extra: { card } });
process.exit(R.count('FAIL') ? 1 : 0);
