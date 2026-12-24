// Apartman · the 2D map: a site plan of the estate, seen from straight above.
//
// Same ground as the 3D estate (estateLayout in map3d.js, one unit a metre, north
// up), drawn like a sheet from the architect's drawer: lacquer, green marble,
// brass lines. planCiz() is pure markup, so node can test it. createPlan() puts the
// sheet on the page, moves it, and hangs the name plates and the matters over it.
//
// It has to stay light, because it is what a weak device gets: the sheet is drawn
// again only when something on it has changed, moving it is one transform, nothing
// runs while nobody touches it, and there is not one filter or endless animation.

import { ikon } from "./cizim.js";
import { izYerleri, izBakisi } from "./bina3d.js";
import { izDegerleri, YUVA } from "./izler.js";
import { blokAdlari } from "./isimler.js";
import { hava, karma, takvim } from "./takvim.js";
import { BLOCK, conditionBand, estateLayout, issueAnchors, SYSTEM_IDS } from "./map3d.js";

const K = 10; // drawing units in a metre
const KENAR = 64; // metres of neighbourhood around the estate
const n = (v) => Math.round(v * K * 10) / 10;
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// ---- pencil ------------------------------------------------------------------------
const kutu = (sinif, x, z, w, d, r = 0, ek = "") => `<rect class="${sinif}" x="${n(x)}" y="${n(z)}" width="${n(w)}" height="${n(d)}"${r ? ` rx="${n(r)}"` : ""}${ek}/>`;
const orta = (sinif, x, z, w, d, r, ek) => kutu(sinif, x - w / 2, z - d / 2, w, d, r, ek);
const daire = (sinif, x, z, r, ek = "") => `<circle class="${sinif}" cx="${n(x)}" cy="${n(z)}" r="${n(r)}"${ek}/>`;
const yol = (sinif, noktalar, kapali = false) => `<path class="${sinif}" d="${noktalar.map(([x, z], i) => `${i ? "L" : "M"}${n(x)} ${n(z)}`).join("")}${kapali ? "Z" : ""}"/>`;
const koy = (id, x, z, { olcek = 1, don = 0, renk = "" } = {}) => `<use href="#plan-${id}" transform="translate(${n(x)} ${n(z)})${don ? ` rotate(${don})` : ""}${olcek === 1 ? "" : ` scale(${Math.round(olcek * 100) / 100})`}"${renk ? ` style="color:${renk}"` : ""}/>`;

const ARABA_RENK = ["#cfc6b4", "#6d1a24", "#24395a", "#85888a", "#b8893f", "#285245", "#2b2c30", "#5b3840"];

/** Where the plan points for every system: the thing itself, in metres. */
export function planNoktalari(layout) {
  const a = layout.blocks[0];
  return {
    cati: [a.x, a.z],
    asansor: [a.x + BLOCK.width / 2 + 1.3, a.z],
    su: [layout.west, 8],
    elektrik: [layout.west, 0.5],
    isitma: [layout.west, -8],
    temizlik: [layout.halfW + 3.9, -15.6],
    guvenlik: [layout.extent.maxX - 1.1, 15.6],
    otopark: [(layout.halfW + 5.2 + layout.extent.maxX - 1.4) / 2, 1.2],
    court: [0, 0],
  };
}

/** The sheet: how much of the world it shows, in metres. */
export function planAlani(layout) {
  const e = layout.extent;
  return { x: e.minX - KENAR, z: e.minZ - KENAR, w: e.maxX - e.minX + KENAR * 2, d: e.maxZ - e.minZ + KENAR * 2 };
}

function kaliplar() {
  // Things that stand on the sheet many times are drawn once.
  const tac = [[0, -1.25, 0.95], [1.1, -0.5, 0.9], [0.95, 0.8, 0.95], [-0.3, 1.2, 0.95], [-1.2, 0.35, 0.95], [-0.95, -0.85, 0.85]];
  const dal = [0, 1, 2, 3, 4, 5, 6].map((k) => { const a = k * 0.9; return `M0 0L${n(Math.cos(a) * 1.7)} ${n(Math.sin(a) * 1.7)}`; }).join("");
  const cam = Array.from({ length: 20 }, (_, k) => { const a = (k / 20) * Math.PI * 2; const r = k % 2 ? 0.95 : 1.5; return `${k ? "L" : "M"}${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)}`; }).join("");
  return `<defs>
    <pattern id="plan-tas" width="24" height="24" patternUnits="userSpaceOnUse"><path class="p-derz" d="M0 0H24M0 12H24M0 0V12M12 12V24"/></pattern>
    <pattern id="plan-tarama" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path class="p-tarama" d="M0 0V9"/></pattern>
    <pattern id="plan-mermer" width="260" height="190" patternUnits="userSpaceOnUse"><path class="p-damar" d="M-10 40C40 20 60 78 118 58S196 18 270 46M20 200C48 150 96 168 120 124S190 104 210 60M150 200C176 168 232 176 270 140"/><path class="p-damar ince" d="M0 110C36 96 58 128 92 112M168 96C196 120 220 92 262 104M60 10C76 34 70 52 92 66"/></pattern>
    <radialGradient id="plan-isik"><stop offset="0" stop-color="#ffd48a" stop-opacity=".62"/><stop offset=".4" stop-color="#f2b75f" stop-opacity=".2"/><stop offset="1" stop-color="#f2b75f" stop-opacity="0"/></radialGradient>
    <g id="plan-agac"><circle class="p-golge" cx="7" cy="8" r="21"/><g class="p-tac">${tac.map(([x, z, r]) => `<circle cx="${n(x)}" cy="${n(z)}" r="${n(r)}"/>`).join("")}<circle r="13"/></g><g class="p-tac2"><circle cx="-5" cy="-6" r="7.500"/><circle cx="6" cy="-9" r="5"/><circle cx="-9" cy="4" r="4.500"/><circle cx="4" cy="3" r="5"/></g><path class="p-dal" d="${dal}"/></g>
    <g id="plan-cam"><circle class="p-golge" cx="5" cy="6" r="14"/><path class="p-cam" d="${cam}Z"/><circle class="p-cam2" r="5"/></g>
    <g id="plan-araba"><rect class="p-golge" x="-8" y="-20" width="20" height="45" rx="6"/><rect x="-9.500" y="-22" width="19" height="44" rx="5.500" fill="currentColor"/><path class="p-cam-on" d="M-7.500 -9Q0 -13 7.500 -9L6.300 -3H-6.300ZM-6.300 11H6.300L7.200 15.500Q0 18 -7.200 15.500Z"/><path class="p-far" d="M-7.500 -21.200H-3.500M3.500 -21.200H7.500"/></g>
    <g id="plan-lamba"><circle class="p-gece" r="58" fill="url(#plan-isik)"/><circle class="p-ampul" r="2.600"/></g>
    <g id="plan-bank"><rect class="p-ahsap" x="-9.500" y="-3" width="19" height="6" rx="1"/><path class="p-ince" d="M-9.500 0H9.500"/></g>
  </defs>`;
}

/** The streets, the terraces across them and their trees: quiet, so that the estate speaks. */
function mahalle(layout) {
  const e = layout.extent;
  const s = planAlani(layout);
  const [bx, by] = [s.x + s.w, s.z + s.d];
  const dogu = e.maxX + 9.5; // the street in front of the gate
  const [kuzey, guney, bati] = [e.minZ - 12.5, e.maxZ + 12.5, e.minX - 11];
  const g = 4.6; // half a street
  let c = kutu("p-sehir", s.x, s.z, s.w, s.d);
  c += kutu("p-kaldirim", bati + g, kuzey + g, dogu - bati - g * 2, guney - kuzey - g * 2, 0.8);
  // plots between the streets, each filled with a row of houses
  const xs = [[s.x, bati - 38], [bati - 29, bati - g], [bati + g, dogu - g], [dogu + g, dogu + 29], [dogu + 38, bx]];
  const zs = [[s.z, kuzey - g], [guney + g, by]];
  const ev = (x, z, w, d, k) => `${kutu("p-ev", x, z, w, d, 0)}${w > d ? yol("p-ev-cizgi", [[x + d / 2, z + d / 2], [x + w - d / 2, z + d / 2]]) + yol("p-ev-cizgi", [[x, z], [x + d / 2, z + d / 2], [x, z + d]]) + yol("p-ev-cizgi", [[x + w, z], [x + w - d / 2, z + d / 2], [x + w, z + d]]) : yol("p-ev-cizgi", [[x + w / 2, z], [x + w / 2, z + d]])}${k % 3 === 0 ? orta("p-ev-baca", x + w * 0.7, z + d * 0.3, 1, 1) : ""}`;
  let no = 0;
  const sira = (x0, x1, z0, z1, derin, yatay) => { // houses along the edge of a plot
    let u = (yatay ? x0 : z0) + 1.6;
    const son = (yatay ? x1 : z1) - 1.6;
    while (u < son - 5) {
      const en = Math.min(son - u, 8 + karma(77, no) * 7);
      const dr = derin * (0.84 + karma(78, no) * 0.16);
      c += yatay ? ev(u, z0, en, dr, no) : ev(x0, u, dr, en, no);
      u += en + (karma(79, no) < 0.3 ? 3.4 : 0.5);
      no += 1;
    }
  };
  for (const [x0, x1] of xs) {
    if (x1 - x0 < 12) continue;
    for (const [z0, z1] of zs) { c += kutu("p-ada", x0, z0, x1 - x0, z1 - z0, 0.6); }
    sira(x0, x1, zs[0][1] - 13.6, 0, 11.6, true); sira(x0, x1, zs[0][1] - 33, 0, 11.6, true);
    sira(x0, x1, zs[1][0] + 2, 0, 11.6, true); sira(x0, x1, zs[1][0] + 22, 0, 11.6, true);
    if (x0 < e.minX && x1 > e.maxX) continue; // the estate's own plot
    c += kutu("p-ada", x0, kuzey + g, x1 - x0, guney - kuzey - g * 2, 0.6);
    sira(x0 + 2, 0, kuzey + g, guney - g, Math.min(10.5, x1 - x0 - 4), false);
    if (x1 - x0 > 23) sira(x1 - 11.500, 0, kuzey + g, guney - g, 9.5, false);
  }
  for (const x of [bati, dogu]) c += yol("p-serit", [[x, s.z], [x, by]]);
  for (const z of [kuzey, guney]) c += yol("p-serit", [[s.x, z], [bx, z]]);
  c += Array.from({ length: 7 }, (_, k) => kutu("p-gecit", dogu - 4 + k * 1.2, 15.4, 0.6, 3)).join("");
  for (let z = e.minZ - 4; z < e.maxZ + 6; z += 8.5) if (z < 1 || z > 19) c += koy("agac", dogu + 5.7, z, { olcek: 0.72 });
  for (let x = e.minX + 6; x < e.maxX; x += 12) c += koy("agac", x, guney - 5.6, { olcek: 0.66 }) + koy("agac", x + 5, kuzey - 5.6, { olcek: 0.66 });
  for (let k = -3; k <= 3; k += 1) c += koy("lamba", dogu + (k % 2 ? 5 : -5), k * 19 + 4);
  // two cars that happen to be passing
  c += koy("araba", dogu + 2.2, -15, { renk: ARABA_RENK[4] }) + koy("araba", dogu - 2.2, 29, { don: 180, renk: ARABA_RENK[0] });
  return c;
}

function blok(b, ad, izler, durum) {
  const w = BLOCK.width / 2; const d = BLOCK.depth / 2; const c = 0.7;
  const [ww, dd] = [w + c, d + c]; const s = ww - dd;
  const y = b.rot ? -1 : 1; // which way the front door looks
  const p = (x, z) => [b.x + x * y, b.z + z * y];
  const parca = (sinif, x, z, en, boy, r, ek) => orta(sinif, ...p(x, z), en, boy, r, ek);
  const cati = (sinif, noktalar) => yol(sinif, noktalar.map(([x, z]) => [b.x + x, b.z + z]), true);
  let o = `<g data-blok="${b.id}">`;
  // light from the staircase and the front windows, the steps and the canopy
  o += `<ellipse class="p-gece" cx="${n(b.x)}" cy="${n(b.z + (d - 1) * y)}" rx="${n(w + 2)}" ry="${n(7.5)}" fill="url(#plan-isik)"/>`;
  o += parca("p-mermer", 0, d + 1.5, 5.4, 3) + [0.9, 1.5, 2.2].map((z) => yol("p-ince", [p(-2.7, d + z + 0.4), p(2.7, d + z + 0.4)])).join("");
  o += daire("p-gece", ...p(0, d + 2.4), 5, ' fill="url(#plan-isik)"');
  for (const x of [-3.4, 3.4]) o += daire("p-sus", ...p(x, d + 1.9), 0.62);
  // the lift tower, a glass box on the side wall
  const lx = w + 1.3;
  o += yol("p-golge", [p(lx - 1.4, -1.4), p(lx + 1.4, -1.4), p(lx + 1.4, 1.4), p(lx - 1.4, 1.4)].map(([x, z]) => [x + 2, z + 2.3]), true);
  // the shadow of eight storeys, then the hipped roof
  o += yol("p-golge", [[-ww, -dd], [ww, -dd], [ww + 3.4, -dd + 3.8], [ww + 3.4, dd + 3.8], [-ww + 3.4, dd + 3.8], [-ww, dd]].map(([x, z]) => [b.x + x, b.z + z]), true);
  o += cati("p-cati k", [[-ww, -dd], [ww, -dd], [s, 0], [-s, 0]]) + cati("p-cati g", [[-ww, dd], [ww, dd], [s, 0], [-s, 0]]) + cati("p-cati b", [[-ww, -dd], [-s, 0], [-ww, dd]]) + cati("p-cati d", [[ww, -dd], [s, 0], [ww, dd]]);
  let kiremit = "";
  for (let k = 1; k < 9; k += 1) { const f = k / 9; const x = ww - f * dd; const z = dd * (1 - f); kiremit += `M${n(b.x - x)} ${n(b.z - z)}H${n(b.x + x)}V${n(b.z + z)}H${n(b.x - x)}Z`; }
  o += `<path class="p-kiremit" d="${kiremit}"/>`;
  o += yol("p-mahya", [[b.x - ww, b.z - dd], [b.x - s, b.z], [b.x + s, b.z], [b.x + ww, b.z - dd]]) + yol("p-mahya", [[b.x - ww, b.z + dd], [b.x - s, b.z]]) + yol("p-mahya", [[b.x + ww, b.z + dd], [b.x + s, b.z]]);
  o += orta("p-sacak", b.x, b.z, ww * 2, dd * 2);
  for (const x of [-5.4, 4.6]) o += parca("p-golge", x + 0.5 * y, -2.6 + 0.6 * y, 1.3, 1.1) + parca("p-baca", x, -2.6, 1.3, 1.1) + parca("p-delik", x, -2.6, 0.7, 0.5);
  // dishes: one tidy one, or everybody their own
  if (izler.canak) o += daire("p-canak", ...p(1.6, -0.6), 1.15) + daire("p-canak-goz", ...p(1.6, -0.6), 0.3);
  else for (let k = 0; k < 5; k += 1) o += daire("p-canak", ...p(-7 + karma(b.index + 5, k) * 14, -4.3 + karma(b.index + 9, k) * 1.2), 0.42);
  if (b.index === 0) {
    const panel = (x, z) => orta("p-gunes", b.x + x, b.z + z, 1.76, 1.9) + yol("p-gunes-c", [[b.x + x - 0.88, b.z + z], [b.x + x + 0.88, b.z + z]]) + yol("p-gunes-c", [[b.x + x, b.z + z - 0.95], [b.x + x, b.z + z + 0.95]]);
    if (izler.gunes) for (let k = 0; k < 8; k += 1) o += panel(-6.62 + k * 1.9, 4.9);
    if (izler.gunesAz) o += panel(-1.02, 4.9) + panel(1.02, 4.9);
    // a roof that leaks has its blue sheet, one that is wearing has its patches
    if (durum.cati === "bad") o += yol("p-branda", [[-0.9, -4.9], [6.9, -5.3], [6.4, -1.1], [0.1, -1.5]].map(([x, z]) => [b.x + x, b.z + z]), true) + yol("p-ince", [[b.x + 2, b.z - 5], [b.x + 2.4, b.z - 1.4]]) + yol("p-ince", [[b.x + 4.6, b.z - 5.1], [b.x + 4.5, b.z - 1.3]]);
    else if (durum.cati === "fair") o += orta("p-yama", b.x + 4.2, b.z - 4, 2.2, 1.4) + orta("p-yama", b.x - 1.6, b.z - 3, 1.5, 1.1);
    if (izler.iskele) { let t = ""; for (let k = 0; k <= 8; k += 1) t += `M${n(b.x - 9.5 + k * 2.375)} ${n(b.z + d + 1.2)}v${n(1.9)}`; o += orta("p-iskele", b.x, b.z + d + 2.15, 19.2, 1.9) + `<path class="p-iskele-c" d="${t}"/>`; }
  }
  o += parca("p-tente", 0, d + 1.55, 4.4, 1.7) + parca("p-tente-ic", 0, d + 1.55, 3.7, 1);
  const [ax, az] = p(lx, 0);
  o += orta("p-kule", ax, az, 2.8, 2.8) + yol("p-kule-c", [[ax - 1.4, az - 1.4], [ax + 1.4, az + 1.4]]) + yol("p-kule-c", [[ax + 1.4, az - 1.4], [ax - 1.4, az + 1.4]]) + orta("p-kabin", ax, az, 1.5, 1.5);
  // letter on a brass seal, name along the eaves of the front
  o += daire("p-muhur", b.x - 6.7, b.z, 1.75) + `<text class="p-harf" x="${n(b.x - 6.7)}" y="${n(b.z + 0.82)}">${b.id}</text>`;
  o += `<text class="p-ad" x="${n(b.x)}" y="${n(b.rot ? b.z - 3.3 : b.z + (b.index === 0 && (izler.gunes || izler.gunesAz) ? 2.9 : 4.6))}">${esc(ad)}</text>`;
  return `${o}</g>`;
}

/**
 * The whole sheet as SVG markup. Pure: the same save gives the same drawing.
 * @param {object} s the save
 */
export function planCiz(s, { etiket = "", bina = s.apt?.bina || "Daramcık" } = {}) {
  const layout = estateLayout(s.site?.blocks || 2);
  const e = layout.extent;
  const alan = planAlani(layout);
  const [k1, k2] = [layout.halfW, BLOCK.court / 2];
  const deger = Object.fromEntries((s.building?.parts || []).map((x) => [x.id, Math.round(Number(x.condition) || 0)]));
  const durum = Object.fromEntries(SYSTEM_IDS.map((id) => [id, conditionBand(deger[id])]));
  const izler = Object.fromEntries(izDegerleri(s).map((v, i) => [YUVA[i], v]));
  const yer = izYerleri(layout, BLOCK);
  const N = planNoktalari(layout);
  const adlar = blokAdlari(bina, layout.count);
  const sis = (id, ic, sinif = "") => `<g class="p-sistem ${durum[id]} ${sinif}" data-sistem="${id}">${ic}</g>`;
  const [x0, z0, x1, z1] = [e.minX - 1, e.minZ - 3, e.maxX + 1.5, e.maxZ + 3];
  let c = mahalle(layout);

  // the plot, its wall and the opening of the gate
  c += kutu("p-golge", x0 + 0.5, z0 + 0.6, x1 - x0, z1 - z0) + kutu("p-avlu", x0, z0, x1 - x0, z1 - z0) + kutu("p-tas", x0, z0, x1 - x0, z1 - z0);
  c += kutu("p-asfalt", x1 - 0.6, 5.6, 5.6, 8);
  c += yol("p-duvar", [[x1, 5.6], [x1, z0], [x0, z0], [x0, z1], [x1, z1], [x1, 13.6]]) + yol("p-duvar-ic", [[x1, 5.6], [x1, z0], [x0, z0], [x0, z1], [x1, z1], [x1, 13.6]]);
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [x1, 5.6], [x1, 13.6]]) c += orta("p-baba", x, z, 1.1, 1.1);

  // the court: lawn, paths, fountain
  c += kutu("p-cim", -k1 - 1, -k2 + 3.2, k1 * 2 + 3, k2 * 2 - 6.4, 1.4) + kutu("p-cim-damar", -k1 - 1, -k2 + 3.2, k1 * 2 + 3, k2 * 2 - 6.4, 1.4);
  c += kutu("p-yol", -k1 - 1.6, -1.1, k1 * 2 + 4.4, 2.2);
  for (const x of new Set(layout.blocks.map((b) => b.x))) c += kutu("p-yol", x - 1.3, -k2 + 0.4, 2.6, k2 * 2 - 0.8);
  c += daire("p-yol", 0, 0, 4.3) + daire("p-halka", 0, 0, 3.6) + daire("p-tekne", 0, 0, 2.5) + daire("p-su", 0, 0, 2.05) + daire("p-dalga", 0, 0, 1.35) + daire("p-tekne", 0, 0, 0.42);
  for (const [x, z, don] of [[-3.8, 4.4, 0], [3.9, 4.6, 0], [-7.6, -2, 90]]) c += koy("bank", x, z, { don });
  const kp = [layout.cols === 2 ? 19 : k1 * 0.55 + 1.6, 3.4];
  const alti = Array.from({ length: 6 }, (_, k) => [kp[0] + Math.cos((k / 6) * Math.PI * 2) * 2.2, kp[1] + Math.sin((k / 6) * Math.PI * 2) * 2.2]);
  c += yol("p-kameriye", alti, true) + alti.map((q) => yol("p-ince", [kp, q])).join("");
  const sx = -7.2; c += orta("p-kum", sx, 6.4, 4.6, 3.2, 0.5) + yol("p-salincak", [[sx - 1.7, 6.4], [sx + 1.7, 6.4]]) + [-0.7, 0.7].map((k) => orta("p-ahsap", sx + k, 6.4 + k * 0.4, 0.6, 0.35)).join("");

  // pipes and cables: behind the blocks, from the yard to every back wall
  const hat = (id, i) => {
    const t = -k1 - 2.2 - i * 0.9;
    const [, z] = N[id];
    const [ust, alt] = [e.minZ - 0.5 - i * 0.75, e.maxZ + 0.5 + i * 0.75];
    let g = yol("p-hat", [[layout.west, z], [t, z]]) + yol("p-hat", [[k1 - 7 - i, ust], [t, ust], [t, layout.count > 1 ? alt : z], ...(layout.count > 1 ? [[k1 - 7 - i, alt]] : [])]);
    for (const b of layout.blocks) { const x = b.x + 5 - i * 1.1; g += yol("p-hat", [[x, b.rot ? alt : ust], [x, b.z + (b.rot ? 1 : -1) * (BLOCK.depth / 2 + 0.7)]]); }
    return g;
  };
  // the yard: boiler house, transformer, water tank
  const Wx = layout.west;
  c += kutu("p-hizmet", Wx - 4.4, -13, 8.6, 25, 0.5);
  c += sis("isitma", hat("isitma", 0) + orta("p-golge", Wx + 0.9, -7, 7, 7) + orta("p-yapi", Wx, -8, 7, 7) + orta("p-yapi-ic", Wx, -8, 6, 6) + daire("p-baca", Wx - 1.5, -8.6, 1) + daire("p-delik", Wx - 1.5, -8.6, 0.55));
  c += sis("elektrik", hat("elektrik", 1) + orta("p-golge", Wx + 0.7, 1.2, 3.6, 3.2) + orta("p-yapi", Wx, 0.5, 3.6, 3.2) + `<path class="p-simsek" d="M${n(Wx + 0.25)} ${n(-0.7)}l-9 13h6l-3 11 10-14h-6l3-10z"/>`);
  c += sis("su", hat("su", 2) + daire("p-golge", Wx + 0.8, 8.9, 2.2) + daire("p-yapi", Wx, 8, 2.2) + daire("p-su", Wx, 8, 1.6) + daire("p-dalga", Wx, 8, 0.9) + (durum.su === "bad" ? `<path class="p-birikinti" d="M${n(Wx + 1.4)} ${n(10.3)}q14 -7 24 3t-7 14q-13 7 -22 -2t5 -15z"/>` : ""));

  // the car park: two rows of bays, an aisle, whoever is in
  const [px0, pz0, px1, pz1] = [k1 + 5.2, -13, e.maxX - 1.4, 15.5];
  let bay = "";
  for (let z = pz0 + 1.35; z < pz1 - 1; z += 2.7) { bay += `M${n(px0)} ${n(z)}h${n(5)}`; if (z < 4.5 || z > 14) bay += `M${n(px1)} ${n(z)}h${n(-5)}`; }
  let oto = kutu("p-asfalt", px0, pz0, px1 - px0, pz1 - pz0, 0.4) + kutu("p-asfalt", px1 - 1, 5.6, x1 - px1 + 1.2, 8) + `<path class="p-bay" d="${bay}"/>`;
  const orx = (px0 + px1) / 2;
  oto += `<path class="p-ok" d="M${n(orx + 1.6)} ${n(-4)}v${n(-4)}m-7 9l7 -9l7 9M${n(orx - 1.6)} ${n(4)}v${n(4)}m-7 -9l7 9l7 -9"/>`;
  if (durum.otopark !== "good") oto += [[orx + 0.6, -10.4, 1], [px0 + 6.4, 9.6, 1.4], ...(durum.otopark === "bad" ? [[orx - 1.2, 12.4, 1.7], [orx + 1.9, 2.6, 1.3]] : [])].map(([x, z, r]) => `<path class="p-cukur" d="M${n(x - r)} ${n(z)}q${n(r * 0.5)} ${n(-r)} ${n(r * 1.3)} ${n(-r * 0.4)}t${n(r * 0.4)} ${n(r)}q${n(-r * 0.7)} ${n(r * 0.7)} ${n(-r * 1.7)} ${n(-r * 0.6)}z"/>`).join("");
  c += sis("otopark", oto + kutu("p-cerceve", px0, pz0, px1 - px0, pz1 - pz0, 0.4));
  const adet = 5 + Math.min(5, layout.count);
  for (let k = 0; k < adet; k += 1) {
    const sol = k % 2; const sira = 0.5 + Math.floor(k / 2) + (k > 5 ? 1 : 0); const z = pz0 + 1.35 + sira * 2.7;
    if (z < pz1 - 3 && (sol || z < 4)) c += koy("araba", sol ? px0 + 2.6 : px1 - 2.6, z, { don: sol ? 90 : -90, renk: ARABA_RENK[k % 8] });
  }

  // the gate: booth, barrier, and the light over it
  const [gx, gz] = N.guvenlik;
  let kapi = orta("p-golge", gx + 0.6, gz + 0.8, 2.8, 2.8) + orta("p-yapi", gx, gz, 2.8, 2.8) + orta("p-kulube", gx, gz, 1.7, 1.7);
  kapi += durum.guvenlik === "bad" ? yol("p-bariyer", [[x1, 13.4], [x1 + 5.4, 8.6]]) : yol("p-bariyer", [[x1, 13.4], [x1, 5.9]]);
  c += daire("p-gece", gx, gz - 2.6, 6, ' fill="url(#plan-isik)"') + sis("guvenlik", kapi);

  c += layout.blocks.map((b) => blok(b, adlar[b.index] || "", izler, durum)).join("");
  c += sis("asansor", orta("p-cerceve", ...N.asansor, 3.6, 3.6, 0.3)) + sis("cati", orta("p-cerceve", ...N.cati, BLOCK.width + 2.2, BLOCK.depth + 2.2, 0.3));

  // bins; the bags beside them count the weeks nobody cleaned
  const [cx, cz] = N.temizlik;
  let cop = [0, 1].map((k) => orta("p-kova", cx - 0.7, cz - 1.2 + k * 2.4, 1.4, 2, 0.3) + yol("p-ince", [[cx - 1.4, cz - 1.2 + k * 2.4], [cx, cz - 1.2 + k * 2.4]])).join("");
  const torba = Math.max(0, Math.min(12, Math.ceil((66 - (deger.temizlik ?? 66)) / 5)));
  for (let k = 0; k < torba; k += 1) cop += daire(`p-torba t${k % 3}`, cx + 0.9 + karma(3, k) * 1.500, cz - 2.4 + karma(4, k) * 5, 0.42 + karma(6, k) * 0.2);
  c += sis("temizlik", cop + orta("p-cerceve", cx + 0.2, cz, 4.6, 6.2, 0.4));
  if (durum.temizlik === "bad") for (let k = 0; k < 14; k += 1) c += orta("p-cer", -k1 + karma(21, k) * k1 * 2, (karma(22, k) < 0.5 ? -1 : 1) * (10.4 + karma(23, k) * 1.7), 0.35, 0.25);

  // what decisions have left standing
  const [sahaX, sahaZ] = yer.saha;
  if (izler.kale) c += orta("p-saha", sahaX, sahaZ, 7.4, 4.4, 0.2) + yol("p-saha", [[sahaX, sahaZ - 2.2], [sahaX, sahaZ + 2.2]]) + daire("p-saha", sahaX, sahaZ, 0.9) + [-1, 1].map((k) => orta("p-kale", sahaX + k * 3.7, sahaZ, 0.5, 2)).join("") + daire("p-top", sahaX + 1.3, sahaZ - 0.7, 0.26);
  if (izler.kedievi) c += orta("p-golge", yer.kedievi[0] + 0.4, yer.kedievi[1] + 0.4, 2.3, 1.8) + orta("p-kedi", ...yer.kedievi, 2.3, 1.8) + yol("p-ince", [[yer.kedievi[0] - 1.15, yer.kedievi[1]], [yer.kedievi[0] + 1.15, yer.kedievi[1]]]);
  if (izler.aski) c += yol("p-salincak", [[yer.aski[0] - 1.5, yer.aski[1]], [yer.aski[0] + 1.5, yer.aski[1]]]) + orta("p-hali", ...yer.aski, 2, 0.7);
  if (izler.dolap) c += orta("p-dolap", yer.dolap[0], yer.dolap[1], 2.6, 0.9) + [-0.65, 0, 0.65].map((k) => yol("p-ince", [[yer.dolap[0] + k, yer.dolap[1] - 0.45], [yer.dolap[0] + k, yer.dolap[1] + 0.45]])).join("");
  if (izler.kamera || izler.sahte) { const [x, z] = yer.kamera; if (izler.kamera) c += yol("p-gorus", [[x, z], [x + 7.5, z - 3.4], [x + 7.5, z + 4.4]], true); c += daire(izler.kamera ? "p-ampul" : "p-delik", x, z, 0.5); }
  if (izler.sarj) c += orta("p-sarj", ...yer.sarj, 0.8, 1.3, 0.2);
  if (izler.kardan) c += daire("p-kardan", ...yer.kardan, 0.75) + daire("p-kardan", yer.kardan[0], yer.kardan[1], 0.42);

  // trees last, over everything they shade
  const agac = [[-4.6, -4.6, 1.15], [layout.cols > 1 ? 22.4 : 7.4, 7, 0.9], [-k1 + 1.4, -5.4, 0.85], [-k1 + 0.6, 4.4, 0.8]];
  for (let k = 1; k < layout.cols; k += 1) { const x = -k1 + k * BLOCK.pitch; if (Math.abs(x) > 6) agac.push([x, -6, 1.05], [x + 0.6, 5.6, 0.95]); }
  c += agac.map(([x, z, olcek]) => koy("agac", x, z, { olcek })).join("");
  for (const id of ["ihlamur", "erik", "muz"]) if (izler[id]) c += koy("agac", ...yer.fidan, { olcek: 0.35 + izler[id] * 0.65 });
  for (let k = 0; k < 7; k += 1) c += koy("cam", x1 - 1.7, z0 + 2.2 + k * 2.2, { olcek: 0.7 });
  for (let k = 0; k < 4; k += 1) c += koy("cam", x0 + 1.8, 15.5 + k * 3, { olcek: 0.8 });
  for (const x of layout.blocks.filter((b) => !b.rot).map((b) => b.x)) for (const [q, z] of [[-6.5, -9.4], [6.5, 9.4]]) c += koy("lamba", x + q, z);
  c += koy("lamba", orx, pz0 + 1) + koy("lamba", px1 + 0.6, 4.6);
  if (izler.yilbasi) for (const b of layout.blocks) for (let k = 0; k <= 12; k += 1) c += daire(`p-yilbasi t${k % 3}`, b.x - 9.6 + k * 1.6, b.z + (b.rot ? -1 : 1) * 6.35, 0.2);

  const t = takvim(s.week);
  return `<svg class="plan-kagit" viewBox="${n(alan.x)} ${n(alan.z)} ${n(alan.w)} ${n(alan.d)}" role="img" aria-label="${esc(etiket)}" data-mevsim="${t.mevsim}" data-hava="${hava(s.meta?.seed || 1, s.week)}">${kaliplar()}${c}</svg>`;
}

// ---- on the page ---------------------------------------------------------------------

/** How the sheet lies in its frame: whole estate, or as much of it as stays readable. */
export function planOturt(layout, w, h, { ust = 0, alt = 0 } = {}) {
  const e = layout.extent;
  const [x0, x1, z0, z1] = [e.minX - 2, e.maxX + 3.5, e.minZ - 4, e.maxZ + 4];
  const s = Math.min(14, Math.max(h < 200 ? 3.1 : 3.7, Math.min((w - (w > 700 ? 130 : 16)) / (x1 - x0), (h - ust - alt) / (z1 - z0))));
  // Too much estate for the frame: begin at Blok A, the rest is a drag away.
  const x = (x1 - x0) * s > w ? x0 + w / 2 / s : (x0 + x1) / 2;
  const boy = h - ust - alt;
  return { x, z: (z1 - z0) * s > boy + 1 ? z0 + boy / 2 / s : (z0 + z1) / 2, s };
}

/**
 * Gives every plate the free place nearest to the one it asked for: inside the frame,
 * off the buttons, off the plates before it. The ones listed first choose first; where the
 * frame is full, a plate that may be left out (`feda`) is marked `sigmadi`.
 */
export function planAyir(kutular, { w, h, ust = 0, engeller = [], ara = 5 } = {}) {
  const dolu = engeller.map(([l, t, r, b]) => ({ x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: b - t }));
  for (const k of kutular) {
    const icX = (x) => Math.min(w - k.w / 2 - 6, Math.max(k.w / 2 + 6, x));
    const icY = (y) => Math.min(h - k.h / 2 - 6, Math.max(ust + k.h / 2 + 4, y));
    const carpar = (x, y) => dolu.some((d) => Math.abs(x - d.x) < (k.w + d.w) / 2 + ara - 0.01 && Math.abs(y - d.y) < (k.h + d.h) / 2 + ara - 0.01);
    const [x0, y0] = [icX(k.x), icY(k.y)];
    let en = carpar(x0, y0) ? Infinity : 0;
    [k.x, k.y] = [x0, y0];
    if (en) {
      const xs = [x0]; const ys = [y0];
      for (const d of dolu) { const a = (k.w + d.w) / 2 + ara; const b = (k.h + d.h) / 2 + ara; xs.push(icX(d.x - a), icX(d.x + a)); ys.push(icY(d.y - b), icY(d.y + b)); }
      for (const x of xs) for (const y of ys) {
        const uzak = Math.hypot(x - x0, y - y0);
        if (uzak < en && !carpar(x, y)) { en = uzak; k.x = x; k.y = y; }
      }
    }
    k.sigmadi = en === Infinity;
    if (!k.sigmadi || !k.feda) dolu.push(k);
  }
  return kutular;
}

/** Where a plate would like to hang: pixels from the thing it names, and which of its sides faces it (0: its middle). */
const ASKI = { cati: [22, -24, 0], asansor: [20, -30, 1], temizlik: [24, 6, 1], guvenlik: [-6, 40, 0], otopark: [0, 0, 0], su: [0, 38, 0], elektrik: [-20, 0, -1], isitma: [-32, 0, -1] };
const DAIRE = [0, 14, 0];

/**
 * The map on the page.
 * @param {object} o
 * @param {(t: string[]) => string} o.L            picks [tr, en, pl]
 * @param {Record<string, string[]>} o.adlar      names of the eight systems
 * @param {(issue: object) => string} o.baslik    title of a matter
 * @param {(issue: object) => string} o.yuz       portrait for a matter
 * @param {(id: string) => void} o.onSistem
 * @param {(id: string) => void} o.onMesele
 * @param {() => Element[]} o.engeller            what lies over the map and must stay readable
 * @param {() => number} o.altlik                 height of a strip that covers the foot of the map
 */
export function createPlan({ L, adlar, baslik, yuz, onSistem, onMesele, engeller = () => [], altlik = () => 0, sakin = false }) {
  const el = document.createElement("div");
  el.className = "plan";
  el.tabIndex = 0;
  el.setAttribute("role", "group");
  el.innerHTML = `<div class="plan-tasi"></div><svg class="plan-ipler" aria-hidden="true"><path/></svg><div class="plan-levhalar"></div>
    <div class="plan-olcek" aria-hidden="true"><svg viewBox="-20 -24 40 46"><circle r="14"/><path d="M0 -12L4 0L0 12L-4 0Z"/><path class="ok" d="M0 -12L4 0H-4Z"/><text y="-16.500"></text></svg><span><i></i><b></b></span></div>`;
  const [tasi, , levhalar, olcek] = el.children;
  const ip = el.querySelector(".plan-ipler path");
  let layout = estateLayout(2);
  let kam = null; // { x, z, s }: metres at the middle of the free frame, pixels in a metre
  let gor = { w: 0, h: 0, ust: 0, alt: 0, serit: 0 };
  let elle = false; // the player has moved the sheet
  let duruslu = "iso";
  let cizili = "";
  let basili = 0; // scale the sheet was last laid out at
  let kareli = 0;
  let durul = 0;
  let geri = 0;
  let kopruler = [];
  const levha = new Map();

  const ortaX = () => gor.w / 2;
  const ortaY = () => (gor.ust + gor.h - gor.alt) / 2;
  const ekran = (x, z) => [(x - kam.x) * kam.s + ortaX(), (z - kam.z) * kam.s + ortaY()];
  const enAz = () => planOturt(layout, gor.w, gor.h, gor).s * 0.8;
  function sinirla() {
    const e = layout.extent;
    kam.s = Math.min(34, Math.max(enAz(), kam.s));
    kam.x = Math.min(e.maxX + 8, Math.max(e.minX - 6, kam.x));
    kam.z = Math.min(e.maxZ + 6, Math.max(e.minZ - 6, kam.z));
  }
  /** Moving is one transform; the drawing is laid out anew, sharp, once the hand rests. */
  function yerlestir() {
    const a = planAlani(layout);
    const [x, y] = ekran(a.x, a.z);
    const k = kam.s / basili;
    tasi.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)${Math.abs(k - 1) < 1e-4 ? "" : ` scale(${k})`}`;
  }
  function bas() {
    clearTimeout(durul);
    tasi.classList.remove("oynuyor");
    if (!kam) return;
    const a = planAlani(layout);
    if (basili !== kam.s) {
      basili = kam.s;
      tasi.style.width = `${a.w * basili}px`;
      tasi.style.height = `${a.d * basili}px`;
      const m = [5, 10, 20, 50].find((v) => v * basili >= 56) || 50;
      olcek.querySelector("i").style.width = `${Math.round(m * basili)}px`;
      olcek.querySelector("b").textContent = `${m} m`;
    }
    yerlestir();
  }
  function kare() {
    kareli = 0;
    if (!kam || !gor.w) return;
    yerlestir();
    diz();
  }
  const iste = () => { kareli ||= requestAnimationFrame(kare); };
  function oynat() {
    tasi.classList.add("oynuyor");
    clearTimeout(durul);
    durul = setTimeout(bas, 140);
    iste();
  }
  let yolculuk = 0;
  function git(hedef, aninda = sakin) {
    cancelAnimationFrame(yolculuk);
    const once = kam && { ...kam };
    kam = { ...hedef };
    sinirla();
    const son = { ...kam };
    if (aninda || !once || !basili) { bas(); diz(); return; }
    const t0 = performance.now();
    const adim = (t) => {
      const u = Math.min(1, Math.max(0, (t - t0) / 320));
      const k = 1 - (1 - u) ** 3;
      kam = { x: once.x + (son.x - once.x) * k, z: once.z + (son.z - once.z) * k, s: once.s * (son.s / once.s) ** k };
      yerlestir();
      diz();
      if (u < 1) yolculuk = requestAnimationFrame(adim); else bas();
    };
    tasi.classList.add("oynuyor");
    clearTimeout(durul);
    yolculuk = requestAnimationFrame(adim);
  }
  function durus(ad) {
    if (ad !== "bina") return planOturt(layout, gor.w, gor.h, gor);
    const a = layout.blocks[0];
    return { x: a.x + 1.4, z: a.z + 3.4, s: Math.min(24, (gor.w - 20) / 25, (gor.h - gor.ust - gor.alt) / 21) };
  }
  function yakinlas(carpan, x = ortaX(), y = ortaY()) {
    cancelAnimationFrame(yolculuk);
    const [wx, wz] = [(x - ortaX()) / kam.s + kam.x, (y - ortaY()) / kam.s + kam.z];
    kam.s *= carpan;
    sinirla();
    kam.x = wx - (x - ortaX()) / kam.s;
    kam.z = wz - (y - ortaY()) / kam.s;
    sinirla();
    elle = true;
    oynat();
  }

  // ---- plates ----
  function levhaYaz(durumlar, sorunlar, odak, etiketli) {
    const N = planNoktalari(layout);
    const gruplar = new Map();
    if (etiketli) for (const p of durumlar) gruplar.set(p.id, { nokta: N[p.id], aski: ASKI[p.id], sistem: p, sorun: [] });
    for (const a of sorunlar) {
      // From above all the flats of Blok A share one front, so their matters stand in one row before it.
      const key = a.key.startsWith("flat:") ? "ev" : a.key;
      const g = gruplar.get(key) || { nokta: N[key] || [layout.blocks[0].x - 6, layout.blocks[0].z + BLOCK.depth / 2 + 1.6], aski: ASKI[key] || DAIRE, sorun: [] };
      g.sorun.push(a.issue);
      gruplar.set(key, g);
    }
    for (const [key, l] of levha) if (!gruplar.has(key)) { l.el.remove(); levha.delete(key); }
    for (const [key, g] of gruplar) {
      let l = levha.get(key);
      if (!l) { l = { el: document.createElement("div") }; l.el.className = "plan-levha"; levhalar.append(l.el); levha.set(key, l); }
      Object.assign(l, g, { onem: Math.max(0, ...g.sorun.map((i) => i.severity || 1)) });
      const p = g.sistem;
      const bant = p && conditionBand(p.condition);
      const v = p && Math.round(p.condition);
      const ic = `${p ? `<button type="button" class="plan-cip ${bant}" data-sistem="${p.id}" aria-label="${esc(L(adlar[p.id]))} ${v}/100">${ikon(p.id)}<span>${esc(L(adlar[p.id]))}</span><b>${v}</b><u style="width:${v}%"></u></button>` : ""}${g.sorun.map((i) => {
        const sev = Math.max(1, Math.min(5, i.severity || 1));
        const ad = baslik(i);
        return `<button type="button" class="estate-pin ${i.id === odak ? "is-focus" : ""}" data-mesele="${esc(i.id)}" data-sev="${sev}" aria-label="${esc(ad)} · ${esc(L(["gecikme riski", "delay risk", "ryzyko zwłoki"]))} ${sev}/5"><span class="estate-pin__yuz">${yuz(i)}</span><span class="estate-pin__sev">${sev}</span><span class="estate-pin__title">${esc(ad)}</span></button>`;
      }).join("")}`;
      if (l.ic !== ic) { l.ic = ic; l.el.innerHTML = ic; l.w = 0; }
      l.el.classList.toggle("odakta", g.sorun.some((i) => i.id === odak));
    }
  }
  function olc() {
    for (const l of levha.values()) if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
    const r = el.getBoundingClientRect();
    kopruler = [olcek, ...engeller()].map((x) => x.getBoundingClientRect()).filter((q) => q.width > 4)
      .map((q) => [q.left - r.left, q.top - r.top, q.right - r.left, q.bottom - r.top]).filter((q) => q[2] > 0 && q[0] < gor.w && q[3] > gor.ust && q[1] < gor.h);
  }
  const gizle = (l, on) => { if (l.gizli !== on) { l.gizli = on; l.el.classList.toggle("kayip", on); } };
  function diz() {
    const acik = [];
    for (const l of levha.values()) {
      const [px, py] = ekran(...l.nokta);
      const disarida = px < -8 || px > gor.w + 8 || py < gor.ust - 8 || py > gor.h - gor.serit + 8;
      // A plain plate leaves with its thing; an open matter waits at the edge.
      if (disarida && !l.sorun.length) gizle(l, true);
      else acik.push({ l, feda: !l.sorun.length, px, py, x: px + l.aski[0] + (l.aski[2] * l.w) / 2, y: py + l.aski[1], w: l.w, h: l.h });
    }
    // Matters first, then whatever is in the worst state; on a tiny frame the healthy ones give way.
    acik.sort((a, b) => b.l.onem - a.l.onem || (a.l.sistem?.condition ?? 0) - (b.l.sistem?.condition ?? 0));
    planAyir(acik, { w: gor.w, h: gor.h - gor.serit, ust: gor.ust, engeller: kopruler });
    let d = "";
    for (const k of acik) {
      gizle(k.l, k.sigmadi && k.feda);
      if (k.l.gizli) continue;
      k.l.el.style.transform = `translate(${Math.round(k.x - k.w / 2)}px, ${Math.round(k.y - k.h / 2)}px)`;
      if (Math.abs(k.x - k.px) > k.w / 2 || Math.abs(k.y - k.py) > k.h / 2) d += `M${Math.round(k.px)} ${Math.round(k.py)}m-2.500 0a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0 -5 0m2.500 0L${Math.round(k.x)} ${Math.round(k.y)}`;
    }
    ip.setAttribute("d", d);
  }

  // ---- hands ----
  const parmak = new Map();
  let tut = null;
  let surudu = false;
  const yerel = (e) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  el.addEventListener("pointerdown", (e) => {
    if (e.button > 0 || !kam) return;
    parmak.set(e.pointerId, yerel(e));
    cancelAnimationFrame(yolculuk);
    if (parmak.size === 1) { surudu = false; tut = yerel(e); }
  });
  el.addEventListener("pointermove", (e) => {
    const eski = parmak.get(e.pointerId);
    if (!eski || !kam) return;
    const yeni = yerel(e);
    if (parmak.size > 1) {
      const diger = [...parmak].find(([id]) => id !== e.pointerId)[1];
      const oran = Math.hypot(yeni.x - diger.x, yeni.y - diger.y) / Math.max(20, Math.hypot(eski.x - diger.x, eski.y - diger.y));
      surudu = true;
      yakinlas(oran, (yeni.x + diger.x) / 2, (yeni.y + diger.y) / 2);
    } else {
      if (!surudu && Math.hypot(yeni.x - tut.x, yeni.y - tut.y) < 6) return;
      // Only a real drag takes the pointer, so that a tap still reaches the plate under it.
      if (!surudu) { surudu = true; el.setPointerCapture?.(e.pointerId); }
      kam.x -= (yeni.x - eski.x) / kam.s;
      kam.z -= (yeni.y - eski.y) / kam.s;
      sinirla();
      elle = true;
      oynat();
    }
    parmak.set(e.pointerId, yeni);
  });
  const birak = (e) => { parmak.delete(e.pointerId); };
  for (const olay of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(olay, birak);
  // A hand that lets go outside the frame has let go as well.
  el.addEventListener("pointerleave", (e) => { if (!el.hasPointerCapture?.(e.pointerId)) birak(e); });
  el.addEventListener("click", (e) => {
    if (surudu) { surudu = false; e.stopPropagation(); return; }
    const mesele = e.target.closest("[data-mesele]");
    if (mesele) { onMesele(mesele.dataset.mesele); return; }
    const sistem = e.target.closest("[data-sistem]");
    if (sistem) onSistem(sistem.dataset.sistem);
  });
  el.addEventListener("dblclick", (e) => { if (kam && !e.target.closest("button")) { const q = yerel(e); yakinlas(1.7, q.x, q.y); } });
  el.addEventListener("wheel", (e) => {
    if (!kam) return;
    e.preventDefault();
    const q = yerel(e);
    yakinlas(Math.exp(-(e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY) * (e.ctrlKey ? 0.008 : 0.0016)), q.x, q.y);
  }, { passive: false });
  el.addEventListener("keydown", (e) => {
    if (!kam || e.target !== el) return;
    const adim = 60 / kam.s;
    if (e.key === "ArrowLeft") kam.x -= adim; else if (e.key === "ArrowRight") kam.x += adim;
    else if (e.key === "ArrowUp") kam.z -= adim; else if (e.key === "ArrowDown") kam.z += adim;
    else if (e.key === "+" || e.key === "=") yakinlas(1.25); else if (e.key === "-" || e.key === "_") yakinlas(0.8);
    else if (e.key === "0") api.bak("iso"); else return;
    e.preventDefault();
    if (e.key.startsWith("Arrow")) { sinirla(); elle = true; oynat(); }
  });

  function boyut() {
    const [w, h] = [el.clientWidth, el.clientHeight];
    if (!w || !h) return;
    const degisti = w !== gor.w || h !== gor.h;
    gor.w = w; gor.h = h;
    gor.serit = altlik();
    gor.alt = gor.serit + (h < 420 ? 8 : 66); // on a phone the buttons may lie over the sheet
    olcek.style.marginBottom = `${gor.serit}px`;
    if (degisti) for (const l of levha.values()) l.w = 0;
    olc();
    if (!kam || (degisti && !elle)) git(durus(duruslu), true);
    else { if (degisti) sinirla(); bas(); diz(); }
  }
  const izle = new ResizeObserver(boyut);
  izle.observe(el);
  document.fonts?.ready.then(() => { for (const l of levha.values()) l.w = 0; if (gor.w) { olc(); diz(); } });

  let sonOdak = null;
  const api = {
    el,
    guncelle(s, { acik = [], odak = null, ust = 0, etiketli = true, saat = "night", takip = true } = {}) {
      const adet = Math.max(1, Number(s.site?.blocks) || 2);
      const dil = L(["tr", "en", "pl"]);
      const anahtar = JSON.stringify([adet, s.apt?.bina, dil, s.week, s.meta?.seed, izDegerleri(s), (s.building?.parts || []).map((p) => Math.round(p.condition))]);
      if (anahtar !== cizili) {
        const once = layout.count;
        cizili = anahtar;
        layout = estateLayout(adet);
        tasi.innerHTML = planCiz(s, { etiket: L(["Sitenin vaziyet planı", "Site plan of the estate", "Plan sytuacyjny osiedla"]) });
        el.setAttribute("aria-label", L(["Sitenin 2D haritası. Ok tuşlarıyla kaydır, artı ve eksiyle yakınlaş.", "2D map of the estate. Arrow keys move it, plus and minus zoom.", "Mapa 2D osiedla. Strzałki przesuwają, plus i minus przybliżają."]));
        olcek.querySelector("text").textContent = L(["K", "N", "N"]);
        if (once !== layout.count) { kam = null; basili = 0; elle = false; duruslu = "iso"; }
      }
      el.dataset.saat = saat;
      gor.ust = Math.max(0, ust);
      el.style.setProperty("--ust", `${Math.round(gor.ust)}px`);
      levhaYaz(SYSTEM_IDS.map((id) => s.building.parts.find((p) => p.id === id)).filter(Boolean), issueAnchors(acik, s.residents || [], layout), odak, etiketli);
      boyut();
      if (odak !== sonOdak) {
        sonOdak = odak;
        const l = odak && [...levha.values()].find((x) => x.sorun.some((i) => i.id === odak));
        if (l && kam && takip) { const [x, y] = ekran(...l.nokta); if (x < 30 || x > gor.w - 30 || y < gor.ust + 20 || y > gor.h - 30) git({ x: l.nokta[0], z: l.nokta[1], s: kam.s }); }
      }
    },
    bak(ad) { duruslu = ad; elle = false; clearTimeout(geri); if (kam) git(durus(ad)); },
    yakinlas(yon) { if (kam) git({ ...kam, s: kam.s * (yon > 0 ? 1.45 : 1 / 1.45) }); elle = true; },
    /** Goes over to something a decision has put up, and comes back unless told to stay. */
    goster(id, kal = false) {
      const g = izBakisi(id, layout, BLOCK);
      if (!g || !kam) return false;
      clearTimeout(geri);
      elle = false;
      git({ x: g.hedef[0], z: g.hedef[2], s: Math.max(kam.s, Math.min(18, gor.w / 30)) });
      if (!kal) geri = setTimeout(() => { if (!elle) api.bak(duruslu); }, 7600);
      else elle = true;
      return true;
    },
    /** Something came to lie over the map, or left. */
    engel() { if (gor.w && kam) { olc(); diz(); } },
    destroy() { izle.disconnect(); clearTimeout(durul); clearTimeout(geri); cancelAnimationFrame(kareli); cancelAnimationFrame(yolculuk); el.remove(); },
    debug: () => ({ kam: { ...kam }, gor: { ...gor }, dugum: tasi.querySelectorAll("*").length, levha: levha.size }),
  };
  return api;
}
