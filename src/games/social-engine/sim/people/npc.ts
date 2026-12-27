import { ekmekSaati, evdeKal, kapaliMi } from "../../core/genelge.ts";
import { isWinter } from "../../core/season.ts";
import type { Act, Job, Npc, World } from "../../core/types.ts";
import { hash, hashStr, rnd, rint, pick } from "../../core/rng.ts";
import { sozAt } from "./ses.ts";
import { DAY, TPM, dayOf, dowOf, hm, inWindow, minuteOf, todOf } from "../../core/time.ts";
import { HERE, TRAM_XS, SPOTS, STROLL, ROUTES, buildingById, isOpenAt, roomAt, isSheltered } from "../../world/district.ts";
import { findPath } from "../path.ts";
import { nextFerry } from "../street/ferry.ts";
import { courierWaits } from "../street/body.ts";
import { marketOpen } from "../street/selvili.ts";
import { pass } from "./gossip.ts";
import { callShop, serve, street } from "../work/shop.ts";
import { allHere } from "../../core/late.ts";
import { TRAM_FARE, TRAM_LAP, duraklar, nextRide, tramCar, tramRuns, tramStopAt, tramWait } from "../street/tram.ts";

// Each resident runs the same small loop: when the current activity ends, pick the next
// one from sleep → urgent hunger → work → mealtime → leisure. Everything else in the
// street (queues at the pier, full tea garden, lit windows) falls out of that loop.

/** What the street asks for a thing today; behind the title, before the counters have come, what it always asks. */
const dear = (w: World, what: Parameters<typeof street>[1]): number => (allHere() ? street(w, what) : 1);

export const isRaining = (w: World, m: number): boolean => w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to;
export const moving = (n: { path: number[]; pi: number }): boolean => n.pi < n.path.length;
export const visible = (n: Npc): boolean => n.hidden === null;
export const say = (w: World, m: number, text: string): void => {
  w.feed.push({ m, text });
  if (w.feed.length > 40) w.feed.shift();
};

/** Whoever is on their way somewhere. It is looked over once a minute, and again when somebody sets out in between and says
 * so (`stir`): most of the neighbourhood is standing still at any moment, and need not be asked twenty times a minute. */
let afoot: Npc[] = [],
  afootIn: World | null = null;
export const stir = (): void => void (afootIn = null);
export function walkers(w: World): Npc[] {
  if (afootIn !== w || w.tick % TPM === 1) {
    afoot = w.npcs.filter((n) => n.pi < n.path.length && !n.hidden);
    afootIn = w;
  }
  return afoot;
}
/** The places of each kind, in the order of the map. */
let KIND: Record<string, string[]> = {},
  sorted = -1;
function kindsHere(): typeof KIND {
  if (sorted === HERE.n) return KIND;
  sorted = HERE.n;
  KIND = {};
  // (what stands in the player's shop comes and goes; it has kinds of its own, and nobody looks for it here)
  for (const id of Object.keys(SPOTS)) if (!/^(w\.dk|c\.dk|dk\.)/.test(id)) (KIND[SPOTS[id].t] ??= []).push(id);
  return KIND;
}

const MEALS: [number, number, number][] = [
  [hm(6), hm(9, 45), 22],
  [hm(12), hm(14, 30), 30],
  [hm(18, 30), hm(21, 15), 30],
];
const mealSlot = (tod: number): number => MEALS.findIndex(([a, b]) => tod >= a && tod < b);

/** What somebody is doing or means to do. Always the same four fields in the same order, whether there is anything in them
 * or not: the browser keeps one shape of record for all of them, and a street of fifty people goes by in half the time. */
export const dur = (type: string, minutes: number, spot?: string): Act => ({ type, until: 0, data: minutes, spot });
export const till = (type: string, until: number, spot?: string): Act => ({ type, until, data: undefined, spot });
/** The same for the people themselves: a place for everything that may ever be written about them. Nothing of it is saved
 * while it is empty. */
export const fitNpc = (n: Npc): Npc => ({
  id: n.id, name: n.name, title: n.title, age: n.age, look: n.look, home: n.home,
  job: n.job && { kind: n.job.kind, label: n.job.label, spot: n.job.spot, door: n.job.door, place: n.job.place, start: n.job.start, end: n.job.end, days: n.job.days, route: n.job.route, sells: n.job.sells, alt: n.job.alt },
  wake: n.wake, bed: n.bed, hobbies: n.hobbies, social: n.social, x: n.x, y: n.y, fx: n.fx, fy: n.fy, hidden: n.hidden, path: n.path, pi: n.pi, speed: n.speed, ox: n.ox, oy: n.oy,
  act: fitAct(n.act)!, goal: fitAct(n.goal), hunger: n.hunger, money: n.money, rel: n.rel, chatCd: n.chatCd, commuted: n.commuted, wp: n.wp, meals: n.meals, mealDay: n.mealDay, mealMask: n.mealMask,
  aim: n.aim, tram: n.tram, deal: n.deal, custom: n.custom, rides: n.rides, dodge: n.dodge, mem: n.mem, knows: n.knows, flu: n.flu, fluSafe: n.fluSafe, hurt: n.hurt, gen: n.gen, since: n.since, isi: n.isi, kin: n.kin, area: n.area, rg: n.rg,
});
const fitAct = (a: Act | null): Act | null => a && { type: a.type, until: a.until, data: a.data, spot: a.spot };

/** Give up whatever place they were holding or had claimed. */
export function release(w: World, n: Npc): void {
  for (const s of [n.act.spot, n.goal?.spot]) if (s && w.spots[s] === n.id) delete w.spots[s];
}

function pay(w: World, n: Npc, tillId: string, amount: number): void {
  const paid = Math.min(n.money, amount);
  n.money -= paid;
  w.tills[tillId] = (w.tills[tillId] ?? 0) + paid;
}

/** Where someone hidden indoors reappears: their workplace door or the building's street door. */
function doorOf(n: Npc, bid: string): [number, number] {
  if (n.job?.kind === "hidden" && n.job.place === bid && n.act.type === "work") return n.job.door!;
  return buildingById(bid).res!;
}

function unhide(n: Npc): void {
  if (n.hidden && n.hidden !== "away" && n.hidden !== "tramvay") {
    const [x, y] = doorOf(n, n.hidden);
    n.x = x + 0.5;
    n.y = y + 0.5;
  }
  n.hidden = null;
}

/** Walk to a cell (optionally stopping at an exact point) and start `goal` on arrival. */
function goTo(w: World, n: Npc, x: number, y: number, goal: Act, exact = false): boolean {
  unhide(n);
  n.tram = null;
  if (tramLeg(w, n, x, y, goal, exact)) return true;
  const path = findPath(n.x, n.y, x, y);
  const there = Math.floor(n.x) === Math.floor(x) && Math.floor(n.y) === Math.floor(y);
  if (!path.length && !there) return false;
  for (let i = 0; i + 2 < path.length; i += 2) {
    // keep people off a single file line, but never nudge them through a doorway or wall
    if (roomAt(Math.floor(path[i]), Math.floor(path[i + 1])) === 0 && roomAt(Math.floor(path[i + 2]), Math.floor(path[i + 3])) === 0) {
      path[i] += n.ox;
      path[i + 1] += n.oy;
    }
  }
  if (exact) {
    if (path.length) path.length -= 2;
    path.push(x, y);
  }
  if (goal.spot) w.spots[goal.spot] = n.id;
  if (!path.length) {
    startAct(w, n, goal, minuteOf(w)); // already standing there
    return true;
  }
  n.path = path;
  n.pi = 0;
  n.goal = goal;
  n.act = till("walk", 0);
  stir();
  return true;
}

// ---- the tram ----------------------------------------------------------------------------------
/** Tiles a resident covers on foot in a game minute, near enough. */
const PACE = 1.7;
/** People over sixty-five ride the city's trams free. */
export const ridesFree = (n: Npc): boolean => n.age >= 65;

/**
 * A long way to go along the line: if walking to a stop, waiting for the car, riding and walking on from the
 * far stop is no slower than walking all the way, set off for the stop instead; in rain or snow people put up
 * with a little more waiting to stay dry. Constables and the sweeper on their rounds walk.
 */
function tramLeg(w: World, n: Npc, x: number, y: number, goal: Act, exact: boolean): boolean {
  if (!TRAM_XS.length) return false; // the line runs in Daramcık
  const direct = Math.abs(x - n.x) + Math.abs(y - n.y);
  if (direct < 20 || goal.type === "patrol" || goal.type === "sweep") return false;
  if (!ridesFree(n) && n.money < TRAM_FARE) return false;
  const m = minuteOf(w),
    a = tramStopAt(n.x),
    b = tramStopAt(x);
  if (a === b || !tramRuns(m)) return false;
  const [ax, ay] = tramWait(a),
    [bx, by] = tramWait(b),
    toStop = Math.ceil((Math.abs(ax - n.x) + Math.abs(ay - n.y)) / PACE),
    fromStop = (Math.abs(x - bx) + Math.abs(y - by)) / PACE,
    ride = nextRide(m + toStop, a, b);
  const patience = isRaining(w, m) || isWinter(m) ? 1.2 : 1;
  if (!ride || ride.m1 - m + fromStop > (direct / PACE) * patience) return false;
  const path = findPath(n.x, n.y, ax + n.ox, ay + n.oy * 0.6);
  if (!path.length) return false;
  if (goal.spot) w.spots[goal.spot] = n.id; // the seat at the far end is theirs while they travel
  n.tram = { a, b, x, y, goal, exact, on: false };
  n.path = path;
  n.pi = 0;
  n.goal = till("waitTram", ride.m0 + TRAM_LAP + 4);
  n.act = till("walk", 0);
  stir();
  return true;
}

/** Waiting at the stop and riding: board the car when it calls going the right way, get off where it was meant to. */
function tramStep(w: World, n: Npc, m: number): void {
  const t = n.tram!;
  if (n.act.type === "waitTram") {
    const c = tramCar(m);
    if (tramRuns(m) && c.stop === t.a && c.dir === Math.sign(duraklar()[t.b].x - duraklar()[t.a].x)) {
      if (!ridesFree(n)) pay(w, n, "tramvay", TRAM_FARE);
      n.hidden = "tramvay";
      t.on = true;
      n.act = till("ride", m + TRAM_LAP + 4);
      return;
    }
    // the car never came (the last one had gone, or someone kept them talking): walk it after all
    if (m >= n.act.until) finishTram(w, n, m, false);
    return;
  }
  if (tramCar(m).stop === t.b || m >= n.act.until) finishTram(w, n, m, true);
}
function finishTram(w: World, n: Npc, m: number, aboard: boolean): void {
  const t = n.tram!;
  if (aboard) {
    const [x, y] = tramWait(t.b);
    n.x = x + n.ox;
    n.y = y + n.oy * 0.6;
    n.hidden = null;
  }
  n.tram = null;
  if (!goTo(w, n, t.x, t.y, t.goal, t.exact)) n.act = till("idle", m + 2);
}

export function goSpot(w: World, n: Npc, id: string, goal: Act): boolean {
  const s = SPOTS[id];
  goal.spot = id;
  return goTo(w, n, s.x, s.y, goal, true);
}

function goHome(w: World, n: Npc, goal: Act): void {
  if (n.hidden === n.home) {
    startAct(w, n, goal, minuteOf(w));
    return;
  }
  const [x, y] = buildingById(n.home).res!;
  if (!goTo(w, n, x + 0.5, y + 0.5, goal)) n.act = till("idle", 0);
}

/** A free spot of a type; sociable people prefer the seat next to someone already there. */
function freeSpot(w: World, n: Npc, type: string): string | null {
  const free: string[] = [],
    paired: string[] = [];
  for (const id of kindsHere()[type] ?? []) {
    if (w.spots[id]) continue;
    free.push(id);
    const last = id[id.length - 1];
    const partner = last === "a" ? id.slice(0, -1) + "b" : last === "b" ? id.slice(0, -1) + "a" : "";
    if (partner && w.spots[partner]) paired.push(id);
  }
  if (!free.length) return null;
  return paired.length && rnd(w) < n.social ? pick(w, paired) : pick(w, free);
}

export function startAct(w: World, n: Npc, act: Act, m: number): void {
  // the chair they were making for is gone: a shop has closed for good
  if (act.spot && !SPOTS[act.spot]) act = till("idle", m);
  // set out for a bench or the quay before the rain came on, and arrived in it: nobody sits down in the wet
  if (RAINED_OFF.has(act.type) && n.hidden === null && isRaining(w, m) && !isSheltered(n.x, n.y)) {
    release(w, n);
    n.goal = null;
    n.path = [];
    n.pi = 0;
    n.act = till("idle", m);
    return;
  }
  const a = till(act.type, act.data !== undefined && act.data >= 0 ? m + act.data : act.until, act.spot);
  n.goal = null;
  n.path = [];
  n.pi = 0;
  const slot = mealSlot(todOf(m));
  const ate = () => {
    n.meals++;
    if (slot >= 0) n.mealMask |= 1 << slot;
  };
  switch (a.type) {
    case "sleep":
    case "rest":
      n.hidden = n.home;
      break;
    case "homeMeal":
      n.hidden = n.home;
      n.hunger = rint(w, 6, 14);
      pay(w, n, "bakkal", 3.5 * dear(w, "gida"));
      ate();
      break;
    case "workHidden":
      n.hidden = n.job!.place!;
      a.type = "work";
      break;
    case "eat":
      n.hunger = rint(w, 6, 12);
      pay(w, n, "lokanta", 14 * dear(w, "yemek"));
      ate();
      break;
    case "buySimit":
      n.hunger = Math.max(0, n.hunger - 32);
      pay(w, n, "simit", 1.25);
      ate();
      break;
    case "buyKofte":
      n.hunger = Math.max(0, n.hunger - 54);
      pay(w, n, "kofte", 9 * dear(w, "yemek"));
      ate();
      break;
    case "buyFood":
      n.hunger = Math.max(0, n.hunger - 46);
      pay(w, n, "bakkal", 6 * dear(w, "gida"));
      ate();
      break;
    case "buy":
      pay(w, n, "bakkal", rint(w, 3, 9) * dear(w, "gida"));
      break;
    case "tea":
      pay(w, n, "cay", 1.5 * dear(w, "cay"));
      break;
    case "dukkan":
      // into the player's own shop (sim/work/shop.ts)
      if (a.spot && act.data !== undefined) serve(w, n, m, act.data, a.spot);
      break;
    case "pazar":
      // a bag of whatever is cheap this week
      pay(w, n, "pazar", rint(w, 6, 22) * dear(w, "gida"));
      break;
    case "play":
      if (act.data !== undefined) pay(w, n, "saha", 15); // once at kick-off, not every run after the ball
      break;
    case "feed":
      w.feedUntil = a.until;
      if (w.feedUntil - m > 5) say(w, m, sozAt(w, m, n, ["{t} kedilere mama veriyor."], "MAMA").replace("{t}", n.title));
      break;
  }
  if (a.spot) {
    const s = SPOTS[a.spot];
    n.fx = s.fx;
    n.fy = s.fy;
  }
  n.act = a;
}

function shift(job: Job, tod: number, dow: number): number {
  // minutes left on the current shift, or 0 when off duty
  const on = (s: number, e: number): number => {
    if (!inWindow(tod, s, e)) return 0;
    const day = s > e && tod < e ? (dow + 6) % 7 : dow;
    return job.days & (1 << day) ? (e - tod + DAY) % DAY : 0;
  };
  return on(job.start, job.end) || (job.alt ? on(job.alt[0], job.alt[1]) : 0);
}

/** Minutes until today's next shift begins (0 when none is coming within three hours). */
function untilShift(job: Job, tod: number, dow: number): number {
  if (!(job.days & (1 << dow))) return 0;
  for (const s of [job.start, job.alt ? job.alt[0] : -1]) if (s > tod && s - tod <= 180) return s - tod;
  return 0;
}

const vendorAt = (w: World, id: string): boolean => {
  const v = w.npcs.find((x) => x.id === id);
  return !!v && v.act.type === "work" && visible(v) && !moving(v);
};

function planMeal(w: World, n: Npc, m: number, hurry = false): void {
  if (!hurry && w.player.shop && callShop(w, n, m, true)) return;
  const tod = todOf(m),
    opts: [string, number][] = [];
  const breakfast = mealSlot(tod) === 0;
  if (!hurry && !breakfast && isOpenAt("lokanta", tod) && n.money >= 14 && !kapaliMi(m)) opts.push(["lokanta", 3]);
  if (vendorAt(w, "ilyas") && n.money >= 1.25 && n.hunger < 58) opts.push(["simit", breakfast ? 3 : 1]);
  if (!breakfast && n.money >= 20 && n.id !== "sadik" && !w.spots["c.kofte"] && vendorAt(w, "sadik")) opts.push(["kofte", 1]);
  if (!hurry && isOpenAt("bakkal", tod) && n.money >= 6 && !w.spots["c.bakkal"]) opts.push(["bakkal", 1]);
  if (!hurry) opts.push(["home", breakfast ? 4 : 2]);
  let total = 0;
  for (const o of opts) total += o[1];
  let r = rnd(w) * total,
    choice = "home";
  for (const o of opts) if ((r -= o[1]) < 0) {
    choice = o[0];
    break;
  }
  if (choice === "lokanta") {
    const seat = freeSpot(w, n, "lok");
    if (seat && goSpot(w, n, seat, dur("eat", rint(w, 22, 38)))) return;
  } else if (choice === "simit") {
    const s = w.spots["c.simit"] ? "c.simit2" : "c.simit";
    if (!w.spots[s] && goSpot(w, n, s, dur("buySimit", 2))) return;
  } else if (choice === "kofte") {
    if (goSpot(w, n, "c.kofte", dur("buyKofte", 4))) return;
  } else if (choice === "bakkal") {
    if (goSpot(w, n, "c.bakkal", dur("buyFood", 3))) return;
  }
  if (hurry) return;
  goHome(w, n, dur("homeMeal", rint(w, 18, 34)));
}

const EKMEK = new Set(["w.firin", "w.bakkal", "w.lokanta"]);
function goWork(w: World, n: Npc, m: number, left: number): void {
  const j = n.job!;
  const until = m + Math.min(left, 35 + rint(w, 0, 20));
  // nobody plays to an empty square, and on a day indoors there is no stall in the street; bread, groceries and a pot to take home there are, by day
  if ((j.kind === "busk" && kapaliMi(m)) || (j.kind === "vendor" && evdeKal(m) && !(ekmekSaati(m) && EKMEK.has(j.spot ?? "")))) return goHome(w, n, dur("rest", 60));
  if (j.kind === "hidden") {
    if (n.hidden === j.place && n.act.type === "work") n.act.until = until;
    else if (!goTo(w, n, j.door![0] + 0.5, j.door![1] + 0.5, till("workHidden", until))) n.act = till("idle", m + 5);
    return;
  }
  if (j.kind === "route") {
    const route = ROUTES[j.route!];
    const [x, y] = route[n.wp++ % route.length];
    if (!goTo(w, n, x + 0.5, y + 0.5, dur(j.route === "sweep" ? "sweep" : "patrol", rint(w, 2, 5)))) n.act = till("idle", m + 3);
    return;
  }
  if (j.kind === "waiter") {
    for (let i = 0; i < 4; i++) {
      const id = `w.garson${rint(w, 0, 4)}`;
      if (!w.spots[id] && goSpot(w, n, id, dur("work", rint(w, 3, 8)))) return;
    }
    n.act = till("idle", m + 3);
    return;
  }
  // vendors and the busker hold one station
  let id = j.spot!;
  const type = j.kind === "busk" ? "busk" : "work";
  if (n.act.spot === id && n.act.type === type && visible(n)) {
    n.act.until = until;
    w.spots[id] = n.id;
    return;
  }
  if (w.spots[id] && w.spots[id] !== n.id) id = SPOTS[id + "2"] && !w.spots[id + "2"] ? id + "2" : "";
  if (!id || !goSpot(w, n, id, till(type, until))) n.act = till("idle", m + 6);
}

function planLeisure(w: World, n: Npc, m: number): void {
  const tod = todOf(m),
    rain = isRaining(w, m),
    // deep winter empties the benches and the terrace: people keep to the stove in the tea house, or go home
    winter = isWinter(m);
  const toBed = (n.bed - tod + DAY) % DAY;
  if (toBed <= 45) return goHome(w, n, dur("rest", toBed + 1));
  if (w.player.shop && callShop(w, n, m)) return;
  // two years in which it was written on the doors (core/genelge.ts)
  if (evdeKal(m)) return goHome(w, n, dur("rest", 40 + rint(w, 0, 50)));
  const shut = kapaliMi(m),
    weights: [string, number][] = [];
  n.hobbies.forEach((h, i) => weights.push([h, Math.max(1, 5 - i)]));
  weights.push(["stroll", shut ? 3 : 1], ["home", shut ? 9 : rain ? 6 : winter ? 3 : tod >= hm(22) ? 4 : 1]);
  if (winter && !shut) weights.push(["tea", 4]);
  const ozan = w.npcs.find((x) => x.id === "ozan")!;
  const concert = ozan.act.type === "busk" && !moving(ozan);
  if (concert && !rain) weights.push(["watch", 3]); // an evening crowd gathers around the musician
  for (let attempt = 0; attempt < 5; attempt++) {
    let total = 0;
    for (const o of weights) total += o[1];
    let r = rnd(w) * total,
      h = "stroll";
    for (const o of weights) if ((r -= o[1]) < 0) {
      h = o[0];
      o[1] = 0;
      break;
    }
    if (h === "tea" && !shut && isOpenAt("cay", tod) && n.money >= 1.5) {
      const inside = rain || winter || tod >= hm(22) || tod < hm(8);
      const near = !inside && n.x > 78, // whoever is about in Selvili sits down under the plane tree there
        seat = (near ? freeSpot(w, n, "aga") : null) ?? freeSpot(w, n, inside ? "teaIn" : "teaOut") ?? (rain || winter ? null : freeSpot(w, n, inside ? "teaOut" : "teaIn"));
      if (seat && goSpot(w, n, seat, dur("tea", rint(w, 30, 75)))) return;
    } else if (h === "bench" && !rain && !winter && tod >= hm(6, 30) && tod < hm(23, 30)) {
      const seat = freeSpot(w, n, "bench");
      if (seat && goSpot(w, n, seat, dur("sit", rint(w, 18, 55)))) return;
    } else if (h === "fish" && !rain && tod >= hm(5, 30) && tod < hm(19, 30)) {
      const s = freeSpot(w, n, "fish");
      if (s && goSpot(w, n, s, dur("fish", Math.min(rint(w, 50, 140), hm(20, 30) - tod)))) return;
    } else if (h === "cats" && !rain && !w.spots.feed && (inWindow(tod, hm(8), hm(9, 30)) || inWindow(tod, hm(17), hm(18, 30))) && w.feedUntil < m - 120) {
      if (goSpot(w, n, "feed", dur("feed", rint(w, 12, 18)))) return;
    } else if (h === "watch") {
      const s = concert ? freeSpot(w, n, "aud") : null;
      if (s && goSpot(w, n, s, dur("watch", rint(w, 12, 35)))) return;
    } else if (h === "shop") {
      // on market day the shoppers go to the stalls first
      const s = marketOpen(m) && n.money >= 10 && rnd(w) < 0.6 ? freeSpot(w, n, "pazar") : null;
      if (s && goSpot(w, n, s, dur("pazar", rint(w, 10, 25)))) return;
      if (rnd(w) < 0.3 && vendorAt(w, "nurettin")) {
        const s = freeSpot(w, n, "browse");
        if (s && goSpot(w, n, s, dur("browse", rint(w, 6, 16)))) return;
      } else if (isOpenAt("bakkal", tod) && n.money >= 9 && !w.spots["c.bakkal"]) {
        if (goSpot(w, n, "c.bakkal", dur("buy", rint(w, 3, 5)))) return;
      }
    } else if (h === "pazar" && marketOpen(m) && n.money >= 10) {
      // Tuesday: a walk round the market stalls
      const s = freeSpot(w, n, "pazar");
      if (s && goSpot(w, n, s, dur("pazar", rint(w, 10, 25)))) return;
    } else if (h === "halisaha" && tod >= hm(18, 30) && tod < hm(22, 30) && !(winter && rain) && n.money >= 15) {
      // an evening game under the floodlights
      const s = freeSpot(w, n, "pitch");
      if (s && goSpot(w, n, s, dur("play", rint(w, 45, 75)))) return;
    } else if (h === "meet" && !rain && !winter) {
      const s = freeSpot(w, n, "meet");
      if (s && goSpot(w, n, s, dur("idle", rint(w, 8, 20)))) return;
    } else if (h === "stroll") {
      const [x, y] = pick(w, STROLL);
      if (goTo(w, n, x + 0.5, y + 0.5, dur("idle", rint(w, 1, 3)))) return;
    } else if (h === "home") {
      return goHome(w, n, dur("rest", rint(w, 35, 90)));
    }
  }
  goHome(w, n, dur("rest", 30));
}

function planCommute(w: World, n: Npc, m: number): boolean {
  const j = n.job!,
    tod = todOf(m);
  // (somebody still up after midnight has a night's sleep before the morning ferry, not a very long wait for it)
  if (n.commuted === dayOf(m) || !(j.days & (1 << dowOf(m))) || tod >= j.start + 125 || tod < n.wake) return false;
  // their own ferry while it can still be caught, otherwise the next one
  const dock = tod <= j.start + 4 ? j.start : nextFerry(tod);
  if (dock < 0) return false;
  const wait = dock - tod;
  if (wait > 34) {
    // too early for the pier: breakfast, a few more minutes at home, or head back there
    if (n.hunger >= 22 && !(n.mealMask & 1) && wait >= 58) planMeal(w, n, m);
    else if (n.hidden === n.home) n.act = till("rest", m + wait - 32);
    else if (wait > 70) goHome(w, n, dur("rest", wait - 45));
    else return goPier(w, n, m, dock);
    return true;
  }
  if (n.hunger >= 26 && !(n.mealMask & 1) && wait >= 16 && vendorAt(w, "ilyas") && n.money >= 1.25 && !w.spots["c.simit"]) {
    if (goSpot(w, n, "c.simit", dur("buySimit", 2))) return true;
  }
  return goPier(w, n, m, dock);
}

function goPier(w: World, n: Npc, m: number, dock: number): boolean {
  const s = freeSpot(w, n, "wait");
  return !!s && goSpot(w, n, s, till("waitFerry", dayOf(m) * DAY + dock + 7));
}

/** Called over for a game on the pitch: drop what they were doing (if it can be dropped) and come and play. */
export function joinGame(w: World, n: Npc, minutes: number): boolean {
  const busy = ["sleep", "work", "workHidden", "eat", "homeMeal", "waitFerry", "waitTram", "ride", "play"];
  if (n.hidden === "away" || n.tram || w.convo?.npc === n.id || busy.includes(n.act.type) || busy.includes(n.goal?.type ?? "") || (n.flu ?? 0) > minuteOf(w)) return false;
  release(w, n);
  const s = freeSpot(w, n, "pitch");
  return !!s && goSpot(w, n, s, dur("play", minutes));
}

/** Called over by a friend: drop what can be dropped, take a free place of that kind and settle there. */
export function callOver(w: World, n: Npc, spotType: string, act: string, minutes: number): boolean {
  const busy = ["sleep", "work", "workHidden", "waitFerry", "ride"];
  if (n.hidden === "away" || n.tram || w.convo?.npc === n.id || busy.includes(n.act.type) || busy.includes(n.goal?.type ?? "")) return false;
  const s = freeSpot(w, n, spotType);
  if (!s) return false;
  release(w, n);
  return goSpot(w, n, s, dur(act, minutes));
}

/** Asked round to somebody's flat: the same, but to the place kept for a guest there. */
export function visitHome(w: World, n: Npc, home: string, minutes: number): boolean {
  const busy = ["sleep", "work", "workHidden", "waitFerry", "ride"];
  if (n.hidden === "away" || n.tram || w.convo?.npc === n.id || busy.includes(n.act.type) || busy.includes(n.goal?.type ?? "") || w.spots[`${home}.misafir`]) return false;
  release(w, n);
  return goSpot(w, n, `${home}.misafir`, dur("visit", minutes));
}

/** Asked to an evening at somebody's place: to a spot of their own in the room, for as long as it lasts. */
export function comeOver(w: World, n: Npc, x: number, y: number, minutes: number): boolean {
  const busy = ["sleep", "work", "workHidden", "waitFerry", "ride", "nobet"],
    m = minuteOf(w);
  if (n.hidden === "away" || n.tram || w.convo?.npc === n.id || busy.includes(n.act.type) || busy.includes(n.goal?.type ?? "") || (n.flu ?? 0) > m || (n.hurt ?? 0) > m) return false;
  release(w, n);
  return goTo(w, n, x, y, dur("visit", minutes), true);
}

/** Sent to stand somewhere in the evening by whoever they work for: only if nothing of their own is in the way. */
export function postAt(w: World, n: Npc, x: number, y: number, minutes: number): boolean {
  const busy = ["sleep", "work", "workHidden", "waitFerry", "ride", "visit", "nobet"],
    m = minuteOf(w);
  if (n.hidden === "away" || n.tram || w.convo?.npc === n.id || busy.includes(n.act.type) || busy.includes(n.goal?.type ?? "") || (n.flu ?? 0) > m || (n.hurt ?? 0) > m || n.hunger >= 62) return false;
  release(w, n);
  return goTo(w, n, x, y, dur("nobet", minutes), true);
}

export function decide(w: World, n: Npc, m: number): void {
  release(w, n);
  const tod = todOf(m),
    dow = dowOf(m);
  if (n.mealDay !== dayOf(m)) {
    n.mealDay = dayOf(m);
    n.mealMask = 0;
  }
  if (inWindow(tod, n.bed, n.wake)) return goHome(w, n, till("sleep", m + ((n.wake - tod + DAY) % DAY || DAY)));
  // down with the flu, or knocked down: at home, in bed or at the table, until it passes
  if ((n.flu ?? 0) > m || (n.hurt ?? 0) > m) return goHome(w, n, n.hunger >= 45 ? dur("homeMeal", 20) : dur("rest", 60));
  const j = n.job;
  let soon = 0,
    way = 12;
  if (j && j.kind !== "commute") {
    const left = shift(j, tod, dow);
    soon = left ? 0 : untilShift(j, tod, dow);
    if (j.spot === "w.dk") {
      // whoever stands behind the player's counter eats there, between two customers
      if (left > 0) {
        if (n.hunger >= 34) n.hunger = 14;
        return goWork(w, n, m, left);
      }
      // ... and stays at home of a morning until it is time to set off, however far away they live
      const s = SPOTS["w.dk"];
      way = Math.round(Math.max(12, Math.min(85, 6 + (Math.abs(n.x - s.x) + Math.abs(n.y - s.y)) / (n.speed * TPM))));
      if (soon > way && n.hidden === n.home) return goHome(w, n, n.hunger >= 26 ? dur("homeMeal", Math.min(20, soon - way)) : dur("rest", Math.min(40, soon - way)));
    }
    if (n.hunger < 62) {
      if (left > 0) {
        const slot = mealSlot(tod);
        if (slot >= 0 && n.hunger >= MEALS[slot][2] + 6 && !(n.mealMask & (1 << slot))) return planMeal(w, n, m);
        return goWork(w, n, m, left);
      }
      // nearly time: set off now and open up a few minutes early
      if (soon > 0 && soon <= way) return goWork(w, n, m, soon + ((j.end - j.start + DAY) % DAY));
    }
  }
  if (n.hunger >= 62) planMeal(w, n, m);
  else if (j?.kind === "commute" && planCommute(w, n, m)) return;
  else {
    const slot = mealSlot(tod);
    if (slot >= 0 && n.hunger >= MEALS[slot][2] && !(n.mealMask & (1 << slot))) planMeal(w, n, m);
    else planLeisure(w, n, m);
  }
  if (soon > 0) {
    // whatever was chosen must end in time to walk to work
    const limit = Math.max(2, soon - way + 4);
    if (n.goal) {
      if (n.goal.data !== undefined && n.goal.data > limit) n.goal.data = limit;
    } else if (n.act.type !== "sleep" && n.act.until > m + limit) n.act.until = m + limit;
  }
}

export function npcTick(w: World, n: Npc, rain: boolean, winter = false): void {
  if (n.pi >= n.path.length || n.hidden) return;
  if (w.convo && w.convo.npc === n.id) return;
  const tx = n.path[n.pi],
    ty = n.path[n.pi + 1];
  const dx = tx - n.x,
    dy = ty - n.y,
    d = Math.sqrt(dx * dx + dy * dy),
    // on the pitch they run after the ball, not stroll
    step = n.speed * (rain && !isSheltered(n.x, n.y) ? 1.18 : 1) * (winter ? 1.07 : 1) * (n.goal?.type === "play" && n.x > 106 ? 2.3 : n.goal?.type === "kacis" ? 2.6 : 1) * (n.rides ? 2.1 : 1);
  if (n.rides && (w.player.on !== null || w.taksi?.st === "tasir")) {
    const s = d > step ? step / d : 1;
    if (courierWaits(w, n, n.x + dx * s, n.y + dy * s, d > step ? Math.atan2(dy, dx) : Math.atan2(n.fy, n.fx))) return;
  }
  if (d <= step) {
    n.x = tx;
    n.y = ty;
    n.pi += 2;
    if (n.pi >= n.path.length && n.goal) startAct(w, n, n.goal, minuteOf(w));
  } else {
    n.x += (dx / d) * step;
    n.y += (dy / d) * step;
    n.fx = dx / d;
    n.fy = dy / d;
  }
}

export function npcMinute(w: World, n: Npc, m: number): void {
  if (n.hidden === "away") return;
  const asleep = n.act.type === "sleep";
  n.hunger = Math.min(100, n.hunger + (asleep ? 0.022 : 0.075));
  if (moving(n)) return;
  if (w.convo && w.convo.npc === n.id) return;
  if (n.tram && (n.act.type === "waitTram" || n.act.type === "ride")) return tramStep(w, n, m);
  // feeling the flu coming on out of doors: whatever it was can wait, home
  if (((n.flu ?? 0) > m || (n.hurt ?? 0) > m) && n.hidden === null && !n.tram) return decide(w, n, m);
  // on the pitch nobody stands still: run to where the ball is going
  if (n.act.type === "play" && m < n.act.until && rnd(w) < 0.6) {
    const until = n.act.until;
    release(w, n); // the place they took at kick-off is free again; otherwise eight runs filled the pitch for good
    if (goTo(w, n, 107.5 + rnd(w) * 9, 15.2 + rnd(w) * 5.6, till("play", until))) return;
  }
  // caught out by the rain: nobody sits it out on a bench, on the terrace or over a fishing line
  if (n.hidden === null && isRaining(w, m) && m < n.act.until - 2 && RAINED_OFF.has(n.act.type) && !isSheltered(n.x, n.y)) n.act.until = m + 2;
  if (asleep && n.hunger >= 66) n.hunger = 24; // a midnight snack from the fridge
  if (n.act.type === "fish" && rnd(w) < 0.006) {
    const what = pick(w, ["bir istavrit", "iki istavrit", "bir çinekop", "koca bir lüfer", "bir izmarit"]);
    // a big one is news; of the small ones the street hears now and then
    if (what.startsWith("koca") || hash(w.seed ^ hashStr(n.id), m, 6211) < 0.4) say(w, m, `${n.title} rıhtımda ${what} tuttu.`);
  }
  if (m < n.act.until) {
    const calm = n.act.type === "eat" || n.act.type === "homeMeal" || asleep || n.act.type === "waitFerry";
    if (n.hunger < 66 || calm) return;
  }
  const chat = inChat(w, n.id);
  if (chat && n.hunger < 66) {
    n.act.until = chat.until;
    return;
  }
  decide(w, n, m);
}

/** The conversation somebody is in, if any. */
function inChat(w: World, id: string): World["chats"][number] | undefined {
  for (const c of w.chats) if (c.a === id || c.b === id) return c;
  return undefined;
}
/** What people give up when the rain comes on and they have no roof over them. */
const RAINED_OFF = new Set(["sit", "tea", "fish", "feed", "watch"]);
const CHATTY = new Set(["tea", "sit", "idle", "watch", "fish", "feed", "waitFerry", "waitTram", "browse", "work", "busk", "pazar", "nobet", "visit", "dukkan"]);

/** Where one of two has come later, what becomes of their talk is drawn apart: nobody else's luck hangs on it (see Npc.rg). */
const newer = (a: Npc, b: Npc): boolean => a.rg !== undefined || b.rg !== undefined;
const between = (w: World, a: Npc, b: Npc, m: number, k: number, lo: number, hi: number): number => (newer(a, b) ? lo + Math.floor(hash(w.seed ^ hashStr(a.id + b.id), m, k) * (hi - lo + 1)) : rint(w, lo, hi));
/** Two who have fallen out: when they do stop beside each other it is not to chat. */
export const feuding = (a: Npc, b: Npc): boolean => (a.rel[b.id] ?? 0) <= -20;
export function chatMinute(w: World, m: number): void {
  for (let i = w.chats.length - 1; i >= 0; i--) {
    const c = w.chats[i];
    const a = w.npcs.find((n) => n.id === c.a),
      b = w.npcs.find((n) => n.id === c.b);
    if (!a || !b) {
      w.chats.splice(i, 1); // someone left the neighbourhood mid-sentence
      continue;
    }
    const broken = !visible(a) || !visible(b) || moving(a) || moving(b) || w.convo?.npc === a.id || w.convo?.npc === b.id;
    if (m < c.until && !broken) continue;
    if (!broken && !feuding(a, b)) {
      a.rel[b.id] = Math.min(100, (a.rel[b.id] ?? 0) + 2);
      b.rel[a.id] = Math.min(100, (b.rel[a.id] ?? 0) + 2);
      pass(w, a, b);
    }
    a.chatCd = m + between(w, a, b, m, 1, 15, 45);
    b.chatCd = m + between(w, a, b, m, 2, 15, 45);
    w.chats.splice(i, 1);
  }
  const free: Npc[] = [];
  for (const n of w.npcs) if (visible(n) && n.chatCd <= m && !moving(n) && CHATTY.has(n.act.type) && w.convo?.npc !== n.id && !inChat(w, n.id)) free.push(n);
  if (free.length < 2) return;
  const taken = new Set<string>();
  for (let i = 0; i < free.length; i++) {
    const a = free[i];
    if (taken.has(a.id)) continue;
    for (let k = i + 1; k < free.length; k++) {
      const b = free[k];
      const dx = a.x - b.x,
        dy = a.y - b.y;
      if (dx * dx + dy * dy > 3.3 || taken.has(b.id) || roomAt(Math.floor(a.x), Math.floor(a.y)) !== roomAt(Math.floor(b.x), Math.floor(b.y))) continue;
      if ((newer(a, b) ? hash(w.seed ^ hashStr(a.id + b.id), m, 5) : rnd(w)) > 0.2 * (a.social + b.social)) continue;
      w.chats.push({ a: a.id, b: b.id, start: m, until: m + between(w, a, b, m, 6, 5, 14), seed: between(w, a, b, m, 7, 0, 999999), topic: between(w, a, b, m, 8, 0, 9) });
      taken.add(a.id).add(b.id);
      for (const [p, q] of [[a, b], [b, a]] as [Npc, Npc][]) {
        const s = p.act.spot ? SPOTS[p.act.spot] : null;
        if (s?.sit) continue;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        p.fx = (q.x - p.x) / d;
        p.fy = (q.y - p.y) / d;
      }
      break;
    }
  }
}
