// timeout 60 node --test core/test/build.test.js
// core/build.js: the comment scanner, the static checks (each must fire on a planted fault: negative controls),
// the bundle (banner, hash, load order, first copy wins) and the CLI (--check, --only, --date, inline block).
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const B = require('../build.js');

const CORE = path.join(__dirname, '..'), BUILD = path.join(CORE, 'build.js');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pz-build-test-'));
const run = (...args) => {
  try { return { code: 0, out: execFileSync(process.execPath, [BUILD, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 30000 }) }; }
  catch (e) { return { code: e.status, out: String(e.stdout) + String(e.stderr) }; }
};

test('stripComments blanks comments only, keeps length and newlines', () => {
  const cases = [
    ['a = b / c; // x', 'a = b / c;     '],
    ['s = "// not a comment" /* c */', 's = "// not a comment"        '],
    ["r = /[/]x\\/y/g.test(s) // z", "r = /[/]x\\/y/g.test(s)     "],
    ['x = `a${ {a:1}.a }b${`n${1}`}` // c', 'x = `a${ {a:1}.a }b${`n${1}`}`     '],
    ['return /ab+c/i.test(x)', 'return /ab+c/i.test(x)'],
    ['a = 1 /*\n*/ + 2', 'a = 1   \n   + 2'],
    ["t = '\\'' // q", "t = '\\''     "],
  ];
  for (const [src, want] of cases) {
    const got = B.stripComments(src);
    assert.equal(got, want, src);
    assert.equal(got.length, src.length);
  }
});

test('stripComments output of every core module still parses', () => {
  for (const m of B.MODULES) {
    const src = fs.readFileSync(path.join(CORE, 'src', m.id + '.js'), 'utf8');
    assert.doesNotThrow(() => new vm.Script(B.stripComments(src)), m.id);
  }
});

test('every real module passes checkModule', () => {
  for (const m of B.MODULES) {
    const r = B.checkModule(m.id, path.join(CORE, 'src', m.id + '.js'));
    assert.deepEqual(r.fails, [], m.id);
  }
});

test('negative controls: each planted fault is reported', () => {
  const base = fs.readFileSync(path.join(CORE, 'src', 'rng.js'), 'utf8');
  const plant = (name, edit) => { const f = path.join(tmp, name + '.js'); fs.writeFileSync(f, edit(base)); return B.checkModule('rng', f).fails.join('\n'); };
  const inside = (code) => (s) => s.replace("'use strict';", "'use strict';\n" + code);
  assert.match(plant('random', inside('const r = () => Math.random();')), /Math\.random/);
  assert.match(plant('html', inside('const h = (e) => { e.innerHTML = "x"; };')), /innerHTML/);
  assert.match(plant('alert', inside('const a = () => alert("x");')), /alert\/confirm\/prompt/);
  assert.match(plant('open', inside('const o = () => window.open("x");')), /window\.open/);
  assert.match(plant('fetch', inside('const f = () => fetch("x");')), /fetch/);
  assert.match(plant('url', inside('const u = "https://example.com/x";')), /a URL/);
  assert.match(plant('svg', inside('const ns = "http://www.w3.org/2000/svg";')), /^$/); // the SVG namespace is allowed
  assert.match(plant('script', inside('const s = "</script>";')), /<\/script/);
  assert.match(plant('storage', inside('const l = () => localStorage.getItem("x");')), /localStorage/);
  assert.match(plant('layer', inside('const c = "@layer game{.a{color:red}}";')), /@layer pz/);
  assert.match(plant('fallback', inside('const c = ".a{color:var(--pz-ink)}";')), /no fallback/);
  assert.match(plant('tokendef', inside('const c = ":root{--pz-font-num:var(--pz-font)}";')), /^$/); // a token defined from a token
  assert.match(plant('engine', (s) => s.replace(' * ENGINE:', ' * Engine:')), /ENGINE line|exact line/);
  assert.match(plant('header', (s) => s.replace('/* PZ.rng', '/* rng')), /must start with "\/\* PZ\.rng"/);
  assert.match(plant('window', inside('const w = window.innerWidth;')), /bare node:vm context/);
  assert.match(plant('import', (s) => 'import x from "y";\n' + s), /header|import\/export|IIFE/);
  assert.match(plant('comment', inside('/* Math.random() in a comment is fine */ const ok = 1;')), /^$/);
});

test('bundle: banner, hash over the body only, load order, coreVersion, first copy wins', () => {
  const ids = B.MODULES.map((m) => m.id), results = ids.map((id) => ({ id, version: '9.9.9' }));
  const a = B.bundle(ids, results, 'dev'), b = B.bundle(ids, results, '2026-12-10');
  assert.match(a.text, /^\/\*! == CORE pz-core \d+\.\d+\.\d+ sha256:[0-9a-f]{16} == Shared @puzzle code\. Do not edit; to upgrade, replace this whole block\./);
  assert.match(a.text, /MIT, @puzzle/);
  assert.match(a.text, /built dev\./);
  assert.match(b.text, /built 2026-12-10\./);
  assert.equal(a.sha, b.sha, 'the date does not change the hash');
  assert.match(a.text, /\/\* == END CORE == \*\/\n$/);
  const at = ids.map((id) => a.text.indexOf('/* ---- core/src/' + id + '.js ---- */'));
  assert.deepEqual([...at].sort((x, y) => x - y), at, 'modules in load order');
  const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
  vm.runInContext(a.text, ctx);
  assert.equal(vm.runInContext('PZ.coreVersion', ctx), B.VERSION);
  assert.equal(vm.runInContext('Object.keys(PZ).filter((k) => k !== "coreVersion").join()', ctx), ids.join());
});

test('CLI: --check passes and writes nothing; --only adds input to shell; --date stamps; inline block', () => {
  const r = run('--check', '--quiet');
  assert.equal(r.code, 0, r.out);
  const bad = run('--only', 'nope');
  assert.equal(bad.code, 2);
  assert.match(bad.out, /unknown module nope/);
  assert.equal(run('--date', 'today').code, 2);
  // a subset build goes to its own file and pulls in input for shell
  const sub = run('--only', 'shell', '--date', '2026-12-10');
  assert.equal(sub.code, 0, sub.out);
  const f = path.join(CORE, 'dist', 'pz-core.input-shell.js');
  const text = fs.readFileSync(f, 'utf8');
  assert.match(text, /Modules \(load order\): input [\d.]+, shell [\d.]+\./);
  assert.match(text, /built 2026-12-10/);
  const inline = fs.readFileSync(path.join(CORE, 'dist', 'pz-core.input-shell.inline.html'), 'utf8');
  assert.match(inline, /^<!-- @puzzle core [\d.]+ \(sha256:[0-9a-f]{16}\)\. Paste this block unchanged/);
  assert.ok(inline.includes('<script id="pz-core">\n' + text), 'the inline block holds the bundle unchanged');
  assert.ok(inline.trimEnd().endsWith('</script>'));
  fs.rmSync(f); fs.rmSync(path.join(CORE, 'dist', 'pz-core.input-shell.inline.html')); // leave dist/ as the full build made it
});
