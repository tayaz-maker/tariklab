// The story of somebody in another quarter, as data: scenes, ways out of them, and what each way leaves behind. The rules that tell it are those of
// Daramcık's own stories (sim/people/story.ts); nothing here is code, so that whoever writes a quarter writes its stories in the same file.
import type { Attr } from "../../core/types.ts";

/** What a way leaves behind: `bag` with whoever tells it, `moral` … as in the player's own numbers, `para` in the lira of 2017 (minus: paid),
 *  `ogret` an attribute that learns from it, `iz` what the story remembers of it. */
export type Etki = { bag?: number; moral?: number; itibar?: number; maneviyat?: number; enerji?: number; para?: number; ogret?: [Attr, number]; iz?: string };
export type Yol = {
  id: string;
  soz: string;
  /** What it is rolled against: the attribute, and how hard it is. */
  zar?: [Attr, number];
  /** Only there if the story remembers this; with a "!" before it, only if it does not. */
  varsa?: string;
  olur: string;
  etki?: Etki;
  /** If the dice say no. */
  olmaz?: string;
  olmazEtki?: Etki;
  /** The next scene and how many days until then; without one the story ends as `son` says (`sonOlmaz`: if the dice said no). */
  sonra?: string;
  gun?: number;
  son?: string;
  sonOlmaz?: string;
};
export type Sahne = {
  id: string;
  /** The line it is opened with. */
  ac: string;
  /** The hours at which it is told, in minutes of the day, and how well one has to know whoever tells it. */
  saat?: [number, number];
  bag?: number;
  /** What the journal says while it cannot be told yet. */
  bekle?: string;
  anlat: string;
  /** Said after it if the story remembers this. */
  ek?: Record<string, string>;
  yollar: Yol[];
};
export type Hikaye = { kim: string; ad: string; /** Where whoever tells it is to be found. */ nerede: string; sahneler: Sahne[]; sonlar: Record<string, string> };
