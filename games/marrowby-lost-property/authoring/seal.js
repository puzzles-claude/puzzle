#!/usr/bin/env node
/* NOT SHIPPED. Seals authoring/endings.js into story.js with core's PZ.story.seal (the pz-story block).
 *   node authoring/seal.js           seal (idempotent: an ending that already opens to the same text keeps its seal)
 *   node authoring/seal.js --check   change nothing; exit 1 if a seal is missing, stale or does not open
 * The key is the solved board (Engine.solutionKey); the engine proves each shift first, so a shift that is not unique
 * is never sealed. Uses node's Web Crypto (crypto.subtle), the same API the page uses to open the seal with
 * PZ.story.open. Any change to a shift's sets labels or its solution changes the key: seal again, then --check. */
'use strict';
const fs = require('fs');
const path = require('path');
const { webcrypto } = require('crypto');
const CORE = path.join(__dirname, '..', '..', '..', 'core', 'dist');
require(path.join(CORE, 'pz-core.js'));
require(path.join(CORE, 'pz-story.js'));
const PZ = globalThis.PZ;
const Engine = require('../engine.js');
const ENDINGS = require('./endings.js');

const FILE = path.join(__dirname, '..', 'story.js');
const words = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;
const chars = (s) => [...String(s)].length;

// The shape of one payload: text (<= 60 words, <= 2 cards), log (<= 90), optional sign ({player: true, log <= 90} or
// {name} from story.cast, written exactly as in the cast). Returns the problems, [] when it is fine.
function problems(payload, cast) {
  const out = [], cards = String(payload.text).split(/\n\s*\n/), w = words(payload.text), s = payload.sign;
  if (w > 60 || cards.length > 2) out.push(w + ' words on ' + cards.length + ' cards (at most 60 on 2)');
  if (typeof payload.log !== 'string' || chars(payload.log) > 90) out.push('log of ' + chars(payload.log || '') + ' characters (at most 90)');
  for (const k of Object.keys(payload)) if (!['text', 'log', 'sign'].includes(k)) out.push('unknown key ' + k);
  if (s !== undefined) {
    if (!s || typeof s !== 'object') out.push('sign must be { player: true, log } or { name }');
    else if (s.player === true) { if (typeof s.log !== 'string' || !s.log || chars(s.log) > 90) out.push('sign.log of ' + chars(s.log || '') + ' characters (1 to 90)'); }
    else if (!cast.includes(s.name)) out.push('sign.name ' + JSON.stringify(s.name) + ' is not a story.cast name, written exactly as in the cast');
    for (const k of Object.keys(s || {})) if (!['player', 'log', 'name'].includes(k)) out.push('unknown key sign.' + k);
  }
  return out;
}

async function main() {
  const checkOnly = process.argv.includes('--check');
  let src = fs.readFileSync(FILE, 'utf8');
  const CONFIG = require(FILE);
  const cast = CONFIG.story.cast.map((c) => c.name);
  const o = { subtle: webcrypto.subtle, bytes: (n) => webcrypto.getRandomValues(new Uint8Array(n)) };
  let changed = 0, bad = 0;
  for (const ep of CONFIG.episodes) {
    const want = ENDINGS[ep.id] || {};
    const sealedBeats = (ep.beats || []).filter((b) => b.sealed !== undefined);
    for (const b of sealedBeats) if (!want[b.id]) { console.log('MISSING  ' + ep.id + ' ' + b.id + ': no plain text in endings.js'); bad++; }
    if (!sealedBeats.length) continue;
    const r = Engine.load(ep, [1, 4]);
    if (!r.ok) { console.log('UNPROVED ' + ep.id + ': ' + r.message); bad++; continue; }
    const key = Engine.solutionKey(r.puz, r.puz.solution);
    for (const b of sealedBeats) {
      const payload = want[b.id];
      if (!payload) continue;
      const tag = ep.id + ' ' + b.id, w = words(payload.text), p = problems(payload, cast);
      if (p.length) { console.log('BAD      ' + tag + ': ' + p.join('; ')); bad++; }
      let same = false;
      try { same = JSON.stringify(await PZ.story.open(b.sealed, key, o)) === JSON.stringify(payload); } catch (e) { same = false; }
      if (same) { console.log('ok       ' + tag + ' (' + w + ' words' + (payload.sign ? ', signed' : '') + ')'); continue; }
      if (checkOnly) { console.log('STALE    ' + tag + ': the seal is missing or does not match endings.js'); bad++; continue; }
      const sealed = await PZ.story.seal(payload, key, o);
      const re = new RegExp('(id: "' + b.id + '"[^}]*?sealed: ")([^"]*)(")');
      if (!re.test(src)) { console.log('NOT FOUND ' + tag + ' in story.js'); bad++; continue; }
      src = src.replace(re, (m, a, _old, c) => a + sealed + c);
      changed++;
      console.log('sealed   ' + tag + ' (' + w + ' words' + (payload.sign ? ', signed' : '') + ')');
    }
  }
  if (changed && !checkOnly) fs.writeFileSync(FILE, src);
  console.log(changed + ' sealed, ' + bad + ' problems');
  process.exit(bad ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
