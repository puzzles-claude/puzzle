// gap-4: measure pz-core raw / comment-stripped / gzip / brotli / minified, whole and per prototype subset. MIT.
// Usage: node measure.js [coreSrcDir] [outDir]
//   coreSrcDir defaults to core/src; outDir (built bundles for fatpage.js) defaults to $OUT or ./out.
// Writes results/sizes.json and prints Markdown tables. Node 22.
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const L = require('./lib.js'), S = require('./subset.js'), { GAMES } = require('./games.js');
const REPO = path.resolve(__dirname, '../../..');
const SRC = path.resolve(process.argv[2] || path.join(REPO, 'core/src'));
const OUT = path.resolve(process.argv[3] || process.env.OUT || path.join(__dirname, 'out'));
fs.mkdirSync(OUT, { recursive: true });

const read = (f) => fs.readFileSync(f, 'utf8');
const mods = {}; for (const m of L.ORDER) mods[m] = read(path.join(SRC, m + '.js'));
const join = (parts) => parts.join('\n');

// Load a bundle in a bare vm context (core is node-safe at load, API.md §1.2) and list its exports.
function load(code) {
  const ctx = vm.createContext({ console: { warn() {}, error() {}, log() {} } });
  vm.runInContext(code, ctx, { timeout: 5000 });
  const PZ = vm.runInContext('globalThis.PZ', ctx), api = {};
  for (const m of L.ORDER) if (PZ && PZ[m]) api[m] = Object.keys(PZ[m]).sort();
  return api;
}
const firstComment = (s) => { const m = s.match(/^\/\*[\s\S]*?\*\//); return m ? m[0] : ''; };

async function variants(code) { // every size we report for one piece of code
  const stripped = L.stripComments(code), min = await L.terserMin(code), minLines = await L.terserMin(code, { lines: true });
  return {
    raw: L.sizes(code), stripped: L.sizes(stripped), terser: L.sizes(min), terserLines: L.sizes(minLines), esbuild: L.bytes(L.esbuildMin(code)),
    tokens: { raw: L.tokens(code), stripped: L.tokens(stripped), terser: L.tokens(min) }, _min: min, _minLines: minLines, _stripped: stripped,
  };
}

(async () => {
  const res = { coreSrc: SRC, measured: new Date().toISOString(), modules: {}, bundles: {}, games: {}, kits: {} };
  const hashes = {};
  for (const m of L.ORDER) {
    const v = await variants(mods[m]); hashes[m] = L.sha(mods[m]).slice(0, 16);
    res.modules[m] = { sha256_16: hashes[m], header: L.bytes(firstComment(mods[m])), raw: v.raw, stripped: v.stripped, terser: v.terser, terserLines: v.terserLines, esbuild: v.esbuild, tokens: v.tokens };
  }
  // Whole core, as build.js would concatenate it (API.md §4: src/ in load order).
  const full = join(L.ORDER.map((m) => mods[m]));
  const fv = await variants(full);
  const fullApi = load(full), minApi = load(fv._min), minLinesApi = load(fv._minLines), stripApi = load(fv._stripped);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  res.bundles.full = { raw: fv.raw, stripped: fv.stripped, terser: fv.terser, terserLines: fv.terserLines, esbuild: fv.esbuild, tokens: fv.tokens,
    headers: L.ORDER.reduce((s, m) => s + res.modules[m].header, 0), sameApiAfterMinify: same(fullApi, minApi) && same(fullApi, minLinesApi) && same(fullApi, stripApi) };
  fs.writeFileSync(path.join(OUT, 'core.full.js'), full);
  fs.writeFileSync(path.join(OUT, 'core.stripped.js'), fv._stripped);
  fs.writeFileSync(path.join(OUT, 'core.min.js'), fv._min);
  fs.writeFileSync(path.join(OUT, 'core.minlines.js'), fv._minLines);
  // The recommended inline build: module headers kept, in-body comments removed.
  const hk = L.stripKeepHeaders(full);
  res.bundles.headersKept = { raw: L.sizes(hk), tokens: L.tokens(hk), sameApi: same(fullApi, load(hk)),
    perModule: Object.fromEntries(L.ORDER.map((m) => [m, L.bytes(L.stripKeepHeaders(mods[m]))])) };
  fs.writeFileSync(path.join(OUT, 'core.headers-kept.js'), hk);
  // Module headers only: the API index a remixer would still want next to a minified block.
  const apiIndex = L.ORDER.map((m) => firstComment(mods[m])).join('\n');
  fs.writeFileSync(path.join(OUT, 'core.api-index.txt'), apiIndex);
  res.bundles.apiIndex = { raw: L.sizes(apiIndex), tokens: L.tokens(apiIndex) };

  // Per-prototype subsets.
  const A = {}; for (const m of L.ORDER) A[m] = S.analyze(m, mods[m]);
  for (const [g, use] of Object.entries(GAMES)) {
    const { used, keep } = S.closure(A, use);
    const parts = L.ORDER.map((m) => S.emit(A[m], keep[m], used[m]));
    const code = join(parts), v = await variants(code);
    const api = load(code), missing = [];
    for (const m of L.ORDER) for (const n of used[m]) if (!(api[m] || []).includes(n)) missing.push(m + '.' + n);
    const added = {}, dropped = {};
    for (const m of L.ORDER) {
      added[m] = [...used[m]].filter((n) => n !== 'version' && !(use[m] || []).includes(n));
      dropped[m] = A[m].units.filter((u) => !keep[m].has(u.i)).map((u) => ({ names: u.names.join(','), bytes: u.range[1] - u.range[0] }));
    }
    const perModule = {}; L.ORDER.forEach((m, i) => (perModule[m] = { raw: L.bytes(parts[i]), keptOfAll: `${keep[m].size}/${A[m].units.length} units` }));
    res.games[g] = { asked: use, addedByCrossModuleCalls: added, perModule, droppedUnits: dropped, missingAfterLoad: missing,
      raw: v.raw, stripped: v.stripped, terser: v.terser, terserLines: v.terserLines, esbuild: v.esbuild, tokens: v.tokens };
    fs.writeFileSync(path.join(OUT, `core.${g}.js`), code);
    fs.writeFileSync(path.join(OUT, `core.${g}.min.js`), v._min);
  }

  // Game-side code the prototypes will also inline (estimates of the rest of the page).
  const kits = {
    'lantern-kit (gap-2)': 'research/synthesis/gap-2/lantern-kit.js',
    'crossing-layout (gap-1)': 'research/synthesis/gap-1/crossing-layout.js',
    'USE gift/pack code': 'research/product/use-cases-workplace-education-gifts.code.js',
    'remix-mini page (whole)': 'probes/remix-mini/index.html',
  };
  for (const [k, f] of Object.entries(kits)) {
    const s = read(path.join(REPO, f)), isJs = f.endsWith('.js');
    const st = isJs ? L.stripComments(s) : null, mn = isJs ? await L.terserMin(s) : null;
    res.kits[k] = { file: f, raw: L.sizes(s), stripped: st && L.sizes(st), terser: mn && L.sizes(mn), tokens: L.tokens(s) };
  }
  res.coreHashes = hashes;
  fs.writeFileSync(path.join(__dirname, 'results', 'sizes.json'), JSON.stringify(res, null, 1));

  // ---- print ----
  const K = L.kb, row = (name, o) => `| ${name} | ${o.raw.raw.toLocaleString('en')} | ${K(o.raw.raw)} | ${K(o.stripped.raw)} | ${K(o.raw.gzip)} | ${K(o.stripped.gzip)} | ${K(o.terser.raw)} | ${K(o.terser.gzip)} | ${K(o.terserLines.raw)} | ${K(o.esbuild)} |`;
  console.log(`core: ${SRC}\n`);
  console.log('| part | raw B | raw KiB | stripped KiB | gzip KiB | stripped gzip KiB | terser KiB | terser gzip KiB | terser per-line KiB | esbuild KiB |');
  console.log('|---|---|---|---|---|---|---|---|---|---|');
  for (const m of L.ORDER) console.log(row(m, res.modules[m]));
  console.log(row('**all seven**', res.bundles.full));
  for (const g of Object.keys(GAMES)) console.log(row(`subset ${g}`, res.games[g]));
  console.log(`\nheaders total ${res.bundles.full.headers} B; API index file ${res.bundles.apiIndex.raw.raw} B; same API after strip/minify: ${res.bundles.full.sameApiAfterMinify}`);
  for (const g of Object.keys(GAMES)) console.log(`${g}: missing after load ${JSON.stringify(res.games[g].missingAfterLoad)}; added by cross-module calls ${JSON.stringify(res.games[g].addedByCrossModuleCalls)}; kept ${JSON.stringify(res.games[g].perModule)}`);
  console.log('\nkits:'); for (const [k, o] of Object.entries(res.kits)) console.log(`${k}: raw ${o.raw.raw} gzip ${o.raw.gzip}${o.stripped ? ` stripped ${o.stripped.raw} terser ${o.terser.raw} terser-gzip ${o.terser.gzip}` : ''} tokens ${JSON.stringify(o.tokens)}`);
  console.log('\ntokens (chars/4 | legacy Claude | o200k):');
  const t = (o) => `${o.div4} | ${o.legacyClaude} | ${o.o200k} (chars ${o.chars})`;
  console.log('full raw', t(res.bundles.full.tokens.raw)); console.log('full stripped', t(res.bundles.full.tokens.stripped)); console.log('full terser', t(res.bundles.full.tokens.terser));
  console.log('api index', t(res.bundles.apiIndex.tokens));
  for (const g of Object.keys(GAMES)) console.log(g, 'raw', t(res.games[g].tokens.raw), '/ terser', t(res.games[g].tokens.terser));
})().catch((e) => { console.error(e); process.exit(1); });
