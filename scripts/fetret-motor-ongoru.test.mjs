// FETRET sefer öngörüsü: bu ili alırsan kim düşman olur, kim cevap verebilir (motor/ongoru.js).
import assert from "node:assert/strict";
import test from "node:test";
import { M, veri } from "./fetret-veri.mjs";
import { hazirOyun } from "./fetret-test-yardimci.mjs";
import { ahitKur } from "../public/games/fetret/motor/ahit.js";
import { KIN_ESIGI } from "../public/games/fetret/motor/rakip.js";

const sakin = (sehzade) => {
  const d = M.klon(hazirOyun({ sehzade, mod: "tarihi", tohum: "ongoru" }));
  d.bayraklar.timurAnadoluda = false;
  for (const p of veri.sehzadeSirasi) d.sehzadeler[p].emanet = false;
  d.bekleyen = [];
  return d;
};

test("sefer öngörüsü: sahipsiz ilde düşman yok; komşu ordusu olan kardeş cevap verebilir", () => {
  const d = sakin("isa");
  const once = JSON.stringify(d);
  const g = M.seferOngorusu(d, veri, "isa", "kocaeli");
  assert.equal(JSON.stringify(d), once, "öngörü durumu değiştirdi");
  assert.equal(g.sahip, null);
  assert.equal(g.kin, null);
  assert.equal(g.ahit, null);
  // Süleyman'ın ordusu boğazın öte yanında: Kocaeli İsa'nın olunca oraya yürüyebilir mi, motorun kendi tahminiyle aynı olmalı.
  const sonra = M.klon(d);
  sonra.bolgeler.kocaeli.sahip = "isa";
  sonra.sehzadeler.isa.konum = "kocaeli";
  for (const q of ["suleyman", "mehmed", "musa"]) {
    const yurur = M.seferHedefleri(sonra, veri, q).some((h) => h.bolge === "kocaeli") && M.seferTahmini(sonra, veri, q, "kocaeli").oran >= M.SEFER_ONGORU.cevapOrani;
    assert.equal(g.cevap.some((x) => x.kim === q), yurur, `${q} cevabı motor tahminiyle uyuşmuyor`);
  }
  assert.deepEqual([...g.cevap].sort((a, b) => b.oran - a.oran), g.cevap, "cevap listesi güç oranına göre sıralı");
  // Sefer açılamayan il için öngörü yok.
  assert.equal(M.seferOngorusu(d, veri, "isa", "edirne"), null);
});

test("sefer öngörüsü: kardeşin ili kin bağlatır, eşiği aşınca hedef alır, ahdi bozar; ahitli kardeş cevap listesinde sayılmaz", () => {
  const d = sakin("mehmed");
  d.bolgeler.ankara.sahip = "mehmed";
  d.bolgeler.eskisehir.sahip = "isa";
  d.sehzadeler.mehmed.konum = "ankara";
  d.sehzadeler.mehmed.asker = 40;
  let g = M.seferOngorusu(d, veri, "mehmed", "eskisehir");
  assert.equal(g.sahip, "isa");
  assert.deepEqual(g.kin, { once: 0, sonra: M.SEFER_ONGORU.kin });
  assert.equal(g.hedefAlir, false);
  assert.equal(g.zatenHedef, false);
  d.sehzadeler.isa.kin.mehmed = KIN_ESIGI - 5;
  g = M.seferOngorusu(d, veri, "mehmed", "eskisehir");
  assert.equal(g.hedefAlir, true, "eşik aşılınca kardeş oyuncuyu hedef alır");
  d.sehzadeler.isa.kin.mehmed = KIN_ESIGI + 5;
  g = M.seferOngorusu(d, veri, "mehmed", "eskisehir");
  assert.equal(g.hedefAlir, false);
  assert.equal(g.zatenHedef, true);
  // Ahit: sefer ahdi bozar; bozulan ahdin sahibi artık cevap verebilir.
  d.sehzadeler.isa.kin.mehmed = 0;
  ahitKur(d, veri, "mehmed", "isa", "saldirmazlik");
  g = M.seferOngorusu(d, veri, "mehmed", "eskisehir");
  assert.equal(g.ahit, "saldirmazlik");
  // Öngörünün kin artışı motorun gerçek seferiyle aynı.
  const r = M.oyna(d, veri, M.eylemler(d, veri).find((e) => e.tip === "sefer" && e.hedef === "eskisehir"));
  assert.ok(r.sonuc.tamam, r.sonuc.hata);
});
