// FETRET tetikli olaylar: tarih aralığı koşulu ve koşulu tuttuğu gün kendiliğinden gelen olaylar.
// İçerik bu aşamada yoktur (tarihî olayların günleri kaynaklı veriden gelecek); motor sınama kartlarıyla sınanır.
import assert from "node:assert/strict";
import test from "node:test";
import { M, ham, veri } from "./fetret-veri.mjs";
import { kararlariKapat } from "./fetret-test-yardimci.mjs";
import { tarihtenGune } from "../public/games/fetret/motor/cekirdek/gun.js";
import { kosulSaglar } from "../public/games/fetret/motor/kosul.js";
import { gunIsleIc } from "../public/games/fetret/motor/tur.js";

const sinamaKarti = (ek = {}) => ({
  id: "sinama_tetik",
  baslik: "Sınama olayı",
  metin: "Bu kart yalnız sınama içindir; oyunun verisinde yer almaz, tarih iddiası taşımaz.",
  etiket: "tarihte_olan",
  kaynak: ["TDV-FETRET"],
  kaynakNotu: "Sınama kartı; oyun verisinde yoktur.",
  olay: true,
  zorunlu: true,
  kosul: { tarih: ["1402-09-10", "1402-09-20"], sehzade: ["suleyman", "mehmed"] },
  secenekler: [
    { id: "kurgu", metin: "Kurgu yolu seçtin.", etiket: "alternatif", etki: { akce: -5 }, yz: 50 },
    {
      id: "tarih",
      metin: "Tarihteki yolu seçtin.",
      etiket: "tarihte_olan",
      etki: { akce: 5 },
      yz: 0,
    },
  ],
  tema: "tarih",
  ...ek,
});
const veriyle = (kart) =>
  M.veriHazirla({ ...ham, kartlar: { ...ham.kartlar, kartlar: [...ham.kartlar.kartlar, kart] } });
const sorunlar = (kart) =>
  M.veriDenetle({
    ...ham,
    kartlar: { ...ham.kartlar, kartlar: [...ham.kartlar.kartlar, kart] },
  }).join("|");

/** Açılış kararlarını kapatır ve `hedef` gününe dek ilerler; sınama kartı çıkarsa durur. */
function ilerle(d, v, hedef) {
  let guvenlik = 0;
  while (d.gun < hedef && !d.sonuc && guvenlik++ < 400) {
    if (d.bekleyen.some((b) => b.kart === "sinama_tetik")) break;
    d = d.bekleyen.length ? kararlariKapat(d) : M.gunuIlerlet(d, v).durum;
  }
  return d;
}

test("tarih koşulu: gün esaslıdır; ay ve yıl kısaltması o ayın ve yılın tamamını kapsar", () => {
  const d = M.yeniOyun(veri, { sehzade: "suleyman", mod: "tarihi", tohum: "tarih-kosul" });
  const dene = (gun, tarih) => kosulSaglar({ ...d, gun }, veri, "suleyman", { tarih });
  const aralik = ["1403-01-05", "1403-02-28"];
  assert.equal(dene(tarihtenGune(1403, 1, 4), aralik), false);
  assert.equal(dene(tarihtenGune(1403, 1, 5), aralik), true);
  assert.equal(dene(tarihtenGune(1403, 2, 28), aralik), true);
  assert.equal(dene(tarihtenGune(1403, 3, 1), aralik), false);
  assert.equal(dene(tarihtenGune(1403, 3, 1), ["1403-03", "1403-03"]), true);
  assert.equal(dene(tarihtenGune(1403, 3, 31), ["1403-03", "1403-03"]), true);
  assert.equal(dene(tarihtenGune(1403, 4, 1), ["1403-03", "1403-03"]), false);
  assert.equal(dene(tarihtenGune(1404, 12, 31), ["1403", "1404"]), true);
  assert.equal(dene(tarihtenGune(1405, 1, 1), ["1403", "1404"]), false);
});

test("tarih verisi: bozuk, ters ve oyun takvimi dışındaki aralık veri hatasıdır; tetikli olay koşulsuz olamaz, mtth taşımaz", () => {
  const kosullu = (tarih) => sorunlar(sinamaKarti({ kosul: { tarih } }));
  assert.equal(sorunlar(sinamaKarti()), "");
  assert.match(kosullu(["1403-02-01", "1403-01-01"]), /tarih \[başlangıç, bitiş\]/);
  assert.match(kosullu(["1401-01-01", "1403-01-01"]), /tarih \[başlangıç, bitiş\]/);
  assert.match(kosullu(["1403-01-01", "1415-01-01"]), /tarih \[başlangıç, bitiş\]/);
  assert.match(kosullu(["bahar", "1403-01-01"]), /tarih \[başlangıç, bitiş\]/);
  assert.match(kosullu("1403-01-01"), /tarih \[başlangıç, bitiş\]/);
  assert.match(sorunlar(sinamaKarti({ kosul: {} })), /tetikli olay koşulsuz olamaz/);
  assert.match(sorunlar(sinamaKarti({ mtth: 400 })), /tetikli olay \(zorunlu\) mtth taşımaz/);
  assert.match(sorunlar(sinamaKarti({ agirlik: 2 })), /olay kartında agirlik kullanılmaz/);
});

test("tetikli olay: aralığın ilk günü oyuncuya karar olarak gelir, bir kez gelir; koşula uymayan şehzadeye gelmez", () => {
  const v = veriyle(sinamaKarti());
  let d = M.yeniOyun(v, { sehzade: "suleyman", mod: "tarihi", tohum: "tetik-1" });
  d = ilerle(d, v, tarihtenGune(1402, 9, 9));
  assert.equal(d.gun, tarihtenGune(1402, 9, 9));
  assert.ok(!d.olayGunleri.suleyman?.sinama_tetik, "aralıktan önce gelmez");
  d = M.gunuIlerlet(kararlariKapat(d), v).durum;
  assert.equal(d.gun, tarihtenGune(1402, 9, 10));
  assert.ok(
    d.bekleyen.some((b) => b.kart === "sinama_tetik"),
    "aralığın ilk günü gelir",
  );
  assert.equal(d.olayGunleri.suleyman.sinama_tetik, d.gun);
  assert.equal(d.olayGunleri.musa?.sinama_tetik, undefined, "Musa koşulda yok");
  // Karar verilir; aralık sürse de ikinci kez gelmez.
  while (d.bekleyen.length) {
    const b = d.bekleyen[0];
    d = M.kararVer(d, v, b.kart === "sinama_tetik" ? "tarih" : b.secenekler[0]).durum;
  }
  for (let i = 0; i < 5; i++) {
    d = M.gunuIlerlet(d, v).durum;
    assert.ok(!d.bekleyen.some((b) => b.kart === "sinama_tetik"));
    while (d.bekleyen.length) d = M.kararVer(d, v, d.bekleyen[0].secenekler[0]).durum;
  }
  assert.equal(
    d.gunluk.filter(
      (g) => g.tip === "kart" && g.veri.kart === "sinama_tetik" && g.kim === "suleyman",
    ).length,
    1,
  );
});

test("tetikli olay: oyuncunun önünde karar beklese de sıraya girer (dönüm noktası kaçmaz)", () => {
  const v = veriyle(
    sinamaKarti({ kosul: { tarih: ["1402-09-02", "1402-09-02"], sehzade: ["suleyman"] } }),
  );
  // Açılış kararları kapatılmadan bir gün ilerlenir: aralık tek gündür.
  const d = M.yeniOyun(v, { sehzade: "suleyman", mod: "tarihi", tohum: "tetik-2" });
  assert.ok(d.bekleyen.length > 0, "açılışta bekleyen karar var");
  const k = M.klon(d);
  gunIsleIc(k, v);
  assert.equal(k.gun, tarihtenGune(1402, 9, 2));
  assert.equal(k.bekleyen.at(-1).kart, "sinama_tetik");
  assert.ok(k.bekleyen.length > d.bekleyen.length);
});

test("tetikli olay, rakip: tarihî kipte tarihteki seçimi yapar; alternatif kipte yapay zekâ ağırlığıyla seçer", () => {
  const v = veriyle(sinamaKarti());
  const secim = (mod) => {
    let d = M.yeniOyun(v, { sehzade: "isa", mod, tohum: `tetik-rakip-${mod}` });
    d = ilerle(d, v, tarihtenGune(1402, 9, 12));
    const satirlar = d.gunluk.filter((g) => g.tip === "kart" && g.veri.kart === "sinama_tetik");
    assert.deepEqual(
      satirlar.map((g) => g.kim).sort(),
      ["mehmed", "suleyman"],
      "iki rakibe gelir, İsa'ya ve Musa'ya gelmez",
    );
    assert.ok(satirlar.every((g) => g.gizli === true));
    assert.equal(
      d.bekleyen.filter((b) => b.kart === "sinama_tetik").length,
      0,
      "oyuncuya (İsa) karar düşmez",
    );
    return [...new Set(satirlar.map((g) => g.veri.secim))];
  };
  assert.deepEqual(secim("tarihi"), ["tarih"]);
  // Alternatif kipte ağırlık 50'ye 0: kurgu yolu seçilir.
  assert.deepEqual(secim("alternatif"), ["kurgu"]);
});

test("tetikli olay: koşul aralık boyunca hiç tutmazsa olay gelmez (aralık kapanınca düşer)", () => {
  // Musa açılışta hükümdar değildir: hükümdar koşullu olay aralık içinde tutmaz.
  const v = veriyle(
    sinamaKarti({
      kosul: { tarih: ["1402-09-10", "1402-09-20"], sehzade: ["musa"], durum: "hukumdar" },
    }),
  );
  let d = M.yeniOyun(v, { sehzade: "musa", mod: "tarihi", tohum: "tetik-3" });
  assert.notEqual(d.sehzadeler.musa.durum, "hukumdar");
  d = ilerle(d, v, tarihtenGune(1402, 10, 5));
  assert.equal(d.olayGunleri.musa?.sinama_tetik, undefined);
  assert.ok(!d.gunluk.some((g) => g.veri?.kart === "sinama_tetik"));
});
