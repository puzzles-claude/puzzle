// First-contact audit (companion to best-in-class-web-puzzles.md, measurement [M1]).
// Loads each target in headless Chrome at a 390x844 touch phone viewport, once with
// prefers-color-scheme light and once dark, waits 4 s, then records: load time, request count,
// approximate transferred KB, hosts contacted, words on the page and above the fold, open
// dialogs, canvases, ARIA grid/live-region counts, horizontal overflow, viewport meta, and a
// screenshot per scheme. Works on https:// and file:// targets, so it can audit a built template.
// Usage: node best-in-class-web-puzzles.audit.js <outDir> <targets.json>
//   targets.json = [{"name":"my-template","url":"file:///abs/path/index.html"}, ...]
// Bytes: `kb` is wire bytes (CDP encodedDataLength, i.e. compressed transfer incl. headers) and
// `decodedKB` the uncompressed bodies. (The first version summed content-length where present and
// body length otherwise, a mix that overstated Tatham's Net page as 330 KB; fixed in verification.)
// Set CHROME_PATH to use an installed Chrome; otherwise Playwright's bundled Chromium is used.
// If `playwright` is not resolvable from here, run with NODE_PATH=<dir containing node_modules/playwright>.
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2];
const targets = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
function lum(rgb){ const m=(rgb||'').match(/\d+(\.\d+)?/g); if(!m) return null; const [r,g,b,a]=m.map(Number); if(a===0) return null; return Math.round(0.2126*r+0.7152*g+0.0722*b); }
(async () => {
  const browser = await chromium.launch(Object.assign({ args: ['--no-sandbox'] }, process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}));
  const results = [];
  for (const t of targets) {
    const r = { name: t.name, url: t.url };
    for (const scheme of ['light', 'dark']) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: scheme,
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
      const page = await ctx.newPage();
      let bytes = 0, decoded = 0, reqs = 0; const hosts = new Set();
      const cdp = await ctx.newCDPSession(page);   // Chromium only
      await cdp.send('Network.enable');
      cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; });
      cdp.on('Network.dataReceived', e => { decoded += e.dataLength; });
      page.on('request', req => { reqs++; try { hosts.add(new URL(req.url()).hostname); } catch (e) {} });      const t0 = Date.now(); let ok = true;
      try { await page.goto(t.url, { waitUntil: 'load', timeout: 30000 }); } catch (e) { ok = false; r[scheme+'_error'] = String(e).slice(0,120); }
      const loadMs = Date.now() - t0;
      await page.waitForTimeout(4000);
      const info = await page.evaluate(() => {
        const cs = el => el ? getComputedStyle(el) : null;
        const bodyBg = cs(document.body)?.backgroundColor; const htmlBg = cs(document.documentElement)?.backgroundColor;
        const txt = (document.body?.innerText || '');
        const words = txt.split(/\s+/).filter(Boolean).length;
        const vw = innerWidth, vh = innerHeight;
        // visible words above the fold
        let foldWords = 0;
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) { const n = walker.currentNode; const p = n.parentElement; if (!p) continue; const rr = p.getBoundingClientRect(); const st = getComputedStyle(p); if (rr.bottom > 0 && rr.top < vh && rr.width>0 && st.visibility!=='hidden' && st.display!=='none' && st.opacity!=='0') foldWords += n.textContent.split(/\s+/).filter(Boolean).length; }
        const dialogs = [...document.querySelectorAll('dialog[open],[role=dialog],[aria-modal=true]')].filter(d=>{const b=d.getBoundingClientRect();return b.width>0&&b.height>0;}).length;
        const canvases = [...document.querySelectorAll('canvas')].map(c=>{const b=c.getBoundingClientRect();return Math.round(b.width)+'x'+Math.round(b.height);});
        const aria = { grid: document.querySelectorAll('[role=grid]').length, gridcell: document.querySelectorAll('[role=gridcell]').length, live: document.querySelectorAll('[aria-live]').length, buttons: document.querySelectorAll('button,[role=button]').length };
        const hscroll = document.documentElement.scrollWidth > vw + 2;
        const metaVp = document.querySelector('meta[name=viewport]')?.content || '';
        const colorSchemeMeta = document.querySelector('meta[name=color-scheme]')?.content || '';
        return { bodyBg, htmlBg, words, foldWords, dialogs, canvases, aria, hscroll, metaVp, colorSchemeMeta, title: document.title, lang: document.documentElement.lang };
      }).catch(e => ({ err: String(e).slice(0,100) }));
      await page.screenshot({ path: `${out}/${t.name}-${scheme}.png` }).catch(()=>{});
      r[scheme] = { ok, loadMs, reqs, kb: Math.round(bytes/1024), decodedKB: Math.round(decoded/1024), hosts: [...hosts], ...info, bodyLum: lum(info.bodyBg), htmlLum: lum(info.htmlBg) };
      await ctx.close();
    }
    results.push(r);
    console.log(t.name, 'done');
  }
  fs.writeFileSync(`${out}/audit.json`, JSON.stringify(results, null, 1));
  await browser.close();
})();
