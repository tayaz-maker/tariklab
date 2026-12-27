import assert from "node:assert/strict";
import test from "node:test";
import { TPM, hm } from "../core/time.ts";
import { Pix } from "../render/pix.ts";
import { createWorld } from "../sim/create.ts";
import { gec } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { makeWheels, repairPrice, rideTick, roadAct, roadView } from "../sim/street/wheels.ts";
import { phonePage, phonePress } from "../ui/phone.ts";
import { semtiGetir } from "../world/areas/index.ts";

await semtiGetir("kadikoy");
function lane(k = "araba") {
  const w = createWorld(41), p = w.player;
  w.street = [];
  w.kareli = [];
  w.weather = { kind: "clear", from: 0, to: 0 };
  for (const n of w.npcs) n.hidden = "away";
  const c = makeWheels(w, k, 32, 11.7, "own");
  Object.assign(p, { cars: [c], x: c.x, y: c.y, on: c.id, mx: 0, my: 0 });
  return { w, c, p };
}
const fresh = () => ({ lastik: 100, fren: 100, aku: 100 });
test("a parked old car has no new record, even when inspected, and driving ages all three parts without rolling any dice", (t) => {
  t.mock.method(Pix.prototype, "canvas", () => ({ width: 1, height: 1, toDataURL: () => "" }));
  const { w, p, c } = lane();
  const rng = [w.rng, w.rng2];
  rideTick(w);
  phonePress(w, "app:arac");
  phonePage(w);
  phonePress(w, "app:home");
  assert.equal(Object.hasOwn(c, "bakim"), false);
  const back = decodeSave(encodeSave(w));
  assert.equal(Object.hasOwn(back.player.cars[0], "bakim"), false);
  p.mx = 1;
  for (let i = 0; i < 20; i++) rideTick(w);
  assert.ok(c.bakim);
  for (const v of Object.values(c.bakim)) assert.ok(v < 100 && v > 99, String(v));
  assert.deepEqual([w.rng, w.rng2], rng);
  assert.deepEqual(decodeSave(encodeSave(w)).player.cars[0].bakim, c.bakim);
  const before = { ...c.bakim };
  p.brake = true;
  rideTick(w);
  assert.ok(before.fren - c.bakim.fren > before.lastik - c.bakim.lastik);
  assert.ok(before.aku > c.bakim.aku);
});

test("tyres change the turn, pads the stopping distance and the battery the pull from rest", () => {
  for (const k of ["araba", "scooter", "motor", "panelvan"]) {
    const sample = (kind: "lastik" | "fren" | "aku", value: number, speed: number, wet = false) => {
      const { w, c, p } = lane(k);
      c.bakim = { ...fresh(), [kind]: value };
      c.v = speed;
      if (wet) w.weather = { kind: "rain", from: 0, to: 1e9 };
      if (kind === "fren") p.brake = true;
      else if (kind === "lastik") p.my = -1;
      else p.mx = 1;
      rideTick(w);
      return kind === "lastik" ? Math.abs(c.a) : c.v;
    };
    assert.ok(sample("lastik", 0, 1) < sample("lastik", 100, 1), k);
    assert.ok(sample("lastik", 0, 1, true) < sample("lastik", 0, 1), k);
    assert.ok(sample("fren", 0, 5) > sample("fren", 100, 5), k);
    assert.ok(sample("fren", 0, 5) < 5, k);
    assert.ok(sample("aku", 0, 0) < sample("aku", 100, 0), k);
    assert.ok(sample("aku", 0, 0) > 0, k);
    assert.equal(sample("aku", 0, 4), sample("aku", 100, 4));
  }
});

for (const svc of ["galeri", "benzin"]) test("the phone and the workshop agree and a single ordinary repair pays for all three parts at " + svc, (t) => {
  t.mock.method(Pix.prototype, "canvas", () => ({ width: 1, height: 1, toDataURL: () => "" }));
  const { w, p, c } = lane();
  w.tick = (hm(12) - 300) * TPM;
  if (svc === "benzin") gec(w, "kadikoy", 0, c.id);
  p.on = null;
  p.x = c.x;
  p.y = c.y;
  c.bakim = { lastik: 33, fren: 65, aku: 51 };
  c.cond = 98;
  const cost = repairPrice(c);
  assert.equal(cost, 20);
  phonePress(w, "app:arac");
  const page = phonePage(w);
  phonePress(w, "app:home");
  for (const word of ["Lastik %33", "Fren %65", "Akü %51"]) assert.ok(page.includes(word), word);
  const action = () => roadView(w, svc).groups.flatMap((g) => g.actions).find((a) => a.id === "tamir");
  assert.ok(action() && !action()!.off);
  p.money = cost - 1;
  p.fin.bank = 0;
  roadAct(w, svc, "tamir");
  assert.deepEqual(c.bakim, { lastik: 33, fren: 65, aku: 51 });
  p.money = 100;
  roadAct(w, svc, "tamir");
  assert.equal(p.money, 100 - cost);
  assert.equal(c.cond, 98);
  assert.deepEqual(c.bakim, fresh());
  assert.ok(action()!.off);
  roadAct(w, svc, "tamir");
  assert.equal(p.money, 100 - cost);
});
