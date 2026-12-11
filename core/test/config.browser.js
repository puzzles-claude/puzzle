// timeout 120 node core/test/config.browser.js
// Real-browser checks of PZ.config in Playwright Chromium: the error overlay (ARIA, focus, keyboard, 44 px targets,
// 360 px layout, light/dark, axe), "Start fresh" scoping and its SecurityError path, guard() for sync, async and
// late errors (banner after ready, touch dismiss), the early trap, the empty state and the __qa contract.
// The fixture is served at https://pz.test/ through page.route, so storage behaves like a real origin.
'use strict';
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const CORE = path.join(__dirname, '..');
const AXE = path.join(__dirname, '..', '..', 'probes', 'qa-harness', 'node_modules', 'axe-core', 'axe.min.js');
const PAGE = 'https://pz.test/test/fixtures/config.html';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

let failures = 0, passes = 0;
function ok(cond, name, extra) {
  if (cond) { passes++; console.log('  ok   ' + name); } else { failures++; console.log('  FAIL ' + name + (extra !== undefined ? '  -> ' + JSON.stringify(extra) : '')); }
}

async function open(browser, scene, { width = 360, height = 740, scheme = 'light', touch = false, init } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, hasTouch: touch, isMobile: false });
  await context.route('https://pz.test/**', (route) => {
    const file = path.join(CORE, new URL(route.request().url()).pathname);
    if (!file.startsWith(CORE) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: 'not found' });
    return route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'text/plain', body: fs.readFileSync(file) });
  });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const log = { console: [], pageErrors: [] };
  page.on('console', (m) => { if (m.type() === 'error') log.console.push(m.text()); });
  page.on('pageerror', (e) => log.pageErrors.push(String(e.message)));
  await page.goto(PAGE + (scene ? '#' + scene : ''));
  await page.waitForSelector('html[data-ready="1"]', { timeout: 10000 });
  return { context, page, log };
}

const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
function contrast(a, b) {
  const L = (c) => { const [r, g, b2] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b2; };
  const [x, y] = [L(a), L(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
const lum = (c) => contrast(c, [0, 0, 0]);
async function colors(page, sel) {
  return page.$eval(sel, (el) => { const cs = getComputedStyle(el); return { bg: cs.backgroundColor, fg: cs.color }; });
}
async function noOverflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
}
async function axe(page) {
  if (!fs.existsSync(AXE)) return { skipped: true, violations: [] };
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return { violations: r.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target.join(' ')) })) };
  });
}
const qaTypes = (q) => typeof q.ready === 'boolean' && typeof q.state === 'string' && (q.puzzleId === null || typeof q.puzzleId === 'string')
  && (q.size === null || (Number.isInteger(q.size.rows) && Number.isInteger(q.size.cols))) && Number.isInteger(q.moves)
  && q.caps && typeof q.caps === 'object' && Array.isArray(q.errors) && q.errors.every((e) => typeof e === 'string')
  && Array.isArray(q.warnings) && q.version && 'core' in q.version && 'game' in q.version && 'gen' in q.version;

const BAD_ERRORS = [
  'CONFIG.id is missing. It must be lowercase letters, digits and dashes.',
  'CONFIG.title must be text of 1 to 40 characters. It is "".',
  'CONFIG.size (board size) must be a whole number from 4 to 12. It is 15.',
  'CONFIG.level must be one of "easy", "medium", "hard". It is "hrad". Did you mean "hard"?',
];

async function main() {
  const browser = await chromium.launch();
  try {
    // ---------------------------------------------------------------- bad CONFIG: overlay, light, 360 px
    console.log('bad CONFIG -> overlay (light, 360 px)');
    {
      const { context, page, log } = await open(browser, 'bad');
      const html = await page.evaluate(() => ({ state: document.documentElement.dataset.state, ready: document.documentElement.dataset.ready }));
      ok(html.state === 'error' && html.ready === '1', 'html[data-state=error][data-ready=1]', html);
      const ov = await page.$('#pz-app > section[role="alert"][data-pz-fail="overlay"]');
      ok(!!ov, 'overlay is a section role=alert data-pz-fail=overlay inside #pz-app');
      ok(await page.$$eval('#pz-app > *', (n) => n.length) === 1, 'overlay replaced the contents of #pz-app');
      const focus = await page.evaluate(() => ({ tag: document.activeElement.tagName, text: document.activeElement.textContent, tabindex: document.activeElement.getAttribute('tabindex') }));
      ok(focus.tag === 'H2' && focus.text === "Garden Path couldn't start" && focus.tabindex === '-1', 'heading has focus (tabindex=-1) and names the game', focus);
      const lead = await page.$eval('[data-pz-fail] p', (p) => p.textContent);
      ok(lead.startsWith('Something in its settings or code needs a fix.'), 'lead line');
      const items = await page.$$eval('[data-pz-fail] ul li', (l) => l.map((x) => x.textContent));
      ok(JSON.stringify(items) === JSON.stringify(BAD_ERRORS), 'list shows each readable message', items);
      const det = await page.$eval('[data-pz-fail] details', (d) => ({ open: d.open, summary: d.querySelector('summary').textContent, pre: d.querySelector('pre').textContent }));
      ok(!det.open && det.summary === 'Technical details' && det.pre.includes('PZ.config 0.2.1'), 'closed <details> with technical details', det);
      const sh = await page.$eval('[data-pz-fail] summary', (x) => x.getBoundingClientRect().height);
      ok(sh >= 44, 'summary target is at least 44 px tall', sh);
      const btns = await page.$$eval('[data-pz-fail] button', (b) => b.map((x) => ({ t: x.textContent, h: x.getBoundingClientRect().height, w: x.getBoundingClientRect().width, type: x.type })));
      ok(btns.map((b) => b.t).join('|') === 'Copy for Claude|Try again|Start fresh', 'buttons: Copy for Claude (0.2.1, under the list), Try again, Start fresh', btns);
      ok(btns.every((b) => b.h >= 44 && b.w >= 44 && b.type === 'button'), 'buttons are at least 44x44 px', btns);
      ok(await noOverflow(page), 'no horizontal scroll at 360 px');
      const q = await page.evaluate(() => window.__qa);
      ok(qaTypes(q), '__qa has the documented fields and types', q);
      ok(q.state === 'error' && q.ready === true && BAD_ERRORS.every((e) => q.errors.includes(e)), '__qa.errors holds the messages', q.errors);
      ok(q.warnings.includes('CONFIG.theem is not a setting this game reads. Did you mean "theme"?'), '__qa.warnings holds the unknown key hint', q.warnings);
      const c = await colors(page, '[data-pz-fail]');
      ok(lum(rgb(c.bg)) > lum(rgb(c.fg)) && contrast(rgb(c.bg), rgb(c.fg)) >= 4.5, 'light: dark text on light panel, contrast >= 4.5', c);
      // keyboard: Tab from the heading reaches Copy for Claude, summary, Try again, Start fresh; the focus ring is visible and >= 3:1
      await page.keyboard.press('Tab');
      ok(await page.evaluate(() => document.activeElement.textContent) === 'Copy for Claude', 'Tab 1 -> Copy for Claude');
      await page.keyboard.press('Tab');
      ok(await page.evaluate(() => document.activeElement.tagName) === 'SUMMARY', 'Tab 2 -> summary');
      await page.keyboard.press('Enter');
      ok(await page.$eval('[data-pz-fail] details', (d) => d.open), 'Enter opens the details');
      await page.keyboard.press('Tab');
      const ring = await page.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return { t: a.textContent, fv: a.matches(':focus-visible'), style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), color: cs.outlineColor, bg: getComputedStyle(a.closest('[data-pz-fail]')).backgroundColor }; });
      ok(ring.t === 'Try again' && ring.fv && ring.style === 'solid' && ring.width >= 2, 'Tab 3 -> Try again with a solid focus-visible ring', ring);
      ok(contrast(rgb(ring.color), rgb(ring.bg)) >= 3, 'focus ring contrast >= 3:1 on the panel (light)', ring);
      ok(await noOverflow(page), 'open details still fit at 360 px');
      const a = await axe(page);
      ok(a.violations.length === 0, 'axe (WCAG 2.2 AA tags): no violations on the overlay, light' + (a.skipped ? ' (axe missing: skipped)' : ''), a.violations);
      ok(log.pageErrors.length === 0, 'no uncaught page errors', log.pageErrors);
      ok(log.console.some((t) => t.startsWith('PZ.config:')), 'fail() logs to console.error for developers');

      // Start fresh, by keyboard: removes only pz.garden.* keys, then reloads
      await page.evaluate(() => {
        for (const k of ['pz.garden.save', 'pz.garden.prefs', 'pz.gardenia.save', 'pz.other.save', 'theirs']) localStorage.setItem(k, '1');
        window.__marker = 1;
      });
      await page.keyboard.press('Tab');
      ok(await page.evaluate(() => document.activeElement.textContent) === 'Start fresh', 'Tab 4 -> Start fresh');
      await Promise.all([page.waitForEvent('load'), page.keyboard.press('Enter')]);
      await page.waitForSelector('html[data-ready="1"]');
      const keys = await page.evaluate(() => ({ keys: Object.keys(localStorage).sort(), marker: window.__marker }));
      ok(JSON.stringify(keys.keys) === JSON.stringify(['pz.gardenia.save', 'pz.other.save', 'theirs']), 'Start fresh removed only pz.garden.* (other keys survive)', keys.keys);
      ok(keys.marker === undefined, 'Start fresh reloaded the page');
      // Try again by pointer: reloads
      await page.evaluate(() => { window.__marker = 2; });
      await Promise.all([page.waitForEvent('load'), page.click('button >> text="Try again"')]);
      await page.waitForSelector('html[data-ready="1"]');
      ok(await page.evaluate(() => window.__marker) === undefined, 'Try again reloads the page');
      await context.close();
    }

    // ---------------------------------------------------------------- inside a frame that blocks focus without a click
    console.log('overlay inside a frame with focus-without-user-activation none (like the viewer)');
    {
      const context = await browser.newContext({ viewport: { width: 400, height: 760 } });
      const msgs = [];
      await context.route('https://pz.test/**', (route) => {
        const u = new URL(route.request().url());
        if (u.pathname === '/__viewer') return route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>viewer</title><iframe title="artifact" allow="focus-without-user-activation \'none\'" style="width:360px;height:700px;border:0" src="/test/fixtures/config.html#bad"></iframe>' });
        return route.fulfill({ status: 200, contentType: TYPES[path.extname(u.pathname)] || 'text/plain', body: fs.readFileSync(path.join(CORE, u.pathname)) });
      });
      const page = await context.newPage();
      page.on('console', (m) => msgs.push(m.type() + ': ' + m.text()));
      await page.goto('https://pz.test/__viewer');
      const frame = page.frames().find((f) => f.url().includes('config.html'));
      await frame.waitForSelector('html[data-ready="1"]');
      const st = await frame.evaluate(() => ({ overlay: !!document.querySelector('[data-pz-fail=overlay]'), active: document.activeElement.tagName, allows: (document.permissionsPolicy || document.featurePolicy).allowsFeature('focus-without-user-activation') }));
      ok(st.overlay && st.allows === false, 'the frame policy refuses focus and the overlay is still drawn', st);
      ok(!msgs.some((m) => /Permissions policy violation/.test(m)), 'no "Permissions policy violation" console error (focus() is skipped)', msgs.filter((m) => !m.includes('PZ.config:')));
      await frame.click('button >> text="Try again"');
      await frame.waitForSelector('html[data-ready="1"]');
      await context.close();
    }

    // ---------------------------------------------------------------- dark: OS dark, platform data-theme overrides
    console.log('overlay in dark mode');
    {
      const { context, page } = await open(browser, 'bad', { scheme: 'dark' });
      let c = await colors(page, '[data-pz-fail]');
      ok(lum(rgb(c.bg)) < lum(rgb(c.fg)) && contrast(rgb(c.bg), rgb(c.fg)) >= 4.5, 'prefers-color-scheme dark: light text on dark panel, contrast >= 4.5', c);
      for (let i = 0; i < 3; i++) await page.keyboard.press('Tab'); // Copy for Claude, summary, Try again
      const ring = await page.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return { t: a.textContent, color: cs.outlineColor, bg: getComputedStyle(a.closest('[data-pz-fail]')).backgroundColor }; });
      ok(ring.t === 'Try again' && contrast(rgb(ring.color), rgb(ring.bg)) >= 3, 'focus ring contrast >= 3:1 on the panel (dark)', ring);
      const a = await axe(page);
      ok(a.violations.length === 0, 'axe: no violations on the overlay, dark', a.violations);
      await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
      c = await colors(page, '[data-pz-fail]');
      ok(lum(rgb(c.bg)) > lum(rgb(c.fg)), 'html[data-theme=light] wins over an OS dark preference', c);
      await context.close();
      const l = await open(browser, 'bad', { scheme: 'light' });
      await l.page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
      c = await colors(l.page, '[data-pz-fail]');
      ok(lum(rgb(c.bg)) < lum(rgb(c.fg)) && contrast(rgb(c.bg), rgb(c.fg)) >= 4.5, 'html[data-theme=dark] wins over an OS light preference', c);
      const b = await l.page.$eval('[data-pz-fail] button', (x) => { const cs = getComputedStyle(x); return { bg: cs.backgroundColor, fg: cs.color }; });
      ok(contrast(rgb(b.bg), rgb(b.fg)) >= 4.5, 'dark: button text contrast >= 4.5', b);
      const a2 = await axe(l.page);
      ok(a2.violations.length === 0, 'axe: no violations with data-theme=dark', a2.violations);
      await l.context.close();
    }

    // ---------------------------------------------------------------- guard: sync throw and rejected promise
    console.log('guard: sync throw, rejected promise');
    {
      const { context, page, log } = await open(browser, 'throw', { width: 1240, height: 800 });
      const items = await page.$$eval('[data-pz-fail=overlay] li', (l) => l.map((x) => x.textContent));
      ok(items.length === 1 && /^TypeError: Cannot read properties of null/.test(items[0]), 'sync TypeError in main -> overlay with the message', items);
      const pre = await page.$eval('[data-pz-fail] details pre', (p) => p.textContent);
      ok(/at main/.test(pre), 'details hold the stack trace', pre.slice(0, 200));
      ok(await page.$$eval('[data-pz-fail] button', (b) => b.map((x) => x.textContent).join('|')) === 'Copy for Claude|Try again|Start fresh', 'Start fresh offered: app remembered from load()');
      ok(await page.evaluate(() => document.documentElement.dataset.state) === 'error', 'data-state=error');
      ok(log.pageErrors.length === 0, 'guard caught it (no uncaught page error)', log.pageErrors);
      await context.close();
    }
    {
      const { context, page, log } = await open(browser, 'reject');
      const items = await page.$$eval('[data-pz-fail=overlay] li', (l) => l.map((x) => x.textContent));
      ok(JSON.stringify(items) === JSON.stringify(['Error: async start failed']), 'rejected promise from main -> overlay', items);
      await page.waitForTimeout(100);
      ok(log.pageErrors.length === 0, 'no unhandledrejection escapes guard', log.pageErrors);
      ok(await page.evaluate(() => window.__qa.errors.length) === 1, 'recorded once in __qa.errors');
      await context.close();
    }

    // ---------------------------------------------------------------- good: ready, then late errors -> banner
    console.log('good CONFIG -> playing; late errors -> banner (touch)');
    {
      const { context, page, log } = await open(browser, 'good', { touch: true });
      const q = await page.evaluate(() => window.__qa);
      ok(qaTypes(q), '__qa has the documented fields and types', q);
      ok(q.ready === true && q.state === 'playing' && q.puzzleId === 'fixture-1' && q.size.rows === 4 && q.size.cols === 4 && q.moves === 0
        && q.version.game === '0.0.1' && q.version.gen === 1 && q.version.core === null && q.errors.length === 0, '__qa after ready', q);
      ok(await page.evaluate(() => document.documentElement.dataset.state) === 'playing', 'data-state=playing');
      ok(log.console.length === 0 && log.pageErrors.length === 0, 'a good start logs no errors', log);
      ok(!(await page.$('style[data-pz-css=config]')), 'no CSS injected until it is needed');
      await page.tap('#break');
      await page.waitForSelector('[data-pz-fail=banner]');
      const ban = await page.$eval('[data-pz-fail=banner]', (b) => ({ role: b.getAttribute('role'), text: b.querySelector('p').textContent, btns: [...b.querySelectorAll('button')].map((x) => ({ t: x.textContent, h: x.getBoundingClientRect().height })), first: b.parentNode.firstElementChild === b }));
      ok(ban.role === 'alert' && ban.text === 'Something went wrong. Reloading may fix it.' && ban.first, 'banner role=alert at the top of #pz-app', ban);
      ok(ban.btns.map((b) => b.t).join('|') === 'Reload|Dismiss' && ban.btns.every((b) => b.h >= 44), 'banner buttons Reload and Dismiss, 44 px tall', ban.btns);
      ok(await page.$$eval('.board button', (b) => b.length) === 16, 'the game stays on screen');
      ok(!(await page.$('[data-pz-fail=overlay]')), 'no overlay after ready');
      ok(await page.evaluate(() => document.documentElement.dataset.state) === 'playing', 'state stays playing');
      ok(await page.evaluate(() => window.__qa.errors.includes('Error: timer broke after ready')), 'late error recorded in __qa.errors');
      ok(await page.evaluate(() => document.activeElement.id) === 'break', 'the banner does not steal focus');
      await page.tap('#break');
      await page.evaluate(() => { Promise.reject(new Error('late reject')); });
      await page.waitForFunction(() => window.__qa.errors.includes('Error: late reject'));
      ok(await page.$$eval('[data-pz-fail=banner]', (b) => b.length) === 1, 'one banner, however many errors');
      const ro = await page.evaluate(() => {
        const before = window.__qa.errors.length;
        window.dispatchEvent(new ErrorEvent('error', { message: 'ResizeObserver loop completed with undelivered notifications.' }));
        return { before, after: window.__qa.errors.length };
      });
      ok(ro.before === ro.after, 'ResizeObserver loop noise is ignored', ro);
      ok(await noOverflow(page), 'banner fits at 360 px');
      const a = await axe(page);
      ok(a.violations.length === 0, 'axe: no violations with the banner', a.violations);
      await page.tap('[data-pz-fail=banner] button >> text="Dismiss"');
      ok(!(await page.$('[data-pz-fail=banner]')), 'touch tap on Dismiss removes the banner');
      ok(await page.$$eval('style[data-pz-css=config]', (s) => s.length) === 1 && await page.$eval('style[data-pz-css=config]', (s) => s.textContent.startsWith('@layer pz{')), 'CSS injected once, inside @layer pz');
      // regression: the same error again (here: every animation frame) does not bring a dismissed banner back
      await page.tap('#break');
      await page.waitForTimeout(150);
      ok(!(await page.$('[data-pz-fail=banner]')), 'regression: a repeat of a recorded error does not re-open the banner');
      const spin = await page.evaluate(() => new Promise((done) => {
        let n = 0;
        const f = () => { if (++n > 40) return done({ n, banners: document.querySelectorAll('[data-pz-fail=banner]').length }); requestAnimationFrame(f); if (n === 2) document.querySelector('[data-pz-fail=banner] button:last-child').click(); throw new Error('frame broke after ready'); };
        requestAnimationFrame(f);
      }));
      ok(spin.banners === 0, 'regression: Dismiss works while an error repeats on every frame', spin);
      const recorded = await page.evaluate(() => window.__qa.errors.filter((e) => e === 'Error: frame broke after ready').length);
      ok(recorded === 1, 'regression: a per-frame error is recorded once in __qa.errors', recorded);
      // regression: dismissing by keyboard returns focus to where the player was, not to <body>
      await page.focus('#break2');
      await page.keyboard.press('Enter');
      await page.waitForSelector('[data-pz-fail=banner]');
      ok(await page.evaluate(() => document.activeElement.id) === 'break2', 'a new error shows the banner without taking focus');
      await page.focus('[data-pz-fail=banner] button >> text="Dismiss"');
      await page.keyboard.press('Enter');
      const back = await page.evaluate(() => ({ id: document.activeElement.id, banner: !!document.querySelector('[data-pz-fail=banner]') }));
      ok(!back.banner && back.id === 'break2', 'regression: keyboard Dismiss returns focus to the element focused before the banner', back);
      // keyboard path for a new banner: Reload reloads
      await page.evaluate(() => { setTimeout(() => { throw new Error('third fault'); }, 0); });
      await page.waitForSelector('[data-pz-fail=banner]');
      await page.evaluate(() => { window.__marker = 3; });
      await page.focus('[data-pz-fail=banner] button >> text="Reload"');
      await Promise.all([page.waitForEvent('load'), page.keyboard.press('Space')]);
      await page.waitForSelector('html[data-ready="1"]');
      ok(await page.evaluate(() => window.__marker) === undefined && !(await page.$('[data-pz-fail]')), 'banner Reload (Space key) reloads to a clean game');
      ok(log.pageErrors.every((e) => /timer broke after ready|late reject|frame broke after ready|second fault|third fault/.test(e)), 'only the deliberate errors escaped as page errors', log.pageErrors);
      await context.close();
    }

    // ---------------------------------------------------------------- early trap
    console.log('early-trap errors');
    {
      const { context, page } = await open(browser, 'early');
      const q = await page.evaluate(() => window.__qa);
      ok(q.errors.length === 1 && /missingFunctionBeforeCore/.test(q.errors[0]), 'an error before core loads appears in __qa.errors', q.errors);
      ok(q.state === 'playing' && !(await page.$('[data-pz-fail]')), 'it does not block a game that starts fine');
      await context.close();
    }

    // ---------------------------------------------------------------- regressions found in review
    console.log('regression: a typo in a CONFIG script shows its SyntaxError in the overlay, not only "CONFIG is not defined"');
    {
      const { context, page } = await open(browser, 'syntax');
      const items = await page.$$eval('[data-pz-fail=overlay] li', (l) => l.map((x) => x.textContent));
      ok(items.length === 1 && /SyntaxError/.test(items[0]), 'the early SyntaxError is listed, without the ReferenceError it caused (0.2.1)', items);
      await context.close();
    }
    console.log('regression: an animation frame that throws on every frame before ready');
    {
      const { context, page } = await open(browser, 'loop');
      await page.waitForFunction(() => window.__frames >= 60, null, { timeout: 5000 });
      const st = await page.evaluate(() => ({ lis: document.querySelectorAll('[data-pz-fail=overlay] li').length, errors: window.__qa.errors.length }));
      ok(st.lis === 1 && st.errors === 1, 'one list item and one __qa error, not one per frame', st);
      await context.close();
    }
    console.log('regression: ready() after the overlay');
    {
      const { context, page } = await open(browser, 'late-ready');
      await page.waitForFunction(() => window.__readyCalled === true, null, { timeout: 5000 });
      const st = await page.evaluate(() => ({ state: document.documentElement.dataset.state, qa: window.__qa.state, overlay: !!document.querySelector('[data-pz-fail=overlay]') }));
      ok(st.overlay && st.state === 'error' && st.qa === 'error', 'data-state stays "error" while the overlay is on screen', st);
      const redraw = await page.evaluate(() => { // the game draws over the overlay and calls ready() again: normal life resumes
        document.getElementById('pz-app').replaceChildren(Object.assign(document.createElement('p'), { textContent: 'redrawn' }));
        PZ.config.ready('playing');
        setTimeout(() => { throw new Error('after redraw'); }, 0);
        return new Promise((r) => setTimeout(() => r({ state: document.documentElement.dataset.state, banner: !!document.querySelector('[data-pz-fail=banner]'), overlay: !!document.querySelector('[data-pz-fail=overlay]') }), 100));
      });
      ok(redraw.state === 'playing' && redraw.banner && !redraw.overlay, 'once the game replaces the overlay, ready() works and later errors get the banner', redraw);
      await context.close();
    }
    console.log('regression: load() failing outside guard after ready');
    {
      const { context, page, log } = await open(browser, 'stop-later');
      await page.waitForFunction(() => window.__qa.errors.length >= 2, null, { timeout: 5000 });
      await page.waitForTimeout(100);
      ok(!!(await page.$('[data-pz-fail=banner]')), 'the banner shows');
      ok(!log.pageErrors.some((e) => /PZ\.config stopped/.test(e)) && !log.console.some((t) => /PZ\.config stopped/.test(t)), 'STOP does not escape as an uncaught error', log);
      await context.close();
    }
    console.log('regression: guard() in <head>, before <body> exists');
    {
      const context = await browser.newContext({ viewport: { width: 360, height: 740 } });
      await context.route('https://pz.test/**', (route) => {
        const u = new URL(route.request().url());
        if (u.pathname === '/__head') return route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>head</title><script src="/src/config.js"></script><script>PZ.config.guard(function main() { document.getElementById("pz-app").textContent = "x"; });</script></head><body><main id="pz-app"></main></body></html>' });
        return route.fulfill({ status: 200, contentType: TYPES[path.extname(u.pathname)] || 'text/plain', body: fs.readFileSync(path.join(CORE, u.pathname)) });
      });
      const page = await context.newPage();
      await page.goto('https://pz.test/__head');
      await page.waitForSelector('html[data-ready="1"]');
      await page.waitForLoadState('domcontentloaded');
      const items = await page.$$eval('#pz-app > [data-pz-fail=overlay] li', (l) => l.map((x) => x.textContent));
      ok(items.length === 1 && /^TypeError/.test(items[0]), 'the overlay is drawn once the body exists (no blank page)', items);
      await context.close();
    }

    console.log('regression: the QA harness sets its own window.__qa before any page script (probes/qa-harness/qa.js)');
    {
      const init = () => { window.__qa = { csp: [], blocked: [], random: 0 }; window.__harness = window.__qa; };
      const { context, page, log } = await open(browser, 'bad', { init });
      const st = await page.evaluate(() => ({ same: window.__qa === window.__harness, csp: Array.isArray(window.__qa.csp), state: window.__qa.state, errors: window.__qa.errors.length, overlay: !!document.querySelector('[data-pz-fail=overlay]') }));
      ok(st.same && st.csp && st.state === 'error' && st.errors === 4 && st.overlay, 'config adopts and completes the harness object; the overlay still shows', st);
      ok(log.pageErrors.length === 0, 'no uncaught error', log.pageErrors);
      await context.close();
      const g = await open(browser, 'good', { init });
      ok(await g.page.evaluate(() => window.__qa === window.__harness && window.__qa.state === 'playing' && document.documentElement.dataset.state === 'playing'), 'a good game reaches playing under the harness');
      await g.context.close();
    }

    // ---------------------------------------------------------------- empty state
    console.log('empty state');
    {
      const { context, page } = await open(browser, 'empty');
      const e = await page.$eval('#pz-app > .pz-empty', (s) => ({ tag: s.tagName, role: s.getAttribute('role'), h: s.querySelector('h2').textContent, p: s.querySelector('p').textContent, b: s.querySelector('button').textContent, bh: s.querySelector('button').getBoundingClientRect().height }));
      ok(e.tag === 'SECTION' && e.role === null && e.h === 'Nothing to play yet' && e.p === 'Add puzzles to CONTENT at the top of the file.', 'heading and paragraph, not an alert', e);
      ok(e.b === 'Load the sample puzzles' && e.bh >= 44, 'action button, 44 px tall', e);
      await page.keyboard.press('Tab');
      ok(await page.evaluate(() => document.activeElement.textContent) === 'Load the sample puzzles', 'keyboard reaches the action');
      await page.keyboard.press('Enter');
      ok(await page.evaluate(() => window.__sampled) === true, 'Enter runs action.run');
      ok(await page.evaluate(() => document.documentElement.dataset.state) === 'playing', 'the game decides the state (playing)');
      const a = await axe(page);
      ok(a.violations.length === 0, 'axe: no violations on the empty state', a.violations);
      await context.close();
    }

    // ---------------------------------------------------------------- long message at 360 px
    console.log('long message at 360 px');
    {
      const { context, page } = await open(browser, 'long', { width: 360 });
      ok(await noOverflow(page), 'a 300-character value wraps without horizontal scroll');
      await context.close();
    }

    // ---------------------------------------------------------------- storage throws SecurityError
    console.log('sandbox: localStorage throws SecurityError');
    {
      const init = () => { Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('The operation is insecure.', 'SecurityError'); } }); };
      const { context, page, log } = await open(browser, 'bad', { init });
      ok(!!(await page.$('[data-pz-fail=overlay]')), 'overlay still shows');
      await page.evaluate(() => { window.__marker = 4; });
      await Promise.all([page.waitForEvent('load'), page.click('button >> text="Start fresh"')]);
      await page.waitForSelector('html[data-ready="1"]');
      ok(await page.evaluate(() => window.__marker) === undefined, 'Start fresh still reloads');
      ok(log.pageErrors.length === 0, 'no uncaught error from blocked storage', log.pageErrors);
      await context.close();
    }

    // ---------------------------------------------------------------- PZ.state.storage soft dependency
    console.log('Start fresh uses PZ.state.storage when present');
    {
      const { context, page } = await open(browser, 'state');
      ok(!!(await page.$('[data-pz-fail=overlay]')), 'overlay (bad CONFIG, stand-in PZ.state.storage)');
      await page.evaluate(() => { localStorage.setItem('pz.garden.save', '1'); });
      await Promise.all([page.waitForEvent('load'), page.click('button >> text="Start fresh"')]);
      await page.waitForSelector('html[data-ready="1"]');
      const r = await page.evaluate(() => ({ cleared: sessionStorage.getItem('cleared'), kept: localStorage.getItem('pz.garden.save') }));
      ok(r.cleared === 'pz.garden.' && r.kept === '1', 'Start fresh called PZ.state.storage.clear("pz.garden.") instead of touching localStorage', r);
      await context.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${passes} passed, ${failures} failed`);
  process.exit(failures ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
