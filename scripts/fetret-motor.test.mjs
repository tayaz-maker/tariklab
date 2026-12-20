// FETRET çekirdek motoru: kural testleri. Her test tek bir kuralı sınar; durumlar motorun kendi
// işlevleriyle kurulur, gerektiğinde klon üzerinde elle hazırlanır (hazırlanan durum değişmezlerden geçer).
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { M, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun, kararlariKapat, mevsimGecir, olaysiz, sahteDepo, tekrarSorunlari } from "./fetret-test-yardimci.mjs";
import { mesruiyetEkle, kinEkle, sarayaYerles } from "../public/games/fetret/motor/durum.js";
import { GAZI_SEHZADE_UC, hafizaEkle, lutufEkle, sadakatGuncelle } from "../public/games/fetret/motor/sadakat.js";
import { esirDus, hapset, kardesKani, saliver, sonucKontrol } from "../public/games/fetret/motor/kardes.js";
import { KAN_DAVASI, KIN_ESIGI, KIN_TERTIP_ARASI, divanBaglami, yzOrduHamlesi } from "../public/games/fetret/motor/rakip.js";
import { ahitKur, aralarindaKusatma } from "../public/games/fetret/motor/ahit.js";
import { ilDustu } from "../public/games/fetret/motor/savas.js";
import { SAVAS, birlikPuani, cozulme, karsilar, kusatmalariIsle, seferYap } from "../public/games/fetret/motor/savas.js";
import { AKIS, turBasi } from "../public/games/fetret/motor/tur.js";
import { etkiUygula } from "../public/games/fetret/motor/kosul.js";
import { sozleriDenetle } from "../public/games/fetret/motor/soz.js";
import { tertipleriIlerlet } from "../public/games/fetret/motor/tertip.js";
import { hedefleriDenetle } from "../public/games/fetret/motor/hedef.js";
import { kartCek } from "../public/games/fetret/motor/kartlar.js";

const oyun = (sehzade, ek = {}) => hazirOyun({ sehzade, mod: "tarihi", tohum: "test", ...ek });
const eylem = (d, kalip) => M.eylemler(d, veri).find((e) => Object.entries(kalip).every(([k, v]) => e[k] === v));
const yap = (d, kalip) => {
  const e = eylem(d, kalip);
  assert.ok(e, `eylem listede yok: ${JSON.stringify(kalip)}`);
  const r = M.oyna(d, veri, e);
  assert.ok(r.sonuc.tamam, r.sonuc.hata);
  return r;
};
/** Timur'u Anadolu'dan çıkarıp boğazları açan (rehineyi de serbest bırakan), kartsız, sakin bir sınama durumu. */
const sakin = (sehzade, ek = {}) => {
  const d = M.klon(oyun(sehzade, ek));
  d.bayraklar.timurAnadoluda = false;
  for (const p of veri.sehzadeSirasi) d.sehzadeler[p].emanet = false;
  d.bekleyen = [];
  d.ahitler = []; // senaryonun açılış ahdi fetret-motor-ahit.test.mjs içinde sınanır; burada kurallar yalın sınanır
  return d;
};

test("ilk yıl amanı: ilk dört mevsimde esir düşen oyuncu öldürülmez, salıverilir ve bir saraya sığınır (K-128)", async () => {
  const { yzEsirKarari, esirDus } = await import("../public/games/fetret/motor/kardes.js");
  const d = M.yeniOyun(veri, { sehzade: "mehmed", senaryo: "alternatif", mod: "alternatif", tohum: "aman" });
  assert.deepEqual(M.ILK_YIL_AMANI, { mevsim: 4, olumsuz: 8 });
  for (let i = 0; i < 40; i++) {
    const k = M.klon(d);
    k.rng = { ...k.rng, s: (k.rng?.s ?? 1) + i };
    assert.equal(yzEsirKarari(k, veri, "isa", "mehmed"), "saliver", "ilk yıl: oyuncu salıverilir");
  }
  // Aman yalnız ilk yıl ve yalnız oyuncu içindir: sonrasında ve rakipler için karar zara bağlıdır (öldürme de çıkar).
  const sonra = new Set();
  const rakip = new Set();
  for (let i = 0; i < 200; i++) {
    const k = M.yeniOyun(veri, { sehzade: "mehmed", senaryo: "alternatif", mod: "alternatif", tohum: `aman-${i}` });
    rakip.add(yzEsirKarari(k, veri, "isa", "musa"));
    k.tur = 30;
    sonra.add(yzEsirKarari(k, veri, "isa", "mehmed"));
  }
  assert.ok(sonra.has("oldur"), "ilk iki yıldan sonra aman yok");
  // İkinci yıl (K-129): oyuncu öldürülmez ama zindana atılabilir.
  const ikinci = new Set();
  for (let i = 0; i < 200; i++) {
    const k = M.yeniOyun(veri, { sehzade: "mehmed", senaryo: "alternatif", mod: "alternatif", tohum: `aman2-${i}` });
    k.tur = 4 + (i % 4);
    k.sehzadeler.isa.kin.mehmed = 40;
    ikinci.add(yzEsirKarari(k, veri, "isa", "mehmed"));
  }
  assert.ok(!ikinci.has("oldur") && ikinci.has("hapset"), `ikinci yıl: ölüm yok, zindan var (${[...ikinci]})`);
  assert.ok(rakip.has("oldur"), "rakipler için aman yok");
  // Uçtan uca: ilk yıl esir düşen oyuncu yaşar, hükmü biter, bir saraya sığınır; toprağı galibe kalır.
  const e = M.klon(d);
  e.bekleyen = [];
  esirDus(e, veri, "isa", "mehmed", "muharebe");
  const s = e.sehzadeler.mehmed;
  assert.equal(s.hayatta, true);
  assert.notEqual(s.durum, "tutsak");
  assert.ok(s.saray && veri.saray[s.saray], `sığındığı saray: ${s.saray}`);
  assert.equal(Object.values(e.bolgeler).filter((b) => b.sahip === "mehmed").length, 0);
  assert.equal(e.sonuc ?? null, null, "oyun bitmez");
  // Zindandaki oyuncuya ilk yıl infaz da yok (rakip.js).
  const rakipKaynak = readFileSync(new URL("../public/games/fetret/motor/rakip.js", import.meta.url), "utf8");
  assert.match(rakipKaynak, /if \(e\.hedef === durum\.oyuncu && !durum\.gozlemci && durum\.tur < ILK_YIL_AMANI\.olumsuz\) return 0;/);
});

test("zindandan kaçış: her başarısız deneme sonrakini kolaylaştırır; zindandan çıkınca sayaç silinir", async () => {
  const { esirDus } = await import("../public/games/fetret/motor/kardes.js");
  assert.deepEqual(M.KACIS, { taban: 0.15, denemePayi: 0.08, tavan: 0.75 });
  let enUzun = 0;
  for (let i = 0; i < 30; i++) {
    let d = M.yeniOyun(veri, { sehzade: "mehmed", senaryo: "alternatif", mod: "alternatif", tohum: `zindan-${i}` });
    d.bekleyen = [];
    d.tur = 8; // ilk yıl amanı bitti: yapay zekâ zindana atabilir
    d.sehzadeler.isa.kin.mehmed = 0;
    esirDus(d, veri, "isa", "mehmed", "muharebe");
    const s = () => d.sehzadeler.mehmed;
    if (!s().hayatta || s().durum !== "tutsak") continue;
    let deneme = 0;
    while (s().hayatta && s().durum === "tutsak" && deneme < 40) {
      const once = s().kacisDenemesi ?? 0;
      d = yap(d, { tip: "kacis" }).durum;
      deneme++;
      if (s().durum === "tutsak") assert.equal(s().kacisDenemesi, once + 1, "başarısız deneme sayacı artırır");
      else assert.equal(s().kacisDenemesi, undefined, "zindandan çıkınca sayaç silinir");
      d.turKaydi = {}; // sonraki mevsim: yeniden denenebilir
      d.sehzadeler.mehmed.divan = M.DIVAN.tavan ?? 4;
    }
    assert.notEqual(s().durum, "tutsak", `tohum ${i}: tavan %75'e varır, kaçış sonsuza kalmaz`);
    enUzun = Math.max(enUzun, deneme);
  }
  assert.ok(enUzun > 0 && enUzun <= 14, `en uzun zindan ${enUzun} deneme`);
});

test("yapay zekâ aynı gün aynı kata ikinci elçi göndermez (hediye bedeli iki kez gitmez)", () => {
  let elci = 0;
  for (const [sehzade, tohum] of [["isa", "elci-1"], ["mehmed", "elci-2"]]) {
    const d = M.botOyunu(veri, { sehzade, mod: "alternatif", tohum });
    const gorulen = new Set();
    for (const g of d.gunluk.filter((x) => x.tip === "elci" && x.kim !== d.oyuncu)) {
      const anahtar = `${g.g ?? g.t}:${g.kim}:${g.hedef}:${g.metin}`;
      assert.ok(!gorulen.has(anahtar), `aynı gün ikinci elçi: ${anahtar}`);
      gorulen.add(anahtar);
      elci++;
    }
  }
  assert.ok(elci > 0, "rakipler elçi gönderir");
});

test("determinizm: aynı tohum aynı oyunu, farklı tohum farklı oyunu verir", () => {
  const a = M.botOyunu(veri, { sehzade: "mehmed", mod: "alternatif", tohum: "ayni" });
  const b = M.botOyunu(veri, { sehzade: "mehmed", mod: "alternatif", tohum: "ayni" });
  assert.deepEqual(a, b);
  const c = M.botOyunu(veri, { sehzade: "mehmed", mod: "alternatif", tohum: "baska" });
  assert.notDeepEqual(a.gunluk, c.gunluk);
  assert.equal(typeof a.rng, "number");
  assert.notEqual(M.yeniOyun(veri, { sehzade: "isa", tohum: "x" }).rng, M.yeniOyun(veri, { sehzade: "isa", tohum: "y" }).rng);
});

test("saflık: genel işlevler verilen durumu değiştirmez", () => {
  let d = M.yeniOyun(veri, { sehzade: "suleyman", tohum: "saf" });
  const dondur = (x) => JSON.stringify(x);
  let once = dondur(d);
  const k = M.kararVer(d, veri, d.bekleyen[0].secenekler[0]);
  assert.equal(dondur(d), once, "kararVer girdiyi değiştirdi");
  d = kararlariKapat(k.durum);
  once = dondur(d);
  const r = M.oyna(d, veri, eylem(d, { tip: "divan" }));
  assert.equal(dondur(d), once, "oyna girdiyi değiştirdi");
  assert.notEqual(dondur(r.durum), once);
  M.turuBitir(d, veri);
  assert.equal(dondur(d), once, "turuBitir girdiyi değiştirdi");
  M.botAdimi(d, veri);
  assert.equal(dondur(d), once, "botAdimi girdiyi değiştirdi");
  M.eylemler(d, veri);
  M.ozet(d, veri);
  M.tarihtenSapma(d, veri);
  M.seferTahmini(d, veri, "suleyman", "selanik");
  assert.equal(dondur(d), once, "sorgu işlevleri girdiyi değiştirdi");
  // Geçersiz eylem durumu aynen geri verir.
  const kotu = M.oyna(d, veri, { tip: "sefer", hedef: "amasya" });
  assert.equal(kotu.sonuc.tamam, false);
  assert.equal(kotu.durum, d);
});

test("kaydet / yükle: gidiş dönüş birebir, yüklenen oyun aynı geleceği üretir, bozuk kayıt reddedilir", () => {
  let d = M.yeniOyun(veri, { sehzade: "musa", mod: "alternatif", tohum: "kayit" });
  for (let i = 0; i < 6; i++) d = M.botAdimi(d, veri);
  const metin = M.kayitMetni(d);
  const yuklenen = M.kayittanYukle(metin, veri);
  assert.deepEqual(yuklenen, d);
  let a = d;
  let b = yuklenen;
  for (let i = 0; i < 5; i++) {
    a = M.botAdimi(a, veri);
    b = M.botAdimi(b, veri);
  }
  assert.deepEqual(a, b, "yüklenen oyun farklı bir geleceğe gitti");
  assert.throws(() => M.kayittanYukle("bozuk{", veri), /bozuk/);
  assert.throws(() => M.kayittanYukle(JSON.stringify({ oyun: "baska", yuk: "{}" }), veri), /FETRET kaydı değil/);
  const zarf = JSON.parse(metin);
  assert.throws(() => M.kayittanYukle(JSON.stringify({ ...zarf, yuk: zarf.yuk.replace('"akce":', '"akce":9') }), veri), /sağlama/);
  assert.throws(() => M.kayittanYukle(JSON.stringify({ ...zarf, surum: zarf.surum - 1 }), veri), /sürüm/);
  // Sağlaması tutan ama içeriği geçersiz kayıt da reddedilir.
  const sakat = M.klon(d);
  sakat.sehzadeler.musa.mesruiyet.halk = 400;
  assert.throws(() => M.kayittanYukle(M.kayitMetni(sakat), veri), /geçersiz/);
});

test("kayıt yuvaları: üç yuva, yedekten kurtarma, dolu ya da kapalı depoda hata fırlatmaz", () => {
  const depo = sahteDepo();
  const d1 = oyun("isa");
  const d2 = mevsimGecir(d1, 2);
  assert.equal(M.YUVA_SAYISI, 3);
  assert.deepEqual(M.yuvadanYukle(depo, 1, veri), { tamam: false, hata: "Bu yuva boş." });
  assert.ok(M.yuvayaKaydet(depo, 1, d1, "ilk").tamam);
  assert.ok(M.yuvayaKaydet(depo, 1, d2, "ikinci").tamam);
  assert.deepEqual(M.yuvadanYukle(depo, 1, veri).durum, d2);
  assert.equal(M.yuvaBilgileri(depo)[0].bilgi.tur, d2.tur);
  assert.equal(M.yuvaBilgileri(depo)[1].bilgi, null);
  // Asıl kayıt bozulursa yedek (bir önceki kayıt) yüklenir.
  depo.setItem(`${M.KAYIT_ANAHTARI}.yuva1`, "çöp");
  const kurtarilan = M.yuvadanYukle(depo, 1, veri);
  assert.ok(kurtarilan.tamam && kurtarilan.yedek);
  assert.deepEqual(kurtarilan.durum, d1);
  assert.equal(M.yuvayaKaydet(depo, 4, d1).tamam, false);
  const kapali = { getItem: () => null, setItem: () => { throw new Error("kota doldu"); }, removeItem: () => {} };
  const sonuc = M.yuvayaKaydet(kapali, 2, d1);
  assert.equal(sonuc.tamam, false);
  assert.match(sonuc.hata, /kota doldu/);
  assert.ok(M.yuvayiSil(depo, 1).tamam);
  assert.equal(M.yuvadanYukle(depo, 1, veri).tamam, false);
});

test("mevsimde 3 divan eylemi ve 1 ordu hamlesi; bedelsiz kararlar puan harcamaz", () => {
  let d = sakin("suleyman");
  assert.equal(M.ozet(d, veri).ep, 3);
  d = yap(d, { tip: "divan" }).durum;
  d = yap(d, { tip: "asker" }).durum;
  assert.equal(M.ozet(d, veri).ep, 1);
  d = yap(d, { tip: "ata", makam: "kazasker" }).durum;
  d = yap(d, { tip: "siyaset", id: "ahde_vefa", ac: true }).durum;
  d = yap(d, { tip: "durus", deger: "karsila" }).durum;
  assert.equal(M.ozet(d, veri).ep, 1, "bedelsiz kararlar eylem puanı harcadı");
  d = yap(d, { tip: "tedbir" }).durum;
  assert.equal(M.ozet(d, veri).ep, 0);
  assert.equal(M.eylemler(d, veri).filter((e) => e.sinif === "divan").length, 0, "puan bitince divan eylemi kalmamalı");
  assert.equal(M.oyna(d, veri, { tip: "vergi", agir: false }).sonuc.tamam, false);
  // Ordu hamlesi ayrı sayılır ve mevsimde bir kezdir.
  assert.ok(M.ozet(d, veri).orduHakki);
  d = yap(d, { tip: "intikal", hedef: "filibe" }).durum;
  assert.equal(M.ozet(d, veri).orduHakki, false);
  assert.equal(M.eylemler(d, veri).filter((e) => e.sinif === "ordu").length, 0);
  // Yeni mevsimde ikisi de yenilenir.
  d = mevsimGecir(d, 1);
  assert.equal(M.ozet(d, veri).ep, 3);
  assert.ok(M.ozet(d, veri).orduHakki);
});

test("bekleyen karar varken eylem yapılamaz, mevsim bitirilemez; geçersiz seçim reddedilir", () => {
  const d = M.yeniOyun(veri, { sehzade: "suleyman", tohum: "karar" });
  assert.equal(d.bekleyen[0].tip, "kart");
  assert.deepEqual(M.eylemler(d, veri), []);
  assert.match(M.oyna(d, veri, { tip: "divan" }).sonuc.hata, /bekleyen karar/);
  assert.match(M.turuBitir(d, veri).sonuc.hata, /bekleyen karar/);
  assert.equal(M.kararVer(d, veri, "olmayan_secenek").sonuc.tamam, false);
  const r = M.kararVer(d, veri, d.bekleyen[0].secenekler[0]);
  assert.ok(r.sonuc.tamam);
  assert.equal(r.durum.bekleyen.length, d.bekleyen.length - 1);
  assert.equal(r.durum.gunluk.at(-1).tip, "kart");
  assert.ok(["tarihte_olan", "alternatif"].includes(r.durum.gunluk.at(-1).etiket));
});

test("meşruiyet 0-100 arasında kalır, 70'in üstünde kazanç küçülür, bandın dışı her mevsim erir", () => {
  const d = sakin("mehmed");
  const s = d.sehzadeler.mehmed;
  s.mesruiyet.halk = 99;
  mesruiyetEkle(d, "mehmed", "halk", 50, "sınama");
  assert.equal(s.mesruiyet.halk, 100);
  mesruiyetEkle(d, "mehmed", "halk", -500, "sınama");
  assert.equal(s.mesruiyet.halk, 0);
  s.mesruiyet.ulema = 50;
  mesruiyetEkle(d, "mehmed", "ulema", 10, "sınama");
  assert.equal(s.mesruiyet.ulema, 60, "70'in altında kazanç tam işler");
  s.mesruiyet.ulema = 85;
  mesruiyetEkle(d, "mehmed", "ulema", 10, "sınama");
  assert.equal(s.mesruiyet.ulema, 92.5, "85'te 10 puanlık kazanç 7.5'e iner");
  s.mesruiyet.ulema = 85;
  mesruiyetEkle(d, "mehmed", "ulema", -10, "sınama");
  assert.equal(s.mesruiyet.ulema, 75, "kayıp küçülmez");
  // Değişim defteri nedeni tutar.
  assert.ok(s.degisim.some((x) => x.neden === "sınama" && x.m === "ulema"));
  // Akış: 90'daki çubuk bir mevsimde (90-60)*0.08 = 2.4 yitirir; 20'deki 1.6 kazanır; 55'teki kıpırdamaz.
  const e = sakin("isa");
  Object.assign(e.sehzadeler.isa.mesruiyet, { hanedan: 90, ulema: 20, gazi: 55, halk: 50 });
  e.sehzadeler.isa.siyasetler = [];
  // Hedef ödülü ölçüme karışmasın: İsa'nın hedefleri tamamlanmış sayılır.
  for (const id of veri.hedefSirasi) if (veri.hedef[id].sehzade === "isa") e.sehzadeler.isa.hedefler[id] = 1;
  // Akış mevsim kapanışında işler: kapanış gününün öncesi ve sonrası ölçülür (rakipler o gün oynamaz).
  let g = e;
  let once = null;
  for (let i = 0; i < 100 && g.tur === e.tur && !g.sonuc; i++) {
    g = kararlariKapat(g);
    once = { ...g.sehzadeler.isa.mesruiyet };
    g = M.gunuIlerlet(g, veri).durum;
  }
  const sonra = g.sehzadeler.isa.mesruiyet;
  const akan = (v) => Math.round((v - Math.sign(v - 50) * Math.max(0, Math.abs(v - 50) - AKIS.olu) * AKIS.oran) * 10) / 10;
  assert.equal(AKIS.oran, 0.08);
  assert.equal(akan(90), 87.6);
  assert.equal(akan(20), 21.6);
  assert.equal(akan(55), 55);
  assert.equal(sonra.hanedan, akan(once.hanedan));
  assert.equal(sonra.ulema, akan(once.ulema));
  assert.equal(sonra.gazi, akan(once.gazi));
});

test("ödünleşim: bir çubuğu dolduran her eylem bir başkasını ya da bir dostluğu yakar", () => {
  // Vakıf: ulema ve halk artar, gazi düşer.
  let d = sakin("suleyman");
  let once = { ...d.sehzadeler.suleyman.mesruiyet };
  let r = yap(d, { tip: "imar", bolge: "edirne", eser: "vakif" }).durum;
  let m = r.sehzadeler.suleyman.mesruiyet;
  assert.ok(m.ulema > once.ulema && m.halk > once.halk && m.gazi < once.gazi);
  assert.equal(r.sehzadeler.suleyman.akce, d.sehzadeler.suleyman.akce - M.MALIYET.vakif);
  // Akın: gazi artar, akına uğrayan ve öbür Hristiyan güçler küser, uç beyleri sevinir.
  d = sakin("suleyman");
  d.sehzadeler.suleyman.konum = "sofya";
  once = M.klon(d);
  r = yap(d, { tip: "akin", hedef: "sirbistan" }).durum;
  assert.ok(r.sehzadeler.suleyman.mesruiyet.gazi > once.sehzadeler.suleyman.mesruiyet.gazi);
  assert.ok(r.sehzadeler.suleyman.akce > once.sehzadeler.suleyman.akce);
  assert.ok(r.aktorler.sirbistan.hafiza.suleyman < once.aktorler.sirbistan.hafiza.suleyman);
  assert.ok(r.aktorler.bizans.lutuf.suleyman < once.aktorler.bizans.lutuf.suleyman);
  assert.ok(r.aktorler.evrenos.lutuf.suleyman > once.aktorler.evrenos.lutuf.suleyman);
  // Salma: hazine dolar, halk küser; yılda bir kez salınır.
  d = sakin("mehmed");
  r = yap(d, { tip: "vergi", agir: false }).durum;
  assert.ok(r.sehzadeler.mehmed.akce > d.sehzadeler.mehmed.akce);
  assert.equal(r.sehzadeler.mehmed.mesruiyet.halk, d.sehzadeler.mehmed.mesruiyet.halk - 5);
  assert.equal(eylem(r, { tip: "vergi" }), undefined, "aynı yıl ikinci salma olmamalı");
  assert.equal(eylem(mevsimGecir(r, veri.karar.vergi.beklemeGun / 90 - 1), { tip: "vergi" }), undefined);
  assert.ok(eylem(mevsimGecir(r, veri.karar.vergi.beklemeGun / 90), { tip: "vergi", agir: true }));
  // Divan: halk ve ulema kazanır, en güçlü bey darılır.
  d = sakin("suleyman");
  r = yap(d, { tip: "divan" }).durum;
  assert.ok(r.sehzadeler.suleyman.mesruiyet.halk > d.sehzadeler.suleyman.mesruiyet.halk);
  assert.equal(r.aktorler.evrenos.lutuf.suleyman, d.aktorler.evrenos.lutuf.suleyman - 5, "en güçlü bey (Evrenos) darılmalı");
  // Hristiyan güçle ahit: gazi düşer.
  d = sakin("suleyman");
  d.aktorler.venedik.sadakat.suleyman = 70;
  r = yap(d, { tip: "elci", guc: "venedik", tur: "ittifak" }).durum;
  assert.equal(r.sehzadeler.suleyman.mesruiyet.gazi, d.sehzadeler.suleyman.mesruiyet.gazi - 4);
  assert.ok(M.ittifakli(r, "suleyman", "venedik"));
});

test("sadakat dökümü: kalemlerin toplamı sonucu verir; ihsan, hatır ve kardeş kanı dökümde görünür", () => {
  const d = sakin("suleyman");
  for (const id of veri.aktorSirasi) {
    for (const p of veri.sehzadeSirasi) {
      const dokum = M.sadakatDokumu(d, veri, id, p);
      const toplam = dokum.kalemler.reduce((x, k) => x + k.deger, 0);
      assert.ok(Math.abs(Math.max(0, Math.min(100, toplam)) - dokum.toplam) < 0.11, `${id}/${p}: döküm tutmuyor (${toplam} / ${dokum.toplam})`);
      assert.ok(dokum.kalemler.every((k) => typeof k.ad === "string" && Number.isFinite(k.deger)));
    }
  }
  const once = M.sadakatHedefi(d, veri, "pasa_yigit", "suleyman");
  lutufEkle(d, "pasa_yigit", "suleyman", 10);
  hafizaEkle(d, "pasa_yigit", "suleyman", -6);
  d.sehzadeler.suleyman.kan = 1;
  const dokum = M.sadakatDokumu(d, veri, "pasa_yigit", "suleyman");
  const kalem = (parca) => dokum.kalemler.find((k) => k.ad.includes(parca))?.deger;
  assert.ok(kalem("İhsan") > 0);
  assert.ok(kalem("kin") < 0 || kalem("Hatır") < 0, "kırgınlık dökümde eksi görünmeli");
  assert.ok(kalem("Kardeş kanı") < 0);
  assert.notEqual(dokum.toplam, once);
});

test("karakter özellikleri sadakati etkiler: tamahkâr, dindar, hırslı, gazi, mağrur; şehzadenin mizacı da", () => {
  const d = sakin("suleyman");
  const kalem = (aktor, p, parca) => M.sadakatDokumu(d, veri, aktor, p).kalemler.find((k) => k.ad.includes(parca))?.deger ?? 0;
  const oz = (id, x) => veri.aktor[id].ozellikler.includes(x);
  // Tamahkâr ihsana %30 fazla değer verir; cömert şehzadenin ihsanı %25 daha çok gönül alır.
  assert.ok(oz("hasan_aga", "tamahkar") && !oz("eyne_bey", "tamahkar"));
  assert.ok(veri.sehzade.suleyman.ozellikler.includes("comert") && !veri.sehzade.mehmed.ozellikler.includes("comert"));
  lutufEkle(d, "hasan_aga", "suleyman", 10);
  lutufEkle(d, "eyne_bey", "suleyman", 10);
  lutufEkle(d, "eyne_bey", "mehmed", 10);
  assert.equal(kalem("eyne_bey", "mehmed", "İhsan"), 10);
  assert.equal(kalem("eyne_bey", "suleyman", "İhsan"), 12.5);
  assert.equal(kalem("hasan_aga", "suleyman", "İhsan"), 16.3);
  // Dindar aktör kardeş kanını daha ağır tartar.
  d.sehzadeler.suleyman.kan = 1;
  assert.ok(oz("fazlullah", "dindar"));
  assert.equal(kalem("fazlullah", "suleyman", "Kardeş kanı"), -(veri.aktor.fazlullah.agirlik.kan + 3) * 2.5);
  assert.equal(kalem("eyne_bey", "suleyman", "Kardeş kanı"), -veri.aktor.eyne_bey.agirlik.kan * 2.5);
  // Hırslı bey makamsız kalınca küser, makam alınca iki kat bağlanır.
  assert.ok(oz("mihaloglu_mehmed", "hirsli") && d.aktorler.mihaloglu_mehmed.makam === null);
  assert.equal(kalem("mihaloglu_mehmed", "suleyman", "Makam bekliyor"), -8);
  const e = yap(d, { tip: "ata", makam: "beylerbeyi", aktor: "mihaloglu_mehmed" }).durum;
  const makamli = M.sadakatDokumu(e, veri, "mihaloglu_mehmed", "suleyman").kalemler;
  assert.equal(makamli.find((k) => k.ad.includes("makamı var")).deger, 16);
  assert.equal(makamli.some((k) => k.ad === "Makam bekliyor"), false);
  // Gazi bey Hristiyan güçle ahitten hoşlanmaz; akın serbestliğini sever.
  d.ittifak.suleyman.bizans = true;
  d.ittifak.suleyman.venedik = true;
  assert.equal(kalem("evrenos", "suleyman", "Kâfirle ahit"), -8);
  assert.equal(kalem("eyne_bey", "suleyman", "Kâfirle ahit"), 0);
  d.sehzadeler.suleyman.siyasetler = ["akin_serbest"];
  assert.equal(kalem("evrenos", "suleyman", "Akın serbest"), 3);
  // Mağrur bey itibarı düşük hükümdara baş eğmez.
  assert.ok(oz("mezid_bey", "magrur"));
  Object.assign(d.sehzadeler.mehmed.mesruiyet, { hanedan: 30, ulema: 30, gazi: 30, halk: 30 });
  assert.equal(kalem("mezid_bey", "mehmed", "baş eğmez"), -6);
  // Şehzadenin mizacı: sulhsever Süleyman Hristiyan güçlere yakın, uç beylerine uzak; gazi şehzade Musa tersine.
  assert.equal(kalem("bizans", "suleyman", "Sulhsever bilinir"), 4);
  assert.equal(kalem("pasa_yigit", "suleyman", "Fazla sulhsever"), -3);
  assert.equal(kalem("pasa_yigit", "musa", "Gazi şehzade"), GAZI_SEHZADE_UC);
  assert.ok(GAZI_SEHZADE_UC > 0);
  assert.equal(kalem("bizans", "musa", "Akıncıların şehzadesi"), -3);
  // Sadık aktör daha yavaş kayar: adımı öbürlerinin %60'ıdır (oynaklık zarı ±2 ile).
  assert.ok(oz("candarli_ali", "sadik"));
  const f = sakin("mehmed");
  hafizaEkle(f, "candarli_ali", "suleyman", -60);
  hafizaEkle(f, "eyne_bey", "suleyman", -60);
  const once = { ali: f.aktorler.candarli_ali.sadakat.suleyman, eyne: f.aktorler.eyne_bey.sadakat.suleyman };
  sadakatGuncelle(f, veri);
  assert.ok(once.ali - f.aktorler.candarli_ali.sadakat.suleyman <= M.ESIK.adim * 0.6 + 2);
  assert.ok(once.eyne - f.aktorler.eyne_bey.sadakat.suleyman >= M.ESIK.adim - 2);
});

test("sadakat her mevsim yeniden hesaplanır; aktör hedefe adım adım yaklaşır ve taraf değiştirebilir", () => {
  const d = sakin("suleyman");
  // Süleyman gazi desteğini yitirir, Musa Rumeli'de görünür ve Mihaloğlu'nun gönlünü alır.
  d.sehzadeler.suleyman.mesruiyet.gazi = 5;
  d.sehzadeler.musa.saray = "eflak";
  d.sehzadeler.musa.mesruiyet.gazi = 95;
  lutufEkle(d, "mihaloglu_mehmed", "musa", 40);
  hafizaEkle(d, "mihaloglu_mehmed", "suleyman", -40);
  assert.equal(d.aktorler.mihaloglu_mehmed.taraf, "suleyman");
  const once = d.aktorler.mihaloglu_mehmed.sadakat.suleyman;
  const hedef = M.sadakatHedefi(d, veri, "mihaloglu_mehmed", "suleyman");
  assert.ok(hedef < once - M.ESIK.adim, "sınama için hedef belirgin düşük olmalı");
  sadakatGuncelle(d, veri);
  // Bir mevsimde en çok bir adım kayar; üstüne küçük (±2) bir oynaklık zarı biner.
  const kayma = once - d.aktorler.mihaloglu_mehmed.sadakat.suleyman;
  assert.ok(kayma >= M.ESIK.adim - 2 && kayma <= M.ESIK.adim + 2, `kayma bir adımı aşmamalı: ${kayma}`);
  for (let i = 0; i < 12 && d.aktorler.mihaloglu_mehmed.taraf === "suleyman"; i++) sadakatGuncelle(d, veri);
  assert.equal(d.aktorler.mihaloglu_mehmed.taraf, "musa", "Mihaloğlu Musa'ya geçmeliydi");
  assert.ok(d.gunluk.some((g) => g.tip === "saf_degisimi" && g.kim === "mihaloglu_mehmed"));
  assert.ok(d.istatistik.saf >= 1);
  assert.deepEqual(degismezler(d), []);
});

test("uç beyi safını değiştirirken ilini de götürür; ordu ildeyse ya da il kuşatmadaysa götüremez", () => {
  const kur = () => {
    const d = sakin("suleyman");
    d.sehzadeler.suleyman.mesruiyet.gazi = 0;
    d.sehzadeler.musa.saray = "eflak";
    d.sehzadeler.musa.mesruiyet.gazi = 100;
    lutufEkle(d, "mihaloglu_mehmed", "musa", 40);
    hafizaEkle(d, "mihaloglu_mehmed", "musa", 45);
    hafizaEkle(d, "mihaloglu_mehmed", "suleyman", -60);
    return d;
  };
  const d = kur();
  for (let i = 0; i < 14 && d.bolgeler.nigbolu.sahip === "suleyman"; i++) sadakatGuncelle(d, veri);
  assert.equal(d.aktorler.mihaloglu_mehmed.taraf, "musa");
  assert.equal(d.bolgeler.nigbolu.sahip, "musa", "Niğbolu beyle birlikte el değiştirmeli");
  const e = kur();
  e.sehzadeler.suleyman.konum = "nigbolu";
  for (let i = 0; i < 14; i++) sadakatGuncelle(e, veri);
  assert.equal(e.bolgeler.nigbolu.sahip, "suleyman", "ordu ildeyken bey ili götüremez");
});

test("dış güçler zayıfı, beyler güçlüyü tutar (güç dengesi kaleminin işareti)", () => {
  const d = sakin("suleyman");
  const guc = (aktor, p) => M.sadakatDokumu(d, veri, aktor, p).kalemler.find((k) => k.ad.startsWith("Güç dengesi"));
  assert.ok(veri.aktor.bizans.agirlik.guc < 0 && veri.aktor.evrenos.agirlik.guc > 0);
  assert.ok(M.gucPayi(d, veri, "suleyman") > 0.4 && M.gucPayi(d, veri, "musa") < 0.15);
  assert.match(guc("bizans", "suleyman").ad, /zayıfı tutar/);
  assert.ok(guc("bizans", "suleyman").deger < 0, "Bizans güçlü Süleyman'dan çekinir");
  assert.ok(guc("bizans", "musa").deger > 0, "Bizans zayıf Musa'yı kollar");
  assert.ok(guc("evrenos", "suleyman").deger > 0, "bey güçlüye yanaşır");
  assert.ok(guc("evrenos", "musa").deger < 0);
});

test("kardeş kanı: öldürmek asker, hazine ve toprak verir; hanedan, halk ve ulema bedel ödetir", () => {
  const d = sakin("mehmed");
  for (const id of veri.bolgeSirasi.filter((x) => veri.bolge[x].kok === "ankara")) d.bolgeler[id].sahip = "isa"; // Ankara, Kırşehir, Bozok
  d.bolgeler.bursa.sahip = "isa";
  d.sehzadeler.isa.asker = 20;
  d.sehzadeler.isa.akce = 40;
  d.sehzadeler.mehmed.mesruiyet.ulema = 40; // fetva eşiğinin altı
  d.tur = 4; // Güz 1403: İsa'nın tarihteki sonunun mevsimi
  const once = M.klon(d.sehzadeler.mehmed);
  esirDus(d, veri, "mehmed", "isa", "sınama");
  assert.equal(d.sehzadeler.isa.durum, "tutsak");
  assert.deepEqual(d.bekleyen.at(-1), { tip: "esir", esir: "isa", secenekler: ["oldur", "hapset", "saliver"] });
  assert.equal(d.bolgeler.ankara.sahip, "mehmed", "bitişik il galibe kalır");
  assert.equal(d.bolgeler.bursa.sahip, null, "bitişik olmayan il sahipsiz kalır");
  const r = M.kararVer(d, veri, "oldur").durum;
  const m = r.sehzadeler.mehmed;
  assert.equal(r.sehzadeler.isa.hayatta, false);
  assert.equal(r.sehzadeler.isa.olum.fail, "mehmed");
  assert.equal(m.kan, 1);
  assert.equal(m.mesruiyet.hanedan, once.mesruiyet.hanedan + M.KAN_BEDELI.hanedan);
  assert.equal(m.mesruiyet.halk, once.mesruiyet.halk + M.KAN_BEDELI.halk);
  assert.equal(m.mesruiyet.ulema, 40 + M.KAN_BEDELI.ulema);
  assert.ok(m.asker > once.asker, "esirin askerinin bir kısmı galibe geçer");
  assert.ok(r.sehzadeler.suleyman.kin.mehmed >= 10 && r.sehzadeler.musa.kin.mehmed >= 10, "öbür kardeşler katile kin bağlar");
  const kayit = r.gunluk.find((g) => g.tip === "kardes_kani");
  assert.equal(kayit.etiket, "tarihte_olan", "Mehmed'in İsa'yı 1403 dolayında ortadan kaldırması tarihe uyar");
  assert.equal(kayit.celiski, true, "İsa'nın akıbeti kaynaklarda çelişkili; kayıt bunu taşımalı");
  // Her aktör kardeş kanını sadakat hesabında hatırlar.
  for (const id of ["bayezid_pasa", "fazlullah", "bizans"]) {
    assert.ok(M.sadakatDokumu(r, veri, id, "mehmed").kalemler.find((k) => k.ad === "Kardeş kanı").deger < 0, `${id} kardeş kanını unutmuş`);
  }
  assert.deepEqual(degismezler(r), []);
});

test("fetva: uleması güçlü şehzadede halk ve ulema tepkisi yarıya iner, hanedan bedeli tam ödenir", () => {
  const d = sakin("mehmed");
  d.sehzadeler.mehmed.mesruiyet.ulema = 80;
  const once = { ...d.sehzadeler.mehmed.mesruiyet };
  assert.ok(M.fetvaEsigi(d, veri, "mehmed") <= M.FETVA_ESIGI);
  const sonuc = kardesKani(d, veri, "mehmed", "isa", "idam");
  assert.equal(sonuc.fetva, true);
  const m = d.sehzadeler.mehmed.mesruiyet;
  assert.equal(m.hanedan, once.hanedan + M.KAN_BEDELI.hanedan);
  assert.equal(m.halk, once.halk + M.KAN_BEDELI.halk / 2);
  assert.equal(m.ulema, 80 + M.KAN_BEDELI.ulema / 2);
});

test("merhametin bedeli: hapsedilen kaçabilir, salıverilen kin bağlayıp bir saraya sığınır ve hedef alır", () => {
  // Hapset: meşruiyet kazanılır, kardeş tutsak kalır ve her mevsim kaçmayı dener.
  let d = sakin("mehmed");
  esirDus(d, veri, "mehmed", "isa", "sınama");
  let once = { ...d.sehzadeler.mehmed.mesruiyet };
  d = M.kararVer(d, veri, "hapset").durum;
  assert.ok(d.sehzadeler.mehmed.mesruiyet.hanedan > once.hanedan && d.sehzadeler.mehmed.mesruiyet.halk > once.halk);
  assert.equal(d.sehzadeler.isa.durum, "tutsak");
  assert.ok(eylem(d, { tip: "infaz", hedef: "isa" }) && eylem(d, { tip: "saliver", hedef: "isa" }));
  // Kaçış şansa bağlıdır ve tutsak zindanda ölebilir: birkaç oyunda denenir, birinde kaçması beklenir.
  let kacti = false;
  for (const tohum of ["test", "kacis-b", "kacis-c", "kacis-d"]) {
    if (tohum !== "test") {
      d = sakin("mehmed", { tohum });
      esirDus(d, veri, "mehmed", "isa", "sınama");
      d = M.kararVer(d, veri, "hapset").durum;
    }
    for (let i = 0; i < 40 && !kacti && !d.sonuc && d.sehzadeler.isa.hayatta; i++) {
      d = mevsimGecir(d, 1);
      // Kaçan tutsak sürgüne düşer; aynı mevsimde toprak da tutabilir (rakipler mevsim içinde oynar).
      kacti = d.sehzadeler.isa.hayatta && d.sehzadeler.isa.durum !== "tutsak";
    }
    // Bu sınama tutsağın kendi kaçışını ölçer: bir kardeşin tertibiyle kaçırılan (kin +25, taban yok) sayılmaz, sıradaki oyuna geçilir.
    if (kacti && d.gunluk.findLast((g) => g.tip === "kacis" && g.kim === "isa")?.veri?.kaciran) kacti = false;
    if (kacti) break;
  }
  assert.ok(kacti, "40 mevsimde tutsak hiç kaçamadı");
  assert.ok(d.sehzadeler.isa.kin.mehmed >= KIN_ESIGI, "kaçan kardeş hedef alacak kadar kin bağlamalı");
  // Salıver: en çok meşruiyet, ama kardeş kinle geri döner.
  d = sakin("mehmed");
  esirDus(d, veri, "mehmed", "isa", "sınama");
  once = { ...d.sehzadeler.mehmed.mesruiyet };
  d = M.kararVer(d, veri, "saliver").durum;
  assert.equal(d.sehzadeler.mehmed.mesruiyet.hanedan, once.hanedan + 6);
  assert.equal(d.sehzadeler.isa.durum, "surgun");
  assert.ok(veri.saray[d.sehzadeler.isa.saray]);
  assert.ok(d.sehzadeler.isa.kin.mehmed >= KIN_ESIGI, "salıverilen kardeş hedef alacak kadar kin bağlamalı");
  assert.ok(d.sehzadeler.isa.asker >= 3);
  assert.equal(d.sehzadeler.mehmed.kan, 0);
  assert.deepEqual(degismezler(d), []);
  // Eski bir ahit kini eksiye çekmiş olsa da salıverme kini eşiğin üstüne taşır.
  const dost = sakin("mehmed");
  dost.sehzadeler.isa.kin.mehmed = -10;
  esirDus(dost, veri, "mehmed", "isa", "sınama");
  dost.bekleyen = [];
  saliver(dost, veri, "mehmed", "isa");
  assert.ok(dost.sehzadeler.isa.kin.mehmed >= KIN_ESIGI);
});

test("öldürmezsen o seni hedef alır: kin rakibin sefer hedefini, tertibini, sığındığı sarayı ve adam toplamasını belirler", (t) => {
  // 1) Sefer hedefi: İsa Sultanönü'nde; bir yanında Mehmed'in Ankara'sı, öbür yanında Süleyman'ın Kocaeli'si.
  const cephe = (kin) => {
    const d = sakin("suleyman");
    d.tur = 8;
    d.bolgeler.eskisehir.sahip = "isa";
    d.bolgeler.kocaeli.sahip = "suleyman";
    for (const id of veri.bolgeSirasi.filter((x) => veri.bolge[x].kok === "ankara")) d.bolgeler[id].sahip = "mehmed";
    Object.assign(d.sehzadeler.isa, { konum: "eskisehir", asker: 45, kin });
    return yzOrduHamlesi(d, veri, "isa");
  };
  assert.deepEqual(cephe({ mehmed: 60 }), { tip: "sefer", hedef: "ankara" }, "kin bağlanan kardeşin iline yürümeli");
  assert.notDeepEqual(cephe({}), { tip: "sefer", hedef: "ankara" }, "kin yokken aynı sefer çıkmamalı (fark kinden gelmeli)");
  // Kin gözü karartır ama aynı duvara baş vurdurmaz: az önce eli boş döndüğü ile yeniden yürümez.
  const bozgunlu = (() => {
    const d = sakin("suleyman");
    d.tur = 8;
    d.bolgeler.eskisehir.sahip = "isa";
    d.bolgeler.kocaeli.sahip = "suleyman";
    for (const id of veri.bolgeSirasi.filter((x) => veri.bolge[x].kok === "ankara")) d.bolgeler[id].sahip = "mehmed";
    Object.assign(d.sehzadeler.isa, { konum: "eskisehir", asker: 45, kin: { mehmed: 60 }, sonBozgun: { bolge: "ankara", tur: 7 } });
    return yzOrduHamlesi(d, veri, "isa");
  })();
  assert.notDeepEqual(bozgunlu, { tip: "sefer", hedef: "ankara" }, "eli boş döndüğü ile hemen yeniden yürümemeli");
  // Sefer boş dönünce kayıt düşer.
  const kayit = sakin("isa");
  kayit.bolgeler.eskisehir.sahip = "isa";
  kayit.bolgeler.ankara.sahip = "mehmed";
  Object.assign(kayit.sehzadeler.isa, { konum: "eskisehir", asker: 12 });
  Object.assign(kayit.sehzadeler.mehmed, { konum: "ankara", asker: 90 });
  const r0 = seferYap(kayit, veri, "isa", "ankara");
  if (r0.kazandi === false && kayit.sehzadeler.isa.hayatta) assert.deepEqual(kayit.sehzadeler.isa.sonBozgun, { bolge: "ankara", tur: kayit.tur });

  // 2) Salıverilen kardeş: kinliyken suikast ve iftira kurar, adam toplar; kin yokken kurmaz.
  const surgun = (kin) => {
    const d = sakin("mehmed");
    d.tur = 8;
    esirDus(d, veri, "mehmed", "isa", "sınama");
    d.bekleyen = [];
    saliver(d, veri, "mehmed", "isa");
    Object.assign(d.sehzadeler.isa, { asker: 16, akce: 40 });
    d.sehzadeler.isa.kin.mehmed = kin;
    const c = divanBaglami(d, veri, "isa");
    const puan = (e) => M.divanPuani(d, veri, "isa", e, c);
    return {
      d,
      kinli: c.kinli,
      taraftar: puan({ tip: "taraftar" }),
      suikast: puan({ tip: "tertip", tur: "suikast", hedef: "mehmed" }),
      iftira: puan({ tip: "tertip", tur: "iftira", hedef: "mehmed", alan: "hanedan" }),
      saray: (saray) => puan({ tip: "siginma", saray }),
    };
  };
  const kinsiz = surgun(0);
  const kinli = surgun(60);
  const davali = surgun(KAN_DAVASI + 5);
  assert.equal(kinsiz.kinli, false);
  assert.equal(kinli.kinli, true);
  assert.equal(kinsiz.suikast, 0);
  assert.equal(kinli.suikast, 0, "sıradan kin suikasta götürmez");
  assert.ok(davali.suikast > 10, "kan davasına dönen kin suikast kurdurur");
  assert.ok(kinli.iftira > kinsiz.iftira && kinli.iftira > 0, "kinli kardeş iftira kurar");
  // Kinle kurulan tertipler arasında ara vardır: az önce tertip kurmuş kardeş yenisini kurmaz (sarmal olmaz).
  const yeniKurmus = surgun(KAN_DAVASI + 5);
  yeniKurmus.d.sehzadeler.isa.sonTertip = yeniKurmus.d.tur - 2;
  assert.equal(M.divanPuani(yeniKurmus.d, veri, "isa", { tip: "tertip", tur: "suikast", hedef: "mehmed" }, divanBaglami(yeniKurmus.d, veri, "isa")), 0);
  yeniKurmus.d.sehzadeler.isa.sonTertip = yeniKurmus.d.tur - KIN_TERTIP_ARASI;
  assert.ok(M.divanPuani(yeniKurmus.d, veri, "isa", { tip: "tertip", tur: "suikast", hedef: "mehmed" }, divanBaglami(yeniKurmus.d, veri, "isa")) > 10);
  assert.ok(kinli.taraftar > kinsiz.taraftar, "kinli sürgün dönmek için adam toplamalı");
  // Elinde süren bir tertip varken kin ikinci bir tertip kurdurmaz.
  const mesgul = surgun(KAN_DAVASI + 5);
  mesgul.d.tertipler.push({ id: 99, kim: "isa", tur: "iftira", hedef: "mehmed", alan: "halk", guc: 10, baslangic: mesgul.d.tur });
  assert.equal(M.divanPuani(mesgul.d, veri, "isa", { tip: "tertip", tur: "suikast", hedef: "mehmed" }, divanBaglami(mesgul.d, veri, "isa")), 0);
  // Sığınılan saray: kin bağladığı kardeşin sınırındaki saray, dostça karşılıyorsa dönüş kapısıdır.
  const sinir = Object.keys(veri.saray).find((id) => veri.saray[id].komsu.some((b) => kinli.d.bolgeler[b].sahip === "mehmed"));
  assert.ok(sinir, "Mehmed'in sınırında bir saray olmalı");
  for (const x of [kinli, kinsiz]) {
    x.d.sehzadeler.isa.saray = Object.keys(veri.saray).find((id) => id !== sinir && !veri.saray[id].komsu.some((b) => x.d.bolgeler[b].sahip === "mehmed"));
    x.d.aktorler[x.d.sehzadeler.isa.saray].sadakat.isa = 60;
    x.d.aktorler[sinir].sadakat.isa = 55;
  }
  const sarayPuani = (x) => M.divanPuani(x.d, veri, "isa", { tip: "siginma", saray: sinir }, divanBaglami(x.d, veri, "isa"));
  assert.ok(sarayPuani(kinli) >= 22, "kinli sürgün hasmının sınırına geçmeli");
  assert.ok(sarayPuani(kinsiz) < sarayPuani(kinli));

  // 3) Davranış: aynı oyunun iki kopyası, yalnız salıverilen İsa'nın kini farklı. Kinli İsa Mehmed'e daha çok yönelir.
  // Kin tazeyken (ilk 6 mevsim) ve 96 oyunda ölçülür: uzun ufukta oyunun kendi gidişatı farkı gürültüye boğar.
  const CAGRISIZ = 40; // bu mevsimde verilmiş sayılan çağrı: bekleme süresi ölçümün sonunu aşar
  let kinliIs = 0;
  let kinsizIs = 0;
  let oyun = 0;
  const dusmanca = (d, bas) => d.gunluk.filter((g) => g.t >= bas && g.kim === "isa" && g.hedef === "mehmed" && ["sefer", "kusatma", "akin", "hucum", "tertip"].includes(g.tip)).length;
  for (let i = 0; i < 96; i++) {
    // Yalnız kin ölçülsün: İsa'nın "beyleri çağır" kararı (ordusunu büyütür, beyliklerin hatırını harcar; kinsizken de
    // saldırganlaştırır, sürgünde sığınacak kapıyı daraltır) ön oynatmada ve ölçüm süresince beklemede tutulur.
    const bas = M.klon(hazirOyun({ sehzade: "mehmed", mod: "alternatif", tohum: `kinb-${i}` }));
    bas.bayraklar.cagri_isa = CAGRISIZ;
    let d = mevsimGecir(bas, 6);
    if (d.sonuc || !d.sehzadeler.isa.hayatta || d.sehzadeler.isa.durum === "tutsak" || d.sehzadeler.mehmed.durum !== "hukumdar") continue;
    d = M.klon(d);
    d.bekleyen = [];
    esirDus(d, veri, "mehmed", "isa", "sınama");
    d.bekleyen = [];
    saliver(d, veri, "mehmed", "isa");
    d.bayraklar.cagri_isa = CAGRISIZ;
    const kinsizKopya = M.klon(d);
    kinsizKopya.sehzadeler.isa.kin.mehmed = 0;
    kinliIs += dusmanca(mevsimGecir(M.klon(d), 6), d.tur);
    kinsizIs += dusmanca(mevsimGecir(kinsizKopya, 6), d.tur);
    oyun++;
  }
  t.diagnostic(`${oyun} oyunda salıverilen İsa'nın Mehmed'e yönelik işleri: kinli ${kinliIs}, kinsiz ${kinsizIs}`);
  assert.ok(oyun >= 24, "karşılaştırma için yeterli oyun yok");
  // Eşik 1,3 kat, 96 oyun. Gerçek oran ~1,5'tir (144 oyunda: Aralık 2026 ana dalı 128/83 = 1,54; elçi düzeltmesi ve
  // oyuncu olay tavanından sonra 126/84 = 1,50). 48 oyunluk örnek tohuma göre 1,1-1,5 arasında oynuyordu: 1,5 eşiği
  // ana dalda bile sınırdaydı (42/28), motordaki her değişiklik testi kırıyordu.
  assert.ok(kinliIs >= kinsizIs * 1.3 && kinliIs >= 20, `kin davranışı değiştirmiyor (kinli ${kinliIs}, kinsiz ${kinsizIs})`);
});

test("ahit ile kuşatma bir arada olmaz: kuşatma sürerken ahit konuşulmaz; kartla ya da anlaşmayla gelen ahit kuşatmayı kaldırır", () => {
  const d = sakin("isa");
  d.bolgeler.ankara.sahip = "mehmed";
  d.bolgeler.eskisehir.sahip = "isa";
  Object.assign(d.sehzadeler.isa, { konum: "eskisehir", asker: 50 });
  d.kusatmalar.ankara = { kim: "isa", baslangic: d.tur, ilerleme: 1 };
  assert.deepEqual(aralarindaKusatma(d, "isa", "mehmed"), ["ankara"]);
  assert.deepEqual(aralarindaKusatma(d, "mehmed", "isa"), ["ankara"]);
  assert.deepEqual(aralarindaKusatma(d, "isa", "suleyman"), []);
  // Değerlendirme iki yönde de ret; eylem listesinde teklif yok.
  assert.deepEqual(M.ahitDegerlendir(d, veri, "mehmed", "isa", "saldirmazlik"), { kabul: false, neden: "kusatma" });
  assert.deepEqual(M.ahitDegerlendir(d, veri, "isa", "mehmed", "ittifak"), { kabul: false, neden: "kusatma" });
  assert.equal(eylem(d, { tip: "ahit", kardes: "mehmed" }), undefined);
  assert.ok(eylem(d, { tip: "ahit", kardes: "musa" }) || eylem(d, { tip: "ahit", kardes: "suleyman" }), "kuşatma yalnız o kardeşle ahdi engeller");
  // Olay kartı ahit bağlarsa kuşatma kalkar ve günlüğe düşer.
  const k = M.klon(d);
  etkiUygula(k, veri, "isa", { ahit: { mehmed: "saldirmazlik" } });
  assert.ok(M.ahitBul(k, "isa", "mehmed"));
  assert.equal(k.kusatmalar.ankara, undefined);
  assert.ok(k.gunluk.some((g) => g.tip === "kusatma_kalkti" && g.veri.bolge === "ankara"));
  assert.deepEqual(degismezler(k), []);
  // Doğrudan kurulan ahit (Kırşehir gibi) de aynı kurala uyar.
  const k2 = M.klon(d);
  ahitKur(k2, veri, "mehmed", "isa", "ittifak");
  assert.equal(k2.kusatmalar.ankara, undefined);
  // Değişmez: ahit ile kuşatmanın yan yana durduğu bir durum hata sayılır.
  const bozuk = M.klon(d);
  bozuk.ahitler.push({ a: "isa", b: "mehmed", tur: "ittifak", baslangic: bozuk.tur, bitis: bozuk.tur + M.AHIT_SURESI });
  assert.ok(degismezler(bozuk).some((x) => x.includes("ahit") && x.includes("kuşatma")));
});

test("rehine kartla da ahit yapamaz, yola çıkamaz: emanet sürerken bu türden kart gelmez, etkisi de işlemez", () => {
  const d = oyun("musa", { mod: "alternatif" });
  assert.equal(d.sehzadeler.musa.emanet, true);
  const k = M.klon(d);
  etkiUygula(k, veri, "musa", { ahit: { mehmed: "ittifak" } });
  assert.equal(M.ahitBul(k, "musa", "mehmed"), null, "rehine kartla ahit kuramaz");
  etkiUygula(k, veri, "mehmed", { ahit: { musa: "ittifak" } });
  assert.equal(M.ahitBul(k, "musa", "mehmed"), null, "rehineyle de ahit kurulamaz");
  // Rehineyken uygun kartların hiçbiri saray değiştirmez, ahit kurmaz.
  const yasak = (kart) => kart.secenekler.some((sec) => [sec.etki, sec.zar?.etki, sec.zar?.yoksa].some((e) => e && (e.saray || e.ahit)));
  assert.ok(veri.kartSirasi.some((id) => yasak(veri.kart[id]) && (veri.kart[id].kosul?.sehzade ?? ["musa"]).includes("musa")), "sınama boş kalmasın: Musa'ya gelebilen böyle kartlar var");
  for (let t = 0; t < 6; t++) {
    const x = M.klon(d);
    x.bekleyen = [];
    x.tur = t;
    for (const kart of M.uygunKartlar(x, veri, "musa")) assert.ok(!yasak(kart), `rehineye gelmemeli: ${kart.id}`);
  }
  // Oyun içinde: 60 rastgele oyunda rehine Musa'nın hiç ahdi olmaz, sarayı değişmez.
  for (let i = 0; i < 60; i++) {
    let x = hazirOyun({ sehzade: "musa", mod: "alternatif", tohum: `emanet-${i}` });
    const sec = (b) => b.secenekler[(i + x.tur) % b.secenekler.length];
    for (let n = 0; n < 6 && !x.sonuc && x.sehzadeler.musa.emanet; n++) {
      assert.equal(x.ahitler.filter((a) => a.a === "musa" || a.b === "musa").length, 0, `tohum emanet-${i}: rehine ahit yaptı`);
      assert.equal(x.sehzadeler.musa.saray, "germiyan", `tohum emanet-${i}: rehine yer değiştirdi`);
      x = kararlariKapat(M.turuBitir(kararlariKapat(x, sec), veri).durum, sec);
    }
  }
});

test("Musa'nın Eflak'a sığınması: yalnız Kırşehir'in ardından ve tarihteki mevsiminde tarihî, başka her yol alternatif", () => {
  const gecis = veri.olay.musa_rumeliye_gecer;
  assert.equal(M.turAdi(gecis.tur), "Yaz 1409");
  const kur = (tur, kirsehir) => {
    const d = sakin("musa");
    d.tur = tur;
    if (kirsehir) d.bayraklar.kirsehir = true;
    Object.assign(d.sehzadeler.musa, { durum: "surgun", saray: "candar", konum: null });
    d.aktorler.eflak.sadakat.musa = 80;
    const r = yap(d, { tip: "siginma", saray: "eflak" });
    return r.durum.gunluk.findLast((g) => g.tip === "siginma");
  };
  const tarihi = kur(gecis.tur, true);
  assert.equal(tarihi.etiket, "tarihte_olan");
  assert.equal(tarihi.celiski, true, "geçişin yılı kaynaklarda çelişkili");
  assert.ok(tarihi.kaynak.length > 0);
  assert.equal(kur(gecis.tur + 1, true).etiket, "tarihte_olan", "bir mevsimlik pay");
  assert.equal(kur(gecis.tur, false).etiket, "alternatif", "Kırşehir olmadan geçiş tarihte olan değildir");
  assert.equal(kur(gecis.tur + 4, true).etiket, "alternatif", "bir yıl sonra geçiş alternatiftir");
  assert.equal(kur(24, false).etiket, "alternatif", "Güz 1408 tek başına tarihî saymaz");
  assert.equal(kur(10, true).etiket, "alternatif");
  // Yenilip, kovulup ya da zindandan çıkıp Eflak'a düşmek "Musa Rumeli'ye geçer" olayı değildir; kendi isteğiyle geçiş öyledir.
  const zorla = sakin("mehmed");
  zorla.tur = 20;
  sarayaYerles(zorla, "musa", "eflak", false);
  assert.equal(zorla.bayraklar.musaGecti, true, "davranış bayrağı yine kurulur");
  assert.equal(zorla.olaySonucu.musa_rumeliye_gecer?.oldu, undefined, "zorla varış olay sayılmamalı");
  assert.ok(!M.tarihtenSapma(zorla, veri).some((f) => f.olay === "musa_rumeliye_gecer" && f.oyunda === 20));
  sarayaYerles(zorla, "musa", "eflak", true, false);
  assert.equal(zorla.olaySonucu.musa_rumeliye_gecer?.oldu, undefined, "kovulup varış da olay sayılmamalı");
  const istekle = sakin("mehmed");
  istekle.tur = 20;
  sarayaYerles(istekle, "musa", "eflak");
  assert.deepEqual(istekle.olaySonucu.musa_rumeliye_gecer, { tur: 20, oldu: true });
});

test("kartla safa geçen aktör aynı mevsimin sonunda geri dönmez: anlatı ile durum çelişmez", () => {
  const d = sakin("mehmed");
  const a = "mihaloglu_mehmed";
  d.aktorler[a].taraf = "musa";
  d.aktorler[a].sadakat.mehmed = 20;
  d.aktorler[a].sadakat.musa = 70;
  etkiUygula(d, veri, "mehmed", { aktorTaraf: { [a]: "@oyuncu" } });
  assert.equal(d.aktorler[a].taraf, "mehmed");
  assert.ok(d.aktorler[a].sadakat.mehmed >= M.ESIK.katil, "safa geçen aktörün bağlılığı da geçmeli");
  const e = mevsimGecir(d, 1);
  assert.equal(e.aktorler[a].taraf, "mehmed", "aynı mevsim geri döndü");
  assert.equal(e.gunluk.filter((g) => g.t === d.tur && g.tip === "saf_degisimi" && g.veri.aktor === a).length, 0);
  // Kalıcı bir kilit değildir: bağlılık sonraki mevsimlerde olağan hesabıyla kayabilir.
  const sonra = M.klon(e);
  sonra.aktorler[a].sadakat.mehmed = 5;
  sonra.aktorler[a].hafiza.mehmed = -40;
  sonra.aktorler[a].lutuf.mehmed = -40;
  const f = mevsimGecir(sonra, 4);
  assert.notEqual(f.aktorler[a].taraf, "mehmed", "biat süresi dolunca bağlılığı çöken aktör yine ayrılabilmeli");
  // Kartın saftan çıkardığı (zindana yollanan, kovulan) aktör de aynı mevsim geri dönmez.
  const z = sakin("mehmed");
  z.aktorler.mezid_bey.taraf = "mehmed";
  z.aktorler.mezid_bey.sadakat.mehmed = 95;
  etkiUygula(z, veri, "mehmed", { aktorTaraf: { mezid_bey: null } });
  assert.equal(z.aktorler.mezid_bey.taraf, null);
  const z1 = mevsimGecir(z, 1);
  assert.equal(z1.aktorler.mezid_bey.taraf, null, "zindana yollanan bey aynı mevsim safa dönmemeli");
  assert.equal(z1.gunluk.filter((g) => g.tip === "saf_degisimi" && g.veri.aktor === "mezid_bey").length, 0);
  // Ahdi çiğnenen kardeşin kini, ahdin yumuşattığı yerden değil sıfırdan sayılır: her zaman eşiği aşar.
  const ah = sakin("isa");
  ah.bolgeler.ankara.sahip = "mehmed";
  ah.bolgeler.eskisehir.sahip = "isa";
  Object.assign(ah.sehzadeler.isa, { konum: "eskisehir", asker: 60 });
  ah.ahitler.push({ a: "isa", b: "mehmed", tur: "saldirmazlik", baslangic: ah.tur, bitis: ah.tur + M.AHIT_SURESI });
  ah.sehzadeler.mehmed.kin.isa = -10;
  seferYap(ah, veri, "isa", "ankara");
  assert.ok(ah.sehzadeler.mehmed.kin.isa >= KIN_ESIGI, "ahdi çiğnenen kardeş kin bağlamalı");
});

test("eylem bedeli: listedeki her eylemin bedeli sayıdır, hazineyi aşmaz ve uygulanınca tam o kadar düşer", () => {
  for (const sehzade of ["suleyman", "mehmed", "musa", "isa"]) {
    const d = sakin(sehzade);
    d.sehzadeler[sehzade].akce = 80;
    for (const e of M.eylemler(d, veri)) {
      const bedel = M.eylemBedeli(d, veri, sehzade, e);
      assert.ok(Number.isFinite(bedel) && bedel >= 0, `${e.tip}: bedel sayı değil`);
      assert.ok(bedel <= d.sehzadeler[sehzade].akce, `${e.tip}: listede ama hazine yetmiyor`);
      assert.deepEqual(M.eylemBul(d, veri, e), e, `${e.tip}: eylemBul listedeki eylemi bulmalı`);
      if (!["asker", "taraftar", "lutuf", "imar", "tedbir", "tertip"].includes(e.tip)) continue;
      const r = M.oyna(d, veri, e);
      assert.ok(r.sonuc.tamam, `${e.tip}: ${r.sonuc.hata}`);
      assert.ok(Math.abs(d.sehzadeler[sehzade].akce - r.durum.sehzadeler[sehzade].akce - bedel) < 0.005, `${e.tip}: gösterilen bedel ile düşen akçe farklı`);
    }
  }
  assert.equal(M.eylemBul(sakin("mehmed"), veri, { tip: "yok" }), null);
});

test("emanet: Timur Anadolu'dayken rehine Musa ne saray değiştirebilir ne sefere çıkabilir; Timur çekilince serbest kalır", () => {
  let d = oyun("musa");
  assert.equal(d.sehzadeler.musa.emanet, true);
  assert.equal(M.ozet(d, veri).sehzadeler.musa.emanet, true);
  assert.ok(d.gorulenKartlar.includes("otagda_rehine"), "Musa'nın açılış kartı rehinelik olmalı");
  assert.equal(M.eylemler(d, veri).filter((e) => e.tip === "siginma" || e.sinif === "ordu").length, 0, "rehine yürüyemez");
  assert.ok(M.eylemler(d, veri).some((e) => e.tip === "taraftar"), "rehine gizlice adam toplayabilir");
  assert.equal(M.oyna(d, veri, { tip: "siginma", saray: "candar" }).sonuc.tamam, false);
  const k = M.klon(d);
  etkiUygula(k, veri, "musa", { saray: "karaman" });
  assert.equal(k.sehzadeler.musa.saray, "germiyan", "kart da rehineyi yerinden oynatamaz");
  // Öbür şehzadeler emanet değildir.
  for (const p of ["suleyman", "mehmed", "isa"]) assert.equal(d.sehzadeler[p].emanet, false);
  // Timur İlkbahar 1403'te çekilir: Musa serbest kalır, haber günlüğe düşer, saray değiştirebilir.
  d = mevsimGecir(d, 2);
  assert.equal(M.turAdi(d.tur), "İlkbahar 1403");
  assert.equal(d.bayraklar.timurAnadoluda, false);
  assert.equal(d.sehzadeler.musa.emanet, false);
  const kayit = d.gunluk.find((g) => g.tip === "emanet");
  assert.equal(kayit.kim, "musa");
  assert.equal(kayit.etiket, "tarihte_olan");
  assert.equal(kayit.celiski, true, "Musa'nın 1402-1403'te nerede olduğu kaynaklarda çelişkili");
  assert.ok(kayit.kaynak.length > 0);
  // Saray yeni değiştiyse (kartla ya da kendi kararıyla) bekleme süresi işler; o durumda yeniden sığınma sunulmaz.
  if (d.sehzadeler.musa.durum === "surgun" && d.sehzadeler.musa.sonSiginma === null) assert.ok(M.eylemler(kararlariKapat(d), veri).some((e) => e.tip === "siginma"), "serbest kalan Musa saray değiştirebilmeli");
  // Tarihî modda rakip Musa, Eflak'a çıkana dek (ya da 1410'a dek) sürgünde bekler: sefere çıkmaz.
  let r = oyun("mehmed");
  for (let i = 0; i < 12 && !r.sonuc; i++) r = mevsimGecir(r, 1);
  if (r.sehzadeler.musa.hayatta && !r.bayraklar.musaGecti) assert.notEqual(r.sehzadeler.musa.durum, "hukumdar", "rakip Musa 1405'e dek toprak kapmamalıydı");
  assert.equal(r.gunluk.some((g) => g.tip === "sefer" && g.kim === "musa"), false);
});

test("boğazlar: Timur Anadolu'dayken kapalı; açılınca gemisi ya da gemili dostu olan geçer", () => {
  const d = M.klon(oyun("suleyman"));
  d.bekleyen = [];
  d.sehzadeler.suleyman.konum = "gelibolu";
  assert.equal(d.bayraklar.timurAnadoluda, true);
  assert.ok(!M.seferHedefleri(d, veri, "suleyman").some((h) => h.bolge === "biga"), "Timur Anadolu'dayken boğaz geçilmemeli");
  d.bayraklar.timurAnadoluda = false;
  const hedef = M.seferHedefleri(d, veri, "suleyman").find((h) => h.bolge === "biga");
  assert.ok(hedef, "Gelibolu donanmasıyla Çanakkale geçilir");
  assert.ok(hedef.bogaz);
  // Çorlu-Kocaeli (İstanbul Boğazı) için donanma yetmez: gemili bir dost gerekir.
  d.sehzadeler.suleyman.konum = "corlu";
  for (const id of ["bizans", "venedik", "ceneviz"]) {
    d.aktorler[id].sadakat.suleyman = 30;
    d.aktorler[id].taraf = null;
  }
  d.ittifak.suleyman = {};
  d.evlilik.suleyman = {};
  assert.equal(M.gemiDostu(d, veri, "suleyman"), null);
  assert.ok(!M.seferHedefleri(d, veri, "suleyman").some((h) => h.bolge === "kocaeli"));
  d.ittifak.suleyman.bizans = true;
  assert.equal(M.gemiDostu(d, veri, "suleyman"), "bizans", "ahitli denizci güç gemi verir");
  assert.ok(M.seferHedefleri(d, veri, "suleyman").some((h) => h.bolge === "kocaeli"));
  // Anadolu'daki şehzadenin gemisi yoksa Rumeli'ye geçemez.
  const m = sakin("isa");
  m.sehzadeler.isa.konum = "biga";
  for (const id of ["bizans", "venedik", "ceneviz"]) m.aktorler[id].sadakat.isa = 30;
  assert.ok(!M.seferHedefleri(m, veri, "isa").some((h) => h.bolge === "gelibolu"));
});

test("muharebe gücü: kış, karşı yaka, yürüyüş, yurt ve dağ çarpanları dökümde görünür ve sonucu değiştirir", () => {
  const d = sakin("suleyman");
  d.sehzadeler.suleyman.konum = "gelibolu";
  const carpan = (g, parca) => g.kalemler.find((k) => k.ad.includes(parca))?.carpan;
  assert.equal(M.turBilgisi(d.tur).mevsim, "Güz");
  const guz = M.muharebeGucu(d, veri, "suleyman", "karesi", "saldiran");
  assert.equal(carpan(guz, "Yürüyüş"), SAVAS.yuruyus);
  assert.equal(carpan(guz, "Karşı yaka"), veri.sabit.karsiYakaCarpani);
  assert.equal(carpan(guz, "Kış"), undefined);
  const kis = M.klon(d);
  kis.tur = 1;
  const kisGucu = M.muharebeGucu(kis, veri, "suleyman", "karesi", "saldiran");
  assert.equal(carpan(kisGucu, "Kış"), veri.sabit.kisCarpani);
  assert.ok(kisGucu.toplam < guz.toplam);
  // Kendi yakasında karşı yaka cezası yoktur.
  assert.equal(carpan(M.muharebeGucu(d, veri, "suleyman", "selanik", "saldiran"), "Karşı yaka"), undefined);
  // Savunan: yurt ve dağ.
  const savunma = M.muharebeGucu(d, veri, "mehmed", "amasya", "savunan");
  assert.equal(carpan(savunma, "Yurt"), veri.sabit.yurtCarpani);
  assert.equal(carpan(savunma, "Dağlık"), veri.sabit.araziCarpani);
  assert.ok(savunma.kalemler.some((k) => k.ad.includes("Sur")));
  // Yurt üstünlüğü son yıllarda erir.
  const gec = M.klon(d);
  gec.tur = 43;
  assert.ok(M.yurtCarpani(gec, veri) < veri.sabit.yurtCarpani && M.yurtCarpani(gec, veri) >= 1);
  // Tahmin, dökümleriyle birlikte gelir. İsa'nın ordusu Bursa'da beklerse Karesi'yi garnizon savunur.
  d.sehzadeler.isa.durus = "bekle";
  const t = M.seferTahmini(d, veri, "suleyman", "karesi");
  assert.equal(t.tip, "garnizon");
  assert.ok(t.oran > 0 && t.kalemler.saldiri.length && t.kalemler.savunma.length);
});

test("karşılama: komşu ildeki ordu saldırıya uğrayan ile koşar; 'bekle' duruşunda ya da kuşatmadayken koşmaz", () => {
  const d = sakin("suleyman");
  // İsa'nın ordusu Bursa'da; Biga, Karesi üzerinden bir konak. Süleyman Gelibolu'dan boğazı geçip Biga'ya yürür.
  d.sehzadeler.suleyman.konum = "gelibolu";
  d.sehzadeler.suleyman.asker = 20;
  d.sehzadeler.isa.asker = 40;
  d.sehzadeler.isa.durus = "karsila";
  assert.equal(karsilar(d, veri, "isa", "suleyman", "biga"), true);
  assert.equal(M.seferTahmini(d, veri, "suleyman", "biga").tip, "meydan");
  const e = M.klon(d);
  const sonuc = seferYap(e, veri, "suleyman", "biga");
  assert.equal(sonuc.karsilama, true);
  assert.equal(sonuc.tip, "meydan");
  assert.ok(e.gunluk.some((g) => g.tip === "karsilama" && g.kim === "isa"));
  assert.ok(e.istatistik.muharebe === 1);
  // Bekle duruşu: ordu kıpırdamaz, garnizon savunur.
  d.sehzadeler.isa.durus = "bekle";
  assert.equal(karsilar(d, veri, "isa", "suleyman", "biga"), false);
  assert.equal(M.seferTahmini(d, veri, "suleyman", "biga").tip, "garnizon");
  // Temkinli duruş: ezilecekse koşmaz, dengi gelmişse koşar.
  d.sehzadeler.isa.durus = "temkinli";
  d.sehzadeler.suleyman.asker = 200;
  d.sehzadeler.isa.asker = 10;
  assert.equal(karsilar(d, veri, "isa", "suleyman", "biga"), false);
  d.sehzadeler.suleyman.asker = 20;
  d.sehzadeler.isa.asker = 40;
  assert.equal(karsilar(d, veri, "isa", "suleyman", "biga"), true);
  // Komşu değilse koşamaz.
  d.sehzadeler.isa.durus = "karsila";
  assert.equal(karsilar(d, veri, "mehmed", "suleyman", "biga"), false);
});

test("çözülme: itibarı düşük kardeşin askeri meydanda karşıya akar; fark küçükse kimse kıpırdamaz", () => {
  const d = sakin("suleyman");
  const s = d.sehzadeler.suleyman;
  const m = d.sehzadeler.musa;
  Object.assign(s.mesruiyet, { hanedan: 50, gazi: 50, halk: 50 });
  Object.assign(m.mesruiyet, { hanedan: 50, gazi: 50, halk: 50 });
  assert.equal(birlikPuani(d, "suleyman"), 50);
  assert.equal(cozulme(d, "suleyman", "musa"), null, "eşit itibarda çözülme olmaz");
  Object.assign(s.mesruiyet, { hanedan: 30, gazi: 15, halk: 30 }); // birlik 25
  Object.assign(m.mesruiyet, { hanedan: 60, gazi: 90, halk: 75 }); // birlik 75
  s.asker = 60;
  m.asker = 30;
  const c = cozulme(d, "suleyman", "musa");
  assert.equal(c.kimden, "suleyman");
  assert.equal(c.kime, "musa");
  assert.equal(c.oran, SAVAS.cozulmeEnCok, "50 puanlık fark tavana vurur");
  assert.equal(c.giden, 18);
  assert.equal(c.gecen, 9);
  // Kardeş kanı ve bezginlik birliği bozar.
  s.kan = 2;
  s.bezginlik = 10;
  assert.equal(birlikPuani(d, "suleyman"), 25 - 6 - 5);
  // Tahmin çözülmeyi hesaba katar ve orduları olduğu gibi bırakır.
  d.sehzadeler.musa.durum = "hukumdar";
  d.sehzadeler.musa.saray = null;
  d.sehzadeler.musa.konum = "nigbolu";
  d.bolgeler.nigbolu.sahip = "musa";
  d.sehzadeler.suleyman.konum = "sofya";
  const t = M.seferTahmini(d, veri, "suleyman", "nigbolu");
  assert.equal(t.tip, "meydan");
  assert.equal(t.cozulme.kimden, "suleyman");
  assert.equal(d.sehzadeler.suleyman.asker, 60, "tahmin orduyu değiştirmemeli");
  assert.equal(d.sehzadeler.musa.asker, 30);
  // Gerçek seferde çözülme uygulanır ve günlüğe yazılır.
  const once = d.sehzadeler.suleyman.asker;
  seferYap(d, veri, "suleyman", "nigbolu");
  assert.ok(d.gunluk.some((g) => g.tip === "cozulme" && g.hedef === "suleyman"));
  assert.ok(d.sehzadeler.suleyman.asker < once - 10);
});

test("kuşatma: surlu il hemen düşmez, mevsim mevsim ilerler; hücum hızlandırır, yardım kaldırır", () => {
  const d = sakin("suleyman");
  // Süleyman ezici güçle Gelibolu'dan Karesi'ye değil, surlu Bursa'ya komşu Karesi üzerinden yürüsün: önce Karesi onun olsun.
  d.bolgeler.karesi.sahip = "suleyman";
  d.sehzadeler.suleyman.konum = "karesi";
  d.sehzadeler.suleyman.asker = 150;
  d.sehzadeler.isa.asker = 12;
  d.sehzadeler.isa.konum = "bursa";
  d.sehzadeler.isa.durus = "bekle";
  assert.equal(d.bolgeler.bursa.kale, 3);
  const t = M.seferTahmini(d, veri, "suleyman", "bursa");
  assert.equal(t.kusatmaGerekir, true);
  seferYap(d, veri, "suleyman", "bursa");
  const kusatma = d.kusatmalar.bursa;
  if (d.sehzadeler.isa.durum === "tutsak" || !d.sehzadeler.isa.hayatta) {
    // Meydanda bozulan İsa kovalamada yakalanmış olabilir; o zaman il doğrudan düşmüştür.
    assert.equal(d.bolgeler.bursa.sahip, "suleyman");
    return;
  }
  assert.ok(kusatma, "surlu il kuşatılmalıydı");
  assert.equal(kusatma.kim, "suleyman");
  assert.equal(d.bolgeler.bursa.sahip, "isa", "kale hemen düşmez");
  assert.equal(d.sehzadeler.suleyman.konum, "bursa");
  // Sur 3: bir mevsim ve 15 gün dayanır (günlük işleyiş; eski mevsimlik motorda ilk ilerleme başladığı mevsimin
  // kapanışında hemen eklenir, kale ikinci kapanışta düşerdi).
  assert.equal(M.ozet(d, veri).kusatmalar[0].gereken, M.kusatmaSuresi(3));
  assert.equal(M.kusatmaSuresi(3), 1.5);
  const askerOnce = d.sehzadeler.suleyman.asker;
  kusatmalariIsle(d, veri);
  assert.equal(d.bolgeler.bursa.sahip, "isa", "üç surlu kale tek mevsimde düşmez");
  assert.ok(d.kusatmalar.bursa.ilerleme > 0);
  assert.ok(d.sehzadeler.suleyman.asker < askerOnce, "kuşatan ordu erir");
  d.tur += 1; // kış: ilerleme yarıya iner
  kusatmalariIsle(d, veri);
  d.tur += 1;
  kusatmalariIsle(d, veri);
  assert.equal(d.bolgeler.bursa.sahip, "suleyman", "kuşatma sonunda kale düşmeliydi");
  assert.equal(d.kusatmalar.bursa, undefined);
  assert.ok(d.gunluk.some((g) => g.tip === "baskent" && g.hedef === "isa"), "taht şehrinin düşüşü günlüğe yazılmalı");
});

test("taht şehri düşerse hazine yağmalanır, hanedan itibarı ve adamların güveni sarsılır", () => {
  const d = sakin("mehmed");
  d.sehzadeler.isa.akce = 100;
  d.sehzadeler.isa.konum = "karesi";
  d.sehzadeler.isa.durus = "bekle";
  d.sehzadeler.mehmed.asker = 200;
  d.bolgeler.iznik.sahip = "mehmed";
  d.sehzadeler.mehmed.konum = "iznik";
  d.bolgeler.bursa.kale = 1; // surları yıkık: doğrudan düşer
  const once = M.klon(d);
  seferYap(d, veri, "mehmed", "bursa");
  assert.equal(d.bolgeler.bursa.sahip, "mehmed");
  assert.equal(d.sehzadeler.isa.akce, 65, "taht şehri düşünce hazinenin %35'i yağmalanır");
  assert.equal(d.sehzadeler.mehmed.akce, once.sehzadeler.mehmed.akce + 35);
  assert.ok(d.sehzadeler.isa.mesruiyet.hanedan <= once.sehzadeler.isa.mesruiyet.hanedan - 7);
  assert.ok(d.sehzadeler.mehmed.mesruiyet.hanedan > once.sehzadeler.mehmed.mesruiyet.hanedan);
  assert.ok(d.aktorler.sari_timurtas.lutuf.isa < once.aktorler.sari_timurtas.lutuf.isa);
  assert.ok(d.bolgeler.bursa.yikim >= 1 && d.bolgeler.bursa.huzursuzluk >= 2, "el değiştiren il yıpranır");
});

test("ahit: teklif, kabul ve ret kuralları; ahdi çiğneyen hanedan ve ulema önünde bedel öder", () => {
  // Ortak tehdit: Süleyman ikisinden de güçlüyken Mehmed, İsa'nın saldırmazlık teklifini kabul eder.
  const d = sakin("isa");
  assert.deepEqual(M.ahitDegerlendir(d, veri, "mehmed", "isa", "saldirmazlik"), { kabul: true, neden: "ortak" });
  // Güçlü ve gururlu Süleyman, kendinden zayıf kardeşin teklifine tenezzül etmez.
  assert.equal(M.ahitDegerlendir(d, veri, "suleyman", "isa", "saldirmazlik").kabul, false);
  // Kin büyükse ya da teklif eden sözünü çiğnemişse ret.
  kinEkle(d, "mehmed", "isa", 40);
  assert.deepEqual(M.ahitDegerlendir(d, veri, "mehmed", "isa", "saldirmazlik"), { kabul: false, neden: "kin" });
  d.sehzadeler.mehmed.kin.isa = 0;
  d.sehzadeler.isa.ahitBozdu = true;
  assert.equal(M.ahitDegerlendir(d, veri, "mehmed", "isa", "saldirmazlik").neden, "soz");
  d.sehzadeler.isa.ahitBozdu = false;
  // Sahada yalnız iki kardeş kaldıysa ahit olmaz: taht tektir.
  const iki = M.klon(d);
  kardesKani(iki, veri, "isa", "suleyman", "idam");
  kardesKani(iki, veri, "isa", "musa", "idam");
  assert.equal(M.ahitDegerlendir(iki, veri, "mehmed", "isa", "saldirmazlik").neden, "son");
  // Eylem olarak: kabul edilen ahit kayda girer, iki yıl sürer, yeniden teklif edilemez.
  const r = yap(d, { tip: "ahit", kardes: "mehmed", tur: "saldirmazlik" });
  assert.equal(r.sonuc.kabul, true);
  let e = r.durum;
  const ahit = M.ahitBul(e, "isa", "mehmed");
  assert.equal(ahit.tur, "saldirmazlik");
  assert.equal(ahit.bitis - ahit.baslangic, M.AHIT_SURESI);
  assert.equal(eylem(e, { tip: "ahit", kardes: "mehmed" }), undefined);
  // Ahitli kardeşin iline sefer hâlâ mümkündür ama ahit bozulur ve bedeli ağırdır.
  e = M.klon(e);
  e.bolgeler.ankara.sahip = "mehmed";
  e.bolgeler.eskisehir.sahip = "isa";
  e.sehzadeler.isa.konum = "eskisehir";
  e.sehzadeler.isa.asker = 60;
  const hedef = M.seferHedefleri(e, veri, "isa").find((h) => h.bolge === "ankara");
  assert.equal(hedef.ahit, true, "ahitli hedef arayüzde işaretlenmeli");
  const once = { ...e.sehzadeler.isa.mesruiyet };
  seferYap(e, veri, "isa", "ankara");
  assert.equal(M.ahitBul(e, "isa", "mehmed"), null);
  assert.equal(e.sehzadeler.isa.ahitBozdu, true);
  assert.ok(e.sehzadeler.isa.mesruiyet.hanedan <= once.hanedan - 8);
  assert.ok(e.sehzadeler.isa.mesruiyet.ulema <= once.ulema - 5);
  assert.ok(e.sehzadeler.mehmed.kin.isa >= 30);
  assert.ok(e.gunluk.some((g) => g.tip === "ahit_bozuldu" && g.kim === "isa"));
  // Süresi dolan ahit kendiliğinden kalkar.
  const f = mevsimGecir(r.durum, M.AHIT_SURESI + 1);
  assert.equal(M.ahitBul(f, "isa", "mehmed")?.baslangic === ahit.baslangic, false);
});

test("rakipten gelen ahit teklifi oyuncuya sorulur; kabul ya da ret günlüğe işlenir", () => {
  const d = sakin("mehmed");
  d.bekleyen.push({ tip: "ahit", kimden: "isa", tur: "saldirmazlik", secenekler: ["kabul", "ret"] });
  const kabul = M.kararVer(d, veri, "kabul").durum;
  assert.ok(M.ahitBul(kabul, "mehmed", "isa"));
  const ret = M.kararVer(d, veri, "ret").durum;
  assert.equal(M.ahitBul(ret, "mehmed", "isa"), null);
  assert.equal(ret.gunluk.at(-1).tip, "ahit_ret");
  assert.ok(ret.sehzadeler.isa.kin.mehmed >= 5);
});

test("tertip: bedeli ödenir, mevsim mevsim olgunlaşır, hazır olunca uygulanır; sayısı sınırlıdır", () => {
  let d = sakin("suleyman");
  const akce = d.sehzadeler.suleyman.akce;
  d = yap(d, { tip: "tertip", tur: "iftira", hedef: "mehmed", alan: "hanedan" }).durum;
  assert.equal(d.sehzadeler.suleyman.akce, akce - veri.tertipTuru.iftira.maliyet);
  assert.equal(d.tertipler.length, 1);
  const t = d.tertipler[0];
  assert.equal(t.guc, 0);
  assert.ok(M.tertipHizi(d, veri, t).toplam >= 8);
  const kesif = M.kesifOlasiligi(d, veri, t);
  assert.ok(kesif >= 0.02 && kesif <= 0.4);
  assert.equal(eylem(d, { tip: "tertipUygula", id: t.id }), undefined, "olgunlaşmamış tertip uygulanamaz");
  // İkinci tertip kurulabilir, üçüncüsü kurulamaz.
  d = yap(d, { tip: "tertip", tur: "suikast", hedef: "isa" }).durum;
  assert.equal(d.tertipler.length, veri.sabit.enCokTertip);
  assert.equal(M.eylemler(d, veri).filter((e) => e.tip === "tertip").length, 0);
  // Gizlidir: günlük kaydı "gizli" işaretlidir ve özet yalnız oyuncunun tertiplerini gösterir.
  assert.ok(d.gunluk.filter((g) => g.tip === "tertip").every((g) => g.gizli));
  assert.equal(M.ozet({ ...d, oyuncu: "mehmed" }, veri).tertipler.length, 0);
  // İlerleme: keşif zarı tutmadıkça güç hız kadar artar.
  const e = M.klon(d);
  const hiz = M.tertipHizi(e, veri, e.tertipler[0]).toplam;
  tertipleriIlerlet(e, veri);
  for (const x of e.tertipler) assert.ok(x.guc === 0 || x.guc >= 8);
  if (e.tertipler.some((x) => x.id === t.id)) assert.equal(e.tertipler.find((x) => x.id === t.id).guc, hiz);
  // Hazır iftira uygulanınca hedefin hanedan meşruiyeti düşer ya da tertip boşa çıkar; her durumda listeden kalkar.
  const f = M.klon(d);
  f.tertipler[0].guc = 100;
  f.turKaydi.suleyman = {};
  const once = f.sehzadeler.mehmed.mesruiyet.hanedan;
  const r = yap(f, { tip: "tertipUygula", id: t.id });
  assert.equal(r.durum.tertipler.some((x) => x.id === t.id), false);
  if (r.sonuc.basari) assert.equal(r.durum.sehzadeler.mehmed.mesruiyet.hanedan, once - 8);
  else assert.equal(r.durum.sehzadeler.mehmed.mesruiyet.hanedan, once);
  // Vazgeçmek bedelsizdir.
  assert.equal(yap(d, { tip: "tertipBirak", id: t.id }).durum.tertipler.length, 1);
});

test("suikast tertibi tutarsa kardeş kanıdır: toprak ve asker kalmaz, bedel tam ödenir", () => {
  const d = sakin("musa");
  d.tertipSayaci = 1;
  d.tertipler.push({ id: 1, kim: "musa", tur: "suikast", hedef: "isa", aktor: null, bolge: null, alan: null, guc: 100, baslangic: 0 });
  d.sehzadeler.isa.mesruiyet.hanedan = 0;
  d.sehzadeler.isa.mesruiyet.halk = 0;
  assert.ok(M.tertipBasariOlasiligi(d, veri, d.tertipler[0]) >= 0.4, "itibarsız hedefe el uzatmak kolaylaşır");
  let oldu = null;
  for (let i = 0; i < 60 && !oldu; i++) {
    const e = M.klon(d);
    e.rng = (e.rng + i * 7919) >>> 0;
    const r = M.oyna(e, veri, { tip: "tertipUygula", id: 1 });
    if (r.sonuc.basari) oldu = r.durum;
  }
  assert.ok(oldu, "60 denemede suikast hiç tutmadı");
  assert.equal(oldu.sehzadeler.isa.hayatta, false);
  assert.equal(oldu.sehzadeler.isa.olum.sebep, "suikast");
  assert.equal(oldu.sehzadeler.musa.kan, 1);
  assert.equal(oldu.bolgeler.bursa.sahip, null, "suikastle ölen kardeşin toprağı katile kalmaz");
  assert.deepEqual(degismezler(oldu), []);
});

test("siyasetler: en çok üç, birbirini dışlayanlar birlikte olmaz, değiştirince bekleme süresi işler", () => {
  let d = sakin("mehmed");
  d = yap(d, { tip: "siyaset", id: "akin_serbest", ac: true }).durum;
  assert.equal(eylem(d, { tip: "siyaset", id: "ahde_vefa", ac: true }), undefined, "akın serbestken ahde vefa seçilemez");
  assert.equal(eylem(d, { tip: "siyaset", id: "akin_serbest", ac: false }), undefined, "yeni konan siyaset hemen kaldırılamaz");
  d = yap(d, { tip: "siyaset", id: "kul_ocagi", ac: true }).durum;
  d = yap(d, { tip: "siyaset", id: "vakif_muafiyeti", ac: true }).durum;
  assert.equal(d.sehzadeler.mehmed.siyasetler.length, veri.sabit.enCokSiyaset);
  assert.equal(M.eylemler(d, veri).filter((e) => e.tip === "siyaset" && e.ac).length, 0, "dördüncü siyaset olmaz");
  // Çarpanlar gelir ve gidere yansır.
  assert.ok(M.siyasetCarpani(d, veri, "mehmed", "gelir") < 1, "vakıf muafiyeti geliri düşürür");
  assert.ok(M.siyasetCarpani(d, veri, "mehmed", "bakim") > 1, "kul ocağı bakımı artırır");
  assert.ok(M.siyasetCarpani(d, veri, "mehmed", "muharebe") > 1);
  // Mevsimlik etki: vakıf muafiyeti ulemayı besler.
  const once = d.sehzadeler.mehmed.mesruiyet.ulema;
  const sonra = mevsimGecir(d);
  assert.ok(sonra.sehzadeler.mehmed.mesruiyet.ulema > once);
  assert.ok(sonra.sehzadeler.mehmed.degisim.some((x) => x.neden.startsWith("Siyaset:")));
  // Bekleme süresi dolunca kaldırılabilir.
  assert.ok(eylem(mevsimGecir(d, veri.sabit.siyasetBekleme), { tip: "siyaset", id: "akin_serbest", ac: false }));
});

test("rakibin siyaset kararı hâle bakar: darlıkta avarız, soğuk ulemaya vakıf, küskün gaziye akın, Hristiyan ahdine vefa", () => {
  const d = sakin("isa");
  const p = "mehmed";
  const s = d.sehzadeler[p];
  s.siyasetler = [];
  Object.assign(s.mesruiyet, { hanedan: 55, ulema: 55, gazi: 55, halk: 55 });
  s.akce = 500;
  let puan = M.siyasetPuanlari(d, veri, p);
  assert.deepEqual(Object.keys(puan).sort(), [...veri.siyasetSirasi].sort());
  // Mizaç yalnız bir eğilimdir: Mehmed'in sevdiği iki siyaset 2 puanla başlar, öbürleri değmez.
  for (const id of veri.sehzade.mehmed.kisilik.siyasetler) assert.ok(puan[id] >= 2, `${id} mizaç puanı almadı`);
  assert.ok(puan.avariz <= 0, "hazine doluyken avarız istenmez");
  assert.ok(puan.kul_ocagi < 2 && puan.akin_serbest < 2 && puan.ahde_vefa < 2);
  // Darlık: avarız değer kazanır, geliri kısan siyasetler gözden düşer.
  s.akce = 0;
  s.asker = 120;
  puan = M.siyasetPuanlari(d, veri, p);
  assert.ok(puan.avariz >= 2, "darlıkta avarız");
  assert.ok(puan.timar_bollugu <= 0 && puan.vakif_muafiyeti <= 0, "darlıkta gelir kısan siyaset kaldırılır");
  // Halk ezilmişse avarız yine de konmaz.
  s.mesruiyet.halk = 20;
  assert.ok(M.siyasetPuanlari(d, veri, p).avariz < 2);
  // Ulema soğuk, gaziler küskün.
  s.akce = 500;
  s.asker = 30;
  Object.assign(s.mesruiyet, { ulema: 30, gazi: 30, halk: 55 });
  puan = M.siyasetPuanlari(d, veri, p);
  assert.ok(puan.vakif_muafiyeti >= 3 && puan.akin_serbest >= 3);
  // Hristiyan ahdi varsa akın gözden düşer, ahde vefa değer kazanır (gaziler çok küskün değilse).
  s.mesruiyet.gazi = 45;
  d.ittifak[p].bizans = true;
  puan = M.siyasetPuanlari(d, veri, p);
  assert.ok(puan.ahde_vefa >= 2 && puan.akin_serbest <= 0);
  // Kararın kendisi: bir mevsimde en çok bir kaldırma ve bir koyma; birbirini dışlayan ikisi birlikte konmaz.
  let e = sakin("isa");
  for (let i = 0; i < 12 && !e.sonuc; i++) {
    const once = [...e.sehzadeler.mehmed.siyasetler];
    e = mevsimGecir(e, 1);
    const simdi = e.sehzadeler.mehmed.siyasetler;
    assert.ok(simdi.filter((x) => !once.includes(x)).length <= 1 && once.filter((x) => !simdi.includes(x)).length <= 1, "bir mevsimde birden çok siyaset değişti");
    assert.ok(simdi.length <= veri.sabit.enCokSiyaset);
    for (const id of simdi) for (const dis of veri.siyaset[id].dislar) assert.ok(!simdi.includes(dis));
  }
});

test("makamlar: atama beceriyi devreye sokar, azledilen küser, makam sahibi daha sadık olur", () => {
  let d = sakin("mehmed");
  assert.equal(M.makamSahibi(d, "mehmed", "vezir"), "bayezid_pasa");
  const gelirVezirli = M.gelirDokumu(d, veri, "mehmed");
  assert.ok(gelirVezirli.kalemler.some((k) => k.ad === "Vezirin idaresi" && k.carpan > 1));
  const once = d.aktorler.bayezid_pasa.hafiza.mehmed;
  d = yap(d, { tip: "ata", makam: "vezir", aktor: null }).durum;
  assert.equal(M.makamSahibi(d, "mehmed", "vezir"), null);
  assert.equal(d.aktorler.bayezid_pasa.hafiza.mehmed, once - 12, "azledilen küser");
  assert.ok(M.gelirDokumu(d, veri, "mehmed").toplam < gelirVezirli.toplam);
  assert.equal(M.makamBecerisi(d, veri, "mehmed", "vezir"), 0);
  // Aynı mevsim aynı makama ikinci atama yapılamaz.
  assert.equal(M.eylemler(d, veri).filter((e) => e.tip === "ata" && e.makam === "vezir").length, 0);
  // Uygun olmayan aktör makam listesinde çıkmaz (kazaskerlik ilim ister).
  const e = sakin("suleyman");
  const adaylar = M.eylemler(e, veri).filter((x) => x.tip === "ata" && x.makam === "kazasker" && x.aktor).map((x) => x.aktor);
  for (const a of adaylar) assert.ok(veri.aktor[a].beceri.ilim >= 6 && ["ulema", "vezir"].includes(veri.aktor[a].tur), `${a} kazaskerliğe uygun değil`);
  assert.ok(!adaylar.includes("evrenos"));
  // Makam sadakat dökümünde artı kalemdir.
  assert.ok(M.sadakatDokumu(e, veri, "candarli_ali", "suleyman").kalemler.find((k) => k.ad.includes("makam")).deger > 0);
});

test("gelir ve gider dökümü: kalemler toplamı verir; bey payı, vezir ve halk gelire yansır", () => {
  const d = sakin("suleyman");
  for (const p of veri.sehzadeSirasi) {
    for (const dokum of [M.gelirDokumu(d, veri, p), M.giderDokumu(d, veri, p)]) {
      let x = 0;
      for (const k of dokum.kalemler) x = k.carpan !== undefined ? x * k.carpan : x + k.deger;
      assert.ok(Math.abs(x - dokum.toplam) < 0.6, `${p}: döküm toplamı tutmuyor (${x} / ${dokum.toplam})`);
    }
  }
  // Sürgün Musa ev sahibinin harçlığıyla geçinir.
  assert.match(M.gelirDokumu(d, veri, "musa").kalemler[0].ad, /harçlığı/);
  // Bey payı: beyi şehzadenin adamı olmayan il %35 verir; sadık beyin ili daha çok.
  assert.equal(M.beyPayi(d, veri, "gelibolu"), 1, "beyi olmayan il tam verir");
  assert.equal(M.beyPayi(d, veri, "sivas"), 0.35, "Mezid Bey henüz Mehmed'in adamı değil");
  const pay = M.beyPayi(d, veri, "serez");
  assert.ok(pay > 0.5 && pay < 1);
  // Halk meşruiyeti düşünce gelir düşer.
  const once = M.gelirDokumu(d, veri, "suleyman").toplam;
  d.sehzadeler.suleyman.mesruiyet.halk = 5;
  assert.ok(M.gelirDokumu(d, veri, "suleyman").toplam < once);
  // Ulufe ödenemezse ordu dağılır.
  const e = olaysiz(sakin("mehmed"));
  e.sehzadeler.mehmed.akce = 0;
  e.sehzadeler.mehmed.asker = 150;
  e.bolgeler.amasya.yikim = 5;
  const sonra = M.turuBitir(e, veri).durum;
  assert.ok(sonra.sehzadeler.mehmed.asker < 150);
  assert.equal(sonra.sehzadeler.mehmed.akce, 0);
  assert.ok(sonra.gunluk.some((g) => g.tip === "ulufe"));
});

test("zenginden daha büyük ihsan beklenir: ihsan ve hediye bedeli gelirle ölçeklenir", async () => {
  const { bedel } = await import("../public/games/fetret/motor/eylemler.js");
  const d = sakin("suleyman");
  assert.ok(bedel(d, veri, "suleyman", "lutuf") > bedel(d, veri, "mehmed", "lutuf"));
  assert.ok(bedel(d, veri, "mehmed", "lutuf") >= M.MALIYET.lutuf);
  assert.equal(bedel(d, veri, "suleyman", "vakif"), M.MALIYET.vakif, "taş ve harç herkese aynı fiyat");
  const fiyat = bedel(d, veri, "suleyman", "lutuf");
  const r = yap(d, { tip: "lutuf", aktor: "pasa_yigit" }).durum;
  assert.equal(r.sehzadeler.suleyman.akce, d.sehzadeler.suleyman.akce - fiyat);
  assert.equal(r.aktorler.pasa_yigit.lutuf.suleyman, d.aktorler.pasa_yigit.lutuf.suleyman + 14);
  assert.equal(eylem(r, { tip: "lutuf", aktor: "pasa_yigit" }), undefined, "aynı mevsim aynı kişiye ikinci ihsan olmaz");
});

test("ordu tavanı insan gücünün kareköküyle büyür; asker yazımı tavanı ve hazineyi aşamaz", () => {
  const d = sakin("suleyman");
  const tavan = (p) => M.orduTavani(d, veri, p);
  assert.ok(tavan("suleyman") > tavan("mehmed"));
  assert.ok(tavan("suleyman") < tavan("mehmed") * 2, "on il iki ilin iki katı ordu çıkarmamalı");
  assert.equal(tavan("musa"), veri.sabit.surgunOrduTavani);
  assert.equal(tavan("mehmed"), Math.round(veri.sabit.orduTavaniTaban + Math.sqrt(M.insanGucu(d, veri, "mehmed")) * veri.sabit.orduTavaniInsan));
  d.sehzadeler.suleyman.asker = tavan("suleyman");
  assert.equal(M.askerKotasi(d, veri, "suleyman"), 0);
  assert.equal(eylem(d, { tip: "asker" }), undefined);
  d.sehzadeler.suleyman.asker = 20;
  const kota = M.askerKotasi(d, veri, "suleyman");
  const r = yap(d, { tip: "asker" }).durum;
  assert.equal(r.sehzadeler.suleyman.asker, 20 + kota);
  assert.equal(r.sehzadeler.suleyman.akce, d.sehzadeler.suleyman.akce - kota * M.MALIYET.askerBirim);
});

test("ücretli asker: bedeli gelirle ve eldeki sayıyla artar, tavanın dışında durur, mevsimde bir kez tutulur, üst sınırı vardır", () => {
  const U = M.UCRETLI;
  const d = sakin("suleyman");
  const s = d.sehzadeler.suleyman;
  s.asker = M.orduTavani(d, veri, "suleyman"); // tavan dolu: olağan asker yazılamaz
  s.akce = 1000;
  assert.equal(eylem(d, { tip: "asker" }), undefined);
  const bedel0 = M.ucretliBedeli(d, veri, "suleyman");
  assert.equal(bedel0, Math.round(U.boluk * U.birim + U.gelirPayi * M.gelirDokumu(d, veri, "suleyman").toplam));
  assert.equal(M.eylemBedeli(d, veri, "suleyman", { tip: "ucretli" }), bedel0, "arayüzün okuduğu bedel aynı işlevden gelmeli");
  assert.ok(bedel0 > U.boluk * M.MALIYET.askerBirim, "ücretli bölük olağan askerden pahalı olmalı");
  const gaziOnce = s.mesruiyet.gazi;
  const r = yap(d, { tip: "ucretli" }).durum;
  const x = r.sehzadeler.suleyman;
  assert.equal(x.asker, s.asker + U.boluk, "tavanın üstüne çıkar");
  assert.equal(x.ucretli, U.boluk);
  assert.equal(x.ucretliBitis, d.tur + U.sure);
  assert.equal(x.akce, 1000 - bedel0);
  assert.equal(x.mesruiyet.gazi, gaziOnce + U.gazi, "gaziler akçeyle tutulan askeri sevmez");
  assert.ok(r.gunluk.some((g) => g.tip === "ucretli" && g.kim === "suleyman" && g.veri.bedel === bedel0));
  assert.equal(M.ozet(r, veri).sehzadeler.suleyman.ucretli, U.boluk, "özet ücretli sayısını taşımalı");
  // Aynı mevsimde ikinci kez tutulmaz; tavan hesabı ücretliyi saymaz (olağan asker için yer açılmaz ama kapanmaz da).
  assert.equal(eylem(r, { tip: "ucretli" }), undefined);
  assert.equal(M.askerKotasi(r, veri, "suleyman"), 0);
  // Ertesi mevsim: eldeki her grup bedeli artırır.
  let e = mevsimGecir(r, 1);
  e = M.klon(e);
  e.sehzadeler.suleyman.akce = 1000;
  const bedel1 = M.ucretliBedeli(e, veri, "suleyman");
  assert.equal(bedel1, Math.round(U.boluk * U.birim * (1 + U.artis) + U.gelirPayi * M.gelirDokumu(e, veri, "suleyman").toplam));
  assert.ok(bedel1 > bedel0 - 1, "ikinci grup birincisinden ucuz olmamalı");
  // Zenginden daha çok istenir: aynı durumda geliri düşük kardeş daha az öder.
  assert.ok(M.ucretliBedeli(d, veri, "mehmed") < bedel0);
  // Üst sınır: en çok enCok bölük; hazine yetmiyorsa eylem sunulmaz.
  e.sehzadeler.suleyman.ucretli = U.enCok;
  e.sehzadeler.suleyman.asker = Math.max(e.sehzadeler.suleyman.asker, U.enCok);
  assert.equal(eylem(e, { tip: "ucretli" }), undefined, "üst sınırda yeni ücretli tutulmamalı");
  const yoksul = M.klon(d);
  yoksul.sehzadeler.suleyman.akce = bedel0 - 1;
  assert.equal(eylem(yoksul, { tip: "ucretli" }), undefined, "hazine yetmiyorsa sunulmamalı");
  // Topraksız (sürgün) şehzade ücretli tutamaz.
  assert.equal(eylem(sakin("musa"), { tip: "ucretli" }), undefined);
});

test("ücretli askerin sonuçları: ulufesi ağırdır, ulufe çıkmazsa hepsi dağılır, sözleşme dolunca dağılır, esir düşenin ücretlisi kalmaz", () => {
  const U = M.UCRETLI;
  const d = sakin("suleyman");
  d.sehzadeler.suleyman.akce = 1000;
  const giderOnce = M.giderDokumu(d, veri, "suleyman");
  const r = yap(d, { tip: "ucretli" }).durum;
  const gider = M.giderDokumu(r, veri, "suleyman");
  const kalem = gider.kalemler.find((k) => k.ad === "Ücretli askerin ulufesi");
  assert.ok(kalem, "gider dökümünde ücretlinin ulufesi ayrı kalem olmalı");
  assert.equal(kalem.deger, Math.round(U.boluk * U.bakim * 10) / 10);
  assert.ok(gider.toplam - giderOnce.toplam >= U.boluk * U.bakim - 0.11, "gider en az ücretli bölük başına bakim kadar artmalı (garnizon yükü çarpanı üstüne biner)");
  assert.ok(U.bakim > M.EKONOMI.bakim * 2, "ücretlinin ulufesi olağan askerin iki katından ağır olmalı");

  // 1) Sözleşme: `sure` mevsim sonra hepsi dağılır; o güne kadar ordudadır.
  let e = r;
  const askerOnce = r.sehzadeler.suleyman.asker;
  for (let i = 0; i < U.sure - 1; i++) {
    e = M.klon(mevsimGecir(e, 1));
    e.sehzadeler.suleyman.akce = 1000; // hazine dolu: firar olmasın
    if (i < U.sure - 2) assert.equal(e.sehzadeler.suleyman.ucretli, U.boluk, `${i + 1}. mevsim sonunda ücretli hâlâ orduda olmalı`);
  }
  // Son mevsim gün gün işlenir: sözleşmenin bittiği günün öncesi ve sonrası ölçülür (araya başka olay girmesin).
  const sonMevsim = e.tur + 1;
  let bitisOncesi = null;
  let bitisSonrasi = null;
  for (let i = 0; i < 100 && !e.sonuc && e.tur < sonMevsim; i++) {
    // Ölçüm yalnız günün işleyişini kapsar: kart ve olay kararları (asker getirip götürebilir) ölçümün dışında kalır.
    const onceki = kararlariKapat(e);
    const sonraki = M.gunuIlerlet(onceki, veri).durum;
    if (bitisOncesi === null && onceki.sehzadeler.suleyman.ucretli > 0 && sonraki.sehzadeler.suleyman.ucretli === 0) {
      bitisOncesi = onceki.sehzadeler.suleyman.asker;
      bitisSonrasi = sonraki.sehzadeler.suleyman.asker;
    }
    e = kararlariKapat(sonraki);
  }
  assert.equal(e.sehzadeler.suleyman.ucretli, 0, "sözleşme dolunca ücretli kalmamalı");
  assert.equal(e.sehzadeler.suleyman.ucretliBitis, null);
  const bitis = e.gunluk.find((g) => g.tip === "ucretli_bitti" && g.kim === "suleyman");
  assert.ok(bitis, "sözleşmenin bittiği günlüğe yazılmalı");
  assert.equal(bitis.veri.giden, U.boluk);
  assert.ok(askerOnce > 0 && bitisOncesi !== null && bitisSonrasi <= bitisOncesi - U.boluk + 0.001, "dağılan bölükler ordudan düşmeli");
  assert.deepEqual(degismezler(e, { turSiniri: true }), []);

  // 2) Ulufe çıkmazsa: parayla gelen ilk giden olur, olağan asker yerinde kalır.
  const f = M.klon(r);
  f.sehzadeler.suleyman.akce = 0;
  f.sehzadeler.suleyman.asker = 190 + U.boluk; // ordu büyük, iller yıkık: ulufe çıkmaz
  for (const il of M.bolgeleri(f, "suleyman")) f.bolgeler[il].yikim = 5;
  assert.ok(M.giderDokumu(f, veri, "suleyman").toplam > M.gelirDokumu(f, veri, "suleyman").toplam + 1, "sınama durumu: gider geliri aşmalı");
  const g = mevsimGecir(f, 1);
  const firar = g.gunluk.find((x) => x.tip === "ulufe" && x.kim === "suleyman");
  assert.ok(firar, "ulufe ödenemeyince günlüğe yazılmalı");
  assert.equal(firar.veri.ucretli, true);
  assert.equal(firar.veri.kacan, U.boluk, "dağılanlar ücretli bölüklerin hepsi olmalı");
  assert.match(firar.metin, /ücretli bölük/);
  assert.equal(g.sehzadeler.suleyman.ucretli, 0);
  assert.ok(g.sehzadeler.suleyman.akce >= 0);

  // 3) Esir düşen, sürgüne giden ya da ölen şehzadenin ücretlisi kalmaz.
  const h1 = M.klon(r);
  esirDus(h1, veri, "mehmed", "suleyman", "sınama");
  assert.equal(h1.sehzadeler.suleyman.ucretli, 0);
  assert.equal(M.ucretliSayisi(h1.sehzadeler.suleyman), 0);
});

test("rakipler de ücretli asker tutar: hazinesi dolu, tavanı dolu ve sıkışmış rakip bu eylemi seçer; yoksul rakip seçmez", () => {
  const U = M.UCRETLI;
  let tutan = 0;
  let oyunSayisi = 0;
  for (const sehzade of ["isa", "musa"]) {
    for (const mod of ["tarihi", "alternatif"]) {
      for (let i = 0; i < 3; i++) {
        const durum = M.botOyunu(veri, { sehzade, mod, tohum: `ucretli-${i}` });
        oyunSayisi++;
        const kayitlar = durum.gunluk.filter((g) => g.tip === "ucretli");
        if (kayitlar.some((g) => g.kim !== durum.oyuncu)) tutan++;
        for (const g of kayitlar) assert.equal(g.veri.n, U.boluk);
      }
    }
  }
  assert.ok(tutan >= 3, `${oyunSayisi} oyunun yalnız ${tutan} tanesinde bir rakip ücretli asker tuttu`);
  // Puan kuralı: hazinesi bedelin altında olan rakip için ücretli asker hiç aday değildir.
  const d = sakin("isa");
  d.sehzadeler.suleyman.akce = 0;
  assert.equal(M.eylemler({ ...d, oyuncu: "suleyman" }, veri).some((e) => e.tip === "ucretli"), false);
});

test("eski kayıt: ücretli asker alanı olmayan (Faz 5 öncesi) kayıt yüklenir, alanlar varsayılanla gelir ve oyun sürer", () => {
  const dosya = JSON.parse(readFileSync(new URL("./fetret-eski-kayit.json", import.meta.url), "utf8"));
  const ham = JSON.parse(JSON.parse(dosya.kayit).yuk);
  for (const p of veri.sehzadeSirasi) assert.equal("ucretli" in ham.sehzadeler[p], false, "sınama kaydı gerçekten eski biçimde olmalı");
  const d = M.kayittanYukle(dosya.kayit, veri);
  for (const p of veri.sehzadeSirasi) {
    assert.equal(d.sehzadeler[p].ucretli, 0);
    assert.equal(d.sehzadeler[p].ucretliBitis, null);
    assert.equal(d.sehzadeler[p].asker, ham.sehzadeler[p].asker, "eski alanlar değişmemeli");
    assert.equal(d.sehzadeler[p].akce, ham.sehzadeler[p].akce);
  }
  assert.equal(d.tur, ham.tur);
  assert.deepEqual(degismezler(d), []);
  // Yüklenen oyun yeniden kaydedilip yüklenince birebir aynıdır ve sonuna kadar oynanır (iki kez aynı sonla: belirlenimci).
  assert.deepEqual(M.kayittanYukle(M.kayitMetni(d), veri), d);
  const oyna = () => {
    let x = d;
    for (let i = 0; i < 4000 && !x.sonuc; i++) x = M.botAdimi(x, veri);
    return x;
  };
  const a = oyna();
  assert.ok(a.sonuc, "eski kayıttan sürdürülen oyun sonuca varmalı");
  assert.deepEqual(degismezler(a), []);
  assert.equal(M.kayitMetni(oyna()), M.kayitMetni(a));
  // Eski kayıttan sürdürülen oyunda yeni eylem de kullanılabilir.
  const zengin = M.klon(d);
  zengin.bekleyen = [];
  zengin.sehzadeler[zengin.oyuncu].akce = 1000;
  assert.ok(eylem(zengin, { tip: "ucretli" }), "eski kayıtta ücretli asker eylemi sunulmalı");
  assert.equal(yap(zengin, { tip: "ucretli" }).durum.sehzadeler[zengin.oyuncu].ucretli, M.UCRETLI.boluk);
});

test("eylem grupları: motorun tanıdığı her eylem türü tam bir başlıklı gruba ve o grubun sekmesine aittir", async () => {
  const { GRUPLAR, EYLEM_GRUBU, EYLEM_SEKMESI, SEKMELER } = await import("../public/games/fetret/arayuz/sekmeler.js");
  const turler = veri.kararSirasi.filter((t) => t !== "bekle");
  assert.ok(turler.includes("ucretli"));
  const sekmeler = new Set(SEKMELER.map((x) => x.id));
  for (const t of turler) {
    const sahipler = Object.entries(GRUPLAR).filter(([, g]) => g.tipler.includes(t)).map(([id]) => id);
    assert.equal(sahipler.length, 1, `${t} eylemi ${sahipler.length} gruba ait (${sahipler})`);
    assert.equal(EYLEM_GRUBU[t], sahipler[0]);
    assert.equal(EYLEM_SEKMESI[t], GRUPLAR[sahipler[0]].sekme);
    assert.ok(veri.karar[t].ad, `${t} eyleminin Türkçe adı yok`);
  }
  for (const [id, g] of Object.entries(GRUPLAR)) {
    assert.ok(sekmeler.has(g.sekme), `${id} grubunun sekmesi yok`);
    assert.ok(g.ad && g.ad.length >= 3, `${id} grubunun başlığı yok`);
    assert.ok(g.tipler.length >= 1 && g.tipler.length <= 5, `${id} grubunda ${g.tipler.length} eylem türü var: grup bölünmeli`);
    for (const t of g.tipler) assert.ok(turler.includes(t), `${id} grubundaki ${t} motorun tanıdığı bir eylem değil`);
  }
});

test("huzursuzluk taşan il ayaklanır; ayaklanan il sahipsiz kalır ve bastırılabilir", () => {
  let d = sakin("suleyman");
  d.bolgeler.tirhala.huzursuzluk = 10;
  d.sehzadeler.suleyman.mesruiyet.halk = 5;
  let isyan = false;
  for (let i = 0; i < 12 && !isyan; i++) {
    d = mevsimGecir(d, 1);
    d.bolgeler.tirhala.huzursuzluk = d.bolgeler.tirhala.sahip === "suleyman" ? 10 : d.bolgeler.tirhala.huzursuzluk;
    isyan = Boolean(d.bolgeler.tirhala.asi);
  }
  assert.ok(isyan, "12 mevsimde isyan çıkmadı");
  assert.equal(d.bolgeler.tirhala.sahip, null);
  assert.ok(d.istatistik.isyan >= 1);
  assert.ok(d.gunluk.some((g) => g.tip === "isyan"));
  assert.match(M.garnizonGucu(d, veri, "tirhala").kalemler[0].ad, /Ayaklanan/);
});

test("hedef ağacı: koşul sağlanınca ödül bir kez verilir; ön koşulsuz hedef kilitlidir", () => {
  const d = sakin("mehmed");
  const liste = M.hedefDurumu(d, veri, "mehmed");
  assert.equal(liste.length, 12);
  assert.ok(liste.some((h) => h.durum === "acik") && liste.some((h) => h.durum === "kilitli"));
  const acik = liste.find((h) => h.durum === "acik");
  // İlk açık hedefin koşulunu elle sağla: tanıma bakıp gerekeni ver.
  const tanim = veri.hedef[acik.id];
  for (const b of tanim.kosul.sahip ?? []) d.bolgeler[b].sahip = "mehmed";
  for (const a of tanim.kosul.aktorBende ?? []) d.aktorler[a].taraf = "mehmed";
  if (tanim.kosul.enAz) for (const [k, v] of Object.entries(tanim.kosul.enAz)) if (k in d.sehzadeler.mehmed) d.sehzadeler.mehmed[k] = v + 1;
  assert.ok(M.kosulSaglar(d, veri, "mehmed", tanim.kosul), `ilk açık hedefin (${acik.id}) koşulu elle kurulamadı; sınama boşa geçmesin`);
  const once = M.klon(d.sehzadeler.mehmed);
  hedefleriDenetle(d, veri);
  assert.ok(d.sehzadeler.mehmed.hedefler[acik.id]);
  assert.ok(d.gunluk.some((g) => g.tip === "hedef" && g.veri.hedef === acik.id));
  assert.notDeepEqual({ ...d.sehzadeler.mehmed, hedefler: 0, degisim: 0 }, { ...once, hedefler: 0, degisim: 0 }, "ödül hiçbir şeyi değiştirmedi");
  const gunluk = d.gunluk.length;
  hedefleriDenetle(d, veri);
  assert.equal(d.gunluk.filter((g) => g.tip === "hedef" && g.veri.hedef === acik.id).length, 1, "ödül ikinci kez verilmemeli");
  assert.ok(d.gunluk.length >= gunluk);
  assert.equal(M.hedefDurumu(d, veri, "mehmed").find((h) => h.id === acik.id).durum, "tamam");
});

test("dünya olayları tarihî modda tarihteki mevsimde gerçekleşir", () => {
  const d = M.yeniOyun(veri, { sehzade: "mehmed", mod: "tarihi", tohum: "dunya" });
  for (const id of M.DUNYA_OLAYLARI) assert.equal(d.dunya[id], veri.olay[id].tur, `${id} tarihteki turda değil`);
  assert.equal(M.turAdi(d.dunya.gelibolu_antlasmasi), "Kış 1403");
  assert.equal(M.turAdi(d.dunya.timur_olumu), "Kış 1405");
  assert.equal(M.turAdi(d.dunya.candarli_ali_olumu), "Kış 1407");
  assert.equal(M.turAdi(d.dunya.kirsehir_ittifaki), "İlkbahar 1409");
  let e = d;
  for (let i = 0; i < 19; i++) e = mevsimGecir(e, 1);
  assert.equal(e.bayraklar.timurAnadoluda, false);
  assert.equal(e.bayraklar.timurHayatta, false);
  assert.equal(e.bayraklar.bayezidOldu, true);
  assert.equal(e.aktorler.candarli_ali.hayatta, false);
  const kayit = (olay) => e.gunluk.find((g) => g.tip === "dunya" && g.veri.olay === olay);
  for (const id of ["bayezid_olumu", "timur_ayrilir", "timur_olumu", "candarli_ali_olumu"]) {
    assert.equal(kayit(id).etiket, "tarihte_olan", `${id} etiketi`);
    assert.ok(kayit(id).kaynak.length > 0, `${id} kaynaksız`);
  }
  assert.equal(kayit("bayezid_olumu").celiski, true, "Bayezid'in ölüm sebebi çelişkili");
  // Gelibolu: rakip Süleyman imzalar, Selanik Bizans'a geçer, gazi desteği düşer.
  if (e.sehzadeler.suleyman.hayatta) {
    assert.equal(e.bayraklar.geliboluImzalandi, true);
    assert.ok(kayit("gelibolu_antlasmasi"));
    assert.equal(e.olaySonucu.gelibolu_antlasmasi.oldu, true);
  }
});

test("Gelibolu antlaşması (rakip Süleyman): Selanik Bizans'a bırakılır, uç beyleri küser", () => {
  const d = sakin("mehmed");
  d.bayraklar.timurAnadoluda = true;
  d.tur = d.dunya.gelibolu_antlasmasi;
  const once = M.klon(d);
  turBasi(d, veri); // dünya olayı mevsimin başında, haber olarak gelir
  assert.equal(d.bolgeler.selanik.sahip, "bizans");
  assert.equal(d.ittifak.suleyman.bizans, true);
  assert.ok(d.sehzadeler.suleyman.mesruiyet.gazi <= once.sehzadeler.suleyman.mesruiyet.gazi - 10);
  assert.ok(d.aktorler.evrenos.hafiza.suleyman < once.aktorler.evrenos.hafiza.suleyman);
  assert.ok(d.aktorler.bizans.hafiza.suleyman > once.aktorler.bizans.hafiza.suleyman);
  assert.match(M.garnizonGucu(d, veri, "selanik").kalemler[0].ad, /Bizans/);
  assert.deepEqual(degismezler(d, { turSiniri: true }), []);
});

test("alternatif modda dünya olayları kayar ya da hiç olmaz; kayma tohumla belirlenir", () => {
  const takvimler = new Set();
  let kayan = 0;
  let iptal = 0;
  for (let i = 0; i < 40; i++) {
    const d = M.yeniOyun(veri, { sehzade: "isa", mod: "alternatif", tohum: `alt-${i}` });
    takvimler.add(JSON.stringify(d.dunya));
    for (const id of M.DUNYA_OLAYLARI) {
      const t = d.dunya[id];
      if (t === null) {
        iptal++;
        assert.ok(["mircea_silistre", "candarli_ali_olumu", "kirsehir_ittifaki", "musa_rumeliye_gecer"].includes(id), `${id} iptal edilemez`);
        continue;
      }
      assert.ok(Math.abs(t - veri.olay[id].tur) <= 4 && t >= 1 && t <= 42, `${id}: kayma sınır dışı (${t})`);
      if (t !== veri.olay[id].tur) kayan++;
    }
    assert.ok(d.dunya.timur_olumu >= d.dunya.timur_ayrilir + 2, "Timur ölmeden önce Anadolu'dan çıkmış olmalı");
    // Musa'nın geçişi Kırşehir'e bağlıdır: anlaşma yoksa geçiş de yok, varsa ondan sonra.
    if (d.dunya.kirsehir_ittifaki === null) assert.equal(d.dunya.musa_rumeliye_gecer, null);
    else assert.ok(d.dunya.musa_rumeliye_gecer > d.dunya.kirsehir_ittifaki);
    assert.deepEqual(d.dunya, M.yeniOyun(veri, { sehzade: "isa", mod: "alternatif", tohum: `alt-${i}` }).dunya);
  }
  assert.ok(takvimler.size > 20, "alternatif takvimler birbirinin kopyası");
  assert.ok(kayan > 60 && iptal > 10);
  // Kayan olay günlükte "alternatif" etiketiyle ve tarihteki mevsimiyle görünür.
  const d = M.klon(M.yeniOyun(veri, { sehzade: "isa", mod: "alternatif", tohum: "alt-0" }));
  d.dunya.bayezid_olumu = 5;
  d.bekleyen = [];
  d.tur = 5;
  turBasi(d, veri);
  const kayit = d.gunluk.find((g) => g.tip === "dunya" && g.veri.olay === "bayezid_olumu");
  assert.equal(kayit.etiket, "alternatif");
  assert.match(kayit.metin, /Tarihte: İlkbahar 1403/);
});

test("Kırşehir: oyuncu Mehmed ya da Musa ise anlaşma oyuncuya sorulur; kabulü tarihî, reddi alternatiftir", () => {
  const d = sakin("mehmed");
  d.tur = d.dunya.kirsehir_ittifaki;
  turBasi(d, veri);
  const b = d.bekleyen.find((x) => x.tip === "ahit" && x.olay === "kirsehir_ittifaki");
  assert.ok(b, "Kırşehir teklifi oyuncuya gelmeliydi");
  assert.equal(b.kimden, "musa");
  d.bekleyen = [b];
  const kabul = M.kararVer(d, veri, "kabul").durum;
  assert.equal(kabul.bayraklar.kirsehir, true);
  assert.equal(M.ahitBul(kabul, "mehmed", "musa").tur, "ittifak");
  assert.equal(kabul.sehzadeler.musa.asker, d.sehzadeler.musa.asker + 8, "anlaşma Musa'ya asker verir");
  assert.equal(kabul.sehzadeler.musa.saray, "candar", "tarihî modda rakip Musa önce İsfendiyar'ın yanına gider");
  assert.equal(kabul.gunluk.find((g) => g.veri?.olay === "kirsehir_ittifaki").etiket, "tarihte_olan");
  assert.equal(M.musaYolda(kabul), true);
  const ret = M.kararVer(d, veri, "ret").durum;
  assert.equal(Boolean(ret.bayraklar.kirsehir), false);
  assert.equal(ret.gunluk.at(-1).etiket, "alternatif");
  assert.equal(ret.olaySonucu.kirsehir_ittifaki.oldu, false);
  assert.ok(M.tarihtenSapma(ret, veri).some((x) => x.tur === "olay" && x.olay === "kirsehir_ittifaki"));
});

test("Musa'nın geçişi: Kırşehir'den sonra rakip Musa yerinden kıpırdamaz, mevsim sonunda Karadeniz'i aşar", () => {
  // Oyuncu Süleyman: anlaşma mevsim başında kurulur, Musa Candar'a gider, geçiş tarihteki mevsimin sonunda olur.
  const d = sakin("suleyman");
  d.tur = d.dunya.kirsehir_ittifaki;
  turBasi(d, veri);
  assert.equal(d.bayraklar.kirsehir, true);
  assert.equal(d.sehzadeler.musa.saray, "candar");
  assert.equal(M.musaYolda(d), true);
  assert.equal(d.dunya.musa_rumeliye_gecer, d.dunya.kirsehir_ittifaki + 1);
  let e = kararlariKapat(d);
  e = M.turuBitir(e, veri).durum; // Kırşehir mevsimi biter: Musa hâlâ Candar'da
  assert.equal(e.sehzadeler.musa.saray, "candar", "rakip Musa geçişten önce saray değiştirmemeli");
  assert.equal(e.bayraklar.musaGecti, undefined);
  e = M.turuBitir(kararlariKapat(e), veri).durum; // geçiş mevsiminin sonu
  assert.equal(e.sehzadeler.musa.hayatta && e.bayraklar.musaGecti, true);
  const kayit = e.gunluk.find((g) => g.veri?.olay === "musa_rumeliye_gecer");
  assert.equal(kayit.etiket, "tarihte_olan");
  assert.equal(kayit.celiski, true, "geçişin yılı ve örgütleyeni kaynaklarda çelişkili");
  assert.deepEqual(e.olaySonucu.musa_rumeliye_gecer, { tur: veri.olay.musa_rumeliye_gecer.tur, oldu: true });
  assert.equal(M.musaYolda(e), false);
  assert.ok(!M.tarihtenSapma(e, veri).some((x) => x.olay === "musa_rumeliye_gecer"));
  // Oyuncunun önünde Musa'nın konukluğuna bağlı bir kart sıradaysa geçiş o kartı bir mevsim bekler.
  const f = M.klon(kararlariKapat(d));
  f.planliKartlar.push({ id: "b_isfendiyar_araciligi", tur: f.tur + 2 });
  let g = M.turuBitir(f, veri).durum;
  g = M.turuBitir(kararlariKapat(g), veri).durum;
  assert.equal(g.sehzadeler.musa.saray, "candar", "kart sıradayken Musa beklemeli");
  assert.equal(g.dunya.musa_rumeliye_gecer, veri.olay.musa_rumeliye_gecer.tur + 1);
  // Oyuncu Musa ise motor onu yerinden oynatmaz; Eflak'a kendi çıkarsa olay kaydı o an yazılır.
  const m = sakin("musa");
  m.bayraklar.kirsehir = true;
  m.tur = m.dunya.musa_rumeliye_gecer;
  const sonra = M.turuBitir(m, veri).durum;
  assert.equal(sonra.sehzadeler.musa.saray, "germiyan");
  assert.deepEqual(sonra.olaySonucu.musa_rumeliye_gecer, { tur: m.tur, oldu: null });
  etkiUygula(m, veri, "musa", { saray: "eflak" });
  assert.deepEqual(m.olaySonucu.musa_rumeliye_gecer, { tur: m.tur, oldu: true });
  assert.equal(m.bayraklar.musaGecti, true);
});

test("Mircea Silistre'yi geri alır: rakibin ili Eflak'a geçer, oyuncuya kararı kartla sorulur", () => {
  const d = sakin("mehmed");
  d.tur = d.dunya.mircea_silistre;
  assert.equal(M.turAdi(d.tur), "Yaz 1404");
  turBasi(d, veri);
  assert.equal(d.bolgeler.silistre.sahip, "eflak");
  assert.equal(d.bolgeler.dobruca.sahip, "eflak", "Mircea Silistre ile birlikte Dobruca'ya da girer");
  assert.equal(d.bolgeler.varna.sahip, "suleyman", "Varna kıyısı şehzadede kalır");
  const kayit = d.gunluk.find((g) => g.veri?.olay === "mircea_silistre");
  assert.equal(kayit.etiket, "tarihte_olan");
  assert.ok(kayit.kaynak.includes("TDV-SILISTRE"));
  assert.match(M.garnizonGucu(d, veri, "silistre").kalemler[0].ad, /Eflak/);
  // Ordusu Silistre'de duran ya da Eflak'la ahdi olan şehzadeye Mircea el uzatmaz.
  const e = sakin("mehmed");
  e.tur = e.dunya.mircea_silistre;
  e.sehzadeler.suleyman.konum = "silistre";
  turBasi(e, veri);
  assert.equal(e.bolgeler.silistre.sahip, "suleyman");
  assert.equal(e.olaySonucu.mircea_silistre.oldu, false);
  // Oyuncu Süleyman: il el değiştirmez, karar kartı aynı mevsim önüne gelir.
  const f = sakin("suleyman");
  f.tur = f.dunya.mircea_silistre;
  turBasi(f, veri);
  assert.equal(f.bolgeler.silistre.sahip, "suleyman");
  assert.ok(f.bekleyen.some((b) => b.kart === "c_dis_eflak_dobruca"), "Dobruca kartı gelmeliydi");
  f.bekleyen = f.bekleyen.filter((b) => b.kart === "c_dis_eflak_dobruca");
  assert.equal(M.tarihtenSapma(f, veri).some((x) => x.olay === "mircea_silistre"), false, "karar verilmeden sapma yazılmaz");
  const birak = M.kararVer(f, veri, "birak").durum;
  assert.equal(birak.bolgeler.silistre.sahip, "eflak");
  assert.equal(birak.bolgeler.dobruca.sahip, "eflak");
  // Dobruca başkasındaysa (şehzadenin elinde değilse) kart onu veremez.
  const g = M.klon(f);
  g.bolgeler.dobruca.sahip = "musa";
  assert.equal(M.kararVer(g, veri, "birak").durum.bolgeler.dobruca.sahip, "musa");
  assert.equal(M.tarihtenSapma(birak, veri).some((x) => x.olay === "mircea_silistre"), false);
  const tahkim = M.kararVer(f, veri, "tahkim").durum;
  assert.equal(tahkim.bolgeler.silistre.sahip, "suleyman");
  assert.match(M.tarihtenSapma(tahkim, veri).find((x) => x.olay === "mircea_silistre").metin, /yaşanmadı/);
  // Sürgün, ev sahibinin kendi iline sefer açamaz.
  const s = sakin("musa");
  s.sehzadeler.musa.saray = "eflak";
  s.aktorler.eflak.sadakat.musa = 80;
  s.bolgeler.silistre.sahip = "eflak";
  // Tırnova, Niğbolu kalesinin ardındadır (kara seferine kapalı); Silistre ev sahibinin elindedir.
  assert.deepEqual(M.seferHedefleri(s, veri, "musa").map((h) => h.bolge), ["nigbolu", "vidin", "dobruca"]);
});

test("sonuç: tek yaşayan oyuncu kazanır, ölen kaybeder, 1413 yazında taht paylaşılmışsa fetret sürer", () => {
  const zafer = sakin("isa");
  for (const q of ["suleyman", "mehmed", "musa"]) kardesKani(zafer, veri, "isa", q, "idam");
  assert.equal(sonucKontrol(zafer, veri).durum, "zafer");
  assert.equal(zafer.sonuc.kazanan, "isa");
  assert.equal(zafer.sehzadeler.isa.kan, 3);
  assert.deepEqual(M.eylemler(zafer, veri), []);
  assert.match(M.oyna(zafer, veri, { tip: "divan" }).sonuc.hata, /Oyun bitti/);
  assert.deepEqual(degismezler(zafer), []);

  const olum = sakin("isa");
  kardesKani(olum, veri, "mehmed", "isa", "idam");
  assert.equal(sonucKontrol(olum, veri).durum, "olum");
  assert.equal(olum.sonuc.olum.fail, "mehmed");

  const fetret = olaysiz(sakin("isa"));
  fetret.tur = 43;
  const sonra = M.turuBitir(fetret, veri).durum;
  assert.equal(sonra.tur, 44);
  assert.equal(sonra.sonuc.durum, "fetret");
  assert.equal(sonra.sonuc.alt, "paylasim");
  assert.ok(sonra.sonuc.yasayan.length >= 2);

  // Kardeşlerin hepsi zindandaysa bile tanım gereği zafer değildir (merhametin bedeli).
  const zindan = sakin("mehmed");
  for (const q of ["suleyman", "isa", "musa"]) {
    esirDus(zindan, veri, "mehmed", q, "sınama");
    hapset(zindan, veri, "mehmed", q);
  }
  zindan.bekleyen = [];
  zindan.tur = 44;
  assert.equal(sonucKontrol(zindan, veri).alt, "zindan");
  assert.match(zindan.gunluk.at(-1).metin, /zafer demedi/);
});

test("alternatif modda Mustafa bayrak açmışsa tek kalan şehzade bile kazanmış sayılmaz", () => {
  const d = sakin("isa", { mod: "alternatif" });
  for (const q of ["suleyman", "mehmed", "musa"]) kardesKani(d, veri, "isa", q, "idam");
  d.bolgeler.ankara.sahip = null;
  d.bolgeler.ankara.asi = { ad: "Mustafa Çelebi", guc: 18, iddiaci: "mustafa" };
  assert.equal(M.iddiaciSuruyor(d), true);
  assert.equal(sonucKontrol(d, veri), null);
  // Mustafa bastırılınca zafer gelir.
  d.sehzadeler.isa.konum = "eskisehir";
  d.bolgeler.eskisehir.sahip = "isa";
  d.sehzadeler.isa.asker = 200;
  seferYap(d, veri, "isa", "ankara");
  assert.equal(d.bolgeler.ankara.sahip, "isa");
  assert.equal(d.bayraklar.mustafaBitti, true);
  assert.equal(sonucKontrol(d, veri).durum, "zafer");
});

test("Orhan Çelebi: Süleyman öldükten sonra Bizans, Edirne'yi tutan düşmanına karşı onun oğlunu salar; zaferi engellemez", () => {
  const d = sakin("musa");
  // Musa Edirne'de hükümdar, Süleyman ölmüş, Bizans'la arası bozuk; takvim 1412 ilkbaharı.
  kardesKani(d, veri, "musa", "suleyman", "idam");
  Object.assign(d.sehzadeler.musa, { durum: "hukumdar", saray: null, konum: "edirne", asker: 40 });
  for (const il of ["edirne", "serez", "selanik", "gelibolu"]) d.bolgeler[il].sahip = "musa";
  d.aktorler.bizans.sadakat.musa = 10;
  hafizaEkle(d, "bizans", "musa", -50);
  d.tur = veri.olay.orhan_isyani.tur;
  assert.equal(M.turAdi(d.tur), "İlkbahar 1412");
  // Orhan'ın çıkışı her mevsim yarı yarıya bir zardır: tek tohuma yaslanmamak için dört ayrı zar dizisiyle denenir.
  const dene = (rng) => {
    let e = M.klon(d);
    e.rng = rng;
    for (let i = 0; i < 6 && !e.bayraklar.orhanCikti && !e.sonuc; i++) {
      e = M.klon(e);
      e.aktorler.bizans.sadakat.musa = 10; // sınama boyunca Bizans düşman kalsın
      delete e.ittifak.musa.bizans;
      delete e.evlilik.musa?.bizans; // olay kartı araya bir Bizans evliliği sokarsa Orhan salınmaz
      e = mevsimGecir(e, 1);
    }
    return e;
  };
  const denemeler = [11, 22, 33, 44].map(dene);
  const cikanlar = denemeler.filter((x) => x.bayraklar.orhanCikti);
  assert.ok(cikanlar.length >= 3, `dört denemenin yalnız ${cikanlar.length} tanesinde Orhan çıktı`);
  const e = cikanlar[0];
  const kayit = e.gunluk.find((g) => g.tip === "iddiaci" && g.veri.iddiaci === "orhan");
  assert.equal(kayit.kim, "musa");
  assert.equal(kayit.hedef, "bizans");
  assert.ok(kayit.kaynak.length > 0);
  assert.equal(kayit.etiket, Math.abs(kayit.t - veri.olay.orhan_isyani.tur) <= 2 ? "tarihte_olan" : "alternatif");
  const il = e.bolgeler[kayit.veri.bolge];
  assert.equal(il.sahip, null);
  assert.equal(il.asi.iddiaci, "orhan");
  assert.match(M.garnizonGucu(e, veri, kayit.veri.bolge).kalemler[0].ad, /Orhan Çelebi/);
  // Orhan Bayezid'in torunudur: dört şehzadeden biri değildir, tek kalan kardeşin zaferini engellemez.
  assert.equal(M.iddiaciSuruyor(e), false);
  // Süleyman yaşarken ya da Bizans dostken Orhan çıkmaz.
  const dost = M.klon(d);
  dost.ittifak.musa.bizans = true;
  let g = dost;
  for (let i = 0; i < 4; i++) {
    g = M.klon(g);
    g.ittifak.musa.bizans = true;
    g = mevsimGecir(g, 1);
  }
  assert.equal(Boolean(g.bayraklar.orhanCikti), false, "Bizans dostken Orhan çıkmamalı");
});

test("tarihten sapma dökümü: ölümler, iller ve dünya olayları tarihteki durumla karşılaştırılır", () => {
  const d = sakin("mehmed");
  assert.deepEqual(M.tarihtenSapma(d, veri), [], "oyun başında sapma olmamalı");
  kardesKani(d, veri, "mehmed", "suleyman", "idam");
  d.bolgeler.bursa.sahip = "musa";
  const sapma = M.tarihtenSapma(d, veri);
  const hayat = sapma.find((x) => x.tur === "hayat" && x.sehzade === "suleyman");
  assert.ok(hayat && hayat.tarihte === true && hayat.oyunda === false);
  assert.match(hayat.metin, /Emir Süleyman hayattaydı; bu oyunda öldü/);
  assert.ok(sapma.some((x) => x.tur === "toprak" && x.bolge === "bursa" && x.tarihte === "isa" && x.oyunda === "musa"));
  for (const x of sapma) assert.ok(x.kaynak.length > 0 && typeof x.metin === "string");
  // Tarihte 1413 yazında yalnız Mehmed hayattadır.
  assert.equal(M.tarihiSonuc(d, veri).tarihiKazanan, "mehmed");
  const son = M.tarihiAn(veri, 43);
  assert.deepEqual(son.hayatta, ["mehmed"]);
});

test("kart dili: koşullar oyun durumunu doğru okur", () => {
  const d = sakin("musa");
  const k = (kosul, p = "musa") => M.kosulSaglar(d, veri, p, kosul);
  assert.ok(k({ durum: "surgun", saray: ["germiyan"], sehzade: ["musa"], mod: "tarihi", tur: [1, 3] }));
  assert.ok(!k({ durum: "hukumdar" }) && !k({ tur: [5, 9] }) && !k({ mod: "alternatif" }));
  assert.ok(k({ ilSahibi: { edirne: "suleyman", bursa: "@rakip", ankara: "@sahipsiz", amasya: "@oyuncuDegil" } }));
  assert.ok(!k({ ilSahibi: { edirne: "@oyuncu" } }) && !k({ ilSahibi: { ankara: "@rakip" } }));
  d.bolgeler.selanik.sahip = "bizans";
  assert.ok(k({ ilSahibi: { selanik: "@disguc" } }) && k({ ilSahibi: { selanik: "bizans" } }));
  assert.ok(k({ rakip: { suleyman: { durum: "hukumdar", yaka: "rumeli", sahip: ["edirne"], konum: ["edirne"], il: { enAz: 5 } } } }));
  assert.ok(!k({ rakip: { suleyman: { yaka: "anadolu" } } }) && !k({ rakip: { mehmed: { il: { enAz: 6 } } } }));
  assert.ok(!k({ rakip: { musa: { durum: "surgun" } } }), "oyuncunun kendisi rakip sayılmaz");
  assert.ok(k({ rakip: { "@herhangi": { sahipHerhangi: ["bursa", "ankara"] } } }));
  assert.ok(!k({ rakip: { "@herhangi": { durum: "tutsak" } } }));
  assert.ok(k({ aktorKimde: { evrenos: "suleyman", mezid_bey: "@kimse", candarli_ali: "@bendeDegil", koyun_musasi: "@oyuncu" } }));
  assert.ok(!k({ aktorKimde: { koyun_musasi: "@bendeDegil" } }));
  assert.ok(k({ bayrak: { timurAnadoluda: false, hicKonmamis: false } }) && !k({ bayrak: { timurHayatta: false } }));
  assert.ok(k({ hayatta: ["isa"], gemi: false }) && !k({ olu: ["isa"] }));
  assert.ok(k({ makam: { kazasker: "@bos", vezir: "@dolu" } }) && !k({ makam: { vezir: "@bos" } }));
  assert.ok(k({ makam: { vezir: "candarli_ali" } }, "suleyman") && !k({ makam: { vezir: "bayezid_pasa" } }, "suleyman"));
  // Tutsak koşulları.
  esirDus(d, veri, "suleyman", "isa", "sınama");
  if (d.sehzadeler.isa.hayatta && d.sehzadeler.isa.durum === "tutsak") {
    assert.ok(k({ rakip: { isa: { durum: "tutsak", tutan: "suleyman" } } }));
    assert.ok(M.kosulSaglar(d, veri, "suleyman", { tutsakVar: true, rakip: { isa: { tutan: "@oyuncu" } } }));
  }
});

test("kart dili: etkiler ve jokerler doğru hedefe işler; karşılığı olmayan joker sessizce atlanır", () => {
  // @saray: sürgündeki oyuncunun ev sahibi.
  const d = sakin("musa");
  let once = M.klon(d);
  etkiUygula(d, veri, "musa", { hafiza: { "@saray": -8, "@vezir": 5 }, sadakat: { "@saray": 6 }, akce: 5, asker: 3, mesruiyet: { gazi: 4 }, bayrak: { deneme: true }, kin: { suleyman: 12, "@tutan": 9 } }, "Sınama");
  assert.equal(d.aktorler.germiyan.hafiza.musa, once.aktorler.germiyan.hafiza.musa - 8);
  assert.equal(d.aktorler.germiyan.lutuf.musa, once.aktorler.germiyan.lutuf.musa + 6);
  assert.equal(d.sehzadeler.musa.akce, once.sehzadeler.musa.akce + 5);
  assert.equal(d.sehzadeler.musa.asker, once.sehzadeler.musa.asker + 3);
  assert.equal(d.bayraklar.deneme, true);
  assert.equal(d.sehzadeler.suleyman.kin.musa, (once.sehzadeler.suleyman.kin.musa ?? 0) + 12);
  assert.equal(d.sehzadeler.musa.degisim.at(-1).neden, "Sınama");
  // saray: sürgün başka saraya geçer; hükümdarda etkisizdir.
  etkiUygula(d, veri, "musa", { saray: "eflak" });
  assert.equal(d.sehzadeler.musa.saray, "eflak");
  etkiUygula(d, veri, "suleyman", { saray: "bizans" });
  assert.equal(d.sehzadeler.suleyman.saray, null);
  // makam ve ahit.
  etkiUygula(d, veri, "musa", { makam: { kazasker: "seyh_bedreddin" }, ahit: { mehmed: "ittifak" }, ittifak: ["eflak"] });
  assert.equal(M.makamSahibi(d, "musa", "kazasker"), "seyh_bedreddin");
  assert.equal(d.aktorler.seyh_bedreddin.taraf, "musa");
  assert.equal(M.ahitBul(d, "musa", "mehmed").tur, "ittifak");
  assert.ok(M.ittifakli(d, "musa", "eflak"));
  etkiUygula(d, veri, "musa", { makam: { kazasker: null } });
  assert.equal(M.makamSahibi(d, "musa", "kazasker"), null);
  // Rakipten makam sahibi koparmak: eski makamı boşalır.
  etkiUygula(d, veri, "musa", { makam: { vezir: "candarli_ali" } });
  assert.equal(d.sehzadeler.suleyman.makamlar.vezir, null);
  assert.equal(M.makamSahibi(d, "musa", "vezir"), "candarli_ali");
  // İl jokerleri: @kusatma kuşatılan düşman kalesi, @kusatilan oyuncunun kuşatılan ili, @taht taht şehri.
  const e = sakin("suleyman");
  e.kusatmalar.bursa = { kim: "suleyman", baslangic: 0, ilerleme: 0, icerde: null };
  e.sehzadeler.suleyman.konum = "bursa";
  e.kusatmalar.selanik = { kim: "isa", baslangic: 0, ilerleme: 0, icerde: null };
  e.sehzadeler.isa.konum = "selanik";
  once = M.klon(e);
  etkiUygula(e, veri, "suleyman", { kale: { "@kusatma": -1, "@taht": 1 }, huzursuzluk: { "@kusatilan": 2 }, yikim: { "@konum": 1 } });
  assert.equal(e.bolgeler.bursa.kale, once.bolgeler.bursa.kale - 1);
  assert.equal(e.bolgeler.edirne.kale, once.bolgeler.edirne.kale + 1);
  assert.equal(e.bolgeler.selanik.huzursuzluk, 2);
  assert.equal(e.bolgeler.bursa.yikim, 1);
  // Karşılığı olmayan joker: kuşatma yokken @kusatma, tutsak yokken @tutsak hiçbir şey yapmaz, hata da vermez.
  const f = sakin("mehmed");
  const oncesi = JSON.stringify(f);
  etkiUygula(f, veri, "mehmed", { kale: { "@kusatma": -1 }, kin: { "@tutsak": 10, "@tutan": 10 }, hafiza: { "@saray": 5 }, kacis: true, tutsakSal: true });
  assert.equal(JSON.stringify(f), oncesi);
  // kacis ve tutsakSal.
  esirDus(f, veri, "mehmed", "isa", "sınama");
  hapset(f, veri, "mehmed", "isa");
  etkiUygula(f, veri, "mehmed", { kin: { "@tutsak": 7 } });
  assert.ok(f.sehzadeler.isa.kin.mehmed >= 7);
  etkiUygula(f, veri, "isa", { kacis: true });
  assert.equal(f.sehzadeler.isa.durum, "surgun");
  const g = sakin("mehmed");
  esirDus(g, veri, "mehmed", "isa", "sınama");
  hapset(g, veri, "mehmed", "isa");
  etkiUygula(g, veri, "mehmed", { tutsakSal: true });
  assert.equal(g.sehzadeler.isa.durum, "surgun");
  for (const x of [d, e, f, g]) {
    x.bekleyen = [];
    assert.deepEqual(degismezler(x).filter((h) => !h.startsWith("kuşatma")), []);
  }
});

test("kart çekimi: zorunlu kart gelir, görülen kart yinelenmez, zincir kartı planlanan turda gelir", () => {
  // Süleyman'ın ikinci turunda Gelibolu masası zorunludur.
  let d = oyun("suleyman");
  d = M.turuBitir(d, veri).durum;
  assert.ok(d.bekleyen.some((b) => b.tip === "kart" && b.kart === "gelibolu_masasi"), "zorunlu kart gelmedi");
  assert.ok(d.gorulenKartlar.includes("gelibolu_masasi"));
  const kart = veri.kart.gelibolu_masasi;
  assert.equal(kart.zorunlu, true);
  // Seçenekler koşula göre süzülür ve en az biri her zaman açıktır.
  for (const b of d.bekleyen.filter((x) => x.tip === "kart")) {
    assert.ok(b.secenekler.length >= 1);
    for (const s of b.secenekler) assert.ok(veri.kart[b.kart].secenekler.some((x) => x.id === s));
  }
  // İmza: Selanik Bizans'a geçer ve bayrak açılır.
  d = M.klon(d);
  d.bekleyen = d.bekleyen.filter((b) => b.kart === "gelibolu_masasi");
  const r = M.kararVer(d, veri, "imzala").durum;
  assert.equal(r.bolgeler.selanik.sahip, "bizans");
  assert.equal(r.bayraklar.geliboluImzalandi, true);
  assert.equal(r.gunluk.at(-1).etiket, "tarihte_olan");
  assert.equal(r.gunluk.at(-1).celiski, true);
  // Bir oyunda aynı kart (yinelenebilir olmayan) ikinci kez gelmez.
  const tam = M.botOyunu(veri, { sehzade: "mehmed", tohum: "kart-tekrar" });
  assert.deepEqual(tekrarSorunlari(tam), [], "tekrar etmeyen kart ikinci kez geldi");
  assert.ok(tam.gorulenKartlar.length >= 12, `44 turda çok az kart: ${tam.gorulenKartlar.length}`);
  // Zincir: planlanan kart, turu gelince koşulu tutuyorsa öncelikle çekilir.
  const zincirKarti = veri.kartSirasi.map((id) => veri.kart[id]).find((k) => !k.kosul || Object.keys(k.kosul).length === 0 || (Object.keys(k.kosul).length === 1 && k.kosul.durum === "hukumdar"));
  if (zincirKarti) {
    const z = sakin("suleyman");
    z.planliKartlar.push({ id: zincirKarti.id, tur: z.tur });
    kartCek(z, veri);
    assert.equal(z.bekleyen[0].kart, zincirKarti.id);
    assert.equal(z.planliKartlar.length, 0);
  }
});

test("Türkçe ek yardımcıları: ünlü uyumu, kaynaştırma ve kesme işareti", () => {
  assert.equal(M.iHali("Emir Süleyman"), "Emir Süleyman'ı");
  assert.equal(M.iHali("Musa Çelebi"), "Musa Çelebi'yi");
  assert.equal(M.iHali("Çelebi Mehmed"), "Çelebi Mehmed'i");
  assert.equal(M.eHali("Musa Çelebi"), "Musa Çelebi'ye");
  assert.equal(M.eHali("Emir Süleyman"), "Emir Süleyman'a");
  assert.equal(M.inHali("İsa Çelebi"), "İsa Çelebi'nin");
  assert.equal(M.inHali("Emir Süleyman"), "Emir Süleyman'ın");
  assert.equal(M.inHali("Timur"), "Timur'un");
  assert.equal(M.eHali("Bizans"), "Bizans'a");
});

test("özet: arayüzün ihtiyaç duyduğu her şey tek nesnede ve rakiplerin gizlisi dışarıda", () => {
  const d = oyun("mehmed");
  const o = M.ozet(d, veri);
  assert.equal(o.turNo, 1);
  assert.equal(o.turSayisi, 44);
  assert.equal(o.zaman, "Güz 1402");
  assert.equal(o.oyuncu, "mehmed");
  assert.equal(o.mod, "tarihi");
  assert.deepEqual(Object.keys(o.sehzadeler).sort(), ["isa", "mehmed", "musa", "suleyman"]);
  const m = o.sehzadeler.mehmed;
  assert.deepEqual(m.iller.sort(), ["amasya", "canik", "corum", "sivas", "sivaskent"]);
  assert.equal(m.konum, "amasya");
  assert.equal(m.renk, veri.sehzade.mehmed.renk);
  assert.ok(m.gelir > 0 && m.gider > 0 && m.orduTavani > 0 && m.gucPayi > 0);
  assert.equal(o.sehzadeler.musa.durum, "surgun");
  assert.equal(o.sehzadeler.musa.saray, "germiyan");
  assert.equal(Object.values(o.sehzadeler).reduce((x, s) => x + s.gucPayi, 0) >= 98, true);
  assert.deepEqual(o.tertipler, []);
  assert.equal(JSON.stringify(o).includes("rng"), false);
});

test("söz: yalnız motorun sunduğu sözler verilir; divan eylemi sayılır, teveccüh kazandırır, aynı kişiye ikincisi verilmez", () => {
  const d = sakin("suleyman");
  const p = "suleyman";
  const liste = M.sozSecenekleri(d, veri, "mihaloglu_mehmed");
  assert.ok(liste.some((x) => x.tur === "akce") && liste.some((x) => x.tur === "makam" && x.hedef === "beylerbeyi") && liste.some((x) => x.tur === "sefer" && x.hedef === "mehmed"));
  assert.ok(!liste.some((x) => x.tur === "sefer" && x.hedef === p), "kendi üstüne sefer sözü olmaz");
  assert.ok(liste.every((x) => Number.isInteger(x.puan) && x.puan > 0 && x.vade === M.SOZ.vade[x.tur]));
  // Dış güce makam vaat edilmez, aman verilir; âlim sefer istemez.
  const bizans = M.sozSecenekleri(d, veri, "bizans");
  assert.ok(bizans.some((x) => x.tur === "aman") && !bizans.some((x) => x.tur === "makam"));
  assert.ok(!M.sozSecenekleri(d, veri, "fazlullah").some((x) => x.tur === "sefer"));
  // Hazinenin kaldıramayacağı akçe vaadi listede yoktur.
  const yoksul = M.klon(d);
  yoksul.sehzadeler[p].akce = 0;
  for (const il of M.bolgeleri(yoksul, p).slice(1)) yoksul.bolgeler[il].sahip = null;
  assert.ok(Math.max(...M.sozSecenekleri(yoksul, veri, "mihaloglu_mehmed").filter((x) => x.tur === "akce").map((x) => x.deger), 0) < 60);
  // Listede olmayan söz reddedilir: uydurma tür, sınır dışı değer, yanlış hedef.
  for (const sahte of [{ tur: "hazine", deger: 500 }, { tur: "akce", deger: 99999 }, { tur: "akce", deger: -5 }, { tur: "makam", hedef: "padisah" }, { tur: "sefer", hedef: p }, null, {}]) {
    const r = M.sozVer(d, veri, "mihaloglu_mehmed", sahte);
    assert.equal(r.sonuc.tamam, false, JSON.stringify(sahte));
    assert.equal(r.durum, d, "reddedilen söz durumu değiştirmemeli");
  }
  const onceLutuf = d.aktorler.mihaloglu_mehmed.lutuf[p];
  const onceEp = M.kalanEp(d, veri, p);
  const secenek = liste.find((x) => x.tur === "akce" && x.deger === 10);
  const r = M.sozVer(d, veri, "mihaloglu_mehmed", { tur: "akce", deger: 10 });
  assert.equal(r.sonuc.tamam, true);
  const e = r.durum;
  assert.equal(M.kalanEp(e, veri, p), onceEp - 1);
  assert.equal(e.aktorler.mihaloglu_mehmed.lutuf[p], onceLutuf + secenek.puan);
  assert.equal(M.acikSozler(e).length, 1);
  assert.equal(e.sehzadeler[p].akce, d.sehzadeler[p].akce, "söz verirken akçe çıkmaz");
  assert.ok(e.gunluk.some((g) => g.tip === "soz" && g.hedef === "mihaloglu_mehmed"));
  assert.match(M.sozEngeli(e, veri, "mihaloglu_mehmed"), /duruyor/);
  assert.deepEqual(M.sozSecenekleri(e, veri, "mihaloglu_mehmed"), []);
  assert.deepEqual(degismezler(e), []);
  // Kaydet-yükle sözleri korur.
  assert.deepEqual(M.kayittanYukle(M.kayitMetni(e), veri), e);
  // Rehine ve tutsak söz veremez.
  const musa = oyun("musa");
  assert.match(M.sozEngeli(M.klon({ ...musa, bekleyen: [] }), veri, "koyun_musasi"), /Rehine/);
});

test("söz: tutulan söz hatır kazandırır; tutulmayan söz hafızaya yazılır, ihanet olarak döner ve söz güvenini düşürür", () => {
  const p = "suleyman";
  const ver = (d, aktor, soz) => {
    const r = M.sozVer(d, veri, aktor, soz);
    assert.equal(r.sonuc.tamam, true, r.sonuc.hata);
    return r.durum;
  };
  // Akçe sözü: ödeyince kapanır.
  let d = ver(sakin(p), "hasan_aga", { tur: "akce", deger: 10 });
  const id = M.acikSozler(d)[0].id;
  const once = M.klon(d);
  let r = M.sozTut(d, veri, id);
  assert.equal(r.sonuc.tamam, true);
  d = r.durum;
  assert.equal(d.sehzadeler[p].akce, once.sehzadeler[p].akce - 10);
  assert.equal(d.sozKaydi.tutulan, 1);
  assert.equal(d.aktorler.hasan_aga.hafiza[p], once.aktorler.hasan_aga.hafiza[p] + 8);
  assert.equal(M.acikSozler(d).length, 0);
  assert.equal(M.sozTut(d, veri, id).sonuc.tamam, false, "aynı söz iki kez ödenmez");
  // Hazine yetmezse ödenemez.
  const fakir = ver(sakin(p), "hasan_aga", { tur: "akce", deger: 10 });
  fakir.sehzadeler[p].akce = 3;
  assert.equal(M.sozTut(fakir, veri, M.acikSozler(fakir)[0].id).sonuc.tamam, false);

  // Vadesi dolan söz: ihanet.
  let b = ver(sakin(p), "hasan_aga", { tur: "akce", deger: 20 });
  const puan = M.acikSozler(b)[0].puan;
  const vade = M.acikSozler(b)[0].vade;
  const guvenOnce = M.sozGuveni(b);
  assert.equal(vade - b.tur, M.SOZ.vade.akce);
  b = mevsimGecir(b, M.SOZ.vade.akce - 1);
  assert.equal(M.acikSozler(b).length, 1, "vade dolmadan söz açık kalmalı");
  b = mevsimGecir(b, 1);
  assert.equal(b.tur, vade);
  assert.equal(M.acikSozler(b).length, 0);
  assert.equal(b.sozKaydi.bozulan, 1);
  const kayit = b.gunluk.find((g) => g.tip === "soz_bozuldu");
  assert.equal(kayit.hedef, "hasan_aga");
  assert.match(kayit.metin, /ihanet/);
  assert.ok(M.sozGuveni(b) < guvenOnce, "söz güveni düşmeli");
  assert.ok(b.aktorler.hasan_aga.hafiza[p] <= -15, "ihanet hatıra yazılmalı");
  assert.ok(puan > 0);
  // Güven düşünce aynı sözün getirisi de düşer.
  const temiz = sakin(p);
  const kirli = M.klon(temiz);
  kirli.sozKaydi = { tutulan: 0, bozulan: 2 };
  const getiri = (x) => M.sozSecenekleri(x, veri, "pasa_yigit").find((y) => y.tur === "akce" && y.deger === 10).puan;
  assert.ok(getiri(kirli) < getiri(temiz));
  // Üç söz çiğneyenin vaadine kimse kulak asmaz.
  kirli.sozKaydi = { tutulan: 1, bozulan: 3 };
  assert.match(M.sozEngeli(kirli, veri, "pasa_yigit"), /kulak asmıyor/);
  assert.deepEqual(M.sozSecenekleri(kirli, veri, "pasa_yigit"), []);
});

test("söz: makam atamayla, sefer sözü seferle tutulur; aman sözü saldırıyla o an çiğnenir", () => {
  const p = "suleyman";
  // Makam: kazaskerliği vaat et, sonra ata.
  let d = sakin(p);
  d.aktorler.candarli_ibrahim.taraf = p;
  d.aktorler.candarli_ibrahim.sadakat[p] = 90;
  let r = M.sozVer(d, veri, "candarli_ibrahim", { tur: "makam", hedef: "kazasker" });
  assert.equal(r.sonuc.tamam, true, r.sonuc.hata);
  d = yap(r.durum, { tip: "ata", makam: "kazasker", aktor: "candarli_ibrahim" }).durum;
  d = M.klon(d);
  d.aktorler.candarli_ibrahim.sadakat[p] = 90;
  d = mevsimGecir(d, 1);
  assert.ok(d.gunluk.some((g) => g.tip === "soz_tutuldu" && g.hedef === "candarli_ibrahim"), "atama sözü tutmuş saymalı");
  assert.equal(d.sozKaydi.tutulan, 1);

  // Sefer: Mehmed üstüne yürüme sözü, Mehmed'in iline seferle tutulur.
  let e = sakin(p);
  r = M.sozVer(e, veri, "evrenos", { tur: "sefer", hedef: "mehmed" });
  assert.equal(r.sonuc.tamam, true, r.sonuc.hata);
  e = M.klon(r.durum);
  e.bolgeler.akyazi.sahip = p;
  e.bolgeler.bolu.sahip = "mehmed";
  Object.assign(e.sehzadeler[p], { konum: "akyazi", asker: 80 });
  seferYap(e, veri, p, "bolu");
  assert.ok(e.gunluk.some((g) => g.kim === p && g.hedef === "mehmed" && ["sefer", "kusatma"].includes(g.tip)));
  e.bekleyen = [];
  e = mevsimGecir(e, 1);
  assert.ok(e.gunluk.some((g) => g.tip === "soz_tutuldu" && g.hedef === "evrenos"));

  // Aman: Bizans'a söz verip akın salarsan söz o mevsim çiğnenir, ittifak düşer.
  let a = sakin(p);
  a.ittifak[p].karaman = true;
  r = M.sozVer(a, veri, "karaman", { tur: "aman" });
  assert.equal(r.sonuc.tamam, true, r.sonuc.hata);
  a = M.klon(r.durum);
  a.gunluk.push({ t: a.tur, tip: "akin", kim: p, hedef: "karaman", metin: "sınama akını" });
  a = mevsimGecir(a, 1);
  const bozuldu = a.gunluk.find((g) => g.tip === "soz_bozuldu");
  assert.equal(bozuldu?.hedef, "karaman");
  assert.equal(bozuldu.veri.neden, "saldiri");
  assert.equal(Boolean(a.ittifak[p].karaman), false, "sözü çiğnenen güçle ahit düşmeli");
  // Saldırmadan vadesi dolan aman sözü tutulmuş sayılır.
  let t = M.sozVer(sakin(p), veri, "venedik", { tur: "aman" }).durum;
  const vade = M.acikSozler(t)[0].vade;
  while (t.tur < vade && !t.sonuc) t = mevsimGecir(t, 1);
  if (!t.sonuc) assert.ok(t.gunluk.some((g) => g.tip === "soz_tutuldu" && g.hedef === "venedik"));
});

test("söz: sıra önemlidir; aynı mevsimde sözden ÖNCE yapılan sefer sözü tutmuş, sözden önce salınan akın amanı bozmuş saymaz", () => {
  const p = "suleyman";
  // Önce sefer, sonra o kardeş için sefer sözü: söz bedavaya tutulmuş sayılmamalı (bağımsız denetim, Faz 3-4 D1).
  let e = sakin(p);
  e.bolgeler.akyazi.sahip = p;
  e.bolgeler.bolu.sahip = "mehmed";
  Object.assign(e.sehzadeler[p], { konum: "akyazi", asker: 80 });
  seferYap(e, veri, p, "bolu");
  e.bekleyen = [];
  assert.ok(e.gunluk.some((g) => g.kim === p && g.hedef === "mehmed" && ["sefer", "kusatma"].includes(g.tip)), "sınama: sefer günlükte olmalı");
  let r = M.sozVer(e, veri, "evrenos", { tur: "sefer", hedef: "mehmed" });
  assert.equal(r.sonuc.tamam, true, r.sonuc.hata);
  assert.equal(M.acikSozler(r.durum)[0].sira, e.gunluk.length, "söz, günlükteki yerini kaydeder");
  let sonra = mevsimGecir(r.durum, 1);
  assert.equal(sonra.gunluk.some((g) => g.tip === "soz_tutuldu" && g.hedef === "evrenos"), false, "sözden önceki sefer sözü tutmuş saymamalı");
  assert.equal(M.acikSozler(sonra).length, 1, "söz hâlâ açık olmalı");

  // Önce akın, sonra aman sözü: oyuncu tuzağa düşmemeli, söz o mevsim bozulmuş sayılmamalı.
  let a = sakin(p);
  a.gunluk.push({ t: a.tur, tip: "akin", kim: p, hedef: "karaman", metin: "sınama akını" });
  r = M.sozVer(a, veri, "karaman", { tur: "aman" });
  assert.equal(r.sonuc.tamam, true, r.sonuc.hata);
  sonra = mevsimGecir(r.durum, 1);
  assert.equal(sonra.gunluk.some((g) => g.tip === "soz_bozuldu"), false, "sözden önceki akın amanı bozmuş saymamalı");
  assert.equal(M.acikSozler(sonra).length, 1);
  // Sözden sonra salınan akın ise amanı bozar.
  const b = M.klon(sonra);
  b.gunluk.push({ t: b.tur, tip: "akin", kim: p, hedef: "karaman", metin: "ikinci sınama akını" });
  assert.ok(mevsimGecir(b, 1).gunluk.some((g) => g.tip === "soz_bozuldu" && g.veri.neden === "saldiri"));

  // Zindandaki şehzadeden söz beklenmez: tutsakken vade işlemez, söz ihanete dönmez.
  let z = M.klon(M.sozVer(sakin(p), veri, "hasan_aga", { tur: "akce", deger: 5 }).durum);
  const ilkVade = M.acikSozler(z)[0].vade;
  z.sehzadeler[p].durum = "tutsak";
  sozleriDenetle(z, veri);
  sozleriDenetle(z, veri);
  assert.equal(M.acikSozler(z)[0].vade, ilkVade + 2, "tutsakken vade ertelenir");
  assert.equal(z.sozKaydi.bozulan, 0);
});

test("muhafız kolu: ordudan ayrılır, ili savunur, ulufesi ve güç payı sürer, orduya geri katılır; il düşünce dağılır", () => {
  let d = sakin("mehmed");
  const s0 = d.sehzadeler.mehmed;
  const il = s0.konum;
  const asker0 = s0.asker;
  const garnizon0 = M.garnizonGucu(d, veri, il).toplam;
  const gider0 = M.giderDokumu(d, veri, "mehmed").toplam;
  const pay0 = M.gucPayi(d, veri, "mehmed");
  let r = M.oyna(d, veri, { tip: "kolAyir", hedef: il });
  assert.ok(r.sonuc.tamam, JSON.stringify(r.sonuc));
  d = r.durum;
  assert.equal(d.sehzadeler.mehmed.asker, asker0 - M.KOL.birim);
  assert.equal(M.kolAskeri(d.sehzadeler.mehmed, il), M.KOL.birim);
  assert.equal(M.tumAsker(d.sehzadeler.mehmed), asker0);
  assert.ok(M.garnizonGucu(d, veri, il).toplam > garnizon0, "kol garnizonu güçlendirir");
  assert.equal(M.giderDokumu(d, veri, "mehmed").toplam, gider0, "kolun ulufesi sürer");
  assert.equal(M.gucPayi(d, veri, "mehmed"), pay0, "güç payı kolu da sayar");
  assert.deepEqual(M.durumSorunlari(JSON.parse(JSON.stringify(d)), veri), [], "kollu kayıt geçerli");
  // Başka ilde kol bırakılamaz; ordu en az KOL.enAzOrdu bölük kalır.
  assert.equal(M.oyna(d, veri, { tip: "kolAyir", hedef: "tokat" }).sonuc.tamam, false);
  const az = M.klon(d);
  az.sehzadeler.mehmed.asker = M.KOL.enAzOrdu + M.KOL.birim - 1;
  assert.equal(M.oyna(az, veri, { tip: "kolAyir", hedef: il }).sonuc.tamam, false, "ordu fazla küçülmez");
  r = M.oyna(d, veri, { tip: "kolTopla", hedef: il });
  assert.ok(r.sonuc.tamam);
  assert.equal(r.durum.sehzadeler.mehmed.asker, asker0);
  assert.equal(r.durum.sehzadeler.mehmed.kollar, undefined, "kol kalmayınca alan da kalmaz");
  // İl el değiştirince kol dağılır.
  const dusen = M.klon(d);
  ilDustu(dusen, veri, il, "isa");
  assert.equal(M.kolAskeri(dusen.sehzadeler.mehmed, il), 0);
  assert.equal(dusen.sehzadeler.mehmed.kollar, undefined);
});

test("yıpranma: kış seferinde ve boğaz geçişinde ordu yolda erir; kendi illeri arasında erimez", () => {
  const d = sakin("suleyman");
  const s = d.sehzadeler.suleyman;
  s.konum = "gelibolu";
  s.asker = 40;
  const guz = M.yuruyusYipranmasi(d, veri, "suleyman", { tip: "sefer", nereden: "gelibolu", hedef: "biga" });
  assert.equal(guz, Math.round(40 * M.YIPRANMA.bogaz), "güz: yalnız boğaz");
  assert.equal(M.yuruyusYipranmasi(d, veri, "suleyman", { tip: "sefer", nereden: "edirne", hedef: "gelibolu" }), 0, "güz, kara yolu: yıpranma yok");
  assert.equal(M.yuruyusYipranmasi(d, veri, "suleyman", { tip: "intikal", nereden: "gelibolu", hedef: "edirne" }), 0, "intikalde yıpranma yok");
  const kis = M.klon(d);
  kis.tur += 1;
  assert.equal(M.turBilgisi(kis.tur).mevsim, "Kış");
  assert.equal(M.yuruyusYipranmasi(kis, veri, "suleyman", { tip: "sefer", nereden: "gelibolu", hedef: "biga" }), Math.round(40 * (M.YIPRANMA.kis + M.YIPRANMA.bogaz)));
  assert.equal(M.yuruyusYipranmasi(kis, veri, "suleyman", { tip: "sefer", nereden: "edirne", hedef: "gelibolu" }), Math.round(40 * M.YIPRANMA.kis));
});
