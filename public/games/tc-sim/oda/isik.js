/**
 * Light of the room. `gun` is how much of the week is spent (0 fresh morning, 1 evening):
 * the sun moves with every block of time the player gives away.
 */
const mixHex = (a, b, t) => { const p = (s) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t); return (p(16) << 16) | (p(8) << 8) | p(0); };
const KEYS = [
  // gun, sun colour, sun, fill, sky colour, sky, bounce, studio, lamp, set, view tint, view, night, [sun x, y, z]
  { t: 0, sun: 0xffe3bd, si: 4.3, fi: 0.8, sky: 0xf3f7ff, ki: 0.42, up: 0xa8876a, en: 0.74, lamp: 0, view: 0xffffff, vi: 1, night: 0, at: [-7.4, 4.6, 2.6] },
  { t: 0.4, sun: 0xffefd2, si: 4.7, fi: 0.86, sky: 0xffffff, ki: 0.46, up: 0xb08f70, en: 0.8, lamp: 0, view: 0xffffff, vi: 1.04, night: 0, at: [-7.2, 6.4, 1.2] },
  { t: 0.72, sun: 0xffb877, si: 4.5, fi: 0.62, sky: 0xffe2c4, ki: 0.38, up: 0x9c7558, en: 0.62, lamp: 0.5, view: 0xffc48f, vi: 0.95, night: 0.12, at: [-8.2, 3.2, -0.2] },
  { t: 0.88, sun: 0xb48fd0, si: 1.2, fi: 0.34, sky: 0x9c9fd6, ki: 0.4, up: 0x6a4f4c, en: 0.36, lamp: 4.6, view: 0x8478b4, vi: 0.7, night: 0.7, at: [-8, 3.6, -0.6] },
  { t: 1, sun: 0x86a6ff, si: 0.7, fi: 0.24, sky: 0x7f92d8, ki: 0.36, up: 0x4c3a3c, en: 0.26, lamp: 6.6, view: 0x3d4f86, vi: 0.55, night: 1, at: [-7, 5, 0.6] },
];
const COLOUR = ["sun", "sky", "up", "view"], VALUE = ["si", "fi", "ki", "en", "lamp", "vi", "night"];
export function isikAt(gun, { grey = 0, winter = 0 } = {}) {
  const g = Math.min(1, Math.max(0, gun));
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1].t <= g) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = (g - a.t) / (b.t - a.t), k = t * t * (3 - 2 * t), out = {};
  for (const c of COLOUR) out[c] = mixHex(a[c], b[c], k);
  for (const v of VALUE) out[v] = a[v] + (b[v] - a[v]) * k;
  out.at = a.at.map((v, n) => v + (b.at[n] - v) * k);
  // Overcast: the sun goes soft and cool, the room lives from the window's grey light.
  out.sun = mixHex(out.sun, 0xcfd9e4, grey * 0.8); out.si *= 1 - grey * 0.72; out.fi *= 1 + grey * 0.35; out.en *= 1 + grey * 0.08;
  out.view = mixHex(out.view, 0xc3ced6, grey * 0.55 * (1 - out.night)); out.sky = mixHex(out.sky, 0xdde8f4, Math.max(grey, winter * 0.6) * 0.6);
  if (winter) out.lamp = Math.max(out.lamp, 0.8 * winter);
  return out;
}
/** Leaves and light outside by month (1-12). */
export const mevsimOf = (month) => (month === 12 || month <= 2 ? "kis" : month <= 5 ? "ilkbahar" : month <= 8 ? "yaz" : "sonbahar");
/** One weather for a week, the same every time the week is looked at. */
export function havaOf(year, month, week, city) {
  let x = (year * 97 + month * 31 + week * 7 + city.length * 13) >>> 0; x = Math.imul(x ^ (x >>> 13), 0x5bd1e995) >>> 0; x = (x ^ (x >>> 15)) >>> 0;
  const r = (x % 1000) / 1000, s = mevsimOf(month), cold = city === "ankara" ? 0.42 : city === "izmir" ? 0.03 : 0.2;
  if (s === "kis") return r < cold ? "kar" : r < cold + 0.32 ? "yagmur" : r < cold + 0.55 ? "bulut" : "acik";
  if (s === "yaz") return r < 0.05 ? "yagmur" : r < 0.14 ? "bulut" : "acik";
  return r < 0.26 ? "yagmur" : r < 0.5 ? "bulut" : "acik";
}
