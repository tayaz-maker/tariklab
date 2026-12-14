// FETRET ahit dengesi: ittifak tektir, ikinci ahit pahalıdır, rakip çıkarı bitince ahdi bozmayı göze alır.
import assert from "node:assert/strict";
import test from "node:test";
import { M, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun } from "./fetret-test-yardimci.mjs";
import { ahitKur, ahitleriIsle } from "../public/games/fetret/motor/ahit.js";
import { seferEsigi } from "../public/games/fetret/motor/rakip.js";
import { turBasi } from "../public/games/fetret/motor/tur.js";

/** Timur'suz, rehinesiz, kartsız sakin durum (ahit kuralları yalın sınansın). */
const sakin = (sehzade, tohum = "ahit") => {
  const d = M.klon(hazirOyun({ sehzade, mod: "tarihi", tohum }));
  d.ahitler = []; // senaryonun açılış ahdi ayrıca sınanır (aşağıda)
  d.bayraklar.timurAnadoluda = false;
  for (const p of veri.sehzadeSirasi) d.sehzadeler[p].emanet = false;
  d.bekleyen = [];
  return d;
};
const ahitIsleri = (d, kardes) => M.eylemler(d, veri).filter((e) => e.tip === "ahit" && e.kardes === kardes);

test("ittifak tektir: ittifaklıyken ikinci ittifak önerilmez, kabul edilmez; saldırmazlık önerilir ama pahalıdır", () => {
  const d = sakin("isa");
  d.sehzadeler.isa.divan = 4;
  assert.deepEqual(ahitIsleri(d, "musa").map((e) => e.tur).sort(), ["ittifak", "saldirmazlik"]);
  assert.equal(ahitIsleri(d, "musa")[0].divanGucu, veri.karar.ahit.divanGucu, "ilk ahit taban bedelle");
  ahitKur(d, veri, "isa", "mehmed", "ittifak");
  assert.equal(M.ittifakOrtagi(d, "isa"), "mehmed");
  assert.equal(M.ittifakOrtagi(d, "isa", "mehmed"), null);
  // Oyuncu tarafı: Musa'ya yalnız saldırmazlık önerilebilir, o da bir fazla Divan Gücü ister.
  const musa = ahitIsleri(d, "musa");
  assert.deepEqual(musa.map((e) => e.tur), ["saldirmazlik"]);
  assert.equal(musa[0].divanGucu, veri.karar.ahit.divanGucu + M.AHIT_KURALI.ikinciEk);
  assert.equal(M.kararBedeli(veri, "ahit", musa[0]), veri.karar.ahit.divanGucu, "durum verilmezse taban bedel");
  // Karşı taraf: ittifaklı kardeşe üçüncü kardeş ittifak öneremez (Mehmed zaten İsa ile ittifaklı).
  assert.deepEqual(M.ahitDegerlendir(d, veri, "mehmed", "musa", "ittifak"), { kabul: false, neden: "tekIttifak" });
  assert.deepEqual(M.ahitDegerlendir(d, veri, "musa", "isa", "ittifak"), { kabul: false, neden: "tekIttifak" });
  // Bedel gerçekten düşer.
  const once = d.sehzadeler.isa.divan;
  const r = M.oyna(d, veri, musa[0]);
  assert.ok(r.sonuc.tamam, r.sonuc.hata);
  assert.equal(once - r.durum.sehzadeler.isa.divan, (veri.karar.ahit.divanGucu + M.AHIT_KURALI.ikinciEk) * M.DIVAN.bedel);
  // Gücü yetmeyen ikinci teklifi listede görmez.
  const yoksul = M.klon(d);
  yoksul.sehzadeler.isa.divan = 1;
  assert.equal(ahitIsleri(yoksul, "musa").length, 0);
  assert.deepEqual(degismezler(d), []);
});

test("olayla gelen yeni ittifak eskisini dışlar: öteki ittifak saldırmazlığa iner, süresi değişmez", () => {
  const d = sakin("mehmed");
  ahitKur(d, veri, "mehmed", "isa", "ittifak");
  const bitis = M.ahitBul(d, "mehmed", "isa").bitis;
  d.tur += 1;
  ahitKur(d, veri, "mehmed", "musa", "ittifak");
  assert.equal(M.ahitBul(d, "mehmed", "musa").tur, "ittifak");
  assert.equal(M.ahitBul(d, "mehmed", "isa").tur, "saldirmazlik");
  assert.equal(M.ahitBul(d, "mehmed", "isa").bitis, bitis);
  assert.ok(d.gunluk.some((g) => g.tip === "ahit_indi" && g.m?.k === "g.ahit.indi"));
  assert.deepEqual(degismezler(d), []);
  // Değişmez iki ittifakı yakalar.
  const bozuk = M.klon(d);
  M.ahitBul(bozuk, "mehmed", "isa").tur = "ittifak";
  assert.ok(degismezler(bozuk).some((x) => x.includes("ittifak tektir")));
});

test("rakip çıkarı bitince ahdi bozmayı göze alır: ortak tehdit sürerken ya da güçsüzken bozmaz", () => {
  const d = sakin("isa");
  // İsa ile Mehmed ahitli; il: Mehmed'in Ankara'sı İsa'nın sınırında dursun.
  d.bolgeler.ankara.sahip = "isa";
  ahitKur(d, veri, "mehmed", "isa", "saldirmazlik");
  const tahmin = { tip: "meydan" };
  const ayar = {};
  // Süleyman ikisinden de güçlü: ortak tehdit sürüyor, ahit bağlar.
  assert.equal(M.ahitCikariBitti(d, veri, "mehmed", "isa"), false);
  assert.equal(seferEsigi(d, veri, "mehmed", "ankara", tahmin, ayar), 99);
  // Ortak tehdit kalkar, Mehmed belirgin güçlenir; ama ahit daha yeni: en az iki mevsim tutulur.
  for (const [il, b] of Object.entries(d.bolgeler)) if (b.sahip === "suleyman" || b.sahip === "musa") b.sahip = il === "edirne" ? "suleyman" : "mehmed";
  d.sehzadeler.suleyman.asker = 5;
  d.sehzadeler.mehmed.asker = 90;
  assert.ok(M.gucPayi(d, veri, "mehmed") > M.gucPayi(d, veri, "isa") + M.AHIT_KURALI.ustunluk);
  assert.equal(M.ahitCikariBitti(d, veri, "mehmed", "isa"), false, "yeni ahit hemen bozulmaz");
  d.tur += M.AHIT_KURALI.enAzMevsim;
  assert.equal(M.ahitCikariBitti(d, veri, "mehmed", "isa"), true);
  assert.equal(M.ahitCikariBitti(d, veri, "isa", "mehmed"), false, "zayıf taraf için ahit kalkandır");
  const esik = seferEsigi(d, veri, "mehmed", "ankara", tahmin, ayar);
  assert.ok(esik >= M.AHIT_KURALI.esik && esik < 99, `eşik ${esik}`);
  // İttifak daha sıkı bağlar.
  M.ahitBul(d, "mehmed", "isa").tur = "ittifak";
  assert.ok(seferEsigi(d, veri, "mehmed", "ankara", tahmin, ayar) >= M.AHIT_KURALI.ittifakEsik);
  // Oyuncu yerine oynayan bot sözünde durur.
  assert.equal(seferEsigi(d, veri, "mehmed", "ankara", tahmin, { oyuncuBotu: true }), 99);
});

test("bot oyunlarında hiçbir an iki ittifak bir arada durmaz; rakipler ahit bozar ama seyrek", () => {
  let bozulan = 0;
  let kurulan = 0;
  for (let i = 0; i < 12; i++) {
    const d = M.botOyunu(veri, { sehzade: veri.sehzadeSirasi[i % 4], mod: i % 2 ? "alternatif" : "esnek", tohum: `ahit-bot-${i}` });
    kurulan += d.gunluk.filter((g) => g.tip === "ahit").length;
    bozulan += d.gunluk.filter((g) => g.tip === "ahit_bozuldu").length;
    assert.deepEqual(degismezler(d).filter((x) => x.includes("ittifak")), []);
  }
  assert.ok(kurulan > 0, "hiç ahit kurulmadı");
  assert.ok(bozulan <= kurulan, `kurulan ${kurulan}, bozulan ${bozulan}`);
});

test("ahit kuşatmayı kaldırınca elinde yalnız o kuşatma olan hükümdar mevsim başında sürgüne düşer (topraksız hükümdar kalmaz)", () => {
  const d = sakin("isa", "ahit-kusatma");
  // Mehmed bütün illerini yitirmiş, Musa'nın bir ilini kuşatıyor.
  const hedef = M.bolgeleri(d, "mehmed")[0];
  for (const b of M.bolgeleri(d, "mehmed")) d.bolgeler[b].sahip = b === hedef ? "musa" : "suleyman";
  Object.assign(d.sehzadeler.musa, { durum: "hukumdar", konum: hedef, saray: null, tutan: null });
  d.sehzadeler.mehmed.konum = hedef;
  d.kusatmalar[hedef] = { kim: "mehmed", baslangic: d.tur, ilerleme: 0.5, icerde: null };
  assert.equal(M.kusatmasi(d, "mehmed"), hedef);
  ahitKur(d, veri, "mehmed", "musa", "ittifak");
  assert.equal(M.kusatmasi(d, "mehmed"), null, "ahit kuşatmayı kaldırdı");
  turBasi(d, veri);
  assert.equal(d.sehzadeler.mehmed.durum, "surgun");
  assert.deepEqual(degismezler(d, { turSiniri: true }), []);
});

test("açılış ahdi: Tarihî Senaryo Süleyman ile İsa arasında iki yıllık saldırmazlık ahdiyle başlar; Serbest senaryoda ahit yoktur", () => {
  const t = M.yeniOyun(veri, { sehzade: "isa", senaryo: "tarihi", mod: "tarihi", tohum: "acilis" });
  assert.deepEqual(t.ahitler, [{ a: "suleyman", b: "isa", tur: "saldirmazlik", baslangic: 0, bitis: 8 }]);
  assert.deepEqual(M.ahitleri(t, "isa"), [{ kardes: "suleyman", tur: "saldirmazlik", bitis: 8 }]);
  // Kaynağı ve notu veridedir.
  const kayit = veri.senaryo.tarihi.ahitler[0];
  assert.ok(kayit.kaynak.length >= 1 && kayit.not.length > 20);
  for (const k of kayit.kaynak) assert.ok(veri.tarih.kaynaklar[k], `${k}: kaynakçada`);
  // Rakip Süleyman ahit sürerken İsa'ya yürümez (çıkarı bitmedikçe); İsa'nın yerine oynayan bot da sözünde durur.
  const il = M.bolgeleri(t, "isa")[0];
  assert.ok(seferEsigi(t, veri, "suleyman", il, { tip: "garnizon" }, {}) >= 99);
  // Süre dolunca ahit kendiliğinden düşer.
  const sonra = M.klon(t);
  sonra.tur = 8;
  ahitleriIsle(sonra, veri);
  assert.equal(M.ahitleri(sonra, "isa").length, 0);
  assert.ok(sonra.gunluk.some((g) => g.tip === "ahit_bitti"));
  assert.deepEqual(degismezler(t, veri), []);
  // Serbest senaryo ve eski (senaryosuz) Serbest kip dışındaki çağrılar: Serbest senaryoda açılış ahdi yok.
  const a = M.yeniOyun(veri, { sehzade: "isa", senaryo: "alternatif", mod: "alternatif", tohum: "acilis" });
  assert.deepEqual(a.ahitler, []);
});
