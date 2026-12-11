// FETRET "beyleri sancağa çağır": yalnız İsa'nın kararı (oyun kuralı). Dost Anadolu beylikleri bölük yollar, hatır eskir,
// karar yılda bir verilir.
import assert from "node:assert/strict";
import test from "node:test";
import { M, ham, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun } from "./fetret-test-yardimci.mjs";
import { divanPuani } from "../public/games/fetret/motor/rakip.js";
import { veriDenetle } from "../public/games/fetret/motor/veri.js";

const oyun = (sehzade) => {
  const d = M.klon(hazirOyun({ sehzade, mod: "tarihi", tohum: "cagri" }));
  d.bekleyen = [];
  d.bayraklar.timurAnadoluda = false;
  for (const p of veri.sehzadeSirasi) d.sehzadeler[p].emanet = false;
  return d;
};
const cagri = (d) => M.eylemler(d, veri).find((e) => e.tip === "cagri");

test("çağrı yalnız İsa'nındır; öteki şehzadelerin listesinde yoktur", () => {
  assert.equal(veri.sehzade.isa.ozelEylem, "cagri");
  assert.ok(cagri(oyun("isa")), "İsa çağırabilir");
  for (const p of veri.sehzadeSirasi.filter((x) => x !== "isa")) {
    assert.equal(veri.sehzade[p].ozelEylem, undefined);
    assert.equal(cagri(oyun(p)), undefined, `${p} çağıramaz`);
    assert.deepEqual(M.cagriBeyleri(oyun(p), veri, p), []);
  }
  const bozuk = structuredClone(ham);
  bozuk.oyun.sehzadeler.find((x) => x.id === "isa").ozelEylem = "sihir";
  assert.ok(veriDenetle(bozuk).some((s) => s.includes("ozelEylem")));
});

test("çağrıya yalnız dost, bağlanmamış, Müslüman Anadolu beylikleri cevap verir; en çok üçü", () => {
  const d = oyun("isa");
  const beyler = M.cagriBeyleri(d, veri, "isa");
  assert.ok(beyler.length >= 1 && beyler.length <= M.CAGRI.enCok);
  for (const id of beyler) {
    const a = veri.aktor[id];
    assert.ok(a.tur === "disguc" && !a.hristiyan && a.yaka === "anadolu", id);
    assert.ok(d.aktorler[id].sadakat.isa >= M.CAGRI.esik, id);
    assert.ok(!d.aktorler[id].taraf || d.aktorler[id].taraf === "isa", id);
  }
  // Başka kardeşe bağlanan ya da soğuyan bey gelmez.
  const ilk = beyler[0];
  const bagli = M.klon(d);
  bagli.aktorler[ilk].taraf = "mehmed";
  assert.ok(!M.cagriBeyleri(bagli, veri, "isa").includes(ilk));
  const soguk = M.klon(d);
  for (const id of veri.aktorSirasi) soguk.aktorler[id].sadakat.isa = M.CAGRI.esik - 1;
  assert.deepEqual(M.cagriBeyleri(soguk, veri, "isa"), []);
  assert.equal(cagri(soguk), undefined, "cevap verecek bey yoksa karar listede yok");
});

test("çağrı: bölük gelir, hatır eskir, Divan Gücü düşer, bir yıl beklenir", () => {
  const d = oyun("isa");
  const beyler = M.cagriBeyleri(d, veri, "isa");
  const once = { asker: d.sehzadeler.isa.asker, akce: d.sehzadeler.isa.akce, divan: M.ozet(d, veri).ep, sadakat: Object.fromEntries(beyler.map((id) => [id, d.aktorler[id].sadakat.isa])) };
  const r = M.oyna(d, veri, cagri(d));
  assert.ok(r.sonuc.tamam, r.sonuc.hata);
  const y = r.durum;
  assert.equal(y.sehzadeler.isa.asker, once.asker + beyler.length * M.CAGRI.boluk);
  assert.equal(y.sehzadeler.isa.akce, once.akce, "akçe istemez");
  assert.equal(M.ozet(y, veri).ep, once.divan - veri.karar.cagri.divanGucu);
  for (const id of beyler) assert.ok(M.sadakatDokumu(y, veri, id, "isa").toplam < M.sadakatDokumu(d, veri, id, "isa").toplam, `${id}: hatır eskidi`);
  const kayit = y.gunluk.at(-1);
  assert.equal(kayit.veri.cagri, true);
  assert.deepEqual(kayit.veri.beyler, beyler);
  assert.match(kayit.metin, new RegExp(String(beyler.length * M.CAGRI.boluk)));
  assert.equal(cagri(y), undefined, "aynı yıl ikinci çağrı yok");
  assert.equal(M.beklemeKalan(y, veri, "isa", { tip: "cagri" }), 360);
  assert.deepEqual(degismezler(y, veri), []);
  // Kayıt gidiş dönüşü bekleme bilgisini korur.
  const geri = M.kayittanYukle(M.kayitMetni(y), veri);
  assert.equal(M.beklemeKalan(geri, veri, "isa", { tip: "cagri" }), 360);
  // Bir yıl sonra yeniden açılır (beyler hâlâ dostsa).
  const sonra = M.klon(y);
  sonra.tur += 4;
  sonra.gun += 360;
  sonra.sehzadeler.isa.divan = 4;
  sonra.turKaydi = {};
  for (const id of beyler) sonra.aktorler[id].sadakat.isa = 80;
  assert.equal(M.beklemeKalan(sonra, veri, "isa", { tip: "cagri" }), 0);
});

test("çağrı: rakip İsa ve oyuncu botu, ordusu zayıfken çağrıya yüksek puan verir", () => {
  const d = oyun("mehmed");
  const zayif = M.klon(d);
  zayif.sehzadeler.isa.asker = 12;
  const guclu = M.klon(d);
  guclu.sehzadeler.isa.asker = 90;
  assert.ok(divanPuani(zayif, veri, "isa", { tip: "cagri" }) > divanPuani(guclu, veri, "isa", { tip: "cagri" }));
  assert.ok(divanPuani(zayif, veri, "isa", { tip: "cagri" }) >= 15);
});
