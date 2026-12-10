#!/usr/bin/env node
/* core/build.js: builds the @puzzle core library and checks it (API.md §4). Node 22, no dependencies.
 *
 * Usage
 *   node core/build.js                       check, then write dist/pz-core.js and dist/pz-core.inline.html (date 'dev')
 *   node core/build.js --date 2026-12-10     stamp that date in the banner (default 'dev', so builds are reproducible)
 *   node core/build.js --only config,rng     subset build: dist/pz-core.config-rng.js (+ .inline.html); shell adds input
 *   node core/build.js --check               run every check, write nothing; exit 1 on any failure
 *   node core/build.js --demo                also put the fresh build inside core/demo/index.html (<script id="pz-core">)
 *   node core/build.js --quiet               print failures and warnings only
 *
 * Checks (each module, then the bundle):
 *   size against the budget (warn) and the hard limit (fail); header comment (name, API section, ENGINE line);
 *   shape (one IIFE on globalThis.PZ, sets PZ.<id>, no import/export); node-safe load in a bare node:vm context
 *   with a Math.random tripwire, PZ.<id>.version is semver and PZ.<id> is frozen; forbidden APIs and URLs
 *   (comments stripped first); localStorage only in state and config; CSS in @layer pz and every var(--pz-*) with a
 *   fallback; nothing that would end an inline <script>. The bundle must load whole, twice (first copy wins),
 *   and stay under the total limit. With core/demo/index.html present, its inlined core must match this build.
 *
 * The banner's first line is the marker games and the puzzle-critic look for:
 *   == CORE pz-core <version> sha256:<16 hex of the body> == ... ; the block ends with == END CORE ==
 * The hash covers the body only (not the date), so the same sources always give the same hash.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const VERSION = '0.1.0'; // the core release; each module also has its own PZ.<id>.version
const ROOT = __dirname, SRC = path.join(ROOT, 'src'), DIST = path.join(ROOT, 'dist'), DEMO = path.join(ROOT, 'demo', 'index.html');
const ENGINE_LINE = 'ENGINE: games call this API; change CONFIG in the game, not this code';
const KB = 1024;

// Load order and size budgets in KB (1 KB = 1024 bytes, raw source with comments). `goal` is the API.md v0.1 design
// target; every module came out 2.5-4x over it once the reviews added their fixes, so `budget` is re-baselined to the
// measured v0.1.0 sizes plus a little room (decision 2026-12-10, recorded in API.md §4). Over budget warns; over
// `hard` (budget + 15 %) fails. Shrinking back towards `goal` is open work (API.md §4).
const MODULES = [
  { id: 'config', goal: 4, budget: 17, needs: [] },
  { id: 'rng', goal: 6, budget: 16, needs: [] },
  { id: 'state', goal: 12, budget: 30, needs: [] },
  { id: 'theme', goal: 7, budget: 20, needs: [] },
  { id: 'input', goal: 14, budget: 40, needs: [] },
  { id: 'feel', goal: 6, budget: 24, needs: [] },
  { id: 'shell', goal: 11, budget: 40, needs: ['input'] },
];
const hard = (kb) => Math.round(kb * 1.15 * KB);
const TOTAL_BUDGET = MODULES.reduce((s, m) => s + m.budget, 0), TOTAL_HARD = hard(TOTAL_BUDGET);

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
  for (const id of want) if (!MODULES.some((m) => m.id === id)) throw new Error('unknown module ' + id + ' (known: ' + MODULES.map((m) => m.id).join(', ') + ')');
  for (const m of MODULES) if (want.has(m.id)) m.needs.forEach((d) => want.add(d));
  return MODULES.filter((m) => want.has(m.id)).map((m) => m.id);
}

// ---- a small JS scanner: blanks out comments (same length, newlines kept) so checks don't fire on prose.
// It knows strings, template literals with ${...} nesting and regex literals (by the previous significant token).
function stripComments(src) {
  const out = src.split('');
  let i = 0, prev = '';
  const blank = (a, b) => { for (let k = a; k < b; k++) if (out[k] !== '\n') out[k] = ' '; };
  const regexOk = () => prev === '' || /[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) ||
    /^(return|typeof|instanceof|in|of|new|delete|void|throw|case|do|else|yield|await)$/.test(prev);
  function str(q) { // i at the opening quote
    for (i++; i < src.length && src[i] !== q; i++) { if (src[i] === '\\') i++; else if (src[i] === '\n') throw new Error('unterminated string'); }
    i++; prev = q;
  }
  function regex() {
    let cls = false;
    for (i++; i < src.length; i++) {
      const c = src[i];
      if (c === '\\') { i++; continue; }
      if (c === '\n') throw new Error('unterminated regex');
      if (c === '[') cls = true; else if (c === ']') cls = false; else if (c === '/' && !cls) break;
    }
    for (i++; /[a-z]/i.test(src[i] || ''); i++);
    prev = '/re/';
  }
  function template() { // i at the backtick
    i++;
    while (i < src.length) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { i++; prev = '`'; return; }
      if (c === '$' && src[i + 1] === '{') { i += 2; code('}'); continue; } // code() stops just after the closing }
      i++;
    }
    throw new Error('unterminated template');
  }
  function code(end) { // scans until the matching `end` ('}' inside ${...}) or the end of the source
    let depth = 0;
    while (i < src.length) {
      const c = src[i], n = src[i + 1];
      if (c === '/' && n === '/') { const j = src.indexOf('\n', i); const e = j < 0 ? src.length : j; blank(i, e); i = e; continue; }
      if (c === '/' && n === '*') { const j = src.indexOf('*/', i + 2); if (j < 0) throw new Error('unterminated comment'); blank(i, j + 2); i = j + 2; continue; }
      if (c === '"' || c === "'") { str(c); continue; }
      if (c === '`') { template(); continue; }
      if (c === '/') { if (regexOk()) { regex(); continue; } i++; prev = '/'; continue; }
      if (end && c === '{') depth++;
      if (end && c === '}') { if (depth === 0) { i++; prev = '}'; return; } depth--; }
      if (/[\w$]/.test(c)) { let j = i; while (j < src.length && /[\w$]/.test(src[j])) j++; prev = src.slice(i, j); i = j; continue; }
      if (!/\s/.test(c)) prev = c;
      i++;
    }
  }
  code(null);
  return out.join('');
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
];
const lineOf = (src, at) => src.slice(0, at).split('\n').length;

function checkModule(id, file) {
  const fails = [], warns = [], src = fs.readFileSync(file, 'utf8'), bytes = Buffer.byteLength(src);
  const m = MODULES.find((x) => x.id === id), fail = (t) => fails.push(id + '.js: ' + t), warn = (t) => warns.push(id + '.js: ' + t);
  // size
  if (bytes > hard(m.budget)) fail(`size ${bytes} B is over the hard limit ${hard(m.budget)} B (budget ${m.budget} KB + 15 %)`);
  else if (bytes > m.budget * KB) warn(`size ${bytes} B is over the budget ${m.budget * KB} B`);
  // header
  const head = /^\/\*[\s\S]*?\*\//.exec(src);
  if (!head) fail('must start with a header comment (/* PZ.' + id + ': ... */)');
  else {
    if (!head[0].startsWith('/* PZ.' + id)) fail(`the header must start with "/* PZ.${id}"`);
    if (!/^\s*\*\s*API\b/m.test(head[0])) fail('the header needs an "API" section');
    if (!head[0].includes(ENGINE_LINE)) fail('the header needs the exact line "' + ENGINE_LINE + '"');
  }
  // comment-free source
  let code = src;
  try { code = stripComments(src); new vm.Script(code, { filename: id + '.js (comments stripped)' }); }
  catch (e) { fail('could not be scanned (' + e.message + '); checks below ran on the raw source'); code = src; }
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
      if (!/^\d+\.\d+\.\d+$/.test(mod.version || '')) fail('PZ.' + id + '.version must be a semver string (got ' + mod.version + ')');
      if (!Object.isFrozen(mod)) fail('PZ.' + id + ' must be frozen');
    }
  } catch (e) { fail('does not load in a bare node:vm context (no window, document or navigator): ' + e.message); }
  return { id, bytes, fails, warns, version: safeVersion(src, id) };
}
function quietConsole() { const log = []; const f = (...a) => log.push(a.join(' ')); return { log, warn: f, error: f, info: f, debug: f, trace: f }; }
function safeVersion(src, id) {
  try { const ctx = vm.createContext({ console: quietConsole() }); vm.runInContext(src, ctx); return vm.runInContext('PZ.' + id + '.version', ctx); }
  catch (e) { return '?'; }
}

// ---- bundle
const BEGIN = (v, sha) => `== CORE pz-core ${v} sha256:${sha} ==`;
function bundle(ids, results, date) {
  const parts = ids.map((id) => `/* ---- core/src/${id}.js ---- */\n` + fs.readFileSync(path.join(SRC, id + '.js'), 'utf8').trimEnd() + '\n');
  const body = `(globalThis.PZ = globalThis.PZ || {}).coreVersion = globalThis.PZ.coreVersion || '${VERSION}';\n` + parts.join('');
  const sha = crypto.createHash('sha256').update(body).digest('hex').slice(0, 16);
  const list = ids.map((id) => id + ' ' + results.find((r) => r.id === id).version).join(', ');
  const banner = [
    `/*! ${BEGIN(VERSION, sha)} Shared @puzzle code. Do not edit; to upgrade, replace this whole block.`,
    ` * @puzzle core ${VERSION}, built ${date}. Modules (load order): ${list}.`,
    ' * Contract: core/API.md. Each module starts with a header comment that lists its API.',
    ' * ' + ENGINE_LINE,
    ' * MIT, @puzzle',
    ' */',
  ].join('\n');
  return { text: banner + '\n' + body + '/* == END CORE == */\n', body, sha };
}
function inlineBlock(js, v, sha) {
  return `<!-- @puzzle core ${v} (sha256:${sha}). Paste this block unchanged after <script id="config"> and before the game's own scripts. -->\n` +
    '<script id="pz-core">\n' + js.replace(/<\/script/gi, '<\\/script') + '</script>\n';
}
function checkBundle(text, ids) {
  const fails = [], ctx = vm.createContext({ console: quietConsole() });
  vm.runInContext('Math.random = () => { throw new Error("Math.random was called"); };', ctx);
  try {
    vm.runInContext(text, ctx, { filename: 'pz-core.js' });
    for (const id of ids) if (!vm.runInContext('!!(PZ.' + id + ' && PZ.' + id + '.version)', ctx)) fails.push('bundle: PZ.' + id + ' missing after load');
    if (vm.runInContext('PZ.coreVersion', ctx) !== VERSION) fails.push('bundle: PZ.coreVersion is not ' + VERSION);
    const first = vm.runInContext('PZ.' + ids[0], ctx);
    vm.runInContext(text, ctx, { filename: 'pz-core.js (second copy)' }); // pasted twice: the first copy wins, no throw
    if (vm.runInContext('PZ.' + ids[0], ctx) !== first) fails.push('bundle: a second copy replaced PZ.' + ids[0]);
  } catch (e) { fails.push('bundle: does not load in a bare node:vm context: ' + e.message); }
  return fails;
}
function demoBlock(html) { // -> { start, end, js } of <script id="pz-core">...</script> in the demo, or null
  const open = /<script id="pz-core">\n?/.exec(html);
  if (!open) return null;
  const start = open.index + open[0].length, end = html.indexOf('</script>', start);
  return end < 0 ? null : { start, end, js: html.slice(start, end) };
}
const shaOf = (js) => { const m = /sha256:([0-9a-f]{16})/.exec(js); return m ? m[1] : null; };

// ---- main
function main() {
  const o = parseArgs(process.argv.slice(2)), ids = pick(o.only), say = (...a) => { if (!o.quiet) console.log(...a); };
  const results = ids.map((id) => checkModule(id, path.join(SRC, id + '.js')));
  const fails = results.flatMap((r) => r.fails), warns = results.flatMap((r) => r.warns);
  const b = bundle(ids, results, o.date), total = Buffer.byteLength(b.text);
  fails.push(...checkBundle(b.text, ids));
  if (total > TOTAL_HARD) fails.push(`bundle: ${total} B is over the total hard limit ${TOTAL_HARD} B`);
  else if (total > TOTAL_BUDGET * KB) warns.push(`bundle: ${total} B is over the total budget ${TOTAL_BUDGET * KB} B`);
  // the demo must carry this exact core (only for full builds: a subset is not what the demo inlines)
  let demo = null;
  if (!o.only && fs.existsSync(DEMO)) {
    const html = fs.readFileSync(DEMO, 'utf8'), blk = demoBlock(html);
    if (!blk) fails.push('demo: core/demo/index.html has no <script id="pz-core"> block');
    else demo = { html, blk, same: shaOf(blk.js) === b.sha && blk.js.includes(b.body) };
    if (demo && !demo.same && !o.demo) fails.push('demo: the core inlined in core/demo/index.html is not this build; run node core/build.js --demo');
  }

  say(`@puzzle core ${VERSION}: ${ids.join(', ')}  (sha256:${b.sha}, built ${o.date})`);
  say('module   version  bytes    budget   hard     goal   status');
  for (const r of results) {
    const m = MODULES.find((x) => x.id === r.id);
    const st = r.fails.length ? 'FAIL' : r.bytes > m.budget * KB ? 'over budget' : 'ok';
    say(`${r.id.padEnd(8)} ${String(r.version).padEnd(8)} ${String(r.bytes).padStart(6)}  ${String(m.budget * KB).padStart(6)}  ${String(hard(m.budget)).padStart(6)}  ${String(m.goal * KB).padStart(6)}  ${st}`);
  }
  say(`${'bundle'.padEnd(8)} ${VERSION.padEnd(8)} ${String(total).padStart(6)}  ${String(TOTAL_BUDGET * KB).padStart(6)}  ${String(TOTAL_HARD).padStart(6)}  ${String(MODULES.reduce((s, m) => s + m.goal, 0) * KB).padStart(6)}`);
  for (const w of warns) console.warn('warn: ' + w);
  for (const f of fails) console.error('FAIL: ' + f);
  if (fails.length) { console.error(`${fails.length} check(s) failed; nothing written.`); process.exit(1); }
  if (o.check) { say('all checks passed (--check: nothing written)'); return; }

  fs.mkdirSync(DIST, { recursive: true });
  const name = o.only ? 'pz-core.' + ids.join('-') : 'pz-core';
  const js = path.join(DIST, name + '.js'), inl = path.join(DIST, name + '.inline.html');
  fs.writeFileSync(js, b.text);
  fs.writeFileSync(inl, inlineBlock(b.text, VERSION, b.sha));
  say(`wrote ${path.relative(process.cwd(), js)} (${total} B) and ${path.relative(process.cwd(), inl)}`);
  if (o.demo && demo) {
    if (demo.same) say('demo: core/demo/index.html already carries this build');
    else {
      const js2 = b.text.replace(/<\/script/gi, '<\\/script');
      fs.writeFileSync(DEMO, demo.html.slice(0, demo.blk.start) + js2 + demo.html.slice(demo.blk.end));
      say('demo: put this build inside core/demo/index.html');
    }
  } else if (o.demo) say('demo: nothing to do (no core/demo/index.html, or a subset build)');
}

if (require.main === module) {
  try { main(); } catch (e) { console.error('core/build.js: ' + e.message); process.exit(2); }
}
module.exports = { stripComments, checkModule, bundle, MODULES, VERSION }; // for core/test/build.test.js
