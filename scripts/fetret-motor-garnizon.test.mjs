// FETRET sahipsiz il garnizonu: sahipsiz il boş değildir (hisar erleri ve yerli halk); alan ordunun kaybı güç oranına bağlıdır.
import assert from "node:assert/strict";
import test from "node:test";
import { M, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun } from "./fetret-test-yardimci.mjs";
import { SAHIPSIZ, garnizonGucu, seferYap } from "../public/games/fetret/motor/savas.js";

const oyun = (asker) => {
  const d = M.klon(hazirOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "garnizon" }));
  d.bayraklar.timurAnadoluda = false;
  for (const p of veri.sehzadeSirasi) d.sehzadeler[p].emanet = false;
  d.bekleyen = [];
  // Mehmed Ankara'nın komşusu Bozok'tadır (Ankara ailesinin kasabası, burada Mehmed'in elinde).
  d.bolgeler.bozok.sahip = "mehmed";
  Object.assign(d.sehzadeler.mehmed, { konum: "bozok", asker });
  return d;
};

test("sahipsiz ilin garnizonu surdan, taban nöbetçiden ve yerli halktan oluşur; yıkım halkı azaltır", () => {
  const d = oyun(30);
  for (const [id, b] of Object.entries(d.bolgeler)) {
    if (b.sahip || b.asi) continue;
    const g = garnizonGucu(d, veri, id);
    const il = veri.bolge[id];
    // Merkezde (kök il) ailenin sahipsiz kasabalarının halkı da kaleye sığınır.
    const aile = veri.bolgeSirasi.filter((x) => veri.bolge[x].kok === il.kok);
    const insan = il.kok === id ? aile.filter((x) => x === id || (!d.bolgeler[x].sahip && !d.bolgeler[x].asi)).reduce((t, x) => t + veri.bolge[x].insan, 0) : il.insan;
    const beklenen = b.kale * SAHIPSIZ.sur + SAHIPSIZ.taban + insan * SAHIPSIZ.halk * (1 - 0.08 * b.yikim);
    assert.ok(Math.abs(g.toplam - beklenen) < 0.06, `${id}: ${g.toplam} ~ ${beklenen}`);
    assert.equal(g.kalemler.length, 2, `${id}: iki kalem (hisar erleri, yerli halk); sahipsiz ilde kale himayesi yok`);
    assert.ok(Math.abs(g.kalemler.reduce((t, k) => t + k.deger, 0) - g.toplam) < 0.11, `${id}: kalemler toplamı verir`);
  }
  assert.ok(!d.bolgeler.ankara.sahip, "Ankara oyun başında sahipsiz");
  const once = garnizonGucu(d, veri, "ankara").toplam;
  assert.ok(once >= 22, `Ankara garnizonu ciddi bir kuvvet (${once})`);
  d.bolgeler.ankara.yikim = 3;
  assert.ok(garnizonGucu(d, veri, "ankara").toplam < once, "yıkım yerli halkı azaltır");
});

test("zayıf ordu sahipsiz Ankara'yı alamaz; alan ordunun kaybı güç oranına göre değişir", () => {
  const zayif = oyun(14);
  const r1 = seferYap(zayif, veri, "mehmed", "ankara");
  assert.ok(r1.tamam);
  assert.equal(r1.tip, "yerel");
  assert.equal(r1.kazandi, false, `14 bölük Ankara'yı alamaz (oran ${r1.oran})`);
  assert.ok(!zayif.bolgeler.ankara.sahip, "il sahipsiz kaldı");
  assert.ok(zayif.sehzadeler.mehmed.asker < 14, "bozgun kayıp yazdı");
  assert.deepEqual(degismezler(zayif, veri), []);

  const kayipOrani = (asker) => {
    const d = oyun(asker);
    const r = seferYap(d, veri, "mehmed", "ankara");
    assert.equal(r.kazandi, true, `${asker} bölük Ankara'yı alır (oran ${r.oran})`);
    assert.equal(d.bolgeler.ankara.sahip, "mehmed");
    assert.deepEqual(degismezler(d, veri), []);
    return { kayip: 1 - d.sehzadeler.mehmed.asker / asker, oran: r.oran };
  };
  const basabas = kayipOrani(36);
  const ezici = kayipOrani(120);
  assert.ok(basabas.kayip > ezici.kayip, `başa baş alış daha pahalı (${basabas.kayip} > ${ezici.kayip})`);
  // Kayıp ilin payıyla ölçeklenir (Ankara, ailesinin yarıdan biraz fazlasıdır).
  const pay = veri.bolge.ankara.pay;
  assert.ok(basabas.kayip <= SAHIPSIZ.kayipTavan * pay + 0.02 && ezici.kayip >= SAHIPSIZ.kayipTaban * pay - 0.02, "kayıp taban ile tavan arasında");
});
