// FETRET rastgele olay şeması: küme, kurgu kuralı, yazım sınırları ve kartların görsel alanı.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { M, ham, veri } from "./fetret-veri.mjs";
import { OLAY_KUMELERI, OLAY_KUME_HEDEFI, veriDenetle } from "../public/games/fetret/motor/veri.js";

const oku = (yol) => JSON.parse(readFileSync(new URL(`../${yol}`, import.meta.url), "utf8"));
const katalog = oku("docs/fetret/data/olay_gorselleri.json");
// Kılavuzun rastgele olay bölümü (§9).
const kilavuz = readFileSync(
  new URL("../docs/fetret/KART_KILAVUZU.md", import.meta.url),
  "utf8",
).split("## 9. Rastgele olaylar")[1];
const kartlar = veri.kartSirasi.map((id) => veri.kart[id]);
const rastgele = kartlar.filter((k) => k.olay && !k.zorunlu);
const toplam = (x) => Object.values(x ?? {}).reduce((a, n) => a + Math.abs(n), 0);

test("rastgele olay: her biri bir kümededir, kurgudur ve tarih iddiası taşımaz; her kümede en az beş örnek vardır", () => {
  assert.deepEqual(Object.keys(OLAY_KUME_HEDEFI), OLAY_KUMELERI);
  for (const k of rastgele) {
    assert.ok(OLAY_KUMELERI.includes(k.kume), k.id);
    assert.deepEqual(k.kaynak, ["KURGU"], k.id);
    assert.equal(k.etiket, "alternatif", k.id);
    assert.ok(!k.tarihRef && !k.celiski, k.id);
    assert.ok(
      k.secenekler.every((s) => s.etiket === "alternatif"),
      k.id,
    );
  }
  for (const kume of OLAY_KUMELERI) {
    const sayi = rastgele.filter((k) => k.kume === kume).length;
    assert.ok(sayi >= 5, `${kume}: ${sayi} örnek`);
    // Kılavuz her küme için beş örnek kimliği verir; hepsi havuzda vardır.
    const satir = kilavuz.split("\n").find((s) => s.startsWith(`| \`${kume}\` |`));
    const ornekler = [...satir.matchAll(/`(olay_[a-z0-9_]+)`/g)].map((m) => m[1]);
    assert.equal(ornekler.length, 5, kume);
    for (const id of ornekler) assert.equal(veri.kart[id]?.kume, kume, id);
  }
  // Küme taşıyan kart rastgele olaydır; tetikli tarihî halka küme taşımaz.
  assert.ok(kartlar.filter((k) => k.kume).every((k) => k.olay && !k.zorunlu));
});

test("rastgele olay yazım sınırları: yeni örnekler kılavuzdaki sınırların içindedir", () => {
  const yeni = rastgele.filter((k) => k.kaynakNotu.includes("Döneme uygun genel bir durumu"));
  // 34 örnek (sürüm 2) + 85 olay (sürüm 3, faz B: 50 rastgele, 35 kişisel).
  assert.equal(yeni.length, 119);
  // Kılavuzdaki hedef sayılar tutar.
  for (const [kume, hedef] of Object.entries(OLAY_KUME_HEDEFI)) assert.ok(rastgele.filter((k) => k.kume === kume).length >= hedef, kume);
  for (const k of yeni) {
    assert.ok(k.mtth >= 2400 && k.mtth <= 3200, `${k.id}: mtth`);
    assert.ok(k.gorsel?.startsWith("genel."), `${k.id}: genel görsel`);
    // Saray dili (kılavuz §10): anlatı en çok 280 karakter, düğme adı en çok 60.
    assert.ok(k.metin.length <= 280, `${k.id}: metin ${k.metin.length}`);
    for (const s of k.secenekler) assert.ok(s.metin.length <= 60, `${k.id}/${s.id}: düğme`);
    for (const s of k.secenekler) {
      const e = s.etki;
      assert.ok(Math.abs(e.akce ?? 0) <= 8 && Math.abs(e.asker ?? 0) <= 3, `${k.id}/${s.id}`);
      for (const n of Object.values(e.mesruiyet ?? {}))
        assert.ok(Math.abs(n) <= 4, `${k.id}/${s.id}`);
      for (const n of Object.values(e.hafiza ?? {})) assert.ok(Math.abs(n) <= 6, `${k.id}/${s.id}`);
      // Bedelsiz kazanç yok: yalnız artı etki taşıyan seçenek bulunmaz (zar hariç).
      const artilar = [
        e.akce,
        e.asker,
        ...Object.values(e.mesruiyet ?? {}),
        ...Object.values(e.hafiza ?? {}),
      ].filter((n) => n > 0);
      const eksiler = [
        e.akce,
        e.asker,
        ...Object.values(e.mesruiyet ?? {}),
        ...Object.values(e.hafiza ?? {}),
      ].filter((n) => n < 0);
      const kucuk = toplam(e.mesruiyet) + Math.abs(e.akce ?? 0) <= 1;
      assert.ok(
        !artilar.length || eksiler.length || kucuk || e.tedbir,
        `${k.id}/${s.id}: bedelsiz kazanç`,
      );
      if ((e.akce ?? 0) <= -4)
        assert.ok(s.kosul?.enAz?.akce >= -e.akce || k.secenekler.some((x) => !x.kosul), k.id);
    }
  }
});

test("görsel alanı: kimlik katalogdadır; kr.* görseli kartın kendi kaydıdır; katalogdaki eksik listeleri günceldir", () => {
  const bilinen = new Set([...katalog.kr, ...katalog.genel]);
  for (const k of kartlar.filter((x) => x.gorsel)) {
    assert.ok(bilinen.has(k.gorsel), `${k.id}: ${k.gorsel}`);
    if (k.gorsel.startsWith("kr.")) assert.ok(k.tarihRef.includes(k.gorsel), k.id);
  }
  for (const id of katalog.donusmeyen) assert.ok(bilinen.has(id), id);
  // Her kronoloji sahnesi ya bir kartta kullanılır ya da "kartBekleyen" listesindedir (ikisi birden olmaz).
  for (const id of katalog.kr)
    assert.equal(
      kartlar.some((k) => k.gorsel === id),
      !katalog.kartBekleyen.kr.includes(id),
      id,
    );
  for (const id of katalog.kartBekleyen.kr) assert.ok(katalog.kr.includes(id), id);
  // Katalogdaki her sahnenin dosyası vardır; yeniden çizim bekleyenler katalogda değildir.
  for (const id of [...bilinen])
    for (const ek of ["", "~sm"])
      assert.ok(existsSync(`public/games/fetret/varlik/olay/${id}${ek}.webp`), `${id}${ek}`);
  for (const id of [...katalog.istenen.kr, ...katalog.istenen.genel])
    assert.ok(!bilinen.has(id), id);
  assert.deepEqual(
    katalog.gorselsizKartlar,
    kartlar.filter((k) => !k.gorsel).map((k) => k.id),
  );
  const bagli = new Set(kartlar.flatMap((k) => k.tarihRef ?? []));
  assert.deepEqual(
    katalog.sahnesiOlmayanKayitlar,
    [...bagli].filter((r) => !katalog.kr.includes(r)).sort(),
  );
  const bozuk = structuredClone(ham);
  const b = (id) => bozuk.kartlar.kartlar.find((k) => k.id === id);
  b("olay_firar").kume = "yok";
  b("olay_korsan").kaynak = ["TDV-FETRET"];
  b("gelibolu_masasi").kume = "saray";
  b("olay_gomu").gorsel = "kr.camurlu";
  b("olay_ruya").gorsel = "resim.png";
  const sorunlar = veriDenetle(bozuk);
  for (const [id, parca] of [
    ["olay_firar", "kume"],
    ["olay_korsan", "KURGU"],
    ["gelibolu_masasi", "yalnız rastgele olayda"],
    ["olay_gomu", "tarihRef kayıtlarından"],
    ["olay_ruya", "gorsel"],
  ])
    assert.ok(
      sorunlar.some((x) => x.includes(id) && x.includes(parca)),
      `${id}: ${parca}`,
    );
});

test("oyuncunun olay tavanı: rakipler eski hızda, oyuncu daha sık; uzun sessizlikte olay yakında gelir", () => {
  const d = M.yeniOyun(veri, { sehzade: "mehmed", tohum: "tavan" });
  const rakip = veri.sehzadeSirasi.find((p) => p !== d.oyuncu);
  assert.equal(M.olayTavani(d, rakip), M.OLAY.tavanGun, "rakibin tavanı değişmez (denge)");
  assert.ok(M.OLAY.oyuncuTavanGun < M.OLAY.tavanGun && M.OLAY.sessizTavanGun < M.OLAY.oyuncuTavanGun);
  d.gun = 40;
  d.olayGunleri[d.oyuncu] = { x: 10 };
  assert.equal(M.olayTavani(d, d.oyuncu), M.OLAY.oyuncuTavanGun);
  d.gun = 10 + M.OLAY.sessizlikGun;
  assert.equal(M.olayTavani(d, d.oyuncu), M.OLAY.sessizTavanGun, "sessizlik eşiğinde tavan kısalır");
  // Tavan olasılığı sınırlar: sessizlikte günün olay olasılığı belirgin biçimde artar.
  const hepsi = rastgele.filter((k) => k.mtth).map((k) => k.mtth);
  assert.ok(M.olayOlasiligi(hepsi, M.OLAY.sessizTavanGun) > 3 * M.olayOlasiligi(hepsi, M.OLAY.oyuncuTavanGun));
});

test("sıklık tavanı: havuz büyüdükçe günün olay olasılığı tavanı aşmaz; küçük havuzda tavan etkisizdir", () => {
  const tavan = M.OLAY.tavanGun;
  // Küçük havuz: toplam hız tavanın altında, olasılık değişmez.
  assert.equal(M.olayOlasiligi([2400, 3000]), M.toplamOlasilik([2400, 3000]));
  // Bütün rastgele olaylar birden uygunsa bile olasılık, `tavanGun` günde bir olayın olasılığıdır.
  const hepsi = rastgele.filter((k) => k.mtth).map((k) => k.mtth);
  assert.ok(
    M.toplamOlasilik(hepsi) > M.gunlukOlasilik(tavan),
    "havuz tavanı aşacak kadar büyük olmalı",
  );
  assert.equal(M.olayOlasiligi(hepsi), M.gunlukOlasilik(tavan));
  // Havuz iki katına çıksa da olasılık aynı kalır: hacim sıklığı değil çeşidi artırır.
  assert.equal(M.olayOlasiligi([...hepsi, ...hepsi]), M.olayOlasiligi(hepsi));
});
