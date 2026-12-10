#!/usr/bin/env node
// build-page.mjs: put the released @puzzle core (and, on story pages, the story block) into a page, unchanged, and prove it is there.
//   node build-page.mjs --new <out/index.html>      copy assets/template.html to a new page and inline the current core
//   node build-page.mjs <page.html>                 replace the page's <script id="pz-core"> block with the current core,
//                                                   and add, refresh or remove its <script id="pz-story"> block (below)
//   node build-page.mjs <page.html> --check         report only: are the inlined blocks the current builds? (exit 1 if not)
// Options: --core <file> (default: <repo>/core/dist/pz-core.inline.js if it exists, else pz-core.js), --out <file>,
//   --with-story / --no-story (override the CONFIG rule below).
// The core goes right after <script id="config">, so CONFIG error line numbers stay exact (SYNTHESIS §4.1; GF4 E6).
// The story block (core 0.2, optional): PZ.story in its own block, dist/pz-story.inline.js (found next to the core build).
// The rule is the page's own CONFIG: a top-level `story:` key in `var CONFIG = {`, or a `CONFIG.story = ...` line, means
// the page carries the block right after the core block; no story means no block (an existing one is taken out). This
// keeps the block in step with CONFIG with no flag to remember: add a story to CONFIG, run this, and the block is there.
// --with-story and --no-story force the choice for a CONFIG this rule cannot read. check-page.mjs applies the same rule.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { coreBlock, scriptBlock, findCoreBuild, scanJs, SKILL_DIR, bytes, kib } from './lib/page.mjs';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const flags = new Set(['--core', '--out', '--new']);
const positional = args.filter((a, i) => !a.startsWith('--') && !flags.has(args[i - 1]));
const die = (m, code = 2) => { console.error(m); process.exit(code); };
if (args.includes('--with-story') && args.includes('--no-story')) die('pick one of --with-story and --no-story');

// Does CONFIG declare a story? (the same reading as check-page.mjs)
function configHasStory(src) {
  const { code } = scanJs(src || '');
  if (/\bCONFIG\s*\.\s*story\s*=(?!=)/.test(code)) return true;
  const at = /\bCONFIG\s*=\s*\{/.exec(code);
  if (!at) return false;
  for (let i = at.index + at[0].length - 1, depth = 0; i < code.length; i++) {
    const c = code[i];
    if ('{[('.includes(c)) depth++;
    else if ('}])'.includes(c)) { if (--depth === 0) return false; }
    else if (depth === 1 && c === 's' && /[\s,{]/.test(code[i - 1]) && /^story\s*:/.test(code.slice(i, i + 12))) return true;
  }
  return false;
}
// The pz-story block: banner hash and the recomputed body hash (as lib/page.mjs coreBlock does for the core).
function storyBlock(html) {
  const b = scriptBlock(html, 'pz-story');
  if (!b) return null;
  const js = b.content.replace(/^\n/, ''), ban = /== STORY pz-story (\S+) (?:inline )?sha256:([0-9a-f]+) ==/.exec(js), end = js.lastIndexOf('/* == END STORY == */');
  const r = { ...b, version: ban && ban[1], bannerSha: ban && ban[2], size: bytes(b.content) };
  if (ban && end > 0) {
    const body = js.slice(js.indexOf('\n', js.indexOf('*/', ban.index)) + 1, end).replace(/<\\\/script/gi, '</script');
    r.sha = crypto.createHash('sha256').update(body).digest('hex').slice(0, r.bannerSha.length);
  }
  return r;
}
const inline = (text) => '\n' + text.replace(/<\/script/gi, '<\\/script').replace(/\n?$/, '\n');

let src, out;
if (opt('--new')) {
  out = path.resolve(opt('--new'));
  if (fs.existsSync(out)) die(`refusing to overwrite ${out}; pick a new path`);
  src = path.join(SKILL_DIR, 'assets', 'template.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
} else {
  if (!positional[0]) die('usage: node build-page.mjs <page.html> [--check] [--core file] [--out file] [--with-story | --no-story] | --new <out/index.html>');
  src = path.resolve(positional[0]);
  out = path.resolve(opt('--out') || src);
}
const html = fs.readFileSync(src, 'utf8');
const build = findCoreBuild(opt('--core'), path.dirname(src), path.dirname(out));
if (!build || !fs.existsSync(build.file)) die('cannot find core/dist/pz-core.js; run `node core/build.js` in the repo or pass --core <file>');
const coreText = fs.readFileSync(build.file, 'utf8');
if (!/== CORE pz-core \S+ (inline )?sha256:[0-9a-f]+ ==/.test(coreText) || !coreText.includes('/* == END CORE == */')) die(`${build.file} has no CORE banner; it is not a core build`);
const inlined = inline(coreText);

// the story block: wanted when CONFIG has a story (or --with-story); its build sits next to the core build
const cfg = scriptBlock(html, 'config');
const wantStory = args.includes('--with-story') || (!args.includes('--no-story') && !!cfg && configHasStory(cfg.content));
const storyFile = path.join(path.dirname(build.file), build.inline ? 'pz-story.inline.js' : 'pz-story.js');
let storyInlined = null;
if (wantStory) {
  if (!fs.existsSync(storyFile)) die(`the page's CONFIG has a story, but ${storyFile} is missing; run \`node core/build.js\` (core 0.2 or later), or pass --no-story`);
  const t = fs.readFileSync(storyFile, 'utf8');
  if (!/== STORY pz-story \S+ (inline )?sha256:[0-9a-f]+ ==/.test(t) || !t.includes('/* == END STORY == */')) die(`${storyFile} has no STORY banner; it is not a story build`);
  storyInlined = inline(t);
}

const cur = coreBlock(html), curStory = scriptBlock(html, 'pz-story');
if (args.includes('--check')) {
  const okCore = !!cur && cur.content === inlined, okStory = wantStory ? !!curStory && curStory.content === storyInlined : !curStory;
  const name = path.basename(src), sb = storyBlock(html);
  if (okCore && okStory) {
    console.log(`OK: ${name} carries the current core (${path.basename(build.file)}, sha256:${cur.bannerSha})` +
      (wantStory ? ` and story block (${path.basename(storyFile)}, sha256:${sb.bannerSha})` : '; no story block (CONFIG has no story)'));
    process.exit(0);
  }
  const why = [];
  if (!okCore) why.push(cur ? `carries pz-core ${cur.version} sha256:${cur.bannerSha}, not ${path.basename(build.file)}` : 'has no core block');
  if (!okStory) why.push(wantStory ? (sb ? `carries pz-story ${sb.version} sha256:${sb.bannerSha}, not ${path.basename(storyFile)}` : 'has a story in CONFIG but no story block')
    : 'carries a story block but CONFIG has no story');
  console.log(`STALE: ${name} ${why.join('; ')}. Run: node build-page.mjs ${positional[0]}`);
  process.exit(1);
}

let next;
const blk = scriptBlock(html, 'pz-core');
if (blk) next = html.slice(0, blk.start) + inlined + html.slice(blk.end);
else {
  if (!cfg) die('the page has neither <script id="pz-core"> nor <script id="config">; start from assets/template.html (--new)');
  next = html.slice(0, cfg.tagEnd) + '\n\n<script id="pz-core">' + inlined + '</script>' + html.slice(cfg.tagEnd);
}
const sOld = scriptBlock(next, 'pz-story');
if (storyInlined && sOld) next = next.slice(0, sOld.start) + storyInlined + next.slice(sOld.end);
else if (storyInlined) { const c = scriptBlock(next, 'pz-core'); next = next.slice(0, c.tagEnd) + '\n\n<script id="pz-story">' + storyInlined + '</script>' + next.slice(c.tagEnd); }
else if (sOld) next = next.slice(0, sOld.tagStart).replace(/\n\n$/, '\n') + next.slice(sOld.tagEnd).replace(/^\n/, '');
const after = coreBlock(next), afterStory = storyBlock(next);
if (!after || after.sha !== after.bannerSha) die('internal error: the inlined core does not verify; nothing written', 1);
if (storyInlined && (!afterStory || afterStory.sha !== afterStory.bannerSha || afterStory.tagStart < scriptBlock(next, 'pz-core').tagEnd)) die('internal error: the inlined story block does not verify; nothing written', 1);
if (!storyInlined && afterStory) die('internal error: the story block is still there; nothing written', 1);
fs.writeFileSync(out, next);
console.log(`wrote ${out}`);
console.log(`  core: ${build.file}${build.inline ? '' : ' (full-comment build: pages carry dist/pz-core.inline.js; check 58 warns, and fails the 160 KiB core budget)'}`);
console.log(`  pz-core ${after.version} sha256:${after.bannerSha} verified; core block ${kib(after.size)}, page ${kib(bytes(next))}`);
if (afterStory) console.log(`  pz-story ${afterStory.version} sha256:${afterStory.bannerSha} verified; story block ${kib(afterStory.size)} right after the core (${args.includes('--with-story') ? '--with-story' : 'CONFIG has a story'})`);
else console.log(`  no story block${sOld ? ' (taken out: CONFIG has no story' + (args.includes('--no-story') ? ', or --no-story' : '') + ')' : ' (CONFIG has no story)'}`);
