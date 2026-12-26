// The corner of a quarter away from Daramcık (sim/crime/yerkose.ts): good evening, tea, a night at the door; the corner itself, a week's money, and the
// night they come to have it back.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { haftalik, kimin, kollanir, yerStanders, yerkoseMinute } from "../sim/crime/yerkose.ts";
import { fightAct } from "../sim/crime/fight.ts";
import { ABLE, income, keepers } from "../sim/crime/crew.ts";
import { stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { findTarget } from "../sim/reach.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { momentAct, momentView } from "../sim/work/career.ts";
import { semtiGetir, semtOf } from "../world/areas/index.ts";
import { FIRST, isGround } from "../world/district.ts";
import { KINDS, setUp } from "./watcher.ts";

await semtiGetir("kadikoy");
const K = semtOf("kadikoy")!.kose!;
function until(w: World, m: number): void {
  while (minuteOf(w) < m && !w.over) {
    Object.assign(w.player, { hunger: 10, energy: 90, thirst: 0 });
    if (w.player.career.at) momentAct(w, momentView(w)!.ways[0].id);
    if (w.fight && !w.fight.done) w.fight = null;
    stepMany(w, TPM);
  }
}
const next = (w: World, tod: number): number => minuteOf(w) + ((tod - todOf(minuteOf(w)) + DAY) % DAY || DAY);
const go = (w: World): void => void Object.assign(w.player, { x: K.at[0], y: K.at[1] + 0.8, seat: null, held: null, sleepUntil: 0, energy: 90 });
function evening(seed = 5): World {
  const w = createWorld(seed);
  until(w, hm(12));
  w.player.money = 5000;
  gec(w, "kadikoy");
  until(w, next(w, hm(20)));
  go(w);
  return w;
}
/** The fight, fought out: with one breath left in the other. */
function win(w: World): void {
  w.player.rpg.attr.beden = 10;
  for (let i = 0; i < 40 && !w.fight!.done; i++) {
    w.fight!.hp = 1;
    w.player.stats.saglik = 90;
    fightAct(w, "vur");
  }
  assert.equal(w.fight!.done, "yendi");
}
const act = (w: World, id: string): string => serviceAct(w, "yerkose", id, 0);
const off = (w: World, id: string): string | undefined => serviceView(w, "yerkose").groups!.flatMap((g) => g.actions).find((a) => a.id === id)?.off;

test("two stand there of an evening and nobody by day; Daramcık has corners of its own", () => {
  const w = evening();
  assert.ok(isGround(Math.floor(K.at[0]), Math.floor(K.at[1])));
  assert.equal(yerStanders(w).length, 2);
  assert.equal(findTarget(w)?.id, "yerkose");
  assert.equal(kimin(w), "onlar");
  until(w, next(w, hm(12)));
  assert.equal(yerStanders(w).length, 0);
  assert.equal(act(w, "selam"), "Köşede kimse yok.");
  gec(w, FIRST);
  assert.equal(serviceView(w, "yerkose").groups!.length, 0);
});

test("one becomes known there: by saying good evening, by tea, by standing at the door", () => {
  const w = evening(6);
  assert.match(off(w, "nobet")!, /tanısınlar/);
  assert.ok(K.soz.selam.includes(act(w, "selam")));
  assert.match(act(w, "selam"), /ikincisi/);
  assert.equal(act(w, "cay"), K.soz.cay);
  for (let i = 0; i < 9; i++) {
    until(w, next(w, hm(20)));
    go(w);
    act(w, "selam");
    if (!off(w, "cay")) act(w, "cay");
  }
  assert.ok(w.player.kose!.kadikoy.rel >= 30);
  assert.ok(kollanir(w), "and is not stopped in its dark");
  const had = w.player.money;
  assert.equal(act(w, "nobet"), K.soz.nobet);
  assert.ok(w.player.money > had && w.player.sleepUntil > minuteOf(w));
  assert.deepEqual(decodeSave(encodeSave(w)).player.kose, w.player.kose);
});

test("the corner is fought for, pays by the week, and is lost by whoever is not there", () => {
  const w = evening(7);
  assert.match(off(w, "iste")!, /racon/);
  w.player.law.racon = 40;
  act(w, "iste");
  assert.equal(w.fight?.why, "yer");
  win(w);
  assert.equal(kimin(w), "sen");
  assert.ok(w.fight!.log.includes(K.soz.yendi));
  w.fight = null;
  assert.equal(yerStanders(w).length, 0, "nobody stands at one's own unless they are paid to");
  assert.match(act(w, "adam"), /İki kişi/);
  assert.equal(yerStanders(w).length, 2);
  while (dowOf(minuteOf(w)) !== 4 || minuteOf(w) < 8 * DAY) until(w, next(w, hm(20)));
  go(w);
  const kasa = w.player.crew.kasa;
  assert.match(act(w, "zarf"), /Zarflar toplandı/);
  assert.equal(Math.round(w.player.crew.kasa - kasa), haftalik(w) - 190);
  assert.match(act(w, "zarf"), /günü değil/);
  // they come: there, and it stays; not there, and it is gone
  const q = w.player.kose!.kadikoy;
  q.gelen = minuteOf(w);
  act(w, "karsila");
  win(w);
  w.fight = null;
  assert.equal(kimin(w), "sen");
  act(w, "adam");
  q.gelen = minuteOf(w);
  until(w, next(w, hm(2, 1)));
  assert.equal(kimin(w), "onlar");
  assert.ok(w.player.phone.msgs.some((x) => x.text.includes(K.soz.aldi)));
});

test("sooner or later they do come, with a day's warning, wherever one is", () => {
  const w = evening(8);
  w.player.kose = { kadikoy: { sen: 1, rel: 0, selam: -9, cay: -9, nobet: -9, kavga: -99, zarf: 0 } };
  gec(w, FIRST);
  let m = Math.ceil(minuteOf(w) / DAY) * DAY + hm(12);
  for (let i = 0; i < 90 && w.player.kose.kadikoy.gelen === undefined; i++, m += DAY) yerkoseMinute(w, m);
  const at = w.player.kose.kadikoy.gelen!;
  assert.ok(at > m - DAY + DAY / 2, "not the same evening");
  assert.equal(todOf(at), hm(20));
  assert.ok(w.player.phone.msgs.some((x) => /orada ol/.test(x.text)));
});

test("a crew at home goes on while one is somewhere else: its shops, its week, whoever asks a favour", () => {
  for (const kind of ["golgeli", "isli", "adli"] as const) {
    const { w } = setUp(KINDS.indexOf(kind));
    w.player.law.racon = 60;
    Object.assign(w.turf.carsi, { who: "sen", grip: 70 });
    w.player.crew.hands = Object.keys(ABLE).slice(0, 2).map((id, i) => ({ id, job: i ? "topla" : "nobet", turf: "carsi", sadik: 70, ucret: 120, since: 0, out: 0, why: "" }) as World["player"]["crew"]["hands"][number]);
    const shops = keepers(w, "carsi").map((n) => n.id),
      week = income(w, "carsi");
    assert.ok(shops.length > 3);
    gec(w, "kadikoy");
    assert.deepEqual(keepers(w, "carsi").map((n) => n.id), shops);
    assert.equal(income(w, "carsi"), week);
    const from = minuteOf(w);
    until(w, from + 9 * DAY);
    assert.ok(minuteOf(w) >= from + 9 * DAY || w.over);
  }
});
