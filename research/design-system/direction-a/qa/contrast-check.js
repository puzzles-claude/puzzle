// Reads the final token values out of style.css and checks every pair that carries meaning (WCAG 2.2: text 4.5, UI 3.0).
// Usage: node contrast-check.js   (reads the <style> of ../showcase.html; exits 1 on any failure)
const fs = require('fs');
const hex=(h)=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)};
const lin=(c)=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4;
const L=(h)=>{const [r,g,b]=hex(h).map(lin);return 0.2126*r+0.7152*g+0.0722*b};
const cr=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};
const html = fs.readFileSync(__dirname + '/../showcase.html', 'utf8');
const css = html.slice(html.indexOf('<style>') + 7, html.indexOf('</style>'));
const block = (sel) => { const i = css.indexOf(sel); const j = css.indexOf('{', i), k = css.indexOf('}', j); return css.slice(j + 1, k); };
const vars = (txt) => Object.fromEntries([...txt.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
const light = vars(block(':root {')), dark = Object.assign({}, light, vars(block(':root[data-pz-mode=dark], :root[data-theme=dark]:not([data-pz-mode]) {')));
const lantern = vars(block('.print[data-world=lantern], :root[data-world=lantern] {'));
const tide = vars(block('.print[data-world=tide], :root[data-world=tide] {'));
const tideDark = Object.assign({}, tide, vars(block(':root[data-pz-mode=dark] .print[data-world=tide]')));
const rows = []; let fails = 0;
const chk = (set, name, a, b, need, what) => { const v = cr(a, b); const ok = v >= need; if (!ok) fails++; rows.push(`${ok ? 'ok  ' : 'FAIL'} ${set.padEnd(10)} ${name.padEnd(34)} ${a} on ${b}  ${v.toFixed(2)}:1  (needs ${need}, ${what})`); };
for (const [set, t] of [['light', light], ['dark', dark]]) {
  for (const bg of ['paper', 'sheet', 'sunk']) {
    chk(set, `ink / ${bg}`, t.ink, t[bg], 4.5, 'body text, titles');
    chk(set, `ink-2 / ${bg}`, t['ink-2'], t[bg], 4.5, 'standfirst, status, dialog text');
    chk(set, `ink-3 / ${bg}`, t['ink-3'], t[bg], 4.5, 'captions, eyebrows, folio');
    chk(set, `rule-ui / ${bg}`, t['rule-ui'], t[bg], 3, 'control borders, leaders');
  }
  chk(set, 'graphite / paper', t.graphite, t.paper, 4.5, 'pencilled edition line');
  chk(set, 'paper / ink (primary button)', t.paper, t.ink, 4.5, 'Begin, Next');
  chk(set, 'focus ring ink / paper', t.ink, t.paper, 3, 'focus indicator');
}
for (const [set, w] of [['lantern', lantern], ['tide', tide], ['tide-dark', tideDark]]) {
  chk(set, 'numeral / cell', w['w-ink'], w['w-cell'], 4.5, 'clue text on a blank tile');
  chk(set, 'numeral / shaded', w['w-on-fill'], w['w-fill'], 4.5, 'clue text on a shaded tile');
  chk(set, 'shaded / blank tile', w['w-fill'], w['w-cell'], 3, 'state difference (1.4.11)');
  chk(set, 'mark dot / cell', w['w-mark'], w['w-cell'], 3, 'marked-clear dot');
  chk(set, 'bad / cell', w['w-bad'], w['w-cell'], 3, 'error marking');
  chk(set, 'focus ring / ground', w['w-focus'], w['w-ground'], 3, 'focus ring sits on the ground');
  chk(set, 'focus ring / ground-2', w['w-focus'], w['w-ground-2'], 3, 'focus ring on the lighter ground');
  chk(set, 'caption / ground', w['w-caption'], w['w-ground'], 4.5, 'world caption (25 px script)');
  chk(set, 'caption-2 / ground', w['w-caption-2'] || w['w-caption'], w['w-ground'], 4.5, 'PLATE meta, 12 px');
  chk(set, 'tile edge / ground', w['w-edge'], w['w-ground'], 3, 'tile boundary (1.4.11)');
  chk(set, 'tile edge / ground-2', w['w-edge'], w['w-ground-2'], 3, 'tile boundary on the lighter ground');
}
console.log(rows.join('\n')); console.log(fails ? fails + ' FAIL' : 'all ' + rows.length + ' pairs pass'); process.exitCode = fails ? 1 : 0;
