// ASCII picture of a layout, for the goldens and the tests (moved out of engine.js in 1.2.2: the page never draws one).
module.exports = function render(lay) {
  const g = Array.from({ length: lay.rows }, () => Array(lay.cols).fill('.'));
  for (const p of lay.placements) for (let i = 0; i < p.answer.length; i++) { if (p.dir === 'down') g[p.row + i][p.col] = p.answer[i]; else g[p.row][p.col + i] = p.answer[i]; }
  return g.map((r) => r.join(' ')).join('\n');
};
