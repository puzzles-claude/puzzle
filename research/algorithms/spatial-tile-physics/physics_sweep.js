// physics_sweep.js - automated validation of continuous-physics puzzle levels by sweeping the player's
// action space headlessly. Engine-agnostic core (sweep + interval analysis) plus a matter.js example
// level ("drop a ball so it lands in the cup"). The matter.js object is injected, so this file has no
// hard dependency: in a page use the cdnjs UMD build (window.Matter); in node, require('matter-js').
'use strict';

/**
 * Evaluate simulate(action) for every action and summarise.
 * simulate must build a FRESH world each call (never reuse a world between runs).
 * Returns {results:[{action, success, steps}], winRate}.
 */
function sweep(actions, simulate) {
  const results = actions.map((a) => ({ action: a, ...simulate(a) }));
  return { results, winRate: results.filter((r) => r.success).length / results.length };
}
/** Contiguous winning intervals for a 1-D action (sorted numeric actions). */
function winningIntervals(results) {
  const out = []; let cur = null;
  for (const r of results) {
    if (r.success) { if (!cur) cur = { from: r.action, to: r.action }; else cur.to = r.action; }
    else if (cur) { out.push(cur); cur = null; }
  }
  if (cur) out.push(cur);
  return out;
}
/** Level acceptance rule (engineering defaults; tune per template). */
function judge(results, { minWidth = 12, maxWinRate = 0.25, minWinRate = 0.005 } = {}) {
  const iv = winningIntervals(results);
  const widths = iv.map((x) => x.to - x.from);
  const widest = widths.length ? Math.max(...widths) : -1;
  const winRate = results.filter((r) => r.success).length / results.length;
  const reasons = [];
  if (!iv.length) reasons.push('unsolvable');
  else if (widest < minWidth) reasons.push('knife-edge: widest winning window ' + widest + 'px');
  if (winRate > maxWinRate) reasons.push('too easy: ' + (100 * winRate).toFixed(1) + '% of drops win');
  if (iv.length && winRate < minWinRate) reasons.push('needle in a haystack');
  return { ok: reasons.length === 0, reasons, intervals: iv, widest, winRate };
}

/**
 * Example level for matter.js: static ledges + a cup (U of three static rectangles). A ball is dropped
 * from height y0 at x = action. Success = ball centre inside the cup's inner box for `dwell` consecutive
 * steps (a basin with dwell time, never "comes to rest exactly at").
 * level: {width, height, ledges:[{x,y,w,h,angle}], cup:{x,y,w,h,wall}, ball:{r, y0, restitution, friction}}
 */
function makeMatterSimulator(Matter, level, { delta = 1000 / 60, maxSteps = 600, dwell = 30 } = {}) {
  const { Engine, Bodies, Composite, Common } = Matter;
  return function simulate(x) {
    Common._seed = 0; // matter's internal LCG; reset per run (not used by this scene, but cheap insurance)
    const engine = Engine.create({ enableSleeping: false });
    engine.gravity.y = 1;
    const st = { isStatic: true, friction: 0.3, restitution: 0.2 };
    const bodies = [];
    for (const L of level.ledges) bodies.push(Bodies.rectangle(L.x, L.y, L.w, L.h, { ...st, angle: L.angle || 0 }));
    const { cup } = level, t = cup.wall;
    bodies.push(Bodies.rectangle(cup.x, cup.y + cup.h / 2, cup.w, t, st)); // floor
    bodies.push(Bodies.rectangle(cup.x - cup.w / 2, cup.y, t, cup.h, st)); // left wall
    bodies.push(Bodies.rectangle(cup.x + cup.w / 2, cup.y, t, cup.h, st)); // right wall
    const ball = Bodies.circle(x, level.ball.y0, level.ball.r, { restitution: level.ball.restitution ?? 0.3, friction: level.ball.friction ?? 0.05, frictionAir: 0.001 });
    Composite.add(engine.world, bodies.concat([ball]));
    let inside = 0;
    for (let s = 1; s <= maxSteps; s++) {
      Engine.update(engine, delta);
      const p = ball.position;
      const inCup = p.x > cup.x - cup.w / 2 + t / 2 && p.x < cup.x + cup.w / 2 - t / 2 && p.y > cup.y - cup.h / 2 && p.y < cup.y + cup.h / 2;
      inside = inCup ? inside + 1 : 0;
      if (inside >= dwell) return { success: true, steps: s, final: [p.x, p.y] };
      if (p.y > level.height + 200) return { success: false, steps: s, final: [p.x, p.y] };
    }
    return { success: false, steps: maxSteps, final: [ball.position.x, ball.position.y] };
  };
}

if (typeof module !== 'undefined') module.exports = { sweep, winningIntervals, judge, makeMatterSimulator };
