// FETRET arayüzü, tuval haritası (sürüm 2, Faz 1). Yeni arayüzün (arayuz/v2) varsayılan haritası; SVG harita
// (harita-v3.js) ?harita=v3 ile dönüş yolu olarak kalır. Dışa açılan arayüz aynıdır: HARITA_MODLARI, karistir,
// haritaKur(kap, { harita, veri, olaylar }) → { guncelle, yakinlas, sifirla, odakla, darEkranAcilisi }.
//
// Neden: SVG haritada yakınlaştırma ya da çimdik bitince yazılar yeniden ölçülüyor, bütün SVG yeni ölçekte baştan
// boyanıyordu (telefonda 112-124 ms donma). Burada hiçbir şey ölçülmez ve hareket boyunca hiçbir şey boyanmaz:
//   1) Statik sanat (parşömen, deniz, kıyı, kabartma, süsler, çerçeve) önceden pişirilmiş 512 px döşemelerdir
//      (scripts/fetret-harita-pisir.mjs). Döşemeler <img> öğeleridir: çözme ve boyama tarayıcının arka iş
//      parçacıklarında yapılır. Üç yakınlık düzeyi; yalnız görünen döşemeler yüklenir.
//   2) Siyasi katman (yıkama, desen, bant, sınır) ayrı bir tuvaldir ve döşemelerle çarpılır (multiply). Yazılar,
//      işaretler, sancaklar, ordular ve seçim üstteki ikinci tuvaldedir.
//   3) Kaydırma ve yakınlaştırma yalnız CSS dönüşümüdür (üç öğe). Tuvaller görünüm değişince arka tamponda, kare başına
//      birkaç milisaniyelik dilimlerle yeniden çizilir ve bitince tek adımda öne alınır: uzun görev oluşmaz, yarım
//      çizim görünmez.
//   4) Yazı kutuları pişirilmiş harf genişliklerinden hesaplanır (getBBox / measureText yok); çakışma çözümü salt
//      aritmetiktir. İl seçimi yol içi sınamasıyla (isPointInPath) yapılır; düzen okunmaz.
//   5) Klavye ve ekran okuyucu için her il ve saray, görünmez bir düğmedir ([data-il], [data-ulke]); ipuçları bu
//      düğmelere bağlanır. DOM öğesi sayısı SVG haritanın onda birinden azdır.
// Hesap yardımcıları (sahiplik, fiilî kontrol, hak iddiası, güç adlarının yeri) harita-v3-guc.js'ten aynen kullanılır.
import { sayi } from "./parcalar.js";
import { t } from "./dil.js";
import { ilGeliri } from "../motor/durum.js";
import * as motor from "../motor/index.js";
import * as savas from "../motor/savas.js";
import { gucYardimcilari, el as hEl, YIKAMA } from "./harita-v3-guc.js";

const KOK = new URL("../", import.meta.url);
const adres = (yol) => new URL(yol, KOK).href;

async function getir(yol) {
  const yanit = await fetch(adres(yol));
  if (!yanit.ok) throw new Error(`${yol}: ${yanit.status}`);
  return yanit.json();
}

function stilYukle() {
  let l = document.querySelector("link[data-harita-tuval]");
  if (l?.dataset.hazir) return Promise.resolve();
  if (!l) {
    l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = adres("arayuz/harita-tuval.css");
    l.dataset.haritaTuval = "";
    document.head.append(l);
  }
  return new Promise((tamam) => {
    const bitti = () => {
      l.dataset.hazir = "1";
      tamam();
    };
    l.addEventListener("load", bitti, { once: true });
    l.addEventListener("error", bitti, { once: true });
  });
}

const [HARITA] = await Promise.all([getir("veri/harita-tuval.json"), stilYukle()]);

export const HARITA_MODLARI = [
  { id: "siyasi", ad: "Siyasi", aciklama: "İller sahibinin rengiyle boyanır; her gücün ayrıca deseni vardır." },
  { id: "sadakat", ad: "Sadakat", aciklama: "İlin beyi sana ne kadar bağlı? Kızıl soğuk, çini mavisi sadık." },
  { id: "gelir", ad: "Gelir", aciklama: "İlin vergi geliri; yıkım geliri düşürür. Kenar boyası ve desen ilin sahibini gösterir." },
  { id: "kale", ad: "Kale", aciklama: "Sur düzeyi, huzursuzluk ve kuşatmalar." },
  { id: "arazi", ad: "Arazi", aciklama: "İlin arazisi: ova, kıyı ya da dağlık. Dağlık ilde savunan üstündür." },
];

// ---------------------------------------------------------------- renk
/** CSS renk yazısını [r, g, b, a] dizisine çevirir (#hex, rgb(), rgba(), color(srgb …)); çözülemezse null. */
export function renkCoz(metin) {
  const m = String(metin ?? "").trim();
  if (!m) return null;
  if (m[0] === "#") {
    let h = m.slice(1);
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
    if (h.length !== 6 && h.length !== 8) return null;
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1];
  }
  const sayilar = (m.match(/-?\d*\.?\d+(?:e-?\d+)?%?/g) ?? []).map((x) => (x.endsWith("%") ? parseFloat(x) / 100 : parseFloat(x)));
  if (m.startsWith("rgb") && sayilar.length >= 3) return [sayilar[0], sayilar[1], sayilar[2], sayilar[3] ?? 1];
  if (m.startsWith("color(srgb") && sayilar.length >= 3) return [sayilar[0] * 255, sayilar[1] * 255, sayilar[2] * 255, sayilar[3] ?? 1];
  return null;
}
const R = (hex) => renkCoz(hex);
/** İki rengi karıştırır (t: ikinci rengin payı, 0-1). */
const karis = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, 1];
const css = (c, alfa = 1) => {
  const a = (c[3] ?? 1) * alfa;
  const [r, g, b] = [Math.round(c[0]), Math.round(c[1]), Math.round(c[2])];
  return a >= 0.999 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${Math.round(a * 1000) / 1000})`;
};

/** İki rengi karıştırır (t: 0 ilk renk, 1 ikinci renk); "#rrggbb" döner. harita.js ve harita-v3.js ile aynı. */
export function karistir(a, b, t) {
  const c = karis(R(a), R(b), t);
  return "#" + [0, 1, 2].map((i) => Math.round(c[i]).toString(16).padStart(2, "0")).join("");
}

const BEYAZ = [255, 255, 255, 1];
const KOYU = R("#2a1b10"); // mürekkep (harita-v3-guc.js KOYU)
const H3_MUREKKEP = R("#3b2817");
const ZINOBER = R("#b23a22");
const YALDIZ = R("#b8913a");
const SANCAK_ACIK = R("#f2e6c6");
/** Rengi beyazla karıştırır (oran: rengin yüzdesi): parşömenle çarpılınca suluboya yıkama olur. */
const yika = (renk, oran) => karis(BEYAZ, renk, oran / 100);
/** Rengin koyu tonu (mürekkeple karışım). */
const koyult = (renk, oran = 55) => karis(KOYU, renk, oran / 100);

// ---------------------------------------------------------------- geometri
/** Yol yazısının (M, L, l, z) sınır kutusu: [x0, y0, x1, y1]. */
export function yolKutusu(d) {
  let [x, y, bx, by, komut, bekleyen] = [0, 0, 0, 0, "", null];
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  const re = /([MLlZz])|(-?\d*\.?\d+)/g;
  for (let m = re.exec(d); m; m = re.exec(d)) {
    if (m[1]) {
      komut = m[1];
      if (komut === "z" || komut === "Z") [x, y] = [bx, by];
      bekleyen = null;
      continue;
    }
    if (bekleyen === null) {
      bekleyen = +m[2];
      continue;
    }
    if (komut === "l") [x, y] = [x + bekleyen, y + +m[2]];
    else {
      [x, y] = [bekleyen, +m[2]];
      if (komut === "M") [bx, by, komut] = [x, y, "L"];
    }
    bekleyen = null;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return [x0, y0, x1, y1];
}

/** Yazı yolu (M, L, l, Q, A; A yalnız daire yayı) noktalara açılır ve boyuna göre konum veren ölçer döner. */
export function yolOlcer(d) {
  const p = [];
  let [x, y] = [0, 0];
  const re = /([MLlQA])([^MLlQA]*)/g;
  for (let m = re.exec(d); m; m = re.exec(d)) {
    const s = (m[2].match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (m[1] === "M" || m[1] === "L") for (let i = 0; i + 1 < s.length; i += 2) p.push([(x = s[i]), (y = s[i + 1])]);
    else if (m[1] === "l") for (let i = 0; i + 1 < s.length; i += 2) p.push([(x += s[i]), (y += s[i + 1])]);
    else if (m[1] === "Q") {
      const [cx, cy, ex, ey] = s;
      for (let i = 1; i <= 16; i++) {
        const t = i / 16;
        p.push([(1 - t) * (1 - t) * x + 2 * (1 - t) * t * cx + t * t * ex, (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * ey]);
      }
      [x, y] = [ex, ey];
    } else if (m[1] === "A") {
      // Daire yayı (rx = ry, dönüş 0): merkez, kirişin orta dikmesindedir.
      const [r, , , buyuk, yon, ex, ey] = s;
      const [mx, my, dx, dy] = [(x + ex) / 2, (y + ey) / 2, ex - x, ey - y];
      const kiris = Math.hypot(dx, dy) || 1;
      const yuk = Math.sqrt(Math.max(0, r * r - (kiris / 2) ** 2)) * (buyuk === yon ? -1 : 1);
      const [cx, cy] = [mx - (dy / kiris) * yuk, my + (dx / kiris) * yuk];
      let a0 = Math.atan2(y - cy, x - cx);
      let a1 = Math.atan2(ey - cy, ex - cx);
      if (yon && a1 < a0) a1 += 2 * Math.PI;
      if (!yon && a1 > a0) a1 -= 2 * Math.PI;
      for (let i = 1; i <= 24; i++) {
        const a = a0 + ((a1 - a0) * i) / 24;
        p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
      [x, y] = [ex, ey];
    }
  }
  const boy = [0];
  for (let i = 1; i < p.length; i++) boy.push(boy[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const uzunluk = boy[boy.length - 1] ?? 0;
  /** s uzaklığındaki nokta ve teğet açısı; yolun dışında uçtaki doğrultuda uzatılır. */
  const konum = (s) => {
    let i = 1;
    if (s > 0) while (i < p.length - 1 && boy[i] < s) i++;
    const [a, b] = [p[i - 1], p[i] ?? p[i - 1]];
    const parca = boy[i] - boy[i - 1] || 1;
    const t = (s - boy[i - 1]) / parca;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])];
  };
  return { uzunluk, konum };
}

// ---------------------------------------------------------------- yazı ölçüleri (pişirilmiş)
const YAZI = HARITA.tuval.yazi;
const HARITA_YAZI = '"Fetret Harita", "Spectral", Georgia, serif';
const GOVDE_YAZI = '"Spectral", Georgia, serif';
// Yazı kutusunun yüksekliği (em): yazı tipinin kendi çıkış ve iniş ölçüsü (SVG haritadaki getBBox ile aynı kutu;
// yerleşim onunla aynı sonucu versin).
const CIK = YAZI.harita.cik;
const IN = YAZI.harita.in;
/** dominant-baseline: middle = taban çizgisi, yazı tipinin x yüksekliğinin yarısı kadar aşağıda (pişirilmiş ölçü). */
const ortaKayma = (boy) => (YAZI.harita.orta ?? YAZI.harita.x / 2) * boy;

/** Yazının genişliği (px): harf ilerleme genişlikleri + harf aralığı. */
export function yaziGenisligi(metin, boy, aralikEm = 0, tur = "harita") {
  const g = YAZI[tur].g;
  let w = 0;
  let n = 0;
  for (const c of metin) {
    w += g[c] ?? g.n ?? 0.5;
    n++;
  }
  return (w + aralikEm * n) * boy;
}

// Ekranda yazı ve işaret büyüklüğü sabit kalsın diye ölçek (ekran pikseli / harita birimi) eşikleri.
const BANT_ORAN = [90, 68]; // dar (sınıra yapışık) ve geniş şeridin renk oranı; il içi yıkamadan koyu
const LOD_ESIK = [0.9, 1.9]; // altı: uzak (0); arası: orta (1); üstü: yakın (2)
const CIFT_DOKUNMA_MS = 320; // iki dokunuş arası en çok bu kadar sürerse çift dokunmadır
const BASILI_TUT_MS = 480; // dokunmatikte basılı tutunca ipucu (arayuz/v2/ipucu.js ile aynı)
const FARE_BEKLEME_MS = 220; // fare ilin üstünde bu kadar durunca ipucu
const DURULMA_MS = 130; // son hareketten bu kadar sonra görünüm durulmuş sayılır
const DESEN_ALFA = 0.2; // güç deseninin (tarama) görünürlüğü: renk asıl ipucudur, desen renk körlüğü için ikinci ipucu
const KASABA_BOY = 17; // kasaba işaretinin boyu (merkez 22, payitaht 28)
const SUS_EN_AZ_PX = 16; // kara süsü (kervan, ordugâh, han, köy) ekranda bundan dar ise çizilmez
const KABA_OLC = 0.5; // kaba siyasi katmanın pikseli / harita birimi
const HEDEF_KARE_MS = 8; // karenin ana iş parçacığı süresi (çizim + boyama + işleme) bunu aşmasın: 60 kare/sn'de pay kalır
const EN_AZ_BUTCE_MS = 2; // aygıt ne kadar yavaş olursa olsun kare başına ayrılan çizim dilimi
const EN_COK_YENI_DOSEME = 4; // bir karede en çok bu kadar yeni döşeme istenir
const EN_COK_DPR = 2;
// Katman sunumu: ekran dışı tuval + bitmaprenderer (varsa). "?tuval=2d" eski yolu zorlar (sınamak için).
const AKTARIM =
  typeof OffscreenCanvas === "function" &&
  typeof OffscreenCanvas.prototype.transferToImageBitmap === "function" &&
  typeof ImageBitmapRenderingContext === "function" &&
  !/[?&]tuval=2d\b/.test(globalThis.location?.search ?? "");
const DAR_EKRAN = 900;
/**
 * Güçler listesi, harita bölmesi bu ölçülerden küçükse kapalı başlar (başlığına dokununca açılır). Ölçü pencerenin
 * değil bölmenin ölçüsüdür: dikey tablette (bölme 408 piksel), 1024 piksellik pencerede (604 piksel) ve yatay telefonda
 * (bölme 273 piksel yüksek) açık liste haritanın dörtte birinden çoğunu, Ege kıyısındaki illeri örtüyordu.
 */
const GUCLER_ACIK_EN_AZ = { en: 640, boy: 480 };

const ADAYLAR = [
  [0, 0],
  [0, -14],
  [0, 14],
  [-34, 0],
  [34, 0],
  [0, -26],
  [0, 26],
  [-34, -14],
  [34, -14],
  [-34, 14],
  [34, 14],
  [-52, 0],
  [52, 0],
  [0, -38],
  [0, 38],
];

// Desenler: [döşeme boyu, dönüş (derece), çizim]. harita-v3-guc.js DESEN_CIZ ile aynı biçimler.
const DESEN = {
  yatay: [6, 0, (c) => cizgi(c, [0, 3, 6, 3])],
  capraz: [6, 45, (c) => cizgi(c, [3, 0, 3, 6])],
  nokta: [6, 0, (c) => daire(c, 3, 3, 1.05, true)],
  dikey: [6, 0, (c) => cizgi(c, [3, 0, 3, 6])],
  izgara: [9, 0, (c) => (cizgi(c, [0, 4.5, 9, 4.5]), cizgi(c, [4.5, 0, 4.5, 9]))],
  kafes: [9, 45, (c) => (cizgi(c, [0, 4.5, 9, 4.5]), cizgi(c, [4.5, 0, 4.5, 9]))],
  dalga: [10, 0, (c) => c.stroke(new Path2D("M0 5Q2.5 2.6 5 5T10 5"))],
  halka: [9, 0, (c) => daire(c, 4.5, 4.5, 1.7, false)],
  arti: [10, 0, (c) => (cizgi(c, [5, 3.2, 5, 6.8]), cizgi(c, [3.2, 5, 6.8, 5]))],
  zikzak: [10, 0, (c) => c.stroke(new Path2D("M0 6L2.5 3.6L5 6L7.5 3.6L10 6"))],
};
/** Köşesi yuvarlak kutu yolu (roundRect olmayan tarayıcıda düz kutu). */
function yuvarlakKutu(c, x, y, w, h, r) {
  if (c.roundRect) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
}
function cizgi(c, [x1, y1, x2, y2]) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}
function daire(c, x, y, r, dolu) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (dolu) c.fill();
  else {
    c.lineWidth = 0.7;
    c.stroke();
  }
}

const RAMPA_SADAKAT = [
  [0, "rampa-sadakat-0"],
  [25, "rampa-sadakat-25"],
  [50, "rampa-sadakat-50"],
  [75, "rampa-sadakat-75"],
  [100, "rampa-sadakat-100"],
];
const RAMPA_GELIR = [
  [1, "rampa-gelir-0"],
  [4, "rampa-gelir-33"],
  [7, "rampa-gelir-66"],
  [10, "rampa-gelir-100"],
];
const RAMPA_KALE = [
  [0, "rampa-kale-0"],
  [1.5, "rampa-kale-33"],
  [3, "rampa-kale-66"],
  [4, "rampa-kale-100"],
];

// Jeton yedekleri (tasarim/jetonlar.css yüklenmemişse): değerler jetonlarla aynıdır.
const JETON_YEDEK = {
  "renk-murekkep": "#2a1b10",
  "renk-kagit": "#f4ead0",
  "renk-sangar": "#9c3326",
  "renk-cini": "#2b5f94",
  "renk-yaldiz-koyu": "#7a5c1e",
  "renk-turkuaz-metin": "#2d5762",
  "harita-secim": "#b8923a",
  "harita-yazi": "#2a1b10",
  "harita-yazi-ikincil": "#5a4129",
  "harita-yazi-hale": "rgba(244,234,208,0.85)",
  "dis-cevre": "#c9bc98",
  "deniz-sig": "#3f7a89",
  "arazi-ova": "#dccb97",
  "arazi-dag": "#b09a7a",
  "rampa-sadakat-0": "#9c3326",
  "rampa-sadakat-25": "#c7826d",
  "rampa-sadakat-50": "#e3d5b1",
  "rampa-sadakat-75": "#7f9dbe",
  "rampa-sadakat-100": "#2b5f94",
  "rampa-gelir-0": "#ede3c6",
  "rampa-gelir-33": "#d9b65e",
  "rampa-gelir-66": "#a47e2c",
  "rampa-gelir-100": "#6b4e17",
  "rampa-kale-0": "#e6daba",
  "rampa-kale-33": "#bcad8c",
  "rampa-kale-66": "#8f8573",
  "rampa-kale-100": "#5e5750",
};

/**
 * "Sınırlar yaklaşıktır" notu: açılınca lejant ve tarih denetiminin notları. İçerik ilk açılışta kurulur (kapalıyken
 * sayfada yalnız başlık durur).
 */
function notKur(H) {
  const ornek = (sinif) => hEl("span", { className: `ht-lejant-ornek ${sinif}`, ariaHidden: "true", textContent: "" });
  const satir = (sinif, metin) => hEl("li", {}, ornek(sinif), hEl("span", { textContent: metin }));
  const liste = hEl("ul", { className: "h3-lejant" });
  const govde = hEl("div", { className: "h3-not-govde" }, liste);
  const not = hEl("details", { className: "h3-not" }, hEl("summary", { textContent: t("harita.notBaslik") }), govde);
  let kuruldu = false;
  not.addEventListener("toggle", () => {
    if (!not.open || kuruldu) return;
    kuruldu = true;
    liste.append(
      satir("ht-lejant-devlet", t("harita.lejant.devlet")),
      satir("ht-lejant-ic", t("harita.lejant.ic")),
      satir("ht-lejant-altin", t("harita.lejant.altin")),
      satir("ht-lejant-serit", t("harita.lejant.serit")),
      satir("ht-lejant-iddia", t("harita.lejant.iddia")),
      satir("ht-lejant-bos", t("harita.lejant.sahipsiz")),
      satir("ht-lejant-yaklasik", t("harita.lejant.yaklasik")),
      satir("ht-lejant-belirsiz", t("harita.lejant.belirsiz")),
      satir("ht-lejant-yol", t("harita.lejant.gecis")),
      satir("ht-lejant-ahit", t("harita.lejant.ahit")),
    );
    const notlar = H.tarihNotlari ?? [];
    if (notlar.length)
      govde.append(
        hEl(
          "dl",
          { className: "h3-tarih-notlari" },
          ...notlar.flatMap((n) => [hEl("dt", { textContent: n.konu }), hEl("dd", { textContent: n.metin }, n.kaynak || n.guven ? hEl("small", { textContent: [n.kaynak, n.guven && t("harita.guven", { n: n.guven })].filter(Boolean).join("; ") }) : null)]),
        ),
      );
  });
  return not;
}

/**
 * Haritayı kurar. Dönen nesne: guncelle(durum, { mod, seciliIl, hedefler, tehdit }), yakinlas(carpan), sifirla(),
 * odakla(il), darEkranAcilisi(il), sahne() (testler için çizilenlerin dökümü).
 * olaylar: { ilSec(id), ulkeSec(id), ilIpucu(id) -> Node, ulkeIpucu(id) -> Node, ipucuGoster?(capa), ipucuBirak?(),
 * ipucuSabitle?(capa) }
 * zaman: () => ({ gun, akiyor }) — canlı katman için (gün kesirli: yürüyen ordu iki gün arasında da kayar). Yoksa
 * katman yalnız son durumun gününü kullanır, saat akmıyor sayılır.
 */
export function haritaKur(kap, { harita: yedek, veri, olaylar, adlar = null, ilAsil = null, yerel = "tr", zaman = null }) {
  const H = HARITA ?? yedek;
  // Harita yazılarının çevirisi (v2, İngilizce ve Lehçe): `adlar` Türkçe addan çeviriye sözlüktür (denizler, ülkeler,
  // adalar, şehirler, limanlar); sözlükte olmayan ad Türkçe kalır. `ilAsil` ilin Türkçe kısa adıdır: il ile merkez
  // şehrinin aynı adı taşıyıp taşımadığı dilden bağımsız anlaşılsın diye. `yerel` büyük harfe çevirmenin dilidir
  // (Türkçe kuralla "Byzantium" → "BYZANTİUM" olurdu).
  const adCevir = (ad) => adlar?.[ad] ?? ad;
  const buyuk = (ad) => String(ad).toLocaleUpperCase(yerel);
  const T = H.tuval;
  const A = H.sanat;
  const [gx, gy, gw, gh] = H.gorunum;
  const SAYFA = T.sayfa;
  const G = gucYardimcilari(H, veri, null, motor.ilDurumu, adCevir);

  // ---------------------------------------------------------------- jetonlar (bir kez okunur)
  const J = {};
  {
    const sonda = hEl("span", { className: "ht-sonda" });
    kap.append(sonda);
    const stil = getComputedStyle(sonda);
    const oku = (ad, ifade = `var(--${ad})`) => {
      sonda.style.color = "";
      sonda.style.color = ifade;
      return (sonda.style.color && renkCoz(stil.color)) || null;
    };
    for (const [ad, yedekRenk] of Object.entries(JETON_YEDEK)) J[ad] = oku(ad) ?? R(yedekRenk);
    for (const p of veri.sehzadeSirasi) J[`sehzade-${p}`] = oku(`sehzade-${p}`) ?? R(veri.sehzade[p].renk);
    sonda.remove();
  }
  J["arazi-kiyi"] = karis(J["arazi-ova"], J["deniz-sig"], 0.28);
  const kokStil = getComputedStyle(document.documentElement);
  const boyOku = (ad, yedekBoy) => parseFloat(kokStil.getPropertyValue(ad)) || yedekBoy;
  const BOY = { kucuk: boyOku("--harita-yazi-en-kucuk", 11), il: boyOku("--harita-yazi-il", 13), ulke: boyOku("--harita-yazi-ulke", 12), deniz: boyOku("--harita-yazi-deniz", 14) };
  const ARALIK_ULKE = parseFloat(kokStil.getPropertyValue("--harita-harf-araligi")) || 0.08;
  const HALE = css(J["harita-yazi-hale"]);
  const DENIZ_HALE = "rgba(236,229,208,0.85)";

  const renk = (id) => (veri.sehzade[id] ? J[`sehzade-${id}`] : (R(G.GUC[id]?.renk) ?? R("#8a8070")));
  const rampa = (deger, duraklar) => {
    if (!Number.isFinite(deger) || deger <= duraklar[0][0]) return J[duraklar[0][1]];
    for (let i = 1; i < duraklar.length; i++) {
      const [b, jb] = duraklar[i];
      if (deger <= b) {
        const [a, ja] = duraklar[i - 1];
        return karis(J[ja], J[jb], Math.round(((deger - a) / (b - a)) * 100) / 100);
      }
    }
    return J[duraklar.at(-1)[1]];
  };

  // ---------------------------------------------------------------- geometri (bir kez)
  const yol = (d) => ({ yol: new Path2D(d), kutu: yolKutusu(d) });
  const ilGeo = {};
  for (const id of veri.bolgeSirasi) ilGeo[id] = yol(H.iller[id].yol);
  const ulkeGeo = {};
  for (const [id, u] of Object.entries(H.ulkeler)) ulkeGeo[id] = yol(u.yol);
  const adaGeo = H.adalar.map((a) => ({ ...yol(a.yol), ada: a }));
  // Bütün kara (il, ülke, ada): parşömenin siyasi tuvalde boyandığı alan (döşemede burası beyaz kâğıttır).
  const karaYolu = new Path2D();
  for (const geo of [...Object.values(ulkeGeo), ...adaGeo, ...Object.values(ilGeo)]) karaYolu.addPath(geo.yol);
  const sinirGeo = H.sinirlar.map((b, i) => ({
    ...b,
    ...yol(b.yol),
    bant: (A.bantlar[i] ?? [[], []]).map((yan) => yan.map((d) => (d ? yol(d) : null))),
  }));
  const sinama = document.createElement("canvas").getContext("2d");
  const icinde = (geo, x, y) => x >= geo.kutu[0] && x <= geo.kutu[2] && y >= geo.kutu[1] && y <= geo.kutu[3] && sinama.isPointInPath(geo.yol, x, y);
  const merkezNoktasi = (id) => (H.iller[id].merkez ?? H.iller[id].sehir).nokta;
  const sancakYolu = {};
  for (const [ad, s] of Object.entries(T.sancak)) sancakYolu[ad] = { yol: new Path2D(s.d), kutu: s.kutu, cift: Boolean(s.cift) };

  // ---------------------------------------------------------------- resimler (ilk çizimden sonra gelir)
  const resimler = new Map();
  /** Resmi <img> ile indirip çözer (eski yol): createImageBitmap(Blob) olmayan ya da reddeden tarayıcı için. */
  const imgIleCoz = (dosya) => {
    const img = new Image();
    img.decoding = "async";
    img.src = adres(dosya);
    return img.decode().then(() => img);
  };
  const resim = (dosya, kirlet = ustKirlet) => {
    let r = resimler.get(dosya);
    if (!r) {
      r = { kaynak: null, hazir: false };
      // Çözülmüş hali (ImageBitmap) tutulur: tarayıcının çözme önbelleği döşemelerle dolunca resim çizim sırasında
      // yeniden çözülmesin (ölçümde karenin ortasında 40 ms). Çözme ana iş parçacığının dışında kalsın diye resim
      // Blob olarak indirilir: createImageBitmap(<img>) resmi ana iş parçacığında çözer (yavaş telefonda zemin için
      // 55-75 ms'lik uzun görev), createImageBitmap(Blob) arka planda.
      const blobIle =
        typeof createImageBitmap === "function" && typeof fetch === "function"
          ? fetch(adres(dosya))
              .then((y) => (y.ok ? y.blob() : Promise.reject(new Error(String(y.status)))))
              .then((b) => createImageBitmap(b))
          : Promise.reject(new Error("createImageBitmap yok"));
      r.soz = blobIle
        .catch(() => imgIleCoz(dosya))
        .then((kaynak) => {
          r.kaynak = kaynak;
          r.hazir = true;
          kirlet();
        })
        .catch(() => {});
      resimler.set(dosya, r);
    }
    return r.hazir ? r.kaynak : null;
  };
  const RS = A.susResimleri ?? {};
  // Parşömen (kara için): küçük ekranda küçük boy. Gelene kadar düz kâğıt rengi.
  // Telefonda küçük zemin (parşömen dokusu; ayrıntısı yok): büyük dosya 372 KB, küçüğü 107 KB.
  const zeminDosya = innerWidth < 700 || innerWidth * (devicePixelRatio || 1) < 900 ? T.zemin.kucuk : T.zemin.dosya;
  const KAGIT = "#e8dcb6";

  // ---------------------------------------------------------------- sayfa öğeleri
  const kok = hEl("div", { className: "harita harita-tuval", tabIndex: 0 });
  kok.setAttribute("role", "group");
  kok.setAttribute("aria-label", t("harita.etiket"));
  kok.dataset.lod = "0";
  kok.dataset.mod = "siyasi";
  kok.dataset.bosta = "0";
  const dosemeKap = hEl("div", { className: "ht-doseme", ariaHidden: "true" });
  // Önizleme ve döşemeler kendi pikselinde dizilir (1 resim pikseli = 1 aygıt pikseli), yakınlık kabın dönüşümüyle
  // verilir: tarayıcı will-change: transform katmanını bir kez, aygıt çözünürlüğünde boyar ve ölçek değişince yeniden
  // boyamaz. Harita biriminde dizilseydi katman 1 birim = 1 CSS pikseli boyanır, yakında bulanık görünürdü.
  const onizleme = hEl("img", { className: "ht-onizleme", alt: "", decoding: "async", draggable: false, src: adres(T.onizleme) });
  const duzeyKap = T.doseme.seviyeler.map(() => hEl("div", { className: "ht-duzey" }));
  duzeyKap.forEach((d, i) => (d.dataset.duzey = String(i)));
  dosemeKap.append(onizleme, ...duzeyKap);
  const capaKap = hEl("div", { className: "ht-capalar" });

  /**
   * Tuval katmanı: görünen tuval CSS ile taşınır; yenisi ekran dışındaki çalışma tuvalinde dilim dilim çizilir, bitince
   * görünen tuvale tek adımda aktarılır. Görünen tuval "bitmaprenderer" bağlamıdır: içeriği değişmedikçe tarayıcıya
   * yük bindirmez (görünen bir 2D tuval, yazılımla derleyen tarayıcıda her karede baştan kopyalanır; ölçümde kare
   * başına ~10 ms). OffscreenCanvas ya da bitmaprenderer yoksa (eski Safari) görünen tuval 2D'dir, içerik kopyalanır.
   * Büyük ve mat katman (siyasi) yatay parçalara bölünür: tuvalin belleğini ayırmak ve aktarmak piksel sayısıyla
   * orantılıdır; parça parça yapılınca hiçbiri bir kareyi aşmaz. Parçalar birkaç piksel üst üste biner (ek yeri yok).
   */
  const katmanKur = (ad, pay, enCokPiksel, adimlar, { sabit = false, parcaPiksel = Infinity, bindirme = 0 } = {}) => ({
    ...{ ad, pay, enCokPiksel, adimlar, sabit, parcaPiksel, bindirme },
    kap: hEl("div", { className: `ht-kap ht-${ad}`, ariaHidden: "true" }),
    parcalar: [],
    ev: null,
    is: null,
    surum: 1,
    cizilen: 0,
    cizimSayisi: 0,
  });
  const parcaKur = (kt) => {
    const goster = hEl("canvas", { className: "ht-katman" });
    kt.kap.append(goster);
    return { goster, sunum: goster.getContext(AKTARIM ? "bitmaprenderer" : "2d"), calisma: null, taze: false, ev: null, css: "" };
  };
  const siyasi = katmanKur("siyasi", 0.2, 2.6e6, (q) => siyasiAdimlari(q), { parcaPiksel: 0.9e6, bindirme: 2 });
  const ust = katmanKur("ust", 0.1, 5e6, (q) => ustAdimlari(q));
  // Kaba siyasi katman: bütün haritanın boyası, düşük çözünürlükte (KABA_OLC piksel / harita birimi). Yalnız durum
  // değişince çizilir; keskin siyasi tuvalin altında durur ve hızlı kaydırma ya da uzaklaşmada keskin tuvalin henüz
  // örtmediği kenarlarda görünür (kara boyasız, beyaz kalmaz). Keskin tuval mattır (deniz beyaz), kabayı örter.
  const kaba = katmanKur("kaba", 0, 0, (q) => siyasiAdimlari(q), { sabit: true });
  const katmanlar = [ust, siyasi, kaba];
  // Canlı katman (aşağıda, "canlı katman"): üst katmanın üstünde, ekran boyunda; yürüyüş, fetih, savaş efektleri.
  const canliTuval = hEl("canvas", { className: "ht-canli", ariaHidden: "true" });
  const canliC = canliTuval.getContext("2d");
  // yuruyus: yoldaki ordular; kusatma: kuşatılan iller; efekt: süren efektler; gunlukBoyu: okunan günlük kaydı sayısı.
  const canli = { durum: null, yuruyus: [], kusatma: [], efekt: [], gunlukBoyu: -1, gun: -1, sahip: {}, kare: 0, sonCizim: 0, kirli: true };
  // Siyasi boya döşemelerle çarpılır (CSS mix-blend-mode); çarpım sarmalayıcıdadır, içindeki tuvaller olağan karışır.
  const siyasiKap = hEl("div", { className: "ht-siyasi-kap", ariaHidden: "true" }, kaba.kap, siyasi.kap);
  kok.append(dosemeKap, siyasiKap, ust.kap, canliTuval, capaKap);
  const siyasiKirlet = () => {
    siyasi.surum++;
    kaba.surum++;
    iste();
  };
  // Parşömen baştan istenir: ilk siyasi çizime yetişirse katman bir kez çizilir (yetişmezse düz kâğıt rengiyle çizilir,
  // resim gelince yenilenir).
  resim(zeminDosya, siyasiKirlet);
  function ustKirlet() {
    ust.surum++;
    iste();
  }

  // ---------------------------------------------------------------- görünüm
  let g = { x: gx, y: gy, w: gw, h: gh };
  let [W, Y] = [0, 0];
  let dpr = Math.min(window.devicePixelRatio || 1, EN_COK_DPR);
  // En çok 6 kat yakınlaşılır. Dar ekranda (380 pikselden dar telefon) altı kat en yakın ayrıntı düzeyine (LOD 2:
  // boğaz ve küçük liman adları) yetmez; orada sınır, LOD 2 eşiğinin hemen üstüne dek açılır.
  const enKucuk = () => Math.min(gw / 6, W && Y ? Math.min(W, (Y * gw) / gh) / (LOD_ESIK[1] * 1.02) : gw / 6);
  const sinirla = (v) => {
    const w = Math.max(enKucuk(), Math.min(gw, v.w));
    const h = (w * gh) / gw;
    return { x: Math.max(gx, Math.min(gx + gw - w, v.x)), y: Math.max(gy, Math.min(gy + gh - h, v.y)), w, h };
  };
  const yerlesim = (v = g) => {
    const olc = Math.min(W / v.w, Y / v.h) || 1;
    return { olc, bx: (W - v.w * olc) / 2, by: (Y - v.h * olc) / 2 };
  };
  const lodOf = (olc) => (olc < LOD_ESIK[0] ? 0 : olc < LOD_ESIK[1] ? 1 : 2);
  const darEkran = () => innerWidth < DAR_EKRAN;
  let kutu = { left: 0, top: 0 };
  const kutuyuOku = () => (kutu = kok.getBoundingClientRect());
  const noktaya = (cx, cy, v = g) => {
    const { olc, bx, by } = yerlesim(v);
    return { x: v.x + (cx - kutu.left - bx) / olc, y: v.y + (cy - kutu.top - by) / olc };
  };

  let gorunumKirli = true;
  let sonHareket = 0;
  let durulmaZamani = 0;
  let kareId = 0;
  function iste() {
    kok.dataset.bosta = "0";
    if (!kareId) kareId = requestAnimationFrame(kare);
  }
  /** Görünümü değiştirir; boyama yok, yalnız dönüşüm. Durulunca tuvaller yeni görünümde yeniden çizilir. */
  function gorunumVer(v, { hareket = true } = {}) {
    const yeni = sinirla(v);
    if (yeni.x === g.x && yeni.y === g.y && yeni.w === g.w) return;
    g = yeni;
    gorunumKirli = true;
    canliIste();
    if (hareket) {
      sonHareket = performance.now();
      clearTimeout(durulmaZamani);
      durulmaZamani = setTimeout(iste, DURULMA_MS + 20);
    }
    iste();
  }
  const r2 = (x) => Math.round(x * 100) / 100;
  function donusumleriUygula() {
    const { olc, bx, by } = yerlesim();
    const [tx, ty] = [r2(bx + (SAYFA[0] - g.x) * olc), r2(by + (SAYFA[1] - g.y) * olc)];
    const donusum = (carpan) => `translate(${tx}px,${ty}px) scale(${Math.round(olc * gdpr * carpan * 1e5) / 1e5})`;
    if (onizlemeAcik) onizleme.style.transform = donusum(1 / ONIZLEME_OLC);
    T.doseme.seviyeler.forEach((sv, L) => {
      if (duzeySayi[L]) duzeyKap[L].style.transform = donusum(1 / sv.olc);
    });
    for (const k of katmanlar) katmanDonusumu(k, olc, bx, by);
    const lod = String(lodOf(olc));
    if (kok.dataset.lod !== lod) kok.dataset.lod = lod;
  }
  function katmanDonusumu(k, olc, bx, by) {
    for (const p of k.parcalar) {
      const e = p.ev;
      if (e) p.goster.style.transform = `translate(${r2(bx + (e.x0 - g.x) * olc)}px,${r2(by + (e.y0 - g.y) * olc)}px) scale(${Math.round((olc / e.olc) * 1e5) / 1e5})`;
    }
  }

  // ---------------------------------------------------------------- döşemeler
  const DB = T.doseme.boy;
  const ONIZLEME_OLC = 0.5; // önizlemenin piksel / harita birimi (pişirme betiğiyle aynı)
  let gdpr = window.devicePixelRatio || 1; // gerçek aygıt oranı (tuvallerin 2 ile sınırlı dpr'sinden ayrı)
  const duzeySayi = T.doseme.seviyeler.map(() => 0);
  let onizlemeAcik = true;
  const onizlemeyiDiz = () => (onizleme.style.cssText = `width:${(SAYFA[2] * ONIZLEME_OLC) / gdpr}px;height:${(SAYFA[3] * ONIZLEME_OLC) / gdpr}px`);
  onizlemeyiDiz();
  const dosemeler = new Map(); // "düzey/i-j" → { img, duzey, i, j, hazir }
  /**
   * Döşeme düzeyi: yoğun ekranda (telefon) döşeme en çok 1,4 kat büyütülür; seyrek ekranda (masaüstü) hiç büyütülmez
   * (hep küçültülür: keskin kalır, pişmiş ince çizgiler de fazla kalınlaşmaz).
   */
  const duzeyOf = (olc) => {
    const s = (olc * dpr) / (dpr >= 1.5 ? 1.4 : 1);
    const sv = T.doseme.seviyeler;
    const i = sv.findIndex((d) => s <= d.olc);
    return i < 0 ? sv.length - 1 : i;
  };
  let dosemeKirli = false; // görünümde henüz istenmemiş döşeme var: sonraki karede sürer
  function dosemeleriGuncelle() {
    if (!W || !Y) return;
    const { olc, bx, by } = yerlesim();
    const L = duzeyOf(olc);
    const sv = T.doseme.seviyeler[L];
    const B = DB / sv.olc; // döşemenin harita birimi cinsinden boyu
    const pay = B * 0.25;
    const [x0, y0, x1, y1] = [g.x - bx / olc - pay, g.y - by / olc - pay, g.x + (W - bx) / olc + pay, g.y + (Y - by) / olc + pay];
    const [i0, i1] = [Math.max(0, Math.floor((x0 - SAYFA[0]) / B)), Math.min(sv.sutun - 1, Math.floor((x1 - SAYFA[0]) / B))];
    const [j0, j1] = [Math.max(0, Math.floor((y0 - SAYFA[1]) / B)), Math.min(sv.satir - 1, Math.floor((y1 - SAYFA[1]) / B))];
    let eksik = 0;
    let yok = null; // henüz istenmemiş döşemeler
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const d = dosemeler.get(`${L}/${i}-${j}`);
        if (!d) (yok ??= []).push([i, j]);
        else if (!d.hazir && !d.bozuk) eksik++;
      }
    // Yeni döşemeler kare başına sınırlı sayıda istenir, görünümün ortasına yakın olanlar önce: düzey değişince 12-20
    // döşemenin hepsi tek karede istenirse (her biri yavaş telefonda ~2 ms, üstüne yerleşim ve işleme) kare 50 ms'yi
    // aşabiliyor (ölçümde 84 ms). Kalanlar sonraki karelerde istenir.
    if (yok) {
      const [ci, cj] = [(i0 + i1) / 2, (j0 + j1) / 2];
      if (yok.length > EN_COK_YENI_DOSEME) yok.sort((a, b) => (a[0] - ci) ** 2 + (a[1] - cj) ** 2 - (b[0] - ci) ** 2 - (b[1] - cj) ** 2);
      for (const [i, j] of yok.slice(0, EN_COK_YENI_DOSEME)) {
        const anahtar = `${L}/${i}-${j}`;
        const img = hEl("img", { alt: "", decoding: "async", draggable: false });
        // Kendi pikselinde: döşemeler aygıt pikseli sınırında yan yana gelir (arada kıl payı aralık kalmaz).
        const P = DB / gdpr;
        img.style.cssText = `left:${i * P}px;top:${j * P}px;width:${P}px;height:${P}px`;
        const d = { img, duzey: L, i, j, hazir: false };
        img.addEventListener("load", () => {
          d.hazir = true;
          dosemeleriTemizle();
        });
        img.addEventListener("error", () => (d.bozuk = true));
        img.src = adres(`${T.doseme.klasor}/${anahtar}.webp`);
        duzeyKap[L].append(img);
        duzeySayi[L]++;
        dosemeler.set(anahtar, d);
        eksik++;
      }
    }
    const istenmeyen = yok ? Math.max(0, yok.length - EN_COK_YENI_DOSEME) : 0;
    dosemeKirli = istenmeyen > 0;
    dosemeGorunum = { L, i0, i1, j0, j1, B, eksik: eksik + istenmeyen, istenmeyen };
    dosemeleriTemizle();
    donusumleriUygula();
    if (dosemeKirli) iste();
  }
  let dosemeGorunum = null;
  /** Gereksiz döşemeleri kaldırır: etkin düzeyde görünümün uzağındakiler; etkin düzey tamamsa öteki düzeylerin hepsi. */
  function dosemeleriTemizle() {
    const q = dosemeGorunum;
    if (!q) return;
    let eksik = q.istenmeyen; // henüz istenmemiş döşemeler de eksiktir (önizleme ve öbür düzey erken kalkmasın)
    for (const d of dosemeler.values()) if (d.duzey === q.L && !d.hazir && !d.bozuk && d.i >= q.i0 && d.i <= q.i1 && d.j >= q.j0 && d.j <= q.j1) eksik++;
    for (const [anahtar, d] of dosemeler) {
      const uzak = d.duzey === q.L ? d.i < q.i0 - 1 || d.i > q.i1 + 1 || d.j < q.j0 - 1 || d.j > q.j1 + 1 : eksik === 0;
      if (!uzak) continue;
      d.img.remove();
      d.img.removeAttribute("src");
      duzeySayi[d.duzey]--;
      dosemeler.delete(anahtar);
    }
    // Önizleme yalnız etkin düzeyin döşemeleri gelene kadar görünür (sonra altta boşuna birleştirilmesin).
    const acik = eksik > 0;
    if (acik !== onizlemeAcik) {
      onizlemeAcik = acik;
      onizleme.style.visibility = acik ? "" : "hidden";
      if (acik) donusumleriUygula();
    }
    const tamam = eksik ? "0" : "1";
    if (kok.dataset.doseme !== tamam) kok.dataset.doseme = tamam;
  }
  /** Aygıt oranı değişti (pencere başka ekrana taşındı, tarayıcı yakınlığı): döşemeler yeni piksel boyunda dizilir. */
  function dosemeleriSifirla() {
    for (const d of dosemeler.values()) {
      d.img.remove();
      d.img.removeAttribute("src");
    }
    dosemeler.clear();
    duzeySayi.fill(0);
    onizlemeyiDiz();
    onizlemeAcik = true;
    onizleme.style.visibility = "";
  }

  // ---------------------------------------------------------------- işaretler (ekranda sabit boyda)
  // Kayıt: { tur, x, y, kutu [x0, y0, x1, y1] (işaretin kendi pikseli), lod?, enAz?, enCokLod?, darEkran?, bos?, guc? }
  const isaretler = [];
  let orduIsaretleri = [];
  // Ahit işaretleri ("kılıç kınında"): oyuncunun ahitli kardeşiyle en uzun ortak sınırının ortasında, kalan mevsimle.
  let ahitIsaretleri = [];
  const sinirOlcerleri = new Map();
  const sinirOlcer = (i) => {
    if (!sinirOlcerleri.has(i)) sinirOlcerleri.set(i, yolOlcer(H.sinirlar[i].yol));
    return sinirOlcerleri.get(i);
  };
  const isaretGizli = (i, lod, olc) =>
    (i.lod ?? 0) > lod || Boolean(i.enAz && olc < i.enAz) || (i.enCokLod !== undefined && lod > i.enCokLod) || Boolean(i.darEkran && !darEkran()) || Boolean(i.bos);
  /** Şehir işareti: atlas vinyeti ya da Grok şehir çizimi; kutu ve bayrak direğinin yeri SVG haritadakiyle aynı. */
  const sehirKaydi = (x, y, vinyet, boy, { cizim = null, bayrak = false, ayna = false, ek = {} } = {}) => {
    const r = boy * 0.62;
    const k = { tur: "sehir", x, y, vinyet, boy, cizim, bayrak, ayna, kutu: [-r, -r * 0.8, r, r * 0.7], ust: -boy * 0.4, yari: r, ...ek };
    if (cizim) {
      const w = boy * 1.9;
      const h = w * cizim.oran;
      Object.assign(k, { w, h, kutu: [Math.min(-w * 0.48, -9.5), -h * 0.8, Math.max(w * 0.48, 9.5), Math.max(h * 0.22, 9.5)], ust: -h * 0.62, yari: w * 0.42 });
    }
    if (bayrak) k.kutu = [k.kutu[0], Math.min(k.kutu[1], k.ust - 11), Math.max(k.kutu[2], 8), k.kutu[3]];
    isaretler.push(k);
    return k;
  };

  // ---------------------------------------------------------------- kara süsleri
  // Kervan, ordugâh, han ve köy çizimleri (harita birimi; yerleri üreticide, sınır ve nehirden uzak). Döşemeye pişmez:
  // yazılar ve işaretler ekranda sabit boydadır, uzak görünümde süsün üstüne gelir. Süs, yazılar yerleştikten sonra
  // hiçbirine (il ve güç adı, şehir, sancak, ordu, kuşatma, haritanın üstündeki kutular) değmiyorsa ve ekranda en az
  // SUS_EN_AZ_PX genişse çizilir; yoksa o görünümde gizlidir (yakınlaşınca görünür).
  const karaSusleri = (A.damgalar?.kara ?? [])
    .map((d) => ({ ...d, dosya: RS.damga?.[d.r]?.dosya ?? null, gorunur: false }))
    .filter((d) => d.dosya);
  let susHazir = false;

  // ---------------------------------------------------------------- etiketler
  // Kayıt: { tur, metin, x, y, boy (px), aralik (em), oncelik, lod, nokta?, sabit?, aci?, hiza?, renk, hale, haleKalin,
  //          taban ("orta" | "alfabe"), egri?, ek?, guc?, belirsiz? } + yerleşim sonucu { gorunur, dx, dy, kutu }
  const etiketler = [];
  const yaziEkle = (tur, x, y, metin, o = {}) => {
    const e = { tur, x, y, metin, boy: BOY.kucuk, aralik: 0, oncelik: 5, lod: 0, renk: css(J["harita-yazi"]), hale: HALE, haleKalin: 3, taban: "orta", hiza: "orta", ...o };
    etiketler.push(e);
    return e;
  };
  H.denizler.forEach((d) =>
    yaziEkle("deniz", d.etiket[0], d.etiket[1], adCevir(d.ad), { boy: BOY.deniz, aralik: 0.32, oncelik: 1, lod: d.ad === "Marmara" ? 1 : 0, sabit: true, egri: yolOlcer(d.yol), taban: "alfabe", renk: css(J["renk-turkuaz-metin"]), hale: DENIZ_HALE, haleKalin: 2.5 }),
  );
  H.bogazEtiketleri.forEach((b) => yaziEkle("bogaz", 0, 0, adCevir(b.ad), { aralik: 0.12, oncelik: 7, lod: 2, sabit: true, egri: yolOlcer(b.yol), taban: "alfabe", renk: css(J["renk-turkuaz-metin"]), hale: DENIZ_HALE, haleKalin: 2.5 }));
  // Bölge (ülke) adları: büyük harf, aralıklı, üreticideki hafif yay boyunca; güç adı kendi renginin koyu tonunda.
  for (const [id, u] of Object.entries(H.ulkeler)) {
    const saray = u.tur === "saray";
    (u.etiketler ?? [{ ad: u.gorunenAd ?? u.ad, nokta: u.etiket }]).forEach((e, i) => {
      const yay = A.bolgeYazilari?.[id]?.[i];
      yaziEkle("ulke", e.nokta[0], e.nokta[1], buyuk(adCevir(e.ad)), { boy: BOY.ulke, aralik: ARALIK_ULKE, oncelik: saray ? 3 : 4, egri: yay ? yolOlcer(yay) : null, belirsiz: Boolean(e.belirsiz), renk: css(koyult(renk(id), 50)), guc: id, ulke: id });
    });
  }
  for (const a of H.adalar) if (a.etiket) yaziEkle("ada", a.etiket[0], a.etiket[1] + 12, adCevir(a.ad), { oncelik: 6, lod: 1, nokta: a.etiket, belirsiz: Boolean(a.belirsiz) });

  // İstanbul: Bizans'ın şehri. Simgeye basmak Bizans'ı seçer.
  const ist = H.ulkeler.bizans?.sehir;
  let istanbulKaydi = null;
  if (ist) {
    istanbulKaydi = sehirKaydi(ist.nokta[0], ist.nokta[1], "istanbul", 44, { bayrak: true, ek: { istanbul: true, bayrakRenk: renk("bizans"), guc: "bizans" } });
    yaziEkle("istanbul", ist.etiket[0], ist.etiket[1] - 4, adCevir(ist.ad), { boy: BOY.il, aralik: 0.03, oncelik: 2.5, nokta: ist.nokta });
  }

  // İller: şehir işareti (payitaht ayrı vinyet; üç büyük şehirde Grok çizimi), il adı ve altında sahibin adı.
  const sehirIsareti = {};
  const ilYazisi = {};
  for (const id of veri.bolgeSirasi) {
    const il = H.iller[id];
    const tanim = veri.bolge[id];
    const merkez = il.merkez ?? il.sehir;
    const cizim = RS.sehir?.[A.sehirResimleri?.[id]] ?? null;
    // Kasaba (kökten kesilen küçük il) uzak görünümde yalnız rengi ve sınırıyla görünür: işareti ve adı orta
    // yakınlıkta (LOD 1) belirir, işareti merkezinkinden küçüktür. 43 ilin hepsi birden çizilince harita okunmuyordu.
    const kasaba = Boolean(tanim.kok && tanim.kok !== id);
    sehirIsareti[id] = sehirKaydi(merkez.nokta[0], merkez.nokta[1], tanim.payitaht ? "payitaht" : "sehir", cizim ? (cizim.boy ?? 26) : tanim.payitaht ? 28 : kasaba ? KASABA_BOY : 22, { cizim, bayrak: true, ek: { il: id, lod: kasaba ? 1 : 0 } });
    ilYazisi[id] = yaziEkle("il", il.etiket[0], il.etiket[1], tanim.kisa, { boy: BOY.il, aralik: 0.02, oncelik: kasaba ? 2.3 : 2, lod: kasaba ? 1 : 0, belirsiz: Boolean(il.belirsiz), il: id, kasaba, ek: { metin: "", renk: css(J["harita-yazi-ikincil"]) } });
    if (merkez.ad && merkez.ad !== (ilAsil?.[id] ?? tanim.kisa)) yaziEkle("sehir", merkez.nokta[0], merkez.nokta[1] + 16, adCevir(merkez.ad), { oncelik: 5, lod: 1, nokta: merkez.nokta });
  }

  // Başkentler: güç renginde sancak (şehrin sağında) ve hükümdar madalyonu (solunda; uzakta gizli).
  const baskentKaydi = {};
  const baskentKonumla = (k, yari) => {
    k.sancak.yari = yari;
    k.sancak.kutu = [yari + 1, -29.5, yari + 18, 0.5];
    if (k.madalyon) {
      k.madalyon.yari = yari;
      k.madalyon.kutu = [-yari - 26, -29, -yari - 1, -4];
    }
  };
  const baskentKur = (id, x, y, yari) => {
    const sancak = { tur: "sancak", guc: id, x, y, kutu: null, lod: 0, yari };
    isaretler.push(sancak);
    let madalyon = null;
    if (G.GUC[id]?.madalyon) {
      madalyon = { tur: "madalyon", guc: id, x, y, kutu: null, lod: 1, yari, dosya: G.GUC[id].madalyon };
      isaretler.push(madalyon);
    }
    baskentKaydi[id] = { sancak, madalyon };
    baskentKonumla(baskentKaydi[id], yari);
    return baskentKaydi[id];
  };
  for (const [id, guc] of Object.entries(G.GUC)) {
    const b = guc.baskent;
    if (!b) continue;
    const [x, y] = b.nokta;
    let yari = 4;
    if (id === "bizans") yari = 27;
    else if (b.yeni) {
      const cizim = b.resim ? RS.sehir?.[b.resim] : null;
      const k = sehirKaydi(x, y, "sehir", cizim ? 24 : 17, { cizim, ayna: Boolean(cizim), ek: { enAz: 0.4, baskent: id } });
      yari = k.yari;
      yaziEkle("baskent", x, y + 14, adCevir(b.ad), { oncelik: 5.8, lod: 1, nokta: [x, y] });
    }
    // Komşu güçlerin sancağı telefonda bütün harita sığdırılınca (çok küçük ölçek) gizlenir: yer adlarına yer kalsın.
    baskentKur(id, x, y, yari).sancak.enAz = 0.4;
  }
  // Şehzade başkentleri: oyun sırasında yeri değişir; başta gizli.
  for (const p of veri.sehzadeSirasi) {
    const k = baskentKur(p, 0, 0, 14);
    k.sancak.lod = 99;
    if (k.madalyon) k.madalyon.lod = 99;
  }

  // Liman adları (portolan usulü): kıyıya dik, iç kesime doğru; önemli limanlar zinober. Yeri sabit; çakışan gizlenir.
  for (const l of A.limanlar ?? [])
    yaziEkle("liman", l.nokta[0], l.nokta[1], adCevir(l.ad), { oncelik: l.onem ? 5.6 : 6.8, lod: l.onem ? 1 : 2, aci: l.aci, hiza: l.son ? "son" : "bas", sabit: true, renk: css(l.onem ? ZINOBER : KOYU) });
  // Yer adları (tarih denetimi): küçük nokta ve ad; uzakta gizli.
  for (const y of H.yerler ?? []) {
    isaretler.push({ tur: "yer", ad: y.ad, x: y.nokta[0], y: y.nokta[1], kutu: [-4, -4, 4, 4], lod: y.lod ?? 1 });
    yaziEkle("yer", y.nokta[0], y.nokta[1] + 11, adCevir(y.ad), { oncelik: 6.5, lod: y.lod ?? 1, nokta: y.nokta });
  }
  for (const y of H.tarihiYollar ?? []) {
    const [a, b] = [y.cizgi[0], y.cizgi[y.cizgi.length - 1]];
    const orta = y.cizgi.length > 2 ? y.cizgi[1] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    // Yalın yıl ("1402") haritada sahipsiz bir sayı gibi okunuyordu: yanına geçişi yapanın adı yazılır ("1402 · Süleyman").
    const kim = String(y.ad ?? "").split(":")[1]?.split(",")[0]?.trim();
    yaziEkle("yol", orta[0], orta[1] - 9, kim ? `${y.yil} · ${kim}` : y.yil, { oncelik: 6, lod: 1 }); // uzak görünümde gizli: açılışta geleceği söylemesin
  }

  // Dar ekranda payitaht şeridi: telefonda uzak görünümde (LOD 0) payitaht il adının yerine sahibi gücün kısa adı,
  // şehir işaretinin altında küçük bir şeritte. Yakınlaşınca şerit söner, il adı döner. Şerit işarettir.
  const SERIT_YUKSEKLIK = 12;
  const payitahtSeritleri = veri.bolgeSirasi
    .filter((id) => veri.bolge[id]?.payitaht)
    .map((id) => {
      const [x, y] = merkezNoktasi(id);
      const ustKenar = sehirIsareti[id].kutu[3] + 2;
      const kayit = { tur: "serit", il: id, x, y, ust: ustKenar, kutu: [-20, ustKenar, 20, ustKenar + SERIT_YUKSEKLIK], lod: 0, enCokLod: 0, darEkran: true, bos: true, metin: "", renk: null };
      isaretler.push(kayit);
      return kayit;
    });

  // ---------------------------------------------------------------- durum → çizim modeli
  let SM = null; // siyasi katmanın modeli
  let UM = null; // üst katmanın modeli
  let sonImza = { siyasi: "", ust: "" };
  let sonDurum = null;
  let sonSecenek = { mod: "siyasi", seciliIl: null, hedefler: {}, tehdit: {} };
  let vurgu = null;
  let fareCapasi = null; // farenin üstünde durduğu çapa (üst katman çerçevesini çizer)
  let gucBolgeleri = [];
  let sahipEki = [];
  const kusatmaSuresi = typeof savas.kusatmaSuresi === "function" ? savas.kusatmaSuresi : (kale) => Math.max(1, kale - 1);
  const sahibi = (durum, id) => {
    if (H.iller[id]) {
      const b = durum.bolgeler[id];
      if (b.asi) return `asi:${id}`;
      return b.sahip ?? `bos:${id}`;
    }
    return id; // ülke kendi kendinin sahibi
  };
  const iddiali = (durum, id) => Boolean(H.iller[id] && (durum.bolgeler[id].asi || !durum.bolgeler[id].sahip || G.iddiaEdenler(durum, id).length));
  const hanedan = (durum, id) => Boolean(H.iller[id] && veri.sehzade[durum.bolgeler[id].sahip]);
  const bantRengi = (durum, id, oran) => {
    if (!H.iller[id]) return yika(renk(id), oran);
    const b = durum.bolgeler[id];
    if (b.asi || !b.sahip) return null;
    return yika(renk(b.sahip), oran);
  };

  function guncelle(durum, { mod = "siyasi", seciliIl = null, hedefler = {}, tehdit = {} } = {}) {
    sonDurum = durum;
    sonSecenek = { mod, seciliIl, hedefler, tehdit };
    kok.dataset.mod = mod;
    G.ilDurumuYenile(durum);
    const siyasiKip = mod === "siyasi";
    // Gelir kipinde sahibin rengi ton olarak kalır (sınır bandı ve desen): "en zengin il kimin" sorusu tek bakışta
    // yanıtlanır. Öteki ısı kiplerinde (sadakat, kale, arazi) rampa tek başına okunur.
    const sahipTonu = siyasiKip || mod === "gelir";
    // Güç adı alan topraklar (aynı şehzadenin en az üç bitişik ili): bu illerde sahibin adı il adının altına ayrıca
    // yazılmaz; güç adı sığmazsa yine il adlarının altına döner (yerleşim sonu).
    gucBolgeleri = siyasiKip ? G.bolgeAdlari(durum).filter((b) => b.iller.length >= 3) : [];
    const adliIl = new Set(gucBolgeleri.flatMap((b) => b.iller));
    sahipEki = [];
    const orduIli = durum.sehzadeler[durum.oyuncu]?.konum ?? null;
    const intikalGoster = Boolean(seciliIl && seciliIl === orduIli);
    const sm = { mod, il: {}, sinir: [] };
    const um = { mod, seciliIl, il: {}, altin: [], konuk: [], baskent: {}, serit: {}, ordu: [], kusatma: [], yuruyus: [], ahit: [], guc: gucBolgeleri.map((b) => [b.p, b.iller.join(",")]) };
    for (const id of veri.bolgeSirasi) {
      const b = durum.bolgeler[id];
      const kontrol = G.kontrolEden(durum, id);
      const tekElde = b.sahip && (!kontrol || kontrol === b.sahip);
      let boya = null;
      if (mod === "sadakat") {
        const bey = veri.beyBolgesi[id];
        boya = { r: css(!bey || !durum.aktorler[bey]?.hayatta ? J["rampa-sadakat-50"] : rampa(durum.aktorler[bey].sadakat[durum.oyuncu], RAMPA_SADAKAT)) };
      } else if (mod === "gelir") boya = { r: css(rampa(ilGeliri(durum, veri, id), RAMPA_GELIR)) };
      else if (mod === "kale") boya = { r: css(rampa(b.kale, RAMPA_KALE)) };
      else if (mod === "arazi") boya = { r: css(J[{ ova: "arazi-ova", kiyi: "arazi-kiyi", dag: "arazi-dag" }[veri.bolge[id].arazi] ?? "arazi-ova"]) };
      // Sahip ile fiilî kontrol ayrıysa iki renkli şerit (geniş şerit sahibin, dar şerit kontrol edenin).
      else if (b.sahip && kontrol && kontrol !== b.sahip) boya = { serit: [css(yika(renk(b.sahip), YIKAMA.il)), css(yika(kontrol === "asi" ? J["renk-sangar"] : renk(kontrol), YIKAMA.il + 10))] };
      else if (b.asi) boya = { asi: 1 };
      else if (b.sahip) boya = { r: css(yika(renk(b.sahip), YIKAMA.il)) };
      sm.il[id] = { boya, desen: sahipTonu && tekElde && !b.asi && G.GUC[b.sahip]?.desen ? b.sahip : null, guc: b.sahip ?? "" };

      let ek = "";
      if (mod === "gelir") ek = [t("harita.ek.gelir", { n: sayi(ilGeliri(durum, veri, id)) }), b.yikim ? t("harita.ek.yikim", { n: sayi(b.yikim) }) : null].filter(Boolean).join(" · ");
      else if (mod === "kale") ek = [t("harita.ek.sur", { n: b.kale }), b.huzursuzluk >= 3 ? t("harita.ek.huzursuz", { n: sayi(b.huzursuzluk) }) : null].filter(Boolean).join(" · ");
      else if (mod === "sadakat") {
        const bey = veri.beyBolgesi[id];
        ek = bey && durum.aktorler[bey]?.hayatta ? `${veri.aktor[bey].ad.split(" ")[0]} ${Math.round(durum.aktorler[bey].sadakat[durum.oyuncu])}` : "";
      } else if (mod === "arazi") ek = ["ova", "kiyi", "dag"].includes(veri.bolge[id].arazi) ? t(`harita.arazi.${veri.bolge[id].arazi}`) : "";
      else if (b.asi) ek = b.asi.ad;
      else if (b.sahip && kontrol && kontrol !== b.sahip) ek = t("harita.ek.elinde", { sahip: G.kisaAd(b.sahip), kontrol: G.kisaAd(kontrol) });
      else if (b.sahip && ilYazisi[id].kasaba) ek = ""; // kasabada sahibin adı yazılmaz: rengi, flaması ve Güçler listesi söyler
      else if (b.sahip && !adliIl.has(id)) ek = G.kisaAd(b.sahip);
      else if (b.sahip) sahipEki.push([id, G.kisaAd(b.sahip)]);
      // Siyasi kipte sahibin adı onun renginin koyu tonunda (küçük yazıda AA için %45).
      const ekRenk = css(siyasiKip && b.sahip && !b.asi ? koyult(renk(b.sahip), 45) : J["harita-yazi-ikincil"]);
      ilYazisi[id].ek = { metin: ek, renk: ekRenk };
      ilYazisi[id].guc = b.sahip ?? "";
      const s = sehirIsareti[id];
      s.bayrakRenk = b.sahip ? renk(b.sahip) : null;
      s.guc = b.sahip ?? "";
      s.kale = Math.max(1, Math.min(4, Math.round(b.kale) || 1));
      // İntikal çerçevesi (ordunun yürüyebileceği kendi illerin) yalnız ordunun durduğu il seçiliyken çizilir: yirmi
      // dört illi şehzadede bütün ülke kesikli mavi ağla kaplanıyordu. Sefer hedefi (saldırılabilecek il) hep görünür.
      const hedef = hedefler[id] === "intikal" && !intikalGoster ? null : (hedefler[id] ?? null);
      um.il[id] = [ek, ekRenk, b.sahip ?? "", s.kale, Boolean(durum.kusatmalar[id]), hedef, Boolean(tehdit?.[id])];
    }
    // Sınır türü: iki yanın sahibi aynıysa iç sınır; biri isyanda ya da sahipsizse iddia (kesikli); değilse devlet sınırı.
    sinirGeo.forEach((b, i) => {
      const [sa, sb] = [sahibi(durum, b.a), sahibi(durum, b.b)];
      const bos = (id) => Boolean(H.iller[id] && !durum.bolgeler[id].sahip && !durum.bolgeler[id].asi);
      const tur = bos(b.a) && bos(b.b) ? "ic" : iddiali(durum, b.a) || iddiali(durum, b.b) ? "iddia" : sa === sb ? "ic" : "devlet";
      const bant = [b.a, b.b].map((id) => {
        const dar = sahipTonu && tur !== "ic" ? bantRengi(durum, id, BANT_ORAN[0]) : null;
        return dar ? [css(dar), css(bantRengi(durum, id, BANT_ORAN[1])), H.iller[id] ? (durum.bolgeler[id].sahip ?? "") : id] : null;
      });
      sm.sinir.push({ tur, benim: tur === "devlet" && (sa === durum.oyuncu || sb === durum.oyuncu), bant });
      // Altın hanedan çizgisi: hanedan toprağı ile yabancı toprak arasında, hanedan yanında (yalnız siyasi kip).
      [b.a, b.b].forEach((id, k) => {
        if (siyasiKip && tur !== "ic" && b.bant[k]?.[1] && hanedan(durum, id) && !hanedan(durum, k ? b.a : b.b)) um.altin.push(i * 2 + k);
      });
    });

    // Şehzade başkentleri: sancak ve madalyon şehzadenin başkentine taşınır; ölmüş ya da ilsiz şehzadede gizli.
    const gelir = (id) => ilGeliri(durum, veri, id);
    for (const p of veri.sehzadeSirasi) {
      const k = baskentKaydi[p];
      const il = durum.sehzadeler[p]?.hayatta ? G.sehzadeBaskenti(durum, p, gelir) : null;
      const yer = il && H.iller[il] ? merkezNoktasi(il) : null;
      if (yer) baskentKonumla(k, sehirIsareti[il]?.yari ?? 14);
      for (const [kayit, lod] of [
        [k.sancak, 0],
        [k.madalyon, 1],
      ]) {
        if (!kayit) continue;
        kayit.lod = yer ? lod : 99;
        if (yer) [kayit.x, kayit.y] = yer;
        kayit.il = yer ? il : null;
      }
      um.baskent[p] = yer ? il : null;
    }
    // Payitaht şeridi: yazısı payitahtın sahibidir (isyanda ya da sahipsizse şerit yok); kenarı sahibin rengi.
    for (const p of payitahtSeritleri) {
      const b = durum.bolgeler[p.il];
      const sahip = b && !b.asi ? b.sahip : null;
      p.bos = !sahip;
      p.metin = sahip ? buyuk(G.kisaAd(sahip)) : "";
      p.renk = sahip ? renk(sahip) : null;
      const w = Math.ceil(yaziGenisligi(p.metin, 8.5, 0.08, "govde600")) + 8;
      p.kutu = [-w / 2, p.ust, w / 2, p.ust + SERIT_YUKSEKLIK];
      um.serit[p.il] = p.metin;
    }

    // Ordular, kuşatmalar, yürüyüşler, sürgünler.
    orduIsaretleri = [];
    const ARALIK = 30;
    const orduDizisi = (liste, x, y, kur) =>
      liste.forEach((p, i) => {
        const dx = (i - (liste.length - 1) / 2) * ARALIK;
        orduIsaretleri.push({ tur: "ordu", x, y, dx, kutu: [dx - 13, -35, dx + 13, 2], ...kur(p) });
      });
    for (const [il, k] of Object.entries(durum.kusatmalar)) {
      const [x, y] = merkezNoktasi(il);
      const oran = Math.min(1, k.ilerleme / kusatmaSuresi(durum.bolgeler[il].kale));
      orduIsaretleri.push({ tur: "kusatma", il, kim: k.kim, x, y, oran, kutu: [-15, -15, 15, 15] });
      um.kusatma.push([il, k.kim, Math.round(oran * 100)]);
    }
    // Muhafız kolları: ilin merkezinin sağ altında, sahibinin renginde küçük sayı kutusu.
    um.kol = [];
    for (const p of veri.sehzadeSirasi) {
      for (const [il, n] of Object.entries(durum.sehzadeler[p]?.kollar ?? {})) {
        if (!(n > 0) || !veri.bolge[il]) continue;
        const [x, y] = merkezNoktasi(il);
        orduIsaretleri.push({ tur: "kol", il, p, x, y, asker: n, kutu: [10, 2, 32, 16] });
        um.kol.push([il, p, n]);
      }
    }
    const ildeki = {};
    for (const p of veri.sehzadeSirasi) {
      const x = durum.sehzadeler[p];
      if (x.hayatta && x.durum === "hukumdar" && x.konum) (ildeki[x.konum] ??= []).push(p);
    }
    // Yürüyen ordu (çıkış ve varış ili haritada) kendi ilinde çizilmez: canlı katman onu yolda, günün payıyla kaydırır.
    const yolda = (p) => {
      const y = durum.sehzadeler[p]?.yuruyus;
      return Boolean(y?.nereden && H.iller[y.nereden] && H.iller[y.hedef]);
    };
    for (const [il, liste] of Object.entries(ildeki)) {
      if (!H.iller[il]) continue;
      const [x, y] = merkezNoktasi(il);
      orduDizisi(liste, x, y, (p) => ({ p, il, asker: Math.round(durum.sehzadeler[p].asker), oyuncu: p === durum.oyuncu, yolda: yolda(p) }));
    }
    const saraydaki = {};
    for (const p of veri.sehzadeSirasi) {
      const x = durum.sehzadeler[p];
      if (x.hayatta && x.durum === "surgun" && x.saray) (saraydaki[x.saray] ??= []).push(p);
    }
    for (const [saray, liste] of Object.entries(saraydaki)) {
      const u = H.ulkeler[saray];
      if (!u) continue;
      orduDizisi(liste, u.etiket[0], u.etiket[1] + 30, (p) => ({ p, saray, surgun: true, asker: null }));
      um.konuk.push(saray);
    }
    um.ordu = orduIsaretleri.filter((o) => o.tur === "ordu").map((o) => [o.p, o.il ?? o.saray, o.asker, o.dx, o.yolda ? 1 : 0]);
    for (const p of veri.sehzadeSirasi) {
      const y = durum.sehzadeler[p].yuruyus;
      if (!y || !y.nereden || !H.iller[y.nereden] || !H.iller[y.hedef]) continue;
      if (p !== durum.oyuncu && durum.bolgeler[y.hedef].sahip !== durum.oyuncu) continue;
      um.yuruyus.push({ p, nereden: y.nereden, hedef: y.hedef, sefer: y.tip === "sefer", benim: p === durum.oyuncu });
    }

    // Ahit haritada: ahitli kardeşle ortak sınır varsa en uzun parçasının ortasına "kılıç kınında" işareti.
    ahitIsaretleri = [];
    for (const a of durum.ahitler ?? []) {
      const q = a.a === durum.oyuncu ? a.b : a.b === durum.oyuncu ? a.a : null;
      if (!q || !durum.sehzadeler[q]?.hayatta) continue;
      let en = null;
      sinirGeo.forEach((b, i) => {
        const [sa, sb] = [sahibi(durum, b.a), sahibi(durum, b.b)];
        if (!((sa === durum.oyuncu && sb === q) || (sa === q && sb === durum.oyuncu))) return;
        const o = sinirOlcer(i);
        if (!en || o.uzunluk > en.o.uzunluk) en = { i, o };
      });
      if (!en) continue;
      const [x, y] = en.o.konum(en.o.uzunluk / 2);
      const kalan = Math.max(0, (a.bitis ?? durum.tur) - durum.tur);
      ahitIsaretleri.push({ tur: "ahit", q, x, y, kalan, ittifak: a.tur === "ittifak", sinir: en.i, kutu: [-12, -12, 12, 21] });
      um.ahit.push([q, en.i, kalan, a.tur]);
    }

    SM = sm;
    UM = um;
    canliGuncelle(durum);
    const imza = { siyasi: JSON.stringify(sm), ust: JSON.stringify(um) };
    if (imza.siyasi !== sonImza.siyasi) siyasiKirlet();
    if (imza.ust !== sonImza.ust) ustKirlet();
    sonImza = imza;
    listeyiGuncelle(durum);
    ilKartiniGuncelle(durum, seciliIl);
    gucler.hidden = !siyasiKip;
    kipNotu.hidden = siyasiKip;
    kipNotu.textContent = HARITA_MODLARI.find((m) => m.id === mod)?.aciklama ?? "";
    for (const [id, el] of Object.entries(ilCapasi)) el.setAttribute("aria-current", String(id === seciliIl));
  }

  // ---------------------------------------------------------------- sayfa üstü kutular: not, güçler, il kartı
  const not = notKur(H);
  // Güç örneği (yıkama + desen + sancak işareti) küçük bir tuvalde çizilip tek <span>'in zemini olur (SVG yok).
  const ornekOnbellek = new Map();
  const ornekResmi = (id) => {
    if (!ornekOnbellek.has(id)) {
      const t = document.createElement("canvas");
      [t.width, t.height] = [60, 36];
      const c = t.getContext("2d");
      c.scale(2, 2);
      const r = renk(id);
      const kutuCiz = () => {
        c.beginPath();
        yuvarlakKutu(c, 0.5, 0.5, 29, 17, 2);
      };
      kutuCiz();
      c.fillStyle = css(yika(r, YIKAMA.il + 8));
      c.fill();
      const tur = G.GUC[id]?.desen;
      if (tur && DESEN[tur]) {
        c.save();
        kutuCiz();
        c.clip();
        c.fillStyle = desenAl(tur, koyult(r, 72), 2);
        c.globalAlpha = 0.5;
        c.fillRect(0, 0, 30, 18);
        c.restore();
      }
      kutuCiz();
      c.strokeStyle = css(koyult(r, 60));
      c.lineWidth = 1;
      c.stroke();
      const sn = sancakYolu[G.GUC[id]?.sancak];
      if (sn) {
        c.translate(17, 2);
        c.scale(12 / sn.kutu[2], 12 / sn.kutu[3]);
        c.fillStyle = css(koyult(r, 35));
        c.fill(sn.yol, sn.cift ? "evenodd" : "nonzero");
      }
      ornekOnbellek.set(id, `url(${t.toDataURL("image/png")})`);
    }
    return ornekOnbellek.get(id);
  };
  const gucOrnegi = (id) => {
    const o = hEl("span", { className: "ht-guc-ornek", ariaHidden: "true" });
    o.style.backgroundImage = ornekResmi(id);
    return o;
  };

  // Güçler listesi: renk örneği, ad, il sayısı. Dokununca güç vurgulanır. Satırlar liste ilk açılınca kurulur.
  const gucListe = hEl("ul", { className: "h3-guc-liste" });
  const bolme = kap.getBoundingClientRect();
  const guclerAcik = (bolme.width || innerWidth) >= GUCLER_ACIK_EN_AZ.en && (bolme.height || innerHeight) >= GUCLER_ACIK_EN_AZ.boy;
  const gucler = hEl("details", { className: "h3-gucler", open: guclerAcik }, hEl("summary", { textContent: t("harita.gucler") }), gucListe);
  const ilKarti = hEl("div", { className: "h3-il-kart", hidden: true, role: "status" });
  // Isı kiplerinde Güçler listesinin yerinde kipin açıklaması durur.
  const kipNotu = hEl("p", { className: "h3-kip-notu", hidden: true });
  // İşaretler: haritadaki rozet, çerçeve ve çizgilerin anahtarı ve fare/dokunma kullanımı. Kapalı başlar; açılınca
  // Güçler listesi kapanır (ikisi aynı köşeyi paylaşır, dar ekranda ikisi birden sığmaz).
  const isaretListe = hEl("ul", { className: "h3-guc-liste h3-isaret-liste" });
  const isaretKutusu = hEl("details", { className: "h3-gucler h3-isaretler" }, hEl("summary", { textContent: t("harita.isaret.baslik") }), isaretListe);
  isaretKutusu.dataset.is = "harita-isaretler";
  isaretKutusu.addEventListener("toggle", () => {
    if (isaretKutusu.open && !isaretListe.firstChild) {
      const satir = (sinif, anahtar) => hEl("li", { className: "h3-isaret-satir" }, hEl("span", { className: `ht-isaret ${sinif}`, ariaHidden: "true", textContent: "" }), hEl("span", { textContent: t(`harita.isaret.${anahtar}`) }));
      isaretListe.append(
        satir("ht-isaret-ordu", "ordu"),
        satir("ht-isaret-kol", "kol"),
        satir("ht-isaret-kusatma", "kusatma"),
        satir("ht-lejant-ahit", "ahit"),
        satir("ht-isaret-secili", "secili"),
        satir("ht-isaret-ustunde", "ustunde"),
        satir("ht-isaret-sefer", "sefer"),
        satir("ht-isaret-intikal", "intikal"),
        satir("ht-isaret-tehdit", "tehdit"),
        hEl("li", { className: "h3-isaret-kullanim", textContent: t("harita.isaret.kullanim") }),
      );
    }
    if (isaretKutusu.open && gucler.open) gucler.open = false;
  });
  gucler.addEventListener("toggle", () => {
    if (gucler.open && isaretKutusu.open) isaretKutusu.open = false;
  });
  const solAlt = hEl("div", { className: "h3-sol-alt" }, ilKarti, gucler, isaretKutusu, kipNotu);
  const listeDugmeleri = {};
  const sayiYazilari = {};
  // Sahipsiz iller boyasız parşömendir (bej): Güçler listesinde örneğiyle birlikte durur, sayısı sıfırsa gizlenir.
  const sahipsizSayi = hEl("span", { className: "h3-guc-sayi" });
  const sahipsizSatir = hEl(
    "li",
    { className: "h3-guc-sahipsiz", hidden: true },
    hEl("span", { className: "ht-lejant-ornek ht-lejant-bos", ariaHidden: "true", textContent: "" }),
    hEl("span", { className: "h3-guc-ad", textContent: t("harita.kart.sahipsiz") }),
    sahipsizSayi,
  );
  sahipsizSatir.dataset.is = "sahipsiz-lejant";
  let ilSayilari = {};
  const sarayGucleri = Object.entries(H.ulkeler)
    .filter(([, u]) => u.tur === "saray")
    .map(([id]) => id);
  const otekiGucler = Object.keys(G.GUC).filter((id) => !veri.sehzade[id] && !sarayGucleri.includes(id) && G.GUC[id].renk);
  const sayiYaz = (id) => {
    const x = sonDurum?.sehzadeler[id];
    const sayi = x && !x.hayatta ? t("harita.oldu") : ilSayilari[id] ? t("harita.ilSayisi", { n: ilSayilari[id], adet: ilSayilari[id] }) : x ? t("harita.ilsiz") : "";
    // Oyuncuyla ahdi olan kardeş: kalan mevsim yanında yazılır (ahit sürerken o kardeşle savaş ahdi bozmaktır).
    const p = sonDurum?.oyuncu;
    const ahit = x && x.hayatta && p && id !== p ? (sonDurum.ahitler ?? []).find((a) => (a.a === p && a.b === id) || (a.a === id && a.b === p)) : null;
    const kalan = ahit && Number.isInteger(ahit.bitis) ? Math.max(1, ahit.bitis - sonDurum.tur) : null;
    sayiYazilari[id].textContent = ahit ? `${sayi} · ${kalan ? t("harita.ahitKalan", { n: kalan }) : t("harita.ahit")}` : sayi;
    sayiYazilari[id].classList.toggle("h3-guc-ahitli", Boolean(ahit));
    // Ad da her güncellemede yazılır: koltuğu varis devraldıysa satır onun adını taşır.
    const adEl = listeDugmeleri[id]?.querySelector(".h3-guc-ad");
    if (adEl && adEl.textContent !== G.gucAdi(id)) adEl.textContent = G.gucAdi(id);
  };
  const listeSatiri = (id) => {
    const sayiEl = hEl("span", { className: "h3-guc-sayi" });
    sayiYazilari[id] = sayiEl;
    const d = hEl("button", { type: "button", className: "h3-guc-dugme" }, gucOrnegi(id), hEl("span", { className: "h3-guc-ad", textContent: G.gucAdi(id) }), sayiEl);
    d.dataset.guc = id;
    d.setAttribute("aria-pressed", String(id === vurgu));
    d.addEventListener("click", () => vurgula(id));
    listeDugmeleri[id] = d;
    sayiYaz(id);
    return hEl("li", {}, d);
  };
  let listeKuruldu = false;
  const listeyiKur = () => {
    if (listeKuruldu || !gucler.open) return;
    listeKuruldu = true;
    const otekiListe = hEl("ul", { className: "h3-guc-liste" });
    const oteki = hEl("details", { className: "h3-guc-oteki" }, hEl("summary", { textContent: t("harita.oteki", { n: otekiGucler.length }) }), otekiListe);
    oteki.addEventListener("toggle", () => oteki.open && !otekiListe.firstChild && otekiListe.append(...otekiGucler.map(listeSatiri)));
    gucListe.append(
      hEl("li", { className: "h3-guc-grup", textContent: t("harita.grup.sehzadeler") }),
      ...veri.sehzadeSirasi.map(listeSatiri),
      sahipsizSatir,
      hEl("li", { className: "h3-guc-grup", textContent: t("harita.grup.beylikler") }),
      ...sarayGucleri.map(listeSatiri),
      hEl("li", {}, oteki),
    );
  };
  gucler.addEventListener("toggle", listeyiKur);
  function listeyiGuncelle(durum) {
    ilSayilari = {};
    let sahipsiz = 0;
    for (const id of veri.bolgeSirasi) {
      const p = durum.bolgeler[id].sahip;
      if (p) ilSayilari[p] = (ilSayilari[p] ?? 0) + 1;
      else if (!durum.bolgeler[id].asi) sahipsiz += 1;
    }
    sahipsizSatir.hidden = !sahipsiz;
    sahipsizSayi.textContent = sahipsiz ? t("harita.ilSayisi", { n: sahipsiz, adet: sahipsiz }) : "";
    listeyiKur();
    for (const id of Object.keys(sayiYazilari)) sayiYaz(id);
  }
  function vurgula(id) {
    vurgu = vurgu === id ? null : id;
    kok.toggleAttribute("data-vurgu", Boolean(vurgu));
    for (const [gid, d] of Object.entries(listeDugmeleri)) d.setAttribute("aria-pressed", String(gid === vurgu));
    siyasiKirlet();
    ustKirlet();
  }

  // İl kartı: seçili ilin adı (payitahtsa işaretli), sahibi, fiilen kontrol edeni, kuşatanı, hak iddia edenler ve
  // sarayı orada olan şehzade (motorun il durumundan; yoksa eski kurallar).
  let kartImzasi = "";
  function ilKartiniGuncelle(durum, id) {
    if (!id || !H.iller[id]) {
      ilKarti.hidden = true;
      kartImzasi = "";
      return;
    }
    const b = durum.bolgeler[id];
    const d = G.ilDurumu(id);
    const k = G.kontrolEden(durum, id);
    const kus = G.kusatan(durum, id);
    const iddia = G.iddiaEdenler(durum, id);
    const saray = G.sarayi(id);
    const adi = (x) => (x === "asi" ? (b.asi?.ad ?? d?.kontrol.kim ?? t("harita.asi")) : x ? G.gucAdi(x) : t("harita.yok"));
    const satirlar = [
      // Şehzadenin adı güçler listesindeki addır (koltuğu varis devraldıysa varisin adı): motorun `hukumdar` alanı
      // babanın adını veriyor, kart "Sahip: Emir Süleyman, Kontrol eden: Orhan Çelebi" diye iki ad yazıyordu.
      [t("harita.kart.sahip"), b.sahip, b.sahip ? (veri.sehzade[b.sahip] ? G.gucAdi(b.sahip) : (d?.hukumdar ?? G.gucAdi(b.sahip))) : t("harita.kart.sahipsiz")],
      [t("harita.kart.kontrol"), k, adi(k)],
      kus ? [t("harita.kart.kusatan"), kus, G.gucAdi(kus)] : null,
      [t("harita.kart.iddia"), null, iddia.length ? iddia.join(", ") : t("harita.yok")],
      saray.length ? [t("harita.kart.saray"), saray.length === 1 ? saray[0] : null, saray.map(G.gucAdi).join(", ")] : null,
    ].filter(Boolean);
    const baslik = d?.payitaht ? t("harita.kart.payitaht", { ad: veri.bolge[id].ad }) : veri.bolge[id].ad;
    const imza = JSON.stringify([baslik, satirlar]);
    ilKarti.hidden = false;
    // Sade kart: ilin tek sahibi var, kuşatma, hak iddiası ve saray yok. Telefonda (v2) sade kart gizlenir: aynı
    // bilgi alttaki il sayfasında yazar, kart küçük haritanın dörtte birini örtüyordu.
    // Sahipsiz il de sadedir (kontrol eden, kuşatma, iddia ve saray yoksa): sayfa "Sahipsiz" diye zaten yazar.
    ilKarti.toggleAttribute("data-sade", Boolean((!k || k === b.sahip) && !kus && !iddia.length && !saray.length));
    if (imza === kartImzasi) return;
    kartImzasi = imza;
    ilKarti.replaceChildren(
      hEl("strong", { className: "h3-il-kart-ad", textContent: baslik }),
      hEl("dl", {}, ...satirlar.map(([et, guc, metin]) => hEl("div", { className: "h3-il-kart-satir" }, hEl("dt", { textContent: et }), hEl("dd", {}, guc && guc !== "asi" ? gucOrnegi(guc) : null, hEl("span", { textContent: metin }))))),
    );
  }

  // ---------------------------------------------------------------- erişilebilirlik çapaları
  // Her il ve saray görünmez bir düğmedir: klavye odağı, ekran okuyucu adı ve ipucunun bağlandığı kutu. Fare ve
  // dokunma düğmelere değil haritanın kendisine gelir (pointer-events: none); seçim yol içi sınamasıyla bulunur.
  const ilCapasi = {};
  const ulkeCapasi = {};
  const capalar = [];
  let odak = null; // klavye odağındaki çapa
  const capaKur = (ad, kutuAl, ipucu, sec, gorunur) => {
    const d = hEl("button", { type: "button", className: "ht-capa ipuclu" });
    d.setAttribute("aria-label", ad);
    d.__ipucu = ipucu;
    d.__kutu = kutuAl;
    d.addEventListener("click", () => {
      capayiYerlestir(d);
      sec();
    });
    d.addEventListener("focus", () => {
      // Odak çerçevesi yalnız klavye odağında çizilir (tarayıcının :focus-visible kuralı; SVG haritadaki gibi).
      let klavye = true;
      try {
        klavye = d.matches(":focus-visible");
      } catch {
        // :focus-visible tanımayan tarayıcı: çerçeve her odakta çizilir.
      }
      odak = klavye ? d : null;
      gorunur?.();
      capalariYerlestir();
      ustKirlet();
    });
    d.addEventListener("blur", () => {
      if (odak === d) odak = null;
      ustKirlet();
    });
    capalar.push(d);
    return d;
  };
  for (const id of veri.bolgeSirasi) {
    const d = capaKur(
      veri.bolge[id].ad,
      () => ilGeo[id].kutu,
      () => olaylar.ilIpucu(id),
      () => olaylar.ilSec(id),
      () => gorunurYap(H.iller[id].etiket),
    );
    d.dataset.il = id;
    d.__geo = ilGeo[id];
    ilCapasi[id] = d;
  }
  for (const [id, u] of Object.entries(H.ulkeler)) {
    if (u.tur !== "saray") continue;
    const d = capaKur(
      adCevir(u.gorunenAd ?? u.ad),
      () => ulkeGeo[id].kutu,
      () => olaylar.ulkeIpucu(id),
      () => olaylar.ulkeSec(id),
      () => gorunurYap(u.etiket),
    );
    d.dataset.ulke = id;
    d.dataset.guc = id;
    d.setAttribute("role", "button");
    d.__geo = ulkeGeo[id];
    ulkeCapasi[id] = d;
  }
  let istanbulCapasi = null;
  if (ist) {
    const kutuAl = () => {
      const k = 1 / Math.max(0.35, Math.min(yerlesim().olc, 3));
      const [a, b, c2, e] = istanbulKaydi.kutu;
      return [ist.nokta[0] + a * k, ist.nokta[1] + b * k, ist.nokta[0] + c2 * k, ist.nokta[1] + e * k];
    };
    istanbulCapasi = capaKur(
      `${adCevir(ist.ad)} (${adCevir("Bizans")})`,
      kutuAl,
      () => olaylar.ulkeIpucu("bizans"),
      () => olaylar.ulkeSec("bizans"),
      () => gorunurYap(ist.nokta),
    );
    istanbulCapasi.dataset.sehir = "istanbul";
  }
  capaKap.append(...capalar);
  function capayiYerlestir(d) {
    const { olc, bx, by } = yerlesim();
    const [a, b, c2, e] = d.__kutu();
    const x0 = Math.max(0, Math.min(W - 2, bx + (a - g.x) * olc));
    const y0 = Math.max(0, Math.min(Y - 2, by + (b - g.y) * olc));
    const x1 = Math.max(x0 + 2, Math.min(W, bx + (c2 - g.x) * olc));
    const y1 = Math.max(y0 + 2, Math.min(Y, by + (e - g.y) * olc));
    d.style.cssText = `left:${r2(x0)}px;top:${r2(y0)}px;width:${r2(x1 - x0)}px;height:${r2(y1 - y0)}px`;
  }
  function capalariYerlestir() {
    if (!W || !Y) return;
    for (const d of capalar) capayiYerlestir(d);
  }
  function gorunurYap([x, y]) {
    if (x < g.x || x > g.x + g.w || y < g.y || y > g.y + g.h) gorunumVer({ ...g, x: x - g.w / 2, y: y - g.h / 2 }, { hareket: false });
  }

  kap.replaceChildren(kok, not, solAlt);

  // ---------------------------------------------------------------- desenler (renk körlüğü için ikinci kanal)
  const desenOnbellek = new Map();
  const desenKur = (anahtar, boy, don, n, ciz) => {
    let d = desenOnbellek.get(anahtar);
    if (!d) {
      if (desenOnbellek.size > 96) desenOnbellek.clear();
      const t = document.createElement("canvas");
      t.width = t.height = n;
      const c = t.getContext("2d");
      c.scale(n / boy, n / boy);
      ciz(c);
      d = sinama.createPattern(t, "repeat");
      d.setTransform(new DOMMatrix().rotateSelf(don).scaleSelf(boy / n));
      desenOnbellek.set(anahtar, d);
    }
    return d;
  };
  const desenBoyu = (boy, s) => Math.max(2, Math.round(boy * s));
  /** Güç deseni: s, harita birimi başına aygıt pikseli. Döşeme tam piksele yuvarlanır (ek yeri görünmez). */
  function desenAl(tur, renkDizi, s) {
    const [boy, don, ciz] = DESEN[tur];
    const n = desenBoyu(boy, s);
    return desenKur(`${tur}|${css(renkDizi)}|${n}`, boy, don, n, (c) => {
      c.strokeStyle = c.fillStyle = css(renkDizi);
      c.lineWidth = 0.75;
      c.lineCap = "round";
      ciz(c);
    });
  }
  /** Sahip ile fiilî kontrol ayrıysa iki renkli çapraz şerit: geniş şerit sahibin, dar şerit kontrol edenin. */
  const seritDeseni = (a, b, s) =>
    desenKur(`serit|${a}|${b}|${desenBoyu(12, s)}`, 12, -35, desenBoyu(12, s), (c) => {
      c.fillStyle = a;
      c.fillRect(0, 0, 12, 12);
      c.fillStyle = b;
      c.fillRect(0, 0, 12, 5);
    });
  /** İsyandaki il: zemin boyasızdır (alttan parşömen görünür), yalnız kızıl tarama vardır. */
  const asiDeseni = (s) =>
    desenKur(`asi|${desenBoyu(7, s)}`, 7, 45, desenBoyu(7, s), (c) => {
      c.fillStyle = css(J["renk-sangar"], 0.5);
      c.fillRect(0, 0, 2.6, 7);
    });

  // ---------------------------------------------------------------- siyasi katmanın çizim adımları
  // Her adım [ağırlık, işlev]: ağırlık adımın tahmini maliyetidir (boyanan alan); çizim kare başına bütçeye göre dilimlenir.
  const kesisim = (a, b) => {
    const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
    const h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
    return w > 0 && h > 0 ? w * h : 0;
  };
  const [bantDar, bantGenis] = A.bantUzaklik;
  const SERIT_AGIRLIGI = 24; // zemin şeridi başına iş birimi
  function siyasiAdimlari(q) {
    const m = SM;
    const liste = [];
    if (!m) return liste;
    const { c, olc } = q;
    const s = olc * q.dpr;
    const birim = (s * s) / 1e4;
    const siyasiKip = m.mod === "siyasi";
    const v = siyasiKip ? vurgu : null;
    const soluk = (guc) => Boolean(v) && guc !== v;
    const ulkeAlfa = (guc) => (!siyasiKip ? 0.4 : soluk(guc) ? 0.2 : 1);
    // Ağırlıklar ölçülmüştür (4 kat yavaş işlemcide birim başına ~0,3 ms): dolgu alanla, çizgi boyla orantılı; her
    // adımın sabit bir bedeli vardır (durum kurma, yol tarama); kesikli sınır çizgisi düz çizgiden pahalıdır.
    const cizgiAgirligi = (kutu, kalinPx) => 0.15 + ((kutu[2] - kutu[0] + kutu[3] - kutu[1]) * s * Math.max(1, kalinPx)) / 1e4;
    const sinirAgirligi = (kutu, kalinPx) => 0.9 + 1.3 * cizgiAgirligi(kutu, kalinPx);
    const dolgu = (geo, stil, alfa, carpan = 1) => {
      const alan = kesisim(geo.kutu, q.kutu);
      if (!alan || !stil) return;
      liste.push([
        0.5 + alan * birim * carpan * 0.45,
        () => {
          c.globalAlpha = alfa;
          c.fillStyle = typeof stil === "function" ? stil() : stil;
          c.fill(geo.yol);
        },
      ]);
    };
    liste.push([
      0.3,
      () => {
        c.setTransform(s, 0, 0, s, -q.x0 * s, -q.y0 * s);
        c.lineJoin = "round";
        c.setLineDash([]);
      },
    ]);
    // Zemin ve kâğıt, yatay şeritler halinde (tek adımda bütün tuvale dokunmak bir kareye sığmaz). Keskin tuval mattır:
    // deniz ve çerçevenin dışı beyaz (çarpımda döşemeyi aynen bırakır), böylece altındaki kaba katmanı örter. Kâğıt:
    // döşemede kara beyazdır (çarpımda boya rengini aynen versin diye); boyanın altına ve boyasız (sahipsiz, isyanda)
    // illere parşömen buradan gelir. Isı kiplerinde solan komşu boyası da parşömene karışır, beyaza değil.
    const [tx0, ty0, tx1, ty1] = [q.x0, q.y0, q.x0 + q.gen / olc, q.y0 + q.yuk / olc];
    const seritSayisi = Math.max(1, Math.ceil(((tx1 - tx0) * (ty1 - ty0) * birim) / SERIT_AGIRLIGI));
    for (let i = 0; i < seritSayisi; i++) {
      const [sy0, sy1] = [ty0 + ((ty1 - ty0) * i) / seritSayisi, ty0 + ((ty1 - ty0) * (i + 1)) / seritSayisi];
      const karada = kesisim([gx, gy, gx + gw, gy + gh], [tx0, sy0, tx1, sy1]);
      liste.push([
        0.3 + (tx1 - tx0) * (sy1 - sy0) * birim * (q.kaba ? 0 : 0.2) + karada * birim * 0.55,
        () => {
          const z = resim(zeminDosya, siyasiKirlet);
          c.globalAlpha = 1;
          c.save();
          c.beginPath();
          c.rect(tx0, sy0, tx1 - tx0, sy1 - sy0);
          c.clip();
          if (!q.kaba) {
            c.fillStyle = "#fff";
            c.fillRect(tx0, sy0, tx1 - tx0, sy1 - sy0);
          }
          if (karada) {
            c.beginPath();
            c.rect(gx, gy, gw, gh);
            c.clip();
            if (z) {
              c.clip(karaYolu);
              c.drawImage(z, T.sayfa[0], T.sayfa[1], T.sayfa[2], T.sayfa[3]);
            } else {
              c.fillStyle = KAGIT;
              c.fill(karaYolu);
            }
          }
          c.restore();
        },
      ]);
    }
    liste.push([
      0.1,
      () => {
        c.beginPath();
        c.rect(gx, gy, gw, gh);
        c.clip();
      },
    ]);
    // Boya: komşu ülkeler, adalar, iller.
    for (const [id, u] of Object.entries(H.ulkeler)) dolgu(ulkeGeo[id], css(yika(renk(id), u.tur === "saray" ? YIKAMA.saray : YIKAMA.cevre)), ulkeAlfa(id));
    for (const a of adaGeo) dolgu(a, a.ada.sahip ? css(yika(renk(a.ada.sahip), YIKAMA.ada)) : css(J["dis-cevre"]), a.ada.sahip ? ulkeAlfa(a.ada.sahip) : siyasiKip ? 1 : 0.4);
    for (const id of veri.bolgeSirasi) {
      const il = m.il[id];
      const b = il.boya;
      if (!b) continue; // sahipsiz il boyasız parşömendir
      dolgu(ilGeo[id], b.r ?? (b.serit ? () => seritDeseni(b.serit[0], b.serit[1], s) : () => asiDeseni(s)), soluk(il.guc) ? 0.2 : 1, b.r ? 1 : 1.5);
    }
    // Sınır boyunca iki adımda koyulaşan bant (siyasi kip; gelir kipinde yalnız illerin bandı, sahibin tonu olarak):
    // geniş şerit altta, dar şerit üstte.
    const gelirKipi = m.mod === "gelir";
    if (siyasiKip || gelirKipi)
      sinirGeo.forEach((b, i) => {
        if (!kesisim([b.kutu[0] - 10, b.kutu[1] - 10, b.kutu[2] + 10, b.kutu[3] + 10], q.kutu)) return;
        m.sinir[i].bant.forEach((renkler, yan) => {
          if (!renkler) return;
          if (gelirKipi && !H.iller[yan ? b.b : b.a]) return;
          for (const genis of [1, 0]) {
            const yolu = b.bant[yan]?.[genis];
            if (!yolu) continue;
            const kalin = 2 * (genis ? bantGenis : bantDar);
            liste.push([
              cizgiAgirligi(b.kutu, kalin * s),
              () => {
                c.globalAlpha = soluk(renkler[2]) ? 0.2 : 1;
                c.lineCap = "butt";
                c.setLineDash([]);
                c.lineWidth = kalin;
                c.strokeStyle = renkler[genis];
                c.stroke(yolu.yol);
              },
            ]);
          }
        });
      });
    // Desen (kalem taraması gibi ince; renk tek başına da yeter, desen ikinci ipucudur).
    const desen = (geo, guc) => {
      const tur = G.GUC[guc]?.desen;
      if (tur && DESEN[tur]) dolgu(geo, () => desenAl(tur, koyult(renk(guc), 72), s), soluk(guc) ? 0.1 : DESEN_ALFA, 1.6);
    };
    if (siyasiKip && !q.kaba) {
      for (const id of Object.keys(H.ulkeler)) desen(ulkeGeo[id], id);
      for (const a of adaGeo) if (a.ada.sahip) desen(a, a.ada.sahip);
      for (const id of veri.bolgeSirasi) if (m.il[id].desen) desen(ilGeo[id], m.il[id].desen);
    } else if (gelirKipi && !q.kaba) for (const id of veri.bolgeSirasi) if (m.il[id].desen) desen(ilGeo[id], m.il[id].desen);
    // Kartuşun yazısı: döşemede kartuşun içi boştur (pişirme betiği yazıyı çıkarır), başlık oyunun diliyle burada
    // yazılır ve haritayla büyür. Kartuş en yakın döşeme düzeyinde yoktur; yazı da o zaman yazılmaz. İç çerçeveye
    // değmesin diye genişliğe sığdırılır.
    const K = A.sus?.kartus;
    if (K && duzeyOf(olc) < 2 && kesisim([K.x, K.y, K.x + K.w, K.y + K.h], q.kutu)) {
      liste.push([
        0.6,
        () => {
          c.globalAlpha = 1;
          const yaz = (metin, enCokBoy, y, aralikEm, genislik) => {
            const boy = Math.min(enCokBoy, (enCokBoy * genislik) / yaziGenisligi(metin, enCokBoy, aralikEm));
            yaziCiz(c, metin, K.x + K.w / 2 - yaziGenisligi(metin, boy, aralikEm) / 2, y, boy, aralikEm * boy, css(H3_MUREKKEP), null, 0);
          };
          yaz(t("harita.kartus.baslik"), 15, K.y + 51, 0, 158);
          yaz(t("harita.kartus.alt"), 8, K.y + 62, 0.08, 150);
        },
      ]);
    }
    // Kaba katmanda sınır çizgisi yoktur (ekran sabiti kalınlık bu çözünürlükte kalın ve bulanık çıkar).
    if (q.kaba) return liste;
    // Sınırlar: devlet sınırı kalın koyu çift çizgi (ortası beyaz: arada boya görünür), iç sınır ince noktalı, iddia
    // kesikli, yaklaşık devlet sınırı kesik-noktalı. Önce bütün alt çizgiler, sonra beyaz orta çizgiler.
    const p = (x) => x / olc;
    const koyu = css(KOYU);
    const benimRenk = css(J["renk-yaldiz-koyu"]);
    const icRenk = css(H3_MUREKKEP);
    const gorunenSinir = sinirGeo.map((b, i) => (kesisim([b.kutu[0] - 4, b.kutu[1] - 4, b.kutu[2] + 4, b.kutu[3] + 4], q.kutu) ? i : -1)).filter((i) => i >= 0);
    for (const i of gorunenSinir) {
      const b = sinirGeo[i];
      const t = m.sinir[i];
      liste.push([
        sinirAgirligi(b.kutu, 3.8 * q.dpr),
        () => {
          c.globalAlpha = 1;
          c.lineCap = "round";
          if (t.tur === "devlet") {
            c.strokeStyle = t.benim ? benimRenk : koyu;
            c.lineWidth = p(b.yaklasik ? 2 : 3.8);
            c.setLineDash(b.yaklasik ? [p(7), p(3), p(1), p(3)] : []);
          } else if (t.tur === "ic") {
            // İl sınırı: ince düz çizgi (noktalı çizgi telefonda kayboluyor, iller seçilmiyordu).
            c.globalAlpha = 0.7;
            c.strokeStyle = icRenk;
            c.lineWidth = p(1.1);
            c.setLineDash([]);
          } else {
            c.globalAlpha = 0.85;
            c.strokeStyle = koyu;
            c.lineWidth = p(1.5);
            c.setLineDash([p(5), p(3.5)]);
          }
          c.stroke(b.yol);
        },
      ]);
    }
    for (const i of gorunenSinir) {
      const b = sinirGeo[i];
      if (m.sinir[i].tur !== "devlet" || b.yaklasik) continue;
      liste.push([
        sinirAgirligi(b.kutu, q.dpr),
        () => {
          c.globalAlpha = 1;
          c.lineCap = "round";
          c.setLineDash([]);
          c.strokeStyle = "#fff";
          c.lineWidth = p(1);
          c.stroke(b.yol);
        },
      ]);
    }
    return liste;
  }

  // ---------------------------------------------------------------- yazı yerleşimi (ölçüm yok; salt aritmetik)
  const harfler = YAZI.harita.g;
  /** Yazının ekrandaki genişliği (px). Belirsiz ada soru işareti eklenmez (altı noktalı çizilir), genişlik aynıdır. */
  const genislik = (e) => {
    if (e._gMetin !== e.metin) {
      e._gMetin = e.metin;
      e._g = yaziGenisligi(e.metin, e.boy, e.aralik);
    }
    return e._g;
  };
  // Sahip eki il adının harf aralığını (piksel olarak) alır: SVG'de tspan aralığı üst yazıdan miras kalır.
  const ekAraligi = (e) => (e.aralik ?? 0) * e.boy;
  const ekGenisligi = (e) => (e.ekMetin ? yaziGenisligi(e.ekMetin, BOY.kucuk, ekAraligi(e) / BOY.kucuk) : 0);
  // Yazı tipinin çıkışı ve inişi ekran pikseline yuvarlanır (tarayıcının SVG yazı kutusu böyle hesaplanır).
  const cikis = (boy) => Math.round(CIK * boy);
  const inis = (boy) => Math.round(IN * boy);
  /** Yazının harita birimindeki kutusu: { x, y, width, height } (+ döndürülmüşse obb). */
  function etiketKutusu(e, olc, pay) {
    const fs = e.boy / olc;
    const w = genislik(e) / olc;
    if (e.egri) {
      // Eğri yazı: yazının yoldaki aralığından dokuz örnek nokta; kutu, harf yüksekliği kadar genişletilir.
      const [s0, s1] = [e.egri.uzunluk / 2 - w / 2, e.egri.uzunluk / 2 + w / 2];
      let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
      for (let i = 0; i <= 8; i++) {
        const [x, y] = e.egri.konum(s0 + ((s1 - s0) * i) / 8);
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
      const [ust, alt] = e.taban === "orta" ? [(cikis(e.boy) - ortaKayma(e.boy)) / olc, (inis(e.boy) + ortaKayma(e.boy)) / olc] : [cikis(e.boy) / olc, inis(e.boy) / olc];
      return { x: x0 - fs * 0.2, y: y0 - ust, width: x1 - x0 + fs * 0.4, height: y1 - y0 + ust + alt };
    }
    const sol = e.hiza === "orta" ? -w / 2 : e.hiza === "bas" ? 0 : -w;
    const taban = e.taban === "orta" ? ortaKayma(e.boy) / olc : 0;
    const b = { x: e.x + sol, y: e.y + taban - cikis(e.boy) / olc, width: w, height: (cikis(e.boy) + inis(e.boy)) / olc };
    if (e.ekMetin) {
      // Ek satırı: kendi boyunun orta çizgisine göre 1,15 em aşağıda (SVG'de tspan dy="1.15em").
      const fe = BOY.kucuk / olc;
      const we = ekGenisligi(e) / olc;
      const x0 = Math.min(b.x, e.x - we / 2);
      const x1 = Math.max(b.x + b.width, e.x + we / 2);
      b.x = x0;
      b.width = x1 - x0;
      b.height = e.y + (e.taban === "orta" ? ortaKayma(BOY.kucuk) / olc : 0) + 1.15 * fe + inis(BOY.kucuk) / olc - b.y;
    }
    if (!e.aci) return b;
    // Döndürülmüş yazı (liman adı): köşeler döndürülüp sarmalayan kutu alınır; çakışma döndürülmüş kutuyla sınanır.
    const r = (e.aci * Math.PI) / 180;
    const [co, sn] = [Math.cos(r), Math.sin(r)];
    const xs = [];
    const ys = [];
    for (const [px, py] of [
      [b.x, b.y],
      [b.x + b.width, b.y],
      [b.x, b.y + b.height],
      [b.x + b.width, b.y + b.height],
    ]) {
      xs.push(e.x + (px - e.x) * co - (py - e.y) * sn);
      ys.push(e.y + (px - e.x) * sn + (py - e.y) * co);
    }
    const [mx, my] = [b.x + b.width / 2 - e.x, b.y + b.height / 2 - e.y];
    return {
      x: Math.min(...xs),
      y: Math.min(...ys),
      width: Math.max(...xs) - Math.min(...xs),
      height: Math.max(...ys) - Math.min(...ys),
      obb: { cx: e.x + mx * co - my * sn, cy: e.y + mx * sn + my * co, hw: b.width / 2 + pay, hh: b.height / 2 + pay, c: co, s: sn },
    };
  }

  // Güç adı (şehzade toprağı): büyük harf, aralıklı, toprağın asal ekseni boyunca; koyu tonda. Yeri ve boyu
  // yerleşimde seçilir. İç nokta sınaması toprağın maskesiyle yapılır (harita biriminde 1 piksel; pikselin yarısından
  // çoğu toprağın içindeyse nokta içeridedir): binlerce aday için yol içi sınamasından kat kat ucuzdur (yerleşim,
  // yakınlaşırken kare bütçesine sığar). Fark en çok yarım birimdir; adın yeri için önemsizdir.
  const GUC_ARALIK = 0.2;
  const maskeOnbellek = new Map();
  const maskeTuvali = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const toprakMaskesi = (iller) => {
    const anahtar = [...iller].sort().join(",");
    let m = maskeOnbellek.get(anahtar);
    if (m) return m;
    if (maskeOnbellek.size >= 48) maskeOnbellek.clear();
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const id of iller) {
      const k = ilGeo[id].kutu;
      x0 = Math.min(x0, k[0]);
      y0 = Math.min(y0, k[1]);
      x1 = Math.max(x1, k[2]);
      y1 = Math.max(y1, k[3]);
    }
    x0 = Math.floor(x0);
    y0 = Math.floor(y0);
    const [w, h] = [Math.max(1, Math.ceil(x1) - x0), Math.max(1, Math.ceil(y1) - y0)];
    const t = maskeTuvali.canvas;
    [t.width, t.height] = [w, h];
    maskeTuvali.setTransform(1, 0, 0, 1, -x0, -y0);
    maskeTuvali.fillStyle = "#000";
    for (const id of iller) maskeTuvali.fill(ilGeo[id].yol);
    const pikseller = maskeTuvali.getImageData(0, 0, w, h).data;
    const a = new Uint8Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = pikseller[i * 4 + 3];
    m = { x0, y0, w, h, a };
    maskeOnbellek.set(anahtar, m);
    return m;
  };
  const maskede = (m, x, y) => {
    const px = Math.floor(x) - m.x0;
    const py = Math.floor(y) - m.y0;
    if (px < 0 || py < 0 || px >= m.w || py >= m.h) return false;
    return m.a[py * m.w + px] >= 128;
  };
  const KAYMALAR = [
    [0, 0],
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
  ];
  /**
   * Güç adının yeri. Aday yerler beğeniye göre sırayla denenir: büyük boy önce; gerilmiş (toprağa yayılan) yazı önce;
   * toprağın ekseni boyunca önce, sonra yatay; aday merkezler ve eksene dik iki kayma. İlk uygun aday döner (yoksa
   * null). Merkezi ekran kutusunun dışına düşen aday sayılmaz; carpar(kutu) yerleşmiş yazı ve işaretlerle çakışmadır.
   */
  function gucYeriBul(ad, b, olcekE, ekran, carpar) {
    const mw = yaziGenisligi(ad, 1, GUC_ARALIK);
    const mh = YAZI.harita.cik + YAZI.harita.in;
    const m = (b.maske ??= toprakMaskesi(b.iller));
    const temel = Math.max(13, Math.min(22, b.kisa * olcekE * 0.3));
    const boylar = [temel, Math.max(12, temel * 0.8), 12];
    for (let i = 0; i < boylar.length; i++) {
      const fe = boylar[i];
      if (boylar.indexOf(fe) !== i) continue;
      const fs = fe / olcekE;
      const dogal = mw * fs;
      const yuk = mh * fs;
      const gergin = Math.max(dogal, Math.min(b.uzun * 0.8, dogal * 1.6));
      for (const L of gergin === dogal ? [dogal] : [gergin, dogal])
        for (const derece of b.aci ? [b.aci, 0] : [0]) {
          const aci = (derece * Math.PI) / 180;
          const [co, sn] = [Math.cos(aci), Math.sin(aci)];
          // Döndürülmüş kutu; eğik yazıda 4 px pay (eğik harflerin kutusu yazının kutusundan taşar), düzde 2 px.
          const pay = (derece ? 4 : 2) / olcekE;
          const hw = L / 2 + pay;
          const hh = yuk / 2 + pay;
          const ex = Math.abs(hw * co) + Math.abs(hh * sn);
          const ey = Math.abs(hw * sn) + Math.abs(hh * co);
          const kayma = Math.min(b.kisa * 0.22, 40 / olcekE);
          const boyuna = b.uzun * 0.12;
          const [ux, uy] = [co * L * 0.3, sn * L * 0.3];
          for (const [px, py] of b.noktalar)
            for (const [ke, kd] of KAYMALAR) {
              const [e, d] = [ke * boyuna, kd * kayma];
              const cx = px + co * e - sn * d;
              const cy = py + sn * e + co * d;
              if (cx < ekran[0] || cx > ekran[2] || cy < ekran[1] || cy > ekran[3]) continue;
              if (!maskede(m, cx, cy) || !maskede(m, cx + ux, cy + uy) || !maskede(m, cx - ux, cy - uy)) continue;
              const kutu = { x: cx - ex, y: cy - ey, x2: cx + ex, y2: cy + ey, obb: { cx, cy, hw, hh, c: co, s: sn } };
              if (carpar(kutu)) continue;
              return { kutu, cizim: { cx, cy, fe, L, dogal, derece } };
            }
        }
    }
    return null;
  }

  let sayfaKutulari = []; // haritanın üstünde duran kutular (ekran pikseli, kökün köşesine göre)
  let gucYazilari = [];
  let kilavuzlar = [];
  let sonYerlesim = null;
  /**
   * Çakışma: yazılar öncelik sırasıyla yerleşir; önce yerleşen yazıya ya da işarete değen yazı önce aday yerlere
   * kayar, sığmazsa gizlenir. v: yerleşimin yapıldığı görünüm { x, y, olc, bx, by }.
   */
  function yaziYerlesimi(v) {
    const olc = v.olc;
    const lod = lodOf(olc);
    const pay = 2 / olc;
    const k = 1 / Math.max(0.35, Math.min(olc, 3));
    const dar = darEkran();
    for (const s of payitahtSeritleri) ilYazisi[s.il].lodEtkin = !s.bos && dar ? 1 : 0;
    for (const id of veri.bolgeSirasi) ilYazisi[id].ekMetin = ilYazisi[id].ek.metin;
    gucYazilari = gucBolgeleri.map((b) => ({ tur: "guc", guc: b.p, metin: buyuk(G.kisaAd(b.p)), b, iller: b.iller, oncelik: 2.6, lod: 0, gorunur: false, cizim: null, kutu: null }));
    const lodu = (e) => e.lodEtkin ?? e.lod;
    const ekran = [v.x - v.bx / olc, v.y - v.by / olc, v.x + (W - v.bx) / olc, v.y + (Y - v.by) / olc];
    const kutuYap = (b, dx = 0, dy = 0) => ({ x: b.x + dx - pay, y: b.y + dy - pay, x2: b.x + b.width + dx + pay, y2: b.y + b.height + dy + pay });
    // Döndürülmüş yazı (güç adı, liman adı) döndürülmüş kutusuyla sınanır (ayırma ekseni); öteki kutular eksene dik.
    const obbAl = (a) => a.obb ?? (a.duz ??= { cx: (a.x + a.x2) / 2, cy: (a.y + a.y2) / 2, hw: (a.x2 - a.x) / 2, hh: (a.y2 - a.y) / 2, c: 1, s: 0 });
    const yaricap = (o, ux, uy) => o.hw * Math.abs(o.c * ux + o.s * uy) + o.hh * Math.abs(-o.s * ux + o.c * uy);
    const eksendeAyrik = (P, Q, ux, uy) => Math.abs((Q.cx - P.cx) * ux + (Q.cy - P.cy) * uy) >= yaricap(P, ux, uy) + yaricap(Q, ux, uy);
    const ayrik = (P, Q) => eksendeAyrik(P, Q, P.c, P.s) || eksendeAyrik(P, Q, -P.s, P.c) || eksendeAyrik(P, Q, Q.c, Q.s) || eksendeAyrik(P, Q, -Q.s, Q.c);
    const yerlestir = () => {
      const engeller = [];
      const carpar = (a) => {
        for (let i = 0; i < engeller.length; i++) {
          const b = engeller[i];
          if (a.x < b.x2 && a.x2 > b.x && a.y < b.y2 && a.y2 > b.y && (!(a.obb || b.obb) || !ayrik(obbAl(a), obbAl(b)))) return true;
        }
        return false;
      };
      // İşaretler (şehir, sancak, ordu) yazılardan önce yerleşir; yazı onların üstüne binmez.
      for (const i of [...isaretler, ...orduIsaretleri]) {
        if (isaretGizli(i, lod, olc)) continue;
        const [a, b, c2, d] = i.kutu;
        engeller.push({ x: i.x + a * k, y: i.y + b * k, x2: i.x + c2 * k, y2: i.y + d * k });
      }
      // Süsler (kartuş, pusula, gemi, deniz yılanı; döşemelere pişirilmiş) ve haritanın üstünde duran kutular da
      // engeldir. Kartuş yakında (LOD 2) gizlidir.
      for (const [x, y, x2, y2, kartus] of T.engeller) if (!(kartus && lod === 2)) engeller.push({ x: x - pay, y: y - pay, x2: x2 + pay, y2: y2 + pay });
      for (const r of sayfaKutulari) engeller.push({ x: v.x + (r.l - v.bx) / olc - pay, y: v.y + (r.t - v.by) / olc - pay, x2: v.x + (r.r - v.bx) / olc + pay, y2: v.y + (r.b - v.by) / olc + pay });
      const sirali = [...etiketler, ...gucYazilari].sort((a, b) => a.oncelik - b.oncelik);
      const gucSirasi = sirali.filter((e) => e.tur === "guc");
      // Ekranın dışına düşen aday sayılmaz: ad görünmüyorsa illeri sahip ekini geri alır (yakında da sahip okunur).
      const gucYerlestir = (e) => {
        const yer = e.sigmadi ? null : gucYeriBul(e.metin, e.b, olc, ekran, carpar);
        e.gorunur = Boolean(yer);
        if (!yer) return;
        engeller.push(yer.kutu);
        e.cizim = yer.cizim;
        e.kutu = yer.kutu;
      };
      kilavuzlar = [];
      for (const e of sirali) {
        if (e.tur === "guc") continue;
        e.gorunur = false;
        if (lodu(e) > lod) continue;
        while (gucSirasi.length && gucSirasi[0].oncelik <= e.oncelik) gucYerlestir(gucSirasi.shift());
        const b = etiketKutusu(e, olc, pay);
        // Yerleşim adayları (ekran pikseli): kendi yeri, sonra yukarı, aşağı, sola, sağa (yalnız kayabilen yazılar).
        for (const [ax, ay] of e.sabit ? [[0, 0]] : ADAYLAR) {
          const a = kutuYap(b, ax * k, ay * k);
          if (b.obb) a.obb = b.obb; // döndürülmüş yazı sabittir (aday yalnız kendi yeri)
          if (carpar(a)) continue;
          engeller.push(a);
          [e.gorunur, e.dx, e.dy, e.kutu] = [true, ax * k, ay * k, a];
          // Uzağa kayan yer adına kılavuz: yerin noktasından yazının kutusunun en yakın noktasına.
          if (e.nokta && Math.hypot(e.dx, e.dy) >= 30 * k) {
            const [nx, ny] = e.nokta;
            const hx = Math.max(a.x + pay, Math.min(a.x2 - pay, nx));
            const hy = Math.max(a.y + pay, Math.min(a.y2 - pay, ny));
            const uz = Math.hypot(hx - nx, hy - ny);
            if (uz > 8 * k) kilavuzlar.push([nx + ((hx - nx) / uz) * 5 * k, ny + ((hy - ny) / uz) * 5 * k, hx, hy]);
          }
          break;
        }
      }
      for (const e of gucSirasi) gucYerlestir(e);
      // Kara süsleri en son: yerleşmiş hiçbir şeye değmeyen ve okunacak kadar büyük olan görünür.
      for (const d of karaSusleri) {
        d.gorunur = d.w * olc >= SUS_EN_AZ_PX && !carpar({ x: d.x - pay, y: d.y - pay, x2: d.x + d.w + pay, y2: d.y + d.h + pay });
        if (d.gorunur) engeller.push({ x: d.x, y: d.y, x2: d.x + d.w, y2: d.y + d.h });
      }
    };
    // Sığmayan güç adının illeri sahip ekini geri alır; yazılar bir kez daha yerleşir (ek il adının boyunu değiştirir).
    for (let tur = 0; tur < 4; tur++) {
      yerlestir();
      // Sığmayan ad sonraki turda yeniden denenmez (illeri ekini geri aldı; ad ile ek birlikte görünmesin).
      for (const e of gucYazilari) if (!e.gorunur) e.sigmadi = true;
      const sigmayan = new Set(gucYazilari.filter((e) => !e.gorunur).flatMap((e) => e.iller));
      let degisti = false;
      for (const [id, ek] of sahipEki)
        if (sigmayan.has(id) && !ilYazisi[id].ekMetin) {
          ilYazisi[id].ekMetin = ek;
          degisti = true;
        }
      if (!degisti) break;
    }
    sonYerlesim = { olc, lod, k, pay };
  }

  // ---------------------------------------------------------------- üst katmanın çizim adımları
  const aralikVar = "letterSpacing" in CanvasRenderingContext2D.prototype;
  const yaziTipi = (boy, govde) => (govde ? `600 ${boy}px ${GOVDE_YAZI}` : `${boy}px ${HARITA_YAZI}`);
  /** Düz yazı: (x, y) taban çizgisinin başı. Önce hale (kontur), sonra dolgu. Harf aralığı tarayıcıda yoksa harf harf. */
  function yaziCiz(c, metin, x, y, boy, aralikPx, dolguRengi, hale, haleKalin, govde = false) {
    c.font = yaziTipi(boy, govde);
    c.textAlign = "left";
    c.textBaseline = "alphabetic";
    c.lineJoin = "round";
    c.setLineDash([]);
    const tek = aralikVar || !aralikPx;
    if (aralikVar) c.letterSpacing = `${aralikPx}px`;
    const g_ = YAZI[govde ? "govde600" : "harita"].g;
    const gez = (ciz) => {
      if (tek) return ciz(metin, x);
      let px = x;
      for (const h of metin) {
        ciz(h, px);
        px += (g_[h] ?? 0.5) * boy + aralikPx;
      }
    };
    if (hale) {
      c.lineWidth = haleKalin;
      c.strokeStyle = hale;
      gez((m_, px) => c.strokeText(m_, px, y));
    }
    c.fillStyle = dolguRengi;
    gez((m_, px) => c.fillText(m_, px, y));
  }
  const atlasCiz = (c, ad, x, y, boy) => {
    const im = resim(T.atlas.dosya);
    const o = T.atlas.ogeler[ad];
    if (im && o) c.drawImage(im, o[0], o[1], o[2], o[3], x, y, boy, boy);
  };
  const sancakIsareti = (c, ad, x, y, boy, dolguRengi) => {
    const sn = sancakYolu[ad];
    if (!sn) return;
    c.save();
    c.translate(x, y);
    c.scale(boy / sn.kutu[2], boy / sn.kutu[3]);
    c.fillStyle = dolguRengi;
    c.fill(sn.yol, sn.cift ? "evenodd" : "nonzero");
    c.restore();
  };
  const BAYRAK = new Path2D("M0.6 -27H17L13.2 -21.6L17 -16.2H0.6Z");
  const KALKAN = new Path2D("M-12 -12 H12 V6 L0 12 L-12 6 Z");
  const OK = new Path2D("M0 0 L-9 -5 L-9 5 Z");
  const VINYET_HALE = "rgba(244,234,208,0.72)";

  function ustAdimlari(q) {
    const m = UM;
    const liste = [];
    if (!m) return liste;
    const { c, olc, lod, k } = q;
    const d = q.dpr;
    const s = olc * d;
    const sc = olc * k; // işaretlerin ekrandaki ölçeği (0,35-3 arası ölçekte 1)
    const kaleKipi = m.mod === "kale";
    const v = m.mod === "siyasi" ? vurgu : null;
    const solukAlfa = (guc) => (v && guc !== undefined && guc !== v ? 0.4 : 1);
    const murekkep = css(J["renk-murekkep"]);
    const kagit = css(J["renk-kagit"]);
    const koyu = css(KOYU);
    const yaldiz = css(YALDIZ);
    const secim = css(J["harita-secim"]);
    const p = (x) => x / olc;
    const haritada = () => c.setTransform(s, 0, 0, s, -q.x0 * s, -q.y0 * s);
    const isarette = (i) => c.setTransform(d * sc, 0, 0, d * sc, (i.x - q.x0) * s, (i.y - q.y0) * s);
    const ekranda = () => c.setTransform(d, 0, 0, d, 0, 0);
    const X = (x) => (x - q.x0) * olc;
    const Y_ = (y) => (y - q.y0) * olc;
    const gorunuyor = (x, y, pay) => x > q.kutu[0] - pay && x < q.kutu[2] + pay && y > q.kutu[1] - pay && y < q.kutu[3] + pay;
    const adim = (agirlik, ciz) => liste.push([agirlik, ciz]);

    adim(30, () => {
      yaziYerlesimi(q.gorunum);
      haritada();
      c.beginPath();
      c.rect(gx, gy, gw, gh);
      c.clip();
      c.globalAlpha = 1;
    });
    // Altın hanedan çizgisi: dört şehzadenin toprakları yabancı toprakla komşu olduğu yerde, sınırın içinde.
    for (const idx of m.altin) {
      const b = sinirGeo[idx >> 1];
      const yolu = b.bant[idx & 1]?.[1];
      if (!yolu || !kesisim([b.kutu[0] - 6, b.kutu[1] - 6, b.kutu[2] + 6, b.kutu[3] + 6], q.kutu)) continue;
      adim(1, () => {
        haritada();
        c.globalAlpha = 1;
        c.setLineDash([]);
        c.lineJoin = c.lineCap = "round";
        c.lineWidth = p(1.3);
        c.strokeStyle = yaldiz;
        c.stroke(yolu.yol);
      });
    }
    // Hedef ve tehdit çerçeveleri (sınır çizgisinin üstünde, kendi renginde): intikal çini kesikli, sefer şangar
    // kesikli, tehdit altındaki il şangar düz. Konuk ağırlayan saray seçim renginde ince çerçeve.
    for (const id of veri.bolgeSirasi) {
      const [, , , , , hedef, tehditte] = m.il[id];
      if (!hedef && !tehditte) continue;
      adim(1.5, () => {
        haritada();
        c.globalAlpha = 1;
        c.lineJoin = "round";
        c.lineCap = "butt";
        c.strokeStyle = css(tehditte || hedef === "sefer" ? J["renk-sangar"] : J["renk-cini"]);
        c.lineWidth = p(tehditte ? 2 : hedef === "sefer" ? 2 : 1.8);
        c.setLineDash(hedef === "sefer" ? [p(6), p(3)] : hedef === "intikal" ? [p(5), p(3)] : []);
        c.stroke(ilGeo[id].yol);
        c.setLineDash([]);
      });
    }
    for (const id of m.konuk) {
      if (!ulkeGeo[id]) continue;
      adim(1.5, () => {
        haritada();
        c.globalAlpha = 1;
        c.setLineDash([]);
        c.lineJoin = "round";
        c.lineWidth = p(1.5);
        c.strokeStyle = secim;
        c.stroke(ulkeGeo[id].yol);
      });
    }
    // Yürüyüşler: kılıf, kesikli çizgi, ok (yalnız oyuncunun ordusu ya da oyuncunun iline yürüyen).
    for (const y of m.yuruyus) {
      const [x1, y1] = merkezNoktasi(y.nereden);
      const [x2, y2] = merkezNoktasi(y.hedef);
      const boy = Math.hypot(x2 - x1, y2 - y1) || 1;
      const [ux, uy] = [x2 - ((x2 - x1) / boy) * 16, y2 - ((y2 - y1) / boy) * 16];
      adim(1.5, () => {
        haritada();
        c.globalAlpha = 1;
        c.lineCap = "round";
        c.setLineDash([]);
        c.beginPath();
        c.moveTo(x1, y1);
        c.lineTo(ux, uy);
        c.lineWidth = p(5);
        c.strokeStyle = kagit;
        c.stroke();
        c.lineWidth = p(2.4);
        c.setLineDash([p(7), p(4)]);
        c.strokeStyle = css(renk(y.p));
        c.stroke();
        c.setLineDash([]);
        c.translate(ux, uy);
        c.rotate(Math.atan2(y2 - y1, x2 - x1));
        c.fillStyle = css(renk(y.p));
        c.fill(OK);
        c.lineWidth = 1;
        c.strokeStyle = kagit;
        c.stroke(OK);
      });
    }

    // İşaretler: şehir vinyeti (ya da şehir çizimi), flama, başkent sancağı, madalyon, yer noktası, payitaht şeridi.
    const sehirCiz = (i) => {
      const ilSehri = Boolean(i.il);
      c.globalAlpha = 1;
      if (kaleKipi && ilSehri) {
        // Kale kipinde vinyet yerine yuvarlak rozet ve sur simgesi (sur düzeyi).
        c.globalAlpha = 0.92;
        c.beginPath();
        c.arc(0, 0, 9.5, 0, Math.PI * 2);
        c.fillStyle = kagit;
        c.fill();
        c.lineWidth = 0.8;
        c.strokeStyle = css(H3_MUREKKEP);
        c.stroke();
        c.globalAlpha = 1;
        atlasCiz(c, `kale-${i.kale ?? 1}`, -7.5, -7.5, 15);
        return;
      }
      if (!(kaleKipi && i.istanbul)) {
        c.beginPath();
        if (i.cizim) c.ellipse(0, -i.h * 0.28, i.w * 0.46, i.h * 0.4, 0, 0, Math.PI * 2);
        else c.ellipse(0, i.boy * 0.06, i.boy * 0.5, i.boy * 0.36, 0, 0, Math.PI * 2);
        c.fillStyle = VINYET_HALE;
        c.fill();
      }
      const im = i.cizim ? resim(i.cizim.dosya) : null;
      if (im) {
        if (i.ayna) c.scale(-1, 1);
        c.drawImage(im, -i.w / 2, -i.h * 0.78, i.w, i.h);
        if (i.ayna) c.scale(-1, 1);
      } else atlasCiz(c, `v-${i.vinyet}`, -i.boy / 2, -i.boy / 2, i.boy);
      // Şehir flaması sahibin renginde; sahipsiz ilde ve kale kipinde yok.
      if (i.bayrak && i.bayrakRenk && !kaleKipi) {
        c.setLineDash([]);
        c.lineCap = "round";
        c.lineJoin = "round";
        c.beginPath();
        c.moveTo(0, i.ust);
        c.lineTo(0, i.ust - 11);
        c.lineWidth = 1;
        c.strokeStyle = koyu;
        c.stroke();
        c.beginPath();
        c.moveTo(0, i.ust - 10.5);
        c.lineTo(8, i.ust - 8);
        c.lineTo(0, i.ust - 5.6);
        c.closePath();
        c.fillStyle = css(i.bayrakRenk);
        c.fill();
        c.lineWidth = 0.6;
        c.strokeStyle = css(koyult(i.bayrakRenk, 50));
        c.stroke();
      }
    };
    const sancakCiz = (i) => {
      const r = renk(i.guc);
      c.globalAlpha = (kaleKipi ? 0.35 : 1) * solukAlfa(i.guc);
      c.translate(i.yari + 1, 0);
      c.setLineDash([]);
      c.lineCap = "round";
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -27);
      c.lineWidth = 1.3;
      c.strokeStyle = koyu;
      c.stroke();
      c.fillStyle = css(r);
      c.fill(BAYRAK);
      c.lineWidth = 0.7;
      c.strokeStyle = css(koyult(r, 55));
      c.stroke(BAYRAK);
      sancakIsareti(c, G.GUC[i.guc]?.sancak, 2.2, -26.2, 9.6, css(SANCAK_ACIK));
      c.beginPath();
      c.arc(0, -28, 1.5, 0, Math.PI * 2);
      c.fillStyle = yaldiz;
      c.fill();
      c.lineWidth = 0.5;
      c.strokeStyle = koyu;
      c.stroke();
    };
    const madalyonCiz = (i) => {
      c.globalAlpha = (kaleKipi ? 0.35 : 1) * solukAlfa(i.guc);
      c.setLineDash([]);
      c.beginPath();
      c.arc(-i.yari - 13.5, -16.5, 12, 0, Math.PI * 2);
      c.fillStyle = css(SANCAK_ACIK);
      c.fill();
      c.lineWidth = 1.8;
      c.strokeStyle = yaldiz;
      c.stroke();
      const im = resim(i.dosya);
      if (im) c.drawImage(im, -i.yari - 24, -27, 21, 21);
    };
    const yerCiz = () => {
      c.globalAlpha = 1;
      c.setLineDash([]);
      c.beginPath();
      c.arc(0, 0, 3.2, 0, Math.PI * 2);
      c.fillStyle = murekkep;
      c.fill();
      c.lineWidth = 1.2;
      c.strokeStyle = kagit;
      c.stroke();
    };
    const seritCiz = (i) => {
      const [x0, y0, x1] = i.kutu;
      c.globalAlpha = 1;
      c.setLineDash([]);
      c.beginPath();
      yuvarlakKutu(c, x0, y0, x1 - x0, SERIT_YUKSEKLIK, 2);
      c.fillStyle = kagit;
      c.fill();
      c.lineWidth = 1.6;
      c.strokeStyle = css(i.renk ?? J["renk-murekkep"]);
      c.stroke();
      const w = yaziGenisligi(i.metin, 8.5, 0.08, "govde600");
      yaziCiz(c, i.metin, -w / 2 + 0.34, y0 + 8.8, 8.5, 0.68, murekkep, null, 0, true);
    };
    // Kara süsleri (yerleşimde görünür bulunanlar): harita biriminde, işaretlerin ve yazıların altında.
    if (susHazir)
      for (const sd of karaSusleri) {
        if (!kesisim([sd.x, sd.y, sd.x + sd.w, sd.y + sd.h], q.kutu)) continue;
        adim(1.2, () => {
          const im = sd.gorunur ? resim(sd.dosya) : null;
          if (!im) return;
          haritada();
          c.globalAlpha = 1;
          if (sd.ayna) {
            c.translate(sd.x + sd.w, sd.y);
            c.scale(-1, 1);
            c.drawImage(im, 0, 0, sd.w, sd.h);
          } else c.drawImage(im, sd.x, sd.y, sd.w, sd.h);
        });
      }
    const CIZ = { sehir: sehirCiz, sancak: sancakCiz, madalyon: madalyonCiz, yer: yerCiz, serit: seritCiz };
    for (const i of isaretler) {
      if (isaretGizli(i, lod, olc) || !gorunuyor(i.x, i.y, 70 * k)) continue;
      adim(i.tur === "sehir" ? 1.6 : 1.2, () => {
        isarette(i);
        CIZ[i.tur](i);
      });
    }

    // Yazılar: güç adları en altta, sonra kılavuz çizgileri, sonra öteki yazılar.
    const hale = (e) => e.hale;
    adim(1.5, () => {
      for (const e of gucYazilari) {
        if (!e.gorunur) continue;
        const { cx, cy, fe, L, dogal, derece } = e.cizim;
        const a = (derece * Math.PI) / 180;
        const [co, sn] = [Math.cos(a), Math.sin(a)];
        c.setTransform(d * co, d * sn, -d * sn, d * co, X(cx) * d, Y_(cy) * d);
        c.globalAlpha = solukAlfa(e.guc);
        const n = [...e.metin].length;
        const Lpx = L * olc;
        yaziCiz(c, e.metin, -Lpx / 2, ((YAZI.harita.cik - YAZI.harita.in) / 2) * fe, fe, GUC_ARALIK * fe + ((L - dogal) * olc) / n, css(koyult(renk(e.guc), 50)), HALE, 3);
      }
      haritada();
      c.globalAlpha = 0.7;
      c.lineCap = "round";
      c.setLineDash([]);
      c.lineWidth = p(0.7);
      c.strokeStyle = css(H3_MUREKKEP);
      c.beginPath();
      for (const [x1, y1, x2, y2] of kilavuzlar) {
        c.moveTo(x1, y1);
        c.lineTo(x2, y2);
      }
      c.stroke();
    });
    const egriCiz = (e) => {
      // Eğri yazı: her harf yolun kendi noktasında, teğet doğrultusunda. Önce bütün haleler, sonra dolgular.
      const toplam = genislik(e);
      const kayma = e.taban === "orta" ? ortaKayma(e.boy) : 0;
      c.font = yaziTipi(e.boy, false);
      c.textAlign = "left";
      c.textBaseline = "alphabetic";
      if (aralikVar) c.letterSpacing = "0px";
      c.lineJoin = "round";
      c.setLineDash([]);
      c.lineWidth = e.haleKalin;
      c.strokeStyle = e.hale;
      c.fillStyle = e.renk;
      const metin = e.metin;
      for (const gecis of [0, 1]) {
        let sp = e.egri.uzunluk / 2 - toplam / 2 / olc;
        for (const h of metin) {
          const w = (harfler[h] ?? 0.5) * e.boy;
          const [mx, my, a] = e.egri.konum(sp + w / 2 / olc);
          const [co, sn] = [Math.cos(a), Math.sin(a)];
          c.setTransform(d * co, d * sn, -d * sn, d * co, X(mx + e.dx) * d, Y_(my + e.dy) * d);
          if (gecis) c.fillText(h, -w / 2, kayma);
          else c.strokeText(h, -w / 2, kayma);
          sp += (w + e.aralik * e.boy) / olc;
        }
      }
    };
    for (const e of etiketler) {
      const pay = 160 * k;
      if (!e.egri && !gorunuyor(e.x, e.y, pay)) continue;
      adim(e.egri ? 2 : 1, () => {
        if (!e.gorunur) return;
        c.globalAlpha = solukAlfa(e.guc === undefined || e.guc === "" ? undefined : e.guc);
        if (e.egri) return egriCiz(e);
        const [px, py] = [X(e.x + e.dx), Y_(e.y + e.dy)];
        if (e.aci) {
          const a = (e.aci * Math.PI) / 180;
          const [co, sn] = [Math.cos(a), Math.sin(a)];
          c.setTransform(d * co, d * sn, -d * sn, d * co, px * d, py * d);
        } else c.setTransform(d, 0, 0, d, px * d, py * d);
        const w = genislik(e);
        const x0 = e.hiza === "orta" ? -w / 2 : e.hiza === "bas" ? 0 : -w;
        const yb = e.taban === "orta" ? ortaKayma(e.boy) : 0;
        yaziCiz(c, e.metin, x0, yb, e.boy, e.aralik * e.boy, e.renk, hale(e), e.haleKalin);
        if (e.belirsiz) {
          // Belirsiz ad (tarih denetimi): soru işareti yerine adın altına noktalı çizgi (lejantta açıklanır).
          const yc = yb + 0.2 * e.boy; // yb taban çizgisidir (orta tabanda da)
          c.save();
          c.lineWidth = Math.max(1, e.boy * 0.08);
          c.lineCap = "round";
          c.setLineDash([0.01, e.boy * 0.22]);
          c.strokeStyle = e.renk;
          c.beginPath();
          c.moveTo(x0 + e.boy * 0.1, yc);
          c.lineTo(x0 + w - e.boy * 0.1, yc);
          c.stroke();
          c.restore();
        }
        if (e.ekMetin) yaziCiz(c, e.ekMetin, -ekGenisligi(e) / 2, (e.taban === "orta" ? ortaKayma(BOY.kucuk) : 0) + 1.15 * BOY.kucuk, BOY.kucuk, ekAraligi(e), e.ek.renk, hale(e), 3);
      });
    }

    // Ordular ve kuşatmalar (ekranda sabit boy; aynı ilde yan yana). Kuşatma halkası orduların altında.
    const sirali = [...orduIsaretleri.filter((o) => o.tur === "kusatma"), ...orduIsaretleri.filter((o) => o.tur === "kol"), ...orduIsaretleri.filter((o) => o.tur === "ordu")];
    for (const o of sirali) {
      if (o.yolda || !gorunuyor(o.x, o.y, 80 * k)) continue;
      adim(3.5, () => {
        isarette(o);
        c.globalAlpha = 1;
        c.setLineDash([]);
        c.lineJoin = "round";
        if (o.tur === "kusatma") {
          c.lineCap = "butt";
          c.globalAlpha = 0.85;
          c.beginPath();
          c.arc(0, 0, 13, 0, Math.PI * 2);
          c.lineWidth = 4;
          c.strokeStyle = kagit;
          c.stroke();
          c.globalAlpha = 1;
          c.beginPath();
          c.arc(0, 0, 13, -Math.PI / 2, -Math.PI / 2 + o.oran * Math.PI * 2);
          c.lineWidth = 3;
          c.strokeStyle = css(J["renk-sangar"]);
          c.stroke();
          return;
        }
        if (o.tur === "kol") {
          // Muhafız kolu: sahibinin renginde kenarlı kâğıt kutu, içinde bölük sayısı; solunda burç dişi.
          c.beginPath();
          yuvarlakKutu(c, 10, 2, 22, 13, 2);
          c.fillStyle = kagit;
          c.fill();
          c.lineWidth = 2;
          c.strokeStyle = css(renk(o.p));
          c.stroke();
          c.fillStyle = css(renk(o.p));
          c.fillRect(10, 0, 3, 3);
          c.fillRect(15, 0, 3, 3);
          c.fillRect(20, 0, 3, 3);
          const yazi = sayi(o.asker);
          yaziCiz(c, yazi, 21 - yaziGenisligi(yazi, 9, 0, "govde600") / 2, 12.2, 9, 0, murekkep, null, 0, true);
          return;
        }
        c.translate(o.dx, -22);
        if (o.surgun) {
          c.globalAlpha = 0.85;
          c.setLineDash([3, 2]);
        }
        c.fillStyle = css(renk(o.p));
        c.fill(KALKAN);
        c.lineWidth = 1.4;
        c.strokeStyle = kagit;
        c.stroke(KALKAN);
        c.setLineDash([]);
        sancakIsareti(c, G.GUC[o.p]?.sancak ?? o.p, -8, -10, 16, kagit);
        if (o.asker === null || o.asker === undefined) return;
        c.globalAlpha = 1;
        c.beginPath();
        yuvarlakKutu(c, -11, 12, 22, 11, 2);
        c.fillStyle = kagit;
        c.fill();
        c.lineWidth = o.oyuncu ? 1.6 : 0.8;
        c.strokeStyle = o.oyuncu ? css(J["renk-yaldiz-koyu"]) : murekkep;
        c.stroke();
        const yazi = sayi(o.asker);
        yaziCiz(c, yazi, -yaziGenisligi(yazi, 9.5, 0, "govde600") / 2, 20.6, 9.5, 0, murekkep, null, 0, true);
      });
    }

    // Ahit işareti: kâğıt madalyonda kınında kılıç, kenarı kardeşin rengi; altında kalan mevsim.
    for (const o of ahitIsaretleri) {
      if (!gorunuyor(o.x, o.y, 60 * k)) continue;
      adim(2, () => {
        isarette(o);
        c.globalAlpha = 1;
        c.setLineDash([]);
        c.lineJoin = "round";
        c.lineCap = "round";
        c.beginPath();
        c.arc(0, 0, 11, 0, Math.PI * 2);
        c.fillStyle = kagit;
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = css(renk(o.q));
        c.stroke();
        if (o.ittifak) {
          c.beginPath();
          c.arc(0, 0, 8.4, 0, Math.PI * 2);
          c.lineWidth = 0.8;
          c.strokeStyle = yaldiz;
          c.stroke();
        }
        c.save();
        c.rotate(-Math.PI / 4);
        // Kın (koyu gövde, ucunda yaldız), balçak ve kabza: kılıç çekilmemiş.
        c.beginPath();
        yuvarlakKutu(c, -1.9, -2.2, 3.8, 9.4, 1.6);
        c.fillStyle = murekkep;
        c.fill();
        c.fillStyle = yaldiz;
        c.fillRect(-1.9, 5.2, 3.8, 1.6);
        c.strokeStyle = murekkep;
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(-4, -3);
        c.lineTo(4, -3);
        c.moveTo(0, -3);
        c.lineTo(0, -6.8);
        c.stroke();
        c.beginPath();
        c.arc(0, -7.4, 1.3, 0, Math.PI * 2);
        c.fillStyle = yaldiz;
        c.fill();
        c.restore();
        c.beginPath();
        yuvarlakKutu(c, -8, 10, 16, 11, 2);
        c.fillStyle = kagit;
        c.fill();
        c.lineWidth = 0.8;
        c.strokeStyle = murekkep;
        c.stroke();
        const yazi = sayi(o.kalan);
        yaziCiz(c, yazi, -yaziGenisligi(yazi, 9.5, 0, "govde600") / 2, 18.6, 9.5, 0, murekkep, null, 0, true);
      });
    }

    // Seçim ve klavye odağı.
    adim(2, () => {
      haritada();
      c.globalAlpha = 1;
      c.setLineDash([]);
      c.lineJoin = "round";
      const cerceve = (yolu, dis, ic) => {
        c.lineWidth = p(dis);
        c.strokeStyle = murekkep;
        c.stroke(yolu);
        c.lineWidth = p(ic);
        c.strokeStyle = secim;
        c.stroke(yolu);
      };
      // Farenin üstünde durduğu il ya da saray: ince, yarı saydam çerçeve (neyin seçileceği tıklamadan önce görünür).
      const ustundeGeo = fareCapasi?.__geo;
      if (ustundeGeo && ustundeGeo !== ilGeo[m.seciliIl] && ustundeGeo !== odak?.__geo) {
        c.globalAlpha = 0.75;
        cerceve(ustundeGeo.yol, 3.6, 1.6);
        c.globalAlpha = 1;
      }
      if (m.seciliIl && ilGeo[m.seciliIl]) cerceve(ilGeo[m.seciliIl].yol, 5, 2.6);
      if (odak?.__geo) cerceve(odak.__geo.yol, 5.5, 3);
      else if (odak === istanbulCapasi && odak) {
        const [a, b, c2, e] = odak.__kutu();
        const halka = new Path2D();
        halka.ellipse((a + c2) / 2, (b + e) / 2, (c2 - a) / 2 + p(3), (e - b) / 2 + p(3), 0, 0, Math.PI * 2);
        cerceve(halka, 5.5, 3);
      }
      ekranda();
    });
    return liste;
  }

  // ---------------------------------------------------------------- çizim zamanlayıcısı
  // Tuval işlemleri kaydedilir ve boyama karenin sonunda yapılır; bu yüzden adımın gerçek maliyeti çizim sırasında
  // ölçülemez. Karenin bütün ana iş parçacığı süresi (çizim + boyama + işleme) kareden hemen sonra çalışan bir
  // iletiyle ölçülür ve "iş birimi başına milisaniye" buna göre düzeltilir: yavaş aygıtta dilimler küçülür, hızlıda
  // bütün katman bir iki karede biter.
  let birimMs = 0.2; // iş birimi başına ms (çizim + boyama); ölçümle düzeltilir
  let tabanMs = 3; // çizim yapılmayan karenin süresi (görünüm, biçim, işleme)
  let olcum = null;
  const kanal = new MessageChannel();
  kanal.port1.onmessage = () => {
    const o = olcum;
    olcum = null;
    if (!o) return;
    const sure = performance.now() - o.t0;
    if (o.tani) globalThis.__htTani.push({ ...o.tani, kareMs: Math.round(sure * 10) / 10, birim: Math.round(o.birim * 10) / 10, birimMs: Math.round(birimMs * 1000) / 1000, tabanMs: Math.round(tabanMs * 10) / 10 });
    if (o.olcme) return; // bellek ayırma ve aktarım ölçüye katılmaz (tek seferlik işler)
    // Pahalı kare hemen, ucuz kare yavaş yavaş hesaba katılır: dilim çabuk küçülür, ağır ağır büyür.
    if (o.birim > 0) {
      const olculen = Math.max(0.1, sure - tabanMs) / o.birim;
      birimMs = Math.min(3, Math.max(0.003, olculen > birimMs ? birimMs * 0.4 + olculen * 0.6 : birimMs * 0.85 + olculen * 0.15));
    } else tabanMs = Math.min(8, tabanMs * 0.8 + sure * 0.2);
  };

  let ustHazir = false; // yazı tipi ve işaret atlası gelmeden üst katman çizilmez (yazılar bir kez, doğru tiple çıkar)
  function gerekli(kt, hareketli) {
    if (kt === ust && !ustHazir) return false;
    if (!kt.ev || kt.cizilen !== kt.surum) return true;
    if (kt.sabit) return false; // bütün haritayı örter; görünüm değişince yeniden çizilmez
    const { olc, bx, by } = yerlesim();
    const e = kt.ev;
    const oran = olc / e.olc;
    const sol = bx + (e.x0 - g.x) * olc;
    const ustKenar = by + (e.y0 - g.y) * olc;
    // Tuvalin örtmesi gereken alan: ekran ile harita çerçevesinin kesişimi.
    const [hx0, hy0] = [Math.max(0, bx + (gx - g.x) * olc), Math.max(0, by + (gy - g.y) * olc)];
    const [hx1, hy1] = [Math.min(W, bx + (gx + gw - g.x) * olc), Math.min(Y, by + (gy + gh - g.y) * olc)];
    if (sol > hx0 + 0.5 || ustKenar > hy0 + 0.5 || sol + e.gen * oran < hx1 - 0.5 || ustKenar + e.yuk * oran < hy1 - 0.5) return true;
    // Hareket sürerken yalnız ölçek çok değişince izlenir (siyasi boya yumuşaktır, daha geç; yazılar daha erken).
    if (hareketli) return kt === siyasi ? oran > 1.3 || oran < 0.77 : oran > 1.15 || oran < 0.87;
    if (e.W !== W || e.Y !== Y || Math.abs(oran - 1) > 0.004) return true;
    const [kx, ky] = [Math.abs(sol + e.payX), Math.abs(ustKenar + e.payY)];
    return kt === siyasi ? kx > e.payX * 0.5 || ky > e.payY * 0.5 : kx > 0.5 || ky > 0.5;
  }
  /** Çalışma tuvalini açar. Aktarımdan sonraki ilk çağrıda tarayıcı tuvalin belleğini ayırır (pahalı): tek başına bir adım. */
  function tuvaliAc(p, hedef, c, w, h) {
    if (hedef.__acik) c.restore();
    if (hedef.width !== w || hedef.height !== h) [hedef.width, hedef.height] = [w, h];
    else if (!p.taze) {
      // Aktarılmış tuval zaten boştur; silinmez (çizim yalnız değdiği yere dokunsun).
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, w, h);
    }
    p.taze = false;
    c.save();
    hedef.__acik = true;
  }
  function isBaslat(kt) {
    const { olc, bx, by } = kt.sabit ? { olc: 1, bx: 0, by: 0 } : yerlesim();
    const [payX, payY] = kt.sabit ? [0, 0] : [Math.round(W * kt.pay), Math.round(Y * kt.pay)];
    const [gen, yuk] = kt.sabit ? [gw, gh] : [Math.ceil(W) + 2 * payX, Math.ceil(Y) + 2 * payY];
    // Büyük ekranda tuval belleği sınırlı kalsın: piksel sayısı tavanı aşarsa tuval daha düşük yoğunlukta çizilir.
    const d = kt.sabit ? KABA_OLC : Math.min(dpr, Math.sqrt(kt.enCokPiksel / (gen * yuk)));
    const [pw, ph] = [Math.round(gen * d), Math.round(yuk * d)];
    const yogunluk = pw / gen; // tuval pikseli / CSS pikseli (iki eksende aynı)
    const n = Math.max(1, Math.min(6, Math.ceil((pw * ph) / kt.parcaPiksel)));
    while (kt.parcalar.length < n) kt.parcalar.push(parcaKur(kt));
    while (kt.parcalar.length > n) kt.parcalar.pop().goster.remove();
    const [x0, y0] = kt.sabit ? [gx, gy] : [g.x - (bx + payX) / olc, g.y - (by + payY) / olc];
    const ortak = { olc, dpr: yogunluk, payX, payY, W, Y, kaba: kt.sabit, lod: lodOf(olc), k: 1 / Math.max(0.35, Math.min(olc, 3)), gorunum: { x: g.x, y: g.y, olc, bx, by } };
    const adimlar = [];
    const dilimler = kt.parcalar.map((p, i) => {
      const [r0, r1] = [Math.max(0, Math.round((ph * i) / n) - (i ? kt.bindirme : 0)), Math.round((ph * (i + 1)) / n)];
      const hedef = (p.calisma ??= AKTARIM ? new OffscreenCanvas(pw, r1 - r0) : document.createElement("canvas"));
      const c = hedef.getContext("2d");
      const q = { ...ortak, c, x0, y0: y0 + r0 / yogunluk / olc, gen, yuk: (r1 - r0) / yogunluk };
      q.kutu = [Math.max(gx, q.x0), Math.max(gy, q.y0), Math.min(gx + gw, q.x0 + q.gen / olc), Math.min(gy + gh, q.y0 + q.yuk / olc)];
      adimlar.push([0, () => tuvaliAc(p, hedef, c, pw, r1 - r0), true]);
      for (const adim of kt.adimlar(q)) adimlar.push(adim);
      adimlar.push([
        0,
        () => {
          c.restore();
          hedef.__acik = false;
        },
      ]);
      return { p, q, hedef };
    });
    // ev: katmanın bütününün örttüğü alan (yeniden çizim gerekli mi sınaması bununla yapılır).
    kt.is = { ev: { olc, x0, y0, gen, yuk: ph / yogunluk, payX, payY, W, Y }, dilimler, adimlar, i: 0, aktarilan: 0, surum: kt.surum };
  }
  /** Bitmiş işin sıradaki parçasını görünen tuvale aktarır; son parçada iş kapanır. */
  function parcaAktar(kt) {
    const is = kt.is;
    const { p, q, hedef } = is.dilimler[is.aktarilan++];
    const { goster, sunum } = p;
    if (goster.width !== hedef.width || goster.height !== hedef.height) [goster.width, goster.height] = [hedef.width, hedef.height];
    const css = `${q.gen}px|${q.yuk}px`;
    if (p.css !== css) {
      p.css = css;
      goster.style.width = `${q.gen}px`;
      goster.style.height = `${q.yuk}px`;
    }
    if (AKTARIM) {
      sunum.transferFromImageBitmap(hedef.transferToImageBitmap());
      p.taze = true;
    } else {
      sunum.globalCompositeOperation = "copy";
      sunum.drawImage(hedef, 0, 0);
    }
    p.ev = { x0: q.x0, y0: q.y0, olc: q.olc };
    const { olc, bx, by } = yerlesim();
    katmanDonusumu(kt, olc, bx, by);
    if (is.aktarilan < is.dilimler.length) return false;
    kt.ev = is.ev;
    kt.cizilen = is.surum;
    kt.cizimSayisi++;
    kt.is = null;
    return true;
  }

  let animasyon = null; // düğme, klavye ve çift dokunma yakınlaştırması kısa bir geçişle yapılır
  const azHareket = () => Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const varilacak = () => animasyon?.son ?? g;
  function canlandir(hedef, sure = 180) {
    const son = sinirla(hedef);
    if (!W || azHareket() || sure <= 0) {
      animasyon = null;
      return gorunumVer(son, { hareket: false });
    }
    animasyon = { bas: { ...g }, son, t0: performance.now(), sure };
    iste();
  }
  function animasyonAdimi(simdi) {
    if (!animasyon) return;
    const { bas, son, t0, sure } = animasyon;
    const t = Math.min(1, Math.max(0, (simdi - t0) / sure));
    const e = 1 - (1 - t) ** 3;
    if (t >= 1) {
      animasyon = null;
      return gorunumVer(son);
    }
    // Genişlik geometrik, köşe genişliğe göre doğrusal ilerler: yakınlaştırmanın sabit noktası yerinde kalır.
    const w = bas.w * (son.w / bas.w) ** e;
    const u = Math.abs(son.w - bas.w) > 1e-6 ? (w - bas.w) / (son.w - bas.w) : e;
    gorunumVer({ x: bas.x + (son.x - bas.x) * u, y: bas.y + (son.y - bas.y) * u, w, h: (w * gh) / gw });
  }

  // Tek başına adımlar (tuval belleği ayırma, aktarım) görünümün değiştiği karede yapılmaz: o karede olay işleme,
  // dönüşümler ve döşeme güncellemesi de vardır; üst üste binince kare 50 ms'yi aşabiliyor (ölçümde: ilk teker
  // olayıyla aynı karede bellek ayırma, 62 ms). Sürekli harekette iş aç kalmasın diye en çok bu kadar kare ertelenir.
  const EN_COK_ERTELEME = 2;
  let ertelenen = 0;
  function kare() {
    kareId = 0;
    if (!W || !Y) return;
    const t0 = performance.now();
    animasyonAdimi(t0);
    const agirErtele = (gorunumKirli || dosemeKirli) && ertelenen < EN_COK_ERTELEME;
    let ertelendi = false;
    if (gorunumKirli) {
      gorunumKirli = false;
      donusumleriUygula();
      dosemeleriGuncelle();
    } else if (dosemeKirli) dosemeleriGuncelle();
    const hareketli = Boolean(animasyon) || t0 - sonHareket < DURULMA_MS;
    const butceMs = Math.max(EN_AZ_BUTCE_MS, HEDEF_KARE_MS - tabanMs);
    const kalan = butceMs / birimMs;
    // Tanı (yalnız ölçüm betiği açar: window.__htTani = []): karede yapılan işler ve süreleri.
    const tani = globalThis.__htTani ? { t: Math.round(t0), hareketli, isler: [] } : null;
    let tSon = tani ? performance.now() : 0;
    const not_ = (ne) => {
      const t = performance.now();
      if (t - tSon >= 1) tani.isler.push([Math.round((t - tSon) * 10) / 10, ne]);
      tSon = t;
    };
    if (tani) not_("görünüm");
    let yapilan = 0;
    let bekleyen = false;
    let doldu = false; // bu karede tek başına yapılması gereken bir iş (bellek ayırma, aktarım) yapıldı
    for (const kt of katmanlar) {
      if (kt.is && kt.is.surum !== kt.surum) kt.is = null; // içerik değişti: baştan
      if (doldu) {
        bekleyen ||= Boolean(kt.is) || gerekli(kt, hareketli);
        continue;
      }
      let basladi = false;
      if (!kt.is && gerekli(kt, hareketli)) {
        isBaslat(kt);
        basladi = true;
        if (tani) not_(`${kt.ad}: başlat`);
      }
      const is = kt.is;
      if (!is) continue;
      while (is.i < is.adimlar.length) {
        const [agirlik, ciz, yalniz] = is.adimlar[is.i];
        if (yalniz) {
          // Tek başına adım: karede başka çizim yoksa yapılır ve kare kapanır.
          if (yapilan > 0) break;
          if (agirErtele) {
            ertelendi = true;
            break;
          }
          ciz();
          if (tani) not_(`${kt.ad}#${is.i}: tuval aç`);
          is.i++;
          doldu = true;
          break;
        }
        if (yapilan > 0 ? yapilan + agirlik > kalan || performance.now() - t0 > butceMs : basladi && performance.now() - t0 > butceMs) break;
        ciz();
        if (tani) not_(`${kt.ad}#${is.i} (${Math.round(agirlik * 10) / 10}): ${String(ciz).replace(/\s+/g, " ").slice(0, 90)}`);
        is.i++;
        yapilan += agirlik;
      }
      if (is.i < is.adimlar.length || yapilan > 0) bekleyen = true; // aktarım, çizim yapılmayan bir sonraki karede
      else if (agirErtele) {
        ertelendi = true;
        bekleyen = true;
      } else if (!doldu) {
        // Aktarım kendi karesinde, parça parça (çizimin boyaması aktarıma binmesin).
        const bitti = parcaAktar(kt);
        doldu = true;
        if (!bitti) bekleyen = true;
        if (tani) not_(`${kt.ad}: aktar${bitti ? " (bitir)" : ""}`);
      }
    }
    ertelenen = ertelendi ? ertelenen + 1 : 0;
    olcum = { t0, birim: yapilan, tani, olcme: doldu };
    kanal.port2.postMessage(0);
    if (bekleyen || animasyon || dosemeKirli) return iste();
    if (hareketli) return; // durulma zamanlayıcısı yeniden çağırır
    if (katmanlar.some((kt) => gerekli(kt, false))) return iste();
    if (!ustHazir) return; // yazı tipi ve atlas bekleniyor
    capalariYerlestir();
    if (tani) not_("çapalar");
    kok.dataset.bosta = "1";
  }

  // ---------------------------------------------------------------- görünüm işlemleri
  const yakinlas = (carpan, merkez, sure) => {
    const v = varilacak();
    const m = merkez ?? { x: v.x + v.w / 2, y: v.y + v.h / 2 };
    const w = Math.max(enKucuk(), Math.min(gw, v.w / carpan));
    const oran = w / v.w;
    canlandir({ x: m.x - (m.x - v.x) * oran, y: m.y - (m.y - v.y) * oran, w, h: (w * gh) / gw }, sure);
  };
  const sifirla = () => canlandir({ x: gx, y: gy, w: gw, h: gh });

  // ---------------------------------------------------------------- fare, dokunma, klavye
  /** Ekran noktasındaki seçilebilir yer: İstanbul işareti, sonra il, sonra saray. */
  function isabet(cx, cy) {
    const { x, y } = noktaya(cx, cy);
    if (istanbulCapasi) {
      const [a, b, c2, e] = istanbulCapasi.__kutu();
      if (x >= a && x <= c2 && y >= b && y <= e) return { capa: istanbulCapasi, sec: () => olaylar.ulkeSec("bizans") };
    }
    for (const id of veri.bolgeSirasi) if (icinde(ilGeo[id], x, y)) return { capa: ilCapasi[id], sec: () => olaylar.ilSec(id) };
    for (const id of Object.keys(ulkeCapasi)) if (icinde(ulkeGeo[id], x, y)) return { capa: ulkeCapasi[id], sec: () => olaylar.ulkeSec(id) };
    return null;
  }
  // Dokunmatikte tek dokunuşla seçim kısa bir süre bekler: ikinci dokunuş gelirse çift dokunma yakınlaştırır ve seçim
  // iptal olur. Fare ve klavye anında seçer.
  let sonIsaretci = "mouse";
  let tekDokunma = 0;
  let tikYut = -1e9;
  const sec = (h) => {
    clearTimeout(tekDokunma);
    const yap = () => {
      capayiYerlestir(h.capa);
      h.sec();
    };
    if (sonIsaretci === "touch") tekDokunma = setTimeout(yap, CIFT_DOKUNMA_MS);
    else yap();
  };
  kok.addEventListener("click", (e) => {
    if (e.target !== kok || performance.now() - tikYut < 450) return;
    const h = isabet(e.clientX, e.clientY);
    if (h) sec(h);
  });

  // Sağ tık: ordu emri (il oyuncunun ordusunun gidebileceği bir hedefse). Tarayıcı menüsü yalnız haritada bastırılır.
  kok.addEventListener("contextmenu", (e) => {
    if (e.target !== kok || !olaylar.ilEmir) return;
    e.preventDefault();
    const { x, y } = noktaya(e.clientX, e.clientY);
    for (const id of veri.bolgeSirasi) {
      if (!icinde(ilGeo[id], x, y)) continue;
      capayiYerlestir(ilCapasi[id]);
      return void olaylar.ilEmir(id);
    }
  });

  // Fare ilin üstünde durunca ipucu (çapa haritanın altında kaldığı için üzerine gelme haritada sınanır).
  let fareZamani = 0;
  let fareKaresi = 0;
  let fareNoktasi = null;
  function fareUstunde(capa) {
    if (capa === fareCapasi) return;
    if (fareCapasi) delete fareCapasi.dataset.ipucuUstunde;
    clearTimeout(fareZamani);
    fareCapasi = capa;
    kok.style.cursor = capa ? "pointer" : "";
    ustKirlet();
    if (!capa) return void olaylar.ipucuBirak?.();
    capa.dataset.ipucuUstunde = "";
    olaylar.ipucuBirak?.();
    fareZamani = setTimeout(() => {
      if (fareCapasi !== capa) return;
      capayiYerlestir(capa);
      olaylar.ipucuGoster?.(capa);
    }, FARE_BEKLEME_MS);
  }

  kok.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      animasyon = null;
      yakinlas(e.deltaY < 0 ? 1.2 : 1 / 1.2, noktaya(e.clientX, e.clientY), 0);
      sonHareket = performance.now();
      clearTimeout(durulmaZamani);
      durulmaZamani = setTimeout(iste, DURULMA_MS + 20);
    },
    { passive: false },
  );
  kok.addEventListener("keydown", (e) => {
    if (e.target !== kok) return;
    const v = { ...varilacak() };
    const adim = v.w * 0.12;
    if (e.key === "ArrowLeft") v.x -= adim;
    else if (e.key === "ArrowRight") v.x += adim;
    else if (e.key === "ArrowUp") v.y -= adim;
    else if (e.key === "ArrowDown") v.y += adim;
    else if (e.key === "+" || e.key === "=") return (e.preventDefault(), yakinlas(1.4));
    else if (e.key === "-" || e.key === "_") return (e.preventDefault(), yakinlas(1 / 1.4));
    else if (e.key === "0") return (e.preventDefault(), sifirla());
    else return;
    e.preventDefault();
    canlandir(v, 120);
  });

  const parmak = new Map();
  let surukleme = null;
  let cimdik = null;
  let sonDokunma = null;
  let basiliZamani = 0;
  let uzunBasildi = false;
  kok.addEventListener("pointerdown", (e) => {
    if (e.target !== kok) return;
    sonIsaretci = e.pointerType;
    kutuyuOku();
    if (animasyon) {
      animasyon = null;
      gorunumVer(g);
    }
    fareUstunde(null);
    parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
    clearTimeout(basiliZamani);
    uzunBasildi = false;
    if (parmak.size === 1) {
      surukleme = { x: e.clientX, y: e.clientY, v: { ...g }, yol: 0 };
      // Dokunmatikte basılı tutunca ipucu (sabit); ardından gelen tık seçim yapmaz.
      if (e.pointerType !== "mouse")
        basiliZamani = setTimeout(() => {
          if (parmak.size !== 1 || !surukleme || surukleme.yol >= 6) return;
          const h = isabet(surukleme.x, surukleme.y);
          if (!h || !olaylar.ipucuSabitle) return;
          uzunBasildi = true;
          tikYut = performance.now() + 1e6;
          capayiYerlestir(h.capa);
          olaylar.ipucuSabitle(h.capa);
        }, BASILI_TUT_MS);
    }
    if (parmak.size === 2) {
      const [a, b] = [...parmak.values()];
      cimdik = { mesafe: Math.hypot(a.x - b.x, a.y - b.y), v: { ...g }, merkez: noktaya((a.x + b.x) / 2, (a.y + b.y) / 2) };
      surukleme = null;
    }
  });
  kok.addEventListener("pointermove", (e) => {
    if (!parmak.has(e.pointerId)) {
      // Fare düğmesiz geziniyor: üzerinde durulan yer (kare başına bir sınama).
      if (e.pointerType === "mouse" && e.target === kok && !fareKaresi) {
        fareNoktasi = [e.clientX, e.clientY];
        fareKaresi = requestAnimationFrame(() => {
          fareKaresi = 0;
          fareUstunde(isabet(...fareNoktasi)?.capa ?? null);
        });
      } else if (e.pointerType === "mouse") fareNoktasi = [e.clientX, e.clientY];
      return;
    }
    parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (cimdik && parmak.size === 2) {
      const [a, b] = [...parmak.values()];
      const mesafe = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
      const w = Math.max(enKucuk(), Math.min(gw, (cimdik.v.w * cimdik.mesafe) / mesafe));
      const oran = w / cimdik.v.w;
      const m = cimdik.merkez;
      gorunumVer({ x: m.x - (m.x - cimdik.v.x) * oran, y: m.y - (m.y - cimdik.v.y) * oran, w, h: (w * gh) / gw });
      return;
    }
    if (!surukleme) return;
    const dx = e.clientX - surukleme.x;
    const dy = e.clientY - surukleme.y;
    surukleme.yol = Math.max(surukleme.yol, Math.hypot(dx, dy));
    if (surukleme.yol < 6) return;
    clearTimeout(basiliZamani);
    kok.classList.add("suruklenir");
    const { olc } = yerlesim(surukleme.v);
    gorunumVer({ ...surukleme.v, x: surukleme.v.x - dx / olc, y: surukleme.v.y - dy / olc });
  });
  const birak = (e) => {
    if (!parmak.has(e.pointerId)) return;
    parmak.delete(e.pointerId);
    clearTimeout(basiliZamani);
    if (parmak.size < 2) cimdik = null;
    if (parmak.size) return;
    const surukledi = Boolean(surukleme && surukleme.yol >= 6);
    // Sürüklemenin ya da basılı tutmanın sonunda tıklama sayılmasın.
    if (surukledi || uzunBasildi) tikYut = performance.now();
    // Çift dokunma: yakınlaştır.
    if (e.type === "pointerup" && e.pointerType !== "mouse" && !surukledi && !uzunBasildi) {
      const simdi = performance.now();
      if (sonDokunma && simdi - sonDokunma.t < CIFT_DOKUNMA_MS && Math.hypot(e.clientX - sonDokunma.x, e.clientY - sonDokunma.y) < 30) {
        sonDokunma = null;
        surukleme = null;
        // İlk dokunuşun bekleyen seçimi ve bu dokunuşun tıklaması iptal: çift dokunma yalnız yakınlaştırır.
        clearTimeout(tekDokunma);
        tikYut = simdi;
        return yakinlas(2, noktaya(e.clientX, e.clientY));
      }
      sonDokunma = { t: simdi, x: e.clientX, y: e.clientY };
    }
    surukleme = null;
    kok.classList.remove("suruklenir");
  };
  kok.addEventListener("pointerup", birak);
  kok.addEventListener("pointercancel", birak);
  kok.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse") return;
    birak(e);
    fareUstunde(null);
  });
  kok.addEventListener("dblclick", (e) => {
    e.preventDefault();
    if (sonIsaretci !== "mouse" || e.target !== kok) return; // dokunmatikte çift dokunma pointerup'ta işlendi
    yakinlas(2, noktaya(e.clientX, e.clientY));
  });

  // ---------------------------------------------------------------- ölçü ve engel kutuları (düzen yalnız burada okunur)
  const engelOgeleri = [not, ilKarti, gucler, kipNotu, ...(kap.parentElement?.querySelectorAll(".harita-modlari, .harita-yakinlik, .v2-harita-kipler, .v2-harita-yakinlik") ?? [])];
  let kutuImzasi = "";
  let darMi = darEkran();
  function olcuOku() {
    const r = kutuyuOku();
    const yeniDpr = Math.min(window.devicePixelRatio || 1, EN_COK_DPR);
    if ((window.devicePixelRatio || 1) !== gdpr) {
      gdpr = window.devicePixelRatio || 1;
      dosemeleriSifirla();
      gorunumKirli = true;
    }
    if (r.width !== W || r.height !== Y || yeniDpr !== dpr) {
      [W, Y, dpr] = [r.width, r.height, yeniDpr];
      gorunumKirli = true;
    }
    if (darMi !== darEkran()) {
      darMi = darEkran();
      ustKirlet();
    }
    const kutular = [];
    for (const el of engelOgeleri) {
      const b = el.getBoundingClientRect();
      if (b.width && b.height) kutular.push({ l: r2(b.left - r.left), t: r2(b.top - r.top), r: r2(b.right - r.left), b: r2(b.bottom - r.top) });
    }
    const imza = JSON.stringify(kutular);
    if (imza !== kutuImzasi) {
      kutuImzasi = imza;
      sayfaKutulari = kutular;
      ustKirlet();
    }
    iste();
  }
  const gozlem = new ResizeObserver(olcuOku);
  gozlem.observe(kap);
  for (const el of engelOgeleri) gozlem.observe(el);

  // ---------------------------------------------------------------- canlı katman
  /*
   * Haritanın üstünde ekran boyunda hafif bir tuval. Saat akarken harita kıpırdar:
   *   - Yürüyen ordular (bütün şehzadelerin) kendi ilinde değil, yolda çizilir; günün payıyla kayar, ardında toz kalkar.
   *     Oyuncuyla ilgisiz yürüyüşün kalan yolu da kesikli çizgiyle görünür (rakibin nereye gittiği okunur).
   *   - İl düşünce yeni sahibinin renginde halka yayılır, sancağı dikilir; savaşta kılıçlar çakışır, kıvılcım saçılır;
   *     akın ve yağmada kor, isyanda kızıl halka; kuşatılan il nabız atar.
   * Efektler günlüğe yeni düşen, oyuncunun görebildiği kayıtlardan çıkar (yükleme ya da yeni oyun efekt patlatmaz).
   * Katman durumu değiştirmez ve tıklanmaz; yalnız bir şey kıpırdarken kare ister. Az hareket tercihinde yürüyen ordu
   * yerinde durur (günün payıyla), efekt ve nabız çizilmez.
   */
  const CANLI_SURE = { fetih: 1900, muharebe: 2300, akin: 1900, isyan: 2100, isaret: 1700 };
  const CANLI_EN_COK_EFEKT = 12;
  const CANLI_EFEKT_OLC = 1.35; // efektler ordu işaretinden iri: kalabalık haritada göz kaçırmasın
  const CANLI_GECIKME_GUN = 3; // daha eski kayıtlar (yükleme, toplu haber) haritada patlamaz
  const CANLI_KARE_MS = 33; // yalnız yürüyüş ve nabız varken ~30 kare/sn yeter
  const KOR = "#d8742a";
  const KIZIL = "#b3261e";
  const azHareketTercihi = () => azHareket() || document.documentElement.dataset.hareket === "az";
  const kosul = (x) => Math.max(0, Math.min(1, x));
  const yavaslayan = (x) => 1 - (1 - x) ** 3;

  /** Günlük kaydının haritadaki efekti: [tür, il, kim] ya da null. */
  function kayitEfekti(g) {
    const il = g.veri?.bolge ?? g.veri?.rapor?.bolge ?? null;
    if (!il || !H.iller[il]) return null;
    if (g.tip === "il_dustu" || g.tip === "disguc_fetih") return ["fetih", il, g.kim];
    if (g.tip === "sefer" || g.tip === "hucum") return ["muharebe", il, g.kim];
    if (g.tip === "disguc_akin" || g.tip === "capul") return ["akin", il, g.kim];
    if (g.tip === "isyan") return ["isyan", il, g.kim];
    return null;
  }

  function efektEkle(tur, il, kim, gecikme = 0) {
    const [x, y] = merkezNoktasi(il);
    canli.efekt.push({ tur, il, kim, x, y, t0: performance.now() + gecikme, sure: CANLI_SURE[tur] });
    while (canli.efekt.length > CANLI_EN_COK_EFEKT) canli.efekt.shift();
  }

  function canliGuncelle(durum) {
    const oncekiGun = canli.gun;
    canli.durum = durum;
    canli.gun = durum.gun ?? durum.tur ?? 0;
    // Yeni günlük kayıtları: oyun ilerlediyse (yükleme ya da yeni oyun değil) efekt olur.
    const gunluk = durum.gunluk ?? [];
    const ilerledi = canli.gunlukBoyu >= 0 && gunluk.length >= canli.gunlukBoyu && canli.gun >= oncekiGun && canli.gun - oncekiGun <= 30;
    if (ilerledi && !azHareketTercihi()) {
      const yerler = new Set();
      for (const g of gunluk.slice(canli.gunlukBoyu)) {
        if (g.gizli && g.kim !== durum.oyuncu) continue;
        if ((g.g ?? canli.gun) < canli.gun - CANLI_GECIKME_GUN) continue;
        const e = kayitEfekti(g);
        if (!e) continue;
        const [tur, il, kim] = e;
        // Aynı ilde savaştan sonra fetih: sancak kılıçlar çakıştıktan sonra dikilir.
        const gecikme = tur === "fetih" && yerler.has(`muharebe:${il}`) ? 700 : 0;
        if (yerler.has(`${tur}:${il}`)) continue;
        yerler.add(`${tur}:${il}`);
        efektEkle(tur, il, kim, gecikme);
      }
      // Günlüğe "il düştü" diye yazılmayan el değiştirme (meydan savaşıyla alınan merkez, teslim): sahip farkından.
      for (const id of veri.bolgeSirasi) {
        const yeni = durum.bolgeler[id]?.sahip ?? null;
        if (!yeni || yeni === canli.sahip[id] || !H.iller[id] || yerler.has(`fetih:${id}`)) continue;
        yerler.add(`fetih:${id}`);
        efektEkle("fetih", id, yeni, yerler.has(`muharebe:${id}`) ? 700 : 0);
      }
    }
    canli.sahip = Object.fromEntries(veri.bolgeSirasi.map((id) => [id, durum.bolgeler[id]?.sahip ?? null]));
    canli.gunlukBoyu = gunluk.length;
    canli.yuruyus = [];
    for (const p of veri.sehzadeSirasi) {
      const x = durum.sehzadeler[p];
      const y = x?.yuruyus;
      if (!x?.hayatta || !y?.nereden || !H.iller[y.nereden] || !H.iller[y.hedef]) continue;
      const [x1, y1] = merkezNoktasi(y.nereden);
      const [x2, y2] = merkezNoktasi(y.hedef);
      const cikis = y.cikis ?? canli.gun;
      const varis = Math.max(cikis + 1, y.varis ?? cikis + 1);
      // Oyuncunun ordusunun ya da oyuncunun iline yürüyenin oku üst katmanda zaten var; ötekilerin yolu burada çizilir.
      const okVar = p === durum.oyuncu || durum.bolgeler[y.hedef]?.sahip === durum.oyuncu;
      canli.yuruyus.push({ p, x1, y1, x2, y2, cikis, varis, asker: Math.round(x.asker), oyuncu: p === durum.oyuncu, yol: !okVar });
    }
    canli.kusatma = Object.keys(durum.kusatmalar ?? {}).filter((il) => H.iller[il]).map((il) => merkezNoktasi(il));
    canli.kirli = true;
    canliIste();
  }

  function canliIste() {
    if (!canli.kare) canli.kare = requestAnimationFrame(canliKare);
  }

  function canliKare(t) {
    canli.kare = 0;
    if (!canliTuval.isConnected || !W || !Y) return;
    const z = zaman?.() ?? null;
    const akiyor = Boolean(z?.akiyor);
    const az = azHareketTercihi();
    canli.efekt = canli.efekt.filter((e) => t - e.t0 < e.sure);
    if (az) canli.efekt.length = 0;
    const kipirdiyor = canli.efekt.length > 0 || (akiyor && (canli.yuruyus.length > 0 || (!az && canli.kusatma.length > 0)));
    const gorunumOynuyor = Boolean(animasyon) || t - sonHareket < DURULMA_MS + 40;
    const seyrek = !canli.efekt.length && !gorunumOynuyor && !canli.kirli && t - canli.sonCizim < CANLI_KARE_MS;
    if (!seyrek) {
      canliCiz(t, z, az);
      canli.sonCizim = t;
      canli.kirli = false;
    }
    if (kipirdiyor || gorunumOynuyor) canli.kare = requestAnimationFrame(canliKare);
  }

  function canliCiz(t, z, az) {
    const pw = Math.max(1, Math.round(W * dpr));
    const ph = Math.max(1, Math.round(Y * dpr));
    if (canliTuval.width !== pw || canliTuval.height !== ph) {
      canliTuval.width = pw;
      canliTuval.height = ph;
      canliTuval.style.width = `${W}px`;
      canliTuval.style.height = `${Y}px`;
    }
    const c = canliC;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, pw, ph);
    const durum = canli.durum;
    if (!durum) return;
    const { olc, bx, by } = yerlesim();
    const sc = olc / Math.max(0.35, Math.min(olc, 3)); // işaretlerin ekrandaki ölçeği (üst katmandaki gibi)
    const ekran = (x, y) => [bx + (x - g.x) * olc, by + (y - g.y) * olc];
    const gorunur = (sx, sy, pay = 90) => sx > -pay && sx < W + pay && sy > -pay && sy < Y + pay;
    const yer = (sx, sy, o = sc) => c.setTransform(dpr * o, 0, 0, dpr * o, sx * dpr, sy * dpr);
    const kagit = css(J["renk-kagit"]);
    const murekkep = css(J["renk-murekkep"]);
    const yaldiz = css(YALDIZ);
    const gun = z?.gun ?? canli.gun;
    const akiyor = Boolean(z?.akiyor);
    c.lineJoin = "round";
    c.lineCap = "round";

    // Kuşatma nabzı: saat akarken kuşatılan ilin halkası dışa doğru atar.
    if (akiyor && !az) {
      const ph_ = (t % 1400) / 1400;
      for (const [x, y] of canli.kusatma) {
        const [sx, sy] = ekran(x, y);
        if (!gorunur(sx, sy)) continue;
        yer(sx, sy);
        c.globalAlpha = 0.55 * (1 - ph_);
        c.beginPath();
        c.arc(0, 0, 14 + 16 * yavaslayan(ph_), 0, Math.PI * 2);
        c.lineWidth = 2.4;
        c.strokeStyle = css(J["renk-sangar"]);
        c.stroke();
      }
    }

    // Yürüyen ordular.
    for (const y of canli.yuruyus) {
      const f = kosul((gun - y.cikis) / (y.varis - y.cikis));
      const [ax, ay] = ekran(y.x1, y.y1);
      const [bx2, by2] = ekran(y.x2, y.y2);
      const [sx, sy] = [ax + (bx2 - ax) * f, ay + (by2 - ay) * f];
      const rc = css(renk(y.p));
      if (y.yol) {
        // Kalan yol: kesikli çizgi, varışta küçük ok.
        yer(0, 0, 1);
        c.globalAlpha = 0.75;
        c.setLineDash([7 * sc, 5 * sc]);
        c.lineDashOffset = akiyor && !az ? -((t / 60) % (12 * sc)) : 0;
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(bx2, by2);
        c.lineWidth = 4 * sc;
        c.strokeStyle = kagit;
        c.stroke();
        c.lineWidth = 2 * sc;
        c.strokeStyle = rc;
        c.stroke();
        c.setLineDash([]);
        c.lineDashOffset = 0;
      }
      if (!gorunur(sx, sy)) continue;
      const yon = Math.atan2(by2 - ay, bx2 - ax);
      const yuruyor = akiyor && !az && f < 1;
      // Toz: ordunun ardında, yürüyüş yönünün tersinde sönen küçük bulutlar.
      if (yuruyor) {
        for (let i = 0; i < 3; i++) {
          const a = ((t / 520 + i / 3) % 1 + 1) % 1;
          const geri = (8 + 16 * a) * sc;
          yer(sx - Math.cos(yon) * geri, sy - Math.sin(yon) * geri + 2 * sc);
          c.globalAlpha = 0.32 * (1 - a);
          c.beginPath();
          c.arc(0, 0, 3 + 4 * a, 0, Math.PI * 2);
          c.fillStyle = "#b79f74";
          c.fill();
        }
      }
      const salinim = yuruyor ? Math.sin(t / 110) * 1.3 : 0;
      yer(sx, sy);
      c.translate(0, -22 + salinim);
      c.globalAlpha = 1;
      c.fillStyle = rc;
      c.fill(KALKAN);
      c.lineWidth = 1.4;
      c.strokeStyle = kagit;
      c.stroke(KALKAN);
      sancakIsareti(c, G.GUC[y.p]?.sancak ?? y.p, -8, -10, 16, kagit);
      c.beginPath();
      yuvarlakKutu(c, -11, 12, 22, 11, 2);
      c.fillStyle = kagit;
      c.fill();
      c.lineWidth = y.oyuncu ? 1.6 : 0.8;
      c.strokeStyle = y.oyuncu ? css(J["renk-yaldiz-koyu"]) : murekkep;
      c.stroke();
      const yazi = sayi(y.asker);
      yaziCiz(c, yazi, -yaziGenisligi(yazi, 9.5, 0, "govde600") / 2, 20.6, 9.5, 0, murekkep, null, 0, true);
    }

    // Efektler.
    for (const e of canli.efekt) {
      const ph_ = (t - e.t0) / e.sure;
      if (ph_ < 0) continue;
      const [sx, sy] = ekran(e.x, e.y);
      if (!gorunur(sx, sy, 120)) continue;
      const rc = e.kim ? css(renk(e.kim)) : murekkep;
      const eo = sc * CANLI_EFEKT_OLC;
      const halka = (r0, r1, a, gen, renk_, gec = 0) => {
        const q = kosul((ph_ - gec) / (1 - gec));
        if (q <= 0 || q >= 1) return;
        c.globalAlpha = a * (1 - q);
        c.beginPath();
        c.arc(0, 0, r0 + (r1 - r0) * yavaslayan(q), 0, Math.PI * 2);
        c.lineWidth = gen;
        c.strokeStyle = renk_;
        c.stroke();
      };
      yer(sx, sy, eo);
      if (e.tur === "fetih") {
        c.globalAlpha = 0.45 * (1 - ph_) ** 2;
        c.beginPath();
        c.arc(0, 0, 20, 0, Math.PI * 2);
        c.fillStyle = rc;
        c.fill();
        halka(12, 70, 0.95, 4, kagit);
        halka(12, 70, 0.95, 2.6, rc);
        halka(10, 48, 0.8, 2, rc, 0.28);
        // Sancak dikilir: kalkan büyüyerek iner, durur, sonra söner.
        const buyume = ph_ < 0.22 ? 1.25 * yavaslayan(ph_ / 0.22) : ph_ < 0.32 ? 1.25 - 0.25 * ((ph_ - 0.22) / 0.1) : 1;
        c.globalAlpha = ph_ > 0.7 ? 1 - (ph_ - 0.7) / 0.3 : 1;
        c.translate(0, -30 - 10 * (1 - kosul(ph_ / 0.22)));
        c.scale(buyume, buyume);
        c.fillStyle = rc;
        c.fill(KALKAN);
        c.lineWidth = 1.6;
        c.strokeStyle = yaldiz;
        c.stroke(KALKAN);
        sancakIsareti(c, G.GUC[e.kim]?.sancak ?? e.kim, -8, -10, 16, kagit);
      } else if (e.tur === "muharebe") {
        halka(10, 56, 0.9, 3, rc);
        // Kıvılcımlar.
        const q = yavaslayan(kosul(ph_ / 0.7));
        c.globalAlpha = 1 - kosul(ph_ / 0.7);
        c.lineWidth = 2;
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2 + 0.3;
          const [r0, r1] = [12 + 26 * q, 18 + 34 * q];
          c.beginPath();
          c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
          c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
          c.strokeStyle = i % 2 ? yaldiz : KIZIL;
          c.stroke();
        }
        // Çaprazlanan kılıçlar: önce açılıp çarpışır, sonra söner.
        const kapan = kosul(ph_ / 0.18);
        const aci = (Math.PI / 4) * (0.35 + 0.65 * yavaslayan(kapan));
        const titre = ph_ > 0.18 && ph_ < 0.3 ? Math.sin(t / 18) * 1.5 : 0;
        c.globalAlpha = ph_ > 0.75 ? 1 - (ph_ - 0.75) / 0.25 : 1;
        c.translate(titre, -4);
        c.scale(1.1, 1.1);
        for (const yon of [-1, 1]) {
          c.save();
          c.rotate(yon * aci);
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(0, 12);
          c.lineTo(0, -14);
          c.lineWidth = 4.4;
          c.strokeStyle = murekkep;
          c.stroke();
          c.lineWidth = 2;
          c.strokeStyle = "#e9e4d6";
          c.stroke();
          c.beginPath();
          c.moveTo(-5, 7);
          c.lineTo(5, 7);
          c.lineWidth = 2.6;
          c.strokeStyle = yaldiz;
          c.stroke();
          c.restore();
        }
      } else if (e.tur === "akin") {
        halka(8, 50, 0.9, 3.2, KOR);
        halka(8, 34, 0.7, 2, KIZIL, 0.25);
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2;
          const q = kosul((ph_ - i * 0.04) / 0.8);
          c.globalAlpha = 0.85 * (1 - q);
          c.beginPath();
          c.arc(Math.cos(a) * (8 + 14 * q), Math.sin(a) * (8 + 14 * q) - 22 * q, 2.4 * (1 - q * 0.5), 0, Math.PI * 2);
          c.fillStyle = i % 2 ? KOR : yaldiz;
          c.fill();
        }
      } else if (e.tur === "isyan") {
        halka(10, 46, 0.95, 3.4, KIZIL);
        halka(10, 46, 0.8, 2.4, KIZIL, 0.35);
      } else if (e.tur === "isaret") {
        halka(8, 40, 1, 3, yaldiz);
        halka(8, 40, 0.9, 3, yaldiz, 0.4);
      }
    }
    c.globalAlpha = 1;
    c.setTransform(1, 0, 0, 1, 0, 0);
  }

  // ---------------------------------------------------------------- yazı tipi ve ilk resimler
  const ilkResimler = [T.atlas.dosya, ...isaretler.flatMap((i) => (i.cizim ? [i.cizim.dosya] : i.dosya ? [i.dosya] : []))];
  const hazirlik = Promise.all([
    document.fonts?.load?.(`13px "Fetret Harita"`, "İş").catch(() => {}),
    document.fonts?.load?.(`600 10px "Spectral"`, "0A").catch(() => {}),
    ...[...new Set(ilkResimler)].map((dosya) => (resim(dosya), resimler.get(dosya).soz)),
  ]);
  const ustuAc = () => {
    ustHazir = true;
    ustKirlet();
  };
  Promise.race([hazirlik, new Promise((tamam) => setTimeout(tamam, 1500))]).then(ustuAc);
  hazirlik.then(ustuAc);
  // Kara süslerinin resimleri ilk çizimi bekletmez: hepsi inince üst katman bir kez yenilenir.
  hazirlik
    .then(() => Promise.all([...new Set(karaSusleri.map((d) => d.dosya))].map((dosya) => (resim(dosya, () => {}), resimler.get(dosya).soz))))
    .then(() => {
      susHazir = true;
      ustKirlet();
    });
  document.fonts?.addEventListener?.("loadingdone", ustKirlet);

  /** Testler için çizilenlerin dökümü: yazılar (kutusu ve görünürlüğüyle), işaretler, ordular, sınır türleri, il boyaları. */
  function sahne() {
    const { olc, bx, by } = yerlesim();
    const lod = lodOf(olc);
    const k = 1 / Math.max(0.35, Math.min(olc, 3));
    const ekran = (x, y) => [r2(bx + (x - g.x) * olc), r2(by + (y - g.y) * olc)];
    const kutuEkrani = (b) => (b ? [...ekran(b.x, b.y), ...ekran(b.x2, b.y2)] : null);
    const isaretKutusu = (i) => [...ekran(i.x + i.kutu[0] * k, i.y + i.kutu[1] * k), ...ekran(i.x + i.kutu[2] * k, i.y + i.kutu[3] * k)];
    const isaretHam = (i) => [r2(i.x + i.kutu[0] * k), r2(i.y + i.kutu[1] * k), r2(i.x + i.kutu[2] * k), r2(i.y + i.kutu[3] * k)];
    return {
      gorunum: { ...g, olc, W, Y, dpr, lod },
      bosta: kok.dataset.bosta === "1",
      mod: sonSecenek.mod,
      secili: sonSecenek.seciliIl,
      vurgu,
      katmanlar: Object.fromEntries(katmanlar.map((kt) => [kt.ad, { cizim: kt.cizimSayisi, olc: kt.ev?.olc ?? null, parca: kt.parcalar.length, piksel: kt.parcalar.reduce((t, p) => t + p.goster.width * p.goster.height, 0) }])),
      doseme: { duzey: dosemeGorunum?.L ?? null, sayi: dosemeler.size, eksik: [...dosemeler.values()].filter((d) => !d.hazir && !d.bozuk).length + (dosemeGorunum?.istenmeyen ?? 0) },
      yerlesim: sonYerlesim,
      yazilar: [...etiketler, ...gucYazilari].map((e) => ({
        tur: e.tur,
        metin: e.metin,
        ek: e.ekMetin ?? "",
        il: e.il ?? null,
        guc: e.guc ?? null,
        lod: e.lodEtkin ?? e.lod,
        oncelik: e.oncelik,
        boy: e.cizim?.fe ?? e.boy,
        gorunur: Boolean(e.gorunur),
        kutu: e.gorunur ? kutuEkrani(e.kutu) : null,
        ham: e.gorunur ? e.kutu : null,
        genislik: e.tur === "guc" ? null : genislik(e),
      })),
      kilavuz: kilavuzlar.length,
      susler: karaSusleri.map((d) => ({ r: d.r, ad: d.ad, gorunur: susHazir && d.gorunur, ham: [d.x, d.y, d.x + d.w, d.y + d.h], kutu: [...ekran(d.x, d.y), ...ekran(d.x + d.w, d.y + d.h)] })),
      isaretler: isaretler.map((i) => ({ tur: i.tur, il: i.il ?? null, guc: i.guc ?? null, vinyet: i.vinyet ?? null, kale: i.kale ?? null, bayrak: Boolean(i.bayrak && i.bayrakRenk), metin: i.metin ?? null, gorunur: !isaretGizli(i, lod, olc), kutu: isaretKutusu(i), ham: isaretHam(i) })),
      ahitler: ahitIsaretleri.map((o) => ({ q: o.q, kalan: o.kalan, ittifak: o.ittifak, sinir: [sinirGeo[o.sinir].a, sinirGeo[o.sinir].b], kutu: isaretKutusu(o), ham: isaretHam(o) })),
      ordular: orduIsaretleri.map((o) => ({ tur: o.tur, il: o.il ?? null, saray: o.saray ?? null, p: o.p ?? o.kim ?? null, asker: o.asker ?? null, oran: o.oran ?? null, kutu: isaretKutusu(o), ham: isaretHam(o), yolda: Boolean(o.yolda) })),
      sinirlar: SM ? SM.sinir.map((s, i) => ({ a: sinirGeo[i].a, b: sinirGeo[i].b, tur: s.tur, benim: s.benim, yaklasik: Boolean(sinirGeo[i].yaklasik), bant: s.bant.map(Boolean) })) : [],
      iller: SM ? Object.fromEntries(veri.bolgeSirasi.map((id) => [id, { ...SM.il[id], ek: ilYazisi[id].ek.metin, hedef: UM.il[id][5], tehdit: UM.il[id][6] }])) : {},
      altin: UM?.altin.length ?? 0,
      yuruyus: UM?.yuruyus ?? [],
      konuk: UM?.konuk ?? [],
      engeller: sayfaKutulari,
      canli: {
        yuruyus: canli.yuruyus.map((y) => ({ p: y.p, yol: y.yol, cikis: y.cikis, varis: y.varis })),
        efekt: canli.efekt.map((e) => `${e.tur}:${e.il}`),
        kusatma: canli.kusatma.length,
        tuval: [canliTuval.width, canliTuval.height],
      },
    };
  }
  kok.__sahne = sahne;

  olcuOku();
  return {
    /**
     * Dar ekranda açılış görünümü: 1,5 kat yakın. Önce oyuncunun ülkesi (illerinin tamamı, kenar payıyla) ekrana sığar;
     * iki payitaht (Edirne, Bursa) yer kaldıkça görünür ("Edirne kimin, Bursa kimin" ilk bakışta). Eskiden görünüm üç
     * noktanın tam ortasını alıyordu: ülkesi doğuda olan oyuncunun (Mehmed) illeri ve adı ekranın kenarında kesiliyordu.
     * `iller`: oyuncunun illeri; yoksa (sürgün, rehine) yalnız `il`.
     */
    darEkranAcilisi: (il, iller = null) => {
      const nokta = (id) => H.iller[id]?.etiket ?? null;
      const ulke = (iller?.length ? iller : [il]).map(nokta).filter(Boolean);
      const hepsi = [...veri.bolgeSirasi.filter((id) => veri.bolge[id]?.payitaht).map(nokta).filter(Boolean), ...ulke];
      if (!hepsi.length) return;
      const w = gw / 1.5;
      const h = (w * gh) / gw;
      // Ekranda görünen dünya parçası: en sığar (yerlesim), boy ekranın oranı kadar uzar ya da kısalır.
      const gorunenBoy = W && Y ? Math.max(h, (w * Y) / W) : h;
      const pay = w * 0.1;
      // Bir eksende orta: bütün noktaların ortası; ülke kenar payıyla içeride kalacak kadar kaydırılır.
      const orta = (eksen, boy) => {
        const tum = hepsi.map((n) => n[eksen]);
        const ic = ulke.map((n) => n[eksen]);
        const [a, b] = [Math.min(...ic), Math.max(...ic)];
        let c = (Math.min(...tum) + Math.max(...tum)) / 2;
        if (b - a >= boy - 2 * pay) return (a + b) / 2;
        if (b > c + boy / 2 - pay) c = b - boy / 2 + pay;
        if (a < c - boy / 2 + pay) c = a + boy / 2 - pay;
        return c;
      };
      const cx = ulke.length ? orta(0, w) : (Math.min(...hepsi.map((n) => n[0])) + Math.max(...hepsi.map((n) => n[0]))) / 2;
      const cy = ulke.length ? orta(1, gorunenBoy) : (Math.min(...hepsi.map((n) => n[1])) + Math.max(...hepsi.map((n) => n[1]))) / 2;
      animasyon = null;
      gorunumVer({ x: cx - w / 2, y: cy - h / 2, w, h }, { hareket: false });
    },
    guncelle,
    yakinlas: (carpan) => yakinlas(carpan),
    sifirla,
    odakla: (il) => {
      const [x, y] = H.iller[il].etiket;
      const v = varilacak();
      if (v.w >= gw) return;
      canlandir({ ...v, x: x - v.w / 2, y: y - v.h / 2 });
    },
    /** Haberin yeri: harita ili ortaya alır (uzaksa iki kat yaklaşır) ve ilde yaldız halka atar. */
    goster: (il) => {
      if (!H.iller[il]) return;
      const [x, y] = H.iller[il].etiket;
      const v = varilacak();
      const w = Math.max(enKucuk(), Math.min(v.w, gw / 2));
      const h = (w * gh) / gw;
      canlandir({ x: x - w / 2, y: y - h / 2, w, h }, 320);
      if (!azHareketTercihi()) efektEkle("isaret", il, null, 250);
      canliIste();
    },
    /** Saat başladı ya da durdu: canlı katman kare istemeye başlar ya da son kareyi çizip durur. */
    zamanDegisti: () => {
      canli.kirli = true;
      canliIste();
    },
    sahne,
  };
}
