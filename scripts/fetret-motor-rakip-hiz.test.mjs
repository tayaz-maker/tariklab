import assert from "node:assert/strict";
import test from "node:test";
import { M, SEHZADELER, veri } from "./fetret-veri.mjs";
import { gucPaylari, gucPuani, yasayanlar } from "../public/games/fetret/motor/durum.js";
import { gelirToplami, giderToplami } from "../public/games/fetret/motor/ekonomi.js";
import { eylemAyni, eylemUygulaIc, gecerliEylemler } from "../public/games/fetret/motor/eylemler.js";
import { talepPrimi } from "../public/games/fetret/motor/hizip.js";
import { divanBaglami, divanPuani, eylemAnahtari, yzDivanEylemi } from "../public/games/fetret/motor/rakip.js";
import { zarAralik } from "../public/games/fetret/motor/rng.js";

test("gelir ve gider toplamları dökümle aynıdır, yeni karar önceki fiyatı kullanmaz", () => {
  for (const p of SEHZADELER) {
    const d = M.yeniOyun(veri, { sehzade: p });
    const s = d.sehzadeler[p];
    for (const halk of [0, 47, 100]) {
      s.mesruiyet.halk = halk;
      const c = divanBaglami(d, veri, p);
      const gelir = M.gelirDokumu(d, veri, p).toplam;
      const gider = M.giderDokumu(d, veri, p).toplam;
      assert.equal(gelirToplami(d, veri, p), gelir);
      assert.equal(giderToplami(d, veri, p), gider);
      assert.equal(c.fiyat.lutuf, M.eylemBedeli(d, veri, p, { tip: "lutuf" }));
      if (s.durum === "hukumdar") {
        assert.equal(c.ucretli.net, gelir - gider);
        assert.equal(c.ucretli.fiyat, M.ucretliBedeli(d, veri, p));
      }
    }
  }
});

test("her karar sınıfı tam listedeki aynı sırayı ve aynı eylemleri korur", () => {
  for (const p of SEHZADELER) {
    const d = M.yeniOyun(veri, { sehzade: p });
    const s = d.sehzadeler[p];
    for (const degis of [{}, { divan: 0 }, { divan: 4, akce: 100 }, { durum: "tutsak" }]) {
      Object.assign(s, degis);
      const hepsi = gecerliEylemler(d, veri, p);
      const baglam = divanBaglami(d, veri, p);
      for (const sinif of ["ordu", "divan", "serbest"]) {
        const beklenen = hepsi.filter((e) => veri.karar[e.tip].sinif === sinif);
        const liste = gecerliEylemler(d, veri, p, { sinif, baglam: sinif === "divan" ? baglam : null });
        assert.deepEqual(liste, beklenen);
      }
    }
  }
});

test("rakibin seçimi ve zar sayacı, tam listedeki her adaya sırayla zar atılmasıyla aynıdır", () => {
  for (const p of SEHZADELER) {
    const d = M.yeniOyun(veri, { sehzade: p, tohum: "divan-sirasi" });
    const diger = structuredClone(d);
    const liste = gecerliEylemler(d, veri, p);
    const haric = new Set(liste.filter((e) => e.tip === "elci").slice(0, 2).map(eylemAnahtari));
    const baglam = divanBaglami(d, veri, p);
    let secilen = null;
    let en = 4;
    for (const e of liste) {
      if (veri.karar[e.tip].sinif !== "divan" || haric.has(eylemAnahtari(e))) continue;
      const puan = divanPuani(d, veri, p, e, baglam) + talepPrimi(d, veri, p, e) + zarAralik(d, 0, 4);
      if (puan > en) {
        en = puan;
        secilen = e;
      }
    }
    assert.deepEqual(yzDivanEylemi(diger, veri, p, haric), secilen);
    assert.deepEqual(diger, d);
  }
});

test("eylem doğrulaması anahtar sırasından bağımsızdır, eksik ve fazla alanları reddeder", () => {
  const d = M.yeniOyun(veri, { sehzade: "suleyman" });
  const once = structuredClone(d);
  const e = gecerliEylemler(d, veri, d.oyuncu).find((a) => a.tip === "elci" && a.tur === "hediye");
  assert.ok(e);
  const sirali = { guc: e.guc, tur: e.tur, tip: e.tip };
  assert.ok(eylemAyni(e, sirali));
  for (const h of [{ tip: "elci", tur: e.tur }, { ...e, uye: null }, { ...e, guc: "yok" }]) {
    assert.equal(eylemUygulaIc(d, veri, d.oyuncu, h).tamam, false);
    assert.deepEqual(d, once);
  }
  assert.ok(eylemUygulaIc(d, veri, d.oyuncu, sirali).tamam);
});

test("güç payı her hamlede yeniden hesaplanır, tutsak ve ölü şehzade pay almaz", () => {
  const d = M.yeniOyun(veri, { sehzade: "mehmed" });
  const denetle = () => {
    const toplam = yasayanlar(d).reduce((t, q) => t + gucPuani(d, veri, q), 0);
    const paylar = gucPaylari(d, veri);
    for (const p of SEHZADELER) {
      const beklenen = toplam > 0 ? gucPuani(d, veri, p) / toplam : 0;
      assert.equal(paylar[p], beklenen);
      assert.equal(divanBaglami(d, veri, p).paylar[p], beklenen);
    }
  };
  denetle();
  d.sehzadeler.mehmed.asker += 15;
  d.bolgeler.bursa.sahip = "mehmed";
  d.sehzadeler.isa.durum = "tutsak";
  d.sehzadeler.musa.hayatta = false;
  denetle();
  for (const p of SEHZADELER) d.sehzadeler[p].hayatta = false;
  denetle();
});
