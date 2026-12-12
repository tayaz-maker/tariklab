// FETRET varis: oyuncunun şehzadesi öldürülünce hayattaki oğlu davayı sürdürür (bir kez; rakiplerde olmaz).
import assert from "node:assert/strict";
import test from "node:test";
import { M, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun, mevsimGecir } from "./fetret-test-yardimci.mjs";
import { durumSorunlari } from "../public/games/fetret/motor/kayit.js";
import { haneUyeleri, uyeEkle } from "../public/games/fetret/motor/aile.js";
import { kardesKani, sehzadeAdi, sonucKontrol, varisAdayi, VARIS } from "../public/games/fetret/motor/kardes.js";
import { gunlugeYaz } from "../public/games/fetret/motor/durum.js";
import { ileti } from "../public/games/fetret/motor/ileti.js";

const oyun = (sehzade, tohum = "varis") => hazirOyun({ sehzade, mod: "alternatif", tohum });

test("varis: Süleyman öldürülünce Orhan Bizans'a sığınır, oyun sürer; lalaları bir avuç adamla başlar", () => {
  const d = oyun("suleyman");
  assert.equal(varisAdayi(d, veri, "suleyman"), "orhan");
  const akce = d.sehzadeler.suleyman.akce;
  const r = kardesKani(d, veri, "musa", "suleyman", "suikast");
  assert.equal(r.varis, "orhan");
  const s = d.sehzadeler.suleyman;
  assert.equal(s.hayatta, true);
  assert.equal(s.durum, "surgun");
  assert.equal(s.saray, "bizans");
  assert.equal(s.olum, null);
  assert.equal(s.asker, VARIS.asker);
  assert.equal(s.akce, Math.round(Math.max(0, akce) * VARIS.akce));
  assert.equal(s.kan, 0);
  assert.equal(M.bolgeleri(d, "suleyman").length, 0, "topraklar ölüm kuralıyla dağılır");
  assert.equal(s.varis.uye, "orhan");
  assert.equal(s.varis.ad, veri.aile.orhan.ad);
  assert.equal(s.varis.baba, veri.sehzade.suleyman.ad);
  assert.equal(s.varis.olum.fail, "musa");
  assert.ok(d.aktorler.bizans.sadakat.suleyman >= VARIS.sadakat);
  assert.ok((s.kin.musa ?? 0) >= VARIS.kin);
  // Varis artık hane üyesi değil, hanenin başıdır: rehine verilemez, yeniden varis olamaz.
  assert.equal(haneUyeleri(d, "suleyman").includes("orhan"), false);
  assert.equal(d.aile.orhan.taht, true);
  assert.equal(sonucKontrol(d, veri), null, "oyun bitmez");
  assert.equal(sehzadeAdi(d, veri, "suleyman"), "Orhan Çelebi");
  const satir = d.gunluk.findLast((g) => g.tip === "varis");
  assert.equal(satir.etiket, "alternatif");
  assert.match(satir.metin, /Emir Süleyman öldü ama davası ölmedi: oğlu Orhan Çelebi, .* katına sığındı/);
  assert.deepEqual(durumSorunlari(d, veri), []);
  degismezler(d);
  assert.deepEqual(JSON.parse(JSON.stringify(d)), d, "durum düz JSON kalır");
});

test("varis: sonraki günlük kayıtlarında babanın adı yerine varisin adı yazılır (hâl ekiyle birlikte)", () => {
  const d = oyun("suleyman");
  gunlugeYaz(d, { tip: "deneme", ...ileti("g.kardesKani.suikast", { kim: "Musa Çelebi", kurban: "Emir Süleyman" }) });
  assert.match(d.gunluk.at(-1).metin, /kardeşi Emir Süleyman'ı /);
  kardesKani(d, veri, "musa", "suleyman", "suikast");
  // Ölüm kaydı babanın adıyla kalır.
  assert.match(d.gunluk.findLast((g) => g.tip === "kardes_kani").metin, /Emir Süleyman'ı/);
  gunlugeYaz(d, { tip: "deneme", ...ileti("g.kardesKani.suikast", { kim: "Musa Çelebi", kurban: "Emir Süleyman" }) });
  const son = d.gunluk.at(-1);
  assert.match(son.metin, /kardeşi Orhan Çelebi'yi /);
  assert.equal(son.m.p.kurban, "Orhan Çelebi");
  // Oyun sonu iletisi de koltuğun bugünkü adını taşır.
  d.bayraklar.cokus = true;
  sonucKontrol(d, veri);
  assert.match(d.gunluk.at(-1).metin, /Orhan Çelebi/);
  assert.doesNotMatch(d.gunluk.at(-1).metin, /Süleyman/);
});

test("varis: bir kez olur; varis de öldürülürse oyun ölümle biter", () => {
  const d = oyun("suleyman");
  kardesKani(d, veri, "musa", "suleyman", "suikast");
  assert.equal(varisAdayi(d, veri, "suleyman"), null);
  const r = kardesKani(d, veri, "musa", "suleyman", "suikast");
  assert.equal(r.varis, null);
  assert.equal(d.sehzadeler.suleyman.hayatta, false);
  assert.equal(sonucKontrol(d, veri).durum, "olum");
});

test("varis: oğlu olmayan oyuncu ölünce oyun biter; rakiplerin ve gözlemcinin varisi olmaz", () => {
  const d = oyun("musa");
  assert.equal(varisAdayi(d, veri, "musa"), null);
  kardesKani(d, veri, "mehmed", "musa", "idam");
  assert.equal(sonucKontrol(d, veri).durum, "olum");
  // Rakip Süleyman'ın oğlu Orhan vardır ama koltuk oyuncunun değildir: eski kural (Bizans'a sığınır) sürer.
  const e = oyun("musa");
  assert.equal(varisAdayi(e, veri, "suleyman"), null);
  kardesKani(e, veri, "musa", "suleyman", "suikast");
  assert.equal(e.sehzadeler.suleyman.hayatta, false);
  assert.equal(e.aile.orhan.rehine, "bizans");
  assert.equal(e.aile.orhan.taht, undefined);
  const g = oyun("suleyman");
  g.gozlemci = true;
  assert.equal(varisAdayi(g, veri, "suleyman"), null);
});

test("varis: Mehmed'in oğlu Murad doğduktan sonra varistir; kurgu oğul \"Küçük Şehzade\" adıyla geçer", () => {
  const d = oyun("mehmed");
  assert.equal(varisAdayi(d, veri, "mehmed"), null, "Murad daha doğmadı");
  assert.equal(uyeEkle(d, veri, "mehmed", "murad"), "murad");
  assert.equal(varisAdayi(d, veri, "mehmed"), "murad");
  kardesKani(d, veri, "isa", "mehmed", "idam");
  assert.equal(d.sehzadeler.mehmed.varis.ad, veri.aile.murad.ad);
  assert.equal(d.sehzadeler.mehmed.durum, "surgun");
  const e = oyun("isa");
  e.aile.cocuk_isa_1 = { hane: "isa", hayatta: true, rehine: null, kurgu: true, ad: "Küçük şehzade", bag: "ogul", erkek: true };
  e.aile.cocuk_isa_2 = { hane: "isa", hayatta: true, rehine: null, kurgu: true, ad: "Küçük sultan", bag: "kiz", erkek: false };
  assert.equal(varisAdayi(e, veri, "isa"), "cocuk_isa_1");
  kardesKani(e, veri, "mehmed", "isa", "idam");
  assert.equal(e.sehzadeler.isa.varis.ad, "Küçük Şehzade");
  assert.deepEqual(e.sehzadeler.isa.varis.adM, { k: "ad.varis.kurgu" });
  assert.match(e.gunluk.findLast((x) => x.tip === "varis").metin, /oğlu Küçük Şehzade,/);
  assert.deepEqual(durumSorunlari(e, veri), []);
});

test("varis: rehin oğul tutulduğu sarayda taht adayı olur", () => {
  const d = oyun("suleyman");
  d.aile.orhan.rehine = "eflak";
  assert.equal(varisAdayi(d, veri, "suleyman"), "orhan");
  kardesKani(d, veri, "musa", "suleyman", "suikast");
  assert.equal(d.sehzadeler.suleyman.saray, "eflak");
  assert.equal(d.aile.orhan.rehine, null);
});

test("varis: geçişten sonra oyun mevsimlerce oynanır, değişmezler tutar", () => {
  let d = oyun("suleyman", "varis-uzun");
  kardesKani(d, veri, "musa", "suleyman", "suikast");
  d = mevsimGecir(d, 6);
  degismezler(d);
  assert.deepEqual(durumSorunlari(d, veri), []);
  assert.ok(d.sonuc || d.sehzadeler.suleyman.varis);
});
