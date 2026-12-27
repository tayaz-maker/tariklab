// The country as the game knows it: three cities, thirty-four districts (and those of the first city abroad), what life costs in each against Kadıköy, and how long the road between two of
// them is. City and district names are real, and so are the places in them (world/areas), but for Daramcık; everybody who lives there is made up.
// The figures are the game's own coefficients and not measurements: the seventeen first ones were turned from TC SIM (public/games/tc-sim/js), the
// others set on the same scale; the roads and their minutes are Boardworld's (expansion-geography.mjs). A figure stands here and nowhere else.
/** `ulke`: left out for Turkey (world/ulke.ts). */
export type Il = { id: string; ad: string; ulke?: "pl" };
export const ILLER: Il[] = [{ id: "istanbul", ad: "İstanbul" }, { id: "ankara", ad: "Ankara" }, { id: "izmir", ad: "İzmir" },
  // (nothing of it is on the map before it has a quarter: world/areas/index.ts)
  { id: "varsova", ad: "Varşova", ulke: "pl" }];

/** What renting, buying and living cost there; Kadıköy is 1. `kiyi`: whether it lies on the water; `ada`: nothing on wheels goes there. */
export type Ilce = { id: string; il: string; ad: string; kira: number; satis: number; gecim: number; kiyi?: true; ada?: true };
const q = (il: string, id: string, ad: string, kira: number, satis: number, gecim: number, kiyi?: true): Ilce => ({ id, il, ad, kira, satis, gecim, ...(kiyi ? { kiyi } : {}) });
export const ILCELER: Ilce[] = [
  q("istanbul", "kadikoy", "Kadıköy", 1, 1, 1, true),
  q("istanbul", "besiktas", "Beşiktaş", 1.09, 1.12, 1.02, true),
  q("istanbul", "sisli", "Şişli", 1.12, 1.09, 1.05),
  q("istanbul", "uskudar", "Üsküdar", 0.85, 0.86, 0.91, true),
  q("istanbul", "umraniye", "Ümraniye", 0.79, 0.79, 0.92),
  q("istanbul", "fatih", "Fatih", 0.78, 0.77, 0.89, true),
  q("istanbul", "beyoglu", "Beyoğlu", 0.94, 0.87, 0.98, true),
  q("istanbul", "bakirkoy", "Bakırköy", 0.98, 1.02, 0.98, true),
  q("istanbul", "atasehir", "Ataşehir", 0.92, 0.95, 0.97),
  q("istanbul", "maltepe", "Maltepe", 0.8, 0.82, 0.92, true),
  q("istanbul", "kartal", "Kartal", 0.72, 0.74, 0.89, true),
  q("istanbul", "pendik", "Pendik", 0.65, 0.66, 0.87, true),
  q("istanbul", "sariyer", "Sarıyer", 1.05, 1.2, 1, true),
  q("istanbul", "eyupsultan", "Eyüpsultan", 0.68, 0.67, 0.87, true),
  q("istanbul", "beylikduzu", "Beylikdüzü", 0.62, 0.61, 0.87, true),
  q("ankara", "cankaya", "Çankaya", 0.81, 0.91, 0.89),
  q("ankara", "altindag", "Altındağ", 0.56, 0.56, 0.8),
  q("ankara", "kecioren", "Keçiören", 0.61, 0.6, 0.82),
  q("ankara", "yenimahalle", "Yenimahalle", 0.65, 0.62, 0.83),
  q("ankara", "mamak", "Mamak", 0.55, 0.55, 0.79),
  q("ankara", "etimesgut", "Etimesgut", 0.58, 0.58, 0.81),
  q("ankara", "sincan", "Sincan", 0.52, 0.52, 0.78),
  q("ankara", "golbasi", "Gölbaşı", 0.6, 0.66, 0.81),
  q("izmir", "konak", "Konak", 0.77, 0.75, 0.91, true),
  q("izmir", "karsiyaka", "Karşıyaka", 0.9, 0.95, 0.97, true),
  q("izmir", "bornova", "Bornova", 0.69, 0.7, 0.86),
  q("izmir", "buca", "Buca", 0.6, 0.59, 0.82),
  q("izmir", "bayrakli", "Bayraklı", 0.72, 0.74, 0.87, true),
  q("izmir", "balcova", "Balçova", 0.78, 0.82, 0.9, true),
  q("izmir", "karabaglar", "Karabağlar", 0.61, 0.6, 0.82),
  q("izmir", "gaziemir", "Gaziemir", 0.66, 0.67, 0.84),
  { ...q("istanbul", "adalar", "Adalar", 0.95, 1.14, 1.04, true), ada: true },
  q("istanbul", "gaziosmanpasa", "Gaziosmanpaşa", 0.6, 0.6, 0.86),
  q("istanbul", "beykoz", "Beykoz", 1.02, 1.25, 0.99, true),
  // Warsaw against the same Kadıköy: first guesses, to be weighed with its economy (docs/social-engine/KURESEL.md, G4)
  q("varsova", "srodmiescie", "Śródmieście", 1.25, 1.27, 1.1),
  q("varsova", "mokotow", "Mokotów", 1.06, 1.08, 1.02),
  q("varsova", "pragapolnoc", "Praga-Północ", 0.82, 0.8, 0.92),
  q("varsova", "wola", "Wola", 1.02, 1, 1),
  q("varsova", "zoliborz", "Żoliborz", 1, 1.08, 1),
  q("varsova", "wilanow", "Wilanów", 1.02, 1.1, 1.02),
];
export const ilceOf = (id: string): Ilce | undefined => ILCELER.find((d) => d.id === id);
export const ilOf = (id: string): Il | undefined => ILLER.find((d) => d.id === ilceOf(id)?.il);

/** Which district is next to which, and how many minutes the bus or the boat between them takes. */
const YOLLAR: [string, string, number][] = [
  ["kadikoy", "uskudar", 25], ["kadikoy", "atasehir", 30], ["kadikoy", "maltepe", 35], ["uskudar", "umraniye", 25], ["umraniye", "atasehir", 25], ["maltepe", "kartal", 25], ["kartal", "pendik", 25],
  ["uskudar", "besiktas", 35], ["besiktas", "sisli", 20], ["besiktas", "beyoglu", 20], ["besiktas", "sariyer", 40], ["sisli", "eyupsultan", 35], ["beyoglu", "fatih", 20], ["fatih", "bakirkoy", 35], ["bakirkoy", "beylikduzu", 55], ["kadikoy", "adalar", 50], ["eyupsultan", "gaziosmanpasa", 20], ["uskudar", "beykoz", 40],
  ["cankaya", "altindag", 25], ["altindag", "kecioren", 25], ["altindag", "mamak", 25], ["cankaya", "yenimahalle", 30], ["yenimahalle", "etimesgut", 30], ["etimesgut", "sincan", 25], ["cankaya", "golbasi", 45],
  ["konak", "karsiyaka", 30], ["karsiyaka", "bayrakli", 20], ["bayrakli", "bornova", 20], ["konak", "buca", 30], ["konak", "balcova", 30], ["konak", "karabaglar", 25], ["karabaglar", "gaziemir", 25],
  ["srodmiescie", "mokotow", 20], ["srodmiescie", "wola", 20], ["srodmiescie", "pragapolnoc", 20], ["srodmiescie", "zoliborz", 20], ["wola", "zoliborz", 20], ["mokotow", "wilanow", 25],
];
/** Between two quarters of one district, and between two cities. */
export const YAKIN = 12,
  SEHIRLER_ARASI = 360,
  /** From door to door by air: two hours and forty minutes of it in the air (İstanbul–Varşova), the rest in queues. */
  UCUS = 390;
/** The road from one district to another: how many minutes, and how many times one pays. */
export function yolu(a: string, b: string): { dk: number; bilet: number; uzak: boolean } {
  if (a === b) return { dk: YAKIN, bilet: 1, uzak: false };
  if (ilceOf(a)?.il !== ilceOf(b)?.il) return { dk: ilOf(a)?.ulke === ilOf(b)?.ulke ? SEHIRLER_ARASI : UCUS, bilet: 1, uzak: true };
  const best: Record<string, [dk: number, bilet: number]> = { [a]: [0, 0] },
    todo = new Set(ILCELER.filter((d) => d.il === ilceOf(a)!.il).map((d) => d.id));
  while (todo.size) {
    const at = [...todo].filter((id) => best[id]).sort((x, y) => best[x][0] - best[y][0])[0];
    if (!at || at === b) break;
    todo.delete(at);
    for (const [x, y, dk] of YOLLAR) {
      const to = x === at ? y : y === at ? x : "";
      if (to && (!best[to] || best[at][0] + dk < best[to][0])) best[to] = [best[at][0] + dk, best[at][1] + 1];
    }
  }
  return { dk: best[b][0], bilet: best[b][1], uzak: false };
}
