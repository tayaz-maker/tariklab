// FETRET: tarih veritabanı, oyun verisi, olay kartları ve harita için otomatik denetimler.
// Son kabul testi 4: "tarih verisinde her kaydın kaynak notu var mı" burada otomatik sınanır.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { KOK, M, ham, veri } from "./fetret-veri.mjs";
import { haritaDenetle } from "./fetret-harita-denetle.mjs";

const { tarih, oyun, kartlar } = ham;
const olay = (id) => tarih.olaylar.find((o) => o.id === id);
const kisi = (id) => tarih.kisiler.find((k) => k.id === id);

test("veri denetimi temiz: tarih, oyun ve kart dosyaları birbiriyle tutarlı", () => {
  assert.deepEqual(M.veriDenetle(ham), []);
});

test("her tarih kaydının kaynağı, kaynak notu ve güven düzeyi var; kaynak anahtarları tanımlı", () => {
  const kayitlar = [...tarih.kisiler, ...tarih.gucler, ...tarih.olaylar];
  assert.ok(kayitlar.length >= 70, `beklenenden az kayıt: ${kayitlar.length}`);
  for (const k of [...kayitlar, ...tarih.tarihiAkis]) {
    const ad = k.id ?? JSON.stringify(k.tarih);
    assert.ok(Array.isArray(k.kaynak) && k.kaynak.length > 0, `${ad}: kaynak yok`);
    for (const anahtar of k.kaynak) assert.ok(tarih.kaynaklar[anahtar], `${ad}: bilinmeyen kaynak ${anahtar}`);
    assert.ok(typeof k.not === "string" && k.not.trim().length >= 5, `${ad}: kaynak notu yok`);
  }
  for (const k of kayitlar) assert.ok(["yuksek", "orta", "dusuk"].includes(k.guven), `${k.id}: güven düzeyi yok`);
  for (const [anahtar, k] of Object.entries(tarih.kaynaklar)) {
    assert.ok(k.kunye && k.tur, `${anahtar}: künye ya da tür yok`);
    // KURGU gerçek bir kaynak değildir; adresi olmaz. Gerisi https adresi taşır.
    if (anahtar === M.KURGU_KAYNAK) assert.equal(k.url, undefined, `${anahtar}: kurgu kaynağının adresi olmaz`);
    // Basılı kitap ve kronik (TTK yayınları dahil) çevrimiçi adres taşımayabilir; adresi varsa https olmalı.
    else if (k.url || !["monografi", "kronik"].includes(k.tur)) assert.match(k.url, /^https:\/\//, `${anahtar}: url https ile başlamalı`);
  }
});

test("çelişen kaynaklar tek versiyona indirilmemiş: her çelişki en az iki kaynaklı versiyon taşır", () => {
  const celiskili = [...tarih.kisiler, ...tarih.gucler, ...tarih.olaylar].filter((k) => k.celiski);
  assert.ok(celiskili.length >= 8, `çelişki kaydı az: ${celiskili.length}`);
  for (const k of celiskili) {
    assert.ok(k.celiski.konu, `${k.id}: çelişki konusu yok`);
    assert.ok(k.celiski.versiyonlar.length >= 2, `${k.id}: tek versiyon`);
    for (const v of k.celiski.versiyonlar) {
      assert.ok(v.iddia && v.kaynak.length, `${k.id}: versiyonda iddia ya da kaynak yok`);
      for (const anahtar of v.kaynak) assert.ok(tarih.kaynaklar[anahtar], `${k.id}: bilinmeyen kaynak ${anahtar}`);
    }
  }
});

test("görevde adı geçen olgular veride doğru ve kaynaklı duruyor", () => {
  assert.equal(olay("ankara_savasi").tarih.yil, 1402);
  assert.equal(olay("ankara_savasi").tarih.ay, 7);
  assert.ok(olay("ankara_savasi").celiski, "Ankara Savaşı'nın günü kaynaklarda çelişiyor; kayıtta görünmeli");
  assert.deepEqual(olay("suleyman_olumu").tarih, { yil: 1411, ay: 2, gun: 17 });
  assert.ok(olay("suleyman_olumu").celiski, "Süleyman'ın nasıl öldürüldüğü çelişkili");
  assert.deepEqual(olay("camurlu").tarih, { yil: 1413, ay: 7, gun: 5 });
  assert.match(olay("camurlu").ozet, /Mehmed/);
  assert.match(olay("camurlu").ozet, /Musa/);
  assert.equal(olay("gelibolu_antlasmasi").tarih.yil, 1403);
  assert.match(olay("gelibolu_antlasmasi").ozet, /Bizans/);
  // İsa'nın akıbeti belirsiz: en az üç versiyon ve düşük güven.
  assert.ok(olay("isa_olumu").celiski.versiyonlar.length >= 3);
  assert.equal(olay("isa_olumu").guven, "dusuk");
  // Şeyh Bedreddin Musa'nın kazaskeri.
  const bedreddin = kisi("seyh_bedreddin");
  assert.match(JSON.stringify(bedreddin), /kazasker/i);
  assert.match(JSON.stringify(bedreddin), /Musa/);
  // Dört şehzade ve babaları kayıtlı.
  for (const id of ["bayezid1", "suleyman", "isa", "mehmed", "musa", "timur"]) assert.ok(kisi(id), `${id} kişi kaydı yok`);
});

test("takvim: Güz 1402'den Yaz 1413'e 44 mevsim; olaylar doğru tura düşüyor", () => {
  assert.equal(M.TUR_SAYISI, 44);
  assert.equal(veri.sabit.turSayisi, 44);
  assert.equal(M.turAdi(0), "Güz 1402");
  assert.equal(M.turAdi(1), "Kış 1403");
  assert.equal(M.turAdi(43), "Yaz 1413");
  assert.equal(M.turBilgisi(43).saltanatYili, 11);
  assert.equal(M.tarihtenTura({ yil: 1402, ay: 7 }), -1, "Ankara oyun başlamadan öncedir");
  assert.equal(M.tarihtenTura({ yil: 1402, ay: 9 }), 0);
  assert.equal(M.tarihtenTura({ yil: 1406, ay: 12 }), 17, "Aralık 1406, Kış 1407'dir");
  assert.equal(M.turAdi(M.tarihtenTura({ yil: 1411, ay: 2 })), "Kış 1411");
  assert.equal(M.tarihtenTura({ yil: 1413, ay: 7 }), 43, "Çamurlu son tura düşer");
  assert.equal(M.tarihtenTura({ yil: 1410 }), null, "ayı bilinmeyen olay tura zorlanmaz");
  for (const o of tarih.olaylar) {
    const t = M.tarihtenTura(o.tarih);
    assert.ok(Number.isInteger(t), `${o.id}: tura çevrilemiyor`);
    if (!o.oyunOncesi) assert.ok(t >= 0 && t < 44, `${o.id}: takvim dışında (${t})`);
  }
});

test("alt sınırlar: 4 şehzade, 4 meşruiyet çubuğu, 3 kip, 20'den çok adlandırılmış karakter ve güç", () => {
  assert.deepEqual([...veri.sehzadeSirasi].sort(), ["isa", "mehmed", "musa", "suleyman"]);
  assert.deepEqual(M.MESRUIYET, ["hanedan", "ulema", "gazi", "halk"]);
  assert.deepEqual(M.MODLAR, ["tarihi", "esnek", "alternatif"]);
  assert.ok(oyun.aktorler.length >= 20, `aktör sayısı ${oyun.aktorler.length}`);
  const turler = new Set(oyun.aktorler.map((a) => a.tur));
  for (const t of ["vezir", "bey", "ucbeyi", "ulema", "tuccar", "disguc"]) assert.ok(turler.has(t), `${t} türünde aktör yok`);
  for (const g of ["bizans", "sirbistan", "eflak", "venedik", "ceneviz", "karaman"]) assert.equal(veri.aktor[g]?.tur, "disguc", `${g} dış güç olarak yok`);
  // Her aktörün profil kartı (çıkar, korku, hırs) ve tarih kaydı var.
  for (const a of oyun.aktorler) {
    for (const alan of ["cikar", "korku", "hirs"]) assert.ok(a.profil?.[alan]?.length >= 5, `${a.id}: profil.${alan} yok`);
    if (!a.soyutlama) assert.ok(veri.kisi[a.tarihRef] || veri.guc[a.tarihRef], `${a.id}: tarih kaydı yok`);
  }
  // Renkler: kırmızı, mavi, yeşil, sarı.
  assert.deepEqual(veri.sehzadeSirasi.map((p) => veri.sehzade[p].renkAdi).sort(), ["kırmızı", "mavi", "sarı", "yeşil"]);
});

test("olay kartları: en az 150, hepsi etiketli, kaynaklı ve kaynak notlu", () => {
  const liste = kartlar.kartlar;
  assert.ok(liste.length >= 150, `kart sayısı ${liste.length}`);
  for (const k of liste) {
    assert.ok(["tarihte_olan", "alternatif"].includes(k.etiket), `${k.id}: etiket yok`);
    assert.ok(k.kaynak.length > 0 && k.kaynak.every((a) => tarih.kaynaklar[a]), `${k.id}: kaynak eksik`);
    assert.ok(k.kaynakNotu.trim().length >= 15, `${k.id}: kaynak notu yok`);
    assert.ok(M.TEMALAR.includes(k.tema), `${k.id}: tema yok`);
    assert.ok(k.secenekler.length >= 2 && k.secenekler.length <= 4, `${k.id}: seçenek sayısı`);
    for (const s of k.secenekler) assert.ok(["tarihte_olan", "alternatif"].includes(s.etiket), `${k.id}/${s.id}: etiket yok`);
    if (k.etiket === "alternatif") {
      assert.ok(k.secenekler.every((s) => s.etiket === "alternatif"), `${k.id}: kurgu kartta 'tarihte_olan' seçenek`);
      assert.match(k.kaynakNotu, /kurgu/i, `${k.id}: kurgu olduğu notta söylenmeli`);
    }
  }
  assert.ok(liste.filter((k) => k.etiket === "tarihte_olan").length >= 60, "belgeli kart sayısı az");
  assert.ok(liste.filter((k) => k.celiski).length >= 15, "çelişki etiketi taşıyan kart az");
  // Her şehzadeye özel kart var; zincir kartlarının hedefi mevcut.
  for (const p of veri.sehzadeSirasi) assert.ok(liste.filter((k) => k.kosul?.sehzade?.includes(p)).length >= 8, `${p} için özel kart az`);
  let zincir = 0;
  for (const k of liste) {
    for (const s of k.secenekler) {
      for (const e of [s.etki, s.zar?.etki, s.zar?.yoksa]) {
        if (!e?.kart) continue;
        zincir++;
        assert.ok(veri.kart[e.kart.id], `${k.id}: zincirdeki kart yok (${e.kart.id})`);
      }
    }
  }
  assert.ok(zincir >= 10, `olay zinciri az: ${zincir}`);
});

test("kart metinleri veri olarak güvenli: talimat, kod ya da bağlantı içermiyor", () => {
  const kuskulu = [/https?:\/\//i, /<\s*script/i, /```/, /\bsystem\b/i, /\bprompt\b/i, /ignore (all|previous)/i, /talimat(lar)?ı? (unut|yok say)/i, /\byapay zek[aâ]\b/i, /\bas an ai\b/i, /[<>{}]/];
  for (const k of kartlar.kartlar) {
    const metinler = [k.baslik, k.metin, ...k.secenekler.flatMap((s) => [s.metin, s.zar?.metin ?? "", s.zar?.yoksaMetin ?? ""])];
    for (const m of metinler) for (const d of kuskulu) assert.doesNotMatch(m, d, `${k.id}: kuşkulu metin (${d})`);
  }
});

test("oyun verisi: 43 il (on sekiz eski ilin bölünmüş hâli), iki yaka, boğazlar, saraylar, hedef ağaçları ve siyasetler", () => {
  assert.equal(oyun.bolgeler.length, 43);
  assert.equal(oyun.bolgeler.filter((b) => b.yaka === "rumeli").length, 24);
  assert.equal(oyun.bolgeler.filter((b) => b.yaka === "anadolu").length, 19);
  // Anadolu aileleri: Bursa ve İznik 10 gelir, 6 insan; Amasya, Çorum ve Canik 6 gelir, 7 insan.
  const toplam = (kok) => oyun.bolgeler.filter((b) => (b.ana ?? b.id) === kok).reduce((t, b) => [t[0] + b.gelir, t[1] + b.insan], [0, 0]);
  assert.deepEqual(toplam("bursa"), [10, 6]);
  assert.deepEqual(toplam("amasya"), [6, 7]);
  assert.deepEqual(toplam("ankara"), [5, 5]);
  // On sekiz kök il: her bölünmüş il bir kök ile bağlıdır; ailenin gelir ve insan toplamı bölünmeden önceki ildir
  // (Edirne ve Trakya 9 gelir, 7 insan), payların toplamı 1'dir.
  assert.equal(oyun.bolgeler.filter((b) => b.ana === undefined).length, 18);
  for (const b of oyun.bolgeler) if (b.ana !== undefined) assert.ok(oyun.bolgeler.some((x) => x.id === b.ana && x.ana === undefined && x.yaka === b.yaka), `${b.id}: ana`);
  const aile = (kok) => oyun.bolgeler.filter((b) => (b.ana ?? b.id) === kok);
  assert.deepEqual([aile("edirne").reduce((t, b) => t + b.gelir, 0), aile("edirne").reduce((t, b) => t + b.insan, 0)], [9, 7]);
  for (const kok of oyun.bolgeler.filter((b) => b.ana === undefined)) {
    const pay = aile(kok.id).reduce((t, b) => t + veri.bolge[b.id].pay, 0);
    assert.ok(Math.abs(pay - 1) < 0.005, `${kok.id}: pay toplamı ${pay}`);
    for (const b of aile(kok.id)) assert.equal(veri.bolge[b.id].konak, aile(kok.id).length > 1 ? 0.5 : 1, `${b.id}: konak`);
  }
  assert.equal(oyun.bogazlar.length, 2);
  // Komşuluk çizgesi bağlı: her yaka kendi içinde tek parça, iki yaka yalnız boğazlarla bağlı.
  for (const yaka of ["rumeli", "anadolu"]) {
    const iller = oyun.bolgeler.filter((b) => b.yaka === yaka).map((b) => b.id);
    const gorulen = new Set([iller[0]]);
    const kuyruk = [iller[0]];
    while (kuyruk.length) {
      for (const k of veri.komsu[kuyruk.shift()]) {
        if (k.bogaz || gorulen.has(k.id)) continue;
        gorulen.add(k.id);
        kuyruk.push(k.id);
      }
    }
    assert.deepEqual([...gorulen].sort(), [...iller].sort(), `${yaka} tek parça değil`);
  }
  for (const [a, b] of oyun.komsuluk) assert.equal(veri.bolge[a].yaka, veri.bolge[b].yaka, `${a}-${b}: kara komşuluğu yaka atlıyor`);
  assert.equal(Object.keys(oyun.saraylar).length, 10);
  for (const p of veri.sehzadeSirasi) assert.equal(oyun.hedefler.filter((h) => h.sehzade === p).length, 12, `${p}: hedef sayısı`);
  assert.ok(oyun.siyasetler.length >= 8);
  assert.equal(oyun.makamlar.length, 4);
  // Başlangıç: Musa topraksız ve sürgün; öbürleri kendi yurdunda.
  assert.equal(veri.sehzade.musa.baslangic.konum, null);
  assert.equal(veri.sehzade.musa.baslangic.saray, "germiyan");
  assert.equal(veri.sehzade.suleyman.baslangic.konum, "edirne");
  assert.equal(veri.sehzade.mehmed.baslangic.konum, "amasya");
  assert.equal(veri.sehzade.isa.baslangic.konum, "bursa");
});

test("harita eksiksiz ve tutarlı: bütün iller çizili, sınırlar oyun komşuluğuyla birebir, boğazlar ve deniz yolları yerinde", () => {
  const harita = JSON.parse(readFileSync(resolve(KOK, "veri", "harita.json"), "utf8"));
  assert.deepEqual(haritaDenetle(harita, oyun), []);
  assert.deepEqual(Object.keys(harita.iller).sort(), oyun.bolgeler.map((b) => b.id).sort());
  for (const id of Object.keys(oyun.saraylar)) assert.equal(harita.ulkeler[id]?.tur, "saray", `${id} saray olarak çizilmemiş`);
  assert.equal(harita.bogazlar.length, 2);
  assert.ok(harita.denizYollari.length >= 2, "Bizans'ın deniz bağları çizilmemiş");
  assert.ok(harita.nehirler.length >= 5 && harita.adalar.length >= 6 && harita.denizler.length >= 4);
  // Her ilin şehir noktası ve adı var.
  for (const [id, il] of Object.entries(harita.iller)) assert.ok(il.sehir?.ad && il.sehir.nokta.length === 2 && il.etiket.length === 2, `${id}: şehir ya da etiket eksik`);
  // Bozuk harita yakalanıyor: bir ili silince ve bir komşuluğu oyundan çıkarınca denetim hata verir.
  const eksik = structuredClone(harita);
  delete eksik.iller.bolu;
  assert.ok(haritaDenetle(eksik, oyun).length > 0);
  const oyun2 = structuredClone(oyun);
  oyun2.komsuluk = oyun2.komsuluk.filter(([a, b]) => !(a === "edirne" && b === "filibe"));
  assert.ok(haritaDenetle(harita, oyun2).some((s) => /beklenmeyen ortak kenar/.test(s)));
});
