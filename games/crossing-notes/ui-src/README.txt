Readable sources for page/index.html (the page ships the GAME block and <style> as written here; the ENGINE block is
engine.js minified by terser at assembly).
  node mkconfig.js     CONFIG = ../content.js (every shipped value: text.ui, the Onion Skin theme, puzzles, story)
                       with a quoted "story" key and no module line -> config.js
  node assemble.js     head.html + style.css + config.js + minified engine.js + game.js -> ../page/index.html
  node <skill>/scripts/build-page.mjs ../page/index.html   inlines the core and the pz-words kit
assemble.js expects terser at the npx cache path it names; change TERSER if it moved.
Round 1: ui-text.js is gone (text.ui lives in content.js, so test/run.js checks the same CONFIG the page ships).
