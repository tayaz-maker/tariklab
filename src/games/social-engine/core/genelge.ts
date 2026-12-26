// Two years in which it was written on the doors when one might be where. The table stands here, by itself, because people on their way about the street look
// at it (sim/people/npc.ts) before anything that comes later has arrived; what is said and done about it is sim/time/donem.ts. The days and hours are those of the
// ministry's letters: cafés and cinemas shut from 17 March 2020, the first weekend indoors 11 April, open again until ten from 1 June, delivery only from 20
// November, evenings and weekends indoors from December, a freer March, everybody at home from the evening of 29 April 2021 to 17 May, the end of it at five
// in the morning of 1 July 2021.
import { DAY, dayOf, dowOf, todOf } from "./time.ts";

/** The number of a day, from its date. */
export const gunNo = (iso: string): number => Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.UTC(2017, 3, 18)) / 86400000);
/** From which day to which; whether whatever is for pleasure is shut (1) or shuts early (2); between which hours one stays in on any day; which days are
 *  spent at home altogether (1 a Sunday, 2 a Saturday as well, 3 every one). */
export interface Genelge {
  id: number;
  den: number;
  e: number;
  kapali: 1 | 2;
  gece?: [number, number];
  ev: 0 | 1 | 2 | 3;
}
const G = (den: string, e: string, kapali: 1 | 2, ev: 0 | 1 | 2 | 3, gece?: [number, number]): Omit<Genelge, "id"> => ({ den: gunNo(den), e: gunNo(e), kapali, ev, ...(gece ? { gece } : {}) });
const TABLO: Genelge[] = [
  G("2020-03-17", "2020-04-10", 1, 0),
  G("2020-04-11", "2020-05-31", 1, 2),
  G("2020-06-01", "2020-11-19", 2, 0),
  G("2020-11-20", "2020-11-30", 1, 0),
  G("2020-12-01", "2021-03-01", 1, 2, [1260, 300]),
  G("2021-03-02", "2021-04-13", 2, 1, [1260, 300]),
  G("2021-04-14", "2021-04-29", 1, 2, [1140, 300]),
  G("2021-04-30", "2021-05-16", 1, 3),
  G("2021-05-17", "2021-05-31", 1, 2, [1260, 300]),
  G("2021-06-01", "2021-06-30", 2, 1, [1320, 300]),
].map((g, id) => ({ ...g, id }));
const BAS = TABLO[0].den,
  SON = TABLO[TABLO.length - 1].e;
/** Which letter hangs on the doors on this day, if any does. */
export function genelge(m: number): Genelge | null {
  const d = dayOf(m);
  return d < BAS || d > SON ? null : TABLO.find((g) => d >= g.den && d <= g.e)!;
}
/** Whether whatever is for pleasure is shut at this minute. */
export function kapaliMi(m: number): boolean {
  const g = genelge(m);
  return !!g && (g.kapali === 1 || todOf(m) >= (g.gece?.[0] ?? 1320) || todOf(m) < 360);
}
/** Whether nobody may be out of doors just now without a reason. */
export function evdeKal(m: number): boolean {
  const g = genelge(m);
  if (!g) return false;
  const d = dowOf(m),
    t = todOf(m);
  return g.ev === 3 || (g.ev >= 1 && d === 6) || (g.ev === 2 && d === 5) || (!!g.gece && (t >= g.gece[0] || t < g.gece[1]));
}
/** On a day at home, the hours in which one may still walk to the nearest counter: bread belongs to everybody. */
export const ekmekSaati = (m: number): boolean => todOf(m) >= 600 && todOf(m) < 1020;
let sonraki: { from: number; to: number } = { from: 0, to: -1 };
/** The hours at home one is in, or the next to begin within three quarters of an hour: from when (from now, if one is in them) until when. */
export function yasak(m: number): { from: number; to: number } | null {
  if (!genelge(m) && !genelge(m + 45)) return null;
  if (m < sonraki.from || m >= sonraki.to) {
    let from = m;
    while (from < m + 45 && !evdeKal(from)) from++;
    if (!evdeKal(from)) return null;
    let to = from;
    while (evdeKal(to)) to = (Math.floor(to / 60) + 1) * 60; // every letter changes on the hour
    sonraki = { from, to };
  }
  return { from: Math.max(m, sonraki.from), to: sonraki.to };
}
/** The evening on which it hailed: the day, from when until when it falls, and until when it lies. */
export const DOLU = { gun: gunNo("2017-07-27"), den: 1060, e: 1082, yerde: 1130 };
const MASKE: [number, number] = [gunNo("2020-04-04"), gunNo("2022-05-30")];
/** Whether half of every face is covered. */
export const maskeli = (m: number): boolean => m >= MASKE[0] * DAY && m < MASKE[1] * DAY;

/** What a month's wage is worth of itself while doors are shut: the fund pays part of it (sim/work/career.ts). `yuz`: a post at which one is needed face to face. */
export function maasPayi(m: number, yuz: boolean): number {
  const g = genelge(m);
  return !g || !yuz ? 1 : g.kapali === 1 ? 0.62 : 0.85;
}
/** How many of the usual come through one's own door (sim/work/shop.ts). `masa`: they would have sat down. */
export function musteriPayi(m: number, masa: boolean): number {
  const g = genelge(m);
  if (!g) return 1;
  if (evdeKal(m)) return masa ? 0.15 : 0.3;
  return g.kapali === 1 ? (masa ? 0.3 : 0.75) : masa ? 0.6 : 0.9;
}
