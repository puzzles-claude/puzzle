#!/usr/bin/env node
// build-page.mjs: put the released @puzzle core (and the optional blocks the page needs) into a page, unchanged, and prove it is there.
//   node build-page.mjs --new <out/index.html>      copy assets/template.html to a new page and inline the current core
//   node build-page.mjs <page.html>                 replace the page's <script id="pz-core"> block with the current core,
//                                                   and add, refresh or remove each optional block (below)
//   node build-page.mjs <page.html> --check         report only: are the inlined blocks the current builds? (exit 1 if not)
// Options: --core <file> (default: <repo>/core/dist/pz-core.inline.js if it exists, else pz-core.js), --out <file>,
//   --with <id> / --no <id> (repeatable; ids: story, words, sound, codes, canvas), --with-story / --no-story.
// The core goes right after <script id="config">, so CONFIG error line numbers stay exact (SYNTHESIS §4.1; GF4 E6).
// The optional blocks (core 0.2 kits): story, words, sound, codes, canvas, each in its own <script id="pz-<id>">
// right after the core, in that order, from dist/pz-<id>.inline.js next to the core build. The page decides
// (lib/page.mjs wantedKits): a story in CONFIG brings pz-story; a call to PZ.words, PZ.codes or PZ.canvas (or
// render: 'overlay') brings that block; PZ.feel.play or PZ.sound brings pz-sound (sound stays off until the player
// turns it on). A block the page no longer needs is taken out. check-page.mjs applies the same rule.
import fs from 'node:fs';
import path from 'node:path';
import { coreBlock, scriptBlock, findCoreBuild, SKILL_DIR, bytes, kib, KITS, kitBlock, wantedKits } from './lib/page.mjs';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const many = (k) => args.flatMap((a, i) => (args[i - 1] === k ? a.split(',') : []));
const flags = new Set(['--core', '--out', '--new', '--with', '--no']);
const positional = args.filter((a, i) => !a.startsWith('--') && !flags.has(args[i - 1]));
const die = (m, code = 2) => { console.error(m); process.exit(code); };
const withIds = many('--with').concat(args.includes('--with-story') ? ['story'] : []), noIds = many('--no').concat(args.includes('--no-story') ? ['story'] : []);
for (const id of withIds.concat(noIds)) if (!KITS.some((k) => k.id === id)) die(`unknown block "${id}": use ${KITS.map((k) => k.id).join(', ')}`);
const both = withIds.filter((id) => noIds.includes(id));
if (both.length) die(`pick one of --with ${both[0]} and --no ${both[0]}`);
const inline = (text) => '\n' + text.replace(/<\/script/gi, '<\\/script').replace(/\n?$/, '\n');

let src, out;
if (opt('--new')) {
  out = path.resolve(opt('--new'));
  if (fs.existsSync(out)) die(`refusing to overwrite ${out}; pick a new path`);
  src = path.join(SKILL_DIR, 'assets', 'template.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
} else {
  if (!positional[0]) die('usage: node build-page.mjs <page.html> [--check] [--core file] [--out file] [--with id] [--no id] | --new <out/index.html>');
  src = path.resolve(positional[0]);
  out = path.resolve(opt('--out') || src);
}
const html = fs.readFileSync(src, 'utf8');
const build = findCoreBuild(opt('--core'), path.dirname(src), path.dirname(out));
if (!build || !fs.existsSync(build.file)) die('cannot find core/dist/pz-core.js; run `node core/build.js` in the repo or pass --core <file>');
const coreText = fs.readFileSync(build.file, 'utf8');
if (!/== CORE pz-core \S+ (inline )?sha256:[0-9a-f]+ ==/.test(coreText) || !coreText.includes('/* == END CORE == */')) die(`${build.file} has no CORE banner; it is not a core build`);
const inlined = inline(coreText);

// the optional blocks this page needs, each read from its build next to the core build
const want = wantedKits(html, { with: withIds, without: noIds });
const kits = KITS.filter((k) => want[k.id]).map((k) => {
  const file = path.join(path.dirname(build.file), 'pz-' + k.id + (build.inline ? '.inline.js' : '.js'));
  if (!fs.existsSync(file)) die(`the page needs the pz-${k.id} block (${want[k.id]}), but ${file} is missing; run \`node core/build.js\` (core 0.2 or later), or pass --no ${k.id}`);
  const t = fs.readFileSync(file, 'utf8');
  if (!new RegExp('== ' + k.mark + ' pz-' + k.id + ' \\S+ (inline )?sha256:[0-9a-f]+ ==').test(t) || !t.includes('/* == END ' + k.mark + ' == */')) die(`${file} has no ${k.mark} banner; it is not a pz-${k.id} build`);
  return { k, file, text: inline(t) };
});

const cur = coreBlock(html);
if (args.includes('--check')) {
  const name = path.basename(src), why = [];
  if (!cur || cur.content !== inlined) why.push(cur ? `carries pz-core ${cur.version} sha256:${cur.bannerSha}, not ${path.basename(build.file)}` : 'has no core block');
  for (const k of KITS) {
    const blk = kitBlock(html, k), need = kits.find((x) => x.k === k);
    if (need && !blk) why.push(`needs the pz-${k.id} block (${want[k.id]}) but has none`);
    else if (need && blk.content !== need.text) why.push(`carries pz-${k.id} ${blk.version} sha256:${blk.bannerSha}, not ${path.basename(need.file)}`);
    else if (!need && blk) why.push(`carries a pz-${k.id} block it does not need`);
  }
  if (!why.length) {
    console.log(`OK: ${name} carries the current core (${path.basename(build.file)}, sha256:${cur.bannerSha})` +
      (kits.length ? ' and ' + kits.map((x) => `pz-${x.k.id} (sha256:${kitBlock(html, x.k).bannerSha})`).join(', ') : '; no optional blocks'));
    process.exit(0);
  }
  console.log(`STALE: ${name} ${why.join('; ')}. Run: node build-page.mjs ${positional[0]}`);
  process.exit(1);
}

let next;
const blk = scriptBlock(html, 'pz-core');
if (blk) next = html.slice(0, blk.start) + inlined + html.slice(blk.end);
else {
  const cfg = scriptBlock(html, 'config');
  if (!cfg) die('the page has neither <script id="pz-core"> nor <script id="config">; start from assets/template.html (--new)');
  next = html.slice(0, cfg.tagEnd) + '\n\n<script id="pz-core">' + inlined + '</script>' + html.slice(cfg.tagEnd);
}
// take every kit block out, then put the needed ones back right after the core, in KITS order
const old = [];
for (const k of KITS) {
  const b = scriptBlock(next, 'pz-' + k.id);
  if (b) { old.push(k.id); next = next.slice(0, b.tagStart).replace(/\n\n$/, '\n') + next.slice(b.tagEnd).replace(/^\n/, ''); }
}
let at = scriptBlock(next, 'pz-core').tagEnd;
for (const x of kits) {
  const add = '\n\n<script id="pz-' + x.k.id + '">' + x.text + '</script>';
  next = next.slice(0, at) + add + next.slice(at);
  at += add.length;
}
const after = coreBlock(next);
if (!after || after.sha !== after.bannerSha) die('internal error: the inlined core does not verify; nothing written', 1);
for (const x of kits) {
  const b = kitBlock(next, x.k);
  if (!b || b.sha !== b.bannerSha || b.tagStart < scriptBlock(next, 'pz-core').tagEnd) die(`internal error: the inlined pz-${x.k.id} block does not verify; nothing written`, 1);
}
fs.writeFileSync(out, next);
console.log(`wrote ${out}`);
console.log(`  core: ${build.file}${build.inline ? '' : ' (full-comment build: pages carry dist/pz-core.inline.js; check 58 warns, and fails the 160 KiB core budget)'}`);
console.log(`  pz-core ${after.version} sha256:${after.bannerSha} verified; core block ${kib(after.size)}, page ${kib(bytes(next))}`);
for (const x of kits) { const b = kitBlock(next, x.k); console.log(`  pz-${x.k.id} ${b.version} sha256:${b.bannerSha} verified; ${kib(b.size)} after the core (${want[x.k.id]}; counted in the game part)`); }
const gone = old.filter((id) => !want[id]);
if (gone.length) console.log(`  taken out: ${gone.map((id) => 'pz-' + id).join(', ')} (the page no longer needs ${gone.length > 1 ? 'them' : 'it'})`);
if (!kits.length) console.log('  no optional blocks (the page uses none)');
