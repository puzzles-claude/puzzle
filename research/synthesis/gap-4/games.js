// gap-4: which core exports each prototype calls. MIT.
// Every name is cited to research/SYNTHESIS.md (§4.1 shared skeleton, §4.2 engine "Needs from core", §4.3 change
// requests, §6.1/§6.2 prototype briefs) or core/API.md §2.4 (the wiring every game follows). Methods of the Shell
// object (win, dialog, copy, settings, help...) come with PZ.shell.init, so they need no separate entry.
'use strict';
const BASE = { // §4.1 "Every game uses" + the §2.4 wiring example
  config: ['check', 'guard', 'ready', 'qa', 'load'],                       // §4.1; load: §2.4
  rng: ['seed', 'daily', 'code', 'route', 'create'],                       // §4.1; create: §2.4
  state: ['history', 'store', 'prefs', 'boot'],                            // §4.1
  theme: ['init', 'tokens', 'audit'],                                      // §4.1; audit on CONFIG.theme: §4.3 C2
  input: ['announce', 'grid'],                                             // §4.1; grid: §2.4 (every grid game)
  feel: ['win', 'ripple', 'play', 'init', 'timer', 'formatTime'],          // §4.1; init/timer/formatTime: §2.4
  shell: ['init', 'shareText'],                                            // §4.1 (init returns win/dialog/copy)
};
const plus = (extra) => Object.fromEntries(Object.keys(BASE).map((m) => [m, [...new Set([...BASE[m], ...(extra[m] || [])])]]));
const GAMES = {
  'base-4.1': BASE,
  'lantern-beds': plus({ // §4.2 E1 row "Needs from core" and §6.1
    rng: ['offThread'],                                                    // E1: rng.offThread for >50 ms generation
    state: ['cells', 'streak'],                                            // E1: state.cells; §4.3 C5 streak headline (daily game)
    input: ['pointer', 'cellLabel', 'keyIntent', 'moveCursor', 'lineSummary', 'cellsOnLine'], // E1 verbatim
    feel: ['pop'],                                                         // §6.1 lantern bloom 140 ms, dot tick 60 ms
    shell: ['shareGrid'],                                                  // §4.3 C7 contrast glyph set (◆◆◇ share line)
  }),
  'crossing-notes': plus({ // §4.2 E5 row and §6.2
    rng: ['offThread'],                                                    // gap-1 TL;DR 7: run the layout builder off-thread
    feel: ['pop'],                                                         // §6.2 "A letter pops in at 80 ms"
  }),
};
module.exports = { BASE, GAMES };
