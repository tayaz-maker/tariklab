// The posts that can be had for a wage: who runs them, where one reports in the morning, the rungs of each ladder and what
// each rung pays a month (net, 2017). Every post is a row of data; the rules that read it are in sim/work/career.ts, and what
// comes up during a working day is in world/work/moments.ts. A place is an address, "daramcik/lokanta": one day the same
// rules will run a street in another town.
import type { Attr, Look } from "../../core/types.ts";
import { DAY, hm } from "../../core/time.ts";
import { FIRST, HERE } from "../district.ts";
import { ISLER, SEMTLER, gider, kapilarOf, kayitOf } from "../areas/index.ts";
import { yolu } from "../turkiye.ts";

/** The net minimum wage of 2017, on which everything else is measured. */
export const MIN_WAGE = 1404.06;

/** A rung: its name, the monthly wage, the weeks in the trade it asks for, and what else it wants. */
export type Rung = { title: string; pay: number; weeks: number; need?: [Attr, number]; /** What has to have been studied first (sim/work/school.ts, package D3). */ school?: "ticaret" | "saglik" | "lisans" | "kamu" };
export type Post = {
  id: string;
  /** The trade: weeks worked in it count in every post that shares it. */
  way: "hizmet" | "zanaat" | "buro" | "market" | "guvenlik" | "kamu" | "saglik" | "depo" | "cagri";
  place: string;
  name: string;
  /** "Rıhtım Lokantası'nda", for sentences. */
  at: string;
  x: number;
  y: number;
  /** Who runs it: a neighbour, or somebody who is never seen in the street. */
  boss: string | { name: string; look: Look };
  /** Who works beside the player, and wants the same chair when it falls empty. */
  mate: string | { name: string; look: Look };
  from: number;
  to: number;
  days: number;
  /** Across the water: one reports at the landing stage, and the ferry does not wait. */
  ferry?: boolean;
  /** The quarter it is in; not there for Daramcık. Seen from another quarter of the same city it begins at the gate there, by `yol`, in which case
   *  `uzakta` says where it really is. From another city one does not get there at all. */
  semt?: string;
  yol?: "vapurla" | "otobüsle" | "metroyla";
  uzakta?: boolean;
  /** What a day costs, out of a hundred. */
  tired: number;
  /** There is something to eat. */
  eats?: boolean;
  /** Before customers: one is expected to look the part. */
  smart?: boolean;
  /** A record at the police station closes this door. */
  clean?: boolean;
  /** Small places where the insurance is a matter of conversation. */
  small?: boolean;
  /** How often it has a vacancy, of a hundred weeks. */
  open: number;
  rungs: Rung[];
  /** The card in the window. */
  card: string;
};

const SIX = 0b0111111,
  WEEK = 0b0011111,
  L = (skin: number, hair: number, style: number, top: number, bottom: number, build: number, extra: number): Look => ({ skin, hair, style, top, bottom, build, extra });

export const POSTS: Post[] = [
  {
    id: "lokanta", way: "hizmet", place: "daramcik/lokanta", name: "Rıhtım Lokantası", at: "Rıhtım Lokantası'nda", x: 35.5, y: 9.6, boss: "zeki", mate: "ferhat",
    from: hm(11), to: hm(18, 30), days: SIX, tired: 34, eats: true, smart: true, small: true, open: 55,
    rungs: [{ title: "Garson", pay: 1529, weeks: 0 }, { title: "Kasa sorumlusu", pay: 1778, weeks: 16, need: ["zihin", 3] }, { title: "İşletme sorumlusu", pay: 3058, weeks: 40, need: ["karizma", 5] }],
    card: "Garson aranıyor. Tepsi taşıyan değil, tepsiyi düşürmeyen.",
  },
  {
    id: "firin", way: "zanaat", place: "daramcik/firin", name: "Has Fırın", at: "Has Fırın'da", x: 88.5, y: 9.6, boss: "kadir", mate: "kamil",
    from: hm(6), to: hm(13, 30), days: SIX, tired: 38, eats: true, small: true, open: 45,
    rungs: [{ title: "Fırın çırağı", pay: 1498, weeks: 0 }, { title: "Kalfa", pay: 1841, weeks: 24, need: ["beden", 4] }, { title: "Usta", pay: 2933, weeks: 72, need: ["irade", 5] }],
    card: "Çırak aranıyor. Saat altıda burada olan konuşsun, olmayan konuşmasın.",
  },
  {
    id: "nalbur", way: "zanaat", place: "daramcik/nalbur", name: "Değirmen Nalburiye", at: "Değirmen Nalburiye'de", x: 71.5, y: 9.6, boss: "hasan", mate: "erkan",
    from: hm(9), to: hm(17), days: SIX, tired: 32, small: true, open: 40,
    rungs: [{ title: "Elektrikçi çırağı", pay: 1498, weeks: 0 }, { title: "Elektrikçi kalfası", pay: 1841, weeks: 24, need: ["zihin", 4] }, { title: "Elektrik ustası", pay: 2933, weeks: 72, need: ["zihin", 6] }],
    card: "Elektrik işine çırak. Tornavidayı ters tutan da gelsin, öğretirim.",
  },
  {
    id: "buro", way: "buro", place: "daramcik/han", name: "Terazi Muhasebe", at: "Terazi Muhasebe'de", x: 119.5, y: 9.6, boss: { name: "Mürvet Hanım", look: L(1, 5, 3, 1, 5, 1, 68) }, mate: { name: "Serkan", look: L(2, 0, 1, 9, 1, 0, 4) },
    from: hm(9), to: hm(18), days: WEEK, tired: 24, smart: true, clean: true, open: 35,
    rungs: [{ title: "Ofis asistanı", pay: 1997, weeks: 0, need: ["zihin", 4] }, { title: "Muhasebe elemanı", pay: 2309, weeks: 24, need: ["zihin", 5] }, { title: "Muhasebeci", pay: 2933, weeks: 52, need: ["zihin", 6], school: "ticaret" }, { title: "Büro müdürü", pay: 4056, weeks: 120, need: ["karizma", 6], school: "lisans" }],
    card: "Yokuş Han üçüncü kata ofis asistanı. Asansör yok; fotokopi makinesiyle iyi geçinen tercih edilir.",
  },
  {
    id: "bakkal", way: "market", place: "daramcik/bakkal", name: "Çarşı Bakkalı", at: "Çarşı Bakkalı'nda", x: 27.5, y: 9.6, boss: "hatice", mate: "emre",
    from: hm(8), to: hm(15, 30), days: SIX, tired: 28, eats: true, small: true, open: 50,
    rungs: [{ title: "Reyon görevlisi", pay: 1404, weeks: 0 }, { title: "Tezgâhtar", pay: 1560, weeks: 20, need: ["karizma", 3] }],
    card: "Reyona eleman. Veresiye defterini okuyup unutabilen biri.",
  },
  {
    id: "pavyon", way: "guvenlik", place: "daramcik/pavyon", name: "Yıldız Pavyon", at: "Yıldız Pavyon'da", x: 55.5, y: 9.6, boss: "yildiz", mate: "cemo",
    from: hm(20), to: hm(3), days: 0b1111100, tired: 36, clean: true, open: 45,
    rungs: [{ title: "Kapı görevlisi", pay: 1716, weeks: 0, need: ["beden", 4] }, { title: "Güvenlik şefi", pay: 2340, weeks: 30, need: ["sokak", 5] }],
    card: "Kapıya güvenlik. İri olman şart değil, sakin olman şart.",
  },
  {
    id: "kamu", way: "kamu", place: "daramcik/muhtar", name: "Belediye Temizlik İşleri", at: "Belediye'de", x: 99.5, y: 9.6, boss: "necdet", mate: "mahmut",
    from: hm(6, 30), to: hm(13, 30), days: SIX, tired: 34, clean: true, open: 30,
    rungs: [{ title: "Temizlik işçisi", pay: 1435, weeks: 0 }, { title: "Kadrolu işçi", pay: 2153, weeks: 40, need: ["irade", 5] }, { title: "Belediye memuru", pay: 2371, weeks: 90, need: ["zihin", 5], school: "kamu" }],
    card: "Temizlik işçisi alımı. Başvuru muhtarlıkta; torpil sorana süpürge verilir.",
  },
  {
    id: "eczane", way: "saglik", place: "daramcik/eczane", name: "Derman Eczanesi", at: "Derman Eczanesi'nde", x: 9.5, y: 11.5, boss: "selin", mate: "tolga",
    from: hm(9), to: hm(17, 30), days: SIX, tired: 24, smart: true, clean: true, open: 30,
    rungs: [{ title: "Eczane kalfası", pay: 2090, weeks: 0, need: ["zihin", 4], school: "saglik" }],
    card: "Eczane kalfası. Sağlık kursu belgesi olan; doktor yazısı okuyabilen iki kat değerli.",
  },
  {
    id: "depo", way: "depo", place: "karsi/depo", name: "Karşı yakada depo", at: "karşıdaki depoda", x: 25.5, y: 28.5, boss: { name: "Şef Rasim", look: L(3, 0, 4, 8, 1, 2, 33) }, mate: { name: "Bekir Usta", look: L(3, 1, 7, 2, 1, 2, 3) },
    from: hm(8, 15), to: hm(18), days: WEEK, ferry: true, tired: 40, open: 60,
    rungs: [{ title: "Depo elemanı", pay: 1810, weeks: 0, need: ["beden", 4] }, { title: "Vardiya sorumlusu", pay: 2280, weeks: 32, need: ["beden", 6] }],
    card: "Depo elemanı, karşı yaka. 08.15 vapuru; kaçıran ertesi gün de gelmesin.",
  },
  {
    id: "cagri", way: "cagri", place: "karsi/cagri", name: "Karşı yakada çağrı merkezi", at: "karşıdaki çağrı merkezinde", x: 25.5, y: 28.5, boss: { name: "Takım lideri Pelin", look: L(1, 3, 5, 12, 0, 0, 4) }, mate: { name: "Onur", look: L(2, 1, 5, 10, 0, 0, 4) },
    from: hm(9), to: hm(18), days: WEEK, ferry: true, tired: 26, open: 70,
    rungs: [{ title: "Müşteri temsilcisi", pay: 1654, weeks: 0, need: ["karizma", 3] }, { title: "Takım lideri", pay: 2215, weeks: 28, need: ["karizma", 5] }],
    card: "Müşteri temsilcisi. Küfür yemeye değil, küfre \"anlıyorum efendim\" demeye maaş.",
  },
];
/** A post whose quarter has not come over the line: nobody waits for anybody there. */
const YOK = (id: string): Post => ({ id, way: "hizmet", place: "", name: "Uzaktaki iş", at: "uzakta", x: -999, y: -999, boss: { name: "Patron", look: L(2, 0, 1, 1, 1, 1, 0) }, mate: { name: "Arkadaşın", look: L(2, 1, 1, 2, 1, 1, 0) }, from: hm(9), to: hm(18), days: 0, tired: 0, open: 0, uzakta: true, rungs: [{ title: "Çalışan", pay: MIN_WAGE, weeks: 0 }, { title: "Çalışan", pay: MIN_WAGE, weeks: 0 }, { title: "Çalışan", pay: MIN_WAGE, weeks: 0 }, { title: "Çalışan", pay: MIN_WAGE, weeks: 0 }], card: "" });
/** A post as its own street knows it. */
export const isOf = (id: string): Post | undefined => POSTS.find((q) => q.id === id) ?? ISLER[id];
const gorunen: Record<string, Post> = {};
/** A post as it stands to whoever is in this quarter: with its own door there, and by way of the stop from anywhere else in the city. */
export const postOf = (id: string): Post => postFrom(HERE.id, id);
export function postFrom(here: string, id: string): Post {
  const post = isOf(id) ?? YOK(id),
    own = post.semt ?? FIRST;
  if (own === here || post.uzakta) return post;
  return (gorunen[`${here}|${id}`] ??= yoldan(here, post, own));
}
/** Where one sets out from `here` for another quarter of the same city, how, and how long it takes; null if there is no such way. */
export function gecitten(here: string, own: string): { x: number; y: number; dk: number; tur: "durak" | "metro" | "iskele" } | null {
  const y = yolu(kayitOf(here)!.ilce, kayitOf(own)!.ilce),
    k = y.uzak ? undefined : (["durak", "metro", "iskele"] as const).flatMap((tur) => kapilarOf(here).filter((q) => q.tur === tur && gider(here, q, kayitOf(own)!)))[0];
  return k ? { x: k.x, y: k.y, dk: y.dk, tur: k.tur as "durak" } : null;
}
function yoldan(here: string, post: Post, own: string): Post {
  const y = yolu(kayitOf(here)!.ilce, kayitOf(own)!.ilce),
    // to work one takes what runs at every hour: the bus, or else the underground, or else the ferry
    k = y.uzak ? undefined : (["durak", "metro", "iskele"] as const).flatMap((tur) => kapilarOf(here).filter((q) => q.tur === tur && gider(here, q, kayitOf(own)!)))[0];
  if (!k) return { ...post, x: -999, y: -999, uzakta: true };
  const round = (t: number): number => (t + DAY) % DAY;
  return { ...post, x: k.x, y: k.y, from: round(post.from - y.dk), to: round(post.to + y.dk), ferry: true, yol: k.tur === "iskele" ? "vapurla" : k.tur === "metro" ? "metroyla" : "otobüsle" };
}
/** The posts of the quarter this one is in. */
export const havuz = (post: Post): Post[] => (post.semt ? Object.values(ISLER).filter((q) => q.semt === post.semt) : POSTS);
/** The posts one hears of in a quarter: its own first, then those of the quarters of the same city one has been to. */
export function duyulan(here: string, been: (id: string) => boolean): Post[] {
  const of = (id: string): Post[] => (id === FIRST ? POSTS : Object.values(ISLER).filter((q) => q.semt === id));
  return [here, ...SEMTLER.map((s) => s.id).filter((id) => id !== here && (id === FIRST || been(id)) && !yolu(kayitOf(here)!.ilce, kayitOf(id)!.ilce).uzak)].flatMap(of);
}
export const WAYS: Record<Post["way"], string> = { hizmet: "Hizmet", zanaat: "Zanaat", buro: "Büro", market: "Market", guvenlik: "Güvenlik", kamu: "Kamu", saglik: "Sağlık", depo: "Depo", cagri: "Çağrı" };
