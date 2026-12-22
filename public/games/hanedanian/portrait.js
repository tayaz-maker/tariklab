// Faces drawn from genes. A child takes each feature from one parent with a
// little drift, so families look related; age, rank and scars come on top.
// Everything is SVG text: no image files, sharp at every size.

export const GENE_KEYS = ["skin", "hair", "eye", "width", "jaw", "chin", "nose", "noseW", "eyeSize", "slant", "brow", "lips", "cheek", "curl"];

export function randomGenes(random) {
  const g = {};
  for (const key of GENE_KEYS) g[key] = Math.round(random() * 100) / 100;
  // Most people here are dark haired and brown eyed.
  g.hair = Math.round(Math.pow(random(), 1.7) * 100) / 100;
  g.eye = Math.round(Math.pow(random(), 1.6) * 100) / 100;
  return g;
}

export function childGenes(a, b, random) {
  const g = {};
  for (const key of GENE_KEYS) {
    const from = random() < 0.5 ? a[key] : b[key],
      other = from === a[key] ? b[key] : a[key];
    const value = from * 0.82 + other * 0.18 + (random() - 0.5) * 0.12;
    g[key] = Math.round(Math.max(0, Math.min(1, value)) * 100) / 100;
  }
  return g;
}

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;
const blend = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
function ramp(stops, t) {
  const p = Math.max(0, Math.min(0.9999, t)) * (stops.length - 1),
    i = Math.floor(p);
  return blend(stops[i], stops[i + 1], p - i);
}
const dark = (c, t) => blend(c, "#160d08", t);
const light = (c, t) => blend(c, "#fff6e2", t);
const n = (v) => Math.round(v * 10) / 10;

const SKIN = ["#f4d6b8", "#ebc19a", "#d9a679", "#c08a5d", "#9c6a45"];
const HAIR = ["#17110e", "#2a1a12", "#4a2c1a", "#7a4522", "#b07a3c"];
const EYE = ["#33200f", "#54371b", "#5c6b35", "#3d6d7e"];

/** 0..1 how grey the hair is at this age. */
const greyness = (age, gene) => Math.max(0, Math.min(1, (age - 40 - gene * 8) / 26));

function clothes(p) {
  const { house, rank, sex, child, fine, coat, trim } = p;
  const body = "M8 122C9 102 20 95 36 91L50 96 64 91C80 95 91 102 92 122Z";
  let out = `<clipPath id="${p.id}b"><path d="${body}"/></clipPath><path d="${body}" fill="${coat}"/><path d="M50 96 64 91C80 95 91 102 92 122H56Z" fill="${dark(coat, 0.2)}" opacity=".7"/>`;
  if (rank === "ruler")
    out += `<path d="M22 97C30 90 38 90 50 101 62 90 70 90 78 97 72 108 60 112 50 122 40 112 28 108 22 97Z" fill="#e9dcc0"/><path d="M27 99l4 5m4-7 3 6m35-4-4 5m-4-7-3 6M42 104l2 5m14-5-2 5" stroke="#3b2a1c" stroke-width="1.6" stroke-linecap="round"/><circle cx="50" cy="112" r="3.4" fill="#e2ad33" stroke="#7a5312" stroke-width="1"/>`;
  else if (fine === "war" && !child)
    out += `<g clip-path="url(#${p.id}b)"><rect y="88" width="100" height="36" fill="#5c625f"/>${[0, 1, 2, 3, 4].map((r) => `<path d="${Array.from({ length: 16 }, (_, i) => `M${n(i * 7 - 4 + (r % 2) * 3.5)} ${n(94 + r * 6.4)}h6v4.6q-3 3-6 0z`).join("")}" fill="${r % 2 ? "#9aa09c" : "#868c88"}" stroke="#3f4442" stroke-width=".8"/>`).join("")}<path d="M50 86H92V124H56Z" fill="#161a18" opacity=".26"/></g><path d="M34 92 50 106 66 92 60 88 50 97 40 88Z" fill="${trim}"/><path d="M34 92 50 106 66 92" fill="none" stroke="${dark(trim, 0.4)}" stroke-width="1.1"/>`;
  else if (sex === "f")
    out += `<path d="M35 91C38 104 62 104 65 91L61 89C58 98 42 98 39 89Z" fill="${trim}"/><path d="M37 95C40 109 60 109 63 95" fill="none" stroke="#e2ad33" stroke-width="1.5" stroke-dasharray=".2 3.1" stroke-linecap="round"/><path d="M50 106V122" stroke="${trim}" stroke-width="3"/>`;
  else out += `<path d="M36 91 50 122 64 91 59 89 50 108 41 89Z" fill="${trim}"/><path d="M41 89 50 108 59 89" fill="none" stroke="${dark(trim, 0.35)}" stroke-width="1"/>`;
  if (house) out += `<path d="M8 122C9 112 13 105 20 100L27 122Z" fill="${dark(coat, 0.32)}" opacity=".55"/>`;
  return out;
}

function headgear(p) {
  const { sex, rank, fine, child, age, house, coat, trim, top, half, hair } = p,
    color = house || "#7a4a2a",
    deep = dark(color, 0.28),
    L = 50 - half,
    R = 50 + half;
  if (age < 3) return `<path d="M${L - 3} 50C${L - 4} 22 ${R + 4} 22 ${R + 3} 50 ${R - 4} 36 ${L + 4} 36 ${L - 3} 50Z" fill="${light(color, 0.3)}"/>`;
  if (child) {
    if (sex === "f") return `<path d="M${L - 1} 40C${L + 4} 30 ${R - 4} 30 ${R + 1} 40L${R + 1} 36C${R - 5} 25 ${L + 5} 25 ${L - 1} 36Z" fill="${color}"/><circle cx="50" cy="31" r="2" fill="#e2ad33"/>`;
    return p.variant % 3 === 0 ? "" : `<path d="M${L - 0.5} 37C${L} 20 ${R} 20 ${R + 0.5} 37 ${R - 6} 32 ${L + 6} 32 ${L - 0.5} 37Z" fill="${color}"/><path d="M${L - 1} 38C${L + 6} 32 ${R - 6} 32 ${R + 1} 38L${R + 1} 35C${R - 6} 29 ${L + 6} 29 ${L - 1} 35Z" fill="${deep}"/>`;
  }
  if (sex === "f") {
    if (rank === "ruler" || rank === "spouse")
      return `<path d="M${L - 3} 42C${L - 4} 30 ${L + 6} 23 ${L + 8} 8 46 3 54 3 ${R - 8} 8 ${R - 6} 23 ${R + 4} 30 ${R + 3} 42 ${R - 6} 33 ${L + 6} 33 ${L - 3} 42Z" fill="${color}"/><path d="M${L + 7} 14C46 10 54 10 ${R - 7} 14M${L + 3} 26C44 21 56 21 ${R - 3} 26" fill="none" stroke="${light(color, 0.45)}" stroke-width="1.4"/><path d="M${L - 3} 41C${L + 6} 32 ${R - 6} 32 ${R + 3} 41L${R + 3} 37C${R - 6} 28 ${L + 6} 28 ${L - 3} 37Z" fill="#e2ad33"/><g fill="#f4cf62" stroke="#8a5f16" stroke-width=".6">${Array.from({ length: 7 }, (_, i) => { const u = (i - 3) / 3; return `<circle cx="${n(50 + u * (half - 1))}" cy="${n(40.4 - (1 - u * u) * 4.6 + 1)}" r="1.9"/>`; }).join("")}</g><path d="M${L - 3} 39C${L - 11} 60 ${L - 9} 82 ${L - 14} 100L${L - 5} 101C${L - 3} 80 ${L - 2} 60 ${L + 0.5} 44ZM${R + 3} 39C${R + 11} 60 ${R + 9} 82 ${R + 14} 100L${R + 5} 101C${R + 3} 80 ${R + 2} 60 ${R - 0.5} 44Z" fill="${light(color, 0.62)}" opacity=".92"/>`;
    if (p.variant % 3 === 0) return `<path d="M${L - 2} 41C${L + 5} 31 ${R - 5} 31 ${R + 2} 41L${R + 2} 36C${R - 5} 26 ${L + 5} 26 ${L - 2} 36Z" fill="${color}"/><path d="M50 27V37" stroke="#f4cf62" stroke-width="2.4" stroke-dasharray="2 1.6"/>`;
    if (p.variant % 3 === 1) return `<path d="M${L - 4} 58C${L - 9} 20 38 ${top - 6} 50 ${top - 6}S${R + 9} 20 ${R + 4} 58C${R + 2} 44 ${R - 3} 34 50 32 ${L + 3} 34 ${L - 2} 44 ${L - 4} 58Z" fill="${light(color, 0.18)}"/><path d="M${L - 4} 57C${L - 9} 76 ${L - 2} 88 ${L - 7} 99L40 95 ${L + 1} 74ZM${R + 4} 57C${R + 9} 76 ${R + 2} 88 ${R + 7} 99L60 95 ${R - 1} 74Z" fill="${light(color, 0.06)}"/><path d="M${L - 1} 47C${L + 3} 35 ${R - 3} 35 ${R + 1} 47" fill="none" stroke="#f4cf62" stroke-width="1.3" stroke-dasharray=".2 2.7" stroke-linecap="round"/>`;
    return `<path d="M${L - 1} 38C${L + 6} 30 ${R - 6} 30 ${R + 1} 38" fill="none" stroke="#e2ad33" stroke-width="2.2"/><circle cx="50" cy="33" r="2.6" fill="${color}" stroke="#e2ad33" stroke-width="1"/>`;
  }
  if (rank === "ruler")
    return `<path d="M${L + 1} 32C${L + 2} 14 42 2 50 0 58 2 ${R - 2} 14 ${R - 1} 32Z" fill="${color}"/><path d="M50 0C58 2 ${R - 2} 14 ${R - 1} 32H56C57 18 54 7 50 0Z" fill="${deep}" opacity=".7"/><path d="M42 30C42 17 46 8 50 1 54 8 58 17 58 30" fill="none" stroke="#f4cf62" stroke-width="1.5"/><path d="M${L - 5} 41C${L - 7} 31 ${L + 2} 27 50 26.6 ${R - 2} 27 ${R + 7} 31 ${R + 5} 41 ${R - 5} 34.6 ${L + 5} 34.6 ${L - 5} 41Z" fill="#5c4330"/><path d="M${L - 3} 36l2.4-3m3 .4 1.6-3.6m4 1.8.8-3.8m5 2.4 0-3.8m6.4 3.8 0-3.8m6 3.8-.6-3.8m6.4 5-1.6-3.6m5 4.6-2.6-3" stroke="#8a6a4c" stroke-width="1.5" stroke-linecap="round"/><circle cx="50" cy="24" r="3.6" fill="#c0392b" stroke="#f4cf62" stroke-width="1.6"/><path d="M50 20C48 12 52 6 57-2 58 7 56 14 52 20.6Z" fill="#fbf3dc" stroke="#8b7a55" stroke-width=".7"/>`;
  if (fine === "war")
    return `<path d="M${L - 2} 41C${L - 3} 20 42 11 50 6 58 11 ${R + 3} 20 ${R + 2} 41 ${R - 5} 35 ${L + 5} 35 ${L - 2} 41Z" fill="#a3a7a6"/><path d="M50 6C58 11 ${R + 3} 20 ${R + 2} 41 ${R - 5} 36.4 58 35.6 54 35.4 56 24 54 14 50 6Z" fill="#6f7473"/><path d="M50 6V0" stroke="#c9a33d" stroke-width="2.4" stroke-linecap="round"/><path d="M${L - 3} 42C${L + 5} 35 ${R - 5} 35 ${R + 3} 42L${R + 3} 37C${R - 5} 30 ${L + 5} 30 ${L - 3} 37Z" fill="#c9a33d"/><path d="M48.4 34H51.6V52L50 54 48.4 52Z" fill="#8b908f"/><path d="M${L - 3} 41C${L - 7} 56 ${L - 7} 70 ${L - 9} 82L${L + 1} 78V46ZM${R + 3} 41C${R + 7} 56 ${R + 7} 70 ${R + 9} 82L${R - 1} 78V46Z" fill="#7c817f"/><path d="M${L - 5} 50h5m-6 6h6m-6 6h6m-7 6h7M${R + 5} 50h-5m6 6h-6m6 6h-6m7 6h-7" stroke="#4d5150" stroke-width=".9"/>`;
  if (fine === "mind")
    return `<path d="M${L - 4} 39C${L - 8} 22 38 13 52 14 68 15 ${R + 8} 26 ${R + 4} 39 ${R - 5} 32 ${L + 5} 32 ${L - 4} 39Z" fill="#efe6cf"/><path d="M${L - 4} 36C40 24 58 20 ${R + 3} 30M${L - 1} 28C42 18 56 15 ${R} 22M${L - 3} 39C42 32 60 27 ${R + 5} 36" fill="none" stroke="#c9b991" stroke-width="1.5"/><path d="M44 15C46 8 55 8 57 15Z" fill="${color}"/>`;
  if (fine === "shadow")
    return `<path d="M${L - 6} 70C${L - 10} 30 36 12 50 12S${R + 10} 30 ${R + 6} 70C${R + 3} 50 ${R - 2} 35 50 33 ${L + 2} 35 ${L - 3} 50 ${L - 6} 70Z" fill="${dark(color, 0.55)}"/><path d="M${L - 6} 68C${L - 10} 84 ${L - 6} 92 ${L - 12} 102L42 97 ${L - 1} 76ZM${R + 6} 68C${R + 10} 84 ${R + 6} 92 ${R + 12} 102L58 97 ${R + 1} 76Z" fill="${dark(color, 0.62)}"/>`;
  return p.variant % 4 === 0
    ? ""
    : `<path d="M${L} 35C${L + 1} 17 41 12 50 12S${R - 1} 17 ${R} 35Z" fill="${p.variant % 2 ? color : "#b98d5b"}"/><path d="M${L - 3} 40C${L - 4} 32 ${L + 4} 29.4 50 29 ${R - 4} 29.4 ${R + 4} 32 ${R + 3} 40 ${R - 5} 34.4 ${L + 5} 34.4 ${L - 3} 40Z" fill="${p.variant % 2 ? "#4c3626" : deep}"/>`;
}

function beard(p) {
  const { sex, age, variant, hair, half, jaw, chinY, mouthY, skin } = p;
  if (sex === "f" || age < 17) return "";
  const c = hair,
    style = age < 22 ? variant % 2 : age > 58 ? 3 + (variant % 3) : variant % 6;
  const m = mouthY;
  const stache = (droop) =>
    `<path d="M50 ${n(m - 4.4)}C46 ${n(m - 5)} 42 ${n(m - 2.6)} ${n(40.6 - droop * 0.4)} ${n(m + 1 + droop)}C43 ${n(m + 0.2)} 47 ${n(m - 1.4)} 50 ${n(m - 1.8)}C53 ${n(m - 1.4)} 57 ${n(m + 0.2)} ${n(59.4 + droop * 0.4)} ${n(m + 1 + droop)}C58 ${n(m - 2.6)} 54 ${n(m - 5)} 50 ${n(m - 4.4)}Z" fill="${c}"/>`;
  const sides = (drop) => `<path d="M${50 - half + 0.4} 55C${50 - half} 66 ${50 - jaw - 1.6} ${chinY - 5} ${50 - jaw * 0.56} ${chinY + drop * 0.45}Q50 ${chinY + drop} ${50 + jaw * 0.56} ${chinY + drop * 0.45}C${50 + jaw + 1.6} ${chinY - 5} ${50 + half} 66 ${50 + half - 0.4} 55 ${50 + half - 2.6} 64 ${50 + jaw * 0.86} ${mouthY - 2} 57 ${mouthY - 3.4}L56 ${mouthY + 3.6}Q50 ${mouthY + 5.4} 44 ${mouthY + 3.6}L43 ${mouthY - 3.4}C${50 - jaw * 0.86} ${mouthY - 2} ${50 - half + 2.6} 64 ${50 - half + 0.4} 55Z" fill="${c}"/>`;
  if (style === 0) return age > 24 ? `<path d="M${50 - jaw} ${mouthY - 1}Q50 ${chinY + 3} ${50 + jaw} ${mouthY - 1}L${50 + jaw * 0.7} ${chinY - 2}Q50 ${chinY + 1.6} ${50 - jaw * 0.7} ${chinY - 2}Z" fill="${blend(skin, c, 0.35)}" opacity=".5"/>` : "";
  if (style === 1) return stache(1);
  if (style === 2) return stache(6.4);
  if (style === 3) return sides(3) + stache(1.4);
  if (style === 4) return sides(11) + stache(2.4);
  return sides(age > 58 ? 22 : 8) + stache(3);
}

/**
 * person: { id, sex, genes, traits?, wound? }, options: { age, rank, fine, color, size, dead, bare }
 * rank: ruler | spouse | heir | kin | child, fine: best skill (war | mind | tongue | shadow)
 */
export function portraitSVG(person, { age = 30, rank = "kin", fine = "tongue", color = "#8a5a3a", size = 96, dead = false, label = "", plain = false, uid = "" } = {}) {
  const g = person.genes,
    sex = person.sex,
    child = age < 14,
    variant = Math.floor((g.curl * 97 + g.brow * 61 + g.lips * 41) * 10) % 60,
    old = Math.max(0, Math.min(1, (age - 46) / 26));
  const skin = ramp(SKIN, g.skin * 0.86 + old * 0.05),
    shadeSkin = dark(skin, 0.2),
    lineSkin = dark(skin, 0.5);
  const grey = child ? 0 : greyness(age, g.curl),
    hair = blend(ramp(HAIR, g.hair), "#e9e4da", grey * 0.92),
    hairDeep = dark(hair, 0.3);
  const small = child ? 1 : 0,
    young = Math.max(0, Math.min(1, (18 - age) / 14));
  const half = (sex === "f" ? 18.2 : 19.4) + g.width * 3.2 + young * 1.2,
    jaw = (sex === "f" ? 10.6 : 13) + g.jaw * (sex === "f" ? 3.6 : 5.6) + young * 2.4,
    cheek = half + 0.3 + g.cheek * 1.5,
    chinY = (sex === "f" ? 78.6 : 80) + g.chin * 4.6 - young * 5.4,
    top = 24,
    eyeY = 54 + young * 3,
    mouthY = chinY - 8.2 - g.chin * 0.8 + young * 1.4;
  const head = `M50 ${top}C${n(50 + half * 0.86)} ${top} ${n(50 + half)} 36 ${n(50 + half)} 49C${n(50 + cheek)} 60 ${n(50 + jaw + 2.4)} ${n(chinY - 8)} ${n(50 + jaw * 0.64)} ${n(chinY - 2.6)}Q50 ${n(chinY + 2.4)} ${n(50 - jaw * 0.64)} ${n(chinY - 2.6)}C${n(50 - jaw - 2.4)} ${n(chinY - 8)} ${n(50 - cheek)} 60 ${n(50 - half)} 49C${n(50 - half)} 36 ${n(50 - half * 0.86)} ${top} 50 ${top}Z`;
  const coats = { war: dark(color, 0.42), mind: blend(color, "#d8c9a4", 0.5), tongue: color, shadow: dark(color, 0.66) };
  const coat = rank === "ruler" ? dark(color, 0.12) : child ? light(color, 0.2) : coats[fine] || color,
    trim = rank === "ruler" ? "#e2ad33" : fine === "shadow" ? "#3a342c" : light(color, 0.72);
  const id = uid || `p${person.id}`.replace(/[^\w-]/g, "");
  const p = { id, sex, rank, fine, child, age, house: color, coat, trim, top, half, jaw, chinY, mouthY, hair, skin, variant };
  const covered = !child && sex === "m" && (fine === "war" || rank === "ruler" || fine === "shadow");

  // Back hair and braids.
  let back = "";
  if (sex === "f" && age >= 3) {
    const len = child ? 86 : 104;
    back = `<path d="M${n(50 - half - 2)} 44C${n(50 - half - 7)} 64 ${n(50 - half - 4)} 84 ${n(50 - half - 5)} ${len}L${n(50 - half + 11)} ${len - 4}V60H${n(50 + half - 11)}V${len - 4}L${n(50 + half + 5)} ${len}C${n(50 + half + 4)} 84 ${n(50 + half + 7)} 64 ${n(50 + half + 2)} 44 ${n(50 + half)} 22 ${n(50 - half)} 22 ${n(50 - half - 2)} 44Z" fill="${hairDeep}"/>`;
  } else if (sex === "m" && !child && variant % 5 > 1 && !covered)
    back = `<path d="M${n(50 - half - 1)} 42C${n(50 - half - 4)} 62 ${n(50 - half - 2)} 76 ${n(50 - half - 1)} 88L${n(50 - half + 9)} 82V60H${n(50 + half - 9)}V82L${n(50 + half + 1)} 88C${n(50 + half + 2)} 76 ${n(50 + half + 4)} 62 ${n(50 + half + 1)} 42Z" fill="${hairDeep}"/>`;

  // Hairline over the forehead.
  let front = "";
  const bald = sex === "m" && age > 44 && g.curl > 0.62;
  if (age >= 3 && !bald) {
    if (sex === "f")
      front = `<path d="M${n(50 - half - 0.8)} 55C${n(50 - half - 3)} 24 40 ${top - 5} 50 ${top - 5}S${n(50 + half + 3)} 24 ${n(50 + half + 0.8)} 55C${n(50 + half - 1.6)} 42 ${n(50 + half - 7)} 34 ${variant % 2 ? 50 : 44} 31 ${n(50 - half + 6)} 35 ${n(50 - half + 1.6)} 43 ${n(50 - half - 0.8)} 55Z" fill="${hair}"/>`;
    else
      front = `<path d="M${n(50 - half - 0.6)} 51C${n(50 - half - 3)} 26 40 ${top - 5} 50 ${top - 5}S${n(50 + half + 3)} 26 ${n(50 + half + 0.6)} 51C${n(50 + half - 1.2)} 44 ${n(50 + half - 3)} 38 ${n(50 + half - 5)} 35Q${variant % 2 ? 54 : 46} ${child ? 39 : 31.4} ${n(50 - half + 5)} 35C${n(50 - half + 3)} 38 ${n(50 - half + 1.2)} 44 ${n(50 - half - 0.6)} 51Z" fill="${hair}"/>`;
  }

  const ew = 4.5 + g.eyeSize * 1.3 + young * 0.7,
    eh = 2.1 + g.eyeSize * 0.9 + young * 1.3 - old * 0.5,
    gap = 9.4 + g.width * 1.2,
    tilt = (g.slant - 0.36) * 2.6,
    iris = ramp(EYE, g.eye),
    closed = dead;
  const eye = (side) => {
    const x = 50 + side * gap,
      inner = x - side * ew,
      outer = x + side * ew,
      yo = eyeY - tilt,
      yi = eyeY + tilt * 0.4;
    if (closed) return `<path d="M${n(inner)} ${n(yi)}Q${n(x)} ${n(eyeY + 2.6)} ${n(outer)} ${n(yo)}" fill="none" stroke="${lineSkin}" stroke-width="1.6" stroke-linecap="round"/>`;
    const lid = `M${n(inner)} ${n(yi)}Q${n(x)} ${n(eyeY - eh * 1.9)} ${n(outer)} ${n(yo)}`;
    return `<path d="${lid}Q${n(x)} ${n(eyeY + eh * 1.5)} ${n(inner)} ${n(yi)}Z" fill="#fbf5e8"/><circle cx="${n(x + side * -0.3)}" cy="${n(eyeY - 0.2)}" r="${n(eh * 0.98)}" fill="${iris}"/><circle cx="${n(x + side * -0.3)}" cy="${n(eyeY - 0.2)}" r="${n(eh * 0.5)}" fill="#130c07"/><circle cx="${n(x + side * -0.3 + 0.9)}" cy="${n(eyeY - 1.1)}" r=".75" fill="#fff"/><path d="${lid}" fill="none" stroke="#23150c" stroke-width="${sex === "f" ? 1.9 : 1.5}" stroke-linecap="round"/>${old > 0.25 ? `<path d="M${n(inner)} ${n(eyeY + eh + 1.8)}Q${n(x)} ${n(eyeY + eh + 3.6)} ${n(outer)} ${n(eyeY + eh + 1)}" fill="none" stroke="${lineSkin}" stroke-width=".9" opacity="${n(old * 0.7)}"/>` : ""}`;
  };
  const browY = eyeY - 6.6 - young * 0.6 - g.eyeSize * 0.6,
    browW = 0.9 + g.brow * (sex === "f" ? 0.9 : 2) + (child ? -0.3 : 0.3),
    stern = fine === "war" || rank === "ruler" ? 1 : 0;
  const brow = (side) => `<path d="M${n(50 + side * (gap - ew + 0.4))} ${n(browY + stern * 0.9)}Q${n(50 + side * (gap + 1))} ${n(browY - 2.4)} ${n(50 + side * (gap + ew + 1.6))} ${n(browY + 0.8 - tilt * 0.4)}" fill="none" stroke="${blend(hair, "#2a1a10", grey > 0.6 ? 0.1 : 0.25)}" stroke-width="${n(browW)}" stroke-linecap="round"/>`;
  const nl = eyeY + 11.2 + g.nose * 3.2 - young * 3.4,
    nw = 2.9 + g.noseW * 1.9 - young * 0.6;
  const nose = `<path d="M${n(50 + 1.2)} ${n(eyeY + 1)}Q${n(52.4 + g.nose)} ${n(eyeY + 7)} ${n(50 + nw)} ${n(nl - 0.4)}Q${n(50 + nw * 0.5)} ${n(nl + 1.8)} 50 ${n(nl + 1.4)}Z" fill="${shadeSkin}" opacity=".62"/><path d="M${n(50 - nw)} ${n(nl - 0.8)}Q${n(50 - nw * 0.9)} ${n(nl + 1.4)} ${n(50 - nw * 0.3)} ${n(nl + 0.9)}Q50 ${n(nl + 2)} ${n(50 + nw * 0.3)} ${n(nl + 0.9)}Q${n(50 + nw * 0.9)} ${n(nl + 1.4)} ${n(50 + nw)} ${n(nl - 0.8)}" fill="none" stroke="${lineSkin}" stroke-width="1.1" stroke-linecap="round" opacity=".85"/>`;
  const mw = 5 + g.lips * 1.9 - young * 1.2,
    lip = sex === "f" && !child ? blend(skin, "#a5322c", 0.62) : blend(skin, "#8c3b2c", 0.38);
  const mouth = `<path d="M${n(50 - mw)} ${n(mouthY)}Q${n(50 - mw * 0.4)} ${n(mouthY - 1.6 - g.lips)} 50 ${n(mouthY - 0.7 - g.lips * 0.5)}Q${n(50 + mw * 0.4)} ${n(mouthY - 1.6 - g.lips)} ${n(50 + mw)} ${n(mouthY)}Q50 ${n(mouthY + 3 + g.lips * 1.6)} ${n(50 - mw)} ${n(mouthY)}Z" fill="${lip}"/><path d="M${n(50 - mw)} ${n(mouthY)}Q50 ${n(mouthY + (stern ? 0.2 : 1.2))} ${n(50 + mw)} ${n(mouthY)}" fill="none" stroke="${dark(lip, 0.45)}" stroke-width="1" stroke-linecap="round"/>`;
  const wrinkles = old > 0.12 ? `<g fill="none" stroke="${lineSkin}" stroke-linecap="round" opacity="${n(0.2 + old * 0.55)}"><path d="M42 41.6Q50 40 58 41.6M43.6 45Q50 43.6 56.4 45" stroke-width=".9"/><path d="M${n(50 - nw - 2.4)} ${n(nl)}Q${n(50 - mw - 3.6)} ${n(mouthY - 3)} ${n(50 - mw - 2.6)} ${n(mouthY + 1.4)}M${n(50 + nw + 2.4)} ${n(nl)}Q${n(50 + mw + 3.6)} ${n(mouthY - 3)} ${n(50 + mw + 2.6)} ${n(mouthY + 1.4)}" stroke-width="1.1"/></g>` : "";
  const traits = person.traits || [];
  const scar = traits.includes("yarali") || traits.includes("yarali_iz") ? `<path d="M${n(50 + gap + 1.4)} ${n(browY - 4)}L${n(50 + gap - 1)} ${n(eyeY + 12)}" stroke="#a5493a" stroke-width="1.5" stroke-linecap="round"/><path d="M${n(50 + gap - 1.6)} ${n(eyeY + 5)}l4 1.2m-4.4 3 3.4.8" stroke="#a5493a" stroke-width="1"/>` : "";
  const ears = `<path d="M${n(50 - half + 0.6)} 50C${n(50 - half - 4.6)} 47 ${n(50 - half - 4.6)} 62 ${n(50 - half + 1.6)} 62ZM${n(50 + half - 0.6)} 50C${n(50 + half + 4.6)} 47 ${n(50 + half + 4.6)} 62 ${n(50 + half - 1.6)} 62Z" fill="${shadeSkin}"/>${sex === "f" && !child ? `<circle cx="${n(50 - half - 1.4)}" cy="65" r="1.9" fill="#f4cf62"/><circle cx="${n(50 + half + 1.4)}" cy="65" r="1.9" fill="#f4cf62"/>` : ""}`;
  const grow = age < 3 ? 0.74 : age < 8 ? 0.84 : age < 14 ? 0.92 : 1;
  const bg = plain ? "" : `<rect width="100" height="122" fill="${blend(color, "#20160e", 0.52)}"/><path d="M0 0H100V122H0Z" fill="url(#${id}g)"/><path d="M50-6 116 58 50 122-16 58ZM50 12 98 58 50 104 2 58Z" fill="none" stroke="${light(color, 0.3)}" stroke-opacity=".16" stroke-width="5"/>`;
  return `<svg class="portrait" viewBox="0 0 100 122" width="${size}" height="${Math.round(size * 1.22)}"${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}${dead ? ' data-dead="true"' : ""} focusable="false"><defs><radialGradient id="${id}g" cx=".5" cy=".36" r=".75"><stop offset="0" stop-color="${light(color, 0.36)}" stop-opacity=".75"/><stop offset="1" stop-color="${dark(color, 0.6)}" stop-opacity="0"/></radialGradient><clipPath id="${id}c"><path d="${head}"/></clipPath></defs>${bg}<g${grow < 1 ? ` transform="translate(${n(50 - 50 * grow)} ${n(122 - 122 * grow)}) scale(${grow})"` : ""}>${back}<path d="M41 74H59V92Q50 101 41 92Z" fill="${shadeSkin}"/><path d="M41 82Q50 92 59 82V88Q50 97 41 88Z" fill="${dark(skin, 0.36)}" opacity=".6"/>${clothes(p)}${age < 3 ? `<path d="M16 122C14 96 30 88 50 88S86 96 84 122Z" fill="${light(color, 0.45)}"/><path d="M18 108Q50 92 82 108M17 117Q50 101 83 117" fill="none" stroke="${color}" stroke-width="2.4"/>` : ears}<path d="${head}" fill="${skin}"/><g clip-path="url(#${id}c)"><path d="M50 ${top - 4}H90V100H58C66 84 66 60 60 44Z" fill="${shadeSkin}" opacity=".34"/><ellipse cx="${n(50 - half * 0.62)}" cy="${n(eyeY + 11)}" rx="5.4" ry="3.6" fill="#d8684a" opacity="${child || sex === "f" ? 0.26 : 0.13}"/><ellipse cx="${n(50 + half * 0.62)}" cy="${n(eyeY + 11)}" rx="5.4" ry="3.6" fill="#d8684a" opacity="${child || sex === "f" ? 0.26 : 0.13}"/></g>${wrinkles}${eye(-1)}${eye(1)}${brow(-1)}${brow(1)}${nose}${beard(p)}${mouth}${scar}${front}${headgear(p)}</g></svg>`.replace(/\s{2,}/g, " ");
}

export const smallAge = (age) => (age < 3 ? "baby" : age < 14 ? "child" : age < 16 ? "youth" : "adult");
