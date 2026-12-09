// FETRET arayüz v2: küçük DOM yardımcıları. Oyun kuralı ve oyun durumu yoktur; yalnız gösterim vardır.

import { m, yerel } from "./metin.js";

/**
 * HTML ögesi kurar: h("button", { class: "dgm", onclick }, "Metin").
 * Öznitelik değeri null, undefined ya da false ise yazılmaz; true ise boş öznitelik olur.
 * `class` dizi olabilir; `style` nesne olabilir; `on*` işlevleri olay dinleyicisidir.
 */
export function h(etiket, oz, ...cocuklar) {
  const el = document.createElement(etiket);
  for (const [ad, deger] of Object.entries(oz ?? {})) {
    if (deger === null || deger === undefined || deger === false) continue;
    if (ad === "class") el.className = Array.isArray(deger) ? deger.filter(Boolean).join(" ") : deger;
    else if (ad === "style" && typeof deger === "object") {
      for (const [k, v] of Object.entries(deger)) if (v !== null && v !== undefined) el.style.setProperty(k, String(v));
    } else if (ad.startsWith("on") && typeof deger === "function") el.addEventListener(ad.slice(2).toLowerCase(), deger);
    else if (deger === true) el.setAttribute(ad, "");
    else el.setAttribute(ad, String(deger));
  }
  ekle(el, cocuklar);
  return el;
}

function ekle(el, cocuklar) {
  for (const c of cocuklar.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function doldur(el, ...cocuklar) {
  el.replaceChildren();
  ekle(el, cocuklar);
  return el;
}

let sayac = 0;
/** Sayfa içinde tekil kimlik (aria-labelledby, aria-controls için). */
export function kimlik(onek = "v2") {
  sayac += 1;
  return `${onek}-${sayac}`;
}

/** Sayı, etkin dilin biçimiyle: en çok bir ondalık, eksi işareti tipografik (−). */
export function sayi(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return "–";
  const y = Math.round(n * 10) / 10;
  return y.toLocaleString(yerel(), { maximumFractionDigits: 1 }).replace("-", "−");
}

/** Çarpan (zorluk gibi): iki ondalığa kadar, yuvarlamadan ("×1,15", "×0,9"). */
/** Yüzde, etkin dilin biçimiyle (`v2.bicim.yuzde`): Türkçede işaret önde (30.7 → "%30,7"), İngilizcede sonda ("30.7%"). */
export function yuzde(n) {
  return m("bicim.yuzde", { n: Number(n).toLocaleString(yerel(), { maximumFractionDigits: 1 }) });
}

export function carpan(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return "–";
  return n.toLocaleString(yerel(), { maximumFractionDigits: 2 });
}

export function isaretli(n) {
  return (n > 0 ? "+" : "") + sayi(n);
}

/** Bir değeri [alt, ust] aralığına sıkıştırır. */
export const sinirla = (n, alt, ust) => Math.min(ust, Math.max(alt, n));

/** Ekran düzeni (jetonlar.css'teki kırılımlarla aynı): telefon, tablet, masaüstü, yatay telefon. */
export function duzen(pencere = window) {
  if (pencere.matchMedia("(max-height: 480px) and (orientation: landscape)").matches) return "yatay";
  const g = pencere.innerWidth;
  if (g < 600) return "telefon";
  if (g < 1024) return "tablet";
  return "masaustu";
}

/** Bir kapsayıcıdaki odaklanabilir ögeler (odak tuzağı için). */
export function odaklanabilirler(kok) {
  // <details> özeti de sekmeyle odak alır ("Tarihte" notu). Kapalı notun içindekiler Chromium'da kutu taşır ama odak
  // almaz (content-visibility: hidden); checkVisibility onları eler.
  return [...kok.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), details > summary:first-of-type, [tabindex]:not([tabindex="-1"])')].filter(
    (el) => !el.closest("[hidden]") && el.getClientRects().length > 0 && (typeof el.checkVisibility !== "function" || el.checkVisibility({ visibilityProperty: true })),
  );
}
