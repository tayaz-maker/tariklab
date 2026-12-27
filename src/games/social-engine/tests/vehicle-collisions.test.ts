import test from "node:test";
import assert from "node:assert/strict";
import type { Wheels, World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { chaseTick, pursue } from "../sim/crime/chase.ts";
import { damaTick } from "../sim/street/dama.ts";
import { garageAct } from "../sim/street/garage.ts";
import { npcTick } from "../sim/people/npc.ts";
import { driveTo } from "../sim/time/autopilot.ts";
import { probe, trafficNear } from "../sim/street/body.ts";
import { makeWheels, push, rideTick, roadAct, roadNear } from "../sim/street/wheels.ts";
import { gec } from "../sim/gecis.ts";
import { semtiGetir } from "../world/areas/index.ts";

// The empty main road before the first tram. Inputs go through the same steering and damage as a real drive.
function driver(k = "araba", x = 30, y = 11): [World, Wheels] {
  const w = createWorld(7);
  w.tick = 0;
  w.street = [];
  w.kareli = [];
  for (const n of w.npcs) n.hidden = "away";
  const c = makeWheels(w, k, x, y, "own", { v: 7 });
  Object.assign(w.player, { x, y, on: c.id, cars: [c], mx: 1, my: 0 });
  return [w, c];
}

function go(w: World, n = 25): void {
  for (let i = 0; i < n; i++) {
    rideTick(w);
    w.tick++;
  }
}

test("a fast car stops bumper to bumper with a parked van and dents both, also after a reload", () => {
  const [w, c] = driver(), van = makeWheels(w, "panelvan", 35, 11, "other");
  w.street.push(van);
  const copy = decodeSave(encodeSave(w));
  go(w);
  go(copy);
  assert.ok(c.x <= 35 - 2.5 && c.x > 32, `bonnet at ${c.x}`);
  assert.ok(c.cond < 85 && van.cond < 90 && c.v < 1);
  assert.equal(van.x, 35);
  assert.deepEqual(copy.player.cars, w.player.cars);
  assert.deepEqual(copy.street, w.street);
  assert.equal(copy.rng2, w.rng2);
});

test("the nose of each machine stops at a wall before the driver does", () => {
  for (const [k, length] of [["araba", 1.15], ["panelvan", 1.3], ["motor", 0.87], ["scooter", 0.75]] as const) {
    const [w, c] = driver(k, 34, 11);
    c.a = -Math.PI / 2;
    Object.assign(w.player, { mx: 0, my: -1 });
    go(w);
    assert.ok(c.y >= 9 + length - 1e-6 && c.y < 9 + length + 0.45, `${k} at ${c.y}`);
    assert.ok(c.cond < 85, k);
  }
});

test("a scooter cannot ride into the flower stand in either district", async () => {
  await semtiGetir("kadikoy");
  for (const [place, x] of [["daramcik", 40], ["kadikoy", 20]] as const) {
    const [w, c] = driver("scooter", x - 2, 14.5);
    if (place === "kadikoy") {
      gec(w, place, 0, c.id);
      Object.assign(c, { x: x - 2, y: 14.5, v: 6 });
      Object.assign(w.player, { on: c.id, x: c.x, y: c.y, mx: 1, my: 0 });
    }
    go(w);
    assert.ok(c.x <= x - 0.75 && c.x > x - 1.2, `${place}: ${c.x}`);
    if (place === "kadikoy") gec(w, "daramcik");
  }
});

test("the length of a transverse vehicle matters beside the lane, and an open lane stays open", () => {
  for (const [a, clear] of [[Math.PI / 2, false], [Math.PI / 4, false], [0, true]] as const) {
    const [w, c] = driver("motor", 30, 10.55);
    w.street.push(makeWheels(w, "panelvan", 35, 11.7, "other", { a }));
    go(w);
    assert.equal(c.x > 35, clear, `angle ${a}, x ${c.x}`);
  }
});

test("a turn does not swing the tail through a parked car", () => {
  const [w, c] = driver("araba", 34, 10.3);
  w.street.push(makeWheels(w, "araba", 34, 11.55, "other"));
  c.v = 0;
  Object.assign(w.player, { mx: 0, my: 1 });
  go(w, 4);
  assert.ok(Math.abs(Math.sin(c.a)) * 1.15 + Math.abs(Math.cos(c.a)) * 0.55 <= 11.55 - c.y - 0.55);
});

test("a player cannot drive through a cab, a police car, a moped, their second car or a courier on the move", () => {
  for (const which of ["cab", "police", "moped", "own", "courier"]) {
    const [w, c] = driver();
    const q = makeWheels(w, "araba", 35, 11, "other", { a: Math.PI, v: 3 });
    if (which === "cab") w.taksi = { st: "yolda", who: 0, c: q, at: [28, 11], to: [25, 11], yol: [[28, 11]], ad: "", m: 0, son: 999, ucret: 9 };
    if (which === "police") {
      assert.ok(pursue(w, "gaz"));
      Object.assign(w.chase!.units[0], { x: 35, y: 11, a: Math.PI, v: 3 });
    }
    if (which === "moped") w.kareli!.push({ id: 0, var: 1, x: 35, y: 11, a: 0 });
    if (which === "own") w.player.cars.push({ ...q, how: "own", v: 0 });
    if (which === "courier") {
      const n = w.npcs.find((r) => r.id === "kaan")!;
      Object.assign(n, { rides: true, hidden: null, x: 35, y: 11, fx: -1, fy: 0 });
      w.street.push({ ...q, x: 70, from: n.id, k: "scooter" });
    }
    go(w);
    assert.ok(c.x < 33.2 && c.cond < 85, `${which} at x=${c.x}`);
  }
});

test("the other driver also stops for an occupied lane", () => {
  for (const which of ["cab", "police"]) {
    const [w, c] = driver();
    c.v = 0;
    const q = makeWheels(w, "araba", 33, 11, "other", { a: Math.PI, v: 7 });
    if (which === "cab") w.taksi = { st: "yolda", who: 0, c: q, at: [20, 11], to: [10, 11], yol: [[20, 11]], ad: "", m: 0, son: 999, ucret: 9 };
    else {
      assert.ok(pursue(w, "gaz"));
      Object.assign(w.chase!.units[0], { x: 33, y: 11, a: Math.PI, v: 7 });
    }
    for (let i = 0; i < 4; i++) {
      if (which === "cab") damaTick(w);
      else chaseTick(w);
      const other = w.taksi?.c ?? w.chase!.units[0];
      assert.ok(other.x > 32.29, `${which} at x=${other.x}`);
      w.tick++;
    }
  }
});

test("a patrol entering the chase finds room for its whole body even when the first space is taken", () => {
  const [w] = driver(), back = decodeSave(encodeSave(w));
  assert.ok(pursue(w, "gaz"));
  const first = w.chase!.units[0];
  back.street.push(makeWheels(back, "araba", first.x, first.y, "other"));
  assert.ok(pursue(back, "gaz"));
  const unit = back.chase!.units[0];
  assert.equal(probe(unit, trafficNear(back, unit), false)(unit.x, unit.y), null);
  assert.equal(w.rng2, back.rng2, "the same draw even when a space was occupied");
});

test("a delayed cab cannot be placed inside a parked vehicle at the pickup point", () => {
  const [w] = driver();
  const cab = makeWheels(w, "araba", 40, 11, "other");
  w.taksi = { st: "yolda", who: 0, c: cab, at: [30, 11], to: [15, 11], yol: [[30, 11]], ad: "", m: 0, son: 1, ucret: 9 };
  damaTick(w);
  assert.equal(w.taksi.st, "bekler");
  assert.equal(probe(cab, trafficNear(w, cab), false)(cab.x, cab.y), null);
  assert.ok(Math.hypot(cab.x - 30, cab.y - 11) < 2.4);
});

test("a long displacement cannot skip a narrow parked moped", () => {
  const [w, c] = driver();
  w.kareli!.push({ id: 0, var: 1, x: 35, y: 11, a: Math.PI / 2 });
  const [blocked] = push(c, 9, 0, w);
  assert.ok(blocked && c.x < 33.6);
});

test("a courier stops at a driver, and continues on the original path once clear", () => {
  const [w, c] = driver(), n = w.npcs.find((r) => r.id === "kaan")!;
  c.v = 0;
  Object.assign(n, { rides: true, hidden: null, x: 33, y: 11, fx: -1, fy: 0, path: [27, 11], pi: 0, goal: null, speed: 0.06 });
  w.street.push(makeWheels(w, "scooter", 70, 11, "other", { from: n.id }));
  for (let i = 0; i < 35; i++) npcTick(w, n, false);
  assert.ok(n.x >= 32 && n.x < 32.2, `courier at ${n.x}`);
  c.x = 20;
  for (let i = 0; i < 50; i++) npcTick(w, n, false);
  assert.equal(n.x, 27);
});

test("three sales and a day rental leave four separate, accessible cars", () => {
  const w = createWorld(7);
  w.tick = 6000;
  Object.assign(w.player, { x: 114.5, y: 10, money: 1e6, licence: { st: 3, at: 0 } });
  for (const act of ["al:araba", "al:panelvan", "al:panelvan", "arabakira"]) roadAct(w, "galeri", act);
  assert.equal(w.player.cars.length, 4);
  for (const c of w.player.cars) {
    assert.equal(probe(c, trafficNear(w, c), false)(c.x, c.y), null);
    assert.ok(Math.hypot(c.x - 114.5, c.y - 10) < 7);
  }
});

test("a car leaving the garage fits between the door and the vehicles outside", () => {
  const [w, c] = driver("panelvan", 84, 7.4);
  Object.assign(w.player, { on: null, garaj: { until: 1e9 } });
  Object.assign(c, { garaj: true, towed: true });
  w.street.push(makeWheels(w, "motor", 84, 7.4, "other"));
  garageAct(w, "garaj", `cikar:${c.id}`);
  assert.ok(!c.towed);
  assert.equal(probe(c, trafficNear(w, c), false)(c.x, c.y), null);
});

test("a vehicle entering a quarter leaves space for one parked on an earlier visit", async () => {
  await semtiGetir("kadikoy");
  const [w, c] = driver();
  gec(w, "kadikoy", 0, c.id);
  w.street.push(makeWheels(w, "araba", c.x, c.y, "other", { a: c.a }));
  gec(w, "daramcik", 0, c.id);
  gec(w, "kadikoy", 0, c.id);
  const hit = probe(c, trafficNear(w, c), false)(c.x, c.y);
  gec(w, "daramcik");
  assert.equal(hit, null);
});

test("a pedestrian visit keeps Kadıköy's parked cars in their old positions", async () => {
  await semtiGetir("kadikoy");
  const w = createWorld(7);
  gec(w, "kadikoy");
  const kept = w.street.some((q) => q.x === 106.6 && q.y === 23.2);
  gec(w, "daramcik");
  assert.ok(kept);
});

test("a driver heading for the Kadıköy pump passes the parked car without scraping it, including an old save", async () => {
  await semtiGetir("kadikoy");
  const [w, c] = driver();
  gec(w, "kadikoy", 0, c.id);
  Object.assign(c, { x: 102.5, y: 22.1, a: 0, v: 0 });
  Object.assign(w.player, { on: c.id, x: c.x, y: c.y });
  const [x, y] = roadNear(c.k, 117.5, 20.5);
  const old = decodeSave(encodeSave(w));
  old.street.find((q) => q.x === 106.6)!.y = 23.2;
  try {
    for (const sim of [w, old]) {
      const car = sim.player.cars[0], parked = sim.street.find((q) => q.x === 106.6)!;
      for (let i = 0; i < 300 && !driveTo(sim, x, y); i++) go(sim, 1);
      const d = Math.hypot(car.x - x, car.y - y);
      assert.ok(d < 1.35 && car.cond > 89, `distance ${d}, condition ${car.cond}`);
      assert.equal(probe(parked, trafficNear(sim, parked), false)(parked.x, parked.y), null);
    }
  } finally {
    gec(w, "daramcik");
  }
});

test("towed vehicles, absent mopeds and a cab that has not set out leave the street clear", () => {
  const [w, c] = driver();
  w.kareli!.push({ id: 0, var: 0, x: 34, y: 11, a: 0 });
  w.player.cars.push(makeWheels(w, "araba", 34, 11, "own", { towed: true }));
  w.taksi = { st: "yolda", who: 0, c: makeWheels(w, "araba", 34, 11, "other"), at: [28, 11], to: [25, 11], yol: [[28, 11]], ad: "", m: 800, son: 999, ucret: 9 };
  go(w);
  assert.ok(c.x > 35 && c.cond > 89);
});

test("a loaded car can pull out of an old overlap but cannot reverse back inside", () => {
  for (const wall of [false, true]) {
    const [save] = driver("araba", wall ? 34 : 30, wall ? 9.7 : 11);
    if (wall) save.player.cars[0].a = Math.PI / 2;
    else save.street.push(makeWheels(save, "panelvan", 29, 11, "other"));
    const w = decodeSave(encodeSave(save)), c = w.player.cars[0];
    const shift = (by: number) => push(c, wall ? 0 : by, wall ? by : 0, w);
    for (let i = 0; i < 10; i++) shift(0.2);
    assert.ok(wall ? c.y > 11.6 : c.x > 31.9);
    for (let i = 0; i < 10; i++) shift(-0.2);
    assert.ok(wall ? c.y >= 10.15 : c.x >= 31.5);
  }
});
