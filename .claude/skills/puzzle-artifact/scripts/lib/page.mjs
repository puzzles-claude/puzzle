// Shared helpers for the puzzle-artifact scripts: read an @puzzle page and find its parts.
// Pure Node 22, no dependencies. Every function takes the page HTML as a string.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

export const KiB = 1024;
export const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

// The repo root is the folder that holds core/dist/pz-core.js. Look upward from a start folder.
export function findRepoRoot(...starts) {
  for (const s of [...starts, SKILL_DIR, process.cwd()]) {
    if (!s) continue;
    let d = path.resolve(s);
    for (;;) {
      if (fs.existsSync(path.join(d, 'core', 'dist', 'pz-core.js'))) return d;
      const up = path.dirname(d);
      if (up === d) break;
      d = up;
    }
  }
  return null;
}

// The core build to inline. Prefer the C10 inline build (comments stripped) once core/build.js writes it.
export function findCoreBuild(explicit, ...starts) {
  if (explicit) return { file: path.resolve(explicit), inline: /inline/.test(explicit) };
  const root = findRepoRoot(...starts);
  if (!root) return null;
  const inl = path.join(root, 'core', 'dist', 'pz-core.inline.js');
  if (fs.existsSync(inl)) return { file: inl, inline: true, root };
  return { file: path.join(root, 'core', 'dist', 'pz-core.js'), inline: false, root };
}

export const lineOf = (s, i) => (i < 0 ? 0 : s.slice(0, i).split('\n').length);
export const bytes = (s) => Buffer.byteLength(s, 'utf8');
export const gzipBytes = (s) => zlib.gzipSync(Buffer.from(s, 'utf8'), { level: 9 }).length;
export const kib = (n) => (n / KiB).toFixed(1) + ' KiB';

// <script id="x"> ... </script>: offsets of the content, or null.
export function scriptBlock(html, id) {
  const open = new RegExp('<script\\b[^>]*\\bid=["\']' + id + '["\'][^>]*>', 'i').exec(html);
  if (!open) return null;
  const start = open.index + open[0].length, end = html.indexOf('</script>', start);
  if (end < 0) return null;
  return { tagStart: open.index, start, end, tagEnd: end + '</script>'.length, content: html.slice(start, end), line: lineOf(html, open.index) };
}

export function allScripts(html) {
  const out = [], re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    const id = /\bid=["']([^"']+)["']/.exec(m[1]);
    const src = /\bsrc=["']([^"']+)["']/.exec(m[1]);
    out.push({ id: id ? id[1] : null, src: src ? src[1] : null, attrs: m[1], content: m[2], index: m.index, line: lineOf(html, m.index), end: m.index + m[0].length });
  }
  return out;
}

// Head metadata: title, claude:search meta, REMIX GUIDE comment, and what sits between them.
export function head(html) {
  const r = {};
  r.doctype = /^﻿?<!DOCTYPE html>/i.test(html);
  const t = /<title>([\s\S]*?)<\/title>/i.exec(html);
  r.title = t ? { text: t[1].trim(), index: t.index, end: t.index + t[0].length } : null;
  const m = /<meta\s+name=["']claude:search["']\s+content=(["'])([\s\S]*?)\1\s*\/?>/i.exec(html);
  r.search = m ? { text: decodeEntities(m[2]), index: m.index, end: m.index + m[0].length } : null;
  const g = /<!--([\s\S]*?)-->/g;
  let c;
  r.guide = null;
  while ((c = g.exec(html))) {
    if (/REMIX GUIDE/.test(c[1])) {
      const text = c[1].replace(/^\n/, '').replace(/\n$/, '');
      r.guide = { text, index: c.index, end: c.index + c[0].length, lines: text.split('\n').length, chars: Array.from(text).length };
      break;
    }
  }
  return r;
}

export function decodeEntities(s) {
  return s.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

// The pz-core block: banner, version, banner hash, recomputed hash, module sizes.
export function coreBlock(html) {
  const b = scriptBlock(html, 'pz-core');
  if (!b) return null;
  const js = b.content.replace(/^\n/, '');
  const ban = /== CORE pz-core (\S+) (?:(inline) )?sha256:([0-9a-f]+) ==/.exec(js);
  const endMark = js.lastIndexOf('/* == END CORE == */');
  const r = { ...b, js, version: ban && ban[1], inlineBuild: !!(ban && ban[2]), bannerSha: ban && ban[3], endMark, size: bytes(b.content) };
  if (ban && endMark > 0) {
    // body = text after the banner comment (first "*/" after the banner, plus its newline) up to the END CORE line
    const bannerEnd = js.indexOf('*/', ban.index);
    let body = js.slice(js.indexOf('\n', bannerEnd) + 1, endMark);
    r.body = body;
    const h = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, r.bannerSha.length);
    r.sha = h(body);
    if (r.sha !== r.bannerSha) { const un = body.replace(/<\\\/script/gi, '</script'); if (h(un) === r.bannerSha) r.sha = r.bannerSha; }
  }
  r.modules = [];
  const re = /\/\* ---- core\/src\/(\w+)\.js ---- \*\//g;
  const marks = [];
  let x;
  while ((x = re.exec(js))) marks.push({ id: x[1], at: x.index });
  for (let i = 0; i < marks.length; i++) r.modules.push({ id: marks[i].id, bytes: bytes(js.slice(marks[i].at, i + 1 < marks.length ? marks[i + 1].at : (endMark > 0 ? endMark : js.length))) });
  return r;
}

// The page with the core block's content removed (for "game part" size and for lints).
export function withoutCore(html) {
  const b = scriptBlock(html, 'pz-core');
  return b ? html.slice(0, b.start) + html.slice(b.end) : html;
}

// A small JS scanner: returns { code (comments and strings blanked, same length), strings[], comments[] }.
// Good enough for lints; template literals are kept whole (their ${} parts are not scanned).
export function scanJs(src) {
  const strings = [], comments = [];
  let code = '', i = 0, prev = '';
  const n = src.length, blank = (s) => s.replace(/[^\n]/g, ' ');
  const regexAllowed = () => /(^|[=(,:;!&|?{}\[+\-*%<>~^]|return|typeof|case)\s*$/.test(code.slice(-12));
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { const e = src.indexOf('\n', i); const j = e < 0 ? n : e; comments.push({ text: src.slice(i + 2, j), at: i }); code += blank(src.slice(i, j)); i = j; continue; }
    if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2); const j = e < 0 ? n : e + 2; comments.push({ text: src.slice(i + 2, j - 2), at: i }); code += blank(src.slice(i, j)); i = j; continue; }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < n && src[j] !== c) { if (src[j] === '\\') j++; if (c !== '`' && src[j] === '\n') break; j++; }
      strings.push({ text: src.slice(i + 1, j), at: i, quote: c });
      code += c + blank(src.slice(i + 1, j)) + (j < n ? c : '');
      i = j + 1; continue;
    }
    if (c === '/' && regexAllowed()) {
      let j = i + 1, cls = false;
      while (j < n && src[j] !== '\n') { if (src[j] === '\\') { j += 2; continue; } if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; else if (src[j] === '/' && !cls) break; j++; }
      if (src[j] === '/') { code += '/' + blank(src.slice(i + 1, j)) + '/'; i = j + 1; continue; }
    }
    code += c; prev = c; i++;
  }
  return { code, strings, comments };
}

// Visible text of the HTML outside <script>/<style>/comments.
export function visibleText(html) {
  return decodeEntities(html.replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

export function readPage(p) {
  let file = path.resolve(p), dir = null;
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) { dir = file; file = path.join(file, 'index.html'); }
  if (!fs.existsSync(file)) throw new Error('no such page: ' + file);
  return { file, dir, html: fs.readFileSync(file, 'utf8') };
}

// Output helpers shared by the checkers.
export function reporter() {
  const rows = [];
  const add = (status, ref, msg) => rows.push({ status, ref: String(ref || ''), msg });
  return {
    rows,
    pass: (ref, msg) => add('PASS', ref, msg), warn: (ref, msg) => add('WARN', ref, msg), fail: (ref, msg) => add('FAIL', ref, msg), info: (ref, msg) => add('INFO', ref, msg), review: (ref, msg) => add('REVIEW', ref, msg),
    count: (s) => rows.filter((r) => r.status === s).length,
    print(title, { json = false, extra = null } = {}) {
      if (json) { console.log(JSON.stringify({ title, rows, fails: this.count('FAIL'), warns: this.count('WARN'), reviews: this.count("REVIEW"), ...(extra || {}) })); return; }
      console.log(title);
      for (const r of rows) console.log(`[${r.status}]${' '.repeat(7 - r.status.length)}${r.ref ? '#' + r.ref.padEnd(6) : '       '} ${r.msg}`);
      const f = this.count('FAIL'), w = this.count('WARN'), rv = this.count('REVIEW');
      console.log(`\nVERDICT: ${f ? 'FAIL' : 'PASS'} (${f} fail, ${w} warn${rv ? ', ' + rv + ' to review by a person' : ''})`);
    },
  };
}
