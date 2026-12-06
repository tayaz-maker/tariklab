// FETRET dönem sonu: tarihe uygunluk, sapma sayımı ve epilog (araştırma verisiyle eşleşme).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { KOK, M, ham, veri } from "./fetret-veri.mjs";
import { veriDenetle } from "../public/games/fetret/motor/veri.js";

const kronoloji = JSON.parse(
  readFileSync(resolve(KOK, "../../../docs/fetret/data/kronoloji.json"), "utf8"),
).kayitlar;

test("epilog: oyundaki kayıtlar araştırma verisindeki 'kapsam: epilog' kayıtlarıyla birebir eşleşir", () => {
  const kaynak = kronoloji.filter((r) => r.kapsam === "epilog");
  assert.equal(veri.epilog.length, kaynak.length);
  assert.ok(veri.epilog.length >= 5);
  for (const e of veri.epilog) {
    const r = kaynak.find((x) => x.id === e.id);
    assert.ok(r, `${e.id}: araştırma verisinde yok`);
    assert.equal(e.tarih, r.tarih.deger);
    assert.equal(e.kesinlik, r.tarih.kesinlik);
    assert.equal(e.ozet, r.ozet.tr);
    assert.equal(e.guven, r.guven);
    assert.deepEqual(e.baslik, r.baslik);
    assert.equal(e.farkliAnlatim, (r.farkliAnlatimlar ?? []).length);
    assert.deepEqual(
      e.atif,
      r.ttk.atiflar.map((a) => a.yer),
    );
  }
  // Tarih sırasındadır ve hiçbiri oyun döneminin içinde değildir.
  const yillar = veri.epilog.map((e) => e.tarih);
  assert.deepEqual(yillar, yillar.toSorted());
  for (const e of veri.epilog) assert.ok(Number(e.tarih.slice(0, 4)) >= 1415);
});

test("epilog verisi denetlenir: güvensiz, atıfsız ya da dönem içi kayıt reddedilir", () => {
  for (const boz of [
    (e) => (e.guven = "D"),
    (e) => (e.atif = []),
    (e) => (e.tarih = "1409-05"),
    (e) => (e.ozet = "kısa"),
  ]) {
    const bozuk = structuredClone(ham);
    boz(bozuk.tarih.epilog[0]);
    assert.ok(
      veriDenetle(bozuk).some((s) => s.startsWith("epilog ")),
      "bozuk epilog kaydı geçti",
    );
  }
  const bos = structuredClone(ham);
  delete bos.tarih.epilog;
  assert.ok(veriDenetle(bos).some((s) => s.includes("epilog")));
});

test("dönem sonu: uygunluk yüzdesi tutan ölçütün toplam ölçüte oranıdır; sayım sapma dökümüyle tutar", () => {
  for (const [sehzade, mod] of [
    ["mehmed", "tarihi"],
    ["isa", "alternatif"],
    ["suleyman", "esnek"],
  ]) {
    const d = M.botOyunu(veri, { sehzade, mod, tohum: "donem" });
    const o = M.donemSonu(d, veri);
    const sapmalar = M.tarihtenSapma(d, veri);
    assert.equal(o.sonuc, d.sonuc.durum);
    assert.equal(o.sayim.hayat + o.sayim.toprak + o.sayim.olay, sapmalar.length);
    assert.equal(o.uygunluk.tutan, Math.max(0, o.uygunluk.toplam - sapmalar.length));
    assert.equal(o.uygunluk.yuzde, Math.round((100 * o.uygunluk.tutan) / o.uygunluk.toplam));
    assert.ok(o.uygunluk.yuzde >= 0 && o.uygunluk.yuzde <= 100);
    assert.equal(o.tarihiKazanan, "mehmed");
    assert.equal(o.kazananAyni, d.sonuc.kazanan === "mehmed");
    assert.equal(o.epilog.length, veri.epilog.length);
  }
});

test("dönem sonu: tarihin izinden giden oyun, tarihten kopan oyundan daha yüksek uygunluk alır", () => {
  // Aynı durumda bir kardeşi "tarihte ölmüştü ama yaşıyor" kılmak uygunluğu düşürür.
  const d = M.botOyunu(veri, { sehzade: "mehmed", mod: "tarihi", tohum: "donem-uygun" });
  const once = M.donemSonu(d, veri).uygunluk;
  const e = structuredClone(d);
  const degisen = veri.sehzadeSirasi.find((p) => p !== "mehmed");
  e.sehzadeler[degisen].hayatta = !e.sehzadeler[degisen].hayatta;
  const sonra = M.donemSonu(e, veri).uygunluk;
  assert.equal(sonra.toplam, once.toplam);
  assert.equal(Math.abs(sonra.tutan - once.tutan), 1);
});
