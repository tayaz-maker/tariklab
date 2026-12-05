// FETRET harita sürüm 3: atlas süsleri ve şehir vinyetleri (14.-15. yüzyıl portolan ve minyatür geleneğinden esinli,
// özgün; hiçbir haritadan, oyundan ya da yazı tipinden kopya değildir). Kodla çizilenler: şehir vinyetleri (önem
// sırasıyla, bayraklı), İstanbul'un surlu vinyeti, portolan rüzgâr gülü, kadırga ve yelkenli, kartuş, tezhipli çift
// çerçeve, noktalı mil ölçeği. Grok'un PARTİ 12 çizimleri (gemi, gül, kartuş, köşe) varsa onların yerine konur;
// kodla çizilenler yedektir. Çizgiler elle çekilmiş gibi hafif titrek; renkler pigment paletinden.
import { s } from "./parcalar.js";

// Pigment paleti (ortaçağ elyazması): sepya-kahve mürekkep, zinober, azurit, malakit, yaldız. harita-v3.css ile aynı.
export const MUREKKEP = "#2a1b10";
export const MUREKKEP_2 = "#5a4129";
export const ZINOBER = "#b23a22";
export const AZURIT = "#2f5d8c";
export const MALAKIT = "#3d7a55";
export const YALDIZ = "#b8913a";
const KAGIT = "#f2e6c6";
const KAGIT_KOYU = "#dcc896";
const KIREMIT = ZINOBER; // kubbe ve kule külahı
const DENIZ = AZURIT;
const OKRA = YALDIZ;
const GOVDE = MUREKKEP_2; // gemi teknesi

const yol = (d, ek = {}) => s("path", { d, ...ek });
const duvar = (d) => yol(d, { fill: KAGIT, stroke: MUREKKEP, "stroke-width": 1.1, "stroke-linejoin": "round" });
const dam = (d) => yol(d, { fill: KIREMIT, stroke: MUREKKEP, "stroke-width": 1, "stroke-linejoin": "round" });
const kara = (d) => yol(d, { fill: MUREKKEP });

/** Mazgallı sur: x0'dan x1'e, üst kenar yUst, alt kenar yAlt; mazgal genişliği m. */
function mazgalli(x0, x1, yUst, yAlt, m = 2) {
  let d = `M${x0} ${yAlt}V${yUst}`;
  let x = x0;
  let yukari = true;
  while (x + m < x1) {
    x += m;
    d += `H${x}V${yukari ? yUst - m * 0.8 : yUst}`;
    yukari = !yukari;
  }
  return `${d}H${x1}V${yAlt}Z`;
}
const kule = (x, yUst, yAlt, w, kulah = true) => [
  duvar(`M${x - w / 2} ${yAlt}V${yUst}H${x + w / 2}V${yAlt}Z`),
  kulah ? dam(`M${x - w / 2 - 0.8} ${yUst}L${x} ${yUst - w * 1.3}L${x + w / 2 + 0.8} ${yUst}Z`) : duvar(mazgalli(x - w / 2 - 0.6, x + w / 2 + 0.6, yUst, yUst + 2, 1.2)),
];
const kubbe = (x, y, r, govde = 3) => [duvar(`M${x - r} ${y}V${y + govde}H${x + r}V${y}Z`), dam(`M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z`)];
const kapi = (x, yAlt, w = 3.2) => kara(`M${x - w / 2} ${yAlt}V${yAlt - w}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${yAlt - w}V${yAlt}Z`);
const zemin = (x0, x1, y) => yol(`M${x0} ${y}Q${(x0 + x1) / 2} ${y + 3} ${x1} ${y}`, { fill: "none", stroke: MUREKKEP, "stroke-width": 1, "stroke-linecap": "round" });

/** Şehir vinyetleri (<symbol>): sehir (il merkezi), payitaht (şehzade ya da devlet merkezi), istanbul (surlu). */
export function vinyetSembolleri() {
  const sehir = s("symbol", { id: "h3-v-sehir", viewBox: "-16 -16 32 32" }, zemin(-14, 14, 9.5), ...kubbe(0, -1, 4.5, 4), ...kule(-8.5, -4, 9, 4.2), ...kule(8.5, -2, 9, 4), duvar(mazgalli(-12, 12, 3, 9.5)), kapi(0, 9.5));
  const payitaht = s(
    "symbol",
    { id: "h3-v-payitaht", viewBox: "-20 -20 40 40" },
    zemin(-18, 18, 12),
    ...kubbe(-3, -2, 6.5, 5),
    ...kubbe(6.5, 1, 3.4, 3),
    ...kule(-13, -6, 12, 4.4),
    ...kule(13, -5, 12, 4.4),
    ...kule(11, -14, 0, 1.8),
    duvar(mazgalli(-16, 16, 5, 12, 2.2)),
    ...kule(-7, 3, 12, 3.6, false),
    ...kule(5, 3, 12, 3.6, false),
    kapi(-1, 12, 3.8),
  );
  // İstanbul: üçgen yarımada, kara surları batıda, deniz surları iki yanda; ortada büyük kubbe ve yarım kubbeler.
  const surIzi = "M-22 9L-21 -7L4 -12L23 -2L9 11Z";
  const kuleler = [
    [-22, 9],
    [-21.6, 3.7],
    [-21.3, -1.7],
    [-21, -7],
    [-12.7, -8.7],
    [-4.3, -10.3],
    [4, -12],
    [13.5, -7],
    [23, -2],
    [16, 4.5],
    [9, 11],
    [-0.3, 10.3],
    [-10.7, 9.7],
  ];
  const istanbul = s(
    "symbol",
    { id: "h3-v-istanbul", viewBox: "-26 -20 52 40" },
    yol(surIzi, { fill: KAGIT_KOYU, stroke: MUREKKEP, "stroke-width": 1.6, "stroke-linejoin": "round" }),
    yol(surIzi, { fill: "none", stroke: KAGIT, "stroke-width": 0.5, transform: "translate(0.6 0.4) scale(0.92)" }),
    ...kuleler.map(([x, y]) => yol(`M${x - 1.5} ${y - 1.5}h3v3h-3Z`, { fill: KAGIT, stroke: MUREKKEP, "stroke-width": 0.8 })),
    ...kubbe(-10, -1, 2.4, 2.4),
    ...kubbe(10, 1, 2.2, 2.2),
    duvar("M-6 2V-2H6V2Z"),
    dam("M-9 -2A3 3 0 0 1 -3 -2Z"),
    dam("M3 -2A3 3 0 0 1 9 -2Z"),
    dam("M-5 -2A5 5.6 0 0 1 5 -2Z"),
    ...kule(-6.5, -9, 1, 1.3),
    ...kule(16, -5, 3, 1.3),
    yol("M-5 6h10M-3 4h6", { stroke: MUREKKEP, "stroke-width": 0.8, fill: "none" }),
  );
  return [sehir, payitaht, istanbul];
}

/** Portolan rüzgâr gülü: 4 ana, 4 ara, 8 yarım rüzgâr; her uç iki yarıdır (koyu ve açık), K kuzeyi gösterir. */
export function pusulaCiz({ x, y, r }, { yalin = false } = {}) {
  const g = s("g", { class: yalin ? "h3-pusula h3-pusula-yalin" : "h3-pusula", transform: `translate(${x} ${y})` });
  const uc = (aci, boy, gen, koyu, acik) => {
    const a = (aci * Math.PI) / 180;
    const ux = Math.sin(a);
    const uy = -Math.cos(a);
    const tx = ux * boy;
    const ty = uy * boy;
    const sx = -uy * gen;
    const sy = ux * gen;
    const mx = ux * gen * 1.2;
    const my = uy * gen * 1.2;
    return [
      yol(`M0 0L${mx - sx} ${my - sy}L${tx} ${ty}Z`, { fill: koyu, stroke: MUREKKEP, "stroke-width": 0.5, "stroke-linejoin": "round" }),
      yol(`M0 0L${mx + sx} ${my + sy}L${tx} ${ty}Z`, { fill: acik, stroke: MUREKKEP, "stroke-width": 0.5, "stroke-linejoin": "round" }),
    ];
  };
  g.append(s("circle", { r: r * 1.02, fill: "none", stroke: MUREKKEP, "stroke-width": 0.9 }), s("circle", { r: r * 0.93, fill: "none", stroke: MUREKKEP, "stroke-width": 0.45 }));
  if (!yalin) {
    // 32 kerte çentiği iki çember arasında.
    let d = "";
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16;
      const u = i % 2 ? 0.965 : 0.94;
      d += `M${Math.sin(a) * r * u} ${-Math.cos(a) * r * u}L${Math.sin(a) * r * 1.02} ${-Math.cos(a) * r * 1.02}`;
    }
    g.append(yol(d, { stroke: MUREKKEP, "stroke-width": 0.45, fill: "none" }));
    for (let i = 0; i < 8; i++) g.append(...uc(22.5 + i * 45, r * 0.52, r * 0.07, OKRA, KAGIT));
  }
  for (let i = 0; i < 4; i++) g.append(...uc(45 + i * 90, r * (yalin ? 0.68 : 0.76), r * 0.1, DENIZ, KAGIT));
  for (let i = 0; i < 4; i++) g.append(...uc(i * 90, r * (yalin ? 0.95 : 1.0), r * 0.13, MUREKKEP, KAGIT));
  g.append(s("circle", { r: r * 0.08, fill: KAGIT, stroke: MUREKKEP, "stroke-width": 0.6 }), s("circle", { r: r * 0.025, fill: MUREKKEP }));
  if (!yalin) {
    // Kuzey: uçta zinober bir mızrak başı (portolan güllerinde harf yoktur).
    g.append(yol(`M0 ${-r * 1.02}l${-r * 0.07} ${-r * 0.1}l${r * 0.07} ${-r * 0.16}l${r * 0.07} ${r * 0.16}Z`, { fill: ZINOBER, stroke: MUREKKEP, "stroke-width": 0.5 }));
  }
  return g;
}

/** Kadırga (kürekli, tek direkli, Latin yelkenli) ya da yelkenli (yuvarlak tekneli, iki direkli). yon: 1 sağa, -1 sola. */
export function gemiCiz({ x, y, tur, yon = 1, boy = 30 }) {
  const k = boy / 30;
  const g = s("g", { class: `h3-gemi h3-gemi-${tur}`, transform: `translate(${x} ${y}) scale(${yon * k} ${k})` });
  const cizgi = { fill: "none", stroke: MUREKKEP, "stroke-width": 0.55, "stroke-linecap": "round", "stroke-linejoin": "round" };
  const yelken = (d) => yol(d, { fill: KAGIT, stroke: MUREKKEP, "stroke-width": 0.6, "stroke-linejoin": "round" });
  const flama = (x0, y0) => yol(`M${x0} ${y0}l6 1.4l-1.8 0.9l1.8 0.9l-6 0.6Z`, { fill: KIREMIT, stroke: MUREKKEP, "stroke-width": 0.35 });
  const dalga = yol("M-24 9.5q3 -1.6 6 0t6 0M-4 10.5q3 -1.6 6 0t6 0M14 9.2q3 -1.6 6 0", { ...cizgi, stroke: DENIZ, "stroke-width": 0.6 });
  if (tur === "kadirga") {
    let kurek = "";
    for (let i = 0; i < 10; i++) kurek += `M${-19 + i * 3.9} 2.6l-3 7`;
    g.append(
      dalga,
      yol(kurek, cizgi),
      yol("M-27 -1.5Q-24 4 -10 4.2L16 3.6Q24 3 28 -0.5L34 -1.2L28.5 -2.2Q8 0 -27 -3.2Z", { fill: GOVDE, stroke: MUREKKEP, "stroke-width": 0.6, "stroke-linejoin": "round" }),
      yol("M-25 -2.6L27 -1.6", { ...cizgi, stroke: KAGIT, "stroke-width": 0.4 }),
      yol("M-1 -1V-25", cizgi),
      yelken("M-17 -5.5L14 -28Q5.5 -15 -0.6 -2.8Z"),
      yol("M-18 -4.8L15 -28.8", { ...cizgi, "stroke-width": 0.7 }),
      yol("M-9 -9.5Q-2 -8 1 -4M-2 -15Q4 -12 4.5 -7M5 -20.5Q9 -17 9 -12", { ...cizgi, "stroke-width": 0.35 }),
      flama(-1, -25.5),
      yol("M-27 -3.2Q-29 -6 -26 -7", cizgi),
    );
  } else {
    g.append(
      dalga,
      yol("M-19 -4Q-18 7 -2 7.4Q14 7.6 21 -3L23 -5L17 -3.6Q0 -1.2 -14 -4.6Z", { fill: GOVDE, stroke: MUREKKEP, "stroke-width": 0.6, "stroke-linejoin": "round" }),
      yol("M-20 -11H-12V-4H-19.5Z", { fill: GOVDE, stroke: MUREKKEP, "stroke-width": 0.55, "stroke-linejoin": "round" }),
      yol("M-17 2.8Q0 4.4 16 1.6", { ...cizgi, stroke: KAGIT, "stroke-width": 0.4 }),
      yol("M-3 -2.5V-31M9 -3V-23", cizgi),
      yelken("M-14 -8L8 -32Q1 -18 -2.4 -4Z"),
      yol("M-15 -7L9 -33", { ...cizgi, "stroke-width": 0.7 }),
      yelken("M3 -6.5L18 -24Q12 -14 9.6 -4.4Z"),
      yol("M2.4 -6L19 -24.6", { ...cizgi, "stroke-width": 0.6 }),
      yol("M-7 -12Q-1 -10 0.5 -6M-1 -19Q4 -16 4 -11", { ...cizgi, "stroke-width": 0.35 }),
      flama(-3, -31.5),
      flama(9, -23.5),
    );
  }
  return g;
}

/** Kartuş: iki ucu kıvrılmış tomar; çift çizgili kenar, üstte ve altta küçük yaprak süsü. İçinde başlık, alt yazı ve
 *  ölçek çubuğu (harita birimiyle çizildiği için her yakınlıkta doğrudur). */
export function kartusCiz({ x, y, w, h }, baslik, alt, kmBirim = 1.47, { resim = null, adres = (x) => x } = {}) {
  const g = s("g", { class: "h3-kartus-grup" });
  const bx = x + 20;
  const bw = w - 40;
  const by = y + 12;
  const bh = h - 24;
  const cy = by + bh / 2;
  const tomar = (sx, yon) => {
    const ux = sx - yon * 2;
    return [
      yol(`M${ux} ${by - 4}C${ux - yon * 16} ${by - 6} ${ux - yon * 19} ${by + bh + 6} ${ux} ${by + bh + 4}`, { fill: KAGIT_KOYU, stroke: MUREKKEP, "stroke-width": 1, "stroke-linejoin": "round" }),
      yol(`M${ux} ${by - 4}C${ux - yon * 9} ${by + 2} ${ux - yon * 9} ${by + bh - 2} ${ux} ${by + bh + 4}`, { fill: "none", stroke: MUREKKEP, "stroke-width": 0.6 }),
      yol(`M${ux - yon * 7} ${cy}m${yon * 0} -6c${-yon * 5} 0 ${-yon * 6} 9 ${-yon * 0.5} 10c${yon * 4} 0.6 ${yon * 4.5} -5 ${yon * 1} -5.6`, { fill: "none", stroke: MUREKKEP, "stroke-width": 0.7, "stroke-linecap": "round" }),
    ];
  };
  const yaprak = (px, py, yon) =>
    yol(`M${px - 22} ${py}Q${px - 11} ${py - yon * 9} ${px} ${py - yon * 2}Q${px + 11} ${py - yon * 9} ${px + 22} ${py}M${px - 6} ${py - yon * 1}Q${px} ${py - yon * 9} ${px + 6} ${py - yon * 1}`, {
      fill: "none",
      stroke: MUREKKEP,
      "stroke-width": 0.8,
      "stroke-linecap": "round",
    });
  g.append(
    ...tomar(bx, 1),
    ...tomar(bx + bw, -1),
    yol(`M${bx} ${by}H${bx + bw}V${by + bh}H${bx}Z`, { fill: KAGIT, stroke: MUREKKEP, "stroke-width": 1.4 }),
    yol(`M${bx + 3.5} ${by + 3.5}H${bx + bw - 3.5}V${by + bh - 3.5}H${bx + 3.5}Z`, { fill: "none", stroke: MUREKKEP, "stroke-width": 0.5 }),
    yaprak(x + w / 2, by - 1, 1),
    yaprak(x + w / 2, by + bh + 1, -1),
    s("circle", { cx: x + w / 2, cy: by - 5, r: 1.8, fill: KIREMIT, stroke: MUREKKEP, "stroke-width": 0.5 }),
    s("text", { x: x + w / 2, y: by + 27, class: "h3-kartus-baslik" }, baslik),
    s("text", { x: x + w / 2, y: by + 42, class: "h3-kartus-alt" }, alt),
    olcekCiz({ x: x + w / 2 - (75 * MIL_KM) / kmBirim, y: by + 61 }, kmBirim),
  );
  // Grok kartuş çizimi (rengi beyaza ayrılmış) verilirse kodla çizilen tomarın yerine o konur; yazı ve ölçek aynı.
  if (resim) {
    for (const el of [...g.children].filter((c) => c.localName === "path" || c.localName === "circle")) el.remove();
    g.prepend(s("image", { href: adres(resim.dosya), x: x + (resim.dx ?? 0), y: y + (resim.dy ?? 0), width: resim.w ?? w, height: resim.h ?? h, class: "h3-kartus-resmi", preserveAspectRatio: "none" }));
  }
  return g;
}

/** Elle çekilmiş düz çizgi: iki uç arası hafif titrek (kusursuz geometri yok). Titreme tohumludur, her çizimde aynı. */
function elCizgi(x0, y0, x1, y1, genlik, tohum) {
  const boy = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(2, Math.round(boy / 9));
  const nx = -(y1 - y0) / boy;
  const ny = (x1 - x0) / boy;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = t * boy;
    const sap = i === 0 || i === n ? 0 : genlik * (0.6 * Math.sin(u / 41 + tohum) + 0.3 * Math.sin(u / 13 + tohum * 2.3) + 0.1 * Math.sin(u / 4.7 + tohum * 5.1));
    d += `${i ? "L" : "M"}${(x0 + (x1 - x0) * t + nx * sap).toFixed(2)} ${(y0 + (y1 - y0) * t + ny * sap).toFixed(2)}`;
  }
  return d;
}
const elDortgen = (x0, y0, x1, y1, genlik, tohum) =>
  elCizgi(x0, y0, x1, y0, genlik, tohum) + elCizgi(x1, y0, x1, y1, genlik, tohum + 1).replace(/^M/, "L") + elCizgi(x1, y1, x0, y1, genlik, tohum + 2).replace(/^M/, "L") + elCizgi(x0, y1, x0, y0, genlik, tohum + 3).replace(/^M/, "L") + "Z";

/** Tezhipli çift çerçeve (derece cetveli yok: çağ dışı). Dışta kalın, içte ince mürekkep çizgisi; aradaki şeridin
 *  ortasında yaldız çizgi, üstünde sırayla lacivert (azurit) ve zinober küçük baklava nakışları; köşelerde süs.
 *  koseResmi verilirse (Grok PARTİ 12 köşe çizimi, rengi beyaza ayrılmış) dört köşeye aynalanarak konur. */
export function cerceveCiz([gx, gy, gw, gh], { koseResmi = null, serit = null, adres = (x) => x } = {}) {
  const g = s("g", { class: "h3-cerceve" });
  const D = 2;
  const I = 13;
  const M = (D + I) / 2;
  const dis = elDortgen(gx + D, gy + D, gx + gw - D, gy + gh - D, 0.35, 1.7);
  const ic = elDortgen(gx + I, gy + I, gx + gw - I, gy + gh - I, 0.3, 4.1);
  g.append(yol(`M${gx + D} ${gy + D}H${gx + gw - D}V${gy + gh - D}H${gx + D}ZM${gx + I} ${gy + I}H${gx + gw - I}V${gy + gh - I}H${gx + I}Z`, { "fill-rule": "evenodd", class: "h3-cerceve-zemin" }));
  if (serit) seritCiz(g, [gx, gy, gw, gh], D, I, serit, adres);
  else nakisCiz(g, [gx, gy, gw, gh], M);
  g.append(yol(dis, { class: "h3-cerceve-dis" }), yol(ic, { class: "h3-cerceve-ic" }));
  // Köşeler: Grok köşe süsü (aynalanır) ya da kodla çizilmiş dört yapraklı gül.
  const koseler = [
    [gx, gy, 1, 1],
    [gx + gw, gy, -1, 1],
    [gx, gy + gh, 1, -1],
    [gx + gw, gy + gh, -1, -1],
  ];
  if (koseResmi) {
    const B = koseResmi.boy ?? 44;
    for (const [x, y, sx, sy] of koseler)
      g.append(s("image", { href: adres(koseResmi.dosya), x: 0, y: 0, width: B, height: B, class: "h3-cerceve-kose-resmi", preserveAspectRatio: "xMinYMin meet", transform: `translate(${x} ${y}) scale(${sx} ${sy})` }));
  } else {
    for (const [x, y, sx, sy] of koseler) {
      const cx = x + (sx * I) / 2;
      const cy = y + (sy * I) / 2;
      const r = I / 2 - D / 2;
      g.append(
        yol(`M${cx - r} ${cy - r}h${2 * r}v${2 * r}h${-2 * r}Z`, { class: "h3-cerceve-kose" }),
        yol(
          `M${cx} ${cy - r * 0.8}Q${cx + r * 0.35} ${cy - r * 0.35} ${cx} ${cy}Q${cx - r * 0.35} ${cy - r * 0.35} ${cx} ${cy - r * 0.8}ZM${cx} ${cy + r * 0.8}Q${cx + r * 0.35} ${cy + r * 0.35} ${cx} ${cy}Q${cx - r * 0.35} ${cy + r * 0.35} ${cx} ${cy + r * 0.8}ZM${cx - r * 0.8} ${cy}Q${cx - r * 0.35} ${cy - r * 0.35} ${cx} ${cy}Q${cx - r * 0.35} ${cy + r * 0.35} ${cx - r * 0.8} ${cy}ZM${cx + r * 0.8} ${cy}Q${cx + r * 0.35} ${cy - r * 0.35} ${cx} ${cy}Q${cx + r * 0.35} ${cy + r * 0.35} ${cx + r * 0.8} ${cy}Z`,
          { class: "h3-cerceve-gul" },
        ),
      );
    }
  }
  return g;
}

/** Tezhip şeridi (Grok, PARTİ 13): dış ve iç çizgi arasındaki banda yatay resim desen olarak döşenir; sol ve sağ kenarda
 *  aynı resim saat yönünün tersine 90° döner (Grok'un dikey şeridiyle piksel piksel aynı). Desen haritanın ortasından
 *  başlar: iki yan simetrik kalır. Köşe kareleri boş kalır, üstüne köşe süsü gelir. */
function seritCiz(g, [gx, gy, gw, gh], D, I, serit, adres) {
  const B = I - D - 1; // bant yüksekliği: iki çizginin yarım birim içinde
  const P = B / serit.oran; // tekrar boyu
  const ust = gy + D + 0.5;
  const sol = gx + D + 0.5;
  const ox = gx + gw / 2 - P / 2;
  const oy = gy + gh / 2 - P / 2;
  // Desen karesinin yüksekliği iki karşı bandın arası: üst ve alt (sol ve sağ) bant aynı satıra denk gelir.
  const desen = (id, donus, ara) =>
    s(
      "pattern",
      { id, patternUnits: "userSpaceOnUse", width: P, height: ara, patternTransform: donus },
      s("image", { href: adres(serit.dosya), x: 0, y: 0, width: P, height: B, preserveAspectRatio: "none" }),
    );
  g.append(
    s("defs", {}, desen("h3-serit-yatay", `translate(${ox} ${ust})`, gh - 2 * D - 1 - B), desen("h3-serit-dikey", `translate(${sol} ${oy + P}) rotate(-90)`, gw - 2 * D - 1 - B)),
    yol(`M${gx + I} ${ust}H${gx + gw - I}v${B}H${gx + I}ZM${gx + I} ${gy + gh - D - 0.5 - B}H${gx + gw - I}v${B}H${gx + I}Z`, { class: "h3-cerceve-serit", fill: "url(#h3-serit-yatay)" }),
    yol(`M${sol} ${gy + I}v${gh - 2 * I}h${B}V${gy + I}ZM${gx + gw - D - 0.5 - B} ${gy + I}v${gh - 2 * I}h${B}V${gy + I}Z`, { class: "h3-cerceve-serit", fill: "url(#h3-serit-dikey)" }),
  );
}

/** Kodla nakış (şerit resmi yoksa): şeridin ortasında yaldız çizgi ve eşit aralıklı baklavalar (rengi sırayla değişir). */
function nakisCiz(g, [gx, gy, gw, gh], M) {
  g.append(yol(elDortgen(gx + M, gy + M, gx + gw - M, gy + gh - M, 0.25, 7.3), { class: "h3-cerceve-yaldiz" }));
  // Nakış: şeridin ortasında, köşelerden uzakta, eşit aralıklı baklavalar (rengi sırayla değişir).
  let mavi = "";
  let kizil = "";
  const baklava = (x, y, r) => `M${x} ${y - r}L${x + r * 0.62} ${y}L${x} ${y + r}L${x - r * 0.62} ${y}Z`;
  const ARALIK = 24;
  let sira = 0;
  const kenar = (x0, y0, x1, y1) => {
    const boy = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.floor((boy - 2 * 28) / ARALIK);
    const bos = (boy - n * ARALIK) / 2;
    for (let i = 0; i <= n; i++) {
      const t = (bos + i * ARALIK) / boy;
      const d = baklava(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 2.6);
      if (sira++ % 2) kizil += d;
      else mavi += d;
    }
  };
  kenar(gx + M, gy + M, gx + gw - M, gy + M);
  kenar(gx + gw - M, gy + M, gx + gw - M, gy + gh - M);
  kenar(gx + gw - M, gy + gh - M, gx + M, gy + gh - M);
  kenar(gx + M, gy + gh - M, gx + M, gy + M);
  g.append(yol(mavi, { class: "h3-cerceve-nakis h3-cerceve-nakis-mavi" }), yol(kizil, { class: "h3-cerceve-nakis h3-cerceve-nakis-kizil" }));
}

/** Noktalı mil ölçeği (portolan usulü): iki ince çizgi arası şerit, her 50 milde çentik ve küçük daire, aralarda 10
 *  milde bir nokta. Mil: portolan mili, yaklaşık 1,25 km (tahminen; kaynaklar 1,2-1,3 km arası veriyor). y: şeridin
 *  alt kenarı. Harita birimiyle çizilir: her yakınlıkta doğrudur. */
export const MIL_KM = 1.25;
export function olcekCiz({ x, y }, kmBirim, { mil = 150 } = {}) {
  const birim = MIL_KM / kmBirim; // bir milin harita birimi
  const boy = mil * birim;
  const g = s("g", { class: "h3-olcek" });
  const h = 2.6;
  g.append(yol(elCizgi(x, y - h, x + boy, y - h, 0.12, 2.2) + elCizgi(x, y, x + boy, y, 0.12, 3.4), { class: "h3-olcek-kenar" }));
  let centik = "";
  let nokta = "";
  for (let m = 0; m <= mil; m += 10) {
    const px = x + m * birim;
    if (m % 50 === 0) centik += `M${px.toFixed(2)} ${y - h - 1.4}V${y + 1.4}`;
    else nokta += `M${px.toFixed(2)} ${y - h / 2}h0.01`;
  }
  g.append(yol(centik, { class: "h3-olcek-centik" }), yol(nokta, { class: "h3-olcek-nokta" }));
  for (let m = 0; m <= mil; m += 50) g.append(s("circle", { cx: x + m * birim, cy: y - h - 2.6, r: 0.95, class: "h3-olcek-daire" }));
  g.append(s("text", { x: x + boy, y: y + 7.5, class: "h3-olcek-yazi" }, `${mil} mil`));
  g.append(s("title", {}, `${mil} mil ≈ ${Math.round(mil * MIL_KM)} km (portolan mili yaklaşık 1,25 km; tahminen)`));
  return g;
}
