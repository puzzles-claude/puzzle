#!/usr/bin/env node
// assemble.mjs: build page/index.html from story.js (CONFIG), engine.js and the UI sources here, then let the skill's
// build-page.mjs inline the core and the pz-story block.
//   node assemble.mjs --tools <dir>     <dir>/node_modules holds terser@5 and csso@5 (npm i terser@5 csso@5)
//   node assemble.mjs --tools <dir> --readable   game.js and engine.js with their indentation (core/build.js
// stripInline): the game part is then over the 137 KiB cap. By default game.js and engine.js ship through terser with
// names kept (no mangle, no compress, lines of at most 160, only /*! comments: the owner's ruling for the UI, applied
// to the engine too to fit the cap), game.css readable (csso, one rule a line). Edit the sources, never the shipped blocks.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url)), game = path.resolve(here, '../..'), repo = path.resolve(game, '../..');
const ti = process.argv.indexOf('--tools'), tools = ti > 0 ? path.resolve(process.argv[ti + 1]) : process.env.PZ_TOOLS;
if (!tools) { console.error('usage: node assemble.mjs --tools <dir with node_modules/terser and node_modules/csso>'); process.exit(2); }
const { minify } = await import(pathToFileURL(path.join(tools, 'node_modules/terser/main.js')).href);
const csso = await import(pathToFileURL(path.join(tools, 'node_modules/csso/lib/index.js')).href);
const { stripInline } = createRequire(import.meta.url)(path.join(repo, 'core/build.js'));
const read = (f) => fs.readFileSync(f, 'utf8'), esc = (s) => s.replace(/<\/script/gi, '<\\/script');

const MIN = !process.argv.includes('--readable'), css = read(path.join(here, 'game.css')), card = css.match(/^\/\*[\s\S]*?\*\//)[0];
const style = card + '\n' + csso.minify(css, { restructure: false }).css.replace(/}(?!})/g, '}\n').trim(); // readable: one rule a line
const named = async (f) => MIN ? (await minify(read(f), { ecma: 2020, compress: false, mangle: false, format: { comments: /^!/, ecma: 2020, max_line_len: 160 } })).code // names kept: a remixer finds finale, result, journal
  : stripInline(read(f)).trimEnd();
const js = await named(path.join(here, 'game.js'));
const config = read(path.join(game, 'story.js')).trimEnd(), engine = await named(path.join(game, 'engine.js'));

const head = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Marrowby Lost Property</title>
<meta name="claude:search" content="Marrowby Lost Property is a story deduction puzzle on the night shift at a small railway station's lost-property window, under a bottle-green canopy of lamps. Read the clerk's logbook and work out which hook holds each lost thing, whose it is and where it was found; each owner signs a counterfoil, and at morning the lamps go out in the order they came. It plays by touch, mouse, keyboard or screen reader, in light and dark, with three night shifts, a practice page and a weekly casebook.">
${read(path.join(here, 'guide.txt')).trimEnd()}
<script>/* pz early trap: records errors before core loads; if the game never starts, the page says why */
window.__pzErrors=[];addEventListener('error',function(e){__pzErrors.length<20&&__pzErrors.push((e.lineno?'line '+e.lineno+': ':'')+String(e.message||e.error))});addEventListener('unhandledrejection',function(e){__pzErrors.length<20&&__pzErrors.push(String(e.reason&&e.reason.message||e.reason))});addEventListener('load',function(){var d=document.documentElement,a=document.getElementById('pz-app')||document.body;if(d.dataset.ready||window.__qa)return;d.dataset.ready='1';d.dataset.state='error';a.setAttribute('role','alert');a.textContent="This puzzle couldn't start. "+__pzErrors.join(' ')+' A missing comma, quote or bracket near that line is the usual cause.'});</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,500..700&amp;family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..500&amp;family=IBM+Plex+Mono:wght@500&amp;display=swap">
<style>
${style}
</style>
</head>
<body>
<div id="pz-app"></div>
<div class="pz-sr" data-pz-live="polite" aria-live="polite" aria-atomic="true"></div>
<div class="pz-sr" data-pz-live="assertive" aria-live="assertive" aria-atomic="true"></div>

<script id="config">
${esc(config)}
</script>

<script id="engine">
${esc(engine)}
</script>

<script id="game">
${esc(js)}
</script>
</body>
</html>
`;
const out = path.join(game, 'page/index.html');
fs.writeFileSync(out, head);
const b = (s) => Buffer.byteLength(s);
console.log(`wrote ${out}: UI ${b(style) + b(js)} B (css ${b(style)}, js ${b(js)}) = ${((b(style) + b(js)) / 1024).toFixed(2)} KiB`);
console.log(execFileSync('node', [path.join(repo, '.claude/skills/puzzle-artifact/scripts/build-page.mjs'), out], { encoding: 'utf8' }));
