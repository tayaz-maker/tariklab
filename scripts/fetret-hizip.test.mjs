// FETRET hizipler: tavır, talebin açılması, karşılanması ve düşmesi. Her test tek bir kuralı sınar.
import assert from "node:assert/strict";
import test from "node:test";
import { M, SEHZADELER, ham, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun, kararlariKapat } from "./fetret-test-yardimci.mjs";
import { talepKarsila, talepleriIsle } from "../public/games/fetret/motor/hizip.js";
import { gecerliEylemler } from "../public/games/fetret/motor/eylemler.js";
import { kaydiGuncelle } from "../public/games/fetret/motor/kayit.js";

const yapilabilir = (d) => (p) => gecerliEylemler(d, veri, p);

test("hizip verisi: dört hizip dört meşruiyet çubuğuna denk gelir; her talep var olan bir karara bağlıdır", () => {
  assert.deepEqual(veri.hizipSirasi, M.MESRUIYET);
  for (const id of veri.hizipSirasi) {
    const h = veri.hizip[id];
    assert.ok(h.talepSirasi.length >= 2, id);
    for (const t of h.talepSirasi) assert.ok(veri.karar[h.talep[t].eylem.tip], `${id}/${t}`);
  }
  // Veri denetimi bozuk talebi yakalar.
  const bozuk = structuredClone(ham);
  bozuk.oyun.hizipler[0].talepler[0].eylem.tip = "yok";
  assert.ok(M.veriDenetle(bozuk).some((x) => x.includes("bilinmeyen karar")));
});

test("hizip tavrı: 60 ve üstü sadık, 35 altı huzursuz, arası kararsız", () => {
  assert.equal(M.hizipTavri(60), "sadik");
  assert.equal(M.hizipTavri(59.9), "kararsiz");
  assert.equal(M.hizipTavri(35), "kararsiz");
  assert.equal(M.hizipTavri(34.9), "huzursuz");
});

test("talep olasılığı: hoşnutsuz hizip daha sık ister; olasılık sınırlar içinde kalır", () => {
  assert.ok(M.talepOlasiligi(20) > M.talepOlasiligi(50));
  assert.ok(M.talepOlasiligi(50) > M.talepOlasiligi(80));
  assert.equal(M.talepOlasiligi(50), M.HIZIP.tabanOlasilik);
  assert.equal(M.talepOlasiligi(0), M.HIZIP.enCokOlasilik);
  assert.equal(M.talepOlasiligi(100), M.HIZIP.enAzOlasilik);
});

test("talep: karşılayan iş talebi kapatır ve hizbin çubuğunu yükseltir", () => {
  const d = hazirOyun({ sehzade: "suleyman", tohum: "hizip-suleyman" });
  const p = d.oyuncu;
  d.sehzadeler[p].mesruiyet.ulema = 40;
  d.talepler.push({
    hizip: "ulema",
    kim: p,
    talep: "divan",
    gun: d.gun,
    bitis: d.gun + M.HIZIP.talepSuresi,
  });
  assert.equal(
    M.hizipDurumu(d, veri, p).find((x) => x.id === "ulema").talep.kalan,
    M.HIZIP.talepSuresi,
  );
  // İlgisiz iş talebi kapatmaz.
  assert.deepEqual(talepKarsila(d, veri, p, { tip: "vergi" }), []);
  assert.equal(d.talepler.length, 1);
  const sonuc = talepKarsila(d, veri, p, { tip: "divan" });
  assert.equal(sonuc.length, 1);
  assert.equal(d.talepler.length, 0);
  assert.equal(d.sehzadeler[p].mesruiyet.ulema, 40 + M.HIZIP.odul);
  assert.equal(d.gunluk.at(-1).tip, "talep_karsilandi");
});

test("talep: eser ve kişi türü daraltması işler", () => {
  const vakif = veri.hizip.ulema.talep.vakif;
  assert.ok(M.talepKarsilar(veri, vakif, { tip: "imar", eser: "vakif", bolge: "bursa" }));
  assert.ok(!M.talepKarsilar(veri, vakif, { tip: "imar", eser: "han", bolge: "bursa" }));
  const ihsan = veri.hizip.gazi.talep.ihsan;
  assert.ok(M.talepKarsilar(veri, ihsan, { tip: "lutuf", aktor: "evrenos" }));
  assert.ok(!M.talepKarsilar(veri, ihsan, { tip: "lutuf", aktor: "candarli_ali" }));
});

test("talep: süresi dolan talep düşer ve hizbin çubuğunu indirir", () => {
  const d = hazirOyun({ sehzade: "mehmed", tohum: "hizip-mehmed" });
  const p = d.oyuncu;
  d.sehzadeler[p].mesruiyet.halk = 50;
  d.talepler.push({
    hizip: "halk",
    kim: p,
    talep: "han",
    gun: d.gun - M.HIZIP.talepSuresi,
    bitis: d.gun,
  });
  // Yeni talep açılmasın diye bütün hizipler yakın zamanda talep etmiş sayılır.
  for (const q of SEHZADELER)
    d.talepGunleri[q] = Object.fromEntries(M.MESRUIYET.map((m) => [m, d.gun]));
  talepleriIsle(d, veri, { yapilabilir: yapilabilir(d) });
  assert.equal(d.talepler.length, 0);
  assert.equal(d.sehzadeler[p].mesruiyet.halk, 50 + M.HIZIP.ceza);
  assert.equal(d.gunluk.at(-1).tip, "talep_dustu");
});

test("talep: yalnız yapılabilir iş istenir; ayda en çok bir, aynı anda en çok iki talep açılır; ana zar değişmez", () => {
  const d = hazirOyun({ sehzade: "suleyman", tohum: "hizip-suleyman" });
  const p = d.oyuncu;
  for (const m of M.MESRUIYET) d.sehzadeler[p].mesruiyet[m] = 5; // en yüksek talep olasılığı
  const rng = d.rng;
  let acilan = 0;
  for (let ay = 0; ay < 40 && acilan < M.HIZIP.enCokAcik; ay++) {
    const once = M.acikTalepler(d, p).length;
    talepleriIsle(d, veri, { yapilabilir: yapilabilir(d) });
    const sonra = M.acikTalepler(d, p).length;
    assert.ok(sonra - once <= 1, "ayda birden çok talep açıldı");
    acilan = sonra;
  }
  assert.equal(acilan, M.HIZIP.enCokAcik);
  for (const t of M.acikTalepler(d, p)) {
    const tanim = veri.hizip[t.hizip].talep[t.talep];
    assert.equal(t.bitis - t.gun, M.HIZIP.talepSuresi);
    assert.ok(tanim, "talep tanımsız");
  }
  // Tavan doluyken yeni talep açılmaz.
  for (let ay = 0; ay < 10; ay++) talepleriIsle(d, veri, { yapilabilir: yapilabilir(d) });
  assert.equal(M.acikTalepler(d, p).length, M.HIZIP.enCokAcik);
  assert.equal(d.rng, rng, "talep zarı oyunun ana zar dizisini değiştirdi");
});

test("talep: sürgün ve tutsak şehzadeden talep edilmez; ölenin talebi silinir", () => {
  const d = hazirOyun({ sehzade: "isa", tohum: "hizip-isa" });
  const p = d.oyuncu;
  for (const m of M.MESRUIYET) d.sehzadeler[p].mesruiyet[m] = 5;
  d.sehzadeler[p].durum = "surgun";
  for (let ay = 0; ay < 30; ay++) talepleriIsle(d, veri, { yapilabilir: yapilabilir(d) });
  assert.equal(M.acikTalepler(d, p).length, 0);
  d.talepler.push({ hizip: "gazi", kim: p, talep: "akin", gun: d.gun, bitis: d.gun + 90 });
  d.sehzadeler[p].hayatta = false;
  talepleriIsle(d, veri, { yapilabilir: yapilabilir(d) });
  assert.equal(M.acikTalepler(d, p).length, 0);
});

test("talep: oyun içinde açılır, durum her gün tutarlı kalır ve kayıttan aynen geri gelir", () => {
  let d = hazirOyun({ sehzade: "mehmed", tohum: 77 });
  let gorulen = 0;
  for (let i = 0; i < 900 && !d.sonuc; i++) {
    d = M.gunuIlerlet(d, veri).durum;
    d = kararlariKapat(d);
    gorulen = Math.max(gorulen, d.talepler.length);
    if (i % 30 === 0) assert.deepEqual(degismezler(d), [], `gün ${d.gun}`);
  }
  assert.ok(gorulen > 0, "900 günde hiç talep açılmadı");
  const geri = JSON.parse(JSON.stringify(d));
  assert.deepEqual(geri.talepler, d.talepler);
  // Eski kayıt: hizip alanları yoksa boş olarak eklenir.
  const eski = JSON.parse(JSON.stringify(d));
  delete eski.talepler;
  delete eski.talepGunleri;
  kaydiGuncelle(eski);
  assert.deepEqual(eski.talepler, []);
  assert.deepEqual(eski.talepGunleri, {});
  assert.deepEqual(Object.keys(eski), Object.keys(d));
});
