// FETRET tarihî olay zincirleri: kartların kronoloji kayıtlarına bağı (tarihRef), "Tarihte" notu,
// gün esaslı tetik ve Sıkı kipte rakibin tarihteki seçimi.
import assert from "node:assert/strict";
import test from "node:test";
import { M, ham, veri } from "./fetret-veri.mjs";
import { hazirOyun, mevsimGecir } from "./fetret-test-yardimci.mjs";
import { guncelTarihVerisi } from "./fetret-sema-kronoloji.mjs";
import { veriDenetle } from "../public/games/fetret/motor/veri.js";

// docs/fetret/04-icerik-plani.md §2: 1402-1405 zincirlerinin (A, B, C, D) dayandığı kayıtlar.
const PLAN_1402_1405 = [
  ...[
    "ankara_savasi",
    "ankara_esirler",
    "sehzadelerin_kacisi",
    "suleyman_bursada",
    "bursa_yagmasi",
    "suleyman_rumeliye_gecer",
    "mehmed_ruma_cekilir",
    "isa_bursaya_yerlesir",
  ],
  ...[
    "beyliklerin_ihyasi",
    "timur_yarliklari",
    "izmirin_alinmasi",
    "bayezid_olumu",
    "bayezid_olum_sebebi",
    "bayezid_defni",
    "musa_serbest",
    "timur_ayrilir",
    "timur_olumu",
  ],
  ...[
    "suleyman_rumeli_diplomasisi",
    "gelibolu_antlasmasi",
    "gelibolu_hukumleri",
    "rehineler",
    "manuel_doner",
    "stefan_belgrad",
  ],
  ...[
    "mehmed_germiyan",
    "ulubat",
    "mehmed_bursaya_girer",
    "isa_donusu",
    "isa_olumu",
    "mehmed_dulkadir_nisani",
    "suleyman_bursayi_alir",
    "ankaranin_alinmasi",
    "cuneyd_aydin",
  ],
].map((x) => `kr.${x}`);

// §2: 1405-1410 halkalarının (E zinciri ve F zincirinin 1410'a kadarki kısmı) dayandığı kayıtlar.
const PLAN_1406_1410 = [
  ...[
    "ali_pasa_vakfiyesi",
    "ali_pasa_olumu",
    "ali_pasa_halefi",
    "yenisehir",
    "mehmed_karaman_germiyan",
  ],
  ...[
    "mehmed_musa_anlasmasi",
    "musa_eflaka_gecer",
    "suleyman_bati_anadolu",
    "musa_ilk_destekciler",
  ],
  ...["yanbolu", "suleyman_rumeliye_doner", "kosmidion", "edirne_1410", "sikke_unvanlar"],
].map((x) => `kr.${x}`);

// §2: 1411-1413 halkalarının (F zincirinin sonu, G ve H zincirleri) dayandığı kayıtlar.
const PLAN_1411_1413 = [
  ...["hasan_aga", "suleyman_olumu", "musa_culus", "musa_siyaseti", "silivri_antlasmasi"],
  ...["istanbul_kusatmasi_1411", "orhan_meselesi", "sirbistan_seferleri", "fazlullah", "incegiz"],
  ...["incegiz_sonrasi", "ittifak_1413", "son_gecis", "camurlu", "karaman_bursa", "musa_adamlari"],
  ...["musa_defni", "mehmed_edirne_culus"],
].map((x) => `kr.${x}`);

const kartlar = veri.kartSirasi.map((id) => veri.kart[id]);

test("kronoloji dizini araştırma verisiyle aynıdır (üretici betik güncel)", () => {
  const { ham: dosya, yeni, dizin } = guncelTarihVerisi();
  assert.equal(dosya, yeni, "node scripts/fetret-sema-kronoloji.mjs çalıştırılmalı");
  assert.equal(Object.keys(veri.kronoloji).length, dizin.length);
  assert.ok(dizin.every((k) => k.kapsam !== "epilog"));
});

test("tarihRef: her bağ kronolojide vardır; plandaki 1402-1405 kayıtlarının hepsine en az bir kart bağlıdır", () => {
  const bagli = new Set();
  for (const k of kartlar)
    for (const r of k.tarihRef ?? []) {
      assert.ok(veri.kronoloji[r], `${k.id}: ${r}`);
      bagli.add(r);
    }
  assert.deepEqual(
    PLAN_1402_1405.filter((r) => !bagli.has(r)),
    [],
  );
  assert.deepEqual(
    PLAN_1406_1410.filter((r) => !bagli.has(r)),
    [],
  );
  assert.deepEqual(
    PLAN_1411_1413.filter((r) => !bagli.has(r)),
    [],
  );
  // Kurgu kart tarih kaydına bağlanamaz; bağlandığı kayıtta kaynaklar ayrışan tarihî kart bunu söyler.
  for (const k of kartlar.filter((x) => x.tarihRef)) {
    assert.ok(!k.kaynak.includes("KURGU"), k.id);
    if (k.etiket === "tarihte_olan" && k.tarihRef.some((r) => veri.kronoloji[r].farkliAnlatim > 0))
      assert.equal(k.celiski, true, k.id);
  }
  const bozuk = structuredClone(ham);
  bozuk.kartlar.kartlar.find((k) => k.id === "t1_kacis_yolu").tarihRef = ["kr.yok_boyle_kayit"];
  assert.ok(veriDenetle(bozuk).some((s) => s.includes("t1_kacis_yolu") && s.includes("tarihRef")));
});

test("Tarihte notu: güven en zayıf kayıttan gelir; C güven rivayettir; bağsız tarihî kart 'tamamlayıcı'dır; kurgu kartta not yoktur", () => {
  const not = M.tarihNotu(veri, "gelibolu_masasi");
  assert.equal(not.durum, "kayitli");
  assert.deepEqual(
    not.kayitlar.map((k) => k.id),
    ["kr.gelibolu_antlasmasi", "kr.gelibolu_hukumleri"],
  );
  assert.equal(not.guven, "B");
  assert.equal(not.farkli, true);
  assert.ok(not.kayitlar.every((k) => k.atif.length > 0 && k.ozet.length > 20));
  const rivayet = M.tarihNotu(veri, "t1_elciler_geliboluda");
  assert.equal(rivayet.guven, "C");
  assert.equal(rivayet.rivayet, true);
  // TTK kaynağı doğrulanamayan kayıt da rivayettir.
  assert.equal(M.tarihNotu(veri, "manuel_dondu").rivayet, true);
  const bagsiz = kartlar.find((k) => k.etiket === "tarihte_olan" && !k.tarihRef);
  assert.equal(M.tarihNotu(veri, bagsiz.id).durum, "tamamlayici");
  assert.equal(M.tarihNotu(veri, "olay_bereketli_hasat"), null);
});

test("yeni zincir halkaları gün esaslıdır: doğru şehzadeye, tarih aralığında, bir kez gelir", () => {
  const yeni = kartlar.filter((k) => /^t\d+_/.test(k.id));
  assert.equal(yeni.filter((k) => k.id.startsWith("t1_")).length, 9);
  assert.equal(yeni.filter((k) => k.id.startsWith("t2_")).length, 1);
  assert.equal(yeni.filter((k) => k.id.startsWith("t3_")).length, 4);
  for (const k of yeni) {
    assert.equal(k.olay && k.zorunlu, true, k.id);
    assert.ok(k.kosul.tarih && k.kosul.sehzade?.length, k.id);
    // TTK kaynağı zorunludur; tek istisna, bağlandığı kaydın TTK kaynağı doğrulanamamış olmasıdır (rivayet).
    const dogrulanamadi = k.tarihRef.every((r) => veri.kronoloji[r].ttk === "dogrulanamadi");
    assert.ok(dogrulanamadi || k.kaynak.some((a) => a.startsWith("TTK-")), `${k.id}: TTK kaynağı`);
    assert.ok(
      k.secenekler.some((x) => !x.kosul),
      k.id,
    );
  }
  // Süleyman'la ilk iki mevsim: kendi halkaları görülür, Mehmed'e ve İsa'ya özgü olanlar görülmez.
  const d = mevsimGecir(
    hazirOyun({
      sehzade: "suleyman",
      mod: "tarihi",
      zorluk: "sehzade",
      tohum: "zincir",
      zincir: true,
    }),
    2,
  );
  for (const id of [
    "t1_ankaradan_haber",
    "t1_kacis_yolu",
    "t1_bursa_hazinesi",
    "t1_bursa_yagmasi",
    "t1_bogazi_gecmek",
    "t1_elciler_geliboluda",
  ]) {
    assert.ok(d.gorulenKartlar.includes(id), id);
    assert.equal(d.gorulenKartlar.filter((x) => x === id).length, 1, id);
  }
  assert.ok(!d.gorulenKartlar.includes("t1_isa_bursada"));
  assert.ok(!d.gorulenKartlar.includes("t1_bursada_tahta_cikis"));
});

test("Sıkı kipte rakip tarihte yapılan seçimi yapar; Serbest kipte yapay zekâ ağırlığıyla seçer", () => {
  const secim = (mod, tohum) => {
    const d = mevsimGecir(
      hazirOyun({ sehzade: "mehmed", mod, zorluk: "sehzade", tohum, zincir: true }),
      1,
    );
    return d.gunluk.find(
      (g) => g.tip === "kart" && g.kim === "suleyman" && g.veri.kart === "t1_elciler_geliboluda",
    )?.veri.secim;
  };
  for (const tohum of ["a", "b", "c", "d"]) assert.equal(secim("tarihi", tohum), "ikisi");
  const serbest = new Set(
    ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"].map((t) => secim("alternatif", t)),
  );
  assert.ok(serbest.size >= 2, `Serbest kipte tek seçim: ${[...serbest]}`);
});
