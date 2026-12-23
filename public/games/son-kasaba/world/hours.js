// The light of the day and the colours of the year, for the 3D village. Numbers are
// amounts of light; the lens (glsl.js) turns them into a picture.
import { calendarMonth, isWet, nature } from "../village/light.js";
import { clamp, lerp, unit } from "./vec.js";

/** "#rrggbb" as light. */
export const glow = (hex, k = 1) => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255].map((v) => (v / 255) ** 2.2 * k);
};
const H = (o) => ({ ...o, uSunDir: unit(o.uSunDir), uMoon: unit(o.uMoon || [0.5, 0.42, -0.9]) });
const HOURS = {
  morning: H({
    uSunDir: [0.76, 0.42, 0.36],
    uSun: glow("#ffdba6", 5.1),
    uSkyLight: glow("#8fb4ea", 1.05),
    uBounce: glow("#a98c66", 0.5),
    uTop: glow("#2f70bd", 0.9),
    uMid: glow("#86b8e4", 1),
    uLow: glow("#ffe3c0", 1.15),
    uGlow: glow("#ffd59a", 1.2),
    uHaze: glow("#b8cde2", 0.86),
    uHazeSun: glow("#ffdca8", 0.5),
    uFog: 0.00092,
    uNight: 0,
    uCloudLit: glow("#fff1de", 1.7),
    uCloudDark: glow("#9db3d0", 0.95),
    exposure: 0.8,
    lift: [0, 0.004, 0.018],
    gain: [1.04, 1.01, 0.97],
    saturation: 1.1,
    bloom: 0.05,
    vignette: 0.3,
    stars: 0,
    rays: 0,
    soft: 2.4,
  }),
  noon: H({
    uSunDir: [-0.46, 0.72, 0.52],
    uSun: glow("#fff0d2", 5),
    uSkyLight: glow("#93bdf2", 1.15),
    uBounce: glow("#a88f64", 0.55),
    uTop: glow("#2467b8", 0.95),
    uMid: glow("#74afe6", 1.05),
    uLow: glow("#dcebf4", 1.1),
    uGlow: glow("#fff0cc", 0.7),
    uHaze: glow("#b4cfe6", 0.92),
    uHazeSun: glow("#fff0d0", 0.2),
    uFog: 0.00082,
    uNight: 0,
    uCloudLit: glow("#ffffff", 1.8),
    uCloudDark: glow("#a9bfd8", 1),
    exposure: 0.76,
    lift: [0, 0.004, 0.014],
    gain: [1.03, 1.01, 0.98],
    saturation: 1.1,
    bloom: 0.04,
    vignette: 0.26,
    stars: 0,
    rays: 0,
    soft: 2,
  }),
  golden: H({
    uSunDir: [-0.8, 0.36, 0.4],
    uSun: glow("#ffc988", 5.6),
    uSkyLight: glow("#93aae6", 1.3),
    uBounce: glow("#94785a", 0.6),
    uTop: glow("#2f5aa6", 0.85),
    uMid: glow("#b9a6b4", 1),
    uLow: glow("#ffc27c", 1.5),
    uGlow: glow("#ffa845", 2.6),
    uHaze: glow("#b3a2ac", 0.74),
    uHazeSun: glow("#ffb868", 1.05),
    uFog: 0.0009,
    uNight: 0.2,
    uCloudLit: glow("#ffd9a4", 2.1),
    uCloudDark: glow("#8577a4", 0.95),
    exposure: 0.8,
    lift: [0.006, 0.006, 0.03],
    gain: [1.04, 1, 0.95],
    saturation: 1.07,
    bloom: 0.07,
    vignette: 0.38,
    stars: 0,
    rays: 0.07,
    soft: 3,
  }),
  dusk: H({
    uSunDir: [-0.74, 0.17, -0.5],
    uSun: glow("#ff7a36", 2.5),
    uSkyLight: glow("#6f86d2", 1.2),
    uBounce: glow("#4a3c62", 0.62),
    uTop: glow("#17306e", 0.85),
    uMid: glow("#6d5f9e", 1),
    uLow: glow("#ff9a5a", 1.75),
    uGlow: glow("#ff7230", 2.6),
    uHaze: glow("#6a6296", 0.75),
    uHazeSun: glow("#ff8648", 1.15),
    uFog: 0.001,
    uNight: 0.9,
    uCloudLit: glow("#ff9a6c", 1.8),
    uCloudDark: glow("#443f74", 0.9),
    exposure: 1.42,
    lift: [0.006, 0.006, 0.03],
    gain: [1.05, 0.99, 1],
    saturation: 1.07,
    bloom: 0.26,
    vignette: 0.36,
    stars: 0.2,
    rays: 0.06,
    soft: 3.4,
  }),
  night: H({
    uSunDir: [0.52, 0.6, -0.34],
    uSun: glow("#9db9ff", 1.15),
    uSkyLight: glow("#3d569e", 0.95),
    uBounce: glow("#2a2c4a", 0.4),
    uTop: glow("#0a1434", 0.55),
    uMid: glow("#1a2b5a", 0.62),
    uLow: glow("#3a4a7a", 0.62),
    uGlow: glow("#5a78c8", 0.12),
    uHaze: glow("#263a6e", 0.6),
    uHazeSun: glow("#5a78c8", 0.1),
    uFog: 0.00125,
    uNight: 1,
    uCloudLit: glow("#47588c", 0.6),
    uCloudDark: glow("#161f42", 0.6),
    exposure: 1.62,
    lift: [0.008, 0.014, 0.05],
    gain: [1, 1, 1.05],
    saturation: 1.08,
    bloom: 0.38,
    vignette: 0.46,
    stars: 1,
    rays: 0,
    soft: 2.4,
  }),
};
/** Rain takes the sun away, brings the clouds down and keeps the lamps on. */
function rainy(L) {
  const grey = L.uNight > 0.95 ? glow("#26325a", 0.5) : L.uNight > 0.5 ? glow("#5d5a78", 0.8) : glow("#a3b0ba", 0.95),
    to = (c, k) => c.map((v, i) => lerp(v, grey[i], k));
  return {
    ...L,
    uSun: L.uSun.map((v, i) => v * [0.27, 0.3, 0.35][i]),
    uSkyLight: to(L.uSkyLight, 0.35).map((v) => v * 1.06),
    uTop: to(L.uTop, 0.72),
    uMid: to(L.uMid, 0.82),
    uLow: to(L.uLow, 0.72),
    uGlow: L.uGlow.map((v) => v * 0.12),
    uHaze: to(L.uHaze, 0.8),
    uHazeSun: L.uHazeSun.map((v) => v * 0.12),
    uFog: L.uFog * 1.45,
    uNight: Math.max(L.uNight, 0.5),
    uCloudLit: to(L.uCloudLit, 0.6),
    uCloudDark: to(L.uCloudDark, 0.4).map((v) => v * 0.8),
    exposure: L.exposure * 1.3,
    saturation: L.saturation * 1.02,
    stars: 0,
    rays: 0,
    soft: 7,
  };
}
export const lightOf = (hour, wet) => (wet ? rainy(HOURS[hour]) : HOURS[hour]);
/** Somewhere between two lights. */
export function between(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const out = {};
  for (const key of Object.keys(a)) out[key] = Array.isArray(a[key]) ? a[key].map((v, i) => lerp(v, b[key][i], t)) : lerp(a[key], b[key], t);
  out.uSunDir = unit(out.uSunDir);
  out.uMoon = unit(out.uMoon);
  return out;
}

/* ---- the year ---- */
const CROPS = {
  snow: [["#8c8a6a", 0], ["#6d7a4a", 0], ["#7a7050", 0]],
  sown: [["#8c9a55", 0.08], ["#6f8a45", 0.1], ["#7a7050", 0]],
  sprout: [["#86a94c", 0.26], ["#6f9c42", 0.2], ["#7a9a48", 0.12]],
  green: [["#7fae48", 0.5], ["#5f9a3c", 0.36], ["#6f9f42", 0.4]],
  lush: [["#86ab4a", 0.8], ["#4f8f36", 0.5], ["#5d9438", 0.9]],
  turning: [["#c4ae52", 0.92], ["#4c8a35", 0.55], ["#6b9638", 1.4]],
  gold: [["#dcb552", 0.95], ["#558d38", 0.5], ["#d9a72c", 1.7]],
  stubble: [["#cfae62", 0.22], ["#7f9040", 0.4], ["#a08034", 1.4]],
  plough: [["#8a6a48", 0.05], ["#8c8a40", 0.26], ["#7a5f3a", 0.1]],
};
/** Colours of land and leaves in a month of the campaign. */
export function yearOf(month) {
  const n = nature(month),
    c = calendarMonth(month),
    row = CROPS[n.crop],
    autumn = c === 9 ? 1 : c === 10 ? 0.9 : c === 8 ? 0.28 : 0,
    leaf = (hex, full, k = 1) => [...hexOf(hex).map((v) => (v / 255) * k), full],
    hexOf = (h) => {
      const v = parseInt(h.slice(1), 16);
      return [v >> 16, (v >> 8) & 255, v & 255];
    },
    dry = [6, 7, 8].includes(c) ? 1 : 0;
  return {
    uGrassA: glow(n.crop === "snow" ? "#8f8a62" : ["#8f8a55", "#8c8850", "#8a944c", "#7f9544", "#73903c", "#86913f", "#a5954a", "#b0984f", "#a18e4c", "#958348", "#877d50", "#898356"][c], 0.86),
    uGrassB: glow(["#66633f", "#66653a", "#5c6a30", "#4f6b2c", "#446428", "#54662b", "#746e33", "#82723a", "#766a38", "#6b6034", "#625b3b", "#65613e"][c], 0.8),
    uDry: glow(dry ? "#c4a65c" : "#a89a62", 0.82),
    uSoil: glow("#8b7355", 0.9),
    uSnow: n.snow,
    uWet: isWet(month) ? 1 : 0,
    uCrop: [...row, [n.crop === "snow" ? "#8c8560" : ["#8f8a55", "#8c8850", "#8a9a4c", "#7f9d44", "#74993c", "#8d9841", "#b09f50", "#bba355", "#aa9750", "#9d8a4a", "#8d8250", "#8b8558"][c], n.snow > 0.5 ? 0.12 : [3, 4, 5, 6].includes(c) ? 0.5 : 0.34]].map(([hex, tall]) => leaf(hex, tall)),
    // poplar, fruit tree, pine, plane tree, bush: colour and how full
    uKinds: [
      leaf(autumn > 0.5 ? "#d9a62e" : "#6f9a3c", n.full),
      leaf(autumn > 0.5 ? "#b8742c" : "#5f9236", Math.max(n.full, n.bloom * 0.9)),
      leaf("#466f42", 1),
      leaf(autumn > 0.5 ? "#c07a2a" : "#4f8432", Math.max(n.full, 0)),
      leaf(autumn > 0.5 ? "#8f7a34" : "#59803a", 0.55 + 0.45 * n.full),
    ],
    uFull: n.full,
    uBloom: n.bloom,
    uTurn: autumn,
    uFlower: [3, 4, 5].includes(c) ? 1 : 0,
    uIce: clamp((n.snow - 0.5) * 2),
    uCloud: isWet(month) ? 0.1 : 0.42,
    overcast: isWet(month) ? 1 : n.snow > 0.5 ? 0.42 : 0.12,
  };
}
export function betweenYears(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const out = {};
  for (const key of Object.keys(a))
    out[key] = Array.isArray(a[key]) ? a[key].map((v, i) => (Array.isArray(v) ? v.map((w, j) => lerp(w, b[key][i][j], t)) : lerp(v, b[key][i], t))) : lerp(a[key], b[key], t);
  return out;
}
