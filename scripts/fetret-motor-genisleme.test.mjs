// FETRET harita genişletmesi: bölünmüş iller, il payı, yarım konak (yarım emir), ardıl ordu emri, eski kayıt göçü.
import assert from "node:assert/strict";
import test from "node:test";
import { M, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun } from "./fetret-test-yardimci.mjs";
import { durumSorunlari, kaydiGuncelle } from "../public/games/fetret/motor/kayit.js";
import { EKONOMI, gelirDokumu, giderDokumu } from "../public/games/fetret/motor/ekonomi.js";
import { RAKIP_ARDIL, yzOrduEk } from "../public/games/fetret/motor/tur.js";
import * as SAVAS from "../public/games/fetret/motor/savas.js";

const aile = (kok) => veri.bolgeSirasi.filter((id) => veri.bolge[id].kok === kok);
const bolunmus = veri.bolgeSirasi.filter((id) => veri.bolge[id].ana);

/** Kart ve karar beklemeyen, sakin bir oyun. */
function sakin(sehzade, mod = "tarihi") {
  const d = hazirOyun({ sehzade, mod, tohum: "genisleme" });
  d.bekleyen = [];
  return d;
}

test("il payı: bölünmüş bir ilin parçalarının payı 1 eder; bölünmemiş ilin payı 1, konağı 1'dir", () => {
  assert.equal(bolunmus.length, 25, "on dördü Rumeli'de, on biri Anadolu'da yirmi beş yeni il");
  for (const id of veri.bolgeSirasi) {
    const b = veri.bolge[id];
    const kardes = aile(b.kok);
    assert.ok(kardes.includes(b.kok), `${id}: kök il ailede`);
    if (kardes.length === 1) assert.deepEqual([b.pay, b.konak], [1, 1], id);
    else {
      assert.equal(b.konak, 0.5, id);
      assert.ok(b.pay > 0 && b.pay < 1, id);
      assert.ok(Math.abs(kardes.reduce((t, x) => t + veri.bolge[x].pay, 0) - 1) < 0.005, b.kok);
    }
    assert.equal(veri.bolge[b.kok].yaka, b.yaka, `${id}: ailesiyle aynı yakada`);
  }
  // Başkentin payı ailesinde en büyüktür (Edirne, Trakya'nın yarıya yakını).
  assert.ok(veri.bolge.edirne.pay > 0.35 && aile("edirne").every((id) => veri.bolge[id].pay <= veri.bolge.edirne.pay));
});

test("ülke büyüklüğü: il sayısı değil pay toplamı; geniş ülke çarpanları harita inceldi diye ağırlaşmaz", () => {
  const d = sakin("suleyman");
  const rumeli = veri.bolgeSirasi.filter((id) => veri.bolge[id].yaka === "rumeli");
  assert.deepEqual(M.bolgeleri(d, "suleyman").sort(), [...rumeli].sort());
  // Rumeli'nin on eski ili bugün daha çok ildir ama büyüklüğü yine 10'dur.
  assert.ok(rumeli.length > 10);
  assert.ok(Math.abs(M.ulkeBuyuklugu(d, veri, "suleyman") - 10) < 0.01);
  const gelir = gelirDokumu(d, veri, "suleyman").kalemler.find((k) => k.carpan && Math.abs(k.carpan - 1 / (1 + EKONOMI.genislik * 7)) < 0.006);
  assert.ok(gelir, "tahsilat kaybı on il üzerinden");
  const gider = giderDokumu(d, veri, "suleyman").kalemler.find((k) => k.carpan && Math.abs(k.carpan - (1 + EKONOMI.yayilma * 6)) < 0.006);
  assert.ok(gider, "garnizon yükü on il üzerinden");
  // Bölünen ailenin gelir ve insan toplamı korunur: ordu tavanı eski Rumeli'ninkiyle aynıdır.
  const insan = rumeli.reduce((t, id) => t + veri.bolge[id].insan, 0);
  assert.equal(insan, 50);
  assert.equal(M.orduTavani(d, veri, "suleyman"), Math.round(veri.sabit.orduTavaniTaban + Math.sqrt(50) * veri.sabit.orduTavaniInsan));
  // Küçük ilin bedeli payıyla ölçeklenir.
  assert.equal(M.ilOlcegi(veri, "gelibolu", 2), 2);
  assert.equal(M.ilOlcegi(veri, "vize", 2), Math.round(2 * veri.bolge.vize.pay * 10) / 10);
  assert.ok(M.ilOlcegi(veri, "vize", -3) < 0 && M.ilOlcegi(veri, "vize", -3) > -1);
});

test("yarım konak: küçük ile yürüyüş beş gün sürer ve ordu hakkının yarısını harcar; mevsimde iki emir verilebilir", () => {
  let d = sakin("suleyman");
  assert.equal(d.sehzadeler.suleyman.konum, "edirne");
  const yollar = M.intikalYollari(d, veri, "suleyman");
  assert.deepEqual(yollar.get("dimetoka"), { konak: 0.5, bogaz: false });
  for (const [il, y] of yollar) assert.ok(y.konak <= M.INTIKAL_MENZILI + 1e-9, `${il}: ${y.konak} konak`);
  assert.ok([...yollar.values()].some((y) => y.konak === M.INTIKAL_MENZILI), "menzilin sonuna dek yürünür");
  // Bölünmemiş il (Gelibolu) tam konaktır: komşusu Dimetoka'dan bir, Edirne'den bir buçuk konak.
  assert.equal(yollar.get("gelibolu").konak, 1.5);
  assert.equal(M.yuruyusSuresi(d, veri, "suleyman", "intikal", "dimetoka"), M.YURUYUS.konak / 2);
  assert.equal(M.orduEmriPayi(d, veri, "suleyman", "intikal", "dimetoka"), 0.5);
  assert.equal(M.orduEmriPayi(d, veri, "suleyman", "intikal", "gelibolu"), 1);
  // Birinci yarım emir.
  let r = M.oyna(d, veri, { tip: "intikal", hedef: "dimetoka" });
  assert.equal(r.sonuc.tamam, true);
  d = r.durum;
  assert.equal(M.orduHarcanan(d, "suleyman"), 0.5);
  assert.equal(M.orduHakki(d, "suleyman"), false, "yoldaki ordu emir almaz");
  for (let i = 0; i < M.YURUYUS.konak / 2; i++) d = M.gunuIlerlet(d, veri).durum;
  assert.equal(d.sehzadeler.suleyman.konum, "dimetoka");
  assert.equal(d.tur, 0, "aynı mevsim");
  assert.equal(M.orduHakki(d, "suleyman"), true, "yarım hak duruyor");
  assert.equal(M.ozet(d, veri).orduHakki, true);
  // İkinci yarım emir: hak biter.
  r = M.oyna(d, veri, { tip: "intikal", hedef: "corlu" });
  assert.equal(r.sonuc.tamam, true);
  d = r.durum;
  assert.equal(M.orduHarcanan(d, "suleyman"), 1);
  for (let i = 0; i < M.YURUYUS.konak / 2; i++) d = M.gunuIlerlet(d, veri).durum;
  assert.equal(d.sehzadeler.suleyman.konum, "corlu");
  assert.equal(M.orduHakki(d, "suleyman"), false);
  assert.equal(M.eylemler(d, veri).some((e) => e.tip === "intikal" || e.tip === "sefer"), false);
  assert.deepEqual(degismezler(d), []);
  // Tam konaklık emir hakkın hepsini harcar.
  let e = sakin("suleyman");
  e = M.oyna(e, veri, { tip: "intikal", hedef: "gelibolu" }).durum;
  assert.equal(M.orduHarcanan(e, "suleyman"), 1);
  // Eski kayıtta hak "kullanıldı" (true) diye durur: tam hak sayılır.
  const eski = sakin("suleyman");
  eski.turKaydi.suleyman = { ordu: true };
  assert.equal(M.orduHarcanan(eski, "suleyman"), 1);
  assert.equal(M.orduHakki(eski, "suleyman"), false);
});

test("yarım konak: küçük ile sefer yarım emirdir; boğazı geçen sefer ve sürgünün seferi tam emirdir", () => {
  const d = sakin("mehmed", "alternatif");
  // Mehmed'i Rumeli'de bir komşuya koy: Edirne'den Vize'ye (Süleyman'ın küçük ili) sefer.
  for (const id of aile("edirne")) d.bolgeler[id].sahip = id === "edirne" ? "mehmed" : "suleyman";
  d.sehzadeler.mehmed.konum = "edirne";
  d.sehzadeler.suleyman.konum = "filibe";
  assert.ok(M.seferHedefleri(d, veri, "mehmed").some((h) => h.bolge === "vize"));
  assert.equal(M.orduEmriPayi(d, veri, "mehmed", "sefer", "vize"), 0.5);
  assert.equal(M.yuruyusSuresi(d, veri, "mehmed", "sefer", "vize"), M.YURUYUS.konak / 2);
  // Bölünmemiş ile sefer tam emir, on gün.
  d.bolgeler.gelibolu.sahip = "suleyman";
  d.bolgeler.dimetoka.sahip = "mehmed";
  d.sehzadeler.mehmed.konum = "dimetoka";
  assert.equal(M.orduEmriPayi(d, veri, "mehmed", "sefer", "gelibolu"), 1);
  assert.equal(M.yuruyusSuresi(d, veri, "mehmed", "sefer", "gelibolu"), M.YURUYUS.konak);
  // Boğaz geçişi: Çorlu'dan Kocaeli'ye (İstanbul Boğazı) her zaman tam emir.
  d.bolgeler.corlu.sahip = "mehmed";
  d.sehzadeler.mehmed.konum = "corlu";
  d.bayraklar.timurAnadoluda = false;
  d.ittifak.mehmed.bizans = true;
  d.bolgeler.kocaeli.sahip = "isa";
  const bogaz = M.seferHedefleri(d, veri, "mehmed").find((h) => h.bolge === "kocaeli");
  assert.ok(bogaz?.bogaz, "İstanbul Boğazı Çorlu ile Kocaeli arasındadır");
  assert.equal(M.orduEmriPayi(d, veri, "mehmed", "sefer", "kocaeli"), 1);
  assert.equal(M.yuruyusSuresi(d, veri, "mehmed", "sefer", "kocaeli"), M.YURUYUS.bogaz);
});

test("karşılama menzili: ordu bir konak içindeki iline yetişir (komşu il ya da kendi toprağından iki küçük il ötesi)", () => {
  const d = sakin("suleyman");
  const { konakIcinde, karsilar } = SAVAS;
  d.sehzadeler.suleyman.konum = "edirne";
  d.sehzadeler.suleyman.durus = "karsila";
  // Komşu (yarım konak) ve iki küçük il ötesi (bir konak) menzilde; üç küçük il ötesi değil.
  assert.equal(konakIcinde(d, veri, "suleyman", "edirne", "yanbolu", { yalnizKendi: true }), true);
  assert.equal(konakIcinde(d, veri, "suleyman", "edirne", "silistre", { yalnizKendi: true }), true);
  assert.equal(konakIcinde(d, veri, "suleyman", "edirne", "dobruca", { yalnizKendi: true }), false);
  // Bölünmemiş (tam konak) il yalnız komşusundan: Dimetoka'dan Gelibolu'ya evet, Edirne'den hayır.
  assert.equal(konakIcinde(d, veri, "suleyman", "dimetoka", "gelibolu", { yalnizKendi: true }), true);
  assert.equal(konakIcinde(d, veri, "suleyman", "edirne", "gelibolu", { yalnizKendi: true }), false);
  // Saldırıya uğrayan Silistre'yi Edirne'deki ordu karşılar; aradaki Yanbolu düşmandaysa yetişemez.
  assert.equal(karsilar(d, veri, "suleyman", "musa", "silistre"), true);
  d.bolgeler.yanbolu.sahip = "musa";
  assert.equal(karsilar(d, veri, "suleyman", "musa", "silistre"), false);
  d.bolgeler.yanbolu.sahip = "suleyman";
  // Boğaz yalnız doğrudan komşuya ve açıksa geçilir.
  d.bolgeler.kocaeli.sahip = "suleyman";
  d.sehzadeler.suleyman.konum = "corlu";
  assert.equal(karsilar(d, veri, "suleyman", "isa", "kocaeli"), false, "Timur Anadolu'dayken boğaz kapalı");
  d.bayraklar.timurAnadoluda = false;
  d.ittifak.suleyman.bizans = true;
  assert.equal(karsilar(d, veri, "suleyman", "isa", "kocaeli"), true);
  d.sehzadeler.suleyman.konum = "vize";
  assert.equal(karsilar(d, veri, "suleyman", "isa", "kocaeli"), false, "boğaz ötesine iki adımda yetişilmez");
});

test("ardıl ordu emri: yarım hak harcamış rakip bir emir daha verir; tam hak harcamış rakip için zar bile atılmaz", () => {
  const d = sakin("mehmed");
  // Tam hak: hiçbir şey olmaz.
  d.turKaydi.suleyman = { ordu: 1 };
  const zar = d.rng;
  assert.equal(yzOrduEk(d, veri, "suleyman", {}), false);
  assert.equal(d.rng, zar);
  // Hiç emir vermemiş rakip ardıl gününde oynamaz (asıl günü vardır).
  d.turKaydi.suleyman = {};
  assert.equal(yzOrduEk(d, veri, "suleyman", {}), false);
  assert.equal(d.rng, zar);
  // Yarım hak: emir verirse hak ilerler ya da ordu yola çıkar; vermezse durum değişmez.
  d.turKaydi.suleyman = { ordu: 0.5 };
  const verdi = yzOrduEk(d, veri, "suleyman", {});
  if (verdi) assert.ok(M.orduHarcanan(d, "suleyman") > 0.5 && d.sehzadeler.suleyman.yuruyus);
  else assert.equal(M.orduHarcanan(d, "suleyman"), 0.5);
  assert.ok(RAKIP_ARDIL.enCok >= 1 && RAKIP_ARDIL.aralik > Math.round((M.YURUYUS.konak / 2) * M.YURUYUS.kisCarpani));
  // Bot oyunlarında yarım emirlerin ardılı gerçekten kullanılır: bir oyunda aynı mevsimde iki yürüyüş emri veren olur.
  // (Serbest senaryo: Rumeli baştan iki kardeş arasında bölünmüştür, kasaba kavgası boldur.)
  const b = M.botOyunu(veri, { sehzade: "suleyman", mod: veri.senaryo.alternatif.akislar[0], zorluk: "sehzade", tohum: "ardil", senaryo: "alternatif" });
  const sayac = new Map();
  for (const g of b.gunluk) if (g.tip === "yuruyus") sayac.set(`${g.t}|${g.kim}`, (sayac.get(`${g.t}|${g.kim}`) ?? 0) + 1);
  assert.ok([...sayac.values()].some((n) => n >= 2), "hiçbir şehzade aynı mevsimde iki emir vermedi");
  assert.ok([...sayac.values()].every((n) => n <= 2), "mevsimde en çok iki emir");
  assert.deepEqual(degismezler(b), []);
});

test("eski kayıt: bölünmemiş haritayla tutulmuş kayıt açılır; yeni iller analarının sahibine geçer", () => {
  const d = sakin("suleyman");
  d.bolgeler.edirne.yikim = 2;
  d.bolgeler.edirne.huzursuzluk = 3;
  d.bolgeler.silistre.sahip = "eflak";
  d.bolgeler.silistre.sonEl = 5;
  d.bolgeler.uskup.sahip = null;
  d.bolgeler.uskup.asi = { ad: "Ayaklanan ahali", guc: 12 };
  const eski = M.klon(d);
  for (const id of bolunmus) delete eski.bolgeler[id];
  assert.ok(durumSorunlari(eski, veri).some((s) => s.startsWith("İl eksik")));
  kaydiGuncelle(eski, veri);
  assert.deepEqual(durumSorunlari(eski, veri), []);
  assert.deepEqual(Object.keys(eski.bolgeler), veri.bolgeSirasi, "il sırası baştan oynanan oyundaki gibi");
  for (const id of bolunmus) {
    const ana = eski.bolgeler[veri.bolge[id].ana];
    const b = eski.bolgeler[id];
    assert.equal(b.sahip, ana.sahip, id);
    assert.equal(b.kale, veri.bolge[id].kale, id);
    assert.deepEqual([b.yikim, b.huzursuzluk, b.sonEl], [ana.yikim, ana.huzursuzluk, ana.sonEl], id);
    assert.equal(b.asi, null, `${id}: ayaklanma eski ilde kalır`);
    assert.deepEqual(b.eser, { vakif: 0, han: 0 });
  }
  assert.equal(eski.bolgeler.dobruca.sahip, "eflak");
  assert.equal(eski.bolgeler.pirlepe.sahip, null);
  // Bugünkü kayıt aynen kalır (gidiş dönüş birebir).
  const yeni = M.klon(d);
  kaydiGuncelle(yeni, veri);
  assert.deepEqual(yeni, d);
  // Göçten sonra oyun sürer.
  let o = eski;
  for (let i = 0; i < 3 && !o.sonuc; i++) o = M.botAdimi(o, veri);
  assert.deepEqual(degismezler(o), []);
});

test("komşuluk: yeni iller yakasına bağlı; Bizans'ın kara sınırı Çorlu, Eflak'ın Tuna boyu, Sırbistan'ın batı uçları", () => {
  // Her yeni ilin en az iki komşusu vardır; tek istisna kıyıdaki Canik'tir (yalnız Amasya'ya ve Candar'a açılır).
  for (const id of bolunmus) assert.ok(veri.komsu[id].length >= (id === "canik" ? 1 : 2), `${id}: en az iki komşu`);
  assert.ok(veri.saray.candar.komsu.includes("canik"));
  const komsu = (a) => veri.komsu[a].map((k) => k.id).sort();
  assert.deepEqual(komsu("edirne"), ["dimetoka", "filibe", "vize", "yanbolu", "zagra"]);
  assert.deepEqual(veri.saray.bizans.komsu, ["corlu", "kocaeli", "selanik"]);
  assert.deepEqual(veri.saray.eflak.komsu, ["nigbolu", "vidin", "tirnova", "silistre", "dobruca"]);
  assert.deepEqual(veri.saray.sirbistan.komsu, ["sofya", "vidin", "uskup", "kostendil"]);
  assert.deepEqual(veri.sinir.venedik, ["yenisehir", "selanik"]);
  assert.deepEqual(veri.oyun.bogazlar.map((b) => b.uclar), [["gelibolu", "biga"], ["corlu", "kocaeli"]]);
  // Anadolu: Germiyan'ın sınırı Bursa'dan Söğüt'e; Karaman'ınki Sultanönü, Ankara ve Kırşehir; Dulkadir'inki Sivas.
  assert.deepEqual(veri.saray.germiyan.komsu, ["bursa", "iznik", "karesi", "eskisehir", "sogut"]);
  assert.deepEqual(veri.saray.karaman.komsu, ["eskisehir", "ankara", "kirsehir"]);
  assert.deepEqual(veri.saray.dulkadir.komsu, ["sivaskent"]);
});

test("çevrenin teslimi: merkez düşünce aynı eldeki sursuz iller direnmeden geçer; surlu, ordulu, kollu ve asi il kalır", () => {
  const d = sakin("mehmed", "alternatif");
  for (const id of aile("edirne")) d.bolgeler[id].sahip = "suleyman";
  d.sehzadeler.suleyman.konum = "filibe";
  // Edirne'nin ailesi: Dimetoka surlu (2) kalır; Vize, Çorlu, Yanbolu sursuz.
  assert.deepEqual(M.teslimOlacaklar(d, veri, "edirne").sort(), ["corlu", "vize", "yanbolu"]);
  // Küçük il merkez değildir: Vize düşünce kimse teslim olmaz. Bölünmemiş ilin çevresi yoktur.
  assert.deepEqual(M.teslimOlacaklar(d, veri, "vize"), []);
  assert.deepEqual(M.teslimOlacaklar(d, veri, "gelibolu"), []);
  // Ordu ya da muhafız kolu olan il, asi il ve kuşatılan il teslim olmaz.
  d.sehzadeler.suleyman.konum = "vize";
  d.sehzadeler.suleyman.kollar = { corlu: 4 };
  d.bolgeler.yanbolu.asi = { iddiaci: false };
  assert.deepEqual(M.teslimOlacaklar(d, veri, "edirne"), []);
  d.sehzadeler.suleyman.konum = "filibe";
  delete d.sehzadeler.suleyman.kollar;
  d.bolgeler.yanbolu.asi = null;
  // Düşüş: teslim olan ilde yıkım yok, huzursuzluk +1; günlüğe il başına bir satır.
  const once = structuredClone(d.bolgeler);
  SAVAS.ilDustu(d, veri, "edirne", "mehmed");
  for (const id of ["edirne", "vize", "corlu", "yanbolu"]) assert.equal(d.bolgeler[id].sahip, "mehmed", id);
  assert.equal(d.bolgeler.dimetoka.sahip, "suleyman", "surlu Dimetoka direnir");
  assert.equal(d.bolgeler.vize.yikim, once.vize.yikim);
  assert.equal(d.bolgeler.vize.huzursuzluk, once.vize.huzursuzluk + 1);
  assert.equal(d.bolgeler.edirne.yikim, once.edirne.yikim + 1);
  const satirlar = d.gunluk.filter((g) => g.tip === "il_dustu" && g.veri.teslim === "edirne");
  assert.deepEqual(satirlar.map((g) => g.veri.bolge).sort(), ["corlu", "vize", "yanbolu"]);
  assert.match(satirlar[0].metin, /direnmedi/);
  assert.deepEqual(degismezler(d, veri), []);
  // Komşu devlet bir merkezi alırsa çevre teslim olmaz (kural şehzadeler arasıdır).
  const e = sakin("suleyman");
  SAVAS.ilDustu(e, veri, "silistre", "eflak");
  assert.equal(e.bolgeler.dobruca.sahip, "suleyman");
  assert.equal(e.bolgeler.varna.sahip, "suleyman");
});

test("sefer menzili: ordu kendi küçük ilinden geçip iki küçük il ötesine yürür (bir konak); tam konaklık il yalnız komşudan", () => {
  const d = sakin("suleyman");
  d.sehzadeler.suleyman.konum = "edirne";
  for (const id of ["gumulcine", "serez", "sofya"]) d.bolgeler[id].sahip = "musa";
  d.sehzadeler.musa.durum = "hukumdar";
  d.sehzadeler.musa.saray = null;
  d.sehzadeler.musa.konum = "sofya";
  const hedef = (id) => M.seferHedefleri(d, veri, "suleyman").find((h) => h.bolge === id);
  // Edirne'den Dimetoka (Süleyman'ın) üzerinden Musa'nın Gümülcine'sine: bir konak, on gün, tam emir.
  assert.equal(d.bolgeler.dimetoka.sahip, "suleyman");
  assert.equal(hedef("gumulcine")?.konak, 1);
  assert.equal(M.yuruyusSuresi(d, veri, "suleyman", "sefer", "gumulcine"), M.YURUYUS.konak);
  assert.equal(M.orduEmriPayi(d, veri, "suleyman", "sefer", "gumulcine"), 1);
  // Bölünmemiş Sofya tam konaktır: Filibe üzerinden bir buçuk konak eder, menzil dışıdır.
  assert.equal(d.bolgeler.filibe.sahip, "suleyman");
  assert.equal(hedef("sofya"), undefined);
  // Ara il düşmandaysa, kuşatılıyorsa ya da asideyse yol kapanır.
  d.kusatmalar.dimetoka = { kim: "musa", ilerleme: 0, icerde: null };
  assert.equal(hedef("gumulcine"), undefined);
  delete d.kusatmalar.dimetoka;
  d.bolgeler.dimetoka.sahip = "musa";
  assert.equal(hedef("gumulcine"), undefined);
  assert.equal(hedef("dimetoka")?.konak, 0.5, "komşu küçük il yarım konak");
  // Dimetoka'ya yürüyen ordu Gümülcine'ye komşudur: yarım konak, yarım emir (kasaba).
  d.bolgeler.dimetoka.sahip = "suleyman";
  d.sehzadeler.suleyman.konum = "dimetoka";
  assert.equal(hedef("gumulcine")?.konak, 0.5);
  assert.equal(M.orduEmriPayi(d, veri, "suleyman", "sefer", "gumulcine"), 0.5);
  // Komşu merkeze (kök il) sefer de yarım emirdir: Serez, Gümülcine'nin merkezidir ve Dimetoka'ya komşudur.
  assert.equal(veri.bolge.gumulcine.kok, "serez");
  assert.ok(hedef("serez"));
  assert.equal(M.orduEmriPayi(d, veri, "suleyman", "sefer", "serez"), 0.5);
});

test("yorgun ordu: eli boş dönen ya da kuşatmaya oturan ordu o mevsim başka emir almaz; kasabayı alan ordu bir emir daha alır", () => {
  const kur = () => {
    const d = sakin("suleyman");
    for (const id of ["gumulcine", "serez", "sofya"]) d.bolgeler[id].sahip = "musa";
    Object.assign(d.sehzadeler.musa, { durum: "hukumdar", saray: null, konum: "sofya", asker: 20 });
    Object.assign(d.sehzadeler.suleyman, { konum: "dimetoka", asker: 60 });
    d.turKaydi.suleyman = { ordu: 0.5 };
    return d;
  };
  // Kavgayı kazanıp kasabayı alan ordu yorulmaz: harcanan hak seferin kendi payı kadar kalır.
  const a = kur();
  const r = SAVAS.seferYap(a, veri, "suleyman", "gumulcine");
  assert.equal(r.kazandi, true);
  assert.equal(a.bolgeler.gumulcine.sahip, "suleyman");
  assert.equal(M.orduHarcanan(a, "suleyman"), 0.5);
  // Eli boş dönen ordu hakkını tüketir.
  const b = kur();
  b.sehzadeler.suleyman.asker = 12;
  Object.assign(b.sehzadeler.musa, { konum: "gumulcine", asker: 90 });
  assert.equal(SAVAS.seferYap(b, veri, "suleyman", "gumulcine").kazandi, false);
  assert.equal(M.orduHarcanan(b, "suleyman"), 1);
  // Kuşatmaya oturan ordu da: surlu Serez'e yürüyen ordu kaleyi sarar.
  const c = kur();
  c.bolgeler.serez.kale = 2;
  SAVAS.seferYap(c, veri, "suleyman", "serez");
  assert.equal(c.kusatmalar.serez?.kim, "suleyman");
  assert.equal(M.orduHarcanan(c, "suleyman"), 1);
});

test("merkezin savunması: merkezin garnizonuna ailenin aynı eldeki halkı katılır; kasaba yalnız kendi halkıyla savunur", () => {
  const d = sakin("suleyman");
  d.sehzadeler.suleyman.konum = "filibe";
  const halk = (id) => SAVAS.garnizonGucu(d, veri, id).kalemler.find((k) => /halk/i.test(k.ad)).deger;
  const aileInsan = aile("edirne").reduce((t, id) => t + veri.bolge[id].insan, 0);
  assert.ok(Math.abs(halk("edirne") - aileInsan * 0.8) < 0.06, `Edirne'nin halkı bütün Trakya'dır (${halk("edirne")})`);
  assert.ok(Math.abs(halk("vize") - veri.bolge.vize.insan * 0.8) < 0.06);
  // Kasaba el değiştirirse halkı merkezin garnizonundan düşer.
  d.bolgeler.yanbolu.sahip = "musa";
  assert.ok(Math.abs(halk("edirne") - (aileInsan - veri.bolge.yanbolu.insan) * 0.8) < 0.06);
});

test("kale himayesi: surlu merkez, aynı eldeki sursuz kasabanın garnizonunu güçlendirir; kuşatılan ya da el değiştiren merkez koruyamaz", () => {
  const d = sakin("suleyman");
  d.sehzadeler.suleyman.konum = "filibe";
  assert.equal(SAVAS.himayeMerkezi(d, veri, "vize"), "edirne");
  assert.equal(SAVAS.himayeMerkezi(d, veri, "dimetoka"), null, "surlu kasaba kendi başınadır");
  assert.equal(SAVAS.himayeMerkezi(d, veri, "edirne"), null);
  assert.equal(SAVAS.himayeMerkezi(d, veri, "varna"), null, "Silistre sursuz: himaye yok");
  assert.equal(SAVAS.himayeMerkezi(d, veri, "gelibolu"), null);
  const himayeli = SAVAS.garnizonGucu(d, veri, "vize").toplam;
  d.kusatmalar.edirne = { kim: "musa", ilerleme: 0, icerde: null };
  assert.equal(SAVAS.himayeMerkezi(d, veri, "vize"), null);
  const himayesiz = SAVAS.garnizonGucu(d, veri, "vize").toplam;
  // Vize dağlık ve yurt ilidir: himaye de aynı çarpanla büyür.
  assert.ok(himayeli - himayesiz >= d.bolgeler.edirne.kale * SAVAS.HIMAYE.surBasina - 0.5, `${himayeli} / ${himayesiz}`);
  delete d.kusatmalar.edirne;
  d.bolgeler.edirne.sahip = "musa";
  assert.equal(SAVAS.himayeMerkezi(d, veri, "vize"), null);
});

test("kalenin ardı: surlu merkezin sursuz kasabasına karadan sefer açılmaz; ordu içinden geçip kaleye yürür; boğazdan çıkarma kasabaya iner", () => {
  const d = sakin("mehmed");
  const hedefler = (p) => M.seferHedefleri(d, veri, p).map((h) => h.bolge);
  // Mehmed Amasya'da: sahipsiz Bozok, sahipsiz Ankara kalesinin (sur 3) ardındadır; Mehmed doğrudan Ankara'ya yürür (bir konak).
  assert.equal(SAVAS.kaleArdinda(d, veri, "bozok"), "ankara");
  assert.equal(SAVAS.kaleArdinda(d, veri, "ankara"), null);
  assert.deepEqual(hedefler("mehmed"), ["ankara"]);
  const ankara = M.seferHedefleri(d, veri, "mehmed").find((h) => h.bolge === "ankara");
  assert.equal(ankara.konak, 1);
  assert.equal(M.orduEmriPayi(d, veri, "mehmed", "sefer", "ankara"), 1);
  // Sursuz merkezin kasabası açıktır: Sultanönü (sur 1) Söğüt'ü korumaz.
  assert.equal(SAVAS.kaleArdinda(d, veri, "sogut"), null);
  // İsa'nın İznik'i Bursa kalesinin ardındadır; İsa ordusuyla İznik'e girerse kasaba açılır (ordu meydanda aranır).
  d.bolgeler.sogut.sahip = "mehmed";
  d.sehzadeler.mehmed.konum = "sogut";
  assert.equal(SAVAS.kaleArdinda(d, veri, "iznik"), "bursa");
  assert.ok(!hedefler("mehmed").includes("iznik"));
  assert.ok(hedefler("mehmed").includes("bursa"), "İznik'in içinden Bursa'ya yürünür");
  d.sehzadeler.isa.konum = "iznik";
  assert.equal(SAVAS.kaleArdinda(d, veri, "iznik"), null);
  assert.ok(hedefler("mehmed").includes("iznik"));
  d.sehzadeler.isa.konum = "bursa";
  // Kale el değiştirirse ya da kasaba başka eldeyse kapı açılır.
  d.bolgeler.bursa.sahip = "suleyman";
  assert.equal(SAVAS.kaleArdinda(d, veri, "iznik"), null);
  d.bolgeler.bursa.sahip = "isa";
  // Kendi kasabası kapalı sayılmaz (kuşatılırsa yardıma gidilir); komşu devletin elindeki kasaba da açıktır.
  d.bolgeler.iznik.sahip = "germiyan";
  assert.equal(SAVAS.kaleArdinda(d, veri, "iznik"), null);
  d.bolgeler.iznik.sahip = "isa";
  // Boğazdan çıkarma: Kocaeli'den Çorlu'ya inilir; Çorlu Edirne'nin (sur 3) ardında olsa da boğaz kapıyı dinlemez.
  d.bayraklar.timurAnadoluda = false;
  d.ittifak.mehmed.bizans = true;
  d.bolgeler.kocaeli.sahip = "mehmed";
  d.sehzadeler.mehmed.konum = "kocaeli";
  assert.equal(SAVAS.kaleArdinda(d, veri, "corlu"), "edirne");
  assert.ok(M.seferHedefleri(d, veri, "mehmed").some((h) => h.bolge === "corlu" && h.bogaz));
  // Sürgün de kalenin ardına yürüyemez: Eflak'tan Tırnova'ya (Niğbolu'nun, sur 2) sefer açılmaz.
  const e = sakin("musa");
  Object.assign(e.sehzadeler.musa, { saray: "eflak", emanet: false });
  e.aktorler.eflak.sadakat.musa = 80;
  const surgun = M.seferHedefleri(e, veri, "musa").map((h) => h.bolge);
  assert.equal(SAVAS.kaleArdinda(e, veri, "tirnova"), "nigbolu");
  assert.ok(!surgun.includes("tirnova") && surgun.includes("nigbolu") && surgun.includes("dobruca"));
});
