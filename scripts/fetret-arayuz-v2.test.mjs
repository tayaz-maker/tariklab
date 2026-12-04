// FETRET arayüz v2 testleri: durum bağdaştırıcısı (arayuz/v2/durum-adaptoru.js) ve kabuğun sınır kuralları.
// Dayanak: docs/fetret/gorsel/ARAYUZ-V2.md.
//
// Bağdaştırıcı bugünkü motorla da motor yığınıyla (fetret/motor-hedef) da çalışmalı. Varsayılan kök bu depodaki
// oyundur; yığın denemesi için FETRET_V2_KOK, içine arayuz/v2 kopyalanmış bir yığın oyun köküne verilir:
//   FETRET_V2_KOK=/yol/public/games/fetret node --test scripts/fetret-arayuz-v2.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const KOK = fileURLToPath(new URL("..", import.meta.url));
const OYUN = process.env.FETRET_V2_KOK || join(KOK, "public/games/fetret");
const V2 = join(OYUN, "arayuz/v2");
const ADAPTOR = "durum-adaptoru.js";

const { yukle } = await import(pathToFileURL(join(V2, ADAPTOR)).href);
const MOTOR = await import(pathToFileURL(join(OYUN, "motor/index.js")).href);
const oku = async (yol) => JSON.parse(readFileSync(join(OYUN, yol), "utf8"));
const kur = (ek = {}) => yukle({ oku, ...ek });
/** Bellekte localStorage yerine geçen depo. */
const bellekDepo = (ilk = {}) => {
  const d = { ...ilk };
  return { getItem: (k) => (k in d ? d[k] : null), setItem: (k, v) => void (d[k] = String(v)), icerik: d };
};

const jsDosyalari = readdirSync(V2).filter((d) => d.endsWith(".js"));
const kaynak = Object.fromEntries(jsDosyalari.map((d) => [d, readFileSync(join(V2, d), "utf8")]));

/** Blok yorumları ve satır yorumlarını atar ("https://" gibi : ve tırnak ardındaki // korunur). */
const yorumsuz = (metin) => metin.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
/** Statik, yan etkili ve dinamik içe alma yolları (çift, tek ya da ters tırnak). */
function iceAlmalar(metin) {
  return [...yorumsuz(metin).matchAll(/\b(?:from|import)\s*\(?\s*(["'`])([^"'`$]+)\1/g)].map((m) => m[2]);
}
/** Yolu düz dizgi olmayan dinamik içe almalar (değişken, new URL(...), ${...}): denetlenemez, sayıları 0 olmalı. */
function okunamayanDinamikler(metin) {
  const kod = yorumsuz(metin);
  return [...kod.matchAll(/\bimport\s*\(/g)].length - [...kod.matchAll(/\bimport\s*\(\s*(["'`])[^"'`$]+\1\s*\)/g)].length;
}
/** Yolu arayuz/v2'ye göre çözer: "./../../motor/x.js" gibi dolambaçlı yollar da gerçek yerine iner. */
const coz = (yol) => new URL(yol, "file:///k/arayuz/v2/").pathname;

// ===================================================================== sınır kuralları (statik)

test("yalnız bağdaştırıcı motoru ve eski arayüz modüllerini içe alır", () => {
  const izinli = new Set(["/k/motor/index.js", "/k/arayuz/parcalar.js", "/k/motor/cekirdek/gun.js", "/k/motor/cekirdek/mevsim-koprusu.js", "/k/motor/cekirdek/saat.js", "/k/arayuz/dil.js"]);
  let sayi = 0;
  for (const [ad, metin] of Object.entries(kaynak)) {
    for (const yol of iceAlmalar(metin)) {
      sayi++;
      const yer = coz(yol);
      if (ad === ADAPTOR) assert.ok(izinli.has(yer) || yer.startsWith("/k/arayuz/v2/"), `${ad}: izinsiz içe alma ${yol}`);
      else assert.ok(yer.startsWith("/k/arayuz/v2/") || yer.startsWith("/k/tasarim/"), `${ad}: kabuk dosyası yalnız arayuz/v2 ve tasarim/ içinden içe alır (${yol})`);
    }
  }
  assert.ok(sayi >= 20, `içe almalar okunamadı (${sayi})`);
  for (const [ad, metin] of Object.entries(kaynak)) assert.equal(okunamayanDinamikler(metin), 0, `${ad}: yolu düz dizgi olmayan dinamik içe alma (denetlenemez)`);
  // Denetçinin kendisi: tek tırnak, yan etkili, yorumlu ve dolambaçlı içe almalar okunur; okunamayanlar sayılır.
  assert.deepEqual(iceAlmalar(`import './a.js';\nimport { b } from '../../motor/b.js';\nconst c = await import(\`./../../motor/c.js\`);\nimport(/* y */ "../../motor/d.js");`), ["./a.js", "../../motor/b.js", "./../../motor/c.js", "../../motor/d.js"]);
  assert.equal(coz("./../../motor/c.js"), "/k/motor/c.js");
  for (const x of ['import(new URL("../../motor/index.js", import.meta.url).href)', "import(yol)", "import(`../../motor/${ad}.js`)"]) assert.equal(okunamayanDinamikler(x), 1, x);
  assert.equal(okunamayanDinamikler('const k = new URL("https://ornek/", import.meta.url); // import(x)\nimport("./a.js");'), 0);
  // Eski arayüzün uygulama, sekme, panel ve pencere dosyaları hiç içe alınmaz.
  for (const [ad, metin] of Object.entries(kaynak)) {
    for (const yol of iceAlmalar(metin)) assert.doesNotMatch(yol, /uygulama\.js|sekmeler\.js|panel-|pencereler\.js|harita\.js|anlati\.js|zaman-carki/, `${ad}: ${yol}`);
  }
});

test("kabuk ham durumu okumaz, yalnız bağdaştırıcının görünüm nesnelerini kullanır", () => {
  for (const [ad, metin] of Object.entries(kaynak)) {
    if (ad === ADAPTOR) continue;
    assert.doesNotMatch(metin, /\bham(Durum|Veri|Saat)\b/, `${ad}: ham durum okunuyor`);
    assert.doesNotMatch(metin, /\.bekleyen\[|\.sehzadeler\[|durum\.oyuncu|veriHazirla|turuBitir|gunuIlerlet/, `${ad}: motor alanı doğrudan okunuyor`);
  }
});

test("bilgi title özniteliğine konmaz (ipucu sistemi tek yol)", () => {
  for (const [ad, metin] of Object.entries(kaynak)) {
    const kod = metin.replace(/^\s*\/\/.*$/gm, "");
    assert.doesNotMatch(kod, /\btitle\s*:|["']title["']/, `${ad}: title kullanılmış`);
  }
  const sayfa = readFileSync(join(V2, "index.html"), "utf8");
  assert.doesNotMatch(sayfa.replace(/<title>[^<]*<\/title>/, ""), /\btitle=/, "index.html: title özniteliği");
});

test("arayüz metinleri metin.js sözlüğünde; kullanılmayan anahtar yok", async () => {
  const { ANAHTARLAR } = await import(pathToFileURL(join(V2, "metin.js")).href);
  const anahtarlar = new Set(ANAHTARLAR);
  const duz = new Set();
  const onekler = new Set();
  for (const [ad, metin] of Object.entries(kaynak)) {
    if (ad === "metin.js") continue;
    for (const m of metin.matchAll(/\bm\(\s*"([^"]+)"/g)) duz.add(m[1]);
    for (const m of metin.matchAll(/\bm\(\s*`([^`$]*)\$\{/g)) onekler.add(m[1]);
  }
  for (const a of duz) assert.ok(anahtarlar.has(a), `metin.js'de yok: ${a}`);
  // Koşullu seçilen anahtarlar (m(kosul ? "a" : "b")): ilk bağımsız değişkendeki anahtar biçimli bütün dizgiler var olmalı.
  const kosullu = new Set();
  for (const [ad, metin] of Object.entries(kaynak)) {
    if (ad === "metin.js") continue;
    for (const x of metin.matchAll(/\bm\(([^,()]*(?:\([^()]*\)[^,()]*)*)/g)) for (const d of x[1].matchAll(/["']([a-z]\w*(?:\.\w+)+)["']/g)) kosullu.add(d[1]);
  }
  assert.ok(kosullu.has("olay.ahitSure.saldirmazlik") && kosullu.has("secim.rakipCekingen"), "koşullu anahtarlar okunamadı");
  for (const a of kosullu) assert.ok(anahtarlar.has(a), `metin.js'de yok: ${a}`);
  // Önekle kurulan anahtarlar (m(`sekme.${id}`)): değerler bildirilmiş bir kaynaktan gelir ve önekin anahtarları o
  // kaynağın değerleriyle birebir aynıdır (fazlası artık, eksiği ekranda ham anahtar). Soneki motor verisinden gelen
  // öneklerde (karar seçeneği kimlikleri, oyun sonu durumu) yalnız en az bir anahtarın varlığı denetlenir.
  const { SEKMELER, DAHA, PANEL_SINIFLARI, HEDEF_DURUMLARI } = await import(pathToFileURL(join(V2, "sekme.js")).href);
  const ONEK_KAYNAKLARI = {
    "sekme.": [...SEKMELER.map((x) => x.id), DAHA],
    "panel.sinif.": [...PANEL_SINIFLARI],
    "panel.hedef.": [...HEDEF_DURUMLARI],
  };
  const MOTOR_ONEKLERI = new Set(["secenek.", "son."]);
  for (const o of onekler) assert.ok(o in ONEK_KAYNAKLARI || MOTOR_ONEKLERI.has(o), `"${o}" öneki için değer kaynağı bildirilmeli`);
  for (const o of MOTOR_ONEKLERI) assert.ok([...anahtarlar].some((a) => a.startsWith(o)), `metin.js'de "${o}" ile başlayan anahtar yok`);
  for (const [o, degerler] of Object.entries(ONEK_KAYNAKLARI)) {
    assert.ok(onekler.has(o), `"${o}" öneki kodda kullanılmıyor`);
    const beklenen = degerler.map((d) => o + d);
    for (const a of beklenen) assert.ok(anahtarlar.has(a), `metin.js'de yok: ${a}`);
    const fazla = [...anahtarlar].filter((a) => a.startsWith(o) && !duz.has(a) && !kosullu.has(a) && !beklenen.includes(a));
    assert.deepEqual(fazla, [], `"${o}" önekinde kaynağı olmayan anahtar`);
  }
  const onekli = (a) => Object.keys(ONEK_KAYNAKLARI).some((o) => a.startsWith(o)) || [...MOTOR_ONEKLERI].some((o) => a.startsWith(o));
  const kullanilmayan = [...anahtarlar].filter((a) => !duz.has(a) && !kosullu.has(a) && !onekli(a));
  assert.deepEqual(kullanilmayan, [], "kullanılmayan anahtarlar");
});

test("kabuğun adını yazdığı her simge simge kümesinde var", () => {
  const kume = readFileSync(join(OYUN, "varlik/ikon/ikonlar.svg"), "utf8");
  const var_ = new Set([...kume.matchAll(/<symbol id="ikon-([^"]+)"/g)].map((m) => m[1]));
  assert.ok(var_.size >= 89);
  const adlar = new Set();
  for (const metin of Object.values(kaynak)) {
    // ikon("ad") ve ikon(kosul ? "a" : "b"): ilk bağımsız değişkenin başındaki ya da ? ve : ardındaki dizgiler
    // (=== "x" karşılaştırmaları simge adı değildir)
    for (const m of metin.matchAll(/\bikon\(([^,)]*)/g)) for (const d of m[1].matchAll(/(?:^\s*|[?:]\s*)"([a-z0-9-]+)"/g)) adlar.add(d[1]);
    // sekme tablosu ve tema → simge eşlemesi
    for (const m of metin.matchAll(/\bsimge:\s*"([a-z0-9-]+)"/g)) adlar.add(m[1]);
    const tema = metin.match(/TEMA_SIMGESI = (\{[^}]*\})/);
    if (tema) for (const d of tema[1].matchAll(/:\s*"([a-z0-9-]+)"/g)) adlar.add(d[1]);
  }
  assert.ok(adlar.size >= 25, `bulunan simge adı az: ${adlar.size}`);
  const eksik = [...adlar].filter((a) => !var_.has(a));
  assert.deepEqual(eksik, [], "simge kümesinde olmayan adlar");
});

test("v2.css yalnız jeton kullanır: ham renk ve ham z-index yok", () => {
  const css = readFileSync(join(V2, "v2.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b/, "ham onaltılık renk");
  assert.doesNotMatch(css, /\b(rgb|rgba|hsl|hsla)\(/, "ham rgb/hsl rengi");
  for (const m of css.matchAll(/z-index:\s*([^;]+);/g)) assert.match(m[1], /var\(--katman-/, `z-index jetonsuz: ${m[1]}`);
});

test("eski oyun v2'ye bağlanmamış; giriş bayraksız ziyareti eski oyuna yollar", async () => {
  const eski = readFileSync(join(OYUN, "index.html"), "utf8");
  assert.doesNotMatch(eski, /arayuz\/v2/, "eski index.html v2'yi yüklememeli (motor yığını birleşene kadar)");
  const sayfa = readFileSync(join(V2, "index.html"), "utf8");
  assert.match(sayfa, /<html lang="tr"/);
  for (const dosya of ["../../tasarim/jetonlar.css", "../../tasarim/temel.css", "./v2.css", "./giris.js"]) assert.ok(sayfa.includes(dosya), `index.html ${dosya} yüklemiyor`);

  const eskiKonum = Object.getOwnPropertyDescriptor(globalThis, "location");
  let hedef = null;
  try {
    Object.defineProperty(globalThis, "location", {
      configurable: true,
      value: { search: "?sehzade=musa&v2=0", hash: "#a", href: "http://x.test/games/fetret/arayuz/v2/index.html?sehzade=musa&v2=0#a", replace: (u) => (hedef = String(u)) },
    });
    await import(`${pathToFileURL(join(V2, "giris.js")).href}?sinama=${Date.now()}`);
  } finally {
    if (eskiKonum) Object.defineProperty(globalThis, "location", eskiKonum);
    else delete globalThis.location;
  }
  assert.equal(hedef, "http://x.test/games/fetret/index.html?sehzade=musa&v2=0#a");
});

// ===================================================================== bağdaştırıcı

test("yükleme ve şehzade seçimi verisi", async () => {
  const A = await kur();
  assert.equal(typeof A.yigin, "boolean");
  assert.deepEqual(A.dil(), { etkin: "tr", sozluk: A.yigin });
  assert.equal(A.oyunVar(), false);

  const s = A.sehzadeler();
  assert.deepEqual(
    s.map((x) => x.id),
    A.hamVeri().sehzadeSirasi,
  );
  assert.equal(s.length, 4);
  for (const x of s) {
    assert.ok(x.ad && typeof x.ad === "string", `${x.id}: ad`);
    assert.match(x.renk, /^#[0-9a-f]{6}$/i, `${x.id}: renk`);
    assert.ok(Array.isArray(x.ozellikler) && x.ozellikler.every((o) => o.id && o.ad), `${x.id}: özellikler`);
    const b = x.baslangic;
    for (const alan of ["ilSayisi", "asker", "akce"]) assert.equal(typeof b[alan], "number", `${x.id}: başlangıç ${alan}`);
    assert.ok(Array.isArray(b.iller));
    assert.equal(b.ilSayisi, b.iller.length);
    assert.equal(typeof b.emanet, "boolean");
  }
  // Musa açılışta topraksız, bir sarayda emanettir (veri öyle der; kabuk bunu "Yolu"nun yanında gösterir).
  const musa = s.find((x) => x.id === "musa");
  assert.equal(musa.baslangic.ilSayisi, 0);
  assert.equal(musa.baslangic.emanet, true);
  assert.ok(musa.baslangic.sarayAd);

  const akis = A.akisSecenekleri();
  assert.ok(akis.liste.length >= 2 && akis.liste.some((m) => m.id === akis.varsayilan));
  assert.ok(akis.liste.every((m) => m.ad));
  const z = A.zorlukSecenekleri();
  assert.equal(z.varsayilan, "sehzade");
  assert.ok(z.liste.every((x) => x.ad && typeof x.oyuncuGelir === "number" && typeof x.rakipGelir === "number"));
  // Çarpanlar yuvarlanmadan gösterilir: 1,15 "×1,2" olmamalı.
  const { carpan } = await import(pathToFileURL(join(V2, "dom.js")).href);
  assert.equal(carpan(1.15), "1,15");
  assert.equal(carpan(0.9), "0,9");
  assert.equal(carpan(1), "1");
});

test("oyun başlamadan yazma çağrıları reddedilir, okuma çağrıları boş döner", async () => {
  const A = await kur();
  assert.equal(A.ustCubuk(), null);
  assert.equal(A.bekleyenKarar(), null);
  assert.equal(A.saatDurumu(), null);
  assert.equal(A.oyunSonu(), null);
  assert.deepEqual(A.eylemler(), []);
  assert.deepEqual(A.sekmeSayaclari(), {});
  assert.deepEqual(A.ilerle(), { tamam: false, hata: "Oyun başlamadı." });
  assert.equal(A.kararVer("x").tamam, false);
  assert.equal(A.mevsimiBitir().tamam, false);
});

test("URL'den doğrudan başlangıç ve yeni oyun", async () => {
  const A = await kur();
  assert.equal(A.urlBaslangici("?v2=1"), null);
  assert.equal(A.urlBaslangici("?sehzade=yok"), null);
  const u = A.urlBaslangici("?v2=1&sehzade=musa&tohum=abc");
  assert.deepEqual(u, { sehzade: "musa", mod: "tarihi", zorluk: "sehzade", tohum: "abc" });

  const olaylar = [];
  const birak = A.abone((e) => olaylar.push(e.sebep));
  const kotu = A.yeniOyun({ sehzade: "yok", tohum: "x" });
  assert.equal(kotu.tamam, false);
  assert.ok(kotu.hata);
  assert.equal(A.oyunVar(), false, "hatalı ayar oyunu başlatmamalı");
  assert.deepEqual(olaylar, []);

  assert.deepEqual(A.yeniOyun(u), { tamam: true });
  assert.equal(A.oyunVar(), true);
  assert.deepEqual(olaylar, ["oyun"]);
  birak();
  A.kararSakla();
  assert.deepEqual(olaylar, ["oyun"], "abonelikten çıkan bildirim almamalı");
});

test("üst çubuk görünümü", async () => {
  const A = await kur();
  A.yeniOyun({ sehzade: "mehmed", tohum: "ust" });
  const u = A.ustCubuk();
  assert.equal(u.sehzade.id, "mehmed");
  assert.ok(u.sehzade.ad);
  assert.equal(typeof u.hazine.akce, "number");
  assert.equal(u.hazine.net, Math.round((u.hazine.gelir - u.hazine.gider) * 10) / 10);
  assert.equal(typeof u.ordu.asker, "number");
  assert.ok(u.divan.ep >= 0 && u.divan.ep <= u.divan.epToplam);
  assert.equal(u.mesruiyet.length, 4);
  for (const x of u.mesruiyet) {
    assert.ok(x.id && x.ad);
    assert.ok(x.deger >= 0 && x.deger <= 100, `${x.id}: ${x.deger}`);
  }
  assert.equal(u.tarih.turNo, 1);
  assert.ok(u.tarih.turSayisi > 40);
  assert.ok(u.tarih.zaman);
  // Motorun bugün vermediği alanlar null: kabuk o öğeyi gizler, uydurmaz.
  assert.equal(u.erzak, null);
  assert.equal(u.prestij, null);
  assert.ok(u.modAd && u.zorlukAd);
  const d = A.hazineDokumu();
  for (const yan of [d.gelir, d.gider]) {
    assert.equal(typeof yan.toplam, "number");
    assert.ok(yan.kalemler.every((k) => k.ad && (typeof k.deger === "number" || typeof k.carpan === "number")));
  }
  const md = A.mesruiyetDokumu("halk");
  if (!A.yigin) assert.equal(md, null, "bugünkü motorda meşruiyet dökümü yok");
  else assert.ok(md, "yığında meşruiyet dökümü var");
});

test("karar görünümü ve yazma deseni: hata durumu değiştirmez", async () => {
  const A = await kur();
  A.yeniOyun({ sehzade: "mehmed", tohum: "karar" });
  const k = A.bekleyenKarar();
  assert.ok(k, "Mehmed açılışta bir karar bekler");
  assert.ok(["kart", "esir", "ahit"].includes(k.tip));
  assert.ok(k.secenekler.length > 0);
  for (const s of k.secenekler) {
    assert.ok(s.id);
    for (const e of s.etkiSatirlari) {
      assert.ok(e.metin);
      assert.ok(["artis", "azalis", "yok"].includes(e.yon), `yön: ${e.yon}`);
    }
  }
  if (k.tip === "kart") {
    assert.ok(k.baslik && k.metin);
    assert.ok(Array.isArray(k.kaynaklar));
    assert.equal(typeof k.kurgu, "boolean");
  }

  const olaylar = [];
  A.abone((e) => olaylar.push(e.sebep));
  const once = A.hamDurum();
  const r1 = A.ilerle();
  assert.equal(r1.tamam, false);
  assert.equal(r1.hata, "Önce bekleyen kararı ver.");
  const r2 = A.kararVer("boyle-bir-secenek-yok");
  assert.equal(r2.tamam, false);
  assert.ok(r2.hata);
  assert.equal(A.hamDurum(), once, "hatalı çağrı durumu değiştirmemeli");
  assert.deepEqual(olaylar, [], "hatalı çağrı bildirim üretmemeli");

  A.kararSakla();
  assert.equal(A.bekleyenKarar().sakli, true);
  assert.equal(A.ustCubuk().kararSakli, true);
  A.kararGoster();
  assert.equal(A.bekleyenKarar().sakli, false);
  assert.deepEqual(olaylar, ["karar", "karar"]);

  const r3 = A.kararVer(k.secenekler[0].id);
  assert.equal(r3.tamam, true);
  assert.ok(Array.isArray(r3.yeniHaberler));
  assert.ok(r3.yeniHaberler.every((g) => typeof g.metin === "string"));
  assert.notEqual(A.hamDurum(), once, "başarılı karar durumu değiştirir");
  assert.equal(olaylar.at(-1), "karar");
});

test("ahit teklifi: seçenek satırları motor sabitlerinden; ret kini artırır; olaya bağlı ahitte tarih etiketi", async () => {
  const A = await kur();
  A.yeniOyun({ sehzade: "mehmed", tohum: "ahit" });
  const d = structuredClone(A.hamDurum());
  d.bekleyen = [{ tip: "ahit", kimden: "isa", tur: "saldirmazlik", secenekler: ["kabul", "ret"] }];
  A.durumYaz(d);
  const k = A.bekleyenKarar();
  assert.equal(k.tip, "ahit");
  assert.equal(k.kimden, "isa");
  assert.deepEqual(k.kosullar, {
    yil: MOTOR.AHIT_SURESI / 4,
    bozma: { hanedan: MOTOR.AHIT_BOZMA.hanedan, ulema: MOTOR.AHIT_BOZMA.ulema },
    retKini: MOTOR.AHIT_RET_KINI,
  });
  assert.ok(k.kosullar.bozma.hanedan < 0 && k.kosullar.retKini > 0);
  assert.deepEqual(
    k.secenekler.map((x) => [x.id, x.etiket]),
    [
      ["kabul", null],
      ["ret", null],
    ],
    "olaysız ahitte tarih etiketi yok",
  );
  const kin0 = A.hamDurum().sehzadeler.isa.kin.mehmed ?? 0;
  assert.equal(A.kararVer("ret").tamam, true);
  assert.equal(A.hamDurum().sehzadeler.isa.kin.mehmed, Math.min(100, kin0 + k.kosullar.retKini), "ret, teklif edenin kinini satırda yazan kadar artırır");

  // Olaya bağlı ahit (motorda yalnız Kırşehir): eski arayüz gibi kabul "tarihte olan", ret "alternatif".
  const olayId = Object.keys(A.hamVeri().olay ?? {}).find((id) => id === "kirsehir_ittifaki");
  assert.ok(olayId, "Kırşehir olayı veride");
  const d2 = structuredClone(A.hamDurum());
  d2.bekleyen = [{ tip: "ahit", kimden: "musa", tur: "ittifak", olay: olayId, secenekler: ["kabul", "ret"] }];
  A.durumYaz(d2);
  const k2 = A.bekleyenKarar();
  assert.equal(k2.olay?.id, olayId);
  assert.deepEqual(
    k2.secenekler.map((x) => [x.id, x.etiket]),
    [
      ["kabul", "tarihte_olan"],
      ["ret", "alternatif"],
    ],
  );
});

/** Her kararda ilk açık seçeneği seçerek ilerler; `adim` ilerleme çağrısı sayısıdır. */
function oyna(A, { adim, sinir = 20000 }) {
  let n = 0;
  const kararlar = [];
  for (let i = 0; i < sinir && n < adim && !A.oyunSonu(); i++) {
    const k = A.bekleyenKarar();
    if (k) {
      kararlar.push(`${k.tip}:${k.id ?? k.esir ?? k.kimden}`);
      const r = A.kararVer(k.secenekler[0].id);
      assert.equal(r.tamam, true, `${k.tip} kararı verilemedi: ${r.hata}`);
      continue;
    }
    const r = A.ilerle();
    assert.equal(r.tamam, true, r.hata);
    n++;
  }
  return kararlar;
}

test("aynı oyun kodu aynı oyunu kurar", async () => {
  const [A, B] = await Promise.all([kur(), kur()]);
  A.yeniOyun({ sehzade: "isa", tohum: "ayni" });
  B.yeniOyun({ sehzade: "isa", tohum: "ayni" });
  const adim = A.yigin ? 120 : 6;
  assert.deepEqual(oyna(A, { adim }), oyna(B, { adim }));
  assert.deepEqual(A.ustCubuk(), B.ustCubuk());
});

test("ilerleme, paneller ve günlük", async () => {
  const A = await kur();
  A.yeniOyun({ sehzade: "suleyman", tohum: "panel" });
  const s0 = A.saatDurumu();
  assert.equal(s0.gunluk, A.yigin);
  assert.equal(s0.ilerlemeBirimi, A.yigin ? "gun" : "mevsim");
  const tur0 = A.ustCubuk().tarih.turNo;
  oyna(A, { adim: A.yigin ? 100 : 2 });
  assert.ok(A.ustCubuk().tarih.turNo > tur0, "mevsim ilerlemeli");
  const g = A.gunluk({ sinir: 10 });
  assert.ok(g.length > 0 && g.length <= 10);
  assert.ok(g.every((x) => typeof x.metin === "string" && "zaman" in x));
  for (const e of A.eylemler()) assert.ok(e.tip && e.ad);
  for (const h of A.hedefler()) {
    assert.ok(h.id && h.ad);
    assert.ok(Array.isArray(h.odulSatirlari));
  }
  const sayac = A.sekmeSayaclari();
  for (const v of Object.values(sayac)) assert.ok(v === null || (Number.isInteger(v) && v > 0));
});

test("saat (yalnız motor yığınında): oynat, hız, kare, açık pencere saati durdurur", async (t) => {
  const A = await kur();
  A.yeniOyun({ sehzade: "mehmed", tohum: "saat" });
  if (!A.yigin) {
    assert.equal(A.oynatDuraklat(), false);
    assert.equal(A.hizAyarla(3), null);
    assert.equal(A.saatKare(1000), null);
    t.diagnostic("bugünkü motor: saat yok, mevsim düğmesi kullanılır");
    return;
  }
  // Bekleyen karar varken saat başlamaz.
  assert.ok(A.bekleyenKarar());
  assert.equal(A.oynatDuraklat(), false);
  assert.equal(A.saatDurumu().engel, "karar_olayi");
  while (A.bekleyenKarar()) A.kararVer(A.bekleyenKarar().secenekler[0].id);
  const enYuksek = A.saatDurumu().enYuksekHiz;
  assert.equal(A.hizAyarla(enYuksek), enYuksek);
  assert.equal(A.hizAyarla(enYuksek + 3), enYuksek, "aralık dışı hız reddedilir, önceki hız kalır");
  assert.equal(A.hizAyarla(1), 1);
  assert.equal(A.oynatDuraklat(), true);
  const gun0 = A.hamDurum().gun;
  // Motor bir karede en çok 1 sn sayar; 1. hızda gün 2 sn sürer. En yüksek hızda bir kare birkaç gün işler.
  A.hizAyarla(enYuksek);
  const r = A.saatKare(1000);
  assert.ok(r && (r.islenenGun > 0 || r.durdu), "kare saati ilerletmeli");
  if (!A.saatDurumu().calisiyor) A.oynatDuraklat();
  if (A.saatDurumu().calisiyor) {
    const p = A.saatKare(5000, { pencereAcik: true });
    assert.deepEqual(p, { islenenGun: 0, durdu: true, neden: "oyuncu" });
    assert.equal(A.saatDurumu().calisiyor, false);
  }
  assert.ok(A.hamDurum().gun >= gun0);
});

test("saat: eski arayüzün saklı \"tur\" biçimi v2'de Oynat'ı öldürmez ve ortak kayıtta korunur", async (t) => {
  const depo = bellekDepo({ "tariklab.fetret.saat": JSON.stringify({ bicim: "tur", hiz: 2 }) });
  const A = await kur({ depo });
  A.yeniOyun({ sehzade: "isa", tohum: "bicim" });
  if (!A.yigin) {
    assert.equal(A.oynatDuraklat(), false);
    t.diagnostic("bugünkü motor: saat yok");
    return;
  }
  while (A.bekleyenKarar()) A.kararVer(A.bekleyenKarar().secenekler[0].id);
  assert.equal(A.hamSaat().bicim, "akan");
  assert.equal(A.saatDurumu().hiz, 2, "saklı hız okunur");
  assert.equal(A.oynatDuraklat(), true, "Oynat saati başlatmalı");
  const kayit = JSON.parse(depo.icerik["tariklab.fetret.saat"]);
  assert.equal(kayit.bicim, "tur", "eski arayüzün biçim seçimi değişmemeli");
  assert.equal(kayit.gun, undefined, "gün ayar kaydına yazılmaz");
});

test("oyun bitince kalan gün ve mevsim sıfırdır", async () => {
  const A = await kur();
  A.yeniOyun({ sehzade: "suleyman", tohum: "kalan" });
  const t0 = A.ustCubuk().tarih;
  assert.equal(t0.bitti, false);
  assert.ok(t0.kalanMevsim > 0);
  const d = structuredClone(A.hamDurum());
  d.sonuc = { durum: "fetret", kazanan: null };
  A.durumYaz(d);
  const t1 = A.ustCubuk().tarih;
  assert.equal(t1.bitti, true);
  assert.equal(t1.kalanMevsim, 0);
  assert.equal(t1.kalanGun, A.yigin ? 0 : null);
});

test("bütün bir oyun sonuna kadar oynanır (bugünkü motor: dört şehzade)", async (t) => {
  const A = await kur();
  if (A.yigin) {
    t.diagnostic("yığında tam oyun motor testlerinin işidir; burada 400 gün oynanır");
    A.yeniOyun({ sehzade: "musa", tohum: "uzun" });
    oyna(A, { adim: 400 });
    assert.ok(A.ustCubuk().tarih.turNo > 1);
    return;
  }
  for (const sehzade of ["mehmed", "musa", "isa", "suleyman"]) {
    A.yeniOyun({ sehzade, tohum: `son-${sehzade}` });
    const kararlar = oyna(A, { adim: 1000 });
    const son = A.oyunSonu();
    assert.ok(son, `${sehzade}: oyun bitmedi`);
    assert.ok(son.durum);
    assert.equal(A.ilerle().hata, "Oyun bitti.");
    assert.ok(kararlar.length > 0);
  }
});
