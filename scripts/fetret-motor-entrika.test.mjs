// FETRET entrika: tertip türlerinin veriden okunan sayıları, bekleme, casusluk, hizip desteği, ifşa ve eski kayıt.
import assert from "node:assert/strict";
import test from "node:test";
import { M, ham, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun } from "./fetret-test-yardimci.mjs";
import { gecerliEylemler } from "../public/games/fetret/motor/eylemler.js";
import { durumSorunlari, kaydiGuncelle } from "../public/games/fetret/motor/kayit.js";
import { tertipleriIlerlet, tertipUygula } from "../public/games/fetret/motor/tertip.js";
import { TERTIP_TURLERI, veriDenetle } from "../public/games/fetret/motor/veri.js";

const oyun = (tohum = "entrika") => {
  const d = hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum });
  d.sehzadeler.suleyman.akce = 200;
  d.sehzadeler.suleyman.divan = 4;
  return d;
};
const tertipler = (d, tur) =>
  gecerliEylemler(d, veri, d.oyuncu).filter((e) => e.tip === "tertip" && e.tur === tur);
/** Tertibi kurar ve olgunlaştırır; keşif zarına bırakmaz. */
function kur(d, secim) {
  const r = M.oyna(d, veri, { tip: "tertip", ...secim });
  assert.ok(r.sonuc.tamam, r.sonuc.hata);
  const t = r.durum.tertipler.at(-1);
  t.guc = 100;
  return { d: r.durum, t };
}
test("entrika verisi: her türün bedeli, beklemesi, başarısı ve ifşa riski kararlar altında tanımlıdır", () => {
  const turler = ham.oyun.kararlar.find((k) => k.id === "tertip").turler;
  assert.deepEqual(Object.keys(turler).toSorted(), [...TERTIP_TURLERI].toSorted());
  for (const tur of ["casusluk", "suikast", "isyan", "hizip"]) {
    const t = turler[tur];
    assert.ok(Number.isInteger(t.divanGucu) && t.divanGucu >= 1, `${tur}: Divan Gücü`);
    assert.ok(Number.isInteger(t.beklemeGun) && t.beklemeGun >= 90, `${tur}: bekleme`);
    assert.ok(t.basari > 0 && t.basari < 1, `${tur}: başarı`);
    assert.ok(t.ifsa > 0 && t.ifsa < 0.5, `${tur}: ifşa`);
    assert.ok(
      Object.values(t.ifsaBedeli.mesruiyet).every((n) => n < 0),
      `${tur}: ifşa meşruiyet kaybı`,
    );
    assert.ok(t.ifsaBedeli.kin > 0, `${tur}: ifşa ilişki kaybı`);
  }
  // Veri denetimi bozuk tanımı yakalar.
  const bozuk = structuredClone(ham);
  delete bozuk.oyun.kararlar.find((k) => k.id === "tertip").turler.casusluk.ifsaBedeli;
  assert.ok(veriDenetle(bozuk).some((s) => s.includes("casusluk") && s.includes("ifsaBedeli")));
  const eksik = structuredClone(ham);
  delete eksik.oyun.kararlar.find((k) => k.id === "tertip").turler.hizip;
  assert.ok(veriDenetle(eksik).some((s) => s.includes("hizip türü tanımsız")));
});

test("entrika: bedel ve Divan Gücü veriden düşülür; sayı değişince motor onu izler", () => {
  const d = oyun();
  const e = tertipler(d, "casusluk").find((x) => x.hedef === "mehmed");
  assert.ok(e, "casusluk seçeneği yok");
  assert.equal(M.eylemBedeli(d, veri, d.oyuncu, e), veri.tertipTuru.casusluk.maliyet);
  assert.equal(M.kararBedeli(veri, "tertip", e), veri.tertipTuru.casusluk.divanGucu);
  const r = M.oyna(d, veri, e);
  assert.equal(r.durum.sehzadeler.suleyman.akce, 200 - veri.tertipTuru.casusluk.maliyet);
  assert.equal(r.durum.sehzadeler.suleyman.divan, 4 - veri.tertipTuru.casusluk.divanGucu);
  assert.deepEqual(degismezler(r.durum), []);

  // Veride Divan Gücü bedeli 2 yapılırsa eylem 2 harcar; güç yetmezse listeden düşer.
  const ham2 = structuredClone(ham);
  ham2.oyun.kararlar.find((k) => k.id === "tertip").turler.suikast.divanGucu = 2;
  const veri2 = M.veriHazirla(ham2);
  const d2 = oyun("entrika-2");
  const s = { tip: "tertip", tur: "suikast", hedef: "mehmed" };
  assert.equal(M.kararBedeli(veri2, "tertip", s), 2);
  d2.sehzadeler.suleyman.divan = 1;
  assert.equal(
    gecerliEylemler(d2, veri2, "suleyman").some((x) => x.tip === "tertip" && x.tur === "suikast"),
    false,
  );
  assert.equal(
    gecerliEylemler(d2, veri2, "suleyman").some((x) => x.tip === "tertip" && x.tur === "iftira"),
    true,
  );
});

test("entrika: bekleme süresi dolmadan aynı tür aynı kardeşe yeniden kurulmaz", () => {
  let d = oyun("entrika-bekleme");
  d = M.oyna(d, veri, { tip: "tertip", tur: "suikast", hedef: "mehmed" }).durum;
  d = M.oyna(d, veri, { tip: "tertipBirak", id: d.tertipler.at(-1).id }).durum;
  const sure = veri.tertipTuru.suikast.beklemeGun;
  assert.equal(M.tertipBeklemesi(d, veri, "suleyman", "suikast", "mehmed"), sure);
  assert.equal(
    tertipler(d, "suikast").some((e) => e.hedef === "mehmed"),
    false,
  );
  assert.equal(
    tertipler(d, "suikast").some((e) => e.hedef === "musa"),
    true,
    "başka kardeş beklemez",
  );
  assert.equal(
    tertipler(d, "iftira").some((e) => e.hedef === "mehmed"),
    true,
    "beklemesiz tür açık",
  );
  d.gun += sure;
  assert.equal(M.tertipBeklemesi(d, veri, "suleyman", "suikast", "mehmed"), 0);
  assert.equal(
    tertipler(d, "suikast").some((e) => e.hedef === "mehmed"),
    true,
  );
});

test("casusluk: olgunlaşınca kendiliğinden sonuçlanır; tutarsa rapor açılır ve rakibin tertibi kolay sezilir", () => {
  // Zar tohuma bağlıdır: tutan bir tohum aranır (başarı tabanı yüksek, birkaç denemede bulunur).
  let tutan = null;
  let tutmayan = null;
  for (let i = 0; i < 40 && !(tutan && tutmayan); i++) {
    const { d, t } = kur(oyun(`casus-${i}`), { tur: "casusluk", hedef: "mehmed" });
    assert.equal(
      gecerliEylemler(d, veri, "suleyman").some((e) => e.tip === "tertipUygula" && e.id === t.id),
      false,
      "casusluk emir beklemez",
    );
    t.guc = 99;
    d.sehzadeler.mehmed.tedbir = 0;
    tertipleriIlerlet(d, veri);
    if (d.tertipler.some((x) => x.id === t.id)) continue; // bu tohumda açığa çıktı ya da olgunlaşmadı
    if (M.casusVar(d, "suleyman", "mehmed")) tutan ??= d;
    else if (!d.gunluk.some((g) => g.tip === "tertip_acik")) tutmayan ??= d;
  }
  assert.ok(tutan, "40 tohumda tutan casusluk çıkmadı");
  const rapor = M.ozet(tutan, veri).casusRaporu;
  assert.equal(rapor.length, 1);
  assert.equal(rapor[0].kim, "mehmed");
  assert.equal(rapor[0].kalanGun, veri.tertipTuru.casusluk.sureGun);
  assert.equal(rapor[0].akce, Math.round(tutan.sehzadeler.mehmed.akce));
  // Casusu olan saraya yeni casus gönderilmez.
  assert.equal(
    tertipler(tutan, "casusluk").some((e) => e.hedef === "mehmed"),
    false,
  );
  // Mehmed'in Süleyman'a kurduğu tertip raporda görünür ve daha kolay açığa çıkar.
  const plan = {
    id: 77,
    kim: "mehmed",
    tur: "iftira",
    hedef: "suleyman",
    alan: "halk",
    guc: 10,
    baslangic: tutan.tur,
  };
  const casussuz = structuredClone(tutan);
  casussuz.entrika.casus.suleyman = {};
  tutan.tertipler.push(plan);
  assert.equal(M.ozet(tutan, veri).casusRaporu[0].tertipler.length, 1);
  const fark = M.kesifOlasiligi(tutan, veri, plan) - M.kesifOlasiligi(casussuz, veri, plan);
  assert.ok(Math.abs(fark - veri.tertipTuru.casusluk.kesifPrimi) < 1e-9, `keşif primi ${fark}`);
  // Süre dolunca casus düşer.
  tutan.gun += veri.tertipTuru.casusluk.sureGun;
  assert.equal(M.casusVar(tutan, "suleyman", "mehmed"), false);
  assert.equal(M.ozet(tutan, veri).casusRaporu.length, 0);
  if (tutmayan) assert.equal(M.casusVar(tutmayan, "suleyman", "mehmed"), false);
});

test("hizip desteği: yalnız hükümdar rakibe kurulur; tutarsa hizip rakipten soğur, sana ısınır, talep beklemesi kalkar", () => {
  const taban = oyun("hizip-destek");
  taban.sehzadeler.mehmed.durum = "sehzade";
  assert.equal(
    tertipler(taban, "hizip").some((e) => e.hedef === "mehmed"),
    false,
  );
  let tutan = null;
  for (let i = 0; i < 40 && !tutan; i++) {
    const d0 = oyun(`hizip-${i}`);
    d0.sehzadeler.mehmed.durum = "hukumdar";
    d0.sehzadeler.mehmed.mesruiyet.ulema = 30;
    d0.talepGunleri.mehmed = { ulema: d0.gun };
    const once = {
      r: d0.sehzadeler.mehmed.mesruiyet.ulema,
      s: d0.sehzadeler.suleyman.mesruiyet.ulema,
    };
    const { d, t } = kur(d0, { tur: "hizip", hedef: "mehmed", alan: "ulema" });
    t.guc = 99;
    tertipleriIlerlet(d, veri);
    if (d.tertipler.some((x) => x.id === t.id)) continue;
    if (d.gunluk.some((g) => g.tip === "entrika_sonuc" && g.veri.tur === "hizip"))
      tutan = { d, once };
  }
  assert.ok(tutan, "40 tohumda tutan hizip desteği çıkmadı");
  const { d, once } = tutan;
  assert.equal(d.sehzadeler.mehmed.mesruiyet.ulema, once.r + veri.tertipTuru.hizip.hedefKaybi);
  assert.equal(d.sehzadeler.suleyman.mesruiyet.ulema, once.s + veri.tertipTuru.hizip.kendiKazanci);
  assert.equal(d.talepGunleri.mehmed.ulema, undefined, "hizbin talep beklemesi kalkmadı");
  assert.deepEqual(degismezler(d), []);
});

test("ifşa: açığa çıkan tertip meşruiyet ve ilişki (kin) kaybı getirir; sayılar veriden okunur", () => {
  for (const tur of ["casusluk", "hizip", "isyan", "suikast"]) {
    const d = oyun(`ifsa-${tur}`);
    d.sehzadeler.mehmed.durum = "hukumdar";
    const secim = { tur, hedef: "mehmed" };
    if (tur === "hizip") secim.alan = "halk";
    if (tur === "isyan")
      secim.bolge = tertipler(d, "isyan").find((e) => e.hedef === "mehmed")?.bolge;
    const { d: e, t } = kur(d, secim);
    t.guc = 10;
    // Keşif zarı kesin tutsun diye hedefin tedbiri en üste çekilir ve zar birkaç mevsim denenir.
    e.sehzadeler.mehmed.tedbir = 5;
    const once = structuredClone(e.sehzadeler.suleyman.mesruiyet);
    const kin = e.sehzadeler.mehmed.kin.suleyman ?? 0;
    for (let i = 0; i < 60 && e.tertipler.some((x) => x.id === t.id); i++) {
      t.guc = 10;
      tertipleriIlerlet(e, veri);
    }
    assert.ok(
      e.gunluk.some((g) => g.tip === "tertip_acik" && g.veri.tur === tur),
      `${tur}: 60 mevsimde açığa çıkmadı`,
    );
    const bedel = veri.tertipTuru[tur].ifsaBedeli;
    for (const [alan, n] of Object.entries(bedel.mesruiyet))
      assert.ok(
        e.sehzadeler.suleyman.mesruiyet[alan] <= once[alan] + n + 1e-9,
        `${tur}: ${alan} düşmedi`,
      );
    assert.ok(
      (e.sehzadeler.mehmed.kin.suleyman ?? 0) >= kin + bedel.kin - 1e-9,
      `${tur}: kin artmadı`,
    );
    const dokum = M.ozet(e, veri).mesruiyetDokumu;
    assert.ok(
      Object.values(dokum).some((l) => l.some((x) => x.neden.includes("açığa çıktı"))),
      `${tur}: ifşa meşruiyet dökümünde yok`,
    );
  }
});

test("entrika: emir bekleyen türler (suikast, isyan) kendiliğinden sonuçlanmaz", () => {
  const { d, t } = kur(oyun("entrika-emir"), { tur: "suikast", hedef: "mehmed" });
  assert.ok(
    gecerliEylemler(d, veri, "suleyman").some((e) => e.tip === "tertipUygula" && e.id === t.id),
  );
  const r = tertipUygula(structuredClone(d), veri, t.id);
  assert.equal(r.tamam, true);
  assert.equal(r.tur, "suikast");
});

test("eski kayıt: entrika alanı olmayan kayıt açılır ve yeni oyunla aynı sırayı taşır", () => {
  const yeni = oyun("entrika-kayit");
  const eski = structuredClone(yeni);
  delete eski.entrika;
  const acilan = kaydiGuncelle(eski, veri);
  assert.deepEqual(Object.keys(acilan), Object.keys(yeni));
  assert.deepEqual(acilan.entrika, yeni.entrika);
  assert.deepEqual(durumSorunlari(acilan, veri), []);
  const bozuk = structuredClone(yeni);
  bozuk.entrika.casus.suleyman.mehmed = "yarın";
  assert.ok(durumSorunlari(bozuk, veri).some((s) => s.includes("Entrika kaydı")));
});
