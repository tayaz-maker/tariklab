// Apartman · the building's calendar: four weeks a month, twelve weeks a season,
// a general assembly after forty-eight. Weather is a pure function of the save's
// seed and the week, so a reload never changes the sky.

export const YIL_HAFTA = 48;
export const DONEM_HAFTA = 12;

export const AYLAR = [
  ["Ekim", "October", "Październik"], ["Kasım", "November", "Listopad"], ["Aralık", "December", "Grudzień"],
  ["Ocak", "January", "Styczeń"], ["Şubat", "February", "Luty"], ["Mart", "March", "Marzec"],
  ["Nisan", "April", "Kwiecień"], ["Mayıs", "May", "Maj"], ["Haziran", "June", "Czerwiec"],
  ["Temmuz", "July", "Lipiec"], ["Ağustos", "August", "Sierpień"], ["Eylül", "September", "Wrzesień"],
];
export const MEVSIMLER = [["Güz", "Autumn", "Jesień"], ["Kış", "Winter", "Zima"], ["Bahar", "Spring", "Wiosna"], ["Yaz", "Summer", "Lato"]];

export function takvim(hafta) {
  const w = Math.max(1, Math.round(Number(hafta) || 1));
  const i = (w - 1) % YIL_HAFTA;
  return {
    hafta: w,
    yil: Math.floor((w - 1) / YIL_HAFTA) + 1,
    ay: Math.floor(i / 4),
    ayHafta: (i % 4) + 1,
    mevsim: Math.floor(i / DONEM_HAFTA),
    donemHafta: (i % DONEM_HAFTA) + 1,
    yilHafta: i + 1,
  };
}

/** Stable 0..1 number for (seed, n). */
export function karma(seed, n) {
  let t = (Math.imul((seed >>> 0) ^ 0x9e3779b9, 2654435761) + Math.imul(n + 1, 0x6d2b79f5)) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const HAVA = {
  acik: ["Açık", "Clear", "Pogodnie"],
  bulut: ["Bulutlu", "Cloudy", "Pochmurno"],
  yagmur: ["Yağmur", "Rain", "Deszcz"],
  firtina: ["Fırtına", "Storm", "Burza"],
  kar: ["Kar", "Snow", "Śnieg"],
  sis: ["Sis", "Fog", "Mgła"],
  sicak: ["Bunaltıcı sıcak", "Heatwave", "Upał"],
};
const OLASI = [
  [["yagmur", 0.34], ["firtina", 0.09], ["sis", 0.1], ["bulut", 0.2]],
  [["kar", 0.32], ["yagmur", 0.16], ["sis", 0.1], ["bulut", 0.18]],
  [["yagmur", 0.24], ["firtina", 0.04], ["bulut", 0.2]],
  [["sicak", 0.44], ["firtina", 0.05], ["bulut", 0.08]],
];
export function hava(seed, hafta) {
  // The first evening is always a clear one: that is how you fall for a building.
  if (hafta <= 1) return "acik";
  const m = takvim(hafta).mevsim;
  let z = karma(seed, hafta * 7 + 3);
  for (const [tur, p] of OLASI[m]) {
    if (z < p) return tur;
    z -= p;
  }
  return "acik";
}

/** How fast each system wears, by season (autumn, winter, spring, summer). */
export const MEVSIM_YIPRANMA = {
  cati: [1.5, 1.4, 0.8, 0.5],
  isitma: [1.2, 1.8, 0.5, 0.3],
  su: [1.1, 1.4, 1, 1.2],
  elektrik: [1, 1.2, 0.9, 1.6],
  temizlik: [1.3, 1, 0.9, 1.5],
  asansor: [1, 1.05, 1.1, 1.25],
  guvenlik: [1, 1, 1, 1.4],
  otopark: [1, 1.4, 0.8, 0.8],
};
export const HAVA_YIPRANMA = {
  yagmur: { cati: 0.6, su: 0.2 },
  firtina: { cati: 1.6, elektrik: 0.8, temizlik: 0.4 },
  kar: { cati: 0.8, otopark: 0.7, isitma: 0.6 },
  sicak: { elektrik: 0.7, temizlik: 0.5, asansor: 0.3 },
  sis: { guvenlik: 0.3 },
};
