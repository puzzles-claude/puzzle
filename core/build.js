#!/usr/bin/env node
/* core/build.js: builds the @puzzle core library and checks it (API.md §4). Node 22, no dependencies.
 *
 * Usage
 *   node core/build.js                       check, then write dist/pz-core.js (full comments), dist/pz-core.inline.js
 *                                            (the build pages carry: module headers kept, in-body comments stripped)
 *                                            and dist/pz-core.inline.html (that build inside <script id="pz-core">);
 *                                            the same three for the optional story block: dist/pz-story.js,
 *                                            dist/pz-story.inline.js and dist/pz-story.inline.html (<script id="pz-story">)
 *   node core/build.js --date 2026-12-10     stamp that date in the banners (default 'dev', so builds are reproducible)
 *   node core/build.js --only config,rng     subset build for engine test pages only: dist/pz-core.config-rng.* (no story)
 *   node core/build.js --check               run every check, write nothing; exit 1 on any failure
 *   node core/build.js --demo                also put the fresh inline builds inside the core/demo/*.html pages
 *   node core/build.js --quiet               print failures and warnings only
 *
 * Checks (each module, then both bundles):
 *   header comment (name, API section, ENGINE line); shape (one IIFE on globalThis.PZ, sets PZ.<id>, no
 *   import/export); node-safe load in a bare node:vm context with a Math.random tripwire, PZ.<id>.version is semver
 *   and PZ.<id> is frozen; forbidden APIs and URLs (comments stripped first); localStorage only in state and config;
 *   CSS in @layer pz and every var(--pz-*) with a fallback; nothing that would end or change an inline <script>
 *   ("</script", "<!--", a line starting "-->"). Both bundles load whole, twice (first copy wins), and export the
 *   same keys, types and constant values. Size gates (API.md §4, SYNTHESIS C3) on the inline block as a page carries
 *   it: warn above 150 KiB, fail above 160 KiB; any module above 60 KiB fails. Each core/demo/*.html page must carry
 *   this inline core, and this inline story block if it has a <script id="pz-story">.
 *
 * The optional story block (PZ.story, CHANGES-0.2.md §4 option A) is a second bundle with the same checks, its own
 *   banner and hash, and its own gate: warn above 20 KiB, fail above 24 KiB. It also loads after the core in one
 *   context. Only pages whose CONFIG has a story carry it, right after <script id="pz-core">; check 58 counts its bytes
 *   in the game part, not in the core's 160 KiB. The core works without it (no PZ.story, no Story settings row).
 *
 * The banner's first line is the marker games and the puzzle-critic look for:
 *   == CORE pz-core <version> [inline ]sha256:<16 hex of the body> == ... ; the block ends with == END CORE ==
 *   == STORY pz-story <version> [inline ]sha256:<16 hex of the body> == ... ; the block ends with == END STORY ==
 * The hash covers the body only (not the date), so the same sources always give the same hash.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const VERSION = '0.2.1'; // the core release; each module also has its own PZ.<id>.version
const ROOT = __dirname, SRC = path.join(ROOT, 'src'), DIST = path.join(ROOT, 'dist'), DEMOS = path.join(ROOT, 'demo');
const ENGINE_LINE = 'ENGINE: games call this API; change CONFIG in the game, not this code';
const KiB = 1024;
// Size gates on the inline build (SYNTHESIS C3, check 58). Reading cost, not a platform cap, sets them (GF4).
// A release must stay under totalFail. A pre-release (a version with "-") over it is still built, so games, the demo and
// QA can run on it, but it is reported as OVER BUDGET and may not grow past preCeiling: a ratchet that only goes down as
// cuts land. Raising it, or releasing over totalFail, is the owner's decision (core/CHANGES-0.2.md, "Size").
// 191 KiB with PZ.story inside; 172 KiB since options A and C; 160 KiB since 0.2.0 met the gate (the C2 restyle and the
// kits), so a pre-release may no longer go past what a release may carry.
const GATE = { totalWarn: 150 * KiB, totalFail: 160 * KiB, moduleFail: 60 * KiB, preCeiling: 160 * KiB };
const isPre = (v) => v.includes('-');
// The optional story block: its own gate. Its bytes count in the page's game part (check 58), not in the core's.
const STORY = { id: 'story', name: 'pz-story', mark: 'STORY', gate: { warn: 20 * KiB, fail: 24 * KiB }, section: '§3.8',
  who: 'only pages whose CONFIG has a story' };
const STORY_GATE = STORY.gate;
// The other optional blocks (kits) work the same way: their own banner, hash and gate; bytes count in the game part.
const KITS = [STORY,
  { id: 'words', name: 'pz-words', mark: 'WORDS', gate: { warn: 12 * KiB, fail: 16 * KiB }, section: '§3.10', who: 'only word games (the page calls PZ.words)' },
  { id: 'sound', name: 'pz-sound', mark: 'SOUND', gate: { warn: 10 * KiB, fail: 12 * KiB }, section: '§3.9', who: 'only pages with sound (off until the player turns it on)' },
  { id: 'codes', name: 'pz-codes', mark: 'CODES', gate: { warn: 12 * KiB, fail: 14 * KiB }, section: '§3.11', who: 'only pages with puzzle codes, #routes, share links, save codes or a days-played count (PZ.codes)' },
  { id: 'canvas', name: 'pz-canvas', mark: 'CANVAS', gate: { warn: 4 * KiB, fail: 5 * KiB }, section: '§3.12', who: "only boards drawn on a canvas (PZ.input.grid({render: 'overlay'}))" }];

// Load order of the core block. `needs` only matters for --only subset builds (engine test pages); every game page
// carries all of these. PZ.story is not here: it is the optional second block (STORY).
const MODULES = [
  { id: 'config', needs: [] },
  { id: 'rng', needs: [] },
  { id: 'state', needs: [] },
  { id: 'theme', needs: [] },
  { id: 'input', needs: [] },
  { id: 'feel', needs: [] },
  { id: 'shell', needs: ['input'] },
];

// ---- arguments
function parseArgs(argv) {
  const o = { date: 'dev', only: null, check: false, demo: false, quiet: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], val = () => { const v = argv[++i]; if (v == null) throw new Error(a + ' needs a value'); return v; };
    if (a === '--date') o.date = val();
    else if (a.startsWith('--date=')) o.date = a.slice(7);
    else if (a === '--only') o.only = val();
    else if (a.startsWith('--only=')) o.only = a.slice(7);
    else if (a === '--check') o.check = true;
    else if (a === '--demo') o.demo = true;
    else if (a === '--quiet') o.quiet = true;
    else throw new Error('unknown argument ' + a + ' (see the header of core/build.js)');
  }
  if (o.date !== 'dev' && !/^\d{4}-\d{2}-\d{2}$/.test(o.date)) throw new Error('--date must be YYYY-MM-DD or dev (got ' + o.date + ')');
  return o;
}
function pick(only) { // ids in load order, with hard dependencies added
  if (!only) return MODULES.map((m) => m.id);
  const want = new Set(only.split(',').map((s) => s.trim()).filter(Boolean));
  for (const id of want) if (!MODULES.some((m) => m.id === id)) throw new Error('unknown module ' + id + ' (known: ' + MODULES.map((m) => m.id).join(', ') + (KITS.some((k) => k.id === id) ? '; ' + id + ' is its own optional block, dist/pz-' + id + '.*, built with every full build' : '') + ')');
  for (const m of MODULES) if (want.has(m.id)) m.needs.forEach((d) => want.add(d));
  return MODULES.filter((m) => want.has(m.id)).map((m) => m.id);
}

// ---- a small JS tokenizer that finds comments. It knows strings, template literals (with ${...} nesting, kept on a
// stack) and regex literals, told from division by the previous token: after an operator, "(", "[", ",", ";", "{",
// a keyword such as return/typeof/case, the ")" of if/while/for/with, or the "}" that closes a block; not after a
// name, a value, "]", "++"/"--" or the "}" of an object literal. Returns comments as [start, end) pairs, in order.
// Throws on anything unterminated. core/test/build.test.js checks it against acorn on every module.
const WORD = /[\w$\u0080-￿]/, SPACE = /\s/;
const KEYWORD = /^(return|typeof|instanceof|in|of|new|delete|void|throw|case|do|else|yield|await|extends)$/;
function scanComments(src) {
  const found = [], stack = [], n = src.length;
  let i = 0, prev = { t: 'start' }; // t: start | op | word | value | ) | ] | }
  const where = () => 'line ' + src.slice(0, i).split('\n').length;
  const regexOk = () => prev.t === 'start' || (prev.t === 'op' && prev.v !== '++' && prev.v !== '--') ||
    (prev.t === 'word' && KEYWORD.test(prev.v)) || (prev.t === ')' && prev.kw) || (prev.t === '}' && prev.block);
  const blockStart = () => prev.t === 'start' || prev.t === ')' || prev.t === '}' ||
    (prev.t === 'op' && (prev.v === ';' || prev.v === '{' || prev.v === '=>')) ||
    (prev.t === 'word' && (/^(else|do|try|finally)$/.test(prev.v) || !KEYWORD.test(prev.v)));
  function template() { // i is just after the backtick, or just after the "}" that closed a ${...}
    for (; i < n; i++) {
      const c = src[i];
      if (c === '\\') { i++; continue; }
      if (c === '`') { i++; prev = { t: 'value' }; return; }
      if (c === '$' && src[i + 1] === '{') { i += 2; stack.push('${'); prev = { t: 'op', v: '${' }; return; }
    }
    throw new Error('unterminated template literal (' + where() + ')');
  }
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { let e = src.indexOf('\n', i); if (e < 0) e = n; found.push([i, e]); i = e; continue; }
    if (c === '/' && d === '*') {
      const e = src.indexOf('*/', i + 2);
      if (e < 0) throw new Error('unterminated comment (' + where() + ')');
      found.push([i, e + 2]); i = e + 2; continue;
    }
    if (c === '"' || c === "'") {
      for (i++; i < n && src[i] !== c; i++) { if (src[i] === '\\') i++; else if (src[i] === '\n') break; }
      if (i >= n || src[i] !== c) throw new Error('unterminated string (' + where() + ')');
      i++; prev = { t: 'value' }; continue;
    }
    if (c === '`') { i++; template(); continue; }
    if (c === '/') {
      if (!regexOk()) { i += d === '=' ? 2 : 1; prev = { t: 'op', v: '/' }; continue; }
      let cls = false;
      for (i++; ; i++) {
        if (i >= n || src[i] === '\n') throw new Error('unterminated regex (' + where() + ')');
        const r = src[i];
        if (r === '\\') i++;
        else if (r === '[') cls = true;
        else if (r === ']') cls = false;
        else if (r === '/' && !cls) break;
      }
      for (i++; i < n && /[a-z]/i.test(src[i]); i++);
      prev = { t: 'value' }; continue;
    }
    if (SPACE.test(c)) { i++; continue; }
    if (WORD.test(c)) {
      let j = i + 1;
      while (j < n && WORD.test(src[j]) && !SPACE.test(src[j])) j++;
      prev = /\d/.test(c) ? { t: 'value' } : { t: 'word', v: src.slice(i, j) }; i = j; continue;
    }
    i++;
    if (c === '(') { stack.push(prev.t === 'word' && /^(if|while|for|with)$/.test(prev.v) ? '(kw' : '('); prev = { t: 'op', v: '(' }; }
    else if (c === ')') { prev = { t: ')', kw: stack.pop() === '(kw' }; }
    else if (c === '{') { stack.push(blockStart() ? '{block' : '{expr'); prev = { t: 'op', v: '{' }; }
    else if (c === '}') { const s = stack.pop(); if (s === '${') template(); else prev = { t: '}', block: s === '{block' }; }
    else if (c === ']') prev = { t: ']' };
    else if ((c === '+' || c === '-') && d === c) { i++; prev = { t: 'op', v: c + c }; }
    else if (c === '=' && d === '>') { i++; prev = { t: 'op', v: '=>' }; }
    else prev = { t: 'op', v: c };
  }
  return found;
}

// Blanks out comments (same length, newlines kept) so the checks don't fire on prose.
function stripComments(src) {
  const out = src.split('');
  for (const [a, b] of scanComments(src)) for (let k = a; k < b; k++) if (out[k] !== '\n') out[k] = ' ';
  return out.join('');
}

// The inline form of one module (SYNTHESIS C3): the header comment (the module's API summary) and /*! notices stay;
// every other comment goes. A comment alone on its line(s) takes its line with it; a comment after code takes the
// spaces before it; a comment between tokens leaves one space, or a newline if it spanned lines (so automatic
// semicolon insertion reads the code the same way). Nothing else changes: no renaming, no reindenting, no minifying.
function stripInline(src) {
  const MARK = '';
  if (src.includes(MARK)) throw new Error('the source contains U+E000, which the stripper uses as a marker');
  const all = scanComments(src);
  let out = '', at = 0;
  all.forEach(([a, b], k) => {
    const text = src.slice(a, b);
    const header = k === 0 && /^\/\* PZ\./.test(text) && src.slice(0, a).trim() === '';
    if (header || text.startsWith('/*!')) return;
    out += src.slice(at, a) + (text.includes('\n') ? MARK + '\n' + MARK : MARK);
    at = b;
  });
  out += src.slice(at);
  const lines = out.split('\n'), keep = [];
  for (const line of lines) {
    if (!line.includes(MARK)) { keep.push(line); continue; }
    if (line.split(MARK).join('').trim() === '') continue; // the line held only comments: drop it
    let s = '';
    const parts = line.split(MARK);
    parts.forEach((p, j) => {
      if (j === 0) { s = p; return; }
      const left = s.slice(-1), right = p.slice(0, 1);
      if (left === '' || right === '' || /\s/.test(left)) s += /\s/.test(left) && /[ \t]/.test(right) ? p.slice(1) : p;
      else if (/\s/.test(right)) s += p;
      else s += ' ' + p;
    });
    keep.push(s.trimEnd());
  }
  return keep.join('\n');
}

// ---- checks
const FORBIDDEN = [ // [regex over comment-free source, what to tell the author]
  [/(?<![\w$.])(alert|confirm|prompt)\s*\(/, 'alert/confirm/prompt (blocked in the artifact frame; use PZ.shell.ask)'],
  [/\b(window|globalThis|self)\s*\.\s*(alert|confirm|prompt)\b/, 'window.alert/confirm/prompt (blocked in the frame)'],
  [/\bwindow\s*\.\s*open\b/, 'window.open (fails for most viewers)'],
  [/\bMath\s*\.\s*random\b/, 'Math.random (seeded code uses PZ.rng; unseeded code uses crypto or an LCG)'],
  [/\.innerHTML\b/, '.innerHTML (text goes in with textContent)'],
  [/outerHTML\s*=/, 'outerHTML ='], [/\binsertAdjacentHTML\b/, 'insertAdjacentHTML'],
  [/\bdocument\s*\.\s*write/, 'document.write'], [/(?<![\w$.])eval\s*\(/, 'eval('], [/\bnew\s+Function\b/, 'new Function'],
  [/(?<![\w$])fetch\s*\(/, 'fetch( (no network requests from core)'], [/\bXMLHttpRequest\b/, 'XMLHttpRequest'],
  [/\bWebSocket\b/, 'WebSocket'], [/light-dark\(/, 'light-dark( (missing in Safari < 17.5)'],
  [/https?:\/\/(?!www\.w3\.org\/2000\/svg)/, 'a URL (core loads nothing from anywhere; only the SVG namespace string is allowed)'],
  [/<\/script/i, '"</script" (it would end the inline <script> block; write "<\\/script")'],
  [/<!--/, '"<!--" (it changes how an inline <script> is parsed)'],
  [/^[ \t]*-->/m, 'a line starting "-->" (an HTML-like comment in a classic script)'],
];
const lineOf = (src, at) => src.slice(0, at).split('\n').length;
// Text that must never reach a page's <script> block, comments included (they are kept in the full build).
function scriptUnsafe(text) {
  const out = [];
  for (const [re, what] of [[/<\/script/gi, '"</script"'], [/<!--/g, '"<!--"'], [/^[ \t]*-->/gm, 'a line starting "-->"']]) {
    for (const x of text.matchAll(re)) out.push(`line ${lineOf(text, x.index)}: ${what} would change how the inline <script> block is parsed`);
  }
  return out;
}
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

function checkModule(id, file) {
  const fails = [], warns = [], src = fs.readFileSync(file, 'utf8'), bytes = Buffer.byteLength(src);
  const fail = (t) => fails.push(id + '.js: ' + t);
  // header
  const head = /^\/\*[\s\S]*?\*\//.exec(src);
  if (!head) fail('must start with a header comment (/* PZ.' + id + ': ... */)');
  else {
    if (!head[0].startsWith('/* PZ.' + id)) fail(`the header must start with "/* PZ.${id}"`);
    if (!/^\s*\*\s*API\b/m.test(head[0])) fail('the header needs an "API" section');
    if (!head[0].includes(ENGINE_LINE)) fail('the header needs the exact line "' + ENGINE_LINE + '"');
  }
  // comment-free source, and the inline form
  let code = src, inline = null;
  try {
    code = stripComments(src); new vm.Script(code, { filename: id + '.js (comments blanked)' });
    inline = stripInline(src); new vm.Script(inline, { filename: id + '.js (inline)' });
  } catch (e) { fail('could not be scanned (' + e.message + '); checks below ran on the raw source'); code = src; inline = null; }
  // shape
  const body = code.trim();
  if (!body.startsWith('(function (PZ) {')) fail('after the header the file must be one IIFE: (function (PZ) { ... })(globalThis.PZ = globalThis.PZ || {});');
  if (!body.endsWith('})(globalThis.PZ = globalThis.PZ || {});')) fail('the file must end with })(globalThis.PZ = globalThis.PZ || {});');
  if (!new RegExp('\\bPZ\\.' + id + '\\s*=').test(code)) fail('must set PZ.' + id);
  if (/^\s*(import|export)\b/m.test(code)) fail('no import/export statements (classic scripts only)');
  // forbidden APIs
  for (const [re, what] of FORBIDDEN) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
    for (const x of code.matchAll(g)) fail(`line ${lineOf(src, x.index)}: ${what}`);
  }
  if (/\blocalStorage\b/.test(code) && id !== 'state' && id !== 'config') fail('localStorage is used outside state.js (and config.js "Start fresh")');
  // CSS: one layer, and every var(--pz-*) has a fallback (a token defined as another token, --pz-a:var(--pz-b), is fine)
  for (const x of code.matchAll(/@layer\s+([\w-]+)/g)) if (x[1] !== 'pz') fail(`line ${lineOf(src, x.index)}: CSS must go in @layer pz (got @layer ${x[1]})`);
  for (const x of code.matchAll(/(--pz-[\w-]+\s*:\s*)?var\(\s*--pz-[\w-]+\s*\)/g)) {
    if (!x[1]) fail(`line ${lineOf(src, x.index)}: ${x[0]} has no fallback (write var(--pz-x, SystemColor))`);
  }
  // node-safe load: a bare context with console only, and a Math.random tripwire
  const ctx = vm.createContext({ console: quietConsole() });
  vm.runInContext('Math.random = () => { throw new Error("Math.random was called"); };', ctx);
  try {
    vm.runInContext(src, ctx, { filename: file });
    const mod = vm.runInContext('globalThis.PZ && globalThis.PZ.' + id, ctx);
    if (!mod) fail('loading it did not set PZ.' + id);
    else {
      if (!SEMVER.test(mod.version || '')) fail('PZ.' + id + '.version must be a semver string (got ' + mod.version + ')');
      if (!Object.isFrozen(mod)) fail('PZ.' + id + ' must be frozen');
    }
  } catch (e) { fail('does not load in a bare node:vm context (no window, document or navigator): ' + e.message); }
  return { id, bytes, inline, inlineBytes: inline == null ? null : Buffer.byteLength(inline), fails, warns, version: safeVersion(src, id) };
}
function quietConsole() { const log = []; const f = (...a) => log.push(a.join(' ')); return { log, warn: f, error: f, info: f, debug: f, trace: f }; }
function safeVersion(src, id) {
  try { const ctx = vm.createContext({ console: quietConsole() }); vm.runInContext(src, ctx); return vm.runInContext('PZ.' + id + '.version', ctx); }
  catch (e) { return '?'; }
}

// ---- bundle
const BEGIN = (v, sha, inline) => `== CORE pz-core ${v} ${inline ? 'inline ' : ''}sha256:${sha} ==`;
const BEGIN_KIT = (k, v, sha, inline) => `== ${k.mark} ${k.name} ${v} ${inline ? 'inline ' : ''}sha256:${sha} ==`;
const BEGIN_STORY = (v, sha, inline) => BEGIN_KIT(STORY, v, sha, inline);
const END = { core: '/* == END CORE == */', story: '/* == END STORY == */', words: '/* == END WORDS == */', sound: '/* == END SOUND == */',
  codes: '/* == END CODES == */', canvas: '/* == END CANVAS == */' };
const SEPARATOR = (id) => `/* ---- core/src/${id}.js ---- */\n`;
// opts.inline: use each module's stripped form (results[i].inline, or strip the file now). opts.kit (or opts.story):
// an optional block (no coreVersion line; its own banner and end mark).
function bundle(ids, results, date, opts = {}) {
  const kit = opts.kit || (opts.story ? STORY : null);
  const read = (id) => {
    const r = results.find((x) => x.id === id), src = fs.readFileSync(path.join(SRC, id + '.js'), 'utf8');
    return opts.inline ? (r && r.inline != null ? r.inline : stripInline(src)) : src;
  };
  const parts = ids.map((id) => SEPARATOR(id) + read(id).trimEnd() + '\n');
  const body = (kit ? '' : `(globalThis.PZ = globalThis.PZ || {}).coreVersion = globalThis.PZ.coreVersion || '${VERSION}';\n`) + parts.join('');
  const sha = crypto.createHash('sha256').update(body).digest('hex').slice(0, 16);
  const list = ids.map((id) => id + ' ' + results.find((r) => r.id === id).version).join(', ');
  const stripped = opts.inline ? ' In-body comments are stripped; core/src has them.' : '';
  const banner = (kit ? [
    `/*! ${BEGIN_KIT(kit, VERSION, sha, opts.inline)} Shared @puzzle ${kit.id} code. Do not edit; to upgrade, replace this whole block.`,
    ` * @puzzle ${kit.id} block ${VERSION}, built ${date}. Module: ${list}. Optional: ${kit.who}`,
    ` * carry it, after <script id="pz-core">. Contract: core/API.md ${kit.section}; the module header lists its API.` + stripped,
  ] : [
    `/*! ${BEGIN(VERSION, sha, opts.inline)} Shared @puzzle code. Do not edit; to upgrade, replace this whole block.`,
    ` * @puzzle core ${VERSION}, built ${date}. Modules (load order): ${list}.`,
    ' * Contract: core/API.md. Each module starts with a header comment that lists its API.' + stripped,
  ]).concat([' * ' + ENGINE_LINE, ' * MIT, @puzzle', ' */']).join('\n');
  return { text: banner + '\n' + body + (kit ? END[kit.id] : END.core) + '\n', body, sha };
}
function inlineBlock(js, v, sha, kit) {
  if (kit === true) kit = STORY;
  return (kit
    ? `<!-- @puzzle ${kit.id} block ${v} (sha256:${sha}). Optional, ${kit.who}: paste this block unchanged after the pz-core block. -->\n<script id="${kit.name}">\n`
    : `<!-- @puzzle core ${v} (sha256:${sha}). Paste this block unchanged after <script id="config"> and before the game's own scripts. -->\n<script id="pz-core">\n`) +
    js.replace(/<\/script/gi, '<\\/script') + '</script>\n';
}
// The bytes check 58 measures: the <script id="pz-core"> (or "pz-story") content (a leading newline + the build), per
// module from its separator to the next one.
function blockSizes(text) {
  const total = Buffer.byteLength('\n' + text), marks = [...text.matchAll(/\/\* ---- core\/src\/(\w+)\.js ---- \*\//g)];
  const end = Math.max(...Object.values(END).map((e) => text.lastIndexOf(e)));
  const modules = marks.map((m, k) => ({ id: m[1], bytes: Buffer.byteLength(text.slice(m.index, k + 1 < marks.length ? marks[k + 1].index : end)) }));
  return { total, modules };
}
// Every key under PZ (to depth 4) with its type; functions with their arity; constants with their value.
function exportShape(text) {
  const ctx = vm.createContext({ console: quietConsole() });
  vm.runInContext(text, ctx, { filename: 'pz-core.js' });
  const PZ = vm.runInContext('PZ', ctx), out = [], seen = new Set();
  (function walk(v, at, depth) {
    const t = v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;
    if (t === 'function') out.push(`${at}: function/${v.length}`);
    else if (t !== 'object' && t !== 'array') out.push(`${at}: ${t} ${JSON.stringify(v)}`);
    else out.push(`${at}: ${t}`);
    if ((t === 'object' || t === 'array' || t === 'function') && depth < 4 && !seen.has(v)) {
      seen.add(v);
      for (const k of Object.keys(v).sort()) walk(v[k], at + '.' + k, depth + 1);
    }
  })(PZ, 'PZ', 0);
  return out;
}
function checkBundle(text, ids, label, opts = {}) { // opts.story: an optional block (no coreVersion of its own)
  const fails = [], ctx = vm.createContext({ console: quietConsole() });
  vm.runInContext('Math.random = () => { throw new Error("Math.random was called"); };', ctx);
  try {
    vm.runInContext(text, ctx, { filename: label });
    for (const id of ids) if (!vm.runInContext('!!(PZ.' + id + ' && PZ.' + id + '.version)', ctx)) fails.push(label + ': PZ.' + id + ' missing after load');
    if (!opts.story && vm.runInContext('PZ.coreVersion', ctx) !== VERSION) fails.push(label + ': PZ.coreVersion is not ' + VERSION);
    if (opts.story && vm.runInContext('PZ.coreVersion', ctx) !== undefined) fails.push(label + ': an optional block must not set PZ.coreVersion');
    const first = vm.runInContext('PZ.' + ids[0], ctx);
    vm.runInContext(text, ctx, { filename: label + ' (second copy)' }); // pasted twice: the first copy wins, no throw
    if (vm.runInContext('PZ.' + ids[0], ctx) !== first) fails.push(label + ': a second copy replaced PZ.' + ids[0]);
  } catch (e) { fails.push(label + ': does not load in a bare node:vm context: ' + e.message); }
  for (const t of scriptUnsafe(text)) fails.push(label + ': ' + t);
  return fails;
}
// The story block loads after the core in one context, as a page runs them: PZ.story is set, the core is unchanged, and
// PZ.config.check hands a CONFIG story to PZ.story.check.
function checkPair(coreText, storyText, kit = STORY) {
  const fails = [], ctx = vm.createContext({ console: quietConsole() }), at = kit.name + ' after pz-core: ';
  vm.runInContext('Math.random = () => { throw new Error("Math.random was called"); };', ctx);
  try {
    vm.runInContext(coreText, ctx, { filename: 'pz-core.inline.js' });
    const keys = vm.runInContext('Object.keys(PZ).join()', ctx);
    vm.runInContext(storyText, ctx, { filename: kit.name + '.inline.js' });
    if (vm.runInContext('Object.keys(PZ).join()', ctx) !== keys + ',' + kit.id) fails.push(at + 'PZ should gain exactly PZ.' + kit.id);
    if (vm.runInContext('PZ.coreVersion', ctx) !== VERSION) fails.push(at + 'PZ.coreVersion changed');
    if (kit === STORY) {
      const r = vm.runInContext('PZ.config.check({ story: {} }, { story: { type: \'any\' } }, { story: {} })', ctx);
      if (!r || !r.story || !Array.isArray(r.story.errors)) fails.push(at + 'PZ.config.check does not hand the story to PZ.story.check');
    }
  } catch (e) { fails.push(at + e.message); }
  return fails;
}
function demoBlock(html, id = 'pz-core') { // -> { start, end, js } of <script id="pz-core">...</script> in a demo page, or null
  const open = new RegExp('<script id="' + id + '">\\n?').exec(html);
  if (!open) return null;
  const start = open.index + open[0].length, end = html.indexOf('</script>', start);
  return end < 0 ? null : { start, end, js: html.slice(start, end) };
}
const shaOf = (js) => { const m = /sha256:([0-9a-f]{16})/.exec(js); return m ? m[1] : null; };
const kib = (n) => (n / KiB).toFixed(1) + ' KiB';

// ---- main
function main() {
  const o = parseArgs(process.argv.slice(2)), ids = pick(o.only), say = (...a) => { if (!o.quiet) console.log(...a); };
  const results = ids.map((id) => checkModule(id, path.join(SRC, id + '.js')));
  const fails = results.flatMap((r) => r.fails), warns = results.flatMap((r) => r.warns);
  const full = bundle(ids, results, o.date), inl = bundle(ids, results, o.date, { inline: true });
  fails.push(...checkBundle(full.text, ids, 'pz-core.js'), ...checkBundle(inl.text, ids, 'pz-core.inline.js'));
  // the two builds must export the same API: keys, types, arities and constant values
  const sameShape = (a, b, label) => {
    try {
      const x = exportShape(a), y = exportShape(b), only = (p, q) => p.filter((k) => !q.includes(k));
      for (const k of only(x, y)) fails.push(label + ': export differs from the full build: ' + k);
      for (const k of only(y, x)) fails.push(label + ': export not in the full build: ' + k);
    } catch (e) { fails.push(label + ': export check: ' + e.message); }
  };
  sameShape(full.text, inl.text, 'inline build');
  // size gates, measured the way check 58 measures the page's core block
  const size = blockSizes(inl.text);
  const over = `inline build: ${size.total} B (${kib(size.total)}) is over the ${kib(GATE.totalFail)} limit`;
  if (size.total > GATE.totalFail && isPre(VERSION) && size.total <= GATE.preCeiling) warns.push('OVER BUDGET: ' + over + `; built only because ${VERSION} is a pre-release (ratchet ${kib(GATE.preCeiling)}). A release fails here.`);
  else if (size.total > GATE.totalFail) fails.push(over + (isPre(VERSION) ? ` and over this pre-release's ratchet of ${kib(GATE.preCeiling)}` : ''));
  else if (size.total > GATE.totalWarn) warns.push(`inline build: ${size.total} B (${kib(size.total)}) is over the ${kib(GATE.totalWarn)} warning line`);
  for (const m of size.modules) if (m.bytes > GATE.moduleFail) fails.push(`${m.id}: ${m.bytes} B in the inline build is over the ${kib(GATE.moduleFail)} module limit`);

  // the optional blocks (full builds only): the same checks, each loads after the core, each has its own gate
  const kits = [];
  if (!o.only) {
    for (const k of KITS) {
      const r = checkModule(k.id, path.join(SRC, k.id + '.js'));
      fails.push(...r.fails); warns.push(...r.warns);
      const sf = bundle([k.id], [r], o.date, { kit: k }), si = bundle([k.id], [r], o.date, { kit: k, inline: true });
      fails.push(...checkBundle(sf.text, [k.id], k.name + '.js', { story: true }), ...checkBundle(si.text, [k.id], k.name + '.inline.js', { story: true }));
      sameShape(sf.text, si.text, k.id + ' inline build');
      fails.push(...checkPair(inl.text, si.text, k));
      const ss = blockSizes(si.text);
      if (ss.total > k.gate.fail) fails.push(`${k.id} block: ${ss.total} B (${kib(ss.total)}) is over the ${kib(k.gate.fail)} limit`);
      else if (ss.total > k.gate.warn) warns.push(`${k.id} block: ${ss.total} B (${kib(ss.total)}) is over the ${kib(k.gate.warn)} warning line`);
      kits.push({ k, r, full: sf, inl: si, size: ss });
    }
  }

  // each core/demo/*.html must carry these exact inline builds (only for full builds: a subset is not what demos inline)
  const demos = [];
  if (!o.only && fs.existsSync(DEMOS)) {
    for (const f of fs.readdirSync(DEMOS).filter((x) => x.endsWith('.html')).sort()) {
      const file = path.join(DEMOS, f), html = fs.readFileSync(file, 'utf8'), name = 'core/demo/' + f;
      const blk = demoBlock(html);
      if (!blk) { fails.push(`demo: ${name} has no <script id="pz-core"> block`); continue; }
      const stale = kits.filter((x) => { const b = demoBlock(html, x.k.name); return b && !(shaOf(b.js) === x.inl.sha && b.js.includes(x.inl.body)); });
      const d = { file, name, html, blk, same: shaOf(blk.js) === inl.sha && blk.js.includes(inl.body), storySame: !stale.length };
      if (!o.demo && !d.same) fails.push(`demo: the core inlined in ${name} is not this inline build; run node core/build.js --demo`);
      for (const x of o.demo ? [] : stale) fails.push(`demo: the ${x.k.id} block inlined in ${name} is not this inline build; run node core/build.js --demo`);
      demos.push(d);
    }
  }

  say(`@puzzle core ${VERSION}: ${ids.join(', ')}  (full sha256:${full.sha}, inline sha256:${inl.sha}, built ${o.date})`);
  say('module   version     source   inline  (inline fails above ' + GATE.moduleFail + ' B per module)');
  for (const r of results) {
    const m = size.modules.find((x) => x.id === r.id);
    say(`${r.id.padEnd(8)} ${String(r.version).padEnd(10)} ${String(r.bytes).padStart(7)}  ${String(m ? m.bytes : '?').padStart(7)}  ${r.fails.length ? 'FAIL' : 'ok'}`);
  }
  say(`${'total'.padEnd(8)} ${VERSION.padEnd(10)} ${String(Buffer.byteLength(full.text)).padStart(7)}  ${String(size.total).padStart(7)}  ` +
    `inline block ${kib(size.total)} (warn > ${kib(GATE.totalWarn)}, fail > ${kib(GATE.totalFail)}, ratchet ${kib(GATE.preCeiling)})`);
  for (const x of kits) {
    say(`${x.k.id.padEnd(8)} ${String(x.r.version).padEnd(10)} ${String(Buffer.byteLength(x.full.text)).padStart(7)}  ${String(x.size.total).padStart(7)}  ` +
      `optional ${x.k.id} block ${kib(x.size.total)} (warn > ${kib(x.k.gate.warn)}, fail > ${kib(x.k.gate.fail)}; full sha256:${x.full.sha}, inline sha256:${x.inl.sha})`);
  }
  for (const w of warns) console.warn('warn: ' + w);
  for (const f of fails) console.error('FAIL: ' + f);
  if (fails.length) { console.error(`${fails.length} check(s) failed; nothing written.`); process.exit(1); }
  if (o.check) { say('all checks passed (--check: nothing written)'); return; }

  fs.mkdirSync(DIST, { recursive: true });
  const write = (name, f, i, kit) => {
    const fjs = path.join(DIST, name + '.js'), ijs = path.join(DIST, name + '.inline.js'), ihtml = path.join(DIST, name + '.inline.html');
    fs.writeFileSync(fjs, f.text);
    fs.writeFileSync(ijs, i.text);
    fs.writeFileSync(ihtml, inlineBlock(i.text, VERSION, i.sha, kit));
    say(`wrote ${path.relative(process.cwd(), fjs)} (${Buffer.byteLength(f.text)} B), ${path.relative(process.cwd(), ijs)} (${Buffer.byteLength(i.text)} B) and ${path.relative(process.cwd(), ihtml)}`);
  };
  write(o.only ? 'pz-core.' + ids.join('-') : 'pz-core', full, inl, false);
  for (const x of kits) write(x.k.name, x.full, x.inl, x.k);
  if (o.demo && demos.length) {
    const esc = (t) => t.replace(/<\/script/gi, '<\\/script');
    for (const d of demos) {
      if (d.same && d.storySame) { say(`demo: ${d.name} already carries these builds`); continue; }
      let html = d.html.slice(0, d.blk.start) + esc(inl.text) + d.html.slice(d.blk.end);
      const put = [];
      for (const x of kits) { const b = demoBlock(html, x.k.name); if (b) { html = html.slice(0, b.start) + esc(x.inl.text) + html.slice(b.end); put.push(x.k.id); } }
      fs.writeFileSync(d.file, html);
      say(`demo: put the inline builds (core${put.map((x) => ', ' + x).join('')}) inside ${d.name}`);
    }
  } else if (o.demo) say('demo: nothing to do (no core/demo/*.html, or a subset build)');
}

if (require.main === module) {
  try { main(); } catch (e) { console.error('core/build.js: ' + e.message); process.exit(2); }
}
module.exports = { scanComments, stripComments, stripInline, checkModule, bundle, blockSizes, exportShape, MODULES, VERSION, GATE, isPre, STORY, STORY_GATE, KITS }; // for core/test/build.test.js
