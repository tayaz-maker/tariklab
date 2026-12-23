/** Day cycle of the table. Pure: the game's clock and weather in, light values out. */
const KEYS = [
  // hour, sun colour, sun, sky, bounce, ambient, night, windows lit, deep water, shallow water
  [0, 0x7f9fe0, 0.62, 0x33507f, 0x14211f, 0.92, 1, 0.2, 0x0b2740, 0x1a4a5e],
  [4.6, 0x7f9fe0, 0.62, 0x33507f, 0x14211f, 0.92, 1, 0.1, 0x0b2740, 0x1a4a5e],
  [6.2, 0xffc69a, 1.5, 0x93a8cc, 0x3a3f40, 1.08, 0.42, 0.34, 0x1c4c66, 0x5a8f98],
  [7.6, 0xffd9a6, 2.7, 0xb9d3ea, 0x5d6650, 1.25, 0.04, 0.08, 0x236a86, 0x79b9b4],
  [11, 0xfff1d6, 3.2, 0xcfe4f5, 0x6f7a60, 1.35, 0, 0, 0x24708f, 0x86c8c0],
  [15.5, 0xffeccb, 3.1, 0xcbe0f0, 0x6f7560, 1.3, 0, 0, 0x246d8b, 0x84c4bc],
  [18, 0xffd2a0, 2.6, 0xb9c4dc, 0x625c50, 1.16, 0.06, 0.12, 0x2a647e, 0x78aeb0],
  [19.4, 0xffb48c, 1.55, 0x8b93c0, 0x3f4148, 1.06, 0.46, 0.5, 0x26486a, 0x5f8394],
  [20.8, 0x8aa2e6, 0.8, 0x3e5a92, 0x18262a, 0.98, 0.9, 0.72, 0x0f3050, 0x23566c],
  [22.5, 0x7f9fe0, 0.66, 0x35538a, 0x15231f, 0.94, 1, 0.52, 0x0c2944, 0x1c4d62],
  [24, 0x7f9fe0, 0.62, 0x33507f, 0x14211f, 0.92, 1, 0.2, 0x0b2740, 0x1a4a5e],
];
const COLOUR = new Set([1, 3, 4, 8, 9]);
export const mixHex = (a, b, t) => {
  const part = (s) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t);
  return (part(16) << 16) | (part(8) << 8) | part(0);
};
const smooth = (t) => t * t * (3 - 2 * t);

/** Values for a minute of the day (0..1439). Weather is one of the engine's four words. */
export function lightAt(minute, weather = "Açık") {
  const hour = (((minute % 1440) + 1440) % 1440) / 60;
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1][0] <= hour) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = smooth((hour - a[0]) / (b[0] - a[0]));
  const v = a.map((x, k) => (k === 0 ? hour : COLOUR.has(k) ? mixHex(x, b[k], t) : x + (b[k] - x) * t));
  const day = Math.min(1, Math.max(0, (hour - 5.4) / 14.4));
  // East to west behind the viewer, so façades facing the player stay lit.
  const elevation = v[6] > 0.6 ? 0.92 : 0.26 + Math.sin(Math.PI * day) * 0.72;
  const azimuth = v[6] > 0.6 ? -0.7 : 1.15 - day * 2.1;
  const grey = weather === "Yağmurlu" ? 0.62 : weather === "Bulutlu" ? 0.36 : weather === "Rüzgârlı" ? 0.14 : 0.05;
  const muted = mixHex(v[1], 0xc7d2dc, grey * 0.9);
  return {
    hour,
    sunColor: muted,
    sun: v[2] * (1 - grey * 0.62),
    sky: mixHex(v[3], v[6] > 0.5 ? 0x2c4060 : 0xaebcc6, grey * 0.7),
    ground: v[4],
    ambient: v[5] * (1 + grey * 0.22),
    night: Math.min(1, v[6] + (weather === "Yağmurlu" && v[6] < 0.5 ? 0.1 : 0)),
    lit: Math.min(0.85, v[7] + (weather === "Yağmurlu" ? 0.14 : 0)),
    deep: mixHex(v[8], v[6] > 0.5 ? 0x0a1d2c : 0x4c6a76, grey * 0.6),
    shallow: mixHex(v[9], v[6] > 0.5 ? 0x14323c : 0x7f9b9b, grey * 0.6),
    direction: [Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), Math.cos(azimuth) * Math.cos(elevation)],
    cloud: weather === "Yağmurlu" ? 0.75 : weather === "Bulutlu" ? 0.85 : weather === "Rüzgârlı" ? 0.45 : 0.22,
    wind: weather === "Rüzgârlı" ? 2.3 : weather === "Yağmurlu" ? 1.5 : 1,
    rain: weather === "Yağmurlu" ? 1 : 0,
  };
}
/** Leaf colours by month (0-11): spring green, summer green, autumn amber, winter dark. */
export function leavesOf(month) {
  if (month >= 2 && month <= 4) return [0x86b35c, 0x9cc46c, 0x6f9f55];
  if (month >= 5 && month <= 8) return [0x5f8f4c, 0x74a058, 0x4f7f47];
  if (month === 9 || month === 10) return [0xb98a3c, 0x8e9a4a, 0xc26f36];
  return [0x5a7350, 0x6b7f5c, 0x48634a];
}
