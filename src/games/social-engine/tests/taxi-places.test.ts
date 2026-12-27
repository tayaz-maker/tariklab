import assert from "node:assert/strict";
import test from "node:test";
import { DAY, TPM, hm, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { Pix } from "../render/pix.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { findTarget, interact } from "../sim/reach.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { probe, trafficNear } from "../sim/street/body.ts";
import { binTaksi, cagir, damaWhy, durak, vazgec, yerler } from "../sim/street/dama.ts";
import { fits } from "../sim/street/wheels.ts";
import { burasi } from "../sim/yer.ts";
import { phonePage, phonePress } from "../ui/phone.ts";
import { kapilarOf, semtiGetir } from "../world/areas/index.ts";
import { FIRST } from "../world/district.ts";

await semtiGetir("kadikoy");
function life(away = true, x = 66.5, y = 12.3): World {
  const w = createWorld(7), p = w.player;
  if (p.opening) p.opening.at = "";
  w.tick = (20 * DAY + hm(11) - 300) * TPM;
  if (away) gec(w, "kadikoy");
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { x, y, money: 100, energy: 90, hunger: 10 });
  p.fin.bank = 0;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  if (p.family) p.family.next = 1e12;
  stepMany(w, TPM);
  return w;
}
function until(w: World, done: () => boolean): void {
  for (let i = 0; i < 75 * TPM && !done(); i++) step(w);
  assert.ok(done(), JSON.stringify([w.taksi, w.yolda, w.player.held]));
}
function hail(w: World, dest: string): void {
  const luck = w.rng;
  for (let i = 0; i < 20 && !w.taksi; i++) phonePress(w, "dama:" + dest);
  assert.ok(w.taksi, dest);
  assert.equal(w.rng, luck);
  assert.equal(damaWhy(w), "bir tanesi zaten yolda");
  assert.equal(w.player.money, 100);
  until(w, () => w.taksi?.st === "bekler");
  const c = w.taksi.c;
  assert.equal(probe(c, trafficNear(w, c), false)(c.x, c.y), null);
  assert.ok(Math.hypot(w.taksi.at[0] - c.x, w.taksi.at[1] - c.y) < 4);
  Object.assign(w.player, { x: c.x, y: c.y + 0.65 });
  assert.equal(findTarget(w)?.id, "taksi");
}
function board(w: World): void {
  w.taksi!.oldu = 1; // isolate the meter from optional roadside purchases
  interact(w);
  assert.equal(w.player.held, "taksi");
}

test("the phone names this quarter's stops, quotes the other one and never points to a moped across town", (t) => {
  t.mock.method(Pix.prototype, "canvas", () => ({ width: 1, height: 1, toDataURL: () => "" }));
  const w = life(false);
  phonePress(w, "app:arac");
  const home = phonePage(w);
  assert.match(home, /Kanal/);
  assert.match(home, /Kadıköy · ₺17,50/);
  assert.match(home, /Mopede git/);
  gec(w, "kadikoy");
  const away = phonePage(w);
  assert.match(away, /Bahariye/);
  assert.match(away, /Daramcık · ₺17,50/);
  assert.doesNotMatch(away, /Selvili|Doğu rıhtımı|Mopede git|dama:ev/);
  assert.equal(w.kareli, undefined);
  phonePress(w, "app:home");
});

test("a local ride in Kadıköy has its own streets and the ordinary short fare", () => {
  const w = life(true, 90.5);
  assert.equal(damaWhy(w), "");
  const stops = yerler(w);
  for (const name of ["Karakol", "Altıyol", "Bahariye", "Moda", "Rıhtım"]) assert.ok(stops.some((q) => q.ad === name), name);
  for (const q of stops) {
    const [x, y] = durak(...q.at);
    assert.ok(fits("araba", x, y) && Math.hypot(x - q.at[0], y - q.at[1]) < 6, q.ad);
  }
  hail(w, "d0");
  const t = w.taksi!;
  assert.equal(t.ad, "İskele Camii");
  assert.equal(t.ucret, 8.75);
  board(w);
  until(w, () => !w.player.held);
  assert.equal(burasi(w), "kadikoy");
  assert.ok(Math.hypot(w.player.x - t.to[0], w.player.y - t.to[1]) < 5);
  assert.equal(w.player.money, 91.25);
  assert.equal(w.player.dama!.n, 1);
  until(w, () => !w.taksi);
});

test("both directions cross by road, even after a save at the kerb, in the cab and on the road", () => {
  let w = life(false);
  for (const dest of ["kadikoy", FIRST]) {
    w.player.money = 100;
    hail(w, "semt-" + dest);
    w = decodeSave(encodeSave(w));
    assert.equal(w.taksi!.ucret, 17.5);
    board(w);
    w = decodeSave(encodeSave(w));
    until(w, () => !!w.yolda);
    assert.equal(w.player.held, "yolda");
    assert.equal(w.yolda!.how, "taksi");
    assert.equal(w.yolda!.to, dest);
    assert.ok(w.yolda!.at > minuteOf(w));
    assert.equal(w.player.money, 82.5);
    assert.ok(!w.taksi);
    w = decodeSave(encodeSave(w));
    until(w, () => !w.player.held);
    assert.equal(burasi(w), dest);
    const k = kapilarOf(dest).find((q) => q.tur === "durak")!;
    assert.deepEqual([w.player.x, w.player.y], [k.x, k.y]);
    assert.equal(w.player.money, 82.5);
    assert.ok(!w.yolda);
  }
  assert.equal(w.player.done.taksi, 2);
  assert.equal(w.player.done.yolda, 2);
});

test("a stale phone or a change of plans at the kerb cannot bypass the travel or fare checks", () => {
  const w = life(false), p = w.player;
  p.money = 17.49;
  assert.match(cagir(w, "semt-kadikoy"), /yetmiyor/);
  p.money = 100;
  p.held = "nezaret";
  assert.match(cagir(w, "semt-kadikoy"), /olmaz/);
  p.held = null;
  assert.equal(w.taksi, undefined);
  hail(w, "semt-kadikoy");
  p.money = 0;
  assert.match(binTaksi(w), /yetmiyor/);
  p.money = 100;
  p.house.yan = { x: p.x, y: p.y } as NonNullable<typeof p.house.yan>;
  assert.match(binTaksi(w), /çocuk/);
  delete p.house.yan;
  assert.equal(p.held, null);
  assert.match(vazgec(w), /Vazgeçtin/);
  assert.ok(!w.yolda);
  assert.equal(p.money, 100);
});
