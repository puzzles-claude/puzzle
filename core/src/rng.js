/* PZ.rng: seeded randomness with the same output in every browser, node and time zone; daily seeds,
 * share codes, #hash routes, share links, off-thread generation. Full contract: core/API.md §3.2.
 * API
 *   create(seed) -> {seed, next, int, range, chance, pick, shuffle, sample, weighted, fork, save}
 *   restore(saved), hash(str) -> uint32, seed(gameId, gen, ...parts) -> 'id:g2:a:b', link(base, route)
 *   daily.key/number/fromNumber/seed/msToNext; code.make/parse/format/toInt/fromInt
 *   route.parse/format/get/set/clear/subscribe/RESERVED/MAX (payload <= 120 chars, else null); offThread(fn, input, opts) -> Promise & {cancel}
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/engineering/html5-puzzle-engineering.code.js + .dom.js; research/platform/probe-runtime.md §5-6 */
(function (PZ) {
  'use strict';
  if (PZ.rng) { console.warn('PZ.rng loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, T = RangeError) => new T('PZ.rng.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const isInt = Number.isInteger;
  const report = (x) => { console.error(x); try { PZ.config.qa().errors.push(String(x)); } catch (e) { /* no config */ } };

  function xmur3(s) { // bryc, public domain: string -> stream of uint32 seeds
    let h = 1779033703 ^ s.length;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 3432918353), h = h << 13 | h >>> 19;
    return () => (h = Math.imul(h ^ h >>> 16, 2246822507), h = Math.imul(h ^ h >>> 13, 3266489909), (h ^= h >>> 16) >>> 0);
  }
  function build(seed, a, b, c, d) { // sfc32 (bryc, public domain); integer maths only, so identical everywhere
    const next = () => {
      const t = (a + b | 0) + d | 0;
      d = d + 1 | 0; a = b ^ b >>> 9; b = c + (c << 3) | 0; c = (c << 21 | c >>> 11) + t | 0;
      return (t >>> 0) / 4294967296;
    };
    const int = (n) => {
      if (!(isInt(n) && n > 0 && n <= 2 ** 32)) throw err('int', 'n must be an integer, 1 to 2^32', n);
      return Math.floor(next() * n);
    };
    const swap = (x, i, j) => { const t = x[i]; x[i] = x[j]; x[j] = t; };
    return Object.freeze({
      seed, next, int,
      chance(p) { // true with probability p; p outside 0..1 acts as 0 or 1
        if (typeof p !== 'number' || Number.isNaN(p)) throw err('chance', 'p must be a number', p);
        return next() < p;
      },
      range(lo, hi) { // inclusive
        if (!(isInt(lo) && isInt(hi) && lo <= hi)) throw err('range', 'need integers lo <= hi', lo + ', ' + hi);
        return lo + int(hi - lo + 1);
      },
      pick: (arr) => arr[int(arr.length)], // empty array: RangeError
      shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) swap(arr, i, int(i + 1)); return arr; }, // Fisher-Yates
      sample(arr, k) { // k distinct elements: Fisher-Yates on a copy, k steps
        const x = [...arr];
        if (!(isInt(k) && k >= 0 && k <= x.length)) throw err('sample', 'k must be an integer, 0 to the length', k);
        for (let i = 0; i < k; i++) swap(x, i, i + int(x.length - i));
        return x.slice(0, k);
      },
      weighted(w) { // number[] -> index; {key: weight} -> key
        const keys = Array.isArray(w) ? null : Object.keys(w), v = keys ? keys.map((k) => w[k]) : w;
        const ok = (n) => typeof n === 'number' && n >= 0 && n < Infinity; // '2' would concatenate
        if (!v.every(ok) || !v.some((n) => n > 0)) throw err('weighted', 'weights must be numbers >= 0, not all 0', v);
        let x = next() * v.reduce((s, n) => s + n, 0), pick = -1;
        for (let i = 0; i < v.length && x >= 0; i++) if (v[i] > 0) pick = i, x -= v[i];
        return keys ? keys[pick] : pick;
      },
      fork: (label) => create(seed + '/' + label), // own stream: draws on the parent don't change it
      save: () => ({ seed, state: [a, b, c, d].map((n) => n >>> 0) }),
    });
  }
  function create(seed) {
    if (typeof seed !== 'string' && !Number.isFinite(seed)) throw err('create', 'seed must be a string or number', seed, TypeError);
    const h = xmur3(seed = String(seed)), r = build(seed, h(), h(), h(), h());
    for (let i = 0; i < 15; i++) r.next(); // warm-up, as in research makeRng
    return r;
  }
  function seed(id, gen, ...parts) { // 'id:g<gen>:parts'; bump gen when the generator changes
    const ok = (v) => typeof v === 'string' ? v !== '' : Number.isFinite(v);
    if (!ok(id) || !ok(gen)) throw err('seed', 'need a game id and a generator version', id + ', ' + gen, TypeError);
    return [id, 'g' + gen, ...parts.filter((p) => p != null && p !== '')].join(':');
  }

  // Days: keys from calendar parts, numbers from Date.UTC. Local ms broke on 23 h and 25 h DST days.
  const DAY = 864e5, EPOCH = '2026-01-01', p2 = (n) => String(n).padStart(2, '0');
  const ymd = (y, m, d) => y + '-' + p2(m + 1) + '-' + p2(d), ukey = (t) => ymd(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
  const isDate = (d) => Object.prototype.toString.call(d) === '[object Date]'; // any realm
  const date = (d) => { // a Date or epoch ms (never a string: parsing depends on the zone); null means now
    const t = d == null ? new Date() : new Date(typeof d === 'number' || isDate(d) ? +d : NaN);
    if (isNaN(t)) throw err('daily', 'need a valid Date or epoch ms', d);
    return t;
  };
  function ms(key) { // 'YYYY-MM-DD' -> ms at UTC midnight; RangeError unless a real date
    const [y, m, d] = String(key).split('-'), t = Date.UTC(y, m - 1, d);
    if (ukey(new Date(t)) !== key) throw err('daily', "key must be a real 'YYYY-MM-DD'", key);
    return t;
  }
  const daily = Object.freeze({
    key: (d, o) => (d = date(d), o && o.utc ? ukey(d) : ymd(d.getFullYear(), d.getMonth(), d.getDate())),
    number: (key, epoch = EPOCH) => Math.round((ms(key) - ms(epoch)) / DAY),
    fromNumber(n, epoch = EPOCH) {
      const t = new Date(ms(epoch) + n * DAY);
      if (!isInt(n) || isNaN(t)) throw err('daily.fromNumber', 'n must be a whole number of days', n);
      return ukey(t);
    },
    seed: (id, gen, key, extra) => (ms(key), seed(id, gen, 'daily', key, extra)),
    msToNext(now, o) { // to the next local (or UTC) midnight: 1 ms to 25 h
      const t = date(now), next = o && o.utc ? Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + 1)
        : new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1);
      return Math.max(1, next - t);
    },
  });

  // Share codes: Crockford base32 (no I, L, O, U) + a check char = sum(value * (2i + 1)) mod 32.
  // Odd weights are invertible mod 32, so every single-character typo is caught.
  const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', lenOk = (n) => isInt(n) && n >= 2 && n <= 10;
  const check = (body) => A[[...body].reduce((s, ch, i) => s + A.indexOf(ch) * (2 * i + 1), 0) % 32];
  let lcg = 0;
  function rand5() { // unseeded: crypto, else an LCG seeded from the clock; never Math.random
    try { return crypto.getRandomValues(new Uint32Array(1))[0] >>> 27; } catch (e) {
      return (lcg = Math.imul(lcg || (globalThis.performance || Date).now() * 1e3 | 1, 1664525) + 1013904223 >>> 0) >>> 27;
    }
  }
  const code = Object.freeze({
    make(len = 6) {
      if (!lenOk(len)) throw err('code.make', 'len must be 2 to 10', len);
      let b = '';
      while (b.length < len - 1) b += A[rand5()];
      return b + check(b);
    },
    parse(text, len) { // drops spaces and hyphens; ASCII a-z only to upper ('ß' is 'SS'); O -> 0, I/L -> 1
      if (len != null && !lenOk(len)) throw err('code.parse', 'len must be 2 to 10', len);
      const t = String(text ?? '').replace(/[\s-]/g, '').replace(/[a-z]/g, (ch) => ch.toUpperCase())
        .replace(/O/g, '0').replace(/[IL]/g, '1');
      const reason = !t ? 'empty'
        : [...t].some((ch) => !A.includes(ch)) ? 'chars'
        : (len == null ? !lenOk(t.length) : t.length !== len) ? 'length'
        : check(t.slice(0, -1)) !== t.slice(-1) ? 'check' : null;
      return { ok: !reason, code: reason ? null : t, reason };
    },
    format(c, group = 3) { // 'K7M2QX' -> 'K7M-2QX'
      if (typeof c !== 'string') throw err('code.format', 'code must be a string', c, TypeError);
      if (!(isInt(group) && group > 0)) throw err('code.format', 'group must be an integer above 0', group);
      return (c.match(RegExp('.{1,' + group + '}', 'g')) || []).join('-');
    },
    toInt(c) { const p = code.parse(c); return p.ok ? [...p.code.slice(0, -1)].reduce((n, ch) => n * 32 + A.indexOf(ch), 0) : null; },
    fromInt(n, len = 6) {
      if (!lenOk(len) || !(isInt(n) && n >= 0 && n < 32 ** (len - 1))) throw err('code.fromInt', 'need 0 <= n < 32^(len-1)', n);
      let b = '';
      for (let i = 1; i < len; i++, n = Math.floor(n / 32)) b = A[n % 32] + b;
      return b + check(b);
    },
  });

  // Routes: only a plain #name survives the viewer: letters, digits, single hyphens, and a name claude.ai does not
  // reserve. The viewer drops a hash over 128 characters (probe-runtime §5; emulator-qa §5); a payload over MAX = 120
  // is refused with null, so the caller falls back to a text code (SYNTHESIS C4). The first segment is the name:
  // '#p-K7M2QX' -> {name: 'p', arg: 'K7M2QX'}.
  const RESERVED = Object.freeze(['settings', 'sidebar', 'customize', 'upgrade', 'downloads', 'comment']), MAX = 120;
  function parse(hash) {
    const raw = String(hash ?? '').replace(/^#/, ''), [name, ...arg] = raw.split('-');
    const ok = raw.length <= MAX && /^[a-z0-9]+(-[a-z0-9]+)*$/i.test(raw) && !RESERVED.includes(name.toLowerCase());
    return ok ? { name, arg: arg.join('-'), raw } : null;
  }
  function format(name, arg) {
    if (typeof name !== 'string' && typeof name !== 'number') return null; // never '#undefined'
    const h = '#' + name + (arg == null || arg === '' ? '' : '-' + arg), p = parse(h);
    return p && p.name === String(name) ? h : null;
  }
  const loc = () => typeof location !== 'undefined', echoes = [], subs = new Set();
  const listen = () => typeof addEventListener === 'function' && addEventListener('hashchange', onHash);
  function onHash(e) { // our own set() comes back as an echo: skip it once
    const h = (/#.+/.exec(e.newURL || location.href) || [''])[0], i = echoes.indexOf(h);
    if (i >= 0) return void echoes.splice(i, 1);
    subs.forEach((fn) => { try { fn(parse(h)); } catch (x) { report(x); } });
  }
  function go(h) { try { listen(); echoes.push(h); location.hash = h; return true; } catch (e) { echoes.pop(); return false; } }
  const route = Object.freeze({
    RESERVED, MAX, parse, format,
    get: () => loc() ? parse(location.hash) : null,
    set(name, arg) { const h = format(name, arg); return !!h && loc() && (location.hash === h || go(h)); }, // adds a history entry
    clear() { if (loc() && location.hash) go(''); },
    subscribe(fn) {
      if (typeof fn !== 'function') throw err('route.subscribe', 'fn must be a function', fn, TypeError);
      listen(); subs.add(fn);
      return () => { subs.delete(fn); };
    },
  });
  function link(base, r) { // base is CONFIG.shareUrl: the frame cannot know its public URL
    const p = typeof r === 'string' ? parse(r) : r ? parse(format(r.name, r.arg)) : null;
    try { const u = new URL(base); u.hash = ''; return p && u.protocol === 'https:' ? u.href + '#' + p.raw : null; } catch (e) { return null; }
  }

  // drive() runs fn(input), stepping a generator, and posts {p: progress} (<= 10/s), {d: result} or {e: message}.
  // later(step) slices it on the main thread. Self-contained, because offThread also sends its source to the worker.
  function drive(fn, input, post, later) {
    let last = -1e3, it;
    const fail = (x) => post({ e: String(x && x.message || x) });
    const done = (v) => Promise.resolve(v).then((d) => post({ d })).catch(fail); // catch: post may fail to copy d
    const step = () => {
      try {
        for (const t0 = performance.now(); ;) {
          const s = it.next(), t = performance.now();
          if (s.done) return done(s.value);
          if (t - last >= 100) { last = t; post({ p: s.value }); }
          if (later && t - t0 > 8) return later(step);
        }
      } catch (x) { fail(x); }
    };
    try { it = fn(input); } catch (x) { return fail(x); }
    const isGenerator = it && typeof it.next === 'function' && it[Symbol.iterator];
    if (isGenerator) step(); else done(it);
  }
  // The fallback copies input, progress and result as postMessage does, so fn never changes the caller's
  // object and a value a worker cannot send fails the same way on both paths.
  const copy = (v) => typeof structuredClone === 'function' ? structuredClone(v) : v;
  function script(s) { // a <script> id (its text, or importScripts for src=) or literal source
    if (!/^[\w-]+$/.test(s)) return String(s);
    const el = typeof document !== 'undefined' && document.getElementById(s);
    if (!el || el.tagName !== 'SCRIPT') throw err('offThread', 'no <script> with this id', s, TypeError);
    return el.src ? 'importScripts(' + JSON.stringify(el.src) + ')' : el.text;
  }
  function offThread(fn, input, o = {}) {
    if (typeof fn !== 'function') throw err('offThread', 'fn must be a function', fn, TypeError);
    const useW = o.worker !== false && typeof Worker === 'function' && typeof Blob === 'function';
    // ids are checked wherever there is a document, so a typo throws on every device
    const libs = useW || typeof document !== 'undefined' ? (o.scripts || []).map(script) : [];
    const src = useW && [...libs, 'onmessage = (e) => (' + drive + ')((' + fn + '), e.data, (m) => {' +
      ' try { postMessage(m); } catch (x) { postMessage({ e: String(x) }); } });'].join('\n;\n');
    let w = null, url = null, timer, cancel, over = false;
    const p = new Promise((resolve, reject) => {
      const stop = () => { // ends the worker; frees its blob URL, which holds every script's source
        if (w) w.terminate();
        if (url) URL.revokeObjectURL(url);
        w = url = null;
      };
      const end = (code, msg, val) => {
        if (over) return;
        over = true; clearTimeout(timer); stop();
        code ? reject(Object.assign(new Error(msg || 'PZ.rng.offThread: ' + code), { code })) : resolve(val);
      };
      const on = (m) => {
        if (over) return;
        if ('p' in m) { try { if (o.onProgress) o.onProgress(m.p); } catch (x) { report(x); } }
        else if ('e' in m) end('worker-error', m.e); else end('', '', m.d);
      };
      const fallback = () => setTimeout(() => { // the same driver on this thread, in 8 ms slices
        if (over) return;
        const t0 = performance.now();
        try { drive(fn, copy(input), (m) => on(copy(m)), (step) => setTimeout(() => over || step())); }
        catch (x) { end('worker-error', x.message); } // input could not be copied
        if (performance.now() - t0 > 50) console.warn('PZ.rng.offThread: blocked the page ' + (performance.now() - t0 | 0) + ' ms; use a function* that yields');
      });
      cancel = () => end('cancelled');
      timer = setTimeout(end, Math.min(o.timeoutMs || 8000, 2 ** 31 - 1), 'timeout');
      try { if (useW) w = new Worker(url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); } catch (x) { stop(); }
      if (!w) return fallback();
      w.onmessage = (e) => on(e.data);
      w.onerror = (e) => {
        e.preventDefault();
        if (e.message) end('worker-error', e.message); // thrown inside the worker, e.g. a script's SyntaxError
        else if (!over) { stop(); fallback(); } // no message: it never started (how Chromium reports a CSP block)
      };
      try { w.postMessage(input); } catch (x) { end('worker-error', x.message); }
    });
    p.cancel = () => cancel();
    return p;
  }

  const restore = (saved) => build(saved.seed, ...saved.state), hash = (str) => xmur3(String(str))();
  PZ.rng = Object.freeze({ version: '0.2.0-pre', create, restore, hash, seed, daily, code, route, link, offThread });
})(globalThis.PZ = globalThis.PZ || {});
