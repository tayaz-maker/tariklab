import test from "node:test";
import assert from "node:assert/strict";
import { createWorld } from "../sim/create.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { makeWheels, rideTick, dismount, wrap } from "../sim/street/wheels.ts";
import { driveTo } from "../sim/time/autopilot.ts";
import { touching } from "../sim/street/body.ts";
import { findTarget } from "../sim/reach.ts";

function onRoad(kind = "araba", speed = 0) {
  const w = createWorld(41), p = w.player;
  w.tick = 0;
  w.street = [];
  w.kareli = [];
  w.weather = { kind: "clear", from: 0, to: 0 };
  for (const n of w.npcs) n.hidden = "away";
  const c = makeWheels(w, kind, 32, 11.7, "own", { v: speed });
  Object.assign(p, { cars: [c], x: c.x, y: c.y, on: c.id, mx: 0, my: 0 });
  function tick(n = 1) {
    for (let i = 0; i < n; ++i) {
      rideTick(w);
      w.tick++;
    }
  }
  return { w, p, c, tick };
}

test("a scooter rejoins the street past a parked moped instead of shuttling back and forth", () => {
  const { w, p, c, tick } = onRoad("scooter");
  Object.assign(c, { x: 39.4, y: 14.3, a: -0.93 });
  Object.assign(p, { x: c.x, y: c.y });
  const moped = { id: 0, k: "kareli", var: 1 as const, x: 40.6, y: 12.7, a: Math.PI };
  w.kareli = [moped];
  for (let i = 0; i < 200 && !driveTo(w, 47, 11.8); i++) {
    tick();
    assert.ok(!touching(c, moped));
  }
  assert.ok(Math.hypot(c.x - 47, c.y - 11.8) < 1.35, `stuck at ${c.x},${c.y}`);
  assert.ok(!w.kaza);
});

test("a rider already clear of an oncoming scooter keeps the open kerb instead of cutting across its path", () => {
  const { w, p, c, tick } = onRoad("scooter", 6.59);
  Object.assign(c, { x: 29.5, y: 12.13, a: 0.19 });
  Object.assign(p, { x: c.x, y: c.y });
  const other = makeWheels(w, "scooter", 33.6, 11.39, "other", { a: Math.PI, v: 4 });
  w.street = [other];
  for (let i = 0; i < 12; i++) {
    driveTo(w, 67, 9.6);
    tick();
    assert.ok(c.y > other.y + 0.55, "turned into oncoming traffic");
    other.x -= other.v / 20;
    assert.ok(!touching(c, other));
  }
  assert.ok(c.x > other.x && !w.kaza);
});

test("pointing backwards for 400 ms cannot spin the car on the spot", () => {
  const { p, c, tick } = onRoad();
  p.mx = -1;
  let road = 0, angle = 0;
  for (let i = 0; i < 8; i++) {
    const { x, y, a } = c;
    tick();
    road += Math.hypot(c.x - x, c.y - y);
    angle += Math.abs(wrap(c.a - a));
  }
  assert.ok(angle <= road / 1.25 + 1e-6, `${angle} radians in ${road} tiles`);
  assert.ok(road > 0 && angle > 0 && angle < 0.6);
});

test("a low speed arc depends on wheelbase and distance travelled", () => {
  const arc = (k: string, v: number) => {
    const { c, p, tick } = onRoad(k, v);
    p.my = -1;
    tick();
    return Math.abs(c.a);
  };
  assert.ok(arc("araba", 0.1) < arc("araba", 1.5));
  assert.ok(arc("panelvan", 1) < arc("araba", 1));
  assert.ok(arc("araba", 1) < arc("motor", 1));
  assert.ok(arc("motor", 1) < arc("scooter", 1));
});

test("holding the brake stops first, then reverses, using fuel and preventing a moving exit", () => {
  const { w, p, c, tick } = onRoad("araba", 5);
  p.brake = true;
  p.mx = 1;
  tick(8);
  assert.equal(c.v, 0);
  const { x, fuel, cond } = c;
  tick(20);
  assert.ok(c.v < -1.6 && c.x < x && c.a === 0);
  assert.ok(c.fuel < fuel && c.cond < cond);
  assert.notEqual(findTarget(w)?.kind, "off");
  assert.equal(dismount(w), false);
  const back = decodeSave(encodeSave(w));
  assert.equal(back.player.brake, undefined);
  assert.equal(back.player.cars[0].v, c.v);
  delete p.brake;
  p.mx = 0;
  tick(20);
  assert.equal(c.v, 0);
  assert.ok(dismount(w));
});

test("reverse cannot refill an empty tank or start without fuel", () => {
  const { c, p, tick } = onRoad();
  c.fuel = 0;
  p.brake = true;
  tick(30);
  assert.equal(c.v, 0);
  assert.equal(c.x, 32);
  assert.equal(c.fuel, 0);
});

test("a rider waits for a child crossing in either direction without an accident or a scene", () => {
  for (const backwards of [false, true]) {
    const { w, p, c, tick } = onRoad("araba", backwards ? -2 : 7);
    Object.assign(w.npcs[0], { x: c.x + (backwards ? -2 : 2), y: c.y, age: 11, hidden: null });
    if (backwards) p.brake = true;
    else p.mx = 1;
    tick(16);
    assert.equal(c.v, 0);
    assert.ok(Math.abs(c.x - w.npcs[0].x) >= 1.45);
    assert.equal(w.convo, null);
    assert.ok(!p.done.accident);
    w.npcs[0].hidden = "away";
    tick(2);
    assert.notEqual(c.v, 0);
  }
});

test("braking distance reflects weight and grip, with the longest stops in snow", () => {
  function distance(k: string, rain = false, winter = false) {
    const { w, p, c, tick } = onRoad(k, 5);
    if (winter) w.tick += 270 * 1440 * 20;
    if (rain) w.weather = { kind: "rain", from: 0, to: 1e9 };
    p.brake = true;
    for (let i = 0; i < 40 && c.v > 0; i++) tick();
    assert.equal(c.v, 0);
    return c.x - 32;
  }
  assert.ok(distance("scooter") < distance("motor"));
  assert.ok(distance("motor") < distance("araba"));
  assert.ok(distance("araba") < distance("panelvan"));
  for (const k of ["scooter", "motor", "araba", "panelvan"]) {
    assert.ok(distance(k) < distance(k, true));
    assert.ok(distance(k, true) < distance(k, true, true));
  }
});
