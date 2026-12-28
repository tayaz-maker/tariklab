// What is said all day long, drawn so that the same words do not come back at once: greetings, goodbyes, a word over the counter, how a joke
// has gone down. The first few of each stand in world/lines.ts; the many others arrive with the later parcel (world/people/ses.ts). What the
// player has heard last is kept, and for as long as there is something else to say it is not said again, whoever says it.
import { allHere } from "../../core/late.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { dayOf, dowOf, hm, todOf } from "../../core/time.ts";
import type { Npc, World } from "../../core/types.ts";
import { EK, HABER, SELAM } from "../../world/people/ses.ts";
import { semtte } from "../../world/areas/index.ts";
import { burasi } from "../yer.ts";
import { yerel } from "./yerel.ts";

/** How many of the last lines are remembered. */
const KEEP = 40;
/** "<": only somebody young says it; ">": only somebody old. */
const fits = (t: string, n?: Npc): boolean => (t[0] === "<" ? !!n && n.age <= 32 : t[0] === ">" ? !!n && n.age >= 58 : true);
const bare = (t: string): string => (t[0] === "<" || t[0] === ">" ? t.slice(1) : t);
/** One of `base` and of whatever else belongs to these keys. `r`: a number from 0 to 1, out of whichever luck the caller draws from. */
export function soz(w: World, r: number, base: readonly string[], keys: string | string[], n?: Npc): string {
  const more = allHere() ? [keys].flat().flatMap((k) => EK[k] ?? []) : [],
    all = yerel(n, [...base, ...more.filter((t) => fits(t, n)).map(bare)], n ? n.area : w.place),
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
export const sozAt = (w: World, m: number, n: Npc | undefined, base: readonly string[], keys: string | string[]): string => soz(w, hash(w.seed ^ (n ? hashStr(n.id) : 0), m, 6151), base, keys, n);

/** What a day begins with. `sky`: what falls from it. A Sunday, a wet and a white morning have words of their own, every other time. */
export function sabah(w: World, m: number, sky: "" | "yagmur" | "kar"): string {
  const own = sky || (dowOf(m) === 6 ? "pazar" : ""),
    key = own && hash(w.seed, m, 6199) < 0.5 ? `SABAH.${own}` : "SABAH";
  return sozAt(w, m, undefined, key === "SABAH" || !allHere() ? [`${semtte(burasi(w))} yeni bir gün.`] : [], key);
}
/** What somebody sees who looks: a handful of small things a day, each of them so at that minute, for the street's own news (sim/engine.ts). */
export function haber(w: World, m: number): string {
  const tod = todOf(m);
  if (m % 10 || w.paper || tod < hm(8) || tod > hm(21, 30) || hash(w.seed, m, 6173) > 0.16) return "";
  // each of them has one day in twelve, so that a street of sixty does not tell the same thing every evening
  const day = dayOf(m),
    so = HABER.filter(([id, where, t], i) => {
      if ((i * 5 + day) % 12) return false;
      const n = w.npcs.find((q) => q.id === id);
      if (!n || n.gen || n.act.type === "sleep" || w.feed.some((f) => f.text === t)) return false;
      return where === "ev" ? !!n.hidden && n.hidden === n.home : where === "is" ? n.act.type === "work" && n.hidden !== "away" : !n.hidden && n.act.type !== "work";
    });
  return so.length ? so[Math.floor(hash(w.seed, m, 6197) * so.length)][2] : "";
}

const said = new Map<string, string[]>();
/** Over somebody's head as one walks by: the same one says the same thing for a day. Asked for at every picture, so it is worked out once. */
export function selam(n: Npc, day: number, part: "sabah" | "gun" | "aksam", name: string): string {
  if (!allHere()) return `${{ sabah: "Günaydın", gun: "Merhaba", aksam: "İyi akşamlar" }[part]} ${name}!`;
  const key = `${part}${n.age <= 32 ? "<" : n.age >= 58 ? ">" : ""}`;
  let l = said.get(key);
  if (!l) said.set(key, (l = SELAM[part].filter((t) => fits(t, n)).map(bare)));
  return l[Math.floor(hash(hashStr(n.id), day, 6163) * l.length)].replace("{p}", name);
}
