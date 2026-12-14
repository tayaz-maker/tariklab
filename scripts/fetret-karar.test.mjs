// FETRET karar sistemi: eylemlerin sınıfı, Divan Gücü bedeli ve bekleme kuralı veridir (oyun_verisi.json > kararlar).
import assert from "node:assert/strict";
import test from "node:test";
import { M, SEHZADELER, ham, veri } from "./fetret-veri.mjs";
import { hazirOyun, kararlariKapat, mevsimGecir } from "./fetret-test-yardimci.mjs";

const bul = (d, tip) => M.eylemler(d, veri).find((e) => e.tip === tip);

test("karar tablosu: her eylem türünün adı ve sınıfı vardır; yalnız divan kararı Divan Gücü ister (1-3)", () => {
  assert.ok(veri.kararSirasi.length >= 28);
  for (const id of veri.kararSirasi) {
    const k = veri.karar[id];
    assert.ok(k.ad.length >= 3, id);
    assert.ok(M.KARAR_SINIFLARI.includes(k.sinif), id);
    if (k.sinif === "divan") assert.ok(k.divanGucu >= 1 && k.divanGucu <= 3, id);
    else assert.equal(k.divanGucu, undefined, id);
    assert.equal(M.kararBedeli(veri, id), k.divanGucu ?? 0);
  }
  // Listelenen her eylem tablodaki bilgiyi taşır.
  for (const sehzade of SEHZADELER) {
    const d = M.klon(hazirOyun({ sehzade, mod: "tarihi", tohum: "karar-tablo" }));
    d.ahitler = []; // açılış ahdi ikinci ahdi pahalılaştırır; tablo taban bedeli sınar
    for (const e of M.eylemler(d, veri)) {
      assert.equal(e.sinif, veri.karar[e.tip].sinif);
      assert.equal(e.ad, veri.karar[e.tip].ad);
      assert.equal(e.divanGucu, veri.karar[e.tip].divanGucu ?? 0);
    }
  }
});

test("karar verisi: bilinmeyen sınıf, sınır dışı bedel, divan dışı karara bedel ve kısa bekleme veri hatasıdır", () => {
  const boz = (degistir) => {
    const oyun = JSON.parse(JSON.stringify(ham.oyun));
    degistir(oyun.kararlar);
    return M.veriDenetle({ ...ham, oyun }).join("|");
  };
  const k = (liste, id) => liste.find((x) => x.id === id);
  assert.match(
    boz((l) => (k(l, "vergi").sinif = "saray")),
    /karar vergi: sınıf/,
  );
  assert.match(
    boz((l) => (k(l, "vergi").divanGucu = 4)),
    /karar vergi: Divan Gücü bedeli/,
  );
  assert.match(
    boz((l) => (k(l, "sefer").divanGucu = 1)),
    /karar sefer: Divan Gücü bedeli/,
  );
  assert.match(
    boz((l) => (k(l, "vergi").beklemeGun = 5)),
    /karar vergi: beklemeGun/,
  );
  assert.match(
    boz((l) => l.push({ ...k(l, "vergi") })),
    /karar/,
  );
  assert.match(
    boz((l) => l.splice(0, l.length)),
    /kararlar: liste yok/,
  );
});

test("Divan Gücü bedeli: iki eylemlik karar iki puan harcar; gücü yetmeyene listelenmez", () => {
  // Süleyman payitahtı tutar: hükümdarlık ilanı iki eylemliktir.
  assert.equal(veri.karar.ilan.divanGucu, 2);
  const d = hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum: "karar-bedel" });
  const ilan = bul(d, "ilan");
  assert.ok(ilan, "açılışta ilan listelenir");
  assert.equal(ilan.divanGucu, 2);
  const r = M.oyna(d, veri, ilan);
  assert.equal(r.sonuc.tamam, true);
  assert.equal(r.durum.sehzadeler.suleyman.divan, d.sehzadeler.suleyman.divan - 2);
  // Tek puanı kalan şehzade iki eylemlik kararı göremez, tek eylemlik kararı görür.
  const az = M.klon(d);
  az.sehzadeler.suleyman.divan = 1;
  assert.equal(bul(az, "ilan"), undefined);
  assert.ok(bul(az, "asker"));
  assert.equal(M.divanYeter(az, veri, "suleyman", "ilan"), false);
  assert.equal(M.divanYeter(az, veri, "suleyman", "asker"), true);
  assert.equal(M.oyna(az, veri, { tip: "ilan", tabi: false }).sonuc.tamam, false);
  // Listelenen her divan kararının bedeli eldeki gücü aşmaz.
  for (const puan of [0, 1, 2, 3, 4]) {
    const k = M.klon(d);
    k.sehzadeler.suleyman.divan = puan;
    for (const e of M.eylemler(k, veri))
      if (e.sinif === "divan") assert.ok(e.divanGucu <= puan, `${e.tip} ${puan} puanla listelendi`);
  }
});

test("bekleme süresi: salma 360 gün bekler; süre kararın verildiği mevsimin ilk gününden sayılır", () => {
  assert.equal(veri.karar.vergi.beklemeGun, 360);
  let d = hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum: "karar-bekleme" });
  assert.equal(M.beklemeKalan(d, veri, "suleyman", { tip: "vergi" }), 0);
  d = M.oyna(d, veri, { tip: "vergi", agir: false }).durum;
  assert.equal(M.beklemeKalan(d, veri, "suleyman", { tip: "vergi" }), 360);
  assert.equal(bul(d, "vergi"), undefined);
  // Mevsim ortasında: geçen gün kadar azalır.
  let e = d;
  for (let i = 0; i < 30; i++) e = kararlariKapat(M.gunuIlerlet(kararlariKapat(e), veri).durum);
  assert.equal(M.beklemeKalan(e, veri, "suleyman", { tip: "vergi" }), 360 - (e.gun - d.gun));
  // Üç mevsim sonra hâlâ bekler, dördüncü mevsimin ilk günü açılır.
  const uc = mevsimGecir(d, 3);
  if (!uc.sonuc && uc.sehzadeler.suleyman.durum === "hukumdar") {
    assert.ok(M.beklemeKalan(uc, veri, "suleyman", { tip: "vergi" }) > 0);
    assert.equal(bul(uc, "vergi"), undefined);
    const dort = mevsimGecir(uc, 1);
    if (!dort.sonuc && dort.sehzadeler.suleyman.durum === "hukumdar") {
      assert.equal(M.beklemeKalan(dort, veri, "suleyman", { tip: "vergi" }), 0);
      assert.ok(bul(dort, "vergi"));
    }
  }
  // Ahit teklifi kardeşe göre bekler: reddedilen teklif o kardeşe 360 gün yinelenmez.
  assert.equal(veri.karar.ahit.beklemeGun, 360);
  const a = hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum: "karar-ahit" });
  a.sehzadeler.suleyman.ahitTeklif = { mehmed: a.tur };
  assert.equal(M.beklemeKalan(a, veri, "suleyman", { tip: "ahit", kardes: "mehmed" }), 360);
  assert.equal(M.beklemeKalan(a, veri, "suleyman", { tip: "ahit", kardes: "isa" }), 0);
  assert.ok(!M.eylemler(a, veri).some((x) => x.tip === "ahit" && x.kardes === "mehmed"));
});

test("mevsimde bir: divan kurma ve ücretli asker aynı mevsim ikinci kez listelenmez; yeni mevsimde yeniden açılır", () => {
  for (const id of ["divan", "ucretli", "iade", "kacis"])
    assert.equal(veri.karar[id].mevsimdeBir, true, id);
  let d = hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum: "karar-mevsim" });
  d = M.oyna(d, veri, bul(d, "divan")).durum;
  assert.equal(bul(d, "divan"), undefined, "aynı mevsim ikinci divan yok");
  assert.ok(d.sehzadeler.suleyman.divan >= 1, "güç var; engel mevsimde bir kuralı");
  const sonra = mevsimGecir(d, 1);
  if (!sonra.sonuc && sonra.sehzadeler.suleyman.durum === "hukumdar")
    assert.ok(bul(sonra, "divan"), "yeni mevsimde yeniden kurulur");
});
