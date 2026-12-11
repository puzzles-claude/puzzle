// Assembles games/crossing-notes/page/index.html from ui-src/; build-page.mjs then inlines the core and the pz-words kit.
const fs = require('fs'), D = __dirname, src = (f) => fs.readFileSync(D + '/' + f, 'utf8');
const { stripInline } = require('/home/user/puzzle/core/build.js');
// The ENGINE block is minified (brief §3.16 cut 6, the owner's call): terser compress + mangle, quotes kept, the /*! notice kept.
const TERSER = '/root/.npm/_npx/324f53bcef4592c4/node_modules/terser/bin/terser';
const min = require('child_process').execFileSync('node', [TERSER, '/home/user/puzzle/games/crossing-notes/engine.js', '-c', '-m', '--comments', '/^!/', '--format', 'quote_style=3,max_line_len=1000'], { encoding: 'utf8' });
const engine = '/* == ENGINE == Crossing Notes rules (engine.js 1.2.3, minified). Pure: no DOM, Math.random or Date. */\n' + min.trim();
const out = src('head.html') + '<style>\n' + src('style.css') + '</style>\n</head>\n<body>\n<div id="pz-app"></div>\n' +
  '<div class="pz-sr" data-pz-live="polite" aria-live="polite" aria-atomic="true"></div>\n' +
  '<div class="pz-sr" data-pz-live="assertive" aria-live="assertive" aria-atomic="true"></div>\n\n' +
  '<script id="config">\n' + src('config.js').trim() + '\n</script>\n\n' +
  '<script id="engine">\n' + engine + '\n</script>\n\n' +
  '<script id="game">\n' + src('game.js').trim() + '\n</script>\n</body>\n</html>\n';
const dir = '/home/user/puzzle/games/crossing-notes/page';
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(dir + '/index.html', out);
const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(1);
console.log('assembled', kb(out), 'KiB | css', kb(src('style.css')), '| game', kb(src('game.js')), '| config', kb(src('config.js')), '| engine', kb(engine), '| head', kb(src('head.html')));
