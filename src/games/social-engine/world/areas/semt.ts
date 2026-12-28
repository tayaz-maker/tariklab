// What a quarter is made of besides its ground (world/plan.ts): who lives there, whose cats those are, where one comes in and goes out, and what
// is said that is said nowhere else. How to write one, step by step: docs/social-engine/SEMT_REHBERI.md. What a finished one has to have is
// checked by tests/semt-kurallari.ts.
import type { Taslak } from "../plan.ts";
import type { PersonDef } from "../kisi.ts";
import type { Post } from "../work/jobs.ts";
import type { Moment } from "../work/moments.ts";
import type { Hikaye } from "./hikaye.ts";
import type { Kulup } from "./kulup.ts";
import type { Kose } from "./kose.ts";
import type { Mekan } from "./mekan.ts";
import type { OzelMulk } from "./mulk.ts";

/** Where one comes in and goes out: a pier, a bus stop, a station under the ground, a coach station, or the
 *  end of a street from where one goes on foot to the next quarter of the same district (yaya). `x`, `y`: where one stands. */
export type Kapi = { tur: "iskele" | "durak" | "metro" | "metrobus" | "tramvay" | "otogar" | "havalimani" | "yaya"; ad: string; x: number; y: number };
/** A post that can be had there, and what comes up in it; written as those of Daramcık are (world/work/jobs.ts, moments.ts). */
export type Is = Omit<Post, "semt" | "place"> & { anlar: Moment[] };
/** A day in the year that is the quarter's own: from when to when, what it is like on the way in, and what it leaves. */
export type Gun = { ad: string; ay: number; gun: number; from: number; to: number; /** Where one has to stand, and how near. */ x: number; y: number; r: number; etiket: string; anlat: string; soz: string; moral: number };
export type Semt = {
  /** Two or three letters that begin the name of everything in it (`cnk.`), so that no two quarters call a house or a person the same. */
  on: string;
  plan: Taslak;
  kisiler: PersonDef[];
  /** Which of them are women: for their portraits and their voices. */
  kadinlar: string[];
  /** Who of them is unattached and may be courted as those of Daramcık are (sim/family/life.ts): grown up, all of them. */
  bekar?: string[];
  kediler: [id: string, name: string, coat: number][];
  kapilar: Kapi[];
  /** What makes it itself: the square or the building one knows it by, what it sounds like, the colour of its air, a day of its own in the year
   *  and a living that is made nowhere else. Told to whoever comes for the first time. */
  imza: { yer: string; ses: string; hava: string; gun: string; gecim: string };
  /** What each of them tells about themselves, in three parts, and what they say of their own days (as BIO and OWN in world/lines.ts). */
  bio: Record<string, [string, string, string]>;
  own: Record<string, string[]>;
  /** What can be earned there, what is told there over some days, and the day of the year that is its own. */
  isler?: Is[];
  hikayeler?: Hikaye[];
  gunu?: Gun;
  /** Words of Daramcık's that are true here as well (sim/people/yerel.ts: YER): neighbours who live here say them too. */
  bilir?: string[];
  /** A closed house with a broadcast of its own (sim/play/kayip.ts). Kadıköy's alone. */
  kulup?: Kulup;
  /** The corner somebody stands at of an evening, and who they are (sim/crime/yerkose.ts). */
  kose?: Kose;
  /** A line at the desk and another on release. The station itself is the "karakol" service in the plan. */
  karakol?: { masa: string; cikis: string };
  /** Who the rooms to let belong to; left out: the eldest of them. */
  evSahibi?: string;
  /** Where one prays here, by faith (sunni, alevi, hristiyan, yahudi). Goes with a service called `ibadet` at the door. */
  ibadet?: Partial<Record<string, string>>;
  /** What one can do there over and above its shops, by day and by night: at least five, each of a kind that belongs there (areas/mekan.ts). */
  mekanlar?: Mekan[];
  /** The one property that belongs to this quarter and no other. */
  mulk?: OzelMulk;
  /** What is overheard in the bus, the minibus, the train and on the boat that go there: somebody says the first, somebody answers with the second. */
  yolda?: [string, string][];
  /** What is said of the place when there is nothing new. */
  soylenti?: string[];
  /** What two of them say to each other on the pavement: a handful of short lines on each matter, drawn as they come. */
  sohbet?: string[][];
};
