import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { gunNo } from "../core/genelge.ts";
import { DAY, START_MIN, TPM, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { gec, seferler } from "../sim/gecis.ts";
import { nextCall, workDo, workStop } from "../sim/work/career.ts";
import { enrol, nextClass, okulYolu, schoolCall, schoolDoor } from "../sim/work/school.ts";
import { yerles } from "../sim/yer.ts";
import { schoolPage } from "../ui/work/school.ts";
import { postsPage } from "../ui/work/work.ts";
import { kapilarOf, semtiGetir } from "../world/areas/index.ts";
import { FIRST, SPOTS, homeOfTier, homeSpots } from "../world/district.ts";
import { SGH, schoolOf } from "../world/work/schools.ts";

for (const id of ["cankaya", "kadikoy", "ulus", "adalar", "mokotow", "srodmiescie"]) await semtiGetir(id);
const show = (id: string, label: string): string => `[${id}]${label}`;
const page = (w: World): string => schoolPage(w, () => "", show, (rows) => rows.flat().join(" "));
const at = (w: World, m: number): void => { w.tick = (m - START_MIN) * TPM; };
const student = (id = "aof"): World => {
  const w = createWorld(22, "Meral", undefined, true, { origin: "gurbetci", sex: "k" });
  assert.match(enrol(w, id), /kaydın yapıldı/);
  return w;
};

test("the open university exam is at Daramcık pier, not the same coordinates in Çankaya", () => {
  const w = student(), a = w.player.school.at!, s = schoolOf(a.id);
  at(w, a.exam - 10);
  gec(w, "cankaya");
  const bus = kapilarOf("cankaya").find((q) => q.tur === "otogar")!;
  assert.ok(seferler(w, bus).some((q) => q.to === FIRST));
  assert.ok(page(w).includes(`[yol:${bus.x}:${bus.y}]`));
  assert.ok(page(w).includes(bus.ad));
  assert.match(page(w), /Daramcık/);
  assert.doesNotMatch(page(w), /yol:25\.5:28\.5|-999/);
  assert.equal(okulYolu(s), null);
  assert.equal(schoolCall(w), null);
  assert.equal(workStop(w), null);
  assert.equal(nextCall(w), null);
  gec(w, FIRST);
  assert.deepEqual(nextCall(w), { m: a.exam, x: s.x, y: s.y });
  assert.match(workStop(w)!.label, /Vapura bin, sınava git/);
  assert.ok(page(w).includes(`[yol:${s.x}:${s.y}]`));
});

test("a same-city class starts at its real connection, not the old bookshop coordinates", () => {
  const w = student("meslek");
  gec(w, "kadikoy");
  const k = kapilarOf("kadikoy").find((q) => q.tur === "durak")!, m = nextClass(w);
  at(w, m - 5);
  assert.ok(seferler(w, k).some((s) => s.to === FIRST));
  assert.deepEqual(nextCall(w), { x: k.x, y: k.y, m });
  assert.equal(workStop(w)?.label, "Otobüse bin, derse git");
  assert.ok(page(w).includes(`[yol:${k.x}:${k.y}]`));
  Object.assign(w.player, { x: k.x, y: k.y });
  workDo(w);
  assert.equal(w.player.held, "ders");
});

test("the school phone shows the transfer where there is no direct service", () => {
  const w = student();
  at(w, w.player.school.at!.exam - 15);
  for (const [id, change] of [["ulus", "Çankaya"], ["adalar", "Kadıköy"]]) {
    gec(w, id);
    const label = page(w);
    assert.ok(label.includes(change), id);
    const stop = kapilarOf(id).find((k) => label.includes(`[yol:${k.x}:${k.y}]`));
    assert.ok(stop && seferler(w, stop).some((s) => s.to === (id === "ulus" ? "cankaya" : "kadikoy")), id);
    assert.ok(label.includes(stop.ad));
    assert.equal(schoolCall(w), null);
  }
});

test("a remote exam takes place at the actual home, even if the school is in another city", () => {
  const w = student(), p = w.player, a = p.school.at!;
  a.exam = gunNo("2020-04-21") * DAY + hm(10);
  at(w, a.exam - 5);
  gec(w, "cankaya");
  assert.equal(schoolCall(w), null);
  assert.equal(nextCall(w), null);
  assert.doesNotMatch(page(w), /yol:-/);
  p.home.semt = "cankaya";
  assert.ok(yerles(w));
  const s = SPOTS[homeSpots(homeOfTier(p.home.tier)).seat];
  assert.deepEqual(nextCall(w), { m: a.exam, x: s.x, y: s.y });
  assert.ok(page(w).includes(`[yol:${s.x}:${s.y}]`));
  assert.match(workStop(w)!.label, /Ekranı aç/);
  Object.assign(p, { x: s.x, y: s.y });
  workDo(w);
  assert.equal(p.career.at?.k, "sinav");
});

test("SGH stays at Mokotów and does not create a negative position abroad", () => {
  const w = student(), a = w.player.school.at!;
  a.id = SGH.id;
  assert.equal(okulYolu(SGH), null);
  assert.equal(schoolDoor(w, SGH, a.exam), null);
  assert.equal(nextCall(w), null);
  assert.match(page(w), /Varşova/);
  assert.doesNotMatch(page(w), /-999/);
  gec(w, "mokotow");
  const k = okulYolu(SGH)!;
  assert.ok(k.x > 0 && k.y > 0 && k.dk === 0);
  assert.ok(page(w).includes(`[yol:${k.x}:${k.y}]`));
  gec(w, "srodmiescie");
  assert.ok(okulYolu(SGH)!.dk > 0);
});

test("an interview and military departure cannot take over an unrelated street", () => {
  const w = createWorld(25, "Can"), p = w.player, m = minuteOf(w) + 20;
  p.career.seek = { post: "firin", m, ref: "" };
  gec(w, "cankaya");
  assert.doesNotMatch(postsPage(w, show), /yol:-/);
  assert.match(postsPage(w, show), /Daramcık/);
  assert.equal(nextCall(w), null);
  p.career.seek = null;
  Object.assign(p.service, { st: "sevk", due: m });
  assert.equal(nextCall(w), null);
  assert.equal(workStop(w), null);
  assert.match(page(w), /Daramcık/);
  gec(w, FIRST);
  assert.deepEqual(nextCall(w), { x: 25.5, y: 28.5, m });
  assert.equal(workStop(w)?.label, "Askere git");
});
