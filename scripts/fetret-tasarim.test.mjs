// FETRET tasarım sistemi (Aşama 2a) testleri: jetonlar ve kontrast, yazı tipleri ve glifler, simge kümesi,
// sancak simgeleri, süsler, dokular, lisans kaydı. Oyun kuralına dokunmaz; yalnız dosyaları okur.
// Dayanak: docs/fetret/BRIEF.md §8, §11.3, §12.4; docs/fetret/05-ui-kilavuzu.md §2-4; docs/fetret/LICENSES.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { adKaydi, cmapKodlari, ozellikEtiketleri, woff2Tablolari } from "./fetret-yazi-oku.mjs";
import { kumeKur } from "./fetret-ikon-derle.mjs";

const KOK = fileURLToPath(new URL("..", import.meta.url));
const OYUN = join(KOK, "public/games/fetret");
const VARLIK = join(OYUN, "varlik");
const oku = (yol) => readFileSync(yol, "utf8");

// ---------------------------------------------------------------------------------------------------------------
// Jetonlar
// ---------------------------------------------------------------------------------------------------------------
const CSS = oku(join(OYUN, "tasarim/jetonlar.css"));

/** İlk :root bloğundaki (ya da `secici` ile başlayan ilk bloktaki) özel özellikleri okur (medya sorgusu içindekiler hariç). */
function jetonlar(css, secici = /^:root\s*\{/m) {
  const bas = css.search(secici);
  assert.ok(bas >= 0, `${secici} bloğu yok`);
  let derinlik = 0;
  let son = bas;
  for (let i = css.indexOf("{", bas); i < css.length; i++) {
    if (css[i] === "{") derinlik++;
    else if (css[i] === "}" && --derinlik === 0) {
      son = i;
      break;
    }
  }
  const govde = css.slice(bas, son).replace(/\/\*[\s\S]*?\*\//g, "");
  const j = {};
  for (const [, ad, deger] of govde.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) j[ad] = deger.trim();
  return j;
}
const J = jetonlar(CSS);
// Gece teması (arayüz v2, K-142): jetonlar.css'in üstüne biner; `.v2-kagit` içinde belge renkleri geri gelir.
const GECE = oku(join(OYUN, "tasarim/gece.css"));
const GECE_EZEN = jetonlar(GECE);
const KAGIT_EZEN = jetonlar(GECE, /^\.v2-kagit\s*\{/m);
const JG = { ...J, ...GECE_EZEN };
const JK = { ...JG, ...KAGIT_EZEN };

function coz(ad, j = J, gorulen = new Set()) {
  assert.ok(ad in j, `${ad} tanımlı değil`);
  assert.ok(!gorulen.has(ad), `${ad} döngüsel`);
  gorulen.add(ad);
  const d = j[ad];
  const v = d.match(/^var\((--[\w-]+)\)$/);
  return v ? coz(v[1], j, gorulen) : d;
}

function renk(ad, j = J) {
  const d = coz(ad, j);
  assert.match(d, /^#[0-9a-f]{6}$/, `${ad} = ${d} altı haneli küçük harf hex değil`);
  return d;
}

const kanal = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function parlaklik(hex) {
  const [r, g, b] = kanal(hex).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function oran(a, b) {
  const [x, y] = [parlaklik(a), parlaklik(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
/** a rengini b üstüne `pay` oranında karıştırır (haritadaki dolgu karışımı). */
function karistir(a, b, pay) {
  const [x, y] = [kanal(a), kanal(b)];
  return "#" + x.map((v, i) => Math.round(v * pay + y[i] * (1 - pay)).toString(16).padStart(2, "0")).join("");
}

const PARSOMEN_ZEMINLER = ["--zemin-panel", "--zemin-kart", "--zemin-girdi"];

// [yazı, zeminler, en düşük oran, neden]
const METIN_CIFTLERI = [
  ["--metin", PARSOMEN_ZEMINLER],
  ["--metin", ["--zemin-vurgu"]],
  ["--metin-ikincil", PARSOMEN_ZEMINLER],
  ["--metin-baslik", PARSOMEN_ZEMINLER],
  ["--metin-baglanti", PARSOMEN_ZEMINLER],
  ["--metin-alternatif", PARSOMEN_ZEMINLER],
  ["--metin-koyu-zemin", ["--zemin-koyu", "--zemin-koyu-2"]],
  ["--metin-koyu-zemin-ikincil", ["--zemin-koyu"]],
  ["--metin-baslik-koyu-zemin", ["--zemin-koyu"]],
  ...["sangar", "zumrut", "cini", "safran", "yaldiz", "turkuaz", "mor"].map((r) => [`--renk-${r}-metin`, PARSOMEN_ZEMINLER]),
  ...["suleyman", "mehmed", "musa", "isa"].map((s) => [`--sehzade-${s}-metin`, PARSOMEN_ZEMINLER]),
  ["--etki-arti", PARSOMEN_ZEMINLER],
  ["--etki-eksi", PARSOMEN_ZEMINLER],
  ["--etki-olasilik", PARSOMEN_ZEMINLER],
  ["--etki-arti-koyu-zemin", ["--ipucu-zemin", "--zemin-koyu"]],
  ["--etki-eksi-koyu-zemin", ["--ipucu-zemin", "--zemin-koyu"]],
  ["--etki-olasilik-koyu-zemin", ["--ipucu-zemin", "--zemin-koyu"]],
  ["--ipucu-metin", ["--ipucu-zemin"]],
  ["--dugme-birincil-metin", ["--dugme-birincil-zemin"]],
  ["--dugme-tehlike-metin", ["--dugme-tehlike-zemin"]],
  ["--dugme-koyu-metin", ["--dugme-koyu-zemin"]],
  ["--uyari-metin", ["--uyari-zemin"]],
  ["--deniz-yazi", ["--deniz-derin", "--deniz-orta"]],
  ["--harita-yazi", ["--harita-kara"]],
  ["--harita-yazi-ikincil", ["--harita-kara"]],
];

// Metin dışı: arayüz sınırı ve odak halkası (WCAG 1.4.11), ≥ 3:1.
const SINIR_CIFTLERI = [
  ["--cizgi", PARSOMEN_ZEMINLER],
  ["--odak-renk", PARSOMEN_ZEMINLER],
  ["--odak-renk-koyu-zemin", ["--zemin-koyu", "--zemin-koyu-2"]],
  ["--dugme-birincil-kenar", PARSOMEN_ZEMINLER],
  ["--dugme-ikincil-kenar", PARSOMEN_ZEMINLER],
];

test("jetonlar: palet BRIEF §8.2 ile birebir, her renk geçerli hex", () => {
  const BRIEF = {
    "--renk-parsomen-acik": "#ebddba",
    "--renk-parsomen-orta": "#d8c497",
    "--renk-parsomen-koyu": "#bfa877",
    "--renk-murekkep": "#2a1b10",
    "--renk-sepya": "#5a4129",
    "--renk-lacivert-derin": "#16324a",
    "--renk-lacivert-orta": "#24506b",
    "--renk-turkuaz-sig": "#3f7a89",
    "--renk-dalga": "#8db3b8",
    "--renk-yaldiz": "#b8923a",
    "--renk-yaldiz-acik": "#d9b65e",
    "--renk-sangar": "#9c3326",
    "--renk-zumrut": "#2f6b52",
    "--renk-cini": "#2b5f94",
    "--renk-safran": "#c98a2b",
  };
  for (const [ad, hex] of Object.entries(BRIEF)) assert.equal(renk(ad), hex, ad);
  assert.equal(renk("--sehzade-suleyman"), BRIEF["--renk-sangar"]);
  assert.equal(renk("--sehzade-mehmed"), BRIEF["--renk-cini"]);
  assert.equal(renk("--sehzade-musa"), BRIEF["--renk-zumrut"]);
  assert.equal(renk("--sehzade-isa"), BRIEF["--renk-safran"]);
  for (const ad of Object.keys(J)) if (/^--(renk|dis|rampa|arazi)-/.test(ad)) renk(ad);
});

test("kontrast: her yazı/zemin çifti WCAG AA (≥ 4,5:1)", () => {
  const dusuk = [];
  for (const [yazi, zeminler] of METIN_CIFTLERI)
    for (const zemin of zeminler) {
      const o = oran(renk(yazi), renk(zemin));
      if (o < 4.5) dusuk.push(`${yazi} / ${zemin} = ${o.toFixed(2)}`);
    }
  assert.deepEqual(dusuk, []);
});

test("kontrast: arayüz sınırları ve odak halkası ≥ 3:1", () => {
  const dusuk = [];
  for (const [cizgi, zeminler] of SINIR_CIFTLERI)
    for (const zemin of zeminler) {
      const o = oran(renk(cizgi), renk(zemin));
      if (o < 3) dusuk.push(`${cizgi} / ${zemin} = ${o.toFixed(2)}`);
    }
  assert.deepEqual(dusuk, []);
});

test("gece teması (arayüz v2): yazılar ≥ 4,5:1, sınırlar, odak ve şehzade tonları ≥ 3:1; kâğıt belgede de", () => {
  const KOYU = ["--zemin-panel", "--zemin-kart", "--zemin-girdi", "--zemin-koyu"];
  const KAGIT = ["--zemin-panel", "--zemin-kart", "--zemin-girdi"];
  const SEHZADE = ["suleyman", "mehmed", "musa", "isa"];
  const dusuk = [];
  const bak = (etiket, j, sinir, ciftler) => {
    for (const [on, arkalar] of ciftler)
      for (const arka of arkalar) {
        const o = oran(renk(on, j), renk(arka, j));
        if (o < sinir) dusuk.push(`${etiket}: ${on} / ${arka} = ${o.toFixed(2)} < ${sinir}`);
      }
  };
  bak("gece yazı", JG, 4.5, [
    ...["--metin", "--metin-ikincil", "--metin-baslik", "--metin-baglanti", "--metin-alternatif", "--renk-varak", "--etki-arti", "--etki-eksi", "--etki-olasilik"].map((ad) => [ad, KOYU]),
    ...SEHZADE.map((s) => [`--sehzade-${s}-metin`, KOYU]),
    ["--dugme-birincil-metin", ["--dugme-birincil-zemin", "--renk-varak"]],
    ["--dugme-tehlike-metin", ["--dugme-tehlike-zemin"]],
    ["--dugme-ikincil-metin", KOYU],
    ["--dugme-koyu-metin", ["--dugme-koyu-zemin"]],
    ["--uyari-metin", ["--uyari-zemin"]],
    ["--ipucu-metin", ["--ipucu-zemin"]],
  ]);
  bak("gece sınır", JG, 3, [
    ["--cizgi", ["--zemin-panel", "--zemin-kart", "--zemin-koyu"]],
    ["--dugme-ikincil-kenar", ["--zemin-panel", "--zemin-kart", "--zemin-koyu"]],
    ["--odak-renk", KOYU],
    ["--renk-yaldiz-acik", KOYU],
    ...SEHZADE.map((s) => [`--sehzade-${s}-canli`, ["--zemin-koyu", "--zemin-panel", "--renk-gece-deniz"]]),
  ]);
  bak("kâğıt yazı", JK, 4.5, ["--metin", "--metin-ikincil", "--metin-baslik", "--metin-baglanti", "--metin-alternatif", "--etki-arti", "--etki-eksi", "--etki-olasilik", "--dugme-ikincil-metin"].map((ad) => [ad, KAGIT]));
  bak("kâğıt sınır", JK, 3, [
    ["--cizgi", KAGIT],
    ["--odak-renk", KAGIT],
    ["--dugme-ikincil-kenar", KAGIT],
  ]);
  assert.deepEqual(dusuk, []);
});

test("gece teması: yalnız bilinen jetonları ezer, ham renk yalnız palettedir, eski arayüz yüklemez", () => {
  // Yeni adlar burada sayılır; öbür her ad jetonlar.css'te vardır (yanlış yazılan jeton sessizce boşa düşmesin).
  const YENI = new Set(["--cizgi-varak", "--kapak-yer-tutucu", ...["suleyman", "mehmed", "musa", "isa"].map((s) => `--sehzade-${s}-canli`)]);
  const bilinmeyen = Object.keys(GECE_EZEN).filter((ad) => !(ad in J) && !YENI.has(ad) && !/^--renk-(murdum|gece|varak|safran-acik|mor-acik)/.test(ad));
  assert.deepEqual(bilinmeyen, []);
  assert.deepEqual(Object.keys(KAGIT_EZEN).filter((ad) => !(ad in JG)), []);
  const hamHex = Object.entries(GECE_EZEN).filter(([ad, d]) => /#[0-9a-f]{3,8}\b/i.test(d) && !/^--(renk|sehzade)-/.test(ad) && ad !== "--kapak-yer-tutucu");
  assert.deepEqual(hamHex, []);
  assert.deepEqual(Object.entries(KAGIT_EZEN).filter(([, d]) => /#[0-9a-f]{3,8}\b/i.test(d)), []);
  // Koyu zeminde beyaz saç çizgisi ve saf siyah gölge yok.
  for (const ad of ["--golge-1", "--golge-2", "--golge-pencere"]) assert.doesNotMatch(JG[ad], /rgb\(0 0 0|#000|black/);
  // Yazı: gövde ≥ 16 px, etiket ≥ 13 px (Alegreya Sans'ın küçük harfi alçaktır).
  const enKucuk = (ad) => Number(GECE_EZEN[ad].match(/^clamp\(([\d.]+)rem,/)[1]) * 16;
  assert.ok(enKucuk("--boy-govde") >= 16 && enKucuk("--boy-kucuk") >= 15 && enKucuk("--boy-etiket") >= 13);
  // ?v2=0 (eski arayüz) bu temayı yüklemez.
  assert.ok(!oku(join(OYUN, "index.html")).includes("gece.css"));
});

test("kontrast: yaldız, safran ve turkuaz parşömen üstünde yazı rengi olamaz (05-ui-kilavuzu §2.1)", () => {
  const yasak = new Set(["#b8923a", "#d9b65e", "#c98a2b", "#3f7a89"]);
  for (const ad of Object.keys(J)) {
    if (!/^--(metin|etki|harita-yazi)(-|$)/.test(ad) || /koyu-zemin/.test(ad) || ad === "--harita-yazi-hale") continue;
    if (/^--harita-yazi-(en-kucuk|il|ulke|deniz)$/.test(ad)) continue;
    assert.ok(!yasak.has(renk(ad)), `${ad} yaldız/safran/turkuaz`);
  }
});

test("kontrast: haritada mürekkep il adı, şehzade ve dış güç dolgusu parşömenle karışınca da okunur", () => {
  // Harita dolguyu parşömenle karıştırarak boyar (bugün %42-45); adlar mürekkep ve kâğıt halesiyle yazılır.
  // Hale olmadan da ≥ 4,5 isteyen sınır: karışım payı %40.
  const zemin = renk("--harita-kara");
  const yazi = renk("--harita-yazi");
  const dusuk = [];
  for (const ad of Object.keys(J).filter((a) => /^--(sehzade-(suleyman|mehmed|musa|isa)|dis-[\w-]+)$/.test(a))) {
    const o = oran(yazi, karistir(renk(ad), zemin, 0.4));
    if (o < 4.5) dusuk.push(`${ad} %40 = ${o.toFixed(2)}`);
  }
  assert.deepEqual(dusuk, []);
});

test("jetonlar: ölçek, boşluk, dokunma, hareket ve katman jetonları tanımlı; gövde ≥ 15 px, etiket ≥ 12 px", () => {
  const GEREKLI = [
    "--yazi-baslik", "--yazi-govde", "--boy-etiket", "--boy-kucuk", "--boy-govde", "--boy-ara-baslik", "--boy-baslik",
    "--boy-dev", "--satir-govde", "--bosluk-1", "--bosluk-7", "--yaricap-2", "--golge-pencere", "--dokunma",
    "--ikon", "--portre-hud", "--sure-kisa", "--egri", "--katman-pencere", "--guvenli-ust", "--odak-halka",
    "--desen-suleyman", "--desen-mehmed", "--desen-musa", "--desen-isa", "--doku-parsomen-acik", "--doku-deniz",
    "--deniz-su-cizgisi-1", "--harita-yazi-en-kucuk", "--rampa-sadakat-50",
  ];
  for (const ad of GEREKLI) assert.ok(ad in J, `${ad} eksik`);
  const enKucuk = (ad) => {
    const m = J[ad].match(/^clamp\(([\d.]+)rem,/);
    assert.ok(m, `${ad} clamp(rem, …) değil`);
    return Number(m[1]) * 16;
  };
  assert.ok(enKucuk("--boy-govde") >= 15, "gövde < 15 px");
  assert.ok(enKucuk("--boy-etiket") >= 12, "etiket < 12 px");
  assert.equal(J["--dokunma"], "44px");
  assert.ok(Number.parseFloat(J["--harita-yazi-en-kucuk"]) >= 11, "harita yazısı < 11 px");
  assert.match(J["--yazi-govde"], /^"Spectral",/);
  assert.match(J["--yazi-baslik"], /^"Cormorant Garamond",/);
  // Azaltılmış hareket ve yüksek kontrast tercihleri karşılanır.
  assert.match(CSS, /@media \(prefers-reduced-motion: reduce\)\s*\{\s*:root\s*\{[^}]*--sure-kisa:\s*0ms/);
  assert.match(CSS, /@media \(prefers-contrast: more\)\s*\{\s*:root\s*\{[^}]*--metin-ikincil:\s*var\(--renk-murekkep\)/);
  // Saf siyah gölge yok.
  for (const ad of ["--golge-1", "--golge-2", "--golge-pencere"]) assert.doesNotMatch(J[ad], /rgb\(0 0 0|#000|black/);
});

// ---------------------------------------------------------------------------------------------------------------
// Yazı tipleri
// ---------------------------------------------------------------------------------------------------------------
const YAZI = join(VARLIK, "yazi");
const TR = "ğĞıİşŞçÇöÖüÜâÂîÎûÛ";
const PL = "ąĄćĆęĘłŁńŃóÓśŚźŹżŻ";
const NOKTALAMA = "–—‘’“”„…·×−←→%«»";

test("yazı tipleri: @font-face yalnız depodaki woff2'leri gösterir, font-display: swap, dış adres yok", () => {
  const oku_ = (css) => [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1]);
  assert.equal(oku_(CSS).length, 5);
  assert.equal(oku_(GECE).length, 6);
  for (const y of [...oku_(CSS), ...oku_(GECE)]) {
    assert.match(y, /font-display:\s*swap/);
    const url = y.match(/url\("([^"]+)"\)\s*format\("woff2"\)/);
    assert.ok(url, "src woff2 değil");
    assert.match(url[1], /^\.\.\/varlik\/yazi\/[\w-]+\.woff2$/);
    assert.ok(existsSync(join(OYUN, "tasarim", url[1])), `${url[1]} yok`);
  }
  for (const dosya of ["jetonlar.css", "gece.css", "desen.js", "ikon.js"])
    assert.doesNotMatch(oku(join(OYUN, "tasarim", dosya)).replace(/http:\/\/www\.w3\.org\/2000\/svg/g, ""), /https?:\/\//);
});

test("yazı tipleri: Türkçe ve Lehçe harfler, noktalama; tabular rakam, küçük büyük harf ve Türkçe yerel ayar", () => {
  const dosyalar = readdirSync(YAZI).filter((f) => f.endsWith(".woff2"));
  assert.deepEqual(dosyalar.sort(), [
    "alegreya-400-italik.woff2",
    "alegreya-400.woff2",
    "alegreya-700.woff2",
    "alegreya-sans-400.woff2",
    "alegreya-sans-500.woff2",
    "alegreya-sans-700.woff2",
    "cormorant-garamond-600.woff2",
    "cormorant-garamond-700.woff2",
    "spectral-400-italik.woff2",
    "spectral-400.woff2",
    "spectral-600.woff2",
  ]);
  // Her arayüz yalnız kendi ailesini indirir: v2 Alegreya'yı, eski arayüz (?v2=0) Spectral ile Cormorant'ı.
  const toplam = { v2: 0, eski: 0 };
  for (const f of dosyalar) {
    const ham = readFileSync(join(YAZI, f));
    toplam[f.startsWith("alegreya") ? "v2" : "eski"] += ham.length;
    assert.ok(ham.length <= 60 * 1024, `${f} ${ham.length} bayt > 60 KB`);
    const t = woff2Tablolari(ham);
    const kodlar = cmapKodlari(t.cmap);
    const eksik = [...(TR + PL + NOKTALAMA + "0123456789")].filter((c) => !kodlar.has(c.codePointAt(0)));
    assert.deepEqual(eksik, [], `${f} glif eksik`);
    const gsub = ozellikEtiketleri(t.GSUB);
    for (const o of ["tnum", "lnum", "locl", "smcp"]) assert.ok(gsub.includes(o), `${f} GSUB ${o} yok`);
    assert.ok(ozellikEtiketleri(t.GPOS).includes("kern"), `${f} kern yok`);
    // OFL: lisans adı yazı tipinin içinde de yazılı, aile adı değiştirilmemiş.
    assert.match(adKaydi(t.name, 13) ?? "", /SIL Open Font License/);
    const aile = adKaydi(t.name, 16) ?? adKaydi(t.name, 1);
    assert.ok(/^(Alegreya|Alegreya Sans|Spectral|Cormorant Garamond)( |$)/.test(aile), `${f} aile adı ${aile}`);
  }
  for (const [ad, bayt] of Object.entries(toplam)) assert.ok(bayt <= 200 * 1024, `${ad} yazı tipleri toplamı ${bayt} bayt > 200 KB`);
});

test("yazı tipleri: OFL metni yanında, ayrılmış ad (Reserved Font Name) yok", () => {
  for (const f of ["OFL-Alegreya.txt", "OFL-AlegreyaSans.txt", "OFL-Spectral.txt", "OFL-CormorantGaramond.txt"]) {
    const metin = oku(join(YAZI, f));
    assert.match(metin, /SIL OPEN FONT LICENSE Version 1\.1/);
    // Alt küme alınmış (değiştirilmiş) sürüm ayrılmış adı taşıyamaz; ayrılmış ad olmadığını doğrula.
    assert.doesNotMatch(metin.split("-----")[0], /Reserved Font Name/i, `${f}: ayrılmış ad var`);
  }
});

// ---------------------------------------------------------------------------------------------------------------
// SVG güvenliği ve biçimi (simge, sancak, süs)
// ---------------------------------------------------------------------------------------------------------------
const IZINLI_OGE = new Set(["svg", "g", "path", "circle", "ellipse", "line", "polyline", "polygon", "rect"]);
const IZINLI_OZ = new Set([
  "xmlns", "viewBox", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit",
  "fill-rule", "clip-rule", "d", "cx", "cy", "r", "rx", "ry", "x", "y", "x1", "y1", "x2", "y2", "width", "height",
  "points",
]);

function svgDenetle(metin, ad) {
  assert.doesNotMatch(metin, /<\?xml|<!DOCTYPE|<!ENTITY/i, `${ad}: başlık/varlık bildirimi`);
  const yalin = metin.replace(/<!--[\s\S]*?-->/g, "");
  for (const [, oge, oz] of yalin.matchAll(/<\s*([\w:-]+)([^>]*)>/g)) {
    assert.ok(IZINLI_OGE.has(oge), `${ad}: izinsiz öge <${oge}>`);
    for (const [, a] of oz.matchAll(/([\w:-]+)\s*=/g)) assert.ok(IZINLI_OZ.has(a), `${ad}: izinsiz öznitelik ${a} <${oge}>`);
  }
  assert.doesNotMatch(yalin.replace('xmlns="http://www.w3.org/2000/svg"', ""), /https?:|href|javascript:|url\(/i, `${ad}: dış bağlantı`);
  const renkler = new Set([...yalin.matchAll(/(?:fill|stroke)="([^"]+)"/g)].map((m) => m[1]));
  for (const r of renkler) assert.ok(["currentColor", "none"].includes(r), `${ad}: tek renk değil (${r})`);
}

// ---------------------------------------------------------------------------------------------------------------
// Arayüz simgeleri
// ---------------------------------------------------------------------------------------------------------------
const IKON = join(VARLIK, "ikon");
export const GEREKLI_IKONLAR = {
  kaynak: "hazine asker erzak moral mesruiyet prestij divan-gucu hanedan ulema gazi halk artis azalis olasilik sure guven-a guven-b guven-c guven-k divan iller saray aile ordu diplomasi entrika hedefler defter gunluk etkenler",
  arayuz: "menu kapat geri ileri yukari asagi arti eksi tamami ortala oynat duraklat hizli adim ayarlar kaydet yukle dil bilgi yardim uyari kilit kilit-acik onay ara katman lejant ahit hediye evlilik casus rehine",
  harita: "sehir-1 sehir-2 sehir-3 payitaht kale-1 kale-2 kale-3 kale-4 liman tersane ordu-isareti kusatma yagma salgin kitlik isyan olay gecit bogaz dag orman antlasma esir yarali hasta olu surgun",
};

test("simgeler: her gerekli simge var; üç dilde adı ve Türkçe açıklaması dolu", () => {
  const { simgeler } = JSON.parse(oku(join(IKON, "ikonlar.json")));
  const idler = simgeler.map((s) => s.id);
  assert.equal(new Set(idler).size, idler.length, "yinelenen simge");
  for (const [grup, liste] of Object.entries(GEREKLI_IKONLAR))
    for (const id of liste.split(" ")) {
      const s = simgeler.find((x) => x.id === id);
      assert.ok(s, `${id} yok`);
      assert.equal(s.grup, grup, `${id} grubu`);
    }
  for (const s of simgeler) {
    assert.match(s.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    for (const dil of ["tr", "en", "pl"]) {
      assert.equal(typeof s[dil], "string", `${s.id}.${dil}`);
      assert.ok(s[dil].trim().length > 0 && s[dil].length <= 24, `${s.id}.${dil} boş ya da 24 karakterden uzun`);
    }
    assert.ok(s.aciklama && s.aciklama.length <= 200, `${s.id} açıklama`);
  }
});

test("simgeler: 24 px ızgara, tek çizgi kalınlığı (1,5), yuvarlak uç, güvenli SVG; küme güncel", () => {
  const tek = join(IKON, "tek");
  for (const f of readdirSync(tek)) {
    const metin = oku(join(tek, f));
    svgDenetle(metin, f);
    assert.match(metin, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 24 24"/, `${f} kök`);
    assert.match(metin, /^<svg[^>]*stroke-linecap="round"[^>]*stroke-linejoin="round"/, `${f} uç`);
    const kalinliklar = new Set([...metin.matchAll(/stroke-width="([^"]+)"/g)].map((m) => m[1]));
    assert.deepEqual([...kalinliklar], ["1.5"], `${f} çizgi kalınlığı`);
    assert.ok(Buffer.byteLength(metin) <= 2048, `${f} 2 KB'den büyük`);
  }
  assert.equal(oku(join(IKON, "ikonlar.svg")), kumeKur(IKON), "ikonlar.svg güncel değil: node scripts/fetret-ikon-derle.mjs");
});

// ---------------------------------------------------------------------------------------------------------------
// Sancak simgeleri ve süsler
// ---------------------------------------------------------------------------------------------------------------
export const SANCAKLAR =
  "suleyman mehmed musa isa bizans venedik ceneviz sirp eflak macar timur karaman germiyan candar aydin saruhan mentese dulkadir memluk trabzon rodos".split(" ");

test("sancaklar: 21 dosya, 64x64, tek renk düz dolgu, ≤ 3 KB, güvenli SVG; adları üç dilde", () => {
  const klasor = join(VARLIK, "simge");
  const svgler = readdirSync(klasor).filter((f) => f.endsWith(".svg"));
  assert.deepEqual(svgler.sort(), SANCAKLAR.map((s) => `sancak.${s}.svg`).sort());
  for (const f of svgler) {
    const metin = oku(join(klasor, f));
    svgDenetle(metin, f);
    assert.match(metin, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 64 64"[^>]*fill="currentColor"/, `${f} kök`);
    assert.ok(Buffer.byteLength(metin) <= 3072, `${f} ${Buffer.byteLength(metin)} bayt > 3 KB`);
  }
  const { sancaklar } = JSON.parse(oku(join(klasor, "simgeler.json")));
  assert.deepEqual(sancaklar.map((s) => s.id).sort(), SANCAKLAR.map((s) => `sancak.${s}`).sort());
  for (const s of sancaklar) for (const dil of ["tr", "en", "pl"]) assert.ok(s[dil]?.trim(), `${s.id}.${dil}`);
});

test("süsler: dört dosya, bayt sınırları, tek renk, güvenli SVG", () => {
  const SINIR = { "kose-susu.svg": 4096, "ayrac.svg": 2048, "pusula.svg": 6144, "kartus.svg": 6144 };
  const VIEWBOX = { "kose-susu.svg": "0 0 64 64", "ayrac.svg": "0 0 240 16", "pusula.svg": "0 0 128 128", "kartus.svg": "0 0 320 120" };
  const klasor = join(VARLIK, "sus");
  assert.deepEqual(readdirSync(klasor).filter((f) => f.endsWith(".svg")).sort(), Object.keys(SINIR).sort());
  for (const [f, sinir] of Object.entries(SINIR)) {
    const metin = oku(join(klasor, f));
    svgDenetle(metin, f);
    assert.ok(metin.includes(`viewBox="${VIEWBOX[f]}"`), `${f} viewBox`);
    assert.ok(Buffer.byteLength(metin) <= sinir, `${f} ${Buffer.byteLength(metin)} > ${sinir}`);
  }
});

// ---------------------------------------------------------------------------------------------------------------
// Dokular
// ---------------------------------------------------------------------------------------------------------------
/** WebP boyutlarını başlıktan okur (VP8, VP8L, VP8X). */
export function webpBoyut(b) {
  assert.equal(b.toString("latin1", 0, 4), "RIFF");
  assert.equal(b.toString("latin1", 8, 12), "WEBP");
  const parca = b.toString("latin1", 12, 16);
  if (parca === "VP8 ") return { en: b.readUInt16LE(26) & 0x3fff, boy: b.readUInt16LE(28) & 0x3fff };
  if (parca === "VP8L") {
    const v = b.readUInt32LE(21);
    return { en: (v & 0x3fff) + 1, boy: ((v >> 14) & 0x3fff) + 1 };
  }
  if (parca === "VP8X") return { en: b.readUIntLE(24, 3) + 1, boy: b.readUIntLE(27, 3) + 1 };
  throw new Error(`bilinmeyen WebP parçası ${parca}`);
}

test("dokular: dört kusursuz döşenen doku, 512x512 WebP, her biri ≤ 40 KB", () => {
  const klasor = join(VARLIK, "doku");
  const beklenen = ["deniz.webp", "parsomen-acik.webp", "parsomen-koyu.webp", "parsomen-orta.webp"];
  assert.deepEqual(readdirSync(klasor).filter((f) => f.endsWith(".webp")).sort(), beklenen);
  for (const f of beklenen) {
    const b = readFileSync(join(klasor, f));
    assert.ok(b.length <= 40960, `${f} ${b.length} bayt > 40 KB`);
    assert.deepEqual(webpBoyut(b), { en: 512, boy: 512 }, f);
  }
});

// ---------------------------------------------------------------------------------------------------------------
// Lisans kaydı
// ---------------------------------------------------------------------------------------------------------------
function* dosyalar(klasor) {
  for (const ad of readdirSync(klasor)) {
    const yol = join(klasor, ad);
    if (statSync(yol).isDirectory()) yield* dosyalar(yol);
    else yield yol;
  }
}

test("lisans: varlik/ altındaki her dosya (Grok'un ham/ klasörü hariç) LICENSES.md'de adıyla ya da kalıbıyla kayıtlı", () => {
  const lisans = oku(join(KOK, "docs/fetret/LICENSES.md"));
  const kaliplar = [...lisans.matchAll(/`(varlik\/[^`]+|tasarim\/[^`]+)`/g)].map((m) => m[1]);
  const eslesir = (yol) =>
    kaliplar.some((k) => k === yol || new RegExp(`^${k.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*")}$`).test(yol));
  const eksik = [];
  for (const yol of dosyalar(VARLIK)) {
    const goreli = relative(OYUN, yol).split("\\").join("/");
    if (goreli.startsWith("varlik/ham/")) continue;
    if (!eslesir(goreli)) eksik.push(goreli);
  }
  for (const f of readdirSync(join(OYUN, "tasarim"))) if (!eslesir(`tasarim/${f}`)) eksik.push(`tasarim/${f}`);
  assert.deepEqual(eksik, []);
  // Yazı tiplerinin kaynağı ve sürümü yazılı; varlık kaydında (docs/ip/ASSET_REGISTER.csv) satırı var.
  for (const aile of ["Alegreya", "Alegreya Sans", "Spectral", "Cormorant Garamond"]) assert.match(lisans, new RegExp(`${aile}[^\\n]*SIL Open Font License 1\\.1`));
  assert.match(oku(join(KOK, "docs/ip/ASSET_REGISTER.csv")), /^A027,public\/games\/fetret\/varlik\/yazi\/\*,[^\n]*SIL Open Font License 1\.1/m);
});

// ---------------------------------------------------------------------------------------------------------------
// Boyalı simge takımı ve arayüz resimleri (sürüm 2; varlik/arayuz/)
// ---------------------------------------------------------------------------------------------------------------
test("boyalı simge takımı: kaynak koddaki sıra, takım kaydı ve resmin ölçüsü birbirini tutar", async () => {
  const { BOYALI_IKONLAR, BOYALI_SUTUN } = await import("../public/games/fetret/tasarim/boyali-ikon.js");
  const kayit = JSON.parse(oku(join(VARLIK, "arayuz/ikonlar.json")));
  assert.deepEqual(BOYALI_IKONLAR, kayit.sira);
  assert.equal(BOYALI_SUTUN, kayit.sutun);
  assert.equal(new Set(BOYALI_IKONLAR).size, BOYALI_IKONLAR.length, "simge adı yineleniyor");
  const b = readFileSync(join(VARLIK, "arayuz/ikonlar.webp"));
  assert.deepEqual(webpBoyut(b), { en: kayit.sutun * kayit.boy, boy: Math.ceil(kayit.sira.length / kayit.sutun) * kayit.boy });
  assert.ok(b.length <= 160 * 1024, `ikonlar.webp ${b.length} bayt > 160 KB`);
  // temel.css takımın sütun sayısını bilir (background-size).
  assert.match(oku(join(OYUN, "tasarim/temel.css")), new RegExp(`background-size: calc\\(${kayit.sutun} \\* var\\(--pikon-boy\\)\\)`));
  // ham7'de reddedilen altı simge (çağ dışı ya da yabancı biçim) PARTİ 20'de (ham12) yeniden çizildi: takımın sonundadır
  // (sona eklenir, araya eklenmez) ve kaynakları ham12'dir; öbür 35 simgenin kaynağı ham7'dir.
  const yeniden = ["gemi", "entrika", "miras", "piyade", "suvari", "ulak"];
  assert.deepEqual(BOYALI_IKONLAR.slice(-yeniden.length), yeniden);
  const kaynak = JSON.parse(oku(join(VARLIK, "arayuz/DONUSUM.json"))).dosyalar["ikonlar.webp"].kaynak;
  assert.deepEqual(kaynak, BOYALI_IKONLAR.map((ad) => `${yeniden.includes(ad) ? "ham12" : "ham7"}/ikon.${ad}.png`));
});

test("boyalı simge: arayüzün istediği her simge takımda var", async () => {
  const { BOYALI_IKONLAR } = await import("../public/games/fetret/tasarim/boyali-ikon.js");
  const istenen = new Set();
  for (const f of ["paneller.js", "pencere.js", "ust-cubuk.js", "secim.js", "sekme.js"]) {
    const metin = oku(join(OYUN, "arayuz/v2", f));
    for (const m of metin.matchAll(/boyaliIkon\("([a-z_]+)"/g)) istenen.add(m[1]);
    for (const m of metin.matchAll(/\bcip\("([a-z_]+)"/g)) istenen.add(m[1]);
    // Sekme listesi: boyalı simgesi olan sekme (`boyali: "<ad>"`).
    for (const m of metin.matchAll(/\bboyali: "([a-z_]+)"/g)) istenen.add(m[1]);
    // Sözlükler: EYLEM_SIMGESI, MESRUIYET_SIMGESI, MEVSIM_SIMGESI, NASIL (ilk öge simge adıdır).
    for (const s of metin.matchAll(/const (?:EYLEM_SIMGESI|MESRUIYET_SIMGESI|MEVSIM_SIMGESI) = \{([\s\S]*?)\};/g)) for (const m of s[1].matchAll(/: "([a-z_]+)"/g)) istenen.add(m[1]);
    for (const m of metin.matchAll(/^\s*\["([a-z_]+)", "[^"]+", "/gm)) istenen.add(m[1]);
  }
  assert.ok(istenen.size >= 25, `simge adları okunamadı (${istenen.size})`);
  assert.deepEqual([...istenen].filter((ad) => !BOYALI_IKONLAR.includes(ad)), []);
  // PARTİ 20 simgeleri bağlı: Entrika sekmesi ve tertip işleri (entrika), asker toplama (piyade), akın (suvari), elçi (ulak).
  for (const ad of ["entrika", "piyade", "suvari", "ulak"]) assert.ok(istenen.has(ad), `${ad} hiçbir ekranda istenmiyor`);
});

test("arayüz resimleri: başlık resimleri 3:1, iki boyda (ham12'dekiler ayrıca ~2x) ve bütçe içinde; kayıtta ham kaynağı var", async () => {
  const klasor = join(VARLIK, "arayuz");
  // Dört kayıt: ham7 takımı (DONUSUM.json), PARTİ 17 düzeltmelerinden eklenen mühür (DONUSUM-ham9.json), simge takımının
  // küçük boy sürümü (DONUSUM-kucuk.json) ve ikisinin koyu zemin maskeleri (DONUSUM-altin.json).
  const kayitlar = readdirSync(klasor).filter((f) => /^DONUSUM.*\.json$/.test(f));
  assert.deepEqual(kayitlar.sort(), ["DONUSUM-altin.json", "DONUSUM-ham9.json", "DONUSUM-kucuk.json", "DONUSUM.json"]);
  // Kayıtta olup klasörde olmayan (kaldırılmış) dosya kalmasın.
  const donusum = { dosyalar: Object.assign({}, ...kayitlar.map((f) => JSON.parse(oku(join(klasor, f))).dosyalar)) };
  const dosyalar = readdirSync(klasor).filter((f) => f.endsWith(".webp"));
  assert.deepEqual(Object.keys(donusum.dosyalar).sort(), [...dosyalar].sort());
  for (const f of dosyalar) {
    const kayit = donusum.dosyalar[f];
    assert.ok(kayit, `${f}: dönüşüm kaydı yok`);
    assert.equal(kayit.bayt, statSync(join(klasor, f)).size, `${f}: kayıttaki boyut dosyayı tutmuyor`);
    assert.ok(kayit.kaynak.length && kayit.kaynak.length === kayit.kaynakSha256.length && kayit.kaynakSha256.every((h) => /^[0-9a-f]{64}$/.test(h)), `${f}: ham kaynak özeti eksik`);
  }
  const bannerlar = dosyalar.filter((f) => f.startsWith("banner.") && !f.includes("~"));
  assert.deepEqual(bannerlar.map((f) => f.slice(7, -5)).sort(), ["aile", "ayarlar", "diplomasi", "divan", "harita", "hazine", "kronik", "ordu"]);
  // 2x ekran boyu yalnız PARTİ 20 (ham12) başlık resimlerinde: 1920x640, ≤ 150 KB; kaynak 3072x1024 (tam 3:1, kırpma yok).
  // Kod (sekme.js BANNER_IKI_KAT) yalnız var olan ~2x dosyasını srcset'e koyar.
  const { BANNER_IKI_KAT, SEKMELER, bantSrcset } = await import("../public/games/fetret/arayuz/v2/sekme.js");
  assert.deepEqual(dosyalar.filter((f) => f.includes("~2x")).sort(), BANNER_IKI_KAT.map((ad) => `banner.${ad}~2x.webp`).sort());
  for (const ad of BANNER_IKI_KAT) {
    const iki = readFileSync(join(klasor, `banner.${ad}~2x.webp`));
    assert.deepEqual(webpBoyut(iki), { en: 1920, boy: 640 }, ad);
    assert.ok(iki.length <= 150 * 1000, `banner.${ad}~2x ${iki.length} bayt > 150 KB`);
    for (const ek of ["", "~sm", "~2x"]) assert.deepEqual(donusum.dosyalar[`banner.${ad}${ek}.webp`].kaynak, [`ham12/banner.${ad}.png`]);
  }
  assert.match(oku(join(OYUN, "arayuz/v2/pencere.js")), /banner\.ayarlar~2x\.webp 1920w/);
  // Her sekmenin başlığında bir resim var: başlık resmi ya da olay sahnesi; srcset'teki her dosya depoda. Başlık ince
  // bir şerittir, resmin görünen yeri sekme sekme seçilir.
  assert.equal(SEKMELER.length, 10);
  for (const s of SEKMELER) {
    assert.match(s.bant, /^(arayuz\/banner\.[a-z]+|olay\/[\w.]+)$/, s.id);
    assert.match(s.bantYer, /^\d{1,3}%$/, `${s.id}: bantYer`);
    const adresler = bantSrcset(s.bant).split(", ").map((x) => x.split(" ")[0]);
    assert.ok(adresler.length >= 2, s.id);
    for (const a of adresler) assert.ok(existsSync(fileURLToPath(a)), `${s.id}: ${a} yok`);
  }
  assert.ok(bantSrcset("arayuz/banner.harita").endsWith("banner.harita~2x.webp 1920w"));
  for (const f of bannerlar) {
    const buyuk = readFileSync(join(klasor, f));
    const kucuk = readFileSync(join(klasor, f.replace(".webp", "~sm.webp")));
    assert.deepEqual(webpBoyut(buyuk), { en: 960, boy: 320 }, f);
    assert.deepEqual(webpBoyut(kucuk), { en: 480, boy: 160 }, f);
    assert.ok(buyuk.length <= 80 * 1024, `${f} ${buyuk.length} bayt > 80 KB`);
    assert.ok(kucuk.length <= 20 * 1024, `${f} ~sm ${kucuk.length} bayt > 20 KB`);
  }
  // Klasörün tamamı 1100 KB'ı geçmez (PARTİ 20'ye dek 600 KB'tı; iki yeni başlık resmi ve ~2x boyları ~380 KB, altı
  // yeni simge ~35 KB, altın maskeler ~105 KB ekledi). ~2x yalnız 2x ekranda ve yalnız o pencere ya da panel açılınca iner.
  const toplam = readdirSync(klasor).reduce((t, f) => t + statSync(join(klasor, f)).size, 0);
  assert.ok(toplam <= 1100 * 1024, `varlik/arayuz ${toplam} bayt > 1100 KB`);
});

test("küçük boy simge takımı: ana takımdan türetilmiş, aynı sırada; eşik ve madalyon oranı kod ile temel stilde aynı", async () => {
  const { BOYALI_IKONLAR, BOYALI_SUTUN, BOYALI_KUCUK_ESIK, BOYALI_MADALYON_ORAN, boyaliIkon } = await import("../public/games/fetret/tasarim/boyali-ikon.js");
  const klasor = join(VARLIK, "arayuz");
  const kayit = JSON.parse(oku(join(klasor, "DONUSUM-kucuk.json"))).dosyalar["ikonlar~kucuk.webp"];
  const ana = JSON.parse(oku(join(klasor, "DONUSUM.json"))).dosyalar["ikonlar.webp"];
  // Yeni ham kaynak yok: ham kaynaklar ana takımınkilerle aynı; türetildiği dosya bugünkü ikonlar.webp.
  assert.deepEqual(kayit.kaynak, ana.kaynak);
  assert.deepEqual(kayit.kaynakSha256, ana.kaynakSha256);
  assert.equal(kayit.turetildi.dosya, "ikonlar.webp");
  assert.equal(kayit.turetildi.sha256, createHash("sha256").update(readFileSync(join(klasor, "ikonlar.webp"))).digest("hex"), "ikonlar.webp değişti: python3 -I scripts/fetret-simge-kucuk.py public/games/fetret");
  // Aynı sıra ve sütun: hücre boyu küçük, satır ve sütun sayısı ana takımla aynı.
  const b = readFileSync(join(klasor, "ikonlar~kucuk.webp"));
  const satir = Math.ceil(BOYALI_IKONLAR.length / BOYALI_SUTUN);
  assert.deepEqual(webpBoyut(b), { en: BOYALI_SUTUN * kayit.hucre, boy: satir * kayit.hucre });
  assert.deepEqual(kayit.boyut, [BOYALI_SUTUN * kayit.hucre, satir * kayit.hucre]);
  assert.ok(b.length <= 80 * 1024, `ikonlar~kucuk.webp ${b.length} bayt > 80 KB`);
  // Hücre, eşiğin altındaki en büyük gösterimi 2x ekranda büyütmeden karşılar (eşik 1,6 rem = 25,6 px; 2x = 51 px).
  assert.ok(kayit.hucre >= BOYALI_KUCUK_ESIK * 16 * 2, `küçük boy hücresi ${kayit.hucre} px, 2x ekranda bulanır`);
  // Stil: küçük boy sınıfı ikinci dosyayı gösterir; madalyonda takım yalnız iç kutuda boyanır (komşu hücre taşmaz).
  const stil = oku(join(OYUN, "tasarim/temel.css"));
  assert.match(stil, /\.pikon-kucuk \{\s*background-image: url\("\.\.\/varlik\/arayuz\/ikonlar~kucuk\.webp"\);\s*\}/);
  const madalyon = stil.match(/\.pikon-madalyon \{([^}]*)\}/)[1];
  assert.equal(Number(madalyon.match(/--pikon-ic: calc\(var\(--pikon-boy\) \* ([0-9.]+)\);/)[1]), BOYALI_MADALYON_ORAN);
  assert.match(madalyon, /background-clip: content-box, border-box;/);
  assert.match(madalyon, /background-origin: content-box, border-box;/);
  assert.match(madalyon, /padding: calc\(\(var\(--pikon-boy\) - var\(--pikon-ic\)\) \/ 2\);/);
  assert.match(madalyon, new RegExp(`calc\\(${BOYALI_SUTUN} \\* var\\(--pikon-ic\\)\\) auto`));
  assert.match(stil, /\.pikon-madalyon\.pikon-kucuk \{\s*background-image: url\("\.\.\/varlik\/arayuz\/ikonlar~kucuk\.webp"\), linear-gradient\(var\(--renk-kagit\), var\(--renk-kagit\)\);\s*\}/);
  // Kod: boy verilirse takım eşiğe göre seçilir (madalyonda iç boy sayılır); `kucuk` açıkça verilirse o geçerlidir.
  const onceki = globalThis.document;
  globalThis.document = { createElement: () => ({ className: "", style: { setProperty() {} }, dataset: {}, setAttribute() {} }) };
  try {
    const kucukMu = (secenek) => boyaliIkon("hazine", secenek).className.split(" ").includes("pikon-kucuk");
    assert.equal(kucukMu({ boy: 1.5 }), true);
    assert.equal(kucukMu({ boy: BOYALI_KUCUK_ESIK }), false);
    assert.equal(kucukMu({ boy: 1.75 }), false);
    assert.equal(kucukMu({ boy: 2, madalyon: true }), true, "2 rem madalyonun içi 25 px");
    assert.equal(kucukMu({ boy: 2.25, madalyon: true }), false);
    assert.equal(kucukMu({}), false, "boy CSS'ten geliyorsa çağıran söyler");
    assert.equal(kucukMu({ madalyon: true, kucuk: true }), true);
    assert.equal(kucukMu({ boy: 1.25, kucuk: false }), false);
    assert.equal(boyaliIkon("boyle-bir-simge-yok", { boy: 1.5 }), null);
  } finally {
    globalThis.document = onceki;
  }
});

test("altın simgeler (gece teması): iki takımdan türetilmiş maske, aynı sıra ve hücre; v2 madalyonsuz ve boya uygun takımla çizer", async () => {
  const { BOYALI_IKONLAR, BOYALI_SUTUN, BOYALI_KUCUK_ESIK } = await import("../public/games/fetret/tasarim/boyali-ikon.js");
  const klasor = join(VARLIK, "arayuz");
  const kayit = JSON.parse(oku(join(klasor, "DONUSUM-altin.json"))).dosyalar;
  const ana = JSON.parse(oku(join(klasor, "DONUSUM.json"))).dosyalar["ikonlar.webp"];
  assert.deepEqual(Object.keys(kayit).sort(), ["ikonlar~altin.webp", "ikonlar~kucuk~altin.webp"]);
  const satir = Math.ceil(BOYALI_IKONLAR.length / BOYALI_SUTUN);
  for (const [altin, koyu, sinir] of [
    ["ikonlar~altin.webp", "ikonlar.webp", 80],
    ["ikonlar~kucuk~altin.webp", "ikonlar~kucuk.webp", 40],
  ]) {
    const k = kayit[altin];
    assert.deepEqual(k.kaynakSha256, ana.kaynakSha256, `${altin}: yeni ham kaynak yok`);
    assert.equal(k.turetildi.dosya, koyu);
    assert.equal(k.turetildi.sha256, createHash("sha256").update(readFileSync(join(klasor, koyu))).digest("hex"), `${koyu} değişti: python3 -I scripts/fetret-simge-altin.py public/games/fetret`);
    // Maske, türetildiği takımla aynı ölçüdedir: aynı hücre, aynı sıra.
    const olcu = webpBoyut(readFileSync(join(klasor, altin)));
    assert.deepEqual(olcu, webpBoyut(readFileSync(join(klasor, koyu))), altin);
    assert.equal(olcu.en / BOYALI_SUTUN, olcu.boy / satir, `${altin}: hücre kare değil`);
    assert.ok(statSync(join(klasor, altin)).size <= sinir * 1024, `${altin} > ${sinir} KB`);
  }
  assert.match(GECE, /\.pikon,\s*\.pikon-madalyon \{[^}]*background: currentColor;[^}]*mask-image: url\("\.\.\/varlik\/arayuz\/ikonlar~altin\.webp"\);/);
  assert.match(GECE, /\.pikon-kucuk,\s*\.pikon-madalyon\.pikon-kucuk \{[^}]*mask-image: url\("\.\.\/varlik\/arayuz\/ikonlar~kucuk~altin\.webp"\);/);
  assert.match(GECE, new RegExp(`mask-size: calc\\(${BOYALI_SUTUN} \\* var\\(--pikon-boy\\)\\) auto;`));
  // v2'de krem madalyon yoktur; boyu stilden gelen simge büyük takımla çizilir, o yüzden eşiğin altına inmez.
  const V2 = join(OYUN, "arayuz/v2");
  for (const f of readdirSync(V2)) {
    const metin = oku(join(V2, f));
    if (f.endsWith(".js")) assert.doesNotMatch(metin, /madalyon: true/, f);
    if (f.endsWith(".css")) for (const [, rem] of metin.matchAll(/--pikon-boy: ([0-9.]+)rem;/g)) assert.ok(Number(rem) >= BOYALI_KUCUK_ESIK, `${f}: ${rem} rem büyük takım için küçük`);
  }
});

test("sistem emojisi yok: oyunun hiçbir dosyasında emoji olarak çizilebilecek karakter kalmadı", () => {
  // Faz 3: arayüzde resim karakteri yerine boyalı simge (tasarim/boyali-ikon.js) ve çizgi simge (tasarim/ikon.js)
  // kullanılır. Emoji çizimi olan her karakter (Extended_Pictographic), bayrak harfi, ten rengi, emoji seçici (U+FE0F)
  // ve tuş kutusu (U+20E3) yasaktır. Tek istisna: hemen ardından yazı biçimi seçici (U+FE0E; CSS'te \fe0e) gelen
  // karakter, çünkü o her yerde yazı olarak çizilir (eski arayüzün zaman çarkındaki üçgen).
  const UZANTI = /\.(?:js|mjs|css|html|json|svg|txt|md|webmanifest)$/;
  const RESIM = /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\ufe0f\u20e3]/gu;
  const bulunan = [];
  let dosyaSayisi = 0;
  const gez = (klasor) => {
    for (const f of readdirSync(klasor, { withFileTypes: true })) {
      const yol = join(klasor, f.name);
      if (f.isDirectory()) gez(yol);
      else if (UZANTI.test(f.name)) {
        dosyaSayisi++;
        const metin = oku(yol);
        for (const m of metin.matchAll(RESIM)) {
          const ardi = metin.slice(m.index + m[0].length, m.index + m[0].length + 6);
          if (ardi.startsWith("\ufe0e") || /^\\fe0e\b/i.test(ardi)) continue;
          bulunan.push(`${relative(OYUN, yol)}:${metin.slice(0, m.index).split("\n").length} U+${m[0].codePointAt(0).toString(16).toUpperCase()}`);
        }
      }
    }
  };
  gez(OYUN);
  assert.ok(dosyaSayisi > 150, `oyun dosyaları okunamadı (${dosyaSayisi})`);
  assert.deepEqual(bulunan, []);
  // Tarama kendisi çalışıyor mu: bilinen örnekler yakalanır, yazı işaretleri yakalanmaz.
  for (const x of ["\u{1F4B0}", "\u2694\uFE0F", "\u2620", "\u{1F1F9}\u{1F1F7}", "1\uFE0F\u20E3", "\u25B6"]) assert.ok(x.match(RESIM), x);
  for (const x of ["\u25B2 \u25BC \u25C6 \u2022 \u2192 \u2190 \u2191 \u2193 \u2713 \u00D7 \u2026 \u2013 \u275A", "Çelebi Mehmed 1402-1413"]) assert.equal(x.match(RESIM), null, x);
});

test("mum mühür: resim ölçüsünde, süs olarak bağlı, künye ona yer ayırır; kaldırılan süsler geri gelmez", () => {
  const klasor = join(VARLIK, "arayuz");
  const kayit = JSON.parse(oku(join(klasor, "DONUSUM-ham9.json"))).dosyalar;
  // Kaynak PARTİ 17 yeniden çizimi (ham9); "kullanma" listesindeki ham7 aslı değil.
  assert.deepEqual(Object.keys(kayit), ["muhur.webp"]);
  assert.deepEqual(kayit["muhur.webp"].kaynak, ["ham9/muhur.2.png"]);
  const b = readFileSync(join(klasor, "muhur.webp"));
  assert.deepEqual(webpBoyut(b), { en: 192, boy: 192 });
  assert.deepEqual(kayit["muhur.webp"].boyut, [192, 192]);
  assert.ok(b.length <= 12 * 1024, `muhur.webp ${b.length} bayt > 12 KB`);
  // Ceviz çerçeve, köşe süsü ve ayraç gece temasında yok (K-142).
  for (const f of ["cerceve.webp", "kose.webp", "ayrac.1.webp"]) assert.ok(!existsSync(join(klasor, f)), f);
  const stil = oku(join(OYUN, "arayuz/v2/pencere.css"));
  // Mühür: süs, yardımcı teknolojiye okunmaz; künye ona yer ayırır (yazı altına girmez).
  assert.match(stil, /\.v2-olay-muhur \{[^}]*background: url\("\.\.\/\.\.\/varlik\/arayuz\/muhur\.webp"\) center \/ contain no-repeat;/);
  const kunyeler = [...stil.matchAll(/\.v2-olay-kunye \{([^}]*)\}/g)].map((m) => m[1]);
  const muhurler = [...stil.matchAll(/\.v2-olay-muhur \{([^}]*)\}/g)].map((m) => m[1]);
  assert.equal(kunyeler.length, 2, "geniş ekran ve telefon");
  assert.equal(muhurler.length, 2);
  const rem = (metin, ad) => Number(metin.match(new RegExp(`${ad}: ([0-9.]+)rem;`))[1]);
  for (const [i, kunye] of kunyeler.entries()) {
    assert.ok(rem(kunye, "padding-inline-end") > rem(muhurler[i], "width"), "künye mühüre yer ayırmıyor");
    assert.ok(rem(kunye, "min-height") >= rem(muhurler[i], "width"), "künye mühürden alçak kalabilir");
  }
  const olay = oku(join(OYUN, "arayuz/v2/olay.js"));
  assert.match(olay, /h\("span", \{ class: "v2-olay-muhur", "aria-hidden": "true" \}\)/);
  assert.equal([...olay.matchAll(/\bkunye\(h\("p", \{ class: "v2-olay-ust" \}/g)].length, 3, "künye karar, kararın sonucu ve oyun sonu penceresinde kullanılmalı");
});
