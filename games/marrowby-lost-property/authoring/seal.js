#!/usr/bin/env node
/* NOT SHIPPED. Seals authoring/endings.js into story.js.
 *   node authoring/seal.js           seal (idempotent: an ending that already opens to the same text keeps its seal)
 *   node authoring/seal.js --check   change nothing; exit 1 if a seal is missing, stale or does not open
 * The key is the solved board (Engine.solutionKey); the engine proves each shift first, so a shift that is not unique
 * is never sealed. Uses node's Web Crypto (crypto.subtle), the same API the page uses to open the seal. */
'use strict';
const fs = require('fs');
const path = require('path');
const { webcrypto } = require('crypto');
const Engine = require('../engine.js');
const ENDINGS = require('./endings.js');

const FILE = path.join(__dirname, '..', 'story.js');
const words = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;

async function main() {
  const checkOnly = process.argv.includes('--check');
  let src = fs.readFileSync(FILE, 'utf8');
  const CONFIG = require(FILE);
  const subtle = webcrypto.subtle, bytes = (n) => webcrypto.getRandomValues(new Uint8Array(n));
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
      const cards = payload.text.split(/\n\s*\n/), w = words(payload.text);
      const tag = ep.id + ' ' + b.id;
      if (w > 60 || cards.length > 2 || [...payload.log].length > 90) { console.log('TOO LONG ' + tag + ': ' + w + ' words, ' + cards.length + ' cards, log ' + [...payload.log].length + ' chars'); bad++; }
      let same = false;
      try { same = JSON.stringify(await Engine.open(b.sealed, key, subtle)) === JSON.stringify(payload); } catch (e) { same = false; }
      if (same) { console.log('ok       ' + tag + ' (' + w + ' words)'); continue; }
      if (checkOnly) { console.log('STALE    ' + tag + ': the seal is missing or does not match endings.js'); bad++; continue; }
      const sealed = await Engine.seal(payload, key, subtle, bytes);
      const re = new RegExp('(id: "' + b.id + '"[^}]*?sealed: ")([^"]*)(")');
      if (!re.test(src)) { console.log('NOT FOUND ' + tag + ' in story.js'); bad++; continue; }
      src = src.replace(re, (m, a, _old, c) => a + sealed + c);
      changed++;
      console.log('sealed   ' + tag + ' (' + w + ' words)');
    }
  }
  if (changed && !checkOnly) fs.writeFileSync(FILE, src);
  console.log(changed + ' sealed, ' + bad + ' problems');
  process.exit(bad ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
