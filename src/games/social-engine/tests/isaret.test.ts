import test from "node:test";
import assert from "node:assert/strict";
import { hm, minuteOf, START_MIN, TPM } from "../core/time.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { gec, kapiAct, kapiView, seferler, tramKapilari, yoldaMinute } from "../sim/gecis.ts";
import { cikis, noktalar, tarifler, ucakKapisi, uzaklik } from "../sim/street/isaret.ts";
import { burasi } from "../sim/yer.ts";
import { SEMTLER, kapilarOf, kayitOf, semtiGetir } from "../world/areas/index.ts";
import { BUILDINGS, FIRST, isOpen } from "../world/district.ts";
import { YER_TURU, neresi } from "../world/street/neresi.ts";
import { serviceView } from "../sim/services.ts";
import { ISARET, SEKIL } from "../world/street/isaret.ts";
import { ILLER, ilceOf } from "../world/turkiye.ts";
import { yurtdisi } from "../world/ulke.ts";
import { varsovasiz } from "./fixtures/varsova.ts";

await Promise.all(SEMTLER.filter((s) => s.getir).map((s) => semtiGetir(s.id)));
const w = createWorld(5, "Ada", DEFAULT_LOOK, true, { origin: "esnaf", age: 30 });
Object.assign(w.player, { money: 5000, energy: 90 });
w.tick = (2 * 1440 + hm(10) - START_MIN) * TPM;

test("a sign for every kind of stop, all of one size, no two of one colour or one word", () => {
  for (const [k, l] of Object.entries(SEKIL)) assert.ok(l.length === 11 && l.every((r) => /^[#.]{13}$/.test(r)), k);
  const l = Object.values(ISARET);
  assert.equal(new Set(l.map((q) => q.renk)).size, l.length);
  assert.equal(new Set(l.map((q) => q.yazi)).size, l.length);
});

test("in every quarter: each way out that leads somewhere has its sign, where one can stand", () => {
  for (const s of SEMTLER) {
    if (burasi(w) !== s.id) gec(w, s.id);
    const l = noktalar(w), k = kapilarOf(s.id).filter((q) => seferler(w, q).length);
    assert.ok(k.length, s.id);
    for (const q of k) assert.ok(l.some((n) => cikis(n) && n.x === q.x && n.y === q.y && n.ad === q.ad && n.tur === (/· T\d/.test(q.ad) ? "tramvay" : q.tur)), `${s.id}: ${q.ad}`); // (T4 and T5 share a door with the trains, and say what they are)
    for (const n of l) assert.ok(isOpen(Math.floor(n.x), Math.floor(n.y)), `${s.id}: ${n.ad}`);
    assert.equal(new Set(l.map((n) => n.id)).size, l.length);
  }
  gec(w, FIRST);
  assert.deepEqual(noktalar(w).filter(cikis).map((n) => n.tur), ["iskele", "durak", "otogar", "yaya"]);
  assert.deepEqual(tramKapilari(w).map((k) => [k.x, k.y]), noktalar(w).filter((n) => n.tur === "tramvay").map((n) => [n.x, n.y]), "a sign at every stop of the tram");
  assert.equal(noktalar(w).filter((n) => n.tur === "tramvay").length, 7);
});

test("from every quarter there is a way to every other one, at most by way of a third; and the page it opens has something to press", () => {
  for (const s of SEMTLER) {
    if (burasi(w) !== s.id) gec(w, s.id);
    const l = tarifler(w), il = ilceOf(s.ilce)!.il;
    assert.equal(l[0].il, il, "one's own city first");
    const hepsi = l.flatMap((q) => q.semtler), baska = SEMTLER.filter((q) => q.id !== s.id);
    // an island is left by boat, and the coaches are another ride away
    const eksik = baska.filter((q) => !hepsi.some((t) => t.to === q.id) && !(yurtdisi(q.ilce, s.ilce) && l.some((c) => (c.ucak || l.some((d) => d.ucak && d.il === c.aktarma)) && c.il === ilceOf(q.ilce)!.il))).map((q) => q.id); // (over a border there is only the aeroplane, from here or from Istanbul, and the page says which)
    if (s.id === "adalar") assert.ok(eksik.every((id) => ilceOf(kayitOf(id)!.ilce)!.il !== "istanbul"), eksik.join());
    else assert.deepEqual(eksik, [], s.id);
    for (const t of hepsi) {
      assert.ok(t.yol.length && t.yol.every((y, i, a) => !i || a[i - 1].dk + uzaklik(w, a[i - 1]) / 14 <= y.dk + uzaklik(w, y) / 14 + 1e-9), `${s.id} → ${t.to}`);
      const { x, y } = w.player;
      Object.assign(w.player, { x: t.yol[0].x, y: t.yol[0].y });
      const v = kapiView(w, t.sayfa.slice(5));
      assert.ok(v.groups.some((g) => g.actions.some((a) => a.id.startsWith("git:") || a.id.startsWith("go:"))), `${s.id} → ${t.to}: ${t.sayfa}`);
      Object.assign(w.player, { x, y });
    }
    if (l.some((q) => q.ucak)) assert.ok(ucakKapisi(w));
  }
  gec(w, FIRST);
});

test("the ways told of from Daramcik are the ones there are", () => {
  const l = tarifler(w), bul = (id: string) => l.flatMap((q) => q.semtler).find((t) => t.to === id)!;
  assert.deepEqual(l.map((q) => q.il), ILLER.map((q) => q.id));
  const uzak = l.find((q) => q.il === "varsova")!;
  assert.ok(uzak.ucak && !uzak.semtler.length, "one flies there and does not walk");
  assert.deepEqual(varsovasiz(() => tarifler(w).map((q) => q.il)), ILLER.filter((q) => !q.ulke).map((q) => q.id));
  assert.deepEqual([...new Set(bul("kadikoy").yol.map((y) => y.tur))].sort(), ["durak", "tramvay", "yaya"]);
  assert.equal(bul("kadikoy").yol[0].tur, "tramvay", "Daramcık is a part of Kadıköy, and the tram is the way");
  assert.equal(l[0].semtler[0].to, "kadikoy");
  assert.deepEqual(bul("besiktas").yol.map((y) => y.tur).sort(), ["durak", "iskele"]);
  assert.equal(bul("cankaya").yol[0].tur, "otogar");
  assert.equal(bul("ulus").once, "cankaya");
  assert.equal(bul("adalar").once, "kadikoy");
  assert.ok(l.filter((q) => q.il !== "istanbul").every((q) => q.ucak));
});

test("the tram from any stop of Daramcik to the Altiyol and back: the fare, the pass, the night, and where one gets off", () => {
  const p = w.player, sur = (): void => {
    for (let i = 0; i < 60 && w.yolda; i++) {
      w.tick += TPM;
      yoldaMinute(w, minuteOf(w));
    }
    Object.assign(p, { held: null, sleepUntil: 0 });
  };
  Object.assign(p, { held: null, sleepUntil: 0, money: 100, x: 94.5, y: 9.5 });
  p.routine.on = false;
  assert.ok(serviceView(w, "tramvay").groups[0].actions.some((a) => a.id === "go:kapi:kadikoy"));
  assert.match(kapiAct(w, "git:kadikoy:tramvay"), /^Kadıköy'e gidiyorsun/);
  assert.equal(p.money, 97.7);
  assert.deepEqual([w.yolda!.ray!.d[0], w.yolda!.ray!.d.at(-1)], ["Pazaryeri", "Altıyol"]);
  sur();
  assert.deepEqual([burasi(w), p.x, p.y], ["kadikoy", 51.5, 9.5]);
  p.tramPass = minuteOf(w) + 9000;
  assert.match(kapiAct(w, "git:daramcik:tramvay"), /^Daramcık'a gidiyorsun/);
  assert.equal(p.money, 97.7, "with a pass nothing is paid");
  sur();
  assert.deepEqual([burasi(w), p.x, p.y], ["daramcik", 24.5, 9.5]);
  w.tick = (4 * 1440 + hm(3) - START_MIN) * TPM;
  assert.match(kapiView(w, "kadikoy").groups.flatMap((g) => g.actions).find((a) => a.id === "git:kadikoy:tramvay")!.off!, /06:00/);
});

test("what every house is: a kind for each of them in every quarter, and the ones nobody may mistake", () => {
  const say: Record<string, number> = {};
  for (const [ad, tezgah, tur] of [["Kocatepe Camii", ["ibadet"], "kultur"], ["Kadıköy Polis Merkezi", ["karakol"], "resmi"], ["Has Fırın", [], "yemek"], ["Derman Eczanesi", [], "saglik"], ["Tepe Apartmanı", ["mobilya"], "alis"], ["Lale Apartmanı", [], "ev"], ["Yıldız Pavyon", ["gece"], "gece"], ["Selvili Çifte Hamamı", ["hamam"], "keyif"], ["Çarşı Bakkalı", [], "alis"], ["Boğaziçi Üniversitesi Güney Kapı", [], "resmi"]] as const)
    assert.equal(neresi(ad, [...tezgah]).tur, tur, ad);
  assert.equal(neresi("Martı Apartmanı", ["saglik"], [], true).ne, "doktor");
  for (const s of SEMTLER) {
    if (burasi(w) !== s.id) gec(w, s.id);
    const l = new Set(BUILDINGS.map((b) => neresi(b.name).tur));
    for (const t of l) say[t] = (say[t] ?? 0) + 1;
    assert.ok(l.size >= 4, s.id);
  }
  assert.equal(Object.keys(say).length, Object.keys(YER_TURU).length);
  gec(w, FIRST);
});
