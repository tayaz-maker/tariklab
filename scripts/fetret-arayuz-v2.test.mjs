// FETRET arayüz v2 testleri: durum bağdaştırıcısı (arayuz/v2/durum-adaptoru.js) ve kabuğun sınır kuralları.
// Dayanak: docs/fetret/gorsel/ARAYUZ-V2.md.
//
// Bağdaştırıcı bugünkü motorla da motor yığınıyla (fetret/motor-hedef) da çalışmalı. Varsayılan kök bu depodaki
// oyundur; yığın denemesi için FETRET_V2_KOK, içine arayuz/v2 kopyalanmış bir yığın oyun köküne verilir:
//   FETRET_V2_KOK=/yol/public/games/fetret node --test scripts/fetret-arayuz-v2.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Kaynaklar düzenli ifadeyle değil, ESLint'in ayrıştırıcısıyla (espree) okunur: yorum, dizgi ve ters tırnak biçimleri
// yanıltamaz. espree, package.json'daki eslint'in kendi bağımlılığıdır; onun yanından çözülür.
const espree = createRequire(createRequire(import.meta.url).resolve("eslint/package.json"))("espree");

const KOK = fileURLToPath(new URL("..", import.meta.url));
const OYUN = process.env.FETRET_V2_KOK || join(KOK, "public/games/fetret");
const V2 = join(OYUN, "arayuz/v2");
const ADAPTOR = "durum-adaptoru.js";

const { yukle } = await import(pathToFileURL(join(V2, ADAPTOR)).href);
const MOTOR = await import(pathToFileURL(join(OYUN, "motor/index.js")).href);
const oku = async (yol) => JSON.parse(readFileSync(join(OYUN, yol), "utf8"));
const kur = (ek = {}) => yukle({ oku, ...ek });
/** Çevrilmiş son görselleri (varlik/gorsel-kaynak.json). */
const cevrilmisSon = new Set(Object.keys(JSON.parse(readFileSync(join(OYUN, "varlik/gorsel-kaynak.json"), "utf8")).dosyalar ?? {}).filter((d) => d.startsWith("son/") && !d.includes("~")).map((d) => d.slice(4, -5)));
/** Bellekte localStorage yerine geçen depo. */
const bellekDepo = (ilk = {}) => {
  const d = { ...ilk };
  return { getItem: (k) => (k in d ? d[k] : null), setItem: (k, v) => void (d[k] = String(v)), removeItem: (k) => void delete d[k], icerik: d };
};

const jsDosyalari = readdirSync(V2).filter((d) => d.endsWith(".js"));
const kaynak = Object.fromEntries(jsDosyalari.map((d) => [d, readFileSync(join(V2, d), "utf8")]));

/** Modül olarak ayrıştırır. */
const agac = (metin) => espree.parse(metin, { ecmaVersion: "latest", sourceType: "module", range: true });
/** Ağaçtaki bütün düğümler (derinlemesine). */
function* dugumler(n) {
  if (!n || typeof n.type !== "string") return;
  yield n;
  for (const v of Object.values(n)) {
    if (Array.isArray(v)) {
      for (const x of v) if (x && typeof x.type === "string") yield* dugumler(x);
    } else if (v && typeof v.type === "string") yield* dugumler(v);
  }
}
/** Düz dizgi değeri: "a", 'a' ya da `a` (${...} içermeyen); değilse null. */
const dizgi = (n) => (n?.type === "Literal" && typeof n.value === "string" ? n.value : n?.type === "TemplateLiteral" && !n.expressions.length ? n.quasis[0].value.cooked : null);
/** Koşullu ve mantıksal ifadelerin yaprakları: m(k ? "a" : "b"), ikon(x ?? "y"). */
const yapraklar = (n) => (n?.type === "ConditionalExpression" ? [...yapraklar(n.consequent), ...yapraklar(n.alternate)] : n?.type === "LogicalExpression" ? [...yapraklar(n.left), ...yapraklar(n.right)] : [n]);
/** Adı verilen işleve yapılan çağrılar: [{ dugum, kaynak }]. */
const cagrilar = (metin, ad) => [...dugumler(agac(metin))].filter((n) => n.type === "CallExpression" && n.callee.type === "Identifier" && n.callee.name === ad);
/** Statik, yeniden dışa veren ve dinamik içe alma yolları; yolu düz dizgi olmayan dinamik içe almalar ayrıca sayılır. */
function iceAlmaOku(metin) {
  const yollar = [];
  let okunamayan = 0;
  for (const n of dugumler(agac(metin))) {
    if ((n.type === "ImportDeclaration" || n.type === "ExportAllDeclaration" || n.type === "ExportNamedDeclaration") && n.source) yollar.push(n.source.value);
    else if (n.type === "ImportExpression") {
      const d = dizgi(n.source);
      if (d === null) okunamayan++;
      else yollar.push(d);
    }
  }
  return { yollar, okunamayan };
}
const iceAlmalar = (metin) => iceAlmaOku(metin).yollar;
/** Yolu düz dizgi olmayan dinamik içe almalar (değişken, new URL(...), ${...}): denetlenemez, sayıları 0 olmalı. */
const okunamayanDinamikler = (metin) => iceAlmaOku(metin).okunamayan;
/** Yolu arayuz/v2'ye göre çözer: "./../../motor/x.js" gibi dolambaçlı yollar da gerçek yerine iner. */
const coz = (yol) => new URL(yol, "file:///k/arayuz/v2/").pathname;

// ===================================================================== sınır kuralları (statik)

test("yalnız bağdaştırıcı motoru ve eski arayüz modüllerini içe alır", () => {
  // Harita modülleri (tuval varsayılan, ?harita=v3 SVG, ?harita=v2 eski) yalnız bağdaştırıcıdan yüklenir: motorun yapılarını okurlar.
  const izinli = new Set(["/k/arayuz/anlati.js", "/k/motor/index.js", "/k/arayuz/parcalar.js", "/k/motor/cekirdek/gun.js", "/k/motor/cekirdek/mevsim-koprusu.js", "/k/motor/cekirdek/saat.js", "/k/arayuz/gun-zinciri.js", "/k/arayuz/dil.js", "/k/arayuz/harita-tuval.js", "/k/arayuz/harita-v3.js", "/k/arayuz/harita-v2.js"]);
  let sayi = 0;
  for (const [ad, metin] of Object.entries(kaynak)) {
    for (const yol of iceAlmalar(metin)) {
      sayi++;
      const yer = coz(yol);
      if (ad === ADAPTOR) assert.ok(izinli.has(yer) || yer.startsWith("/k/arayuz/v2/"), `${ad}: izinsiz içe alma ${yol}`);
      // Metin köprüsü oyunun tek sözlük katmanına (arayuz/dil.js) bağlanır; başka dosya bağlanmaz.
      else if (ad === "metin.js") assert.ok(yer === "/k/arayuz/dil.js" || yer.startsWith("/k/arayuz/v2/"), `${ad}: yalnız arayuz/dil.js (${yol})`);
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
  // Satır yorumundaki "/*" sonraki içe almayı gizleyemez; yeniden dışa vermeler de içe almadır.
  assert.deepEqual(iceAlmalar('// a/*.js\nimport "../../motor/e.js";\n/* */'), ["../../motor/e.js"]);
  assert.deepEqual(iceAlmalar('export { f } from "../../motor/f.js";\nexport * from "./g.js";\nconst s = "import \'../../motor/h.js\'";'), ["../../motor/f.js", "./g.js"]);
  // Eski arayüzün uygulama, sekme, panel ve pencere dosyaları hiç içe alınmaz.
  for (const [ad, metin] of Object.entries(kaynak)) {
    // Anlatıcı hizmeti (anlati.js: anlatiKur) arayüz değildir; yalnız bağdaştırıcı, vakayiname istenince tembel yükler.
    for (const yol of iceAlmalar(metin)) assert.doesNotMatch(yol, ad === ADAPTOR ? /uygulama\.js|sekmeler\.js|panel-|pencereler\.js|harita\.js|zaman-carki/ : /uygulama\.js|sekmeler\.js|panel-|pencereler\.js|harita\.js|anlati\.js|zaman-carki/, `${ad}: ${yol}`);
  }
});

test("kabuk ham durumu okumaz, yalnız bağdaştırıcının görünüm nesnelerini kullanır", () => {
  for (const [ad, metin] of Object.entries(kaynak)) {
    if (ad === ADAPTOR) continue;
    assert.doesNotMatch(metin, /\bham(Durum|Veri|Saat)\b/, `${ad}: ham durum okunuyor`);
    assert.doesNotMatch(metin, /\.bekleyen\[|\.sehzadeler\[|durum\.oyuncu|veriHazirla|turuBitir|gunuIlerlet/, `${ad}: motor alanı doğrudan okunuyor`);
  }
});

/** title'a yazan her biçim: { title }, { "title": x }, el.title, el["title"], setAttribute("title", …). */
function titleKullanimi(metin) {
  const ad = (k) => (k?.type === "Identifier" ? k.name : dizgi(k));
  return [...dugumler(agac(metin))].filter(
    (n) => (n.type === "Property" && !n.computed && ad(n.key) === "title") || (n.type === "MemberExpression" && (n.computed ? dizgi(n.property) : n.property.name) === "title") || dizgi(n) === "title",
  ).length;
}

test("bilgi title özniteliğine konmaz (ipucu sistemi tek yol)", () => {
  for (const [ad, metin] of Object.entries(kaynak)) assert.equal(titleKullanimi(metin), 0, `${ad}: title kullanılmış`);
  for (const x of ["h('p', { title: 'x' })", "const title = 1; h('p', { title })", "el.title = 'x'", "el['title'] = 'x'", "el.setAttribute(`title`, 'x')"]) assert.ok(titleKullanimi(x) > 0, `denetçi kaçırdı: ${x}`);
  assert.equal(titleKullanimi("const baslik = 'x'; // title\n/* el.title */"), 0);
  const sayfa = readFileSync(join(V2, "index.html"), "utf8");
  assert.doesNotMatch(sayfa.replace(/<title>[^<]*<\/title>/, ""), /\btitle=/, "index.html: title özniteliği");
});

test("arayüz metinleri oyunun sözlüğünde (dil/tr.json, v2. önekli); kullanılmayan anahtar yok", async () => {
  const { ONEK } = await import(pathToFileURL(join(V2, "metin.js")).href);
  const sozluk = JSON.parse(readFileSync(join(OYUN, "dil/tr.json"), "utf8"));
  // Bağdaştırıcının ceviri() ile okuduğu sabit adları ve iş kalıpları (v2.ad.*, v2.is.*, v2.tertip.*) ayrı testte.
  const anahtarlar = new Set(Object.keys(sozluk).filter((a) => a.startsWith(ONEK)).map((a) => a.slice(ONEK.length)));
  // m(...) çağrısının ilk bağımsız değişkeni: düz anahtar ("a", 'a', `a`), koşullu düz anahtarlar (k ? "a" : "b") ya da
  // tek değişkenli önek (`sekme.${id}`). Başka biçim (değişken, iki parçalı şablon) denetlenemez: test düşer.
  const okuAnahtarlar = (metin) => {
    const duz = new Set();
    const onekler = new Set();
    const okunamayan = [];
    for (const n of cagrilar(metin, "m")) {
      for (const y of yapraklar(n.arguments[0])) {
        const d = dizgi(y);
        if (d !== null) duz.add(d);
        else if (y?.type === "TemplateLiteral" && y.expressions.length === 1 && y.quasis[1].value.cooked === "" && /^[a-z][\w.]*\.$/i.test(y.quasis[0].value.cooked)) onekler.add(y.quasis[0].value.cooked);
        else okunamayan.push(y ? metin.slice(...y.range) : "(boş)");
      }
    }
    return { duz, onekler, okunamayan };
  };
  // Denetçinin kendisi: tırnağın türü ve yorum yanıltmaz.
  const oz = okuAnahtarlar("m(`a.b`); m('c.d'); m(k ? \"e.f\" : `g.h`); m(`p.${x}`); // m(\"y.z\")\nm(anahtar);");
  assert.deepEqual([[...oz.duz], [...oz.onekler], oz.okunamayan], [["a.b", "c.d", "e.f", "g.h"], ["p."], ["anahtar"]]);

  const duz = new Set();
  const onekler = new Set();
  for (const [ad, metin] of Object.entries(kaynak)) {
    const o = okuAnahtarlar(metin);
    assert.deepEqual(o.okunamayan, [], `${ad}: anahtarı okunamayan m() çağrısı`);
    for (const a of o.duz) duz.add(a);
    for (const a of o.onekler) onekler.add(a);
  }
  assert.ok(duz.has("olay.ahitSure.saldirmazlik") && duz.has("kisi.yakinlik"), "koşullu anahtarlar okunamadı");
  for (const a of duz) assert.ok(anahtarlar.has(a), `sözlükte yok: ${a}`);
  // Önekle kurulan anahtarlar (m(`sekme.${id}`)): değerler bildirilmiş bir kaynaktan gelir ve önekin anahtarları o
  // kaynağın değerleriyle birebir aynıdır (fazlası artık, eksiği ekranda ham anahtar). Motordan gelen değerlerin
  // listeleri bağdaştırıcıdadır; motor kaynağıyla ayrı testte karşılaştırılır.
  const { SEKMELER, BOLUMLER, GUNLUK_SUZGECLERI, PANEL_SINIFLARI, HEDEF_DURUMLARI } = await import(pathToFileURL(join(V2, "sekme.js")).href);
  const { IL_ENGELLERI, METINSIZ_SECENEKLER, SONUC_DURUMLARI, SAVAS_TIPLERI, SAVAS_ARAZILERI, SON_OZETLERI, SON_SAYILARI, SON_KARDES_HALLERI, SON_FARKLARI } = await import(pathToFileURL(join(V2, ADAPTOR)).href);
  const { SAVAS_ROLLERI } = await import(pathToFileURL(join(V2, "savas-raporu.js")).href);
  const { ARAZI_TURLERI, KISI_TURLERI, HUKUM_TONU, SADE_ISLER, IMAR_ESERLERI } = await import(pathToFileURL(join(V2, "paneller.js")).href);
  const { KALEMLER, DURUS_NEDENLERI } = await import(pathToFileURL(join(V2, ADAPTOR)).href);
  const { DESTEKLER } = await import(pathToFileURL(join(V2, "olay.js")).href);
  const { KISA_ONERILER } = await import(pathToFileURL(join(V2, "oneri.js")).href);
  const { REHBER_ADIMLARI } = await import(pathToFileURL(join(V2, "rehber.js")).href);
  const { NASIL, NASIL_AYRINTI, NASIL_SOZLUK } = await import(pathToFileURL(join(V2, "pencere.js")).href);
  const { SECILEBILIR_DILLER } = await import(pathToFileURL(join(V2, "dil-secici.js")).href);
  const { GORUNUM } = await import(pathToFileURL(join(V2, "harita-bolmesi.js")).href);
  const { MEVSIMLER } = await import(pathToFileURL(join(OYUN, "motor/cekirdek/gun.js")).href);
  const senaryoJson = JSON.parse(readFileSync(join(V2, "senaryo.json"), "utf8"));
  const oyunVerisi = JSON.parse(readFileSync(join(OYUN, "veri/oyun_verisi.json"), "utf8"));
  const kararlar = oyunVerisi.kararlar.map((k) => k.id);
  const senaryolar = Object.keys(senaryoJson.senaryolar);
  // harita-tuval.js tepede veri getirdiği için içe alınamaz; kip listesi kaynağından okunur.
  const haritaKaynak = readFileSync(new URL("../public/games/fetret/arayuz/harita-tuval.js", import.meta.url), "utf8");
  const kipBlogu = haritaKaynak.slice(haritaKaynak.indexOf("export const HARITA_MODLARI"), haritaKaynak.indexOf("];", haritaKaynak.indexOf("export const HARITA_MODLARI")));
  const HARITA_KIPLERI = [...kipBlogu.matchAll(/\{ id: "(\w+)", ad: "([^"]+)", aciklama: "([^"]+)" \}/g)].map(([, id, ad, aciklama]) => ({ id, ad, aciklama }));
  assert.equal(HARITA_KIPLERI.length, 6, "harita kipleri okunamadı");
  const ONEK_KAYNAKLARI = {
    "panel.arazi.": [...ARAZI_TURLERI],
    "panel.kisiTur.": [...KISI_TURLERI],
    "nasil.baslik.": NASIL.map(([, a]) => a),
    "nasil.metin.": NASIL.map(([, a]) => a),
    "nasil.ayrinti.": [...NASIL_AYRINTI],
    "nasil.soz.": [...NASIL_SOZLUK],
    "rehber.adim.": [...REHBER_ADIMLARI],
    "kalem.ad.": [...KALEMLER],
    "kalem.ne.": [...KALEMLER],
    "etkiNe.": [...DESTEKLER],
    "destek.ne.": [...DESTEKLER],
    "destek.duserse.": [...DESTEKLER],
    "destek.artar.": [...DESTEKLER],
    "destek.etki.": ["sadakat", "gazi", "halk"],
    "durdu.": [...DURUS_NEDENLERI],
    "simdi.kisa.": [...KISA_ONERILER],
    "hukum.": Object.keys(HUKUM_TONU),
    "panel.is.ad.": [...SADE_ISLER],
    "panel.is.ne.": [...SADE_ISLER],
    "panel.imar.": [...IMAR_ESERLERI],
    "panel.gunluk.": [...GUNLUK_SUZGECLERI],
    "oneri.": ["sefer", "kurtar"],
    "harita.engel.": [...IL_ENGELLERI],
    "ust.kisa.": ["hazine", "asker", "divan", "hanedan", "ulema", "gazi", "halk"],
    "akis.": Object.keys(MOTOR.AKIS),
    "senaryo.ad.": senaryolar,
    "senaryo.ima.": senaryolar,
    "senaryo.aciklama.": senaryolar,
    "zorluk.": senaryoJson.zorluklar.map((z) => z.id),
    "mevsim.": [...MEVSIMLER],
    "ay.": Array.from({ length: 12 }, (_, i) => String(i + 1)),
    "eylem.ad.": kararlar,
    "eylem.ima.": kararlar,
    "eylem.etki.": kararlar,
    "dil.ad.": [...SECILEBILIR_DILLER],
    "is.elci.": ["hediye", "ittifak", "evlilik", "haracIste", "haracBirak", "rehineVer", "rehineGeriAl"],
    "is.imar.": ["vakif", "han", "kale"],
    "rehine.": ["karar", "yapildi", "dolu"],
    "serit.niyet.": ["olu", "tutsak", "rehine", "surgun", "yuruyus", "kusatma", "kapali", "sefer", "toplaniyor", "bekliyor"],
    "harita.emir.": ["sefer", "intikal"],
    "harita.gorunum.": [...GORUNUM],
    "atlas.levha.": ["1402_9", "1403_5", "1403_9", "1404_3", "1406_1", "1409_10", "1411_2", "1413_7"],
    "tertip.": ["casusluk", "hizip", "suikast", "ayartma", "isyan", "iftira", "kacirma"],
    "sekme.": SEKMELER.map((x) => x.id),
    "bolum.": BOLUMLER.map((x) => x.id),
    "panel.sinif.": [...PANEL_SINIFLARI],
    "panel.hedef.": [...HEDEF_DURUMLARI],
    "panel.danisman.surgun.": ["asker", "sinirsiz", "gonul", "kapi", "kapali"],
    "secenek.": [...METINSIZ_SECENEKLER],
    "son.": [...SONUC_DURUMLARI],
    "bitis.ozet.": [...SON_OZETLERI],
    "bitis.sayi.": [...SON_SAYILARI],
    "bitis.kardes.": [...SON_KARDES_HALLERI],
    "bitis.fark.": [...SON_FARKLARI],
    "savas.tip.": [...SAVAS_TIPLERI],
    "savas.araziAd.": [...SAVAS_ARAZILERI],
    "savas.rol.": [...SAVAS_ROLLERI],
    "harita.kipAd.": HARITA_KIPLERI.map((k) => k.id),
    "harita.kipAciklama.": HARITA_KIPLERI.map((k) => k.id),
  };
  // Harita kiplerinin Türkçesi haritanın kendi listesiyle (arayuz/harita-tuval.js HARITA_MODLARI) birebir aynı.
  for (const k of HARITA_KIPLERI) {
    assert.equal(sozluk[`${ONEK}harita.kipAd.${k.id}`], k.ad, `harita.kipAd.${k.id}`);
    assert.equal(sozluk[`${ONEK}harita.kipAciklama.${k.id}`], k.aciklama, `harita.kipAciklama.${k.id}`);
  }
  for (const o of onekler) assert.ok(o in ONEK_KAYNAKLARI, `"${o}" öneki için değer kaynağı bildirilmeli`);
  for (const [o, degerler] of Object.entries(ONEK_KAYNAKLARI)) {
    assert.ok(onekler.has(o), `"${o}" öneki kodda kullanılmıyor`);
    const beklenen = degerler.map((d) => o + d);
    for (const a of beklenen) assert.ok(anahtarlar.has(a), `metin.js'de yok: ${a}`);
    const fazla = [...anahtarlar].filter((a) => a.startsWith(o) && !duz.has(a) && !beklenen.includes(a));
    assert.deepEqual(fazla, [], `"${o}" önekinde kaynağı olmayan anahtar`);
  }
  const onekli = (a) => Object.keys(ONEK_KAYNAKLARI).some((o) => a.startsWith(o));
  // Bağdaştırıcının ceviri("v2.ad.<grup>.<kimlik>", motorun adı) ile okuduğu sabit adlar: grup başına motorun sabitiyle birebir.
  const SABITLER = { aktorTur: MOTOR.AKTOR_TUR_ADI, beceri: MOTOR.BECERI_ADI, ahit: MOTOR.AHIT_ADI, bag: MOTOR.BAG_ADI, durus: MOTOR.DURUS_ADI, durusAciklama: MOTOR.DURUS_ADI };
  for (const [grup, sabit] of Object.entries(SABITLER)) {
    assert.deepEqual([...anahtarlar].filter((a) => a.startsWith(`ad.${grup}.`)).map((a) => a.slice(grup.length + 4)).sort(), Object.keys(sabit).sort(), `ad.${grup}.`);
    for (const id of Object.keys(sabit)) assert.equal(sozluk[`${ONEK}ad.${grup}.${id}`], grup === "durus" ? sabit[id].split(" (")[0] : sabit[id], `Türkçesi motorun adıyla aynı: ad.${grup}.${id}`);
  }
  const sabitli = (a) => Object.keys(SABITLER).some((g) => a.startsWith(`ad.${g}.`));
  // İş kalıpları (v2.is.*) yalnız Türkçe dışındaki dillerde kullanılır (Türkçede motorun cümlesi kalır); bağdaştırıcıda m("is...") ile çağrılır.
  const kullanilmayan = [...anahtarlar].filter((a) => !duz.has(a) && !onekli(a) && !sabitli(a));
  assert.deepEqual(kullanilmayan, [], "kullanılmayan anahtarlar");
});

test("arayuz/v2'de dil dışı Türkçe metin sabiti kalmadı (bütün metinler sözlükte)", () => {
  // Yorumlar ayrıştırıcıya görünmez; içe alma yolları ve nesne anahtarları metin değildir. Türkçe harf taşıyan, büyük
  // harfle başlayan sözcük (klavye tuş adları dışında) ya da üç küçük harfli sözcük art arda içeren her dizgi ve şablon
  // parçası metin sayılır: sözlüğe (dil/*.json, v2. önekli) taşınmalıdır.
  const TUSLAR = new Set(["Escape", "Tab", "Home", "End", "Enter", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "PageUp", "PageDown"]);
  const metinMi = (s) => /[çğıöşüÇĞİÖŞÜâîûÂÎÛ]/.test(s) || (/^[A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,}([ .,:;!?…]|$)/.test(s.trim()) && !TUSLAR.has(s.trim())) || /(^|[^\w-])[a-zçğıöşü]{2,} [a-zçğıöşü]{2,} [a-zçğıöşü]{2,}($|[^\w-])/.test(s);
  const sabitler = (metin) => {
    const bulunan = [];
    const gez = (n, ata) => {
      if (!n || typeof n.type !== "string") return;
      // Gölgelendirici kaynağı (GLSL; canlı kapak) koddur, metin değildir.
      if (n.type === "TemplateLiteral" && n.quasis[0].value.raw.startsWith("precision highp float;")) return;
      const s = n.type === "Literal" && typeof n.value === "string" ? n.value : n.type === "TemplateElement" ? n.value.cooked : null;
      const yol = ata && ["ImportDeclaration", "ExportNamedDeclaration", "ExportAllDeclaration", "ImportExpression"].includes(ata.type);
      const anahtar = ata?.type === "Property" && ata.key === n;
      if (s !== null && !yol && !anahtar && metinMi(s)) bulunan.push(s);
      for (const v of Object.values(n)) {
        if (Array.isArray(v)) for (const x of v) gez(x, n);
        else if (v && typeof v.type === "string") gez(v, n);
      }
    };
    gez(agac(metin), null);
    return bulunan;
  };
  for (const [ad, metin] of Object.entries(kaynak)) assert.deepEqual(sabitler(metin), [], `${ad}: satır içi metin`);
  // Denetçinin kendisi: Türkçe harf, büyük harfle başlayan sözcük ve cümle yakalanır; yorum, anahtar, tuş adı, sınıf adı ve yol yakalanmaz.
  assert.deepEqual(sabitler('h("p", {}, "Kararı aç"); h("p", {}, `Ordu ${x} ilinde`); h("b", {}, "Divan"); h("i", {}, "Önce bekle");'), ["Kararı aç", "Ordu ", "Divan", "Önce bekle"]);
  assert.deepEqual(sabitler('import "./a.js"; // "Kararı aç"\nconst o = { "Çelebi": 1 }; if (e.key === "Escape") h("p", { class: "v2-is dgm dgm-birincil" }, m("x.y"));'), []);
  assert.deepEqual(sabitler('h("p", {}, "the army marches on")'), ["the army marches on"]);
});

test("kabuğun adını yazdığı her simge simge kümesinde var", async () => {
  const kume = readFileSync(join(OYUN, "varlik/ikon/ikonlar.svg"), "utf8");
  const var_ = new Set([...kume.matchAll(/<symbol id="ikon-([^"]+)"/g)].map((m) => m[1]));
  assert.ok(var_.size >= 89);
  // ikon(...) çağrısının ilk bağımsız değişkeni düz ad ya da koşullu düz adlar olmalı; değilse değerlerinin kaynağı
  // aşağıda bildirilir ve o kaynağın bütün değerleri denetlenir. Bildirilmemiş biçim test düşürür.
  const { BOLUMLER } = await import(pathToFileURL(join(V2, "sekme.js")).href);
  const nesneDegerleri = (metin, ad) => {
    const d = [...dugumler(agac(metin))].find((n) => n.type === "VariableDeclarator" && n.id.name === ad && n.init?.type === "ObjectExpression");
    return d ? d.init.properties.map((p) => dizgi(p.value)) : [];
  };
  const A = await kur();
  A.yeniOyun({ sehzade: "mehmed", tohum: "simge" });
  const KAYNAKLAR = {
    "sekme.js b.simge": BOLUMLER.map((b) => b.simge),
    "olay.js TEMA_SIMGESI[karar.tema]": nesneDegerleri(kaynak["olay.js"], "TEMA_SIMGESI"),
    "ust-cubuk.js simge": cagrilar(kaynak["ust-cubuk.js"], "kaynakDugmesi").map((n) => dizgi(n.arguments[1])),
    // Meşruiyet halkalarının simgeleri meşruiyet kimlikleridir (motor verisinden).
    "ust-cubuk.js x.id": A.ustCubuk().mesruiyet.map((x) => x.id),
  };
  const adlar = new Set();
  const kullanilan = new Set();
  for (const [ad, metin] of Object.entries(kaynak)) {
    for (const n of cagrilar(metin, "ikon")) {
      for (const y of yapraklar(n.arguments[0])) {
        const d = dizgi(y);
        if (d !== null) {
          adlar.add(d);
          continue;
        }
        const anahtar = `${ad} ${y ? metin.slice(...y.range) : "(boş)"}`;
        assert.ok(anahtar in KAYNAKLAR, `simge adının kaynağı bildirilmemiş: ${anahtar}`);
        kullanilan.add(anahtar);
      }
    }
  }
  assert.deepEqual([...kullanilan].sort(), Object.keys(KAYNAKLAR).sort(), "bildirilen simge kaynaklarından biri artık kullanılmıyor");
  for (const [anahtar, degerler] of Object.entries(KAYNAKLAR)) {
    assert.ok(degerler.length && degerler.every((x) => typeof x === "string"), `${anahtar}: değerler okunamadı`);
    for (const x of degerler) adlar.add(x);
  }
  assert.ok(adlar.size >= 25, `bulunan simge adı az: ${adlar.size}`);
  const eksik = [...adlar].filter((a) => !var_.has(a));
  assert.deepEqual(eksik, [], "simge kümesinde olmayan adlar");
});

test("motorun yazısız karar seçenekleri ve oyun sonu durumları bağdaştırıcının listesiyle aynı", async () => {
  const { METINSIZ_SECENEKLER, SONUC_DURUMLARI } = await import(pathToFileURL(join(V2, ADAPTOR)).href);
  const motorDosyalari = readdirSync(join(OYUN, "motor"), { recursive: true }).filter((d) => d.endsWith(".js"));
  const secenekler = new Set();
  const sonuclar = new Set();
  let diziSayisi = 0;
  for (const d of motorDosyalari) {
    for (const n of dugumler(agac(readFileSync(join(OYUN, "motor", d), "utf8")))) {
      // bekleyen karar: { secenekler: ["a", "b"] } (kart seçenekleri işlevle gelir, yazıları kart verisinde)
      if (n.type === "Property" && n.key.name === "secenekler" && n.value.type === "ArrayExpression") {
        diziSayisi++;
        for (const e of n.value.elements) {
          assert.ok(dizgi(e) !== null, `motor/${d}: seçenek kimliği düz dizgi değil`);
          secenekler.add(dizgi(e));
        }
      }
      // oyun sonu: durum.sonuc = { durum: "x", ... }
      if (n.type === "AssignmentExpression" && n.left.type === "MemberExpression" && n.left.property.name === "sonuc" && n.right.type === "ObjectExpression") {
        const p = n.right.properties.find((q) => q.key?.name === "durum");
        assert.ok(p && dizgi(p.value) !== null, `motor/${d}: oyun sonu durumu düz dizgi değil`);
        sonuclar.add(dizgi(p.value));
      }
    }
  }
  assert.ok(diziSayisi >= 3, `motorda seçenek dizisi az bulundu (${diziSayisi})`);
  assert.deepEqual([...secenekler].sort(), [...METINSIZ_SECENEKLER].sort(), "motorun yazısız seçenekleri");
  // Bağdaştırıcı iki motorun durumlarını da tanır: bu motorda olmayan tek durum, öbür motorun "yenilgi"sidir (PR #394).
  const yalnizObur = ["yenilgi"].filter((x) => !sonuclar.has(x));
  assert.deepEqual([...sonuclar, ...yalnizObur].sort(), [...SONUC_DURUMLARI].sort(), "motorun oyun sonu durumları");
});

test("v2 biçemleri yalnız jeton kullanır (ham renk ve ham z-index yok); sayfa hepsini, jetonlardan sonra yükler", () => {
  const dosyalar = readdirSync(V2).filter((f) => f.endsWith(".css"));
  assert.deepEqual(dosyalar.sort(), ["acilis.css", "icerik.css", "oyun.css", "pencere.css", "v2.css"]);
  for (const f of dosyalar) {
    const css = readFileSync(join(V2, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b/, `${f}: ham onaltılık renk`);
    assert.doesNotMatch(css, /\b(rgb|rgba|hsl|hsla)\(/, `${f}: ham rgb/hsl rengi`);
    for (const m of css.matchAll(/z-index:\s*([^;]+);/g)) assert.match(m[1], /^auto$|var\(--katman-/, `${f}: z-index jetonsuz: ${m[1]}`);
    for (const m of css.matchAll(/url\("([^"]+)"\)/g)) assert.ok(existsSync(join(V2, m[1])), `${f}: ${m[1]} yok`);
  }
  // Sıra anlam taşır: jetonlar → temel → gece (jetonları ezer) → v2 (sıfırlama) → içerik, pencere, oyun, açılış.
  const sayfa = readFileSync(join(V2, "index.html"), "utf8");
  const yuklenen = [...sayfa.matchAll(/<link rel="stylesheet" href="([^"]+)" \/>/g)].map((m) => m[1]);
  assert.deepEqual(yuklenen, ["../../tasarim/jetonlar.css", "../../tasarim/temel.css", "../../tasarim/gece.css", "./v2.css", "./icerik.css", "./pencere.css", "./oyun.css", "./acilis.css", "../../../shared/canlilik/canlilik.css"]);
  // Kullanılmayan sınıf kalmasın: biçemdeki her .v2-* sınıfı kodda geçer.
  const kod = Object.values(kaynak).join("\n") + sayfa + ["arayuz/harita-tuval.js", "arayuz/ipucu-kutu.js"].map((f) => (existsSync(join(OYUN, f)) ? readFileSync(join(OYUN, f), "utf8") : "")).join("\n");
  const olu = new Set();
  for (const f of dosyalar) for (const [, ad] of readFileSync(join(V2, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/\.(v2-[a-z0-9-]+)/g)) if (!kod.includes(ad)) olu.add(`${f} ${ad}`);
  // Şablonla kurulan adlar (`v2-savas-sonuc-${ton}` gibi) kökleriyle aranır.
  const kokten = (s) => {
    const ad = s.split(" ")[1];
    return kod.includes(ad.slice(0, ad.lastIndexOf("-") + 1) + "${");
  };
  assert.deepEqual([...olu].filter((s) => !kokten(s)), [], "biçemde kodun üretmediği sınıf");
});

test("v2 varsayılan: eski sayfa bayraksız ziyareti v2'ye yollar, ?v2=0 eski arayüzde kalır; giriş ?v2=0'ı eski oyuna yollar", async () => {
  const eski = readFileSync(join(OYUN, "index.html"), "utf8");
  // Eski sayfanın ilk betiği yönlendirmedir: biçem ve modüllerden önce çalışır (head içinde ilk betik).
  const ilkBetik = eski.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? "";
  assert.match(ilkBetik, /location\.replace/, "eski index.html'in ilk betiği yönlendirme olmalı");
  assert.ok(eski.indexOf(ilkBetik) < eski.indexOf("stil.css") && eski.indexOf(ilkBetik) < eski.indexOf("uygulama.js"), "yönlendirme biçem ve modüllerden önce gelmeli");
  const yonlen = (search) => {
    let gidilen = null;
    new Function("location", "URLSearchParams", "URL", ilkBetik)({ search, hash: "#c", href: `http://x.test/games/fetret/index.html${search}#c`, replace: (u) => (gidilen = String(u)) }, URLSearchParams, URL);
    return gidilen;
  };
  assert.equal(yonlen(""), "http://x.test/games/fetret/arayuz/v2/index.html#c");
  assert.equal(yonlen("?sehzade=musa&tohum=t&harita=v2"), "http://x.test/games/fetret/arayuz/v2/index.html?sehzade=musa&tohum=t&harita=v2#c");
  assert.equal(yonlen("?v2=1"), "http://x.test/games/fetret/arayuz/v2/index.html?v2=1#c", "eski ?v2=1 bağlantıları da v2'de açılır");
  assert.equal(yonlen("?v2=0&sehzade=isa"), null, "?v2=0 eski arayüzde kalır");
  // Eski arayüzün harita bayrakları: yalnız ?harita=v2 ve ?harita=v3; ?v2=1 artık harita seçmez.
  assert.match(eski, /\["v2", "v3"\]\.includes\(haritaSorgu\.get\("harita"\)\)/);
  assert.doesNotMatch(eski, /get\("v2"\) === "1"/);
  const sayfa = readFileSync(join(V2, "index.html"), "utf8");
  assert.match(sayfa, /<html lang="tr"/);
  for (const dosya of ["../../tasarim/jetonlar.css", "../../tasarim/temel.css", "../../tasarim/gece.css", "./v2.css", "./giris.js"]) assert.ok(sayfa.includes(dosya), `index.html ${dosya} yüklemiyor`);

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
  // Musa açılışta topraksız, bir sarayda emanettir (veri öyle der; kart başlangıç yerinde sarayını gösterir).
  const musa = s.find((x) => x.id === "musa");
  assert.equal(musa.baslangic.ilSayisi, 0);
  assert.equal(musa.baslangic.emanet, true);
  assert.ok(musa.baslangic.sarayAd);

  const akis = A.akisSecenekleri();
  assert.ok(akis.liste.length >= 2 && akis.liste.some((m) => m.id === akis.varsayilan));
  assert.ok(akis.liste.every((m) => m.ad));
  const z = A.zorlukSecenekleri();
  assert.equal(z.varsayilan, "sehzade");
  assert.ok(z.liste.every((x) => x.ad && Number.isInteger(x.ilkTur) && typeof x.oyuncuyaEsik === "number"));
  // Çarpanlar yuvarlanmadan gösterilir: 1,15 "×1,2" olmamalı.
  const { carpan } = await import(pathToFileURL(join(V2, "dom.js")).href);
  assert.equal(carpan(1.15), "1,15");
  assert.equal(carpan(0.9), "0,9");
  assert.equal(carpan(1), "1");
});

test("şehzade seçimi: yazılan başlangıç, seçilen senaryoyla kurulan oyunun gerçek başlangıcıdır", async () => {
  // Alternatif Tarih'te ekran bir ara tarihî başlangıcın illerini ve askerini gösteriyordu.
  const A = await kur();
  const S = A.senaryolar();
  const ilIller = new Map();
  for (const x of S.liste)
    for (const p of A.hamVeri().sehzadeSirasi) {
      const b = S.sehzade[p].senaryo[x.id].baslangic;
      assert.equal(A.yeniOyun({ senaryo: x.id, akis: x.varsayilanAkis, seviye: "orta", sehzade: p, tohum: "baslangic" }).tamam, true);
      const d = A.hamDurum();
      const z = d.sehzadeler[p];
      const etiket = `${x.id}/${p}`;
      assert.deepEqual([...b.bolgeler].sort(), Object.keys(d.bolgeler).filter((i) => d.bolgeler[i].sahip === p).sort(), `${etiket}: iller`);
      assert.equal(b.ilSayisi, b.bolgeler.length, etiket);
      assert.equal(b.asker, z.asker, `${etiket}: asker`);
      assert.equal(b.akce, z.akce, `${etiket}: akçe`);
      ilIller.set(etiket, [...b.bolgeler].sort().join());
    }
  assert.ok(A.hamVeri().sehzadeSirasi.some((p) => ilIller.get(`tarihi/${p}`) !== ilIller.get(`alternatif/${p}`)), "iki senaryonun başlangıcı farklı");
});

test("seçim ekranının küçük haritası (harita-secim.json): oyunun bütün illeri, her merkez kendi ilinin içinde", async () => {
  const A = await kur();
  const h = await A.secimHaritasi();
  const veri = A.hamVeri();
  const iller = Object.keys(veri.bolge);
  assert.deepEqual(Object.keys(h.iller).sort(), iller.sort(), "il kimlikleri oyununkiyle aynı (yeniden üret: python3 scripts/fetret-secim-harita-uret.py)");
  const [x0, y0, en, boy] = h.gorunum;
  const icinde = ([x, y]) => x >= x0 && x <= x0 + en && y >= y0 && y <= y0 + boy;
  for (const id of iller) assert.ok(h.sehirler[id] && icinde(h.sehirler[id]), `${id} çerçevenin dışında`);
  // İki senaryonun bütün başlangıç illeri, orduların yeri ve sığınılan saraylar haritada, çerçevenin içinde.
  const S = A.senaryolar();
  for (const p of veri.sehzadeSirasi)
    for (const [ad, { baslangic: b }] of Object.entries(S.sehzade[p].senaryo)) {
      for (const i of b.bolgeler) assert.ok(h.iller[i], `${ad}/${p}: ${i} haritada yok`);
      const yer = b.konum ?? b.saray;
      assert.ok(yer && h.sehirler[yer] && icinde(h.sehirler[yer]), `${ad}/${p}: ${yer} haritada yok`);
    }
  assert.ok(readFileSync(join(OYUN, "veri/harita-secim.json")).length <= 40 * 1024, "küçük harita 40 KB'ı geçmez");
});

test("senaryo ekranı: motorun senaryosu (varsa) ya da yedek; rozet ölçümden, yer tutucu yok", async () => {
  const A = await kur();
  const veri = A.hamVeri();
  const S = A.senaryolar();
  assert.deepEqual(
    S.liste.map((x) => x.id),
    veri.senaryoSirasi ?? ["tarihi", "alternatif"],
  );
  assert.equal("yerTutucu" in S, false);
  const tarihi = S.liste.find((x) => x.id === "tarihi");
  const alternatif = S.liste.find((x) => x.id === "alternatif");
  assert.equal(tarihi.zorlukSecilir, false);
  assert.equal(alternatif.zorlukSecilir, true);
  for (const x of S.liste) {
    assert.ok(x.ad && x.ima, `${x.id}: ad ve imalı cümle`);
    assert.ok(x.akislar.length >= 1 && x.akislar.some((a) => a.id === x.varsayilanAkis), `${x.id}: varsayılan akış listede`);
    assert.ok(x.akislar.every((a) => a.ad), `${x.id}: akış adları`);
    // Açıklama motordan okunur (varsa); "eşit şans" iddiası hiçbir senaryo metninde kalmaz.
    const motorAciklama = veri.senaryo?.[x.id]?.aciklama?.trim();
    if (motorAciklama) assert.equal(x.aciklama, motorAciklama, `${x.id}: açıklama motordan`);
    for (const metin of [x.ad, x.ima, x.aciklama, ...x.akislar.map((a) => a.aciklama)]) {
      assert.doesNotMatch(metin ?? "", /eşit\s+şans|şansı\s+eşit/i, `${x.id}: "eşit şans" ifadesi kalmamalı`);
    }
  }
  for (const p of veri.sehzadeSirasi) {
    const t = S.sehzade[p];
    assert.equal(t.tarihOzeti, veri.sehzade[p].tarihOzeti?.trim() || null, `${p}: tarih özeti veriden`);
    assert.equal(t.senaryo.alternatif.zorluk, null, `${p}: Alternatif tarihte rozet yok`);
    const r = t.senaryo.tarihi.zorluk;
    const ms = veri.senaryo?.tarihi;
    if (!ms) {
      assert.equal(r, null, `${p}: motor ölçmediyse rozet yok (yol metninden türetilmez)`);
      continue;
    }
    assert.equal(r.id, ms.sehzadeler[p].rozet, `${p}: rozet motordan`);
    assert.equal(r.oran, ms.olcum.zafer[p], `${p}: zafer oranı motordan`);
    assert.equal(r.oyun, ms.olcum.oyun);
    assert.equal(t.senaryo.tarihi.ozet, ms.sehzadeler[p].ozet);
  }
  // Tanıtım saray dilinde (varsa); Divan kartı motorun karar sözünü taşır (varsa).
  for (const x of A.sehzadeler()) assert.equal(x.tanitim, veri.sehzade[x.id].sarayTanitimi ?? veri.sehzade[x.id].tanitim ?? null);
  // Seçilen akış motora gider; senaryo motordansa adı da gider.
  const akis = tarihi.akislar.at(-1).id;
  assert.equal(A.yeniOyun({ senaryo: "tarihi", akis, seviye: "zor", sehzade: "musa", tohum: "senaryo" }).tamam, true);
  assert.equal(A.hamDurum().mod, akis);
  assert.equal(A.hamDurum().zorluk, "sehzade", "Tarihî senaryoda zorluk olağandır");
  if (veri.senaryo) assert.equal(A.hamDurum().senaryo, "tarihi");
  assert.deepEqual(A.senaryoSecimi({ senaryo: "tarihi", akis, seviye: "zor" }), { senaryo: "tarihi", akis, seviye: "zor" });
  for (const e of A.eylemler()) {
    const k = veri.karar?.[e.tip];
    assert.equal(e.soz, k?.soz ?? null, `${e.tip}: söz`);
  }
  const { yuzde } = await import(pathToFileURL(join(V2, "dom.js")).href);
  assert.equal(yuzde(30.7), "%30,7");
  assert.equal(yuzde(33), "%33");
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
  assert.deepEqual(Object.keys(sayac).sort(), ["divan", "entrika"], "sayaç yalnız iş isteyen yerdedir; açık hedef sayısı uyarı değildir");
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

test("canlılık: kayıtlı hız yoksa saat 2. kademede açılır; zamanAkisi günün geçen payını verir", async (t) => {
  const A = await kur();
  A.yeniOyun({ sehzade: "musa", tohum: "canli-hiz" });
  if (!A.yigin) {
    t.diagnostic("bugünkü motor: saat yok");
    return;
  }
  assert.equal(A.saatDurumu().hiz, 2, "kayıtlı hız yokken saat 2. kademede (günde 1 sn)");
  while (A.bekleyenKarar()) A.kararVer(A.bekleyenKarar().secenekler[0].id);
  const z0 = A.zamanAkisi();
  assert.equal(z0.akiyor, false);
  assert.equal(z0.gun, A.hamDurum().gun, "duran saatte gün tamsayıdır");
  assert.equal(A.oynatDuraklat(), true);
  A.saatKare(300);
  const z = A.zamanAkisi();
  if (A.saatDurumu().calisiyor) {
    assert.equal(z.akiyor, true);
    assert.ok(z.gun > A.hamDurum().gun && z.gun < A.hamDurum().gun + 1, `akan saatte gün kesirli (${z.gun})`);
    assert.equal(z.gunMs, 1000);
  }
});

test("canlılık: kabuk, karar ve pencereden sonra saati kendiliğinden sürdürür; oyuncunun duraklatması sürdürmez", () => {
  const k = kaynak["kabuk.js"];
  assert.match(k, /OTO_SURDUR_NEDENLERI = new Set\(\["karar_olayi", "muharebe"\]\)/);
  // Oynat düğmesi ve Boşluk oyuncunun kararıdır: otomatik sürdürme kapanır; sekme gizlenince de.
  assert.match(k, /const zamaniBaslat = \(\) => \{\s*otoSurdur = false;/);
  assert.match(k, /ustCubukKur\(A, \{\s*oynat: zamaniBaslat,/);
  assert.match(k, /e\.preventDefault\(\);\s*otoSurdur = false;/);
  assert.match(k, /const gizlenince = \(\) => \{\s*otoSurdur = false;/);
  // Engel kalkınca, pencere ve karar kapalıyken ve sayfa görünürken sürer.
  assert.match(k, /if \(!s\?\.gunluk \|\| s\.calisiyor \|\| s\.engel \|\| oyun\.olay\.acikMi\(\) \|\| oyun\.pencere\.acikMi\(\) \|\| oyun\.mesgul\(\)\) return;/);
  // Saat olayında harita yalnız canlı katmanını uyandırır (paneller yenilenmez).
  assert.match(k, /\} else harita\.zaman\(\);/);
  // Duraklamış saatte Oynat parlar.
  assert.match(kaynak["ust-cubuk.js"], /veriYaz\(el\.oynat, "bekliyor", !saat\.calisiyor && !engelli\)/);
  const css = readFileSync(join(V2, "oyun.css"), "utf8");
  assert.match(css, /\.v2-oynat\[data-bekliyor="true"\] \{[^}]*animation: v2-oynat-nabiz/);
});

test("haber balonları: telefonda aynı anda tek balon görünür, fazlası kuyrukta bekler", () => {
  const kabuk = kaynak["kabuk.js"];
  assert.match(kabuk, /const bildirimEnCok = \(\) => \(telefonMu\(\) \? BILDIRIM_EN_COK_DAR : BILDIRIM_EN_COK\);/);
  assert.match(kabuk, /const telefonMu = \(\) => window\.innerWidth < 600 \|\| window\.matchMedia\("\(max-height: 480px\) and \(orientation: landscape\)"\)\.matches;/, "yatay telefon da telefondur");
  assert.match(kabuk, /const BILDIRIM_EN_COK_DAR = 1;/);
  assert.equal((kabuk.match(/bildirimEnCok\(\)/g) ?? []).length, 2, "hem kuyruk boşaltma hem anında gösterme sınırı kullanır");
});

test("otomatik kayıt: sekme gizlenince, sayfa kapanınca ve saat durunca yazılır (akan saatte gün kaybolmaz)", async (t) => {
  const k = kaynak["kabuk.js"];
  assert.match(k, /if \(A\.saatDurumu\(\)\?\.calisiyor\) A\.oynatDuraklat\(\);\s*if \(oyun && !A\.ustCubuk\(\)\?\.sonuc\) A\.gizlenirkenKaydet\(\);/);
  assert.match(k, /if \(document\.hidden\) gizlenince\(\);/);
  assert.match(k, /window\.addEventListener\("pagehide", gizlenince\);/);
  // Akan saatte günler geçer; saat durunca (burada: karar ya da oyuncu duraklatması + kayıt) otomatik kayıt o günü taşır.
  const depo = bellekDepo();
  const A = await kur({ depo });
  A.yeniOyun({ sehzade: "musa", tohum: "oto-kayit" });
  if (!A.yigin) {
    t.diagnostic("bugünkü motor: saat yok");
    return;
  }
  // Karar verilmeden kayıt yazılmaz: sekme gizlense de açılış ekranında boş bir "sürdür" çıkmaz.
  A.gizlenirkenKaydet();
  assert.equal(A.otomatikKayit(), null, "ilk karardan önce gizlenince kayıt yazılmaz");
  while (A.bekleyenKarar()) A.kararVer(A.bekleyenKarar().secenekler[0].id);
  assert.ok(A.otomatikKayit(), "ilk karar otomatik kaydı başlatır");
  const bas = A.hamDurum().gun;
  A.hizAyarla(5);
  A.oynatDuraklat();
  for (let i = 0; i < 400 && A.saatDurumu().calisiyor && A.hamDurum().gun < bas + 12; i++) A.saatKare(100);
  const gun = A.hamDurum().gun;
  assert.ok(gun > bas, "saat aktı");
  if (A.saatDurumu().calisiyor) {
    A.oynatDuraklat();
    A.gizlenirkenKaydet();
  }
  const B = await kur({ depo });
  assert.equal(B.otomatikYukle().tamam, true);
  assert.equal(B.hamDurum().gun, gun, "otomatik kayıt saatin durduğu günü taşır");
});

test("sürgün danışmanı: dönüş yolunun adımını söyler (asker topla, ev sahibinin gönlü, sınırdan sefer)", async (t) => {
  const A = await kur();
  assert.equal(A.yeniOyun({ senaryo: "alternatif", akis: "alternatif", seviye: "orta", sehzade: "mehmed", tohum: "surgun-danisman" }).tamam, true);
  if (!A.yigin) {
    t.diagnostic("bugünkü motor: sürgün danışmanı yığına bağlı");
    return;
  }
  assert.equal(A.danisman().some((d) => d.tur === "surgun"), false, "hükümdarken sürgün uyarısı yok");
  const { esirDus } = await import(pathToFileURL(join(OYUN, "motor/kardes.js")).href);
  const d = structuredClone(A.hamDurum());
  d.bekleyen = [];
  esirDus(d, A.hamVeri(), "isa", "mehmed", "muharebe"); // ilk yıl amanı: salıverilir, bir saraya sığınır
  A.durumYaz(d);
  const s = A.hamDurum().sehzadeler.mehmed;
  assert.equal(s.durum, "surgun");
  const adim = () => A.danisman().find((x) => x.tur === "surgun");
  assert.equal(adim().adim, s.asker < MOTOR.EN_AZ_SEFER_ASKERI ? "asker" : adim().adim);
  assert.ok(adim().sarayAd && adim().gereken === MOTOR.EN_AZ_SEFER_ASKERI);
  // Asker tamam, ev sahibi soğuk: gönül adımı. Ev sahibi sıcak ve sınırı var: kapı açık, iller yazılı.
  const veri = A.hamVeri();
  const sinirli = Object.keys(veri.saray).find((id) => veri.saray[id].komsu.length > 0 && d.aktorler[id].hayatta);
  const e = structuredClone(A.hamDurum());
  e.sehzadeler.mehmed.saray = sinirli;
  e.sehzadeler.mehmed.asker = 12;
  e.aktorler[sinirli].sadakat.mehmed = 20;
  A.durumYaz(e);
  assert.equal(adim().adim, "gonul");
  const f = structuredClone(A.hamDurum());
  f.aktorler[sinirli].sadakat.mehmed = 70;
  A.durumYaz(f);
  assert.ok(["kapi", "kapali"].includes(adim().adim));
  if (adim().adim === "kapi") assert.ok(adim().iller.length > 0, "kapı açıksa sefer açılacak iller yazılır");
  for (const dil of ["tr", "en", "pl"]) {
    const sozluk = JSON.parse(readFileSync(join(OYUN, `dil/${dil}.json`), "utf8"));
    for (const k of ["asker", "sinirsiz", "gonul", "kapi", "kapali"]) assert.ok(sozluk[`v2.panel.danisman.surgun.${k}`], `${dil}: surgun.${k}`);
  }
  assert.match(kaynak["paneller.js"], /m\(`panel\.danisman\.surgun\.\$\{d\.adim\}`/);
});

test("canlılık: haber balonu yerini taşır, dokununca harita o ile kayar", async () => {
  const A = await kur();
  A.yeniOyun({ sehzade: "suleyman", tohum: "canli-haber" });
  oyna(A, { adim: A.yigin ? 160 : 3 });
  const yerli = A.gunluk({ sinir: 200 }).filter((g) => g.il);
  assert.ok(yerli.length > 0, "il düşmesi, sefer ya da akın haberi ilini taşır");
  for (const g of yerli) assert.ok(A.ilBilgisi(g.il), `haberin ili haritada var: ${g.il}`);
  const k = kaynak["kabuk.js"];
  assert.match(k, /g\.il \? \{ kim: g\.kim, tikla: \(\) => harita\.goster\(g\.il\) \} : \{\}/);
  assert.match(k, /"v2-bildirim-yer"/);
  assert.match(kaynak["harita-bolmesi.js"], /zaman: \(\) => A\.zamanAkisi\?\.\(\) \?\? null/);
  for (const d of ["tr", "en", "pl"]) assert.ok(JSON.parse(readFileSync(join(OYUN, `dil/${d}.json`), "utf8"))["v2.bildirim.haritada"].includes("{metin}"), `${d}: v2.bildirim.haritada`);
});

test("ilk oyun: ilk adımlar rehberi bir kez açılır, oyuncunun kendi işiyle ilerler; hızlı başlatmada çıkmaz", async () => {
  const k = kaynak["kabuk.js"];
  // Yalnız seçim ekranından başlayan oyunda ve tarayıcıda daha önce görülmediyse beklenir.
  assert.match(k, /goruldu = !depo \|\| depo\.getItem\(REHBER_ANAHTARI\) === "1";/);
  assert.match(k, /rehberBekliyor = !goruldu;\s*oyunEkrani\(\);/);
  assert.equal((k.match(/rehberBekliyor = /g) ?? []).length, 4, "bayrak: tanım, seçim ekranından başlatma, gösterim, karar beklerken erteleme");
  // Açılış kararları ve pencere bitmeden çıkmaz; kapanınca kaydedilir.
  assert.match(k, /if \(!rehberBekliyor \|\| !oyun \|\| A\.bekleyenKarar\(\) \|\| A\.ustCubuk\(\)\?\.sonuc \|\| oyun\.olay\.acikMi\(\) \|\| oyun\.pencere\.acikMi\(\)\) return;/);
  assert.match(k, /depo\?\.setItem\(REHBER_ANAHTARI, "1"\)/);
  assert.match(k, /bitti: \(odakIcerde\) => \{\s*rehberGoruldu\(\);/);
  assert.match(k, /if \(A\.bekleyenKarar\(\)\) return void \(rehberBekliyor = true\);/, "karar beklerken rehber ertelenir");
  assert.match(k, /setTimeout\(\(\) => kaldir\(el\), b\.sure \?\? \(telefonMu\(\) \? BILDIRIM_SURESI_DAR : BILDIRIM_SURESI\)\)/);
  // Nasıl oynanır penceresinden yeniden açılır.
  assert.match(kaynak["pencere.js"], /"data-is": "rehber-ac", onclick: \(\) => B\.rehberAc\(\)/);
  for (const d of ["tr", "en", "pl"]) {
    const sozluk = JSON.parse(readFileSync(join(OYUN, `dil/${d}.json`), "utf8"));
    assert.ok(sozluk["v2.rehber.adim.zaman"].includes("▷"), `${d}: zaman adımı düğmeyi gösterir`);
    // Rehberin andığı düğme ve başlıklar ekrandaki adlarıyla aynıdır.
    assert.ok(sozluk["v2.rehber.adim.sefer"].includes(sozluk["v2.harita.emir.sefer"]) && sozluk["v2.rehber.adim.sefer"].includes(sozluk["v2.hukum.ustun"]), `${d}: sefer adımı`);
    assert.ok(sozluk["v2.rehber.bittiNot"].includes(sozluk["v2.oneri.baslik"]), `${d}: son söz`);
    assert.ok(sozluk["v2.nasil.metin.amac"].includes(sozluk["v2.yol.baslik"]), `${d}: amaç`);
    assert.ok(sozluk["v2.nasil.metin.ordu"].includes(sozluk["v2.harita.emir.sefer"]), `${d}: ordu`);
    for (const x of ["ustun", "basabas", "zayif"]) assert.ok(sozluk["v2.nasil.metin.ordu"].includes(sozluk[`v2.hukum.${x}`]), `${d}: ordu, ${x}`);
  }
  // Adımlar oyunun hâline göredir: rehine Musa'nın seferi yoktur, Mehmed'in hepsi vardır.
  const { REHBER_ADIMLARI, rehberAdimlari } = await import(pathToFileURL(join(V2, "rehber.js")).href);
  const ac = async (sehzade) => {
    const A = await kur();
    A.yeniOyun({ sehzade, tohum: "rehber" });
    for (let n = 0; A.bekleyenKarar() && n < 10; n++) A.kararVer(A.bekleyenKarar().secenekler[0].id);
    return rehberAdimlari(A);
  };
  assert.deepEqual(await ac("mehmed"), [...REHBER_ADIMLARI]);
  assert.ok(!(await ac("musa")).includes("sefer"));
});

test("beş bölüm on paneli tam bir kez taşır; telefon ve masaüstü aynı düğmeleri gösterir", async () => {
  const { SEKMELER, BOLUMLER, bolumu } = await import(pathToFileURL(join(V2, "sekme.js")).href);
  assert.equal(BOLUMLER.length, 5);
  assert.deepEqual(BOLUMLER.flatMap((b) => b.paneller), SEKMELER.map((s) => s.id), "her panel bir bölümde, sırası aynı");
  for (const b of BOLUMLER) for (const p of b.paneller) assert.equal(bolumu(p).id, b.id);
  const s = kaynak["sekme.js"];
  assert.equal((s.match(/BOLUMLER\.map\(\(b\) => \{/g) ?? []).length, 2, "ray ve alt gezinti aynı listeden kurulur");
});

test("zafer yolu: ekrandaki koşullar motorun ana hedefiyle aynı sayıları verir", async () => {
  for (const sehzade of ["suleyman", "mehmed", "musa", "isa"]) {
    const A = await kur();
    A.yeniOyun({ sehzade, tohum: "yol" });
    const z = A.zaferYolu();
    const { veri, durum } = A.haritaGirdisi();
    const kosul = veri.sehzade[sehzade].anaHedef.kosul;
    assert.equal(z.kardesler.length, 3);
    assert.ok(z.kardesler.every((k) => k.id !== sehzade && k.hayatta));
    assert.equal(z.ana.gereken, MOTOR.OYUN_SONU.anaHedefMevsimi);
    const sayi = z.ana.satirlar.find((x) => x.tur === "sayi");
    assert.equal(sayi.gereken, kosul.sahipSayisi.enAz);
    assert.equal(sayi.n, MOTOR.bolgeleri(durum, sehzade).length);
    assert.equal(z.ana.satirlar.filter((x) => x.tur === "il").length, (kosul.sahip ?? []).length);
    assert.equal(Boolean(z.ana.satirlar.find((x) => x.tur === "mesruiyet")), Boolean(kosul.mesruiyetEnAz));
    // Koşulda ekranın bilmediği kalem kalmasın: biri eklenirse oyuncu eksik yol görür.
    assert.deepEqual(Object.keys(kosul).filter((x) => !["durum", "sahip", "sahipSayisi", "mesruiyetEnAz"].includes(x)), [], sehzade);
    assert.deepEqual([z.cokus.esik, z.cokus.sinir], [MOTOR.OYUN_SONU.cokusEsigi, MOTOR.OYUN_SONU.cokusMevsimi]);
  }
});

test("öneriler: en çok üç, hepsi bugün verilebilir; sefer önerisi ahit bozmaz ve gücü yeten ile gider", async () => {
  const { ONERI } = await import(pathToFileURL(join(V2, ADAPTOR)).href);
  let sefer = 0;
  for (const sehzade of ["suleyman", "mehmed", "musa", "isa"]) {
    const A = await kur();
    A.yeniOyun({ sehzade, tohum: "oneri" });
    assert.deepEqual(A.oneriler(), [], "karar beklerken öneri yok");
    for (let gun = 0; gun < 240 && !A.ustCubuk().sonuc; gun++) {
      for (let n = 0; A.bekleyenKarar() && n < 10; n++) A.kararVer(A.bekleyenKarar().secenekler[0].id);
      if (gun % 20 === 0 && !A.ustCubuk().sonuc) {
        const l = A.oneriler();
        assert.ok(l.length >= 1 && l.length <= ONERI.enCok, `${sehzade} ${gun}: ${l.length} öneri`);
        const isler = A.eylemListesi();
        for (const x of l) {
          if (x.eylem) assert.ok(isler.includes(x.eylem), `${x.tur}: verilebilir iş`);
          if (!x.il) continue;
          sefer++;
          assert.ok(isler.some((e) => e.tip === "sefer" && e.ham.hedef === x.il));
          assert.equal(A.orduBilgisi().ahitBozar(x.il), null);
          assert.ok(x.oran >= (x.hedefAd || x.tur === "kurtar" ? ONERI.hedefOrani : ONERI.seferOrani), `${x.il}: oran ${x.oran}`);
          assert.ok(A.ilEmirleri(x.il).some((e) => e.tip === "sefer"), "il kartında sefer düğmesi var");
        }
        // Öneri okumak oyunu değiştirmez.
        const once = JSON.stringify(A.hamDurum());
        A.oneriler();
        A.zaferYolu();
        assert.equal(JSON.stringify(A.hamDurum()), once);
      }
      A.ilerle();
    }
  }
  assert.ok(sefer > 0, "hiç sefer önerilmedi");
});

test("il kartı: emir verilemeyen her yabancı il nedenini söyler; verilebilen il söylemez", async () => {
  const A = await kur();
  A.yeniOyun({ sehzade: "mehmed", tohum: "engel" });
  assert.equal(A.ilEngeli("ankara").neden, "karar");
  for (let n = 0; A.bekleyenKarar() && n < 10; n++) A.kararVer(A.bekleyenKarar().secenekler[0].id);
  for (const il of A.iller()) {
    const emir = A.ilEmirleri(il.id).some((e) => ["sefer", "intikal"].includes(e.tip));
    assert.equal(A.ilEngeli(il.id) === null, emir || il.benim, il.id);
  }
  const hedef = A.eylemListesi().find((e) => e.tip === "sefer");
  assert.ok(hedef);
  assert.equal(A.oyna(hedef.ham).tamam, true);
  assert.equal(A.ilEngeli("edirne").neden, "yolda");
  assert.ok(A.ilEngeli("edirne").ad);
  // Süren kuşatma ve az asker: neden doğru söylenir, kuşatan kartında hücum düğmesi vardır.
  const kural = async (degistir) => {
    const B = await kur();
    B.yeniOyun({ sehzade: "mehmed", tohum: "engel" });
    for (let n = 0; B.bekleyenKarar() && n < 10; n++) B.kararVer(B.bekleyenKarar().secenekler[0].id);
    const d = structuredClone(B.hamDurum());
    degistir(d);
    B.durumYaz(d);
    return B;
  };
  assert.equal((await kural((d) => (d.sehzadeler.mehmed.asker = 3))).ilEngeli("ankara").neden, "asker");
  assert.equal((await kural((d) => (d.kusatmalar.ankara = { kim: "isa", ilerleme: 1, icerde: null }))).ilEngeli("ankara").neden, "baskasi");
  const K = await kural((d) => {
    d.kusatmalar.ankara = { kim: "mehmed", ilerleme: 1, icerde: null };
    d.sehzadeler.mehmed.konum = "ankara";
  });
  assert.equal(K.ilEngeli("ankara").neden, "kusatma");
  assert.ok(K.ilEmirleri("ankara").some((e) => e.tip === "hucum"));
  assert.equal(K.oneriler()[0].tur, "kusatma");
  assert.ok(!K.oneriler().some((x) => x.tur === "sefer"), "kuşatma sürerken başka sefer önerilmez");
  // Boğaz: Gelibolu'nun karşısındaki ordu, geçiş kapalıyken "komşu bir ile git" sözü duymaz.
  const { veri } = A.haritaGirdisi();
  const [bu, karsi] = Object.entries(veri.komsu).flatMap(([a, l]) => l.filter((k) => k.bogaz).map((k) => [a, k.id]))[0];
  const G = await kural((d) => {
    d.sehzadeler.mehmed.konum = bu;
    d.bolgeler[bu].sahip = "mehmed";
    delete d.bolgeler[bu].asi;
  });
  const engel = G.ilEngeli(karsi);
  assert.ok(engel === null || ["bogaz", "kale"].includes(engel.neden), `${bu} → ${karsi}: ${engel?.neden}`);
  const M_ = await kur();
  M_.yeniOyun({ sehzade: "musa", tohum: "engel" });
  for (let n = 0; M_.bekleyenKarar() && n < 10; n++) M_.kararVer(M_.bekleyenKarar().secenekler[0].id);
  assert.equal(M_.ilEngeli("edirne").neden, "rehine");
});

test("sıradan haber: rakibin gündelik işi balon olmaz; fetih, savaş ve oyuncuya dokunan her şey önemlidir", async () => {
  const { SIRADAN_HABERLER } = await import(pathToFileURL(join(V2, ADAPTOR)).href);
  for (const t of ["il_dustu", "sefer", "kusatma", "hucum", "baskent", "esir", "kardes_kani", "ahit", "ahit_bozuldu", "yuruyus", "dunya", "disguc_fetih", "varis", "son"]) assert.ok(!SIRADAN_HABERLER.has(t), t);
  const A = await kur();
  A.yeniOyun({ sehzade: "mehmed", tohum: "haber" });
  for (let gun = 0; gun < 200 && !A.ustCubuk().sonuc; gun++) {
    for (let n = 0; A.bekleyenKarar() && n < 10; n++) A.kararVer(A.bekleyenKarar().secenekler[0].id);
    A.ilerle();
  }
  const l = A.gunluk({ sinir: 400 });
  assert.ok(l.some((g) => g.siradan) && l.some((g) => !g.siradan));
  assert.ok(l.every((g) => !g.siradan || (g.kim !== "mehmed" && SIRADAN_HABERLER.has(g.tip))));
  // Balon olmayan ikinci küme: haritanın üstünde şeridi açılan il ve oyuncunun tamamladığı hedef (aynı söz iki kez yazılmaz).
  assert.match(kaynak["kabuk.js"], /const haberler = \(e\.yeniHaberler \?\? \[\]\)\.filter\(\(g\) => !g\.siradan && !\(SERITLI_HABERLER\.has\(g\.tip\) && seritli\.has\(g\.il\)\) && !\(g\.tip === "hedef" && g\.kim === ben\)\);/);
});

test("il kutusu haber balonlarının üstündedir; sahipsiz ilin kartı da sadedir (telefonda çift kart yok)", () => {
  const css = readFileSync(join(V2, "pencere.css"), "utf8");
  assert.match(css, /\.v2-ipucu-katmani \{[^}]*z-index: calc\(var\(--katman-bildirim\) \+ 1\);/);
  const tuval = readFileSync(join(OYUN, "arayuz/harita-tuval.js"), "utf8");
  assert.match(tuval, /toggleAttribute\("data-sade", Boolean\(\(!k \|\| k === b\.sahip\) && !kus && !iddia\.length && !saray\.length\)\)/);
  assert.match(tuval, /toggleAttribute\("data-olagan", Boolean\(\(!k \|\| k === b\.sahip\) && !kus && !iddia\.length\)\)/);
  const oyun = readFileSync(join(V2, "oyun.css"), "utf8");
  assert.match(oyun, /\n\.v2-harita \.h3-il-kart:is\(\[data-sade\], \[data-olagan\]\) \{\s*display: none;/, "sade ve olağan kart hiçbir ekranda ikinci kez yazmaz");
});

test("ortak canlılık katmanı (FETRET profili): rozet sayının üstünden çıkar, ekranda hiçbir şey uçuşmaz", () => {
  const profil = readFileSync(join(OYUN, "../shared/canlilik/fetret.js"), "utf8");
  assert.match(profil, /sel: "\.v2-kaynaklar \.v2-kaynak:not\(\[hidden\]\)", idAttr: "data-kaynak", value: "\.v2-kaynak-deger"/);
  assert.match(profil, /sel: "\.v2-mes\[data-mesruiyet\]", idAttr: "data-mesruiyet", value: "\.v2-mes-deger"/);
  // Üst çubuk bu sınıfları gerçekten üretir (profil onlara bağlı).
  assert.match(kaynak["ust-cubuk.js"], /v2-kaynak-deger/);
  assert.match(kaynak["ust-cubuk.js"], /v2-mes-deger/);
  // Yaprak, kar, çiçek ve toz kaldırıldı (22 Aralık 2026): strateji haritasında kir gibi duruyordu.
  assert.match(profil, /ambient: \[\],/);
  assert.ok(!/kind: "/.test(profil), "profilde uçuşan katman kalmamalı");
  // Tehlike uyarısı oyunun gerçek kuralını izler: dört halkanın ORTALAMASI çöküş çizgisine (10) yaklaşınca. Tek halkanın
  // düşüklüğü olağandır (Süleyman gazilerle 34'te başlar): "en düşük halka 30'un altında" kuralı ekranı sürekli
  // kırmızı attırıyordu.
  assert.ok(MOTOR.OYUN_SONU.cokusEsigi < 14, "uyarı eşiği çöküş çizgisinin üstünde olmalı");
  assert.match(profil, /return mean < 14 \? 0\.7 : mean < 20 \? 0\.35 : 0;/);
  assert.ok(!/Math\.min\(\.\.\.rings\) : 100/.test(profil), "tehlike en düşük halkaya bağlı olmamalı");
});

test("canlılık: harita canlı katmanı tıklanmaz, yürüyen orduyu üst katmanda çizmez, az harekette efekt yok", () => {
  const tuval = readFileSync(join(OYUN, "arayuz/harita-tuval.js"), "utf8");
  const css = readFileSync(join(OYUN, "arayuz/harita-tuval.css"), "utf8");
  assert.match(css, /\.ht-canli \{[^}]*pointer-events: none;/);
  assert.match(tuval, /if \(o\.yolda \|\| !gorunuyor\(o\.x, o\.y, 80 \* k\)\) continue;/);
  assert.match(tuval, /kok\.append\(dosemeKap, siyasiKap, ust\.kap, canliTuval, capaKap\)/);
  assert.match(tuval, /if \(az\) canli\.efekt\.length = 0;/);
  assert.match(tuval, /if \(ilerledi && !azHareketTercihi\(\)\)/, "yükleme ve yeni oyun efekt patlatmaz; az harekette efekt yok");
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

test("otomatik kayıt: karardan sonra yazılır, yeniden açılışta sürdürülür, oyun bitince silinir; yuvalara dokunmaz", async () => {
  const depo = bellekDepo();
  const A = await kur({ depo });
  assert.equal(A.otomatikKayit(), null, "oyun başlamadan otomatik kayıt yok");
  assert.equal(A.otomatikYukle().tamam, false, "kayıt yokken yükleme reddedilir");
  A.yeniOyun({ sehzade: "mehmed", tohum: "otomatik" });
  assert.equal(A.otomatikKayit(), null, "yeni oyun tek başına kayıt yazmaz: önceki oyunun kaydı ilk karara dek durur");
  const kararlar = oyna(A, { adim: A.yigin ? 120 : 6 });
  assert.ok(kararlar.length > 0, "sınama en az bir karar içermeli");
  const o = A.otomatikKayit();
  assert.ok(o && o.sehzade === "mehmed" && o.sehzadeAd && o.zaman, `otomatik kaydın özeti: ${JSON.stringify(o)}`);
  assert.ok(A.kayitlar().every((y) => !y.dolu), "otomatik kayıt oyuncunun yuvalarını doldurmaz");
  // Karar ya da mevsim sonu olmadan geçen günler kayda girmez; son karardan ya da mevsim sonundan beri durum aynıysa
  // kayıt bugünkü durumdur. Sayfa yeniden açılır (yeni bağdaştırıcı, aynı depo): kayıttan sürdürülür.
  const B = await kur({ depo });
  assert.deepEqual(B.otomatikKayit(), o, "yeni oturum aynı otomatik kaydı görür");
  assert.equal(B.oyunSonu(), null);
  assert.deepEqual(B.otomatikYukle(), { tamam: true });
  const kayittaki = JSON.parse(JSON.parse(depo.icerik["tariklab.fetret.v1.otomatik"]).yuk);
  assert.deepEqual(B.hamDurum(), kayittaki, "yüklenen durum kayıttaki durumdur");
  assert.equal(B.ustCubuk().sehzade.id, "mehmed");
  // Bozuk kayıt oyunu açmaz, hata döner.
  const bozuk = bellekDepo({ ...depo.icerik, "tariklab.fetret.v1.otomatik": "bozuk" });
  const C = await kur({ depo: bozuk });
  const r = C.otomatikYukle();
  assert.equal(r.tamam, false);
  assert.ok(r.hata, "bozuk kayıt açıklamalı hata döner");
  // Oyun bitince otomatik kayıt silinir ("sürdür" bitmiş oyunu önermez).
  oyna(B, { adim: 1e6, sinir: 1e6 });
  assert.ok(B.oyunSonu(), "oyun sonuna dek oynandı");
  assert.equal(B.otomatikKayit(), null, "biten oyunun otomatik kaydı kalmaz");
  assert.equal("tariklab.fetret.v1.otomatik" in depo.icerik, false);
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

test("oyun sonu görseli: zaferde kazananın tahtı, ölümde oyuncunun yası, öteki sonlarda fetret; yalnız çevrilmiş dosya", async () => {
  const A = await kur();
  const TUR = { zafer: "taht", olum: "yas", fetret: "fetret", yenilgi: "fetret" };
  let goruldu = 0;
  for (const oyuncu of ["suleyman", "mehmed", "musa", "isa"]) {
    A.yeniOyun({ sehzade: oyuncu, tohum: `son-gorsel-${oyuncu}` });
    for (const durum of Object.keys(TUR)) {
      A.hamDurum().sonuc = { durum, tur: 1, kazanan: durum === "zafer" ? "mehmed" : null };
      const kim = durum === "zafer" ? "mehmed" : oyuncu;
      const beklenen = `son.${kim}.${TUR[durum]}`;
      const gorsel = A.oyunSonu().gorsel;
      assert.equal(gorsel, cevrilmisSon.has(beklenen) ? beklenen : null, `${oyuncu} ${durum}`);
      if (gorsel) goruldu++;
    }
  }
  assert.ok(goruldu > 0, "çevrilmiş son görseli hiç seçilmedi");
});

test("harita girdisi ve ipuçları: ham durum haritaya geçer, il ve saray bilgisi düz nesnedir", async () => {
  const A = await kur();
  assert.equal(A.haritaGirdisi(), null, "oyun yokken harita girdisi yok");
  for (const oyuncu of ["suleyman", "mehmed", "musa", "isa"]) {
    A.yeniOyun({ sehzade: oyuncu, tohum: `harita-${oyuncu}` });
    const g = A.haritaGirdisi();
    const veri = A.hamVeri();
    assert.equal(g.durum, A.hamDurum(), "harita motorun durumunu olduğu gibi alır");
    assert.equal(g.veri, veri);
    assert.ok(g.acilisIli && veri.bolge[g.acilisIli], `${oyuncu}: açılış ili (${g.acilisIli})`);
    assert.deepEqual(g.sehzadeler.map((z) => z.id), veri.sehzadeSirasi);
    assert.ok(g.sehzadeler.every((z) => typeof z.ad === "string" && typeof z.hayatta === "boolean"));
    for (const [il, tur] of Object.entries(g.hedefler)) assert.ok(veri.bolge[il] && (tur === "intikal" || tur === "sefer"), `${il}: ${tur}`);
    for (const [il, duzey] of Object.entries(g.tehdit)) assert.ok(veri.bolge[il] && duzey !== "dusuk", `${il}: ${duzey}`);
    for (const il of veri.bolgeSirasi) {
      const b = A.ilBilgisi(il);
      assert.equal(b.ad, veri.bolge[il].ad);
      assert.ok(b.asi || b.sahipAd === null || typeof b.sahipAd === "string");
      assert.ok(Array.isArray(b.ordular));
    }
    assert.ok(veri.bolgeSirasi.some((il) => A.ilBilgisi(il).ordular.length), `${oyuncu}: haritada en az bir ordu`);
    const aktor = Object.keys(veri.aktor)[0];
    const u = A.ulkeBilgisi(aktor);
    assert.equal(u.ad, veri.aktor[aktor].ad);
    assert.ok(Number.isFinite(u.sadakat) && Array.isArray(u.konuklar));
  }
  assert.equal(A.ilBilgisi("yok-boyle-il"), null);
  assert.equal(A.ulkeBilgisi("yok-boyle-ulke"), null);
});

test("haritadan ordu emri: il emirleri hedeflerle aynıdır; karar beklerken boştur; emir yürüyüşü başlatır", async () => {
  const A = await kur();
  assert.deepEqual(A.ilEmirleri("ankara"), [], "oyun yokken emir yok");
  A.yeniOyun({ sehzade: "mehmed", tohum: "emir" });
  assert.ok(A.bekleyenKarar(), "açılışta karar bekler");
  for (const il of A.hamVeri().bolgeSirasi) assert.deepEqual(A.ilEmirleri(il), [], `${il}: karar beklerken emir yok`);
  while (A.bekleyenKarar()) A.kararVer(A.bekleyenKarar().secenekler[0].id);
  const g = A.haritaGirdisi();
  assert.equal(A.orduIli(), A.hamDurum().sehzadeler.mehmed.konum);
  let toplam = 0;
  for (const il of A.hamVeri().bolgeSirasi) {
    const emirler = A.ilEmirleri(il).filter((e) => e.tip === "sefer" || e.tip === "intikal");
    toplam += emirler.length;
    assert.equal(Boolean(emirler.length), Boolean(g.hedefler[il]), `${il}: emir yalnız hedef ilde`);
    for (const e of emirler) {
      assert.ok(e.tip === "sefer" || e.tip === "intikal");
      assert.equal(e.ham.hedef, il);
      assert.ok(e.gun > 0, `${il}: yürüyüş günü`);
      if (e.tip === "sefer") assert.ok(e.oran > 0, `${il}: güç oranı`);
    }
  }
  assert.ok(toplam > 0, "Mehmed'in açılışta en az bir hedefi var");
  // Ordunun durduğu ilde muhafız kolu emri de çıkar (yürüyüş değildir).
  assert.ok(A.ilEmirleri(A.orduIli()).some((e) => e.tip === "kolAyir"), "ordunun ilinde kol bırakma emri");
  const hedef = A.hamVeri().bolgeSirasi.find((il) => A.ilEmirleri(il).some((e) => e.tip === "sefer" || e.tip === "intikal"));
  const r = A.oyna(A.ilEmirleri(hedef).find((e) => e.tip === "sefer" || e.tip === "intikal").ham);
  assert.ok(r.tamam, r.hata);
  assert.equal(A.hamDurum().sehzadeler.mehmed.yuruyus?.hedef, hedef);
});

test("atlas ve soy ağacı: tarihî akışın her durağı sözlükte; bugünkü sahiplik durumla aynı; ağaç dört şehzadeyi yaş sırasıyla verir", async () => {
  const A = await kur();
  assert.equal(A.atlas(), null);
  assert.equal(A.soyAgaci(), null);
  A.yeniOyun({ sehzade: "suleyman", tohum: "atlas" });
  const veri = A.hamVeri();
  const sozluk = await oku("dil/tr.json");
  const at = A.atlas();
  assert.equal(at.levhalar.length, veri.akis.length);
  for (const l of at.levhalar) {
    assert.ok(sozluk[`v2.atlas.levha.${l.id}`], `atlas.levha.${l.id} sözlükte`);
    for (const [il, kim] of Object.entries(l.sahip)) assert.ok(veri.bolge[il] && veri.sehzade[kim], `${l.id}: ${il} → ${kim}`);
    assert.ok(l.hayatta.length > 0 && l.zaman);
  }
  assert.ok(at.levhalar[0].gecti, "ilk durak oyunun başıdır");
  for (const [il, kim] of Object.entries(at.bugun.sahip)) assert.equal(A.hamDurum().bolgeler[il].sahip, kim);
  const soy = A.soyAgaci();
  assert.deepEqual(soy.sehzadeler.map((z) => z.id), ["suleyman", "isa", "mehmed", "musa"]);
  assert.equal(soy.sehzadeler.filter((z) => z.oyuncu).length, 1);
  assert.equal(soy.ata.hayatta, true, "Bayezid oyun başında esirdir, hayattadır");
  assert.ok(soy.sehzadeler[0].cocuklar.some((c) => c.id === "orhan"), "Orhan, Süleyman'ın oğlu");
  assert.deepEqual(soy.kardesler.map((k) => k.id).sort(), ["fatma", "kasim"]);
  assert.equal(soy.sehzadeler.find((z) => z.id === "musa").durum, "emanet");
});

/** Bitiş ekranının dökümü: özet, sayılar, dört kardeşin sonu ve tarihle karşılaştırma her sonuçta dolu gelir. */
async function sonDokumunuSina(son, sehzade) {
  const { SON_OZETLERI, SON_SAYILARI, SON_KARDES_HALLERI, SON_FARKLARI, SON_FARK_SAYISI } = await import(pathToFileURL(join(V2, ADAPTOR)).href);
  assert.ok(SON_OZETLERI.includes(son.ozetTuru), `${sehzade}: özet türü ${son.ozetTuru}`);
  assert.ok(son.ozet.ad && son.ozet.zaman, `${sehzade}: özet cümlesinin adı ve zamanı`);
  for (const k of ["il", "asker", "akce"]) assert.ok(Number.isFinite(son.ozet[k]) && son.ozet[k] >= 0, `${sehzade}: ozet.${k}`);
  assert.ok(son.sayilar.length >= 5, `${sehzade}: sayılar`);
  for (const x of son.sayilar) assert.ok(SON_SAYILARI.includes(x.id) && Number.isFinite(x.n) && x.n >= 0, `${sehzade}: sayı ${x.id}`);
  assert.deepEqual(son.kardesler.map((k) => k.id).sort(), ["isa", "mehmed", "musa", "suleyman"]);
  assert.equal(son.kardesler.filter((k) => k.oyuncu).length, 1);
  for (const k of son.kardesler) {
    assert.ok(SON_KARDES_HALLERI.includes(k.hal), `${sehzade}: ${k.id} hali ${k.hal}`);
    assert.equal(k.hayatta, !["oldu", "olduren"].includes(k.hal), `${sehzade}: ${k.id} hayatta/hal tutarlı`);
    if (!k.hayatta) assert.ok(k.zaman, `${sehzade}: ${k.id} ölüm zamanı`);
    if (k.hal === "olduren") assert.ok(k.failAd, `${sehzade}: ${k.id} öldüreni`);
    // Tarih değişmez: Mehmed kazanır, öbür üçü ölür.
    assert.equal(k.tarihteKazandi, k.id === "mehmed");
    assert.equal(Boolean(k.tarihteOlum), k.id !== "mehmed");
    if (k.tarihteOlum) assert.ok(k.tarihteOlum.zaman && k.tarihteOlum.failAd, `${sehzade}: ${k.id} tarihteki sonu`);
  }
  assert.ok(son.tarih.kazananAd, `${sehzade}: tarihteki kazanan`);
  assert.ok(son.tarih.uygunluk.yuzde >= 0 && son.tarih.uygunluk.yuzde <= 100 && son.tarih.uygunluk.tutan <= son.tarih.uygunluk.toplam);
  assert.ok(son.tarih.farklar.length <= SON_FARK_SAYISI && son.tarih.kalan >= 0 && son.tarih.toprak >= 0);
  for (const f of son.tarih.farklar) assert.ok(SON_FARKLARI.includes(f.tur) && f.ad, `${sehzade}: sapma ${f.tur}`);
  assert.ok(son.tarih.epilog.length > 0 && son.tarih.epilog.every((e) => e.baslik && e.tarih && e.ozet), `${sehzade}: epilog`);
}

// Sürüm 1'in ilk yayını (K-121): Selanik Bizans'a geçince harita her güncellemede çöktü, oyun 1 Aralık 1402'de durdu.
// Açılış durumuyla sınanan harita bunu görmedi; burada bütün bir oyunun her mevsiminde haritanın okuduğu her şey okunur.
test("harita girdisi bütün bir oyun boyunca okunur: her mevsimde il durumu, il ve saray bilgisi, oyun sonu", async () => {
  const A = await kur();
  const veri = A.hamVeri();
  for (const sehzade of ["mehmed", "musa", "isa", "suleyman"]) {
    A.yeniOyun({ sehzade, tohum: `harita-oyun-${sehzade}` });
    let d = A.hamDurum();
    let adim = 0;
    let devlet = 0;
    for (; !d.sonuc && adim < 200; adim++) {
      d = MOTOR.botAdimi(d, veri);
      A.durumYaz(d);
      const g = A.haritaGirdisi();
      assert.ok(g && g.durum === A.hamDurum(), `${sehzade} adım ${adim}: harita girdisi`);
      const il = MOTOR.ilDurumu(g.durum, veri);
      devlet += il.filter((x) => x.kontrol.tur === "devlet").length;
      for (const id of veri.bolgeSirasi) {
        const b = A.ilBilgisi(id);
        assert.ok(b.asi || b.sahipAd === null || typeof b.sahipAd === "string", `${sehzade} adım ${adim}: ${id} sahibi`);
      }
      for (const id of Object.keys(veri.aktor)) assert.ok(A.ulkeBilgisi(id), `${sehzade} adım ${adim}: ${id}`);
    }
    assert.ok(d.sonuc, `${sehzade}: oyun ${adim} adımda bitmeli`);
    assert.ok(A.oyunSonu()?.durum, `${sehzade}: oyun sonu okunur`);
    await sonDokumunuSina(A.oyunSonu(), sehzade);
    if (sehzade !== "suleyman") assert.ok(devlet > 0, `${sehzade}: oyunda şehzade olmayan sahipli il (Bizans'ın Selanik'i) görülmeli`);
  }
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
    await sonDokumunuSina(son, sehzade);
    assert.equal(A.ilerle().hata, "Oyun bitti.");
    assert.ok(kararlar.length > 0);
  }
});

test("harita yazılarının çevirisi (veri/ceviri/en|pl.json > harita.adlar): her anahtar haritadaki bir Türkçe addır; adaptör sözlüğü ve illerin Türkçe adını verir", async () => {
  const H = await oku("veri/harita-v3.json");
  // Haritada geçen bütün adlar: harita verisindeki her `ad` ve `kisa` dizgisi.
  const adlar = new Set();
  const gez = (o) => {
    if (!o || typeof o !== "object") return;
    for (const [k, v] of Object.entries(o)) {
      if ((k === "ad" || k === "kisa") && typeof v === "string") adlar.add(v);
      else gez(v);
    }
  };
  gez(H);
  for (const dil of ["en", "pl"]) {
    const cv = await oku(`veri/ceviri/${dil}.json`);
    const sozluk = cv.harita?.adlar;
    assert.ok(sozluk && Object.keys(sozluk).length >= 40, `${dil}: harita adları sözlüğü`);
    for (const [tr, ceviri] of Object.entries(sozluk)) {
      assert.ok(adlar.has(tr), `${dil}: "${tr}" haritada geçen bir ad değil (yazım değişmiş olabilir)`);
      assert.ok(typeof ceviri === "string" && ceviri.trim() && ceviri !== tr, `${dil}: "${tr}" çevirisi boş ya da Türkçesiyle aynı`);
    }
    // Denizler, boğazlar, İstanbul ve komşu devletler çevrilmiş olmalı: harita yarı Türkçe kalmasın.
    for (const tr of ["Karadeniz", "Ege Denizi", "Akdeniz", "Çanakkale Boğazı", "İstanbul Boğazı", "İstanbul", "Bizans", "Eflak", "Sırbistan", "Macaristan", "Memlûkler"]) assert.ok(sozluk[tr], `${dil}: ${tr} çevrilmeli`);
    // Adaptör: sözlük ve illerin Türkçe kısa adı (il ile merkez şehri aynı adı taşıyor mu, dilden bağımsız anlaşılsın).
    const A = await kur({ sorgu: `?dil=${dil}` });
    const ha = A.haritaAdlari();
    assert.deepEqual(ha.adlar, sozluk);
    assert.equal(ha.ilAsil.dimetoka, "Dimetoka");
    assert.notEqual(A.hamVeri().bolge.dimetoka.kisa, "Dimetoka", `${dil}: il adı çevrilmiş`);
  }
  const T = await kur({ sorgu: "?dil=tr" });
  assert.equal(T.haritaAdlari().adlar, null, "Türkçede sözlük yok: adlar olduğu gibi yazılır");
  // Büyük harf etkin dilin kuralıyla yapılır; şehzadenin kısa adında unvan üç dilde de atılır.
  const tuval = readFileSync(join(OYUN, "arayuz/harita-tuval.js"), "utf8");
  assert.ok(!/toLocaleUpperCase\("tr"\)/.test(tuval), 'harita-tuval.js: toLocaleUpperCase("tr") kalmamalı ("Byzantium" → "BYZANTİUM" olur)');
  const guc = readFileSync(join(OYUN, "arayuz/harita-v3-guc.js"), "utf8");
  assert.match(guc, /Çelebi\|Czelebi\|Emir/);
  // Ekran okuyucu adları da çevrilir: saray çapaları ve İstanbul çapası Türkçe adı ham yazmaz.
  assert.ok(!/capaKur\(\s*u\.gorunenAd/.test(tuval) && !/\(Bizans\)`/.test(tuval), "harita-tuval.js: çapa adları adCevir'den geçmeli");
});

test("oyun sonu, alçak ekran (yatay telefon): sahne üste yaslanır ve yazı kayarken yerinde durur", () => {
  // Oyun sonu dökümü ekrandan uzundur; sahne ortalanınca katın ortasına (ekranın çok altına) düşüyor, sol sütun boş
  // kalıyordu.
  const css = readFileSync(join(V2, "pencere.css"), "utf8");
  const blok = css.slice(css.indexOf("  .v2-olay-son.v2-olay-sahneli {"), css.indexOf("/* Yatay telefon: sahne sütunu daralır"));
  assert.match(blok, /align-items: start;/);
  assert.match(blok, /\.v2-olay-son\.v2-olay-sahneli > \.v2-olay-bant \{\s*position: sticky;\s*top: 0;/);
  assert.ok(!/align-items: center;/.test(blok));
});

test("içerik çevirisi (veri/ceviri/en|pl.json): her metin verideki bir metin alanına düşer; dil seçilince yüklenir", async () => {
  const { icerikCevirisiUygula } = await import(pathToFileURL(join(V2, ADAPTOR)).href);
  const yapraklar = (o) => (typeof o === "string" ? 1 : o && typeof o === "object" ? Object.entries(o).reduce((t, [k, v]) => t + (k.startsWith("_") ? 0 : yapraklar(v)), 0) : 0);
  for (const dil of ["en", "pl"]) {
    const cv = await oku(`veri/ceviri/${dil}.json`);
    const hedef = { oyun: await oku("veri/oyun_verisi.json"), tarih: await oku("veri/tarih_verisi.json"), kartlar: await oku("veri/kartlar.json") };
    // Kararlarda yalnız `soz` çevrilir: kimlik, düğme adı (sözlükte) ve sayılar dokunulmadan kalır.
    const kararIskeleti = (k) => JSON.stringify(k.map(({ soz, ...geri }) => geri));
    const once = kararIskeleti(hedef.oyun.kararlar);
    const sozOnce = hedef.oyun.kararlar.map((k) => k.soz);
    // (`harita` bölümü veriye bindirilmez: harita yazılarının sözlüğüdür, aşağıdaki test sınar.)
    const { harita: _harita, ...icerik } = cv;
    assert.equal(icerikCevirisiUygula(hedef, cv), yapraklar(icerik), `${dil}: çevirideki her metin verideki bir metin alanına yazılmalı (yanlış kimlik ya da alan yok)`);
    assert.equal(kararIskeleti(hedef.oyun.kararlar), once, "çevrilmeyen alanlar değişmez");
    hedef.oyun.kararlar.forEach((k, i) => assert.notEqual(k.soz, sozOnce[i], `${dil}: ${k.id} karar sözü çevrilmeli`));
    assert.deepEqual(hedef.oyun.sehzadeler.map((s) => s.id), ["suleyman", "mehmed", "musa", "isa"], "kimlikler ve sıra değişmez");
    // Adlar kayıttaki (tarih_verisi karakterler) ad.<dil> biçimiyle aynı: kendi adıyla kayıtlı şehzadeler ve hane üyeleri.
    const kayit = Object.fromEntries((await oku("veri/tarih_verisi.json")).karakterler.map((k) => [k.id, k.ad]));
    for (const s of hedef.oyun.sehzadeler) assert.equal(s.ad, kayit[`kisi.${s.tarihRef}`][dil], `${dil}: ${s.id} adı`);
    // Çevrilmiş veri motorun bütün sınırlarından geçmeli (ör. saray dili satırları en çok 140 karakter): yoksa oyun o dilde açılmaz.
    const { veriHazirla } = await import(pathToFileURL(join(OYUN, "motor/veri.js")).href);
    assert.doesNotThrow(() => veriHazirla(hedef), `${dil}: çevrilmiş veri doğrulanmalı`);
  }
  try {
    const A = await kur({ sorgu: "?dil=pl" });
    assert.equal(A.senaryolar().liste.find((s) => s.id === "tarihi").ad, "Scenariusz historyczny");
  } finally {
    await kur({ sorgu: "?dil=tr" });
  }
  const T = await kur();
  assert.equal(T.senaryolar().liste.find((s) => s.id === "tarihi").ad, "Tarihî Senaryo", "Türkçe veri dokunulmadan kalır");
});

test("site servis çalışanı FETRET modüllerini ağ öncelikli verir; sayfa eski çalışandan geçişte bir kez yenilenir", () => {
  const sc = readFileSync(join(KOK, "public/sw.js"), "utf8");
  const liste = sc.slice(sc.indexOf("const MODULE_GAME_PATHS = ["), sc.indexOf("];", sc.indexOf("const MODULE_GAME_PATHS = [")));
  assert.ok(liste.includes('"/games/fetret/"'), "/games/fetret/ ağ öncelikli listede olmalı");
  const surum = Number(/const CACHE = "cete-offline-v(\d+)";/.exec(sc)?.[1]);
  assert.ok(surum >= 9, "önbellek sürümü FETRET eklenirken artırıldı (v9)");
  assert.ok(sc.indexOf("if (isModuleGameAsset(url))") < sc.indexOf("if (isAsset(url))"), "ağ öncelikli dal bayat dalından önce gelir");
  const sayfa = readFileSync(join(V2, "index.html"), "utf8");
  const koruma = sayfa.indexOf("controllerchange");
  assert.ok(koruma > 0 && koruma < sayfa.indexOf('<script type="module"'), "geçiş koruması modül betiğinden önce çalışır");
  assert.match(sayfa, /sessionStorage\.setItem\(YENILENDI/, "yenileme oturumda en çok bir kez");
  assert.match(sayfa, /localStorage\.setItem\(YERLESTI/, "v9 yerleşince koruma kapanır");
});
