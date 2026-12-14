// FETRET dış güçlerin kendi kararları (akın, fetih), rakip yapay zekânın muhafız kolu kararı, doğum ve yaş.
import assert from "node:assert/strict";
import test from "node:test";
import { M, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun } from "./fetret-test-yardimci.mjs";
import { DIS_GUC, disGucHamleleri, disGucTehditleri, fetihOrani, ilinEskiSahibi } from "../public/games/fetret/motor/disguc.js";
import * as RAKIP from "../public/games/fetret/motor/rakip.js";
import { yzKolKarari } from "../public/games/fetret/motor/rakip.js";
import { eylemUygulaIc } from "../public/games/fetret/motor/eylemler.js";
import { DOGUM, dogumlar, sehzadeYasi } from "../public/games/fetret/motor/aile.js";
import { durumSorunlari } from "../public/games/fetret/motor/kayit.js";

/** Yalnız tek bir dış gücün düşünmesine izin verir (ötekiler o şehzadeye dost); döngüyle tekrarlanabilir. */
function yalniz(d, guc, p, sadakat) {
  for (const id of veri.aktorSirasi) if (veri.aktor[id].tur === "disguc" && durum(d, id)) for (const q of veri.sehzadeSirasi) d.aktorler[id].sadakat[q] = 90;
  d.aktorler[guc].sadakat[p] = sadakat;
  d.aktorler[guc].taraf = null;
  delete d.ittifak[p][guc];
  delete d.evlilik[p][guc];
}
const durum = (d, id) => d.aktorler[id]?.hayatta;

/** Bekleme sürelerini silerek hamleyi tekrar tekrar dener; ilk olan olayın günlük kaydını döndürür. */
function deneyerek(d, tip, n = 80) {
  for (let i = 0; i < n; i++) {
    for (const k of Object.keys(d.bayraklar)) if (k.startsWith("disguc_")) delete d.bayraklar[k];
    const once = d.gunluk.length;
    disGucHamleleri(d, veri);
    const kayit = d.gunluk.slice(once).find((g) => g.tip === tip);
    if (kayit) return kayit;
  }
  return null;
}

function rumeliOyunu() {
  const d = hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum: "disguc" });
  d.tur = 6;
  return d;
}

test("dış güç: kırgın komşu sınır ilini yağmalar (yıkım, huzursuzluk, hazine)", () => {
  const d = rumeliOyunu();
  yalniz(d, "sirbistan", "suleyman", 10);
  d.sehzadeler.suleyman.konum = "edirne";
  const b = d.bolgeler.uskup;
  const [yikim, huzur, akce] = [b.yikim, b.huzursuzluk, d.sehzadeler.suleyman.akce];
  const kayit = deneyerek(d, "disguc_akin");
  assert.ok(kayit, "akın olmadı");
  assert.equal(kayit.kim, "sirbistan");
  assert.ok(veri.sinir.sirbistan.includes(kayit.veri.bolge));
  const il = d.bolgeler[kayit.veri.bolge];
  assert.ok(il.yikim > (kayit.veri.bolge === "uskup" ? yikim : -1));
  assert.ok(il.huzursuzluk >= 1 || huzur >= 0);
  assert.ok(d.sehzadeler.suleyman.akce <= akce);
  assert.match(kayit.metin, /Sırp|akıncı|Serbia|yağmala/i);
  assert.deepEqual(degismezler(d), []);
});

test("dış güç: ordunun durduğu ya da yanında durduğu il akından korunur; yağma hazinenin dörtte birini aşmaz", () => {
  const d = rumeliOyunu();
  yalniz(d, "eflak", "suleyman", 10);
  const s = d.sehzadeler.suleyman;
  s.konum = "yanbolu"; // Silistre'nin komşusu
  for (let i = 0; i < 40; i++) {
    const k = deneyerek(d, "disguc_akin", 1);
    if (k) assert.notEqual(k.veri.bolge, "silistre");
  }
  s.akce = 8;
  s.konum = "tirhala";
  d.aktorler.eflak.sadakat.suleyman = 25; // kırgın ama fetih düşünmez
  const k = deneyerek(d, "disguc_akin");
  assert.ok(k);
  assert.ok(k.veri.akce <= 2, `${k.veri.akce}`);
});

test("dış güç: bekleme süresi dolmadan aynı güç yeniden akın etmez", () => {
  const d = rumeliOyunu();
  yalniz(d, "sirbistan", "suleyman", 10);
  assert.ok(deneyerek(d, "disguc_akin"));
  const sayi = () => d.gunluk.filter((g) => g.tip === "disguc_akin").length;
  const once = sayi();
  for (let i = 0; i < 30; i++) disGucHamleleri(d, veri);
  assert.equal(sayi(), once, "aynı mevsimde ikinci akın");
  d.tur += DIS_GUC.akinAraligi;
  assert.ok(deneyerek(d, "disguc_akin"));
});

test("dış güç: ahit ya da evlilik bağı, dostluk ve Timur'un düzeni akını önler", () => {
  const d = rumeliOyunu();
  yalniz(d, "sirbistan", "suleyman", 10);
  d.ittifak.suleyman.sirbistan = { tur: d.tur };
  assert.equal(deneyerek(d, "disguc_akin", 40), null);
  delete d.ittifak.suleyman.sirbistan;
  d.aktorler.sirbistan.sadakat.suleyman = 60;
  assert.equal(deneyerek(d, "disguc_akin", 40), null);
  // Anadolu beylikleri Timur Anadolu'dayken saldırmaz.
  const a = hazirOyun({ sehzade: "mehmed", mod: "alternatif", tohum: "disguc-a" });
  a.tur = 4;
  a.bayraklar.timurAnadoluda = true;
  yalniz(a, "karaman", "mehmed", 5);
  assert.equal(deneyerek(a, "disguc_akin", 40), null);
  // İlk mevsimlerde dış güçler bekler.
  a.bayraklar.timurAnadoluda = false;
  a.tur = DIS_GUC.ilkTur - 1;
  assert.equal(deneyerek(a, "disguc_akin", 40), null);
});

test("dış güç: ordu uzaktayken zayıf sınır ilini alır; ordu yanındaysa almaz; bir güç tek il tutar", () => {
  const d = rumeliOyunu();
  yalniz(d, "eflak", "suleyman", 5);
  const s = d.sehzadeler.suleyman;
  // Eflak'ın Tuna boyundaki öteki sınır illeri (Vidin, Niğbolu, Tırnova) bu denemede sağlam surludur.
  for (const il of ["vidin", "nigbolu", "tirnova"]) d.bolgeler[il].kale = 4;
  // Varna hem Silistre'ye hem Dobruca'ya komşudur: ordu oradayken Eflak ikisini de alamaz.
  s.konum = "varna";
  assert.ok(fetihOrani(d, veri, "eflak", "silistre") >= DIS_GUC.fetihOrani);
  assert.equal(deneyerek(d, "disguc_fetih", 40), null);
  // Ordu uzakta (Tesalya): fetih olur.
  s.konum = "tirhala";
  const kayit = deneyerek(d, "disguc_fetih");
  assert.ok(kayit, "fetih olmadı");
  assert.ok(["silistre", "dobruca"].includes(kayit.veri.bolge));
  assert.equal(d.bolgeler[kayit.veri.bolge].sahip, "eflak");
  assert.ok(d.sehzadeler.suleyman.mesruiyet.hanedan >= 0);
  // Elinde il varken ikinci fetih yok.
  assert.equal(deneyerek(d, "disguc_fetih", 40), null);
  assert.deepEqual(degismezler(d), []);
  assert.deepEqual(durumSorunlari(JSON.parse(JSON.stringify(d)), veri), []);
});

test("dış güç: haraç ödeyen komşu akın etmez; aldığı ili ahit kurulunca geri verir", () => {
  const d = rumeliOyunu();
  yalniz(d, "sirbistan", "suleyman", 10);
  d.harac.suleyman.sirbistan = d.gun;
  assert.equal(deneyerek(d, "disguc_akin", 40), null);
  delete d.harac.suleyman.sirbistan;
  // Eflak Silistre'yi alır; eski sahip kaydı tutulur.
  yalniz(d, "eflak", "suleyman", 5);
  d.sehzadeler.suleyman.konum = "tirhala";
  const fetih = deneyerek(d, "disguc_fetih");
  assert.ok(fetih);
  const il = fetih.veri.bolge;
  assert.equal(ilinEskiSahibi(d, il), "suleyman");
  // Ahit kurulunca il geri gelir; kayıt silinir.
  d.ittifak.suleyman.eflak = { tur: d.tur };
  disGucHamleleri(d, veri);
  assert.equal(d.bolgeler[il].sahip, "suleyman");
  assert.equal(ilinEskiSahibi(d, il), null);
  assert.ok(d.gunluk.some((g) => g.tip === "disguc_iade" && g.veri.bolge === il));
  assert.deepEqual(degismezler(d), []);
});

test("rakip yapay zekâ: komşunun elinden aldığı ili geri almayı boş il toplamaktan önde tutar", () => {
  const d = rumeliOyunu();
  d.bolgeler.silistre.sahip = "eflak";
  const { hedefDegeri } = RAKIP;
  const yabanci = hedefDegeri(d, veri, "suleyman", "silistre", {});
  d.bayraklar.disguc_il_silistre = "suleyman";
  const benim = hedefDegeri(d, veri, "suleyman", "silistre", {});
  assert.ok(benim > yabanci + 10, `${benim} > ${yabanci} + 10`);
});

test("dış güç: tehdit listesi oyuncuya akın ve fetih tehdidini söyler", () => {
  const d = rumeliOyunu();
  yalniz(d, "eflak", "suleyman", 5);
  d.sehzadeler.suleyman.konum = "tirhala";
  const t = M.tehditler(d, veri).filter((x) => x.tur === "disguc");
  assert.ok(t.length > 0);
  assert.ok(t.every((x) => x.kim === "eflak" && veri.sinir.eflak.includes(x.bolge)));
  assert.ok(t.some((x) => x.bolge === "silistre" && x.duzey === "orta"));
  // Ordu Edirne'de: Silistre bir konak içindedir (Yanbolu üzerinden iki küçük il), ne akın ne fetih tehdidi altında.
  d.sehzadeler.suleyman.konum = "edirne";
  assert.equal(disGucTehditleri(d, veri, "suleyman").find((x) => x.bolge === "silistre"), undefined);
  // Dobruca bir buçuk konak ötededir: ordu yetişemez, tehdit sürer.
  assert.equal(disGucTehditleri(d, veri, "suleyman").find((x) => x.bolge === "dobruca")?.duzey, "orta");
  // Aradaki il başkasının elindeyse ordu oradan geçemez: Silistre yeniden tehdit altındadır.
  d.bolgeler.yanbolu.sahip = "musa";
  assert.ok(disGucTehditleri(d, veri, "suleyman").some((x) => x.bolge === "silistre"));
  d.bolgeler.yanbolu.sahip = "suleyman";
  d.aktorler.eflak.sadakat.suleyman = 70;
  assert.equal(disGucTehditleri(d, veri, "suleyman").length, 0);
});

test("rakip yapay zekâ: tehdit altındaki ilinden ayrılırken muhafız kolu bırakır, tehdit kalkınca toplar", () => {
  const d = rumeliOyunu();
  yalniz(d, "eflak", "suleyman", 5);
  const s = d.sehzadeler.suleyman;
  s.konum = "silistre";
  s.asker = 30;
  const kol = yzKolKarari(d, veri, "suleyman", { tip: "intikal", hedef: "yanbolu" });
  assert.deepEqual(kol, { tip: "kolAyir", hedef: "silistre" });
  // Ayrılmıyorsa kol bırakmaz.
  assert.equal(yzKolKarari(d, veri, "suleyman", null), null);
  // Kol bırakıldı; tehdit kalkınca ordu aynı ildeyse geri toplar.
  assert.equal(eylemUygulaIc(d, veri, "suleyman", kol).tamam, true);
  d.aktorler.eflak.sadakat.suleyman = 80;
  assert.deepEqual(yzKolKarari(d, veri, "suleyman", null), { tip: "kolTopla", hedef: "silistre" });
});

test("doğum: Serbest kipte toprak tutan şehzadenin hanesine kurgu çocuklar doğar; adı ve doğum yılı vardır", () => {
  const d = hazirOyun({ sehzade: "mehmed", mod: "alternatif", tohum: "dogum" });
  const rng = d.rng;
  const olayZar = d.olayZar;
  const dogan = [];
  for (let y = 0; y < 10; y++) {
    d.tur = 3 + 4 * y;
    dogan.push(...dogumlar(d, veri));
  }
  assert.ok(dogan.length > 0, "on yılda hiç doğum yok");
  assert.equal(d.rng, rng, "doğum ana zar dizisine dokunmamalı");
  assert.equal(d.olayZar, olayZar, "doğum olay zarına dokunmamalı");
  for (const id of dogan) {
    const k = d.aile[id];
    assert.equal(k.kurgu, true);
    assert.match(k.ad, /^\S+ (Çelebi|Hatun)$/);
    assert.equal(k.bag, k.erkek ? "ogul" : "kiz");
    assert.ok(Number.isInteger(k.dogum) && k.dogum >= 1403 && k.dogum <= 1413);
  }
  for (const p of veri.sehzadeSirasi) {
    const kurgu = Object.values(d.aile).filter((k) => k.hane === p && k.kurgu);
    assert.ok(kurgu.length <= DOGUM.enCok);
    assert.equal(new Set(kurgu.map((k) => k.ad)).size, kurgu.length, "aynı hanede aynı ad");
  }
  const gunluk = d.gunluk.filter((g) => g.tip === "aile_dogum");
  assert.equal(gunluk.length, dogan.length);
  assert.deepEqual(durumSorunlari(JSON.parse(JSON.stringify(d)), veri), []);
  // Aynı tohum aynı doğumları verir.
  const e = hazirOyun({ sehzade: "mehmed", mod: "alternatif", tohum: "dogum" });
  const tekrar = [];
  for (let y = 0; y < 10; y++) {
    e.tur = 3 + 4 * y;
    tekrar.push(...dogumlar(e, veri).map((id) => e.aile[id].ad));
  }
  assert.deepEqual(tekrar, dogan.map((id) => d.aile[id].ad));
});

test("doğum: Sıkı ve Esnek kipte kurgu doğum yoktur", () => {
  for (const mod of ["tarihi", "esnek"]) {
    const d = hazirOyun({ sehzade: "mehmed", mod, tohum: "dogum" });
    for (let y = 0; y < 10; y++) {
      d.tur = 3 + 4 * y;
      assert.deepEqual(dogumlar(d, veri), []);
    }
  }
});

test("yaş: şehzadelerin doğum yılı kaynaklı aralıktır; Musa'nınki bilinmez", () => {
  assert.deepEqual(sehzadeYasi(veri, "mehmed", 1402), { en: 15, son: 16 });
  assert.deepEqual(sehzadeYasi(veri, "suleyman", 1410), { en: 33, son: 33 });
  assert.equal(sehzadeYasi(veri, "musa", 1402), null);
  for (const p of veri.sehzadeSirasi) {
    const d = veri.sehzade[p].dogum;
    assert.ok(d, `${p}: doğum alanı yok`);
    if (d.yil) assert.ok(veri.tarih.kaynaklar[d.kaynak], `${p}: kaynak yok`);
  }
});

test("bot oyunu: dış güçler ve doğumlar açıkken oyun kurallı biter", () => {
  for (const [sehzade, mod, senaryo] of [
    ["mehmed", "alternatif", "alternatif"],
    ["suleyman", "tarihi", "tarihi"],
  ]) {
    const d = M.botOyunu(veri, { sehzade, mod, zorluk: "sehzade", tohum: "disguc-bot", senaryo });
    assert.ok(d.sonuc);
    assert.deepEqual(degismezler(d), []);
    assert.deepEqual(durumSorunlari(JSON.parse(JSON.stringify(d)), veri), []);
  }
});
