// The places a quarter lives by, over and above its shops: a night-club, a tavern, a bath, a cable car, a wholesale market before dawn. Each is a few lines
// in the quarter's own file (Semt.mekanlar); what one kind of place can do is in sim/play/mekan.ts. Which kinds a district has, and which it never would,
// is written here and asked for by the checker (tests/semt-kurallari.ts): a place is itself by what it does not have as well.
import type { Attr } from "../../core/types.ts";

/** What kind of place it is. The first row is of the evening and pours; nothing in the others does. */
export const TURLER = {
  pavyon: "Pavyon", kulup: "Gece kulübü", meyhane: "Meyhane", bar: "Bar, birahane, türkü barı",
  turkuevi: "Türkü evi", caybahcesi: "Çay bahçesi", nargile: "Nargile kahvesi", gazoz: "Gençlik kafesi",
  hamam: "Hamam", kaplica: "Kaplıca", muze: "Müze, ören yeri", manzara: "Manzara", teleferik: "Teleferik", sandal: "Sandal, pedal botu", bisiklet: "Bisiklet yolu",
  lunapark: "Lunapark", sahne: "Tiyatro, opera, konser", sinema: "Sinema", hipodrom: "Hipodrom", halisaha: "Halı saha", spor: "Spor alanı",
  pazar: "Semt pazarı", hal: "Toptancı hali", sanayi: "Sanayi sitesi", balik: "Balık ekmek, balık hali", lezzet: "Yerin lezzeti", atolye: "Usta atölyesi",
  koru: "Koru, göl kıyısı, piknik", ziyaret: "Türbe, cemevi, kilise ziyareti", dugun: "Düğün salonu", okulbahcesi: "Kampüs", dernek: "Dernek, lokal", carsi: "Kapalı çarşı, pazarlık", vapurturu: "Boğaz turu, ada vapuru", tribun: "Maç günü, tribün", racon: "Racon kahvesi", fuar: "Fuar", fayton: "Fayton durağı",
} as const;
export type Tur = keyof typeof TURLER;
/** Where something is poured. */
export const ICKILI: Tur[] = ["pavyon", "kulup", "meyhane", "bar"];

/** Something one can do there. Prices are in the lira of 2017 and rise with the years by themselves. */
export type Eylem = {
  id: string;
  /** What stands on the button: short, a verb in it. */
  ad: string;
  /** How long, in minutes of the game. */
  dk: number;
  tl?: number;
  /** What it takes out of one. */
  enerji?: number;
  /** How often in one day; once if left out. */
  kere?: number;
  /** Where it is not open as long as the place is. */
  saat?: [number, number];
  mevsim?: "yaz" | "kis";
  /** Not in the rain, or in a storm. */
  acik?: true;
  /** Somebody of the quarter one does it with: the bond is theirs. */
  biri?: string;
  /** An attribute, and how hard it is (1–10). */
  zar?: [Attr, number];
  /** What came of it: two to four of them, told in turn. */
  olur: string[];
  etki: string;
  olmaz?: string[];
  olmazEtki?: string;
};
export type Mekan = {
  /** With the prefix of the quarter. */
  id: string;
  tur: Tur;
  ad: string;
  /** Where one stands to go in: an open cell of the street, at its door. */
  x: number;
  y: number;
  /** What one sees of it from the street: the id of a building (its door is under the south wall), or the name of a drawing of `look.resimler` that stands
   *  in `look.decor` within four cells: steps going down with a neon sign, a boat at its landing, a cabin of the cable car, a stall. */
  yer: string;
  /** Minutes since midnight; an end before the beginning is after midnight. */
  saat: [number, number];
  /** ALL, WEEK, SIX (world/kisi.ts), or any days: Monday is 1, Tuesday 2, Wednesday 4, Thursday 8, Friday 16, Saturday 32, Sunday 64. */
  gunler?: number;
  /** At the door, once a day. */
  giris?: number;
  /** What meets one at the door: two or three, in turn. */
  karsila: string[];
  isler: Eylem[];
  /** What the neighbours say the day after it was the player who was seen there; `{ad}` is the player. */
  dedikodu?: string[];
  /** For a pavyon: who sings, who waits on one, who stands at the door; and what is played. All of them made up, all of them grown. */
  kadro?: { assolist: string; garson: string; kapi: string; parcalar: string[] };
};
/** The letters of an effect: `m` spirits, `e` energy, `i` name in the quarter, `v` conscience, `b` the bond with whoever it was done with, `t` fed, `s` health,
 *  `a` glasses drunk, `p` lira won or lost, `k` the heat of the police; and what it teaches: `ir` `be` `zi` `ka` `so` `ma` (irade, beden, zihin, karizma, sokak, maske). */
export const HARFLER = ["m", "e", "i", "v", "b", "t", "s", "a", "p", "k", "ir", "be", "zi", "ka", "so", "ma"] as const;

/** What a district lives by, what it would never have, and whether anything is poured there. Decided by the owner (27 December 2026): Ankara has its pavyons,
 *  Istanbul and Izmir their clubs, and round the old mosques there is neither. Daramcık is made up, and has everything. */
export type Uygun = { olur: Tur[]; olmaz: Tur[]; icki: boolean };
const gunduz: Tur[] = ["caybahcesi", "lezzet", "pazar"];
/** What is of this country and is not looked for in another one. */
const TURKIYENIN: Tur[] = ["pavyon", "meyhane", "hamam", "nargile", "caybahcesi", "dernek", "turkuevi", "racon", "vapurturu", "fayton", "balik", "dugun", "halisaha", "kaplica", "carsi", "hal"];
export const UYGUN: Record<string, Uygun> = {
  // Ankara
  cankaya: { olur: ["pavyon", "meyhane", "bar", "sahne", "sinema", "koru", "lezzet", "gazoz"], olmaz: ["hal", "sanayi"], icki: true },
  altindag: { olur: ["pavyon", "hamam", "muze", "manzara", "lunapark", "sandal", "sahne", "atolye", "ziyaret", "lezzet"], olmaz: ["kulup"], icki: true },
  kecioren: { olur: ["teleferik", "caybahcesi", "muze", "pazar", "halisaha", "lezzet", "dernek"], olmaz: ["pavyon", "kulup", "meyhane", "bar"], icki: false },
  yenimahalle: { olur: ["teleferik", "sanayi", "hal", "koru", "lezzet", "dernek", "pazar"], olmaz: ["pavyon", "kulup"], icki: true },
  mamak: { olur: ["ziyaret", "turkuevi", "halisaha", "pazar", "dernek", "lezzet"], olmaz: ["pavyon", "kulup"], icki: true },
  etimesgut: { olur: ["sandal", "muze", "lunapark", "bisiklet", "caybahcesi", "pazar"], olmaz: ["pavyon", "kulup"], icki: true },
  sincan: { olur: ["koru", "sanayi", "dugun", "pazar", "lezzet", "halisaha", "caybahcesi"], olmaz: ["pavyon", "kulup", "meyhane", "bar"], icki: false },
  golbasi: { olur: ["sandal", "bisiklet", "koru", "dugun", "balik", "meyhane"], olmaz: ["pavyon", "kulup"], icki: true },
  // İzmir
  konak: { olur: ["kulup", "meyhane", "bar", "manzara", "lunapark", "fuar", "muze", "hamam", "sahne", "lezzet"], olmaz: ["pavyon"], icki: true },
  karsiyaka: { olur: ["bar", "meyhane", "bisiklet", "balik", "sahne", "spor", "lezzet"], olmaz: ["pavyon"], icki: true },
  bornova: { olur: ["bar", "okulbahcesi", "koru", "sahne", "muze", "lezzet"], olmaz: ["pavyon"], icki: true },
  buca: { olur: ["hipodrom", "koru", "okulbahcesi", "muze", "pazar", "lezzet"], olmaz: ["pavyon", "kulup"], icki: true },
  bayrakli: { olur: ["muze", "bisiklet", "spor", "pazar", "caybahcesi", "lezzet"], olmaz: ["pavyon", "kulup"], icki: true },
  balcova: { olur: ["teleferik", "kaplica", "koru", "bisiklet", "caybahcesi", "lezzet"], olmaz: ["pavyon", "kulup"], icki: true },
  karabaglar: { olur: ["atolye", "sanayi", "pazar", "halisaha", "manzara", "lezzet"], olmaz: ["pavyon", "kulup"], icki: true },
  gaziemir: { olur: ["fuar", "manzara", "pazar", "spor", "dugun", "lezzet"], olmaz: ["pavyon", "kulup"], icki: true },
  // İstanbul
  kadikoy: { olur: ["kulup", "meyhane", "bar", "sahne", "caybahcesi", "balik", "lezzet", "tribun"], olmaz: ["pavyon", "hal", "sanayi"], icki: true },
  uskudar: { olur: ["manzara", "caybahcesi", "hamam", "ziyaret", "balik", "lezzet", "sahne", "vapurturu", "atolye"], olmaz: ["pavyon", "kulup", "meyhane", "bar"], icki: false },
  besiktas: { olur: ["tribun", "vapurturu", "kulup", "bar", "meyhane", "lezzet", "muze", "balik", "spor", "koru"], olmaz: ["pavyon", "hal", "sanayi"], icki: true },
  fatih: { olur: ["carsi", "vapurturu", "balik", "hamam", "ziyaret", "atolye", "muze", "lezzet", "nargile"], olmaz: ["pavyon", "kulup", "meyhane", "bar"], icki: false },
  beyoglu: { olur: ["kulup", "meyhane", "bar", "sahne", "sinema", "manzara", "muze", "lezzet", "atolye", "balik", "nargile"], olmaz: ["pavyon", "hal", "sanayi"], icki: true },
  sisli: { olur: ["kulup", "sahne", "bar", "atolye", "lezzet", "sinema", "gazoz"], olmaz: ["pavyon", "hal"], icki: true },
  umraniye: { olur: ["sanayi", "pazar", "halisaha", "caybahcesi", "dernek", "lezzet"], olmaz: ["pavyon", "kulup", "meyhane", "bar"], icki: false },
  atasehir: { olur: ["spor", "gazoz", "koru", "sinema", "lezzet"], olmaz: ["pavyon", "hal"], icki: true },
  bakirkoy: { olur: ["meyhane", "balik", "sahne", "bisiklet", "sinema", "lezzet"], olmaz: ["pavyon"], icki: true },
  maltepe: { olur: ["bisiklet", "koru", "balik", "spor", "caybahcesi", "manzara"], olmaz: ["pavyon", "kulup"], icki: true },
  kartal: { olur: ["pazar", "balik", "bisiklet", "caybahcesi", "manzara", "spor"], olmaz: ["pavyon", "kulup"], icki: true },
  pendik: { olur: ["balik", "pazar", "caybahcesi", "bisiklet", "lezzet"], olmaz: ["pavyon", "kulup"], icki: true },
  sariyer: { olur: ["meyhane", "balik", "koru", "manzara", "lezzet", "muze", "vapurturu"], olmaz: ["pavyon", "hal"], icki: true },
  eyupsultan: { olur: ["ziyaret", "teleferik", "caybahcesi", "atolye", "nargile", "lezzet"], olmaz: ["pavyon", "kulup", "meyhane", "bar"], icki: false },
  // where the streets have a law of their own, and where the walls are high
  gaziosmanpasa: { olur: ["racon", "halisaha", "pazar", "dernek", "sanayi", "dugun", "caybahcesi", "lezzet"], olmaz: ["pavyon", "kulup"], icki: true },
  beykoz: { olur: ["koru", "meyhane", "balik", "manzara", "spor", "muze", "vapurturu", "caybahcesi", "lezzet"], olmaz: ["pavyon", "kulup", "hal", "sanayi", "racon"], icki: true },
  adalar: { olur: ["fayton", "vapurturu", "bisiklet", "manzara", "koru", "meyhane", "ziyaret", "caybahcesi", "lezzet", "muze"], olmaz: ["pavyon", "kulup", "hal", "sanayi"], icki: true },
  beylikduzu: { olur: ["koru", "fuar", "nargile", "spor", "gazoz", "lezzet"], olmaz: ["pavyon"], icki: true },
  // Warsaw: a milk bar is a `lezzet`, a vodka bar a `bar`; what belongs to Turkey stays there
  srodmiescie: { olur: ["kulup", "bar", "manzara", "sahne", "sinema", "muze", "lezzet", "gazoz", "atolye"], olmaz: TURKIYENIN, icki: true },
  mokotow: { olur: ["okulbahcesi", "koru", "bar", "bisiklet", "lezzet", "gazoz", "spor"], olmaz: TURKIYENIN, icki: true },
  pragapolnoc: { olur: ["pazar", "atolye", "bar", "kulup", "sahne", "muze", "ziyaret", "lezzet", "racon"], olmaz: TURKIYENIN.filter((t) => t !== "racon"), icki: true },
  wola: { olur: ["bar", "sanayi", "muze", "spor", "gazoz", "lezzet"], olmaz: TURKIYENIN, icki: true },
  zoliborz: { olur: ["koru", "bisiklet", "sinema", "spor", "ziyaret", "lezzet"], olmaz: TURKIYENIN, icki: true },
  wilanow: { olur: ["muze", "koru", "bisiklet", "spor", "lezzet"], olmaz: TURKIYENIN, icki: true },
};
/** Quarters that are not like the rest of their district. The owner's word (27 December 2026) on Karagümrük: "sadece mafyatik işler olsun burada". */
export const SEMTIN: Record<string, (typeof UYGUN)[string]> = {
  karagumruk: { olur: ["racon", "tribun", "dernek", "halisaha", "lezzet"], olmaz: ["pavyon", "kulup", "meyhane", "bar", "carsi", "vapurturu", "nargile", "hamam", "sahne", "sinema", "muze", "lunapark"], icki: false },
  staremiasto: { olur: ["muze", "ziyaret", "pazar", "manzara", "fayton", "vapurturu", "bar", "sahne", "lezzet", "gazoz"], olmaz: TURKIYENIN.filter((t) => t !== "fayton" && t !== "vapurturu"), icki: true },
  bebek: { olur: ["meyhane", "bar", "kulup", "koru", "balik", "manzara", "gazoz", "vapurturu", "lezzet"], olmaz: ["pavyon", "tribun", "hal", "sanayi", "pazar", "racon"], icki: true },
};
export const uygunluk = (ilce: string, semt = ""): (typeof UYGUN)[string] | undefined => SEMTIN[semt] ?? UYGUN[ilce];
export const uygunMu = (ilce: string, tur: Tur, semt = ""): string => {
  const u = uygunluk(ilce, semt);
  if (!u) return "";
  if (u.olmaz.includes(tur)) return `burada ${TURLER[tur].toLocaleLowerCase("tr")} olmaz`;
  if (!u.icki && ICKILI.includes(tur)) return "burada içkili yer olmaz";
  return u.olur.includes(tur) || gunduz.includes(tur) || !["pavyon", "kulup", "hipodrom", "teleferik", "kaplica", "hal", "sandal", "carsi", "vapurturu", "tribun", "racon", "fayton"].includes(tur) ? "" : `burada ${TURLER[tur].toLocaleLowerCase("tr")} yok`;
};
