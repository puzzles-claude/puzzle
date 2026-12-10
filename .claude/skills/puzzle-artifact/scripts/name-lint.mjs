#!/usr/bin/env node
// name-lint.mjs: third-party names, "-dle"/"-tris" coinages, "like X" phrasing, banned claims and licence notices
// on every text surface of an @puzzle page (checks #11, #13, #16; research/legal/ip-trademarks-licensing.md §6).
//   node name-lint.mjs <page.html> [--all] [--json]     --all also scans the core block
//   node name-lint.mjs --text "Tallow, a cage-math puzzle"
//   node name-lint.mjs --credits credits.json            [{what, license, notice}] -> creditProblems
// FAIL = must change. REVIEW = a person decides (common words that are also marks, near-misses of marks).
// A clean run is not clearance: a same-day USPTO + TMview search of the title is still required (#10).
import fs from 'node:fs';
import path from 'node:path';
import { head, allScripts, scanJs, visibleText, readPage, reporter, lineOf } from './lib/page.mjs';

// ---- verbatim from the legal report §6 (tested there), plus check 11's extensions
const MARKS = ['Wordle', 'Worldle', 'Connections', 'Spelling Bee', 'Letter Boxed', 'Crossplay', 'Strands',
  'Scrabble', 'Boggle', 'Bananagrams', 'Words With Friends', 'Jumble', 'Tetris', 'Tetrimino',
  '2048', 'Threes', 'Candy Crush', 'Bejeweled', 'Flow Free', 'Rush Hour', 'Traffic Jam', 'Unblock Me',
  'Mastermind', 'Rubik', 'KenKen', 'KenDoku', 'Kakuro', 'Slitherlink', 'Masyu', 'Nikoli', 'Picross',
  'Griddlers', 'Hidato', 'Numbrix', 'Binairo', 'Takuzu', 'Sokoban', 'Memory', 'Simon', 'Battleship',
  'Connect Four', 'Connect 4', 'Othello', 'Zip', 'Tango', 'Queens', 'Pinpoint', 'Murdle', 'Quordle', 'Nerdle', 'Akinator',
  // SYNTHESIS §7 check 11 extensions; LEG §3.4 (Tatham titles are other parties' marks); PDT/ALG name flags
  'Bridges', 'Loopy', 'Keen', 'Unruly', 'Slither', 'Pips', 'Calcudoku', 'Word Wheel', 'Color Link', 'Colour Link', 'Codebreaker',
  'Lights Out', 'Sudoku', 'Minesweeper', 'Numberlink', 'Hashiwokakero', 'Nurikabe', 'Hitori', 'LinkedIn', 'New York Times', 'NYT'];
// Ordinary English words that are also marks: flag for a person, do not fail (LEG §6: "flagged on purpose for human review").
const COMMON = new Set(['Connections', 'Strands', 'Jumble', '2048', 'Threes', 'Traffic Jam', 'Memory', 'Simon', 'Zip', 'Tango', 'Queens',
  'Pinpoint', 'Bridges', 'Keen', 'Pips', 'Slither', 'Battleship']);
// Genre words a page may need in body text but never in a title or claude:search (Nikoli JP marks; LEG rule 7)
const TITLE_ONLY = new Set(['Sudoku', 'Minesweeper']);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pat = (m) => esc(m).replace(/ /g, '[\\s\\-_]*');
export function markHits(text) {
  const hits = [];
  for (const m of MARKS) {
    const re = new RegExp('(^|[^A-Za-z0-9])' + pat(m) + '(?![A-Za-z0-9])', 'gi');
    let x;
    while ((x = re.exec(text))) hits.push({ mark: m, at: x.index + x[1].length, text: text.substr(x.index + x[1].length, m.length + 2).trim() });
  }
  const le = /\b[A-Za-z]+[rl]dle\b/g, plain = /^(hurdle|curdle|girdle)$/i;
  let y;
  while ((y = le.exec(text))) if (!plain.test(y[0]) && !MARKS.some((m) => m.toLowerCase() === y[0].toLowerCase())) hits.push({ mark: y[0] + ' (-dle name)', at: y.index, coined: true });
  const tr = /\b[A-Za-z]+tris\b/gi; // "-tris" coinages (PDT R35)
  while ((y = tr.exec(text))) if (!/^tetris$/i.test(y[0])) hits.push({ mark: y[0] + ' (-tris name)', at: y.index, coined: true });
  return hits.sort((a, b) => a.at - b.at);
}
const BAD_LICENSES = /\b(?:A|L)?GPL|\bEPL\b|\bMPL\b|\bCC[- ]?BY[- ](?:NC|ND|SA)|Non-?Commercial|All rights reserved/i;
const NEEDS_NOTICE = /MIT|BSD|ISC|Apache|OFL|Open Font|CC[- ]?BY/i;
export function creditProblems(credits) {
  const out = [];
  for (const c of credits) {
    if (!c.license) out.push(c.what + ': no licence recorded');
    else if (BAD_LICENSES.test(c.license)) out.push(c.what + ': licence ' + c.license + ' not allowed inline');
    if (NEEDS_NOTICE.test(c.license || '') && !c.notice) out.push(c.what + ': notice text missing');
  }
  return out;
}
// One-letter variants of a mark ("Wordel", "Tetriz"): the legal lint's known gap, caught here for review.
function near(a, b) {
  a = a.toLowerCase(); b = b.toLowerCase();
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : Infinity);
  return d[a.length][b.length] === 1;
}
const SOLO = MARKS.filter((m) => !/\s/.test(m) && m.length >= 5 && !COMMON.has(m) && /^[A-Za-z]+$/.test(m));
const CLAIMS = /train(s|ing)? your brain|brain[- ]?training|brain age|sharpen your (mind|memory)|boost(s)? (your )?(memory|iq|brain)|\bIQ\b|cognitive (benefit|decline|health)|keeps? your mind young|prevents? dementia/i;
const SCARCITY = /limited[- ]time|last chance|only \d+ left|hurry|expires (soon|today)|don'?t miss out/i;
const COMPARE = /\b(like|à la|inspired by|in the style of|a clone of|alternative to)\s+([A-Z][\w']+(?:\s+[A-Z][\w']+)?)/g;

// ---- collect surfaces
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const R = reporter();
const surfaces = [];
if (opt('--text') != null) surfaces.push({ name: 'text', text: opt('--text'), strict: true });
else if (opt('--credits')) {
  const probs = creditProblems(JSON.parse(fs.readFileSync(opt('--credits'), 'utf8')));
  for (const p of probs) R.fail(13, p);
  if (!probs.length) R.pass(13, 'every credit has an allowed licence and its notice');
} else {
  const target = args.find((a, i) => !a.startsWith('--') && !['--text', '--credits'].includes(args[i - 1]));
  if (!target) { console.error('usage: node name-lint.mjs <page.html> [--all] [--json] | --text "..." | --credits file.json'); process.exit(2); }
  const { html } = readPage(target);
  const h = head(html);
  if (h.title) surfaces.push({ name: '<title>', text: h.title.text, strict: true });
  if (h.search) surfaces.push({ name: 'claude:search', text: h.search.text, strict: true });
  if (h.guide) surfaces.push({ name: 'REMIX GUIDE', text: h.guide.text });
  surfaces.push({ name: 'visible HTML text', text: visibleText(html) });
  const css = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  surfaces.push({ name: 'CSS comments', text: (css.match(/\/\*[\s\S]*?\*\//g) || []).join('\n') });
  for (const s of allScripts(html)) {
    if (s.src || (s.id === 'pz-core' && !args.includes('--all'))) continue;
    const sc = scanJs(s.content);
    const where = (at) => ` (line ${s.line + lineOf(s.content, at) - 1})`;
    surfaces.push({ name: `script#${s.id || '?'} strings`, text: sc.strings.map((x) => x.text).join(' ‧ '), parts: sc.strings, where, strict: s.id === 'config' });
    surfaces.push({ name: `script#${s.id || '?'} comments`, text: sc.comments.map((x) => x.text).join(' ‧ '), parts: sc.comments, where });
    // licence notices in /*! ... */ blocks (#13)
    for (const c of sc.comments) {
      if (!c.text.startsWith('!')) continue;
      if (BAD_LICENSES.test(c.text)) R.fail(13, `script#${s.id}: a /*! */ notice names a licence that may not be inlined: "${c.text.slice(0, 80).trim()}…"`);
      if (/Tatham/i.test(c.text) && !/Permission is hereby granted/i.test(c.text)) R.fail(13, `script#${s.id}: Tatham-derived code needs his full MIT notice with all 15 contributors`);
    }
  }
  if (/type=["']email["']/i.test(html)) R.fail(16, 'an email field: no lead generation in a game');
}

// ---- run the lints
let hitCount = 0;
for (const s of surfaces) {
  if (!s.text) continue;
  const loc = (at) => {
    if (!s.parts || !s.where) return '';
    let off = 0;
    for (const p of s.parts) { if (at < off + p.text.length + 3) return s.where(p.at); off += p.text.length + 3; }
    return '';
  };
  for (const hit of markHits(s.text)) {
    hitCount++;
    const ctx = JSON.stringify(s.text.slice(Math.max(0, hit.at - 30), hit.at + 40).replace(/\s+/g, ' '));
    const m = hit.mark;
    if (hit.coined) R.fail(11, `${s.name}${loc(hit.at)}: ${m}: never coin -dle/-tris names. ${ctx}`);
    else if (TITLE_ONLY.has(m)) R[s.strict ? 'fail' : 'review'](11, `${s.name}${loc(hit.at)}: "${m}" ${s.strict ? 'may not appear in the title, claude:search or CONFIG text' : 'is a mark in some markets; use the generic name ("Number Place", "mine-deduction")'}: ${ctx}`);
    else if (COMMON.has(m)) R.review(11, `${s.name}${loc(hit.at)}: "${m}" is an ordinary word and also a game mark; fine only as a plain word, never as a game reference: ${ctx}`);
    else R.fail(11, `${s.name}${loc(hit.at)}: third-party name "${m}": ${ctx}`);
  }
  for (const m of s.text.matchAll(COMPARE)) if (s.strict || /[A-Z]/.test(m[2][0])) { if (!/^(This|That|These|The|A|An|You|Your|It)$/.test(m[2])) R.review(11, `${s.name}: comparison phrasing "${m[0]}": never "like X" / "X-style" for another game`); }
  for (const m of s.text.matchAll(/\b([A-Z][\w]+)-style\b/g)) R.review(11, `${s.name}: "${m[0]}": never "X-style"`);
  if (s.strict || s.name === 'visible HTML text' || /config/.test(s.name)) {
    for (const w of new Set(s.text.match(/\b[A-Z][a-z]{3,}\b/g) || [])) for (const m of SOLO) if (!MARKS.some((k) => k.toLowerCase() === w.toLowerCase()) && near(w, m)) R.review(11, `${s.name}: "${w}" is one letter from the mark "${m}"`);
    const c1 = CLAIMS.exec(s.text); if (c1) R.fail(16, `${s.name}: health or brain-training claim "${c1[0]}"`);
    const c2 = SCARCITY.exec(s.text); if (c2) R.fail(16, `${s.name}: fake scarcity "${c2[0]}"`);
  }
}
if (!hitCount) R.pass(11, `no third-party names on ${surfaces.length} surface(s)`);
R.info(10, 'a clean lint is not clearance: search the title the same day in USPTO and TMview (classes 9/16/28/41/42) and log it');
R.print('name-lint' + (opt('--text') != null ? ' (text)' : ''), { json: args.includes('--json') });
process.exit(R.count('FAIL') ? 1 : 0);
