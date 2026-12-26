// What a quarter is made of besides its ground (world/plan.ts): who lives there, whose cats those are, where one comes in and goes out, and what
// is said that is said nowhere else. How to write one, step by step: docs/social-engine/SEMT_REHBERI.md. What a finished one has to have is
// checked by tests/semt-kurallari.ts.
import type { Taslak } from "../plan.ts";
import type { PersonDef } from "../kisi.ts";

/** Where one comes in and goes out: a pier, a bus stop, a station under the ground, a coach station. `x`, `y`: where one stands. */
export type Kapi = { tur: "iskele" | "durak" | "metro" | "otogar"; ad: string; x: number; y: number };
export type Semt = {
  /** Two or three letters that begin the name of everything in it (`cnk.`), so that no two quarters call a house or a person the same. */
  on: string;
  plan: Taslak;
  kisiler: PersonDef[];
  /** Which of them are women: for their portraits and their voices. */
  kadinlar: string[];
  kediler: [id: string, name: string, coat: number][];
  kapilar: Kapi[];
  /** What makes it itself: the square or the building one knows it by, what it sounds like, the colour of its air, a day of its own in the year
   *  and a living that is made nowhere else. Told to whoever comes for the first time. */
  imza: { yer: string; ses: string; hava: string; gun: string; gecim: string };
  /** What each of them tells about themselves, in three parts, and what they say of their own days (as BIO and OWN in world/lines.ts). */
  bio: Record<string, [string, string, string]>;
  own: Record<string, string[]>;
};
