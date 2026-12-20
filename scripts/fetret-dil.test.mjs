// FETRET dil altyapısı: üç sözlük (TR kaynak, EN, PL) eşit ve eksiksizdir; çeviri çekirdeği ve ipucu kalıpları.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { KOK, M, veri } from "./fetret-veri.mjs";
import {
  DILLER,
  KAYNAK_DIL,
  ceviriciOlustur,
  sozlukSorunlari,
  yerTutucular,
} from "../public/games/fetret/motor/cekirdek/ceviri.js";

const sozlukler = Object.fromEntries(
  DILLER.map((d) => [d, JSON.parse(readFileSync(resolve(KOK, "dil", `${d}.json`), "utf8"))]),
);

test("sözlükler: üç dil aynı anahtarları taşır; boş değer, uyuşmayan yer tutucu ve eksik çoğul biçimi yoktur", () => {
  assert.deepEqual(DILLER, ["tr", "en", "pl"]);
  assert.equal(KAYNAK_DIL, "tr");
  assert.deepEqual(sozlukSorunlari(sozlukler), []);
  const sayi = Object.keys(sozlukler.tr).length;
  assert.ok(sayi >= 70);
  for (const d of DILLER) assert.equal(Object.keys(sozlukler[d]).length, sayi, d);
});

test("sözlük denetimi: eksik anahtar, fazla anahtar, boş metin, yer tutucu farkı ve eksik çoğul biçimi yakalanır", () => {
  const boz = (degistir) => {
    const k = JSON.parse(JSON.stringify(sozlukler));
    degistir(k);
    return sozlukSorunlari(k).join("|");
  };
  assert.match(
    boz((k) => delete k.pl["etki.akce"]),
    /pl: eksik anahtar etki\.akce/,
  );
  assert.match(
    boz((k) => (k.en["etki.yeni"] = "x")),
    /en: kaynak dilde olmayan anahtar etki\.yeni/,
  );
  assert.match(
    boz((k) => (k.en["etki.akce"] = " ")),
    /en: etki\.akce boş/,
  );
  assert.match(
    boz((k) => (k.pl["etki.kin"] = "{kim}: uraza")),
    /pl: etki\.kin yer tutucuları kaynakla uyuşmuyor \(-n\)/,
  );
  assert.match(
    boz((k) => (k.en["etki.kin"] = "{kim} {n} {x}")),
    /en: etki\.kin yer tutucuları kaynakla uyuşmuyor \(\+x\)/,
  );
  assert.match(
    boz((k) => delete k.pl["sure.yil"].few),
    /pl: sure\.yil çoğul biçimi eksik \(few\)/,
  );
  assert.match(
    boz((k) => (k.en["sure.yil"].cok = "x")),
    /en: sure\.yil bilinmeyen çoğul kategorisi cok/,
  );
  assert.match(
    boz((k) => delete k.en),
    /en: sözlük yok/,
  );
  assert.deepEqual(yerTutucular("{b} ve {a}, yine {a}"), ["a", "b"]);
});

test("çevirici: yer tutucular dolar; çoğul dilin kuralıyla seçilir; sayı dilin biçimiyle yazılır", () => {
  const tr = ceviriciOlustur(sozlukler, "tr");
  const en = ceviriciOlustur(sozlukler, "en");
  const pl = ceviriciOlustur(sozlukler, "pl");
  assert.equal(tr.t("etki.akce", { n: tr.isaretli(-5) }), "−5 akçe");
  assert.equal(en.t("etki.bolge.baskasi", { il: "Bursa", kim: "İsa" }), "Bursa passes to İsa");
  const yil = (c, n) => c.t("sure.yil", { n, adet: n });
  assert.deepEqual(
    [1, 2, 5].map((n) => yil(tr, n)),
    ["1 yıl", "2 yıl", "5 yıl"],
  );
  assert.deepEqual(
    [1, 2, 5].map((n) => yil(en, n)),
    ["1 year", "2 years", "5 years"],
  );
  assert.deepEqual(
    [1, 2, 5, 22].map((n) => yil(pl, n)),
    ["1 rok", "2 lata", "5 lat", "22 lata"],
  );
  // Çoğul, sayının mutlak değerine bakar (−2 bölük).
  assert.equal(en.t("etki.asker", { n: en.isaretli(-1), adet: -1 }), "−1 company of soldiers");
  assert.equal(pl.t("etki.asker", { n: pl.isaretli(-2), adet: -2 }), "−2 oddziały wojska");
  assert.equal(tr.isaretli(0.25), "+0,25");
  assert.equal(en.isaretli(0.25), "+0.25");
  assert.equal(tr.sayi(Number.NaN), "–");
});

test("çevirici: eksik anahtar Türkçeye, o da yoksa anahtara düşer ve kaydedilir; bilinmeyen dil Türkçedir", () => {
  const yarim = { tr: { "a.b": "Türkçe {n}" }, en: {}, pl: {} };
  const en = ceviriciOlustur(yarim, "en");
  assert.equal(en.t("a.b", { n: 3 }), "Türkçe 3");
  assert.equal(en.t("yok.boyle"), "yok.boyle");
  assert.deepEqual([...en.eksikler].sort(), ["a.b", "yok.boyle"]);
  assert.equal(en.var("a.b"), true);
  assert.equal(en.var("yok.boyle"), false);
  assert.equal(ceviriciOlustur(sozlukler, "de").dil, "tr");
  const tam = ceviriciOlustur(sozlukler, "pl");
  tam.t("etki.kacis");
  assert.equal(tam.eksikler.size, 0);
});

test("karar adları: tablodaki her kararın üç dilde adı vardır; Türkçesi oyun verisiyle aynıdır", () => {
  for (const id of veri.kararSirasi) {
    for (const d of DILLER) assert.ok(sozlukler[d][`karar.${id}`], `${d}: karar.${id}`);
    assert.equal(sozlukler.tr[`karar.${id}`], veri.karar[id].ad, id);
  }
  for (const m of M.MESRUIYET) for (const d of DILLER) assert.ok(sozlukler[d][`mesruiyet.${m}`]);
  for (const alan of M.ETKEN_ALANLARI)
    for (const d of DILLER) assert.ok(sozlukler[d][`etken.alan.${alan}`]);
});

test("ipucu kalıpları: etki dilindeki her anahtarın üç dilde kalıbı vardır; kartlardaki her etki eksiksiz çevrilir", async () => {
  // parcalar.js DOM'a yalnız çağrı anında dokunur; etki metinleri saf işlevlerdir.
  const { etkiParcalari } = await import("../public/games/fetret/arayuz/parcalar.js");
  const { dilKur, eksikCeviriler } = await import("../public/games/fetret/arayuz/dil.js");
  // Görünmez etkiler (bayrak) dışında her etki anahtarı en az bir sözlük anahtarıyla karşılanır.
  const karsilik = (anahtar) =>
    Object.keys(sozlukler.tr).some(
      (k) => k === `etki.${anahtar}` || k.startsWith(`etki.${anahtar}.`),
    );
  const ozel = {
    bayrak: null,
    hafiza: "etki.hatir",
    bolge: "etki.bolge.sana",
    aktorTaraf: "etki.taraf.sana",
    etken: "etken.rozet",
    evlilik: "aile.etki.evlilik",
    rehine: "aile.etki.rehine",
    aileEkle: "aile.etki.ekle",
    aileOlum: "aile.etki.olum",
  };
  for (const anahtar of M.ETKI_ANAHTARLARI) {
    if (ozel[anahtar] === null) continue;
    assert.ok(
      ozel[anahtar] ? sozlukler.tr[ozel[anahtar]] : karsilik(anahtar),
      `etki anahtarı ${anahtar} için kalıp yok`,
    );
  }
  const etkiler = [];
  for (const id of veri.kartSirasi) {
    for (const sec of veri.kart[id].secenekler)
      etkiler.push(sec.etki, sec.zar?.etki, sec.zar?.yoksa);
  }
  for (const id of veri.hedefSirasi) etkiler.push(veri.hedef[id].odul);
  const cikti = {};
  for (const d of DILLER) {
    dilKur(sozlukler, d);
    cikti[d] = etkiler.filter(Boolean).map((e) => etkiParcalari(veri, e).map((x) => x.metin));
    assert.deepEqual(eksikCeviriler(), [], `${d}: eksik çeviri`);
    for (const satir of cikti[d])
      for (const metin of satir)
        assert.ok(!/\{[a-z_]+\}/i.test(metin), `${d}: dolmamış yer tutucu: ${metin}`);
  }
  // Üç dil aynı sayıda parça üretir; Türkçe çıktı bilinen biçimdedir.
  assert.deepEqual(
    cikti.en.map((x) => x.length),
    cikti.tr.map((x) => x.length),
  );
  assert.deepEqual(
    cikti.pl.map((x) => x.length),
    cikti.tr.map((x) => x.length),
  );
  dilKur(sozlukler, "tr");
  const ornek = {
    akce: -5,
    asker: 2,
    mesruiyet: { halk: 3 },
    etken: { guvenli_yollar: 360 },
    gecikme: { gun: 60, kart: "olay_koylu_sikayeti" },
  };
  assert.deepEqual(
    etkiParcalari(veri, ornek).map((x) => x.metin),
    [
      "−5 akçe",
      "+2 bölük asker",
      "Halk +3",
      "Güvenli yollar: Gelir +%8 (1 yıl)",
      "Karşılığı sonradan gelebilir",
    ],
  );
  dilKur(sozlukler, "en");
  assert.deepEqual(
    etkiParcalari(veri, ornek).map((x) => x.metin),
    [
      "−5 akçe",
      "+2 companies of soldiers",
      "Commoners +3",
      "Güvenli yollar: Income +8% (1 year)",
      "Consequences may follow later",
    ],
  );
  dilKur(sozlukler, "pl");
  assert.deepEqual(
    etkiParcalari(veri, ornek).map((x) => x.metin),
    [
      "−5 akcze",
      "+2 oddziały wojska",
      "Lud +3",
      "Güvenli yollar: Dochód +8% (1 rok)",
      "Skutki mogą nadejść później",
    ],
  );
  dilKur(sozlukler, "tr");
});

test("dil yükleme: yalnız kaynak dil ve seçilen dil indirilir (öbür sözlük boşuna inmez)", async () => {
  const { dilYukle, t, dilKur } = await import("../public/games/fetret/arayuz/dil.js");
  const okunan = [];
  const oku = async (ad) => {
    okunan.push(ad);
    return sozlukler[ad.replace(".json", "")];
  };
  assert.equal(await dilYukle(oku, { sorgu: "" }), "tr");
  assert.deepEqual(okunan, ["tr.json"], "Türkçe oyunda yalnız Türkçe");
  okunan.length = 0;
  assert.equal(await dilYukle(oku, { sorgu: "?dil=pl" }), "pl");
  assert.deepEqual(okunan, ["tr.json", "pl.json"]);
  assert.equal(t("harita.kartus.baslik"), "Rumelia i Anatolia");
  okunan.length = 0;
  const depo = { getItem: (k) => (k === "tariklab.fetret.dil" ? "en" : null), setItem() {} };
  assert.equal(await dilYukle(oku, { sorgu: "", depo }), "en");
  assert.deepEqual(okunan, ["tr.json", "en.json"]);
  dilKur(sozlukler, "tr");
});
