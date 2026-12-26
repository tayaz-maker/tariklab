// A name in more than one place. What a quarter thinks of one, how many know the face, and how hard its police are looking is that quarter's own: put by
// when one leaves, taken up again when one is back. A file at the courthouse, debts and the bank's opinion are the same everywhere.
import type { World } from "../../core/types.ts";
import { DAY } from "../../core/time.ts";
import { FIRST } from "../../world/district.ts";
import { kayitOf } from "../../world/areas/index.ts";
import { yolu } from "../../world/turkiye.ts";

/** Reputation, how many know one, how wanted one is. */
export type Ad = [itibar: number, tanin: number, heat: number];
const clamp = (v: number): number => Math.max(0, Math.min(100, v));
/** What goes ahead of one to the next quarter: more within a city than from one city to another. */
const GIDER = { yakin: { itibar: 0.4, tanin: 0.35, heat: 0.55 }, uzak: { itibar: 0.25, tanin: 0.12, heat: 0.2 } } as const;
/** How fast they stop looking for somebody who is not there, by the day. */
const SOGUR = 1.6;
export const adAl = (w: World): Ad => [w.player.stats.itibar, w.player.stats.taninirlik, w.player.law.heat];
/** The name one has where one is now: the one that was left there, or what has been heard of one. `was`: the name in the place one comes from. */
export function adVer(w: World, from: string, to: string, was: Ad, kept: { m: number; ad?: Ad } | undefined, m: number): void {
  // a life from before names were kept apart has the same one at home as it had
  if (kept && !kept.ad && to === FIRST) return;
  const k = GIDER[yolu(kayitOf(from)!.ilce, kayitOf(to)!.ilce).uzak ? "uzak" : "yakin"],
    s = w.player.stats,
    days = kept ? (m - kept.m) / DAY : 0,
    old = kept?.ad;
  s.itibar = clamp(old ? old[0] : 3 + was[0] * k.itibar);
  s.taninirlik = clamp(old ? Math.max(old[1] * 0.6, old[1] - days * 0.03) : was[1] * k.tanin);
  w.player.law.heat = clamp(Math.max(old ? old[2] - days * SOGUR : 0, was[2] * k.heat));
}
