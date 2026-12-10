// node research/algorithms/spatial-tile-physics/test_physics.js
// Needs matter-js 0.20.0 (and optionally planck 1.5.1) resolvable by node, e.g.
//   npm i --no-save matter-js@0.20.0 planck@1.5.1      or   MATTER_JS=/path/to/matter-js PLANCK_JS=/path/to/planck node test_physics.js
// Skips (exit 0) when they are missing, so the rest of the suite stays dependency-free.
'use strict';
const assert = require('assert');
const S = require('./physics_sweep.js');
const load = (env, name) => { try { return require(process.env[env] || name); } catch (e) { return null; } };
const Matter = load('MATTER_JS', 'matter-js'), planck = load('PLANCK_JS', 'planck');
let passed = 0;
const ok = (name) => { passed++; console.log('ok -', name); };
if (!Matter) { console.log('skipped: matter-js not installed'); process.exit(0); }
assert.strictEqual(Matter.version, '0.20.0', 'measurements below were made with matter-js 0.20.0');

const cup = { x: 320, y: 530, w: 90, h: 70, wall: 30 }, ball = { r: 10, y0: 40, restitution: 0.2 };
const actions = []; for (let x = 10; x <= 390; x++) actions.push(x);
const sim60 = (lv) => S.makeMatterSimulator(Matter, lv, { delta: 1000 / 60, maxSteps: 600, dwell: 30 });
{
  const lv = { width: 400, height: 600, ledges: [{ x: 150, y: 260, w: 260, h: 24, angle: 0.3 }], cup, ball };
  const a = actions.map(sim60(lv)), b = actions.map(sim60(lv));
  assert.ok(a.every((r, i) => r.success === b[i].success && r.final[0] === b[i].final[0] && r.final[1] === b[i].final[1]));
  ok('same process, fresh world per run: bit-identical final positions for 381 drops');
}
{
  const open = S.judge(S.sweep(actions, sim60({ width: 400, height: 600, ledges: [], cup, ball })).results);
  assert.ok(open.ok, open.reasons.join());
  const ramp = S.judge(S.sweep(actions, sim60({ width: 400, height: 600, ledges: [{ x: 150, y: 260, w: 260, h: 24, angle: 0.3 }], cup, ball })).results);
  assert.ok(!ramp.ok && /too easy/.test(ramp.reasons.join()));
  ok(`judge: open drop accepted (widest window ${open.widest}px, ${(100 * open.winRate).toFixed(1)}% win); a catch-all ramp rejected as too easy (${(100 * ramp.winRate).toFixed(1)}%)`);
}
{
  // tunnelling: matter.js has no continuous collision detection. A 10px-radius ball falling ~515px
  // passes through a 10px-thick static floor at 60 Hz but not at 120 Hz.
  const thin = { width: 400, height: 600, ledges: [], cup: { x: 300, y: 540, w: 80, h: 60, wall: 10 }, ball: { r: 10, y0: 40, restitution: 0.3 } };
  const r60 = S.makeMatterSimulator(Matter, thin, { delta: 1000 / 60, maxSteps: 600, dwell: 30 })(300);
  const r120 = S.makeMatterSimulator(Matter, thin, { delta: 1000 / 120, maxSteps: 1200, dwell: 60 })(300);
  assert.strictEqual(r60.success, false); assert.ok(r60.final[1] > 600);
  assert.strictEqual(r120.success, true);
  ok('thin static floor: tunnels at 60 Hz, holds at 120 Hz (design static parts >= 30px thick, or validate at the shipped delta)');
}
if (planck) {
  const SCALE = 30;
  const drop = (floorPx, hz, ccd) => {
    const world = new planck.World({ gravity: planck.Vec2(0, -15), continuousPhysics: ccd });
    const floor = world.createBody(); floor.createFixture(planck.Box(45 / SCALE, floorPx / 2 / SCALE)); floor.setPosition(planck.Vec2(300 / SCALE, -570 / SCALE));
    const b = world.createDynamicBody(planck.Vec2(300 / SCALE, -40 / SCALE)); b.createFixture(planck.Circle(10 / SCALE), { density: 1, restitution: 0.2 });
    for (let i = 0; i < hz * 10; i++) world.step(1 / hz, 8, 3);
    return -b.getPosition().y * SCALE;
  };
  assert.ok(Math.abs(drop(2, 30, true) - 559) < 2);
  assert.ok(drop(2, 30, false) > 1000);
  ok('planck.js: continuous collision keeps a ball on a 2px floor at 30 Hz; with continuousPhysics:false it tunnels');
} else console.log('(planck not installed: skipped the CCD comparison)');
console.log(`all ${passed} physics tests passed`);
