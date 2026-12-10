/* accessibility.check.js -- automated checks for accessibility.demo.html (Playwright + axe-core).
 *
 * Usage:  AXE=/path/to/axe.min.js node accessibility.check.js
 *         (npm i axe-core@4.14.1 somewhere; Playwright must be resolvable, e.g. NODE_PATH=/opt/node-tools/node_modules)
 * Prints one JSON report. Exit code 1 if any hard expectation fails.
 * Automated checks find a subset of problems; the manual screen-reader passes in accessibility.md are still required.
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const AXE = process.env.AXE || require.resolve('axe-core/axe.min.js');
const ROOT = __dirname;
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const out = { env: {}, checks: [], failures: [] };
const expect = (ok, name, detail) => { out.checks.push({ name, ok: !!ok, detail }); if (!ok) out.failures.push(name); };

function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript' };
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/frame-parent.html') { // parent on one origin, demo in a cross-origin iframe
      const allow = u.searchParams.get('allow');
      const src = `http://127.0.0.1:${srv.address().port}/accessibility.demo.html`;
      res.writeHead(200, { 'content-type': 'text/html' });
      return res.end(`<!doctype html><html lang="en"><title>p</title><iframe title="demo" id="f" style="width:800px;height:900px" sandbox="allow-scripts allow-same-origin" ${allow ? `allow="${allow}"` : ''} src="${src}"></iframe>`);
    }
    const f = path.join(ROOT, path.normalize(u.pathname).replace(/^[/\\]+/, ''));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok(srv)));
}

async function axe(page, opts) {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async (o) => {
    const r = await window.axe.run(document, o);
    const pick = (a) => a.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes[0] && v.nodes[0].target.join(' ') }));
    return { version: window.axe.version, violations: pick(r.violations), incomplete: pick(r.incomplete), passes: r.passes.map((p) => p.id) };
  }, opts);
}
const live = (page) => page.evaluate(() => [...document.querySelectorAll('.a11y-sr')].map((e) => e.textContent));
const active = (page) => page.evaluate(() => { const a = document.activeElement; return a ? { role: a.getAttribute('role'), label: a.getAttribute('aria-label'), text: a.textContent, tab: a.tabIndex } : null; });

(async () => {
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  out.env.browser = browser.version();
  const ctx = await browser.newContext({ viewport: { width: 1240, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(base + '/accessibility.demo.html');

  // ---- 1. axe-core on the demo: default rule set, then WCAG 2.2 AA tags, in light, dark and phone width
  const axeDefault = await axe(page, {});
  out.env.axe = axeDefault.version;
  out.axeDefault = { violations: axeDefault.violations, targetSizeRan: axeDefault.passes.includes('target-size') || axeDefault.incomplete.some((v) => v.id === 'target-size') || axeDefault.violations.some((v) => v.id === 'target-size') };
  const axeTags = await axe(page, { runOnly: { type: 'tag', values: TAGS } });
  out.axeTags = { violations: axeTags.violations, incomplete: axeTags.incomplete, targetSizeRan: axeTags.passes.includes('target-size') || axeTags.incomplete.some((v) => v.id === 'target-size') };
  expect(axeTags.violations.length === 0, 'axe: no violations (WCAG 2.2 AA + best practice), light, 1240px', axeTags.violations);
  for (const [theme, width] of [['dark', 1240], ['light', 360], ['dark', 360]]) {
    const p = await ctx.newPage();
    await p.setViewportSize({ width, height: 800 });
    await p.goto(base + '/accessibility.demo.html');
    await p.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
    const r = await axe(p, { runOnly: { type: 'tag', values: TAGS } });
    expect(r.violations.length === 0, `axe: no violations, ${theme}, ${width}px`, r.violations);
    await p.close();
  }

  // ---- 2. accessibility tree as Chrome exposes it
  out.ariaSnapshot = (await page.locator('#n-host').ariaSnapshot()).split('\n').slice(0, 8);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Accessibility.enable');
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const cellsAX = nodes.filter((n) => n.role && n.role.value === 'gridcell').slice(0, 4).map((n) => ({
    name: n.name && n.name.value, props: (n.properties || []).filter((p) => ['readonly', 'invalid', 'focusable'].includes(p.name)).map((p) => p.name + '=' + JSON.stringify(p.value.value)) }));
  out.axCells = cellsAX;
  expect(cellsAX[0].name === '1, given, row 1, column 1' && cellsAX[0].props.includes('readonly=true'), 'AX: given cell name and readonly', cellsAX[0]);
  const rowsAX = nodes.filter((n) => n.role && n.role.value === 'row').length;
  expect(rowsAX === 9, 'AX: 4 + 5 rows exposed', rowsAX);

  // ---- 3. keyboard: one tab stop, APG keys, edge feedback, values, readouts, undo, no trap
  await page.reload();
  let tabs = 0, a = null;
  for (; tabs < 30; tabs++) { await page.keyboard.press('Tab'); a = await active(page); if (a && a.role === 'gridcell') break; }
  expect(a && a.label === '1, given, row 1, column 1', 'Tab reaches the board on its first cell', { tabs: tabs + 1, a });
  await page.keyboard.press('ArrowLeft');
  expect((await live(page))[0] === 'Edge of board', 'Left at column 1 says "Edge of board"', await live(page));
  await page.keyboard.press('ArrowLeft');
  const again = (await live(page))[0];
  expect(again === 'Edge of board\u00a0', 'a repeated message changes (no-break space) so it is spoken again', JSON.stringify(again));
  await page.keyboard.press('ArrowRight');
  a = await active(page);
  expect(a.label === 'blank, row 1, column 2' && a.tab === 0, 'Right moves focus and the tab stop', a);
  await page.keyboard.press('2');
  a = await active(page);
  expect(a.label === '2, row 1, column 2' && (await live(page))[0] === '2 placed', 'typing 2 sets the value and announces it', { a, live: await live(page) });
  await page.keyboard.press('End');
  await page.keyboard.press('3');
  expect((await live(page))[0] === 'Given cell, cannot change', 'given cell refuses edits with a message', await live(page));
  await page.keyboard.press('r');
  expect((await live(page))[0] === 'Row 1: 1, 2, blank, 4', 'R reads the row', await live(page));
  await page.keyboard.press('g');
  expect((await live(page))[0] === 'Box: blank, 4, 1, blank. Missing: 2, 3', 'G reads the 2x2 box with missing numbers', await live(page));
  await page.keyboard.press('Control+Home');
  await page.keyboard.press('n');
  a = await active(page);
  expect(a.label === 'blank, row 1, column 3', 'N jumps to the next empty cell', a);
  await page.keyboard.press('Control+End');
  a = await active(page);
  expect(a.label === '1, given, row 4, column 4', 'Ctrl+End goes to the last cell', a);
  await page.keyboard.press('Control+z');
  expect(await page.evaluate(() => window.__demo.grid[0][1]) === 0 && (await live(page))[0] === 'Undone', 'Ctrl+Z undoes through the same command path', await live(page));
  await page.keyboard.press('Tab');
  a = await page.evaluate(() => document.activeElement.textContent);
  expect(a === '1', 'Tab leaves the board to the next control (no keyboard trap)', a);
  await page.keyboard.press('Shift+Tab');
  a = await active(page);
  expect(a.label === '1, given, row 4, column 4', 'Shift+Tab returns to the last cell used (roving tabindex)', a);
  const scrolled = await page.evaluate(() => window.scrollY);
  await page.keyboard.press('Space');
  expect(await page.evaluate(() => window.scrollY) === scrolled, 'Space on a cell does not scroll the page', scrolled);

  // ---- 4. pointer: tap selects, pad acts on the selected cell
  await page.locator('#n-host [data-r="2"][data-c="2"]').click();
  a = await active(page);
  expect(a.label === 'blank, row 3, column 3' && a.tab === 0, 'a click moves focus and the tab stop', a);
  await page.locator('[data-v="3"]').click();
  expect(await page.evaluate(() => window.__demo.grid[2][2]) === 3 && (await live(page))[0] === '3 placed', 'number pad acts on the selected cell', await live(page));
  await page.locator('#n-check').click();
  const checkMsg = (await live(page))[0];
  expect(/^Not quite: 1 cell is wrong/.test(checkMsg), 'Check reports a count, marks the cell', checkMsg);
  const badCell = await page.evaluate(() => { const e = document.querySelector('#n-host [data-r="2"][data-c="2"]'); return { label: e.getAttribute('aria-label'), invalid: e.getAttribute('aria-invalid'), border: getComputedStyle(e).borderTopStyle }; });
  expect(badCell.invalid === 'true' && /wrong/.test(badCell.label) && badCell.border === 'dashed', 'wrong cell: aria-invalid + words + dashed border', badCell);

  // ---- 5. drag-paint commits on pointer-up as one undo step; Escape cancels mid-stroke
  const box = async (r, c) => { const b = await page.locator(`#s-host [data-r="${r}"][data-c="${c}"]`).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  let [x, y] = await box(0, 0);
  await page.mouse.move(x, y); await page.mouse.down();
  for (const c of [1, 2, 3]) { const [x2, y2] = await box(0, c); await page.mouse.move(x2, y2, { steps: 4 }); }
  const midStroke = await page.evaluate(() => window.__demo.S[0].filter((v) => v === 1).length);
  await page.mouse.up();
  const afterUp = await page.evaluate(() => window.__demo.S[0].filter((v) => v === 1).length);
  expect(midStroke === 0 && afterUp === 4, 'stroke previews while dragging and commits 4 cells on pointer-up', { midStroke, afterUp });
  await page.keyboard.press('Control+z');
  expect(await page.evaluate(() => window.__demo.S[0].filter((v) => v === 1).length) === 0, 'one Ctrl+Z undoes the whole stroke');
  [x, y] = await box(1, 0);
  await page.mouse.move(x, y); await page.mouse.down();
  const [x3, y3] = await box(1, 3); await page.mouse.move(x3, y3, { steps: 8 });
  await page.keyboard.press('Escape'); await page.mouse.up();
  expect(await page.evaluate(() => window.__demo.S[1].filter((v) => v === 1).length) === 0 && (await live(page))[0] === 'Stroke cancelled', 'Escape during a stroke cancels it (WCAG 2.5.2 abort)', await live(page));
  await page.locator('#s-host [data-r="4"][data-c="0"]').click();
  await page.keyboard.press('Shift+ArrowRight'); await page.keyboard.press('Shift+ArrowRight');
  expect(await page.evaluate(() => window.__demo.S[4].slice(0, 3).join('')) === '111', 'tap then Shift+Arrow paints along the row', await page.evaluate(() => window.__demo.S[4].join('')));
  await page.locator('#s-mode').click();
  await page.locator('#s-host [data-r="3"][data-c="3"]').click();
  expect(await page.evaluate(() => window.__demo.S[3][3]) === 2, 'Mark mode makes a tap place a dot (no long-press or right-click needed)', await page.evaluate(() => window.__demo.S.map((r) => r.join('')).join('/')));

  // ---- 6. sizes, reflow, text spacing
  for (const w of [320, 360, 1240]) {
    const p = await ctx.newPage();
    await p.setViewportSize({ width: w, height: 800 });
    await p.goto(base + '/accessibility.demo.html');
    const m = await p.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      n: document.querySelector('#n-host .a11y-cell').getBoundingClientRect().width,
      s: document.querySelector('#s-host .a11y-cell').getBoundingClientRect().width,
      minButton: Math.min(...[...document.querySelectorAll('button')].map((b) => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height))),
    }));
    out['size' + w] = m;
    expect(m.scrollW <= w, `no horizontal page scroll at ${w}px (reflow)`, m);
    expect(Math.min(m.n, m.s) >= 44 && m.minButton >= 44, `cells and buttons at least 44px at ${w}px`, m);
    await p.close();
  }
  const spacing = await page.evaluate(() => {
    const s = document.createElement('style');
    s.textContent = '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';
    document.head.appendChild(s);
    const clipped = [...document.querySelectorAll('.a11y-cell, button')].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).length;
    s.remove(); return clipped;
  });
  expect(spacing === 0, 'WCAG 1.4.12 text spacing: no clipped cells or buttons', spacing);

  // ---- 7. reduced motion and forced colors
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.a11y-cell')).transitionDuration) === '0s', 'prefers-reduced-motion removes cell transitions');
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' });
  await page.waitForTimeout(400); // let the 120 ms background transition finish before reading colours
  await page.locator('#n-host [data-r="0"][data-c="1"]').focus();
  await page.keyboard.press('ArrowRight'); // keyboard-initiated focus so :focus-visible matches
  const fc = await page.evaluate(() => {
    const f = document.activeElement, cs = getComputedStyle(f);
    const filled = document.querySelector('#s-host .is-filled'), fs = filled && getComputedStyle(filled);
    const probe = document.createElement('div'); probe.style.color = 'Highlight'; document.body.appendChild(probe);
    const hl = getComputedStyle(probe).color; probe.style.color = 'CanvasText'; const ct = getComputedStyle(probe).color; probe.remove();
    return { outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor, highlight: hl, filledBg: fs && fs.backgroundColor, canvasText: ct, boxShadow: cs.boxShadow };
  });
  out.forcedColors = fc;
  expect(/^solid 3px/.test(fc.outline) && fc.outline.endsWith(fc.highlight), 'forced colors: focus ring stays, in Highlight', fc);
  expect(fc.filledBg === fc.canvasText, 'forced colors: shaded cells stay visible (CanvasText)', fc);
  // added in verification: box-shadow is not drawn in forced colours, so the selected cell needs an outline
  // while focus is on a pad button
  await page.locator('#n-host [data-r="2"][data-c="2"]').click();
  await page.locator('#n-check').focus();
  const fcCur = await page.evaluate(() => { const cs = getComputedStyle(document.querySelector('#n-host .is-current')); return { outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor, boxShadow: cs.boxShadow }; });
  expect(!/^none/.test(fcCur.outline), 'forced colors: the selected cell stays marked while a pad button has focus', fcCur);
  await page.emulateMedia({ forcedColors: 'none' });

  // added in verification: the error mark on a wrong *shaded* cell must keep 3:1 against the fill (WCAG 1.4.11)
  {
    const lum = (rgb) => { const v = rgb.match(/\d+(\.\d+)?/g).slice(0, 3).map((x) => { const c = x / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const ratio = (a, b) => { const A = lum(a), B = lum(b); return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05); };
    const res = {};
    for (const t of ['light', 'dark']) {
      const m = await page.evaluate((th) => {
        document.documentElement.setAttribute('data-theme', th);
        const c = document.querySelector('#s-host .a11y-cell'); c.style.transition = 'none'; c.classList.add('is-filled', 'is-bad');
        const r = { bg: getComputedStyle(c).backgroundColor, mark: getComputedStyle(c, '::after').color };
        c.classList.remove('is-filled', 'is-bad'); c.style.transition = ''; return r;
      }, t);
      res[t] = +ratio(m.bg, m.mark).toFixed(2);
    }
    await page.evaluate(() => document.documentElement.removeAttribute('data-theme'));
    expect(res.light >= 3 && res.dark >= 3, 'error mark on a shaded cell has at least 3:1 contrast (light, dark)', res);
  }

  // ---- 8. resolved theme colours, for the contrast table in the report
  out.colors = {};
  for (const t of ['light', 'dark']) {
    await page.evaluate((th) => document.documentElement.setAttribute('data-theme', th), t);
    out.colors[t] = await page.evaluate(() => {
      const cs = getComputedStyle(document.documentElement), o = {};
      for (const k of ['bg', 'fg', 'line', 'given', 'fill', 'onfill', 'focus', 'halo', 'bad', 'preview']) o[k] = cs.getPropertyValue('--a11y-' + k).trim();
      return o;
    });
  }

  // ---- 8b. player reading options: coordinates before / A1 style, edge feedback as sound only
  {
    const p = await ctx.newPage();
    await p.goto(base + '/accessibility.demo.html');
    await p.locator('summary').click(); // the options live in a closed <details>, as a player would find them
    await p.selectOption('#opt-coords', 'before');
    await p.selectOption('#opt-style', 'a1');
    const lab = await p.evaluate(() => document.querySelector('#n-host [data-r="0"][data-c="0"]').getAttribute('aria-label'));
    expect(lab === 'A1, 1, given', 'setting: position spoken first, A1 style', lab);
    await p.selectOption('#opt-edge', 'sound');
    await p.locator('#n-host [data-r="0"][data-c="0"]').focus();
    const before = await live(p);
    await p.keyboard.press('ArrowLeft');
    const r = { cues: await p.evaluate(() => window.__demo.cues), liveBefore: before, liveAfter: await live(p) };
    expect(r.cues === 1 && JSON.stringify(r.liveBefore) === JSON.stringify(r.liveAfter), 'setting: edge feedback as a sound only (no speech)', r);
    await p.close();
  }

  // ---- 9. ariaNotify and the cross-origin artifact-like frame
  out.ariaNotify = await page.evaluate(() => ({ document: typeof document.ariaNotify, element: typeof Element.prototype.ariaNotify,
    topAllowed: document.featurePolicy ? document.featurePolicy.allowsFeature('aria-notify') : 'no featurePolicy' }));
  for (const allow of ['', 'aria-notify']) {
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${srv.address().port}/frame-parent.html${allow ? '?allow=' + allow : ''}`);
    const fr = p.frame({ url: /accessibility\.demo\.html/ });
    await fr.waitForSelector('.a11y-cell');
    out.ariaNotify['iframe allow="' + allow + '"'] = await fr.evaluate(() => (document.featurePolicy ? document.featurePolicy.allowsFeature('aria-notify') : 'no featurePolicy'));
    await p.close();
  }

  // ---- 10. what axe can and cannot see: a deliberately broken board (seeded defects)
  const naive = await ctx.newPage();
  await naive.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width, user-scalable=no"><title>naive</title>
  <style>.b{display:grid;grid-template-columns:repeat(4,16px);gap:0}.c{width:16px;height:16px;color:#aaa;background:#fff;font-size:10px}
  .ok{background:#4caf50}.no{background:#f44336}.c:focus{outline:none}</style></head><body>
  <div class="b">${Array.from({ length: 16 }, (_, i) => `<div class="c ${i === 1 ? 'ok' : i === 2 ? 'no' : ''}" onclick="this.textContent='1'">${i % 3 ? '' : '2'}</div>`).join('')}</div>
  <div role="gridcell" tabindex="0">orphan cell</div>
  <button><svg width="16" height="16"><path d="M0 0h16v16z"/></svg></button>
  <span tabindex="0" onclick="">Check</span>
  <div aria-live="polite" style="display:none" id="s"></div></body></html>`);
  const nr = await axe(naive, { runOnly: { type: 'tag', values: TAGS } });
  out.naive = nr.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes})`);
  out.naiveIncomplete = nr.incomplete.map((v) => v.id);
  await naive.close();

  out.pageErrors = errors;
  expect(errors.length === 0, 'no page errors', errors);
  await browser.close(); srv.close();
  out.summary = `${out.checks.filter((c) => c.ok).length}/${out.checks.length} checks passed`;
  console.log(JSON.stringify(out, null, 1));
  process.exit(out.failures.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
