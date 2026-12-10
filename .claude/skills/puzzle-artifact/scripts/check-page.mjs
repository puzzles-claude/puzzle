#!/usr/bin/env node
// check-page.mjs: static checks of an @puzzle page (structure, metadata, REMIX GUIDE, CONFIG, forbidden APIs, size budget).
// Usage: node check-page.mjs <page.html | publish-folder> [--core <dist core file>] [--story <dist story file>] [--json]
// Exit 0 = no FAIL, 1 = at least one FAIL, 2 = could not run. "#58" etc. are quality-bar check numbers
// (research/SYNTHESIS.md §7). This covers only what a static read can prove; run emu-qa.mjs and engine-test.mjs too.
// The optional story block (core 0.2): <script id="pz-story"> right after pz-core, banner "== STORY pz-story <ver>
// sha256:<hash> ==", verified like the core's. Its bytes count in the game part (not the core's 160 KiB) and on a line
// of their own (warn > 20 KiB, fail > 24 KiB). A CONFIG with a story needs the block; a block without one is waste.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { head, coreBlock, withoutCore, scriptBlock, allScripts, scanJs, bytes, gzipBytes, kib, KiB, lineOf, readPage, reporter, findCoreBuild, visibleText } from './lib/page.mjs';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const target = args.find((a, i) => !a.startsWith('--') && !['--core', '--story'].includes(args[i - 1]));
if (!target) { console.error('usage: node check-page.mjs <page.html | folder> [--core dist/pz-core.js] [--story dist/pz-story.inline.js] [--json]'); process.exit(2); }

// The optional pz-story block: banner, version, banner hash, recomputed hash (as lib/page.mjs coreBlock does for the core).
function storyBlock(html) {
  const b = scriptBlock(html, 'pz-story');
  if (!b) return null;
  const js = b.content.replace(/^\n/, ''), ban = /== STORY pz-story (\S+) (?:(inline) )?sha256:([0-9a-f]+) ==/.exec(js);
  const endMark = js.lastIndexOf('/* == END STORY == */');
  const r = { ...b, js, version: ban && ban[1], inlineBuild: !!(ban && ban[2]), bannerSha: ban && ban[3], endMark, size: bytes(b.content) };
  if (ban && endMark > 0) {
    const body = js.slice(js.indexOf('\n', js.indexOf('*/', ban.index)) + 1, endMark);
    const h = (t) => crypto.createHash('sha256').update(t).digest('hex').slice(0, r.bannerSha.length);
    r.sha = h(body);
    if (r.sha !== r.bannerSha && h(body.replace(/<\\\/script/gi, '</script')) === r.bannerSha) r.sha = r.bannerSha;
  }
  return r;
}
// Does CONFIG declare a story? A top-level story: key in the var CONFIG literal, or a CONFIG.story = assignment.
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

let page;
try { page = readPage(target); } catch (e) { console.error(e.message); process.exit(2); }
const { html, file, dir } = page;
const R = reporter();

// ---------- A. platform: one self-contained file (#1, #2, #3)
R[/^﻿?<!DOCTYPE html>/i.test(html) ? 'pass' : 'fail'](1, 'file starts with <!DOCTYPE html>');
const size = bytes(html);
if (size > 16 * 1024 * KiB) R.fail(1, `page is ${kib(size)}, over the 16 MiB platform cap`);
if (dir) {
  const extra = fs.readdirSync(dir).filter((f) => f !== 'index.html' && !f.startsWith('.'));
  R[extra.length ? 'fail' : 'pass'](1, extra.length ? `publish folder holds more than index.html: ${extra.join(', ')} (multi-file pages did not start for signed-out viewers)` : 'publish folder holds only index.html');
}
if (/artifact-thumbnail|thumb\.(png|jpe?g)/i.test(html)) R.fail(1, 'page references a thumbnail file; ship none (the start position is the thumbnail, #64)');
if (!/<meta\s+name=["']viewport["']/i.test(html)) R.fail(36, 'no <meta name="viewport">');
if (/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(html)) R.fail(36, 'viewport blocks pinch zoom (user-scalable=no or maximum-scale=1)');
if (!/<html[^>]*\blang=/i.test(html)) R.warn(26, '<html> has no lang attribute');

const scripts = allScripts(html);
for (const s of scripts) if (s.src) R.fail(2, `external <script src="${s.src}"> at line ${s.line}: inline everything (no CDN, no extra files)`);
const links = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
for (const l of links) {
  const href = (/href=["']([^"']+)["']/i.exec(l) || [])[1] || '';
  if (/rel=["']?(stylesheet|preconnect|preload)/i.test(l) && /^(https?:)?\/\//i.test(href) && !/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(href)) R.fail(2, `external <link href="${href}">: only a Google Fonts stylesheet is allowed`);
}
if (/<img\b[^>]*src=["'](https?:)?\/\//i.test(html)) R.fail(2, 'remote <img>: images must be data:, blob: or drawn in code');
if (/@import\s+url\(\s*["']?(https?:)?\/\/(?!fonts\.googleapis\.com)/i.test(html)) R.fail(2, 'CSS @import of a remote stylesheet (only Google Fonts allowed)');
if (/data:(image\/(avif|heic|heif)|audio\/(mp4|x-m4a|m4a))/i.test(html)) R.fail(1, 'AVIF/HEIC/M4A data in the page: these block the whole version for outside viewers');
const dataUris = (html.match(/data:[a-z]+\/[a-z0-9.+-]+[;,]/gi) || []).length;
if (dataUris > 100) R.warn(1, `${dataUris} data: URIs (several hundred block the version for outside viewers)`);
if (/<iframe\b[^>]*srcdoc=["'][^"']*<head/i.test(html)) R.fail(1, '<iframe srcdoc> holding a <head> blocks the version for outside viewers');
if (/appifact-capabilities/i.test(html)) R.warn(8, 'page declares capabilities in a meta tag; the gallery edition declares none');

// ---------- J. metadata (#62, #63) and H. page order (#52)
const h = head(html);
if (!h.title) R.fail(62, 'no <title>');
else {
  const words = h.title.text.split(/\s+/).filter(Boolean);
  R[words.length >= 2 && words.length <= 4 ? 'pass' : 'fail'](62, `<title> "${h.title.text}" has ${words.length} word(s) (2-4: the coined name only)`);
  if (/[—–:|]|\s-\s/.test(h.title.text)) R.fail(62, '<title> carries an explainer after a dash/colon; the generic subtitle goes in the header and claude:search');
  if (!/^[A-Z0-9]/.test(h.title.text)) R.warn(62, '<title> should start with a capital (sentence case)');
}
if (!h.search) R.fail(63, 'no <meta name="claude:search">');
else {
  const between = h.title ? html.slice(h.title.end, h.search.index) : 'x';
  R[/^\s*$/.test(between) ? 'pass' : 'fail'](63, 'claude:search comes right after <title>');
  const len = Array.from(h.search.text).length, sentences = (h.search.text.match(/[.!?](\s|$)/g) || []).length;
  R[len < 600 ? 'pass' : 'fail'](63, `claude:search is ${len} chars (< 600)`);
  R[sentences >= 2 && sentences <= 4 ? 'pass' : 'fail'](63, `claude:search has ${sentences} sentence(s) (2-4)`);
  if (/https?:\/\//i.test(h.search.text)) R.fail(63, 'claude:search contains a URL');
}
if (!h.guide) R.fail(52, 'no REMIX GUIDE comment');
else {
  const after = h.search ? html.slice(h.search.end, h.guide.index) : 'x';
  R[/^\s*$/.test(after) ? 'pass' : 'fail'](52, 'REMIX GUIDE comes right after the claude:search meta');
  R[h.guide.lines <= 40 ? 'pass' : 'fail'](52, `REMIX GUIDE is ${h.guide.lines} lines (<= 40)`);
  R[h.guide.chars <= 3000 ? 'pass' : 'fail'](52, `REMIX GUIDE is ${h.guide.chars} chars (<= 3,000)`);
  R[/Before you finish/i.test(h.guide.text) ? 'pass' : 'fail'](52, 'REMIX GUIDE has a "Before you finish" checklist');
  if (!/__qa\.errors/.test(h.guide.text)) R.warn(54, 'the "Before you finish" list should end with: window.__qa.errors and .warnings are empty');
  if (!/skip the core|never edit/i.test(h.guide.text)) R.warn(52, 'REMIX GUIDE lacks the GF4 line "skip the core when reading, never edit it"');
  if (!/whole CONFIG line|old_text/i.test(h.guide.text)) R.warn(52, 'REMIX GUIDE lacks the GF4 line "use a whole CONFIG line as old_text (bare keys also occur inside the core)"');
  if (!/progress|saved|stored/i.test(h.guide.text)) R.warn(52, 'REMIX GUIDE should say where progress is stored');
}
const trap = html.indexOf('window.__pzErrors');
const storyAt = scriptBlock(html, 'pz-story')?.tagStart; // optional: only story pages carry it, right after pz-core
const order = [['<title>', h.title && h.title.index], ['claude:search', h.search && h.search.index], ['REMIX GUIDE', h.guide && h.guide.index],
  ['early error trap', trap >= 0 ? trap : null], ['script#config', scriptBlock(html, 'config')?.tagStart], ['script#pz-core', scriptBlock(html, 'pz-core')?.tagStart],
  ...(storyAt != null ? [['script#pz-story', storyAt]] : []), ['script#engine', scriptBlock(html, 'engine')?.tagStart], ['script#game', scriptBlock(html, 'game')?.tagStart]];
const missing = order.filter(([, i]) => i == null).map(([n]) => n);
if (missing.length) R.fail(52, 'missing: ' + missing.join(', '));
const present = order.filter(([, i]) => i != null);
const sorted = present.every((x, k) => k === 0 || present[k - 1][1] < x[1]);
R[sorted ? 'pass' : 'fail'](52, 'page order: ' + present.map(([n]) => n).join(' -> '));
R[/data-pz-live=["']polite/.test(html) && /data-pz-live=["']assertive/.test(html) ? 'pass' : 'warn'](27, 'two live regions (polite, assertive) are in the initial markup');
if (!/id=["']pz-app["']/.test(html)) R.warn('', 'no <div id="pz-app"> root');

// ---------- H. CONFIG shape (#53)
const cfg = scriptBlock(html, 'config');
if (cfg) {
  const c = cfg.content;
  R[/\bvar\s+CONFIG\s*=/.test(c) ? 'pass' : 'fail'](53, 'CONFIG is declared as `var CONFIG = {`');
  const marks = (c.match(/\/\*\s*PUZZLES\s*\*\//g) || []).length;
  R[marks === 2 ? 'pass' : 'warn'](53, marks === 2 ? 'content array sits between two /*PUZZLES*/ markers' : `found ${marks} /*PUZZLES*/ markers (want 2, around the one content array)`);
  for (const k of ['text', 'theme', 'rules']) if (!new RegExp('^\\s*' + k + '\\s*:', 'm').test(c)) R.warn(53, `CONFIG has no top-level "${k}:" block`);
  const ids = [...c.matchAll(/\bid\s*:\s*(["'])(.*?)\1/g)];
  const bad = ids.filter((m) => !/^[a-z0-9-]{1,30}$/.test(m[2]));
  R[bad.length ? 'fail' : 'pass'](53, bad.length ? `content ids must match ^[a-z0-9-]{1,30}$: ${bad.slice(0, 5).map((m) => JSON.stringify(m[2])).join(', ')}` : `${ids.length} content id(s) match ^[a-z0-9-]{1,30}$`);
  const lines = c.split('\n');
  if (lines.some((l) => bytes(l) > 2000)) R.warn(53, 'a CONFIG line is over 2,000 bytes; keep one entry per line so remixers can anchor edits on whole lines');
}

// ---------- forbidden APIs outside the core (#2, #3, #9, #6)
const nonCore = scripts.filter((s) => s.id !== 'pz-core' && s.id !== 'pz-story' && !s.src); // both shared blocks are verified by hash below
const findings = [];
for (const s of nonCore) {
  const { code } = scanJs(s.content);
  const test = (re, status, ref, msg) => { const m = re.exec(code); if (m) findings.push([status, ref, `${msg} (script#${s.id || '?'} line ${s.line + lineOf(code, m.index) - 1})`]); };
  test(/(^|[^.\w$])(alert|confirm|prompt)\s*\(|window\.(alert|confirm|prompt)\s*\(/, 'fail', 3, 'alert/confirm/prompt: use a <dialog> (PZ.shell.ask)');
  test(/window\.open\s*\(/, 'fail', 3, 'window.open: use <a href target="_blank" rel="noopener">');
  test(/\bfetch\s*\(|XMLHttpRequest|new\s+WebSocket|EventSource|sendBeacon/, 'fail', 2, 'network call: the page must not fetch anything');
  test(/document\.write\s*\(/, 'fail', 2, 'document.write');
  test(/history\.(pushState|replaceState)\s*\(/, 'fail', 7, 'history.pushState/replaceState: use PZ.rng.route (plain #name only)');
  test(/location\.search|URLSearchParams\s*\(\s*location/, 'warn', 7, 'location.search: the frame gets no query string; use a plain #name hash');
  test(/navigator\.share\s*\(/, 'warn', 66, 'navigator.share is blocked in the frame; copy text from a click instead');
  test(/\b(localStorage|sessionStorage|indexedDB)\b/, 'warn', 6, 'direct storage access: go through PZ.state.store (try/catch, device/memory fallback)');
  test(/\.toISOString\s*\(/, 'warn', 20, 'toISOString: day keys must come from the local date (PZ.rng.daily.key)');
  test(/\.innerHTML\s*=|insertAdjacentHTML|outerHTML\s*=/, 'warn', 57, 'innerHTML: render text with textContent (visitor and CONFIG text must never become markup)');
  test(/\beval\s*\(|new\s+Function\s*\(/, 'warn', '', 'eval/new Function: avoid (production CSP not verified)');
  if (s.id === 'engine') {
    test(/Math\.random/, 'fail', 9, 'Math.random in ENGINE: seed everything from PZ.rng');
    test(/\bDate\s*\.\s*now|new\s+Date\b|performance\.now/, 'fail', 9, 'clock read in ENGINE: engine must be pure (no Date)');
    test(/\bdocument\.|\bwindow\./, 'warn', 9, 'DOM access in ENGINE: keep it pure so it runs in node and Workers');
    if (!/\bSPEC\b/.test(code)) findings.push(['warn', 54, 'ENGINE exports no SPEC for PZ.config.check']);
  } else test(/Math\.random/, 'fail', 9, 'Math.random: use PZ.rng.create(seed)');
}
// a share grid without its solution: core's leak guard (PZ.shell.shareLeaks) only runs when the solution is passed too
const argsOf = (code, at) => { for (let i = at, d = 0; i < code.length; i++) { if ('([{'.includes(code[i])) d++; else if (')]}'.includes(code[i]) && --d === 0) return code.slice(at, i + 1); } return code.slice(at); };
for (const s of nonCore.filter((x) => x.id !== 'config')) {
  const { code } = scanJs(s.content);
  for (const m of code.matchAll(/\bshare(Grid|Text)\s*\(/g)) {
    const a = argsOf(code, m.index + m[0].length - 1);
    if ((m[1] === 'Grid' || /\bgrid\b\s*[:,}]/.test(a)) && !/\bsolution\b/.test(a)) {
      findings.push(['warn', 66, `share${m[1]}( passes a grid without its solution, so core cannot check that the share hides the answer (script#${s.id || '?'} line ${s.line + lineOf(code, m.index) - 1}). Fix: pass solution too, or share the shape of the solve (time, moves, hints, curve)`]);
    }
  }
}
for (const f of findings) R[f[0]](f[1], f[2]);
if (!findings.some((f) => f[0] === 'fail')) R.pass(3, 'no alert/confirm/prompt/window.open/network/Math.random outside the core');
const css = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
if (/\b100vh\b/.test(css)) R.warn(35, 'CSS uses 100vh: use height:100% on html, body (the frame resizes after load)');
if (/touch-action\s*:\s*none/.test(css)) R.warn(38, 'touch-action:none blocks pinch zoom; drag boards use touch-action:pinch-zoom');
if (/@font-face[^}]*base64/i.test(css) && !/Open Font License|OFL/i.test(html)) R.fail(14, 'an inlined font without its OFL notice');
const vis = visibleText(withoutCore(html)) + ' ' + (cfg ? scanJs(cfg.content).strings.map((s) => s.text).join(' ') : '');
if (/\p{Extended_Pictographic}/u.test(vis)) R.warn('', 'emoji in user-facing text: draw icons as SVG; emoji are never icons');
if (!/credits?/i.test(vis)) R.warn(15, 'no "Credits" text found in the page (a Credits panel must live inside the file)');
const editable = (withoutCore(html).match(/<input\b|<textarea\b|contenteditable|inputmode=/gi) || []).length;
R.info(39, `${editable} editable element(s) in markup outside the core (letter-entry games need 0)`);

// ---------- I. size budget (#58)
const core = coreBlock(html);
if (!core) R.fail(58, 'no <script id="pz-core"> block');
else {
  if (!core.bannerSha) R.fail(58, 'core block has no "== CORE pz-core <ver> sha256:<hash> ==" banner');
  else R[core.sha === core.bannerSha ? 'pass' : 'fail'](58, core.sha === core.bannerSha ? `core banner sha256:${core.bannerSha} matches a recomputation (pz-core ${core.version})` : `core banner says sha256:${core.bannerSha} but the body hashes to ${core.sha}: the core was edited; rebuild with build-page.mjs`);
  if (core.endMark < 0) R.fail(58, 'core block has no "== END CORE ==" line');
  const build = findCoreBuild(opt('--core'), path.dirname(file));
  if (build && fs.existsSync(build.file)) {
    const want = fs.readFileSync(build.file, 'utf8').replace(/<\/script/gi, '<\\/script');
    const same = core.js.replace(/\n$/, '') === want.replace(/\n$/, '');
    R[same ? 'pass' : 'warn'](58, same ? `core block is byte-identical to ${path.relative(process.cwd(), build.file)}` : `core block differs from ${build.file} (older or newer release?); rebuild with build-page.mjs`);
  } else R.info(58, 'no core/dist build found to compare against (pass --core)');
  if (!core.inlineBuild) R.warn(58, 'core is the full-comment build (dist/pz-core.js); pages carry the inline build. Rebuild with build-page.mjs, which inlines dist/pz-core.inline.js');
  R[core.size > 160 * KiB ? 'fail' : core.size > 150 * KiB ? 'warn' : 'pass'](58, `core block ${kib(core.size)} (fail > 160 KiB, warn > 150 KiB)`);
  for (const m of core.modules) if (m.bytes > 60 * KiB) R.fail(58, `core module ${m.id} is ${kib(m.bytes)} (> 60 KiB)`);
}
// the optional story block: verified like the core; its own size line; its bytes stay in the game part
const story = storyBlock(html), wantsStory = !!cfg && configHasStory(cfg.content);
if (story) {
  if (!story.bannerSha) R.fail(58, 'story block has no "== STORY pz-story <ver> sha256:<hash> ==" banner');
  else R[story.sha === story.bannerSha ? 'pass' : 'fail'](58, story.sha === story.bannerSha ? `story banner sha256:${story.bannerSha} matches a recomputation (pz-story ${story.version})` : `story banner says sha256:${story.bannerSha} but the body hashes to ${story.sha}: the story block was edited; rebuild with build-page.mjs`);
  if (story.endMark < 0) R.fail(58, 'story block has no "== END STORY ==" line');
  const cb = findCoreBuild(opt('--core'), path.dirname(file));
  const sfile = opt('--story') ? path.resolve(opt('--story')) : cb && path.join(path.dirname(cb.file), 'pz-story.inline.js');
  if (sfile && fs.existsSync(sfile)) {
    const want = fs.readFileSync(sfile, 'utf8').replace(/<\/script/gi, '<\\/script');
    const same = story.js.replace(/\n$/, '') === want.replace(/\n$/, '');
    R[same ? 'pass' : 'warn'](58, same ? `story block is byte-identical to ${path.relative(process.cwd(), sfile)}` : `story block differs from ${sfile} (older or newer release?); rebuild with build-page.mjs`);
  } else R.info(58, 'no core/dist/pz-story.inline.js found to compare the story block against (pass --story)');
  if (core && core.version && story.version && core.version !== story.version) R.warn(58, `story block is pz-story ${story.version} but the core is pz-core ${core.version}; rebuild with build-page.mjs so both come from one release`);
  if (story.bannerSha && !story.inlineBuild) R.warn(58, 'story block is the full-comment build (dist/pz-story.js); rebuild with build-page.mjs, which inlines dist/pz-story.inline.js');
  R[story.size > 24 * KiB ? 'fail' : story.size > 20 * KiB ? 'warn' : 'pass'](58, `story block ${kib(story.size)} (fail > 24 KiB, warn > 20 KiB); counted in the game part, not the core`);
  if (!wantsStory) R.warn(58, `the page carries the pz-story block (${kib(story.size)}) but CONFIG has no story. Fix: run build-page.mjs on the page (it takes the block out when CONFIG has no story), or add CONFIG.story`);
} else if (wantsStory) R.fail(52, 'CONFIG has a story, but the page has no <script id="pz-story"> block, so the story never shows (core skips it without a word). Fix: run build-page.mjs on the page (it adds the block when CONFIG has a story)');
const game = bytes(withoutCore(html));
R[size > 300 * KiB ? 'fail' : size > 256 * KiB ? 'warn' : 'pass'](58, `page ${kib(size)} (fail > 300 KiB, warn > 256 KiB); gzip ${kib(gzipBytes(html))} (recorded only)`);
R[game > 140 * KiB ? 'fail' : game > 100 * KiB ? 'warn' : 'pass'](58, `game part (page minus core${story ? ', story block included' : ''}) ${kib(game)} (fail > 140 KiB, warn > 100 KiB)`);
const longest = Math.max(...withoutCore(html).split('\n').map((l) => l.length));
if (longest > 10000) R.warn(58, `a line outside the core is ${longest} chars long (> 10,000): split data so edits stay anchorable`);

R.print(`check-page: ${path.relative(process.cwd(), file) || file}`, { json: args.includes('--json') });
process.exit(R.count('FAIL') ? 1 : 0);
