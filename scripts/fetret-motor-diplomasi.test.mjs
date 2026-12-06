// FETRET diplomasi: haraç isteme, haracın geliri ve bedeli, haracın kesilmesi ve kaldırılması.
import assert from "node:assert/strict";
import test from "node:test";
import { M, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun } from "./fetret-test-yardimci.mjs";
import { gecerliEylemler } from "../public/games/fetret/motor/eylemler.js";
import { kaydiGuncelle } from "../public/games/fetret/motor/kayit.js";

const elci = (d, p, guc, tur) =>
  gecerliEylemler(d, veri, p).find((e) => e.tip === "elci" && e.guc === guc && e.tur === tur);
const oyun = (tohum = "harac") => hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum });

test("haraç: yalnız orduya sahip Hristiyan komşular haraç verebilir", () => {
  const verebilen = veri.aktorSirasi.filter((id) => M.haracVerebilir(veri, id));
  assert.deepEqual(verebilen.toSorted(), ["bizans", "eflak", "sirbistan"]);
  for (const g of verebilen) assert.ok(M.haracTutari(veri, g) > 0);
});

test("haraç: güçlü ve sınır komşusu hükümdar ister; bağlanınca gelir artar, gaziler sevinir, komşu küser", () => {
  let d = oyun();
  const p = d.oyuncu;
  assert.equal(M.haracIstenebilir(d, veri, p, "bizans").olur, true);
  const e = elci(d, p, "bizans", "haracIste");
  assert.ok(e, "haraç isteme eylemi listede yok");
  assert.equal(M.eylemBedeli(d, veri, p, e), 0);
  const once = {
    gelir: M.gelirDokumu(d, veri, p).toplam,
    gazi: d.sehzadeler[p].mesruiyet.gazi,
    hedef: M.sadakatHedefi(d, veri, "bizans", p),
  };
  const r = M.oyna(d, veri, e);
  assert.ok(r.sonuc.tamam, r.sonuc.hata);
  d = r.durum;
  assert.equal(M.haracAlan(d, "bizans"), p);
  const dokum = M.gelirDokumu(d, veri, p);
  assert.ok(
    dokum.kalemler.some(
      (k) => k.ad.includes("haracı") && k.deger === M.haracTutari(veri, "bizans"),
    ),
  );
  assert.equal(Math.round((dokum.toplam - once.gelir) * 10) / 10, M.haracTutari(veri, "bizans"));
  assert.equal(d.sehzadeler[p].mesruiyet.gazi, once.gazi + M.HARAC.gazi);
  assert.ok(M.sadakatHedefi(d, veri, "bizans", p) < once.hedef, "komşunun bağlılık hedefi düşmedi");
  assert.ok(
    M.sadakatDokumu(d, veri, "bizans", p).kalemler.some(
      (k) => k.ad === "Ona haraç ödüyor" && k.deger === M.HARAC.sadakat,
    ),
  );
  // Haraç sürerken aynı komşuyla ahit bağlanmaz, ikinci kez haraç istenmez; kaldırma eylemi açılır.
  assert.equal(elci(d, p, "bizans", "ittifak"), undefined);
  assert.equal(elci(d, p, "bizans", "haracIste"), undefined);
  assert.ok(elci(d, p, "bizans", "haracBirak"));
  assert.deepEqual(degismezler(d), []);
});

test("haraç: şartlar tek tek aranır (hükümdarlık, sınır, güç, bağ, başkasına ödeme)", () => {
  const d = oyun("harac-sart");
  const p = d.oyuncu;
  const neden = (x) => M.haracIstenebilir(x, veri, p, "bizans").neden;
  assert.equal(M.haracIstenebilir(d, veri, p, "venedik").neden, "uygun_degil");
  assert.equal(M.haracIstenebilir(d, veri, p, "karaman").neden, "uygun_degil");

  let x = structuredClone(d);
  x.sehzadeler[p].durum = "surgun";
  assert.equal(neden(x), "hukumdar_degil");

  x = structuredClone(d);
  x.ittifak[p].bizans = true;
  assert.equal(neden(x), "bagli");

  x = structuredClone(d);
  x.harac.musa.bizans = x.gun;
  assert.equal(neden(x), "zaten_oduyor");

  x = structuredClone(d);
  for (const b of veri.sinir.bizans) x.bolgeler[b].sahip = "mehmed";
  assert.equal(neden(x), "sinir_yok");

  // Zayıf şehzade: Rumeli'de yalnız Bizans sınırındaki ili tutar.
  x = structuredClone(d);
  const sinirIli = veri.sinir.bizans.find((b) => x.bolgeler[b].sahip === p);
  for (const b of M.bolgeleri(x, p)) if (b !== sinirIli) x.bolgeler[b].sahip = "mehmed";
  x.sehzadeler[p].asker = 5;
  assert.ok(M.gucPayi(x, veri, p) < M.HARAC.enAzGuc);
  assert.equal(neden(x), "zayif");
});

test("haraç: şartı kalmayınca ay başında kesilir ve günlüğe yazılır", () => {
  for (const [ad, boz] of [
    ["taht", (x, p) => (x.sehzadeler[p].durum = "surgun")],
    ["sinir", (x) => veri.sinir.bizans.forEach((b) => (x.bolgeler[b].sahip = "mehmed"))],
    ["komsu", (x) => (x.aktorler.bizans.hayatta = false)],
  ]) {
    const x = oyun(`harac-kes-${ad}`);
    const p = x.oyuncu;
    x.harac[p].bizans = x.gun;
    assert.deepEqual(M.haraclariDenetle(x, veri), [], `${ad}: şart sürerken kesildi`);
    boz(x, p);
    assert.deepEqual(M.haraclariDenetle(x, veri), [{ kim: p, guc: "bizans", neden: ad }]);
    assert.equal(M.haracAlan(x, "bizans"), null);
    assert.equal(x.gunluk.at(-1).tip === "harac_kesildi", ad !== "komsu");
  }
});

test("haraç: kaldırmak komşunun gönlünü alır, gazileri gücendirir (1403'teki gibi)", () => {
  let d = oyun("harac-birak");
  const p = d.oyuncu;
  d.harac[p].bizans = d.gun;
  const once = {
    gazi: d.sehzadeler[p].mesruiyet.gazi,
    hafiza: d.aktorler.bizans.hafiza[p],
    gelir: M.gelirDokumu(d, veri, p).toplam,
  };
  const r = M.oyna(d, veri, elci(d, p, "bizans", "haracBirak"));
  assert.ok(r.sonuc.tamam, r.sonuc.hata);
  d = r.durum;
  assert.equal(M.haracAlan(d, "bizans"), null);
  assert.equal(d.sehzadeler[p].mesruiyet.gazi, once.gazi + M.HARAC.birakGazi);
  assert.equal(d.aktorler.bizans.hafiza[p], once.hafiza + M.HARAC.birakHafiza);
  assert.ok(M.gelirDokumu(d, veri, p).toplam < once.gelir);
});

test("haraç: haraç ödeyen komşuya akın haracı keser", () => {
  let d = oyun("harac-akin");
  const p = d.oyuncu;
  d.harac[p].bizans = d.gun;
  const akin = gecerliEylemler(d, veri, p).find((e) => e.tip === "akin" && e.hedef === "bizans");
  if (!akin) return; // bu tohumda Bizans akın hedefi değilse kural sınanamaz
  d = M.oyna(d, veri, akin).durum;
  assert.equal(M.haracAlan(d, "bizans"), null);
  assert.ok(d.gunluk.some((g) => g.tip === "harac_kesildi" && g.veri.neden === "akin"));
});

test("haraç: eski kayıtta alan yoktur; boş olarak, baştan oynanan oyunla aynı sırada eklenir", () => {
  const d = oyun("harac-kayit");
  const eski = structuredClone(d);
  delete eski.harac;
  kaydiGuncelle(eski);
  assert.deepEqual(eski.harac, Object.fromEntries(veri.sehzadeSirasi.map((p) => [p, {}])));
  assert.deepEqual(Object.keys(eski), Object.keys(d));
  assert.deepEqual(M.durumSorunlari(eski, veri), []);
});
