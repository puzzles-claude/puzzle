/*! == STORY pz-story 0.2.1 sha256:5011d1569ac576b5 == Shared @puzzle story code. Do not edit; to upgrade, replace this whole block.
 * @puzzle story block 0.2.1, built 2026-12-11. Module: story 0.2.1. Optional: only pages whose CONFIG has a story
 * carry it, after <script id="pz-core">. Contract: core/API.md §3.8; the module header lists its API.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 * MIT, @puzzle
 */
/* ---- core/src/story.js ---- */
/* PZ.story: optional story beats around a puzzle: check CONFIG.story and each puzzle's beats, run them in full, short
 * or off mode, keep seen beats on the device, list the journal, seal endings. The puzzle never reads the story: a story
 * fault turns the story off and never blocks play. Contract: core/API.md §3.8.
 * API
 *   check(cfg, {content, triggers, keys(item, on), labels(item), reveals(item, key)}) -> {errors, warnings, mode}
 *   mode(cfgMode, pref, ok = true) -> 'full'|'short'|'off'   the viewer's Story setting can only lower CONFIG's mode
 *   run({story, item, app, prefs, ok, shell, show(beat), kicker(beat), text}) -> {mode(), fire(on, key, {unlock}) ->
 *     Promise<beats>, seen(), journal(), reset(), showJournal(), journalItem()}   beat: {id, on, kind: 'card'|'inline'|
 *     'ending', text, parts, who, alt, log, sign}. A card shows under the board (Continue, or Skip story: Story short);
 *     an ending is said, and fire('solved') resolves with it for shell.win's body as chapter(text); in short or off
 *     mode a solve still puts the ending in Story so far. An inline note goes to the status line.
 *   look: prose(text) -> <div> of <p>; chapter(text, words) -> div.pz-chap (a drop cap); logbook(lines, {fresh, text})
 *     -> ol.pz-log; roman(n); style(doc)
 *   beats(item, {on, key}, seen, mode); journal(item, seen, opened) -> [{id, text, log, sign}]; markup('a ~~b~~') -> [{text, struck}]
 *   seal(payload, key, {subtle, bytes}) -> Promise<'v1:salt:iv:text'>; open(sealed, key, {subtle}) -> Promise<payload>
 *   norm(s) -> 'WAITINGROOM' (a seal key from the solution); TRIGGERS, CAPS, TEXT, version
 * Sealing is deterrence, not security: anyone who runs the solver can open a sealed ending.
 * Uses PZ.state (storage, prefs 'story'), PZ.shell (els.lede, dialog, toast, announce, say), PZ.input, PZ.config.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/craft/narrative-puzzles.md §4.2, §4.8, §5; the Marrowby Lost Property validator and seal (ported,
 *   not imported: core never depends on a game).
 */
(function (PZ) {
  'use strict';
  if (PZ.story) { console.warn('PZ.story loaded twice'); return; }
  const G = globalThis, isFn = (f) => typeof f === 'function', isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v), q = JSON.stringify;
  const err = (fn, what, got, E = TypeError) => new E('PZ.story.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const qa = (m) => { console.error(m); try { PZ.config.qa().errors.push(m); } catch { /* no config */ } };
  const TRIGGERS = Object.freeze({ start: 'card', unit: 'card', node: 'card', progress: 'inline', mistake: 'inline', hint: 'inline',
    idle: 'inline', return: 'inline', solved: 'ending', revealed: 'ending' });
  const CAPS = Object.freeze({ hook: [12, 70], intro: [40, 240], card: [60, 320], inline: [0, 90], ending: [80, 640], recap: [25, 160],
    log: [0, 92], alt: [0, 120], item: 450 }); // [words, characters]; item: story words per puzzle
  const TEXT = Object.freeze({ skip: 'Skip story', continue: 'Continue', struck: 'crossed out:', story: 'Story', journal: 'Story so far',
    empty: 'Nothing yet.', skipped: 'Story cards are off. They stay in Story so far; Settings turns them back on.',
    of: (n, m) => n + ' of ' + m, plate: (n, m) => 'Plate ' + roman(n) + ' of ' + roman(m) });
  const tx = (o) => (PZ.config ? PZ.config.text('story', TEXT, o) : { ...TEXT, ...o }); // TEXT, CONFIG.text.story, then text
  const okId = (v) => typeof v === 'string' && /^[a-z0-9-]{1,30}$/.test(v), MODES = ['off', 'short', 'full'], BEAT = ['id', 'on', 'key', 'who', 'text', 'sealed', 'alt', 'log', 'once', 'sign'];
  const IDS = 'must be lowercase letters, digits and hyphens, 1 to 30 long. Fix: use an id such as ';
  const plain = (s) => String(s).replace(/~~/g, ''), chars = (s) => [...plain(s)].length, words = (s) => plain(s).split(/\s+/).filter(Boolean).length;
  const has = (t, w) => new RegExp('(^|[^\\p{L}\\p{N}])' + String(w).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{N}])', 'u').test(String(t).toLowerCase());
  const near = (s, l) => { try { return PZ.config.near(String(s), l); } catch { return ''; } }, mean = (s, l) => near(s, l).replace(' Did', ' Fix: did');
  const one = (k) => (k.length === 1 ? k[0] : 'one of ' + k.slice(0, 8).join(', ') + (k.length > 8 ? ', …' : ''));

  // ---- check: every message is "CONFIG.path problem. Fix: …"; errors turn the story off, warnings go to the owner
  function check(cfg, o = {}) {
    const errors = [], warnings = [], E = (p, m) => errors.push('CONFIG.' + p + ' ' + m), W = (p, m) => warnings.push('CONFIG.' + p + ' ' + m);
    const st = cfg && cfg.story, res = (m) => ({ errors, warnings, mode: errors.length ? 'off' : m });
    if (st == null) return res('off');
    if (!isObj(st)) { E('story', 'must be an object such as { mode: "full", cast: [] }. Fix: remove it to play without a story.'); return res('off'); }
    const ck = o.content || ['episodes', 'puzzles', 'levels'].find((k) => Array.isArray(cfg[k])) || 'puzzles', on = o.triggers || Object.keys(TRIGGERS);
    const mode = st.mode === undefined ? 'full' : st.mode, known = ['mode', 'cast', 'setting', 'serial', 'after'];
    const unknown = (p, obj, keys, what) => { for (const k of Object.keys(obj)) if (!keys.includes(k)) W(p + k, 'is not a ' + what + ' setting.' + (mean(k, keys) || ' Fix: delete it.')); };
    unknown('story.', st, known, 'story');
    if (!MODES.includes(mode)) E('story.mode', 'is ' + q(mode) + '. Fix: use "full", "short" or "off".');
    if (st.cast !== undefined && !Array.isArray(st.cast)) E('story.cast', 'must be a list like [{ id: "marsh", name: "O. Marsh" }].');
    const cast = Array.isArray(st.cast) ? st.cast : [], ids = cast.map((c) => c && c.id), names = cast.map((c) => c && String(c.name).toLowerCase());
    cast.forEach((c, i) => {
      const p = 'story.cast[' + i + ']', n = names.indexOf(names[i]);
      if (!c || !okId(c.id)) return E(p + '.id', IDS + '"marsh".');
      if (ids.indexOf(c.id) !== i) E(p + '.id', 'repeats "' + c.id + '". Fix: give each person their own id.');
      if (typeof c.name !== 'string' || !c.name.trim() || chars(c.name) > 40) E(p + '.name', 'must be a name of 1 to 40 characters.');
      else if (n !== i) E(p + '.name', 'repeats ' + q(c.name) + ', the name of story.cast[' + n + ']. Fix: give each person a different name.');
    });
    const s = st.serial, a = st.after, d = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s && s.start), t = d && new Date(Date.UTC(+d[1], d[2] - 1, +d[3]));
    if (s !== undefined) {
      if (!s || !okId(s.id)) E('story.serial.id', IDS + '"marrowby".');
      if (!t || t.getUTCMonth() !== d[2] - 1 || t.getUTCDate() !== +d[3]) E('story.serial.start', 'is ' + q(s && s.start) + ', which is not a real date. Fix: write it as "2027-01-27".');
      if (!s || !Number.isInteger(s.every) || s.every < 1 || s.every > 60) E('story.serial.every', 'must be a whole number of days from 1 to 60.');
    }
    if (a !== undefined && !(a && typeof a.prompt === 'string' && a.prompt && chars(a.prompt) <= 90)) E('story.after.prompt', 'must be text of 1 to 90 characters.');
    else if (a && a.keep !== undefined && a.keep !== 'device') E('story.after.keep', 'is ' + q(a.keep) + '. Fix: use "device"; lines stay on the player\'s device.');
    else if (a && a.max !== undefined && !(Number.isInteger(a.max) && a.max > 0 && a.max <= 90)) E('story.after.max', 'must be a whole number from 1 to 90.');
    const text = (p, x, [mw, mc], card) => { // caps, links, ~~ pairs -> words
      if (typeof x !== 'string' || !x.trim()) return E(p, 'must be text.') && 0;
      const w = words(x), c = chars(x);
      if (mw && w > mw) E(p, 'is ' + w + ' words; the limit is ' + mw + '. Fix: cut ' + (w - mw) + ' words' + (card ? ' or split it into two beats.' : '.'));
      else if (c > mc) E(p, 'is ' + c + ' characters; the limit is ' + mc + '. Fix: cut ' + (c - mc) + ' characters.');
      if (/https?:\/\/|www\./i.test(x)) E(p, 'contains a web address. Fix: story text holds no links.');
      if (x.split('~~').length % 2 === 0) E(p, 'has an unclosed ~~. Fix: write a crossed-out word as ~~word~~.');
      return w;
    };
    [].concat(cfg[ck] || []).forEach((it, i) => {
      const P = ck + '[' + i + ']', bs = isObj(it) && it.beats === undefined ? [] : isObj(it) && it.beats;
      if (!isObj(it)) return;
      let total = it.hook !== undefined ? text(P + '.hook', it.hook, CAPS.hook) : 0;
      if (it.hook === undefined && mode !== 'off' && !it.practice) W(P + '.hook', 'is missing, so this puzzle opens with no story line. Fix: add a hook of at most 12 words.');
      if (it.short !== undefined) text(P + '.short', it.short, CAPS.inline);
      else if (mode === 'short') W(P + '.short', 'is missing, so short mode shows the default solve line. Fix: add one sentence of at most 90 characters.');
      if (it.recap !== undefined) text(P + '.recap', it.recap, CAPS.recap);
      if (it.next !== undefined) text(P + '.next', it.next, CAPS.inline);
      if (!Array.isArray(bs)) return E(P + '.beats', 'must be a list of beats.');
      const all = isFn(o.labels) ? o.labels(it) || [] : [], at = {}; // at: the first card per trigger and key
      bs.forEach((b, j) => {
        const p = P + '.beats[' + j + ']', kind = isObj(b) && on.includes(b.on) && TRIGGERS[b.on], unit = b && (b.on === 'unit' || b.on === 'node');
        if (!isObj(b)) return E(p, 'must be an object like { id: "open", on: "start", text: "…" }.');
        unknown(p + '.', b, BEAT, 'beat');
        if (!okId(b.id)) E(p + '.id', IDS + '"dawn".');
        else if (bs.findIndex((x) => x && x.id === b.id) !== j) E(p + '.id', 'repeats "' + b.id + '". Fix: give each beat its own id.');
        if (!kind) return E(p + '.on', 'is ' + q(b.on) + ', which this game never fires. Fix: use one of ' + on.join(', ') + '.' + near(b.on, on));
        const keys = unit && isFn(o.keys) ? (o.keys(it, b.on) || []).map(String) : null;
        if (b.on === 'progress') { if (!['0.25', '0.5', '0.75'].includes(String(b.key))) E(p + '.key', q(b.key) + ' is not a progress mark. Fix: use "0.25", "0.5" or "0.75".'); }
        else if (keys) { if (!keys.includes(String(b.key))) E(p + '.key', q(b.key) + ' is not a ' + b.on + ' of this puzzle. Fix: use ' + (keys.length ? one(keys) : 'another trigger') + '.' + near(b.key, keys)); }
        else if (unit) { if (b.key == null || b.key === '') E(p + '.key', 'is missing. Fix: name the ' + b.on + ' this beat follows.'); }
        else if (b.key !== undefined) W(p + '.key', 'is ignored: only unit, node and progress beats have a key.');
        const w = kind !== 'inline' && b.on + (unit ? ':' + b.key : '');
        if (w && w in at) W(p, 'is a second ' + b.on + ' card after beats[' + at[w] + '], so two cards would show back to back. Fix: join the two beats into one.');
        else if (w) at[w] = j;
        if (b.who !== undefined && !ids.includes(b.who)) E(p + '.who', q(b.who) + ' is not in story.cast.' + (mean(b.who, ids) || ' Fix: add them to story.cast or remove who.'));
        if ((b.text === undefined) === (b.sealed === undefined)) E(p, 'needs either text or sealed (not both). Fix: add text: "…".');
        if (b.sealed !== undefined) {
          if (!/^v1:[\w-]+:[\w-]+:[\w-]+$/.test(b.sealed)) E(p + '.sealed', 'is not a sealed text ("v1:salt:iv:text"). Fix: seal the ending again, or write it as text: "…".');
          else if (kind !== 'ending') W(p + '.sealed', 'is sealed, but only solved and revealed beats open from the solved board. Fix: use text.');
          else if (b.sealed.length > 1950) E(p + '.sealed', 'holds a very long ending. Fix: keep an ending to 80 words over at most 2 cards, then seal it again.');
        }
        if (typeof b.text === 'string') {
          const cards = b.text.split(/\n\s*\n/), own = keys && isFn(o.reveals) ? (o.reveals(it, b.key) || []).map(String) : null;
          if (kind === 'ending' && cards.length > 2) E(p + '.text', 'has ' + cards.length + ' cards; an ending has at most 2. Fix: join or cut a card.');
          if (kind === 'ending') for (const c of cards) if (words(c) > 60) E(p + '.text', 'has a card of ' + words(c) + ' words; a card holds at most 60. Fix: cut ' + (words(c) - 60) + ' words.');
          total += text(p + '.text', b.text, CAPS[kind === 'ending' ? 'ending' : b.on === 'start' ? 'intro' : kind], kind === 'card');
          for (const l of all) if (has(b.text, l)) { // spoilers: answers named before their time
            if (own && !own.includes(String(l))) W(p + '.text', 'mentions ' + q(l) + ', which ' + b.key + ' does not reveal. Fix: move the line to the beat that reveals it, or remove the word.');
            else if (kind === 'inline' && b.on !== 'return') W(p + '.text', 'mentions ' + q(l) + ' before the puzzle is solved. Fix: keep notes during play free of answers.');
          }
        }
        if (b.alt !== undefined) text(p + '.alt', b.alt, CAPS.alt);
        if (b.sign !== undefined && !isObj(b.sign)) E(p + '.sign', 'must be an object (the game reads it).');
        if (b.log !== undefined) text(p + '.log', b.log, CAPS.log);
      });
      if (mode === 'full' && !it.practice && !bs.some((b) => b && b.on === 'solved')) W(P + '.beats', 'has no "solved" beat, so the default win line shows. Fix: add { id: "dawn", on: "solved", text: "…" }.');
      if (total > CAPS.item) E(P, 'has ' + total + ' story words; a puzzle holds at most ' + CAPS.item + '. Fix: cut ' + (total - CAPS.item) + ' words.');
    });
    return res(mode);
  }

  // ---- pure parts
  const mode = (cfg, pref, ok = true) => (ok ? MODES[Math.min(MODES.indexOf(cfg) + 1 || 3, MODES.indexOf(pref) + 1 || 3) - 1] : 'off');
  function beats(item, ev, seen = [], m = 'full') {
    const it = item || {}, short = (id, t) => (t && !seen.includes(id) ? [{ id, on: ev.on, kind: 'inline', text: t }] : []);
    if (m === 'short') return ev.on === 'start' ? short('short-hook', it.hook) : /^(solved|revealed)$/.test(ev.on) ? short('short-end', it.short) : [];
    return m !== 'full' ? [] : (it.beats || []).filter((b) => b && b.on === ev.on && (b.key === undefined || String(b.key) === String(ev.key)) && !seen.includes(b.id))
      .map((b) => Object.assign({ kind: TRIGGERS[b.on] }, b));
  }
  const journal = (item, seen = [], opened = {}) => seen.map((id) => { const b = ((item && item.beats) || []).find((x) => x && x.id === id), p = b && (b.sealed ? opened[id] : b);
    return p && { id, text: p.text, log: p.log || p.text, sign: p.sign }; }).filter(Boolean);
  const markup = (s) => String(s).split('~~').map((text, i) => ({ text, struck: i % 2 === 1 })).filter((p) => p.text);
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');

  // ---- seal and open: PBKDF2-SHA-256 (100k) -> AES-GCM-256 over JSON; unpadded base64url parts
  const b64 = (u) => G.btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = (s) => { if (/[^\w-]/.test(s)) throw err('open', 'bad sealed text', s); return Uint8Array.from(G.atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)); };
  async function aes(subtle, key, salt) {
    if (typeof key !== 'string' || !key || !subtle) throw err('seal/open', 'needs a key string and crypto.subtle', key);
    const base = await subtle.importKey('raw', new TextEncoder().encode(key), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 1e5, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  const sub = (o) => o.subtle || (G.crypto && G.crypto.subtle);
  async function seal(payload, key, o = {}) {
    const bytes = o.bytes || ((n) => G.crypto.getRandomValues(new Uint8Array(n))), salt = bytes(16), iv = bytes(12), k = await aes(sub(o), key, salt);
    return ['v1', b64(salt), b64(iv), b64(new Uint8Array(await sub(o).encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(q(payload)))))].join(':');
  }
  async function open(sealed, key, o = {}) { // rejects on a wrong key: the GCM tag fails
    const p = String(sealed).split(':');
    if (p.length !== 4 || p[0] !== 'v1') throw err('open', 'needs a v1 sealed text', p[0]);
    const k = await aes(sub(o), key, unb64(p[1]));
    return JSON.parse(new TextDecoder().decode(await sub(o).decrypt({ name: 'AES-GCM', iv: unb64(p[2]) }, k, unb64(p[3]))));
  }

  // ---- the look (C2 §4.3 and A's editorial surfaces): the serif voice, drop caps, a ruled logbook numbered i, ii, iii
  const CSS = '.pz-card{margin:16px auto 0;max-width:34rem;padding:16px 20px;border-radius:18px;background:$surface;color:$ink;' +
    'box-shadow:0 0 0 1px $line,0 18px 40px -30px #0006;animation:pz-in .15s $ease}.pz-card h2{margin:0 0 6px;font:600 22px/1.2 $font-voice}' +
    '.pz-beat p:not(.pz-kick),.pz-chap p{margin:0 0 10px;font:18px/1.5 $font-voice}.pz-chap p:first-of-type::first-letter{float:left;' +
    'font:600 3.2em/.8 $font-voice;margin:.06em .08em 0 0}.pz-log{list-style:none;margin:0;padding:0;counter-reset:l}' +
    '.pz-log li{counter-increment:l;display:grid;grid-template-columns:2.2em 1fr;padding:7px 0;border-bottom:1px solid $rule;' +
    'font:italic 17px/1.4 $font-voice}.pz-log li::before{content:counter(l,lower-roman);font:500 12px/2 $font-mono;font-style:normal;' +
    'color:$ink-muted}.pz-log s{text-decoration-thickness:2px}.pz-log li.is-new{background:linear-gradient(transparent 60%,$mark 60%)}' +
    '@media (forced-colors:active){.pz-card{border:1px solid}.pz-log li.is-new{background:none;text-decoration:underline}}';
  const style = (doc = G.document) => { if (PZ.input && PZ.input.style) PZ.input.style('story', CSS, doc); };
  const roman = (n) => { let s = ''; for (const [v, r] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) for (; n >= v; n -= v) s += r; return s; };
  const mk = (tag, cls, text) => { const e = G.document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function prose(text, T = tx()) { // a <div> of <p>, one per card; ~~word~~ -> <s> with a hidden "crossed out:" prefix
    const el = mk('div');
    for (const c of String(text).split(/\n\s*\n/)) {
      const p = mk('p');
      for (const x of markup(c)) {
        if (!x.struck) { p.append(x.text); continue; }
        const s = mk('s'); s.append(mk('span', 'pz-sr', T.struck + ' '), x.text); p.append(s);
      }
      el.append(p);
    }
    return el;
  }
  const chapter = (text, T) => { // Chrome reads a floated one-letter cap as "Atap": an aria-hidden cap, the letter and a space for readers
    style(); const d = prose(text, tx(T)), t = d.firstChild.firstChild, m = t && /^\s*\p{P}*[\p{L}\p{N}](?=\s)/u.exec(t.data), c = m && mk('span', '', m[0]);
    if (c) { c.setAttribute('aria-hidden', 'true'); t.data = t.data.slice(m[0].length); t.before(c, mk('span', 'pz-sr', m[0] + '\u00a0')); }
    d.className = 'pz-chap'; return d;
  };
  function logbook(lines, { fresh = -1, text } = {}) { // the clues as a ruled logbook; fresh: the line the last hint settled
    style();
    const ol = mk('ol', 'pz-log'), T = tx(text);
    [].concat(lines).forEach((t, i) => { const li = mk('li', i === fresh ? 'is-new' : ''); li.append(...prose(t, T).firstChild.childNodes); ol.append(li); });
    return ol;
  }

  // ---- run: one puzzle's beats. Seen ids live on the device under the serial id (or app); the mode follows prefs live.
  function run(o = {}) {
    const st = isObj(o.story) ? o.story : null, it = isObj(o.item) ? o.item : {}, T = tx(o.text), sh = o.shell;
    const keep = (id, p) => (opened[id] = p); // an opened ending, for the journal
    const app = (st && st.serial && st.serial.id) || o.app, S = PZ.state && PZ.state.storage, id = String(it.id || 'x'), opened = {};
    if (!okId(app)) throw err('run', 'needs app (or story.serial.id) of lowercase letters, digits and hyphens', app);
    if (o.show != null && !isFn(o.show)) throw err('run', 'show must be a function', o.show);
    const key = 'pz.' + app + '.story', today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
    let mem = null; // without PZ.state, seen beats last for the page's life
    const rec = () => { try { const v = S ? JSON.parse(S.get(key)) : mem; if (isObj(v) && isObj(v.seen) && isObj(v.back)) return v; } catch { /* none or corrupt */ } return { seen: {}, back: {} }; };
    const put = (f) => { const r = rec(); f(r); if (S) S.set(key, q(r)); else mem = r; };
    const seen = () => [].concat(rec().seen[id] || []);
    const now = () => { let p; try { p = o.prefs.get('story'); } catch { /* no story pref */ } return mode(st && st.mode, p, o.ok !== false && !!st); };
    let chain = Promise.resolve();
    function card(b) { // an inline card under the board: shown in the first frame, never a modal, never over the grid
      const d = G.document, lede = sh.els && sh.els.lede, who = [].concat(st.cast || []).find((c) => c && c.id === b.who);
      if (!lede) return sh.announce(plain(b.text));
      style(d);
      const el = mk('section', 'pz-card'), acts = mk('div', 'pz-acts'), k = isFn(o.kicker) && o.kicker(b), body = prose(b.text, T);
      el.setAttribute('aria-label', who ? who.name : T.story); el.setAttribute('data-pz-beat', b.id);
      if (k) el.append(mk('p', 'pz-kick', k));
      if (who) el.append(mk('h2', '', who.name));
      body.className = 'pz-beat'; el.append(body, acts);
      const go = (v) => {
        const had = el.contains(d.activeElement), cell = sh.els.stage && sh.els.stage.querySelector('[tabindex="0"]');
        el.remove();
        if (had && cell) cell.focus({ preventScroll: true }); // back to the board, never to <body>
        if (v !== 'skip') return;
        try { o.prefs.set('story', 'short'); } catch { /* no prefs: cards stay on */ }
        if (isFn(sh.toast)) sh.toast(T.skipped);
      };
      const btn = (label, v, cls) => { const x = mk('button', 'pz-btn' + cls, label); x.type = 'button'; x.addEventListener('click', () => go(v)); acts.append(x); };
      btn(T.skip, 'skip', '');
      btn(T.continue, 'go', ' is-primary');
      const old = lede.querySelector('.pz-card'); // one card at a time: the one on show is already in Story so far
      if (old) old.replaceWith(el); else lede.append(el);
      if (b.on !== 'start') sh.announce((who ? who.name + ': ' : '') + plain(b.text)); // the start card is read in place
    }
    const draw = (b) => { // an ending is not drawn here: it goes in the result card (C2's chapter end), as the game passes
      if (o.show || !sh) return o.show && o.show(b); // chapter(beat.text) for shell.win's body; a card still on show goes
      if (b.kind === 'card') return card(b);
      const old = b.kind === 'ending' && sh.els && sh.els.lede && sh.els.lede.querySelector('.pz-card');
      if (old) old.remove();
      (b.kind === 'ending' && sh.say || sh.announce)(plain(b.text)); // an ending is said; the status line keeps the game's own
    };
    const cards = (ids) => new Set((it.beats || []).filter((b) => b && TRIGGERS[b.on] !== 'inline' && (!ids || ids.includes(b.id)))
      .map((b) => (TRIGGERS[b.on] === 'ending' ? '' : b.id))).size; // the solved and revealed endings are one card
    function showJournal() { // "Story so far": every card seen, from a player's action (the Contents), so a dialog is fine
      const body = mk('div', 'pz-beat'), list = journal(it, seen(), opened);
      let last = '';
      for (const e of list) { // a kicker once for each run of beats under it, like a chapter heading
        const b = (it.beats || []).find((x) => x && x.id === e.id), k = b && isFn(o.kicker) && o.kicker(b);
        if (k && k !== last) body.append(mk('p', 'pz-kick', k));
        last = k;
        body.append(...prose(e.text, T).childNodes);
      }
      if (!list.length) body.append(mk('p', 'pz-note', T.empty));
      style(); return sh.dialog({ title: T.journal, body });
    }
    function fire(on, k, { unlock } = {}) {
      if (!TRIGGERS[on]) throw err('fire', 'unknown trigger', on, RangeError);
      const back = on === 'return', m = now(), got = back && rec().back[id] === today ? [] : beats(it, { on, key: k }, back ? [] : seen(), m);
      const end = m !== 'full' && TRIGGERS[on] === 'ending' && (it.beats || []).find((x) => x && x.on === on); // short or off: the ending still joins Story so far
      if (!got.length && !end) return Promise.resolve([]);
      put((r) => { if (back) r.back[id] = today; else r.seen[id] = [...new Set([].concat(r.seen[id] || [], got.map((b) => b.id), end ? end.id : []))]; });
      const out = chain.then(async () => {
        const shown = [], e = end && (end.sealed ? await open(end.sealed, unlock, o).then((p) => keep(end.id, p), () => 0) : end);
        for (let b of got) {
          b = { ...b };
          if (b.sealed) {
            try { Object.assign(b, keep(b.id, await open(b.sealed, unlock, o))); }
            catch { qa('PZ.story: CONFIG beat "' + b.id + '" did not open. Fix: seal it again from the solved board.'); continue; }
          }
          if (e && b.id === 'short-end') b.sign = e.sign; // short mode: the ending's sign still comes
          b.parts = markup(b.text);
          try { await draw(Object.freeze(b)); } catch (e) { qa('PZ.story: showing beat "' + b.id + '" threw: ' + (e && e.message)); }
          shown.push(b);
        }
        return shown;
      });
      chain = out.catch(() => []);
      return out;
    }
    return Object.freeze({ mode: now, fire, seen, journal: () => journal(it, seen(), opened), showJournal,
      journalItem: () => ({ label: T.journal, note: T.of(cards(seen()), cards()), run: showJournal }),
      reset: () => put((r) => { delete r.seen[id]; delete r.back[id]; }) });
  }

  PZ.story = Object.freeze({ version: '0.2.1', check, mode, run, beats, journal, markup, norm, seal, open, prose, chapter, logbook, roman,
    style, TRIGGERS, CAPS, TEXT });
})(globalThis.PZ = globalThis.PZ || {});
/* == END STORY == */
