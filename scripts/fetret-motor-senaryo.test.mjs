// FETRET senaryoları: Tarihî Senaryo (gerçekçi başlangıç, rozet) ve Alternatif Tarih (eşit başlangıç paketi).
import assert from "node:assert/strict";
import test from "node:test";
import { M, ham, veri } from "./fetret-veri.mjs";
import { veriDenetle } from "../public/games/fetret/motor/veri.js";

const iller = (d, p) => veri.bolgeSirasi.filter((b) => d.bolgeler[b].sahip === p);

test("senaryo verisi: iki senaryo; ekranın istediği alanlar (ad, açıklama, şehzade özeti, rozet) dolu", () => {
  assert.deepEqual(veri.senaryoSirasi, ["tarihi", "alternatif"]);
  const t = veri.senaryo.tarihi;
  const a = veri.senaryo.alternatif;
  assert.deepEqual(t.akislar, ["tarihi", "esnek"]);
  assert.equal(t.zorlukSecici, false);
  assert.deepEqual(a.akislar, ["alternatif"]);
  assert.equal(a.zorlukSecici, true);
  assert.deepEqual(a.kaynak, ["KURGU"]);
  for (const s of [t, a]) {
    assert.ok(s.ad && s.aciklama);
    for (const p of veri.sehzadeSirasi) assert.ok(s.sehzadeler[p].ozet, `${s.id}/${p}`);
  }
  for (const p of veri.sehzadeSirasi) {
    assert.ok(M.ROZETLER.includes(t.sehzadeler[p].rozet), p);
    assert.ok(!t.sehzadeler[p].baslangic, "Tarihî Senaryo şehzadenin kendi başlangıcını kullanır");
  }
});

test("rozet: bot zafer oranından türetilir ve verideki ölçümle tutar; İsa en az %5", () => {
  assert.deepEqual([35, 30, 29.9, 20, 19.9, 10, 9.9, 0].map(M.rozetHesapla), [
    "kolay",
    "kolay",
    "orta",
    "orta",
    "zor",
    "zor",
    "cok_zor",
    "cok_zor",
  ]);
  const t = veri.senaryo.tarihi;
  for (const p of veri.sehzadeSirasi)
    assert.equal(t.sehzadeler[p].rozet, M.rozetHesapla(t.olcum.zafer[p]), p);
  assert.ok(t.olcum.zafer.isa >= 5);
  assert.ok(t.olcum.oyun >= 300);
});

test("Alternatif Tarih: benzer güçte paket; 18 il dağıtılır, ölçülen zafer oranları %25 çevresinde toplanır", () => {
  const a = veri.senaryo.alternatif;
  const iller = veri.sehzadeSirasi.flatMap((p) => a.sehzadeler[p].baslangic.bolgeler);
  assert.equal(new Set(iller).size, veri.bolgeSirasi.length);
  for (const p of veri.sehzadeSirasi) {
    assert.equal(a.sehzadeler[p].baslangic.asker, 30, p);
    assert.equal(a.sehzadeler[p].baslangic.akce, 30, p);
  }
  // Hedef dört şehzadenin de %22-29 arasında olmasıdır. 1000 oyunluk doğrulamada Mehmed ve İsa altta kaldı
  // (DENGE_RAPORU.md); veri bunu `hedefTuttu` ile açıkça söyler. Fark 12 puanı aşarsa paket bozulmuş demektir.
  // Şans eşit olmadığı için açıklama "eşit" demez (K-114).
  assert.ok(!/eşit/i.test(a.aciklama), a.aciklama);
  const oran = Object.values(a.olcum.zafer);
  assert.equal(
    a.olcum.hedefTuttu,
    oran.every((z) => z >= 22 && z <= 29),
    JSON.stringify(a.olcum.zafer),
  );
  assert.ok(Math.max(...oran) - Math.min(...oran) <= 12, JSON.stringify(a.olcum.zafer));
  assert.ok(a.olcum.oyun >= 300);
});

test("yeni oyun: senaryo başlangıcı, kipi ve zorluğu belirler", () => {
  const t = M.yeniOyun(veri, {
    sehzade: "isa",
    senaryo: "tarihi",
    mod: "tarihi",
    zorluk: "padisah",
  });
  assert.equal(t.senaryo, "tarihi");
  assert.equal(t.zorluk, "sehzade", "Tarihî Senaryo'da zorluk seçilmez");
  // Oyun kuralı: Ankara başta sahipsizdir (Mehmed'in ilk hedefi); kale tarihte 1404'e dek onun adına tutuldu.
  assert.deepEqual([...iller(t, "mehmed")].sort(), ["amasya", "canik", "corum", "sivas", "sivaskent"]);
  assert.equal(t.bolgeler.ankara.sahip, null);
  assert.equal(t.sehzadeler.musa.durum, "surgun");
  assert.throws(
    () => M.yeniOyun(veri, { sehzade: "isa", senaryo: "tarihi", mod: "alternatif" }),
    /Tarihi Akış/,
  );
  assert.throws(
    () => M.yeniOyun(veri, { sehzade: "isa", senaryo: "alternatif", mod: "tarihi" }),
    /Tarihi Akış/,
  );
  assert.throws(() => M.yeniOyun(veri, { sehzade: "isa", senaryo: "yok" }), /Bilinmeyen senaryo/);

  const a = M.yeniOyun(veri, {
    sehzade: "musa",
    senaryo: "alternatif",
    mod: "alternatif",
    zorluk: "padisah",
  });
  assert.equal(a.senaryo, "alternatif");
  assert.equal(a.zorluk, "padisah");
  assert.equal(a.sehzadeler.musa.durum, "hukumdar");
  assert.equal(a.sehzadeler.musa.emanet, false);
  for (const p of veri.sehzadeSirasi) {
    const b = veri.senaryo.alternatif.sehzadeler[p].baslangic;
    assert.deepEqual(
      iller(a, p),
      veri.bolgeSirasi.filter((x) => b.bolgeler.includes(x)),
      p,
    );
    assert.equal(a.sehzadeler[p].asker, b.asker, p);
    assert.equal(a.sehzadeler[p].akce, b.akce, p);
  }
  // Senaryo verilmeyen eski çağrı: Tarihî Senaryo'nun başlangıcı, kip ve zorluk serbest.
  const eski = M.yeniOyun(veri, { sehzade: "isa", mod: "alternatif", zorluk: "celebi" });
  assert.equal(eski.senaryo, "tarihi");
  assert.equal(eski.zorluk, "celebi");
});

test("senaryo doğrulaması: eksik özet, geçersiz rozet ve iki kez verilen il yakalanır; iki senaryo da baştan sona oynanır", () => {
  const b1 = structuredClone(ham);
  delete b1.oyun.senaryolar[0].sehzadeler.isa.ozet;
  assert.ok(veriDenetle(b1).some((x) => /özet yok/.test(x)));
  const b2 = structuredClone(ham);
  b2.oyun.senaryolar[0].sehzadeler.isa.rozet = "imkansiz";
  assert.ok(veriDenetle(b2).some((x) => /rozet/.test(x)));
  const b3 = structuredClone(ham);
  b3.oyun.senaryolar[1].sehzadeler.isa.baslangic.bolgeler.push("edirne");
  assert.ok(veriDenetle(b3).some((x) => /iki şehzadeye/.test(x)));
  for (const [senaryo, mod] of [
    ["tarihi", "tarihi"],
    ["tarihi", "esnek"],
    ["alternatif", "alternatif"],
  ]) {
    for (const sehzade of veri.sehzadeSirasi) {
      const d = M.botOyunu(veri, { sehzade, senaryo, mod, tohum: "senaryo" });
      assert.ok(d.sonuc, `${senaryo}/${mod}/${sehzade}`);
    }
  }
});

test("seçim ekranı metinleri: her şehzadenin sade tarih özeti ve tek satırlık saray dili tanıtımı var", () => {
  for (const p of veri.sehzadeSirasi) {
    const z = veri.sehzade[p];
    const cumle = z.tarihOzeti.split(/[.!?](?:\s|$)/).filter(Boolean).length;
    assert.ok(cumle >= 2 && cumle <= 4, `${p}: ${cumle} cümle`);
    assert.ok(z.sarayTanitimi.length <= 140 && /Şehzadem/.test(z.sarayTanitimi), p);
  }
  const bozuk = structuredClone(ham);
  delete bozuk.oyun.sehzadeler[0].tarihOzeti;
  assert.ok(veriDenetle(bozuk).some((x) => /tarihOzeti/.test(x)));
});

test("il durumu (harita): sahip, fiilî kontrol, kuşatan, hak iddia eden, hükümdar adı ve payitaht", () => {
  const d = M.yeniOyun(veri, { sehzade: "mehmed", senaryo: "tarihi", mod: "esnek" });
  const il = Object.fromEntries(M.ilDurumu(d, veri).map((x) => [x.id, x]));
  assert.equal(Object.keys(il).length, veri.bolgeSirasi.length);
  assert.equal(il.edirne.sahip, "suleyman");
  assert.equal(il.edirne.hukumdar, veri.sehzade.suleyman.ad);
  assert.deepEqual(il.edirne.kontrol, { tur: "sehzade", kim: "suleyman" });
  assert.ok(il.edirne.payitaht && il.bursa.payitaht && !il.ankara.payitaht);
  assert.deepEqual(il.edirne.saray, ["suleyman"]);
  assert.deepEqual(il.ankara.kontrol, { tur: "sahipsiz", kim: null });
  assert.equal(il.ankara.hukumdar, null);
  // Bursa İsa'nın; Musa ile İsa'nın ana hedefinde Edirne ve Bursa geçer, yurt sahipleri de hak iddia eder.
  assert.ok(il.edirne.hakIddia.includes("musa") && !il.edirne.hakIddia.includes("suleyman"));
  assert.ok(!il.bursa.hakIddia.includes("isa"));
  d.kusatmalar.bursa = { kim: "mehmed", baslangic: 0, ilerleme: 1, icerde: "isa" };
  d.bolgeler.sivas.asi = { ad: "Türkmen beyleri", guc: 5 };
  const sonra = Object.fromEntries(M.ilDurumu(d, veri).map((x) => [x.id, x]));
  assert.equal(sonra.bursa.kusatan, "mehmed");
  assert.ok(sonra.bursa.kusatmaIlerlemesi > 0 && sonra.bursa.kusatmaIlerlemesi <= 1);
  assert.deepEqual(sonra.sivas.kontrol, { tur: "asi", kim: "Türkmen beyleri" });
  assert.equal(sonra.sivas.sahip, "mehmed");
  // Sahibi şehzade olmayan il (Gelibolu Antlaşması'yla Bizans'a geçen Selanik): çökmez, "devlet" olarak döner.
  // Sürüm 1'in ilk yayınında burada okunan şehzade adı yoktu; harita her güncellemede çöktü, oyun durdu (K-121).
  d.bolgeler.selanik.sahip = "bizans";
  const bizans = Object.fromEntries(M.ilDurumu(d, veri).map((x) => [x.id, x])).selanik;
  assert.deepEqual(bizans.kontrol, { tur: "devlet", kim: "bizans" });
  assert.equal(bizans.hukumdar, veri.aktor.bizans.ad);
});

test("il durumu her mevsim çizilebilir: dört şehzade, üç akış, gözlemci bot oyunu sonuna kadar", () => {
  for (const mod of ["tarihi", "esnek", "alternatif"])
    for (const sehzade of veri.sehzadeSirasi) {
      let d = M.yeniOyun(veri, { sehzade, mod, zorluk: "sehzade", tohum: `il-durumu-${sehzade}-${mod}` });
      let adim = 0;
      for (; !d.sonuc && adim < 200; adim++) {
        const il = M.ilDurumu(d, veri);
        for (const x of il) {
          assert.ok(x.sahip === null || typeof x.hukumdar === "string", `${mod}/${sehzade} adım ${adim}: ${x.id} hükümdarsız`);
          assert.ok(["sehzade", "devlet", "asi", "sahipsiz"].includes(x.kontrol.tur), `${mod}/${sehzade}: ${x.id} ${x.kontrol.tur}`);
        }
        d = M.botAdimi(d, veri);
      }
      assert.ok(d.sonuc, `${mod}/${sehzade}: oyun ${adim} adımda bitmedi`);
      M.ilDurumu(d, veri);
    }
});
