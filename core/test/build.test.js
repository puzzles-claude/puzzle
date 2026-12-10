// timeout 60 node --test core/test/build.test.js
// core/build.js: the comment scanner (edge cases, and acorn as an oracle when it is installed), the inline build
// (headers and /*! kept, in-body comments gone, same exports), the size gates and the pre-release ratchet, the static
// checks (each must fire on a planted fault: negative controls), the bundle (banner, hash, load order, first copy wins),
// the optional story block (its own banner, hash, gate and outputs; loads alone or after the core) and the CLI
// (--check, --only, --date, the .js, .inline.js and .inline.html outputs).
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
const ALL = B.MODULES.map((m) => ({ id: m.id })).concat({ id: B.STORY.id }); // every source module: the core's and the story block's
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
  for (const m of ALL) {
    const src = fs.readFileSync(path.join(CORE, 'src', m.id + '.js'), 'utf8');
    assert.doesNotThrow(() => new vm.Script(B.stripComments(src)), m.id);
  }
});

test('every real module passes checkModule', () => {
  for (const m of ALL) {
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
  assert.match(a.text, /^\/\*! == CORE pz-core \d+\.\d+\.\d+(-[\w.]+)? sha256:[0-9a-f]{16} == Shared @puzzle code\. Do not edit; to upgrade, replace this whole block\./);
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
  const st = run('--only', 'story');
  assert.equal(st.code, 2);
  assert.match(st.out, /unknown module story .*story is its own optional block, dist\/pz-story\.\*/);
  assert.match(run('--check').out, /^story +[\w.-]+ +\d+ +\d+ +optional story block [\d.]+ KiB \(warn > 20\.0 KiB, fail > 24\.0 KiB;/m, 'the story block has its own line and gate');
  // a subset build goes to its own file and pulls in input for shell
  const sub = run('--only', 'shell', '--date', '2026-12-10');
  assert.equal(sub.code, 0, sub.out);
  const f = path.join(CORE, 'dist', 'pz-core.input-shell.js');
  const text = fs.readFileSync(f, 'utf8');
  assert.match(text, /Modules \(load order\): input [\w.-]+, shell [\w.-]+\./);
  assert.match(text, /built 2026-12-10/);
  const ijs = fs.readFileSync(path.join(CORE, 'dist', 'pz-core.input-shell.inline.js'), 'utf8');
  assert.match(ijs, /^\/\*! == CORE pz-core [\w.-]+ inline sha256:[0-9a-f]{16} == /, 'the inline build says so in its banner');
  assert.deepEqual(B.scanComments(ijs).map(([x, y]) => ijs.slice(x, y)).filter((c) => !/^\/\*(!| PZ\.| ---- core\/src\/| == END CORE)/.test(c)), [], 'only banners, separators and module headers are left');
  const inline = fs.readFileSync(path.join(CORE, 'dist', 'pz-core.input-shell.inline.html'), 'utf8');
  assert.match(inline, /^<!-- @puzzle core [\w.-]+ \(sha256:[0-9a-f]{16}\)\. Paste this block unchanged/);
  assert.ok(inline.includes('<script id="pz-core">\n' + ijs), 'the inline block holds the inline build unchanged');
  assert.ok(inline.trimEnd().endsWith('</script>'));
  for (const x of ['.js', '.inline.js', '.inline.html']) fs.rmSync(path.join(CORE, 'dist', 'pz-core.input-shell' + x)); // leave dist/ as the full build made it
});

// ===================================================================================== C3 + C10: the inline build
test('scanComments: regex or division after ++, ), ], keywords and blocks; template nesting', () => {
  const cases = [ // [source, comment texts it must find]
    ['a++ / 2 // c', ['// c']],
    ['if (x) /re/.test(y) // c', ['// c']],
    ['x = (a) / b / c // d', ['// d']],
    ['x = a[1] / 2 /* d */', ['/* d */']],
    ['function f() {} /x\\/y/.test(s) // c', ['// c']],
    ['x = {a: 1} / 2 // c', ['// c']],
    ['return /\\/\\/ not a comment/.test(s)', []],
    ['typeof /a/ // c', ['// c']],
    ['x = `${a /* in */}` // out', ['/* in */', '// out']],
    ['s = "a /* b */ c"; t = \'//\'', []],
    ['x = y\n/z/g.exec(w) // c', ['// c']], // ASI cases read as division in JS too: y / z / g.exec(w)
    ['for (;;) /re/.exec(s) // c', ['// c']],
    ['while (k) /[/*]/.test(s) // c', ['// c']],
  ];
  for (const [src, want] of cases) {
    const got = B.scanComments(src).map(([a, b]) => src.slice(a, b));
    assert.deepEqual(got, want, src);
  }
});
test('acorn as an oracle: the same comments, tokens and line breaks in every module (skipped without acorn)', (t) => {
  let acorn;
  try { acorn = require('/opt/node-tools/node_modules/acorn'); } catch (e) { try { acorn = require('acorn'); } catch (e2) { return t.skip('acorn not installed'); } }
  for (const m of ALL) {
    const src = fs.readFileSync(path.join(CORE, 'src', m.id + '.js'), 'utf8'), want = [];
    acorn.parse(src, { ecmaVersion: 'latest', onComment: (block, text, start, end) => want.push([start, end]) });
    assert.deepEqual(B.scanComments(src), want, m.id + ': comment ranges');
    const tokens = (code) => [...acorn.tokenizer(code, { ecmaVersion: 'latest' })].map((k) => k.type.label + ':' + (k.value === undefined ? '' : String(k.value)));
    assert.deepEqual(tokens(B.stripInline(src)), tokens(src), m.id + ': the inline form has the same tokens');
  }
});
test('stripInline: header and /*! kept, every other comment gone, no comment-only lines, still loads', () => {
  for (const m of ALL) {
    const src = fs.readFileSync(path.join(CORE, 'src', m.id + '.js'), 'utf8'), out = B.stripInline(src);
    const head = src.slice(0, src.indexOf('*/') + 2);
    assert.ok(out.startsWith(head), m.id + ': header kept byte for byte');
    const rest = B.scanComments(out).map(([a, b]) => out.slice(a, b));
    assert.deepEqual(rest.filter((c) => !c.startsWith('/*!')), [head], m.id + ': only the header is left');
    assert.ok(!/[ \t]+$/m.test(out), m.id + ': no trailing spaces');
    assert.doesNotThrow(() => new vm.Script(out), m.id);
    assert.equal(B.stripInline(out), out, m.id + ': idempotent');
  }
  assert.equal(B.stripInline('/* PZ.x: h */\nconst a = 1; // c\n/* gone */\n/*! kept */\nconst b = 2;\n'), '/* PZ.x: h */\nconst a = 1;\n/*! kept */\nconst b = 2;\n');
});
test('inline and full builds: identical export shape; sizes measured like check 58; gates and the pre-release ratchet', () => {
  const ids = B.MODULES.map((m) => m.id), results = ids.map((id) => B.checkModule(id, path.join(CORE, 'src', id + '.js')));
  const full = B.bundle(ids, results, 'dev'), inl = B.bundle(ids, results, 'dev', { inline: true });
  assert.match(inl.text, /^\/\*! == CORE pz-core [\w.-]+ inline sha256:[0-9a-f]{16} == /);
  assert.deepEqual(B.exportShape(inl.text), B.exportShape(full.text));
  assert.ok(B.exportShape(full.text).length > 300, 'the shape covers the API');
  const sz = B.blockSizes(inl.text);
  assert.equal(sz.total, Buffer.byteLength('\n' + inl.text), 'a leading newline, as in <script id="pz-core">\\n');
  assert.deepEqual(sz.modules.map((m) => m.id), ids);
  for (const m of sz.modules) assert.ok(m.bytes < B.GATE.moduleFail, m.id + ' under the module gate');
  assert.deepEqual([B.GATE.totalWarn, B.GATE.totalFail, B.GATE.moduleFail], [150 * 1024, 160 * 1024, 60 * 1024]);
  assert.equal(B.isPre('0.2.0-pre'), true);
  assert.equal(B.isPre('0.2.0'), false);
  assert.ok(sz.total <= B.GATE.preCeiling, 'never past the ratchet');
  assert.ok(B.GATE.preCeiling <= 160 * 1024, 'the ratchet only goes down (191 KiB, then 172 KiB after options A and C, then 160 KiB at 0.2.0)');
  assert.equal(B.isPre(B.VERSION), false, 'core 0.2.0 is a release: it meets the 160 KiB gate');
  assert.ok(!sz.modules.some((m) => m.id === 'story'), 'PZ.story is not in the core block');
});

test('the optional story block: own banner and hash, no coreVersion, same exports inline, its own gate, loads alone or after the core', () => {
  const r = B.checkModule(B.STORY.id, path.join(CORE, 'src', B.STORY.id + '.js'));
  assert.deepEqual(r.fails, []);
  const full = B.bundle([B.STORY.id], [r], 'dev', { story: true }), inl = B.bundle([B.STORY.id], [r], 'dev', { story: true, inline: true });
  const dated = B.bundle([B.STORY.id], [r], '2026-12-10', { story: true });
  assert.match(full.text, /^\/\*! == STORY pz-story [\w.-]+ sha256:[0-9a-f]{16} == Shared @puzzle story code\. Do not edit; to upgrade, replace this whole block\./);
  assert.match(inl.text, /^\/\*! == STORY pz-story [\w.-]+ inline sha256:[0-9a-f]{16} == /);
  assert.match(full.text, /carry it, after <script id="pz-core">/);
  assert.match(full.text, /\/\* == END STORY == \*\/\n$/);
  assert.ok(!full.text.includes('END CORE') && !full.body.includes('coreVersion ='), 'no core end mark and no coreVersion line');
  assert.equal(full.sha, dated.sha, 'the date does not change the hash');
  assert.equal(full.sha, require('node:crypto').createHash('sha256').update(full.body).digest('hex').slice(0, 16), 'the hash covers the body');
  assert.deepEqual(B.exportShape(inl.text), B.exportShape(full.text));
  const sz = B.blockSizes(inl.text);
  assert.deepEqual(sz.modules.map((m) => m.id), ['story']);
  assert.deepEqual([B.STORY_GATE.warn, B.STORY_GATE.fail], [20 * 1024, 24 * 1024]);
  assert.ok(sz.total <= B.STORY_GATE.fail, 'the story block is under its 24 KiB gate');
  // alone: PZ.story and nothing else; after the core: the core is unchanged and config.check hands the story over
  const quiet = { console: { log() {}, warn() {}, error() {} } };
  const alone = vm.createContext({ ...quiet });
  vm.runInContext(inl.text, alone);
  assert.equal(vm.runInContext('Object.keys(PZ).join()', alone), 'story');
  const ids = B.MODULES.map((m) => m.id), core = B.bundle(ids, ids.map((id) => ({ id, version: '9.9.9' })), 'dev', { inline: true });
  const both = vm.createContext({ ...quiet });
  vm.runInContext(core.text, both);
  const v = vm.runInContext('PZ.coreVersion', both);
  assert.equal(vm.runInContext('PZ.config.check({ story: { mode: "loud" } }, { story: {} }).story', both), undefined, 'core alone: the story is not checked');
  vm.runInContext(inl.text, both);
  vm.runInContext(inl.text, both); // pasted twice: the first copy wins
  assert.equal(vm.runInContext('PZ.coreVersion', both), v);
  assert.equal(vm.runInContext('Object.keys(PZ).filter((k) => k !== "coreVersion").join()', both), ids.concat('story').join());
  assert.match(vm.runInContext('PZ.config.check({ story: { mode: "loud" } }, { story: {} }).story.errors[0]', both), /^CONFIG\.story\.mode is "loud"\. Fix: use "full", "short" or "off"\.$/);
});

test('dist holds every block as the CLI wrote it: pz-core.* and each kit (pz-story.*, pz-words.*, ...), banners verified', () => {
  const sha = (t, re) => { const m = re.exec(t); return m && m[1]; };
  const body = (t, end) => t.slice(t.indexOf('\n', t.indexOf('*/')) + 1, t.lastIndexOf(end));
  const h = (s) => require('node:crypto').createHash('sha256').update(s).digest('hex').slice(0, 16);
  const blocks = [['pz-core', /== CORE pz-core [\w.-]+ inline sha256:([0-9a-f]{16}) ==/, '/* == END CORE == */']]
    .concat(B.KITS.map((k) => [k.name, new RegExp('== ' + k.mark + ' ' + k.name + ' [\\w.-]+ inline sha256:([0-9a-f]{16}) =='), '/* == END ' + k.mark + ' == */']));
  for (const [name, re, end] of blocks) {
    const f = path.join(CORE, 'dist', name + '.inline.js');
    if (!fs.existsSync(f)) continue; // a fresh checkout before the first build
    const t = fs.readFileSync(f, 'utf8');
    assert.equal(sha(t, re), h(body(t, end)), name + ': the banner hash is the body hash');
    const html = fs.readFileSync(path.join(CORE, 'dist', name + '.inline.html'), 'utf8');
    assert.ok(html.includes('<script id="' + name + '">\n' + t), name + '.inline.html holds the inline build in <script id="' + name + '">');
    assert.ok(fs.existsSync(path.join(CORE, 'dist', name + '.js')), name + '.js (full comments) is there too');
  }
});

test('the kits (words, sound, codes, canvas): each its own banner, hash, gate and end mark; loads alone; not in the core block', () => {
  assert.deepEqual(B.KITS.map((k) => k.id), ['story', 'words', 'sound', 'codes', 'canvas']);
  assert.deepEqual(B.KITS.map((k) => [k.gate.warn / 1024, k.gate.fail / 1024]), [[20, 24], [12, 16], [10, 12], [12, 14], [4, 5]]);
  const ids = B.MODULES.map((m) => m.id);
  for (const k of B.KITS) {
    assert.ok(!ids.includes(k.id), k.id + ' is not a core module');
    const r = B.checkModule(k.id, path.join(CORE, 'src', k.id + '.js'));
    assert.deepEqual(r.fails, [], k.id);
    const inl = B.bundle([k.id], [r], 'dev', { kit: k, inline: true });
    assert.match(inl.text, new RegExp('^/\\*! == ' + k.mark + ' ' + k.name + ' [\\w.-]+ inline sha256:[0-9a-f]{16} == Shared @puzzle ' + k.id + ' code\\.'));
    assert.ok(inl.text.endsWith('/* == END ' + k.mark + ' == */\n'), k.id + ' end mark');
    assert.ok(!inl.body.includes('coreVersion ='), k.id + ': no coreVersion line');
    assert.ok(B.blockSizes(inl.text).total <= k.gate.fail, k.id + ' is under its gate');
    const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
    vm.runInContext(inl.text, ctx);
    assert.equal(vm.runInContext('Object.keys(PZ).join()', ctx), k.id, k.id + ' loads alone, node-safe');
  }
});
