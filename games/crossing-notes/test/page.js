'use strict';
// Page tests in headless Chromium (Playwright, preinstalled; never installs anything): the Help row, the "Stuck?" offers,
// the card's Help value and share line, the bulb's own sentence, the word wash after Start again.
// Loads page/index.html, served at https://cn.test/ with web fonts blocked and a fake clock (2026-12-11, week 1).
// Prints one "ok"/"FAIL" line per check, then one JSON line. Run: timeout 300 node games/crossing-notes/test/page.js
const fs = require('node:fs');
const path = require('node:path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const PAGE = fs.readFileSync(process.env.CN_PAGE || path.join(__dirname, '../page/index.html'), 'utf8'); // CN_PAGE: test another build
const T0 = new Date('2026-12-11T10:00:00');
const res = [];
const ok = (name, cond, note) => { res.push({ name, ok: !!cond, note: note || '' }); console.log((cond ? 'ok   ' : 'FAIL ') + name + (note ? '  [' + note + ']' : '')); };

async function load(b, { lane, html = PAGE } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
  await ctx.route('https://cn.test/**', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }));
  if (lane) await ctx.addInitScript((l) => { if (!localStorage.getItem('pz.crossing-notes.prefs')) localStorage.setItem('pz.crossing-notes.prefs', JSON.stringify({ v: 1, values: { lane: l } })); }, lane);
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  await p.clock.install({ time: T0 });
  await p.goto('https://cn.test/index.html');
  await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 15000 });
  await p.waitForTimeout(300);
  return { ctx, p };
}
const st = (p) => p.evaluate(() => document.querySelector('.pz-cap').innerText.trim());
const left = (p) => p.evaluate(() => __qa.answer().length);
const bulbHidden = (p) => p.evaluate(() => document.querySelector('[data-pz-action=hint]').hidden);
const ui = (p, k) => p.evaluate((k) => CONFIG.text.ui[k], k);
const type = async (p, a) => { await p.click(a.sel); await p.keyboard.press(a.key); };
async function menu(p, label) {
  await p.click('[data-pz-action=menu]'); await p.waitForTimeout(250);
  await p.locator('dialog[open] button', { hasText: label }).first().click(); await p.waitForTimeout(350);
}
const helpRow = (p) => p.locator('dialog[open] fieldset', { has: p.locator('legend', { hasText: 'Help' }) });
async function lane(p, label) {
  await menu(p, 'Settings');
  await helpRow(p).locator('label', { hasText: label }).click(); await p.waitForTimeout(250);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
}
async function clean(p, name) {
  const e = await p.evaluate(() => __qa.errors.concat(__qa.warnings));
  ok(name + ': no page errors, __qa.errors and __qa.warnings empty', !p.errs.length && !e.length, p.errs.concat(e).join(' | '));
}

(async () => {
  const b = await chromium.launch();

  // ---- the Help row: a change applies at once to an untouched grid, and waits once a square is filled
  {
    const { ctx, p } = await load(b);
    await lane(p, 'Gentle');
    ok('Help row: Gentle on the untouched poster gives each word its first letter at once', (await left(p)) === 24 && !(await bulbHidden(p)), (await left(p)) + ' of 33 left');
    await p.click('[role=gridcell]:not(.cn-x)'); await p.waitForTimeout(200);
    await lane(p, 'No hints');
    ok('Help row: No hints in play with no moves applies at once (bulb hidden, letters back)', (await bulbHidden(p)) && (await left(p)) === 33 && await p.evaluate(() => document.querySelector('.cn-play') !== null));
    await lane(p, 'Standard');
    ok('Help row: Standard brings the bulb back', !(await bulbHidden(p)) && (await left(p)) === 33);
    await lane(p, 'Gentle');
    await p.reload(); await p.waitForFunction(() => document.documentElement.dataset.ready); await p.waitForTimeout(300);
    ok('Help row: after a reload the untouched grid keeps Gentle', (await left(p)) === 24);
    await lane(p, 'Standard');
    const a = await p.evaluate(() => __qa.answer());
    await type(p, a[0]);
    await lane(p, 'Gentle');
    ok('Help row: once a square is filled, a change waits (no letters given mid-puzzle)', (await left(p)) === 32, (await left(p)) + ' left');
    await menu(p, 'Start again'); await p.waitForTimeout(300);
    ok('Help row: Start again applies the waiting change', (await left(p)) === 24);
    ok('Start again: the active word is washed at once', await p.evaluate(() => document.querySelectorAll('.cn-front .is-word').length > 0));
    await menu(p, 'Settings');
    const note = await p.evaluate(() => { const f = [...document.querySelectorAll('dialog[open] fieldset')].find((x) => /Help/.test(x.querySelector('legend').textContent)), id = f.getAttribute('aria-describedby'), n = id && document.getElementById(id); return n && n.textContent; });
    ok('Help row: its note shows and describes the row', note === (await ui(p, 'laneNote')) && /Gentle/.test(note) && /No hints/.test(note), note);
    await p.keyboard.press('Escape');
    await clean(p, 'Help row');
    await ctx.close();
  }

  // ---- No hints chosen mid-puzzle stops the offers at once
  {
    const { ctx, p } = await load(b);
    const a = await p.evaluate(() => __qa.answer()), offer = await ui(p, 'offer');
    await type(p, a[0]);
    await lane(p, 'No hints');
    await p.clock.runFor(95000); const s1 = await st(p);
    await type(p, a[1]); await p.clock.runFor(200000); const s2 = await st(p);
    ok('No hints mid-puzzle: no "Stuck?" offer at 95 s or after a later key', s1 !== offer && s2 !== offer, JSON.stringify([s1, s2]));
    ok('No hints mid-puzzle: the bulb stays until the next crossing (as the note says)', !(await bulbHidden(p)));
    await ctx.close();
  }

  // ---- offers: the first after 90 s, then at least 2 minutes apart, 3 at most
  {
    const { ctx, p } = await load(b);
    const a = await p.evaluate(() => __qa.answer()), offer = await ui(p, 'offer');
    let k = 0, t = 0, was = false;
    const at = [];
    await type(p, a[k++]);
    while (t < 900) {
      await p.clock.runFor(1000); t++;
      const on = (await st(p)) === offer;
      if (on && !was) at.push(t);
      was = on;
      if (on || (at.length >= 3 && t % 100 === 0)) { await p.clock.runFor(1000); t++; await type(p, a[k++]); was = false; } // the player types a letter a second later
    }
    const gaps = at.slice(1).map((x, i) => x - at[i]);
    ok('offers: the first comes after 90 s of no progress', at[0] >= 90 && at[0] <= 92, 'at ' + at.join(', ') + ' s');
    ok('offers: later ones are at least 120 s apart', gaps.length >= 1 && gaps.every((g) => g >= 120), 'gaps ' + gaps.join(', ') + ' s');
    ok('offers: 3 a puzzle at most', at.length === 3, at.length + ' offers in 900 s');
    await ctx.close();
  }

  // ---- re-opening the same grid (Gentle picked on an untouched grid) keeps the offer count: still 2 minutes apart
  {
    const { ctx, p } = await load(b);
    const offer = await ui(p, 'offer');
    await p.click('[role=gridcell]:not(.cn-x)'); await p.waitForTimeout(200); // play, no letters: the first offer is armed
    let t = 0, was = false, picked = false;
    const at = [];
    while (t < 700) {
      await p.clock.runFor(1000); t++;
      const on = (await st(p)) === offer;
      if (on && !was) at.push(t);
      was = on;
      if (on && !picked) { picked = true; await p.clock.runFor(1000); t++; await lane(p, 'Gentle'); was = false; } // the grid re-opens with Gentle
    }
    const gaps = at.slice(1).map((x, i) => x - at[i]);
    ok('offers: Gentle on an untouched grid re-opens it, and the offers stay at least 120 s apart, 3 at most', picked && (await left(p)) === 24 && at[0] >= 90 && at[0] <= 92 && gaps.length >= 1 && gaps.every((g) => g >= 120) && at.length <= 3, 'at ' + at.join(', ') + ' s');
    await ctx.close();
  }

  // ---- the bulb writes its own sentence: after an offer, after an earlier hint, on a full grid with a wrong letter
  {
    const { ctx, p } = await load(b);
    const a = await p.evaluate(() => __qa.answer()), offer = await ui(p, 'offer'), H = await p.evaluate(() => CONFIG.text.hints);
    await type(p, a[0]); await p.clock.runFor(91000);
    const s0 = await st(p);
    await p.click('[data-pz-action=hint]'); await p.waitForTimeout(200); const s1 = await st(p);
    await p.click('[data-pz-action=hint]'); await p.waitForTimeout(200); const s2 = await st(p);
    const re = (k) => new RegExp('^' + H[k].replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.+') + '$');
    const any = (s) => ['letter', 'word', 'fix', 'none'].some((k) => re(k).test(s));
    ok('bulb: after the offer, the status names the hint', s0 === offer && any(s1), JSON.stringify(s1));
    ok('bulb: after an earlier hint, the status names the new one', any(s2), JSON.stringify(s2));
    const r = await p.evaluate(() => __qa.answer());
    for (let i = 0; i < r.length; i++) await type(p, i === r.length - 1 ? { sel: r[i].sel, key: r[i].key === 'Q' ? 'Z' : 'Q' } : r[i]);
    await p.click('[data-pz-action=hint]'); await p.waitForTimeout(200); const s3 = await st(p);
    ok('bulb: on a full grid with a wrong letter, the status says what it marked', re('check').test(s3) || re('fix').test(s3), JSON.stringify(s3));
    await clean(p, 'bulb');
    await ctx.close();
  }

  // ---- the card's Help value and the share line name the level (a Gentle solve never reads "no hints")
  for (const [ln, bulbs, want] of [['standard', 0, 'noHelp'], ['standard', 2, '2 hints'], ['relaxed', 0, 'gentle'], ['relaxed', 2, 'gentle, 2 hints'], ['expert', 0, 'noHelp']]) {
    const { ctx, p } = await load(b, { lane: ln });
    const U = await p.evaluate(() => CONFIG.text.ui), exp = want === 'noHelp' ? U.noHelp : want.replace('gentle', U.gentle);
    await p.click('[role=gridcell]:not(.cn-x)'); await p.waitForTimeout(200);
    for (let i = 0; i < bulbs; i++) { await p.click('[data-pz-action=hint]'); await p.waitForTimeout(150); }
    for (const x of await p.evaluate(() => __qa.answer())) await type(p, x);
    await p.waitForFunction(() => { const d = document.querySelector('.pz-dlg[data-pz-dialog=win]'); return d && d.open; }); await p.waitForTimeout(600);
    const c = await p.evaluate((U) => { const d = document.querySelector('.pz-dlg[data-pz-dialog=win]'), row = [...d.querySelectorAll('.pz-stats > div')].find((x) => x.firstElementChild.textContent.trim() === U.help);
      return { help: row && row.lastElementChild.textContent.trim(), share: d.querySelector('.pz-share').textContent.trim() }; }, U);
    const end = c.share.split('\n').pop();
    ok(`card and share, ${ln} with ${bulbs} bulbs: Help reads "${exp}"`, c.help === exp && end === exp + ' · @puzzle' && (ln !== 'relaxed' || !c.help.includes(U.noHelp)), c.help + ' | ' + end);
    await ctx.close();
  }

  // ---- a remixed rules.assist: Settings shows the right level, and Standard can be had
  for (const [rule, label] of [['relaxed', 'Gentle'], ['expert', 'No hints']]) {
    const html = PAGE.replace('assist: "standard",', `assist: "${rule}",`);
    const { ctx, p } = await load(b, { html });
    const shown = !(await bulbHidden(p)), n0 = await left(p);
    await menu(p, 'Settings');
    const checked = await helpRow(p).locator('label:has(input:checked)').textContent();
    await p.keyboard.press('Escape'); await p.waitForTimeout(250);
    await lane(p, 'Standard');
    ok(`rules.assist "${rule}": Settings shows ${label}; Standard then gives no letters and the bulb`, html !== PAGE && checked.trim() === label && (rule === 'relaxed' ? n0 === 24 && shown : !shown) && (await left(p)) === 33 && !(await bulbHidden(p)), `checked ${checked.trim()}, ${n0} left before`);
    await clean(p, `rules.assist "${rule}"`);
    await ctx.close();
  }

  await b.close();
  console.log(JSON.stringify({ passed: res.filter((r) => r.ok).length, failed: res.filter((r) => !r.ok).length, results: res }));
})().catch((e) => { console.log(JSON.stringify({ error: String(e && e.stack || e) })); process.exitCode = 1; });
