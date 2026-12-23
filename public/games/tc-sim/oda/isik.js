/**
 * Light of the room. `gun` is how much of the week is spent (0 fresh morning, 1 evening):
 * the sun moves with every block of time the player gives away.
 */
const mixHex = (a, b, t) => { const p = (s) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t); return (p(16) << 16) | (p(8) << 8) | p(0); };
const KEYS = [
  // gun, sun colour, sun, fill, sky colour, sky, bounce, studio, lamp, ceiling light, its colour, view tint, view, night, [sun x, y, z]
  { t: 0, sun: 0xffdcb0, si: 13, fi: 0.5, sky: 0xdfeaff, ki: 0.5, up: 0xa8876a, en: 0.5, lamp: 0, avize: 9, avizeRenk: 0xe8eeff, view: 0xffffff, vi: 1.5, night: 0, at: [-7.4, 4.4, 1.6] },
  { t: 0.4, sun: 0xfff0d6, si: 14, fi: 0.6, sky: 0xffffff, ki: 0.6, up: 0xb08f70, en: 0.5, lamp: 0, avize: 9, avizeRenk: 0xf4f4ff, view: 0xffffff, vi: 1.6, night: 0, at: [-7.2, 5.2, 0.8] },
  { t: 0.72, sun: 0xff9a4e, si: 15, fi: 0.3, sky: 0xffd4b0, ki: 0.34, up: 0x9c7558, en: 0.32, lamp: 1.4, avize: 6, avizeRenk: 0xffd0a0, view: 0xffb47a, vi: 1.35, night: 0.12, at: [-8.2, 2.7, -0.4] },
  { t: 0.88, sun: 0x9a86d8, si: 2.2, fi: 0.14, sky: 0x8088c8, ki: 0.3, up: 0x4a3a44, en: 0.16, lamp: 4.2, avize: 20, avizeRenk: 0xffd0a0, view: 0x8478b4, vi: 0.9, night: 0.72, at: [-8, 3.6, -0.6] },
  { t: 1, sun: 0x7fa0ff, si: 1.6, fi: 0.1, sky: 0x6078c8, ki: 0.26, up: 0x33282f, en: 0.11, lamp: 5.4, avize: 26, avizeRenk: 0xffcb98, view: 0x3d4f86, vi: 0.75, night: 1, at: [-7, 5, 0.6] },
];
const COLOUR = ["sun", "sky", "up", "view", "avizeRenk"], VALUE = ["si", "fi", "ki", "en", "lamp", "avize", "vi", "night"];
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
