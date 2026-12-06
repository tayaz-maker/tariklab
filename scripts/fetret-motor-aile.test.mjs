// FETRET aile: hane üyeleri, rehine (ahit ve haraçla bağı), evlilik, doğum, ölüm, veraset ve eski kayıt.
import assert from "node:assert/strict";
import test from "node:test";
import { M, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun, kararlariKapat } from "./fetret-test-yardimci.mjs";
import { gecerliEylemler } from "../public/games/fetret/motor/eylemler.js";
import { etkiUygula, kosulSaglar } from "../public/games/fetret/motor/kosul.js";
import { kaydiGuncelle, durumSorunlari } from "../public/games/fetret/motor/kayit.js";
import { rehineyeDusmanlik } from "../public/games/fetret/motor/aile.js";
import { olumIsle } from "../public/games/fetret/motor/kardes.js";

const elciler = (d, p, guc, tur) =>
  gecerliEylemler(d, veri, p).filter((e) => e.tip === "elci" && e.guc === guc && e.tur === tur);
const oyun = (sehzade = "suleyman", tohum = "aile") =>
  hazirOyun({ sehzade, mod: "alternatif", tohum });
const kart = (id) => veri.kart[id];
const secenek = (id, s) => kart(id).secenekler.find((x) => x.id === s);

test("aile: yeni oyunda yalnız kaynaklarda geçen üyeler hanelerindedir", () => {
  const d = oyun();
  assert.deepEqual(Object.keys(d.aile).toSorted(), ["fatma", "kasim", "orhan"]);
  for (const id of Object.keys(d.aile)) {
    assert.deepEqual(d.aile[id], { hane: "suleyman", hayatta: true, rehine: null });
    assert.match(veri.aile[id].tarihRef, /^kisi\./);
  }
  // Murad kaynaklı ama oyun başında doğmamıştır: kayda tarih tetiğiyle girer.
  assert.equal(veri.aile.murad.baslangic, false);
  // Üye tanımında doğum yılı ya da anne adı alanı yoktur (kaynaklarda yok).
  for (const u of Object.values(veri.aile))
    for (const alan of ["dogum", "dogumYili", "anne", "yas"]) assert.equal(alan in u, false);
});

test("rehine: verilince komşunun hatırı ve bağlılığı artar, hanedan gücenir, ahit eşiği düşer", () => {
  let d = oyun();
  const p = d.oyuncu;
  const adaylar = elciler(d, p, "bizans", "rehineVer").map((e) => e.uye);
  assert.deepEqual(adaylar.toSorted(), ["fatma", "kasim", "orhan"]);
  const once = {
    hanedan: d.sehzadeler[p].mesruiyet.hanedan,
    hafiza: d.aktorler.bizans.hafiza[p],
    hedef: M.sadakatHedefi(d, veri, "bizans", p),
  };
  const r = M.oyna(d, veri, { tip: "elci", guc: "bizans", tur: "rehineVer", uye: "kasim" });
  assert.ok(r.sonuc.tamam, r.sonuc.hata);
  d = r.durum;
  assert.equal(d.aile.kasim.rehine, "bizans");
  assert.equal(d.sehzadeler[p].mesruiyet.hanedan, once.hanedan + M.AILE.rehineHanedan);
  assert.equal(d.aktorler.bizans.hafiza[p], once.hafiza + M.AILE.rehineHafiza);
  assert.ok(M.sadakatHedefi(d, veri, "bizans", p) > once.hedef);
  assert.ok(
    M.sadakatDokumu(d, veri, "bizans", p).kalemler.some(
      (k) => k.ad === "Rehinesi elinde" && k.deger === M.AILE.rehineSadakat,
    ),
  );
  // Aynı üye iki yere rehin verilmez; rehinedeki üye aday listesinden çıkar.
  assert.ok(!elciler(d, p, "bizans", "rehineVer").some((e) => e.uye === "kasim"));
  assert.ok(!elciler(d, p, "sirbistan", "rehineVer").some((e) => e.uye === "kasim"));
  assert.deepEqual(degismezler(d), []);
});

test("rehine: ahit eşiğini düşürür; rehinesini tutan komşudan haraç istenmez", () => {
  const d = oyun("suleyman", "aile-ahit");
  const p = d.oyuncu;
  d.aktorler.bizans.sadakat[p] = 50; // eşik 55: rehinesiz ahit yok
  if (d.ittifak[p]) delete d.ittifak[p].bizans;
  assert.equal(elciler(d, p, "bizans", "ittifak").length, 0);
  d.aile.orhan.rehine = "bizans";
  assert.equal(elciler(d, p, "bizans", "ittifak").length, 1, "rehine ahit eşiğini düşürmedi");
  assert.equal(M.haracIstenebilir(d, veri, p, "bizans").neden, "rehine");
  assert.equal(elciler(d, p, "bizans", "haracIste").length, 0);
});

test("rehine: komşu bağlılığı yeterliyse geri verir; rehinesini tutana akın hanedanı sarsar", () => {
  let d = oyun("suleyman", "aile-geri");
  const p = d.oyuncu;
  d.aile.orhan.rehine = "bizans";
  d.aktorler.bizans.sadakat[p] = M.AILE.geriEsik - 1;
  assert.equal(elciler(d, p, "bizans", "rehineGeriAl").length, 0);
  d.aktorler.bizans.sadakat[p] = M.AILE.geriEsik;
  const hafiza = d.aktorler.bizans.hafiza[p];
  const r = M.oyna(d, veri, { tip: "elci", guc: "bizans", tur: "rehineGeriAl", uye: "orhan" });
  assert.ok(r.sonuc.tamam, r.sonuc.hata);
  d = r.durum;
  assert.equal(d.aile.orhan.rehine, null);
  assert.equal(d.aktorler.bizans.hafiza[p], hafiza + M.AILE.geriHafiza);

  // Erkek rehine taht adayı diye öne sürülür; kız rehine için bu tehdit yoktur.
  d.aile.fatma.rehine = "bizans";
  const h0 = d.sehzadeler[p].mesruiyet.hanedan;
  assert.equal(rehineyeDusmanlik(d, veri, p, "bizans"), false);
  d.aile.kasim.rehine = "bizans";
  assert.equal(rehineyeDusmanlik(d, veri, p, "bizans"), true);
  assert.equal(d.sehzadeler[p].mesruiyet.hanedan, h0 + M.AILE.akinHanedan);
  assert.ok(d.gunluk.some((g) => g.tip === "rehine_tehdit" && g.veri.uye === "kasim"));
});

test("kartlar: kaynaklı rehine ve evlilik olayları aile kaydını işler", () => {
  const d = oyun("suleyman", "aile-kart");
  etkiUygula(d, veri, "suleyman", secenek("a_s_kasim_ile_fatma", "birak").etki);
  assert.equal(d.aile.kasim.rehine, "bizans");
  assert.equal(d.aile.fatma.rehine, "bizans");
  etkiUygula(d, veri, "suleyman", secenek("c_sule_oglun_orhan", "gonder").etki);
  assert.equal(d.aile.orhan.rehine, "bizans");

  const m = oyun("mehmed", "aile-kart");
  assert.equal(M.evli(m, "mehmed"), false);
  etkiUygula(m, veri, "mehmed", secenek("dulkadir_dunuru", "evlen").etki);
  assert.ok(m.evlilik.mehmed.dulkadir !== undefined);
  const s = oyun("musa", "aile-kart");
  etkiUygula(s, veri, "musa", secenek("mircea_teklifi", "nisan").etki);
  assert.ok(s.evlilik.musa.eflak !== undefined);
  assert.equal(M.evli(s, "musa"), true);
});

test("doğum: Murad kaynaklı tetikle 1403-1404'te Mehmed'in hanesine gelir; başka şehzadeye gelmez", () => {
  const k = kart("aile_murad_dogumu");
  assert.equal(k.zorunlu, true);
  assert.equal(k.etiket, "tarihte_olan");
  assert.ok(!k.kaynak.includes("KURGU"));
  assert.deepEqual(k.kosul.tarih, ["1403-06", "1404-05"]);
  let d = oyun("mehmed", "aile-murad");
  assert.equal(d.aile.murad, undefined);
  for (let i = 0; i < 700 && !d.aile.murad && !d.sonuc; i++) {
    d = kararlariKapat(M.gunuIlerlet(kararlariKapat(d), veri).durum);
  }
  assert.deepEqual(d.aile.murad, { hane: "mehmed", hayatta: true, rehine: null });
  const yil = M.ozet(d, veri).yil;
  assert.ok(yil === 1403 || yil === 1404, `Murad ${yil} yılında doğdu`);
  assert.equal(kosulSaglar(oyun("musa"), veri, "musa", k.kosul), false);
});

test("kurgu: adı kaynaklarda olmayan çocuk yalnız KURGU olayla doğar ve kurgu işareti taşır", () => {
  const dogum = kart("olay_bir_evlat");
  const hasta = kart("olay_cocuk_hastaligi");
  for (const k of [dogum, hasta]) {
    assert.deepEqual(k.kaynak, ["KURGU"]);
    assert.notEqual(k.etiket, "tarihte_olan");
  }
  const d = oyun("mehmed", "aile-kurgu");
  assert.equal(
    kosulSaglar(d, veri, "mehmed", dogum.kosul),
    false,
    "evli olmayan şehzadeye çocuk gelmez",
  );
  assert.equal(kosulSaglar(d, veri, "mehmed", hasta.kosul), false);
  etkiUygula(d, veri, "mehmed", { evlilik: ["dulkadir"] });
  assert.equal(kosulSaglar(d, veri, "mehmed", dogum.kosul), true);
  etkiUygula(d, veri, "mehmed", dogum.secenekler[0].etki);
  const id = "cocuk_mehmed_1";
  assert.equal(d.aile[id].kurgu, true);
  assert.ok(["ogul", "kiz"].includes(d.aile[id].bag));
  assert.equal(M.ozet(d, veri).aile.uyeler.find((u) => u.id === id).kurgu, true);
  assert.equal(kosulSaglar(d, veri, "mehmed", hasta.kosul), true);
  // Ölüm etkisi zara bağlıdır: yeterince denemede çocuk ya ölür ya yaşar, kaynaklı üyeye dokunulmaz.
  let oldu = false;
  for (let i = 0; i < 40 && !oldu; i++) {
    etkiUygula(d, veri, "mehmed", { aileOlum: ["@kurguCocuk"] });
    oldu = !d.aile[id].hayatta;
  }
  assert.equal(oldu, true);
  assert.deepEqual(durumSorunlari(d, veri), []);
});

test("veraset: yaş sırası, hayattaki büyükler ve oğullar dökülür; ölümde hane dağılır", () => {
  const d = oyun("musa", "aile-veraset");
  const v = M.ozet(d, veri).aile;
  assert.equal(v.yasSirasi, 4);
  assert.deepEqual(v.buyukler, ["suleyman", "isa", "mehmed"]);
  assert.deepEqual(
    M.verasetDurumu(d, veri, "suleyman").ogullar.map((u) => u.id),
    ["orhan"],
  );
  assert.equal(M.verasetDurumu(d, veri, "suleyman").yasSirasi, 1);

  // Süleyman ölür: rehinedeki Kasım yerinde kalır, oğlu Orhan Bizans'a sığınır, Fatma mirasçının hanesine geçer.
  d.aile.kasim.rehine = "sirbistan";
  olumIsle(d, veri, "suleyman", { sebep: "savas", fail: "musa", mirasci: "musa" });
  assert.equal(d.aile.kasim.rehine, "sirbistan");
  assert.equal(d.aile.kasim.hane, "suleyman");
  assert.equal(d.aile.orhan.rehine, "bizans");
  assert.equal(d.aile.fatma.hane, "musa");
  assert.ok(d.gunluk.some((g) => g.tip === "aile_siginma" && g.veri.uye === "orhan"));
  assert.deepEqual(M.ozet(d, veri).aile.buyukler, ["isa", "mehmed"]);
});

test("meşruiyet dökümü: her çubuğun değişimi nedeniyle tek tek görünür", () => {
  let d = oyun("suleyman", "aile-dokum");
  d = M.oyna(d, veri, { tip: "elci", guc: "bizans", tur: "rehineVer", uye: "fatma" }).durum;
  const dokum = M.ozet(d, veri).mesruiyetDokumu;
  assert.deepEqual(Object.keys(dokum), [...M.MESRUIYET]);
  const satir = dokum.hanedan.find((x) => x.neden === "Hanedan üyesini rehin verdi");
  assert.ok(satir, "rehine kalemi dökümde yok");
  assert.equal(satir.n, M.AILE.rehineHanedan);
  for (const m of M.MESRUIYET) for (const x of dokum[m]) assert.equal(typeof x.neden, "string");
});

test("eski kayıt: aile alanı olmayan kayıt açılır; rehine bayrakları üyeleri Bizans'a yerleştirir", () => {
  const yeni = oyun("suleyman", "aile-kayit");
  const eski = structuredClone(yeni);
  delete eski.aile;
  delete eski.harac;
  eski.bayraklar.a_kasimRehin = true;
  eski.bayraklar.c_orhanBizansta = true;
  const acilan = kaydiGuncelle(eski, veri);
  assert.deepEqual(Object.keys(acilan), Object.keys(yeni));
  assert.equal(acilan.aile.kasim.rehine, "bizans");
  assert.equal(acilan.aile.fatma.rehine, "bizans");
  assert.equal(acilan.aile.orhan.rehine, "bizans");
  assert.deepEqual(durumSorunlari(acilan, veri), []);
  // Bayraksız eski kayıt yeni oyunla aynı haneyi kurar.
  const sade = structuredClone(yeni);
  delete sade.aile;
  assert.deepEqual(kaydiGuncelle(sade, veri).aile, yeni.aile);
});
