// timeout 240 node core/test/demo.browser.js
// The integration demo (core/demo/index.html) in Playwright Chromium, served at https://pz.test/ through page.route
// (a real origin, so storage, blob: workers and the clipboard behave; no port is used). It plays the game the way a
// person does: keyboard before any click, Enter, Shift+Enter, Ctrl+Z/Y, a mouse drag as one undo step, the Mark
// toggle (C6), a hint, a full solve by clicks, the light moment and the result card (by ~800 ms, a tap skips to it,
// figures that count up, Copy result), then a reload. It opens the Contents, settings, help (with its worked example)
// and New puzzle (a random board made in a Worker must equal the main-thread board), checks the quiet first frame
// (title, hook, board; no meter, no status, progress 0), the layout at 360, 768 and 1240 px, light and dark, the CSS
// layer rule, axe (WCAG 2.2 AA), and the three failure paths: a bad CONFIG value, a CONFIG syntax error, and a page
// whose core is missing. The story variant (core/demo/story.html: the same game plus CONFIG.story and the optional
// pz-story block) shows its opening card inline in the first frame (never a modal), a progress note, the ending as the
// result card's own chapter text with a drop cap, "Story so far" in the Contents, and its Story setting lowers the story to
// short; index.html, with no story block, has no PZ.story and no Story row. Any console error or page error fails.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const CORE = path.join(__dirname, '..');
const HTML = fs.readFileSync(path.join(CORE, 'demo', 'index.html'), 'utf8');
const STORY_HTML = fs.readFileSync(path.join(CORE, 'demo', 'story.html'), 'utf8');
const AXE = path.join(CORE, '..', 'probes', 'qa-harness', 'node_modules', 'axe-core', 'axe.min.js');
const axeSrc = fs.existsSync(AXE) ? fs.readFileSync(AXE, 'utf8') : null;
const URL = 'https://pz.test/';
const results = [];
let browser;

async function check(name, fn) {
  const t = Date.now();
  try { await fn(); results.push(true); console.log(`ok - ${name} (${Date.now() - t} ms)`); }
  catch (e) { results.push(false); console.log(`not ok - ${name}\n  ${String(e && e.stack || e).split('\n').slice(0, 6).join('\n  ')}`); }
}
async function open({ html = HTML, viewport = { width: 360, height: 760 }, colorScheme = 'light', reducedMotion = 'no-preference', hash = '', ctx = null, expectErrors = false } = {}) {
  const context = ctx || await browser.newContext({ viewport, colorScheme, reducedMotion });
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: URL.slice(0, -1) });
  const page = await context.newPage();
  page.errors = [];
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push('console.error: ' + m.text()); });
  page.on('pageerror', (e) => page.errors.push('pageerror: ' + e.message));
  await page.route(URL + '**', (r) => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
  await page.goto(URL + hash);
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 10000 });
  page.done = async () => { if (!expectErrors) assert.deepEqual(page.errors, [], 'no console or page errors'); if (!ctx) await context.close(); };
  return page;
}
const qa = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__qa)));
const cellSel = (r, c) => `[data-pz-cell][data-r="${r}"][data-c="${c}"]`;
const board = (page) => page.evaluate(() => [...document.querySelectorAll('[data-pz-cell]')].map((el) => (el.classList.contains('is-filled') ? 1 : el.classList.contains('is-marked') ? 2 : 0)));
const status = (page) => page.$eval('[data-pz-part=status]', (e) => e.textContent);
const solution = (page) => page.evaluate(() => { // read the numbers off the screen and solve them with the page's own engine
  const cells = [...document.querySelectorAll('[data-pz-cell]')], n = Math.round(Math.sqrt(cells.length));
  const clue = cells.map((el) => (el.textContent.trim() === '' ? null : +el.textContent));
  return Engine.logic(n, clue);
});
async function axe(page, what) {
  if (!axeSrc) throw new Error('axe-core not found at ' + AXE);
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: axeSrc });
  const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }))
    .violations.map((x) => x.id + ': ' + x.nodes.slice(0, 3).map((n) => n.target.join(' ') + ' ' + (n.failureSummary || '').split('\n')[1]).join(' | ')));
  assert.deepEqual(v, [], 'axe violations (' + what + ')');
}
async function viaMenu(page, label) { // the band's Contents button, then an item: dialogs open only from a player action
  await page.click('[data-pz-action=menu]');
  await page.waitForSelector('dialog[data-pz-dialog=menu][open]');
  await page.click(`dialog[data-pz-dialog=menu] .pz-toc button:has-text("${label}")`);
}
async function solve(page) {
  const sol = await solution(page), n = Math.round(Math.sqrt(sol.length)), now = await board(page);
  for (let i = 0; i < sol.length; i++) if ((now[i] === 1) !== (sol[i] === 1)) await page.click(cellSel(Math.floor(i / n), i % n));
  return sol;
}

(async () => {
  browser = await chromium.launch();
  try {
    await check('loads at 360 px: a quiet first frame (title, hook, board; no meter or status yet), __qa contract, the daily puzzle, device save, every core <style> in @layer pz, no horizontal scroll, 44 px targets', async () => {
      const page = await open();
      const q = await qa(page);
      assert.equal(q.ready, true); assert.equal(q.state, 'playing');
      assert.match(q.puzzleId, /^shade-count:g1:daily:\d{4}-\d{2}-\d{2}:n5$/);
      assert.deepEqual(q.size, { rows: 5, cols: 5 });
      assert.equal(q.caps.save, 'device');
      assert.deepEqual([q.errors, q.warnings], [[], []]);
      assert.match(q.version.core, /^0\.2\.1$/);
      const m = await page.evaluate(() => ({
        hs: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        layers: [...document.querySelectorAll('style[data-pz-css]')].map((s) => s.dataset.pzCss + ':' + s.textContent.trim().slice(0, 9)),
        small: [...document.querySelectorAll('button, input, [role=gridcell], summary')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.width < 44 || r.height < 44); }).map((e) => e.outerHTML.slice(0, 60)),
        cells: [...document.querySelectorAll('[data-pz-cell]')].length, mode: document.documentElement.dataset.pzMode,
        save: document.querySelector('[data-pz-part=save]').textContent, sub: document.querySelector('[data-pz-part=header] p').textContent,
        label: document.querySelector('[data-pz-cell]').getAttribute('aria-label'),
        title: document.querySelector('h1').textContent, hook: document.querySelector('.pz-hook').textContent,
        meter: getComputedStyle(document.querySelector('.pz-scale')).display, menu: !!document.querySelector('.pz-band [data-pz-action=menu]'),
        status: document.querySelector('[data-pz-part=status]').textContent, anims: document.getAnimations().length,
      }));
      assert.equal(m.hs, false); assert.deepEqual(m.small, []); assert.equal(m.cells, 25); assert.equal(m.mode, 'light');
      // theme, shell and input add their CSS at start; feel (reduced-motion flash) and config (error box) only when needed
      assert.ok(['theme', 'shell', 'input'].every((id) => m.layers.some((l) => l.startsWith(id + ':'))) && m.layers.every((l) => /:@layer pz/.test(l)), m.layers.join(' '));
      assert.equal(m.save, 'Progress is saved on this device only.');
      assert.match(m.sub, /^Daily No\. \d+$/);
      assert.equal(m.title, 'Shade count'); assert.equal(m.hook, 'Shade the tiles until every number agrees.');
      assert.ok(m.hook.split(/\s+/).length <= 12, 'a hook of 12 words at most');
      assert.equal(m.meter, 'none', 'the meter waits for the first move'); assert.equal(m.menu, true, 'the Contents button sits in the band');
      assert.equal(m.status, '', 'no status line on a fresh board');
      assert.match(m.label, /^(\d, )?blank, row 1, column 1$/);
      // jury-2 fix 4: the focus ring on the band's buttons shows in light mode (it was the band's own colour, 1:1)
      await page.keyboard.press('Tab');
      const ring = await page.evaluate(() => { const a = document.activeElement, L = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2] + 0.05; };
        const o = L(getComputedStyle(a).outlineColor), g = L(getComputedStyle(document.querySelector('.pz-band')).backgroundColor);
        return { on: a.getAttribute('data-pz-action'), w: getComputedStyle(a).outlineWidth, r: Math.max(o, g) / Math.min(o, g) }; });
      assert.equal(ring.on, 'menu', 'the Contents button is the first tab stop'); assert.equal(ring.w, '3px');
      assert.ok(ring.r >= 3, 'the band button\'s focus ring reads on the band: ' + ring.r.toFixed(2) + ':1');
      await page.click(cellSel(0, 0));
      assert.match(await status(page), /^\d+ of \d+ numbers agree$/);
      assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.pz-scale')).display), 'block', 'the meter after the first move');
      await page.done();
    });

    await check('keyboard before any click enters the board; Enter shades, Shift+Enter marks, Ctrl+Z/Ctrl+Y undo and redo; the frame never scrolls', async () => {
      const page = await open({ viewport: { width: 360, height: 500 } });
      await page.keyboard.press('ArrowRight');
      const f = await page.evaluate(() => ({ cell: document.activeElement.dataset.c, y: scrollY }));
      assert.equal(f.cell, '1'); assert.equal(f.y, 0);
      await page.keyboard.press('Enter');
      assert.equal((await board(page))[1], 1);
      assert.match(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), /shaded, row 1, column 2$/);
      await page.keyboard.press('ArrowDown'); await page.keyboard.press('Shift+Enter');
      assert.equal((await board(page))[6], 2);
      await page.keyboard.press('Control+z');
      assert.equal((await board(page))[6], 0);
      await page.keyboard.press('Control+y');
      assert.equal((await board(page))[6], 2);
      assert.equal((await qa(page)).moves, 2);
      assert.equal(await page.evaluate(() => scrollY), 0);
      await page.done();
    });

    await check('a mouse drag shades every crossed tile as one undo step; dragging from a shaded tile clears; Escape cancels', async () => {
      const page = await open({ viewport: { width: 768, height: 900 } });
      const box = async (r, c) => { const b = await page.locator(cellSel(r, c)).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
      await page.mouse.move(...await box(4, 0)); await page.mouse.down();
      for (let c = 1; c < 5; c++) await page.mouse.move(...await box(4, c), { steps: 3 });
      await page.mouse.up();
      assert.deepEqual((await board(page)).slice(20), [1, 1, 1, 1, 1]);
      assert.equal((await qa(page)).moves, 1, 'one stroke, one move');
      await page.click('[data-pz-action=undo]');
      assert.deepEqual((await board(page)).slice(20), [0, 0, 0, 0, 0]);
      await page.click('[data-pz-action=redo]');
      await page.mouse.move(...await box(4, 4)); await page.mouse.down(); await page.mouse.move(...await box(4, 2), { steps: 4 }); await page.mouse.up();
      assert.deepEqual((await board(page)).slice(20), [1, 1, 0, 0, 0], 'a drag that starts on a shaded tile clears');
      await page.mouse.move(...await box(3, 0)); await page.mouse.down(); await page.mouse.move(...await box(3, 3), { steps: 4 });
      await page.keyboard.press('Escape'); await page.mouse.up();
      assert.deepEqual((await board(page)).slice(15, 20), [0, 0, 0, 0, 0], 'Escape cancels the stroke');
      await page.done();
    });

    await check('the Mark toggle (C6) makes a tap mark clear and is pressed while on; a hint points at a tile and counts', async () => {
      const page = await open();
      await page.click('[data-pz-action=mark]');
      assert.equal(await page.getAttribute('[data-pz-action=mark]', 'aria-pressed'), 'true');
      await page.click(cellSel(2, 2));
      assert.equal((await board(page))[12], 2);
      await page.click('[data-pz-action=mark]');
      assert.equal(await page.getAttribute('[data-pz-action=mark]', 'aria-pressed'), 'false');
      await page.click(cellSel(2, 3));
      assert.equal((await board(page))[13], 1, 'a tap shades again');
      await page.click('[data-pz-action=hint]');
      const h = await page.evaluate(() => ({ marked: document.querySelectorAll('.is-hint').length, status: document.querySelector('[data-pz-part=status]').textContent }));
      assert.equal(h.marked, 1);
      assert.match(h.status, /^(Shade row \d, column \d\. Look at the \d at row \d, column \d\.|Row \d, column \d (stays clear\.|should be shaded, not marked\.|should not be shaded\.).*)$/);
      await page.done();
    });

    await check('solve by clicks: the light moment, the result card by ~800 ms (figures count up, light curve, Copy result, no URL, no tiles), the timer stops, no animation left; a reload keeps it solved and lit', async () => {
      const context = await browser.newContext({ viewport: { width: 360, height: 760 } });
      const page = await open({ ctx: context });
      await page.click(cellSel(0, 1)); await page.click('[data-pz-action=hint]'); // one stray move and one hint first
      const t0 = Date.now();
      await solve(page);
      await page.waitForFunction(() => document.querySelectorAll('.pz-fx > i').length > 0, null, { timeout: 1000 }); // the light layer, after a 120 ms held breath
      await page.waitForSelector('dialog[data-pz-dialog=win][open]', { timeout: 5000 });
      const ms = Date.now() - t0;
      assert.ok(ms < 1600, 'the card arrives soon after the last tile (' + ms + ' ms including the clicks)');
      const ov = await page.evaluate(() => { const c = document.querySelector('dialog[data-pz-dialog=win]').getBoundingClientRect(), b = document.querySelector('[data-pz-board]').getBoundingClientRect();
        return c.top < b.bottom - 1 && c.bottom > b.top + 1; });
      assert.equal(ov, false, 'the card never covers the board on a phone');
      await page.waitForFunction(() => { const d = [...document.querySelectorAll('dialog[data-pz-dialog=win] dd')]; return d.length && d[1].textContent === String(__qa.moves); }, null, { timeout: 2000 });
      const w = await page.evaluate(() => {
        const d = document.querySelector('dialog[data-pz-dialog=win]');
        return { h: d.querySelector('h2').textContent, dl: d.querySelector('dl').textContent, text: d.textContent, focus: document.activeElement.textContent, state: __qa.state, moves: __qa.moves };
      });
      assert.equal(w.h, 'Solved!'); assert.equal(w.state, 'solved');
      assert.equal('Moves' + w.moves, w.dl.match(/Moves\d+/)[0], '__qa.moves counts the winning move too');
      assert.match(w.dl, /Time\d+:\d\dMoves\d+Hints1/);
      assert.match(w.text, /Shade count #\d+ · \d+:\d\d · \d+ moves · 1 hint/);
      assert.match(w.text, /^Daily No\. \d+Solved!The last tile settles/, 'kicker, title, then the line');
      assert.equal(await page.locator('dialog[data-pz-dialog=win] svg.pz-curve').count(), 1, 'the light curve');
      assert.match(w.text, /[▁▂▃▄▅▆▇█]{2,8}/u, 'a progress curve');
      assert.doesNotMatch(w.text, /[⬜⬛\u{1F7E7}\u{1F7E6}\u{1F7E9}\u{1F7E8}]/u, 'C7: no grid of tiles');
      assert.equal(w.focus, 'Random puzzle', 'focus starts on Next');
      const tm = await page.evaluate(() => (document.querySelector('.pz-timer') || {}).textContent);
      await page.waitForTimeout(1200);
      assert.equal(await page.evaluate(() => (document.querySelector('.pz-timer') || {}).textContent), tm, 'the timer stopped with the win');
      assert.equal(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length), 0, 'no animation left running');
      await page.click('dialog[data-pz-dialog=win] button:has-text("Copy result")');
      const clip = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(clip, /^Shade count #\d+ · \d+:\d\d · \d+ moves · 1 hint\n[▁▂▃▄▅▆▇]+█$/u, 'header, then the curve ending full; no URL');
      await axe(page, 'win panel');
      await page.keyboard.press('Escape');
      assert.match(await status(page), /^Solved in \d+:\d\d\.$/);
      assert.equal(await page.$eval('[data-pz-action=undo]', (b) => b.getAttribute('aria-disabled')), 'true', 'a solved board takes no more moves');
      const before = await board(page);
      await page.reload();
      await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
      assert.deepEqual(await board(page), before, 'the reload restored the board');
      assert.equal((await qa(page)).state, 'solved');
      assert.equal(await page.locator('dialog[open]').count(), 0, 'no second celebration');
      assert.equal(await page.evaluate(() => document.querySelectorAll('.pz-fx > i.is-on').length), before.filter((v) => v === 1).length, 'it comes back lit, still');
      assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
      await page.done(); await context.close();
    });

    await check('the Contents, settings and help: dialogs open from the band, change prefs live (error checking, timer), close with Escape back to the opener; sound off by default (C20); axe light and dark', async () => {
      for (const colorScheme of ['light', 'dark']) {
        const page = await open({ colorScheme, viewport: { width: 768, height: 1000 } });
        assert.equal(await page.evaluate(() => document.documentElement.dataset.pzMode), colorScheme);
        await axe(page, colorScheme + ' page');
        await page.click('[data-pz-action=menu]');
        await page.waitForSelector('dialog[data-pz-dialog=menu][open]');
        const toc = await page.$$eval('dialog[data-pz-dialog=menu] .pz-toc button', (b) => b.map((x) => x.textContent));
        assert.deepEqual(toc.slice(0, 3).map((t) => t.replace(/\d+$/, '#')), ['How to play', "Today's puzzle#", 'Random puzzle']);
        assert.ok(toc.includes('SailboatI') && toc.includes('Settings'), toc.join(' | '));
        assert.match(await page.$eval('dialog[data-pz-dialog=menu] .pz-colo', (e) => e.textContent), /^Credits: /);
        await axe(page, colorScheme + ' contents');
        await page.click('dialog[data-pz-dialog=menu] .pz-toc button:has-text("Settings")');
        await page.waitForSelector('dialog[data-pz-dialog=settings][open]');
        assert.equal(await page.getByRole('switch', { name: 'Sound' }).isChecked(), false, 'C20: sound off by default');
        assert.equal(await page.getByRole('slider').count(), 0, 'no volume slider');
        await axe(page, colorScheme + ' settings');
        await page.click('dialog[data-pz-dialog=settings] label:has-text("Wrong answers")');
        await page.click('dialog[data-pz-dialog=settings] label:has-text("Show timer")');
        await page.keyboard.press('Escape');
        assert.equal(await page.evaluate(() => document.activeElement.dataset.pzAction), 'menu');
        const p = await page.evaluate(() => JSON.parse(localStorage.getItem('pz.shade-count.prefs')).values);
        assert.equal(p.checking, 'answer'); assert.equal(p.timer, false);
        const sol = await solution(page), wrong = sol.indexOf(0);
        await page.click(cellSel(Math.floor(wrong / 5), wrong % 5));
        assert.equal(await page.$eval(cellSel(Math.floor(wrong / 5), wrong % 5), (e) => e.getAttribute('aria-invalid')), 'true', 'answer checking marks a wrong tile');
        await page.click('[data-pz-action=help]');
        await page.waitForSelector('dialog[data-pz-dialog=help][open]');
        const help = await page.$eval('dialog[data-pz-dialog=help]', (d) => d.textContent);
        assert.match(help, /Each number counts the shaded tiles/); assert.match(help, /Arrow keys move one cell/);
        assert.equal(await page.locator('dialog[data-pz-dialog=help] figure.pz-example .sc-ex i.on').count(), 3, 'the worked example');
        await axe(page, colorScheme + ' help');
        await page.keyboard.press('Escape');
        await page.done();
      }
    });

    await check('New puzzle: a random board made in a Worker equals the main-thread board, gets #p-CODE, and a level opens from #l-<id>', async () => {
      const page = await open({ viewport: { width: 1240, height: 800 } });
      await page.click('[data-pz-action=new]');
      await page.waitForSelector('dialog[open]');
      await axe(page, 'new puzzle dialog');
      await page.click('dialog[open] button:has-text("Random puzzle")');
      await page.waitForFunction(() => /^#p-[0-9A-Z]{6}$/.test(location.hash), null, { timeout: 5000 });
      const r = await page.evaluate(() => {
        const code = location.hash.slice(3), seed = PZ.rng.seed('shade-count', 1, 5, 'p', code), p = Engine.generate(PZ.rng.create(seed), 5, 0.5);
        const shown = [...document.querySelectorAll('[data-pz-cell]')].map((el) => (el.textContent.trim() === '' ? null : +el.textContent));
        return { same: JSON.stringify(shown) === JSON.stringify(p.clue), seed, id: __qa.puzzleId, sub: document.querySelector('[data-pz-part=header] p').textContent };
      });
      assert.equal(r.same, true, 'worker board equals the direct board'); assert.equal(r.id, r.seed);
      assert.match(r.sub, /^Puzzle [0-9A-Z]{3}-[0-9A-Z]{3}$/);
      await page.goto(URL + '#l-sailboat');
      await page.waitForFunction(() => /^Plate I of III · Sailboat$/.test(document.querySelector('[data-pz-part=header] p').textContent));
      assert.match((await qa(page)).puzzleId, /:l:sailboat$/);
      await page.done();
    });

    await check('layout: 360, 768 and 1240 px in light and dark: no horizontal scroll, board inside the viewport, cells at least 24 px', async () => {
      for (const width of [360, 768, 1240]) for (const colorScheme of ['light', 'dark']) {
        const page = await open({ viewport: { width, height: 800 }, colorScheme });
        const m = await page.evaluate(() => {
          const b = document.querySelector('[data-pz-board]').getBoundingClientRect(), c = document.querySelector('[data-pz-cell]').getBoundingClientRect();
          return { hs: document.documentElement.scrollWidth > document.documentElement.clientWidth, left: b.left, right: b.right, vw: innerWidth, cell: c.width, mode: document.documentElement.dataset.pzMode };
        });
        assert.equal(m.hs, false); assert.ok(m.left >= 0 && m.right <= m.vw, JSON.stringify(m)); assert.ok(m.cell >= 24, 'cell ' + m.cell);
        assert.equal(m.mode, colorScheme);
        await page.done();
      }
    });

    await check('the platform theme wins: a late data-theme="dark" flips the page; reduced motion sets data-pz-motion="reduce"', async () => {
      const page = await open({ colorScheme: 'light', reducedMotion: 'reduce' });
      assert.equal(await page.evaluate(() => document.documentElement.dataset.pzMotion), 'reduce');
      assert.deepEqual(await page.evaluate(() => [...new Set(getComputedStyle(document.querySelector('[data-pz-cell]')).transitionDuration.split(', '))]), ['0s'], 'a cell never eases (shell\'s reduce rule)');
      await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
      await page.waitForFunction(() => document.documentElement.dataset.pzMode === 'dark');
      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      const lum = bg.match(/\d+/g).slice(0, 3).reduce((s, v) => s + +v, 0) / 3;
      assert.ok(lum < 80, 'dark background ' + bg);
      await page.done();
    });

    await check('a bad CONFIG value (the commented-out line, uncommented) shows the error box with the fix; axe passes on it', async () => {
      const html = HTML.replace('// CONFIG.rules.size = 12;', 'CONFIG.rules.size = 12;');
      for (const colorScheme of ['light', 'dark']) {
        const page = await open({ html, colorScheme, expectErrors: true });
        const o = await page.evaluate(() => ({ state: document.documentElement.dataset.state, h: document.querySelector('[data-pz-fail=overlay] h2').textContent,
          items: [...document.querySelectorAll('[data-pz-fail=overlay] li')].map((l) => l.textContent), qa: __qa.errors }));
        assert.equal(o.state, 'error');
        assert.equal(o.h, "Shade count couldn't start");
        assert.deepEqual(o.items, ['CONFIG.rules.size must be a whole number from 4 to 7. It is 12.']);
        assert.deepEqual(o.qa, o.items);
        await axe(page, 'overlay ' + colorScheme);
        await page.done();
      }
    });

    await check('a CONFIG syntax error lists the SyntaxError with its line, and not the ReferenceError it causes (0.2.1)', async () => {
      const html = HTML.replace('    size: 5,   ', '    size: 5    ');
      assert.notEqual(html, HTML);
      const page = await open({ html, expectErrors: true });
      const items = await page.$$eval('[data-pz-fail=overlay] li', (l) => l.map((x) => x.textContent));
      assert.equal(items.length, 1, items.join(' | '));
      assert.match(items[0], /^line \d+: (Uncaught )?SyntaxError/);
      await page.done();
    });

    await check('a page whose core block is missing still says what went wrong (the early trap), never a blank page', async () => {
      const html = HTML.replace(/<script id="pz-core">[\s\S]*?<\/script>/, '<script id="pz-core"></script>');
      const page = await open({ html, expectErrors: true });
      const m = await page.evaluate(() => ({ state: document.documentElement.dataset.state, role: document.getElementById('pz-app').getAttribute('role'), text: document.getElementById('pz-app').textContent }));
      assert.equal(m.state, 'error'); assert.equal(m.role, 'alert');
      // the kit blocks after the core still make globalThis.PZ, so the first failure is PZ.config missing
      assert.match(m.text, /^This puzzle couldn't start\. line \d+: (Uncaught )?(ReferenceError: (PZ|Engine) is not defined|TypeError: Cannot read properties of undefined \(reading '(guard|config)'\))/);
      await page.done();
    });

    await check('the optional story block: index.html has no PZ.story and no Story row; story.html shows its opening card inline (no modal), a progress note, the ending as the chapter text of the result card (drop cap); Story so far; Short lowers it', async () => {
      const bare = await open();
      assert.equal(await bare.evaluate(() => typeof PZ.story), 'undefined', 'no pz-story block, no PZ.story');
      await viaMenu(bare, 'Settings');
      await bare.waitForSelector('dialog[data-pz-dialog=settings][open]');
      assert.equal(await bare.locator('dialog[data-pz-dialog=settings] legend:has-text("Story")').count(), 0, 'no Story row without the block');
      await bare.keyboard.press('Escape');
      await bare.done();

      const context = await browser.newContext({ viewport: { width: 360, height: 760 } });
      const page = await open({ html: STORY_HTML, ctx: context });
      await page.waitForSelector('.pz-lede .pz-card[data-pz-beat=late-boat]', { timeout: 5000 });
      assert.equal(await page.locator('dialog[open]').count(), 0, 'the opening beat is inline in the first frame, never a modal');
      const card = await page.evaluate(() => { const d = document.querySelector('.pz-card'), g = document.querySelector('[data-pz-board]').getBoundingClientRect(), r = d.getBoundingClientRect();
        return { h: d.querySelector('h2').textContent, kick: d.querySelector('.pz-kick').textContent, text: d.textContent, over: r.top < g.bottom && r.bottom > g.top, focus: !!document.activeElement.closest('.pz-card'),
          hook: document.querySelector('.pz-hook').textContent }; });
      assert.equal(card.h, 'Ada, the lamp keeper', 'the card is named by the cast');
      assert.equal(card.kick, 'Plate I of III');
      assert.match(card.text, /Every evening one small boat answers my lamp/);
      assert.equal(card.over, false, 'never over the grid'); assert.equal(card.focus, false, 'no focus moved without a player action');
      const q = await qa(page);
      assert.match(q.puzzleId, /^shade-count:g1:5:l:sailboat$/, 'a story starts at its first level');
      assert.deepEqual([q.errors, q.warnings], [[], []]);
      assert.match(await page.evaluate(() => PZ.story.version), /^\d+\.\d+\.\d+/);
      await axe(page, 'story card');
      await page.click('.pz-card button:has-text("Continue")');
      assert.equal(await page.locator('.pz-card').count(), 0);
      await viaMenu(page, 'Settings');
      await page.waitForSelector('dialog[data-pz-dialog=settings][open]');
      assert.equal(await page.locator('dialog[data-pz-dialog=settings] legend:has-text("Story")').count(), 1, 'the Story row is back with the block');
      await page.keyboard.press('Escape');
      await solve(page);
      await page.waitForSelector('dialog[data-pz-dialog=win][open]', { timeout: 5000 });
      assert.match(await page.$eval('dialog[data-pz-dialog=win] .pz-chap', (d) => { const c = d.cloneNode(true); c.querySelectorAll('[aria-hidden=true]').forEach((e) => e.remove()); return c.textContent.replace(/\s+/g, ' '); }), /^A sail, leaning into the wind/, 'the ending is the result card\'s text (as read: the drop cap is aria-hidden, 0.2.1)');
      assert.equal(await page.locator('.pz-card').count(), 0, 'no card left under the board');
      assert.deepEqual(await page.$eval('dialog[data-pz-dialog=win] .pz-chap p', (p) => { const f = getComputedStyle(p, '::first-letter'); return [f.cssFloat, parseFloat(f.fontSize) > 2 * parseFloat(getComputedStyle(p).fontSize)]; }), ['left', true], 'a chapter end: drop cap');
      const seen = await page.evaluate(() => JSON.parse(localStorage.getItem('pz.shade-count.story')).seen.sailboat);
      assert.deepEqual(seen, ['late-boat', 'late-half', 'late-home'], 'start, the progress note and the ending were each shown once');
      await page.keyboard.press('Escape');
      await page.click('[data-pz-action=menu]');
      await page.waitForSelector('dialog[data-pz-dialog=menu][open]');
      assert.match(await page.$eval('dialog[data-pz-dialog=menu]', (d) => d.textContent), /Story so far2 of 2/, 'the journal in the Contents, with its count of this plate\'s cards');
      await page.click('dialog[data-pz-dialog=menu] .pz-toc button:has-text("Story so far")');
      await page.waitForSelector('dialog[open] h2:has-text("Story so far")');
      assert.match(await page.$eval('dialog[open]', (d) => d.textContent), /Every evening one small boat[\s\S]*A sail, leaning/);
      assert.deepEqual(await page.$$eval('dialog[open] .pz-kick', (k) => k.map((x) => [x.textContent, getComputedStyle(x).fontSize])), [['Plate I of III', '12px']], 'one kicker over the plate\'s beats, in the small caps style');
      await axe(page, 'story so far');
      await page.keyboard.press('Escape');
      // Settings, Story: Short. The next level opens with its hook as a note (no card) and a reload shows nothing twice
      await viaMenu(page, 'Settings');
      await page.click('dialog[data-pz-dialog=settings] label:has-text("Short")');
      await page.keyboard.press('Escape');
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('pz.shade-count.prefs')).values.story), 'short');
      await page.goto(URL + '#l-crescent');
      await page.reload();
      await page.waitForFunction(() => document.documentElement.dataset.ready === '1' && /:l:crescent$/.test(__qa.puzzleId));
      await page.waitForFunction(() => (JSON.parse(localStorage.getItem('pz.shade-count.story')).seen.crescent || []).includes('short-hook'));
      assert.equal(await page.locator('dialog[open], .pz-card').count(), 0, 'short mode shows no cards');
      await page.done(); await context.close();
    });

    await check('progress survives a reload mid-game, and Reset progress (settings, then the confirm dialog) clears it', async () => {
      const context = await browser.newContext({ viewport: { width: 360, height: 760 } });
      const page = await open({ ctx: context });
      await page.click(cellSel(1, 1)); await page.click(cellSel(3, 3));
      const before = await board(page);
      await page.reload(); await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
      assert.deepEqual(await board(page), before);
      assert.equal((await qa(page)).moves, 2);
      await viaMenu(page, 'Settings');
      await page.click('dialog[data-pz-dialog=settings] button:has-text("Reset progress")');
      await page.waitForSelector('dialog[data-pz-dialog=ask][open]');
      await page.click('dialog[data-pz-dialog=ask] button:has-text("Reset")');
      await page.waitForFunction(() => __qa.moves === 0 && !document.querySelector('.is-filled'));
      await page.done(); await context.close();
    });
  } finally { await browser.close(); }
  const failed = results.filter((x) => !x).length;
  console.log(failed ? `\n${failed} of ${results.length} failed` : `\nall ${results.length} passed`);
  process.exit(failed ? 1 : 0);
})();
