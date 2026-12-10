/*! use-cases-workplace-education-gifts.code.js
 * Companion code for research/product/use-cases-workplace-education-gifts.md (@puzzle, 2026-12-10).
 * Two drop-in helpers for customizable templates:
 *   1. giftlink — pack a small puzzle (a personal crossword, a class word list) into a
 *      #name-safe hash route so a Free-plan or signed-out maker can send it as a link
 *      to the ORIGINAL public template, with no copy and no capability.
 *   2. wordpack — parse and check a pasted answer/clue list before any generator runs.
 * Self-test: node use-cases-workplace-education-gifts.code.js --test   (Node 18+)
 * Browser: paste into the page; both helpers are plain functions with no dependencies.
 */

const B32 = '0123456789abcdefghjkmnpqrstvwxyz';

function b32encode(bytes) {
  let out = '', buf = 0, bits = 0;
  for (const b of bytes) {
    buf = (buf << 8) | b; bits += 8;
    while (bits >= 5) { bits -= 5; out += B32[(buf >>> bits) & 31]; }
    buf &= (1 << bits) - 1; // keep only unconsumed bits (avoids overflow)
  }
  if (bits > 0) out += B32[(buf << (5 - bits)) & 31];
  return out;
}

function b32decode(str) {
  const out = []; let buf = 0, bits = 0;
  for (const ch of str) {
    const v = B32.indexOf(ch);
    if (v < 0) throw new Error('bad char');
    buf = (buf << 5) | v; bits += 5;
    if (bits >= 8) { bits -= 8; out.push((buf >>> bits) & 255); buf &= (1 << bits) - 1; }
  }
  return new Uint8Array(out);
}

// 20-bit FNV-1a fold -> 4 base32 chars; catches typos and truncation, not tampering.
function check4(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  h = (h ^ (h >>> 20)) & 0xfffff;
  let o = '';
  for (let i = 0; i < 4; i++) { o = B32[h & 31] + o; h >>>= 5; }
  return o;
}

async function pipeBytes(bytes, stream) {
  const res = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await res.arrayBuffer());
}

async function encodeGift(obj, { maxLen = 1800 } = {}) {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  let tag = 'g0', body = raw;
  if (typeof CompressionStream === 'function') {
    try { body = await pipeBytes(raw, new CompressionStream('deflate-raw')); tag = 'g1'; }
    catch { body = raw; tag = 'g0'; }
  }
  const data = tag + '-' + b32encode(body);
  const route = data + '-' + check4(data);
  if (route.length > maxLen) throw Object.assign(new Error('too_long'), { length: route.length });
  return route;
}

async function decodeGift(route) {
  const m = /^(g[01])-([0-9a-hjkmnp-tv-z]+)-([0-9a-hjkmnp-tv-z]{4})$/.exec(route || '');
  if (!m) return null;
  const data = m[1] + '-' + m[2];
  if (check4(data) !== m[3]) return null;          // typo or truncated link
  try {
    let bytes = b32decode(m[2]);
    if (m[1] === 'g1') {
      if (typeof DecompressionStream !== 'function') return null; // caller shows "open in a newer browser"
      bytes = await pipeBytes(bytes, new DecompressionStream('deflate-raw'));
    }
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch { return null; }                          // corrupt stream or text: treat as a bad link
}

// Decoded content is visitor-made: render it with textContent only, cap every string,
// run the blocklist over it, and label the page "made by a visitor, not by @puzzle".
function sanitizeGift(obj, { maxEntries = 30, maxText = 140 } = {}) {
  if (!obj || typeof obj !== 'object' || !Array.isArray(obj.e)) return null;
  // Verification fix (2026-12-10): also strip zero-width and bidi-override characters, which can
  // reorder text on screen or slip a word past the blocklist.
  const clip = s => String(s ?? '').replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩﻿]/g, ' ').slice(0, maxText);
  // Verification fix: bare domains such as "evil.com/x" are replaced too, not only http(s):// and www.
  const noLinks = s => s.replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[link removed]')
    .replace(/\b(?:[a-z0-9-]+\.)+(?:com|net|org|io|co|uk|us|me|ly|app|xyz|info|biz|gg|tv|link|click|site|online|shop|ru|cn|top)\b(?:\/\S*)?/gi, '[link removed]');
  return {
    v: 1, t: clip(obj.t).slice(0, 8), title: noLinks(clip(obj.title)), msg: noLinks(clip(obj.msg)),
    e: obj.e.slice(0, maxEntries).map(p => [clip(Array.isArray(p) ? p[0] : '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 15),
                                           noLinks(clip(Array.isArray(p) ? p[1] : ''))]).filter(p => p[0].length >= 2)
  };
}


function normAnswer(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '')   // strip accents: "Café" -> "CAFE"
          .toUpperCase().replace(/[^A-Z]/g, '');              // grid letters only
}

function parseLine(line) {
  const t = line.trim();
  if (!t || t.startsWith('#')) return null;
  // Verification fix: "SUN:a star" and "WORD -clue" (no space after the separator) used to be
  // misread as the answers "SUNA" and "WORD" + clue "-clue".
  let m = /^([^\t]+)\t+(.*)$/.exec(t) ||                   // TSV first: answers may contain spaces
          /^(.+?)(?:\s+[-–—]+\s*|\s*:\s*)(.*)$/.exec(t) || // "ICE CREAM - cold dessert", "SUN: a star", "SUN:a star"
          /^(\S+)\s+(.*)$/.exec(t) ||                      // "OCEAN a big body of water"
          /^(\S+)$/.exec(t);
  return { display: m[1].trim(), clue: (m[2] || '').trim() };
}

// Verification fix: the old check stripped spaces from the clue, so "ART" was "found" in
// "a sTARTing point" and "TEN" in "writTEN". Now the answer must be a whole clue word, a
// simple inflection of one ("cats", "painted"), or a run of clue words ("ice cream" -> ICECREAM).
function clueGivesAway(ans, clue) {
  const w = clue.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().split(/[^A-Z]+/).filter(Boolean);
  for (let i = 0; i < w.length; i++) {
    if (w[i] === ans || (w[i].startsWith(ans) && /^(S|ES|D|ED|ING|ER|ERS|LY)$/.test(w[i].slice(ans.length)))) return true;
    let s = w[i];
    for (let j = i + 1; j < w.length && s.length < ans.length; j++) { s += w[j]; if (s === ans) return true; }
  }
  return false;
}

const reverseStr = s => [...s].reverse().join('');

function checkWordPack(text, opts = {}) {
  const o = Object.assign({ minLen: 3, maxLen: 15, minCount: 5, maxCount: 40,
                            maxClue: 120, needClues: true, blocklist: [] }, opts);
  const errors = [], warnings = [], entries = [], seen = new Map();
  const block = new Set(o.blocklist.map(normAnswer));
  text.split(/\r?\n/).forEach((line, i) => {
    const p = parseLine(line); if (!p) return;
    const n = i + 1, ans = normAnswer(p.display);
    if (!ans) { errors.push(`line ${n}: no letters in "${p.display}"`); return; }
    if (ans.length < o.minLen) errors.push(`line ${n}: "${p.display}" is shorter than ${o.minLen} letters`);
    if (ans.length > o.maxLen) errors.push(`line ${n}: "${p.display}" is longer than ${o.maxLen} letters (grid width)`);
    if (seen.has(ans)) { errors.push(`line ${n}: "${p.display}" repeats line ${seen.get(ans)}`); return; }
    if (block.has(ans)) errors.push(`line ${n}: "${p.display}" is on the blocklist`);
    if (o.needClues && !p.clue) errors.push(`line ${n}: "${p.display}" has no clue`);
    if (p.clue.length > o.maxClue) warnings.push(`line ${n}: clue is ${p.clue.length} characters; long clues wrap badly on 360 px phones`);
    if (p.clue && ans.length >= 3 && clueGivesAway(ans, p.clue))
      warnings.push(`line ${n}: the clue for "${p.display}" contains the answer`);
    if (/[0-9]/.test(p.display)) warnings.push(`line ${n}: digits in "${p.display}" were dropped from the grid answer`);
    seen.set(ans, n);
    entries.push({ answer: ans, display: p.display, clue: p.clue, line: n });
  });
  // Word-search ambiguity: a short answer hidden inside a longer one can be "found" twice.
  for (const a of entries) for (const b of entries) {
    if (a === b || b.answer.length < a.answer.length) continue;
    const r = reverseStr(a.answer);
    if (b.answer.length > a.answer.length && b.answer.includes(a.answer))
      warnings.push(`"${a.display}" is inside "${b.display}"; in a word search it may be found in the wrong place`);
    // Verification fix: with backwards words allowed, "RAT" hides in "TAR" and "PAN" in "SNAP".
    else if (r !== a.answer && b.answer.includes(r) && (b.answer.length > a.answer.length || a.line < b.line))
      warnings.push(`"${a.display}" appears backwards in "${b.display}"; if backwards words are on, a word search may show it twice`);
  }
  if (entries.length < o.minCount) errors.push(`only ${entries.length} entries; need at least ${o.minCount}`);
  if (entries.length > o.maxCount) errors.push(`${entries.length} entries; the limit is ${o.maxCount}`);
  return { entries, errors, warnings };
}


if (typeof module === 'object') module.exports = { encodeGift, decodeGift, sanitizeGift, b32encode, b32decode, check4, checkWordPack, normAnswer, parseLine };

if (typeof process === 'object' && process.argv && process.argv.includes('--test')) {
  const assert = require('assert');
  (async () => {
    for (let n = 0; n < 200; n++) {
      const a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = (Math.random() * 256) | 0;
      assert.deepStrictEqual(Array.from(b32decode(b32encode(a))), Array.from(a));
    }
    const gift = { v: 1, t: 'xw', title: 'Ana & Joe — 12 June 2027', msg: 'Thank you for celebrating with us!', e: [
      ['PORTO', 'City of the first date, by the river'], ['TANDEM', 'Bike that ended in a hedge'],
      ['LEMONTART', "Joe's grandmother's famous dessert"], ['CANOE', 'Proposal happened in one'],
      ['PIERRE', 'Name of the very loud cat'], ['HARBOUR', 'Where the reception is tonight'] ] };
    const route = await encodeGift(gift);
    assert.ok(/^[a-z0-9-]+$/.test(route));
    assert.deepStrictEqual(await decodeGift(route), gift);
    const bad = route.slice(0, 10) + (route[10] === 'a' ? 'b' : 'a') + route.slice(11);
    assert.strictEqual(await decodeGift(bad), null);
    assert.strictEqual(await decodeGift('settings'), null);
    const evil = await encodeGift({ t: 'xw', title: 'Visit https://evil.example now', msg: 'x'.repeat(500), e: [['ok<b>', 'see www.evil.example'], ['a', 'too short'], 'junk'] });
    const clean = sanitizeGift(await decodeGift(evil));
    assert.strictEqual(clean.title, 'Visit [link removed] now');
    assert.strictEqual(clean.msg.length, 140);
    assert.deepStrictEqual(clean.e, [['OKB', 'see [link removed]']]);
    assert.strictEqual(sanitizeGift({ e: 'nope' }), null);
    console.log('giftlink ok, route length', route.length);

    assert.strictEqual(normAnswer('Café au lait'), 'CAFEAULAIT');
    assert.deepStrictEqual(parseLine('ICE CREAM - cold dessert'), { display: 'ICE CREAM', clue: 'cold dessert' });
    assert.deepStrictEqual(parseLine('Photosynthesis: how plants make food'), { display: 'Photosynthesis', clue: 'how plants make food' });
    const r = checkWordPack(['OCEAN\ta big body of water', 'SEA - smaller than an ocean', 'SEASHELL - found on the beach',
      'cat a small pet cat', 'OCEAN - again', 'QI', 'TIDE - pulled by the moon'].join('\n'));
    assert.ok(r.errors.some(e => /repeats line 1/.test(e)));
    assert.ok(r.errors.some(e => /"QI" has no clue/.test(e)));
    assert.ok(r.warnings.some(w => /"SEA" is inside "SEASHELL"/.test(w)));
    assert.ok(r.warnings.some(w => /contains the answer/.test(w)));
    // Verification regression tests (2026-12-10)
    assert.deepStrictEqual(parseLine('SUN:a star'), { display: 'SUN', clue: 'a star' });
    assert.deepStrictEqual(parseLine('WORD -a clue'), { display: 'WORD', clue: 'a clue' });
    assert.deepStrictEqual(parseLine('T-REX - big dinosaur'), { display: 'T-REX', clue: 'big dinosaur' });
    const fp = checkWordPack(['ART - a starting point', 'TEN - a number written as 10', 'RAT - rodent',
      'TAR - black road surface', 'CAT - two cats are better', 'ICECREAM - ice cream, a cold dessert', 'PAN - you fry in it',
      'SNAP - quick photo'].join('\n'));
    assert.ok(!fp.warnings.some(w => /"ART" contains|"TEN" contains/.test(w)), 'no substring false positives');
    assert.ok(fp.warnings.some(w => /"CAT" contains/.test(w)) && fp.warnings.some(w => /"ICECREAM" contains/.test(w)));
    assert.strictEqual(fp.warnings.filter(w => /"RAT" appears backwards in "TAR"/.test(w)).length, 1);
    assert.ok(fp.warnings.some(w => /"PAN" appears backwards in "SNAP"/.test(w)));
    const s2 = sanitizeGift({ title: 'go to evil.com/win now', msg: 'a‮b​c', e: [['OK', 'fine']] });
    assert.strictEqual(s2.title, 'go to [link removed] now');
    assert.strictEqual(s2.msg, 'a b c');
    console.log('wordpack ok');
  })().catch(e => { console.error(e); process.exit(1); });
}
