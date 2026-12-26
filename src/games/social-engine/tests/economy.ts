// A diligent, honest neighbour, played by the machine through a whole year, to see whether the street's
// economy holds: what an ordinary working life earns and costs, month by month. It plays through the same
// doors a person would (walking, talking, choosing options at counters), never by editing the world.
//
//   node --experimental-strip-types src/games/social-engine/tests/economy.ts [days] [seed] [origin]
//
// Not part of the test suite (a year takes a few minutes); tests/economy.test.ts runs a short stretch of it.
import type { Npc, World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { r2 } from "../core/money.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { steerTo } from "../sim/time/autopilot.ts";
import { findPath } from "../sim/path.ts";
import { BUCKET, LANDLORD, findTarget, homeId, interact, talkChoose, talkEnd, talkStart } from "../sim/player.ts";
import { serviceAct } from "../sim/services.ts";
import { netWorth } from "../sim/money/finance.ts";
import { COAL_DAY, heatingSeason, usesStove } from "../sim/time/winter.ts";
import { SPOTS, homeSpots } from "../world/map.ts";
import { ITEMS } from "../world/people.ts";

export type Month = {
  label: string;
  earned: Record<string, number>;
  spent: Record<string, number>;
  cash: number;
  worth: number;
  hunger: number;
  health: number;
  moral: number;
  owed: number;
  coldNights: number;
  flu: number;
};

const add = (r: Record<string, number>, k: string, v: number): void => {
  if (v) r[k] = r2((r[k] ?? 0) + v);
};

/** `breathers`: the worker also stops for a word with whoever sells them their food (small talk), once a day. */
export function honestLife(seed = 1, days = 365, origin = "tasra", breathers = false): { w: World; months: Month[] } {
  const w = createWorld(seed, "Deniz", undefined, true, { origin, age: 27 });
  const p = w.player;
  const months: Month[] = [];
  let cur: Month | null = null;
  const end = minuteOf(w) + days * DAY;
  let fluSeen = 0;

  const book = (): Month => {
    const { y, mo } = dateOf(minuteOf(w));
    const label = `${y}-${String(mo).padStart(2, "0")}`;
    if (!cur || cur.label !== label) {
      cur = { label, earned: {}, spent: {}, cash: 0, worth: 0, hunger: 0, health: 0, moral: 0, owed: 0, coldNights: 0, flu: 0 };
      months.push(cur);
    }
    return cur;
  };
  /** Run one game minute, keeping the books on whatever changed the purse. */
  const tick = (): void => {
    for (let i = 0; i < TPM; i++) step(w);
    const b = book();
    b.cash = p.money;
    b.worth = netWorth(w);
    b.hunger = p.hunger;
    b.health = p.stats.saglik;
    b.moral = p.stats.moral;
    b.owed = p.rent.owed;
    if ((p.body.flu ?? 0) > fluSeen) {
      fluSeen = p.body.flu!;
      b.flu++;
    }
  };
  /** Do something that changes the purse, and file the difference under a heading. */
  const ledger = (k: string, fn: () => unknown): void => {
    const before = p.money + p.fin.bank;
    fn();
    const d = r2(p.money + p.fin.bank - before);
    if (d > 0) add(book().earned, k, d);
    else if (d < 0) add(book().spent, k, -d);
  };
  const busy = (): boolean => !!p.sleepUntil || minuteOf(w) >= end;
  /** Walk to a point, giving up after a while. */
  const goTo = (x: number, y: number, limit = 90): boolean => {
    const stop = minuteOf(w) + limit;
    while (minuteOf(w) < stop && !busy()) {
      for (let i = 0; i < TPM; i++) {
        if (steerTo(w, x, y, false)) {
          p.mx = p.my = 0;
          return true;
        }
        step(w);
      }
      tick0();
    }
    p.mx = p.my = 0;
    return false;
  };
  // goTo steps the world itself; this keeps the books in step with it
  const tick0 = (): void => {
    const b = book();
    b.cash = p.money;
    b.hunger = p.hunger;
  };
  /** Catch up with someone out of doors and open a conversation. */
  const reach = (n: Npc, limit = 45): boolean => {
    const stop = minuteOf(w) + limit;
    while (minuteOf(w) < stop && !busy()) {
      if (n.hidden) {
        tick();
        continue;
      }
      if ((n.x - p.x) ** 2 + (n.y - p.y) ** 2 < 1.6 && talkStart(w, n.id)) return true;
      for (let i = 0; i < TPM / 4; i++) {
        steerTo(w, n.x, n.y, true);
        step(w);
      }
    }
    p.mx = p.my = 0;
    return false;
  };
  const npc = (id: string): Npc => w.npcs.find((n) => n.id === id)!;
  const atCounter = (n: Npc): boolean => n.act.type === "work" && !n.hidden && n.pi >= n.path.length;
  const sellers = (): Npc[] => w.npcs.filter((n) => atCounter(n) && n.job?.sells?.some((s) => ITEMS[s].hunger <= -20));
  const near = (list: Npc[]): Npc | undefined =>
    list.sort((a, b) => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 - ((b.x - p.x) ** 2 + (b.y - p.y) ** 2))[0];

  const eat = (): void => {
    const n = near(sellers());
    if (!n) return tick();
    if (!reach(n)) return void talkEnd(w);
    // the most filling for the lira, of what this counter has
    const opts = w.convo!.opts.filter((o) => o.id.startsWith("buy:") && ITEMS[o.id.slice(4)].hunger <= -20);
    opts.sort((a, b) => ITEMS[a.id.slice(4)].hunger / ITEMS[a.id.slice(4)].price - ITEMS[b.id.slice(4)].hunger / ITEMS[b.id.slice(4)].price);
    for (const o of opts.slice(0, 1)) ledger("yemek", () => talkChoose(w, o.id));
    if (breathers && p.done.restDay !== dayOf(minuteOf(w))) talkChoose(w, "small");
    if (p.hunger > 45 && opts[0]) ledger("yemek", () => talkChoose(w, opts[0].id));
    talkEnd(w);
  };
  const sleep = (): void => {
    const bed = SPOTS[homeSpots(homeId(w)).bed];
    for (const [dx, dy] of [[0.6, 1.0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]]) {
      if (!findPath(p.x, p.y, bed.x + dx, bed.y + dy).length) continue;
      goTo(bed.x + dx, bed.y + dy, 120);
      if (findTarget(w)?.kind === "bed") break;
    }
    if (findTarget(w)?.kind !== "bed" || !interact(w)) return tick();
    const night = todOf(minuteOf(w)) >= hm(20) || todOf(minuteOf(w)) < hm(5);
    while (p.sleepUntil && minuteOf(w) < end) tick();
    if (night && /buz gibi|grip/.test(w.toast?.text ?? "")) book().coldNights++;
  };
  const payRent = (): void => {
    const lady = npc(LANDLORD);
    if (!reach(lady, 90)) return void talkEnd(w);
    if (w.convo!.opts.some((o) => o.id === "rent")) ledger("kira", () => talkChoose(w, "rent"));
    talkEnd(w);
  };
  const errand = (): boolean => {
    const e = p.errand;
    if (e) {
      const to = npc(e.to);
      if (!reach(to, 60)) {
        talkEnd(w);
        return true;
      }
      if (w.convo!.opts.some((o) => o.id === "give")) ledger("emanet", () => talkChoose(w, "give"));
      talkEnd(w);
      return true;
    }
    if (dayOf(minuteOf(w)) === p.jobDay && p.jobs >= 5) return false;
    const asked = new Set<string>();
    for (let k = 0; k < 3; k++) {
      const n = near(w.npcs.filter((q) => atCounter(q) && !asked.has(q.id) && q.job?.kind === "vendor"));
      if (!n) return false;
      asked.add(n.id);
      if (!reach(n, 30)) {
        talkEnd(w);
        continue;
      }
      // a snowy morning: the pavement first
      if (w.convo!.opts.some((o) => o.id === "shovel")) {
        ledger("kar", () => talkChoose(w, "shovel"));
        while (p.sleepUntil && minuteOf(w) < end) tick();
        return true;
      }
      if (w.convo!.opts.some((o) => o.id === "job")) talkChoose(w, "job");
      talkEnd(w);
      if (p.errand) return true;
    }
    return false;
  };
  const fish = (): void => {
    if (p.fish >= BUCKET || (p.fish && todOf(minuteOf(w)) >= hm(18))) {
      const kaptan = w.npcs.find((n) => atCounter(n) && n.job?.spot?.includes("balik"));
      if (!kaptan) return tick();
      if (reach(kaptan, 40) && w.convo!.opts.some((o) => o.id === "sell")) ledger("balık", () => talkChoose(w, "sell"));
      talkEnd(w);
      return;
    }
    const spot = Object.values(SPOTS).find((s) => s.t === "fish" && !w.spots[s.id] && s.x < 46);
    if (!spot) return tick();
    goTo(spot.x, spot.y, 60);
    if (findTarget(w)?.kind !== "fish" || !interact(w)) return tick();
    // sit with the line until the bucket is full, an hour has gone, or hunger calls
    const stop = minuteOf(w) + 60;
    while (p.seat && p.fish < BUCKET && minuteOf(w) < stop && p.hunger < 60 && minuteOf(w) < end) tick();
    if (p.seat) interact(w);
  };
  const coal = (): void => {
    if (!usesStove(p) || !heatingSeason(minuteOf(w) + 3 * DAY) || (p.coal ?? 0) >= COAL_DAY * 4) return;
    const tod = todOf(minuteOf(w));
    if (tod < hm(8) || tod >= hm(20)) return;
    const order = p.money >= 215 + 60 ? "komur:250" : p.money >= 46 + 20 ? "komur:50" : "";
    if (order) ledger("kömür", () => serviceAct(w, "hayat", order, 0));
  };

  /** Chilled through: into the tea house for something hot. */
  const warmUp = (): void => {
    const n = w.npcs.find((q) => atCounter(q) && q.job?.spot?.startsWith("w.cay"));
    if (!n || !reach(n, 40)) {
      talkEnd(w);
      return tick();
    }
    const hot = ["buy:salep", "buy:cay"].find((id) => w.convo!.opts.some((o) => o.id === id));
    if (hot) ledger("sıcak", () => talkChoose(w, hot));
    talkEnd(w);
    // a few minutes by the stove
    for (let i = 0; i < 15 && !busy(); i++) tick();
  };

  while (minuteOf(w) < end) {
    if (p.sleepUntil) {
      tick();
      continue;
    }
    if (w.convo) talkEnd(w);
    const m = minuteOf(w),
      tod = todOf(m);
    coal();
    if (tod >= hm(22) || tod < hm(6) || p.energy < 12) sleep();
    else if ((p.cold ?? 0) >= 60 && p.money >= 1.5) warmUp();
    else if (p.hunger >= 55 && p.money >= 1.25) eat();
    else if (p.rent.owed && p.money >= p.home.rent && tod >= hm(9) && tod < hm(21)) payRent();
    else if (!errand()) fish();
  }
  return { w, months };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const days = Number(process.argv[2] ?? 365),
    seed = Number(process.argv[3] ?? 1),
    origin = process.argv[4] ?? "tasra",
    breathers = process.argv[5] === "mola";
  const t0 = Date.now();
  const { w, months } = honestLife(seed, days, origin, breathers);
  const sum = (r: Record<string, number>): number => r2(Object.values(r).reduce((a, b) => a + b, 0));
  console.log(`honest worker · seed ${seed} · ${origin} · ${days} days${breathers ? " · stops for a word daily" : ""} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  console.log("month    earned   spent   cash      worth     owed   hunger health moral coldN flu  · earned by / spent on");
  for (const b of months)
    console.log(
      `${b.label}  ${String(sum(b.earned)).padStart(7)} ${String(sum(b.spent)).padStart(7)} ${String(r2(b.cash)).padStart(8)} ${String(r2(b.worth)).padStart(9)} ${String(b.owed).padStart(6)}  ${b.hunger.toFixed(0).padStart(5)} ${b.health.toFixed(0).padStart(6)} ${b.moral.toFixed(0).padStart(5)} ${String(b.coldNights).padStart(5)} ${String(b.flu).padStart(3)}  · ${JSON.stringify(b.earned)} ${JSON.stringify(b.spent)}`,
    );
  console.log(`end: over=${w.over ?? "no"} rentPaid=${w.player.done.rent ?? 0} errands=${w.player.done.errand ?? 0} shovel=${w.player.done.shovel ?? 0} fish=${w.player.done.fishSold ?? 0}`);
}
