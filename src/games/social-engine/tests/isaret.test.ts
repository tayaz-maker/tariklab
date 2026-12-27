import test from "node:test";
import assert from "node:assert/strict";
import { hm, START_MIN, TPM } from "../core/time.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { gec, kapiView, seferler } from "../sim/gecis.ts";
import { cikis, noktalar, tarifler, ucakKapisi, uzaklik } from "../sim/street/isaret.ts";
import { burasi } from "../sim/yer.ts";
import { SEMTLER, kapilarOf, kayitOf, semtiGetir } from "../world/areas/index.ts";
import { FIRST, isOpen } from "../world/district.ts";
import { ISARET, SEKIL } from "../world/street/isaret.ts";
import { ILLER, ilceOf } from "../world/turkiye.ts";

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
    for (const q of k) assert.ok(l.some((n) => cikis(n) && n.x === q.x && n.y === q.y && n.ad === q.ad && n.tur === q.tur), `${s.id}: ${q.ad}`);
    for (const n of l) assert.ok(isOpen(Math.floor(n.x), Math.floor(n.y)), `${s.id}: ${n.ad}`);
    assert.equal(new Set(l.map((n) => n.id)).size, l.length);
  }
  gec(w, FIRST);
  assert.deepEqual(noktalar(w).filter(cikis).map((n) => n.tur), ["iskele", "durak", "otogar", "yaya"]);
  assert.equal(noktalar(w).filter((n) => n.tur === "tramvay").length, 7);
});

test("from every quarter there is a way to every other one, at most by way of a third; and the page it opens has something to press", () => {
  for (const s of SEMTLER) {
    if (burasi(w) !== s.id) gec(w, s.id);
    const l = tarifler(w), il = ilceOf(s.ilce)!.il;
    assert.equal(l[0].il, il, "one's own city first");
    const hepsi = l.flatMap((q) => q.semtler), baska = SEMTLER.filter((q) => q.id !== s.id);
    // an island is left by boat, and the coaches are another ride away
    const eksik = baska.filter((q) => !hepsi.some((t) => t.to === q.id)).map((q) => q.id);
    if (s.id === "adalar") assert.ok(eksik.every((id) => ilceOf(kayitOf(id)!.ilce)!.il !== "istanbul"), eksik.join());
    else assert.deepEqual(eksik, [], s.id);
    for (const t of hepsi) {
      assert.ok(t.yol.length && t.yol.every((y, i, a) => !i || uzaklik(w, a[i - 1]) <= uzaklik(w, y)), `${s.id} → ${t.to}`);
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
  assert.deepEqual(l.map((q) => q.il), ILLER.filter((q) => !q.ulke).map((q) => q.id));
  assert.deepEqual([...new Set(bul("kadikoy").yol.map((y) => y.tur))].sort(), ["durak", "iskele", "yaya"]);
  assert.deepEqual(bul("besiktas").yol.map((y) => y.tur), ["durak"]);
  assert.equal(bul("cankaya").yol[0].tur, "otogar");
  assert.equal(bul("ulus").once, "cankaya");
  assert.equal(bul("adalar").once, "kadikoy");
  assert.ok(l.filter((q) => q.il !== "istanbul").every((q) => q.ucak));
});
