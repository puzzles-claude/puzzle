# Moving a game page to core 0.2.1

Core 0.2.1 is a fix release. A page built on 0.2.0 runs on 0.2.1 with its `CORE-WORKAROUND`s still in: rebuild it with `build-page.mjs` and it works. Then take the workarounds out, one edit at a time, as listed below. Every edit here was applied by script to a copy of the live page (taken 2026-12-11; Crossing re-taken after its latest edit) and measured on it; each edited copy has no `CORE-WORKAROUND` left and passes check-page.

## 1. Order of work

1. `node .claude/skills/puzzle-artifact/scripts/build-page.mjs games/<game>/page/index.html` inlines core 0.2.1 and its kits.
2. Delete `theme.hue` from `CONFIG` if the page sets `band`, `ink` and `fill` too (§2). None of the three live pages does; the old worktree copy of Crossing Notes does.
3. Make the edits for your game (§4–§6). Each is a plain find and replace that matches once.
4. Run `check-page.mjs`, the game's own tests, then one `emu-qa.mjs` matrix with the win run (owner and anon, light and dark, 390 and 1240).

## 2. What 0.2.1 changes that a page can see

Nothing here breaks a 0.2.0 page, with two exceptions, both tested:

- **`theme.hue` is reported when it is not read.** If `CONFIG.theme` sets `band`, `ink` and `fill`, core never reads `hue`, and now it says so: `CONFIG.theme.hue is not read: band, ink and fill are set. Fix: delete it.` The note goes to `console.warn` and `__qa.warnings`, never to the page, but emu-qa fails on any `__qa.warnings` (#54). Delete the line. `hue` is still read when one of `band`, `ink` or `fill` is missing.
- **Short story mode now opens the sealed ending.** In short mode, `fire('solved', …, {unlock})` returns the `short-end` beat carrying the sealed ending's `sign`, and the ending goes into Story so far. A test that pinned the 0.2.0 behaviour (no sign in short mode) must flip. Marrowby's does (§6).

What changed, so you know what each workaround was waiting for:

| Area | 0.2.0 | 0.2.1 |
|---|---|---|
| Wide layout | `.pz-side` and the sheet switched on a container query; the layout on a media query | all on `@media (min-width:1180px)`; `.pz-side` is a `complementary` landmark |
| Landmarks | meter, toolbar and controls in no region | they sit in `.pz-play` (`role=region`, `CONFIG.text.shell.panel`, "Progress and tools"); the footer stays outside |
| Result sheet (phones) | ignored the board | `max-height` is the room under the board when that is at least 150 px |
| Tap ring | dashed, like the conflict mark | solid; in forced colours only while the grid has focus |
| `.is-bad` mark | bottom-right triangle | top-right |
| `cellLabel` | said "given" twice when `spoken` had it | says it once |
| Undo/Redo status | overwrote the game's status from the same tick | `PZ.input.echo`: speaks only if nothing else spoke in that task |
| `feel.solve` / `win` | `cardAt` capped at 800 ms | capped at 1200 ms |
| `feel.demo` | cleared 50 ms after the last animation | `hold` option (default 50) |
| `.is-out` | set only by fx, idle and shake | `.is-out{opacity:0}` is global, so `douse` works anywhere |
| Kicker, How to play h3 | 13 px and 18.72 px | 12 px and 1em |
| Forced colours | primary button had no edge | 2px `ButtonText` border |
| Dark primary button | 1.01:1 on the surface | solved to 3:1 |
| `PZ.words.keyboard` | committed on click; .42 s ease | `down: true` commits on pointerdown; .12 s |
| `PZ.words.cluebar` | no live region | `live: true` announces the clue (silent while the bar is hidden) |
| `PZ.story` | `sign` only in sealed endings; `chapter()` took no text; Story so far counted Reveal; `after.max` unchecked | `sign` on any beat; `chapter(text, words)`; the count matches the journal; `after.max` must be 1–90 |
| Config error box | no Copy for Claude | core draws Copy for Claude (class `pz-copy-claude`, so a page's own copy stands down) |
| Removed | `PZ.config.remix()`, `PZ.input.mirror()`, tokens `stroke`, `gutter`, `target-min`, `ease-back`, the 0.1 shims (`init({tokens})`, `shareText({grid})`, the `volume` settings row) | `init({tokens})` and `grid` are ignored; `volume` throws "unknown settings row". None of the three pages uses any of them |

New text keys (all have English defaults; set them only to reword or translate): `shell.panel`, `input.help.alt`, `input.help.range(a, b)`, `feel.unit(n, i)`, `config.claude`, `config.copied`, `config.select`, `config.ask`. A function key may be given as a string with `{0}`, `{1}` (API.md §2.10).

## 3. Sizes and proof

| Page | live today (0.2.0) | live on 0.2.1, workarounds in | live on 0.2.1, workarounds out | worktree copy on 0.2.1, out (limit) |
|---|---|---|---|---|
| Crossing Notes | 305,062 | 305,560 | **303,023** (−2,537) | 303,000 (305,050) |
| Lantern Beds | 303,414 | 303,406 | **301,169** (−2,237) | 298,918 (301,430) |
| Marrowby Lost Property | 301,349 | 302,053 | **299,692** (−2,361) | 296,620 (298,273) |

Workarounds in (worktree copies on 0.2.1): check-page PASS for all three; tests Crossing 171/171, Lantern 1511/1511, Marrowby 233/234 (the short-mode assertion, §6); emu-qa owner/anon × light/dark × 390/1240 with the win run PASS, 8 runs, 0 warnings each (Crossing after deleting `hue`). Workarounds out: check-page PASS for all three (worktree copies and the edited live copies); tests Crossing 171/171, Lantern 1511/1511, Marrowby 234/234 with M.17 applied.

## 4. Crossing Notes

**Theme.** The stale worktree copy has `hue: 192` with all five inputs: delete it (C.1). The live page has already dropped it.

**The focus colour (dark mode).** Dark mode derives `focus` from `glow`, which is Crossing's sky blue. A documented token already sets it apart: `CONFIG.theme.dark.focus` (`light`/`dark` take any `PZ.theme.TOKENS` name for that mode, API.md §3.4). In 0.2.1 an own `focus` also sets `sel-ring`, the cursor ring; on 0.2.0 set `"sel-ring"` to the same colour. The audit still holds focus and ring at 3:1 on cell, sel and surface, moving a colour that fails in lightness and noting it. High contrast keeps its own focus. The live page already sets `dark: { …, focus: "oklch(.88 .03 88)" }`. On 0.2.0 that moved only the focus ring; on 0.2.1 the cursor ring follows it too (#e0d7c2: 8.23:1 on the cell, 4.92:1 on sel, audit clean, no notes), so no `"sel-ring"` key is needed. A warmer `"#f2c14e"` would give 7.02 and 4.20.

**Text keys.** Nothing to add. Optional: `ui.keysText` holds the same keys as `PZ.words.TEXT` (`letters`, `del`, `prev`, `next`, `turn`); it could move to `CONFIG.text.words` and the `text:` options go. Copy for Claude now reads `CONFIG.text.config.{claude, copied, select, ask}`.

**C.1 theme.hue** (not in the live page). Find:

````
 hue: 192,
````

Replace with:

*(nothing)*

**C.2 key transition** (-85 B). Find:

````
.pz-key{height:44px;font:600 17px var(--pz-font);transition-duration:.12s} /* CORE-WORKAROUND: pz-words eases each press over .42 s */
````

Replace with:

````
.pz-key{height:44px;font:600 17px var(--pz-font)}
````

**C.3 copy CSS** (-183 B). Find:

````
.pz-copy-claude{min-height:44px;margin:.75rem 0;padding:0 1rem;border-radius:var(--pz-radius-sm,8px);font:inherit}
.pz-copy-text{white-space:pre-wrap;user-select:all;font-size:.9rem}
````

Replace with:

*(nothing)*

**C.4 cluebar live** (+12 B). Find:

````
onTurn: () => step({ type: 'toggle' }), text: U.keysText });
````

Replace with:

````
onTurn: () => step({ type: 'toggle' }), text: U.keysText, live: true });
````

**C.5 keys on press** (-439 B). Find:

````
PZ.words.keyboard(kb, { onKey: (c) => step(E.softKey(c)), onDelete: () => step({ type: 'backspace' }), text: U.keysText });
// CORE-WORKAROUND: pz-words commits keys on click, so rolls lose letters. Commit on press; drop the pointer's click.
kb.addEventListener('pointerdown', (e) => { const k = !e.button && e.target.closest('.pz-key'), l = k && k.getAttribute('aria-label'); if (l) step(l === U.keysText.del ? { type: 'backspace' } : E.softKey(l)); }, true);
kb.addEventListener('click', (e) => { if (e.detail && e.target.closest('.pz-key')) e.stopPropagation(); }, true);
````

Replace with:

````
PZ.words.keyboard(kb, { onKey: (c) => step(E.softKey(c)), onDelete: () => step({ type: 'backspace' }), text: U.keysText, down: true });
````

**C.6 side landmark** (-100 B). Find:

````
X.side.setAttribute('role', 'complementary'); // CORE-WORKAROUND: core's side column is no landmark
````

Replace with:

*(nothing)*

**C.7 clue announce** (-161 B). Find:

````
 if (k !== lastK && mode === 'play' && !done) { lastK = k; PZ.input.announce(kick(e) + ': ' + e.clue); } // CORE-WORKAROUND: PZ.words.cluebar has no live region
````

Replace with:

*(nothing)*

**C.8 lastK (decl)** (-12 B). Find:

````
words = new Set(), lastK = -1, back
````

Replace with:

````
words = new Set(), back
````

**C.9 lastK (reset)** (-8 B). Find:

````
moved = hintAt = lastK = -1;
````

Replace with:

````
moved = hintAt = -1;
````

**C.10 solve wait (vars)** (-49 B). Find:

````
const ms = timer.complete(), red = PZ.feel.reduced(), t0 = performance.now(), helped
````

Replace with:

````
const ms = timer.complete(), helped
````

**C.11 solve wait** (-563 B). Find:

````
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
````

Replace with:

````
 }, { breath: 120, cardAt: 880, hold: 540 }).then(() => showCard(ms));
````

**C.12 Copy for Claude** (-949 B). Find:

````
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
````

Replace with:

*(nothing)*

Total on the live page: **-2537 B**.


## 5. Lantern Beds

**Keep:** the "Copied" tick. Core 0.2.1 still hides the share button's label under 480 px, so "Copied" never shows on phones (0.2.2 backlog). L.11 only renames its marker.

**Advice:** the page's own `.lb-dek::first-letter` drop cap has the problem `PZ.story.chapter` fixed: Chrome reads a floated one-letter first word as "Atap". If a deck line can start with "A" or "I", wrap the letter as core does (`<span aria-hidden="true">A</span><span class="pz-sr">A </span>`) or keep one-letter words out of the first place.

**Text keys.** Nothing to add. Copy for Claude now reads `CONFIG.text.config.{claude, copied, select, ask}`.

**L.1 tap ring** (-227 B). Find:

````
.pz-grid .pz-cell.is-current:not(.is-bad):not(:focus-visible){outline-color:transparent} /* CORE-WORKAROUND: core's dashed tap ring, keyboard only */
.pz-grid .pz-cell.is-current:focus-visible:not(.is-bad){outline-style:solid}
````

Replace with:

*(nothing)*

**L.2 side column** (-62 B). Find:

````
@container pz (max-width:1179px){.pz-side{display:none}} /* CORE-WORKAROUND: core's media query vs container */
````

Replace with:

````
@media (max-width:1179px){.pz-side{display:none}}
````

**L.3 lb-hold CSS** (-53 B). Find:

````
.pz-fx>i.lb-hold{position:absolute;width:0;height:0}
````

Replace with:

*(nothing)*

**L.4 copy CSS** (-182 B). Find:

````
.pz-copy-claude{min-height:44px;margin:.75rem 0;padding:0 1rem;border-radius:var(--pz-radius-sm,8px);font:inherit}.pz-copy-text{white-space:pre-wrap;user-select:all;font-size:.9rem}
````

Replace with:

*(nothing)*

**L.5 given twice** (-103 B). Find:

````
    spoken: v.given ? v.spoken.replace(', ' + T.given, '') : v.spoken, // CORE-WORKAROUND: core's cellLabel adds "given" too
````

Replace with:

````
    spoken: v.spoken,
````

**L.6 nudge timeout** (-137 B). Find:

````
  setTimeout(() => { // CORE-WORKAROUND: core's Undo writes its label to the status after us in the same tick
    if (!done) { unquiet(); shell.toast(U.stuck, { ms: 6000 }); } // a toast: the clash line stays
  }, 60);
````

Replace with:

````
  unquiet(); shell.toast(U.stuck, { ms: 6000 }); // a toast: the clash line stays
````

**L.7 sheet height** (-221 B). Find:

````
function fitCard() { // CORE-WORKAROUND: core's sheet ignores the board; phones get the room under it
  const d = D.querySelector('.pz-dlg[data-pz-dialog=win]');
  if (!d || innerWidth >= 1180) return d; // as core's media query
  const room = Math.floor(innerHeight - grid.el.getBoundingClientRect().height - 24);
  if (room >= 150) d.style.maxHeight = 'min(46svh, 330px, ' + room + 'px)';
  if (d.scrollHeight > d.clientHeight) { const k = d.querySelector('.pz-kick'); if (k) k.style.display = 'none'; } // the band shows it
  return d;
}
````

Replace with:

````
function fitCard() { // after core sizes the sheet to the room under the board (its frame): the band shows the kicker
  requestAnimationFrame(() => { const d = D.querySelector('.pz-dlg[data-pz-dialog=win]'), k = d && d.scrollHeight > d.clientHeight && d.querySelector('.pz-kick'); if (k) k.style.display = 'none'; });
}
````

**L.8 win line** (-83 B). Find:

````
  setTimeout(() => PZ.input.announce(on && pf('moths') ? U.lit + ' ' + U.comeIn : U.lit, 'assertive'), 150); // CORE-WORKAROUND: the cell label overwrites a polite line
````

Replace with:

````
  PZ.input.announce(on && pf('moths') ? U.lit + ' ' + U.comeIn : U.lit, 'assertive');
````

**L.9 demo hold** (-168 B). Find:

````
    const h = el('i', 'lb-hold'); // CORE-WORKAROUND: demo() clears 50 ms after; this holds ~1.2 s
    f.layer.append(h);
    L.ignite(h, { from: 'none', dur: 1300, delay: 900 });
    return () => f.layer.remove();
  }, { after: 5000, again: 12000, times: 2 });
````

Replace with:

````
    return () => f.layer.remove();
  }, { after: 5000, again: 12000, times: 2, hold: 1200 });
````

**L.10 Copy for Claude** (-1000 B). Find:

````

// -- "Copy for Claude" on core's error box (runs when CONFIG cannot be read: plain English)
(function copyForClaude() {
  const box = document.querySelector('[data-pz-fail="overlay"]');
  if (!box || box.querySelector('.pz-copy-claude')) return;
  const text = 'Please fix these problems in my puzzle page (they are in CONFIG at the top of the file):\n' + [...box.querySelectorAll('li')].map((li) => '- ' + li.textContent.trim()).join('\n');
  const b = document.createElement('button'), note = document.createElement('pre');
  b.type = 'button'; b.className = 'pz-copy-claude'; b.textContent = 'Copy for Claude';
  note.className = 'pz-copy-text'; note.hidden = true; note.textContent = text;
  b.onclick = () => {
    const show = () => { note.hidden = false; b.textContent = 'Select the text below and copy it'; };
    try { navigator.clipboard.writeText(text).then(() => { b.textContent = 'Copied'; }, show); } catch (e) { show(); }
  };
  (box.querySelector('ul') || box).after(b, note);
})();
````

Replace with:

````

````

**L.11 Copied tick (marker only)** (-1 B). Find:

````
 /* CORE-WORKAROUND: core's "Copied" is hidden; a tick */
````

Replace with:

````
 /* core 0.2.1 still hides "Copied" on phones: a tick */
````

Total on the live page: **-2237 B**.


## 6. Marrowby Lost Property

**Keep:** the finale's own `Y.open(eb.sealed, B.k)`. A replay skips seen beats, so `story.fire` does not open the ending again; the page's journal also opens each ending with its stored key. Keep the `SW` checks on plain-text signs too: core checks only that `sign` is an object, not its `player`, `name` and `log`.

**Behaviour change:** `CONFIG.story.after.max` above 90 is now a core error (the story turns off with the error box), where the page used to cap it at 90 with a warning. The shipped CONFIG has no `after.max`.

**Text keys.** Nothing to add. Optional: `CONFIG.text.shell.panel` names the new region ("Progress and tools"); the page used to make the toolbar itself a region under `shell.toolbar`. Copy for Claude now reads `CONFIG.text.config.{claude, copied, select, ask}`.

**M.1 is-out CSS** (-101 B). Find:

````

/*! CORE-WORKAROUND: feel adds .is-out only from fx/idle/shake; douse needs it */
.is-out{opacity:0}
````

Replace with:

````

````

**M.2 kicker/h3 CSS** (-155 B). Find:

````
/*! CORE-WORKAROUND: core's kicker (13 px) and How to play h3 (18.72 px) fall outside the type scale */
.pz-sub{font-size:12px}
.pz-dlg h3{font-size:16px}
````

Replace with:

*(nothing)*

**M.3 fc primary edge** (-48 B). Find:

````

.pz-btn.is-primary{border:2px solid ButtonText}}
</style>
````

Replace with:

````
}
</style>
````

**M.4 banner** (-402 B). Find:

````
 * CONFIG. CORE-WORKAROUNDs for core 0.2.0 (file each as a core bug), by where they sit: `sign` on a plain-text ending
 * (SG, at the top); the toolbar landmark (after PZ.shell.init); finale: the sealed ending opened in Short mode,
 * feel.solve's cardAt cap and Y.chapter taking no words; result: story.after.max; journal: the sign line; contents:
 * the Story so far count (0.2.0 only); the styles: .is-out, the kicker and How to play h3 sizes, the primary button's
 * edge in forced colours (0.2.0 only). */
````

Replace with:

````
 * CONFIG. The finale opens the sealed ending itself (a replay skips seen beats, so story.fire does not). */
````

**M.5 sign SG** (-6 B). Find:

````
;const SG={},SW=[],list=
````

Replace with:

````
;const SW=[],list=
````

**M.6 sign SG store** (-35 B). Find:

````
SW.push(at+".log must be text of at most 90 characters. Fix: shorten it.");SG[e.id+"/"+b.id]=s
;delete b.sign}))
````

Replace with:

````
SW.push(at+".log must be text of at most 90 characters. Fix: shorten it.")}))
````

**M.7 toolbar region** (-83 B). Find:

````
;if(E.toolbar.getAttribute("role")=="group")E.toolbar.setAttribute("role","region")
````

Replace with:

*(nothing)*

**M.8 cardAt 860** (-147 B). Find:

````
/*! CORE-WORKAROUND: feel.solve caps cardAt at 800; the card is due at 860 */if(rev)F.still(L=>morning(L,m));else if(!await F.solve(L=>morning(L,m),{breath:120,
cardAt:800,hold:420})&&!PZ.theme.reducedMotion())await new Promise(r=>setTimeout(r,60))
````

Replace with:

````
if(rev)F.still(L=>morning(L,m));else await F.solve(L=>morning(L,m),{breath:120,
cardAt:860,hold:420})
````

**M.9 finale sign** (-23 B). Find:

````
(pay.sign||SG[ep.id+"/"+eb.id])
````

Replace with:

````
pay.sign
````

**M.10 chapter words** (-48 B). Find:

````
const body=Y.chapter(""),end=i==pages.length-1,me=end&&sg&&sg.player;body.replaceChildren(...Y.prose(pages[i],YT).childNodes)
````

Replace with:

````
const body=Y.chapter(pages[i],YT),end=i==pages.length-1,me=end&&sg&&sg.player
````

**M.11 after.max cap** (-13 B). Find:

````
const mx=Math.min(ST.after.max||90,90);
````

Replace with:

````
const mx=ST.after.max||90;
````

**M.12 journal sign** (-21 B). Find:

````
sg=p&&(p.sign||SG[e.id+"/"+b.id])
````

Replace with:

````
sg=p&&p.sign
````

**M.13 story count** (-90 B). Find:

````
const note=j&&(Y.version=="0.2.0"?j.note.replace(/\d+$/,n=>n-(ep.beats||[]).some(b=>b.on=="revealed")):j.note)
````

Replace with:

````
const note=j&&j.note
````

**M.14 after.max note** (-153 B). Find:

````

;ST&&ST.after&&ST.after.max>90&&qw.push("CONFIG.story.after.max is "+ST.after.max+"; the page keeps lines to 90 characters. Fix: set it to 90 or less.")
````

Replace with:

*(nothing)*

**M.15 copy CSS** (-183 B). Find:

````
.pz-copy-claude{min-height:44px;margin:.75rem 0;padding:0 1rem;border-radius:var(--pz-radius-sm,8px);font:inherit}
.pz-copy-text{white-space:pre-wrap;user-select:all;font-size:.9rem}
````

Replace with:

*(nothing)*

**M.16 Copy for Claude** (-853 B). Find:

````
;(function copyForClaude(){const box=document.querySelector('[data-pz-fail="overlay"]');if(!box||box.querySelector(".pz-copy-claude"))return
;const items=[...box.querySelectorAll("li")].map(li=>"- "+li.textContent.trim())
;const text="Please fix these problems in my puzzle page (they are in CONFIG at the top of the file):\n"+items.join("\n")
;const btn=document.createElement("button"),note=document.createElement("pre");btn.type="button";btn.className="pz-copy-claude"
;btn.textContent="Copy for Claude";note.className="pz-copy-text";note.hidden=true;note.textContent=text;btn.addEventListener("click",()=>{const shown=()=>{
note.hidden=false;btn.textContent="Select the text below and copy it"};try{navigator.clipboard.writeText(text).then(()=>{btn.textContent="Copied"},shown)
}catch(e){shown()}});(box.querySelector("ul")||box).after(btn,note)})();
````

Replace with:

````
;
````

Total on the live page: **-2361 B**.

**M.17 the test** (`games/marrowby-lost-property/test/run.js`, line 305). Find:

````
  ok(sh.length === 1 && sh[0].id === 'short-end' && !sh[0].sign, 'PZ.story.run, short mode: only the short line, so the page opens dawn-3 itself (PZ.story.open) to read sign', sh.map((b) => b.id).join());
````
Replace with:

````
  ok(sh.length === 1 && sh[0].id === 'short-end' && sh[0].sign && sh[0].sign.name === 'O. Marsh', 'PZ.story.run, short mode: only the short line, and it carries the sealed ending\'s sign (core 0.2.1)', sh.map((b) => b.id).join());
````
With it the suite passes 234/234.

The worktree copy is older than the live page: it has no forced-colours primary edge, a shorter banner, and its sign block is `;const SG={}` plus one `forEach` line that deletes plain-text signs before `P.load`. Delete that block whole, and replace its banner the same way as M.4.
