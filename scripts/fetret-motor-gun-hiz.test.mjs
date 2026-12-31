import assert from "node:assert/strict";
import test from "node:test";
import { M, veri } from "./fetret-veri.mjs";
import { kararlariKapat } from "./fetret-test-yardimci.mjs";
import { gunIsleIc } from "../public/games/fetret/motor/tur.js";
import { gunNedenleri, mevsimIzi } from "../public/games/fetret/motor/cekirdek/mevsim-koprusu.js";

test("daily transitions preserve the input and the bytes of a fully cloned save", () => {
  let d = M.yeniOyun(veri, { sehzade: "mehmed", tohum: "gun-kopyasi" });
  for (let i = 0; i < 100; i++) {
    d = kararlariKapat(d);
    const once = JSON.stringify(d);
    const tam = M.klon(d);
    const bas = d.gunluk.length;
    gunIsleIc(tam, veri);
    const r = M.gunuIlerlet(d, veri);
    assert.equal(r.sonuc.tamam, true);
    assert.notEqual(d.gunluk, r.durum.gunluk);
    assert.equal(JSON.stringify(d), once);
    assert.equal(JSON.stringify(r.durum), JSON.stringify(tam));
    assert.deepEqual(gunNedenleri(mevsimIzi(d, bas), mevsimIzi(tam, bas)), gunNedenleri(mevsimIzi(d), mevsimIzi(tam)));
    d = r.durum;
  }
});
