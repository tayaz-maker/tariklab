// The places a quarter lives by (world/areas/mekan.ts, sim/play/mekan.ts): there for whoever stands at the door at the hour, paid for in lira and hours,
// known by whoever was in there; in a pavyon a table, a bill that grows, five ways of getting up, and a book with names in it.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, hm, minuteOf, todOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { MUDAVIM_GECE, etki, icerdekiler, kacGece, kapali, mekanBench, mudavim } from "../sim/play/mekan.ts";
import { findTarget } from "../sim/reach.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { STAT_KEYS } from "../sim/stats.ts";
import { momentAct, momentView } from "../sim/work/career.ts";
import { SEMTLER, mekanBul, semtOf, semtiGetir } from "../world/areas/index.ts";
import { KAPIDA, KISA, SIMGE } from "../world/areas/kapida.ts";
import { ICKILI, TURLER, UYGUN, type Mekan, type Tur, uygunMu } from "../world/areas/mekan.ts";
import { ILCELER } from "../world/turkiye.ts";

const YERLER = SEMTLER.filter((s) => s.getir);
for (const s of YERLER) await semtiGetir(s.id);
const hepsi = YERLER.flatMap((s) => (semtOf(s.id)!.mekanlar ?? []).map((q): [string, Mekan] => [s.id, q]));
const well = (w: World): void => void Object.assign(w.player, { hunger: 10, energy: 90, thirst: 0, held: null, sleepUntil: 0, seat: null });
function until(w: World, m: number): void {
  while (minuteOf(w) < m && !w.over) {
    well(w);
    if (w.player.career.at) momentAct(w, momentView(w)!.ways[0].id);
    stepMany(w, TPM);
  }
}
const next = (w: World, tod: number): number => minuteOf(w) + ((tod - todOf(minuteOf(w)) + DAY) % DAY || DAY);
const before = (w: World, q: Mekan): void => void Object.assign(w.player, { x: q.x, y: q.y, seat: null, held: null, sleepUntil: 0, energy: 90, hunger: 40 });
function there(yer: string, seed = 5): World {
  const w = createWorld(seed);
  until(w, hm(12));
  w.player.done[`semt:${yer}`] = 1;
  w.player.money = 3000;
  gec(w, yer);
  return w;
}
/** The first minute from now on at which it is open, somebody standing at its door. */
function opened(w: World, q: Mekan, tod = q.saat[0] + 5): void {
  for (let i = 0; i < 12; i++) {
    until(w, next(w, tod));
    before(w, q);
    if (!kapali(w, q)) return;
  }
  assert.fail(`${q.id}: on iki gün boyunca açılmadı`);
}
const press = (w: World, q: Mekan, id: string): string => {
  before(w, q);
  return serviceAct(w, `mekan:${q.id}`, id, 0);
};
const actions = (w: World, q: Mekan) => serviceView(w, `mekan:${q.id}`).groups.flatMap((g) => g.actions);

test("every kind of place has a verb at its door, a sign and a name; every district knows what belongs there", () => {
  for (const t of Object.keys(TURLER) as Tur[]) assert.ok(KAPIDA[t] && SIMGE[t] && KISA[t], t);
  for (const i of ILCELER) {
    const u = UYGUN[i.id];
    assert.ok(u, `${i.id}: UYGUN'da yok`);
    assert.ok(u.olur.length >= 5, i.id);
    for (const t of u.olur) assert.equal(uygunMu(i.id, t), "", `${i.id} ${t}`);
    for (const t of u.olmaz) assert.notEqual(uygunMu(i.id, t), "", `${i.id} ${t}`);
    if (!u.icki) for (const t of ICKILI) assert.notEqual(uygunMu(i.id, t), "", `${i.id} ${t}`);
    // the owner's word: Ankara has its pavyons, in two places; nowhere else is there one
    assert.equal(uygunMu(i.id, "pavyon") === "", i.id === "cankaya" || i.id === "altindag", i.id);
  }
  for (const id of ["fatih", "eyupsultan", "uskudar", "umraniye", "kecioren", "sincan"]) assert.equal(UYGUN[id].icki, false, id);
  for (const [yer, q] of hepsi) assert.equal(uygunMu(SEMTLER.find((s) => s.id === yer)!.ilce, q.tur, yer), "", q.id);
  // the underworld sits in two places of İstanbul and in one of Warsaw, and in Karagümrük there is nothing else
  for (const i of ILCELER) assert.equal(uygunMu(i.id, "racon") === "", i.id === "gaziosmanpasa" || i.id === "pragapolnoc", i.id);
  assert.equal(uygunMu("fatih", "racon", "karagumruk"), "");
  assert.notEqual(uygunMu("fatih", "hamam", "karagumruk"), "");
});

test("each of them is found at its door, is shut outside its hours, and everything on its page can be done", () => {
  assert.ok(hepsi.length >= 6);
  for (const [yer, q] of hepsi) {
    const w = there(yer);
    for (const n of semtOf(yer)!.kisiler) w.player.met[n.id] = { n: 3, day: 0, facts: 0, small: -1, news: -1 };
    opened(w, q);
    const t = findTarget(w);
    assert.equal(t?.id, `mekan:${q.id}`, `${q.id}: kapısında ${t?.id} çıktı`);
    assert.equal(mekanBul(t!.id), q);
    const v = serviceView(w, t!.id);
    assert.equal(v.closed, undefined, q.id);
    assert.ok(v.groups.length && v.sub.length > 10, q.id);
    if (q.giris) {
      assert.deepEqual(actions(w, q).map((a) => a.id), ["gir"]);
      const had = w.player.money;
      assert.ok(press(w, q, "gir").length > 10);
      assert.ok(w.player.money <= had - q.giris * 0.9 + 0.01, q.id);
    }
    if (q.tur === "pavyon") press(w, q, "masa");
    for (const e of q.isler) {
      // at an hour at which it can be done
      if (e.saat && !(todOf(minuteOf(w)) >= e.saat[0] && todOf(minuteOf(w)) < e.saat[1])) {
        opened(w, q, e.saat[0] + 5);
        if (q.giris) press(w, q, "gir");
      }
      if (e.biri) Object.assign(w.npcs.find((n) => n.id === e.biri)!, { hidden: null, act: { type: "bench", until: minuteOf(w) + 60 } });
      before(w, q);
      const a = actions(w, q).find((x) => x.id === `is:${e.id}`)!;
      if (a.off) {
        assert.match(a.off, /kışın|ısınınca|yağmur/, `${q.id} ${e.id}: ${a.off}`);
        continue;
      }
      const m = minuteOf(w), para = w.player.money, said = press(w, q, `is:${e.id}`);
      assert.ok(said.length > 15 && !/undefined|\{|\}/.test(said), `${q.id} ${e.id}: ${said}`);
      // (what is bought to be sold on at the door can bring more than it cost)
      if (e.tl && q.tur !== "pavyon" && !/(^| )p\d/.test(e.etki)) assert.ok(w.player.money < para, `${q.id} ${e.id}: bedava oldu`);
      assert.equal(w.player.sleepUntil, m + e.dk);
      if ((e.kere ?? 1) === 1) assert.ok(actions(w, q).find((x) => x.id === `is:${e.id}`)!.off, `${q.id} ${e.id}: bir daha yapılabiliyor`);
    }
    for (const k of STAT_KEYS) assert.ok(Number.isFinite(w.player.stats[k]) && w.player.stats[k] >= 0 && w.player.stats[k] <= 100, `${q.id} ${k}`);
    if (q.saat[1] - q.saat[0] !== DAY) {
      until(w, next(w, (q.saat[1] + 20) % DAY));
      before(w, q);
      const s = serviceView(w, `mekan:${q.id}`);
      assert.ok(s.closed && !s.groups.length, `${q.id}: kapanınca da açık`);
      assert.match(press(w, q, `is:${q.isler[0].id}`), /apalı|Rüzgâr|Yağmur/);
    }
  }
});

const PAVYON = hepsi.find(([, q]) => q.tur === "pavyon")!;
function masada(seed = 5): World {
  const w = there(PAVYON[0], seed);
  opened(w, PAVYON[1]);
  press(w, PAVYON[1], "masa");
  return w;
}
const kalan = (w: World): number => w.player.done[`mkb:${PAVYON[1].id}`] ?? 0;
test("a table in a pavyon: the bill grows, nobody says so, and it is dearer than what was on it", () => {
  const w = masada(), q = PAVYON[1];
  const first = w.player.masa!.tl;
  for (const id of ["sise", "istek", "konuk", "is:meyve"]) assert.ok(press(w, q, id).length > 20, id);
  assert.ok(w.player.masa!.tl > first + 150);
  assert.ok(serviceView(w, `mekan:${q.id}`).groups[0].lines!.some(([, v]) => v === "sormadın"));
  assert.match(press(w, q, "sor"), /₺/);
  const tl = w.player.masa!.tl, had = w.player.money;
  press(w, q, "hesap");
  assert.ok(w.player.masa!.ode! >= tl);
  assert.deepEqual(actions(w, q).map((a) => a.id), ["ode", "itiraz", "tanidik", "yaz", "kac"]);
  const sum = w.player.masa!.ode!;
  assert.ok(press(w, q, "ode").length > 20);
  assert.ok(Math.abs(w.player.money - (had - sum)) < 0.01);
  assert.equal(w.player.masa, undefined);
  // the same night there is no second table
  assert.ok(actions(w, q).every((a) => a.off));
});
test("whoever cannot pay is written down, is waited for, and pays more later", () => {
  const w = masada(), q = PAVYON[1];
  press(w, q, "sise");
  press(w, q, "hesap");
  const sum = w.player.masa!.ode!;
  press(w, q, "yaz");
  assert.equal(kalan(w), sum);
  const m = minuteOf(w), itibar = w.player.stats.itibar;
  until(w, m + 4 * DAY);
  assert.ok(kalan(w) > sum && w.player.stats.itibar < itibar);
  opened(w, q);
  assert.deepEqual(actions(w, q).map((a) => a.id), ["borc"]);
  press(w, q, "borc");
  assert.equal(kalan(w), 0);
  assert.ok(actions(w, q).some((a) => a.id === "masa" && !a.off));
});
test("walking away from an open table, or sitting till the lamps go on, ends in the book as well", () => {
  for (const gone of [true, false]) {
    const w = masada(gone ? 5 : 6), q = PAVYON[1];
    press(w, q, "sise");
    well(w);
    if (gone) {
      Object.assign(w.player, { x: q.x + 12, y: 22, held: null, sleepUntil: 0 });
      stepMany(w, TPM * 2);
    } else until(w, next(w, q.saat[1] + 2));
    assert.equal(w.player.masa, undefined);
    assert.ok(kalan(w) > 100);
  }
});
test("a table, a debt and an evening are still there after a save", () => {
  const w = masada(), q = PAVYON[1];
  press(w, q, "sise");
  const a = decodeSave(encodeSave(w)) as World;
  assert.deepEqual(a.player.masa, w.player.masa);
  assert.equal(kacGece(a, q), 1);
});
test("the same night with the same seed is the same night", () => {
  const night = (): string => {
    const w = masada(9), q = PAVYON[1], l = ["sise", "istek", "konuk", "danszar", "hesap", "itiraz", "ode"].map((id) => press(w, q, id));
    return JSON.stringify([l, w.player.money, w.player.stats, w.rng, w.rng2]);
  };
  assert.equal(night(), night());
});
test("whoever comes again and again is known there and pays a little less", () => {
  const [yer, q] = hepsi.find(([, x]) => x.tur === "lezzet")!, w = there(yer), is = q.isler.find((e) => e.tl && !e.zar && !e.biri)!;
  let first = 0, last = 0;
  for (let i = 0; i < MUDAVIM_GECE + 1; i++) {
    opened(w, q);
    const had = w.player.money;
    press(w, q, `is:${is.id}`);
    last = had - w.player.money;
    if (!i) first = last;
  }
  assert.ok(mudavim(w, q) && last < first && last > 0);
});
test("people of the quarter are in there, and one gets to know them; nobody under age", () => {
  const w = there(PAVYON[0], 8), had = Object.keys(w.player.met).length;
  let seen = 0;
  for (let i = 0; i < 12; i++) {
    const q = hepsi.find(([y, x]) => y === PAVYON[0] && x.tur === "bar")![1];
    opened(w, q);
    const l = icerdekiler(w, q);
    seen += l.length;
    assert.ok(l.every((n) => n.age >= 18));
    press(w, q, "su");
  }
  assert.ok(seen > 3 && Object.keys(w.player.met).length > had);
});
test("the hand games open where they belong, and the letters do what they say", () => {
  const w = masada(), q = PAVYON[1];
  assert.equal(mekanBench(w, `mekan:${q.id}`, "dans")?.oyun, "dans");
  assert.equal(mekanBench(w, "kahve", "dans"), null);
  assert.ok(press(w, q, "dans:0.90").length > 20);
  const p = w.player;
  Object.assign(p, { hunger: 60, energy: 50 });
  p.stats.moral = 50;
  etki(w, "t20 e-10 m4");
  assert.ok(p.hunger === 40 && p.energy === 40 && p.stats.moral > 50);
});
test("somebody whose days are planned goes there by themselves, pays, and never opens a table in a pavyon", () => {
  for (const yer of ["kadikoy", "cankaya"]) {
    const w = there(yer, 12), p = w.player;
    Object.assign(p.home, { semt: yer });
    p.money = 1500;
    p.routine.on = true;
    p.routine.free = "sahil";
    const m = minuteOf(w);
    while (minuteOf(w) < m + 5 * DAY && !w.over) {
      if (p.career.at) momentAct(w, momentView(w)!.ways[0].id);
      if (w.convo) w.convo = null;
      stepMany(w, TPM);
    }
    assert.ok((p.done.mekan ?? 0) >= 2, `${yer}: beş günde ${p.done.mekan ?? 0} kez`);
    assert.equal(p.masa, undefined);
    assert.ok(p.money > 0);
  }
});
