// Property as something that stands somewhere: at which door each thing that is for sale is come to, what goes wrong with it,
// and what can be made of it. Who comes to rent it, and what they ring about, is in world/money/tenancy.ts.

/** At which door a property is come to, and what stands on the paper beside it. The blocks behind are entered from the one in front. */
export const DOOR_OF: Record<string, string> = {
  daire1: "marti", otuzbirler: "marti", gotalti: "marti", daire2: "fener", domalan: "fener", daliyarak: "fener", daire3: "poyraz", dolluk: "poyraz", yarakli: "lale", yarakalti: "lale",
  "dk-selvi": "selvi", "dk-cinar": "cinar", "dk-kosk": "kosk", ofis: "han",
};
/** The doors at which something may be for sale, and where one stands to read it. The han has no door of its own to go in by. */
export const DEEDS: Record<string, { name: string; x: number; y: number }> = {
  marti: { name: "Martı Apartmanı", x: 9.3, y: 9.7 }, fener: { name: "Fener Apartmanı", x: 41.9, y: 9.7 }, poyraz: { name: "Poyraz Apartmanı", x: 8.7, y: 22.9 }, lale: { name: "Lale Apartmanı", x: 105.5, y: 9.7 }, han: { name: "Yokuş Han", x: 118.5, y: 9.7 },
};

export type Fault = { name: string; cost: number; hard: number; /** What it takes from the place in ten days. */ hurt: number; say: string; /** Only then; `dolu` is broken by one evening alone (sim/time/donem.ts). */ when?: "kis" | "yagmur" | "dolu" };
export const FAULTS: Record<string, Fault> = {
  musluk: { name: "Damlayan musluk", cost: 120, hard: 3, hurt: 1, say: "Damla damla. Su faturası damla damla gelmiyor." },
  priz: { name: "Kıvılcım atan priz", cost: 170, hard: 4, hurt: 2, say: "Prize dokununca ev kısaca kararıyor." },
  pencere: { name: "Kapanmayan pencere", cost: 160, hard: 3, hurt: 2, say: "Pencere kapanıyor, ama kendi isterse." },
  kombi: { name: "Susan kombi", cost: 390, hard: 5, hurt: 2, say: "Kombi sustu. İçerisi on üç derece.", when: "kis" },
  boru: { name: "Terleyen boru", cost: 430, hard: 5, hurt: 4, say: "Duvar terliyor. Duvarın terlememesi lazım." },
  cati: { name: "Akan tavan", cost: 780, hard: 6, hurt: 5, say: "Tavandan üç noktadan akıyor. Üç tencere var, dördüncü nokta aranıyor.", when: "yagmur" },
  kapi: { name: "Düşen kapı kolu", cost: 90, hard: 2, hurt: 1, say: "Kapı kolu elde kaldı. Kapı içeride kaldı." },
  siva: { name: "Kabaran duvar", cost: 310, hard: 3, hurt: 2, say: "Duvar kabardı. Resim astık, resim de kabardı." },
  cam: { name: "Kırık cam", cost: 150, hard: 3, hurt: 3, say: "Camda ceviz kadar bir delik. Ceviz yerde; eriyor.", when: "dolu" },
};

/** What can be made of a place one owns. Days, the price for the smallest flat (the largest costs about twice that), what it adds to the state of
 *  the place, to its price in hundredths, and to the comfort and the looks of a home. */
export type Work = { name: string; days: number; cost: number; cond: number; worth: number; rahat: number; zevk: number; /** Once, and then it is there. */ once?: boolean; not: string };
export const WORKS: Record<string, Work> = {
  duvar: { name: "Boya badana", days: 2, cost: 1100, cond: 8, worth: 0, rahat: 0, zevk: 1, not: "Rengini sen seçersin. Kokusu bir hafta kalır." },
  zemin: { name: "Yeni zemin", days: 3, cost: 2900, cond: 9, worth: 1, rahat: 1, zevk: 2, not: "Tahta mı, karo mu? Alt kat karar vermeni bekliyor." },
  mutfak: { name: "Mutfak", days: 5, cost: 7800, cond: 10, worth: 2, rahat: 2, zevk: 3, once: true, not: "Dolap, tezgâh, evye. Beş gün yemek dışarıdan." },
  banyo: { name: "Banyo", days: 4, cost: 6200, cond: 9, worth: 2, rahat: 2, zevk: 2, once: true, not: "Fayanslar gider, akustik gider." },
  cam: { name: "Çift cam", days: 1, cost: 4200, cond: 4, worth: 1, rahat: 2, zevk: 0, once: true, not: "Kış dışarıda kalır, rıhtımın sesi de." },
};
/** The colours a wall can have: its face and the line at its foot. */
export const WALL_INK: Record<string, [name: string, face: string, foot: string]> = {
  kum: ["Kum", "#f7dca0", "#c9743a"], gok: ["Gök", "#cfe6fa", "#5a8fd0"], nane: ["Nane", "#cdf0dc", "#2f9f7a"], gul: ["Gül", "#ffd0dc", "#c94a72"], leylak: ["Leylak", "#e4d4fa", "#7a4fc0"], limon: ["Limon", "#fbf2a8", "#c0982a"], kiremit: ["Kiremit", "#f4b89a", "#a8432a"], gece: ["Gece", "#6a68a8", "#4fe3e0"],
};
/** The floors: two shades, and whether they are boards. */
export const FLOOR_INK: Record<string, [name: string, a: string, b: string, boards?: 1]> = {
  mese: ["Meşe", "#d89a5a", "#c4854a", 1], ceviz: ["Ceviz", "#9a6238", "#86522c", 1], kul: ["Kül", "#c4b8ac", "#b0a498", 1], dama: ["Dama", "#eef0f4", "#5a6478"], terra: ["Terakota", "#e8a070", "#cc7c4c"], deniz: ["Deniz", "#a8d8dc", "#6ab0bc"],
};
