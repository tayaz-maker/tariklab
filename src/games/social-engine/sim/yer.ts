// Where somebody is. A life says which quarter (w.place, left out for Daramcık); the map everybody reads follows it (world/map.ts: lay). This much
// is needed before the first screen; going from one to another is in sim/gecis.ts.
import type { Npc, World } from "../core/types.ts";
import { clockText, minuteOf } from "../core/time.ts";
import { FIRST, HERE, evKur, evYeri, isKnown, lay, venueAt } from "../world/district.ts";
import { semtinden } from "../world/areas/index.ts";

/** What a clock says where one is: nothing, behind the seventh machine. */
export const saati = (w: World): string => (venueAt(w.player.x, w.player.y)?.gizli ? "··:··" : clockText(minuteOf(w)));
/** Whether there is a broadcast from the closed house at this minute of the day (over midnight). */
export const kulupAcik = (k: { from: number; to: number }, tod: number): boolean => tod >= k.from || tod < k.to;
export const burasi = (w: World): string => w.place ?? FIRST;
/** The quarter one's home is in. */
export const evSemti = (w: World): string => w.player.home.semt ?? FIRST;
/** In another quarter than one's own bed is. */
export const evdenUzak = (w: World): boolean => burasi(w) !== evSemti(w);
/** The best name one has anywhere (sim/street/yeradi.ts): what is told of one in the end is told by those who knew one. */
export function enIyiAd(w: World): { itibar: number; tanin: number } {
  const s = w.player.stats,
    l = Object.values(w.areas ?? {}).flatMap((q) => (q.ad ? [q.ad] : []));
  return { itibar: Math.max(s.itibar, ...l.map((q) => q[0])), tanin: Math.max(s.taninirlik, ...l.map((q) => q[1])) };
}
/** Not in Daramcık, where the street rules are that no other quarter has (its shops to let, its crews, its council). */
export const disarida = (w: World): boolean => w.place !== undefined;
/** Why something that is done in Daramcık cannot be done just now; "" while one is there. */
export const uzaktasin = (w: World): string => (disarida(w) ? "Daramcık'ta değilsin" : "");
export const semtiOf = (n: Npc): string => n.area ?? FIRST;
/** The quarters a life has something in besides the one it is in: `is` those of its posts, without which its days cannot be reckoned, `gidilen` the
 *  others somebody has been to. */
export function bagliSemtler(w: World): { is: string[]; gidilen: string[] } {
  const c = w.player.career,
    not = (l: string[]): string[] => [...new Set(l)].filter((id) => id !== FIRST && !isKnown(id)),
    is = not([c.job?.post, c.seek?.post, w.player.service.job?.post, ...c.past.map((q) => q.post)].flatMap((id) => (id ? [semtinden(id)] : [])));
  return { is, gidilen: not(Object.keys(w.player.done).flatMap((k) => (k.startsWith("semt:") ? [k.slice(5)] : []))).filter((id) => !is.includes(id)) };
}
/** What has to be fetched before this life can go on: where one is, and where one lives. */
export const beklenen = (w: World): string[] => [...new Set([burasi(w), evSemti(w)])].filter((id) => !isKnown(id));
/** See to it that the map is the one this life is lived on, and the home the one it has; false while either is still on its way here. */
export function yerles(w: World): boolean {
  const id = burasi(w),
    ev = evSemti(w);
  if (HERE.id === id && evYeri() === ev) return true;
  if (!isKnown(id) || !isKnown(ev)) return false;
  if (HERE.id !== id) lay(id);
  evKur(ev);
  return true;
}
