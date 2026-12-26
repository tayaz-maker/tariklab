// The corner of a quarter away from Daramcık: who stands there of an evening, and how they talk (sim/crime/yerkose.ts). A quarter may be without one.
import type { Look } from "../../core/types.ts";

export type Kose = {
  /** What the corner is called ("Kadife köşesi"), and who holds it: the crew, its chief, whose they are. */
  yer: string; tayfa: string; reis: string; renk: string;
  at: [x: number, y: number];
  /** The chief first, then the one who stands beside him. */
  look: [Look, Look];
  /** How good the chief is in a fight, out of ten. */
  kuvvet: number;
  soz: {
    /** Before the first word; when one is greeted; when one is somebody there. */
    tanimaz: string; selam: string[]; dost: string[];
    cay: string; nobet: string; yendi: string; yenildi: string;
    /** When it is the player's, and when they have come for it. */
    senin: string; geldi: string; aldi: string;
  };
};
