import test from "node:test";
import assert from "node:assert/strict";
import { hm, minuteOf, START_MIN, TPM } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { gec } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { courierWaits, touching, trafficNear, type Vehicle } from "../sim/street/body.ts";
import { damaTick } from "../sim/street/dama.ts";
import { otobus, sonraki } from "../sim/street/otobus.ts";
import { makeWheels, push } from "../sim/street/wheels.ts";
import { semtiGetir } from "../world/areas/index.ts";

test("the collision body reports the bus's actual speed and comes to rest at the kerb", () => {
  const w = createWorld(7), at = sonraki(w, hm(10));
  w.street = [];
  for (const offset of [-3, -1, 1]) {
    w.tick = (at + offset - START_MIN) * TPM;
    const bus = otobus(w)!;
    const actual = (otobus(w, 0.5)!.x - otobus(w, -0.5)!.x) * TPM;
    const body = trafficNear(w, { ...bus }).find((q) => q.k === "otobus")!;
    assert.ok(Math.abs(body.v! - actual) < 0.01, `at ${offset}: ${body.v} against ${actual}`);
    assert.equal(body.v === 0, bus.door);
  }
});

test("a bus at the stop cannot slide away from a fast driver behind it", () => {
  const w = createWorld(7);
  w.street = [];
  w.tick = (sonraki(w, hm(10)) - 1 - START_MIN) * TPM;
  const bay = otobus(w)!;
  const c = makeWheels(w, "scooter", bay.x - 5, bay.y, "own", { v: 7 });
  w.player.cars.push(c);
  w.player.on = c.id;
  assert.equal(otobus(w)!.y, bay.y);
  const hit: { other?: Vehicle; damage?: number } = {};
  push(c, 6, 0, w, hit);
  assert.equal(hit.other?.k, "otobus");
  assert.ok(hit.damage! > 0 && c.x <= bay.x - 3.8);
});

test("a bus braking beside a moving motorbike cannot cut through it as their speeds cross", () => {
  const w = createWorld(7);
  w.tick = (sonraki(w, hm(10)) - 2 - START_MIN) * TPM - 6;
  w.street = [makeWheels(w, "araba", 43.4, 8.2, "other", { a: Math.PI / 2 })];
  const bike = makeWheels(w, "motor", 41.48, 10.87, "own", { a: 0.1, v: 2.88 });
  w.player.cars.push(bike);
  w.player.on = bike.id;
  let previous = otobus(w)!;
  for (let i = 0; i < 8; i++) {
    w.tick++;
    bike.v += 0.36;
    bike.x += bike.v / TPM;
    const bus = otobus(w)!;
    assert.ok(!touching(bus, bike), `overlap at ${i}`);
    assert.ok(Math.abs(bus.y - previous.y) < 0.35, `jump at ${i}`);
    previous = bus;
  }
});

test("a bus passes a vehicle close to the lane without jumping across it", () => {
  const w = createWorld(7);
  w.street = [makeWheels(w, "araba", 34, 11.02, "other")];
  const at = sonraki(w, hm(10));
  let previous: Vehicle | undefined;
  for (let i = -5 * TPM; i <= -TPM; i++) {
    w.tick = (at - START_MIN) * TPM + i;
    const bus = otobus(w)!;
    assert.ok(bus.y < 11 && !touching(bus, w.street[0]), `side at ${i}: ${bus.y}`);
    if (previous) assert.ok(Math.abs(bus.y - previous.y) < 0.35);
    previous = bus;
  }
});

for (const place of ["daramcik", "kadikoy"]) test(`the scheduled bus passes a vehicle in its bay without losing its departure in ${place}`, async () => {
  const w = createWorld(7);
  if (place === "kadikoy") {
    await semtiGetir(place);
    gec(w, place);
  }
  try {
    w.street = [];
    const at = sonraki(w, hm(10));
    w.tick = (at - 1 - START_MIN) * TPM;
    const bay = otobus(w)!;
    const car = makeWheels(w, "panelvan", bay.x, bay.y, "own");
    w.player.cars.push(car);
    let previous: Vehicle | undefined;
    for (let i = -4 * TPM; i <= 2 * TPM; i++) {
      w.tick = (at - START_MIN) * TPM + i;
      const bus = otobus(w)!;
      assert.equal(bus.at, at);
      assert.equal(bus.door, i >= -2 * TPM && i < 0);
      if (bus.door) assert.equal(bus.x, bay.x);
      assert.ok(!touching(bus, car) && !touching(otobus(w, 0.5)!, car), `overlap at ${i}`);
      if (previous) assert.ok(Math.hypot(bus.x - previous.x, bus.y - previous.y) < 0.65, `jump at ${i} from ${previous.y} to ${bus.y}`);
      previous = bus;
      if (i === -TPM) {
        const body = trafficNear(w, car).find((q) => q.k === "otobus")!;
        assert.deepEqual([body.x, body.y], [bus.x, bus.y]);
        assert.deepEqual(otobus(decodeSave(encodeSave(w))), bus);
      }
    }
  } finally {
    if (place === "kadikoy") gec(w, "daramcik");
  }
});

function taxi() {
  const w = createWorld(7);
  w.tick = 0;
  w.street = [];
  for (const n of w.npcs) n.hidden = "away";
  const c = makeWheels(w, "araba", 30, 11.95, "other", { v: 2 });
  w.taksi = { c, st: "yolda", m: 0, son: 999, at: [42, 11.95], to: [10, 11.95], yol: [[42, 11.95]], ad: "", who: 0, ucret: 9 };
  return w;
}

test("the taxi steers away from the player's parked car before its bumper reaches it", () => {
  const w = taxi(), cab = w.taksi!.c;
  w.player.cars.push(makeWheels(w, "araba", 34, cab.y, "own"));
  damaTick(w);
  assert.ok(cab.a < 0 && cab.y < 11.95, `heading ${cab.a}`);
});

test("a courier yields only once a taxi is actually visible", () => {
  const w = taxi(), cab = w.taksi!, n = w.npcs[0];
  Object.assign(n, { rides: true, hidden: null, x: 32.01, y: cab.c.y, fx: -1, fy: 0 });
  cab.m = minuteOf(w) + 1;
  const wait = () => courierWaits(w, n, 31.95, n.y, Math.PI);
  assert.equal(wait(), false);
  w.tick += TPM;
  assert.equal(wait(), true);
});
