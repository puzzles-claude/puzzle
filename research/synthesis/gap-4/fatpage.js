// gap-4: build "fat" copies of probes/remix-mini/index.html with pz-core inlined after CONFIG between a versioned
// banner, plus CONFIG fault fixtures, and check that the strings a remixer would use as edit_version anchors stay
// unique (edit_version refuses an old_text that does not occur exactly once). MIT.
// Usage: node fatpage.js <outDir from measure.js>   (writes <outDir>/pages/<variant>/index.html, results/anchors.json)
'use strict';
const fs = require('node:fs'), path = require('node:path');
const L = require('./lib.js');
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.resolve(process.argv[2] || process.env.OUT || path.join(__dirname, 'out'));
const BASE = fs.readFileSync(path.join(REPO, 'probes/remix-mini/index.html'), 'utf8');
const read = (f) => fs.readFileSync(path.join(OUT, f), 'utf8');
const VERSION = '0.1.0';

// One banner pair per core block. The opening line tells a remixer's Claude what to skip; the closing line is a
// unique end anchor. Both carry the version and a hash of the block body, so a critic can spot an edited core.
function block(body, label) {
  const h = L.sha(body).slice(0, 12), kib = L.kb(L.bytes(body));
  const open = `/* == CORE pz-core ${VERSION} (${label}) sha256:${h} · ${kib} KiB · shared @puzzle code. A remix never edits or needs to read this block: everything a remix changes is above it (REMIX GUIDE, CONFIG) or below it (ENGINE). To upgrade, replace everything from this line to END CORE with a newer build. == */`;
  const close = `/* == END CORE pz-core ${VERSION} sha256:${h} == */`;
  for (const bad of ['</script', '<!--']) if (body.toLowerCase().includes(bad)) throw new Error(`core contains ${bad}; it would break the inline <script>`);
  return `<script id="pz-core">\n${open}\n${body.replace(/\n$/, '')}\n${close}\n</script>\n`;
}
const cfgEnd = BASE.indexOf('</script>\n', BASE.indexOf('var CONFIG')) + '</script>\n'.length;
const fat = (html, b) => html.slice(0, cfgEnd) + b + html.slice(cfgEnd);

// Strip in-body comments but keep each module's header comment (its API list) and /*! notices.
function stripKeepHeaders(code) {
  const parts = code.split(/(?=^\/\* PZ\.)/m); // each module starts with its header comment "/* PZ.<id>: ..."
  return parts.map((p) => { const m = p.match(/^\/\*[\s\S]*?\*\//); return m ? m[0] + '\n' + L.stripComments(p.slice(m[0].length)) : L.stripComments(p); }).join('');
}

const core = { full: read('core.full.js'), min: read('core.min.js'), lb: read('core.lantern-beds.js'), index: read('core.api-index.txt') };
core.headersKept = stripKeepHeaders(core.full);
fs.writeFileSync(path.join(OUT, 'core.headers-kept.js'), core.headersKept);
const variants = {
  base: BASE,
  'fat-full': fat(BASE, block(core.full, 'readable')),
  'fat-headers-kept': fat(BASE, block(core.headersKept, 'readable, in-body comments removed')),
  'fat-min': fat(BASE, block(core.index.replace(/^/, '/* API INDEX (module headers, unminified) */\n') + '\n' + core.min, 'minified, API index above')),
  'fat-lantern-subset': fat(BASE, block(core.lb, 'readable, lantern-beds subset')),
};
// Fault fixtures (REMIX F5): a missing comma in CONFIG, and three field errors.
const comma = (h) => h.replace('    sub: "Drag across the letters, or tap the first and the last letter of a word.",', '    sub: "Drag across the letters, or tap the first and the last letter of a word."');
const field = (h) => h.replace('size: 9,', 'size: 15,').replace('accent: "#a8431c"', 'accent: "orange"').replace('{ id: "kitchen"', '{ id: "garden"');
variants['base-comma'] = comma(variants.base); variants['fat-full-comma'] = comma(variants['fat-full']);
variants['base-field'] = field(variants.base); variants['fat-full-field'] = field(variants['fat-full']);
for (const [k, v] of Object.entries(variants)) if (/-(comma|field)$/.test(k) && v === variants[k.replace(/-(comma|field)$/, '')]) throw new Error('fixture did not apply: ' + k);

const res = { measured: new Date().toISOString(), pages: {}, anchors: {} };
for (const [k, html] of Object.entries(variants)) {
  const dir = path.join(OUT, 'pages', k); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  const coreStart = html.indexOf('<script id="pz-core">'), coreEnd = coreStart < 0 ? -1 : html.indexOf('</script>', coreStart) + 9;
  const coreLen = coreStart < 0 ? 0 : coreEnd - coreStart, coreLine0 = coreStart < 0 ? null : html.slice(0, coreStart).split('\n').length;
  res.pages[k] = { ...L.sizes(html), tokens: L.tokens(html), coreBlockBytes: coreLen, coreShare: +(coreLen / L.bytes(html)).toFixed(3),
    coreStartsAtLine: coreLine0, coreLines: coreStart < 0 ? 0 : html.slice(coreStart, coreEnd).split('\n').length - 1, gameBytes: L.bytes(html) - coreLen };
}

// ---- anchor uniqueness ----
const count = (hay, needle) => { let n = 0, i = 0; while ((i = hay.indexOf(needle, i)) >= 0) { n++; i += 1; } return n; };
const guide = BASE.slice(BASE.indexOf('REMIX GUIDE'), BASE.indexOf('-->'));
const cfg = BASE.slice(BASE.indexOf('/* == CONFIG =='), BASE.indexOf('</script>', BASE.indexOf('var CONFIG')));
const eng = BASE.slice(BASE.indexOf('/* == ENGINE =='), BASE.lastIndexOf('</script>'));
const A = new Map(); const add = (kind, s) => { if (s && s.length >= 3 && !A.has(s)) A.set(s, kind); };
guide.split('\n').map((l) => l.trim()).filter((l) => l.length >= 8).forEach((l) => add('guide line', l));
cfg.split('\n').map((l) => l.trim()).filter((l) => l.length >= 4).forEach((l) => add('CONFIG line', l));
for (const m of cfg.matchAll(/^\s*([A-Za-z]+):\s*("[^"]*"|[^,\n]+)/gm)) { add('CONFIG key:', m[1] + ':'); add('CONFIG key: value', `${m[1]}: ${m[2].trim()}`); }
for (const m of cfg.matchAll(/"([^"\n]{3,})"/g)) add('CONFIG string value', `"${m[1]}"`);
for (const m of cfg.matchAll(/\b([a-z]+):\s*\{/g)) add('CONFIG key:', m[1] + ':');
['<title>Word hunt</title>', '<meta name="claude:search"', BASE.match(/<meta name="claude:search" content="[^"]*">/)[0], 'var CONFIG = {', '/*PUZZLES*/', '/*END PUZZLES*/',
  '== CONFIG ==', '== ENGINE ==', 'pz.wordhunt.v1', 'window.__qa', 'SCHEMA.rules', 'SCHEMA.text', 'REMIX GUIDE', 'Before you finish:', 'text.title', 'CONFIG.text', 'CONFIG.rules']
  .forEach((s) => add('marker', s));
eng.split('\n').map((l) => l.trim()).filter((l) => l.length >= 12).forEach((l) => add('ENGINE line', l));

const uniqueInBase = [...A.keys()].filter((s) => count(BASE, s) === 1);
for (const k of ['fat-full', 'fat-headers-kept', 'fat-min', 'fat-lantern-subset']) {
  const html = variants[k], broken = [];
  for (const s of uniqueInBase) { const n = count(html, s); if (n !== 1) broken.push({ kind: A.get(s), anchor: s.length > 90 ? s.slice(0, 87) + '...' : s, count: n }); }
  const byKind = {}; for (const s of uniqueInBase) { const kd = A.get(s); byKind[kd] = byKind[kd] || { unique: 0, broken: 0 }; byKind[kd].unique++; }
  broken.forEach((b) => byKind[b.kind].broken++);
  const bannerOk = ['== CORE pz-core', '== END CORE'].map((s) => count(html, s));
  res.anchors[k] = { uniqueInBase: uniqueInBase.length, broken: broken.length, byKind, bannerCounts: bannerOk, list: broken };
}
res.anchors.candidates = A.size; res.anchors.uniqueInBase = uniqueInBase.length;
fs.writeFileSync(path.join(__dirname, 'results', 'anchors.json'), JSON.stringify(res, null, 1));

console.log('| page | raw B | KiB | lines | gzip KiB | core block B | core share | core starts at line | game part B | chars/4 | legacy Claude | o200k |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const [k, p] of Object.entries(res.pages)) console.log(`| ${k} | ${p.raw.toLocaleString('en')} | ${L.kb(p.raw)} | ${p.lines} | ${L.kb(p.gzip)} | ${p.coreBlockBytes.toLocaleString('en')} | ${p.coreShare} | ${p.coreStartsAtLine ?? '-'} | ${p.gameBytes.toLocaleString('en')} | ${p.tokens.div4} | ${p.tokens.legacyClaude} | ${p.tokens.o200k} |`);
console.log(`\nanchor candidates ${A.size}, unique in base ${uniqueInBase.length}`);
for (const k of ['fat-full', 'fat-headers-kept', 'fat-min', 'fat-lantern-subset']) {
  const a = res.anchors[k];
  console.log(`\n${k}: ${a.broken} of ${a.uniqueInBase} base-unique anchors no longer unique; banners ${a.bannerCounts}; by kind ${JSON.stringify(a.byKind)}`);
  a.list.slice(0, 40).forEach((b) => console.log(`  [${b.kind}] x${b.count}  ${b.anchor}`));
}
