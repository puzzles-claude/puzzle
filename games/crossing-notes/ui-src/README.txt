Readable sources for page/index.html (the page ships the GAME block and <style> as written here; the ENGINE block is
engine.js minified by terser at assembly).
  node mkconfig.js     CONFIG = ../content.js + ui-text.js (text.ui) + the Onion Skin theme + quoted "story" key -> config.js
  node assemble.js     head.html + style.css + config.js + minified engine.js + game.js -> ../page/index.html
  node <skill>/scripts/build-page.mjs ../page/index.html   inlines the core and the pz-words kit
assemble.js expects terser at the npx cache path it names; change TERSER if it moved.
