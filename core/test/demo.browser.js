// timeout 240 node core/test/demo.browser.js
// The integration demo (core/demo/index.html) in Playwright Chromium, served at https://pz.test/ through page.route
// (a real origin, so storage, blob: workers and the clipboard behave; no port is used). It plays the game the way a
// person does: keyboard before any click, Enter, Shift+Enter, Ctrl+Z/Y, a mouse drag as one undo step, the mark
// switch, a hint, a full solve by clicks, the win panel and Copy result, then a reload. It opens settings, help and
// New puzzle (a random board made in a Worker must equal the main-thread board), checks the layout at 360, 768 and
// 1240 px, light and dark, the CSS layer rule, axe (WCAG 2.2 AA), and the three failure paths: a bad CONFIG value,
// a CONFIG syntax error, and a page whose core is missing. The story variant (core/demo/story.html: the same game plus
// CONFIG.story and the optional pz-story block) plays its cards and notes, and its Story setting lowers the story to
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
async function solve(page) {
  const sol = await solution(page), n = Math.round(Math.sqrt(sol.length)), now = await board(page);
  for (let i = 0; i < sol.length; i++) if ((now[i] === 1) !== (sol[i] === 1)) await page.click(cellSel(Math.floor(i / n), i % n));
  return sol;
}

(async () => {
  browser = await chromium.launch();
  try {
    await check('loads at 360 px: __qa contract, the daily puzzle, device save, every core <style> in @layer pz, no horizontal scroll, 44 px targets', async () => {
      const page = await open();
      const q = await qa(page);
      assert.equal(q.ready, true); assert.equal(q.state, 'playing');
      assert.match(q.puzzleId, /^shade-count:g1:daily:\d{4}-\d{2}-\d{2}:n5$/);
      assert.deepEqual(q.size, { rows: 5, cols: 5 });
      assert.equal(q.caps.save, 'device');
      assert.deepEqual([q.errors, q.warnings], [[], []]);
      assert.equal(q.version.core, '0.2.0-pre');
      const m = await page.evaluate(() => ({
        hs: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        layers: [...document.querySelectorAll('style[data-pz-css]')].map((s) => s.dataset.pzCss + ':' + s.textContent.trim().slice(0, 9)),
        small: [...document.querySelectorAll('button, input, [role=gridcell], summary')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.width < 44 || r.height < 44); }).map((e) => e.outerHTML.slice(0, 60)),
        cells: [...document.querySelectorAll('[data-pz-cell]')].length, mode: document.documentElement.dataset.pzMode,
        save: document.querySelector('[data-pz-part=save]').textContent, sub: document.querySelector('[data-pz-part=header] p').textContent,
        label: document.querySelector('[data-pz-cell]').getAttribute('aria-label'),
      }));
      assert.equal(m.hs, false); assert.deepEqual(m.small, []); assert.equal(m.cells, 25); assert.equal(m.mode, 'light');
      // theme, shell and input add their CSS at start; feel (reduced-motion flash) and config (error box) only when needed
      assert.ok(['theme', 'shell', 'input'].every((id) => m.layers.some((l) => l.startsWith(id + ':'))) && m.layers.every((l) => /:@layer pz/.test(l)), m.layers.join(' '));
      assert.equal(m.save, 'Progress is saved on this device only.');
      assert.match(m.sub, /^Daily #\d+ · Shade tiles until every number is right$/);
      assert.match(m.label, /^(\d, )?blank, row 1, column 1$/);
      assert.match(await status(page), /^\d+ of \d+ numbers done$/);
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

    await check('the mark switch makes a tap mark clear (no long press needed); a hint points at a tile and counts', async () => {
      const page = await open();
      await page.click('.sc-mode label:nth-of-type(2)');
      await page.click(cellSel(2, 2));
      assert.equal((await board(page))[12], 2);
      await page.click('.sc-mode label:nth-of-type(1)');
      await page.click('[data-pz-action=hint]');
      const h = await page.evaluate(() => ({ marked: document.querySelectorAll('.is-hint').length, status: document.querySelector('[data-pz-part=status]').textContent, active: document.activeElement.dataset.pzAction }));
      assert.equal(h.marked, 1);
      assert.match(h.status, /^(Shade row \d, column \d\. Look at the \d at row \d, column \d\.|Row \d, column \d (stays clear\.|should be shaded, not marked\.).*)$/);
      await page.done();
    });

    await check('solve by clicks: the win panel (stats, progress curve, Copy result, no URL, no tiles), __qa solved, then a reload keeps it solved', async () => {
      const context = await browser.newContext({ viewport: { width: 360, height: 760 } });
      const page = await open({ ctx: context });
      await page.click(cellSel(0, 1)); await page.click('[data-pz-action=hint]'); // one stray move and one hint first
      await solve(page);
      await page.waitForSelector('dialog[data-pz-dialog=win][open]', { timeout: 5000 });
      const w = await page.evaluate(() => {
        const d = document.querySelector('dialog[data-pz-dialog=win]');
        return { h: d.querySelector('h2').textContent, dl: d.querySelector('dl').textContent, text: d.textContent, focus: document.activeElement.textContent, state: __qa.state, moves: __qa.moves };
      });
      assert.equal(w.h, 'Solved!'); assert.equal(w.state, 'solved');
      assert.equal('Moves' + w.moves, w.dl.match(/Moves\d+/)[0], '__qa.moves counts the winning move too');
      assert.match(w.dl, /Time\d+:\d\dMoves\d+Hints1/);
      assert.match(w.text, /Shade count #\d+ · \d+:\d\d · \d+ moves · 1 hint/);
      assert.match(w.text, /[▁▂▃▄▅▆▇█]{2,8}/u, 'a progress curve');
      assert.doesNotMatch(w.text, /[⬜⬛\u{1F7E7}\u{1F7E6}\u{1F7E9}\u{1F7E8}]/u, 'C7: no grid of tiles');
      assert.equal(w.focus, 'Random puzzle', 'focus starts on Next');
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
      await page.done(); await context.close();
    });

    await check('settings and help: dialogs open, change prefs live (error checking, timer), close with Escape back to the opener; axe light and dark', async () => {
      for (const colorScheme of ['light', 'dark']) {
        const page = await open({ colorScheme, viewport: { width: 768, height: 1000 } });
        assert.equal(await page.evaluate(() => document.documentElement.dataset.pzMode), colorScheme);
        await axe(page, colorScheme + ' page');
        await page.click('[data-pz-action=settings]');
        await page.waitForSelector('dialog[data-pz-dialog=settings][open]');
        await axe(page, colorScheme + ' settings');
        await page.click('dialog[data-pz-dialog=settings] label:has-text("Wrong answers")');
        await page.click('dialog[data-pz-dialog=settings] label:has-text("Show timer")');
        await page.keyboard.press('Escape');
        assert.equal(await page.evaluate(() => document.activeElement.dataset.pzAction), 'settings');
        const p = await page.evaluate(() => JSON.parse(localStorage.getItem('pz.shade-count.prefs')).values);
        assert.equal(p.checking, 'answer'); assert.equal(p.timer, false);
        const sol = await solution(page), wrong = sol.indexOf(0);
        await page.click(cellSel(Math.floor(wrong / 5), wrong % 5));
        assert.equal(await page.$eval(cellSel(Math.floor(wrong / 5), wrong % 5), (e) => e.getAttribute('aria-invalid')), 'true', 'answer checking marks a wrong tile');
        await page.click('[data-pz-action=help]');
        await page.waitForSelector('dialog[data-pz-dialog=help][open]');
        const help = await page.$eval('dialog[data-pz-dialog=help]', (d) => d.textContent);
        assert.match(help, /Each number counts the shaded tiles/); assert.match(help, /Arrow keys move one cell/);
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
      assert.match(r.sub, /^Puzzle [0-9A-Z]{3}-[0-9A-Z]{3} · /);
      await page.goto(URL + '#l-sailboat');
      await page.waitForFunction(() => /Sailboat/.test(document.querySelector('[data-pz-part=header] p').textContent));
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

    await check('a CONFIG syntax error lists the SyntaxError with its line first, then what it caused', async () => {
      const html = HTML.replace('    size: 5,   ', '    size: 5    ');
      assert.notEqual(html, HTML);
      const page = await open({ html, expectErrors: true });
      const items = await page.$$eval('[data-pz-fail=overlay] li', (l) => l.map((x) => x.textContent));
      assert.equal(items.length, 2, items.join(' | '));
      assert.match(items[0], /^line \d+: (Uncaught )?SyntaxError/);
      assert.match(items[1], /^ReferenceError: CONFIG is not defined/);
      await page.done();
    });

    await check('a page whose core block is missing still says what went wrong (the early trap), never a blank page', async () => {
      const html = HTML.replace(/<script id="pz-core">[\s\S]*?<\/script>/, '<script id="pz-core"></script>');
      const page = await open({ html, expectErrors: true });
      const m = await page.evaluate(() => ({ state: document.documentElement.dataset.state, role: document.getElementById('pz-app').getAttribute('role'), text: document.getElementById('pz-app').textContent }));
      assert.equal(m.state, 'error'); assert.equal(m.role, 'alert');
      assert.match(m.text, /^This puzzle couldn't start\. line \d+: (Uncaught )?ReferenceError: (PZ|Engine) is not defined/);
      await page.done();
    });

    await check('the optional story block: index.html has no PZ.story and no Story row; story.html plays a start card, a progress note and the ending before the win panel; Short lowers it', async () => {
      const bare = await open();
      assert.equal(await bare.evaluate(() => typeof PZ.story), 'undefined', 'no pz-story block, no PZ.story');
      await bare.click('[data-pz-action=settings]');
      await bare.waitForSelector('dialog[data-pz-dialog=settings][open]');
      assert.equal(await bare.locator('dialog[data-pz-dialog=settings] legend:has-text("Story")').count(), 0, 'no Story row without the block');
      await bare.keyboard.press('Escape');
      await bare.done();

      const context = await browser.newContext({ viewport: { width: 360, height: 760 } });
      const page = await open({ html: STORY_HTML, ctx: context });
      await page.waitForSelector('dialog[data-pz-dialog=custom][open]', { timeout: 5000 });
      const card = await page.evaluate(() => { const d = document.querySelector('dialog[open]'); return { h: d.querySelector('h2').textContent, text: d.textContent, focus: document.activeElement.textContent }; });
      assert.equal(card.h, 'Ada, the lamp keeper', 'the card is named by the cast');
      assert.match(card.text, /Every evening one small boat answers my lamp/);
      assert.equal(card.focus, 'Continue');
      const q = await qa(page);
      assert.match(q.puzzleId, /^shade-count:g1:5:l:sailboat$/, 'a story starts at its first level');
      assert.deepEqual([q.errors, q.warnings], [[], []]);
      assert.match(await page.evaluate(() => PZ.story.version), /^\d+\.\d+\.\d+/);
      await axe(page, 'story card');
      await page.click('dialog[data-pz-dialog=custom] button:has-text("Continue")');
      await page.waitForFunction(() => !document.querySelector('dialog[open]'));
      await page.click('[data-pz-action=settings]');
      await page.waitForSelector('dialog[data-pz-dialog=settings][open]');
      assert.equal(await page.locator('dialog[data-pz-dialog=settings] legend:has-text("Story")').count(), 1, 'the Story row is back with the block');
      await page.keyboard.press('Escape');
      await solve(page);
      await page.waitForSelector('dialog[data-pz-dialog=custom][open]', { timeout: 5000 });
      assert.match(await page.$eval('dialog[data-pz-dialog=custom]', (d) => d.textContent), /A sail, leaning into the wind/, 'the ending card');
      assert.equal(await page.locator('dialog[data-pz-dialog=win]').count(), 0, 'the win panel waits for the ending');
      await page.click('dialog[data-pz-dialog=custom] button:has-text("Continue")');
      await page.waitForSelector('dialog[data-pz-dialog=win][open]', { timeout: 5000 });
      const seen = await page.evaluate(() => JSON.parse(localStorage.getItem('pz.shade-count.story')).seen.sailboat);
      assert.deepEqual(seen, ['late-boat', 'late-half', 'late-home'], 'start, the progress note and the ending were each shown once');
      await page.keyboard.press('Escape');
      // Settings, Story: Short. The next level opens with its hook as a note (no card) and a reload shows nothing twice
      await page.click('[data-pz-action=settings]');
      await page.click('dialog[data-pz-dialog=settings] label:has-text("Short")');
      await page.keyboard.press('Escape');
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('pz.shade-count.prefs')).values.story), 'short');
      await page.goto(URL + '#l-crescent');
      await page.reload();
      await page.waitForFunction(() => document.documentElement.dataset.ready === '1' && /:l:crescent$/.test(__qa.puzzleId));
      await page.waitForFunction(() => (JSON.parse(localStorage.getItem('pz.shade-count.story')).seen.crescent || []).includes('short-hook'));
      assert.equal(await page.locator('dialog[open]').count(), 0, 'short mode shows no cards');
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
      await page.click('[data-pz-action=settings]');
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
