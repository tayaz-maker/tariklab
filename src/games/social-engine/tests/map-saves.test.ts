import test from "node:test";
import assert from "node:assert/strict";
import { START_MIN, TPM, hm } from "../core/time.ts";
import { serviceAct } from "../sim/services.ts";
import { createWorld } from "../sim/create.ts";
import { decodeFile, decodeSave, encodeSave } from "../sim/save.ts";
import { gec } from "../sim/gecis.ts";
import { yerles } from "../sim/yer.ts";
import { canStandAt } from "../sim/movement.ts";
import { wayTo } from "../sim/path.ts";
import { blocksTracks, probe } from "../sim/street/body.ts";
import { makeWheels } from "../sim/street/wheels.ts";
import { busOnRoad, sonraki } from "../sim/street/otobus.ts";
import { kapilarOf, SEMTLER, semtiGetir } from "../world/areas/index.ts";
import { FIRST, HERE, SHOP_ROOMS, SPOTS, homeOfTier, isKnown, isOpen, venueAt } from "../world/district.ts";

// Coordinates from the last plans before #606 (d64e2a4f). Version 11 stored absolute
// positions, even for things in a flat. No district code is loaded on a fresh title screen.
test("a moved dormitory takes its furniture and its occupant with it, even on a cold file import", async () => {
  // where it stood before #606, and where it stood from then until the campus was redrawn (#617)
  const saves = [[22, 3], [34, 14]].map(([x, y]) => {
    const w = createWorld(42, "Ada", undefined, false);
    w.place = "mokotow";
    Object.assign(w.player.home, { semt: w.place, tier: 0 });
    Object.assign(w.player, { x: x + 3.5, y: y + 1.5 });
    Object.assign(w.player.house, { next: 8, items: [{ id: 7, k: "bitki", x: x + 3, y }] });
    return w;
  });
  assert.ok(!isKnown("mokotow"));
  const w = saves[0], texts = saves.map((q) => encodeSave(q)), worlds = texts.flatMap((t) => [decodeSave(t), decodeFile(t)]);
  await semtiGetir("mokotow");
  worlds.push(...texts.map((t) => decodeSave(t)));
  for (const q of worlds) {
    assert.ok(yerles(q));
    assert.equal(homeOfTier(q.player.home.tier), "mok.yurt");
    assert.deepEqual(q.player.home, w.player.home);
    assert.deepEqual(q.player.house.items, [{ id: 7, k: "bitki", x: 21, y: 14 }]);
    assert.ok(!isOpen(21, 14));
    assert.equal(venueAt(q.player.x, q.player.y)?.id, "mok.yurt");
    assert.ok(canStandAt(q.player.x, q.player.y));
    const once = encodeSave(q);
    assert.equal(encodeSave(decodeSave(once)), once);
  }
});

test("a family member's indoor walk follows a moved home on the first visit back", async () => {
  await semtiGetir("mokotow");
  for (const [x, y] of [[22, 3], [34, 14]]) {
    const w = createWorld(44, "Ada", undefined, false);
    gec(w, "mokotow");
    Object.assign(w.player.home, { semt: w.place, tier: 0 });
    yerles(w);
    w.player.house.folk = [{ id: "anne", pose: "idle", x: x + 3.5, y: y + 1.5, fx: 1, fy: 0, path: [x + 4.5, y + 1.5], pi: 0, until: 700, to: [0, 1] }];
    gec(w, FIRST);
    const q = decodeSave(encodeSave(w));
    gec(q, "mokotow");
    const member = q.player.house.folk![0];
    assert.deepEqual([member.x, member.y, member.path, member.to], [21.5, 15.5, [22.5, 15.5], [0, 1]]);
    const once = encodeSave(q);
    assert.equal(encodeSave(decodeSave(once)), once);
  }
});

test("a seat follows its id into the new flat", async () => {
  const w = createWorld(33, "Ada", undefined, false);
  await semtiGetir("mokotow");
  gec(w, "mokotow");
  Object.assign(w.player.home, { semt: "mokotow", tier: 0 });
  Object.assign(w.player, { x: 27.5, y: 7.5, seat: "mok.yurt.seat" });
  w.spots["mok.yurt.seat"] = "player";
  const q = decodeSave(encodeSave(w)), s = SPOTS["mok.yurt.seat"];
  assert.deepEqual([q.player.x, q.player.y, q.player.seat], [s.x, s.y, s.id]);
  assert.equal(q.spots[s.id], "player");
});

test("loading beside a new wall, across its edge or in an isolated courtyard leaves a walk to the street", async () => {
  const w = createWorld(42, "Ada", undefined, false);
  await semtiGetir("kadikoy");
  gec(w, "kadikoy");
  const k = kapilarOf("kadikoy")[0];
  for (const [x, y] of [[36.5, 13.5], [36.5, 12.95], [2.5, 16.5]]) {
    Object.assign(w.player, { x, y });
    const p = decodeSave(encodeSave(w)).player;
    assert.ok(canStandAt(p.x, p.y), [x, y].join());
    assert.ok(wayTo(p.x, p.y, k.x, k.y).length, [x, y].join());
  }
});

test("the whole vehicle fits again, with its driver or when returning to a parked car", async () => {
  await semtiGetir("kadikoy");
  for (const mode of ["driving", "parked", "away"]) {
    const w = createWorld(42, "Ada", undefined, false);
    gec(w, "kadikoy");
    const c = makeWheels(w, "araba", 37.5, 12.5, "own", { v: mode === "driving" ? 2 : 0 });
    w.player.cars.push(c);
    if (mode === "driving") Object.assign(w.player, { x: c.x, y: c.y, on: c.id });
    if (mode === "away") gec(w, FIRST);
    const q = decodeSave(encodeSave(w)), car = q.player.cars[0];
    if (mode === "away") {
      assert.equal(car.x, -999);
      gec(q, "kadikoy");
    }
    assert.equal(probe(car, [], false)(car.x, car.y), null, mode);
    assert.deepEqual([car.id, car.cond, car.fuel, car.v], [c.id, c.cond, c.fuel, 0]);
    if (mode === "driving") assert.deepEqual([q.player.on, q.player.x, q.player.y], [car.id, car.x, car.y]);
  }
});

test("a second save in the same street does not inherit a cafe counter or its seats", () => {
  const owner = createWorld(11, "Ay", undefined, false), visitor = createWorld(42, "Ezgi", undefined, false);
  const [x, y] = SHOP_ROOMS.selvi.counter;
  assert.ok(isOpen(x, y));
  Object.assign(visitor.player, { x: x + 0.5, y: y + 0.5 });
  const empty = encodeSave(visitor);
  owner.player.fin.bank = 60000;
  owner.tick = (hm(11) - START_MIN) * TPM;
  serviceAct(owner, "yer:selvi", "ac:kafe", 0);
  assert.ok(owner.player.shop);
  const furnished = encodeSave(owner), cafe = () => !isOpen(x, y) && SPOTS["dk.0"]?.sit;
  decodeSave(furnished);
  assert.ok(cafe());
  const back = decodeSave(empty);
  assert.ok(isOpen(x, y));
  assert.equal(SPOTS["dk.0"], undefined);
  assert.equal(SPOTS["w.dk"], undefined);
  assert.equal(encodeSave(back), empty);
  decodeSave(furnished);
  assert.ok(cafe());
  decodeSave(empty);
});

test("the Rıhtım stop has room for the entire bus, including both ends of the bay", async () => {
  await semtiGetir("kadikoy");
  const w = createWorld(7, "Ada", undefined, false);
  gec(w, "kadikoy");
  w.tick = (sonraki(w, hm(10)) - 1 - START_MIN) * TPM;
  const bus = busOnRoad(w)!;
  assert.ok(bus.door);
  assert.equal(probe(bus, HERE.look?.araclar ?? [], false)(bus.x, bus.y), null);
});

test("every marked bay holds the largest vehicle that can arrive there, clear of scenery", async () => {
  const w = createWorld(42, "Ada", undefined, false), blocked: string[] = [];
  for (const { id } of SEMTLER) {
    await semtiGetir(id);
    gec(w, id);
    for (const [k, bays] of [["panelvan", HERE.park?.arabalar], ["motor", HERE.park?.motorlar]] as const) {
      for (const [x, y, a] of bays ?? []) {
        if (blocksTracks(k, y, a) || probe({ k, x, y, a }, HERE.look?.araclar ?? [], false)(x, y)) blocked.push(`${id} ${k} ${x},${y}`);
      }
    }
  }
  assert.deepEqual(blocked, []);
});
