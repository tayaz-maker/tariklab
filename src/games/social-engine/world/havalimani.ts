// The airports and whoever flies from them. The airports are the state's and have their own names; the airlines are nobody's but the game's, and are called after
// the streets and houses of Daramcık, as the owner wished (28 December 2026). An airport is no quarter: one goes to it from any stop or station of its city,
// passes through it (sim/street/ucus.ts, render/yol/ucak.ts) and comes out in another city. Ways to them are those of the winter of 2026–27.
import type { UlkeId } from "./ulke.ts";

export type AlanId = "ist" | "saw" | "esb" | "adb" | "waw";
export type Alan = {
  id: AlanId; kod: string; ad: string; il: string; ulke: UlkeId;
  /** The district of the map from which the last stretch leaves, and how many minutes more that is. */
  ilce: string; ek: number;
  /** The rails that go there; without them it is the airport bus. */
  hat?: { ad: string; renk: string; duraklar: string[] };
  /** Where one comes out into the town: the first of them, or the one one lives in or set out from. */
  semt: string[]; sehir: number;
};
export const ALANLAR: Alan[] = [
  { id: "ist", kod: "IST", ad: "İstanbul Havalimanı", il: "istanbul", ulke: "tr", ilce: "sisli", ek: 40, hat: { ad: "M11", renk: "#8a5ac8", duraklar: ["Gayrettepe", "Kâğıthane", "Göktürk", "İhsaniye", "İstanbul Havalimanı"] }, semt: ["mecidiyekoy", "sisli", "besiktas", "beyoglu"], sehir: 52 },
  { id: "saw", kod: "SAW", ad: "Sabiha Gökçen Havalimanı", il: "istanbul", ulke: "tr", ilce: "kartal", ek: 10, hat: { ad: "M4", renk: "#e0407f", duraklar: ["Kadıköy", "Göztepe", "Bostancı", "Kartal", "Sabiha Gökçen Havalimanı"] }, semt: ["kadikoy", "daramcik", "uskudar", "umraniye"], sehir: 62 },
  { id: "esb", kod: "ESB", ad: "Esenboğa Havalimanı", il: "ankara", ulke: "tr", ilce: "altindag", ek: 35, semt: ["cankaya", "ulus"], sehir: 58 },
  { id: "adb", kod: "ADB", ad: "Adnan Menderes Havalimanı", il: "izmir", ulke: "tr", ilce: "gaziemir", ek: 8, hat: { ad: "İZBAN", renk: "#1f8ac8", duraklar: ["Alsancak", "Hilal", "Şirinyer", "Gaziemir", "Adnan Menderes Havalimanı"] }, semt: ["konak", "gaziemir"], sehir: 48 },
  // it opens by itself when Warsaw has a quarter on the map (docs/social-engine/KURESEL.md)
  { id: "waw", kod: "WAW", ad: "Chopin Havalimanı", il: "varsova", ulke: "pl", ilce: "mokotow", ek: 14, hat: { ad: "S2", renk: "#c83a4a", duraklar: ["Śródmieście", "Zachodnia", "Służewiec", "Lotnisko Chopina"] }, semt: ["srodmiescie", "mokotow"], sehir: 44 },
];
export const alanOf = (id: string): Alan => ALANLAR.find((q) => q.id === id)!;

export type HavaId = "daramcik" | "daliyarak" | "sikkale" | "domalan";
/** `k`: its price against the others'; `gec`: how often it is late; `kayip`: how often a suitcase stays behind; `ikram`: whether the tea is on the house. */
export type Hava = { id: HavaId; ad: string; kod: string; renk: string; k: number; gec: number; kayip: number; ikram?: true; bagaj: number; dis?: true; soz: string };
export const HAVALAR: Record<HavaId, Hava> = {
  daramcik: { id: "daramcik", ad: "Daramcık Airlines", kod: "DA", renk: "#ff3f8e", k: 1, gec: 0.16, kayip: 0.02, ikram: true, bagaj: 0, soz: "Mahalleden göğe." },
  daliyarak: { id: "daliyarak", ad: "Dalıyarak Jet", kod: "DJ", renk: "#ffb020", k: 0.62, gec: 0.4, kayip: 0.07, bagaj: 35, soz: "Ucuz uçar, alçaktan." },
  sikkale: { id: "sikkale", ad: "Sikkale Air", kod: "SL", renk: "#30c8c0", k: 0.84, gec: 0.22, kayip: 0.03, bagaj: 20, soz: "Dimdik kalkar, vaktinde iner." },
  domalan: { id: "domalan", ad: "Domalan Air", kod: "DM", renk: "#9a6af0", k: 0.8, gec: 0.3, kayip: 0.05, bagaj: 30, dis: true, soz: "Öne eğilin, koltuk arkaya yatıyor." },
};
/** Which pairs are flown, how long each is in the air, and what a seat costs on an ordinary day in the lira of 2017. */
export const HATLAR: { a: AlanId; b: AlanId; dk: number; tl: number }[] = [
  { a: "ist", b: "esb", dk: 70, tl: 105 }, { a: "saw", b: "esb", dk: 65, tl: 92 }, { a: "ist", b: "adb", dk: 70, tl: 108 }, { a: "saw", b: "adb", dk: 65, tl: 94 }, { a: "esb", b: "adb", dk: 75, tl: 118 },
  { a: "ist", b: "waw", dk: 160, tl: 540 }, { a: "saw", b: "waw", dk: 165, tl: 460 },
];
/** The hours at which one leaves, before each day has shifted them a little. */
export const SAATLER = [385, 505, 640, 790, 925, 1060, 1185, 1310];
/** What the state asks of whoever leaves the country, in the lira of its day (law 5597 and its changes). Those after 2022 are to be looked up again. */
export const CIKIS_HARCI: [yil: number, tl: number][] = [[2017, 15], [2019, 50], [2022, 150], [2024, 500], [2025, 710]];
/** What a ticket costs by the days one is ahead of it. */
export const ERKEN: [gun: number, k: number][] = [[14, 0.74], [7, 0.88], [3, 1.08], [1, 1.3], [0, 1.55]];
export const BAVULLAR = ["kirmizi", "siyah", "mavi"] as const;
export type Bavul = (typeof BAVULLAR)[number];
