// Tasarım sistemi önizlemesi: palet, şehzade renk + desen + sancak üçlüsü, simgeler, sancaklar, süsler, dokular.
// Yalnız gösterimdir; oyun kuralı ve tarih iddiası içermez. Simge adlarının dili ?dil=tr|en|pl ile seçilir.
import { SEHZADE_DESENLERI, desenOgesi } from "../tasarim/desen.js";
import { ikon, sancak } from "../tasarim/ikon.js";

const SVG_AD = "http://www.w3.org/2000/svg";
const DILLER = ["tr", "en", "pl"];
const istenen = new URLSearchParams(location.search).get("dil");
const dil = DILLER.includes(istenen) ? istenen : "tr";

for (const a of document.querySelectorAll(".dil a")) a.setAttribute("aria-current", String(a.dataset.dil === dil));

// Süslerin maske adresleri modüle göre çözülür (sayfanın nereden açıldığından bağımsız).
const SUS_KOK = new URL("../varlik/sus/", import.meta.url);
for (const [ad, dosya] of [
  ["kose", "kose-susu"],
  ["ayrac", "ayrac"],
  ["kartus", "kartus"],
  ["pusula", "pusula"],
]) {
  document.documentElement.style.setProperty(`--maske-${ad}`, `url("${new URL(`${dosya}.svg`, SUS_KOK).href}")`);
}

function el(ad, oz = {}, ...cocuklar) {
  const e = document.createElement(ad);
  for (const [k, v] of Object.entries(oz)) {
    if (k === "sinif") e.className = v;
    else if (k === "stil") e.style.cssText = v;
    else e.setAttribute(k, v);
  }
  e.append(...cocuklar);
  return e;
}

function svgEl(ad, oz = {}) {
  const e = document.createElementNS(SVG_AD, ad);
  for (const [k, v] of Object.entries(oz)) e.setAttribute(k, String(v));
  return e;
}

// ---------- Renk ölçümü (WCAG 2.x) ----------
const sonda = el("span", { "aria-hidden": "true", stil: "position:absolute;width:0;height:0;overflow:hidden" });
document.body.append(sonda);

/** Bir CSS rengini [r, g, b] (0-255) olarak çözer; jeton adı da verilebilir. */
function cozumle(renk) {
  sonda.style.color = renk.startsWith("--") ? `var(${renk})` : renk;
  const c = getComputedStyle(sonda).color;
  let m = c.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  if (m) return [+m[1], +m[2], +m[3]];
  m = c.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  if (m) return [m[1] * 255, m[2] * 255, m[3] * 255];
  throw new Error(`renk çözülemedi: ${renk} → ${c}`);
}

function parlaklik([r, g, b]) {
  const k = (v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * k(r) + 0.7152 * k(g) + 0.0722 * k(b);
}

function kontrast(a, b) {
  const [x, y] = [parlaklik(a), parlaklik(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const onaltilik = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
const sayiYaz = (n) => n.toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// ---------- Palet ----------
const GRUPLAR = [
  {
    baslik: "Ana palet",
    renkler: [
      ["--renk-parsomen-acik", "Parşömen açık"],
      ["--renk-parsomen-orta", "Parşömen orta"],
      ["--renk-parsomen-koyu", "Parşömen koyu"],
      ["--renk-kagit", "Kâğıt"],
      ["--renk-murekkep", "Mürekkep"],
      ["--renk-sepya", "Sepya"],
      ["--renk-lacivert-derin", "Lacivert derin"],
      ["--renk-lacivert-orta", "Lacivert orta"],
      ["--renk-turkuaz-sig", "Turkuaz sığ"],
      ["--renk-dalga", "Dalga"],
      ["--renk-yaldiz", "Yaldız"],
      ["--renk-yaldiz-acik", "Yaldız açık"],
      ["--renk-yaldiz-koyu", "Yaldız koyu"],
      ["--renk-sangar", "Şangar kırmızısı"],
      ["--renk-zumrut", "Zümrüt"],
      ["--renk-cini", "Çini mavisi"],
      ["--renk-safran", "Safran"],
      ["--renk-mor", "Mor"],
    ],
  },
  {
    baslik: "Yazı tonları (parşömen üstünde)",
    renkler: [
      ["--renk-sangar-metin", "Şangar yazı"],
      ["--renk-zumrut-metin", "Zümrüt yazı"],
      ["--renk-cini-metin", "Çini yazı"],
      ["--renk-safran-metin", "Safran yazı"],
      ["--renk-yaldiz-metin", "Yaldız yazı"],
      ["--renk-turkuaz-metin", "Turkuaz yazı"],
      ["--renk-mor-metin", "Mor yazı"],
    ],
  },
  {
    baslik: "Yazı tonları (lacivert üstünde)",
    renkler: [
      ["--renk-kagit-soluk", "Soluk kâğıt"],
      ["--renk-zumrut-acik", "Açık zümrüt"],
      ["--renk-sangar-acik", "Açık şangar"],
      ["--renk-cini-acik", "Açık çini"],
      ["--renk-deniz-yazi", "Deniz yazısı"],
    ],
  },
  {
    baslik: "Dış güçler (harita dolgusu)",
    renkler: [
      ["--dis-bizans", "Bizans"],
      ["--dis-karaman", "Karaman"],
      ["--dis-germiyan", "Germiyan"],
      ["--dis-candar", "Candar"],
      ["--dis-dulkadir", "Dulkadır"],
      ["--dis-bati-beylikleri", "Batı beylikleri"],
      ["--dis-sirp", "Sırp"],
      ["--dis-eflak", "Eflak"],
      ["--dis-macar", "Macar"],
      ["--dis-memluk", "Memlûk"],
      ["--dis-trabzon", "Trabzon"],
      ["--dis-venedik", "Venedik"],
      ["--dis-ceneviz", "Ceneviz"],
      ["--dis-timur", "Timur"],
      ["--dis-rodos", "Rodos"],
      ["--dis-cevre", "Çevre"],
    ],
  },
  {
    baslik: "Harita katmanları: sadakat, gelir, kale, arazi",
    renkler: [
      ["--rampa-sadakat-0", "Sadakat 0"],
      ["--rampa-sadakat-25", "Sadakat 25"],
      ["--rampa-sadakat-50", "Sadakat 50"],
      ["--rampa-sadakat-75", "Sadakat 75"],
      ["--rampa-sadakat-100", "Sadakat 100"],
      ["--rampa-gelir-0", "Gelir düşük"],
      ["--rampa-gelir-33", "Gelir orta-düşük"],
      ["--rampa-gelir-66", "Gelir orta-yüksek"],
      ["--rampa-gelir-100", "Gelir yüksek"],
      ["--rampa-kale-0", "Kale yok"],
      ["--rampa-kale-33", "Kale zayıf"],
      ["--rampa-kale-66", "Kale orta"],
      ["--rampa-kale-100", "Kale güçlü"],
      ["--arazi-ova", "Ova"],
      ["--arazi-bozkir", "Bozkır"],
      ["--arazi-orman", "Orman"],
      ["--arazi-dag", "Dağ"],
      ["--arazi-bataklik", "Bataklık"],
    ],
  },
];

const ZEMINLER = [
  ["--renk-parsomen-acik", "Açık"],
  ["--renk-parsomen-orta", "Orta"],
  ["--renk-lacivert-derin", "Lacivert"],
];

function paletKur() {
  const kok = document.getElementById("palet");
  const murekkep = cozumle("--renk-murekkep");
  const kagit = cozumle("--renk-kagit");
  const zeminler = ZEMINLER.map(([j, ad]) => [cozumle(j), ad]);
  for (const grup of GRUPLAR) {
    const liste = el("ul", { sinif: "renkler" });
    for (const [jeton, ad] of grup.renkler) {
      const rgb = cozumle(jeton);
      const yaziRengi = kontrast(rgb, murekkep) >= kontrast(rgb, kagit) ? "var(--renk-murekkep)" : "var(--renk-kagit)";
      const olcum = zeminler.map(([z, zAd]) => `${zAd} ${sayiYaz(kontrast(rgb, z))}`).join(" · ");
      liste.append(
        el(
          "li",
          { sinif: "renk", "data-jeton": jeton },
          el("span", { sinif: "renk-ornek", stil: `background:var(${jeton});color:${yaziRengi}` }, "Aa"),
          el(
            "span",
            { sinif: "renk-bilgi" },
            el("strong", {}, ad),
            el("code", {}, `${jeton} ${onaltilik(rgb)}`),
            el("span", { sinif: "kontrast", title: "Bu rengin açık parşömen, orta parşömen ve lacivert zemine karşı kontrast oranı" }, olcum),
          ),
        ),
      );
    }
    kok.append(el("div", { sinif: "palet-grup" }, el("h3", {}, grup.baslik), liste));
  }
}

// ---------- Şehzadeler ----------
const SEHZADELER = [
  ["suleyman", "Süleyman"],
  ["mehmed", "Mehmed"],
  ["musa", "Musa"],
  ["isa", "İsa"],
];

function haritaOrnegi(ad) {
  const { tur, renk } = SEHZADE_DESENLERI[ad];
  const svg = svgEl("svg", { class: "sehzade-harita", viewBox: "0 0 240 96", role: "img", "aria-label": "Harita dolgusu örneği" });
  const defs = svgEl("defs");
  const desen = desenOgesi(document, `onizleme-desen-${ad}`, tur, { aralik: 6, kalinlik: 1.2 });
  desen.style.color = `var(${renk})`;
  defs.append(desen);
  svg.append(defs);
  svg.append(svgEl("rect", { width: 240, height: 96, style: "fill:var(--harita-kara)" }));
  const sekil = "M18 70 L30 22 L92 12 L150 26 L214 18 L226 62 L170 84 L96 78 Z";
  svg.append(
    svgEl("path", {
      d: sekil,
      style: `fill:color-mix(in srgb, var(${renk}) 40%, var(--harita-kara));stroke:var(--harita-sinir);stroke-width:1.5`,
    }),
  );
  svg.append(svgEl("path", { d: sekil, fill: `url(#onizleme-desen-${ad})`, opacity: 0.55 }));
  const yazi = svgEl("text", {
    x: 120,
    y: 56,
    "text-anchor": "middle",
    style:
      "fill:var(--harita-yazi);stroke:var(--harita-yazi-hale);stroke-width:3;paint-order:stroke;font:600 13px var(--yazi-govde);letter-spacing:.08em",
  });
  yazi.textContent = "Örnek il";
  svg.append(yazi);
  return svg;
}

function sehzadeKur() {
  const kok = document.getElementById("sehzadeler");
  for (const [ad, gorunen] of SEHZADELER) {
    const { renk, ad: desenAdi } = SEHZADE_DESENLERI[ad];
    const kutu = el("article", { sinif: "sehzade", stil: `color:var(${renk}-metin)` });
    kutu.append(
      sancak(ad, { etiket: `${gorunen} sancağı` }),
      el("h3", { stil: `color:var(${renk}-metin)` }, `Şehzade ${gorunen}`),
      el("div", { sinif: `sehzade-desen desen-${ad}`, stil: `color:var(${renk});background-color:var(--zemin-girdi)`, "aria-hidden": "true" }),
      haritaOrnegi(ad),
      el("p", { sinif: "sehzade-alt" }, `${desenAdi[dil]} · ${renk}`),
    );
    kok.append(kutu);
  }
}

// ---------- Simgeler ----------
const GRUP_ADLARI = {
  kaynak: { tr: "Kaynaklar ve göstergeler", en: "Resources and indicators", pl: "Zasoby i wskaźniki" },
  arayuz: { tr: "Arayüz", en: "Interface", pl: "Interfejs" },
  harita: { tr: "Harita", en: "Map", pl: "Mapa" },
};

async function ikonKur() {
  const yanit = await fetch(new URL("../varlik/ikon/ikonlar.json", import.meta.url));
  if (!yanit.ok) throw new Error(`ikonlar.json yüklenemedi (${yanit.status})`);
  const { simgeler } = await yanit.json();
  const kok = document.getElementById("ikonlar");
  const gruplar = new Map();
  for (const s of simgeler) {
    if (!gruplar.has(s.grup)) gruplar.set(s.grup, []);
    gruplar.get(s.grup).push(s);
  }
  for (const [grup, liste] of gruplar) {
    const ul = el("ul", { sinif: "ikonlar" });
    for (const s of liste) {
      ul.append(
        el(
          "li",
          { "data-ikon-kimlik": s.id, title: s.aciklama || "" },
          el("span", { sinif: "ikon-boylar" }, ikon(s.id, { sinif: "ikon-kucuk" }), ikon(s.id, { sinif: "ikon-buyuk" }), ikon(s.id, { sinif: "ikon-48" })),
          el("span", { sinif: "ikon-etiket", lang: dil }, s[dil]),
          el("span", { sinif: "ikon-kimlik" }, s.id),
        ),
      );
    }
    kok.append(el("div", { sinif: "ikon-grup" }, el("h3", { lang: dil }, GRUP_ADLARI[grup]?.[dil] || grup), ul));
  }
}

// ---------- Sancaklar ----------
async function sancakKur() {
  const yanit = await fetch(new URL("../varlik/simge/simgeler.json", import.meta.url));
  if (!yanit.ok) throw new Error(`simgeler.json yüklenemedi (${yanit.status})`);
  const { sancaklar } = await yanit.json();
  const kok = document.getElementById("sancaklar");
  for (const s of sancaklar) {
    const ad = s.id.replace(/^sancak\./, "");
    kok.append(
      el(
        "li",
        { sinif: "sancak-kutu", "data-sancak": ad },
        el("span", { sinif: "acik" }, sancak(ad, { sinif: "s48" }), sancak(ad, { sinif: "s24" })),
        el("span", { sinif: "koyu" }, sancak(ad, { sinif: "s48" })),
        el("p", { lang: dil }, s[dil]),
      ),
    );
  }
}

// ---------- Dokular ----------
const DOKULAR = [
  ["parsomen-acik", "--zemin-panel", "--doku-parsomen-acik", "Parşömen açık", "koyu-yazi"],
  ["parsomen-orta", "--zemin-kart", "--doku-parsomen-orta", "Parşömen orta", "koyu-yazi"],
  ["parsomen-koyu", "--zemin-vurgu", "--doku-parsomen-koyu", "Parşömen koyu", "koyu-yazi"],
  ["deniz", "--deniz-derin", "--doku-deniz", "Deniz", "deniz-yazi"],
];

function dokuKur() {
  const kok = document.getElementById("dokular");
  for (const [dosya, zemin, doku, ad, yaziSinifi] of DOKULAR) {
    kok.append(
      el(
        "figure",
        { sinif: "doku", "data-doku": dosya, stil: "margin:0" },
        el("div", { sinif: `doku-yuzey ${yaziSinifi}`, stil: `background:var(${zemin}) var(${doku});background-size:256px`, "data-zemin": zemin }, ad),
        el("p", {}, `varlik/doku/${dosya}.webp · ${zemin}`),
      ),
    );
  }
}

// ---------- Deniz dalgaları: hizalı, seyrek ----------
function dalgaKur() {
  const g = document.getElementById("dalgalar");
  const yaziKutusu = { x0: 200, x1: 440, y0: 140, y1: 184 };
  for (let satir = 0; satir < 4; satir++) {
    const y = 116 + satir * 28;
    for (let x = 30 + (satir % 2) * 40; x < 620; x += 80) {
      if (x + 18 > yaziKutusu.x0 && x < yaziKutusu.x1 && y > yaziKutusu.y0 - 6 && y < yaziKutusu.y1) continue;
      g.append(svgEl("path", { d: `M${x} ${y}q4.5 -4 9 0t9 0`, "stroke-width": 1.2 }));
    }
  }
}

// ---------- Bileşenlerdeki simgeler ----------
function bilesenSimgeleri() {
  for (const yer of document.querySelectorAll("[data-ikon]")) {
    yer.prepend(ikon(yer.dataset.ikon, { etiket: yer.dataset.etiket || "" }));
  }
}

paletKur();
sehzadeKur();
dokuKur();
dalgaKur();
bilesenSimgeleri();
await Promise.all([ikonKur(), sancakKur()]);
document.documentElement.dataset.hazir = "1";
