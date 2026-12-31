// FETRET arayüzü: küçük DOM yardımcıları, özgün simgeler, sayı ve etki metinleri.
// Bu dosyada oyun kuralı yoktur; yalnız gösterim vardır.

import { dilIsaretli, etkinDil, t } from "./dil.js";

const SVG_AD = "http://www.w3.org/2000/svg";

function ozellikleriUygula(el, oz) {
  for (const [ad, deger] of Object.entries(oz ?? {})) {
    if (deger === null || deger === undefined || deger === false) continue;
    if (ad === "class") el.setAttribute("class", Array.isArray(deger) ? deger.filter(Boolean).join(" ") : deger);
    else if (ad === "style" && typeof deger === "object") Object.assign(el.style, deger);
    else if (ad.startsWith("on") && typeof deger === "function") el.addEventListener(ad.slice(2).toLowerCase(), deger);
    else if (ad === "ipucu") el.__ipucu = deger;
    else if (deger === true) el.setAttribute(ad, "");
    else el.setAttribute(ad, String(deger));
  }
  if (el.__ipucu) el.classList.add("ipuclu");
}

function cocuklariEkle(el, cocuklar) {
  for (const c of cocuklar.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

/** HTML ögesi kurar: h("button", { class: "dugme", onclick }, "Metin"). */
export function h(etiket, oz, ...cocuklar) {
  const el = document.createElement(etiket);
  ozellikleriUygula(el, oz);
  cocuklariEkle(el, cocuklar);
  return el;
}

/** SVG ögesi kurar. */
export function s(etiket, oz, ...cocuklar) {
  const el = document.createElementNS(SVG_AD, etiket);
  ozellikleriUygula(el, oz);
  cocuklariEkle(el, cocuklar);
  return el;
}

export function bosalt(el) {
  while (el.firstChild) el.firstChild.remove();
  return el;
}

/** Ögeyi boşaltıp yeniden doldurur; iç içe diziler düzleştirilir, boş değerler atlanır. */
export function doldur(el, ...cocuklar) {
  bosalt(el);
  cocuklariEkle(el, cocuklar);
  return el;
}

/** Türkçe sayı: en çok bir ondalık, eksi işareti tipografik. */
export function sayi(n) {
  if (!Number.isFinite(n)) return "–";
  const y = Math.round(n * 10) / 10;
  return y.toLocaleString("tr-TR", { maximumFractionDigits: 1 }).replace("-", "−");
}

export function isaretli(n) {
  return (n > 0 ? "+" : "") + sayi(n);
}

export function yuzde(n) {
  return `%${Math.round(n * 100)}`;
}

// ---------------------------------------------------------------------------------------------
// Simgeler: hepsi bu dosyada elle çizilmiş özgün, tek renkli SVG yollarıdır (24x24).
// ---------------------------------------------------------------------------------------------
const SIMGELER = {
  akce: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 3.2 1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6L6.8 10l3.6-.5L12 6.2Z",
  asker: "M12 2 9.5 8H6l2 4-2.5 9h3l1.5-6h4l1.5 6h3L16 12l2-4h-3.5L12 2Zm0 4.2.9 2.3h-1.8l.9-2.3Z",
  hanedan: "M3 18h18v2H3v-2Zm0-10 4.5 4L12 5l4.5 7L21 8l-1.5 8h-15L3 8Z",
  ulema: "M12 3 2 8l10 5 8-4v6h2V8L12 3Zm-6 9.2V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-3.8l-6 3-6-3Z",
  gazi: "M19.5 2 9 12.5 7.5 11 6 12.5l2 2-4 4L5.5 20l4-4 2 2L13 16.5 11.5 15 22 4.5V2h-2.5Z",
  halk: "M8 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm8 0a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM2 19c0-3.3 2.7-6 6-6s6 2.7 6 6v1H2v-1Zm13.6-5.8c.1 0 .3 0 .4 0 3.3 0 6 2.6 6 5.8v1h-6v-1c0-2.2-.9-4.2-2.4-5.6.6-.1 1.3-.2 2-.2Z",
  divan: "M4 4h16v3H4V4Zm1 5h14l-1.5 11h-11L5 9Zm4 2 .6 7h1.6L11 11H9Zm4 0-.2 7h1.6l.6-7h-2Z",
  ordu: "M6 2h2v20H6V2Zm3 1h11l-3.5 4.5L20 12H9V3Z",
  saray: "M12 2c2.5 2 4 4.3 4 7h3v11h-5v-5a2 2 0 1 0-4 0v5H5V9h3c0-2.7 1.5-5 4-7Z",
  kardes: "M7 3a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Zm10 0a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM1 20c0-3.9 2.7-7 6-7 1.9 0 3.6 1 4.7 2.7C12.800 14 14.700 13 17 13c3.300 0 6 3.100 6 7v1H1v-1Z",
  hedef: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0 2.500a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3Z",
  tertip: "M12 2 4 6v5c0 5 3.400 9.300 8 11 4.600-1.700 8-6 8-11V6l-8-4Zm0 5a2.500 2.500 0 0 1 1.200 4.700L14 16h-4l.800-4.300A2.500 2.500 0 0 1 12 7Z",
  defter: "M5 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5V2Zm3 4v2h8V6H8Zm0 4v2h8v-2H8Zm0 4v2h5v-2H8ZM2 5h2v3H2V5Zm0 5h2v3H2v-3Zm0 5h2v3H2v-3Z",
  gunluk: "M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 1.500V8h4.500L14 3.500ZM7 11v2h10v-2H7Zm0 4v2h10v-2H7Z",
  harita: "M9 3 3 5.500v15.500l6-2.500 6 2.500 6-2.500V3l-6 2.500L9 3Zm0 2.200 6 2.500v11.100l-6-2.500V5.200Z",
  kale: "M3 3h3v3h3V3h6v3h3V3h3v7l-2 2v9h-5v-5a2 2 0 1 0-4 0v5H5v-9l-2-2V3Z",
  kusatma: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2.500a7.500 7.500 0 1 1 0 15 7.500 7.500 0 0 1 0-15ZM9 8v3H7v6h10v-6h-2V8h-2v3h-2V8H9Z",
  bilgi: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 5h2v2h-2V7Zm0 4h2v6h-2v-6Z",
  kaydet: "M4 3h13l4 4v14H4V3Zm3 2v5h9V5H7Zm5 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  menu: "M3 5h18v2.500H3V5Zm0 5.800h18v2.500H3v-2.500Zm0 5.700h18V19H3v-2.500Z",
  kapat: "m5.300 4 6.700 6.700L18.700 4 20 5.300 13.300 12l6.700 6.700-1.300 1.300-6.700-6.700L5.300 20 4 18.700 10.700 12 4 5.300 5.300 4Z",
  ileri: "M4 11h11.200l-4.600-4.600L12 5l7 7-7 7-1.400-1.400 4.600-4.600H4v-2Z",
  kan: "M12 2c4 5 7 8.600 7 12a7 7 0 1 1-14 0c0-3.400 3-7 7-12Z",
  zincir: "M10 7H7a5 5 0 0 0 0 10h3v-2H7a3 3 0 0 1 0-6h3V7Zm4 0v2h3a3 3 0 0 1 0 6h-3v2h3a5 5 0 0 0 0-10h-3ZM8 11v2h8v-2H8Z",
  gemi: "M11 2h2v9l6 1-2 6H7l-2-6 6-1V2ZM3 20c1.500 1 3 1 4.500 0 1.500 1 3 1 4.500 0 1.500 1 3 1 4.500 0 1.500 1 3 1 4.500 0v2c-1.500 1-3 1-4.500 0-1.500 1-3 1-4.500 0-1.500 1-3 1-4.500 0-1.500 1-3 1-4.500 0v-2Z",
  siyaset: "M5 3h14v2l-5 6v8l-4 2v-10L5 5V3Z",
  yardim: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4a4 4 0 0 1 4 4c0 1.800-1 2.600-1.900 3.300-.800.600-1.100.900-1.100 1.700h-2c0-1.800 1-2.600 1.900-3.300.800-.600 1.100-.900 1.100-1.700a2 2 0 1 0-4 0H8a4 4 0 0 1 4-4Zm-1 10.500h2v2h-2v-2Z",
  arti: "M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7V4Z",
  eksi: "M4 11h16v2H4v-2Z",
  cami: "M12 2c.700 1.600 2.300 2.600 3.500 4 1 1.200 1.500 2.400 1.500 4h2V7h1v3h1v11H2V10h1V7h1v3h2c0-1.600.500-2.800 1.500-4C9.700 4.600 11.300 3.600 12 2Zm0 12a2 2 0 0 0-2 2v5h4v-5a2 2 0 0 0-2-2Z",
  han: "M3 9 12 3l9 6v12H3V9Zm4 3v7h3v-4h4v4h3v-7H7Z",
  ates: "M12 2c1 3 4 4.500 4 9a4 4 0 0 1-1.200 2.800c.100-1.800-.800-3.300-2.300-4.300.200 2-1.500 3-1.500 5a3 3 0 0 0 3 3 5 5 0 0 0 5-5c0 5-3 9.500-7 9.500S5 18 5 13c0-5 5-6 7-11Z",
  isyan: "M4 3h2v18H4V3Zm4 1h12l-3 4 3 4H8V4Zm3 2.500v3h2v-3h-2Z",
  zaman: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 4h2v5.600l3.600 2.100-1 1.700L11 12.700V6Z",
};

/** Tek renkli simge. Renk CSS `currentColor` ile gelir. */
export function simge(ad, sinif = "") {
  const yol = SIMGELER[ad] ?? SIMGELER.bilgi;
  return s("svg", { class: `simge ${sinif}`, viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false" }, s("path", { d: yol, fill: "currentColor" }));
}

/** Köşeleri süslü çerçeve için tekrar eden geometrik şerit (sekiz köşeli yıldız dizisi); özgün çizim. */
export function bezemeSeridi() {
  const g = s("svg", { class: "bezeme", viewBox: "0 0 240 12", preserveAspectRatio: "none", "aria-hidden": "true" });
  for (let i = 0; i < 20; i++) {
    const x = i * 12 + 6;
    g.append(s("path", { d: `M${x} 1 ${x + 2} 4 ${x + 5} 6 ${x + 2} 8 ${x} 11 ${x - 2} 8 ${x - 5} 6 ${x - 2} 4Z`, fill: "currentColor" }));
  }
  return g;
}

// ---------------------------------------------------------------------------------------------
// Etki metinleri: kart seçeneklerinin ve hedef ödüllerinin sonuçlarını okunur parçalara çevirir.
// Motorun etki dilini (kosul.js / etkiUygula) birebir izler; kural koymaz, yalnız anlatır.
// ---------------------------------------------------------------------------------------------
const JOKER_ADI = {
  "@bey": "en güçlü beyin",
  "@vezir": "vezirin",
  "@ulema": "ulemadan bir adamın",
  "@saray": "ev sahibin",
  "@konum": "ordunun bulunduğu il",
  "@hepsi": "bütün illerin",
  "@rastgele": "bir ilin",
  "@kusatilan": "kuşatılan ilin",
  "@kusatma": "kuşattığın kale",
  "@taht": "taht şehrin",
  "@tutsak": "tutsak kardeşin",
  "@tutan": "seni tutan kardeşin",
  "@enGuclu": "en güçlü rakibin",
  "@herkes": "bütün kardeşlerin",
};

function ad(veri, id) {
  return veri.aktor[id]?.ad ?? veri.sehzade[id]?.ad ?? veri.bolge[id]?.kisa ?? JOKER_ADI[id] ?? id;
}

function parca(metin, deger, ters = false) {
  const iyi = ters ? deger < 0 : deger > 0;
  return { metin, ton: deger === 0 ? "notr" : iyi ? "iyi" : "kotu" };
}

/** Gün sayısını okunur süreye çevirir: 360 → "1 yıl", 180 → "6 ay", 45 → "45 gün"; null → "kalıcı". */
export function sureYaz(gun) {
  if (gun === null || gun === undefined) return t("sure.kalici");
  if (gun >= 360 && gun % 360 === 0) return t("sure.yil", { n: gun / 360, adet: gun / 360 });
  if (gun >= 30 && gun % 30 === 0) return t("sure.ay", { n: gun / 30, adet: gun / 30 });
  return t("sure.gun", { n: gun, adet: gun });
}

/** Etken tanımının etkilerini [{metin, ton}] olarak yazar: "Gelir +%8", "Ordu bakımı −%10", "Divan Gücü +0,25/ay". */
export function etkenParcalari(etki) {
  return Object.entries(etki ?? {}).map(([alan, n]) => {
    const ad = t(`etken.alan.${alan}`);
    const metin = alan === "divan" ? t("etken.aylik", { alan: ad, n: dilIsaretli(Math.round(n * 100) / 100) }) : t("etken.oran", { alan: ad, isaret: n > 0 ? "+" : "−", n: Math.abs(Math.round(n * 100)) });
    // Bakımın artması zarardır; öbür alanlarda artış iyidir.
    return parca(metin, n, alan === "bakim");
  });
}

/**
 * Bir etki nesnesini [{metin, ton}] listesine çevirir. Bayrak gibi görünmez etkiler anlatılmaz.
 * Metinler elle yazılmaz: her etki türünün üç dilde bir kalıbı vardır (dil/tr.json, en.json, pl.json).
 */
export function etkiParcalari(veri, etki) {
  const p = [];
  if (!etki) return p;
  const n_ = dilIsaretli;
  // `alan`: satırın değiştirdiği kalem (akçe, asker ya da dört destekten biri); yeni arayüz ne işe yaradığını yanına yazar.
  if (etki.akce) p.push({ ...parca(t("etki.akce", { n: n_(etki.akce) }), etki.akce), alan: "akce" });
  if (etki.asker) p.push({ ...parca(t("etki.asker", { n: n_(etki.asker), adet: etki.asker }), etki.asker), alan: "asker" });
  for (const [m, n] of Object.entries(etki.mesruiyet ?? {})) p.push({ ...parca(t("etki.mesruiyet", { alan: t(`mesruiyet.${m}`), n: n_(n) }), n), alan: m });
  for (const [id, n] of Object.entries(etki.sadakat ?? {})) p.push(parca(t("etki.sadakat", { kim: ad(veri, id), n: n_(n) }), n));
  for (const [id, n] of Object.entries(etki.hafiza ?? {})) p.push(parca(t(n > 0 ? "etki.hatir" : "etki.kirginlik", { kim: ad(veri, id), n: n_(n) }), n));
  for (const [b, sahip] of Object.entries(etki.bolge ?? {})) {
    const metin = sahip === "@oyuncu" ? t("etki.bolge.sana", { il: ad(veri, b) }) : sahip === null ? t("etki.bolge.sahipsiz", { il: ad(veri, b) }) : t("etki.bolge.baskasi", { il: ad(veri, b), kim: ad(veri, sahip) });
    p.push({ metin, ton: sahip === "@oyuncu" ? "iyi" : "kotu" });
  }
  for (const [id, n] of Object.entries(etki.kin ?? {})) p.push(parca(t("etki.kin", { kim: ad(veri, id), n: n_(n) }), n, true));
  for (const g of etki.ittifak ?? []) p.push({ metin: t("etki.ittifak", { kim: ad(veri, g) }), ton: "iyi" });
  for (const g of etki.ittifakBoz ?? []) p.push({ metin: t("etki.ittifakBoz", { kim: ad(veri, g) }), ton: "kotu" });
  for (const g of etki.evlilik ?? []) p.push({ metin: t("aile.etki.evlilik", { kim: ad(veri, g) }), ton: "iyi" });
  for (const [g, uyeler] of Object.entries(etki.rehine ?? {})) p.push({ metin: t("aile.etki.rehine", { kim: ad(veri, g), uye: uyeler.map((u) => veri.aile[u]?.ad ?? u).join(", ") }), ton: "kotu" });
  for (const u of etki.aileEkle ?? []) p.push({ metin: u === "@cocuk" ? t("aile.etki.cocuk") : t("aile.etki.ekle", { uye: veri.aile[u]?.ad ?? u }), ton: "iyi" });
  if (etki.aileOlum) p.push({ metin: t("aile.etki.olum"), ton: "kotu" });
  for (const [b, n] of Object.entries(etki.huzursuzluk ?? {})) p.push(parca(t("etki.huzursuzluk", { il: ad(veri, b), n: n_(n) }), n, true));
  for (const [b, n] of Object.entries(etki.yikim ?? {})) p.push(parca(t("etki.yikim", { il: ad(veri, b), n: n_(n) }), n, true));
  for (const [b, n] of Object.entries(etki.kale ?? {})) p.push(parca(t("etki.kale", { il: ad(veri, b), n: n_(n) }), n));
  if (etki.bezginlik) p.push(parca(t("etki.bezginlik", { n: n_(etki.bezginlik) }), etki.bezginlik, true));
  if (etki.tedbir) p.push(parca(t("etki.tedbir", { n: n_(etki.tedbir) }), etki.tedbir));
  for (const a of etki.aktorOl ?? []) p.push({ metin: t("etki.aktorOl", { kim: ad(veri, a) }), ton: "kotu" });
  for (const [a, kim] of Object.entries(etki.aktorTaraf ?? {})) {
    const metin = kim === "@oyuncu" ? t("etki.taraf.sana", { kim: ad(veri, a) }) : kim === null ? t("etki.taraf.ayrilir", { kim: ad(veri, a) }) : t("etki.taraf.baskasi", { kim: ad(veri, a), kime: ad(veri, kim) });
    p.push({ metin, ton: kim === "@oyuncu" ? "iyi" : "kotu" });
  }
  if (etki.tertip) p.push(parca(t("etki.tertip", { n: n_(etki.tertip) }), etki.tertip));
  if (etki.saray) p.push({ metin: t("etki.saray", { kim: ad(veri, etki.saray) }), ton: "notr" });
  for (const [m, a] of Object.entries(etki.makam ?? {})) {
    // Türkçe cümlede makam adı küçük harfle geçer ("... vezir olur"); öbür dillerde olduğu gibi kalır.
    const makam = a === null || etkinDil() !== "tr" ? veri.makam[m].ad : veri.makam[m].ad.toLocaleLowerCase("tr");
    p.push({ metin: a === null ? t("etki.makam.bos", { makam }) : t("etki.makam.ata", { kim: ad(veri, a), makam }), ton: a === null ? "kotu" : "iyi" });
  }
  for (const [q, tur] of Object.entries(etki.ahit ?? {})) p.push({ metin: t(tur === "ittifak" ? "etki.ahit.ittifak" : "etki.ahit.saldirmazlik", { kim: ad(veri, q) }), ton: "iyi" });
  if (etki.kacis) p.push({ metin: t("etki.kacis"), ton: "iyi" });
  if (etki.tutsakSal) p.push({ metin: t("etki.tutsakSal"), ton: "notr" });
  for (const [kim, alt] of Object.entries(etki.rakip ?? {})) {
    const kimin = ad(veri, kim);
    if (alt.akce) p.push(parca(t("etki.rakip.akce", { kim: kimin, n: n_(alt.akce) }), alt.akce, true));
    if (alt.asker) p.push(parca(t("etki.rakip.asker", { kim: kimin, n: n_(alt.asker), adet: alt.asker }), alt.asker, true));
    for (const [m, n] of Object.entries(alt.mesruiyet ?? {})) p.push(parca(t("etki.rakip.mesruiyet", { kim: kimin, alan: t(`mesruiyet.${m}`), n: n_(n) }), n, true));
  }
  if (etki.kart) p.push({ metin: t("etki.kart"), ton: "notr" });
  // Etken: adı, etkileri ve süresi tanımdan okunur (elle ipucu yazılmaz).
  for (const [id, gun] of Object.entries(etki.etken ?? {})) {
    const tanim = veri.etken?.[id];
    if (!tanim) continue;
    const alt = etkenParcalari(tanim.etki);
    const iyi = alt.filter((x) => x.ton === "iyi").length;
    p.push({ metin: t("etken.rozet", { ad: tanim.ad, etkiler: alt.map((x) => x.metin).join(", "), sure: sureYaz(gun) }), ton: iyi === alt.length ? "iyi" : iyi === 0 ? "kotu" : "notr" });
  }
  if (etki.gecikme) p.push({ metin: t("etki.gecikme"), ton: "notr" });
  return p;
}

/** Etki parçalarını küçük rozetler olarak dizer. */
export function etkiRozetleri(veri, etki) {
  const parcalar = etkiParcalari(veri, etki);
  if (!parcalar.length) return null;
  return h("span", { class: "rozetler" }, parcalar.map((x) => h("span", { class: `rozet rozet-${x.ton}` }, x.metin)));
}

/** Döküm tablosu (kalemler: [{ad, deger}] ya da [{ad, carpan}]). */
/** `yon`: "iyi" artışı yeşil gösterir (gelir, güç), "kotu" artışı kırmızı gösterir (gider), "notr" renklendirmez. */
export function dokumTablosu(baslik, dokum, birim = "", yon = "iyi") {
  const renk = (artis) => (yon === "notr" ? "" : artis === (yon === "iyi") ? "iyi" : "kotu");
  return h(
    "div",
    { class: "dokum" },
    h("div", { class: "dokum-baslik" }, baslik),
    h(
      "table",
      {},
      h(
        "tbody",
        {},
        dokum.kalemler.map((k) =>
          h(
            "tr",
            {},
            h("td", {}, k.ad),
            h("td", { class: ["sag", renk(k.carpan !== undefined ? k.carpan >= 1 : k.deger >= 0)] }, k.carpan !== undefined ? `×${sayi(k.carpan)}` : isaretli(k.deger)),
          ),
        ),
        h("tr", { class: "toplam" }, h("td", {}, "Toplam"), h("td", { class: "sag" }, `${sayi(dokum.toplam)}${birim}`)),
      ),
    ),
  );
}

/** Tarih etiketi rozeti: "tarihte olan" / "alternatif" ve varsa "kaynaklar çelişiyor". */
export function tarihRozeti(etiket, celiski) {
  const parcalar = [];
  if (etiket === "tarihte_olan") parcalar.push(h("span", { class: "etiket etiket-tarih", title: "Belgeli: tarihte böyle oldu." }, "tarihte olan"));
  if (etiket === "alternatif") parcalar.push(h("span", { class: "etiket etiket-alt", title: "Tarihte böyle olmadı ya da belgesi yok." }, "alternatif"));
  if (celiski) parcalar.push(h("span", { class: "etiket etiket-celiski", title: "Bu konuda kaynaklar birbirini tutmuyor; ayrıntı kaynak notunda." }, "kaynaklar çelişiyor"));
  return parcalar;
}
