/*! == CODES pz-codes 0.2.0-pre inline sha256:de8de9017322d247 == Shared @puzzle codes code. Do not edit; to upgrade, replace this whole block.
 * @puzzle codes block 0.2.0-pre, built dev. Module: codes 0.1.0. Optional: only pages with puzzle codes, #routes, share links, save codes or a days-played count (PZ.codes)
 * carry it, after <script id="pz-core">. Contract: core/API.md §3.11; the module header lists its API. In-body comments are stripped; core/src has them.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 * MIT, @puzzle
 */
/* ---- core/src/codes.js ---- */
/* PZ.codes: codes and links, the optional pz-codes block: puzzle codes, #routes and share links, save codes for the
 * Transfer settings row, cell encodings, and the days-played count a daily page shows. Contract: core/API.md §3.11.
 * API
 *   make(len = 6) -> 'K7M2QX'; parse(text, len?) -> {ok, code, reason}; format(code, group = 3) -> 'K7M-2QX';
 *     toInt(code), fromInt(n, len)   Crockford base32 and a check character that catches every one-character typo
 *   route.parse/format/get/set(name, arg)/clear/subscribe(fn)/RESERVED/MAX   plain #name-arg only (<= 120 chars, else null)
 *   link(base, route) -> 'https://.../#p-K7M2QX' | null   base is CONFIG.shareUrl
 *   exportCode(data, {app, version}) -> 'PZ1....'; importCode(code, {app, version, migrations}) -> {ok, data, reason}
 *   streak(record, dayNo, {maxFreezes, earnFreezeEvery, repairDays, look}) -> {record, event, played (days in the last 30)}
 *   cells.encode(values 0-35) / decode(s, length?); row(kit): the Transfer row PZ.shell draws (internal); TEXT, version
 * Needs PZ.state for importCode and PZ.shell for the row.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
(function (PZ) {
  'use strict';
  if (PZ.codes) { console.warn('PZ.codes loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, T = RangeError) => new T('PZ.codes.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const isInt = Number.isInteger;
  const report = (x) => { console.error(x); try { PZ.config.qa().errors.push(String(x)); } catch { } };
  const checkApp = (fn, app) => { if (typeof app != 'string' || !/^[a-z0-9-]{2,32}$/.test(app)) throw err(fn, 'app must match /^[a-z0-9-]{2,32}$/', app, TypeError); };
  const TEXT = Object.freeze({ copyCode: 'Copy save code', pasteCode: 'Paste save code', paste: 'Paste the save code here', load: 'Load',
    loaded: 'Progress loaded', badCode: "That code didn't work. Check that all of it was copied." });

  const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', lenOk = (n) => isInt(n) && n >= 2 && n <= 10;
  const check = (body) => A[[...body].reduce((s, ch, i) => s + A.indexOf(ch) * (2 * i + 1), 0) % 32];
  let lcg = 0;
  function rand5() {
    try { return crypto.getRandomValues(new Uint32Array(1))[0] >>> 27; } catch (e) {
      return (lcg = Math.imul(lcg || (globalThis.performance || Date).now() * 1e3 | 1, 1664525) + 1013904223 >>> 0) >>> 27;
    }
  }
  const code = {
    make(len = 6) {
      if (!lenOk(len)) throw err('make', 'len must be 2 to 10', len);
      let b = '';
      while (b.length < len - 1) b += A[rand5()];
      return b + check(b);
    },
    parse(text, len) {
      if (len != null && !lenOk(len)) throw err('parse', 'len must be 2 to 10', len);
      const t = String(text ?? '').replace(/[\s-]/g, '').replace(/[a-z]/g, (ch) => ch.toUpperCase())
        .replace(/O/g, '0').replace(/[IL]/g, '1');
      const reason = !t ? 'empty'
        : [...t].some((ch) => !A.includes(ch)) ? 'chars'
        : (len == null ? !lenOk(t.length) : t.length !== len) ? 'length'
        : check(t.slice(0, -1)) !== t.slice(-1) ? 'check' : null;
      return { ok: !reason, code: reason ? null : t, reason };
    },
    format(c, group = 3) {
      if (typeof c !== 'string') throw err('format', 'code must be a string', c, TypeError);
      if (!(isInt(group) && group > 0)) throw err('format', 'group must be an integer above 0', group);
      return (c.match(RegExp('.{1,' + group + '}', 'g')) || []).join('-');
    },
    toInt(c) { const p = code.parse(c); return p.ok ? [...p.code.slice(0, -1)].reduce((n, ch) => n * 32 + A.indexOf(ch), 0) : null; },
    fromInt(n, len = 6) {
      if (!lenOk(len) || !(isInt(n) && n >= 0 && n < 32 ** (len - 1))) throw err('fromInt', 'need 0 <= n < 32^(len-1)', n);
      let b = '';
      for (let i = 1; i < len; i++, n = Math.floor(n / 32)) b = A[n % 32] + b;
      return b + check(b);
    },
  };

  const RESERVED = Object.freeze(['settings', 'sidebar', 'customize', 'upgrade', 'downloads', 'comment']), MAX = 120;
  function parse(hash) {
    const raw = String(hash ?? '').replace(/^#/, ''), [name, ...arg] = raw.split('-');
    const ok = raw.length <= MAX && /^[a-z0-9]+(-[a-z0-9]+)*$/i.test(raw) && !RESERVED.includes(name.toLowerCase());
    return ok ? { name, arg: arg.join('-'), raw } : null;
  }
  function format(name, arg) {
    if (typeof name !== 'string' && typeof name !== 'number') return null;
    const h = '#' + name + (arg == null || arg === '' ? '' : '-' + arg), p = parse(h);
    return p && p.name === String(name) ? h : null;
  }
  const loc = () => typeof location !== 'undefined', echoes = [], subs = new Set();
  const listen = () => typeof addEventListener === 'function' && addEventListener('hashchange', onHash);
  function onHash(e) {
    const h = (/#.+/.exec(e.newURL || location.href) || [''])[0], i = echoes.indexOf(h);
    if (i >= 0) return void echoes.splice(i, 1);
    subs.forEach((fn) => { try { fn(parse(h)); } catch (x) { report(x); } });
  }
  function go(h) { try { listen(); echoes.push(h); location.hash = h; return true; } catch (e) { echoes.pop(); return false; } }
  const route = Object.freeze({
    RESERVED, MAX, parse, format,
    get: () => loc() ? parse(location.hash) : null,
    set(name, arg) { const h = format(name, arg); return !!h && loc() && (location.hash === h || go(h)); },
    clear() { if (loc() && location.hash) go(''); },
    subscribe(fn) {
      if (typeof fn !== 'function') throw err('route.subscribe', 'fn must be a function', fn, TypeError);
      listen(); subs.add(fn);
      return () => { subs.delete(fn); };
    },
  });
  function link(base, r) {
    const p = typeof r === 'string' ? parse(r) : r ? parse(format(r.name, r.arg)) : null;
    try { const u = new URL(base); u.hash = ''; return p && u.protocol === 'https:' ? u.href + '#' + p.raw : null; } catch (e) { return null; }
  }

  const fnv = (s) => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); return (x >>> 0).toString(36); };
  function exportCode(data, { app, version = 1 } = {}) {
    checkApp('exportCode', app);
    let bin = '';
    for (const b of new TextEncoder().encode(JSON.stringify({ app, v: version, data }))) bin += String.fromCharCode(b);
    const body = 'PZ1.' + app + '.' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return body + '.' + fnv(body);
  }
  function importCode(code, { app, version = 1, migrations = {} } = {}) {
    checkApp('importCode', app);
    const fail = (reason) => ({ ok: false, data: null, reason });
    const m = /^PZ1\.([a-z0-9-]{2,32})\.([\w-]+)\.([0-9a-z]+)$/.exec(String(code).replace(/\s+/g, ''));
    if (!m) return fail('format');
    if (fnv('PZ1.' + m[1] + '.' + m[2]) !== m[3]) return fail('checksum');
    if (m[1] !== app) return fail('foreign');
    let env;
    try {
      const bin = atob(m[2].replace(/-/g, '+').replace(/_/g, '/'));
      env = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    } catch (e) { return fail('corrupt'); }
    if (!PZ.state || typeof PZ.state.migrate != 'function') throw err('importCode', 'needs PZ.state (load the core first)', PZ.state, TypeError);
    const r = PZ.state.migrate(env, { app, version, migrations });
    return r.status === 'ok' || r.status === 'migrated' ? { ok: true, data: r.data, reason: '' } : fail(r.status === 'empty' ? 'corrupt' : r.status);
  }

  const inLast30 = (days, d) => days.filter((x) => x > d - 30 && x <= d);
  function streak(record, dayNo, { maxFreezes = 2, earnFreezeEvery = 7, repairDays = 0, look = false } = {}) {
    if (!Number.isInteger(dayNo)) throw err('streak', 'dayNo must be a whole number', dayNo, TypeError);
    const r = { current: 0, best: 0, last: null, freezes: 0, earned: 0, repair: null, ...record };
    if (r.repair) r.repair = { ...r.repair };
    r.days = Array.isArray(r.days) ? r.days.filter(Number.isInteger)
      : r.last == null ? [] : Array.from({ length: Math.min(r.current, 30) }, (_, i) => r.last - Math.min(r.current, 30) + 1 + i);
    const out = (event) => ({ record: r, event, played: inLast30(r.days, dayNo).length });
    if (look || r.last === dayNo) return out(look ? 'look' : 'already');
    if (r.last != null && dayNo < r.last) return out('past');
    let event = 'extend';
    const missed = r.last == null ? -1 : dayNo - r.last - 1;
    if (missed < 0) { r.current = 1; event = 'start'; } else if (missed === 0) r.current++;
    else if (missed <= r.freezes) { r.freezes -= missed; r.current++; event = 'frozen'; } else {
      r.repair = repairDays > 0 && r.current > 1 ? { from: r.current, days: 0 } : null;
      r.current = 1; r.earned = 0; event = 'broken';
    }
    if (r.repair && ++r.repair.days >= repairDays && event !== 'broken') {
      r.current = r.repair.from + r.repair.days; r.repair = null; event = 'repaired';
    }
    if (earnFreezeEvery > 0 && ++r.earned >= earnFreezeEvery) { r.earned = 0; r.freezes = Math.min(maxFreezes, r.freezes + 1); }
    r.best = Math.max(r.best, r.current); r.last = dayNo; r.days = inLast30([...r.days, dayNo], dayNo);
    return out(event);
  }

  const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
  const cells = Object.freeze({
    encode: (values) => Array.from(values, (v) => {
      if (!(Number.isInteger(v) && v >= 0 && v < 36)) throw err('cells.encode', 'values must be whole numbers 0 to 35', v, RangeError);
      return B36[v];
    }).join(''),
    decode(s, length) {
      if (typeof s != 'string' || (length != null && s.length !== length)) throw err('cells.decode', 'need a string of length ' + length, s, RangeError);
      return Array.from(s, (ch) => { const v = B36.indexOf(ch); if (v < 0) throw err('cells.decode', 'not a cell character', ch, RangeError); return v; });
    },
  });

  function row(k) {
    const T = Object.assign({}, TEXT, k.T), c = k.btn(T.copyCode, 'copy-code', ''), p = k.btn(T.pasteCode, 'paste-code', '');
    c.addEventListener('click', () => { const code = k.call(k.on.exportCode); if (typeof code === 'string') k.copy(code, { button: c }); });
    p.addEventListener('click', () => k.modal('custom', T.pasteCode, (x) => {
      const id = k.uid(), bad = k.h('p', { class: 'pz-err', id: k.uid() });
      const ta = k.h('textarea', { id, rows: 4, class: 'pz-ta', spellcheck: 'false', autocomplete: 'off', 'aria-describedby': bad.id });
      const load = k.btn(T.load, 'load', 'is-primary');
      load.addEventListener('click', () => {
        const r = k.call(k.on.importCode, ta.value.trim());
        if (r === true) { x.done(true); k.toast(T.loaded, { tone: 'ok' }); } else { bad.textContent = typeof r === 'string' && r ? r : T.badCode; k.say(bad.textContent); }
      });
      x.body.append(k.h('label', { for: id }, T.paste), ta, bad);
      k.closeBtn(x, false, T.cancel, '');
      x.acts.append(load);
      return ta;
    }));
    return k.h('fieldset', {}, k.h('legend', {}, k.label), k.h('div', { class: 'pz-acts' }, c, p));
  }

  PZ.codes = Object.freeze({ version: '0.1.0', ...code, route, link, exportCode, importCode, streak, cells, row, TEXT });
})(globalThis.PZ = globalThis.PZ || {});
/* == END CODES == */
