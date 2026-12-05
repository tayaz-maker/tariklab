// FETRET harita sürüm 3: atlas süsleri ve şehir vinyetleri. Hepsi kodla çizilir (özgün; hiçbir haritadan, oyundan
// ya da yazı tipinden kopya değildir): şehir vinyetleri (önem sırasıyla), İstanbul'un surlu vinyeti, portolan rüzgâr
// gülü, kadırga ve yelkenli, kartuş, derece cetvelli çift çerçeve ve köşe süsleri, ölçek. Çizgiler mürekkep tonunda;
// renkler harita-v3.css'teki mürekkep ve boya tonlarıyla uyumlu. Grok'un PARTİ 12 süs çizimleri gelince sanat.susResmi
// ile bunların üstüne çarpılarak (multiply) bindirilir.
import { s } from "./parcalar.js";

const MUREKKEP = "#3b2817";
const KAGIT = "#f2e6c6";
const KAGIT_KOYU = "#dcc896";
const KIREMIT = "#a4553a"; // kubbe ve kule külahı
const DENIZ = "#39636f";
const OKRA = "#a4773a";
const GOVDE = "#5a3d25"; // gemi teknesi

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
const kule = (x, yUst, yAlt, w, kulah = true) => [duvar(`M${x - w / 2} ${yAlt}V${yUst}H${x + w / 2}V${yAlt}Z`), kulah ? dam(`M${x - w / 2 - 0.8} ${yUst}L${x} ${yUst - w * 1.3}L${x + w / 2 + 0.8} ${yUst}Z`) : duvar(mazgalli(x - w / 2 - 0.6, x + w / 2 + 0.6, yUst, yUst + 2, 1.2))];
const kubbe = (x, y, r, govde = 3) => [duvar(`M${x - r} ${y}V${y + govde}H${x + r}V${y}Z`), dam(`M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z`)];
const kapi = (x, yAlt, w = 3.2) => kara(`M${x - w / 2} ${yAlt}V${yAlt - w}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${yAlt - w}V${yAlt}Z`);
const zemin = (x0, x1, y) => yol(`M${x0} ${y}Q${(x0 + x1) / 2} ${y + 3} ${x1} ${y}`, { fill: "none", stroke: MUREKKEP, "stroke-width": 1, "stroke-linecap": "round" });

/** Şehir vinyetleri (<symbol>): sehir (il merkezi), payitaht (şehzade ya da devlet merkezi), istanbul (surlu). */
export function vinyetSembolleri() {
  const sehir = s(
    "symbol",
    { id: "h3-v-sehir", viewBox: "-16 -16 32 32" },
    zemin(-14, 14, 9.5),
    ...kubbe(0, -1, 4.5, 4),
    ...kule(-8.5, -4, 9, 4.2),
    ...kule(8.5, -2, 9, 4),
    duvar(mazgalli(-12, 12, 3, 9.5)),
    kapi(0, 9.5),
  );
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
  const kuleler = [[-22, 9], [-21.6, 3.7], [-21.3, -1.7], [-21, -7], [-12.7, -8.7], [-4.3, -10.3], [4, -12], [13.5, -7], [23, -2], [16, 4.5], [9, 11], [-0.3, 10.3], [-10.7, 9.7]];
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
  g.append(
    s("circle", { r: r * 1.02, fill: "none", stroke: MUREKKEP, "stroke-width": 0.9 }),
    s("circle", { r: r * 0.93, fill: "none", stroke: MUREKKEP, "stroke-width": 0.45 }),
  );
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
    // Kuzey: uçta küçük bir mızrak başı ve K harfi.
    g.append(
      yol(`M0 ${-r * 1.02}l${-r * 0.06} ${-r * 0.09}l${r * 0.06} ${-r * 0.13}l${r * 0.06} ${r * 0.13}Z`, { fill: KIREMIT, stroke: MUREKKEP, "stroke-width": 0.5 }),
      s("text", { x: 0, y: -r * 1.3, class: "h3-pusula-k" }, "K"),
    );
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
export function kartusCiz({ x, y, w, h }, baslik, alt, kmBirim = 1.47) {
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
  const yaprak = (px, py, yon) => yol(`M${px - 22} ${py}Q${px - 11} ${py - yon * 9} ${px} ${py - yon * 2}Q${px + 11} ${py - yon * 9} ${px + 22} ${py}M${px - 6} ${py - yon * 1}Q${px} ${py - yon * 9} ${px + 6} ${py - yon * 1}`, { fill: "none", stroke: MUREKKEP, "stroke-width": 0.8, "stroke-linecap": "round" });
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
    olcekCiz({ x: x + w / 2 - 100 / kmBirim, y: by + 61 }, kmBirim),
  );
  return g;
}

/** Çift çerçeve: dış ve iç çizgi arasında derece cetveli (eşit aralıklı izdüşümde her derece bir dilim), köşelerde
 *  dörtgen süs. Çerçeve harita birimiyle çizilir; gezinti katmanının dışında, haritanın üstünde durur. */
export function cerceveCiz([gx, gy, gw, gh], izdusum) {
  const g = s("g", { class: "h3-cerceve" });
  const D = 2;
  const I = 13;
  const [b0, b1] = izdusum?.boylam ?? [18.5, 39.5];
  const [e0, e1] = izdusum?.enlem ?? [34.8, 46.8];
  const bx = (lon) => gx + ((lon - b0) / (b1 - b0)) * gw;
  const ey = (lat) => gy + ((e1 - lat) / (e1 - e0)) * gh;
  const dis = `M${gx + D} ${gy + D}H${gx + gw - D}V${gy + gh - D}H${gx + D}Z`;
  const ic = `M${gx + I} ${gy + I}H${gx + gw - I}V${gy + gh - I}H${gx + I}Z`;
  g.append(yol(`${dis}${ic}`, { "fill-rule": "evenodd", class: "h3-cerceve-zemin" }));
  // Cetvel şeridi: iki ince çizgi arası; dilimler sırayla dolu.
  const c0 = 5.5;
  const c1 = 9.5;
  let dolu = "";
  const yatay = (yU, yA) => {
    let i = 0;
    for (let lon = Math.floor(b0); lon < b1; lon++, i++) {
      const xa = Math.max(gx + I, bx(lon));
      const xb = Math.min(gx + gw - I, bx(lon + 1));
      if (xb > xa && i % 2 === 0) dolu += `M${xa} ${yU}H${xb}V${yA}H${xa}Z`;
    }
  };
  const dikey = (xU, xA) => {
    let i = 0;
    for (let lat = Math.floor(e1); lat > e0 - 1; lat--, i++) {
      const ya = Math.max(gy + I, ey(lat + 1));
      const yb = Math.min(gy + gh - I, ey(lat));
      if (yb > ya && i % 2 === 0) dolu += `M${xU} ${ya}V${yb}H${xA}V${ya}Z`;
    }
  };
  yatay(gy + c0, gy + c1);
  yatay(gy + gh - c1, gy + gh - c0);
  dikey(gx + c0, gx + c1);
  dikey(gx + gw - c1, gx + gw - c0);
  g.append(
    yol(dolu, { class: "h3-cerceve-dilim" }),
    yol(`M${gx + c0} ${gy + c0}H${gx + gw - c0}V${gy + gh - c0}H${gx + c0}ZM${gx + c1} ${gy + c1}H${gx + gw - c1}V${gy + gh - c1}H${gx + c1}Z`, { class: "h3-cerceve-cetvel" }),
    yol(dis, { class: "h3-cerceve-dis" }),
    yol(ic, { class: "h3-cerceve-ic" }),
  );
  // Köşe süsleri: kare kutu, içinde dört yapraklı gül.
  for (const [cx, cy] of [[gx + I / 2, gy + I / 2], [gx + gw - I / 2, gy + I / 2], [gx + I / 2, gy + gh - I / 2], [gx + gw - I / 2, gy + gh - I / 2]]) {
    const r = I / 2 - D / 2;
    g.append(
      yol(`M${cx - r} ${cy - r}h${2 * r}v${2 * r}h${-2 * r}Z`, { class: "h3-cerceve-kose" }),
      yol(`M${cx} ${cy - r * 0.8}Q${cx + r * 0.35} ${cy - r * 0.35} ${cx} ${cy}Q${cx - r * 0.35} ${cy - r * 0.35} ${cx} ${cy - r * 0.8}ZM${cx} ${cy + r * 0.8}Q${cx + r * 0.35} ${cy + r * 0.35} ${cx} ${cy}Q${cx - r * 0.35} ${cy + r * 0.35} ${cx} ${cy + r * 0.8}ZM${cx - r * 0.8} ${cy}Q${cx - r * 0.35} ${cy - r * 0.35} ${cx} ${cy}Q${cx - r * 0.35} ${cy + r * 0.35} ${cx - r * 0.8} ${cy}ZM${cx + r * 0.8} ${cy}Q${cx + r * 0.35} ${cy - r * 0.35} ${cx} ${cy}Q${cx + r * 0.35} ${cy + r * 0.35} ${cx + r * 0.8} ${cy}Z`, { class: "h3-cerceve-gul" }),
    );
  }
  return g;
}

/** Ölçek çubuğu: 0-200 km, 50 km'lik dilimler sırayla dolu; üstte sayılar. y: çubuğun alt kenarı. */
export function olcekCiz({ x, y }, kmBirim) {
  const yuz = 100 / kmBirim;
  const g = s("g", { class: "h3-olcek" });
  for (let i = 0; i < 4; i++) g.append(s("rect", { x: x + (i * yuz) / 2, y: y - 3.2, width: yuz / 2, height: 3.2, class: i % 2 ? "h3-olcek-bos" : "h3-olcek-dolu" }));
  g.append(
    s("rect", { x, y: y - 3.2, width: 2 * yuz, height: 3.2, class: "h3-olcek-kenar" }),
    s("text", { x, y: y - 6 }, "0"),
    s("text", { x: x + yuz, y: y - 6 }, "100"),
    s("text", { x: x + 2 * yuz, y: y - 6 }, "200 km"),
  );
  return g;
}
