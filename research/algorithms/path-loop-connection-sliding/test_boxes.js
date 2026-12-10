// test_boxes.js - checks boxes.js. Run: node research/algorithms/path-loop-connection-sliding/test_boxes.js
'use strict';
const assert = require('assert');
const B = require('./boxes.js');

assert.strictEqual(B.solve(B.parse(['#####', '#@$.#', '#####'])).pushes, 1);
assert.strictEqual(B.solve(B.parse(['######', '#@$ .#', '######'])).pushes, 2);
assert.strictEqual(B.solve(B.parse(['#####', '#.$@#', '#####'])).pushes, 1);
assert.strictEqual(B.solve(B.parse(['#####', '#$ .#', '#@  #', '#####'])), null, 'box in a corner is dead');
{
  const L = B.parse(['######', '#    #', '# .  #', '#    #', '######']);
  const dead = B.deadSquares(L);
  const deadCells = [...dead].map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  // every border-hugging floor cell is dead here (the goal is not on the border), interior ones are live
  assert(deadCells.includes(1 * 6 + 1) && deadCells.includes(3 * 6 + 4) && !deadCells.includes(2 * 6 + 3));
}
// Reverse-play generator: forward BFS must agree with the reverse depth on every generated level
for (const [boxes, w, h] of [[2, 7, 7], [3, 8, 8], [4, 8, 8]]) {
  const res = [];
  for (let s = 0; s < 6; s++) {
    const t0 = Date.now();
    const g = B.generate(`boxes-${boxes}-${s}`, { boxes, w, h, tries: 60 });
    const ms = Date.now() - t0;
    const f = B.solve(B.parse(g.level));
    assert.strictEqual(f.pushes, g.pushes, 'forward push-optimal solve must equal reverse-search depth');
    res.push([g.pushes, ms, g.explored]);
  }
  console.log(`${boxes} boxes, ${w}x${h} rooms, 60 candidate rooms each: pushes ${res.map((r) => r[0]).join(',')}; ms ${res.map((r) => r[1]).join(',')}`);
}
const ex = B.generate('example', { boxes: 3, w: 8, h: 8, tries: 60 });
console.log(`example (${ex.pushes} pushes):\n` + ex.level.join('\n'));
console.log('all boxes tests passed');
