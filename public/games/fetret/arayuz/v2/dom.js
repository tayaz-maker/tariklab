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
    } else if (ad.startsWith("on") && typeof deger === "function") {
      el.addEventListener(ad.slice(2).toLowerCase(), deger);
      dinleyicili.add(el);
    }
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

/** Yazıyı yalnız değiştiyse yazar: aynı yazıyı yeniden yazmak bile tarayıcıya düzeni baştan hesaplatır. */
export function yaz(el, metin) {
  const s = String(metin);
  if (el.textContent !== s) el.textContent = s;
}

/** Özniteliği yalnız değiştiyse yazar. */
export function oznitelik(el, ad, deger) {
  const s = String(deger);
  if (el.getAttribute(ad) !== s) el.setAttribute(ad, s);
}

// ---------------------------------------------------------------- yerinde yenileme
// Panel saat akarken saniyede bir baştan kurulur, ama çoğu satırı değişmemiştir. Yeni içerik ayrı kurulur, eskisiyle
// karşılaştırılır; aynı kalan ögelere dokunulmaz, değişen yazı yerinde değişir: tarayıcı yalnız değişeni yeniden düzenler
// ve boyar, kaydırma, odak ve açık gruplar yerinde kalır.
/** Dinleyici bağlanan ögeler (h ile): dinleyici eski veriyi tutabilir, içi değişen böyle öge bütünüyle yenilenir. */
const dinleyicili = new WeakSet();
/** Dinleyicisi eski veriyi tutmayan ögeyi (ör. açılıp kapanan grup) "içi yerinde yenilenebilir" diye işaretler. */
export function yerindeYenilenir(el) {
  dinleyicili.delete(el);
  return el;
}
/** Listede bir satırı ötekinden ayıran öznitelikler: bir ilin kartı başka ilin kartına dönüştürülmez. */
const SATIR_ANAHTARLARI = ["ilKart", "kisiSatir", "kardes", "guc", "komplo", "grup", "divanYuva", "uyari", "hedef"];

const yenilenir = (e, y) =>
  e.nodeType === 1 && y.nodeType === 1 && e.tagName === y.tagName && e.className === y.className && !dinleyicili.has(e) && !dinleyicili.has(y) && SATIR_ANAHTARLARI.every((a) => e.dataset?.[a] === y.dataset?.[a]);

function oznitelikleriEsitle(eski, yeni) {
  // <details> açıklığı oyuncunundur: tıkladığı an ile olayın işlenmesi arasında yenilenirse geri kapanmasın.
  const atla = eski.tagName === "DETAILS" ? "open" : "";
  for (const { name } of [...eski.attributes]) if (name !== atla && !yeni.hasAttribute(name)) eski.removeAttribute(name);
  for (const { name, value } of yeni.attributes) if (name !== atla && eski.getAttribute(name) !== value) eski.setAttribute(name, value);
}

function cocuklariYenile(kap, yeniler, devral) {
  let kalan = [...kap.childNodes];
  const gec = (i) => {
    for (const e of kalan.slice(0, i)) e.remove();
    kalan = kalan.slice(i + 1);
  };
  for (const y of yeniler) {
    const ayni = kalan.findIndex((e) => e.isEqualNode(y));
    if (ayni >= 0) {
      devral(kalan[ayni], y, true);
      gec(ayni);
      continue;
    }
    const benzer = kalan.findIndex((e) => yenilenir(e, y));
    if (benzer >= 0) {
      const e = kalan[benzer];
      gec(benzer);
      devral(e, y, false);
      oznitelikleriEsitle(e, y);
      cocuklariYenile(e, [...y.childNodes], devral);
    } else if (y.nodeType === 3 && kalan[0]?.nodeType === 3) {
      kalan[0].data = y.data;
      gec(0);
    } else if (kalan.length) kalan[0].before(y);
    else kap.append(y);
  }
  for (const e of kalan) e.remove();
}

/**
 * `el`in içini `cocuklar`la yeniler; değişmeyen ögeler yerinde kalır. `devral(eski, yeni, butun)`: yerinde kalan öge için
 * çağrılır (ipucunun güncel içeriği eski çapaya geçsin); `butun` alt ögelerin de aynı kaldığını söyler.
 */
export function yenile(el, cocuklar, devral = () => {}) {
  const parca = document.createDocumentFragment();
  ekle(parca, [cocuklar]);
  cocuklariYenile(el, [...parca.childNodes], devral);
  return el;
}

let sayac = 0;
/** Sayfa içinde tekil kimlik (aria-labelledby, aria-controls için). */
export function kimlik(onek = "v2") {
  sayac += 1;
  return `${onek}-${sayac}`;
}

// Biçimleyici bir kez kurulur: toLocaleString her çağrıda yenisini kurar, bir gün yüzden çok sayı yazar.
const bicimler = new Map();
function bicimle(n, ondalik) {
  const a = `${yerel()}|${ondalik}`;
  let b = bicimler.get(a);
  if (!b) bicimler.set(a, (b = new Intl.NumberFormat(yerel(), { maximumFractionDigits: ondalik })));
  return b.format(n);
}

/** Sayı, etkin dilin biçimiyle: en çok bir ondalık, eksi işareti tipografik (−). */
export function sayi(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return "–";
  return bicimle(Math.round(n * 10) / 10, 1).replace("-", "−");
}

/** Çarpan (zorluk gibi): iki ondalığa kadar, yuvarlamadan ("×1,15", "×0,9"). */
/** Yüzde, etkin dilin biçimiyle (`v2.bicim.yuzde`): Türkçede işaret önde (30.7 → "%30,7"), İngilizcede sonda ("30.7%"). */
export function yuzde(n) {
  return m("bicim.yuzde", { n: bicimle(Number(n), 1) });
}

export function carpan(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return "–";
  return bicimle(n, 2);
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
