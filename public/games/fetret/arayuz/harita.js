// FETRET arayüzü: minyatür üsluplu SVG harita. Geometri veri/harita.json'dan gelir; burada yalnız çizim vardır.
import { s, bosalt, sayi, doldur } from "./parcalar.js";
import { ilGeliri } from "../motor/durum.js";
import { kusatmaSuresi } from "../motor/savas.js";

export const HARITA_MODLARI = [
  { id: "siyasi", ad: "Siyasi", aciklama: "İller sahibinin rengiyle boyanır." },
  { id: "sadakat", ad: "Sadakat", aciklama: "İlin beyi sana ne kadar bağlı? Kırmızı soğuk, yeşil sadık." },
  { id: "gelir", ad: "Gelir", aciklama: "İlin vergi geliri; yıkım geliri düşürür." },
  { id: "kale", ad: "Kale", aciklama: "Sur düzeyi, huzursuzluk ve kuşatmalar." },
];

const KAGIT = "#e9d9b4";
const DIS_GUC_RENGI = { bizans: "#7a4a8c", eflak: "#8c6a3f", sirbistan: "#5f7f8c" };

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** İki rengi karıştırır (t: 0 ilk renk, 1 ikinci renk). */
export function karistir(a, b, t) {
  const [x, y] = [rgb(a), rgb(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

function olcek(deger, duraklar) {
  // duraklar: [[deger, renk], ...] artan sırada
  if (deger <= duraklar[0][0]) return duraklar[0][1];
  for (let i = 1; i < duraklar.length; i++) {
    if (deger <= duraklar[i][0]) {
      const [a, ra] = duraklar[i - 1];
      const [b, rb] = duraklar[i];
      return karistir(ra, rb, (deger - a) / (b - a));
    }
  }
  return duraklar.at(-1)[1];
}

function sancak(renk, yazi, kucuk = false) {
  const g = s("g", { class: "sancak" });
  const k = kucuk ? 0.8 : 1;
  g.append(
    s("line", { x1: 0, y1: 2, x2: 0, y2: -24 * k, class: "sancak-direk" }),
    s("path", { d: `M0 ${-24 * k} L${20 * k} ${-20 * k} L${14 * k} ${-16 * k} L${20 * k} ${-12 * k} L0 ${-10 * k} Z`, fill: renk, class: "sancak-bez" }),
    s("circle", { cx: 0, cy: -25 * k, r: 2, class: "sancak-alem" }),
  );
  if (yazi !== null && yazi !== undefined) {
    g.append(s("rect", { x: 3, y: -8 * k, width: String(yazi).length * 6.4 + 7, height: 12, rx: 3, class: "sancak-kutu" }), s("text", { x: 6.5, y: 1.4 - 8 * k + 8, class: "sancak-yazi" }, yazi));
  }
  return g;
}

function sehirSimgesi(payitaht) {
  const g = s("g", { class: payitaht ? "sehir sehir-payitaht" : "sehir" });
  if (payitaht) {
    // Kubbeli taht şehri: iki kule arasında kubbe.
    g.append(
      s("path", { d: "M-9 3 V-5 H-6 V-8 H-4 V-5 H-3 C-3 -11 3 -11 3 -5 H4 V-8 H6 V-5 H9 V3 Z", class: "sehir-govde" }),
      s("circle", { cx: 0, cy: -11.5, r: 1.6, class: "sehir-alem" }),
      s("path", { d: "M-1.6 3 V-1.2 a1.6 1.6 0 0 1 3.2 0 V3 Z", class: "sehir-kapi" }),
    );
  } else {
    g.append(s("path", { d: "M-5 3 V-3 H-3.5 V-5 H-1.5 V-3 H1.5 V-5 H3.5 V-3 H5 V3 Z", class: "sehir-govde" }), s("path", { d: "M-1.2 3 V-0.4 a1.2 1.2 0 0 1 2.4 0 V3 Z", class: "sehir-kapi" }));
  }
  return g;
}

/** İstanbul: surlu, kubbeli şehir. Bizans şeridi haritada çok küçük kaldığı için şehir ayrıca işaretlenir. */
function istanbulSimgesi() {
  return s(
    "g",
    { class: "sehir sehir-istanbul" },
    s("path", { d: "M-11 4 V-3 H-9 V-5.5 H-7 V-3 H-4.5 C-4.5 -11.5 4.5 -11.5 4.5 -3 H7 V-5.5 H9 V-3 H11 V4 Z", class: "sehir-govde" }),
    s("path", { d: "M-4.5 -3 C-4.5 -11.5 4.5 -11.5 4.5 -3 Z", class: "sehir-kubbe" }),
    s("path", { d: "M0 -9.4 V-13.6 M-1.7 -12.2 H1.7", class: "sehir-hac" }),
    s("path", { d: "M-1.7 4 V-0.6 a1.7 1.7 0 0 1 3.4 0 V4 Z", class: "sehir-kapi" }),
    s("path", { d: "M-11 0.6 H-3.2 M3.2 0.6 H11", class: "sehir-sur" }),
  );
}

/** Minyatür dokusu: sekiz kollu rüzgâr gülü (bezemedir; yön ya da ölçek bildirmez). */
function ruzgarGulu(x, y, r) {
  const kol = (aci, boy, sinif) => s("path", { d: `M0 0 L${-boy * 0.16} ${-boy * 0.3} L0 ${-boy} L${boy * 0.16} ${-boy * 0.3} Z`, transform: `rotate(${aci})`, class: sinif });
  return s(
    "g",
    { class: "ruzgar-gulu", transform: `translate(${x} ${y})`, "aria-hidden": "true" },
    s("circle", { r: r * 0.92, class: "gul-halka" }),
    s("circle", { r: r * 0.6, class: "gul-halka gul-halka-ic" }),
    [45, 135, 225, 315].map((a) => kol(a, r * 0.62, "gul-kol gul-kol-ara")),
    [0, 90, 180, 270].map((a) => kol(a, r, a === 0 ? "gul-kol gul-kol-kuzey" : "gul-kol")),
    s("circle", { r: r * 0.09, class: "gul-gobek" }),
  );
}

function daglar(x, y) {
  return s("path", { class: "dag", d: `M${x - 12} ${y} l6 -9 l4 6 l4 -10 l7 13 Z M${x - 5.4} ${y - 8.2} l1.8 2.4 l1.4 -1.6 Z M${x + 2.4} ${y - 12.6} l1.6 2.8 l1.6 -1.4 Z` });
}

/**
 * Haritayı kurar. Dönen nesne: guncelle(durum, { mod, seciliIl, hedefler, tehdit }), yakinlas(carpan), sifirla(), odakla(il).
 * olaylar: { ilSec(id), ulkeSec(id), ilIpucu(id) -> Node, ulkeIpucu(id) -> Node }
 */
export function haritaKur(kap, { harita, veri, olaylar }) {
  const [gx, gy, gw, gh] = harita.gorunum;
  const kok = s("svg", { class: "harita", viewBox: `${gx} ${gy} ${gw} ${gh}`, role: "img", "aria-label": "Rumeli ve Anadolu haritası", preserveAspectRatio: "xMidYMid meet" });

  const tanimlar = s("defs", {});
  tanimlar.append(
    s("pattern", { id: "ft-deniz", width: 26, height: 13, patternUnits: "userSpaceOnUse" }, s("rect", { width: 26, height: 13, class: "deniz-zemin" }), s("path", { d: "M0 13 Q6.5 1 13 13 Q19.5 1 26 13", class: "deniz-pul" })),
    s("pattern", { id: "ft-asi", width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, s("rect", { width: 8, height: 8, fill: "#cdbb93" }), s("rect", { width: 3, height: 8, fill: "#6b2a1c" })),
    s("pattern", { id: "ft-kagit", width: 60, height: 60, patternUnits: "userSpaceOnUse" }, s("rect", { width: 60, height: 60, fill: KAGIT }), s("circle", { cx: 11, cy: 17, r: 0.8, fill: "#d8c597" }), s("circle", { cx: 41, cy: 44, r: 0.9, fill: "#d8c597" }), s("circle", { cx: 49, cy: 9, r: 0.6, fill: "#dccba0" })),
  );
  // Kâğıt dokusu: seyrek lif ve benekler. Bütün haritanın üstüne çok hafif serilir (tıklamayı engellemez).
  tanimlar.append(
    s(
      "pattern",
      { id: "ft-doku", width: 90, height: 90, patternUnits: "userSpaceOnUse" },
      s("path", { class: "doku-lif", d: "M6 14 q9 -3 17 1 M52 8 q7 3 15 0 M30 47 q8 -4 16 -1 M70 58 q6 3 13 1 M10 76 q9 2 16 -2 M44 83 q6 -3 12 0" }),
      s("path", { class: "doku-lif doku-lif-acik", d: "M24 29 q8 3 15 0 M62 34 q7 -3 14 0 M3 52 q7 3 13 1 M78 20 q5 -2 9 0" }),
      [[13, 39], [39, 18], [58, 70], [81, 44], [27, 64], [68, 86]].map(([cx, cy], i) => s("circle", { cx, cy, r: i % 2 ? 0.7 : 0.9, class: "doku-benek" })),
    ),
  );
  kok.append(tanimlar);

  const kat = {};
  for (const ad of ["deniz", "kiyi", "ulke", "ada", "il", "nehir", "yol", "doku", "sehir", "isaret", "yazi", "ordu", "secim"]) {
    kat[ad] = s("g", { class: `kat kat-${ad}` });
    kok.append(kat[ad]);
  }

  kat.deniz.append(s("rect", { x: gx, y: gy, width: gw, height: gh, fill: "url(#ft-deniz)" }));
  for (const d of harita.denizler) kat.yazi.append(s("text", { x: d.etiket[0], y: d.etiket[1], class: "yazi-deniz" }, d.ad));

  // Komşu devletler ve beylikler.
  const ulkeEl = {};
  for (const [id, u] of Object.entries(harita.ulkeler)) {
    const saray = u.tur === "saray";
    const el = s("path", { d: u.yol, class: saray ? "ulke ulke-saray" : "ulke ulke-cevre", "data-ulke": id });
    if (saray) {
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", u.ad);
      el.__ipucu = () => olaylar.ulkeIpucu(id);
      el.classList.add("ipuclu");
      el.addEventListener("click", () => olaylar.ulkeSec(id));
      el.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), olaylar.ulkeSec(id)));
    }
    ulkeEl[id] = el;
    kat.ulke.append(el);
    for (const e of u.etiketler ?? [{ ad: u.ad, nokta: u.etiket }]) kat.yazi.append(s("text", { x: e.nokta[0], y: e.nokta[1], class: saray ? "yazi-ulke yazi-saray" : "yazi-ulke" }, e.ad));
  }
  // İstanbul: Bizans'ın şehir simgesi ve adı. Simgeye basmak Bizans'ı seçer (şerit dokunmak için çok küçüktür).
  const ist = harita.ulkeler.bizans?.sehir;
  if (ist) {
    const el = istanbulSimgesi();
    el.setAttribute("transform", `translate(${ist.nokta[0]} ${ist.nokta[1]})`);
    el.setAttribute("data-sehir", "istanbul");
    el.append(s("title", {}, `${ist.ad} (Bizans)`));
    el.__ipucu = () => olaylar.ulkeIpucu("bizans");
    el.classList.add("ipuclu");
    el.addEventListener("click", () => olaylar.ulkeSec("bizans"));
    kat.sehir.append(el);
    kat.yazi.append(s("text", { x: ist.etiket[0], y: ist.etiket[1], class: "yazi-sehir", "data-yazi": "istanbul" }, ist.ad));
  }
  // Minyatür dokusu: kıyı boyunca su çizgileri (kara katmanlarının altında kalır, yalnız deniz yanı görünür),
  // kâğıt lifleri, rüzgâr gülü ve altın cetvel. Hepsi durağan SVG'dir; süzgeç ya da görsel dosya kullanılmaz.
  const kiyilar = [...Object.values(harita.ulkeler), ...Object.values(harita.iller), ...harita.adalar].map((x) => x.yol).join(" ");
  kat.kiyi.append(s("path", { d: kiyilar, class: "kiyi-hale kiyi-hale-dis" }), s("path", { d: kiyilar, class: "kiyi-hale kiyi-hale-ic" }));
  kat.kiyi.append(ruzgarGulu(gx + gw * 0.105, gy + gh * 0.9, 30));
  kat.doku.append(s("rect", { x: gx, y: gy, width: gw, height: gh, fill: "url(#ft-doku)", class: "doku" }));
  kat.doku.append(s("rect", { x: gx + 5, y: gy + 5, width: gw - 10, height: gh - 10, class: "cetvel cetvel-dis" }), s("rect", { x: gx + 10.5, y: gy + 10.5, width: gw - 21, height: gh - 21, class: "cetvel cetvel-ic" }));
  for (const a of harita.adalar) kat.ada.append(s("path", { d: a.yol, class: "ada" }, s("title", {}, a.ad)));
  for (const n of harita.nehirler) kat.nehir.append(s("path", { d: n.yol, class: "nehir" }, s("title", {}, n.ad)));

  // Boğazlar ve deniz yolları.
  const cizgi = (noktalar) => "M" + noktalar.map((p) => p.join(",")).join(" L");
  for (const b of harita.bogazlar) kat.yol.append(s("path", { d: cizgi(b.cizgi), class: "bogaz", "data-bogaz": b.ad }, s("title", {}, b.ad)));
  for (const y of harita.denizYollari) kat.yol.append(s("path", { d: cizgi(y.cizgi), class: "deniz-yolu" }, s("title", {}, y.ad)));

  // İller.
  const ilEl = {};
  const ilYazi = {};
  const ilEk = {};
  for (const id of veri.bolgeSirasi) {
    const il = harita.iller[id];
    const tanim = veri.bolge[id];
    const el = s("path", { d: il.yol, class: "il", "data-il": id, tabindex: "-1", role: "button", "aria-label": tanim.ad });
    el.__ipucu = () => olaylar.ilIpucu(id);
    el.classList.add("ipuclu");
    el.addEventListener("click", () => olaylar.ilSec(id));
    el.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), olaylar.ilSec(id)));
    ilEl[id] = el;
    kat.il.append(el);
    if (tanim.arazi === "dag") kat.isaret.append(daglar(il.etiket[0] + 16, il.etiket[1] - 14));
    const sehir = sehirSimgesi(Boolean(tanim.payitaht));
    sehir.setAttribute("transform", `translate(${il.sehir.nokta[0]} ${il.sehir.nokta[1]})`);
    kat.sehir.append(sehir);
    ilYazi[id] = s("text", { x: il.etiket[0], y: il.etiket[1], class: "yazi-il" }, tanim.kisa);
    ilEk[id] = s("text", { x: il.etiket[0], y: il.etiket[1] + 11, class: "yazi-il-ek" });
    kat.yazi.append(ilYazi[id], ilEk[id]);
  }

  doldur(kap, kok);

  // --- Kaydırma ve yakınlaştırma (fare tekeri, sürükleme, iki parmak) ---
  let g = { x: gx, y: gy, w: gw, h: gh };
  const uygula = () => kok.setAttribute("viewBox", `${g.x} ${g.y} ${g.w} ${g.h}`);
  const sinirla = () => {
    g.w = Math.max(gw / 4, Math.min(gw, g.w));
    g.h = (g.w * gh) / gw;
    g.x = Math.max(gx, Math.min(gx + gw - g.w, g.x));
    g.y = Math.max(gy, Math.min(gy + gh - g.h, g.y));
  };
  const noktaya = (olay) => {
    const r = kok.getBoundingClientRect();
    // preserveAspectRatio "meet": görünen alan ortalanır.
    const olc = Math.min(r.width / g.w, r.height / g.h);
    const bx = (r.width - g.w * olc) / 2;
    const by = (r.height - g.h * olc) / 2;
    return { x: g.x + (olay.clientX - r.left - bx) / olc, y: g.y + (olay.clientY - r.top - by) / olc, olc };
  };
  const yakinlas = (carpan, merkez) => {
    const m = merkez ?? { x: g.x + g.w / 2, y: g.y + g.h / 2 };
    const yeniW = Math.max(gw / 4, Math.min(gw, g.w / carpan));
    const oran = yeniW / g.w;
    g = { x: m.x - (m.x - g.x) * oran, y: m.y - (m.y - g.y) * oran, w: yeniW, h: (yeniW * gh) / gw };
    sinirla();
    uygula();
  };
  kok.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      yakinlas(e.deltaY < 0 ? 1.2 : 1 / 1.2, noktaya(e));
    },
    { passive: false },
  );
  const parmak = new Map();
  let surukleme = null;
  let cimdik = null;
  kok.addEventListener("pointerdown", (e) => {
    parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (parmak.size === 1) surukleme = { x: e.clientX, y: e.clientY, gx: g.x, gy: g.y, yol: 0 };
    if (parmak.size === 2) {
      const [a, b] = [...parmak.values()];
      cimdik = { mesafe: Math.hypot(a.x - b.x, a.y - b.y), w: g.w };
      surukleme = null;
    }
  });
  kok.addEventListener("pointermove", (e) => {
    if (!parmak.has(e.pointerId)) return;
    parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (cimdik && parmak.size === 2) {
      const [a, b] = [...parmak.values()];
      const mesafe = Math.hypot(a.x - b.x, a.y - b.y);
      const hedefW = Math.max(gw / 4, Math.min(gw, (cimdik.w * cimdik.mesafe) / Math.max(1, mesafe)));
      yakinlas(g.w / hedefW, noktaya({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 }));
      return;
    }
    if (!surukleme) return;
    const r = kok.getBoundingClientRect();
    const olc = Math.min(r.width / g.w, r.height / g.h);
    const dx = e.clientX - surukleme.x;
    const dy = e.clientY - surukleme.y;
    surukleme.yol = Math.max(surukleme.yol, Math.hypot(dx, dy));
    if (surukleme.yol < 6) return;
    kok.classList.add("suruklenir");
    g.x = surukleme.gx - dx / olc;
    g.y = surukleme.gy - dy / olc;
    sinirla();
    uygula();
  });
  const birak = (e) => {
    parmak.delete(e.pointerId);
    if (parmak.size < 2) cimdik = null;
    if (!parmak.size) {
      // Sürüklemenin sonunda tıklama sayılmasın.
      if (surukleme && surukleme.yol >= 6) kok.addEventListener("click", (t) => t.stopPropagation(), { capture: true, once: true });
      surukleme = null;
      kok.classList.remove("suruklenir");
    }
  };
  kok.addEventListener("pointerup", birak);
  kok.addEventListener("pointercancel", birak);
  kok.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && birak(e));

  const ilRengi = (durum, id, mod) => {
    const b = durum.bolgeler[id];
    const sahipRengi = () => {
      if (b.asi) return "url(#ft-asi)";
      if (!b.sahip) return "#cbbd9a";
      if (veri.sehzade[b.sahip]) return karistir(veri.sehzade[b.sahip].renk, KAGIT, 0.42);
      return karistir(DIS_GUC_RENGI[b.sahip] ?? "#777777", KAGIT, 0.45);
    };
    if (mod === "sadakat") {
      const bey = veri.beyBolgesi[id];
      if (!bey || !durum.aktorler[bey].hayatta) return b.sahip === durum.oyuncu ? "#d9cfae" : "#cfc6ad";
      return olcek(durum.aktorler[bey].sadakat[durum.oyuncu], [[15, "#a8392b"], [45, "#d8b65a"], [80, "#4f8a4a"]]);
    }
    if (mod === "gelir") return olcek(ilGeliri(durum, veri, id), [[1, "#e6dcc0"], [5, "#d9b65c"], [10, "#a8741f"]]);
    if (mod === "kale") return olcek(b.kale, [[0, "#e3d6b6"], [2, "#b9a988"], [4, "#6f6a66"]]);
    return sahipRengi();
  };

  function guncelle(durum, { mod = "siyasi", seciliIl = null, hedefler = {}, tehdit = {} } = {}) {
    kok.setAttribute("data-mod", mod);
    for (const id of veri.bolgeSirasi) {
      const b = durum.bolgeler[id];
      const el = ilEl[id];
      el.setAttribute("fill", ilRengi(durum, id, mod));
      el.classList.toggle("secili", id === seciliIl);
      el.classList.toggle("benim", b.sahip === durum.oyuncu);
      el.classList.toggle("hedef-sefer", hedefler[id] === "sefer");
      el.classList.toggle("hedef-intikal", hedefler[id] === "intikal");
      el.classList.toggle("kusatmada", Boolean(durum.kusatmalar[id]));
      el.classList.toggle("tehdit-altinda", Boolean(tehdit?.[id]));
      let ek = "";
      if (mod === "gelir") ek = `${sayi(ilGeliri(durum, veri, id))} akçe${b.yikim ? ` · yıkım ${sayi(b.yikim)}` : ""}`;
      else if (mod === "kale") ek = `sur ${b.kale}${b.huzursuzluk >= 3 ? ` · huzursuz ${sayi(b.huzursuzluk)}` : ""}`;
      else if (mod === "sadakat") {
        const bey = veri.beyBolgesi[id];
        ek = bey && durum.aktorler[bey].hayatta ? `${veri.aktor[bey].ad.split(" ")[0]} ${Math.round(durum.aktorler[bey].sadakat[durum.oyuncu])}` : "";
      } else if (b.asi) ek = b.asi.ad;
      else if (b.sahip && !veri.sehzade[b.sahip]) ek = veri.aktor[b.sahip]?.ad.split(" ")[0] ?? "";
      ilEk[id].textContent = ek;
    }
    // Seçili il en üstte çizilsin (kalın çerçeve komşuların altında kalmasın).
    bosalt(kat.secim);
    if (seciliIl) kat.secim.append(s("path", { d: harita.iller[seciliIl].yol, class: "secim-cercevesi" }));

    // Ordular, kuşatmalar, sürgünler.
    bosalt(kat.ordu);
    const ildeki = {};
    for (const p of veri.sehzadeSirasi) {
      const x = durum.sehzadeler[p];
      if (!x.hayatta) continue;
      if (x.durum === "hukumdar" && x.konum) (ildeki[x.konum] ??= []).push(p);
    }
    for (const [il, liste] of Object.entries(ildeki)) {
      liste.forEach((p, i) => {
        const [x, y] = harita.iller[il].sehir.nokta;
        const el = sancak(veri.sehzade[p].renk, Math.round(durum.sehzadeler[p].asker));
        el.setAttribute("transform", `translate(${x - 30 - i * 28} ${y - 9})`);
        el.classList.toggle("sancak-oyuncu", p === durum.oyuncu);
        el.append(s("title", {}, `${veri.sehzade[p].ad}: ${Math.round(durum.sehzadeler[p].asker)} bölük`));
        kat.ordu.append(el);
      });
    }
    // Yoldaki ordular: oyuncunun kendi yürüyüşü ve oyuncunun iline yürüyen rakipler kesik okla gösterilir.
    for (const p of veri.sehzadeSirasi) {
      const y = durum.sehzadeler[p].yuruyus;
      if (!y || !y.nereden || !harita.iller[y.nereden] || !harita.iller[y.hedef]) continue;
      if (p !== durum.oyuncu && durum.bolgeler[y.hedef].sahip !== durum.oyuncu) continue;
      const [x1, y1] = harita.iller[y.nereden].sehir.nokta;
      const [x2, y2] = harita.iller[y.hedef].sehir.nokta;
      const boy = Math.hypot(x2 - x1, y2 - y1) || 1;
      // Ok, hedef şehrin işaretine binmesin diye biraz önce biter.
      const ux = x2 - ((x2 - x1) / boy) * 16;
      const uy = y2 - ((y2 - y1) / boy) * 16;
      const aci = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      kat.ordu.append(
        s(
          "g",
          { class: ["yuruyus-oku", p === durum.oyuncu ? "yuruyus-benim" : "yuruyus-dusman", y.tip === "sefer" ? "yuruyus-sefer" : ""].join(" "), style: `color:${veri.sehzade[p].renk}` },
          s("line", { class: "yuruyus-kilif", x1, y1, x2: ux, y2: uy }),
          s("line", { class: "yuruyus-cizgi", x1, y1, x2: ux, y2: uy }),
          s("path", { d: "M0 0 L-9 -5 L-9 5 Z", transform: `translate(${ux} ${uy}) rotate(${aci})` }),
          s("title", {}, `${veri.sehzade[p].ad} ordusu ${veri.bolge[y.hedef].kisa} ${y.tip === "sefer" ? "üzerine yürüyor" : "iline gidiyor"}: ${Math.max(0, y.varis - durum.gun)} gün kaldı`),
        ),
      );
    }
    for (const [il, k] of Object.entries(durum.kusatmalar)) {
      const [x, y] = harita.iller[il].sehir.nokta;
      const gereken = kusatmaSuresi(durum.bolgeler[il].kale);
      kat.ordu.append(
        s("g", { class: "kusatma-isareti", transform: `translate(${x} ${y})` }, s("circle", { r: 13, class: "kusatma-halka" }), s("circle", { r: 13, class: "kusatma-ilerleme", "stroke-dasharray": `${Math.min(1, k.ilerleme / gereken) * 81.7} 81.7`, transform: "rotate(-90)" }), s("title", {}, `Kuşatma: ${veri.sehzade[k.kim].ad}`)),
      );
    }
    const saraydaki = {};
    for (const p of veri.sehzadeSirasi) {
      const x = durum.sehzadeler[p];
      if (x.hayatta && x.durum === "surgun" && x.saray) (saraydaki[x.saray] ??= []).push(p);
    }
    for (const [saray, liste] of Object.entries(saraydaki)) {
      const u = harita.ulkeler[saray];
      if (!u) continue;
      liste.forEach((p, i) => {
        const el = sancak(veri.sehzade[p].renk, null, true);
        el.setAttribute("transform", `translate(${u.etiket[0] - 8 + i * 18} ${u.etiket[1] + 26})`);
        el.classList.add("sancak-surgun");
        el.append(s("title", {}, `${veri.sehzade[p].ad}: ${durum.sehzadeler[p].emanet ? "rehine" : "sürgün"} (${veri.aktor[saray]?.ad ?? u.ad})`));
        kat.ordu.append(el);
      });
    }
    for (const id of Object.keys(ulkeEl)) ulkeEl[id].classList.toggle("ulke-konuk", Boolean(saraydaki[id]));
  }

  return {
    guncelle,
    yakinlas: (c) => yakinlas(c),
    sifirla: () => {
      g = { x: gx, y: gy, w: gw, h: gh };
      uygula();
    },
    odakla: (il) => {
      const [x, y] = harita.iller[il].etiket;
      if (g.w >= gw) return;
      g.x = x - g.w / 2;
      g.y = y - g.h / 2;
      sinirla();
      uygula();
    },
  };
}
