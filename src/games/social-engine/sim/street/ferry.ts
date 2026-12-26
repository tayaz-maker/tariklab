import type { World } from "../../core/types.ts";
import { DAY, clockText, dayOf, todOf } from "../../core/time.ts";
import { rint } from "../../core/rng.ts";
import { GANGWAY } from "../../world/district.ts";
import { moving, say, till } from "../people/npc.ts";

// The ferry is the neighbourhood's pulse. Its position is a pure function of the clock;
// only who is on board lives in the world state.
export const FERRIES = [450, 495, 540, 630, 720, 810, 900, 975, 1050, 1125, 1200, 1275];
export const DOCK = 6;
const APPROACH = 5;

/** phase: 0 away, 1 arriving, 2 docked, 3 leaving; k runs 0→1 inside the phase. */
export function ferryAt(tod: number): { phase: number; k: number } {
  for (const a of FERRIES) {
    if (tod >= a - APPROACH && tod < a) return { phase: 1, k: (tod - (a - APPROACH)) / APPROACH };
    if (tod >= a && tod < a + DOCK) return { phase: 2, k: (tod - a) / DOCK };
    if (tod >= a + DOCK && tod < a + DOCK + APPROACH) return { phase: 3, k: (tod - a - DOCK) / APPROACH };
  }
  return { phase: 0, k: 0 };
}

/** The next ferry someone leaving now can still board, as a minute of day; -1 after the last one. */
export const nextFerry = (tod: number): number => FERRIES.find((a) => tod <= a + DOCK - 2) ?? -1;
const returnFerry = (end: number): number => FERRIES.find((a) => a >= end) ?? FERRIES[FERRIES.length - 1];

const names = (list: string[]): string =>
  list.length <= 1 ? list.join("") : `${list.slice(0, -1).join(", ")} ve ${list[list.length - 1]}`;

export function ferryMinute(w: World, m: number): void {
  const tod = todOf(m);
  const docked = FERRIES.find((a) => a === tod);
  if (docked !== undefined) {
    const back = w.npcs.filter((n) => n.hidden === "away" && n.act.until <= m);
    back.forEach((n, i) => {
      n.hidden = null;
      n.x = GANGWAY[0] - (i % 3) * 0.7;
      n.y = GANGWAY[1] - Math.floor(i / 3) * 0.8;
      n.hunger = 22 + rint(w, 0, 14);
      n.act = till("idle", m + 1 + i);
    });
    // one that brings nobody is news only to whoever stands by the water
    if (back.length) say(w, m, `${clockText(m)} vapuru yanaştı; ${names(back.map((n) => n.title))} karşıdan döndü.`);
    else if (Math.hypot(w.player.x - GANGWAY[0], w.player.y - GANGWAY[1]) < 15) say(w, m, `${clockText(m)} vapuru iskeleye yanaştı.`);
  }
  const leaving = FERRIES.find((a) => a + DOCK - 1 === tod);
  if (leaving !== undefined) {
    const gone = w.npcs.filter((n) => n.act.type === "waitFerry" && !moving(n) && n.hidden === null && w.convo?.npc !== n.id);
    for (const n of gone) {
      if (n.act.spot) delete w.spots[n.act.spot];
      n.hidden = "away";
      n.commuted = dayOf(m);
      n.act = till("away", dayOf(m) * DAY + returnFerry(n.job!.end));
    }
    if (gone.length) say(w, m, `${clockText(m - DOCK + 1)} vapuru kalkıyor; ${names(gone.map((n) => n.title))} karşıya geçiyor.`);
  }
}
