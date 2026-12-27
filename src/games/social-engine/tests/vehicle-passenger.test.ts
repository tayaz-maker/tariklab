import assert from "node:assert/strict";
import test from "node:test";
import { TPM, hm } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { Pix } from "../render/pix.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { engel, gec } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { dismount, makeWheels } from "../sim/street/wheels.ts";
import { driveTo } from "../sim/time/autopilot.ts";
import { burasi, semtiOf } from "../sim/yer.ts";
import { phonePage, phonePress } from "../ui/phone.ts";
import { semtiGetir } from "../world/areas/index.ts";
import { FIRST, isOpen, roomAt } from "../world/district.ts";

await semtiGetir("kadikoy");
function lift(place = FIRST, kind = "araba") {
  const w = createWorld(43), p = w.player;
  w.tick = (hm(11) - 300) * TPM;
  if (place !== FIRST) gec(w, place);
  if (p.opening) p.opening.at = "";
  w.street = [];
  w.weather = { kind: "clear", from: 0, to: 0 };
  const car = makeWheels(w, kind, 55.5, 12.1, "own", { tax: 1e9, mua: 1e9 });
  Object.assign(p, { cars: [car], on: car.id, x: car.x, y: car.y, licence: { st: 3, at: 0 }, hunger: 10, energy: 99 });
  p.phone.plan = p.rent.due = p.career.next = 1e12;
  const n = w.npcs.find((o) => semtiOf(o) === burasi(w) && o.age >= 18)!;
  Object.assign(n, { x: car.x, y: car.y + 0.8, hidden: null, act: { type: "idle", until: 1e9 }, hunger: 5, goal: null, tram: null, job: null, pi: 0, path: [] });
  n.rel.player = 30;
  p.phone.who = [n.id];
  return { w, n, car, p };
}
const invite = (w: World, id: string) => phonePress(w, "yolcu:davet:" + id);

for (const place of [FIRST, "kadikoy"]) test("a real neighbour gets in, talks, survives a save and steps out at a local stop in " + place, (t) => {
  t.mock.method(Pix.prototype, "canvas", () => ({ width: 1, height: 1, toDataURL: () => "" }));
  const { w, n, p } = lift(place, place === FIRST ? "araba" : "panelvan");
  phonePress(w, "app:arac");
  assert.ok(phonePage(w).includes('data-ph="yolcu:davet:' + n.id + '"'));
  invite(w, n.id);
  step(w);
  assert.ok(w.yolcu?.bindi);
  assert.equal(n.hidden, "away");
  assert.match(engel(w), /yolcu/);
  const trip = w.yolcu;
  assert.ok(phonePage(w).includes(trip.ad) && phonePage(w).includes(n.title));
  const target = phonePress(w, "yolcu:git")?.walk;
  assert.deepEqual(target, trip.hedef);
  assert.ok(target && Math.hypot(target[0] - p.x, target[1] - p.y) > 9);
  const back = decodeSave(encodeSave(w));
  assert.deepEqual(back.yolcu, trip);
  const passenger = back.npcs.find((q) => q.id === n.id)!;
  let heard = false;
  for (let i = 0; i < 50 * TPM && back.yolcu; i++) {
    driveTo(back, ...target);
    step(back);
    if (back.yolcu?.laf && back.toast?.text.includes(n.title)) heard = true;
  }
  assert.ok(heard, "conversation during the ride");
  assert.equal(back.yolcu, undefined);
  assert.equal(back.player.done.yolcu, 1);
  assert.ok((passenger.rel.player ?? 0) > 30);
  assert.equal(passenger.hidden, null);
  assert.ok(Math.hypot(passenger.x - target[0], passenger.y - target[1]) < 5);
  assert.ok(isOpen(Math.floor(passenger.x), Math.floor(passenger.y)));
  assert.equal(roomAt(Math.floor(passenger.x), Math.floor(passenger.y)), 0);
  assert.equal(burasi(back), place);
  phonePress(back, "app:home");
});

test("dismount and interrupted journeys return the rider to the street without a second body or a reward", () => {
  for (const forced of [false, true]) {
    const { w, n, p } = lift();
    invite(w, n.id);
    step(w);
    assert.ok(w.yolcu?.bindi);
    if (forced) {
      p.on = null;
      p.held = "nezaret";
      step(w);
    } else assert.ok(dismount(w));
    assert.equal(w.yolcu, undefined);
    assert.equal(n.hidden, null);
    assert.equal(p.done.yolcu, undefined);
    assert.equal(n.rel.player, 30);
  }
});

test("a neighbour can ask by phone and waits for consent; foot traffic, strangers, children and occupied neighbours never join", () => {
  for (const k of ["scooter", "motor"]) {
    const { w, n } = lift(FIRST, k);
    invite(w, n.id);
    assert.ok(!w.yolcu);
  }
  const { w, n, p, car } = lift(), age = n.age;
  n.age = 16;
  invite(w, n.id);
  assert.ok(!w.yolcu);
  n.age = age;
  p.phone.who = [];
  invite(w, n.id);
  assert.ok(!w.yolcu);
  p.phone.who = [n.id];
  n.act.type = "work";
  invite(w, n.id);
  assert.ok(!w.yolcu);
  n.act.type = "idle";
  p.on = null;
  invite(w, n.id);
  assert.ok(!w.yolcu);
  p.on = car.id;
  w.rng2 = 19; // the call arrives before another engagement
  for (let i = 0; i < 80 * TPM && !w.yolcu; i++) step(w);
  const req = decodeSave(encodeSave(w));
  assert.ok(req.yolcu?.teklif);
  assert.ok(!req.yolcu.bindi);
  assert.ok(req.player.phone.msgs.some((msg) => msg.from === n.id && msg.text.includes(req.yolcu!.ad)));
  phonePress(req, "yolcu:kabul");
  step(req);
  assert.ok(req.yolcu?.bindi);
  phonePress(w, "yolcu:birak");
  assert.ok(!w.yolcu && !n.hidden);
});
