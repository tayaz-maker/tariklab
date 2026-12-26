// A closed house: a door that is not what it looks like, a broadcast that goes out from behind it at night, a shelf of what has been lost. Only one
// quarter has one (world/areas/istanbul/kadikoy/kulup.ts); its rules are in sim/play/kayip.ts. The marks after an answer: d listeners, m peace of
// mind, e energy, i standing, r how one stands with the two at the microphones, y how near the third line has come.
import type { Attr, Look } from "../../core/types.ts";

export type Yol = [label: string, check: [Attr, number] | null, said: string, fx: string, saidNot?: string, fxNot?: string];
export type Sahne = { text: string; ways: Yol[] };
/** Somebody who rings during the broadcast; `sonra`: what is heard of them some days later, when it went well and when it did not. */
export type Arayan = Sahne & { id: string; kim: string; look: Look; sonra?: [string, string] };
/** Something on the shelf: what the tag says, whose it is, and what comes of bringing it back. */
export type Esya = { id: string; ad: string; not: string; kimin: string; oldu: string };
export type Kulup = {
  ad: string;
  /** The house it is in, who sits at the microphones, who else comes, and from when to when there is a broadcast (over midnight). */
  ev: string; sunan: [string, string]; gelen: string[]; from: number; to: number;
  /** The counter before the door by day and by night, the washing one can have done there, and the box beside it. */
  on: { ad: string; gunduz: string; gece: string; yika: string; yikandi: string; kutu: string[]; yedi: [string, string] };
  /** What is heard through the door, and on the third night how it opens. */
  yayin: string[]; ipucu: [string, string, string]; duyuldu: string;
  kapi: Sahne; no: number;
  /** What each answer at the door comes back as, some nights later. */
  donus: string[];
  kural: string[];
  arayan: Arayan[];
  /** The third line, night by night, and the night it does not ring. */
  sessiz: Sahne[]; son: Sahne; sonlar: Record<string, string>;
  raf: Esya[]; degil: string[]; bitti: string;
  plak: [ad: string, soz: string][];
  rutbe: string[];
};
