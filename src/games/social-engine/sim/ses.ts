// What is said all day long, drawn so that the same words do not come back at once: greetings, goodbyes, a word over the counter, how a joke
// has gone down. The first few of each stand in world/lines.ts; the many others arrive with the later parcel (world/ses.ts). What the
// player has heard last is kept, and for as long as there is something else to say it is not said again, whoever says it.
import { allHere } from "../core/late.ts";
import { hash, hashStr } from "../core/rng.ts";
import type { Npc, World } from "../core/types.ts";
import { EK, SELAM } from "../world/ses.ts";

/** How many of the last lines are remembered. */
const KEEP = 40;
/** "<": only somebody young says it; ">": only somebody old. */
const fits = (t: string, n?: Npc): boolean => (t[0] === "<" ? !!n && n.age <= 32 : t[0] === ">" ? !!n && n.age >= 58 : true);
const bare = (t: string): string => (t[0] === "<" || t[0] === ">" ? t.slice(1) : t);
/** One of `base` and of whatever else belongs to these keys. `r`: a number from 0 to 1, out of whichever luck the caller draws from. */
export function soz(w: World, r: number, base: readonly string[], keys: string | string[], n?: Npc): string {
  const more = allHere() ? [keys].flat().flatMap((k) => EK[k] ?? []) : [],
    all = [...base, ...more.filter((t) => fits(t, n)).map(bare)],
    heard = (w.player.duyulan ??= []),
    when = all.map((t) => heard.lastIndexOf(hashStr(t))),
    // what has not been heard for long; when everything has been, the older half of it
    limit = when.includes(-1) ? -1 : [...when].sort((a, b) => a - b)[Math.floor((when.length - 1) / 2)],
    left = all.filter((_, i) => when[i] <= limit),
    t = left[Math.min(left.length - 1, Math.floor(r * left.length))] ?? "";
  heard.push(hashStr(t));
  if (heard.length > KEEP) heard.splice(0, heard.length - KEEP);
  return t;
}
/** For what draws from no luck at all: the minute and the neighbour decide. */
export const sozAt = (w: World, m: number, n: Npc, base: readonly string[], keys: string | string[]): string => soz(w, hash(w.seed ^ hashStr(n.id), m, 6151), base, keys, n);

const said = new Map<string, string[]>();
/** Over somebody's head as one walks by: the same one says the same thing for a day. Asked for at every picture, so it is worked out once. */
export function selam(n: Npc, day: number, part: "sabah" | "gun" | "aksam", name: string): string {
  if (!allHere()) return `${{ sabah: "Günaydın", gun: "Merhaba", aksam: "İyi akşamlar" }[part]} ${name}!`;
  const key = `${part}${n.age <= 32 ? "<" : n.age >= 58 ? ">" : ""}`;
  let l = said.get(key);
  if (!l) said.set(key, (l = SELAM[part].filter((t) => fits(t, n)).map(bare)));
  return l[Math.floor(hash(hashStr(n.id), day, 6163) * l.length)].replace("{p}", name);
}
