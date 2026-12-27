import test from "node:test";
import assert from "node:assert/strict";
import { createWorld } from "../sim/create.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { kazaAct, kazaView, tutanak } from "../sim/street/kaza.ts";
import { FINES, makeWheels, rideTick } from "../sim/street/wheels.ts";
import { serviceAct, serviceView } from "../sim/services.ts";

function collide(speed = 6, tax = 1e9, alcohol = 0) {
  const w = createWorld(41), p = w.player;
  w.tick = 0;
  w.kareli = [];
  w.weather = { kind: "clear", from: 0, to: 0 };
  for (const n of w.npcs) n.hidden = "away";
  const c = makeWheels(w, "araba", 30, 11, "own", { v: speed, tax });
  Object.assign(p, { cars: [c], x: c.x, y: c.y, on: c.id, mx: 1, my: 0, money: 1500 });
  p.licence.st = 3;
  p.body.alkol = alcohol;
  w.street = [makeWheels(w, "panelvan", 32.6, 11, "other")];
  rideTick(w);
  return w;
}
test("both bumpers, a speed-dependent estimate, fault and third party coverage survive a reload", () => {
  const low = collide(4), fast = collide(7);
  assert.ok(low.kaza!.cost < fast.kaza!.cost);
  assert.ok(low.street[0].cond > fast.street[0].cond);
  assert.ok(low.player.cars[0].cond > fast.player.cars[0].cond);
  assert.equal(fast.kaza!.insured, true);
  const w = decodeSave(encodeSave(fast));
  assert.match(JSON.stringify(serviceView(w, "kaza")), /Duran araca/);
  assert.match(serviceAct(w, "kaza", "tutanak", 0), /Sigorta karşı tarafı ödedi/);
  assert.equal(w.kaza, undefined);
  assert.equal(w.player.money, 1500);
  assert.equal(w.player.cars[0].cond, fast.player.cars[0].cond);
});
test("expired insurance leaves the bill once, an intoxicated driver also pays the full alcohol fine", () => {
  for (const drunk of [false, true]) {
    const w = collide(5, drunk ? 1e9 : 0, drunk ? 60 : 0), cost = w.kaza!.cost;
    assert.equal(w.kaza!.insured, false);
    kazaAct(w, "tutanak");
    kazaAct(w, "tutanak");
    assert.equal(w.player.money, 1500 - cost - (drunk ? FINES.alkol : 0));
    if (drunk) assert.ok(w.player.law.charges.length);
  }
});
test("fleeing forfeits coverage, is reported and leaves a charge", () => {
  const w = collide(), cost = w.kaza!.cost;
  const before = w.player.law.heat;
  assert.match(kazaAct(w, "kac"), /Kaçtın/);
  assert.equal(w.player.money, 1500 - cost);
  assert.ok(w.player.law.charges.some((q) => q.k === "trafik"));
  assert.ok(w.player.law.heat > before);
  assert.ok(w.chase);
});
test("being struck from behind compensates the damage of this crash alone", () => {
  const w = collide(), c = w.player.cars[0], was = c.cond;
  kazaAct(w, "tutanak");
  tutanak(w, c, { k: "araba", x: c.x - 2.5, y: c.y, a: 0, v: 6 }, 1, 8);
  assert.match(JSON.stringify(kazaView(w)), /Arkadan gelen/);
  kazaAct(w, "tutanak");
  assert.equal(c.cond, was + 8);
  assert.equal(w.player.money, 1500);
});

test("an alcohol report takes the licence and impounds the car, even when the driver runs", () => {
  for (const action of ["tutanak", "kac"]) {
    const w = collide(5, 1e9, 55);
    kazaAct(w, action);
    assert.equal(w.player.licence.st, 0);
    assert.equal(w.player.on, null);
    assert.ok(w.player.cars[0].towed);
  }
});

test("a simulated driver actually files and pays the report, then can set off again", async () => {
  const { Life } = await import("./lives.ts");
  const driver = new Life("karisik", 5, 30);
  const w = collide(5, 0);
  const cost = w.kaza!.cost;
  Object.assign(driver.p, w.player);
  Object.assign(driver.w, w, { player: driver.p });
  driver.minute();
  assert.ok(!driver.w.kaza);
  assert.equal(driver.p.money, 1500 - cost);
  assert.equal(driver.res.spent.araç, cost);
  driver.p.brake = true;
  rideTick(driver.w);
  assert.ok(driver.p.cars[0].v < 0);
});
