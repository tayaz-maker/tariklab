// Pictures for the events: a small set of drawn pieces (sky, hills, tents,
// ships, herds) put together per event. SVG text only, no image files.
import { TAMGAS } from "./tamga.js";
import { ICON_KEYS, iconPath } from "./icons.js";
import { portraitSVG, childGenes, GENE_KEYS } from "./portrait.js";

const W = 640,
  H = 232;
let serial = 0;
const n = (v) => Math.round(v * 10) / 10;
const random = (seed) => {
  let a = seed * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const SKIES = {
  day: ["#7fb0b4", "#e9dcb4"],
  gold: ["#c98d3f", "#f3dfa6"],
  dusk: ["#5b3a55", "#e08a52"],
  night: ["#101b30", "#38506c"],
  storm: ["#3d4a50", "#a3a393"],
  winter: ["#8fa6b3", "#e6ebe6"],
  fire: ["#2c1a24", "#d8642b"],
  sick: ["#39463d", "#a9a878"],
  dust: ["#a5744a", "#e9cf9b"],
};
const sky = (kind) => {
  const id = `sk${++serial}`,
    [a, b] = SKIES[kind];
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
};
const sun = (x, y, r = 26, c = "#fbe7a4") => `<circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="${c}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const moon = (x, y, r = 22) => `<circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="#e9eed6" opacity=".1"/><path d="M${x} ${y - r}A${r} ${r} 0 1 1 ${x - r * 0.9} ${y + r * 0.5}A${r * 0.86} ${r * 0.86} 0 0 0 ${x} ${y - r}Z" fill="#f1eed4"/>`;
const stars = (count = 34, seed = 5) => {
  const r = random(seed);
  return `<g fill="#f4efd2">${Array.from({ length: count }, () => `<circle cx="${n(r() * W)}" cy="${n(r() * 120)}" r="${n(0.6 + r() * 1.2)}" opacity="${n(0.35 + r() * 0.6)}"/>`).join("")}</g>`;
};
/** A rolling line of hills down to the bottom edge. */
const hills = (y, amp, color, seed = 1, step = 80) => {
  const r = random(seed);
  let d = `M-20 ${H}V${n(y + (r() - 0.5) * amp)}`;
  let px = -20,
    py = y;
  for (let x = 60; x <= W + step; x += step) {
    const ny = y + (r() - 0.5) * amp * 2;
    d += `C${n(px + step * 0.45)} ${n(py)} ${n(x - step * 0.45)} ${n(ny)} ${x} ${n(ny)}`;
    px = x;
    py = ny;
  }
  return `<path d="${d}V${H}Z" fill="${color}"/>`;
};
const peaks = (y, h, color, snow, seed = 3) => {
  const r = random(seed);
  let out = "";
  for (let x = -30; x < W; x += 78 + r() * 40) {
    const w = 80 + r() * 60,
      top = y - h * (0.6 + r() * 0.6),
      m = x + w * (0.42 + r() * 0.16);
    out += `<path d="M${n(x)} ${y}L${n(m)} ${n(top)} ${n(x + w)} ${y}Z" fill="${color}"/><path d="M${n(m)} ${n(top)}L${n(x + w)} ${y}H${n(m + w * 0.06)}Z" fill="#000" opacity=".18"/>${snow ? `<path d="M${n(m)} ${n(top)}l${n(w * 0.12)} ${n(h * 0.2)}-${n(w * 0.07)}-${n(h * 0.05)}-${n(w * 0.06)} ${n(h * 0.08)}-${n(w * 0.05)}-${n(h * 0.07)}-${n(w * 0.05)} ${n(h * 0.03)}Z" fill="#f4f1e6"/>` : ""}`;
  }
  return out;
};
const yurt = (x, y, s = 1, band = "#a5432f") => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0V-17Q-20-36 0-38 20-36 30-17V0Z" fill="#ecdfc2"/><path d="M0-38Q20-36 30-17V0H8V-17Q8-32 0-38Z" fill="#000" opacity=".12"/><path d="M-30-17H30V-12H-30Z" fill="${band}"/><path d="M-24-14.5l4-2 4 2 4-2 4 2 4-2 4 2 4-2 4 2 4-2 4 2 4-2 4 2" fill="none" stroke="#f4d58a" stroke-width="1.2"/><path d="M-6 0V-15H6V0Z" fill="#5a3424"/><path d="M-6-38h12" stroke="#7b5236" stroke-width="3" stroke-linecap="round"/></g>`;
const camp = (y, list, band) => list.map(([x, s]) => yurt(x, y, s, band)).join("");
const pines = (y, seed, count, color = "#24402f", from = 0, to = W) => {
  const r = random(seed);
  return Array.from({ length: count }, (_, i) => {
    const x = from + ((i + r() * 0.7) / count) * (to - from),
      h = 46 + r() * 46;
    return `<path d="M${n(x)} ${n(y - h)}l${n(h * 0.2)} ${n(h * 0.36)}h-${n(h * 0.07)}l${n(h * 0.15)} ${n(h * 0.3)}h-${n(h * 0.08)}l${n(h * 0.14)} ${n(h * 0.34)}H${n(x - h * 0.34)}l${n(h * 0.14)}-${n(h * 0.34)}h-${n(h * 0.08)}l${n(h * 0.15)}-${n(h * 0.3)}h-${n(h * 0.07)}Z" fill="${color}"/>`;
  }).join("");
};
const wall = (x, y, s = 1, color = "#b7a27c", roof = "#8d3b2c", crack = false) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-78 0V-38H78V0Z" fill="${color}"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${-76 + i * 17.6}" y="-46" width="10" height="10" fill="${color}"/>`).join("")}<path d="M-96 0V-66H-64V0ZM64 0V-66H96V0Z" fill="${color}"/><path d="M-80 0V-66H-64V0ZM80 0V-66H96V0Z" fill="#000" opacity=".16"/><path d="M-101-66-80-96-59-66ZM59-66 80-96 101-66Z" fill="${roof}"/><path d="M-14 0V-20A14 14 0 0 1 14-20V0Z" fill="#33231a"/><path d="M-84-44h8v10h-8zM76-44h8v10h-8z" fill="#33231a"/>${crack ? '<path d="M30-46 22-30 32-22 24 0M-50-38l8 14-8 8 6 16" fill="none" stroke="#2d2118" stroke-width="3"/>' : ""}</g>`;
const flame = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0C-16-2-18-18-8-28-8-20-4-18-2-22-4-34 2-42 8-48 6-36 18-30 16-14 15-4 8 0 0 0Z" fill="#e2622a"/><path d="M1-1C-8-3-9-12-3-18-2-13 1-13 3-18 4-26 11-20 10-11 9-4 6-1 1-1Z" fill="#f8c74f"/></g>`;
const hearth = (x, y, s = 1) => `<g><ellipse cx="${x}" cy="${y - 10}" rx="${70 * s}" ry="${46 * s}" fill="#f6b64a" opacity=".16"/>${flame(x, y, s)}<path d="M${x - 20 * s} ${y + 2}l${40 * s}-${5 * s}M${x - 20 * s} ${y - 4 * s}l${40 * s} ${7 * s}" stroke="#4a2c1b" stroke-width="${5 * s}" stroke-linecap="round"/></g>`;
const smoke = (x, y, s = 1, c = "#2b2723") => `<g fill="${c}" opacity=".42"><circle cx="${x}" cy="${y}" r="${12 * s}"/><circle cx="${x + 12 * s}" cy="${y - 20 * s}" r="${17 * s}"/><circle cx="${x - 2 * s}" cy="${y - 44 * s}" r="${22 * s}"/><circle cx="${x + 20 * s}" cy="${y - 68 * s}" r="${27 * s}"/></g>`;
const HORSE = "M3 25C0 17 5 11 11 14 17 9 28 11 36 11 41 11 44 8 47 4L52 0 53 4C57 7 60 11 61 14L57 17 51 14C49 19 47 22 45 25L52 32 49 42 46 41 47 34 39 28C33 30 26 29 21 27L13 33 7 42 4 40 11 30C8 26 8 21 9 18 6 18 5 21 3 25Z";
const horse = (x, y, s = 1, c = "#3b2618", flip = false) => `<path transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" d="${HORSE}" fill="${c}"/>`;
const CAMEL = "M5 44V28C2 24 3 18 8 17 11 16 12 8 17 8S23 15 25 15 28 8 33 8 38 16 41 17C45 17 46 12 46 7 46 3 51 1 55 3L60 6 58 9 52 9C51 17 50 23 44 28V44H41V30L36 28H15L12 31V44H9V31Z";
const camel = (x, y, s = 1, c = "#4a2f1d") => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${CAMEL}" fill="${c}"/><path d="M13 17H37V26H13Z" fill="#a5432f"/><path d="M13 19.6H37" stroke="#f4d58a" stroke-width="1.6" stroke-dasharray="2 2"/></g>`;
const crowd = (y, seed, color = "#2a2019", spears = false, count = 26) => {
  const r = random(seed);
  return Array.from({ length: count }, (_, i) => {
    const x = (i + 0.5) * (W / count) + (r() - 0.5) * 12,
      h = 26 + r() * 12;
    return `${spears && i % 2 ? `<path d="M${n(x + 9)} ${n(y - h - 34)}V${y}" stroke="${color}" stroke-width="2.4"/><path d="M${n(x + 9)} ${n(y - h - 44)}l4 11h-8Z" fill="#c9c2ae"/>` : ""}<circle cx="${n(x)}" cy="${n(y - h)}" r="8.4" fill="${color}"/><path d="M${n(x - 14)} ${y}C${n(x - 14)} ${n(y - h + 6)} ${n(x + 14)} ${n(y - h + 6)} ${n(x + 14)} ${y}Z" fill="${color}"/>`;
  }).join("");
};
const banner = (x, y, house, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-86" stroke="#33231a" stroke-width="4" stroke-linecap="round"/><path d="M2-84C16-90 28-78 44-85L38-68 46-52C30-44 16-56 2-50Z" fill="${house?.color || "#8d3b2c"}"/><g transform="translate(9 -80) scale(1.05)"><path d="${TAMGAS[house?.tamga] || TAMGAS.ocak}" fill="none" stroke="#fdf1d4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
const ship = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 0C-28 14 28 14 36-2L30-4H-34Z" fill="#3b2618"/><path d="M0-4V-62" stroke="#2a1a10" stroke-width="3.4"/><path d="M-22-56Q2-50 22-56 28-34 20-14 0-22-22-14-14-34-22-56Z" fill="#17120f"/><path d="M-6-40l12 12M6-40l-12 12" stroke="#d9cba4" stroke-width="3" stroke-linecap="round"/></g>`;
const waves = (y, c1 = "#2c6473", c2 = "#224d5d") => `<rect y="${y}" width="${W}" height="${H - y}" fill="${c1}"/>${[0, 1, 2, 3].map((i) => `<path d="M-20 ${y + 14 + i * 20}${Array.from({ length: 14 }, () => "q12-8 24 0t24 0").join("")}" fill="none" stroke="${i % 2 ? "#6fa3a6" : c2}" stroke-width="3" opacity=".7"/>`).join("")}`;
const wheat = (y, seed = 4, c = "#d9a53a") => {
  const r = random(seed);
  return `<rect y="${y + 26}" width="${W}" height="${H}" fill="#b98228"/>${Array.from({ length: 84 }, (_, i) => {
    const x = i * 7.8 + r() * 5,
      h = 34 + r() * 26,
      lean = (r() - 0.4) * 10;
    return `<path d="M${n(x)} ${H}Q${n(x)} ${n(y + 60)} ${n(x + lean)} ${n(y + 70 - h)}" fill="none" stroke="${i % 3 ? c : "#f0c765"}" stroke-width="2.4"/><path d="M${n(x + lean)} ${n(y + 58 - h)}l3.4 8-3.4 8-3.4-8Z" fill="${i % 3 ? "#e9bb52" : "#f7dc8c"}"/>`;
  }).join("")}`;
};
const snow = (seed = 8, count = 90) => {
  const r = random(seed);
  return `<g fill="#fff">${Array.from({ length: count }, () => `<circle cx="${n(r() * W)}" cy="${n(r() * H)}" r="${n(0.9 + r() * 2.2)}" opacity="${n(0.4 + r() * 0.5)}"/>`).join("")}</g>`;
};
/** Inside the great tent: lattice, felt and a kilim band. */
const inside = (night = false) => {
  const a = night ? "#3a2420" : "#7a3f2e",
    b = night ? "#24171a" : "#5a2b23",
    line = night ? "#6d4a36" : "#b98a54";
  let lattice = "";
  for (let x = -60; x < W + 60; x += 34) lattice += `M${x} 156L${x + 92} 20M${x + 92} 156L${x} 20`;
  let kilim = "";
  for (let x = 0; x < W; x += 40) kilim += `<path d="M${x} 176l20-12 20 12-20 12Z" fill="#e2ad33"/><path d="M${x + 10} 176l10-6 10 6-10 6Z" fill="#8d2f25"/>`;
  return `<rect width="${W}" height="${H}" fill="${a}"/><path d="${lattice}" stroke="${line}" stroke-width="3" opacity=".42" fill="none"/><path d="M0 0H${W}V26Q320 62 0 26Z" fill="${b}"/><path d="M0 26Q320 62 ${W} 26" fill="none" stroke="#e2ad33" stroke-width="3" stroke-dasharray="7 6"/><rect y="156" width="${W}" height="40" fill="${night ? "#54241f" : "#a13a2b"}"/>${kilim}<path d="M0 160H${W}M0 192H${W}" stroke="#f0dcae" stroke-width="2.4"/><rect y="196" width="${W}" height="${H - 196}" fill="${night ? "#2b1a17" : "#4b2a20"}"/>`;
};
const candle = (x, y) => `<circle cx="${x}" cy="${y - 34}" r="46" fill="#f8c74f" opacity=".2"/><circle cx="${x}" cy="${y - 34}" r="22" fill="#fbe7a4" opacity=".24"/><rect x="${x - 5}" y="${y - 24}" width="10" height="24" rx="2" fill="#efe3c4"/><path d="M${x} ${y - 46}C${x - 7} ${y - 36} ${x - 5} ${y - 27} ${x} ${y - 25}C${x + 5} ${y - 27} ${x + 7} ${y - 36} ${x} ${y - 46}Z" fill="#f8a53a"/>`;
const letter = (x, y, s = 1) => `<g transform="translate(${x} ${y}) rotate(-8) scale(${s})"><path d="M-34-22H34V22H-34Z" fill="#f1e4c4"/><path d="M-26-12H22M-26-4H26M-26 4H16" stroke="#8a6a45" stroke-width="2.6" stroke-linecap="round"/><circle cx="22" cy="13" r="8" fill="#a5322c"/></g>`;
const coins = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${[[-22, 0], [0, 2], [22, 0], [-11, -9], [11, -9], [0, -18]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="13" ry="6.4" fill="#e2ad33" stroke="#8a5f16" stroke-width="1.6"/>`).join("")}</g>`;
/** Any of the line icons, large, as an emblem in the picture. */
const sign = (name, x, y, s = 3, c = "#f4d58a", w = 1.5) => (ICON_KEYS.includes(name) ? `<g transform="translate(${x - 12 * s} ${y - 12 * s}) scale(${s})"><path d="${iconPath(name)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></g>` : "");
const deer = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="18" cy="-26" r="46" fill="#fff" opacity=".16"/><path d="M0 0 3-20C-1-28 3-36 12-36L32-36C36-38 37-46 38-52L46-56 52-52 60-50 58-46 50-44C47-34 45-28 40-22L42 0H38L34-20H12L6 0ZM28 0 27-20" fill="#f7f1df"/><path d="M44-56C42-66 36-68 34-76M42-62 34-64M48-56C52-66 58-68 60-76M51-62 58-64" fill="none" stroke="#f7f1df" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="-50" r="1.4" fill="#2a1a10"/></g>`;
const tentOfGold = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-60" r="110" fill="#f8d774" opacity=".14"/><path d="M-96 0Q-40-40 0-128 40-40 96 0Z" fill="#dfa52f"/><path d="M-46 0Q-18-40 0-128 18-40 46 0Z" fill="#a5322c"/><path d="M-20 0Q-7-26 0-54 7-26 20 0Z" fill="#2a1710"/><path d="M-96 0Q-40-40 0-128 40-40 96 0" fill="none" stroke="#7a4a12" stroke-width="3"/><circle cx="0" cy="-134" r="7" fill="#fbe7a4"/></g>`;
const stone = (x, y) => `<path d="M${x - 26} ${y}L${x - 20} ${y - 58}Q${x} ${y - 78} ${x + 20} ${y - 56}L${x + 26} ${y}Z" fill="#8f8a7a"/><path d="M${x + 4} ${y - 70}Q${x + 16} ${y - 66} ${x + 20} ${y - 56}L${x + 26} ${y}H${x + 6}Z" fill="#000" opacity=".2"/><path d="M${x - 10} ${y - 50}l10 7 10-7M${x - 10} ${y - 38}l10 7 10-7" fill="none" stroke="#4e4a40" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y + 2}" rx="38" ry="7" fill="#3d2c1c" opacity=".5"/>`;
const bridge = (y) => `<path d="M150 ${y}Q320 ${y - 84} 490 ${y}L490 ${y + 16}H440A44 44 0 0 0 352 ${y + 16}H288A44 44 0 0 0 200 ${y + 16}H150Z" fill="#b7a27c"/><path d="M150 ${y}Q320 ${y - 84} 490 ${y}" fill="none" stroke="#7d6a4a" stroke-width="5"/>`;
const comet = `<g><path d="M430 52C330 60 210 92 96 150 220 104 330 80 432 66Z" fill="#fdf3c4" opacity=".55"/><path d="M430 55C350 66 270 84 190 112 280 90 360 76 432 64Z" fill="#fff" opacity=".7"/><circle cx="436" cy="59" r="12" fill="#fff8dc"/><circle cx="436" cy="59" r="24" fill="#fff8dc" opacity=".24"/></g>`;
const hood = (x, y, s = 1, c = "#17130f") => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-44 0C-46-40-34-58-26-66-28-104 28-104 26-66 34-58 46-40 44 0Z" fill="${c}"/><path d="M-13-62C-15-88 15-88 13-62 10-50-10-50-13-62Z" fill="#3a2a20"/><circle cx="-5" cy="-66" r="1.8" fill="#f4d58a"/><circle cx="5" cy="-66" r="1.8" fill="#f4d58a"/></g>`;
const throne = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-46 0V-70Q0-112 46-70V0Z" fill="#8d2f25"/><path d="M-36 0V-64Q0-98 36-64V0Z" fill="#a83c2d"/><path d="M-46-70Q0-112 46-70" fill="none" stroke="#e2ad33" stroke-width="6"/><path d="M-58-22H58V0H-58Z" fill="#e2ad33"/><path d="M-58-22H58" stroke="#8a5f16" stroke-width="3"/><path d="M-16-56l16-10 16 10-16 10Z" fill="#e2ad33"/></g>`;

const ground = {
  steppe: hills(172, 14, "#a99a52", 2) + hills(196, 8, "#8a7c3d", 7),
  green: hills(168, 16, "#7f8f4a", 4) + hills(196, 8, "#5f7238", 9),
  dark: hills(168, 16, "#1f2c2c", 4) + hills(198, 8, "#141d1d", 9),
  dry: hills(170, 10, "#c79a59", 6) + hills(198, 6, "#a97b41", 2),
  white: hills(168, 14, "#dfe6e4", 3) + hills(200, 6, "#f5f7f3", 8),
  ash: hills(172, 12, "#5a4030", 5) + hills(200, 6, "#3a281e", 1),
};

/** c: { h, g: houses, me: own house } */
const SCENES = {
  merak: () => inside() + candle(560, 170),
  delikanli: () => sky("gold") + sun(520, 70) + ground.steppe + camp(190, [[90, 1.1], [180, 0.8], [560, 1]]),
  sevda: () => sky("dusk") + moon(520, 54) + ground.dark + camp(188, [[80, 1], [160, 0.7]], "#7d4aa8") + `<path d="M470 196V150H530V196ZM462 150H538M476 150V112H524V150M470 112 500 92 530 112Z" fill="#6a4a33" stroke="#2a1a10" stroke-width="4"/>` + sign("heart", 420, 96, 2.2, "#f08a6a"),
  dusman_sevdasi: (c) => sky("night") + stars() + ground.dark + wall(520, 190, 0.8, "#4b5058", "#2f2430") + banner(520, 128, c.h, 0.6) + letter(150, 130, 1.5),
  kiskanclik: () => inside(),
  kumar: () => inside(true) + candle(540, 168) + coins(120, 196, 1.5),
  av: () => sky("gold") + peaks(150, 90, "#8b8f7c", false, 6) + pines(196, 3, 16, "#2f4a35") + hills(196, 8, "#4f6236", 4) + deer(470, 204, 1.2),
  hasta_cocuk: () => inside(true) + candle(110, 172) + candle(530, 172),
  kayip_kardes: () => sky("night") + stars(24, 9) + ground.dark + yurt(120, 200, 1.9) + hood(500, H, 1.3),
  veliaht_sinavi: () => sky("day") + sun(540, 62) + ground.steppe + crowd(214, 3, "#5b4a34"),
  mektup: (c) => inside() + letter(520, 110, 1.7) + banner(110, 190, c.h, 1),
  dargin: () => inside(true) + candle(120, 170),
  kacis: (c) => sky("night") + moon(120, 54) + stars(26, 4) + ground.dark + horse(430, 128, 2.1, "#0c1112") + banner(600, 170, c.h, 0.5),
  vasiyet: () => inside(true) + hearth(120, 206, 1.3) + candle(540, 170),
  kuma_dedikodusu: () => inside(),
  beste: () => sky("night") + stars(40, 7) + ground.dark + hearth(500, 206, 1.7) + crowd(H + 2, 6, "#0f1514", false, 18),
  cirit: (c) => sky("gold") + sun(90, 60) + ground.steppe + horse(400, 126, 1.7, "#4a2f1d") + horse(560, 142, 1.3, "#2f1d12", true) + banner(60, 196, c.h, 0.9),
  yetim: () => sky("storm") + hills(140, 18, "#5d6a5a", 5) + waves(170, "#5c6f6c", "#3f5250") + `<path d="M420 176l60-34 60 34v18H420Z" fill="#6a4a33"/><path d="M410 178l70-42 70 42" fill="none" stroke="#3b2618" stroke-width="7"/>` + horse(130, 172, 0.7, "#8a5a34"),
  kitlik: () => sky("dust") + sun(470, 66, 36, "#fbe3a0") + ground.dry + `<path d="M40 220l40-16 30 14 46-18 34 20 52-14 40 16 60-20 36 18 58-12 40 14 60-20 60 16" fill="none" stroke="#7a5429" stroke-width="3"/><path d="M150 200V140M150 168l-26-22M150 156l22-24M150 140l-10-20" stroke="#5a3a22" stroke-width="7" stroke-linecap="round"/>`,
  bereket: () => sky("day") + sun(480, 64, 32) + hills(150, 14, "#9aa04e", 3) + wheat(140),
  salgin: () => sky("sick") + ground.ash + camp(196, [[110, 1.2], [230, 0.9], [440, 1], [560, 1.3]], "#4d5136") + smoke(160, 130, 0.8, "#3c4032") + smoke(500, 120, 0.9, "#3c4032"),
  yangin: () => sky("fire") + ground.ash + wall(330, 200, 1, "#6b4b37", "#3a1f18") + flame(230, 196, 2) + flame(330, 160, 1.7) + flame(430, 200, 2.3) + smoke(300, 96, 1.1),
  maden: () => sky("day") + peaks(190, 130, "#8a8174", true, 5) + hills(200, 8, "#6d6653", 3) + `<path d="M260 206C260 166 340 166 340 206Z" fill="#20160f"/>` + [[282, 192], [304, 184], [322, 196], [296, 198]].map(([x, y]) => `<path d="M${x} ${y - 8}l4 6-4 6-4-6Z" fill="#fbe08a"/>`).join("") + sign("damar", 470, 140, 3.4, "#f4d58a"),
  gocebeler: () => sky("dust") + ground.steppe + camp(178, [[60, 0.6], [140, 0.7], [220, 0.6], [420, 0.7], [500, 0.6], [590, 0.7]], "#2f5fa8") + camp(206, [[110, 1], [540, 1.1]], "#2f5fa8") + horse(280, 158, 1.1) + horse(360, 168, 0.9, "#5a3a22"),
  dava: () => inside() + sign("scale", 320, 112, 6, "#f4d58a", 1.1),
  eskiya: () => sky("dusk") + peaks(200, 150, "#3b3230", false, 8) + hood(210, H + 8, 1) + hood(330, H + 14, 1.25) + hood(450, H + 6, 0.95) + hills(222, 4, "#1d1614", 3),
  mimar: () => sky("day") + peaks(150, 70, "#a7a48c", true, 4) + hills(158, 10, "#8a9a55", 3) + waves(196, "#4d8a93", "#2f6673") + bridge(184),
  kervan: (c) => sky("dusk") + sun(330, 120, 40, "#f8c47a") + ground.dry + camel(80, 142, 1.5) + camel(210, 146, 1.4) + camel(330, 144, 1.5) + camel(460, 148, 1.35) + banner(596, 196, c.h, 0.8),
  ulufe: (c) => sky("storm") + ground.steppe + banner(320, 170, c.me, 1) + crowd(H, 5, "#2f261d", true, 22),
  casus: () => sky("night") + stars(18, 3) + ground.dark + `<path d="M70 206V110L170 70 270 110V206Z" fill="#3a2618"/><path d="M60 114 170 66 280 114" fill="none" stroke="#1a110b" stroke-width="9"/><path d="M130 206V136H210V206Z" fill="#120c08"/>` + horse(140, 160, 1, "#5a3a22") + hood(470, H, 1.3),
  yaban_atlari: () => sky("gold") + sun(110, 66, 30) + ground.steppe + horse(60, 146, 1.1, "#7a5230") + horse(150, 158, 1.4, "#3b2618") + horse(270, 144, 1.2, "#5a3a22") + horse(370, 158, 1.6, "#2a1a10") + horse(500, 148, 1.2, "#8a5f3a") + `<path d="M40 218q60-14 120 0t120 0 120 0 120 0 80-4" stroke="#d8c88e" stroke-width="7" fill="none" opacity=".6" stroke-linecap="round"/>`,
  deprem: () => sky("storm") + ground.ash + wall(330, 204, 1.3, "#a08c6a", "#6d3428", true) + `<path d="M0 212l70-8 40 14 60-20 50 18 90-10 50 14 80-20 60 16 140-8" fill="none" stroke="#1a110b" stroke-width="6"/>` + smoke(140, 180, 0.9, "#c9b998") + smoke(520, 176, 1, "#c9b998"),
  isyan: () => sky("fire") + ground.ash + wall(320, 196, 1.3, "#7a6148", "#4a2219") + crowd(H + 2, 9, "#160e0a", false, 22) + flame(90, 176, 1) + flame(210, 180, 0.9) + flame(440, 178, 1) + flame(560, 176, 1.1),
  elci_ittifak: (c) => sky("day") + sun(90, 58) + ground.green + yurt(140, 202, 1.7) + horse(410, 134, 1.7, "#5a3a22") + banner(540, 204, c.h, 1.35),
  elci_harac: (c) => sky("storm") + ground.steppe + horse(180, 128, 2, "#1f1510") + banner(450, 210, c.h, 1.7) + crowd(H + 4, 4, "#2a211a", true, 14),
  elci_evlilik: (c) => sky("gold") + ground.green + camp(198, [[90, 1.4], [200, 1]], "#c65a86") + banner(560, 204, c.h, 1.2) + sign("marry", 440, 96, 3.2, "#8d2f25", 1.6),
  komsu_kavga: (c) => sky("dusk") + ground.dark + yurt(140, 200, 1.9, c.h?.color) + yurt(500, 200, 1.9, "#4d4a44") + banner(230, 204, c.h, 1) + sign("war", 330, 110, 3.4, "#f0c08a"),
  rehine: (c) => sky("dusk") + ground.dark + wall(500, 200, 1.1, "#6d6a62", "#3a2a30") + banner(500, 104, c.h, 0.7),
  esir: (c) => sky("night") + stars(20, 2) + ground.dark + wall(160, 206, 1.4, "#555960", "#2f2a35") + banner(160, 80, c.h, 0.7),
  sinir_koyu: (c) => sky("day") + sun(100, 56) + ground.green + stone(320, 210) + banner(470, 204, c.h, 1) + banner(150, 204, c.me, 1),
  ortak_sefer: (c) => sky("gold") + ground.steppe + banner(150, 200, c.h, 1.3) + banner(480, 200, c.g, 1.3) + sign("war", 330, 110, 4, "#5a2b1c", 1.6) + crowd(H + 4, 11, "#33281d", true, 20),
  oy_pazari: (c) => sky("night") + moon(330, 52) + ground.dark + hood(220, H, 1.35) + hood(430, H, 1.35, "#241a22") + coins(326, 206, 1.4) + banner(590, 200, c.h, 0.8),
  kuyruklu: () => sky("night") + stars(60, 13) + comet + ground.dark + camp(196, [[90, 0.9], [560, 1]]) + crowd(H + 4, 8, "#0c1212", false, 24),
  kara_kis: () => sky("winter") + peaks(160, 80, "#a9b6ba", true, 4) + ground.white + camp(200, [[110, 1.3], [240, 0.9], [540, 1.2]]) + pines(204, 5, 5, "#4d6a62", 330, 480) + snow(),
  gezgin: () => sky("night") + stars(50, 21) + ground.dark + hearth(330, 208, 1.6) + hood(500, H, 1.15, "#3a3f55") + letter(590, 176, 0.9),
  kahin: () => inside(true) + candle(320, 172) + hood(510, H, 1.3, "#2b2338"),
  korsan: () => sky("storm") + waves(136) + ship(150, 142, 1) + ship(330, 150, 1.4) + ship(520, 140, 0.9),
  otag_bekcisi: () => sky("gold") + ground.steppe + tentOfGold(320, 206, 1.25) + crowd(H + 2, 14, "#3a2a1a", true, 10),
  taht: () => inside(true) + throne(320, 212),
  tore: () => inside() + hearth(320, 212, 1.7),
  battle: (c) => sky(c.won === false ? "storm" : "gold") + ground.steppe + banner(130, 206, c.me, 1.5) + banner(470, 206, c.h, 1.5) + crowd(H + 6, 5, "#2b2018", true, 22),
  win: () => sky("gold") + sun(320, 70, 40) + ground.green + tentOfGold(320, 210, 1.3) + crowd(H + 6, 14, "#3a2a1a", false, 26),
  loss: () => sky("dusk") + ground.ash + yurt(150, 204, 1.3) + `<path d="M480 206l-26-44M480 206l30-36M480 206v-50" stroke="#1d130c" stroke-width="7" stroke-linecap="round"/>` + smoke(480, 140, 0.7),
};

export const sceneKeys = Object.keys(SCENES);

/**
 * people: portrait SVG strings drawn without their own background.
 * Two people stand left and right, one stands in the middle or on the free side.
 */
export function sceneSVG(id, { h = null, g = null, me = null, won = null, people = [] } = {}) {
  const draw = SCENES[id] || SCENES.delikanli,
    size = 168;
  const spots = people.length > 1 ? [150, 490] : [id === "kacis" || id === "esir" || id === "yaban_atlari" ? 330 : id === "sevda" || id === "av" || id === "rehine" || id === "kahin" ? 250 : 320];
  const stand = people.slice(0, 2).map((svg, i) => svg.replace("<svg ", `<svg x="${spots[i] - size / 2}" y="${H - size * 1.2}" `).replace(/width="[\d.]+" height="[\d.]+"/, `width="${size}" height="${size * 1.22}"`)).join("");
  return `<svg class="scene" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${draw({ h, g, me, won })}${stand}<rect width="${W}" height="${H}" fill="none" stroke="rgba(28,21,15,.5)" stroke-width="2"/></svg>`;
}

/** The first screen: four generations before the golden tent at sunset. */
export function heroSVG() {
  const r = random(77),
    genes = () => Object.fromEntries(GENE_KEYS.map((k) => [k, k === "hair" || k === "eye" ? r() * 0.4 : r()]));
  const a = genes(),
    b = genes(),
    child = childGenes(a, b, r),
    small = childGenes(child, genes(), r),
    elder = childGenes(a, genes(), r);
  const who = (id, sex, g, age, rank, fine, x, size, traits = []) =>
    portraitSVG({ id, sex, genes: g, traits }, { age, rank, fine, color: "#c23b2a", size: 100, plain: true, uid: `hero${id}` }).replace("<svg ", `<svg x="${x - size / 2}" y="${620 - size * 1.2}" `).replace(/width="[\d.]+" height="[\d.]+"/, `width="${size}" height="${size * 1.22}"`);
  const id = `hs${++serial}`;
  const far = Array.from({ length: 9 }, (_, i) => yurt(60 + i * 118 + r() * 30, 408 + r() * 26, 0.7 + r() * 0.4, ["#a5432f", "#2f5fa8", "#2f8f5b"][i % 3])).join("");
  return `<svg class="hero" viewBox="0 0 1000 620" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2238"/><stop offset=".45" stop-color="#9a4a45"/><stop offset=".78" stop-color="#eca75a"/><stop offset="1" stop-color="#f3d68c"/></linearGradient></defs><rect width="1000" height="620" fill="url(#${id})"/><g fill="#fbe9c0" opacity=".7">${Array.from({ length: 40 }, () => `<circle cx="${n(r() * 1000)}" cy="${n(r() * 170)}" r="${n(0.6 + r() * 1.3)}"/>`).join("")}</g><circle cx="708" cy="300" r="168" fill="#f8d58a" opacity=".28"/><circle cx="708" cy="300" r="116" fill="#fbe5a6"/><g transform="translate(0 226) scale(1.5625 1)">${peaks(170, 120, "#6b3f46", false, 11)}</g><path d="M0 402C140 372 280 414 430 392S720 372 860 398 960 392 1000 384V620H0Z" fill="#6d6a3a"/>${far}<g transform="translate(708 470) scale(1.85)">${tentOfGold(0, 0, 1)}</g><path d="M0 468C180 446 330 488 520 470S830 446 1000 470V620H0Z" fill="#454d2c"/>${banner(446, 540, { color: "#2f5fa8", tamga: "sedir" }, 1.9)}${banner(940, 470, { color: "#2f8f5b", tamga: "turna" }, 1.8)}<g transform="translate(180 372)">${horse(0, 100, 1.5, "#2f1d12")}</g><path d="M0 548C240 526 420 560 620 544S880 536 1000 548V620H0Z" fill="#2c3423"/>${who("s", "f", b, 40, "kin", "shadow", 498, 196)}${who("k", "m", child, 27, "kin", "war", 846, 218)}${who("e", "f", elder, 70, "spouse", "mind", 592, 212)}${who("r", "m", a, 47, "ruler", "tongue", 718, 262)}${who("c", "f", small, 8, "child", "tongue", 936, 186)}</svg>`;
}
