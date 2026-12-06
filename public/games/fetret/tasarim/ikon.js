// FETRET tasarım sistemi: simge yardımcıları. Oyun kuralı yoktur; yalnız gösterim vardır.
// Arayüz simgeleri tek bir SVG kümesinden (<symbol>) gelir; sancaklar ve süsler tek renkli ayrı dosyalardır ve
// CSS maskesiyle boyanır (renk öğenin `color` değeri). Bilgi taşıyan her simgenin metin karşılığı vardır.

const SVG_AD = "http://www.w3.org/2000/svg";
const KUME = new URL("../varlik/ikon/ikonlar.svg", import.meta.url).href;
const SIMGE_KOK = new URL("../varlik/simge/", import.meta.url).href;
const SUS_KOK = new URL("../varlik/sus/", import.meta.url).href;

/**
 * Arayüz simgesi: <svg><use href="ikonlar.svg#ikon-<ad>"></svg>.
 * `etiket` verilirse simge anlam taşır (role="img" + aria-label); verilmezse süs sayılır ve gizlenir.
 */
export function ikon(ad, { etiket = "", sinif = "", boy } = {}) {
  const svg = document.createElementNS(SVG_AD, "svg");
  svg.setAttribute("class", ["ikon", sinif].filter(Boolean).join(" "));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("focusable", "false");
  if (boy) {
    svg.setAttribute("width", String(boy));
    svg.setAttribute("height", String(boy));
  }
  if (etiket) {
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", etiket);
  } else svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG_AD, "use");
  use.setAttribute("href", `${KUME}#ikon-${ad}`);
  svg.append(use);
  return svg;
}

function maskeli(url, { etiket = "", sinif = "" }) {
  const el = document.createElement("span");
  el.className = sinif;
  el.style.setProperty("--maske", `url("${url}")`);
  if (etiket) {
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", etiket);
  } else el.setAttribute("aria-hidden", "true");
  return el;
}

/** Sancak simgesi (64x64 tek renk). Örnek: sancak("mehmed", { etiket: "Mehmed" }). */
export function sancak(ad, secenek = {}) {
  return maskeli(`${SIMGE_KOK}sancak.${ad}.svg`, { ...secenek, sinif: ["sancak-simge", secenek.sinif].filter(Boolean).join(" ") });
}

/** Süs (köşe süsü, ayraç, pusula, kartuş). Hep süs sayılır; bilgi taşımaz. */
export function sus(ad, sinif = "") {
  return maskeli(`${SUS_KOK}${ad}.svg`, { sinif: ["sus", `sus-${ad}`, sinif].filter(Boolean).join(" ") });
}
