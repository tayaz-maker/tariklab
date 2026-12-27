import test from "node:test";
import assert from "node:assert/strict";
import { minuteOf, TPM } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { gec } from "../sim/gecis.ts";
import { akis } from "../sim/street/akis.ts";
import { probe, touching, trafficNear } from "../sim/street/body.ts";
import { otobus } from "../sim/street/otobus.ts";
import { tramCar } from "../sim/street/tram.ts";
import { makeWheels, push } from "../sim/street/wheels.ts";
import { semtiGetir } from "../world/areas/index.ts";

function street(seed = 7): World {
  const w = createWorld(seed);
  w.tick = 360 * TPM;
  for (const n of w.npcs) n.hidden = "away";
  return w;
}

test("reading the traffic consumes no random numbers, saves no cars and cannot advance a paused street", () => {
  const w = street(), before = encodeSave(w);
  const one = structuredClone(akis(w));
  assert.ok(one.length > 0);
  assert.deepEqual(akis(w), one);
  assert.deepEqual(akis(decodeSave(before)), one);
  assert.notDeepEqual(akis(street(8)), one);
  assert.equal(encodeSave(w), before);
});

for (const district of ["daramcik", "kadikoy", "cankaya"]) test(`cars keep to a lane, park and pull away in ${district}`, async () => {
  const w = street();
  if (district !== "daramcik") {
    await semtiGetir(district);
    gec(w, district);
  }
  const stopped = new Set<number>(), left = new Set<number>(), moved = new Set<number>();
  const prev = new Map<number, { x: number; y: number }>();
  try {
    for (let i = 0; i < TPM * 45; i++, w.tick++) {
      const cars = akis(w), tram = tramCar(minuteOf(w) + w.tick % TPM / TPM);
      assert.ok(cars.length > 0 && cars.length <= 4);
      for (const c of cars) {
        assert.equal(probe(c, trafficNear(w, c), false)(c.x, c.y), null, `occupied at ${c.x},${c.y} tick ${w.tick}`);
        assert.ok(Math.abs(c.y - 10.85) >= 1.04 || Math.abs(c.x - tram.x) >= 4.1, "clear of the passing tram");
        const old = prev.get(c.id);
        if (old) {
          const d = Math.hypot(c.x - old.x, c.y - old.y);
          assert.ok(d <= 0.4, `jumped ${d}`);
          if (d > 0.05) moved.add(c.id);
          if (c.v === 0 && moved.has(c.id)) stopped.add(c.id);
          if (d > 0.05 && stopped.has(c.id)) left.add(c.id);
        }
        prev.set(c.id, { x: c.x, y: c.y });
      }
    }
    assert.ok(left.size >= 2);
  } finally {
    if (district !== "daramcik") gec(w, "daramcik");
  }
});

test("traffic waits for a pedestrian, the player, the car ahead, the police and the bus, then sets off again", () => {
  for (const what of ["pedestrian", "player", "araba", "ekip", "otobus"]) {
    const w = street(), c = akis(w)[0];
    assert.ok(c.x > 90 && c.a === Math.PI);
    const x = 85.5, y = c.y;
    if (what === "player") Object.assign(w.player, { x, y });
    else if (what === "pedestrian") Object.assign(w.npcs[0], { x, y, hidden: null });
    else if (what === "ekip") w.chase = { from: 0, why: "gaz", seen: true, lost: 0, need: 20, at: [x, y], near: 0, ticks: 0, read: 0, units: [{ k: "ekip", x, y, a: 0, v: 1, to: null, stuck: 0 }] };
    else w.street.push(makeWheels(w, "araba", x, y, "other", { k: what }));
    for (let i = 0; i < 90; i++) {
      w.tick++;
      akis(w);
    }
    assert.ok(c.v === 0 && c.x > x + (what === "otobus" ? 4.1 : 1.5), `${what} at ${c.x}`);
    w.player.x = w.npcs[0].x = 0;
    w.street = [];
    delete w.chase;
    for (let i = 0; i < 100; i++) {
      w.tick++;
      akis(w);
    }
    assert.ok(c.x < x, `still waiting for ${what}`);
  }
});

test("an ambulance attending a street emergency has priority", () => {
  const w = street(), c = akis(w)[0];
  for (let i = 0; i < 300 && !(c.a === 0 && c.x < 82); i++) {
    w.tick++;
    akis(w);
  }
  assert.ok(c.a === 0 && c.x < 82);
  w.olay = { id: "kalp", m: minuteOf(w), until: minuteOf(w) + 40, st: "var", arac: "ambulans", x: 82, y: 11 };
  for (let i = 0; i < 60; i++) {
    w.tick++;
    akis(w);
    const ambulance = trafficNear(w, c, 8).find((q) => q.k === "ambulans");
    assert.ok(ambulance && !touching(c, ambulance));
  }
  assert.ok(c.x < 83 && c.v === 0);
});

test("a loaded driver never acquires a car on top of them, and a moving car is solid", () => {
  const w = street(), q = akis(w).find((c) => c.k === "araba" && Math.abs(Math.sin(c.a)) < 0.05)!;
  const c = makeWheels(w, "araba", q.x, q.y, "own", { a: q.a, v: 7 });
  w.player.cars.push(c);
  Object.assign(w.player, { x: c.x, y: c.y, on: c.id });
  const loaded = decodeSave(encodeSave(w));
  assert.ok(akis(loaded).every((a) => !touching(a, loaded.player.cars[0])));
  c.x -= Math.cos(q.a) * 3;
  assert.ok(push(c, Math.cos(q.a) * 4, 0, w)[0]);
  assert.ok(!touching(c, q) && Math.abs(c.x - q.x) >= 2.4);
});

test("the timetable bus has a six-tile body, including its doors at the stop", () => {
  const w = street();
  while (!otobus(w)?.door && minuteOf(w) < 680) w.tick += TPM;
  const bus = otobus(w)!;
  assert.ok(bus.door);
  const c = makeWheels(w, "scooter", bus.x - 5, bus.y, "own", { v: 7 });
  assert.ok(trafficNear(w, c, 6).some((v) => v.k === "otobus"));
  assert.ok(push(c, 6, 0, w)[0]);
  assert.ok(c.x <= bus.x - 3.8);
});
