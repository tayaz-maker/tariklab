import assert from "node:assert/strict";
import { test } from "node:test";
import { M, veri } from "./fetret-veri.mjs";
import { sadakatBaslat } from "../public/games/fetret/motor/sadakat.js";
import { garnizonToplami, muharebeToplami } from "../public/games/fetret/motor/savas.js";

test("Savaş ve kuşatma tahminleri dökümsüz de aynı, hesap duruma ve zara dokunmaz", () => {
  const d = M.yeniOyun(veri, { sehzade: "mehmed", mod: "alternatif", tohum: "tahmin" });
  d.kusatmalar.bursa = { kim: "mehmed", baslangic: d.tur, icerde: "isa", ilerleme: 0 };
  d.bolgeler.bursa.sahip = "isa";
  d.sehzadeler.isa.konum = "bursa";
  d.sehzadeler.mehmed.mesruiyet.gazi = 0;
  d.sehzadeler.mehmed.mesruiyet.hanedan = 0;
  const once = JSON.stringify(d);
  for (const il of veri.bolgeSirasi) {
    assert.equal(garnizonToplami(d, veri, il), M.garnizonGucu(d, veri, il).toplam);
    for (const p of veri.sehzadeSirasi) {
      for (const rol of ["saldiran", "savunan", "kusatan", "yardim", "huruc"]) {
        assert.equal(muharebeToplami(d, veri, p, il, rol), M.muharebeGucu(d, veri, p, il, rol).toplam);
      }
      const tam = M.seferTahmini(d, veri, p, il);
      const kisa = M.seferTahmini(d, veri, p, il, null, false);
      assert.ok(tam.kalemler.saldiri.length > 0);
      assert.deepEqual(kisa, { ...tam, kalemler: null });
    }
  }
  assert.equal(JSON.stringify(d), once);
});

test("Sadakat hesabı kalemleri tek tek yuvarlar, tutsağın payını yuvarlamadan yarıya indirir", () => {
  const d = M.yeniOyun(veri, { sehzade: "isa", mod: "alternatif", tohum: "sadakat" });
  Object.assign(d.sehzadeler.isa, { durum: "tutsak", tutan: "mehmed", asker: 0 });
  d.sehzadeler.suleyman.akce = -4;
  d.sehzadeler.musa.kan = 2;
  const toplu = structuredClone(d);
  sadakatBaslat(toplu, veri);
  assert.equal(toplu.rng, d.rng);
  let kesir = false;
  for (const p of veri.sehzadeSirasi) {
    for (const id of veri.aktorSirasi) {
      const { toplam, kalemler } = M.sadakatDokumu(d, veri, id, p);
      assert.equal(M.sadakatHedefi(d, veri, id, p), toplam);
      assert.equal(toplu.aktorler[id].sadakat[p], Math.round(toplam));
      if (p !== "isa") continue;
      const ilk = kalemler.filter((k) => k.m.k !== "d.sadakat.zincirdeBirSehzade").reduce((t, k) => t + k.deger, 0);
      assert.equal(toplam, Math.max(0, Math.min(100, ilk / 2)));
      if (Math.abs(Math.round(toplam * 10) - toplam * 10) > 0.49) kesir = true;
    }
  }
  assert.ok(kesir);
});
