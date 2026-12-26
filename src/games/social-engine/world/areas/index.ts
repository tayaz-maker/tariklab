// The list of quarters: which there are, in which district, and which file each is in. A quarter is one line here and one file beside the others of
// its district (world/areas/<city>/<district>/<quarter>.ts); the build makes a parcel of its own of each, and it is fetched when somebody goes there.
import { FIRST, addServices, isKnown, know } from "../district.ts";
import { WOMEN } from "../people.ts";
import { mapOf } from "../plan.ts";
import { ilceOf } from "../turkiye.ts";
import type { Kapi, Semt } from "./semt.ts";

export type Kayit = { id: string; ad: string; ilce: string; /** Not there for Daramcık, which is never fetched. */ getir?: () => Promise<{ semt: Semt }> };
export const SEMTLER: Kayit[] = [
  { id: FIRST, ad: "Daramcık", ilce: "kadikoy" },
  // { id: "…", ad: "…", ilce: "cankaya", getir: () => import("./ankara/cankaya/….ts") },
];
export const semtAdi = (id: string): string => SEMTLER.find((s) => s.id === id)?.ad ?? id;
export const kayitOf = (id: string): Kayit | undefined => SEMTLER.find((s) => s.id === id);

/** What has been fetched so far, whole. Daramcık is not among them: its people, cats and words stand where they always have. */
const gelen: Record<string, Semt> = {};
export const semtOf = (id: string): Semt | undefined => gelen[id];
/** What somebody who lives elsewhere tells about themselves, and says of their own days. */
export const BIOLAR: Record<string, [string, string, string]> = {};
export const OWNLAR: Record<string, string[]> = {};

const ILK: Kapi[] = [{ tur: "iskele", ad: "Daramcık İskelesi", x: 25.5, y: 28.5 }, { tur: "durak", ad: "Kanal durağı", x: 42.5, y: 9.5 }, { tur: "otogar", ad: "Rüzgâr Turizm servisi", x: 118.6, y: 12.5 }];
export const kapilarOf = (id: string): Kapi[] => (id === FIRST ? ILK : (gelen[id]?.kapilar ?? []));

/** Whether a way out leads anywhere: a coach goes to another city, a boat to where there is water, the rest within the city. */
export const gider = (from: string, k: Kapi, to: Kayit): boolean =>
  to.id !== from && (ilceOf(to.ilce)?.il !== ilceOf(kayitOf(from)?.ilce ?? "")?.il) === (k.tur === "otogar") &&
  (k.tur !== "iskele" || (kapilarOf(to.id).length ? kapilarOf(to.id).some((q) => q.tur === "iskele") : !!ilceOf(to.ilce)?.kiyi));
/** The same for the way out that stands at a place. */
export const seferVar = (from: string, x: number, y: number): boolean => {
  const k = kapilarOf(from).find((q) => q.x === x && q.y === y);
  return !!k && SEMTLER.some((s) => gider(from, k, s));
};
const label = { iskele: "İskeleye in", durak: "Durakta bekle", metro: "Metroya in", otogar: "Otogara gir" };
const gates = (l: Kapi[]) => l.map((k) => ({ id: "kapi", label: `${label[k.tur]} · ${k.ad}`, x: k.x, y: k.y }));
let open = false;
/** Daramcık has had a pier and a stop all along; they lead somewhere as soon as there is somewhere else. */
function openUp(): void {
  if (!open) addServices(FIRST, gates(ILK));
  open = true;
}
if (SEMTLER.length > 1) openUp();
/** Take a quarter in: from here on one can go there. */
export function ekle(id: string, s: Semt): void {
  openUp();
  gelen[id] = s;
  Object.assign(BIOLAR, s.bio);
  Object.assign(OWNLAR, s.own);
  for (const k of s.kadinlar) (WOMEN as Set<string>).add(k);
  know(id, mapOf(s.plan));
  addServices(id, gates(s.kapilar));
}
const yolda: Record<string, Promise<void>> = {};
/** Fetch it, once; whoever asks again while it is on its way waits for the same one, and a road that was closed is tried again. */
export function semtiGetir(id: string): Promise<void> {
  if (isKnown(id)) return Promise.resolve();
  const from = kayitOf(id)?.getir;
  if (!from) return Promise.reject(new Error("Böyle bir semt yok."));
  return (yolda[id] ??= from().then(
    (m) => ekle(id, m.semt),
    (err: unknown) => {
      delete yolda[id];
      throw err;
    },
  ));
}
