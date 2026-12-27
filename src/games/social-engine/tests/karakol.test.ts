// A station belongs to one street. A court file goes with its owner.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { DAY, TPM, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { bust, hold } from "../sim/body/vice.ts";
import { createWorld } from "../sim/create.ts";
import { pullOver, pursue } from "../sim/crime/chase.ts";
import { arrest } from "../sim/crime/crime.ts";
import { stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { belgeler } from "../sim/money/evatandas.ts";
import { findPath } from "../sim/path.ts";
import { findTarget } from "../sim/reach.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { TOW, fits, makeWheels, onRails } from "../sim/street/wheels.ts";
import { SEMTLER, ekle, semtiGetir } from "../world/areas/index.ts";
import { FIRST, HERE, SERVICES, buildingById, isHere, isOpen } from "../world/district.ts";
import { semt as ornek } from "./fixtures/ornek-semt.ts";
import { semtHatalari } from "./semt-kurallari.ts";

await semtiGetir("kadikoy");
SEMTLER.push({ id: "ornek", ad: "Örnek", ilce: "uskudar", getir: async () => ({ semt: ornek }) });
ekle("ornek", ornek);

function there(place = "kadikoy"): World {
  const w = createWorld(15);
  stepMany(w, TPM);
  if (place !== FIRST) gec(w, place);
  return w;
}
const press = (w: World, id: string): string => serviceAct(w, "karakol", id, 0);
const reclaimable = (w: World): boolean => serviceView(w, "karakol").groups.some((g) => g.actions.some((a) => a.id === "cekilen"));
function door() {
  const doors = SERVICES.filter((s) => s.id === "karakol" && isHere(s));
  assert.equal(doors.length, 1);
  return doors[0];
}
function outside(w: World): void {
  assert.equal(w.place, "kadikoy");
  assert.equal(HERE.id, "kadikoy");
  const s = door(), p = w.player;
  assert.deepEqual([p.held, p.sleepUntil, p.x, p.y], [null, 0, s.x, s.y]);
  assert.equal(findTarget(w)?.id, "karakol");
}
/** Move only the calendar over a long sentence, then take the last minute through the whole engine. */
function lastMinute(w: World): void {
  const left = w.player.sleepUntil - minuteOf(w);
  assert.ok(left >= 1);
  w.tick += (left - 1) * TPM;
  stepMany(w, TPM);
}

test("the sign, the desk and the telephone point to the same open doorway, with a way in and out", () => {
  const w = there(), s = door(), b = buildingById("kad.karakol");
  assert.equal(HERE.look?.houses[b.id].sign?.[0], "POLİS");
  assert.equal(serviceView(w, "karakol").title, b.name);
  assert.deepEqual([s.x, s.y], [(b.x0 + b.x1) / 2, b.y1 + 0.5]);
  assert.ok(isOpen(Math.floor(s.x), Math.floor(s.y)));
  assert.ok(!isOpen(Math.floor(s.x), b.y1 - 1));
  assert.ok(findPath(w.player.x, w.player.y, s.x, s.y).length);
  assert.ok(findPath(s.x, s.y, w.player.x, w.player.y).length);
  assert.equal(belgeler(w).find((q) => q.id === "sicil")?.git, `yol:${s.x}:${s.y}`);
  Object.assign(w.player, { x: s.x, y: s.y });
  outside(w);
});

test("surrender is local, the hearing and the certificate travel with you", () => {
  const w = there(), p = w.player, l = p.law, s = door();
  Object.assign(p, { x: s.x, y: s.y, money: 1000 });
  l.heat = 19;
  assert.match(press(w, "teslim"), /gerektiren/);
  l.heat = 20;
  l.sabika = 1;
  l.charges.push({ k: "darp", m: minuteOf(w), proof: 0.6 });
  assert.match(press(w, "teslim"), /Kadıköy/);
  assert.deepEqual([p.held, p.sleepUntil, l.heat, l.surrendered, l.arrests], ["nezaret", minuteOf(w) + DAY, 0, true, 1]);
  const back = decodeSave(encodeSave(w));
  stepMany(back, DAY * TPM);
  outside(back);
  assert.equal(back.player.done.freedAt, minuteOf(back));
  assert.match(back.toast!.text, /Serbest/);
  gec(back, FIRST);
  assert.equal(back.player.law.trial, l.trial);
  assert.deepEqual(back.player.law.charges, l.charges);
  assert.match(press(back, "belge"), /VARDIR/);
  assert.equal(serviceView(back, "karakol").title, "Daramcık Polis Merkezi");
});

test("an arrest far from the station ends at its door, including a save made in the cell", () => {
  const w = there(), p = w.player;
  Object.assign(p, { x: 106.5, y: 22.5 });
  const witness = w.npcs.find((n) => n.id === "kad.selcuk")!;
  Object.assign(witness, { hidden: null, x: p.x + 1, y: p.y });
  arrest(w, "Yakalandın.");
  assert.equal(p.held, "nezaret");
  assert.match(w.feed.at(-1)!.text, /Kadıköy/);
  const rumour = w.talk.list.find((r) => r.k === "gozalti")!;
  assert.ok(witness.knows?.includes(rumour.id));
  assert.ok(!w.npcs.find((n) => n.id === "kenan")!.knows?.includes(rumour.id));
  const back = decodeSave(encodeSave(w));
  lastMinute(back);
  outside(back);
  assert.equal(back.player.law.trial, p.law.trial);
  assert.ok(back.areas?.[FIRST]);
  assert.equal(back.areas?.kadikoy, undefined);
});

test("a raid without a new court date also releases you locally, far from the Daramcık door", () => {
  const w = there(), p = w.player;
  p.inv.tabanca = 1;
  bust(w, "içeriyi");
  assert.equal(p.held, "nezaret");
  assert.equal(p.law.trial, 0);
  assert.equal(p.inv.tabanca, undefined);
  lastMinute(w);
  outside(w);
});

test("stopping during a pursuit while wanted starts a local night in the cell", () => {
  const w = there(), p = w.player;
  Object.assign(p, { x: 65, y: 21.5 });
  p.law.heat = 60;
  assert.ok(pursue(w, "gaz"));
  assert.match(pullOver(w), /Kadıköy/);
  assert.deepEqual([w.chase, p.held, p.law.arrests], [null, "nezaret", 1]);
  lastMinute(w);
  outside(w);
});

test("lives from versions 9, 10 and 11 can travel, serve time and continue after another save", () => {
  for (const v of [9, 10, 11]) {
    const w = decodeSave(readFileSync(new URL(`./fixtures/life-v${v}.json`, import.meta.url), "utf8").trim());
    gec(w, "kadikoy");
    const sabika = w.player.law.sabika;
    hold(w, "nezaret", 2);
    const back = decodeSave(encodeSave(w));
    stepMany(back, 2 * TPM);
    outside(back);
    assert.equal(back.player.law.sabika, sabika);
  }
});

test("remand, acquittal and release after a sentence all stay in the quarter", () => {
  for (const proof of [0, 1]) {
    const w = there(), p = w.player;
    if (proof) p.home.semt = "kadikoy"; // a resident and a visitor leave through the same door
    p.stats.nufuz = 0;
    p.law.charges.push({ k: "soygun", m: minuteOf(w), proof });
    arrest(w, "Yakalandın.");
    assert.equal(p.held, "tutuklu");
    assert.equal(p.sleepUntil, p.law.trial);
    const back = decodeSave(encodeSave(w));
    lastMinute(back);
    assert.equal(back.player.law.trial, 0);
    assert.equal(back.player.law.sabika, proof);
    if (!proof) outside(back);
    else {
      assert.equal(back.player.held, "cezaevi");
      assert.equal(back.place, "kadikoy");
      const after = decodeSave(encodeSave(back));
      lastMinute(after);
      outside(after);
      assert.equal(after.player.home.semt, "kadikoy");
      assert.equal(after.player.done.kogus, 1);
    }
  }
});

test("a pound never gives out a vehicle left in another quarter, in either direction", () => {
  const w = there(FIRST), p = w.player;
  p.money = 2000;
  p.cars.push(makeWheels(w, "araba", 23, 11, "own", { towed: true }));
  gec(w, "kadikoy");
  assert.ok(!reclaimable(w));
  assert.match(press(w, "cekilen"), /yok/);
  assert.equal(p.money, 2000);
  p.cars.push(makeWheels(w, "panelvan", 82, 11, "own", { towed: true }));
  gec(w, FIRST);
  assert.match(press(w, "cekilen"), /teslim/);
  assert.ok(!reclaimable(w));
  assert.equal(p.money, 2000 - TOW);
  const back = decodeSave(encodeSave(w));
  gec(back, "kadikoy");
  const c = back.player.cars[1], s = door();
  assert.ok(reclaimable(back));
  assert.match(press(back, "cekilen"), /teslim/);
  assert.equal(back.player.money, 2000 - 2 * TOW);
  assert.ok(!c.towed && fits(c.k, c.x, c.y) && !onRails(c.k, c.y));
  assert.ok(Math.hypot(c.x - s.x, c.y - s.y) < 5);
  assert.ok(!reclaimable(back));
});

test("the old pound serves a place without a station and does not leave a second parking spot there", () => {
  const w = there("ornek"), p = w.player;
  p.money = 1000;
  p.cars.push(makeWheels(w, "motor", 12, 11, "own", { towed: true }));
  gec(w, FIRST);
  assert.ok(reclaimable(w));
  assert.match(press(w, "cekilen"), /teslim/);
  assert.equal(p.money, 1000 - TOW);
  gec(w, "ornek");
  assert.ok(!isHere(p.cars[0]));
  gec(w, FIRST);
  assert.ok(isHere(p.cars[0]));
});

test("two vehicles collected at the same counter can both be reached without standing on the rails", () => {
  const w = there(), p = w.player;
  for (const k of ["araba", "motor"]) p.cars.push(makeWheels(w, k, 24.5, 11, "own", { towed: true }));
  p.money = TOW - 1;
  p.fin.bank = 0;
  assert.match(press(w, "cekilen"), /ücreti/);
  assert.equal(p.money, TOW - 1);
  assert.ok(p.cars.every((c) => c.towed));
  p.money = 2 * TOW;
  for (const c of p.cars) {
    assert.match(press(w, "cekilen"), /teslim/);
    assert.ok(!c.towed && fits(c.k, c.x, c.y) && !onRails(c.k, c.y));
  }
  const [a, b] = p.cars;
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 1.5);
  assert.equal(p.money, 0);
});

test("a missing station uses Daramcık even for a short jump, and the hospital and old doors stay as they were", () => {
  for (const [place, held, x, y] of [[FIRST, "nezaret", 55.5, 20.6], [FIRST, "cezaevi", 24.5, 19.6], ["kadikoy", "hastane", 24.5, 19.6], ["ornek", "nezaret", 55.5, 20.6]] as const) {
    const w = there(place);
    if (place === "ornek") Object.assign(w.player, { x: 55.5, y: 20.5 });
    hold(w, held, 1);
    stepMany(w, TPM);
    assert.equal(w.place, undefined);
    assert.equal(HERE.id, FIRST);
    assert.deepEqual([w.player.x, w.player.y], [x, y]);
  }
});

test("another quarter gets its own station from the plan alone, with checks for a misplaced door and a missing sign", () => {
  const s = structuredClone(ornek), b = { id: "orn.karakol", name: "Örnek Polis Merkezi", x0: 90, x1: 95, y0: 3, y1: 9, floors: 2 };
  s.plan.buildings.push(b);
  s.plan.look.houses[b.id] = { wall: "#c6d9fa", trim: "#f4fcff", roof: "flat", top: "#335b9e" };
  const desk = { id: "karakol", label: "Karakola gir", x: 95.5, y: 9.5 };
  s.plan.services.push(desk);
  const bad = semtHatalari("ornek", "uskudar", s);
  assert.ok(bad.some((q) => q.includes("kapısında")));
  assert.ok(bad.some((q) => q.includes("tabelası")));
  desk.x = 92.5;
  s.plan.look.houses[b.id].sign = ["POLİS", "#1848c0", "#ffffff"];
  assert.deepEqual(semtHatalari("ornek", "uskudar", s), []);
  const w = there("ornek");
  hold(w, "nezaret", 1);
  stepMany(w, TPM);
  assert.deepEqual([w.place, w.player.x, w.player.y], ["ornek", desk.x, desk.y]);
  assert.equal(serviceView(w, "karakol").title, b.name);
});
