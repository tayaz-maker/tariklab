// What a way out leaves behind, for whatever is told in the shape of world/crime/nizam.ts: one reader of the small letters for all that came after it.
//   m spirits  s health  i the name one has  r racon  y conscience  n weight  t how well known  H heat  p money  l between the two
//   h hunger  e strength left  !word something the teller sees to itself
// It comes after the first screen (core/late.ts).
import type { Npc, World } from "../../core/types.ts";
import { DAY, dayOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { hush, pocket } from "../crime/shade.ts";
import { bump } from "../stats.ts";

export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const who = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
/** With a capital, as the beginning of a sentence has. */
export const up = (t: string): string => t.replace(/^./, (c) => c.toLocaleUpperCase("tr"));
/** What a way costs, in the lira of 2017. */
export const costOf = (fx: string): number => fx.split(" ").reduce((s, q) => s + (/^p-\d/.test(q) ? -Number(q.slice(1)) : 0), 0);
/** Everything a way leaves behind; `n` is whoever it is about, `own` what the teller does for a word, `more` for a letter of its own. Says what came in. */
export function leave(w: World, fx: string, n: Npc | undefined, own: (word: string) => void, more?: (letter: string, v: number) => void): string {
  const p = w.player,
    out: string[] = [];
  for (const q of fx.split(" ")) {
    if (q[0] === "!") {
      own(q.slice(1));
      continue;
    }
    const v = Number(q.slice(1));
    if (!v) continue;
    if (q[0] === "m") bump(p, "moral", v);
    else if (q[0] === "s") bump(p, "saglik", v);
    else if (q[0] === "i") bump(p, "itibar", v * 0.5);
    else if (q[0] === "r") p.law.racon = clamp(p.law.racon + v, 0, 100);
    else if (q[0] === "y") bump(p, "maneviyat", v);
    else if (q[0] === "n") bump(p, "nufuz", v);
    else if (q[0] === "t") bump(p, "taninirlik", v);
    else if (q[0] === "h") p.hunger = clamp(p.hunger + v, 0, 100);
    else if (q[0] === "e") p.energy = clamp(p.energy + v, 4, 100);
    else if (q[0] === "H") p.law.heat = clamp(p.law.heat + v, 0, 100);
    else if (q[0] === "p") {
      if (v < 0) hush(w, -v, "ikram");
      else out.push(`${tl(v)}${pocket(w, v)}.`);
    } else if (q[0] === "l") {
      if (n) n.rel.player = clamp((n.rel.player ?? 0) + v, -100, 100);
    } else more?.(q[0], v);
  }
  return out.join(" ");
}
const NUM = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz", "on", "on bir"];
/** How long ago: "geçen ay", "dört ay önce", "geçen yıl", "üç yıl önce". */
export function ago(from: number, now: number): string {
  const d = dayOf(now) - dayOf(from),
    months = Math.round(d / 30.4),
    years = Math.round(d / 365);
  return d < 12 ? "geçen hafta" : months < 2 ? "geçen ay" : months < 12 ? `${NUM[months]} ay önce` : years < 2 ? "geçen yıl" : years < 12 ? `${NUM[years]} yıl önce` : "yıllar önce";
}
/** The same put into a sentence, with a capital where one begins. */
export const withAgo = (t: string, from: number, now: number): string => t.replace(/(^|[.!?…]["”]?\s|["“])?\{zaman\}/g, (_, a?: string) => `${a ?? ""}${a !== undefined ? ago(from, now).replace(/^./, (c) => c.toLocaleUpperCase("tr")) : ago(from, now)}`);
/** Nights are counted by the evening they begin on. */
export const nightOf = (m: number): number => Math.floor((m - 5 * 60) / DAY);
