import assert from "node:assert/strict";
import { test } from "node:test";
import { M, veri } from "./fetret-veri.mjs";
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
