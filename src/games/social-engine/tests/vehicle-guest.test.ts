import test from "node:test";
import assert from "node:assert/strict";
import { hm, minuteOf, START_MIN, TPM } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { gec, kapiAct, kapiView } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { answerDriver, lift } from "../sim/street/misafir.ts";
import { burasi, semtiOf } from "../sim/yer.ts";
import { kapilarOf, semtiGetir } from "../world/areas/index.ts";

async function atStop(place: string, night = false) {
  await semtiGetir("kadikoy");
  const w = createWorld(13);
  if (place === "kadikoy") gec(w, place);
  const k = kapilarOf(place).find((k) => k.tur === "durak")!;
  const car = w.street.find((c) => c.k === "araba")!;
  const minute = (car.id % 4) * 15, hour = night ? 21 + (3 - car.id % 3) % 3 : 10;
  w.tick = (hm(hour, minute) - START_MIN) * TPM;
  Object.assign(w.player, { x: k.x, y: k.y, money: 0 });
  const owners = w.npcs.filter((n) => semtiOf(n) === place && n.age >= 18 && n.job && n.job.kind !== "route");
  const n = owners[car.id % owners.length];
  n.rel.player = 21;
  Object.assign(n, { act: { type: "idle", until: 1e9 }, goal: null, hidden: n.home, rides: false, tram: null });
  w.player.phone.who = [n.id];
  return { w, n, car };
}

for (const [from, to] of [["daramcik", "kadikoy"], ["kadikoy", "daramcik"]]) {
  test(from + ": a known owner offers a free seat, speaks on the road and drops the guest at the right stop", async () => {
    const { w, n, car } = await atStop(from);
    const before = encodeSave(w);
    assert.equal(lift(w)?.car.id, car.id);
    const action = "git:" + to + ":misafir:" + n.id;
    // the driver is there on the first page; where to is asked on the page of the quarter, once there are many of them
    assert.ok(kapiView(w).groups.some((g) => g.title.startsWith(n.title) && g.actions.some((a) => a.id === "binme:" + n.id)));
    assert.ok(kapiView(w, to).groups.some((g) => g.actions.some((a) => a.id === action)));
    assert.equal(encodeSave(w), before);
    kapiAct(w, action);
    assert.equal(w.yolda?.how, "misafir:" + n.id);
    assert.equal(w.player.money, 0);
    assert.equal(w.player.on, null);
    assert.ok(!w.street.includes(car));
    const copy = decodeSave(encodeSave(w));
    stepMany(copy, TPM);
    answerDriver(copy, "sor");
    assert.match(copy.yolda!.misafir!.cevap!, /menemen/);
    answerDriver(copy, "sagol");
    assert.equal(copy.npcs.find((v) => v.id === n.id)?.rel.player, 22);
    stepMany(copy, (copy.yolda!.at - minuteOf(copy)) * TPM);
    assert.equal(burasi(copy), to);
    assert.equal(copy.yolda, null);
    assert.equal(copy.player.held, null);
    assert.equal(copy.player.cars.length, 0);
  });

  test(from + ": a passenger may refuse a driver who has been drinking without losing time, money or friendship", async () => {
    const { w, n } = await atStop(from, true);
    const m = minuteOf(w);
    assert.equal(lift(w)?.drank, true);
    assert.match(JSON.stringify(kapiView(w)), /İçki kokusu/);
    assert.match(kapiAct(w, "binme:" + n.id), /birlikte bekleyelim/);
    assert.equal(lift(w), undefined);
    assert.equal(burasi(w), from);
    assert.ok(!w.yolda && !w.player.held);
    assert.equal(minuteOf(w), m);
    assert.equal(n.rel.player, 21);
    assert.equal(w.player.money, 0);
  });
}

test("no borrowed seat from a minor, a stranger, a driver at work, a missing car or a stale offer", async () => {
  const { w, n, car } = await atStop("daramcik");
  car.from = n.id;
  assert.ok(lift(w));
  const age = n.age;
  n.age = 17;
  assert.ok(!lift(w));
  n.age = age;
  w.player.phone.who = [];
  assert.ok(!lift(w));
  w.player.phone.who = [n.id];
  n.act.type = "work";
  assert.ok(!lift(w));
  n.act.type = "idle";
  car.towed = true;
  assert.ok(!lift(w));
  car.towed = false;
  w.tick += 15 * TPM;
  assert.ok(!lift(w));
  kapiAct(w, "git:kadikoy:misafir:" + n.id);
  assert.ok(!w.yolda);
});
