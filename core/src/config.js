/* PZ.config: checks CONFIG with readable messages, shows an error overlay instead of a blank page, and owns the QA
 * contract (window.__qa, html[data-ready], html[data-state]). Contract: core/API.md §3.1.
 * API
 *   check(value, spec, {name='CONFIG', strict}) -> {ok, value (frozen, defaults filled), errors, warnings}
 *     spec = {field: rule} or one rule. Rule: type (string|number|int|bool|array|object|color|any), required, default, min,
 *     max, enum, pattern, hint, items, props, unique (true|'key'), label, example, check(v, root) -> 'must ...'|undefined
 *   load(value, spec, {name, strict, title, app, story}) -> frozen value; on errors fail() and throw STOP
 *     (with PZ.story and a story, story errors go to __qa.errors and play goes on); value.text is the text map
 *   fail(errors, {title, app, details}): overlay (with Copy for Claude) before ready(), banner after; guard(fn) -> fn()
 *   empty(el, {title, text, action}) -> HTMLElement; qa(patch) -> window.__qa; ready(state = 'playing')
 *   text(section, base, own) -> base, then CONFIG.text[section], then own (API.md §2.10); near(word, list); STOP, TEXT
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: core/API.md §3.1; research/engineering/qa-automation.md §3-4; procedural-theming.code.js validate();
 * research/platform/remix-architecture.md F3 and F5 (the shape and the messages); SYNTHESIS C1 and §10 row 11 */
(function (PZ) {
  'use strict';
  if (PZ.config) return void console.warn('PZ.config loaded twice');
  const version = '0.2.1';
  const TEXT = Object.freeze({ // CONFIG.text.config overrides these, like every module's words (text() below)
    heading: (title) => (title || 'This puzzle') + " couldn't start",
    lead: 'Something in its settings or code needs a fix. If you made this copy, the list below says what to change.',
    details: 'Technical details', retry: 'Try again', fresh: 'Start fresh',
    banner: 'Something went wrong. Reloading may fix it.', reload: 'Reload', dismiss: 'Dismiss',
    empty: 'Nothing to play yet', emptyText: 'Add puzzles to CONTENT at the top of the file.',
    syntax: 'This is usually a missing comma, quote or bracket near that line.',
    claude: 'Copy for Claude', copied: 'Copied', select: 'Select the text below and copy it',
    ask: 'Please fix these problems in my puzzle page (they are in CONFIG at the top of the file):',
  });
  const STOP = Object.freeze(Object.assign(new Error('PZ.config stopped; the overlay says why'), { code: 'pz-stop' }));
  const isObj = (v) => !!v && typeof v == 'object' && !Array.isArray(v);
  const plain = (v) => { const p = Object.getPrototypeOf(v); return !p || !Object.getPrototypeOf(p); }; // {} or Object.create(null), not Date/Map/class
  const seg = typeof Intl == 'object' && Intl.Segmenter ? new Intl.Segmenter() : null;
  const chars = (s) => (/^[ -~]*$/.test(s) ? s.length : seg ? [...seg.segment(s)].length : [...s].length); // "❤️" and "é" are 1 character
  const TYPES = { // type: [test, words used in messages]
    string: [(v) => typeof v == 'string', 'text'], number: [Number.isFinite, 'a number'],
    int: [Number.isInteger, 'a whole number'], bool: [(v) => typeof v == 'boolean', 'true or false'],
    array: [Array.isArray, 'a list'], object: [isObj, 'an object'], any: [() => true, 'any value'],
    color: [(v) => typeof v == 'string' && /^(#([\da-f]{3}){1,2}|oklch\(\s*[\d.]+%?\s+[\d.]+\s+[\d.]+(deg)?\s*\))$/i.test(v), 'a colour like "#3a7bd5"'],
  };
  const msg = (e) => { try { return e && e.message ? (e.name ? e.name + ': ' : '') + e.message : String(e); } catch { return 'Unknown error'; } };
  const many = (n, unit) => n + (unit ? ' ' + unit + (n == 1 ? '' : 's') : '');
  const show = (v) => (typeof v == 'string' ? JSON.stringify(v.length > 40 ? v.slice(0, 40) + '…' : v)
    : Array.isArray(v) ? 'a list of ' + many(v.length, 'item') : typeof v == 'object' && v ? 'an object' : typeof v == 'function' ? 'a function' : String(v));
  function words(r) { // 'a whole number from 4 to 12', 'text of at most 1 character'
    if (r.hint || r.enum) return r.hint || 'one of ' + r.enum.map((x) => JSON.stringify(x)).join(', ');
    const u = { string: 'character', array: 'item' }[r.type], lo = r.min != null, hi = r.max != null;
    return TYPES[r.type || 'any'][1] + (lo && hi ? (u ? ' of ' : ' from ') + r.min + ' to ' + many(r.max, u)
      : lo ? ' of at least ' + many(r.min, u) : hi ? ' of at most ' + many(r.max, u) : '');
  }
  function near(s, list) { // ' Did you mean "x"?' for the closest spelling within 2 edits (Levenshtein)
    let best = '', bestD = 3;
    for (const c of list) {
      const a = s.toLowerCase(), b = String(c).toLowerCase();
      if (Math.abs(a.length - b.length) > 2) continue;
      let row = [...Array(b.length + 1).keys()];
      for (let i = 1; i <= a.length; i++) {
        const next = [i];
        for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] != b[j - 1]));
        row = next;
      }
      const d = row[b.length];
      if (d < bestD && d * 2 <= Math.max(a.length, b.length)) { best = c; bestD = d; }
    }
    return best ? ` Did you mean ${JSON.stringify(best)}?` : '';
  }

  // ---- core's words (API.md §2.10): a module's TEXT, then CONFIG.text[section] (load() reads it), then the call's own
  // text. Nested objects merge; a string given where TEXT has a function becomes one ('{0}' is its first argument).
  let said = {};
  function join(a, b) {
    if (!isObj(b)) return a;
    const o = { ...a };
    for (const k in b) {
      const v = b[k], d = a[k];
      if (v !== undefined) o[k] = isObj(d) && isObj(v) ? join(d, v) : typeof d == 'function' && typeof v == 'string' ? (...x) => v.replace(/\{(\d)\}/g, (m, i) => x[i]) : v;
    }
    return o;
  }
  function text(id, base, own) { // text(map) sets the page's map, as load() does from CONFIG.text
    if (isObj(id)) return void (said = id);
    return join(join(base || {}, said[id]), own);
  }

  function check(value, spec, opts = {}) {
    const errors = [], warnings = [], later = [], seen = new Set(), name = opts.name ?? 'CONFIG';
    let n = 0, out;
    const err = (m) => ++n <= 50 && errors.push(m);
    const warn = (m) => (opts.strict ? err(m) : warnings.length < 50 && warnings.push(m));
    const get = (v, k, p) => { try { return v[k]; } catch (e) { err(`${p} could not be read (${msg(e)}).`); } };
    function walk(v, r, p) { // returns a clean frozen copy of v, or undefined
      const at = (p || 'The value') + (r.label ? ` (${r.label})` : ''), type = r.type || 'any';
      const t = Object.hasOwn(TYPES, type) && TYPES[type];
      if (!t) throw new TypeError(`unknown type for ${p} (got ${r.type})`);
      if (v === undefined) {
        if (r.default !== undefined) return r.default === null ? null : walk(r.default, r, p); // a copy, nested defaults filled
        const key = /\.([\w$]+)$/.exec(p); // 'CONFIG.title' -> 'title: '; list items and the root have no name
        if (r.required) err(`${at} is missing. ` + ('example' in r ? `Add one, for example: ${key ? key[1] + ': ' : ''}${JSON.stringify(r.example)}.` : `It must be ${words(r)}.`));
        return;
      }
      const len = typeof v == 'number' ? v : typeof v == 'string' ? chars(v) : Array.isArray(v) ? v.length : NaN;
      if (!t[0](v) || len < r.min || len > r.max || (r.enum && !r.enum.includes(v)) || (r.pattern && !new RegExp(r.pattern).test(v))) {
        return void err(`${at} must be ${words(r)}. It is ${show(v)}.` + (r.enum && typeof v == 'string' ? near(v, r.enum) : ''));
      }
      let copy = v;
      if (v && typeof v == 'object' && (Array.isArray(v) || r.props || plain(v))) {
        if (seen.has(v)) return void err(`${at} contains itself, so it can't be copied.`);
        seen.add(v);
        const P = r.props, keys = P ? Object.keys(P) : [], sub = (k) => (p ? p + '.' + k : k);
        const put = (k, rule, path) => { copy[k] = walk(get(v, k, path), rule, path); };
        if (Array.isArray(v)) {
          copy = [];
          for (let i = 0; i < v.length; i++) put(i, r.items || {}, `${p}[${i}]`);
          const u = r.unique, used = new Set();
          if (u) copy.forEach((x, i) => { // unique: true compares whole items, 'key' compares item[key]
            const k = JSON.stringify(u === true ? x : x && x[u]);
            if (k && used.has(k)) err(`${p}[${i}]${u === true ? '' : '.' + u} repeats ${show(JSON.parse(k))}. Each one must be different.`);
            used.add(k);
          });
        } else {
          copy = {};
          keys.forEach((k) => put(k, P[k], sub(k)));
          for (const k of Object.keys(v)) {
            if (!P) { if (k != '__proto__') put(k, {}, sub(k)); } else if (!keys.includes(k)) warn(`${sub(k)} is not a setting this game reads.${near(k, keys) || ' Fix: delete it, or check its spelling.'}`);
          }
          for (const k of Object.keys(copy)) if (copy[k] === undefined) delete copy[k];
        }
        seen.delete(v);
        Object.freeze(copy);
      }
      if (r.check) later.push([r.check, copy, at]);
      return copy;
    }
    try {
      out = walk(value, typeof spec.type == 'string' ? spec : { type: 'object', required: true, props: spec }, name);
      for (const [fn, v, at] of n ? [] : later) { // custom checks run only when nothing else is wrong
        let m;
        try { m = fn(v, out); } catch (e) { m = `could not be checked (${msg(e)}).`; }
        if (m != null && m !== false && typeof m != 'string') m = `could not be checked (check() must return a message or nothing (got ${show(m)})).`;
        if (m) err(at + ' ' + m);
      }
    } catch (e) { err(`${name || 'The value'} could not be checked (${msg(e)}).`); }
    if (n > 50) errors.push(`…and ${n - 50} more.`);
    const r = { ok: !n, value: n ? null : out, errors, warnings };
    if (!n && PZ.story && opts.story !== false && isObj(out) && out.story !== undefined) r.story = PZ.story.check(out, opts.story || {});
    return r;
  }

  // ---- QA page contract: window.__qa, html[data-ready], html[data-state] ----
  let memo = null, live = false, failed = false, overlay = null, last = null, hooked = false, app = null, early = [];
  const logged = new Set();
  function news(list) { // each message is recorded and shown once, 100 at most, so an error thrown
    const out = [];     // on every animation frame cannot flood memory, the overlay or a screen reader
    for (const m of list) if (!logged.has(m) && logged.size < 100 && !(/^ReferenceError/.test(m) && /SyntaxError/.test([...logged]))) { logged.add(m); out.push(m); } // after a syntax error, "X is not defined" is its echo
    return out;
  }
  const win = () => (typeof window == 'object' && typeof document == 'object' && window ? window : null);
  function qa(patch) {
    const w = win(), base = { ready: false, state: 'loading', puzzleId: null, size: null, moves: 0, caps: {}, errors: [], warnings: [],
      version: { core: PZ.coreVersion || null, game: null, gen: null }, resizes: [] };
    let q = w ? w.__qa : memo;
    if (!q || typeof q != 'object') { q = {}; if (w) w.__qa = q; else memo = q; }
    for (const k in base) if (!(k in q)) q[k] = base[k]; // a QA harness may set its own __qa first: keep it, add our fields
    for (const k in patch) q[k] = isObj(q[k]) && isObj(patch[k]) ? { ...q[k], ...patch[k] } : patch[k];
    if (w) { const d = w.document.documentElement.dataset; d.state = q.state; if (q.ready) d.ready = '1'; else delete d.ready; }
    return q;
  }
  function ready(state = 'playing') {
    if (failed && (!overlay || overlay.isConnected)) return; // while the error overlay is up, the page stays 'error'
    failed = false; live = true; qa({ ready: true, state });
  }
  function load(value, spec, opts = {}) {
    if (isObj(value) && isObj(value.text)) said = value.text; // the overlay speaks the owner's language too
    const r = check(value, spec, opts), s = r.story;
    app = opts.app || app;
    const log = (k, l) => { if (l.length) { console[k == 'errors' ? 'error' : 'warn'](l.join('\n')); qa()[k].push(...l); } };
    log('warnings', r.warnings);
    if (s) { log('errors', s.errors); log('warnings', s.warnings); } // story errors: story off, play on
    if (!r.ok) { fail(r.errors, opts); throw STOP; }
    return r.value;
  }
  function guard(fn) {
    const w = win();
    last = fn;
    if (w && !hooked) { // once: copy the early trap's errors (the overlay lists them first), then route window errors to fail()
      hooked = true;
      const hint = (m) => (/SyntaxError/.test(m) && !/comma/i.test(m) ? m + ' ' + text('config', TEXT).syntax : m); // remix-architecture F5: a typo names its likely cause
      qa().errors.push(...(early = news([].concat(w.__pzErrors || []).map(String).map(hint))));
      const route = (e, x) => { if (x === STOP) e.preventDefault(); else fail(x); }; // STOP outside guard: no "Uncaught" noise
      w.addEventListener('error', (e) => /ResizeObserver loop/.test(e.message) || route(e, e.error || e.message));
      w.addEventListener('unhandledrejection', (e) => route(e, e.reason));
      w.addEventListener('resize', () => { const r = qa().resizes; if (r.length < 20) r.push([Math.round(performance.now()), w.innerWidth, w.innerHeight]); });
    }
    try {
      const r = fn();
      return r && typeof r.then == 'function' ? Promise.resolve(r).catch(fail) : r;
    } catch (e) { fail(e); }
  }

  // ---- DOM: overlay, banner, empty state (textContent only) ----
  const CSS = '@layer pz{.pz-note{box-sizing:border-box;max-width:40rem;margin:1rem auto;padding:1rem;border:2px solid var(--pz-edge,GrayText);'
    + 'border-radius:var(--pz-radius,14px);background:var(--pz-surface,Canvas);color:var(--pz-ink,CanvasText);font:1rem/1.5 var(--pz-font,system-ui);'
    + 'overflow-wrap:anywhere;color-scheme:light dark}[data-theme=light] .pz-note{color-scheme:light}[data-theme=dark] .pz-note{color-scheme:dark}'
    + '.pz-note pre{white-space:pre-wrap;font-size:.8rem}.pz-note summary{padding:.65rem 0;cursor:pointer}'
    + '.pz-note button{min-height:44px;margin:.5rem .5rem 0 0;padding:0 1rem;font:inherit}'
    + '.pz-note :focus-visible{outline:var(--pz-focus-w,3px) solid var(--pz-focus,CanvasText);outline-offset:2px}'
    + '[data-pz-fail=banner]{position:sticky;top:0;z-index:9;max-width:none;margin:0}}';
  function el(tag, text, attrs, ...kids) {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    e.append(...kids);
    return e;
  }
  const btn = (text, fn) => { const b = el('button', text, { type: 'button' }); b.onclick = fn; return b; };
  const root = () => document.getElementById('pz-app') || document.body;
  function styles() {
    if (!document.querySelector('[data-pz-css=config]')) (document.head || document.body).append(el('style', CSS, { 'data-pz-css': 'config' }));
  }
  function reload() { // if the frame refuses to reload, re-run the guarded main on a cleared root
    try { location.reload(); } catch (_) {
      live = failed = false; logged.clear(); qa({ ready: false, state: 'loading' }); root().replaceChildren(); if (last) guard(last);
    }
  }
  function fresh() { // removes only this game's pz.<app>.* keys, then reloads
    const pre = 'pz.' + app + '.', S = PZ.state && PZ.state.storage;
    try { if (S) S.clear(pre); else for (const k of Object.keys(localStorage)) if (k.startsWith(pre)) localStorage.removeItem(k); } catch { /* blocked */ }
    reload();
  }

  function fail(error, opts = {}) {
    if (error === STOP) return;
    const all = [].concat(error), list = news(all.map(msg));
    app = opts.app || app;
    if (!list.length && (live || failed)) return; // a repeat: already recorded and shown
    console.error('PZ.config:', ...all);
    qa().errors.push(...list);
    if (!live) { failed = true; qa({ ready: true, state: 'error' }); } // data-ready even if drawing fails, so harnesses never hang
    if (!win()) return;
    if (!document.body) return void document.addEventListener('DOMContentLoaded', () => draw(list, all, opts), { once: true });
    draw(list, all, opts);
  }
  function draw(list, all, opts) {
    try {
      styles();
      const T = text('config', TEXT);
      const r = root(), ul = r.querySelector('[data-pz-fail=overlay] ul');
      if (live) { // after ready(): one banner, the game stays on screen, and focus stays where it is
        if (r.querySelector('[data-pz-fail=banner]')) return;
        const back = document.activeElement;
        const b = el('div', null, { role: 'alert', 'data-pz-fail': 'banner', class: 'pz-note' }, el('p', T.banner), btn(T.reload, reload));
        b.append(btn(T.dismiss, () => { // a keyboard player goes back to where they were, not to <body>
          const inside = b.contains(document.activeElement);
          b.remove();
          if (inside && back && back.isConnected && back !== document.body) back.focus();
        }));
        return void r.prepend(b);
      }
      const items = early.concat(list).map((m) => el('li', m));
      early = [];
      if (ul) return void ul.append(...items);
      const h = el('h2', T.heading(opts.title), { tabindex: '-1' });
      const tech = all.map((x) => x && x.stack).concat(opts.details, `PZ.config ${version}; ${navigator.userAgent}`).filter(Boolean).join('\n\n');
      const pre = el('pre', null, { hidden: '' }), c = btn(T.claude, () => { // Copy for Claude: the owner pastes the list into a chat; no clipboard: select the text
        const t = pre.textContent = T.ask + '\n' + [...s.querySelectorAll('li')].map((li) => '- ' + li.textContent).join('\n'), say = (k) => { c.textContent = T[k]; pre.hidden = k == 'copied'; };
        Promise.resolve().then(() => navigator.clipboard.writeText(t)).then(() => say('copied'), () => say('select'));
      });
      c.className = 'pz-copy-claude'; // a page's own copy of this button (the 0.2.0 template) sees it and stands down
      const s = el('section', null, { role: 'alert', 'data-pz-fail': 'overlay', class: 'pz-note' }, h, el('p', T.lead),
        el('ul', null, null, ...items), c, pre, el('details', null, null, el('summary', T.details), el('pre', tech)), btn(T.retry, reload));
      if (app) s.append(btn(T.fresh, fresh));
      r.replaceChildren(overlay = s);
      const policy = document.permissionsPolicy || document.featurePolicy; // the viewer frame refuses focus() before a click
      if (!policy || policy.allowsFeature('focus-without-user-activation') || navigator.userActivation?.isActive) h.focus();
    } catch (e) { console.error('PZ.config.fail could not draw', e); }
  }
  function empty(target, opts = {}) {
    styles();
    const T = text('config', TEXT), box = el('section', null, { class: 'pz-note pz-empty' }, el('h2', opts.title || T.empty), el('p', opts.text || T.emptyText));
    if (opts.action) box.append(btn(opts.action.label, opts.action.run));
    target.replaceChildren(box);
    return box;
  }

  PZ.config = Object.freeze({ version, check, load, fail, guard, empty, qa, ready, near, text, STOP, TEXT });
})(globalThis.PZ = globalThis.PZ || {});
