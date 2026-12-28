// At a neighbour's counter: what is for sale and what work can be had there.
import { dative, genitive } from "../../core/suffix.ts";
import { isWinter } from "../../core/season.ts";
import type { Npc, Player, World } from "../../core/types.ts";
import { rnd, rint, pick } from "../../core/rng.ts";
import { dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { q25, r2, tl } from "../../core/money.ts";
import { bump, inch } from "../stats.ts";
import { payRate, wageRate } from "../rpg.ts";
import { earn } from "../money/finance.ts";
import { street } from "./shop.ts";
import { hold } from "../body/vice.ts";
import { areaName } from "../../world/district.ts";
import { ITEMS } from "../../world/people.ts";
import * as L from "../../world/lines.ts";
import { moving, say, visible } from "../people/npc.ts";
import { glut } from "../phone.ts";
import { allHere } from "../../core/late.ts";
import { soz } from "../people/ses.ts";

/** What Kaptan pays a fish for a mixed small catch: istavrit sold at ₺10–15 a kilo in 2017, a dozen or more to the
 * kilo, and he has to sell them on. Measured over a game year (tests/economy.ts), ₺2,50 let a rod outearn the
 * minimum wage twice over. */
export const FISH_PRICE = 1;
export const JOBS_PER_DAY = 4;
/** How often one shopkeeper has something to send in a week. */
export const RUNS_PER_WEEK = 2;
const week = (m: number): number => Math.floor((dayOf(m) + 1) / 7);
const runs = (w: World, n: Npc): number => {
  const v = w.player.phone.f[`em:${n.id}`] ?? 0;
  return Math.floor(v / 10) === week(minuteOf(w)) ? v % 10 : 0;
};

export function atWork(n: Npc): boolean {
  return (n.act.type === "work" || n.act.type === "busk") && !moving(n) && visible(n);
}

export const tillOf = (n: Npc): string => (n.job?.kind === "waiter" ? "lokanta" : (n.job?.spot ?? "").replace("w.", "").replace(/2$/, ""));
export const KIND_OF: Record<string, "cay" | "yemek"> = { cay: "cay", salep: "cay", yemek: "yemek", corba: "yemek", balik: "yemek", tost: "yemek", sandvic: "yemek", gozleme: "yemek", kofte: "yemek", doner: "yemek", pho: "yemek" };
/** Friends of the house pay a tenth less. */
export const priceFor = (n: Npc, item: string, p?: Player, w?: World): number => {
  const price = ITEMS[item].price * (p ? payRate(p) * (n.deal ?? 1) : 1) * (w && allHere() ? street(w, KIND_OF[item] ?? "gida") : 1);
  // whoever owes one a kindness and has been asked for it: a week, a sixth less
  if (w && (p?.un?.ind[n.id] ?? 0) > minuteOf(w)) return Math.max(0.25, q25(price * 0.83));
  return (n.rel.player ?? 0) >= 20 ? Math.max(0.25, q25(price * 0.9)) : p ? q25(price) : price;
};

/** Whether there are still errands to be had today, and whether this shopkeeper is one who gives them. */
export function wantsRunner(w: World, n?: Npc): boolean {
  if (w.player.jobDay === dayOf(minuteOf(w)) && w.player.jobs >= JOBS_PER_DAY) return false;
  return !n || (!!L.PARCEL[tillOf(n)] && runs(w, n) < RUNS_PER_WEEK);
}
export function offerJob(w: World, n: Npc, m: number): string {
  const p = w.player,
    day = dayOf(m);
  if (p.errand) return soz(w, rnd(w), L.JOB_BUSY, "JOB_BUSY", n);
  if (p.jobDay !== day) {
    p.jobDay = day;
    p.jobs = 0;
  }
  if (p.jobs >= JOBS_PER_DAY) return soz(w, rnd(w), L.JOB_TIRED, "JOB_TIRED", n);
  if (runs(w, n) >= RUNS_PER_WEEK) return "Bu hafta iki kere koştun bana, sağ olasın. Haftaya yine uğra.";
  // someone who will still be out and about for a while: at work, or settled somewhere
  const pool = w.npcs.filter((x) => {
    if (x.id === n.id || !visible(x) || moving(x) || x.goal) return false;
    if (x.job?.kind === "commute" && x.commuted !== day) return false;
    const a = x.act.type;
    // a tradesman sends a parcel within walking distance, not to the far end of the district
    if (Math.abs(x.x - n.x) + Math.abs(x.y - n.y) > 60) return false;
    return (a === "work" || a === "busk" || a === "tea" || a === "bench" || a === "fish" || a === "watch") && x.act.until - m >= 25;
  });
  if (!pool.length) return soz(w, rnd(w), L.JOB_NONE, "JOB_NONE", n);
  const to = pick(w, pool);
  const dist = Math.abs(to.x - n.x) + Math.abs(to.y - n.y);
  // a runner's tip in 2017: a few lira, more for a longer walk and for someone people trust
  const pay = Math.round((4 + dist * 0.22 + rint(w, 0, 4)) * (p.stats.itibar >= 40 ? 1.15 : 1) * wageRate(p) * glut(w) * 2) / 2;
  p.phone.f[`em:${n.id}`] = week(m) * 10 + runs(w, n) + 1;
  p.errand = { from: n.id, to: to.id, what: L.PARCEL[tillOf(n)], pay, due: m + 120 };
  p.jobs++;
  return pick(w, L.JOB_OFFER).replace("{what}", p.errand.what).replace("{to}", dative(to.title)).replace("{pay}", tl(pay)).replace("{where}", areaName(to.x, to.y));
}

/** Snow on the ground in the morning: a shopkeeper at their counter pays to have the pavement in front cleared. */
export const SHOVEL_MINUTES = 35;
export function canShovel(w: World, n: Npc, m: number): boolean {
  const tod = todOf(m);
  return isWinter(m) && tod >= hm(7) && tod < hm(12) && atWork(n) && n.job?.kind === "vendor" && w.player.met[n.id]?.shovel !== dayOf(m);
}
export function shovel(w: World, n: Npc, m: number): string {
  const p = w.player,
    day = dayOf(m),
    met = p.met[n.id];
  if (p.jobDay !== day) {
    p.jobDay = day;
    p.jobs = 0;
  }
  if (p.jobs >= JOBS_PER_DAY) return soz(w, rnd(w), L.JOB_TIRED, "JOB_TIRED", n);
  if (p.energy < 15) return "Hâline bak, kürek seni kaldırmaz. Git bir çay iç, dinlen.";
  const pay = Math.round((10 + rint(w, 0, 5)) * (p.stats.itibar >= 40 ? 1.15 : 1) * wageRate(p) * 2) / 2;
  met.shovel = day;
  p.jobs++;
  p.money = r2(p.money + earn(w, pay));
  p.energy = Math.max(0, p.energy - 12);
  p.done.shovel = (p.done.shovel ?? 0) + 1;
  p.done.shovelAt = m;
  bump(p, "guc", 0.6);
  inch(p, "itibar", 0.8, 55);
  n.rel.player = Math.min(100, (n.rel.player ?? 0) + 4);
  say(w, m, `${p.name}, ${genitive(n.title)} dükkânının önündeki karı kürüyor.`);
  hold(w, "kurek", SHOVEL_MINUTES);
  return `${n.title} küreği uzattı. Yarım saatte kaldırımı açtın; eline ${tl(pay)} sıkıştırdı: "Eksik olma."`;
}
