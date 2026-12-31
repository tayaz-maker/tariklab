// FETRET arayüz v2: ilerleme, karar sonucu ve mevsim özeti (K-155). Ekranda "ne değişti, ne işe yarar, şimdi ne yapmalı"
// diye yazılan her sayı motorun kendi hesabıyla aynı olmalı; önemli değişimler (il, ölüm, varis, hedef) eksiksiz, bir kez
// ve durum farkından çıkmalı.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { M, veri } from "./fetret-veri.mjs";
import { hazirOyun } from "./fetret-test-yardimci.mjs";

const OYUN = join(fileURLToPath(new URL("..", import.meta.url)), "public/games/fetret");
const V2 = join(OYUN, "arayuz/v2");
const { yukle, KALEMLER, DURUS_NEDENLERI } = await import(pathToFileURL(join(V2, "durum-adaptoru.js")).href);
const oku = async (yol) => JSON.parse(readFileSync(join(OYUN, yol), "utf8"));
const bellek = () => {
  const d = {};
  return { getItem: (k) => d[k] ?? null, setItem: (k, v) => void (d[k] = String(v)), removeItem: (k) => void delete d[k], icerik: d };
};
const kur = (depo = null) => yukle({ oku, sorgu: "?dil=tr", depo });
/** Ekranda yazan sayılar: üst çubuk ve il sayısı. */
const ekran = (A) => {
  const u = A.ustCubuk();
  return { il: u.sehzade.ilSayisi, akce: Math.round(u.hazine.akce), asker: Math.round(u.ordu.asker), ...Object.fromEntries(u.mesruiyet.map((x) => [x.id, Math.round(x.deger)])) };
};
const sahipler = (A) => Object.fromEntries(Object.entries(A.hamDurum().bolgeler).map(([id, b]) => [id, b.sahip]));
/** Oyuncu gibi oynar: kararı verir, ilk öneriyi uygular, bir gün ilerler. */
function gunOyna(A) {
  for (let i = 0; A.bekleyenKarar() && i < 12; i++) A.kararVer(A.bekleyenKarar().secenekler[0].id);
  const o = A.oneriler()[0];
  if (o?.eylem) A.oyna(o.eylem.ham);
  else if (o?.il) {
    const e = A.ilEmirleri(o.il)[0];
    if (e) A.oyna(e.ham);
  }
  return A.ilerle().tamam;
}

test("kararın sonucu: yazılan her kalem kararın öncesiyle sonrasının farkıdır", async () => {
  const A = await kur();
  let karar = 0;
  for (const sehzade of veri.sehzadeSirasi) {
    A.yeniOyun({ sehzade, mod: "tarihi", tohum: `sonuc-${sehzade}` });
    for (let g = 0; g < 150 && !A.ustCubuk().sonuc; g++) {
      while (A.bekleyenKarar()) {
        const once = ekran(A);
        const r = A.kararVer(A.bekleyenKarar().secenekler[0].id);
        assert.equal(r.tamam, true);
        const sonra = ekran(A);
        assert.deepEqual(r.kalemler.map((x) => x.id), KALEMLER);
        for (const x of r.kalemler) assert.deepEqual([x.once, x.sonra, x.fark], [once[x.id], sonra[x.id], sonra[x.id] - once[x.id]], x.id);
        karar++;
      }
      if (!A.ilerle().tamam) break;
    }
  }
  assert.ok(karar > 20, `yeterince karar denendi (${karar})`);
});

test("önemli değişimler: el değiştiren iller, ölen kardeşler ve hedefler durum farkıyla birebir; her biri bir kez", async () => {
  const say = { fetih: 0, kayip: 0, olum: 0, hedef: 0 };
  for (const [sehzade, tohum] of [["mehmed", "a1"], ["musa", "b2"], ["suleyman", "c3"]]) {
    const A = await kur();
    A.yeniOyun({ sehzade, mod: "tarihi", tohum });
    let once = sahipler(A);
    let sag = A.kardesSeridi().filter((k) => k.hayatta).map((k) => k.id);
    let hedef = new Set(Object.keys(A.hamDurum().sehzadeler[sehzade].hedefler ?? {}));
    A.abone((e) => {
      const simdi = sahipler(A);
      const alinan = Object.keys(simdi).filter((id) => simdi[id] === sehzade && once[id] !== sehzade);
      const giden = Object.keys(simdi).filter((id) => simdi[id] !== sehzade && once[id] === sehzade);
      const kalan = A.kardesSeridi().filter((k) => k.hayatta).map((k) => k.id);
      const yeniHedef = Object.keys(A.hamDurum().sehzadeler[sehzade].hedefler ?? {}).filter((id) => !hedef.has(id));
      if (e.onemli) {
        assert.deepEqual(e.onemli.fetih.map((x) => x.il).sort(), alinan.sort());
        assert.deepEqual(e.onemli.kayip.map((x) => x.il).sort(), giden.sort());
        assert.deepEqual(e.onemli.olum.map((x) => x.id), sag.filter((id) => !kalan.includes(id)));
        assert.deepEqual(e.onemli.hedef.map((x) => x.id).sort(), yeniHedef.sort());
        for (const tur of Object.keys(say)) say[tur] += e.onemli[tur].length;
      } else assert.ok(!alinan.length && !giden.length && kalan.length === sag.length, `${e.sebep}: önemli değişim bildirilmedi`);
      once = simdi;
      sag = kalan;
      hedef = new Set([...hedef, ...yeniHedef]);
    });
    for (let g = 0; g < 1100 && !A.ustCubuk().sonuc; g++) if (!gunOyna(A)) break;
  }
  assert.ok(say.fetih > 5 && say.kayip > 0 && say.hedef > 3 && say.olum > 0, JSON.stringify(say));
});

test("destek kartı: savaş gücü, vergi ve sadakat katkısı motorun kendi hesabıdır", async () => {
  for (const [gazi, halk, hanedan, ulema, bezginlik] of [[50, 50, 50, 50, 0], [80, 30, 70, 64, 6], [12, 88, 20, 33, 11], [100, 0, 100, 100, 0]]) {
    const A = await kur();
    const d = M.klon(hazirOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "destek" }));
    d.bekleyen = [];
    Object.assign(d.sehzadeler.mehmed.mesruiyet, { gazi, halk, hanedan, ulema });
    d.sehzadeler.mehmed.bezginlik = bezginlik;
    A.durumYaz(d);
    // Savaş gücü: gaziler 50 iken ve bugün, motorun muharebe gücü (beyler ve surlar dışında, yalnız ordunun kendisi).
    const notr = M.klon(d);
    notr.sehzadeler.mehmed.mesruiyet.gazi = 50;
    const carpan = (x) => 0.8 + x.mesruiyet.gazi / 250 + x.mesruiyet.halk / 500 - x.bezginlik * 0.01;
    const beklenen = Math.round((carpan(d.sehzadeler.mehmed) / carpan(notr.sehzadeler.mehmed) - 1) * 100);
    assert.equal(A.destek("gazi").etki, beklenen);
    const motorCarpani = (x) => M.muharebeGucu(x, veri, "mehmed", "amasya", "saldiran").kalemler.find((k) => k.m?.k === "d.savas.moralGaziHalkBezginlik")?.carpan ?? 1;
    assert.ok(Math.abs(motorCarpani(d) - carpan(d.sehzadeler.mehmed)) < 0.0051, "çarpan motorunkiyle aynı");
    // Vergi: motorun gelir dökümündeki halk çarpanı.
    assert.equal(A.destek("halk").etki, Math.round((M.gelirDokumu(d, veri, "mehmed").kalemler.find((k) => k.m?.k === "d.ekonomi.halkinHosnutlugu")?.carpan ?? 1) * 100));
    // Sadakat: destek 50'ye çekilince adamların sadakat hedefi ortalama o kadar değişir.
    for (const id of ["hanedan", "ulema"]) {
      const x = M.klon(d);
      x.sehzadeler.mehmed.mesruiyet[id] = 50;
      const adamlar = veri.aktorSirasi.filter((a) => veri.aktor[a].tur !== "disguc" && d.aktorler[a].hayatta && d.aktorler[a].taraf === "mehmed");
      const pay = (dd) => adamlar.map((a) => M.sadakatDokumu(dd, veri, a, "mehmed").kalemler.find((k) => k.m?.p?.alan?.k === `ad.mesruiyet.${id}`)?.deger ?? 0);
      assert.ok(pay(x).every((n) => n === 0));
      const ort = pay(d).reduce((t, n) => t + n, 0) / adamlar.length;
      assert.ok(Math.abs(A.destek(id).etki - ort) < 0.051, `${id}: ${A.destek(id).etki} / ${ort}`);
    }
    assert.equal(A.destek("ulema").fetva, M.fetvaEsigi(d, veri, "mehmed"));
    for (const id of KALEMLER.slice(3)) assert.equal(A.destek(id).tavir, M.hizipTavri(d.sehzadeler.mehmed.mesruiyet[id]));
  }
});

test("Taht yolu: tahtın istediği il ana hedeften, baştaki il senaryonun kendi başlangıcından", async () => {
  const A = await kur();
  for (const senaryo of ["tarihi", "alternatif"]) {
    for (const p of veri.sehzadeSirasi) {
      assert.equal(A.yeniOyun({ senaryo, seviye: "orta", sehzade: p, tohum: "yol" }).tamam, true);
      const y = A.yol();
      assert.equal(y.gereken, veri.sehzade[p].anaHedef.kosul.sahipSayisi.enAz);
      assert.deepEqual([y.il, y.bas, y.fark], [y.bas, y.bas, 0], `${senaryo} ${p}: oyunun ilk günü fark sıfırdır`);
      assert.deepEqual(A.baslangicIlleri().sort(), Object.entries(sahipler(A)).filter(([, s]) => s === p).map(([id]) => id).sort());
      assert.ok(A.bastanBeri().every((x) => x.fark === 0), `${senaryo} ${p}: hiçbir kalem değişmedi`);
    }
  }
});

test("mevsim özeti: mevsimin başıyla sonunu karşılaştırır; sayfa ortada kapanıp açılsa da aynı kalır", async () => {
  const depo = bellek();
  let A = await kur(depo);
  A.yeniOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "ozet" });
  let basi = ekran(A);
  const ozetler = [];
  const dinle = () => A.abone((e) => e.mevsimOzeti && ozetler.push([e.mevsimOzeti, ekran(A)]));
  dinle();
  let gun = 0;
  while (ozetler.length < 4 && gun++ < 500) {
    const n = ozetler.length;
    gunOyna(A);
    if (ozetler.length > n) {
      const [o, sonu] = ozetler.at(-1);
      for (const x of o.kalemler) assert.deepEqual([x.once, x.sonra], [basi[x.id], sonu[x.id]], `${o.bitenAd}: ${x.id}`);
      assert.notEqual(o.bitenAd, o.yeniAd);
      assert.equal(o.kardesler.length, 3);
      assert.ok(o.haberler.length <= 4);
      basi = sonu;
    }
    // İkinci mevsimin ortasında sayfa kapanır: otomatik kayıt açılır, mevsimin başı unutulmaz.
    if (ozetler.length === 1 && gun === 130) {
      A.otomatikKaydetSimdi();
      A = await kur(depo);
      assert.equal(A.otomatikYukle().tamam, true);
      dinle();
    }
  }
  assert.equal(ozetler.length, 4);
});

test("mevsim özeti kapatılınca saat mevsim sonunda durmaz; tercih saat ayarıyla saklanır", async () => {
  const depo = bellek();
  const A = await kur(depo);
  A.yeniOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "ayar" });
  assert.equal(A.mevsimOzetiAcik(), true);
  A.mevsimOzetiAyarla(false);
  assert.equal(A.hamSaat().durmalar.mevsim_ozeti, false);
  const B = await kur(depo);
  B.yeniOyun({ sehzade: "isa", mod: "tarihi", tohum: "ayar" });
  assert.equal(B.mevsimOzetiAcik(), false);
});

test("saat kendiliğinden durunca nedeni söylenir: düşman sınırda, kuşatma bitti, hazine boş", async () => {
  const gorulen = new Set();
  for (const [sehzade, tohum] of [["mehmed", "a1"], ["isa", "d4"], ["suleyman", "c3"]]) {
    const A = await kur();
    A.yeniOyun({ sehzade, mod: "tarihi", tohum });
    for (let g = 0; g < 500 && !A.ustCubuk().sonuc; g++) {
      if (!gunOyna(A)) break;
      const n = A.durusNedeni();
      if (n) {
        assert.ok(DURUS_NEDENLERI.includes(n));
        assert.equal(A.bekleyenKarar(), null, "karar beklerken neden kararın kendisidir");
        gorulen.add(n);
      }
      if (A.saatDurumu().calisiyor) assert.equal(n, null, "akan saatte duruş nedeni yok");
    }
  }
  for (const n of ["dusman_sinirda", "kusatma_sonucu", "mevsim_ozeti"]) assert.ok(gorulen.has(n), n);
});

test("geçişler: sahne kısa ve atlanır, az harekette oynamaz; saat sahnede durur, şerit bitmeden kendiliğinden akmaz", async () => {
  const gecis = readFileSync(join(V2, "gecis.js"), "utf8");
  const kabuk = readFileSync(join(V2, "kabuk.js"), "utf8");
  const { SAHNE_SURESI, SERIT_SURESI } = await import(pathToFileURL(join(V2, "gecis.js")).href);
  for (const [tur, ms] of Object.entries({ ...SAHNE_SURESI, serit: SERIT_SURESI })) assert.ok(ms >= 2000 && ms <= 3500, `${tur}: ${ms} ms`);
  assert.match(gecis, /if \(azHareket\(\)\) return Promise\.resolve\(\);/);
  assert.match(gecis, /kok\.addEventListener\("click", \(\) => bitir\?\.\(\)\);/);
  assert.match(gecis, /document\.addEventListener\("keydown", tusa, true\);/);
  assert.doesNotMatch(gecis, /Audio|vibrate|\.play\(/, "ses ve titreşim yok");
  assert.match(kabuk, /const pencereAcik = oyun\.olay\.acikMi\(\) \|\| oyun\.pencere\.acikMi\(\) \|\| oyun\.gecis\.sahnedeMi\(\);/);
  // Canlandırma yalnız dönüşüm ve saydamlık (telefonda kare kaçırmaz).
  const css = readFileSync(join(V2, "pencere.css"), "utf8") + readFileSync(join(V2, "oyun.css"), "utf8");
  for (const [, ad, govde] of css.matchAll(/@keyframes (v2-(?:mujde|belir|satir|muhur|ray|gecis|sahne|gir|kilic|parilti|maglup|damga|sol)[\w-]*) \{([\s\S]*?)\n\}/g)) {
    const ozellikler = [...govde.matchAll(/^\s+([a-z-]+):/gm)].map((x) => x[1]);
    assert.ok(ozellikler.length && ozellikler.every((o) => o === "transform" || o === "opacity"), `${ad}: ${ozellikler}`);
  }
});

test("taht yolu penceresi: ana hedefin adı ve açıklaması İngilizce ve Lehçede de yazılı", async () => {
  const { icerikCevirisiUygula } = await import(pathToFileURL(join(V2, "durum-adaptoru.js")).href);
  for (const dil of ["en", "pl"]) {
    const ham = await oku("veri/oyun_verisi.json");
    const turkce = Object.fromEntries(ham.sehzadeler.map((z) => [z.id, { ...z.anaHedef }]));
    icerikCevirisiUygula(ham, (await oku(`veri/ceviri/${dil}.json`)).oyun);
    for (const z of ham.sehzadeler)
      for (const alan of ["ad", "aciklama"]) {
        assert.notEqual(z.anaHedef[alan], turkce[z.id][alan], `${dil}: ${z.id} anaHedef.${alan} çevrilmemiş`);
        for (const n of turkce[z.id].aciklama.match(/\d+/g) ?? []) assert.ok(z.anaHedef.aciklama.includes(n), `${dil}: ${z.id} sayısı ${n} çeviride yok`);
      }
  }
});
