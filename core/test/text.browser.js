'use strict';
// The text-map bypass test (0.2.1, API.md §2.10). Run: node core/test/text.browser.js  (exit code 0 = pass)
// Loads core/demo/story.html (core, story, sound and codes, plus the words kit added here) with every section of the
// text map pseudo-localised: CONFIG.text.{config, save, input, feel, shell, story, words, codes} get each module's
// TEXT with every letter accented (a function becomes a {0} {1} template), and the demo's own words, level names,
// beats and cast get the same, so no English is left to show. Then it plays: the start card and Continue, the board's
// keys and readouts, Undo and Hint, How to play, Settings (with Transfer), Contents and Story so far, the solve and
// the result card with Copy result, the words kit's keys and clue bar, the empty state, the banner and the error box
// with Copy for Claude. Every rendered text node, accessible name and description, title, alt and placeholder, every
// live-region line and the copied text are read; a run of two or more ASCII letters left in any of them is English
// that bypassed the map, and fails the test with where it was. Allowed: roman numerals, share codes, URLs, and the
// error box's list and technical details (validation messages are for the owner and Claude, in English by design).
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const CORE = path.join(__dirname, '..');
const WORDS = fs.readFileSync(path.join(CORE, 'dist', 'pz-words.js'), 'utf8');
const URL = 'https://pz.test/';

// In the page, before the engine: the words kit, then the pseudo map. #fail also breaks CONFIG (rules.size 12).
const PSEUDO = `(function () {
  const M = { a: 'á', b: 'ƀ', c: 'ç', d: 'ď', e: 'é', f: 'ƒ', g: 'ğ', h: 'ĥ', i: 'í', j: 'ĵ', k: 'ķ', l: 'ĺ', m: 'ḿ', n: 'ñ', o: 'ó', p: 'ṕ', q: 'ʠ',
    r: 'ŕ', s: 'ś', t: 'ť', u: 'ú', v: 'ṽ', w: 'ŵ', x: 'ẋ', y: 'ý', z: 'ź' };
  const acc = (t) => t.replace(/[a-z]/gi, (ch) => { const l = M[ch.toLowerCase()]; return ch === ch.toLowerCase() ? l : l.toUpperCase(); });
  const ps = (s) => '⟦' + s.split(/(\\{[^}]*\\})/).map((p, i) => (i % 2 ? p : acc(p))).join('') + '⟧';
  const deep = (v) => typeof v === 'string' ? ps(v) : typeof v === 'function' ? '⟦' + acc('fn') + Array.from({ length: v.length }, (_, i) => ' {' + i + '}').join('') + '⟧'
    : Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v;
  window.__ps = ps;
  const T = CONFIG.text, own = {};
  for (const k of Object.keys(T)) own[k] = deep(T[k]);
  Object.assign(T, own, { config: deep(PZ.config.TEXT), save: deep(PZ.state.TEXT), input: deep(PZ.input.TEXT), feel: deep(PZ.feel.TEXT),
    shell: deep(PZ.shell.TEXT), story: deep(PZ.story.TEXT), words: deep(PZ.words.TEXT), codes: deep(PZ.codes.TEXT) });
  for (const l of CONFIG.levels) { l.name = ps(l.name); l.hook = ps(l.hook); l.short = ps(l.short); for (const b of l.beats) b.text = ps(b.text); }
  for (const c of CONFIG.story.cast) c.name = ps(c.name);
  if (location.hash === '#fail') CONFIG.rules.size = 12;
  if (location.hash === '#control') delete T.shell; // the control: core's own English shows
})();`;
const HTML = fs.readFileSync(path.join(CORE, 'demo', 'story.html'), 'utf8')
  .replace('<script id="engine">', () => '<script id="pz-words">' + WORDS + '</script>\n<script>' + PSEUDO + '</script>\n<script id="engine">');

// Reads everything a player could see or hear now; the live regions are logged from the start (init script).
const LOG = `window.__said = []; new MutationObserver((ms) => { for (const m of ms) { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
  const live = el && el.closest('[aria-live],[role=status],[role=alert],[data-pz-live]'); if (live && !live.matches('[data-pz-fail=overlay]') && live.textContent.trim()) __said.push(live.textContent.trim()); } })
  .observe(document, { subtree: true, childList: true, characterData: true });`;
function harvest() {
  const out = [], seen = new Set(), skip = (el) => el.closest('script,style,noscript,head,[data-pz-fail=overlay] li,[data-pz-fail=overlay] details');
  const shown = (el) => el.getClientRects().length > 0 || !!el.closest('dialog[open]');
  const add = (where, t) => { t = (t || '').trim(); if (t && !seen.has(where + t)) { seen.add(where + t); out.push([where, t]); } };
  const name = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '');
  const ref = new Set();
  for (const el of document.querySelectorAll('[aria-labelledby],[aria-describedby]'))
    for (const id of ((el.getAttribute('aria-labelledby') || '') + ' ' + (el.getAttribute('aria-describedby') || '')).split(/\s+/)) { const r = id && document.getElementById(id); if (r) ref.add(r); }
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) { const el = n.parentElement; if (el && !skip(el) && (shown(el) || [...ref].some((r) => r.contains(el)))) add(name(el), n.data); }
  for (const el of document.body.querySelectorAll('*')) {
    if (skip(el) || !(shown(el) || ref.has(el))) continue;
    for (const a of ['aria-label', 'aria-description', 'aria-roledescription', 'aria-valuetext', 'title', 'alt', 'placeholder']) if (el.hasAttribute(a)) add(name(el) + '[' + a + ']', el.getAttribute(a));
    if (el.matches('input:not([type=hidden],[type=radio],[type=checkbox]),textarea')) add(name(el) + '[value]', el.value);
  }
  for (const t of window.__said) add('live region', t);
  return out;
}
const ALLOW = [/@puzzle\b/g, /https?:\/\/\S+/g, /\b[A-Z0-9]{3}-[A-Z0-9]{3}\b/g, /\b[IVXLC]{1,6}\b/g, /\bpz\.[\w.-]+/g];
function english(items) {
  const bad = [];
  for (const [where, t] of items) {
    let s = t; for (const re of ALLOW) s = s.replace(re, ' ');
    const w = s.match(/[A-Za-z]{2,}/g);
    if (w) bad.push(where + ': ' + JSON.stringify(t.slice(0, 120)) + ' (' + w.slice(0, 4).join(', ') + ')');
  }
  return bad;
}

const results = [];
let browser;
async function check(name, fn) {
  const t = Date.now();
  try { await fn(); results.push(true); console.log(`ok - ${name} (${Date.now() - t} ms)`); }
  catch (e) { results.push(false); console.log(`not ok - ${name}\n  ${String(e && e.stack || e).split('\n').slice(0, 30).join('\n  ')}`); }
}
async function open(hash = '', viewport = { width: 390, height: 760 }) {
  const context = await browser.newContext({ viewport });
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: URL.slice(0, -1) });
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push('pageerror: ' + e.message));
  await page.addInitScript(LOG);
  await page.route(URL + '**', (r) => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML }));
  await page.goto(URL + hash);
  await page.waitForFunction(() => window.__qa && (window.__qa.ready || (window.__qa.errors || []).length), null, { timeout: 10000 });
  return page;
}
const all = [];
const take = async (page, what) => { for (const [w, t] of await page.evaluate(harvest)) all.push([what + ' > ' + w, t]); };
const ps = (page, s) => page.evaluate((x) => window.__ps(x), s);
const solve = (page) => page.evaluate(() => { // the demo's own engine reads the numbers off the board
  const cells = [...document.querySelectorAll('[data-pz-cell]')], n = Math.round(Math.sqrt(cells.length));
  const sol = Engine.logic(n, cells.map((el) => (el.textContent.trim() === '' ? null : +el.textContent)));
  return cells.map((el, i) => (el.classList.contains('is-filled') !== (sol[i] === 1) ? [el.dataset.r, el.dataset.c] : null)).filter(Boolean);
});

(async () => {
  browser = await chromium.launch();
  try {
    await check('the pseudo map reaches the page: the demo loads with no errors, and the board, band and footer show no English', async () => {
      const page = await open();
      const q = await page.evaluate(() => ({ ready: __qa.ready, errors: __qa.errors }));
      assert.deepEqual([q.ready, q.errors, page.errors], [true, [], []]);
      assert.match(await page.locator('[data-pz-action=undo]').getAttribute('aria-label') || await page.locator('[data-pz-action=undo]').textContent(), /⟦/, 'a toolbar name is pseudo');
      await take(page, 'start');
      await page.context().close();
    });

    await check('play, story, solve and the result card: every word on screen, in a name and in the live regions comes from the map', async () => {
      const page = await open();
      await take(page, 'start card');
      const go = page.locator('.pz-card .pz-acts button').first();
      if (await go.count()) await go.click();
      await page.click('[data-pz-cell][data-r="0"][data-c="0"]');
      for (const k of ['ArrowUp', 'r', 'c', 's', 'n', 'Shift+N', '?', 'Shift+Enter', 'Enter']) { await page.keyboard.press(k); await page.waitForTimeout(40); }
      await take(page, 'keys');
      for (const a of ['undo', 'redo', 'hint']) { const b = page.locator(`[data-pz-action=${a}]`); if (await b.count() && await b.isEnabled()) { await b.click(); await page.waitForTimeout(80); } }
      await take(page, 'tools');
      for (let round = 0; round < 4 && (await page.evaluate(() => __qa.state)) !== 'solved'; round++) { // a marked tile takes two taps
        const card = page.locator('.pz-card .pz-acts button').first(); if (await card.count()) await card.click();
        for (const [r, c] of await solve(page)) await page.click(`[data-pz-cell][data-r="${r}"][data-c="${c}"]`);
        await page.waitForTimeout(100);
      }
      await page.waitForSelector('dialog[data-pz-dialog=win][open]', { timeout: 8000 });
      await page.waitForTimeout(900);
      await take(page, 'result card');
      await page.click('[data-pz-action=copy]'); await page.waitForTimeout(150);
      await take(page, 'copied');
      all.push(['clipboard', await page.evaluate(() => navigator.clipboard.readText())]);
      assert.deepEqual(page.errors, []);
      await page.context().close();
    });

    await check('every Contents item (How to play, Settings with Transfer, Story so far, plates, new puzzle): from the map', async () => {
      const page = await open();
      const shut = async () => { for (let i = 0; i < 3 && await page.locator('dialog[open]').count(); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(120); } };
      await page.click('[data-pz-action=menu]'); await page.locator('dialog[open]').waitFor();
      await take(page, 'contents');
      const items = await page.locator('dialog[open] .pz-toc button:not([aria-disabled])').count();
      await shut();
      for (let i = 0; i < items; i++) { // each Contents item: How to play, Settings, Story so far, plates, new puzzle …
        await page.click('[data-pz-action=menu]'); await page.locator('dialog[open]').waitFor();
        const b = page.locator('dialog[open] .pz-toc button:not([aria-disabled])').nth(i), label = (await b.textContent()).trim();
        if (label.includes(await ps(page, 'Start fresh'))) { await shut(); continue; }
        await b.click(); await page.waitForTimeout(250);
        const tr = page.locator('dialog[open] button', { hasText: await ps(page, 'Transfer') }).first(); // Settings: open the Transfer row
        if (await tr.count()) { await tr.click(); await page.waitForTimeout(150); }
        await take(page, 'contents item ' + i);
        await shut();
      }
      assert.ok(items >= 4, items + ' Contents items');
      assert.deepEqual(page.errors, []);
      await page.context().close();
    });

    await check('the words kit, the empty state and the banner: from the map', async () => {
      const page = await open();
      await page.evaluate(() => {
        const box = document.createElement('div'); box.id = 'kit'; document.body.append(box);
        const kb = document.createElement('div'), bar = document.createElement('div'); box.append(bar, kb);
        PZ.words.keyboard(kb, { onKey() {}, onDelete() {} });
        const cb = PZ.words.cluebar(bar, { onPrev() {}, onNext() {}, onTurn() {}, live: true }); if (cb && cb.set) cb.set('1A', '⟦çĺúé⟧');
        PZ.config.empty(box.appendChild(document.createElement('div')));
        PZ.config.fail([new Error('after ready')]);
      });
      await page.waitForTimeout(400);
      await take(page, 'kit');
      await page.context().close();
    });

    await check('the error box (CONFIG cannot be read): heading, lead, buttons and Copy for Claude from the map', async () => {
      const page = await open('#fail');
      await page.locator('[data-pz-fail=overlay]').waitFor();
      await take(page, 'error box');
      await page.locator('[data-pz-fail=overlay] .pz-copy-claude').click(); await page.waitForTimeout(150);
      await take(page, 'error box copied');
      all.push(['Copy for Claude (first line)', (await page.evaluate(() => navigator.clipboard.readText())).split('\n')[0]]);
      await page.context().close();
    });

    await check('control: with text.shell left out, the same reading finds core\'s English (so the test can fail)', async () => {
      const page = await open('#control');
      const bad = english(await page.evaluate(harvest));
      assert.ok(bad.length >= 3, bad.join('\n'));
      await page.context().close();
    });

    await check('no English bypassed the text map (' + 'every item read above)', async () => {
      assert.ok(all.length > 60, 'read ' + all.length + ' items');
      const bad = english(all);
      assert.deepEqual(bad, [], bad.length + ' strings with English:\n' + bad.join('\n'));
    });
  } finally { await browser.close(); }
  const failed = results.filter((r) => !r).length;
  console.log(failed ? `\n${failed} of ${results.length} checks failed` : `\nall ${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
