// Seasons, hours and colours of the village. The campaign opens in March and lasts two
// years, so every month of the calendar passes twice; the rainy months of the rules
// (3, 9, 15, 21) fall in May and November.

export const mix = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const known = new Map();
/** "#rrggbb" to numbers. */
export function hex(text) {
  let c = known.get(text);
  if (!c) {
    const n = parseInt(text.slice(1), 16);
    known.set(text, (c = [n >> 16, (n >> 8) & 255, n & 255]));
  }
  return c;
}
export const css = (c, a = 1) =>
  a >= 1
    ? `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`
    : `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a.toFixed(3)})`;

/** January is 0. Month 1 of the campaign is March. */
export const calendarMonth = (month) => (month + 1) % 12;
export const isWet = (month) => month % 6 === 3;
export const seasonOf = (month) => {
  const c = calendarMonth(month);
  return c <= 1 || c === 11 ? "winter" : c <= 4 ? "spring" : c <= 7 ? "summer" : "autumn";
};

// grass: lit and deep tone; leaf: colour and how full the trees are; snow and bloom: 0 to 1.
const YEAR = [
  { grass: ["#c0b98f", "#99946c"], leaf: "#8d7a55", full: 0, snow: 0.96, bloom: 0, crop: "snow" },
  { grass: ["#b5b283", "#8d8d62"], leaf: "#8d7a55", full: 0, snow: 0.62, bloom: 0, crop: "sown" },
  { grass: ["#a9b56a", "#7d8f4a"], leaf: "#a7bb62", full: 0.35, snow: 0.08, bloom: 0.35, crop: "sprout" },
  { grass: ["#9dc05c", "#6d9a40"], leaf: "#97c45c", full: 0.8, snow: 0, bloom: 1, crop: "green" },
  { grass: ["#8cba50", "#5d9139"], leaf: "#74ad4a", full: 1, snow: 0, bloom: 0.15, crop: "lush" },
  { grass: ["#9fb957", "#70963f"], leaf: "#649f42", full: 1, snow: 0, bloom: 0, crop: "turning" },
  { grass: ["#bdb75e", "#919a47"], leaf: "#5f973f", full: 1, snow: 0, bloom: 0, crop: "gold" },
  { grass: ["#cbb768", "#a3974c"], leaf: "#6b9640", full: 1, snow: 0, bloom: 0, crop: "stubble" },
  { grass: ["#c0ae63", "#978d4a"], leaf: "#94a243", full: 1, snow: 0, bloom: 0, crop: "plough" },
  { grass: ["#b3a35c", "#877f43"], leaf: "#d58b34", full: 0.9, snow: 0, bloom: 0, crop: "plough" },
  { grass: ["#a4996a", "#7a7450"], leaf: "#b3682f", full: 0.3, snow: 0, bloom: 0, crop: "sown" },
  { grass: ["#aba585", "#838063"], leaf: "#8d7a55", full: 0, snow: 0.5, bloom: 0, crop: "sown" },
];
export const nature = (month) => {
  const row = YEAR[calendarMonth(month)];
  return { ...row, lit: hex(row.grass[0]), deep: hex(row.grass[1]), leafTone: hex(row.leaf), wet: isWet(month) };
};

// dir points to the sun. sun and amb multiply the colour of a thing; glow lights the windows.
const HOURS = {
  morning: {
    dir: [-0.62, -0.5, 0.6],
    sun: [0.66, 0.55, 0.38],
    amb: [0.56, 0.62, 0.75],
    sky: ["#6fa8d6", "#b9d9ea", "#f6e7c8"],
    haze: "#d6e1e4",
    fog: 0.5,
    glow: 0,
    shade: ["#33456b", 0.3],
    disc: ["#fff3cf", 0.17, 0.52, 0.032],
  },
  noon: {
    dir: [-0.42, -0.56, 0.72],
    sun: [0.58, 0.54, 0.44],
    amb: [0.6, 0.65, 0.74],
    sky: ["#4f98d3", "#9fcfe9", "#e4f0ea"],
    haze: "#cfdfe4",
    fog: 0.44,
    glow: 0,
    shade: ["#2f4468", 0.32],
    disc: null,
  },
  golden: {
    dir: [-0.8, -0.38, 0.46],
    sun: [0.92, 0.62, 0.3],
    amb: [0.5, 0.51, 0.66],
    sky: ["#5e8fc0", "#e9c9a0", "#f8b978"],
    haze: "#efcfa8",
    fog: 0.5,
    glow: 0.35,
    shade: ["#3a3560", 0.34],
    disc: ["#fff0b8", 0.12, 0.72, 0.04],
  },
  dusk: {
    dir: [-0.82, -0.36, 0.42],
    sun: [0.6, 0.34, 0.16],
    amb: [0.42, 0.47, 0.66],
    sky: ["#28427c", "#8a7fb0", "#ffab70"],
    haze: "#b497ab",
    fog: 0.52,
    glow: 1,
    shade: ["#1b1e45", 0.36],
    disc: ["#ffd9a0", 0.12, 0.93, 0.04],
  },
  night: {
    dir: [0.45, -0.5, 0.72],
    sun: [0.12, 0.16, 0.26],
    amb: [0.2, 0.26, 0.44],
    sky: ["#0c1633", "#1b2c56", "#35466f"],
    haze: "#2b3a60",
    fog: 0.55,
    glow: 1,
    shade: ["#060a1e", 0.4],
    disc: ["#eef2ff", 0.84, 0.3, 0.02],
    stars: true,
  },
};
export const HOUR_NAMES = Object.keys(HOURS);
/** Rain takes the sun away and brings the clouds down. */
export function light(hour, wet = false) {
  const h = HOURS[hour],
    L = { ...h, sky: h.sky.map(hex), haze: hex(h.haze), shade: [hex(h.shade[0]), h.shade[1]] };
  if (!wet) return L;
  const grey = hex(hour === "night" ? "#263250" : hour === "dusk" ? "#7d7c92" : "#a9b4ba");
  return {
    ...L,
    sun: L.sun.map((v) => v * 0.3),
    amb: L.amb.map((v, i) => v * [1.04, 1.03, 0.99][i]),
    sky: L.sky.map((c, i) => mix(c, grey, [0.72, 0.8, 0.62][i])),
    haze: mix(L.haze, grey, 0.65),
    fog: L.fog + 0.16,
    glow: Math.max(L.glow, 0.35),
    shade: [L.shade[0], L.shade[1] * 0.35],
    disc: null,
    stars: false,
  };
}
