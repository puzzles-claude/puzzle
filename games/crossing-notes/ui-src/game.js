/* == GAME == Wiring CONFIG, Engine and core. Three ways in: the house crossings, a gift, the maker. */
PZ.config.guard(function main() {
'use strict';
const APP = 'crossing-notes', E = Engine, R = PZ.rng, D = document, S = PZ.state.storage;
// a story typo alone turns the story off; the crossings still play and __qa.errors names it
const sb = PZ.config.check(CONFIG, E.SPEC).errors, off = sb.length && sb.every((m) => /^CONFIG\.(story|puzzles\[\d+\]\.(beats|note|hook))/.test(m));
const cfg = PZ.config.load(off ? { ...CONFIG, story: { mode: 'off' }, puzzles: CONFIG.puzzles.map((p) => ({ ...p, beats: [], note: '', hook: '' })) } : CONFIG,
 E.SPEC, { title: (CONFIG.text && CONFIG.text.title) || 'This puzzle', app: APP });
if (off) PZ.config.qa().errors.push(...sb);
const T = cfg.text, U = T.ui, P = T.page, say = E.say, L = PZ.feel.light, RU = cfg.rules;
const BL = RU.blocklist.replace(/[a-z]/g, (c) => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97)).split(' '); // ROT13
D.documentElement.lang = cfg.lang;
PZ.config.qa({ version: { game: '1.2.0', gen: RU.gen } });
const prefs = PZ.state.prefs(APP, { ...PZ.state.PREFS, timer: false });
PZ.theme.init({ prefs, seed: APP, theme: cfg.theme });
PZ.feel.init({ prefs });
const store = PZ.state.store({ app: APP, version: 1, text: T.save }), timer = PZ.feel.timer();
const h = (t, a, ...k) => { const e = D.createElement(t); if (typeof a === 'string') a = { class: a }; for (const x in a) if (x === 'on') for (const y in a.on) e.addEventListener(y, a.on[y]); else if (a[x] != null && a[x] !== false) e.setAttribute(x, a[x] === true ? '' : a[x]); e.append(...k.filter((y) => y != null && y !== false)); return e; };
const btn = (k, cls, fn, a) => h('button', { type: 'button', class: 'pz-btn ' + (cls || ''), on: { click: fn }, ...a }, ...[].concat(k));
const NS = 'http://www.w3.org/2000/svg', sv = (t, a, ...k) => { const e = D.createElementNS(NS, t); for (const x in a) e.setAttribute(x, a[x]); e.append(...k); return e; };
const label = (b, t) => { (b.querySelector('.pz-lbl') || b).textContent = t; if (b.hasAttribute('aria-label')) { b.setAttribute('aria-label', t); b.title = t; } };
const json = (k, d) => { try { return JSON.parse(S.get('pz.' + APP + '.' + k)) || d; } catch (e) { return d; } };
const keep = (k, v) => S.set('pz.' + APP + '.' + k, JSON.stringify(v));
const storyOn = () => cfg.story.mode !== 'off' && prefs.get('story') !== 'off';
const tag = (e) => say(T.clueTag, { num: e.num, dir: T[e.dir] }), kick = (e) => say(U.clueKick, { num: e.num, dir: T[e.dir], len: e.len });

let mode = 'poster', key = '', puz = null, hist = null, view = null, done = false, help = null, curve = [], grid = null, all = {}, won = [];
let moved = -1, hintAt = -1, offT = 0, offN = 0, capHint = false, syncing = false, words = new Set(), lastK = -1, back = null, thru = null, fitW = 0, card = null;

// ---- the shell
const shell = PZ.shell.init({
 title: T.title, hook: '', prefs, store, timer, text: T.shell,
 toolbar: ['undo', 'redo', 'hint', 'check'],
 settings: ['motion', 'colors', { name: 'story', label: U.story, options: [{ value: 'full', label: U.on }, { value: 'off', label: U.off }] }, 'timer'],
 help: { body: T.help.concat(U.keys), controls: false }, menu: contents,
 on: { undo: () => step({ type: 'undo' }), redo: () => step({ type: 'redo' }), hint: giveHint, check: askCheck },
});
const X = shell.els, root = X.root, mast = X.header.querySelector('.pz-mast'), cap = X.status.parentNode;
mast.insertBefore(btn(h('span', {}, P.open), 'cn-pill', opener), mast.lastChild);
const pm = sv('svg', { viewBox: '0 0 52 52', class: 'cn-pm', 'aria-hidden': 'true' }, sv('circle', { cx: 26, cy: 26, r: 24, 'stroke-width': 1.5 }), sv('circle', { cx: 26, cy: 26, r: 19, 'stroke-dasharray': '2 3' }),
 sv('path', { d: 'M12 22q3.5-3 7 0t7 0 7 0 7 0M12 30q3.5-3 7 0t7 0 7 0 7 0' })); // a cancelled postmark
const hk = h('div', 'cn-hk');
X.hook.replaceWith(hk); hk.append(X.hook, pm);
const wrap = h('div', 'cn-wrap'), halo = h('div', 'cn-halo'), sheet = h('div', 'cn-sheet'), front = h('div', 'cn-front'), lit = h('div', 'cn-lit');
const cross = h('p', { class: 'cn-x2', 'aria-hidden': 'true' }), mk = h('section', 'cn-mk');
wrap.append(halo, sheet); sheet.append(front); front.append(lit);
front.setAttribute('data-pz-dense', '');
X.stage.append(wrap, cross, mk);
const pen = sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, sv('path', { d: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4' }));
const kb = h('div', { class: 'cn-kb', 'data-pz-dense': true }), after = h('div', 'cn-after'), dock = h('div', { class: 'cn-dock', role: 'region', 'aria-label': U.keysText.letters }, cap, kb, after);
X.controls.append(h('div', 'cn-pb', btn([pen, P.make], 'is-primary', () => maker())), dock);
const clue = PZ.words.cluebar(kb, { onPrev: () => step({ type: 'prev' }), onNext: () => step({ type: 'next' }), onTurn: () => step({ type: 'toggle' }), text: U.keysText });
PZ.words.keyboard(kb, { onKey: (c) => step(E.softKey(c)), onDelete: () => step({ type: 'backspace' }), text: U.keysText });
// CORE-WORKAROUND: pz-words commits keys on click, so rolls lose letters. Commit on press; drop the pointer's click.
kb.addEventListener('pointerdown', (e) => { const k = !e.button && e.target.closest('.pz-key'), l = k && k.getAttribute('aria-label'); if (l) step(l === U.keysText.del ? { type: 'backspace' } : E.softKey(l)); }, true);
kb.addEventListener('click', (e) => { if (e.detail && e.target.closest('.pz-key')) e.stopPropagation(); }, true);
const list = h('div', 'cn-list');
const howP = h('p');
X.side.setAttribute('role', 'complementary'); // CORE-WORKAROUND: core's side column is no landmark
X.side.append(h('section', 'cn-how', h('h2', {}, U.how), howP), list);
const turnB = btn(U.showAnswers, '', turn), resB = btn(U.result, '', () => showCard()), goB = btn('', '', () => (goB.k ? go(goB.k) : maker()));
after.append(turnB, resB, goB);

function contents() {
 const n = backs().length, hk0 = houseKey();
 return [{ label: T.shell.help || PZ.shell.TEXT.help, run: () => shell.help() }, { label: P.open, run: opener }, { label: P.make, run: () => maker() },
  { label: U.gifts, run: yourGifts }, { label: P.journal, note: say(P.journalCount, { n, total: cfg.puzzles.length }), run: journal },
  key !== hk0 && { label: say(U.goWeek, { n: hk0.split(':')[1] }), run: () => go(hk0) },
  { label: T.shell.settings || PZ.shell.TEXT.settings, run: () => shell.settings() }, { label: U.restart, run: restart }].filter(Boolean);
}

// ---- puzzles: house weeks 'h:<week>:<id>' (the earliest posted week not yet solved) and gifts 'g:<hash>'
function houseKey() {
 const n = cfg.puzzles.length, up = Math.min(n, E.weekly(R, n, R.daily.key(), RU.firstWeek).week);
 let i = cfg.puzzles.slice(0, up).findIndex((p) => !won.includes(p.id));
 if (i < 0) i = up - 1;
 return 'h:' + (i + 1) + ':' + cfg.puzzles[i].id;
}
const gifts = () => json('gifts', []);
let demo0 = '';
const demoC = () => demo0 || (demo0 = demoCode());
function puzzle(k) {
 const [kind, a, id] = k.split(':');
 if (kind === 'g') {
  const x = gifts().find((y) => y.id === k), d = x && E.decodeGift(R, x.code, { blocklist: BL });
  if (!d || !d.ok) return null;
  const g = d.gift, fr = g.from || U.someone;
  return { m: E.model(d.layout, g.entries), title: g.title || say(T.gift.from, { name: fr }), note: g.message, from: fr, to: g.to, vis: x.code !== demoC(),
   kicker: [g.from && say(U.from, { name: g.from }), g.to && say(U.for, { name: g.to })].filter(Boolean).join(', '), hook: '' };
 }
 const i = cfg.puzzles.findIndex((p) => p.id === id), r = i >= 0 && +a === i + 1 && E.prepare(R, cfg, i), p = cfg.puzzles[i];
 if (!r || !r.ok) return null;
 return { house: true, p, week: +a, m: r.model, title: T.title, note: p.note, from: (cfg.story.cast[0] || {}).name || T.title, to: '',
  kicker: say(U.kicker, { n: a }) + (won.includes(id) && !(all[k] && all[k].d) ? ' · ' + T.repeat : ''), hook: p.hook };
}
function open(k) {
 const p = puzzle(k);
 if (!p) { if (k === houseKey()) throw new Error('This week’s crossing could not be laid out.'); return open(houseKey()); }
 puz = p; key = k; moved = hintAt = lastK = -1; offN = 0; clearTimeout(offT); dock.querySelector('.cn-chip')?.remove();
 const m = p.m, sv0 = all[k];
 hist = PZ.state.history(E.apply, E.start(m, { assist: RU.assist }));
 if (sv0) hist.replay(sv0.m || [], sv0.r || []);
 done = hist.state.done; help = { c: 0, h: 0, r: 0, ...(sv0 && sv0.h) }; curve = (sv0 && sv0.c) || [];
 timer.restore(sv0 ? sv0.t : null);
 hist.subscribe(changed);
 shell.bindHistory(done ? null : hist);
 X.toolbar.querySelector('[data-pz-action=hint]').hidden = hist.state.assist === 'expert';
 view = E.startView(m, hist.state);
 root.style.setProperty('--cols', m.cols);
 if (!grid) grid = PZ.input.grid(front, { rows: m.rows, cols: m.cols, label: T.board, prefs, text: T.input, cell, tap, onCursor,
  commands: { status: () => status(), undo: () => step({ type: 'undo' }), redo: () => step({ type: 'redo' }), hint: giveHint } });
 else grid.resize(m.rows, m.cols);
 m.cells.forEach((i) => { if (m.num[i]) grid.cellEl(i / m.cols | 0, i % m.cols).append(h('i', { class: 'cn-n', 'aria-hidden': 'true', 'data-n': m.num[i] })); });
 shell.setTitle(p.title, p.kicker);
 X.header.style.setProperty('--tl', [...p.title].length);
 pm.toggleAttribute('hidden', !p.house);
 hookLine();
 for (const x of [back, thru]) if (x) x.remove();
 back = thru = null;
 for (const x of [front, kb, lit, halo]) { x.classList.remove('is-out', 'is-on'); x.inert = false; }
 root.classList.toggle('cn-done', done); label(turnB, U.showAnswers);
 setMode('poster');
 if (done) { back = backEl(); sheet.append(back); front.inert = true; PZ.feel.still((l) => { l.expose(lit); l.douse(front); l.ignite(back); }); }
 shell.setStatus(done ? nextLine() : '');
 labels(); listUi(); draw();
 PZ.config.qa({ puzzleId: k, size: { rows: m.rows, cols: m.cols }, moves: hist.moves, state: done ? 'solved' : 'playing',
  answer: () => (done ? [] : m.cells.filter((i) => hist.state.fill[i] !== m.sol[i]).map((i) => ({ sel: '[role=gridcell][data-r="' + (i / m.cols | 0) + '"][data-c="' + i % m.cols + '"]', key: m.sol[i] }))) });
}
function go(k) { open(k); save(); shell.announce(puz.house ? puz.kicker : puz.title); }
function nextLine() { // after a solve: what next
 const hk0 = houseKey(), more = puz.house && hk0 !== key;
 goB.k = more ? hk0 : ''; label(goB, more ? say(U.goWeek, { n: hk0.split(':')[1] }) : P.make);
 return !puz.house ? T.solved : more ? '' : puz.week < cfg.puzzles.length ? U.nextWeek : U.allDone;
}

// ---- layout: poster (first frame), play, make; fit the cells to the room
function setMode(md) {
 mode = md;
 for (const x of ['poster', 'play', 'make']) root.classList.toggle('cn-' + x, md === x);
 place(); fit(true);
}
function place() {
 const bar = mode !== 'poster' && innerWidth < 1180, H = X.header;
 root.classList.toggle('cn-bar', bar);
 if (bar) { H.querySelector('.pz-head').append(X.meter); H.append(X.toolbar); }
 else if (X.meter.parentNode !== dock) dock.prepend(X.meter, X.toolbar);
}
function fit(force) {
 if (!puz || (!force && done && fitW === innerWidth)) return;
 fitW = innerWidth;
 const m = puz.m, wide = innerWidth >= 1180, H = innerHeight, pad = wide ? 18 : innerWidth < 360 ? 8 : 13;
 const t = clue.el.querySelector('.pz-clue-t'), lg = m.entries.reduce((a, x) => (x.clue.length > a.clue.length ? x : a));
 if (mode === 'play' && !done) { t.style.height = ''; clue.el.classList.toggle('cn-long', [...lg.clue].length > 64); clue.set('0', lg.clue); t.style.height = t.offsetHeight + 'px'; }
 let cs = (Math.min(X.stage.clientWidth, wide ? 560 : 1e4) - 2 * pad) / m.cols;
 const st = (n) => (n - 2 * pad) / m.rows;
 if (mode === 'play' && !wide && !done) { const dh = dock.offsetHeight; root.style.setProperty('--cn-dh', dh + 'px'); cs = Math.min(cs, st(H - X.header.offsetHeight - dh - 24)); }
 else if (mode !== 'make') cs = Math.min(cs, st(H - X.header.offsetHeight + 40 - (wide ? 24 : 76)));
 cs = Math.max(Math.max(m.cols, m.rows) > 12 ? 24 : 25, Math.min(52, cs));
 root.style.setProperty('--cs', cs.toFixed(2) + 'px'); root.style.setProperty('--pad', pad + 'px');
 const b = backEl(); // measure the note, then remove it (no leak)
 b.classList.add('cn-meas'); sheet.append(b);
 sheet.style.height = Math.ceil(Math.max(m.rows * cs + 2 * pad, b.scrollHeight)) + 'px';
 b.remove();
 if (view) clueUi();
 cross.hidden = !(mode === 'poster' && !done || mode === 'play' && !done && (wide || H - wrap.getBoundingClientRect().bottom - dock.offsetHeight >= 40));
}
addEventListener('resize', () => { place(); fit(); });
if (D.fonts) D.fonts.ready.then(() => fit(true));
function hookLine() { shell.setHook(puz.vis ? U.visitor : puz.house && storyOn() ? puz.hook : ''); }
prefs.subscribe((k) => { if (k === 'story' && puz) { hookLine(); clueUi(); if (back) { const b = backEl(); b.className = back.className; b.inert = back.inert; back.replaceWith(b); back = b; } } });

// ---- play: the engine owns the cursor; the core grid follows it
function play() {
 if (mode === 'play' || done) return;
 setMode('play');
 if (innerWidth < 1180) L.expose(X.header, { dur: 200, cls: 'cn-on' });
 L.ignite(dock, { from: 'translateY(24px)', dur: 200, cls: 'cn-on' });
 if (!json('tip', 0)) { keep('tip', 1); shell.setStatus(U.tip); }
 timer.start();
 meter(); offer();
}
function offer() { // once after 120 s with no progress, 3 times a puzzle at most, never when Hint is hidden
 clearTimeout(offT);
 if (offN < 3) offT = setTimeout(() => { if (mode === 'play' && !done && !X.toolbar.querySelector('[data-pz-action=hint]').hidden) { offN++; shell.setStatus(U.offer); capHint = true; } }, 12e4);
}
function step(it) {
 if (!it || !hist || done) return;
 if (mode !== 'play') play();
 moved = -1;
 const r = E.input(puz.m, hist.state, view, it);
 view = r.view;
 if (r.command) hist[r.command]();
 if (r.action) hist.dispatch(r.action); else { hintAt = -1; draw(); }
}
function tap(r, c) {
 const i = r * puz.m.cols + c, first = mode !== 'play';
 if (done) return 'select';
 if (first) play();
 if (puz.m.sol[i] === '.' || moved === i || first) { moved = -1; draw(); } else step({ type: 'tap', i });
 return 'select';
}
function onCursor(r, c) {
 const m = puz.m, i = r * m.cols + c;
 if (syncing || done || m.sol[i] === '.' || i === view.cur) return;
 view = E.input(m, hist.state, view, { type: 'tap', i }).view; moved = i; draw();
}
D.addEventListener('keydown', (e) => {
 const a = D.activeElement, body = !a || a === D.body || a === D.documentElement, tb = X.toolbar.contains(a);
 if (!hist || done || mode === 'make' || !(body || tb || front.contains(a)) || D.querySelector('dialog[open]')) return;
 const it = E.keyIntent(e);
 if (!it || (tb && !/^(undo|redo)$/.test(it.type))) return;
 e.preventDefault();
 if (body) grid.focus();
 step(it);
}, true);
function changed(s, why) {
 if (why === 'load') return;
 hintAt = -1;
 if (capHint) { capHint = false; shell.setStatus(''); }
 const a = hist.last && hist.last.action, m = puz.m;
 if ((why === 'undo' || why === 'redo') && a && a.i != null && a.i !== view.cur) view = E.input(m, s, view, { type: 'tap', i: a.i }).view;
 timer.input(); offer();
 const x = E.letters(m, s), f = x.filled / x.total;
 if (!curve.length || curve[curve.length - 1][1] !== f) { curve.push([timer.elapsed(), f]); if (curve.length > 300) curve = curve.filter((y, j) => j % 2); }
 draw(); save();
 if (s.done && !done) return win();
 if (x.filled === x.total) shell.setStatus(P.full);
}
function draw() {
 if (!puz) return;
 const m = puz.m;
 words = new Set(mode === 'play' && !done ? E.scope(m, view, 'word') : []);
 const r = view.cur / m.cols | 0, c = view.cur % m.cols, g = grid.cursor;
 if (g.r !== r || g.c !== c) { syncing = true; grid.moveTo(r, c, { focus: mode === 'play' && front.contains(D.activeElement), announce: false }); syncing = false; }
 grid.refresh(); meter(); clueUi(); labels();
 if (mode === 'play' && !done && innerWidth < 1180) { // the active word clears the dock by 8 px, and the play bar
  const r = [...front.querySelectorAll('.is-word,.is-current')].map((e) => e.getBoundingClientRect()), lo = Math.max(...r.map((x) => x.bottom)) - innerHeight + dock.offsetHeight + 8;
  const hi = Math.min(...r.map((x) => x.top)) - X.header.offsetHeight - 8;
  if (lo > 0 || hi < 0) scrollBy(0, lo > 0 ? Math.min(lo, hi) : hi);
 }
}
function cell(r, c) {
 const m = puz.m, i = r * m.cols + c, s = hist.state, f = s.fill[i], k = s.mark[i];
 if (m.sol[i] === '.') return { text: '', spoken: U.block, empty: false, cls: 'cn-x' };
 const ids = [m.acr[i], m.dwn[i]].filter((j) => j >= 0).map((j) => tag(m.entries[j])).join(', ');
 return { text: f === '.' ? '' : f, empty: f === '.', bad: k === 'x', spoken: [f === '.' ? U.blank : f, ids, k === 'c' && U.right, k === 'r' && U.shown].filter(Boolean).join(', '),
  cls: (words.has(i) ? 'is-word' : '') + (k === 'c' || k === 'r' || k === 'g' ? ' cn-' + k : '') + (i === hintAt ? ' is-hint' : '') };
}
function meter() {
 if (mode !== 'play' && !done) return;
 const x = E.letters(puz.m, hist.state), t = say(T.counter, { letters: x.filled, max: x.total });
 shell.setMeter(done ? 1 : x.filled / x.total * 0.92, t, t);
}
function status() { const x = E.letters(puz.m, hist.state); return say(T.counter, { letters: x.filled, max: x.total }); }
function clueUi() {
 const m = puz.m, k = E.entryAt(m, view), e = m.entries[k], o = (e.dir === 'across' ? m.dwn : m.acr)[view.cur];
 clue.set(kick(e), e.clue);
 clue.el.classList.toggle('is-hint', hintAt >= 0);
 clue.el.classList.toggle('cn-long', [...e.clue].length > 64);
 howP.textContent = puz.note && (!puz.house || storyOn()) ? say(P.inline, { name: puz.from }) : P.goal;
 cross.setAttribute('aria-hidden', mode !== 'poster');
 cross.textContent = mode === 'poster' ? howP.textContent : o >= 0 ? kick(m.entries[o]) + ' · ' + m.entries[o].clue : '';
 for (const b of list.querySelectorAll('button')) if (+b.dataset.k === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
 if (k !== lastK && mode === 'play' && !done) { lastK = k; PZ.input.announce(kick(e) + ': ' + e.clue); } // CORE-WORKAROUND: PZ.words.cluebar has no live region
}
function labels() {
 const a = hist.log().slice(-1)[0], b = X.toolbar.querySelector('[data-pz-action=undo]'), m = puz.m;
 const at = (i) => tag(m.entries[E.entryAt(m, { cur: i, dir: view.dir })]);
 const t = !a ? U.undo : a.type === 'letter' ? say(U.undoLetter, { ch: a.ch, clue: at(a.i) }) : a.type === 'clear' ? say(U.undoClear, { clue: at(a.i) }) : U.undoMark;
 if (b) { b.setAttribute('aria-label', t); b.title = t; }
}
function listUi() {
 list.textContent = '';
 for (const dir of ['across', 'down']) {
  const ul = h('ul');
  for (const e of puz.m.entries) if (e.dir === dir) ul.append(h('li', {}, btn([h('b', {}, String(e.num)), e.clue], '', () => { step({ type: 'clue', k: e.k }); grid.focus(); }, { 'data-k': e.k })));
  list.append(h('h2', {}, T[dir]), ul);
 }
}

// ---- Hint, Check, Reveal: the only things that show right and wrong
function giveHint() {
 if (done || !hist) return;
 if (mode !== 'play') play();
 const m = puz.m, x = E.hint(m, hist.state, view);
 if (!x) return T.hints.none;
 const e = m.entries[x.k], a = E.hintAction(x);
 if (x.kind === 'check') help.c++; else if (x.kind !== 'fix') help.h++;
 view = { cur: x.cells[0], dir: e.dir };
 if (!a || !hist.dispatch(a)) draw();
 if (done) return;
 hintAt = x.cells[0]; draw(); save(); capHint = true;
 return say(T.hints[x.kind], { clue: tag(e), n: x.kind === 'fix' ? x.cells.length : x.n });
}
function askCheck() {
 if (done || !hist) return;
 if (mode !== 'play') play();
 const m = puz.m, s0 = hist.state, x = E.letters(m, s0), ex = s0.assist === 'expert', full = x.filled === x.total;
 const acts = ex ? (full ? [{ label: U.checkGrid, value: 'grid', primary: true }] : []) : [{ label: U.checkWord, value: 'word', primary: true }, { label: U.checkGrid, value: 'grid' }, { label: U.reveal, value: 'reveal' }];
 shell.dialog({ title: U.check, body: ex && !full ? U.checkFull : null, actions: acts.concat({ label: U.cancel, value: null }), sheet: true }).then((v) => {
  if (!v || done) return;
  const cells = E.scope(m, view, v === 'grid' ? 'grid' : 'word');
  if (v === 'reveal') { help.r++; hist.dispatch({ type: 'reveal', cells }); return; }
  if (hist.dispatch({ type: 'check', cells })) help.c++;
  const n = cells.filter((i) => hist.state.mark[i] === 'x').length;
  shell.announce(!cells.some((i) => s0.fill[i] !== '.') ? U.checkEmpty : n > 1 ? say(P.checkBad, { n }) : n ? P.checkBad1 : P.checkGood);
  save();
 });
}
function restart() {
 const old = all[key], k = key;
 delete all[key]; open(k); play(); save();
 const b = btn(U.undo, 'cn-chip', () => { b.remove(); all[k] = old; open(k); play(); save(); });
 dock.append(b); fit(true); setTimeout(() => { if (b.isConnected) { b.remove(); fit(true); } }, 1e4);
 shell.setStatus(puz.kicker.includes(T.repeat) ? puz.kicker : U.restarted);
}

// ---- the light moment: the note shows through, the sheet turns over
function backEl() {
 const p = puz, on = !p.house || storyOn(), b = h('section', { class: 'cn-back', role: 'region', 'aria-labelledby': 'cn-bh' });
 const gh = h('div', { class: 'cn-gh', 'aria-hidden': 'true' });
 for (const ch of p.m.sol) gh.append(h('i', ch === '.' ? 'x' : {}, ch === '.' ? '' : ch));
 b.append(gh, pm.cloneNode(true), h('h2', { id: 'cn-bh' }, p.house && !on ? say(U.kicker, { n: p.week }) : say(U.from, { name: p.from })));
 if (on) b.append(...[p.to && h('p', {}, say(U.dear, { name: p.to })), h('p', { id: 'cn-bn' }, p.note), h('p', 'cn-sig', p.from), p.vis && h('p', 'cn-vis', U.visitor)].filter(Boolean));
 return b;
}
function win() {
 done = true;
 if (puz.house && !won.includes(puz.p.id)) won.push(puz.p.id);
 const ms = timer.complete(), red = PZ.feel.reduced(), t0 = performance.now(), helped = help.r > 0 || hist.state.reveals > 0;
 shell.bindHistory(null); PZ.config.qa({ moves: hist.moves });
 save();
 back = backEl(); sheet.append(back); front.inert = true;
 if (puz.note && (!puz.house || storyOn())) {
  thru = h('div', { class: 'cn-thru', 'aria-hidden': 'true' }, puz.note);
  front.insertBefore(thru, grid.el);
 }
 words = new Set(); grid.refresh();
 X.stage.style.overflow = 'visible';
 PZ.input.announce(puz.house && !storyOn() ? T.solved : say(U.live, { name: puz.from }));
 PZ.feel.solve((l) => {
  if (!helped) l.ignite(halo, { from: 'scale(.92)', dur: 380 });
  l.expose(lit, { dur: 380 }); meter(); shell.setStatus(helped ? T.solvedHelp : P.held);
  if (thru) l.expose(thru, { dur: 260, delay: 180 });
  l.douse(front, { dur: 160, delay: 480 }); l.douse(kb, { dur: 140, delay: 500 }); kb.inert = true;
  l.ignite(back, { from: 'perspective(1400px) rotateY(-90deg)', dur: 260, delay: 520 });
 }, { breath: 120, cardAt: 880, hold: 420 }).then((skipped) => {
  if (skipped) return showCard(ms);
  // CORE-WORKAROUND: PZ.feel.solve caps cardAt at 800 ms; wait to 880 (540 reduced). A tap or key skips.
  const end = (e) => {
   clearTimeout(t); removeEventListener('pointerdown', end, true); removeEventListener('keydown', end, true);
   if (e) { e.preventDefault(); e.stopPropagation(); D.getAnimations().forEach((a) => a.finish()); }
   showCard(ms);
  }, t = setTimeout(end, Math.max(0, (red ? 540 : 880) - (performance.now() - t0)));
  addEventListener('pointerdown', end, true); addEventListener('keydown', end, true);
 });
}
function helpText() {
 if (help.r || hist.state.reveals) return U.withHelp;
 const c = help.c, n = help.h;
 return [c && (c > 1 ? say(U.checkN, { n: c }) : U.check1), n && (n > 1 ? say(U.hintN, { n }) : U.hint1)].filter(Boolean).join(', ') || U.noHelp;
}
function showCard(ms0) {
 const p = puz, g = !p.house, ms = ms0 == null ? timer.elapsed() : ms0, time = PZ.feel.formatTime(ms), hp = helpText(), rev = hp === U.withHelp;
 root.classList.add('cn-done'); X.stage.style.overflow = ''; shell.setStatus(nextLine());
 const v = [];
 for (let k = 1; k <= 10; k++) { let x = 0; for (const [a, f] of curve) if (a <= ms * k / 10) x = f; v.push(x); }
 v[9] = 1;
 const bars = PZ.shell.shareCurve(v), text = say(g ? U.shareGift : U.shareHouse, { time, help: hp, curve: bars, n: p.week });
 const beat = p.house && storyOn() && (p.p.beats || []).find((b) => b.on === (rev ? 'revealed' : 'solved'));
 D.documentElement.style.setProperty('--cn-room', Math.round(innerHeight - sheet.offsetHeight - 20) + 'px');
 shell.win({ kicker: g ? say(U.cardGift, { name: p.from }) : say(U.cardHouse, { n: p.week }), title: g ? p.title : !storyOn() ? (rev ? T.solvedHelp : T.solved) : p.p.title,
  line: beat ? beat.text : p.vis ? U.visitor : '', share: { text, alt: text.split('\n').filter((l, i) => i !== 1).join(' '), curve: v },
  stats: [g && { label: U.words, value: String(p.m.entries.length) }, { label: U.time, value: time }, { label: U.help, value: hp }].filter(Boolean),
  next: g ? { label: U.writeBack, run: () => maker(p.from) } : goB.k ? { label: goB.textContent, run: () => go(goB.k) } : { label: P.make, run: () => maker() } });
 const d = card = D.querySelector('.pz-dlg[data-pz-dialog=win]'), cp = d.querySelector('[data-pz-action=copy]'), nx = d.querySelector('[data-pz-action=next]'), ln = d.querySelector('.pz-line');
 if (ln) ln.id = 'cn-ln';
 d.setAttribute('aria-describedby', [back && back.querySelector('#cn-bn') && 'cn-bn', ln && 'cn-ln'].filter(Boolean).join(' '));
 label(cp, g ? U.copyNote : U.share);
 const extra = g ? btn(turnLabel(), 'cn-turn', turn) : btn([P.journal + ' ', h('small', {}, say(P.journalCount, { n: backs().length, total: cfg.puzzles.length }))], '', () => { d.close(); setTimeout(journal); });
 if (g || innerHeight >= 700) cp.after(extra); // short phones keep the stats in view
 if (!g) { cp.classList.add('is-primary'); nx.classList.remove('is-primary'); cp.focus(); }
}
const turnLabel = () => (back && !back.classList.contains('is-out') ? U.showAnswers : U.showNote);
function turn() {
 if (!back) return;
 const toFront = !back.classList.contains('is-out'), a = toFront ? back : front, b = toFront ? front : back;
 b.classList.remove('is-out');
 L.douse(a, { dur: 160 }); L.ignite(b, { from: 'perspective(1400px) rotateY(-90deg)', dur: 260, delay: 160 });
 a.inert = true; b.inert = false;
 for (const x of [turnB, card && card.isConnected && card.querySelector('.cn-turn')]) if (x) label(x, turnLabel());
}

// ---- story: the hook, the back, the card's line and the journal
function backs() {
 return cfg.puzzles.map((p, i) => ({ week: i + 1, p })).filter((x) => won.includes(x.p.id));
}
function journal() {
 const box = h('div', {}), on = storyOn(), bs = backs(), f = (p, o) => on && ((p.beats || []).find((x) => x.on === o) || {}).text;
 for (const { week, p } of bs) {
  box.append(...[h('p', 'pz-kick', say(U.kicker, { n: week })), h('h3', {}, p.title), on && p.hook && h('p', 'cn-hook', p.hook), on && h('p', 'cn-note', p.note),
   on && h('p', 'cn-sig', (cfg.story.cast[0] || {}).name), f(p, 'unit') && h('p', 'cn-also', say(U.also, { text: f(p, 'unit') })), f(p, 'solved') && h('p', {}, f(p, 'solved'))].filter(Boolean));
 }
 shell.dialog({ title: P.journal, body: bs.length ? box : U.journalEmpty });
}

// ---- gifts: open one, keep it on this device, or make one
function keepGift(code) {
 const d = E.decodeGift(R, code, { blocklist: BL }), id = 'g:' + E.hash32(code), list0 = gifts().filter((x) => x.id !== id);
 keep('gifts', [{ id, code, title: d.gift.title, from: d.gift.from }].concat(list0).slice(0, 40));
 return id;
}
function demoCode() {
 const s = E.sanitizeGift(cfg.demoGift, { mode: 'make', blocklist: BL });
 return E.encodeGift(R, { ...s.gift, layout: E.build(R, s.gift.entries, { maxLane: RU.maxLane, phoneGrid: RU.phoneGrid }) }).code;
}
const wrapText = (g, code) => say(cfg.shareUrl ? P.wrapUrl : P.wrap, { from: g.from || U.someone, title: g.title || T.title, url: cfg.shareUrl }) + '\n\n' + code;
function opener() {
 let pick = null, t1 = 0, t2 = 0;
 const id = 'cn-ta', ta = h('textarea', { id, rows: 5, autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false' });
 const err = h('p', { class: 'cn-err', 'aria-live': 'polite' }), env = h('div', { class: 'cn-env', hidden: true });
 const clr = btn(U.clear, '', clear), chip = btn(U.codeRead, '', clear, { hidden: true });
 const ex = btn(U.example, 'cn-exb', () => { ta.value = wrapText(cfg.demoGift, demoC()); run(true); });
 const box = h('div', {}, h('label', { for: id }, U.paste), ta, h('p', 'cn-hint', U.pasteHint), err, h('div', {}, clr, chip), env, ex);
 function clear() { ta.value = ''; err.textContent = ''; env.hidden = chip.hidden = true; ta.hidden = clr.hidden = false; ta.focus(); }
 function run(show) {
  clearTimeout(t2);
  const r = E.decodeGift(R, ta.value, { blocklist: BL }), g = r.gift;
  if (r.ok) {
   const code = E.encodeGift(R, { ...g, layout: r.layout }).code;
   err.textContent = ''; ta.blur(); ta.hidden = clr.hidden = true; chip.hidden = false; env.hidden = false; env.textContent = '';
   env.append(h('p', 'cn-to', g.to ? say(U.to, { name: g.to }) : g.title), h('p', {}, say(U.envMeta, { title: g.title || T.title, n: g.entries.length, from: g.from || U.someone })),
    code !== demoC() ? h('p', 'cn-hint', U.visitor) : '', btn(U.unfold, 'is-primary', () => { pick = code; box.closest('dialog').close(); }));
   env.lastChild.focus();
  } else {
   env.hidden = true;
   const msg = ta.value.trim() ? T.gift[r.reason] || T.gift.invalid : '';
   if (show) err.textContent = msg; else t2 = setTimeout(() => { err.textContent = msg; }, 1050);
  }
 }
 ta.addEventListener('paste', () => setTimeout(() => run(true)));
 ta.addEventListener('input', () => { clearTimeout(t1); clearTimeout(t2); err.textContent = ''; t1 = setTimeout(() => run(false), 150); });
 const p = shell.dialog({ title: P.open, body: box, actions: [{ label: U.close, value: null }], sheet: true });
 box.closest('dialog').classList.add('cn-od');
 ta.focus();
 p.then(() => { clearTimeout(t1); clearTimeout(t2); if (pick) go(keepGift(pick)); });
}
function yourGifts() {
 let pick = null;
 const ul = h('ul', 'pz-toc');
 for (const x of gifts()) ul.append(h('li', {}, h('button', { type: 'button', on: { click: () => { pick = x.id; ul.closest('dialog').close(); } } }, h('span', {}, x.title || T.title), h('small', {}, x.from || ''))));
 shell.dialog({ title: U.gifts, body: ul.children.length ? h('div', {}, ul, gifts().some((x) => x.code !== demoC()) && h('p', 'cn-hint', U.visitor)) : U.noGifts }).then(() => { if (pick) go(pick); });
}

// ---- the maker: front (words, clues), back (note), Fold and copy; the code rebuilds as you write
let dr = null, ready = null, job = 0, rbT = 0, tab = 'front', sawBack = false, tried = false;
const F = {};
function maker(to) {
 dr = json('draft', null) || { title: '', to: '', from: '', message: '', entries: [] };
 if (to != null) dr.to = to;
 while (dr.entries.length < 5) dr.entries.push({ answer: '', clue: '' });
 if (!F.root) makerUi();
 for (const k of ['to', 'title', 'from', 'message']) F[k].value = dr[k] || '';
 sawBack = tried = false; rows(); setTab('front'); root.classList.remove('cn-done'); setMode('make'); changed2();
 scrollTo(0, 0);
}
function inp(k, ph, lab, cls, tg) {
 const e = h(tg || 'input', { class: 'cn-in ' + (cls || ''), placeholder: ph, 'aria-label': lab, autocomplete: 'off' });
 e.addEventListener('input', () => { dr[k] = e.value; changed2(); });
 return (F[k] = e);
}
function makerUi() {
 const g = cfg.demoGift;
 F.tf = btn(U.tabFront, '', () => setTab('front'), { role: 'tab', 'aria-controls': 'cn-pf' });
 F.tb = btn(U.tabBack, '', () => setTab('back'), { role: 'tab', 'aria-controls': 'cn-pk' });
 F.cnt = h('span', 'cn-cnt'); F.wf = h('h2', {}); F.rows = h('ol', 'cn-rows');
 F.pf = h('div', { role: 'tabpanel', id: 'cn-pf', 'aria-label': U.tabFront }, h('p', 'cn-dear', U.dearWord + ' ', inp('to', g.to, U.theirName, 'cn-nm'), ','), h('div', 'cn-wh', F.wf, F.cnt), F.rows,
  btn(U.addWord, '', () => { dr.entries.push({ answer: '', clue: '' }); rows(); F.rows.lastChild.querySelector('input').focus(); changed2(); }));
 F.nc = h('span', 'cn-cnt');
 F.pb = h('div', { role: 'tabpanel', id: 'cn-pk', 'aria-label': U.tabBack }, h('label', {}, U.envelope, inp('title', g.title, U.envelope, 'cn-ti')), inp('message', g.message, U.note, 'cn-msg', 'textarea'), F.nc,
  h('p', 'cn-dear', U.withLove + ' ', inp('from', g.from, U.yourName, 'cn-nm')));
 F.band = h('p', 'cn-band'); F.err = h('p', 'cn-lint'); F.pii = h('p', { class: 'cn-lint', hidden: true }, T.maker.pii);
 F.pre = h('pre', { class: 'cn-pre', id: 'cn-pre' }); F.st = h('p', { role: 'status', class: 'cn-st' });
 F.man = h('textarea', { class: 'cn-in cn-man', readonly: true, rows: 4, hidden: true, 'aria-label': P.copyFailed });
 F.send = btn(U.send, 'is-primary', send); F.all = btn(U.showAll, '', () => { F.pre.classList.toggle('is-all'); F.all.hidden = true; }, { 'aria-controls': 'cn-pre' });
 mk.append(h('div', 'cn-tabs', h('div', { role: 'tablist', class: 'cn-tl' }, F.tf, F.tb), btn(U.close, 'cn-close', () => open(key))), F.pf, F.pb, h('div', 'cn-send', F.band, F.err, F.pii, h('p', 'pz-kick', U.codeLabel), F.pre, F.all,
  h('p', 'cn-hint', T.help[4]), h('div', 'cn-acts', F.send), F.st, F.man));
 F.root = mk;
}
function setTab(t) {
 tab = t; if (t === 'back' && !sawBack) { sawBack = true; changed2(); }
 for (const [b, p, on] of [[F.tf, F.pf, t === 'front'], [F.tb, F.pb, t === 'back']]) { b.setAttribute('aria-selected', on); p.hidden = !on; }
 shell.setTitle(t === 'front' ? U.front : U.back, P.make); X.header.style.setProperty('--tl', 18);
}
function rows() {
 F.rows.textContent = '';
 dr.entries.forEach((e, j) => {
  const d = cfg.demoGift.entries[j] || {}, n = j + 1, a = h('input', { class: 'cn-in cn-w', placeholder: d.answer || '', 'aria-label': say(U.word, { n }), autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false' });
  const c = h('input', { class: 'cn-in cn-cl', placeholder: d.clue || '', 'aria-label': say(U.clueFor, { n }), autocomplete: 'off' });
  a.value = e.answer; c.value = e.clue;
  a.addEventListener('input', () => { e.answer = a.value; changed2(); }); c.addEventListener('input', () => { e.clue = c.value; changed2(); });
  F.rows.append(h('li', 'cn-row', a, btn('×', '', () => { dr.entries.splice(j, 1); rows(); changed2(); }, { 'aria-label': say(U.remove, { n }) }), c, h('p', 'cn-lint')));
 });
}
const used = () => dr.entries.map((e, j) => [e, j]).filter(([e]) => (e.answer + e.clue).trim());
function changed2() {
 keep('draft', dr);
 const u = used(), c = E.counter(u.map(([e]) => e), { maxLane: RU.maxLane, phoneGrid: RU.phoneGrid });
 F.wf.textContent = say(U.wordsFor, { name: dr.to.trim() || U.them });
 F.cnt.textContent = say(T.counter, { letters: c.letters, max: c.max });
 F.nc.textContent = say(U.noteCount, { n: [...dr.message].length, max: E.CAPS.message });
 ready = null; label(F.send, U.folding); F.send.setAttribute('aria-disabled', 'true'); F.st.textContent = ''; F.man.hidden = true;
 clearTimeout(rbT); rbT = setTimeout(rebuild, 400);
}
function lint(errs, u) {
 const li = F.rows.children, msg = (x) => say(T.maker[x.code] || x.message, x.params || {});
 for (const l of li) l.lastChild.textContent = '';
 let top = '';
 for (const x of errs) {
  if (x.code === 'messageEmpty' ? !tried : !sawBack && !u.length) continue; // no red on a fresh maker
  const r = x.j != null && u[x.j] && li[u[x.j][1]]; if (r) r.lastChild.textContent = r.lastChild.textContent || msg(x); else top = top || msg(x);
 }
 F.err.textContent = top;
}
function rebuild() {
 const n = ++job, u = used(), s = E.sanitizeGift({ ...dr, entries: u.map(([e]) => e) }, { mode: 'make', clueBar: RU.clueBar, blocklist: BL });
 lint(s.errors.concat(s.warnings.filter((w) => w.code !== 'pii')), u); F.pii.hidden = !s.warnings.some((w) => w.code === 'pii');
 const stop = () => label(F.send, U.send);
 if (!s.ok) return stop();
 R.offThread(function* (x) { return yield* Engine.buildSteps(PZ.rng, x.entries, x.opts); }, { entries: s.gift.entries, opts: { maxLane: RU.maxLane, phoneGrid: RU.phoneGrid } }, { scripts: ['pz-core', 'engine'] })
  .then((lay) => {
   if (n !== job) return;
   if (!lay.ok) { lint(lay.errors, u); return stop(); }
   const e = E.encodeGift(R, { ...s.gift, layout: lay }), f = E.friendliness(lay);
   if (!e.ok) { lint(e.errors, u); return stop(); }
   ready = e.code; F.pre.textContent = e.code; F.send.removeAttribute('aria-disabled'); stop();
   F.band.textContent = say(T.bands[f.band], { word: f.word });
  }, () => { if (n === job) stop(); });
}
function send() { // copy inside the click; if refused, the text waits selected
 if (!ready) { sawBack = tried = true; rebuild(); return; }
 const t = wrapText(dr, ready);
 let p;
 try { p = navigator.clipboard.writeText(t); } catch (e) { p = Promise.reject(e); }
 Promise.resolve(p).then(() => { label(F.send, U.folded); F.st.textContent = say(P.copied, { to: dr.to.trim() || U.them }); },
  () => { F.man.hidden = false; F.man.value = t; F.man.focus(); F.man.select(); F.st.textContent = P.copyFailed; });
}

// ---- saves: every puzzle played and the weeks solved
const snap = () => ({ m: hist.log(), r: hist.redoLog(), t: timer.toJSON(), h: help, c: curve, d: done || undefined });
function save() { if (hist) { all[key] = snap(); store.save({ cur: key, all, won }); } }
PZ.state.boot({ store, snapshot: () => ({ cur: key, all: hist ? { ...all, [key]: snap() } : all, won }), start(data) {
 all = (data && data.all) || {};
 won = (data && Array.isArray(data.won) ? data.won : []).filter((x) => typeof x === 'string');
 for (const k in all) { const id = k.split(':')[2]; if (k[0] === 'h' && all[k] && all[k].d && !won.includes(id)) won.push(id); }
 const c = data && data.cur;
 open(c && c[0] === 'g' && gifts().some((x) => x.id === c) ? c : houseKey());
} });
PZ.config.ready(done ? 'solved' : 'playing');
});
// Copy for Claude on core's error box
(function copyForClaude() {
const box = document.querySelector('[data-pz-fail="overlay"]'), mk = (t) => document.createElement(t);
if (!box || box.querySelector('.pz-copy-claude')) return;
const text = 'Please fix these problems in my puzzle page (they are in CONFIG at the top of the file):\n' + [...box.querySelectorAll('li')].map((li) => '- ' + li.textContent.trim()).join('\n');
const btn = mk('button'), note = mk('pre'), shown = () => { note.hidden = false; btn.textContent = 'Select the text below and copy it'; };
btn.type = 'button'; btn.className = 'pz-copy-claude'; btn.textContent = 'Copy for Claude';
note.className = 'pz-copy-text'; note.hidden = true; note.textContent = text;
btn.addEventListener('click', () => { try { navigator.clipboard.writeText(text).then(() => { btn.textContent = 'Copied'; }, shown); } catch (e) { shown(); } });
(box.querySelector('ul') || box).after(btn, note);
})();
