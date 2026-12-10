#!/usr/bin/env node
// build-page.mjs: put the released @puzzle core into a page, unchanged, and prove it is there.
//   node build-page.mjs --new <out/index.html>      copy assets/template.html to a new page and inline the current core
//   node build-page.mjs <page.html>                 replace the page's <script id="pz-core"> block with the current core
//   node build-page.mjs <page.html> --check         report only: is the inlined core the current build? (exit 1 if not)
// Options: --core <file> (default: <repo>/core/dist/pz-core.inline.js if it exists, else pz-core.js), --out <file>.
// The core goes right after <script id="config">, so CONFIG error line numbers stay exact (SYNTHESIS §4.1; GF4 E6).
import fs from 'node:fs';
import path from 'node:path';
import { coreBlock, scriptBlock, findCoreBuild, SKILL_DIR, bytes, kib } from './lib/page.mjs';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const flags = new Set(['--core', '--out', '--new']);
const positional = args.filter((a, i) => !a.startsWith('--') && !flags.has(args[i - 1]));
const die = (m, code = 2) => { console.error(m); process.exit(code); };

let src, out;
if (opt('--new')) {
  out = path.resolve(opt('--new'));
  if (fs.existsSync(out)) die(`refusing to overwrite ${out}; pick a new path`);
  src = path.join(SKILL_DIR, 'assets', 'template.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
} else {
  if (!positional[0]) die('usage: node build-page.mjs <page.html> [--check] [--core file] [--out file] | --new <out/index.html>');
  src = path.resolve(positional[0]);
  out = path.resolve(opt('--out') || src);
}
const html = fs.readFileSync(src, 'utf8');
const build = findCoreBuild(opt('--core'), path.dirname(src), path.dirname(out));
if (!build || !fs.existsSync(build.file)) die('cannot find core/dist/pz-core.js; run `node core/build.js` in the repo or pass --core <file>');
const coreText = fs.readFileSync(build.file, 'utf8');
if (!/== CORE pz-core \S+ (inline )?sha256:[0-9a-f]+ ==/.test(coreText) || !coreText.includes('/* == END CORE == */')) die(`${build.file} has no CORE banner; it is not a core build`);
const inlined = '\n' + coreText.replace(/<\/script/gi, '<\\/script').replace(/\n?$/, '\n');

const cur = coreBlock(html);
if (args.includes('--check')) {
  const same = cur && cur.content === inlined;
  console.log(same ? `OK: ${path.basename(src)} carries the current core (${path.basename(build.file)}, sha256:${cur.bannerSha})`
    : `STALE: ${path.basename(src)} ${cur ? `carries pz-core ${cur.version} sha256:${cur.bannerSha}` : 'has no core block'}; current is ${path.basename(build.file)}. Run: node build-page.mjs ${positional[0]}`);
  process.exit(same ? 0 : 1);
}

let next;
const blk = scriptBlock(html, 'pz-core');
if (blk) next = html.slice(0, blk.start) + inlined + html.slice(blk.end);
else {
  const cfg = scriptBlock(html, 'config');
  if (!cfg) die('the page has neither <script id="pz-core"> nor <script id="config">; start from assets/template.html (--new)');
  next = html.slice(0, cfg.tagEnd) + '\n\n<script id="pz-core">' + inlined + '</script>' + html.slice(cfg.tagEnd);
}
const after = coreBlock(next);
if (!after || after.sha !== after.bannerSha) die('internal error: the inlined core does not verify; nothing written', 1);
fs.writeFileSync(out, next);
console.log(`wrote ${out}`);
console.log(`  core: ${build.file}${build.inline ? '' : ' (full-comment build: check 58 will fail the 160 KiB core budget until core/build.js writes the inline build)'}`);
console.log(`  pz-core ${after.version} sha256:${after.bannerSha} verified; core block ${kib(after.size)}, page ${kib(bytes(next))}`);
