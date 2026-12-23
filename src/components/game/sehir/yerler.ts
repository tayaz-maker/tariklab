/**
 * What the atlas has to say besides who holds what: the signs for the places one knows a quarter by, and the
 * names of water and bridges. Scenery only; no rule of the game reads this file. Places are map units (86.6 m,
 * x east, z south) like src/game/sehir-veri.ts. Names and most places: © OpenStreetMap contributors, ODbL 1.0.
 */
export type Uclu = readonly [tr: string, en: string, pl: string];
const ayni = (s: string): Uclu => [s, s, s];

/** Signs of the atlas on a 24 by 24 grid, all in one weight. */
export const ISARET = {
  cami: "M12 1.5v2.2M5 21v-8.2a7 7 0 0 1 14 0V21zM2 21V7.5l.9-2 .9 2V21M20.2 21V7.5l.9-2 .9 2V21M10 21v-4a2 2 0 0 1 4 0v4",
  kule: "M12 1 7.5 8h9zM8.500 8v13h7V8M7 21h10M11 12h2M11 16h2",
  kale: "M3 21V7h3v2h2.500V7h7v2H18V7h3v14zM10 21v-4a2 2 0 0 1 4 0v4",
  tepe: "M2 20 9 8l4 6.500 2.500-3.500L22 20zM4 4l16 4M12 6v3",
  meydan: "M12 2l2.700 6 6.500.6-4.900 4.300 1.500 6.400L12 16l-5.800 3.300 1.500-6.400L2.800 8.600 9.300 8z",
  tren: "M6 3h12v13H6zM6 10h12M9 21l1.500-5M15 21l-1.500-5M4.500 21h15M9 13h.1M15 13h.1",
  tramvay: "M7 5h10v12H7zM7 11h10M12 5V2M9 2h6M8 21l1.500-4M16 21l-1.500-4",
  boga: "M3 4c0 4 2 6 5 6M21 4c0 4-2 6-5 6M8 10h8l-1.200 9a2.800 2.800 0 0 1-5.600 0zM10 13h.1M14 13h.1",
  stat: "M2 12c0-4 4.500-6.500 10-6.500S22 8 22 12s-4.500 6.500-10 6.500S2 16 2 12zM7 12c0-1.600 2.200-2.800 5-2.800s5 1.200 5 2.800-2.200 2.800-5 2.800S7 13.600 7 12z",
  vapur: "M2 14h20l-3 6H5zM5 14V9h12l2 5M9 9V5h3v4",
  fener: "M9 21 10.500 9h3L15 21zM9.500 9h5V6h-5zM12 6V3.500M2 5l5 1.500M2 9.500l5-1.500M22 5l-5 1.500M22 9.500 17 8M7 21h10",
  sanayi: "M3 21V11l5 3v-3l5 3v-3l5 3V3h3v18z",
  konut: "M4 21V6h7v15M13 21V3h7v18M6.500 9.500h2M6.500 13h2M6.500 16.500h2M15.500 7h2M15.500 10.500h2M15.500 14h2M2 21h20",
  ocak: "M4 9c5-6 11-6 16 0-5-2.500-11-2.500-16 0zM12 6.500V21",
  hastane: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  carsi: "M3 9l2-5h14l2 5M4 9v12h16V9M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M10 21v-6h4v6",
  saray: "M2 21V10l10-6 10 6v11M2 10h20M6 21v-8M10 21v-8M14 21v-8M18 21v-8",
  otobus: "M4 5h16v12H4zM4 11h16M7 17v3M17 17v3M7.5 14h.1M16.500 14h.1",
  at: "M5 21c0-6 1-9 4-12L7.5 5l4 2c5 0 8 4 8 9l-3-1.500c-1 2-1 4 0 6.500",
  adliye: "M12 3v18M7 21h10M4 7h16M4 7l-2.500 6h5zM20 7l-2.500 6h5zM1.500 13a2.500 2.500 0 0 0 5 0M17.5 13a2.500 2.500 0 0 0 5 0",
} as const;
export type Isaret = keyof typeof ISARET;

export interface Yer {
  id: string;
  isaret: Isaret;
  x: number;
  z: number;
  /** 1: shown as soon as a few districts fill the view, 2: only from closer. */
  sira: 1 | 2;
  ad: Uclu;
}
const y = (id: string, isaret: Isaret, x: number, z: number, sira: 1 | 2, ad: Uclu | string): Yer => ({
  id,
  isaret,
  x,
  z,
  sira,
  ad: typeof ad === "string" ? ayni(ad) : ad,
});

export const YERLER: readonly Yer[] = [
  // Eyüp
  y("eyupsultan", "cami", 386.6, 406.6, 1, ["Eyüp Sultan Camii", "Eyüp Sultan Mosque", "Meczet Eyüp Sultan"]),
  y("pierreloti", "tepe", 384.6, 397.6, 2, "Pierre Loti"),
  y("rami", "kale", 367.7, 405.6, 2, ["Rami Kışlası", "Rami Barracks", "Koszary Rami"]),
  y("silahtaraga", "sanayi", 398.4, 383, 1, ["Silahtarağa Santrali", "Silahtarağa Power Plant", "Elektrownia Silahtarağa"]),
  // Tarlabaşı
  y("galata", "kule", 426.2, 436.4, 1, ["Galata Kulesi", "Galata Tower", "Wieża Galata"]),
  y("taksim", "meydan", 437, 420.2, 1, ["Taksim Meydanı", "Taksim Square", "Plac Taksim"]),
  y("istiklal", "tramvay", 431.6, 430, 2, ["İstiklal Caddesi", "İstiklal Avenue", "Aleja İstiklal"]),
  y("tersane", "vapur", 414.4, 428.4, 2, ["Haliç Tersanesi", "Golden Horn Shipyard", "Stocznia Złotego Rogu"]),
  // Kadıköy
  y("haydarpasa", "tren", 470.6, 474.6, 1, ["Haydarpaşa Garı", "Haydarpaşa Station", "Dworzec Haydarpaşa"]),
  y("boga", "boga", 480, 483.6, 2, ["Boğa Heykeli", "Bull Statue", "Pomnik Byka"]),
  y("stat", "stat", 488.4, 487.6, 1, ["Kadıköy Stadı", "Kadıköy Stadium", "Stadion Kadıköy"]),
  y("modaiskele", "vapur", 475, 497, 2, ["Moda İskelesi", "Moda Pier", "Przystań Moda"]),
  y("fener", "fener", 484, 509.4, 1, ["Fenerbahçe Feneri", "Fenerbahçe Lighthouse", "Latarnia Fenerbahçe"]),
  // Sultangazi
  y("merkezcami", "cami", 334, 326.4, 1, ["Merkez Camii", "Central Mosque", "Meczet Centralny"]),
  y("toplukonut", "konut", 303.6, 322.6, 1, ["Habibler Toplu Konut", "Habibler Tower Blocks", "Blokowisko Habibler"]),
  y("tasocagi", "ocak", 322.4, 309.6, 2, ["Cebeci Taş Ocağı", "Cebeci Quarry", "Kamieniołom Cebeci"]),
  y("hastane", "hastane", 345.6, 334.4, 2, ["Devlet Hastanesi", "State Hospital", "Szpital Państwowy"]),
  // the rest of the city: only what everybody knows
  y("sultanahmet", "cami", 429, 461.4, 1, ["Sultanahmet", "Blue Mosque", "Błękitny Meczet"]),
  y("kapalicarsi", "carsi", 418.4, 455, 2, ["Kapalıçarşı", "Grand Bazaar", "Wielki Bazar"]),
  y("yedikule", "kale", 378.4, 478, 2, ["Yedikule Hisarı", "Yedikule Fortress", "Twierdza Yedikule"]),
  y("veliefendi", "at", 341.5, 480, 1, ["Veliefendi Hipodromu", "Veliefendi Racecourse", "Hipodrom Veliefendi"]),
  y("otogar", "otobus", 348.4, 418.6, 1, ["Büyük Otogar", "Main Bus Terminal", "Główny dworzec autobusowy"]),
  y("adliye", "adliye", 434, 384, 1, ["Çağlayan Adliyesi", "Çağlayan Courthouse", "Sąd Çağlayan"]),
  y("levent", "konut", 465.4, 369, 1, ["Levent Kuleleri", "Levent Towers", "Wieżowce Levent"]),
  y("dolmabahce", "saray", 451.4, 418.6, 2, ["Dolmabahçe Sarayı", "Dolmabahçe Palace", "Pałac Dolmabahçe"]),
  y("rumelihisari", "kale", 503.6, 361, 1, ["Rumeli Hisarı", "Rumeli Fortress", "Twierdza Rumelska"]),
  y("kizkulesi", "fener", 454.8, 443.6, 1, ["Kız Kulesi", "Maiden's Tower", "Wieża Panny"]),
  y("camlica", "kule", 514.4, 447.6, 1, ["Çamlıca Kulesi", "Çamlıca Tower", "Wieża Çamlıca"]),
];

/** Water and the crossings over it: name, place, lean in degrees. */
export const SULAR: readonly { ad: Uclu; x: number; z: number; aci: number; tur: "deniz" | "kopru"; yakin: number }[] = [
  { ad: ["Marmara Denizi", "Sea of Marmara", "Morze Marmara"], x: 412, z: 512, aci: -4, tur: "deniz", yakin: 0 },
  { ad: ["İstanbul Boğazı", "Bosphorus", "Bosfor"], x: 507.5, z: 344, aci: -72, tur: "deniz", yakin: 2 },
  { ad: ["Haliç", "Golden Horn", "Złoty Róg"], x: 408.6, z: 433.2, aci: 42, tur: "deniz", yakin: 3.2 },
  { ad: ["15 Temmuz Köprüsü", "15 July Bridge", "Most 15 Lipca"], x: 484.1, z: 412, aci: 0, tur: "kopru", yakin: 2.6 },
  { ad: ["FSM Köprüsü", "FSM Bridge", "Most FSM"], x: 510.5, z: 353.1, aci: 0, tur: "kopru", yakin: 2.6 },
];
/** The names of the quarters stay as they are; only words that mean something are translated. */
export const MAHALLE_ADI: Readonly<Record<string, Uclu>> = {
  Merkez: ["Merkez", "Centre", "Centrum"],
  "Eyüp Merkez": ["Eyüp Merkez", "Eyüp Centre", "Eyüp Centrum"],
  Çarşı: ["Çarşı", "Market", "Targ"],
};
