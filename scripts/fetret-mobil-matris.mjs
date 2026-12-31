// FETRET arayüz v2 mobil test matrisi: v2 kabuğu (arayuz/v2/index.html?v2=1) dokuz ekran boyunda (ve incelemeden
// eklenen iki dar yatay telefonda: 568x320, 480x320), altı durumda açılır; bu iki dar yatay telefonda bir de yük
// durumu denetlenir. Sonra davranış denetimleri ve öz sınama.
// Kullanım: node scripts/fetret-mobil-matris.mjs [--serve public] [--shots <klasör>] [--boy 390x844] [--sehzade musa] [--dil en]
// --dil (tr | en | pl): arayüz o dilde açılır (?dil=); bütün denetimler aynıdır. Sürüm 3'ten beri CI üç dilde koşar.
//
// Durumlar (her boyda):
//   senaryo başlangıç akışının 1. adımı: iki senaryo kartı
//   secim   2. adım, şehzade seçimi (sayfa kaydırılır, aşağıdaki öğeler de görünür hale getirilip denetlenir); senaryo
//           boydan boya değişir: çift sıradaki boylarda Tarihî (zorluk rozeti ve zafer oranı motor ölçtüyse, tarih özeti,
//           motorda varsa Sıkı/Esnek akış seçimi), tekte Alternatif (zorluk seçimi)
//   karar   oyun ekranı, olay penceresi açık (gövde ve alt gezinti inert); "Tarihte" notu açılır, kaynak bağlantıları da denetlenir
//   panel   pencere "Önce haritaya bak" ile gizlenmiş; telefonda alt çekmece yarım açık, öbür boylarda Hedefler sekmesi
//   ipucu   Hazine ipucu açık (telefonda alt sayfa, öbür boylarda yüzen kutu)
//   yuk     (yalnız 600 px'ten dar yatay telefonda) karar çipi görünür, iki tehdit, dört meşruiyet ondalıklı (açılış tarihinde)
//   panel-* on panelin öbürleri, grupları açık
//   kipler  harita kip listesi açık
//   rehber  ilk adımlar rehberi haritanın altında (yatay telefonda gizli)
//   divan   bekleyen kararlar verilmiş; telefonda alt çekmece yarım açık, öbür boylarda Divan sekmesi: karar kartları
// Şehzade her boyda sırayla değişir (dördü de en az iki boyda denenir); ek boylarda sayıları en geniş şehzadeler sabittir;
// --sehzade hepsini birine çevirir. Oyun kodu sabittir ("matris").
//
// Davranış denetimleri. 1280x800: olay penceresinde Tab ve Shift+Tab pencerenin içinde döner (başlıktan, "Tarihte"
// özetinden ve dışarıdan); karar verilince odak boşa düşmez; "Yeni oyun" odağı seçim başlığına verir; seçim ekranında
// "Senaryoya dön" odağı seçilen senaryo kartına verir; motor yığınında
// saat en yüksek hızda akarken tarih ilerler, tarih ipucu fareyle açılır ve açıkken güncellenir; üç yeni oyundan sonra
// pencereye, belgeye ve medya sorgularına bağlı canlı dinleyici sayısı artmaz. 480x320: klavyeyle açılıp kırpılan ipucu
// oklar, Home ve End ile kayar. 390x844: üst çubuktaki her ipucu sayfasının adı ve görünür başlığı var.
//
// Denetimler (her durumda):
//   1) konsol hatası, sayfa hatası, yüklenemeyen istek yok
//   2) yatay taşma yok (düzen kökleri, pencere katmanı ve ipucu kutusu tek tek ölçülür); hiçbir yazı ekranın soluna ya da
//      sağına taşmıyor (yalnız bilerek yatay kaydırılan [data-yatay-kaydirma] kaplarının içi hariç; v2'de kardeş şeridi)
//   3) kırpılmış yazı yok (overflow hidden/clip ile kesilen ya da üç noktayla biten yazı); yalnız tam metni ipucunda
//      okunan öğelerde ([data-ipucu] çapası ya da onun içinde) yatayda üç nokta kabul edilir; üç noktasız kesme ve dikey
//      kırpma orada da sorundur. Kaydırma kapları (auto/scroll) kırpma sayılmaz.
//   4) üst üste binme yok: her yazının ve her dokunma hedefinin görünen kısmının ortası elementFromPoint ile yoklanır;
//      üstte kendisi (ya da içindeki bir öğe) olmalı. Katman sırası bilerek örtüşmeye izin verir:
//      harita her şeyin altında kalabilir; panel ve alt gezinti yalnız pencerenin (inert iken) ve ipucunun altında kalabilir;
//      üst çubuk, pencere ve seçim ekranı yalnız ipucunun altında kalabilir. inert öğeler yoklanmaz.
//   5) her dokunma hedefi en az 44x44 px (etiket içindeki radyo/onay kutusunda etiketin kutusu ölçülür). Haritanın
//      kendi bölgeleri (il, ülke, şehir; SVG haritada <svg> içi, tuval haritasında .ht-capalar altındaki görünmez il
//      çapaları) bu denetimin ve 4'ün dışındadır: boyları coğrafyadan gelir (WCAG 2.5.8'in
//      "zorunlu sunum" istisnası), yakınlaştırınca büyür ve üstlerinde yazı, simge, harita araçları bilerek durur.
//      Haritanın üstündeki HTML denetimleri (kip düğmeleri, Güçler listesi, notlar) bu kurallara tam uyar.
//   6) her yazının kendi zeminine karşı kontrastı WCAG AA (normal 4,5; büyük yazı 3); 12 px altı yazı yok.
//      Devre dışı denetimlerin yazısı WCAG 1.4.3 gereği sayılmaz.
//   7) oyun durumlarında HUD portresi ekranda, en az 24 px ve üstü örtülmemiş
//   8) çizilen her arayüz simgesi (<use href="ikonlar.svg#…">) simge kümesinde var (eksik simge sessizce boş çizilirdi)
//   9) yatay telefonda üst çubuk en çok iki satır
//  10) hiçbir öğede title özniteliği yok; görünen her iletişim kutusunun (dialog) adı, ipucu sayfasının başlığı var
//  11) görünen her simgenin (boyalı .pikon, çizgi svg.ikon) erişilebilir adı var: ya kendisi adlıdır (role="img" ve
//      aria-label) ya da süstür (aria-hidden) ve adı yanındadır (içinde durduğu denetimin adı ya da yazısı; denetimin
//      dışındaysa en yakın üç atasından birinin yazısı). 14 px'ten küçük simge yok.
//  12) boyalı simge boyuna uyan takımdan çizilir: simgenin kendisi (madalyonda iç boy) eşiğin (tasarim/boyali-ikon.js
//      BOYALI_KUCUK_ESIK) altındaysa küçük boy takım (ikonlar~kucuk.webp), değilse ana takım (ikonlar.webp)
//
// Harita açılışı (her boyda, oyun açılınca): Güçler listesi haritayı örtmez. Harita bölmesi eşikten (arayuz/
// harita-tuval.js GUCLER_ACIK_EN_AZ) dar ya da basıksa liste kapalı başlar (tablet, dizüstü, yatay
// telefon); açık başladığı yerde bölmenin eninin dörtte birinden azını tutar.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { PANELLER, paneleGit } from "./fetret-sekme-yardimci.mjs";
import { createStaticGameServer } from "./static-game-server.mjs";

const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : varsayilan;
};
const kok = resolve(arg("serve", "public"));
const DIL = arg("dil", null);
assert.ok(DIL === null || ["tr", "en", "pl"].includes(DIL), `bilinmeyen dil: ${DIL}`);
const DIL_EKI = DIL ? `&dil=${DIL}` : "";
const cikti = resolve(arg("shots", resolve(process.env.RUNNER_TEMP || "work", "screenshots", "fetret", "v2-matris")));
mkdirSync(cikti, { recursive: true });

export const BOYLAR = [
  [320, 568],
  [360, 640],
  [390, 844],
  [412, 915],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1920, 1080],
  [844, 390],
];
/**
 * İncelemeden eklenen boylar: 600 px'ten dar yatay telefonlar (telefon ve yatay düzen kırılımlarının kesiştiği yer) ve
 * tarayıcı çubukları açık yatay iPhone (haritaya 240 px kalır).
 * Üçüncü öğe şehzade: üst çubuğu en geniş olanlar (yığında sayıları uzun) seçildi.
 */
export const EK_BOYLAR = [
  [568, 320, "mehmed"],
  [480, 320, "suleyman"],
  [750, 342, "suleyman"],
];
const TUM_BOYLAR = [...BOYLAR, ...EK_BOYLAR];
const SEHZADELER = ["mehmed", "musa", "isa", "suleyman"];
const SIMGELER = [...readFileSync(resolve(kok, "games/fetret/varlik/ikon/ikonlar.svg"), "utf8").matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]);
assert.ok(SIMGELER.length >= 89, `simge kümesi okunamadı (${SIMGELER.length})`);
// Boyalı simgede küçük boy takımın eşiği (px) ve madalyonun iç oranı: oyunun kendi sabitleri.
const { BOYALI_KUCUK_ESIK, BOYALI_MADALYON_ORAN } = await import(pathToFileURL(resolve(kok, "games/fetret/tasarim/boyali-ikon.js")).href);
const PIKON = { esik: BOYALI_KUCUK_ESIK * 16, oran: BOYALI_MADALYON_ORAN };
assert.ok(PIKON.esik >= 20 && PIKON.esik <= 32 && PIKON.oran > 0.5 && PIKON.oran < 1, `boyalı simge sabitleri okunamadı: ${JSON.stringify(PIKON)}`);
// Güçler listesinin açık başlaması için harita bölmesinin en az ölçüsü (px): haritanın kendi sabiti. Modül açılırken
// veri çektiği için Node'da içe aktarılamaz; sabit kaynaktan okunur.
const GUCLER_ACIK = /const GUCLER_ACIK_EN_AZ = \{ en: (\d+), boy: (\d+) \};/.exec(readFileSync(resolve(kok, "games/fetret/arayuz/harita-tuval.js"), "utf8"))?.slice(1).map(Number);
assert.ok(GUCLER_ACIK?.length === 2 && GUCLER_ACIK.every((n) => n >= 320 && n <= 1200), `Güçler listesi eşiği okunamadı: ${GUCLER_ACIK}`);
/** Açık başlayan Güçler listesi harita bölmesinin eninin en çok bu kadarını tutar. */
const GUCLER_EN_COK = 0.25;
const TOHUM = "matris";
const tekBoy = arg("boy", null);
const boylar = tekBoy ? TUM_BOYLAR.filter(([g, y]) => `${g}x${y}` === tekBoy) : TUM_BOYLAR;
assert.ok(boylar.length, `bilinmeyen boy: ${tekBoy}`);
const tekSehzade = arg("sehzade", null);
assert.ok(!tekSehzade || SEHZADELER.includes(tekSehzade), `bilinmeyen şehzade: ${tekSehzade}`);

const sunucu = createStaticGameServer(kok);
await new Promise((tamam) => sunucu.listen(0, "127.0.0.1", tamam));
const adres = `http://127.0.0.1:${sunucu.address().port}/games/fetret/arayuz/v2/index.html`;
const tarayici = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ["--no-sandbox"],
});

/** Yazı tipleri ve görseller yüklenene, düzen oturana kadar bekler. */
async function otur(sayfa, ms = 350) {
  await sayfa.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].filter((r) => r.getClientRects().length && (r.loading !== "lazy" || r.getBoundingClientRect().top < innerHeight)).map((r) => (r.complete ? null : new Promise((t) => (r.addEventListener("load", t, { once: true }), r.addEventListener("error", t, { once: true }))))),
    );
  });
  await sayfa.waitForTimeout(ms);
}

/**
 * Yerleşim, okunurluk ve dokunma denetimleri. Sayfanın içinde çalışır; sorunları dizi olarak döner.
 * `oyun` true ise HUD portresi de denetlenir. `simgeler`: simge kümesindeki kimlikler. `ustSatir`: üst çubuğun en çok
 * satır sayısı (yalnız yatay telefonda verilir; öbür düzenlerde üst çubuk kendi satırlarına ayrılır). `pikon`: boyalı
 * simgede küçük boy takımın eşiği (px) ve madalyonun iç oranı.
 */
function matrisDenetle({ oyun, simgeler, pikon, ustSatir = null }) {
  const sorunlar = [];
  const W = innerWidth;
  const H = innerHeight;
  if (document.documentElement.scrollWidth > W + 0.5) sorunlar.push(`yatay taşma: ${document.documentElement.scrollWidth} > ${W}`);
  // Oyun ekranında html ve body overflow:hidden: taşma kaydırma çubuğu açmaz, sessizce kesilir. Düzen kökleri tek tek ölçülür.
  const KOKLER = "html, body, #v2-kok, [data-is=oyun], .v2-govde, [data-is=ust-cubuk], [data-is=panel], [data-is=panel-govde], [data-is=pencere-katmani], [data-is=olay-penceresi], [data-is=secim], .v2-kart, [data-is=harita], [data-is=alt-gezinti], .v2-ipucu";
  for (const el of document.querySelectorAll(KOKLER)) {
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) sorunlar.push(`yatay taşma (gizli): ${el === document.documentElement ? "html" : el === document.body ? "body" : el.id ? "#" + el.id : el.getAttribute("data-is") ?? el.className} ${el.scrollWidth} > ${el.clientWidth}`);
  }

  const ad = (el) => {
    const s = el.getAttribute("data-is") ?? el.getAttribute("data-sekme") ?? el.getAttribute("data-kaynak");
    const c = typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
    return `${el.tagName.toLowerCase()}${c}${s ? `[${s}]` : ""}`;
  };
  const yazisi = (el) =>
    [...el.childNodes]
      .filter((n) => n.nodeType === 3 && n.textContent.trim())
      .map((n) => n.textContent.trim())
      .join(" ");
  const gorunur = (el) => {
    if (el.checkVisibility && !el.checkVisibility({ checkVisibilityCSS: true })) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const susMu = (el) => {
    // Yalnız ekran okuyucuya yönelik (görsel olarak gizli) öğe: 1x1 kutu ve kırpılmış.
    const r = el.getBoundingClientRect();
    return r.width <= 1 && r.height <= 1;
  };

  // ----------------------------------------------------------------- renk ve kontrast
  const renkCoz = (c) => {
    let m = c.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?/);
    if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4]];
    m = c.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?/);
    if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4]];
    return null;
  };
  const ust = (alt, ustte) => {
    const a = ustte[3];
    return [0, 1, 2].map((i) => ustte[i] * a + alt[i] * (1 - a)).concat(1);
  };
  const zemin = (el) => {
    const zincir = [];
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) zincir.push(e);
    let renk = [255, 255, 255, 1];
    for (const e of zincir.reverse()) {
      const c = renkCoz(getComputedStyle(e).backgroundColor);
      if (c && c[3] > 0) renk = ust(renk, c);
    }
    return renk;
  };
  const opaklik = (el) => {
    let o = 1;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= +getComputedStyle(e).opacity;
    return o;
  };
  const parlaklik = ([r, g, b]) =>
    [r, g, b]
      .map((v) => {
        const s = v / 255;
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      })
      .reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
  const oran = (a, b) => {
    const [x, y] = [parlaklik(a), parlaklik(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };

  // ----------------------------------------------------------------- katmanlar
  const katman = (el) => {
    if (el.closest(".v2-ipucu-katmani")) return "ipucu";
    if (el.closest(".v2-bildirimler")) return "bildirim";
    if (el.closest("[data-is=pencere-katmani]")) return "pencere";
    if (el.closest("[data-is=ust-cubuk]")) return "ust";
    if (el.closest("[data-is=alt-gezinti]")) return "alt";
    if (el.closest("[data-is=panel]")) return "panel";
    if (el.closest("[data-is=harita-kipler]")) return "harita-listesi";
    if (el.closest("[data-is=harita]")) return "harita";
    return "sayfa";
  };
  const ORTULEBILIR = {
    harita: ["harita-listesi", "panel", "ust", "alt", "pencere", "ipucu", "bildirim"],
    "harita-listesi": ["pencere", "ipucu"], // açılan kip listesi: haritanın kutularını örter, kendisi örtülmez
    panel: ["pencere", "ipucu", "bildirim"],
    alt: ["pencere", "ipucu", "bildirim"],
    ust: ["ipucu"],
    pencere: ["ipucu"],
    sayfa: ["ipucu", "bildirim"],
    ipucu: [],
    bildirim: ["ipucu"],
  };

  /**
   * Taşmayı kesen kabın iç kutusu (dolgu kutusu). İçerik kenarlığın iç kenarında kesilir; kenarlık kutusuyla ölçmek
   * ince çizgide fark etmez ama kalın çerçevede (ceviz pencere çerçevesi) kabın dibindeki satırı kenarlığın altında
   * bırakır ve "üst üste binme" diye yanlış alarm verir. Kutusu olmayan (satır içi) kapta kenarlık kutusuna düşülür.
   */
  const icKutu = (e) => {
    const r = e.getBoundingClientRect();
    if (!e.clientWidth && !e.clientHeight) return r;
    const [left, top] = [r.left + e.clientLeft, r.top + e.clientTop];
    return { left, top, right: left + e.clientWidth, bottom: top + e.clientHeight };
  };

  /**
   * Öğenin görünen dikdörtgeni: ekran ve taşmayı kesen atalarla kesişim (boşsa null). Yoklanacak nokta hep kabın iç
   * kutusundadır: kenarlık şeridinde elementFromPoint güvenilmezdir (Chromium kesilmiş torunu da döndürebilir).
   * Öğe bir kabın kenarlık şeridinde kalmış ve iç kutusuna hiç girmiyorsa `{ kenarlik: kap }` döner: çerçevenin altında
   * kalan yazı görünmez ama "ekranda değil" de değildir; sessizce geçilmez.
   */
  const gorunenKutu = (el) => {
    const satirlar = el.getClientRects();
    const r0 = satirlar.length ? satirlar[0] : el.getBoundingClientRect();
    let [x0, y0, x1, y1] = [r0.left, r0.top, r0.right, r0.bottom];
    let kenarlik = null;
    for (let e = el.parentElement; e && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.overflowX === "visible" && cs.overflowY === "visible") continue;
      const r = icKutu(e);
      const dolu = x1 - x0 >= 1 && y1 - y0 >= 1;
      const [a0, b0, a1, b1] = [Math.max(x0, r.left), Math.max(y0, r.top), Math.min(x1, r.right), Math.min(y1, r.bottom)];
      if (dolu && !kenarlik && (a1 - a0 < 1 || b1 - b0 < 1)) {
        // İç kutuyla kesişim boşaldı. Öğenin o ana dek görünen kısmı kabın kenarlık kutusunun içindeyse kenarlığın
        // altındadır; dışına taşıyorsa kaydırılıp gitmiş ya da kapalı çekmecede kalmıştır (kusur değil).
        const d = e.getBoundingClientRect();
        if (x0 >= d.left - 0.5 && y0 >= d.top - 0.5 && x1 <= d.right + 0.5 && y1 <= d.bottom + 0.5) kenarlik = e;
      }
      [x0, y0, x1, y1] = [a0, b0, a1, b1];
    }
    x0 = Math.max(x0, 0);
    y0 = Math.max(y0, 0);
    x1 = Math.min(x1, W);
    y1 = Math.min(y1, H);
    if (x1 - x0 >= 1 && y1 - y0 >= 1) return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
    if (kenarlik) {
      // Kap ekranda mı? Ekran dışındaki (ya da kendisi de kesilmiş) kabın kenarlığı kimseyi örtmez.
      const d = kenarlik.getBoundingClientRect();
      if (d.right > 0 && d.bottom > 0 && d.left < W && d.top < H && gorunur(kenarlik)) return { kenarlik };
    }
    return null;
  };

  // Öğeyi görünür alana getirmek için yalnız gerçek kaydırma kapları (overflow auto/scroll ve sayfa) kaydırılır;
  // scrollIntoView overflow:hidden kapları da kaydırıp düzeni bozardı. Kaydırılan her kap denetim sonunda geri alınır.
  const kaydirilan = new Map();
  const kaydir = (el) => {
    for (let e = el.parentElement; e; e = e.parentElement) {
      const sayfaKabi = e === document.scrollingElement;
      const cs = getComputedStyle(e);
      if (!sayfaKabi && !/(auto|scroll)/.test(`${cs.overflowX} ${cs.overflowY}`)) continue;
      if (!kaydirilan.has(e)) kaydirilan.set(e, [e.scrollLeft, e.scrollTop]);
      const r = el.getBoundingClientRect();
      const k0 = sayfaKabi ? { top: 0, bottom: H, left: 0, right: W } : icKutu(e);
      // scroll-padding tarayıcının kaydırmasındaki gibi sayılır (kabın yapışık başlığı ya da altta yapışık düğmesi satırı örtmesin diye bildirilir).
      const k = { left: k0.left, right: k0.right, bottom: k0.bottom - (parseFloat(cs.scrollPaddingBottom) || 0), top: k0.top + (parseFloat(cs.scrollPaddingTop) || 0) };
      if (r.top < k.top) e.scrollTop -= k.top - r.top;
      else if (r.bottom > k.bottom) e.scrollTop += Math.min(r.bottom - k.bottom, r.top - k.top);
      if (r.left < k.left) e.scrollLeft -= k.left - r.left;
      else if (r.right > k.right) e.scrollLeft += Math.min(r.right - k.right, r.left - k.left);
    }
  };

  /** Öğeyi (kendi kaydırma kabında ya da sayfada) görünür alana getirip ortasını yoklar. */
  const ortuluMu = (el) => {
    if (el.closest("[inert]")) return null;
    kaydir(el);
    const nokta = gorunenKutu(el);
    if (!nokta) return null; // ekranda değil (kapalı çekmece gibi)
    if (nokta.kenarlik) return nokta.kenarlik; // kabın kenarlığının (çerçevesinin) altında kalmış
    const vurulan = document.elementFromPoint(nokta.x, nokta.y);
    if (!vurulan || el.contains(vurulan)) return null;
    // Etiket içindeki radyo: tık etikete gider.
    if (vurulan.contains(el) && (vurulan.tagName === "LABEL" || getComputedStyle(el).pointerEvents === "none")) return null;
    const k = katman(el);
    const kv = katman(vurulan);
    if (ORTULEBILIR[k]?.includes(kv)) return null;
    return vurulan;
  };

  // ----------------------------------------------------------------- yazılar
  const yaziOgeleri = [...document.querySelectorAll("body *")].filter((el) => !el.closest("svg") && yazisi(el));
  for (const el of yaziOgeleri) {
    if (!gorunur(el) || susMu(el)) continue;
    const metin = yazisi(el).slice(0, 40);
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();

    // ekrandan yana taşan yazı. Dikey kaydırma kabında overflow-x de "auto" hesaplanır; bu yüzden muafiyet yalnız
    // bilerek yatay kaydırılan ([data-yatay-kaydirma]) kapların içindir.
    const yatayKap = !!el.closest("[data-yatay-kaydirma]");
    if (!yatayKap && (r.right > W + 0.5 || r.left < -0.5) && !el.closest("[inert]")) sorunlar.push(`ekrandan taşan yazı: ${ad(el)} "${metin}"`);

    // kırpılan yazı. Muafiyet yalnız ipucu çapasının içinde, yatayda üç noktayla kısaltılan yazı içindir (tam yazı
    // ipucunda); üç noktasız ya da dikey kırpma her yerde sorundur.
    const kirpar = (o) => o === "hidden" || o === "clip";
    const genis = el.scrollWidth > el.clientWidth + 1 && kirpar(cs.overflowX);
    const uzun = el.scrollHeight > el.clientHeight + 1 && kirpar(cs.overflowY);
    const ipucuVar = !!el.closest("[data-ipucu]") && genis && !uzun && cs.textOverflow === "ellipsis";
    if ((genis || uzun) && el.clientWidth > 0 && !ipucuVar) sorunlar.push(`kırpılan yazı: ${ad(el)} "${metin}" (${el.scrollWidth}x${el.scrollHeight} > ${el.clientWidth}x${el.clientHeight})`);

    // kontrast ve boy
    if (!el.closest(":disabled, [aria-disabled=true]")) {
      const yazi = renkCoz(cs.color);
      if (!yazi) sorunlar.push(`yazı rengi çözülemedi: ${ad(el)} ${cs.color}`);
      else {
        yazi[3] *= opaklik(el);
        const z = zemin(el);
        const k = oran(ust(z, yazi), z);
        const boy = parseFloat(cs.fontSize);
        const buyuk = boy >= 24 || (boy >= 18.66 && +cs.fontWeight >= 700);
        const esik = buyuk ? 3 : 4.5;
        if (k < esik) sorunlar.push(`düşük kontrast ${k.toFixed(2)} < ${esik}: ${ad(el)} "${metin}"`);
      }
    }
    if (parseFloat(cs.fontSize) < 12) sorunlar.push(`12 px altı yazı (${cs.fontSize}): ${ad(el)} "${metin}"`);

    const o = ortuluMu(el);
    if (o) sorunlar.push(`üst üste binme: ${ad(el)} "${metin}" üstünde ${ad(o)}`);
  }

  // ----------------------------------------------------------------- dokunma hedefleri
  const HEDEF = "button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=radio], [role=checkbox], [role=switch]";
  for (const el of document.querySelectorAll(HEDEF)) {
    if (!gorunur(el) || el.closest("[inert]")) continue;
    // Haritanın bölgeleri (yukarıda 5. madde): SVG haritada <svg> içindeki bölgeler, tuval haritasında il başına bir
    // görünmez erişilebilirlik çapası (.ht-capalar; işaretçi olaylarını almaz, dokunma tuvalin kendisine gider).
    if (el.closest("[data-is=harita] svg, [data-is=harita] .ht-capalar")) continue;
    // Etiketin içindeki (görsel olarak gizli ya da küçük) radyo ve onay kutusu: dokunma alanı etikettir.
    const etiket = el.matches("input[type=radio], input[type=checkbox]") ? el.closest("label") : null;
    const olcu = etiket ?? el;
    if (susMu(el) && !etiket) {
      sorunlar.push(`görünmeyen ama odaklanabilen öğe: ${ad(el)}`);
      continue;
    }
    const r = olcu.getBoundingClientRect();
    if (r.width < 44 - 0.01 || r.height < 44 - 0.01) sorunlar.push(`küçük dokunma hedefi ${r.width.toFixed(0)}x${r.height.toFixed(0)}: ${ad(olcu)}`);
    if (!etiket) {
      const o = ortuluMu(el);
      if (o && !yaziOgeleri.includes(el)) sorunlar.push(`üst üste binme: ${ad(el)} üstünde ${ad(o)}`);
    }
  }

  // ----------------------------------------------------------------- HUD portresi
  if (oyun) {
    const kimlik = document.querySelector("[data-is=kimlik]");
    const resim = kimlik?.querySelector("img, .v2-portre");
    if (!resim || !gorunur(resim)) sorunlar.push("HUD portresi görünmüyor");
    else {
      const r = resim.getBoundingClientRect();
      if (r.left < 0 || r.top < 0 || r.right > W || r.bottom > H) sorunlar.push(`HUD portresi ekrandan taşıyor: ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
      if (Math.min(r.width, r.height) < 24) sorunlar.push(`HUD portresi çok küçük: ${r.width.toFixed(0)}x${r.height.toFixed(0)}`);
      const v = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!v || !kimlik.contains(v)) sorunlar.push(`HUD portresinin üstünde: ${v ? ad(v) : "hiçbir şey"}`);
    }
  }

  // ----------------------------------------------------------------- üst çubuk satırları (yatay telefon)
  if (oyun && ustSatir) {
    const ogeler = [];
    const gez = (el) => {
      for (const c of el.children) {
        const cs = getComputedStyle(c);
        if (cs.display === "contents") gez(c);
        else if (cs.display !== "none" && !c.hidden && c.getClientRects().length) ogeler.push(c.getBoundingClientRect());
      }
    };
    const ustCubuk = document.querySelector("[data-is=ust-cubuk]");
    if (ustCubuk) gez(ustCubuk);
    ogeler.sort((a, b) => a.top - b.top);
    let satir = 0;
    let alt = -Infinity;
    for (const r of ogeler) {
      if (r.top >= alt - 1) {
        satir++;
        alt = r.bottom;
      } else alt = Math.max(alt, r.bottom);
    }
    if (satir > ustSatir) sorunlar.push(`üst çubuk ${satir} satır (en çok ${ustSatir})`);
  }

  // ----------------------------------------------------------------- title ve iletişim kutusu adları
  for (const el of document.querySelectorAll("[title]")) sorunlar.push(`title özniteliği: ${ad(el)}`);
  for (const el of document.querySelectorAll("[role=dialog], [role=alertdialog], dialog")) {
    if (!gorunur(el)) continue;
    const etiket = (el.getAttribute("aria-label") ?? "").trim();
    const bagli = (el.getAttribute("aria-labelledby") ?? "")
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => document.getElementById(id)?.textContent.trim() ?? "")
      .join("");
    if (!etiket && !bagli) sorunlar.push(`adsız iletişim kutusu: ${ad(el)}`);
    const baslik = el.querySelector(".v2-ipucu-sayfa-baslik");
    if (baslik && !baslik.textContent.trim()) sorunlar.push(`başlığı boş ipucu sayfası: ${ad(el)}`);
  }

  // ----------------------------------------------------------------- simgeler
  for (const u of document.querySelectorAll("svg use")) {
    const href = u.getAttribute("href") ?? "";
    if (!href.includes("ikonlar.svg#")) continue;
    const id = href.split("#")[1];
    if (!simgeler.includes(id)) sorunlar.push(`eksik simge: ${id}`);
  }
  // Ad ve boy (yukarıda 11 ve 12). inert öğeler yardımcı teknolojiye kapalıdır; yoklanmaz.
  const tumYazi = (e) => (e.innerText ?? e.textContent ?? "").replace(/\s+/g, " ").trim();
  const etiketi = (e) =>
    (e.getAttribute("aria-label") ?? "").trim() ||
    (e.getAttribute("aria-labelledby") ?? "")
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join(" ")
      .trim();
  for (const x of document.querySelectorAll(".pikon, svg.ikon")) {
    if (!gorunur(x) || x.closest("[inert]")) continue;
    const boyali = x.classList.contains("pikon");
    const r = x.getBoundingClientRect();
    const boy = Math.min(r.width, r.height);
    const simge = x.dataset.pikon ?? x.querySelector("use")?.getAttribute("href")?.split("#ikon-")[1] ?? "?";
    const yer = `${boyali ? "boyalı" : "çizgi"} simge ${simge} (${ad(x.parentElement)})`;
    if (boy < 14 - 0.01) sorunlar.push(`14 px altı simge ${boy.toFixed(1)} px: ${yer}`);
    if (boyali) {
      const ic = r.width * (x.classList.contains("pikon-madalyon") ? pikon.oran : 1);
      // Gece temasında takım maske olarak çizilir (altın kakma), kâğıtta ve eski sayfalarda zemin resmi olarak.
      const stil = getComputedStyle(x);
      const kucukTakim = `${stil.maskImage} ${stil.webkitMaskImage} ${stil.backgroundImage}`.includes("ikonlar~kucuk");
      if (ic < pikon.esik - 0.5 && !kucukTakim) sorunlar.push(`küçük simge ana takımdan (${ic.toFixed(1)} px < ${pikon.esik}): ${yer}`);
      if (ic >= pikon.esik + 0.5 && kucukTakim) sorunlar.push(`büyük simge küçük boy takımdan (${ic.toFixed(1)} px >= ${pikon.esik}): ${yer}`);
    }
    if (x.getAttribute("role") === "img") {
      if (!etiketi(x)) sorunlar.push(`adsız simge (role=img, etiket yok): ${yer}`);
      continue;
    }
    if (x.getAttribute("aria-hidden") !== "true") {
      sorunlar.push(`simge ne adlı ne süs (role=img ya da aria-hidden yok): ${yer}`);
      continue;
    }
    const kap = x.closest('button, a[href], summary, label, [role="button"], [role="tab"], [role="menuitem"], [role="radio"], [role="img"], [role="progressbar"], [role="meter"], [aria-label]');
    if (kap) {
      if (!etiketi(kap) && !tumYazi(kap)) sorunlar.push(`simgenin denetimi adsız: ${yer}`);
      continue;
    }
    let ata = x.parentElement;
    let adli = false;
    for (let i = 0; i < 3 && ata && !adli; i++, ata = ata.parentElement) adli = !!tumYazi(ata);
    if (!adli) sorunlar.push(`simgenin yanında adı yok: ${yer}`);
  }

  // Denetim kaydırmalarını geri al.
  for (const [e, [x, y]] of kaydirilan) {
    e.scrollLeft = x;
    e.scrollTop = y;
  }
  return [...new Set(sorunlar)];
}

const yatayTelefonMu = (g, y) => y <= 480 && g > y;
const telefonMu = (g, y) => g < 600 && !yatayTelefonMu(g, y);
/** Yatay telefonda üst çubuk en çok iki satır olmalı (ARAYUZ-V2.md §7). */
const ustSatirSiniri = (g, y) => (yatayTelefonMu(g, y) ? 2 : null);

/**
 * Karar penceresindeki olay sahnesi (sayfada çalışır). Sahne 16:9 çizilir ve KIRPILMADAN gösterilir (ana plan Faz 4b):
 * resim kutusu 16:9 olmalı, başlığın üstüne binmemeli, pencereden taşmamalı. Geniş ya da alçak ekranda pencere iki
 * sütundur: seçenekler sahnenin yanında durur ve ilki kaydırmadan görünür. Sahne yoksa null döner.
 */
function sahneDenetle() {
  const pencere = document.querySelector("[data-is=olay-penceresi]");
  const bant = pencere?.querySelector(".v2-olay-bant-sahne");
  if (!bant) return null;
  const kutu = (e) => e.getBoundingClientRect();
  const resim = bant.querySelector("img");
  const [r, p, baslik] = [kutu(resim), kutu(pencere), kutu(pencere.querySelector(".v2-olay-baslik"))];
  const sorunlar = [];
  const oran = r.width / r.height;
  if (!(Math.abs(oran - 16 / 9) <= 0.01)) sorunlar.push(`sahne kırpılıyor: resim kutusu ${Math.round(r.width)}x${Math.round(r.height)} (oran ${oran.toFixed(3)}, 16:9 olmalı)`);
  if (!resim.naturalWidth) sorunlar.push("sahne resmi yüklenmedi");
  else if (Math.abs(resim.naturalWidth / resim.naturalHeight - 16 / 9) > 0.01) sorunlar.push(`sahne dosyası 16:9 değil: ${resim.naturalWidth}x${resim.naturalHeight}`);
  if (baslik.top < r.bottom - 1 && baslik.left < r.right - 1 && baslik.right > r.left + 1) sorunlar.push(`sahne başlığın üstüne biniyor (sahne altı ${Math.round(r.bottom)}, başlık üstü ${Math.round(baslik.top)})`);
  if (r.left < p.left - 1 || r.right > p.right + 1) sorunlar.push(`sahne pencereden taşıyor (${Math.round(r.left)}..${Math.round(r.right)}, pencere ${Math.round(p.left)}..${Math.round(p.right)})`);
  const ilk = pencere.querySelector(".v2-secenek");
  const ikiSutun = innerWidth >= 1024 || (innerHeight <= 480 && innerWidth > innerHeight) || (innerWidth >= 700 && innerHeight <= 700);
  if (ilk && ikiSutun) {
    const s = kutu(ilk);
    if (s.left < r.right - 1) sorunlar.push(`geniş ya da alçak ekranda seçenekler sahnenin yanında değil (seçenek solu ${Math.round(s.left)}, sahne sağı ${Math.round(r.right)})`);
    if (s.top > innerHeight - 24) sorunlar.push(`ilk seçenek kaydırmadan görünmüyor (üstü ${Math.round(s.top)}, ekran ${innerHeight})`);
  } else if (ilk && Math.abs(r.width - pencere.clientWidth) > 2) sorunlar.push(`tek sütunda sahne pencere genişliğinde değil (${Math.round(r.width)}, pencere ${pencere.clientWidth})`);
  return sorunlar;
}

async function durumDenetle({ sayfa, hatalar, g, y, durum, oyun, sonuc }) {
  // Kısa bildirimler geçicidir; denetimi örtmesin diye kaldırılır.
  await sayfa.evaluate(() => document.querySelectorAll(".v2-bildirim").forEach((b) => b.remove()));
  await sayfa.screenshot({ path: resolve(cikti, `v2-${durum}-${g}x${y}.png`), fullPage: durum === "secim" });
  const sorunlar = await sayfa.evaluate(matrisDenetle, { oyun, simgeler: SIMGELER, pikon: PIKON, ustSatir: ustSatirSiniri(g, y) });
  const anahtar = `${g}x${y} ${durum}`;
  sonuc.push({ boy: `${g}x${y}`, durum, sorun: sorunlar.length, hata: hatalar.length });
  return [...hatalar.splice(0).map((h) => `${anahtar}: ${h}`), ...sorunlar.map((s) => `${anahtar}: ${s}`)];
}

const tumSorunlar = [];
const sonuc = [];
for (const [i, [g, y, sabitSehzade]] of boylar.entries()) {
  const sehzade = tekSehzade ?? sabitSehzade ?? SEHZADELER[TUM_BOYLAR.findIndex(([a, b]) => a === g && b === y) % SEHZADELER.length];
  const baglam = await tarayici.newContext({ viewport: { width: g, height: y }, deviceScaleFactor: 1, hasTouch: g < 1024, isMobile: false });
  const sayfa = await baglam.newPage();
  const hatalar = [];
  sayfa.on("console", (m) => m.type() === "error" && hatalar.push(`konsol: ${m.text()}`));
  sayfa.on("pageerror", (h) => hatalar.push(`sayfa: ${h.message}`));
  sayfa.on("requestfailed", (r) => hatalar.push(`istek: ${r.url()} ${r.failure()?.errorText}`));
  sayfa.on("response", (r) => r.status() >= 400 && hatalar.push(`yanıt ${r.status()}: ${r.url()}`));

  // 1) başlangıç akışı: senaryo seçimi, sonra şehzade seçimi
  await sayfa.goto(`${adres}?v2=1${DIL_EKI}`, { waitUntil: "load" });
  await sayfa.waitForSelector("[data-is=senaryo-tarihi]", { timeout: 15000 });
  await otur(sayfa);
  tumSorunlar.push(...(await durumDenetle({ sayfa, hatalar, g, y, durum: "senaryo", oyun: false, sonuc })));
  const senaryo = i % 2 ? "alternatif" : "tarihi";
  await sayfa.click(`[data-is=senaryo-${senaryo}]`);
  await sayfa.waitForSelector(`[data-is=sec-${sehzade}]`, { state: "visible" });
  await otur(sayfa, 150);
  tumSorunlar.push(...(await durumDenetle({ sayfa, hatalar, g, y, durum: "secim", oyun: false, sonuc })));
  sonuc.at(-1).not = senaryo;
  // seçim ekranında başlık seçili şehzadeyi söyler; seçim değişince başlat düğmesi de değişir
  await sayfa.click(`[data-is=sec-${sehzade}]`);
  assert.equal(await sayfa.getAttribute(`[data-is=sec-${sehzade}]`, "aria-checked"), "true", `${g}x${y}: ${sehzade} seçilemedi`);
  assert.equal(await sayfa.isVisible("[data-is=zorluk-secimi]"), senaryo === "alternatif", `${g}x${y}: zorluk seçimi yalnız Alternatif tarihte görünür`);
  // Rozet motorun ölçümünden gelir (veri.senaryo, PR #393); ölçüm yoksa Tarihî senaryoda da rozet çizilmez (yer tutucu yok).
  const rozetVar = await sayfa.evaluate((s) => Boolean(window.__fetretV2.A.hamVeri().senaryo?.tarihi?.sehzadeler?.[s]?.rozet), sehzade);
  // Geniş ekranda rozet her portrededir (karşılaştırılır), telefonda yalnız seçilenin bilgisinde.
  const rozetGorunur = (await Promise.all([`[data-sehzade=${sehzade}] .v2-kart-zorluk`, `[data-ayrinti=${sehzade}] .v2-kart-zorluk`].map((sec) => sayfa.isVisible(sec)))).some(Boolean);
  assert.equal(rozetGorunur, senaryo === "tarihi" && rozetVar, `${g}x${y}: zorluk rozeti yalnız Tarihî senaryoda ve ölçüm varsa görünür`);
  assert.equal(await sayfa.isVisible(`[data-sehzade=${sehzade}] .v2-yer-tutucu`), false, `${g}x${y}: yer tutucu yok`);

  // 2) oyun: olay penceresi
  await sayfa.goto(`${adres}?v2=1${DIL_EKI}&sehzade=${sehzade}&tohum=${TOHUM}`, { waitUntil: "load" });
  await sayfa.waitForSelector("[data-is=oyun]", { timeout: 15000 });
  await otur(sayfa);
  // Harita açılışı: Güçler listesi dar ya da basık bölmede kapalı başlar; açık başladığı yerde haritayı örtmez.
  await sayfa.waitForSelector("[data-is=harita][data-hazir]", { timeout: 20000 });
  const lejant = await sayfa.evaluate(() => {
    const kap = document.querySelector("[data-is=harita-kap]");
    const liste = kap?.querySelector(".h3-gucler");
    if (!liste) return null;
    const [b, l] = [kap.getBoundingClientRect(), liste.getBoundingClientRect()];
    return { acik: liste.open, en: l.width / b.width, bolme: [Math.round(b.width), Math.round(b.height)] };
  });
  assert.ok(lejant, `${g}x${y}: haritada Güçler listesi yok`);
  assert.equal(lejant.acik, lejant.bolme[0] >= GUCLER_ACIK[0] && lejant.bolme[1] >= GUCLER_ACIK[1], `${g}x${y}: Güçler listesi ${lejant.bolme.join("x")} bölmede ${lejant.acik ? "açık" : "kapalı"} başladı (eşik ${GUCLER_ACIK.join("x")})`);
  assert.ok(!lejant.acik || lejant.en <= GUCLER_EN_COK, `${g}x${y}: açık Güçler listesi harita bölmesinin eninin %${Math.round(lejant.en * 100)}'ini örtüyor (en çok %${GUCLER_EN_COK * 100})`);
  const pencere = await sayfa.$("[data-is=olay-penceresi]");
  if (pencere) {
    const modal = await sayfa.evaluate(() => ({
      govde: document.querySelector(".v2-govde").inert,
      alt: document.querySelector("[data-is=alt]").inert,
      odak: !!document.activeElement?.closest("[data-is=olay-penceresi]"),
    }));
    assert.deepEqual(modal, { govde: true, alt: true, odak: true }, `${g}x${y}: pencere açıkken gövde inert ve odak pencerede olmalı`);
    // Olay sahnesi kırpılmadan (16:9) görünür; "Tarihte" notu açılmadan, pencerenin ilk hâlinde ölçülür.
    await sayfa.waitForFunction(() => document.querySelector("[data-is=olay-penceresi] .v2-olay-bant-sahne img")?.complete !== false, null, { timeout: 15000 });
    const sahne = await sayfa.evaluate(sahneDenetle);
    assert.ok(sahne, `${g}x${y}: açılış kararında olay sahnesi olmalı (her kartın görseli var)`);
    tumSorunlar.push(...sahne.map((x) => `${g}x${y} karar: ${x}`));
    // "Tarihte" notu (kaynak künyeleri ve bağlantıları) açık denetlenir: kapalıyken içi hiç ölçülmezdi.
    const acilanNot = await sayfa.evaluate(() => {
      const l = [...document.querySelectorAll("[data-is=olay-penceresi] details")];
      for (const d of l) d.open = true;
      return l.length;
    });
    if (acilanNot) await otur(sayfa, 150);
    tumSorunlar.push(...(await durumDenetle({ sayfa, hatalar, g, y, durum: "karar", oyun: true, sonuc })));
    sonuc.at(-1).not = acilanNot ? `${acilanNot} not açık, ${await sayfa.$$eval("[data-is=olay-penceresi] .v2-kaynaklar-liste a", (l) => l.length)} kaynak bağlantısı` : "notsuz karar";
    await sayfa.click("[data-is=karar-sakla]");
    await sayfa.waitForSelector("[data-is=olay-penceresi]", { state: "detached" });
  } else sonuc.push({ boy: `${g}x${y}`, durum: "karar", not: `${sehzade} için açılışta bekleyen karar yok` });

  // 3) panel: telefonda alt çekmece, öbür boylarda sağ panel; Hedefler sekmesi
  await paneleGit(sayfa, "hedefler");
  if (telefonMu(g, y)) assert.equal(await sayfa.getAttribute("[data-is=panel]", "data-cekmece"), "yarim");
  await otur(sayfa, 450);
  tumSorunlar.push(...(await durumDenetle({ sayfa, hatalar, g, y, durum: "panel", oyun: true, sonuc })));

  // 4) ipucu: Hazine
  if (telefonMu(g, y)) {
    await sayfa.click("[data-is=cekmece-kapat]");
    await sayfa.waitForFunction(() => document.querySelector("[data-is=panel]").dataset.cekmece === "kapali");
  }
  await sayfa.click('[data-kaynak="hazine"]');
  await sayfa.waitForSelector(".v2-ipucu", { timeout: 5000 });
  await otur(sayfa, 250);
  const kutu = await sayfa.$eval(".v2-ipucu", (k) => {
    const r = k.getBoundingClientRect();
    return { sol: r.left, ust: r.top, sag: r.right, alt: r.bottom, rol: k.getAttribute("role") };
  });
  assert.ok(kutu.sol >= 0 && kutu.ust >= 0 && kutu.sag <= g + 0.5 && kutu.alt <= y + 0.5, `${g}x${y}: ipucu ekrandan taşıyor ${JSON.stringify(kutu)}`);
  assert.equal(kutu.rol, telefonMu(g, y) ? "dialog" : "tooltip", `${g}x${y}: ipucu rolü`);
  tumSorunlar.push(...(await durumDenetle({ sayfa, hatalar, g, y, durum: "ipucu", oyun: true, sonuc })));
  await sayfa.keyboard.press("Escape");
  assert.equal(await sayfa.$$eval(".v2-ipucu", (l) => l.length), 0, `${g}x${y}: Escape ipucunu kapatmadı`);

  // 5) yük (yalnız 600 px'ten dar yatay telefonda): karar çipi, iki tehdit, ondalıklı meşruiyet. Açılış
  // tarihinde iki satırda kalmalı, öğeleri üst üste binmemeli.
  if (g < 600 && yatayTelefonMu(g, y)) {
    const yuk = await sayfa.evaluate(() => {
      const { A } = window.__fetretV2;
      const d = structuredClone(A.hamDurum());
      const p = d.oyuncu;
      const benim = Object.keys(d.bolgeler).filter((b) => d.bolgeler[b].sahip === p);
      const rakip = Object.keys(d.sehzadeler).find((q) => q !== p && d.sehzadeler[q].hayatta);
      for (const b of benim.slice(0, 2)) d.kusatmalar[b] = { kim: rakip, ilerleme: 1, icerde: null };
      for (const k of Object.keys(d.sehzadeler[p].mesruiyet)) d.sehzadeler[p].mesruiyet[k] = 66.6;
      A.durumYaz(d);
      return { tehdit: A.ustCubuk().tehdit.sayi, cip: !document.querySelector("[data-is=karar-cip]")?.hidden };
    });
    assert.ok(yuk.cip, `${g}x${y}: yük durumunda karar çipi görünmeli`);
    assert.ok(yuk.tehdit >= 2 || sehzade === "musa", `${g}x${y}: yük durumunda iki tehdit bekleniyordu (${yuk.tehdit})`);
    await otur(sayfa, 250);
    tumSorunlar.push(...(await durumDenetle({ sayfa, hatalar, g, y, durum: "yuk", oyun: true, sonuc })));
    sonuc.at(-1).not = `karar çipi, ${yuk.tehdit} tehdit, meşruiyet 66,6`;
  }

  // 6) Divan karar kartları: bekleyen kararlar verilir (karar beklerken motor karar listesi vermez), Divan sekmesi açılır.
  const eylemSayisi = await sayfa.evaluate(() => {
    const { A } = window.__fetretV2;
    for (let n = 0; A.bekleyenKarar() && n < 10; n++) A.kararVer(A.bekleyenKarar().secenekler[0].id);
    return A.eylemler().length;
  });
  await paneleGit(sayfa, "divan");
  await sayfa.waitForSelector('.v2-is[data-is="eylem"]', { timeout: 5000 });
  await otur(sayfa, 450);
  tumSorunlar.push(...(await durumDenetle({ sayfa, hatalar, g, y, durum: "divan", oyun: true, sonuc })));
  sonuc.at(-1).not = `${await sayfa.$$eval('.v2-is[data-is="eylem"]', (l) => l.length)} iş düğmesi, ${eylemSayisi} karar`;

  // 7) Sürüm 2 panelleri: her panel açılır, grupları da açık ölçülür (taşma, dokunma alanı, karşıtlık).
  for (const id of PANELLER.filter((x) => x !== "divan")) {
    await paneleGit(sayfa, id);
    await sayfa.evaluate(() => document.querySelectorAll("[data-is=panel-govde] details").forEach((d) => (d.open = true)));
    await otur(sayfa, 250);
    tumSorunlar.push(...(await durumDenetle({ sayfa, hatalar, g, y, durum: `panel-${id}`, oyun: true, sonuc })));
  }
  // 7b) Harita kip listesi açık ve ilk adımlar rehberi ekranda (yatay telefonda rehber gizlidir).
  if (telefonMu(g, y)) {
    await sayfa.click("[data-is=cekmece-kapat]");
    await sayfa.waitForFunction(() => document.querySelector("[data-is=panel]").dataset.cekmece === "kapali");
  }
  await sayfa.click("[data-is=harita-kip-ac]");
  await otur(sayfa, 250);
  tumSorunlar.push(...(await durumDenetle({ sayfa, hatalar, g, y, durum: "kipler", oyun: true, sonuc })));
  await sayfa.keyboard.press("Escape");
  assert.equal(await sayfa.isVisible("[data-is=harita-kipler]"), false, `${g}x${y}: Escape kip listesini kapatmadı`);
  await sayfa.click("[data-is=menu]");
  await sayfa.click('[data-menu="nasil"]');
  await sayfa.click("[data-is=rehber-ac]");
  await otur(sayfa, 250);
  assert.equal(await sayfa.isVisible("[data-is=rehber]"), !yatayTelefonMu(g, y), `${g}x${y}: rehber`);
  tumSorunlar.push(...(await durumDenetle({ sayfa, hatalar, g, y, durum: "rehber", oyun: true, sonuc })));
  if (!yatayTelefonMu(g, y)) await sayfa.click("[data-is=rehber-gec]");

  // 8) Menü ve kayıt penceresi: açıkken arkası inert, odak pencerede; Escape kapatır ve odak menü düğmesine döner.
  await sayfa.click("[data-is=menu]");
  await sayfa.waitForSelector("[data-is=pencere]", { timeout: 5000 });
  const menuHali = await sayfa.evaluate(() => ({ govde: document.querySelector(".v2-govde").inert, alt: document.querySelector("[data-is=alt]").inert, odak: !!document.activeElement?.closest("[data-is=pencere]") }));
  assert.deepEqual(menuHali, { govde: true, alt: true, odak: true }, `${g}x${y}: menü açıkken arkası inert ve odak pencerede olmalı`);
  tumSorunlar.push(...(await durumDenetle({ sayfa, hatalar, g, y, durum: "menu", oyun: true, sonuc })));
  await sayfa.click('[data-menu="nasil"]');
  await sayfa.evaluate(() => document.querySelectorAll("[data-is=pencere] details").forEach((d) => (d.open = true))); // sözlük ve ayrıntılar da ölçülür
  await otur(sayfa, 250);
  tumSorunlar.push(...(await durumDenetle({ sayfa, hatalar, g, y, durum: "nasil", oyun: true, sonuc })));
  await sayfa.keyboard.press("Escape");
  await sayfa.waitForFunction(() => document.querySelector("[data-is=ek-katman]").hidden);
  assert.equal(await sayfa.evaluate(() => document.activeElement?.dataset.is), "menu", `${g}x${y}: pencere kapanınca odak menü düğmesine dönmeli`);

  // 9) Kişi penceresi: saray panelindeki ilk ad bağlantısından açılır ("Söz ver" bölümü ve iş düğmeleriyle ölçülür).
  await paneleGit(sayfa, "saray");
  await sayfa.evaluate(() => document.querySelector("[data-is=panel-govde] button.v2-kisi-ad").click());
  await sayfa.waitForSelector('[data-is=pencere][data-tur="kisi"]', { timeout: 5000 });
  assert.equal(await sayfa.evaluate(() => document.querySelectorAll(".v2-ipucu:not([hidden]), .v2-ipucu-sayfa:not([hidden])").length), 0, `${g}x${y}: kişi penceresi açılınca ipucu kendiliğinden açılmamalı`);
  await otur(sayfa, 250);
  tumSorunlar.push(...(await durumDenetle({ sayfa, hatalar, g, y, durum: "kisi", oyun: true, sonuc })));
  sonuc.at(-1).not = `${await sayfa.$$eval('[data-is="soz"]', (l) => l.length)} söz düğmesi`;
  await sayfa.keyboard.press("Escape");
  await sayfa.waitForFunction(() => document.querySelector("[data-is=ek-katman]").hidden);

  await baglam.close();
  if (i === 0 || process.env.FETRET_MATRIS_AYRINTI) console.log(`${g}x${y} (${sehzade}) bitti`);
}

/**
 * Pencereye, belgeye ve medya sorgularına bağlı canlı dinleyicileri sayar (sayfa yüklenmeden kurulur). Oyun her
 * kaldırıldığında kendi dinleyicilerini çözmeli; yoksa her yeni oyun eskisinin DOM'unu bellekte tutar.
 */
function dinleyiciSayaci() {
  const kayitlar = [];
  const izle = (t) => t === window || t === document || (typeof MediaQueryList !== "undefined" && t instanceof MediaQueryList);
  const yakala = (o) => (typeof o === "boolean" ? o : Boolean(o?.capture));
  const bul = (t, tur, fn, o) => kayitlar.findIndex((k) => k.t === t && k.tur === tur && k.fn === fn && k.c === yakala(o));
  const ekle = EventTarget.prototype.addEventListener;
  const cikar = EventTarget.prototype.removeEventListener;
  EventTarget.prototype.addEventListener = function (tur, fn, o) {
    if (izle(this) && fn && bul(this, tur, fn, o) < 0) kayitlar.push({ t: this, tur, fn, c: yakala(o) });
    return ekle.call(this, tur, fn, o);
  };
  EventTarget.prototype.removeEventListener = function (tur, fn, o) {
    const i = bul(this, tur, fn, o);
    if (i >= 0) kayitlar.splice(i, 1);
    return cikar.call(this, tur, fn, o);
  };
  window.__matrisDinleyici = () => kayitlar.length;
}

// Davranış denetimleri: odak tuzağı ve odak dönüşü, yeni oyunda odak, saat akarken HUD ve tarih ipucu, oyunlar arası
// dinleyici sızıntısı; kısa yatay ekranda klavyeyle ipucu kaydırma; telefonda ipucu sayfalarının adı.
const davranis = [];
{
  const baglam = await tarayici.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await baglam.addInitScript(dinleyiciSayaci);
  const sayfa = await baglam.newPage();
  const hatalar = [];
  sayfa.on("pageerror", (h) => hatalar.push(`sayfa: ${h.message}`));
  sayfa.on("console", (m) => m.type() === "error" && hatalar.push(`konsol: ${m.text()}`));
  await sayfa.goto(`${adres}?v2=1${DIL_EKI}&sehzade=mehmed&tohum=${TOHUM}`, { waitUntil: "load" });
  await sayfa.waitForSelector("[data-is=olay-penceresi]", { timeout: 15000 });
  await otur(sayfa);
  const dinleyici0 = await sayfa.evaluate(() => window.__matrisDinleyici());
  const odak = () =>
    sayfa.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return "body";
      const p = document.querySelector("[data-is=olay-penceresi]");
      const yer = p?.contains(e) ? "pencere" : e.closest("[data-is=ust-cubuk]") ? "ust" : "baska";
      return `${yer}:${e.tagName.toLowerCase()}${e.dataset.secenek ? `[${e.dataset.secenek}]` : e.dataset.is ? `[${e.dataset.is}]` : ""}`;
    });
  // Pencerenin sekme sırası: seçenekler, (varsa) "Tarihte" özeti ve bağlantıları, "Önce haritaya bak".
  const sira = await sayfa.evaluate(() => {
    const p = document.querySelector("[data-is=olay-penceresi]");
    return [...p.querySelectorAll("button, details > summary, a[href]")].filter((e) => e.getClientRects().length && e.checkVisibility({ visibilityProperty: true })).map((e) => `pencere:${e.tagName.toLowerCase()}${e.dataset.secenek ? `[${e.dataset.secenek}]` : e.dataset.is ? `[${e.dataset.is}]` : ""}`);
  });
  assert.ok(sira.length >= 3 && sira.includes("pencere:summary"), `davranış: pencerede seçenek ve "Tarihte" özeti bekleniyordu: ${sira}`);
  assert.equal(await odak(), "pencere:h2", "davranış: pencere açılınca odak başlıkta");
  // Başlıktan Shift+Tab sona, sonra geriye doğru bütün sıra (özet dahil), baştan yine sona.
  const geri = [];
  for (let i = 0; i < sira.length + 1; i++) {
    await sayfa.keyboard.press("Shift+Tab");
    geri.push(await odak());
  }
  assert.deepEqual(geri, [...[...sira].reverse(), sira.at(-1)], "davranış: Shift+Tab pencerenin içinde geriye döner");
  const ileri = [];
  for (let i = 0; i < sira.length; i++) {
    await sayfa.keyboard.press("Tab");
    ileri.push(await odak());
  }
  // Shift+Tab turu son öğede bitti: Tab oradan başa sarar ve sırayı baştan yürür.
  assert.deepEqual(ileri, sira, "davranış: Tab pencerenin içinde ileri döner");
  // Odak dışarıdayken (üst çubuk inert değil): Tab pencerenin başına, Shift+Tab sonuna.
  await sayfa.focus("[data-is=kimlik]");
  await sayfa.keyboard.press("Tab");
  assert.equal(await odak(), sira[0], "davranış: dışarıdan Tab pencerenin başına");
  await sayfa.focus("[data-is=kimlik]");
  await sayfa.keyboard.press("Shift+Tab");
  assert.equal(await odak(), sira.at(-1), "davranış: dışarıdan Shift+Tab pencerenin sonuna");
  // Klavyeyle karar: pencere kapanınca odak boşa düşmez.
  await sayfa.focus(`[data-is=olay-penceresi] [data-secenek]`);
  await sayfa.keyboard.press("Enter");
  await sayfa.waitForTimeout(200);
  // Pencere kararın sonucuna döner, odak "Devam et"tedir (K-155); ikinci Enter sürdürür.
  assert.equal(await odak(), "pencere:button[sonuc-devam]", "davranış: karardan sonra odak sonucun Devam et düğmesinde");
  await sayfa.keyboard.press("Enter");
  await sayfa.waitForTimeout(200);
  const sonra = await odak();
  assert.ok(sonra !== "body", `davranış: sonuçtan sonra odak boşa düştü (${sonra})`);
  // Motor yığını: saat en yüksek hızda akarken tarih her karede ilerler ve tarih ipucu fareyle açılır.
  const yigin = await sayfa.evaluate(() => window.__fetretV2.A.yigin);
  if (yigin) {
    await sayfa.evaluate(() => {
      const { A } = window.__fetretV2;
      while (A.bekleyenKarar()) A.kararVer(A.bekleyenKarar().secenekler[0].id);
      A.hizAyarla(A.saatDurumu().enYuksekHiz);
    });
    const t0 = await sayfa.textContent(".v2-tarih-ana");
    await sayfa.click("[data-is=oynat]");
    await sayfa.waitForTimeout(400);
    const t1 = await sayfa.textContent(".v2-tarih-ana");
    const akiyor = await sayfa.evaluate(() => window.__fetretV2.A.saatDurumu().calisiyor);
    assert.notEqual(t1, t0, "davranış: saat akarken üst çubuktaki tarih ilerlemeli");
    if (akiyor) {
      await sayfa.hover("[data-is=tarih]");
      const acildi = await sayfa.waitForSelector(".v2-ipucu", { timeout: 1500 }).then(
        () => true,
        () => false,
      );
      assert.ok(acildi, "davranış: saat en yüksek hızda akarken tarih ipucu fareyle açılmalı");
      // Açık ipucu saatle birlikte güncellenir (eskiden açıldığı günde kalıyordu).
      const ipucuOnce = await sayfa.textContent(".v2-ipucu .v2-ipucu-baslik");
      await sayfa.waitForTimeout(400);
      const ipucuSonra = await sayfa.textContent(".v2-ipucu .v2-ipucu-baslik");
      if (await sayfa.evaluate(() => window.__fetretV2.A.saatDurumu().calisiyor)) assert.notEqual(ipucuSonra, ipucuOnce, "davranış: açık tarih ipucu saat akarken güncellenmeli");
    }
    await sayfa.mouse.move(0, 400);
    if (await sayfa.evaluate(() => window.__fetretV2.A.saatDurumu().calisiyor)) await sayfa.evaluate(() => window.__fetretV2.A.oynatDuraklat());
  }
  // Oyun sonu, "Yeni oyun": odak seçim ekranının başlığına.
  await sayfa.evaluate(() => {
    const { A } = window.__fetretV2;
    const d = structuredClone(A.hamDurum());
    d.sonuc = { durum: "fetret", tur: d.tur, kazanan: null };
    A.durumYaz(d);
  });
  await sayfa.waitForSelector("[data-is=yeni-oyun]");
  await sayfa.focus("[data-is=yeni-oyun]");
  await sayfa.keyboard.press("Enter");
  await sayfa.waitForSelector("[data-is=secim]");
  assert.equal(await sayfa.evaluate(() => document.activeElement?.tagName.toLowerCase()), "h1", "davranış: yeni oyunda odak seçim başlığına");
  // Senaryo seçilince odak 2. adımın başlığına, "Senaryoya dön" ile seçilen senaryo kartına gider.
  await sayfa.focus("[data-is=senaryo-alternatif]");
  await sayfa.keyboard.press("Enter");
  await sayfa.waitForSelector("[data-is=sehzade-adim]", { state: "visible" });
  assert.equal(await sayfa.evaluate(() => document.activeElement?.tagName.toLowerCase()), "h1", "davranış: senaryo seçilince odak şehzade adımının başlığına");
  await sayfa.focus("[data-is=secim-geri]");
  await sayfa.keyboard.press("Enter");
  await sayfa.waitForSelector("[data-is=senaryo-adim]", { state: "visible" });
  assert.equal(await sayfa.evaluate(() => document.activeElement?.dataset.is), "senaryo-alternatif", "davranış: geri dönünce odak seçilen senaryoya");
  davranis.push(yigin ? "odak, saat ve ipucu" : "odak");
  // Üç kez yeni oyun: canlı dinleyici sayısı ilk oyundakiyle aynı kalmalı.
  for (let i = 0; i < 3; i++) {
    if (i > 0) {
      await sayfa.evaluate(() => {
        const { A } = window.__fetretV2;
        const d = structuredClone(A.hamDurum());
        d.sonuc = { durum: "fetret", tur: d.tur, kazanan: null };
        A.durumYaz(d);
      });
      await sayfa.click("[data-is=yeni-oyun]");
      await sayfa.waitForSelector("[data-is=secim]");
    }
    await sayfa.click("[data-is=senaryo-tarihi]");
    await sayfa.click("[data-is=basla]");
    await sayfa.waitForSelector("[data-is=oyun]");
    await otur(sayfa, 150);
  }
  const dinleyici3 = await sayfa.evaluate(() => window.__matrisDinleyici());
  assert.equal(dinleyici3, dinleyici0, `davranış: üç yeni oyundan sonra canlı dinleyici ${dinleyici0} → ${dinleyici3} (sızıntı)`);
  davranis.push("sızıntı");
  assert.deepEqual(hatalar, [], "davranış: sayfa hatası");
  await baglam.close();
}
// Kısa yatay ekran: klavyeyle açılan ipucu sığmayıp kırpılırsa çapa odaktayken oklar, Home ve End kutuyu kaydırır.
{
  const baglam = await tarayici.newContext({ viewport: { width: 480, height: 320 }, deviceScaleFactor: 1 });
  const sayfa = await baglam.newPage();
  await sayfa.goto(`${adres}?v2=1${DIL_EKI}&sehzade=suleyman&tohum=${TOHUM}`, { waitUntil: "load" });
  await sayfa.waitForSelector("[data-is=oyun]", { timeout: 15000 });
  if (await sayfa.$("[data-is=karar-sakla]")) await sayfa.click("[data-is=karar-sakla]");
  await otur(sayfa);
  await sayfa.focus("[data-is=kimlik]");
  for (let i = 0; i < 12 && !(await sayfa.evaluate(() => document.activeElement?.dataset.kaynak === "hazine")); i++) await sayfa.keyboard.press("Tab");
  const kutu = () =>
    sayfa.evaluate(() => {
      const a = document.activeElement;
      const k = document.getElementById(a?.getAttribute("aria-describedby") ?? "");
      return k ? { capa: a.dataset.kaynak ?? null, ust: k.scrollTop, enCok: k.scrollHeight - k.clientHeight } : null;
    });
  const k0 = await kutu();
  assert.ok(k0?.capa === "hazine", `davranış: Hazine klavyeyle odaklanınca ipucu açılmalı (${JSON.stringify(k0)})`);
  if (k0.enCok > 1) {
    await sayfa.keyboard.press("End");
    const k1 = await kutu();
    assert.ok(k1 && Math.abs(k1.ust - k1.enCok) <= 1, `davranış: End kırpılmış ipucunu sona kaydırmalı (${JSON.stringify(k1)})`);
    await sayfa.keyboard.press("Home");
    assert.equal((await kutu())?.ust, 0, "davranış: Home ipucunu başa kaydırmalı");
    await sayfa.keyboard.press("ArrowDown");
    const k2 = await kutu();
    assert.ok(k2?.capa === "hazine" && k2.ust > 0, `davranış: aşağı ok ipucunu kaydırmalı, odak çapada kalmalı (${JSON.stringify(k2)})`);
    davranis.push("kırpık ipucu klavyeyle kayar");
  } else davranis.push("ipucu sığdı (kaydırma denenmedi)");
  await baglam.close();
}
// Telefonda üst çubuktaki her ipucu bir sayfa (dialog) olarak açılır: adı ve görünür başlığı olmalı.
{
  const baglam = await tarayici.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true });
  const sayfa = await baglam.newPage();
  await sayfa.goto(`${adres}?v2=1${DIL_EKI}&sehzade=mehmed&tohum=${TOHUM}`, { waitUntil: "load" });
  await sayfa.waitForSelector("[data-is=oyun]", { timeout: 15000 });
  if (await sayfa.$("[data-is=karar-sakla]")) await sayfa.click("[data-is=karar-sakla]");
  await otur(sayfa);
  const capalar = await sayfa.$$eval("[data-is=ust-cubuk] [data-ipucu], [data-is=zaman-carki] [data-ipucu]", (l) => l.filter((e) => e.getClientRects().length && !e.closest("[hidden]")).map((e, i) => ((e.dataset.matrisCapa = String(i)), i)));
  assert.ok(capalar.length >= 9, `davranış: üst çubukta ipucu çapası az (${capalar.length})`);
  for (const i of capalar) {
    await sayfa.click(`[data-matris-capa="${i}"]`);
    await sayfa.waitForSelector(".v2-ipucu-sayfa", { timeout: 3000 });
    const s = await sayfa.$eval(".v2-ipucu-sayfa", (k) => ({ rol: k.getAttribute("role"), ad: (k.getAttribute("aria-label") ?? "").trim(), baslik: k.querySelector(".v2-ipucu-sayfa-baslik")?.textContent.trim() ?? "" }));
    assert.ok(s.rol === "dialog" && s.ad && s.baslik, `davranış: ${i}. çapanın ipucu sayfası adsız ya da başlıksız ${JSON.stringify(s)}`);
    await sayfa.keyboard.press("Escape");
    await sayfa.waitForSelector(".v2-ipucu-sayfa", { state: "detached", timeout: 3000 });
  }
  davranis.push(`${capalar.length} ipucu sayfası adlı`);

  // Bildirim balonu ile ipucu sayfası (il kartı) birbirini örtmez: balonlar sayfanın üst kenarının üstünde durur,
  // üst çubuğun üstüne de taşmaz. Canlıda görülen hata: balon il kartının başlık satırını örtüyordu.
  const balonEkle = (n) =>
    sayfa.evaluate((adet) => {
      const alan = document.querySelector("[data-is=bildirimler]");
      alan.replaceChildren();
      for (let i = 0; i < adet; i++) {
        const p = Object.assign(document.createElement("p"), { className: "v2-bildirim v2-bildirim-notr" });
        p.textContent = `Deneme bildirimi ${i + 1}: Edirne'den gelen ulak, uç beylerinin sancak açtığını haber verdi.`;
        alan.append(p);
      }
    }, n);
  const kutular = () =>
    sayfa.evaluate(() => {
      const kutu = (el) => {
        const r = el.getBoundingClientRect();
        return { ust: r.top, alt: r.bottom, boy: r.height };
      };
      const alan = document.querySelector("[data-is=bildirimler]");
      return {
        sayfa: [...document.querySelectorAll(".v2-ipucu-sayfa")].map(kutu),
        balonlar: [...alan.children].map(kutu),
        alan: kutu(alan),
        ustCubukAlt: document.querySelector("[data-is=ust-cubuk]").getBoundingClientRect().bottom,
        altGezintiUst: document.querySelector("[data-is=alt-gezinti]").getBoundingClientRect().top,
      };
    });
  await balonEkle(3);
  const kapali = await kutular();
  assert.ok(kapali.balonlar.every((b) => b.alt <= kapali.altGezintiUst + 0.5), "davranış: sayfa kapalıyken balon alt gezintiyi örtüyor");
  const ilCapasi = sayfa.locator("[data-is=harita] [data-il]").first();
  await ilCapasi.dispatchEvent("click");
  await sayfa.waitForSelector(".v2-ipucu-sayfa", { timeout: 3000 });
  const denetle = async (ne, ustCubukSerbest) => {
    await otur(sayfa);
    const k = await kutular();
    const ust = Math.min(...k.sayfa.map((s) => s.ust));
    assert.ok(k.balonlar.length && k.alan.boy > 0, `davranış: ${ne}: balon yok`);
    // Balonlar sayfanın üstünde biter; hiçbiri yarım kırpılmaz (sığmayan en eski balonlar kaldırılır).
    assert.ok(k.alan.alt <= ust + 0.5, `davranış: ${ne}: balon sayfayı örtüyor (balon altı ${k.alan.alt}, sayfa üstü ${ust})`);
    for (const b of k.balonlar) assert.ok(b.ust >= k.alan.ust - 0.5 && b.alt <= k.alan.alt + 0.5, `davranış: ${ne}: balon kırpılıyor ${JSON.stringify(b)}`);
    if (!ustCubukSerbest) assert.ok(k.alan.ust >= k.ustCubukAlt - 0.5, `davranış: ${ne}: balon üst çubuğu örtüyor (balon üstü ${k.alan.ust}, çubuk altı ${k.ustCubukAlt})`);
    return k;
  };
  const kart = await denetle("il kartı açık");
  // Telefonda tek balon gösterilir (kabuk.js BILDIRIM_EN_COK_DAR); il kartı açıkken en az o bir balon sığar.
  assert.ok(kart.balonlar.length >= 1, "davranış: il kartı açıkken balon sığmalı");
  // Balon haritanın üst kenarındadır: kardeş şeridini, saati ve alt gezintiyi örtmez.
  const seritUst = await sayfa.evaluate(() => document.querySelector("[data-is=kardes-seridi]").getBoundingClientRect().top);
  assert.ok(kapali.balonlar[0].alt < seritUst, "davranış: balon kardeş şeridini örtüyor");
  await sayfa.screenshot({ path: resolve(cikti, "390x844-il-karti-bildirim.png") });
  // Sayfa uzarsa (70dvh) sığmayan eski balonlar kalkar, yalnız en yeni balon kalır; sayfaya binmez.
  await sayfa.$eval(".v2-ipucu-sayfa .v2-ipucu-icerik", (el) => el.append(Object.assign(document.createElement("div"), { style: "height:900px" })));
  const uzun = await denetle("uzun sayfa", true);
  assert.ok(uzun.sayfa[0].boy >= 844 * 0.69, `davranış: uzun sayfa 70dvh'ye ulaşmadı (${uzun.sayfa[0].boy})`);
  assert.equal(uzun.balonlar.length, 1, "davranış: uzun sayfada yalnız en yeni balon kalmalı");
  await sayfa.keyboard.press("Escape");
  await sayfa.waitForSelector(".v2-ipucu-sayfa", { state: "detached", timeout: 3000 });
  await otur(sayfa);
  const sonra = await kutular();
  assert.ok(Math.abs(sonra.alan.ust - kapali.alan.ust) < 1, `davranış: sayfa kapanınca balon yerine dönmedi (${sonra.alan.ust}, önce ${kapali.alan.ust})`);
  assert.equal(await sayfa.evaluate(() => document.documentElement.style.getPropertyValue("--v2-sayfa-yukseklik")), "", "davranış: sayfa kapanınca boy değişkeni kalktı mı");
  davranis.push("bildirim balonu il kartını örtmüyor");
  await baglam.close();
}
sonuc.push({ davranis: davranis.join("; ") });

// Öz sınama: denetçinin kendisi bozuk olursa matris "temiz" der. Bilinen kusurlar enjekte edilir, hepsi yakalanmalı.
{
  const baglam = await tarayici.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true });
  const sayfa = await baglam.newPage();
  await sayfa.goto(`${adres}?v2=1${DIL_EKI}&sehzade=mehmed&tohum=${TOHUM}`, { waitUntil: "load" });
  await sayfa.waitForSelector("[data-is=oyun]", { timeout: 15000 });
  if (await sayfa.$("[data-is=karar-sakla]")) await sayfa.click("[data-is=karar-sakla]");
  await otur(sayfa);
  await sayfa.evaluate(() => {
    const ust = document.querySelector("[data-is=ust-cubuk]");
    const kucuk = Object.assign(document.createElement("button"), { type: "button", textContent: "k" });
    kucuk.dataset.is = "oz-kucuk";
    kucuk.style.cssText = "width:30px;height:30px;min-height:0;min-width:0;padding:0";
    ust.querySelector(".v2-ust-satir").append(kucuk);
    const soluk = document.createElement("p");
    soluk.dataset.is = "oz-soluk";
    soluk.textContent = "soluk yazı";
    soluk.style.cssText = "position:fixed;left:8px;top:50%;margin:0;color:rgb(120,130,150);background:rgb(110,120,140)";
    document.body.append(soluk);
    const ortu = document.createElement("div");
    ortu.dataset.is = "oz-ortu";
    const kimlik = document.querySelector("[data-is=kimlik]").getBoundingClientRect();
    ortu.style.cssText = `position:fixed;left:${kimlik.left}px;top:${kimlik.top}px;width:${kimlik.width}px;height:${kimlik.height}px;z-index:9999;background:#123`;
    document.body.append(ortu);
    const kirpik = document.createElement("span");
    kirpik.dataset.is = "oz-kirpik";
    kirpik.textContent = "uzun uzun kırpılacak bir yazı";
    kirpik.style.cssText = "position:fixed;left:8px;top:40%;display:block;width:40px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#000;background:#fff";
    document.body.append(kirpik);
    const genis = document.createElement("div");
    genis.style.cssText = "width:2000px;height:1px";
    document.body.append(genis);
    // Dikey kaydırma kabının içinde ekrandan taşan yazı (overflow-x orada da "auto" hesaplanır; muaf sayılmamalı).
    const kap = document.createElement("div");
    kap.style.cssText = "position:fixed;left:0;top:30%;width:120px;height:60px;overflow-y:auto;background:#fff";
    const tasan = document.createElement("span");
    tasan.dataset.is = "oz-tasan";
    tasan.textContent = "ekranın dışına itilmiş yazı";
    tasan.style.cssText = `position:relative;left:${innerWidth + 20}px;display:block;width:200px;color:#000`;
    kap.append(tasan);
    document.body.append(kap);
    // Kalın kenarlıklı kaydırma kabı (ceviz çerçeveli pencere gibi; kenarlık satırdan kalın): satırlar kaydırılınca
    // iç kutuya gelir, hiçbiri kenarlığın altında sayılmamalı. Denetçi kabı kenarlık kutusuyla ölçerse dördüncü satır
    // kenarlığın altında kalır ve aşağıdaki "yanlış alarm yok" denetimi bunu yakalar.
    const kalin = document.createElement("div");
    kalin.dataset.is = "oz-kalin";
    kalin.style.cssText = "position:fixed;left:8px;top:60%;box-sizing:border-box;width:150px;height:100px;overflow-y:auto;border:20px solid #642;background:#fff;color:#000";
    for (let i = 0; i < 6; i++) {
      const satir = document.createElement("span");
      satir.dataset.is = "oz-satir";
      satir.textContent = `satır ${i}`;
      satir.style.cssText = "display:block;line-height:16px;font-size:14px";
      kalin.append(satir);
    }
    document.body.append(kalin);
    // Kaydırılamayan kapta kenarlığın altında kalan yazı: görünmez, yakalanmalı.
    const cerceve = document.createElement("div");
    cerceve.dataset.is = "oz-cerceve";
    cerceve.style.cssText = "position:fixed;left:180px;top:60%;box-sizing:border-box;width:150px;height:70px;overflow:hidden;border:20px solid #642;background:#fff;color:#000";
    const alti = document.createElement("span");
    alti.dataset.is = "oz-kenar-alti";
    alti.textContent = "çerçevenin altı";
    alti.style.cssText = "display:block;margin-top:34px;line-height:16px;font-size:14px";
    cerceve.append(alti);
    document.body.append(cerceve);
    const ornek = document.querySelector("svg use[href*='ikonlar.svg#']");
    const yok = ornek.closest("svg").cloneNode(true);
    yok.querySelector("use").setAttribute("href", ornek.getAttribute("href").replace(/#.*/, "#ikon-boyle-bir-simge-yok"));
    document.body.append(yok);
    // İpucu çapasının içinde üç noktasız (sert) kırpma: muafiyet yalnız üç noktalı kısaltma içindir.
    const capa = document.createElement("div");
    capa.dataset.ipucu = "tik";
    capa.style.cssText = "position:fixed;left:8px;top:20%;background:#fff";
    const sert = document.createElement("span");
    sert.dataset.is = "oz-sert";
    sert.textContent = "30000 akçe";
    sert.style.cssText = "display:block;width:12px;overflow:hidden;white-space:nowrap;text-overflow:clip;color:#000";
    capa.append(sert);
    document.body.append(capa);
    const baslikli = document.createElement("p");
    baslikli.dataset.is = "oz-title";
    baslikli.title = "bilgi";
    baslikli.textContent = "t";
    baslikli.style.cssText = "position:fixed;left:8px;top:15%;margin:0;color:#000;background:#fff";
    document.body.append(baslikli);
    const adsiz = document.createElement("div");
    adsiz.dataset.is = "oz-adsiz";
    adsiz.setAttribute("role", "dialog");
    adsiz.textContent = "d";
    adsiz.style.cssText = "position:fixed;left:8px;top:10%;color:#000;background:#fff";
    document.body.append(adsiz);
    // Simgeler: yazısız üç kat kabın içinde (yakında ad yok). Sırayla: ana takımdan çizilen küçük simge (adı var),
    // küçük boy takımdan çizilen büyük simge (adı var), etiketsiz role=img, ne adlı ne süs, süs ama yanında adı yok,
    // 14 px altı (adı var).
    const simgeKabi = document.createElement("div");
    simgeKabi.dataset.is = "oz-simgeler";
    simgeKabi.style.cssText = "position:fixed;left:250px;top:30%;display:grid;gap:4px;background:#fff";
    const ic = simgeKabi.appendChild(document.createElement("div")).appendChild(document.createElement("div"));
    ic.style.cssText = "display:grid;gap:4px";
    const simge = (kod, { boy, sinif = "", rol = null, etiket = null, gizli = false }) => {
      const x = document.createElement("span");
      x.className = `pikon ${sinif}`.trim();
      x.dataset.pikon = kod;
      x.style.cssText = `--pikon-boy:${boy}px;--sx:0;--sy:0`;
      if (rol) x.setAttribute("role", rol);
      if (etiket) x.setAttribute("aria-label", etiket);
      if (gizli) x.setAttribute("aria-hidden", "true");
      ic.append(x);
    };
    simge("oz-ana-kucuk", { boy: 18, rol: "img", etiket: "Hazine" });
    simge("oz-kucuk-buyuk", { boy: 32, sinif: "pikon-kucuk", rol: "img", etiket: "Hazine" });
    simge("oz-etiketsiz", { boy: 18, sinif: "pikon-kucuk", rol: "img" });
    simge("oz-belirsiz", { boy: 18, sinif: "pikon-kucuk" });
    simge("oz-yalniz", { boy: 18, sinif: "pikon-kucuk", gizli: true });
    simge("oz-minik", { boy: 12, sinif: "pikon-kucuk", rol: "img", etiket: "Hazine" });
    // Doğru kullanım: küçük boy takımdan 18 px, adı var. Kusur sayılmamalı.
    simge("oz-dogru", { boy: 18, sinif: "pikon-kucuk", rol: "img", etiket: "Hazine" });
    document.body.append(simgeKabi);
  });
  const sorunlar = await sayfa.evaluate(matrisDenetle, { oyun: true, simgeler: SIMGELER, pikon: PIKON });
  const beklenen = [
    [/^yatay taşma \(gizli\): body/, "gizli yatay taşma"],
    [/küçük dokunma hedefi 30x30: button\[oz-kucuk\]/, "küçük hedef"],
    [/düşük kontrast .*\[oz-soluk\]/, "kontrast"],
    [/kırpılan yazı: span\[oz-kirpik\]/, "kırpılan yazı"],
    [/HUD portresinin üstünde: div\[oz-ortu\]/, "örtülen portre"],
    [/üst üste binme: .*üstünde div\[oz-ortu\]/, "üst üste binme"],
    [/eksik simge: ikon-boyle-bir-simge-yok/, "eksik simge"],
    [/ekrandan taşan yazı: span\[oz-tasan\]/, "kaydırma kabında ekrandan taşan yazı"],
    [/kırpılan yazı: span\[oz-sert\]/, "ipucu çapasında üç noktasız kırpma"],
    [/title özniteliği: p\[oz-title\]/, "title özniteliği"],
    [/adsız iletişim kutusu: div\[oz-adsiz\]/, "adsız iletişim kutusu"],
    [/üst üste binme: span\[oz-kenar-alti\] .*üstünde div\[oz-cerceve\]/, "çerçevenin altında kalan yazı"],
    [/^küçük simge ana takımdan \(18\.0 px < [0-9.]+\): boyalı simge oz-ana-kucuk/, "ana takımdan çizilen küçük simge"],
    [/^büyük simge küçük boy takımdan \(32\.0 px >= [0-9.]+\): boyalı simge oz-kucuk-buyuk/, "küçük boy takımdan çizilen büyük simge"],
    [/^adsız simge \(role=img, etiket yok\): boyalı simge oz-etiketsiz/, "etiketsiz simge"],
    [/^simge ne adlı ne süs .*: boyalı simge oz-belirsiz/, "ne adlı ne süs simge"],
    [/^simgenin yanında adı yok: boyalı simge oz-yalniz/, "yanında adı olmayan süs simge"],
    [/^14 px altı simge 12\.0 px: boyalı simge oz-minik/, "14 px altı simge"],
  ];
  for (const [desen, ad] of beklenen) assert.ok(sorunlar.some((s) => desen.test(s)), `öz sınama: "${ad}" yakalanmadı.\n${sorunlar.join("\n")}`);
  // Yanlış alarm olmamalı: kalın kenarlıklı kaydırma kabının satırları kaydırılınca görünür, kusur sayılmaz.
  assert.deepEqual(sorunlar.filter((s) => /span\[oz-satir\]/.test(s)), [], "öz sınama: kalın kenarlıklı kaydırma kabının satırı kusurlu sayıldı");
  beklenen.push([/kalın kenarlık/, "kalın kenarlıklı kaydırma kabında yanlış alarm yok"]);
  // Simge denetimleri yalnız kendi kusurunu söyler: doğru kullanılan simge ve her düzeneğin öbür ölçütleri temiz.
  const simgeSorun = sorunlar.filter((x) => /simge oz-/.test(x)).map((x) => x.replace(/ \(div\)$/, ""));
  assert.equal(simgeSorun.length, 6, `öz sınama: simge düzenekleri altı kusur vermeliydi.\n${simgeSorun.join("\n")}`);
  beklenen.push([/doğru simge/, "doğru kullanılan simgede yanlış alarm yok"]);
  await baglam.close();

  // Yatay telefonda üç satıra inen üst çubuk (üst çubuğa iki tam satırlık öğe eklenir: bugünkü motorda çubuk tek satırdır).
  const yatay = await tarayici.newContext({ viewport: { width: 568, height: 320 }, deviceScaleFactor: 1 });
  const s2 = await yatay.newPage();
  await s2.goto(`${adres}?v2=1${DIL_EKI}&sehzade=mehmed&tohum=${TOHUM}`, { waitUntil: "load" });
  await s2.waitForSelector("[data-is=oyun]", { timeout: 15000 });
  if (await s2.$("[data-is=karar-sakla]")) await s2.click("[data-is=karar-sakla]");
  await otur(s2);
  const once = await s2.evaluate(matrisDenetle, { oyun: true, simgeler: SIMGELER, pikon: PIKON, ustSatir: 2 });
  assert.ok(!once.some((s) => /^üst çubuk/.test(s)), `öz sınama: temiz üst çubuk üç satır sayıldı.\n${once.join("\n")}`);
  await s2.evaluate(() => {
    for (let i = 0; i < 2; i++) {
      const genis = document.createElement("div");
      genis.style.cssText = "flex:0 0 100%;height:44px";
      document.querySelector("[data-is=ust-cubuk]").append(genis);
    }
  });
  const sonra = await s2.evaluate(matrisDenetle, { oyun: true, simgeler: SIMGELER, pikon: PIKON, ustSatir: 2 });
  beklenen.push([/^üst çubuk [3-9] satır/, "üç satıra inen üst çubuk"]);
  assert.ok(sonra.some((s) => /^üst çubuk [3-9] satır/.test(s)), `öz sınama: "üç satıra inen üst çubuk" yakalanmadı.\n${sonra.join("\n")}`);
  await yatay.close();

  // Olay sahnesi: eski şerit görünümü (kırpılan sahne) ve başlığın üstüne binen sahne yakalanmalı.
  const genis = await tarayici.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const s3 = await genis.newPage();
  await s3.goto(`${adres}?v2=1${DIL_EKI}&sehzade=mehmed&tohum=${TOHUM}`, { waitUntil: "load" });
  await s3.waitForSelector("[data-is=olay-penceresi] .v2-olay-bant-sahne img", { timeout: 15000 });
  await s3.waitForFunction(() => document.querySelector("[data-is=olay-penceresi] .v2-olay-bant-sahne img").complete, null, { timeout: 15000 });
  assert.deepEqual(await s3.evaluate(sahneDenetle), [], "öz sınama: temiz sahne kusurlu sayıldı");
  await s3.evaluate(() => (document.querySelector(".v2-olay-bant-sahne").style.cssText = "aspect-ratio:auto;height:6rem"));
  const serit = await s3.evaluate(sahneDenetle);
  beklenen.push([/^sahne kırpılıyor/, "kırpılan sahne"]);
  assert.ok(serit.some((x) => /^sahne kırpılıyor/.test(x)), `öz sınama: "kırpılan sahne" yakalanmadı.\n${serit.join("\n")}`);
  await s3.evaluate(() => (document.querySelector(".v2-olay-bant-sahne").style.cssText = "margin-bottom:-6rem"));
  const binen = await s3.evaluate(sahneDenetle);
  beklenen.push([/^sahne başlığın üstüne biniyor/, "başlığa binen sahne"]);
  assert.ok(binen.some((x) => /^sahne başlığın üstüne biniyor/.test(x)), `öz sınama: "başlığa binen sahne" yakalanmadı.\n${binen.join("\n")}`);
  await genis.close();
  sonuc.push({ ozSinama: beklenen.length });
}

await tarayici.close();
sunucu.close();
writeFileSync(resolve(cikti, "v2-matris.json"), JSON.stringify({ sonuc, sorunlar: tumSorunlar }, null, 1));
console.log(JSON.stringify(sonuc));
assert.deepEqual(tumSorunlar, [], "FETRET arayüz v2 mobil matrisi: sorunlar");
const yukSayisi = sonuc.filter((x) => x.durum === "yuk").length;
console.log(`FETRET arayüz v2 mobil matrisi: ${boylar.length} boy × 16 durum (6 temel + 7 panel + menü, nasıl oynanır ve kişi penceresi)${yukSayisi ? ` + ${yukSayisi} yük durumu` : ""}, davranış denetimleri, öz sınama ${sonuc.at(-1).ozSinama}/${sonuc.at(-1).ozSinama}, sorun yok. Ekran görüntüleri: ${cikti}`);
