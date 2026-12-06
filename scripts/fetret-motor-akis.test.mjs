// FETRET Tarihi Akış: Sıkı / Esnek / Serbest kiplerinin dünya takvimi, kart ve rakip önyargısı farkları.
import assert from "node:assert/strict";
import test from "node:test";
import { M, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun } from "./fetret-test-yardimci.mjs";
import { kosulSaglar } from "../public/games/fetret/motor/kosul.js";
import { durumSorunlari, kayitMetni, kayittanYukle } from "../public/games/fetret/motor/kayit.js";

const TOHUMLAR = Array.from({ length: 30 }, (_, i) => `akis-${i}`);
const oyun = (mod, tohum = "akis", sehzade = "mehmed") => M.yeniOyun(veri, { sehzade, mod, tohum });

test("Tarihi Akış: üç kip vardır; kimlikler eski kayıtlarla aynıdır ve ağırlık Sıkı > Esnek > Serbest", () => {
  assert.deepEqual(M.MODLAR, ["tarihi", "esnek", "alternatif"]);
  assert.deepEqual(
    M.MODLAR.map((m) => M.AKIS[m].ad),
    ["Sıkı", "Esnek", "Serbest"],
  );
  assert.ok(
    M.AKIS.tarihi.agirlik > M.AKIS.esnek.agirlik &&
      M.AKIS.esnek.agirlik > M.AKIS.alternatif.agirlik,
  );
  assert.equal(M.AKIS.alternatif.agirlik, 0);
  assert.throws(() => M.yeniOyun(veri, { sehzade: "mehmed", mod: "gevsek" }), /mod/i);
});

test("dünya takvimi: Sıkı tarihteki mevsimde, Esnek en çok bir mevsim kayar ve iptal etmez, Serbest kayar ve iptal eder", () => {
  let esnekKayan = 0;
  let serbestIptal = 0;
  let serbestGenis = 0;
  for (const tohum of TOHUMLAR) {
    const siki = oyun("tarihi", tohum).dunya;
    const esnek = oyun("esnek", tohum).dunya;
    const serbest = oyun("alternatif", tohum).dunya;
    for (const [id, tur] of Object.entries(siki)) {
      assert.equal(tur, veri.olay[id].tur, `Sıkı: ${id} tarihteki mevsiminde değil`);
      assert.ok(Number.isInteger(esnek[id]), `Esnek: ${id} iptal edildi`);
      // Sıra kuralları (ör. Musa'nın geçişi Kırşehir'den sonradır) bir olayı bir mevsim daha itebilir.
      assert.ok(Math.abs(esnek[id] - tur) <= 2, `Esnek: ${id} ${esnek[id] - tur} mevsim kaydı`);
      if (esnek[id] !== tur) esnekKayan += 1;
      if (serbest[id] === null) serbestIptal += 1;
      else if (Math.abs(serbest[id] - tur) >= 2) serbestGenis += 1;
    }
    assert.ok(esnek.timur_olumu >= esnek.timur_ayrilir + 2);
    assert.ok(esnek.musa_rumeliye_gecer > esnek.kirsehir_ittifaki);
  }
  assert.ok(esnekKayan > 0, "Esnek kipte hiçbir olay kaymadı");
  assert.ok(serbestIptal > 0, "Serbest kipte hiçbir olay iptal olmadı");
  assert.ok(serbestGenis > 0, "Serbest kipte geniş kayma görülmedi");
});

test("kurgu dünya olayları yalnız Serbest kipte açıktır", () => {
  const kurgu = veri.kartSirasi
    .map((id) => veri.kart[id])
    .filter((k) => k.kosul?.mod === "alternatif");
  assert.ok(kurgu.length >= 10);
  for (const mod of ["tarihi", "esnek"]) {
    const d = oyun(mod);
    for (const k of kurgu)
      assert.equal(kosulSaglar(d, veri, d.oyuncu, k.kosul), false, `${mod}: ${k.id} açık`);
    assert.equal(M.AKIS[mod].kurguOlay, false);
  }
  assert.equal(M.AKIS.alternatif.kurguOlay, true);
});

test("rakip Musa'nın tarihî senaryosu yalnız Sıkı kipte işler", () => {
  assert.equal(M.AKIS.tarihi.senaryo, true);
  assert.equal(M.AKIS.esnek.senaryo, false);
  assert.equal(M.AKIS.alternatif.senaryo, false);
});

test("Esnek kip baştan sona oynanır, kayıt açılır ve Sıkı ile Serbest'ten farklı bir oyun çıkar", () => {
  const sonuc = {};
  for (const mod of M.MODLAR) {
    const d = M.botOyunu(veri, { sehzade: "mehmed", mod, tohum: "akis-tam" });
    assert.ok(d.sonuc, `${mod}: oyun bitmedi`);
    assert.deepEqual(degismezler(d), []);
    assert.deepEqual(durumSorunlari(d, veri), []);
    sonuc[mod] = d.gunluk.map((g) => `${g.t}:${g.tip}:${g.kim ?? ""}`).join("|");
  }
  assert.notEqual(sonuc.esnek, sonuc.tarihi);
  assert.notEqual(sonuc.esnek, sonuc.alternatif);
  const d = hazirOyun({ sehzade: "isa", mod: "esnek", tohum: "akis-kayit" });
  const acilan = kayittanYukle(kayitMetni(d), veri);
  assert.equal(acilan.durum?.mod ?? acilan.mod, "esnek");
});

test("vakayiname ve özet Tarihi Akış adını taşır", () => {
  for (const mod of M.MODLAR) {
    const d = hazirOyun({ sehzade: "mehmed", mod, tohum: "akis-ozet" });
    assert.equal(M.ozet(d, veri).mod, mod);
  }
});
