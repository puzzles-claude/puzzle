/* PZ.progress: progress that travels, the optional pz-progress block: transfer codes and the Transfer settings row,
 * the days-played count over daily puzzles, and compact cell encodings. Needs PZ.state (and PZ.shell for the row).
 * Contract: core/API.md §3.11.
 * API
 *   exportCode(data, {app, version = 1}) -> 'PZ1.<app>.<base64url>.<check>'
 *   importCode(code, {app, version = 1, migrations}) -> {ok, data, reason: ''|'format'|'checksum'|'foreign'|'corrupt'|...}
 *   streak(record, dayNo, {maxFreezes = 2, earnFreezeEvery = 7, repairDays = 0, look}) -> {record, event, played}
 *     played: the days played in the last 30, the headline; events start extend frozen broken repaired already past look
 *   cells.encode(values 0-35) -> 'a03z...'; cells.decode(s, length?) -> numbers
 *   row(kit): the Transfer progress row PZ.shell's settings draws when the page lists 'transfer' (internal); TEXT, version
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: core/CHANGES-0.2.md §9 (moved out of PZ.state and PZ.shell for the 160 KiB gate); research/platform/
 * probe-persistence.md (storage is partitioned per site; view-tier viewers can't write an account) */
(function (PZ) {
  'use strict';
  if (PZ.progress) { console.warn('PZ.progress loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, T = TypeError) => new T('PZ.progress.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const checkApp = (fn, app) => { if (typeof app != 'string' || !/^[a-z0-9-]{2,32}$/.test(app)) throw err(fn, 'app must match /^[a-z0-9-]{2,32}$/', app); };
  const TEXT = Object.freeze({ copyCode: 'Copy save code', pasteCode: 'Paste save code', paste: 'Paste the save code here', load: 'Load',
    loaded: 'Progress loaded', badCode: "That code didn't work. Check that all of it was copied." });

  // ---- transfer codes: storage is partitioned per site and view-tier viewers can't write an account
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
    if (!PZ.state || typeof PZ.state.migrate != 'function') throw err('importCode', 'needs PZ.state (load the core first)', PZ.state);
    const r = PZ.state.migrate(env, { app, version, migrations });
    return r.status === 'ok' || r.status === 'migrated' ? { ok: true, data: r.data, reason: '' } : fail(r.status === 'empty' ? 'corrupt' : r.status);
  }

  // ---- streak over day numbers (PZ.rng.daily.number). The headline is `played`, the days played in the last 30
  // (SYNTHESIS C5, PSY): "You have played 12 of the last 30 days." current/best/freezes/repair are for games that opt
  // in to a run count; "broken" is an event name, never copy: no "streak lost" anywhere. look: true only counts.
  const inLast30 = (days, d) => days.filter((x) => x > d - 30 && x <= d);
  function streak(record, dayNo, { maxFreezes = 2, earnFreezeEvery = 7, repairDays = 0, look = false } = {}) {
    if (!Number.isInteger(dayNo)) throw err('streak', 'dayNo must be a whole number', dayNo);
    const r = { current: 0, best: 0, last: null, freezes: 0, earned: 0, repair: null, ...record };
    if (r.repair) r.repair = { ...r.repair };
    r.days = Array.isArray(r.days) ? r.days.filter(Number.isInteger) // a v0.1 record: its current run, at most 30 days
      : r.last == null ? [] : Array.from({ length: Math.min(r.current, 30) }, (_, i) => r.last - Math.min(r.current, 30) + 1 + i);
    const out = (event) => ({ record: r, event, played: inLast30(r.days, dayNo).length });
    if (look || r.last === dayNo) return out(look ? 'look' : 'already');
    if (r.last != null && dayNo < r.last) return out('past'); // the clock went back: ignore
    let event = 'extend';
    const missed = r.last == null ? -1 : dayNo - r.last - 1;
    if (missed < 0) { r.current = 1; event = 'start'; } else if (missed === 0) r.current++;
    else if (missed <= r.freezes) { r.freezes -= missed; r.current++; event = 'frozen'; } else {
      r.repair = repairDays > 0 && r.current > 1 ? { from: r.current, days: 0 } : null; // a new break cancels an older repair
      r.current = 1; r.earned = 0; event = 'broken';
    }
    if (r.repair && ++r.repair.days >= repairDays && event !== 'broken') {
      r.current = r.repair.from + r.repair.days; r.repair = null; event = 'repaired';
    }
    if (earnFreezeEvery > 0 && ++r.earned >= earnFreezeEvery) { r.earned = 0; r.freezes = Math.min(maxFreezes, r.freezes + 1); }
    r.best = Math.max(r.best, r.current); r.last = dayNo; r.days = inLast30([...r.days, dayNo], dayNo);
    return out(event);
  }

  // ---- cell encodings: one base-36 character per cell (values 0..35)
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

  // ---- the Transfer progress row. PZ.shell's settings() calls it with its own helpers (k), so the row and its paste
  // dialog look and behave like every other shell dialog: {h, btn, uid, modal, closeBtn, copy, toast, say, on, T, label}
  function row(k) {
    const T = Object.assign({}, TEXT, k.T), c = k.btn(T.copyCode, 'copy-code', ''), p = k.btn(T.pasteCode, 'paste-code', '');
    c.addEventListener('click', () => { const code = k.call(k.on.exportCode); if (typeof code === 'string') k.copy(code, { button: c }); });
    p.addEventListener('click', () => k.modal('custom', T.pasteCode, (x) => {
      const id = k.uid(), bad = k.h('p', { class: 'pz-err', id: k.uid() }); // the error message describes the textarea
      const ta = k.h('textarea', { id, rows: 4, class: 'pz-ta', spellcheck: 'false', autocomplete: 'off', 'aria-describedby': bad.id });
      const load = k.btn(T.load, 'load', 'is-primary');
      load.addEventListener('click', () => {
        const r = k.call(k.on.importCode, ta.value.trim()); // true, or a message (string) saying why not
        if (r === true) { x.done(true); k.toast(T.loaded, { tone: 'ok' }); } else { bad.textContent = typeof r === 'string' && r ? r : T.badCode; k.say(bad.textContent); }
      });
      x.body.append(k.h('label', { for: id }, T.paste), ta, bad);
      k.closeBtn(x, false, T.cancel, '');
      x.acts.append(load);
      return ta;
    }));
    return k.h('fieldset', {}, k.h('legend', {}, k.label), k.h('div', { class: 'pz-acts' }, c, p));
  }

  PZ.progress = Object.freeze({ version: '0.1.0', exportCode, importCode, streak, cells, row, TEXT });
})(globalThis.PZ = globalThis.PZ || {});
