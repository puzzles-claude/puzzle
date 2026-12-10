// gap-4 shared helpers: byte sizes, comment stripping, minifying, token estimates. MIT.
// Tools: acorn 8.18 + eslint-scope 9.1 (preinstalled under /opt/node-tools), and pinned terser 5.51.4,
// esbuild 0.25.12, @anthropic-ai/tokenizer 0.0.4, js-tiktoken 1.0.21 installed in a scratch folder:
//   npm i --prefix "$TOOLS" terser@5.51.4 esbuild@0.25.12 @anthropic-ai/tokenizer@0.0.4 js-tiktoken@1.0.21
// Set TOOLS to that folder (default: the gap-4 scratch folder used on 2026-12-10).
'use strict';
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib'), crypto = require('node:crypto');
const NODE_TOOLS = process.env.NODE_TOOLS || '/opt/node-tools/node_modules';
const TOOLS = process.env.TOOLS || '/tmp/claude-0/s/745098434361/scratchpad/gap4/tools';
const need = (name) => require(require.resolve(name, { paths: [TOOLS] }));
const acorn = require(path.join(NODE_TOOLS, 'acorn'));

const ORDER = ['config', 'rng', 'state', 'theme', 'input', 'feel', 'shell']; // API.md §2.2 load order
const bytes = (s) => Buffer.byteLength(s, 'utf8');
const gz = (s) => zlib.gzipSync(Buffer.from(s, 'utf8'), { level: 9 }).length;
const br = (s) => zlib.brotliCompressSync(Buffer.from(s, 'utf8'), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }).length;
const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const lines = (s) => s.split('\n').length - (s.endsWith('\n') ? 1 : 0);

// Remove every comment except /*! notices (acorn finds real comments only, never text inside strings or regexes),
// then drop lines left blank and trailing spaces. Code layout is otherwise untouched: this is "readable, no comments".
function stripComments(src) {
  const cs = [];
  acorn.parse(src, { ecmaVersion: 2022, sourceType: 'script', ranges: true, onComment: (block, text, start, end) => { if (!(block && text.startsWith('!'))) cs.push([start, end]); } });
  let out = '', at = 0;
  for (const [a, b] of cs) { out += src.slice(at, a); at = b; }
  out += src.slice(at);
  return out.split('\n').map((l) => l.replace(/\s+$/, '')).filter((l) => l.trim() !== '').join('\n') + '\n';
}

// The build to inline in pages: keep each module's header comment (its API list, ENGINE line, sources) and /*!
// notices, drop every other comment. Works on one module or on the concatenation (modules start "/* PZ.<id>:").
function stripKeepHeaders(code) {
  return code.split(/(?=^\/\* PZ\.)/m).map((p) => {
    const m = p.match(/^\/\*[\s\S]*?\*\//);
    return m ? m[0] + '\n' + stripComments(p.slice(m[0].length)) : stripComments(p);
  }).join('');
}

async function terserMin(src, { lines: perLine = false } = {}) {
  const { minify } = need('terser');
  const r = await minify(src, { ecma: 2020, compress: { passes: 2 }, mangle: true,
    format: { comments: /^!/, ...(perLine ? { semicolons: false, max_line_len: 160 } : {}) } });
  return r.code + '\n';
}
function esbuildMin(src) {
  const esb = need('esbuild');
  return esb.transformSync(src, { minify: true, target: 'es2020', legalComments: 'inline' }).code;
}

// Token estimates. No Claude tokenizer for current models runs offline. chars/4 is the brief's convention.
// The legacy @anthropic-ai/tokenizer (Claude 2 era) and OpenAI o200k are proxies for relative density only.
let legacy = null, o200k = null;
function tokens(s) {
  if (!legacy) { try { legacy = need('@anthropic-ai/tokenizer'); } catch (e) { legacy = false; } }
  if (o200k === null) { try { const { Tiktoken } = need('js-tiktoken/lite'); o200k = new Tiktoken(need('js-tiktoken/ranks/o200k_base')); } catch (e) { o200k = false; } }
  const chars = [...s].length;
  return { chars, div4: Math.round(chars / 4), legacyClaude: legacy ? legacy.countTokens(s) : null, o200k: o200k ? o200k.encode(s).length : null };
}

function sizes(s) { return { raw: bytes(s), lines: lines(s), gzip: gz(s), brotli: br(s) }; }
const kb = (n) => (n / 1024).toFixed(1);

module.exports = { ORDER, bytes, gz, br, sha, lines, stripComments, stripKeepHeaders, terserMin, esbuildMin, tokens, sizes, kb, acorn, NODE_TOOLS, TOOLS, need };
