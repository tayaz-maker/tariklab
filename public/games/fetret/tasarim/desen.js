// FETRET tasarım sistemi: şehzade desenleri (renk körlüğü için renge eşlik eden tarama).
// Haritada SVG <pattern> olarak, arayüzde CSS jetonu (--desen-*) olarak kullanılır. Oyun kuralı yoktur.
// Dayanak: docs/fetret/05-ui-kilavuzu.md §2.2 (renk + desen + sancak simgesi üçlüsü).

const SVG_AD = "http://www.w3.org/2000/svg";

/** Her şehzadenin deseni; adlar ekran okuyucu ve lejant içindir. */
export const SEHZADE_DESENLERI = Object.freeze({
  suleyman: { tur: "yatay", renk: "--sehzade-suleyman", ad: { tr: "Yatay tarama", en: "Horizontal hatching", pl: "Kreskowanie poziome" } },
  mehmed: { tur: "capraz", renk: "--sehzade-mehmed", ad: { tr: "Çapraz tarama", en: "Diagonal hatching", pl: "Kreskowanie ukośne" } },
  musa: { tur: "nokta", renk: "--sehzade-musa", ad: { tr: "Noktalı", en: "Dotted", pl: "Kropkowanie" } },
  isa: { tur: "dikey", renk: "--sehzade-isa", ad: { tr: "Dikey tarama", en: "Vertical hatching", pl: "Kreskowanie pionowe" } },
});

function oge(belge, ad, oz) {
  const el = belge.createElementNS(SVG_AD, ad);
  for (const [k, v] of Object.entries(oz)) el.setAttribute(k, String(v));
  return el;
}

/**
 * Tek bir desen ögesi kurar: <pattern id="..."> (userSpaceOnUse).
 * `aralik` ve `kalinlik` harita birimiyle verilir; renk varsayılan olarak currentColor'dır.
 */
export function desenOgesi(belge, id, tur, { aralik = 6, kalinlik = 1.2, renk = "currentColor" } = {}) {
  const p = oge(belge, "pattern", { id, patternUnits: "userSpaceOnUse", width: aralik, height: aralik });
  const yari = aralik / 2;
  if (tur === "nokta") {
    p.append(oge(belge, "circle", { cx: yari, cy: yari, r: Math.max(0.6, kalinlik * 0.9), fill: renk }));
    return p;
  }
  if (tur === "capraz") p.setAttribute("patternTransform", "rotate(45)");
  const d = tur === "yatay" ? `M0 ${yari}H${aralik}` : `M${yari} 0V${aralik}`;
  p.append(oge(belge, "path", { d, stroke: renk, "stroke-width": kalinlik, fill: "none" }));
  return p;
}

/** Dört şehzadenin desenlerini içeren <defs> ögesi; kimlikler `desen-<şehzade>` biçimindedir. */
export function sehzadeDesenTanimlari(belge, secenek = {}) {
  const defs = oge(belge, "defs", {});
  for (const [ad, { tur }] of Object.entries(SEHZADE_DESENLERI)) defs.append(desenOgesi(belge, `desen-${ad}`, tur, secenek));
  return defs;
}
