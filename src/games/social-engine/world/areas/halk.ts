// The people of a quarter written down before its map is: one line each, with the house they live in and the place they work at by name. When the map has
// come, `halk` finds the doors on it and gives the quarter what it asks for (areas/semt.ts); whatever house is still missing it says, all of them at once.
import type { Taslak } from "../plan.ts";
import { ALL, P, WEEK, hiddenJob, vendor } from "../kisi.ts";
import type { Kapi, Semt } from "./semt.ts";
import { ITEMS } from "../people.ts";
import { YEMEK_PL } from "./varsova/yemek.ts";

/** What for, and where: the name of a building without its prefix; "@cicek": at a stand or a counter of their own, the spot `w.cicek`; "-": elsewhere in the city, by the stop;
 *  "~": music in the street, the spot `w.busk`. Then from when to when, in hours of the clock (6.5 is half past six), and on which days. */
export type Is = [unvan: string, yer: string, bas: number, son: number, gunler?: number, /** What a stand or a counter sells (as elsewhere: world/areas/semt.ts). */ satar?: string[]];
export type Satir = {
  /** Without the prefix. */
  id: string; ad: string; hitap: string; yas: number; cins: "k" | "e"; ev: string;
  /** Skin, hair, its cut, top, bottom, build, and what goes with it (world/kisi.ts). */
  gorunus: number[]; kalk: number; yat: number; sosyal: number; sever: string; is?: Is;
  /** Unattached, and may be courted. */
  bekar?: true;
  own: [string, string, string]; bio: [string, string, string];
};
export type Halk = {
  on: string;
  /** The houses these lines speak of: what is written over the door, and what it is. */
  binalar: Record<string, [ad: string, ne: string]>;
  satirlar: Satir[];
};
const dk = (saat: number): number => Math.round(saat * 60) % 1440;
/** The spots the stands need. */
export const yerleri = (h: Halk): string[] => [...new Set(h.satirlar.flatMap((q) => (q.is?.[1].startsWith("@") ? [`w.${q.is[1].slice(1)}`] : q.is?.[1] === "~" ? ["w.busk"] : [])))];

export function halk(h: Halk, plan: Pick<Taslak, "buildings">, kapilar: Pick<Kapi, "tur" | "x" | "y">[]): Pick<Semt, "kisiler" | "kadinlar" | "bekar" | "own" | "bio"> {
  Object.assign(ITEMS, YEMEK_PL);
  const bina = (ad: string) => plan.buildings.find((b) => b.id === h.on + ad),
    yok = [...new Set(h.satirlar.flatMap((q) => [q.ev, ...(q.is && !/^[@~-]/.test(q.is[1]) ? [q.is[1]] : [])]))].filter((ad) => !bina(ad)?.res && !bina(ad)?.door),
    durak = kapilar.find((k) => k.tur === "durak") ?? kapilar[0];
  if (yok.length) throw new Error(`${h.on} haritada kapısı olmayan bina: ${yok.map((ad) => `${h.on}${ad} (${h.binalar[ad]?.[0] ?? "listede de yok"})`).join(", ")}`);
  const kapi = (ad: string): [number, number] => {
      const b = bina(ad)!, at = b.door?.out ?? b.res!;
      return [Math.floor(at[0]), Math.floor(at[1])];
    },
    is = (q: Satir) => {
      if (!q.is) return null;
      const [unvan, yer, a, b, gunler = WEEK, satar] = q.is, bas = dk(a), son = dk(b);
      if (yer === "~") return { kind: "busk" as const, label: unvan, start: bas, end: son, days: gunler, spot: "w.busk" };
      if (yer.startsWith("@")) return vendor(unvan, `w.${yer.slice(1)}`, bas, son, gunler, satar);
      return yer === "-" ? hiddenJob(unvan, [Math.floor(durak.x), Math.floor(durak.y)], `${h.on}disarida`, bas, son, gunler) : hiddenJob(unvan, kapi(yer), h.on + yer, bas, son, gunler);
    },
    al = <T>(f: (q: Satir) => T): Record<string, T> => Object.fromEntries(h.satirlar.map((q) => [h.on + q.id, f(q)]));
  return {
    kisiler: h.satirlar.map((q) => P(h.on + q.id, q.ad, q.hitap, q.yas, h.on + q.ev, q.gorunus, dk(q.kalk), dk(q.yat), q.sosyal, q.sever, is(q))),
    kadinlar: h.satirlar.filter((q) => q.cins === "k").map((q) => h.on + q.id),
    bekar: h.satirlar.filter((q) => q.bekar).map((q) => h.on + q.id),
    own: al((q) => q.own), bio: al((q) => q.bio),
  };
}
export const HER = ALL;
