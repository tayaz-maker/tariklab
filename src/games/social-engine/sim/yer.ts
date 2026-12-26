// Where somebody is. A life says which quarter (w.place, left out for Daramcık); the map everybody reads follows it (world/map.ts: lay). This much
// is needed before the first screen; going from one to another is in sim/gecis.ts.
import type { Npc, World } from "../core/types.ts";
import { FIRST, HERE, isKnown, lay } from "../world/district.ts";
import { semtinden } from "../world/areas/index.ts";

export const burasi = (w: World): string => w.place ?? FIRST;
/** Not in the quarter where one's home, one's posts and nearly everybody one knows are. */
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
/** See to it that the map is the one this life is lived on; false while that quarter is still on its way here. */
export function yerles(w: World): boolean {
  const id = burasi(w);
  if (HERE.id === id) return true;
  if (!isKnown(id)) return false;
  lay(id);
  return true;
}
