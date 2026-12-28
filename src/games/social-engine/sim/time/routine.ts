// The day as the player would have it. They say once when to get up, what to work at, how to eat, when to train and what an
// evening is for; from then on the character can go by it. Nobody lives this life by magic: every step is walked, every
// word is said, every lira is paid through the very doors a player's own hand would use (`doors` below), and at the same
// pace. So a week that is let go by and a week played by hand follow the same rules, because they are the same rules.
//
// No dice are thrown here. Where one evening should differ from the next, the date and the seed decide (`hash`), so that
// living by the routine does not change what the street rolls for itself.
import { evdenUzak } from "../yer.ts";
import type { Chore, Convo, Npc, Player, Routine, World } from "../../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, inWindow, minuteOf, todOf } from "../../core/time.ts";
import { ekmekSaati, evdeKal } from "../../core/genelge.ts";
import { hash } from "../../core/rng.ts";
import { r2 } from "../../core/money.ts";
import { SERVICES, SPOTS, STROLL, W, buildingById, homeOfTier, homeSpots, isOpen, roomAt } from "../../world/district.ts";
import { ITEMS } from "../../world/people.ts";
import { findPath, wayTo } from "../path.ts";
import { BUCKET, evSahibi, findTarget, interact, priceFor, talkChoose, talkEnd, talkStart, wantsRunner } from "../player.ts";
import { clash } from "./agenda.ts";
import { bestWay, engaged, momentAct, nextCall, workDo, workStop } from "../work/career.ts";
import { readAtHome } from "../work/school.ts";
import { handIn, hasTool, sitDown } from "../work/orders.ts";
import { craftOf } from "../../world/work/orders.ts";
import { schoolOf } from "../../world/work/schools.ts";
import { serviceAct, serviceView } from "../services.ts";
import { vardir as disBos } from "../play/dis.ts";
import { answer, canDo, gigStop, hasNumber, open, renewPlan, rentByPhone, takeGig, wayOf } from "../phone.ts";
import { COAL_DAY, COAL_ORDERS, FLU_CURE, hasFlu, heatingSeason, usesStove } from "./winter.ts";
import { DRILL, GROCERY_MAX, GROCERY_MEALS, PITCH, pitchOpen } from "../street/selvili.ts";
import { KAHVE } from "../play/leisure.ts";
import { gidilir, iceride } from "../play/mekan.ts";
import { mekanBul } from "../../world/areas/index.ts";
import { atHome, CRAFT_TOOLS, FURN } from "../family/house.ts";
import { wired } from "../body/vice.ts";
import { rideOf } from "../street/wheels.ts";
import { clean, handWash } from "../body/wear.ts";
import { isRaining, moving, visible } from "../people/npc.ts";
import { isWinter, sunset } from "../../core/season.ts";
import { calisWhy as idmanWhy, salonAcik } from "../body/govde.ts";
import { geriGidecek, kendiGecesi, kutupAcik, okunacak, raftaki } from "../play/gezi.ts";
import { EVDE, calisWhy, resimWhy } from "../play/hobi.ts";
import type { HobiId } from "../../world/play/hobi.ts";
import { adaylar, yazWhy } from "../play/zanaat.ts";
import { istekYol } from "../body/heves.ts";
import { hasTrait } from "../rpg.ts";
import { doTonight, tonight } from "../family/child.ts";
import { errandThere, overdue } from "../body/clinic.ts";
import { fasting } from "./days.ts";
import { kapida } from "./donem.ts";

export { emptyRoutine } from "../bare.ts";

// ---- the doors ------------------------------------------------------------------------------------------------------
/** (Looked up when one is opened: what is behind some of them comes after the first screen.) */
const doors = () => ({ doTonight, interact, talkStart, talkChoose, talkEnd, serviceAct, answer, takeGig, rentByPhone, renewPlan, workDo, momentAct, handWash, readAtHome, sitDown, handIn });
type Doors = ReturnType<typeof doors>;
type Door = keyof Doors;
let hung: Doors | null = null;
const doorAt = (k: Door): ((...a: unknown[]) => unknown) => (hung ??= doors())[k] as (...a: unknown[]) => unknown;
/** Whoever wants to know what the routine does as it does it: the story of the days, and the test that does it all again by hand. */
export const watch: { door: ((w: World, k: Door, args: unknown[]) => void) | null; purse: ((heading: string, by: number) => void) | null } = { door: null, purse: null };
const purse = (p: Player): number => p.money + p.fin.bank;
function door<K extends Door>(w: World, heading: string, k: K, ...args: Parameters<Doors[K]> extends [World, ...infer R] ? R : never): ReturnType<Doors[K]> {
  watch.door?.(w, k, args);
  // what the other side of the door writes down itself (a tip, a bill, a rent) is not written down twice
  const tell = watch.purse;
  let told = 0;
  if (tell) watch.purse = (h, v): void => {
    told += v;
    tell(h, v);
  };
  const before = purse(w.player),
    out = doorAt(k)(w, ...args),
    by = purse(w.player) - before - told;
  watch.purse = tell;
  if (Math.abs(by) > 0.004) tell?.(heading, by);
  return out as ReturnType<Doors[K]>;
}
/** The doors by name, for doing again what was done. */
export const doorOfName = (k: string): ((...a: unknown[]) => unknown) => doorAt(k as Door);

// ---- what a word and a look take ----------------------------------------------------------------------------------------
/** Ticks between two things said: about what it takes a person to read a line and press. */
const BEAT = 34;
const npc = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
const atCounter = (n: Npc): boolean => n.act.type === "work" && !n.hidden && !moving(n);
const dist = (p: { x: number; y: number }, x: number, y: number): number => Math.abs(p.x - x) + Math.abs(p.y - y);
const daily = (r: Routine, k: string, day: number): boolean => r.f[k] === day;
/** Whether something that did not work out may be tried again. */
const again = (r: Routine, k: string, m: number): boolean => (r.f[`x:${k}`] ?? 0) <= m;
const giveUp = (r: Routine, k: string, until: number): void => void (r.f[`x:${k}`] = until);
/** Something that differs from day to day without a die: 0 up to 1. */
const whim = (w: World, m: number, k: number): number => hash(w.seed ^ (dayOf(m) * 7919), k, 41);

/** One step towards a place. 1: there; 0: on the way; −1: there is no getting there. */
function go(w: World, c: Chore, x: number, y: number): 1 | 0 | -1 {
  const p = w.player;
  if (p.on !== null) {
    // whatever is being driven is stopped and left: the routine is walked
    p.mx = p.my = 0;
    if ((rideOf(w)?.v ?? 0) < 1.5) door(w, "", "interact");
    return 0;
  }
  if (p.seat) {
    door(w, "", "interact");
    return 0;
  }
  const dx = x - p.x,
    dy = y - p.y;
  if (dx * dx + dy * dy < 0.09) {
    c.still = 0;
    return 1;
  }
  // the way is found once and kept until it has been walked, or whoever it leads to has moved on
  const cell = Math.floor(y) * W + Math.floor(x),
    cx = Math.floor(p.x),
    cy = Math.floor(p.y);
  if (!c.way || c.to !== cell) {
    c.way = findPath(p.x, p.y, x, y);
    c.to = cell;
  }
  while (c.way.length && Math.floor(c.way[0]) === cx && Math.floor(c.way[1]) === cy) c.way.splice(0, 2);
  const on = c.way.length > 2;
  p.mx = (on ? c.way[0] : x) - p.x;
  p.my = (on ? c.way[1] : y) - p.y;
  p.run = p.energy > 12 && (Math.abs(dx) + Math.abs(dy) > 9 || (p.run && Math.abs(dx) + Math.abs(dy) > 3));
  if (Math.abs(p.x - (c.lx ?? -9)) + Math.abs(p.y - (c.ly ?? -9)) > 0.01) {
    c.still = 0;
    c.lx = p.x;
    c.ly = p.y;
  } else if ((c.still = (c.still ?? 0) + 1) % 12 === 0) {
    c.way = undefined; // against something: look for the way again from here
    if (c.still >= 36) {
      c.still = 0;
      return -1;
    }
  }
  return 0;
}
/** Catch up with somebody and open a conversation. 1: talking; 0: on the way; −1: they are not to be had. */
function reach(w: World, c: Chore, n: Npc | undefined): 1 | 0 | -1 {
  const p = w.player;
  if (!n || n.hidden) return -1;
  if ((n.x - p.x) ** 2 + (n.y - p.y) ** 2 < 1.6 && !p.seat && p.on === null) {
    p.mx = p.my = 0;
    if (door(w, "", "talkStart", n.id)) {
      c.t = w.tick + BEAT;
      return 1;
    }
  }
  const at = go(w, c, n.x, n.y);
  return at === 1 ? (door(w, "", "talkStart", n.id) ? 1 : 0) : at;
}
const has = (o: Convo, id: string): boolean => o.opts.some((q) => q.id === id);
/** Say the first of these that is on offer, or take leave. True once the conversation is over. */
function say(w: World, c: Chore, heading: string, ...ids: (string | false | undefined)[]): boolean {
  const o = w.convo;
  if (!o) return true;
  if (w.tick < (c.t ?? 0)) return false;
  c.t = w.tick + BEAT;
  const id = ids.find((q): q is string => !!q && has(o, q));
  door(w, id ? heading : "", "talkChoose", id ?? (has(o, "bye") ? "bye" : o.opts[0]?.id ?? "bye"));
  if (w.convo && !id && !has(w.convo, "bye") && !w.convo.opts.length) door(w, "", "talkEnd");
  return !w.convo;
}
/** Buy the first of these that there is, once, and take leave. (The word that is waited for before anything is said does not count as said.) */
function buy(w: World, c: Chore, heading: string, ...ids: string[]): boolean {
  if (w.tick < (c.t ?? 0)) return false;
  const done = say(w, c, heading, ...(c.n ? [] : ids));
  c.n = 1;
  return done;
}
/** Somebody spoke first: a guest at the door, a policeman at the kerb. */
function answerBack(w: World, r: Routine): void {
  const o = w.convo!,
    c = (r.at ??= { k: "laf", st: 0, until: minuteOf(w) + 20 });
  if (c.t === undefined || c.t > w.tick + BEAT) c.t = w.tick + BEAT;
  if (o.opts.some((q) => q.id.startsWith("yol:"))) say(w, c, "trafik", "yol:evrak", "yol:ode", o.opts.find((q) => q.id.startsWith("yol:"))!.id);
  else say(w, c, "misafir", "misafir:cay", "misafir:yemek", "misafir:plak", "small");
}

// ---- where things are ---------------------------------------------------------------------------------------------------
const near = <T extends { x: number; y: number }>(p: Player, list: T[]): T | undefined => {
  let best: T | undefined,
    bd = 1e9;
  for (const q of list) {
    const d = dist(p, q.x, q.y);
    if (d < bd) {
      bd = d;
      best = q;
    }
  }
  return best;
};
/** Somewhere to stand from which a thing can be reached. */
function beside(w: World, x: number, y: number, skip = 0): [number, number] | null {
  const p = w.player;
  for (const [dx, dy] of [[0, 1], [0.6, 1], [1, 0], [-1, 0], [1, 1], [-1, 1], [0, -1], [0, 0.6]]) {
    const cx = Math.floor(x + dx) + 0.5,
      cy = Math.floor(y + dy) + 0.5;
    if ((Math.floor(p.x) === Math.floor(cx) && Math.floor(p.y) === Math.floor(cy)) || wayTo(p.x, p.y, cx, cy).length) {
      if (skip-- <= 0) return [cx, cy];
    }
  }
  return null;
}
const service = (p: Player, id: string): { x: number; y: number } | undefined => near(p, SERVICES.filter((s) => s.id === id));
/** Whether this quarter has such a door: what it has not is kept off the map. */
const varMi = (p: Player, id: string): boolean => (service(p, id)?.x ?? -1) >= 0;
/** What can be eaten now, and from whom: the dearest dish that fits the purse for one who eats out, the most for the money otherwise. */
function table(w: World, fine: boolean): { n: Npc; id: string } | null {
  const p = w.player;
  let best: { n: Npc; id: string } | null = null,
    top = -1e9;
  for (const n of w.npcs) {
    if (!n.job?.sells || !atCounter(n)) continue;
    for (const id of n.job.sells) {
      const i = ITEMS[id];
      if (i.hunger > -20 || (i.cold && !heatingSeason(minuteOf(w)))) continue;
      const cost = priceFor(n, id, p, w);
      if (cost > p.money) continue;
      const v = (fine ? -i.hunger : (-i.hunger / cost) * 3) - dist(p, n.x, n.y) * 0.35;
      if (v > top) {
        top = v;
        best = { n, id };
      }
    }
  }
  return best;
}
const grocer = (w: World): Npc | undefined => near(w.player, w.npcs.filter((n) => atCounter(n) && (/^w\.bakkal/.test(n.job?.spot ?? "") || /^w\.pazar[13]$/.test(n.job?.spot ?? ""))));
const chore = (k: string, m: number, minutes: number, more: Partial<Chore> = {}): Chore => ({ k, st: 0, until: m + minutes, ...more });

// ---- what comes next --------------------------------------------------------------------------------------------------------
export const working = (r: Routine, m: number): boolean => r.work.k !== "yok" && !!(r.work.days & (1 << dowOf(m))) && todOf(m) >= r.work.from && todOf(m) < r.work.to;
export const abed = (r: Routine, m: number): boolean => inWindow(todOf(m), r.bed, r.wake);

/** Everybody stays in just now, or will before one is back (core/genelge.ts); and whether bread can still be walked to. */
const evde = (m: number): boolean => evdeKal(m) || evdeKal(m + 20);
const ekmeksiz = (m: number): boolean => evde(m) && !(ekmekSaati(m) && ekmekSaati(m + 20));
function next(w: World, r: Routine, m: number): Chore {
  const p = w.player,
    tod = todOf(m),
    day = dayOf(m),
    ph = p.phone;
  if ((abed(r, m) || p.energy < 9) && again(r, "uyku", m) && !wired(p)) return chore("uyku", m, 150);
  if (r.invite !== "sor")
    for (const q of [...ph.msgs]) {
      if (q.kind !== "davet" || !open(w, q)) continue;
      const no = ph.meets.some((t) => t.who === q.from) || clash(w, q.n!) || inWindow(todOf(q.n! + 45), r.bed, r.wake);
      door(w, "", "answer", q.id, r.invite === "git" && !no ? "gel" : "yok");
    }
  // a promise goes before everything but sleep
  for (const t of ph.meets) {
    const far = Math.ceil(dist(p, t.x, t.y) / 3.2) + 6;
    if (m >= t.m - far - 8 && m < t.m + 95 && again(r, `soz:${t.who}`, m)) return chore("soz", m, 130, { who: t.who });
  }
  // whoever is their own boss has nobody to ask for an hour off, and so never has one: ten days late for the doctor, the shutter goes up after
  const first = !!p.shop && r.pays && dowOf(m) < 6 && tod < hm(18, 40) && again(r, "hekim", m) && overdue(w, m);
  if (first && tod >= hm(8, 55)) return chore("hekim", m, 80);
  // then the post, or whoever has asked to see the player about one
  if (!first) {
    const at = callAt(w);
    if (at && m >= at.m - at.far - 14 && m < at.m + 80 && again(r, "mesai", m)) return chore("mesai", m, 170);
  }
  const g = ph.gig;
  if (g && (g.kind !== "vardiya" || m >= freeUntil(w) - 8) && again(r, "is", m)) return chore("is", m, 170, { n: g.id });
  if (p.errand && again(r, "emanet", m)) return chore("teslim", m, 60, { who: p.errand.to });
  // money in the bank feeds nobody: some of it is drawn before the pocket is empty
  const kal = ekmeksiz(m);
  if (p.money < 30 && p.fin.bank >= 40 && !p.fin.icra && !kal && again(r, "atm", m)) return chore("atm", m, 80);
  // before an evening or a day at home something is put by for it
  if (!kal && (evde(m) || evdeKal(m + 200)) && (p.inv.erzak ?? 0) < 2 && p.money >= 40 && again(r, "erzak", m) && grocer(w)) return chore("erzak", m, 60);
  // away from Daramcık nobody stands at a counter on a Sunday: the day before, two suppers' worth is carried home
  if (w.place && dowOf(m) === 5 && tod >= hm(13) && (p.inv.erzak ?? 0) < 3 && p.money >= 40 && again(r, "erzak", m) && grocer(w)) return chore("erzak", m, 60);
  // hungry: at mealtimes a little sooner
  const meal = inWindow(tod, hm(12), hm(14)) || inWindow(tod, hm(18, 30), hm(20, 30)) || inWindow(tod, hm(7), hm(9));
  if (p.hunger >= (fasting(w, m) ? 93 : meal ? 46 : 62) && again(r, "ye", m)) {
    if (r.food === "ev" || evde(m) || (w.place && (p.inv.erzak ?? 0) > 0 && !table(w, false))) {
      if ((p.inv.erzak ?? 0) > 0) return chore("pisir", m, 70);
      if (again(r, "erzak", m) && p.money >= 40 && !kal && grocer(w)) return chore("erzak", m, 60);
    }
    // whoever has nothing in the house and can wait for the morning waits
    if (!(kal && p.hunger < 90) && table(w, r.food === "disari")) return chore("ye", m, 60);
    giveUp(r, "ye", m + 15);
  }
  if ((p.cold ?? 0) >= 60 && p.money >= 1.5 && !kal && again(r, "isin", m)) return chore("isin", m, 60);
  if (r.pays && !kal) {
    const due = seeTo(w, r, m);
    if (due) return due;
  }
  if (working(r, m) && p.energy >= 15 && again(r, "mola", m)) {
    const c = work(w, r, m);
    if (c) return c;
    giveUp(r, "mola", m + 25); // nothing to be had just now
  }
  if (r.sport.k !== "yok" && r.sport.days & (1 << dowOf(m)) && !daily(r, "spor", day) && (!evde(m) || (r.sport.k === "halter" && p.house.items.some((i) => i.k === "halter"))) && again(r, "spor", m)) {
    const c = train(w, r, m);
    if (c) return c;
  }
  return leisure(w, r, m);
}

/** The next thing with a door and an hour, and how long the way there takes. */
function callAt(w: World): { m: number; far: number; x: number; y: number } | null {
  const q = nextCall(w);
  return q && { ...q, far: Math.ceil(dist(w.player, q.x, q.y) / 3.2) + 4 };
}
/** Until when the character is their own master: the next promise or shift, less the way there. */
function freeUntil(w: World): number {
  const p = w.player,
    g = p.phone.gig;
  let t = 1e12;
  for (const q of p.phone.meets) t = Math.min(t, q.m - Math.ceil(dist(p, q.x, q.y) / 3.2) - 6);
  const at = callAt(w);
  if (at) t = Math.min(t, at.m - at.far - 14);
  if (g?.kind === "vardiya") t = Math.min(t, g.start! - Math.ceil(dist(p, g.stops[0].x, g.stops[0].y) / 3.2) - 12);
  return t;
}
/** The same for days that are only told of (sim/time/years.ts): what would take a walk is done at its own counter without one. */
export function affairs(w: World, m: number): void {
  const p = w.player,
    r = p.routine;
  // rent is paid out of whichever pocket has it
  if (p.rent.owed && p.fin.bank < p.rent.owed && p.money + p.fin.bank >= p.rent.owed) {
    const by = r2(p.rent.owed - p.fin.bank);
    p.money = r2(p.money - by);
    p.fin.bank = r2(p.fin.bank + by);
  }
  for (let i = 0; i < 4; i++) {
    const c = seeTo(w, r, m);
    if (!c) return;
    if (c.k === "ilac") door(w, "sağlık", "serviceAct", "eczane", hasFlu(p, m) && !p.body.fluMed ? "grip" : "cure", 0);
    if (c.k === "hekim") door(w, "sağlık", "serviceAct", "saglik", errandThere(w, m), 0);
    if (c.k === "yika") clean(p);
    if (c.k === "erzak") p.inv.erzak = Math.max(p.inv.erzak ?? 0, 4); // the shopping is in the month's own figures
    giveUp(r, c.k, m + 600);
    if (p.held === "hekim" || p.held === "cocuk") Object.assign(p, { held: null, sleepUntil: 0 });
  }
}
/** Bills, rent, medicine, coal, the larder: what a careful person sees to in passing. */
function seeTo(w: World, r: Routine, m: number): Chore | null {
  const p = w.player,
    tod = todOf(m),
    ph = p.phone;
  if (ph.plan <= m && purse(p) > 60 && again(r, "paket", m)) {
    door(w, "telefon", "renewPlan");
    giveUp(r, "paket", m + 600);
  }
  if (p.rent.owed && again(r, "kira", m)) {
    const month = Math.min(p.rent.owed, p.home.rent || p.rent.owed);
    if (p.fin.bank >= month) {
      door(w, "kira", "rentByPhone");
      giveUp(r, "kira", m + 30);
    } else if (p.money >= month && tod >= hm(9) && tod < hm(21)) {
      const lady = npc(w, evSahibi(w));
      if (lady && !lady.hidden) return chore("kira", m, 90, { who: lady.id });
      giveUp(r, "kira", m + 20);
    }
  }
  if ((p.gas ?? 0) > 0 && purse(p) >= p.gas! + 20 && again(r, "gaz", m)) {
    door(w, "gaz", "serviceAct", "hayat", "gaz", 0);
    giveUp(r, "gaz", m + 600);
  }
  if (usesStove(p) && tod >= hm(8) && tod < hm(20) && (p.coal ?? 0) < COAL_DAY * 3 && heatingSeason(m + 2 * DAY) && again(r, "komur", m)) {
    const keep = p.rent.owed ? p.rent.owed : 40,
      o = [...COAL_ORDERS].reverse().find((q) => q.kg <= 250 && p.money >= q.price + keep);
    if (o) door(w, "kömür", "serviceAct", "hayat", `komur:${o.kg}`, 0);
    giveUp(r, "komur", m + (o ? 60 : 300));
  }
  if (hasFlu(p, m) && !p.body.fluMed && p.money >= FLU_CURE && tod >= hm(8, 30) && tod < hm(19) && again(r, "ilac", m)) return chore("ilac", m, 60);
  if ((!working(r, m) || overdue(w, m)) && tod >= hm(9) && tod < hm(18, 40) && again(r, "hekim", m)) {
    if (errandThere(w, m)) return chore("hekim", m, 80);
    giveUp(r, "hekim", m + 90);
  }
  if (p.closet.kir >= 40 && p.energy > 35 && !working(r, m) && again(r, "yika", m)) return chore("yika", m, 80);
  if (geriGidecek(w) && libraryOpen(w, m) && !working(r, m) && again(r, "kutup", m)) return chore("kutup", m, 100);
  if (r.food === "ev" && (p.inv.erzak ?? 0) <= 1 && (p.inv.erzak ?? 0) + GROCERY_MEALS <= GROCERY_MAX && p.money >= 45 && tod >= hm(8) && tod < hm(22) && !working(r, m) && again(r, "erzak", m) && grocer(w)) return chore("erzak", m, 60);
  return null;
}

/** The best offer on the board for somebody on foot: what it pays for the time it takes. */
function offer(w: World, r: Routine, m: number): number | null {
  const p = w.player;
  let best: number | null = null,
    top = 0.12;
  for (const g of p.phone.offers) {
    if (g.until < m || g.need || g.kind === "gece" || canDo(w, g)) continue;
    const end = g.kind === "vardiya" ? g.start! + g.mins : m,
      way = dist(p, g.stops[0].x, g.stops[0].y) + g.stops.slice(1).reduce((s, q, i) => s + Math.abs(q.x - g.stops[i].x) + Math.abs(q.y - g.stops[i].y), 0);
    // a shift must not eat into the night, nor stand a friend up
    if (g.kind === "vardiya" && (g.start! - m > 5 * 60 || p.energy < 45 || inWindow(todOf(end - 1), r.bed, r.wake) || inWindow(todOf(g.start!), r.bed, r.wake) || p.phone.meets.some((t) => t.m > g.start! - 60 && t.m < end + 20))) continue;
    if (g.kind === "vardiya" && engaged(w, g.start!, end)) continue;
    if (g.kind !== "vardiya" && (way / 2.6 + 12 > g.mins || m + way / 2.6 + 10 > freeUntil(w))) continue;
    const rate = g.pay / (g.kind === "vardiya" ? g.mins + 25 : way / 2.6 + 8);
    if (rate > top) {
      top = rate;
      best = g.id;
    }
  }
  return best;
}
function work(w: World, r: Routine, m: number): Chore | null {
  const p = w.player,
    tod = todOf(m),
    day = dayOf(m),
    k = r.work.k;
  if (k !== "balik" && !p.phone.gig) {
    const id = offer(w, r, m);
    if (id !== null) {
      door(w, "", "takeGig", id);
      const g = p.phone.gig as Player["phone"]["gig"];
      if (g && g.kind !== "vardiya") return chore("is", m, 170, { n: g.id });
    }
  }
  // a parcel is a reason to be out of doors; a market, a fish and a question are not
  if (evde(m)) return null;
  if (k === "cikar") {
    if (dowOf(m) === 1 && tod >= hm(7, 30) && tod < hm(9, 40) && p.done.marketDay !== day && p.energy >= 35 && freeUntil(w) - m > 290 && again(r, "pazar", m)) return chore("pazar", m, 70);
    if ((p.jobDay !== day || p.jobs < 5) && freeUntil(w) - m > 40 && again(r, "sor", m)) {
      const n = near(p, w.npcs.filter((q) => atCounter(q) && q.job?.kind === "vendor" && !daily(r, `sor:${q.id}`, day) && wantsRunner(w, q)));
      if (n) return chore("sor", m, 40, { who: n.id });
      giveUp(r, "sor", m + 45);
    }
  }
  if (k === "cikar" || k === "balik") {
    if (p.fish >= BUCKET || (p.fish > 0 && r.work.to - tod < 40)) {
      if (again(r, "sat", m) && w.npcs.some((n) => atCounter(n) && /^w\.balik/.test(n.job?.spot ?? ""))) return chore("sat", m, 45);
    }
    if (p.fish < BUCKET && freeUntil(w) - m > 30 && again(r, "olta", m)) return chore("olta", m, 100);
  }
  return null;
}
/** A standing rule and a wish for the day must find the same doors open. */
const libraryOpen = (w: World, m: number): boolean => kutupAcik(m) && !kapida(w, "kutup", m);
const canDrill = (w: World, m: number): boolean => {
  const tod = todOf(m), p = w.player;
  return varMi(w.player, "halisaha") && tod >= DRILL.from && tod < DRILL.to - DRILL.minutes && p.done.idmanDay !== dayOf(m) && p.energy >= DRILL.minEnergy && !(isWinter(m) && isRaining(w, m)) && !kapida(w, "halisaha", m);
};
const canPlay = (w: World, m: number): boolean => varMi(w.player, "halisaha") && pitchOpen(w, m) && w.player.energy >= PITCH.minEnergy && w.player.money >= PITCH.price + 10 && !kapida(w, "halisaha", m);
const gymPass = (p: Player, m: number): boolean => !!p.govde && (p.govde.uye > m || p.govde.f.gunluk === dayOf(m));
const gymOpen = (w: World, m: number): boolean => salonAcik(m) && !kapida(w, "salon", m) && (w.player.govde?.f.kov ?? 0) <= m;
function train(w: World, r: Routine, m: number): Chore | null {
  const p = w.player,
    k = r.sport.k;
  if (freeUntil(w) - m < 110) return null;
  if (k === "idman" && canDrill(w, m)) return chore("idman", m, 90);
  if (k === "mac" && canPlay(w, m)) return chore("mac", m, 90);
  if (k === "kosu" && p.energy >= 30 && !isRaining(w, m)) return chore("kosu", m, 70);
  if (k === "salon" && gymOpen(w, m) && !idmanWhy(w) && (gymPass(p, m) || p.money + p.fin.bank >= 20)) return chore("salon", m, 100);
  if (k === "halter" && p.energy >= 25) return p.house.items.some((i) => i.k === "halter") ? chore("esya", m, 90, { n: p.house.items.find((i) => i.k === "halter")!.id }) : p.energy >= 30 && !isRaining(w, m) ? chore("kosu", m, 70) : null;
  return null;
}
/** What stands at home for one's own hands (sim/play/hobi.ts), and the press each of them is given. */
const OWN: Record<string, string> = { saz: "elle:muzik", boya: "tuval", saksi: "sula", tezgahcik: "elle:tamir", daktilo: "cum", orgu: "elle:orgu" };
const HAND: Record<string, HobiId> = { saz: "muzik", boya: "resim", saksi: "bahce", tezgahcik: "tamir", daktilo: "yazi", orgu: "orgu" };
const own = (k: string): boolean => k in OWN;
/** A wish for a game, the counter it is played at, and what is pressed there, the first of them that can be (sim/play/dis.ts). */
const OYUNA: Record<string, [string, ...string[]]> = { masa: ["jeton", "bilardozar", "masa"], tenis: ["jeton", "teniszar", "duvar"], pota: ["pota", "tekezar", "sut"], kar: ["kar", "adam", "topu", "kizak"], luna: ["luna", "donme"] };
/** Why it is not for tonight: once a day is enough for whoever does it alone. */
function elWhy(w: World, k: string): string {
  const h = w.player.hobi,
    day = dayOf(minuteOf(w)),
    id = HAND[k];
  if (k === "saksi") return h?.saksi.some((s) => s && s.su < day) ? "" : "sulandı";
  if (k === "boya") return h?.f["g:resim"] === day ? "bugünlük oldu" : resimWhy(w);
  // wool is bought by whoever knows what it is to be; what is on the needles already goes on by itself
  if (k === "orgu" && !w.player.zanaat?.sis) return "şişler boş";
  // whoever is out can still make up their mind to go home for it
  const why = h?.f[`g:${id}`] === day ? "bugünlük oldu" : k === "daktilo" ? yazWhy(w) : calisWhy(w, id);
  return why === EVDE ? "" : why;
}
/** An hour to oneself. What it is spent on goes round, so that no two evenings are quite the same. */
function leisure(w: World, r: Routine, m: number): Chore {
  const p = w.player,
    tod = todOf(m),
    day = dayOf(m),
    turn = Math.floor(whim(w, m, Math.floor(tod / 45)) * 100),
    late = tod >= hm(22) || tod < hm(7);
  const talk = (): Chore | null => {
      // a word or two before work, the rest of them when the day is done
      if (late || !again(r, "dost", m) || (r.f.lafDay === day ? (r.f.laf ?? 0) : 0) >= (tod < hm(12) ? 2 : 6)) return null;
      const n = friend(w, r, m);
      return n ? chore("dost", m, 45, { who: n.id }) : null;
    },
    idle = freeUntil(w) - m,
    tea = (): Chore | null => (idle > 95 && varMi(p, "kahve") && tod >= KAHVE.open && tod < KAHVE.close - 60 && !kapida(w, "kahve", m) && !evdeKal(m + 130) && p.money >= 8 && !daily(r, "kahve", day) && again(r, "kahve", m) ? chore("kahve", m, 120) : null),
    shore = (): Chore | null => (!isRaining(w, m) && !isWinter(m) && !late && again(r, "bank", m) ? chore("bank", m, 60, { n: 25 + (turn % 25) }) : null),
    thing = (): Chore | null => {
      const list = p.house.items.filter((i) => FURN[i.k].use && i.k !== "halter" && !daily(r, `yok:${i.id}`, day) && (own(i.k) ? (i.k === "saksi" || again(r, "el", m)) && !elWhy(w, i.k) : FURN[i.k].use![1] > 0 && (i.k === "masa" || !(i.k in CRAFT_TOOLS)) && p.house.used[i.k] !== day && !(i.k === "camasir" && p.closet.kir < 35)));
      if (!list.length || !again(r, "esya", m)) return null;
      // whatever has been left alone the longest; among those it goes round
      const since = (k: string): number => (own(k) ? (k === "saksi" ? -1 : (p.hobi?.f[`g:${HAND[k]}`] ?? -1)) : (p.house.used[k] ?? -1)),
        first = Math.min(...list.map((i) => since(i.k))),
        l = list.filter((i) => since(i.k) === first);
      return chore("esya", m, 90, { n: l[turn % l.length].id });
    },
    walk = (): Chore | null => (!isRaining(w, m) && !isWinter(m) && !late && again(r, "gez", m) ? chore("gez", m, 50) : null),
    home = (): Chore => (idle < 25 && !evde(m) ? chore("bekle", m, 40) : chore("ev", m, 150, { n: Math.min(idle - 10, 45 + (turn % 50)) }));
  const child = (): Chore | null => {
    if (!p.love.kids.length || idle < 60 || p.energy < 22 || r.f.cocuk === day || !again(r, "cocuk", m) || (r.free !== "cocuk" && turn > 45)) return null;
    const i = tonight(w);
    return i < 0 ? null : chore("cocuk", m, 100, { n: i });
  };
  // what this one happens to want this week (sim/body/heves.ts), as far as it can be walked to
  const wish = (): Chore | null => {
    for (const q of p.heves?.l ?? []) {
      if (istekYol(w, q) >= 1) continue;
      const n = q.ad ? npc(w, q.ad) : undefined;
      let c: Chore | null = null;
      if (q.id === "laf" || q.id === "bulus" || q.id === "ozur") c = n && !late && visible(n) && n.act.type !== "sleep" && !daily(r, `laf:${n.id}`, day) && dist(p, n.x, n.y) < 60 && again(r, "dost", m) ? chore("dost", m, 45, { who: n.id }) : null;
      else if (q.id === "cay" || q.id === "derman" || q.id === "hediye") c = talk();
      else if (q.id === "balik") c = !late && p.fish < BUCKET && idle > 40 && again(r, "olta", m) ? chore("olta", m, 100) : null;
      else if (q.id === "bank") c = Math.abs(tod - sunset(day)) < 35 ? shore() : null;
      else if (q.id === "yagmur") c = isRaining(w, m) && !isWinter(m) && !late && again(r, "gez", m) ? chore("gez", m, 50) : null;
      else if (q.id === "tavla") c = tea();
      else if (q.id === "saha") c = idle > 100 && canPlay(w, m) ? chore("mac", m, 90) : null;
      else if (q.id === "idman") c = idle > 100 && canDrill(w, m) ? chore("idman", m, 90) : null;
      else if (q.id === "sayfa" || q.id === "hobi" || q.id === "dans") c = thing();
      else if (q.id === "odunc") c = libraryOpen(w, m) && idle > 60 && again(r, "kutup", m) ? chore("kutup", m, 100, { n: 1 }) : null;
      else if (q.id === "gece" && again(r, "gece", m) && !kapida(w, "program", m)) {
        // a ticket for one, over the telephone: the evening itself comes round in the diary
        const i = kendiGecesi(w);
        if (i) w.toast = { text: door(w, "", "serviceAct", "program", `bilet:${i}`, 0), tick: w.tick };
        giveUp(r, "gece", m + DAY);
      }
      else if (q.id in OYUNA && !late && idle > 70 && disBos(OYUNA[q.id][0], m) && !kapida(w, OYUNA[q.id][0], m) && again(r, "oyuna", m)) c = chore("oyuna", m, 100, { who: q.id });
      if (c) return c;
    }
    return null;
  };
  // and what it feels like doing, by what it feels and what it is made of
  // what the quarter one is in lives by (sim/play/mekan.ts), once a day; in Daramcık all of that is in the lines above
  const yerde = (): Chore | null => {
    if (daily(r, "mekan", day) || idle < 100 || p.energy < 25 || p.hunger > 70 || !again(r, "mekan", m)) return null;
    const q = gidilir(w, turn + day);
    return q ? chore("mekan", m, 150, { who: `${q[0].id}:${q[1]}` }) : null;
  };
  const mood = p.duygu?.k ?? "",
    feel: (() => Chore | null)[] = mood === "ilham" || mood === "utanc" || mood === "korku" ? [thing, home] : mood === "ofke" || mood === "gergin" ? [walk, shore, thing] : mood === "keder" || mood === "ask" || mood === "nese" ? [talk, tea] : mood === "huzur" ? [shore, thing]
      : hasTrait(p, "okumus") || hasTrait(p, "tutumlu") ? [thing, shore] : hasTrait(p, "dilbaz") || hasTrait(p, "mahalleli") || hasTrait(p, "comert") ? [talk, tea] : [shore, walk];
  const order: Record<Routine["free"], (() => Chore | null)[]> = { heves: [wish, ...feel, talk, thing, walk], cocuk: [child, thing, talk, walk], dost: [talk, turn < 45 ? shore : tea, thing, walk], kahve: [tea, talk, thing, shore], sahil: [turn < 50 ? shore : walk, turn < 60 ? talk : tea, thing], ev: [thing, turn < 25 ? talk : home] };
  // an examination ahead, and the evening before one
  const a = p.school.at;
  // what somebody is waiting for: finished and handed over, or an hour or two at the table of an evening
  const o = p.free.list.filter((q) => q.st === 1).sort((x, y) => x.due - y.due)[0];
  if (o && o.done >= o.need && p.phone.plan > m && r.f.teslim !== m) {
    r.f.teslim = m;
    w.toast = { text: door(w, "", "handIn", o.id), tick: w.tick };
  } else if (o && hasTool(p, craftOf(o.craft)) && (tod >= hm(17) || !working(r, m)) && idle >= 75 && p.energy >= 28 && p.hunger < 80 && again(r, "evis", m)) return chore("evis", m, 90, { n: o.id });
  if (a && !a.frozen && a.read !== day && !schoolOf(a.id).trade && a.steps < schoolOf(a.id).per * 1.08 && m >= a.since && (tod >= hm(17) || !working(r, m)) && idle >= 115 && p.energy >= 25 && again(r, "kitap", m)) return chore("kitap", m, 150);
  // a book that has to go back is read before it does
  const pages = (): Chore | null => (okunacak(w) && idle >= 75 && p.energy >= 18 && turn < 70 && again(r, "oku", m) ? chore("oku", m, 110) : null);
  // on an evening on which nobody is out of doors there is what there is behind one's own
  for (const f of evde(m) ? [child, pages, thing] : [child, pages, ...(turn % 2 && r.free !== "ev" ? [yerde] : []), ...order[r.free], yerde]) {
    const c = f();
    if (c) return c;
  }
  return home();
}
/** Whom to pass the time with: somebody about and at leisure, the closer the better, and not the same one all day. */
function friend(w: World, r: Routine, m: number): Npc | undefined {
  const p = w.player,
    day = dayOf(m);
  let best: Npc | undefined,
    top = -1e9;
  for (const n of w.npcs) {
    if (!visible(n) || n.act.type === "sleep" || n.act.type === "patrol" || daily(r, `laf:${n.id}`, day) || p.met[n.id]?.small === day) continue;
    const rel = n.rel.player ?? 0;
    if (rel < -8) continue;
    const v = Math.min(60, rel) * 0.5 - dist(p, n.x, n.y) * 0.6 - (moving(n) ? 8 : 0) + (n.act.type === "tea" || n.act.type === "sit" ? 6 : 0) + (p.met[n.id] ? 4 : 0);
    if (v > top && dist(p, n.x, n.y) < 60) {
      top = v;
      best = n;
    }
  }
  return best;
}

// ---- how each thing is done -----------------------------------------------------------------------------------------------------
/** What a tick of each thing does. True when it is over, one way or the other. */
const DO: Record<string, (w: World, c: Chore, r: Routine, m: number) => boolean> = {
  laf: (w) => !w.convo,
  uyku: (w, c, r, m) => {
    const p = w.player,
      bed = SPOTS[homeSpots(homeOfTier(p.home.tier)).bed];
    if (c.x === undefined) {
      const at = beside(w, bed.x, bed.y);
      if (!at) return giveUp(r, "uyku", m + 30), true;
      [c.x, c.y] = at;
    }
    const at = go(w, c, c.x, c.y!);
    if (at === 0) return false;
    if (findTarget(w)?.kind === "bed" && door(w, "", "interact")) return true;
    // a step nearer, or there is no sleeping tonight
    if (at === 1 && c.st++ < 3) {
      [c.x, c.y] = [bed.x + (c.st === 1 ? 0.6 : c.st === 2 ? 1.1 : 0), bed.y + 0.95];
      return false;
    }
    giveUp(r, "uyku", m + 40);
    return true;
  },
  soz: (w, c, r, m) => {
    const p = w.player,
      t = p.phone.meets.find((q) => q.who === c.who),
      n = npc(w, c.who!);
    if (w.convo) return say(w, c, "ikram", (p.met[c.who!]?.small ?? -1) !== dayOf(m) && "small", n?.act.type === "tea" && p.money > 15 && p.met[c.who!]?.treat !== dayOf(m) && "treat", "misafir:cay", "misafir:yemek", "misafir:plak");
    if (!t || !n) return true;
    if (t.home) {
      // the host waits at home; whoever comes speaks first
      if (go(w, c, t.x + 1, t.y) === -1 && c.st++ > 4) return giveUp(r, `soz:${c.who}`, m + 20), true;
      return false;
    }
    if (t.st === "bekliyor") {
      if (reach(w, c, n) === -1 && c.st++ > 4) return giveUp(r, `soz:${c.who}`, m + 10), true;
      return false;
    }
    if (dist(p, t.x, t.y) > 2.4) go(w, c, t.x, t.y);
    else p.mx = p.my = 0;
    return false;
  },
  /** To the post, or to the interview: at the door in time, and in. */
  mesai: (w, c, r, m) => {
    const p = w.player,
      at = callAt(w);
    if (!at) return true;
    const got = go(w, c, at.x, at.y);
    if (got === -1) return giveUp(r, "mesai", m + 5), true;
    if (Math.hypot(at.x - p.x, at.y - p.y) > 1.4) return false;
    if (got === 1) p.mx = p.my = 0;
    if (!workStop(w) || w.tick % TPM || p.energy < 12) return false;
    p.mx = p.my = 0;
    door(w, workStop(w)!.label === "Dükkânı aç" ? "dükkân" : "maaş", "workDo");
    return p.held !== null || p.career.at !== null;
  },
  is: (w, c, r, m) => {
    const p = w.player,
      g = p.phone.gig,
      s = gigStop(w);
    if (!g || g.id !== c.n || !s) return true;
    const at = go(w, c, s.x, s.y);
    if (at === -1) return giveUp(r, "is", m + 6), true;
    if (Math.hypot(s.x - p.x, s.y - p.y) > 1.5) return false;
    if (g.kind === "vardiya" && (m < g.start! - 24 || p.energy < 18)) {
      if (at === 1) p.mx = p.my = 0;
      return false;
    }
    // up to the very door, if something else is nearer to hand on the way there
    if (findTarget(w)?.kind === "job") {
      const was = g.at;
      p.mx = p.my = 0;
      door(w, g.kind === "vardiya" ? "vardiya" : "paket", "interact");
      return p.held !== null || p.phone.gig !== g || g.at === was;
    }
    if (at === 1 && c.st++ > 40) return giveUp(r, "is", m + 4), true;
    return false;
  },
  sor: (w, c, r, m) => {
    const p = w.player;
    if (w.convo) return say(w, c, "kar küreme", "shovel", !p.errand && (c.n = (c.n ?? 0) + 1) < 4 * BEAT && wantsRunner(w, npc(w, c.who!)) && "job");
    if (c.st) return true;
    const at = reach(w, c, npc(w, c.who!));
    if (at === 0) return false;
    r.f[`sor:${c.who}`] = dayOf(m);
    c.st = 1;
    return at === -1;
  },
  teslim: (w, c, r, m) => {
    const p = w.player;
    if (w.convo) return say(w, c, "emanet", "give");
    if (!p.errand) return true;
    const at = reach(w, c, npc(w, c.who!));
    if (at === -1) return giveUp(r, "emanet", m + 6), true;
    return false;
  },
  pazar: (w, c, r, m) => {
    if (w.convo) return say(w, c, "pazar", r.food === "ev" && (w.player.inv.erzak ?? 0) < 8 && w.player.money > 60 && "erzak", "pazarIs");
    if (c.st || w.player.held) return true;
    const n = near(w.player, w.npcs.filter((q) => atCounter(q) && /^w\.pazar/.test(q.job?.spot ?? "")));
    const at = reach(w, c, n);
    if (at === 0) return false;
    c.st = 1;
    giveUp(r, "pazar", m + (at === 1 ? 600 : 20));
    return at === -1;
  },
  olta: (w, c, r, m) => {
    const p = w.player;
    if (p.seat && SPOTS[p.seat].t === "fish") {
      if (p.fish < BUCKET && m < c.until && p.hunger < 62 && p.energy > 12 && working(r, m) && !isRaining(w, m)) {
        // an eye on the telephone while the line is out
        if (w.tick % (TPM * 5) || r.work.k === "balik" || offer(w, r, m) === null) return false;
      }
      door(w, "", "interact");
      return true;
    }
    if (c.x === undefined) {
      const s = near(p, Object.values(SPOTS).filter((q) => q.t === "fish" && !w.spots[q.id]));
      if (!s || isRaining(w, m)) return giveUp(r, "olta", m + 30), true;
      [c.x, c.y] = [s.x, s.y];
    }
    const at = go(w, c, c.x, c.y!);
    if (at === 0) return false;
    if (at === 1 && findTarget(w)?.kind === "fish" && door(w, "", "interact")) return false;
    giveUp(r, "olta", m + 12);
    return true;
  },
  sat: (w, c, r, m) => {
    if (w.convo) return say(w, c, "balık", "sell");
    if (c.st) return true;
    const at = reach(w, c, near(w.player, w.npcs.filter((n) => atCounter(n) && /^w\.balik/.test(n.job?.spot ?? ""))));
    if (at === 0) return false;
    c.st = 1;
    if (at === -1) giveUp(r, "sat", m + 20);
    return at === -1;
  },
  ye: (w, c, r, m) => {
    const p = w.player;
    if (w.convo) {
      const fine = r.food === "disari",
        dish = p.hunger > 34 && c.n! < 3 && !(fasting(w, m) && p.hunger < 93) ? w.convo.opts.filter((o) => o.id.startsWith("buy:") && ITEMS[o.id.slice(4)].hunger <= -20).map((o) => o.id).sort((a, b) => (fine ? ITEMS[a.slice(4)].hunger - ITEMS[b.slice(4)].hunger : ITEMS[a.slice(4)].hunger / ITEMS[a.slice(4)].price - ITEMS[b.slice(4)].hunger / ITEMS[b.slice(4)].price))[0] : undefined;
      if (dish && w.tick >= (c.t ?? 0)) c.n!++;
      return say(w, c, "yemek", dish, p.done.restDay !== dayOf(m) && "small");
    }
    if (c.st) return true;
    c.n ??= 0;
    // whoever has left their counter is not followed home for a sandwich
    if (c.who === undefined || !atCounter(npc(w, c.who)!)) {
      const t = table(w, r.food === "disari");
      if (!t) return giveUp(r, "ye", m + 15), true;
      c.who = t.n.id;
    }
    const at = reach(w, c, npc(w, c.who));
    if (at === 0) return false;
    c.st = 1;
    if (at === -1) giveUp(r, "ye", m + 5);
    return at === -1;
  },
  erzak: (w, c, r, m) => {
    if (w.convo) return buy(w, c, "yemek", "erzak");
    if (c.st) return true;
    const at = reach(w, c, grocer(w));
    if (at === 0) return false;
    c.st = 1;
    giveUp(r, "erzak", m + (at === 1 ? 240 : 20));
    return at === -1;
  },
  pisir: (w, c, r, m) => {
    const p = w.player,
      s = SPOTS[homeSpots(homeOfTier(p.home.tier)).cook];
    if (p.held) return true;
    const at = go(w, c, s.x, s.y);
    if (at === 0) return false;
    if (findTarget(w)?.kind === "cook") return door(w, "", "interact"), true;
    if (at === 1 && c.st++ < 2) return false;
    giveUp(r, "ye", m + 10);
    return true;
  },
  isin: (w, c, r, m) => {
    if (w.convo) return buy(w, c, "sıcak", "buy:salep", "buy:cay");
    if (c.st) {
      w.player.mx = w.player.my = 0;
      return (w.player.cold ?? 0) < 15 || m >= c.until;
    }
    const at = reach(w, c, w.npcs.find((q) => atCounter(q) && /^w\.cay/.test(q.job?.spot ?? "")));
    if (at === 0) return false;
    c.st = 1;
    if (at === -1) giveUp(r, "isin", m + 20);
    return at === -1;
  },
  kira: (w, c, r, m) => {
    if (w.convo) return say(w, c, "kira", "rent");
    if (c.st || !w.player.rent.owed) return true;
    const at = reach(w, c, npc(w, evSahibi(w)));
    if (at === 0) return false;
    c.st = 1;
    giveUp(r, "kira", m + (at === 1 ? 60 : 20));
    return at === -1;
  },
  ilac: (w, c, r, m) => {
    const p = w.player,
      s = service(p, "eczane")!,
      at = go(w, c, s.x, s.y);
    if (at === 0) return false;
    if (at === 1) door(w, "sağlık", "serviceAct", "eczane", hasFlu(p, m) && !p.body.fluMed ? "grip" : "cure", 0);
    giveUp(r, "ilac", m + 300);
    return true;
  },
  /** To Köşe Han: a visit that is due, a tooth. */
  hekim: (w, c, r, m) => {
    const s = service(w.player, "saglik")!,
      at = go(w, c, s.x, s.y);
    if (at === 0) return false;
    const what = at === 1 ? errandThere(w, m) : "";
    if (what) door(w, "sağlık", "serviceAct", "saglik", what, 0);
    giveUp(r, "hekim", m + (what ? 600 : 180));
    return true;
  },
  /** The washing, at home, by hand. */
  yika: (w, c, r, m) => {
    const s = SPOTS[`${homeOfTier(w.player.home.tier)}.dolap`] ?? SPOTS[homeSpots(homeOfTier(w.player.home.tier)).bed],
      at = go(w, c, s.x, s.y);
    if (at === 0 && dist(w.player, s.x, s.y) > 1) return false;
    if (at !== -1) door(w, "", "handWash");
    giveUp(r, "yika", m + 600);
    return true;
  },
  /** A week's pocket money out of the wall. */
  atm: (w, c, r, m) => {
    const p = w.player,
      s = service(p, "atm")!,
      at = go(w, c, s.x, s.y);
    if (at === 0) return false;
    if (at === 1) door(w, "", "serviceAct", "atm", "cek", Math.min(p.fin.bank, 150));
    giveUp(r, "atm", m + 30);
    return true;
  },
  idman: (w, c, r, m) => sport(w, c, r, m, "idman"),
  mac: (w, c, r, m) => sport(w, c, r, m, "mac"),
  /** Down the fourteen steps: a month's card for whoever can, a paper strip for whoever cannot, and to work. */
  salon: (w, c, r, m) => {
    const p = w.player,
      s = service(p, "salon")!;
    if (p.held) return true;
    const at = go(w, c, s.x, s.y);
    if (at === 0) return false;
    if (at === 1 && gymOpen(w, m)) {
      if (!gymPass(p, m)) door(w, "spor", "serviceAct", "salon", p.money + p.fin.bank > 160 ? "uye" : "gunluk", 0);
      if (gymPass(p, m)) door(w, "spor", "serviceAct", "salon", "calis", 0);
      if (p.held) r.f.spor = dayOf(m);
    }
    giveUp(r, "spor", m + 60);
    return true;
  },
  /** Up over the headman's office: what is due goes back, and if a book was wanted one comes along. */
  kutup: (w, c, r, m) => {
    const p = w.player,
      s = service(p, "kutup")!;
    if (p.held) return true;
    const at = go(w, c, s.x, s.y);
    if (at === 0) return false;
    if (at === 1 && libraryOpen(w, m)) {
      for (let i = 0; i < 2 && geriGidecek(w); i++) door(w, "ceza", "serviceAct", "kutup", `geri:${geriGidecek(w)}`, 0);
      if (!p.gezi?.f.kart) door(w, "", "serviceAct", "kutup", "kart", 0);
      if ((c.n || hasTrait(p, "okumus")) && (p.gezi?.kitap.length ?? 0) < 1) door(w, "", "serviceAct", "kutup", `al:${raftaki(w)[0][0]}`, 0);
    }
    giveUp(r, "kutup", m + 240);
    return true;
  },
  /** One of the places the quarter lives by: there on foot, in at the door, and one thing of what there is to do. */
  mekan: (w, c, r, m) => {
    const [id, e] = c.who!.split(":"),
      q = mekanBul(`mekan:${id}`);
    if (w.player.held) return true;
    if (q) {
      const at = go(w, c, q.x, q.y);
      if (at === 0) return false;
      if (at === 1) {
        if (!iceride(w, q)) door(w, "", "serviceAct", `mekan:${id}`, "gir", 0);
        const said = door(w, "", "serviceAct", `mekan:${id}`, `is:${e}`, 0);
        if (said) w.toast = { text: said, tick: w.tick };
        r.f.mekan = dayOf(m);
      }
    }
    giveUp(r, "mekan", m + 240);
    return true;
  },
  /** For the fun of it: a table under the draper's, the hoop, the snow, the wheel. Whatever of it is to be had, one goes and has. */
  oyuna: (w, c, r, m) => {
    const p = w.player,
      [svc, ...ways] = OYUNA[c.who!],
      s = service(p, svc)!;
    if (p.held) return true;
    const at = go(w, c, s.x, s.y);
    if (at === 0) return false;
    if (at === 1) {
      const open = serviceView(w, svc).groups.flatMap((g) => g.actions).filter((a) => !a.off).map((a) => a.id),
        a = ways.find((q) => open.includes(q));
      if (a) w.toast = { text: door(w, "", "serviceAct", svc, a, 0), tick: w.tick };
    }
    giveUp(r, "oyuna", m + 300);
    return true;
  },
  /** Home, and fifty minutes with whatever was brought from there. */
  oku: (w, c, r, m) => {
    const p = w.player,
      home = homeOfTier(p.home.tier),
      s = SPOTS[homeSpots(home).seat],
      d = buildingById(home).door!.in;
    if (p.held) return true;
    if (c.st === 0) {
      const at = beside(w, s.x, s.y);
      [c.x, c.y] = at ?? [d[0] + 0.5, d[1] + 0.5];
      c.st = 1;
    }
    if (go(w, c, c.x!, c.y!) === 0) return false;
    p.mx = p.my = 0;
    const id = okunacak(w);
    if (id) door(w, "", "serviceAct", "kitap", `oku:${id}`, 0);
    giveUp(r, "oku", m + (p.held ? 300 : 600));
    return true;
  },
  /** Forty minutes at a run, along the water and back. */
  kosu: (w, c, r, m) => {
    const p = w.player;
    if (c.n === undefined) c.n = m + 38;
    if (m >= c.n || p.energy < 16 || isRaining(w, m)) {
      r.f.spor = dayOf(m);
      return true;
    }
    if (c.x === undefined || dist(p, c.x, c.y!) < 0.8) {
      const list = STROLL.filter(([x, y]) => y >= 24 && dist(p, x + 0.5, y + 0.5) > 7 && dist(p, x + 0.5, y + 0.5) < 45);
      if (!list.length) list.push([25, 25], [60, 25]);
      const [x, y] = list[Math.floor(whim(w, m, 100 + c.st++) * list.length)];
      [c.x, c.y] = [x + 0.5, y + 0.5];
    }
    if (go(w, c, c.x, c.y!) === -1) c.x = undefined;
    else p.run = true;
    return false;
  },
  dost: (w, c, r, m) => {
    const p = w.player,
      day = dayOf(m);
    // numbers are swapped once there is something between the two, and not with the whole street in one evening
    if (w.convo && !hasNumber(w, c.who!) && (npc(w, c.who!)?.rel.player ?? 0) >= 15 && day - (r.f.numara ?? -9) >= 3 && w.tick >= (c.t ?? 0) && has(w.convo, "numara")) {
      r.f.numara = day;
      return say(w, c, "", "numara");
    }
    if (w.convo) return say(w, c, "ikram", p.met[c.who!]?.small !== day && "small", npc(w, c.who!)?.act.type === "tea" && p.money > 25 && p.met[c.who!]?.treat !== day && "treat", c.n === undefined && ((c.n = 1), "about"));
    if (c.st) return true;
    const at = reach(w, c, npc(w, c.who!));
    if (at === 0) return false;
    c.st = 1;
    r.f[`laf:${c.who}`] = day;
    if (r.f.lafDay !== day) {
      r.f.lafDay = day;
      r.f.laf = 0;
    }
    r.f.laf++;
    return at === -1;
  },
  kahve: (w, c, r, m) => {
    const p = w.player,
      s = service(p, "kahve")!;
    if (c.st === 0) {
      const at = go(w, c, s.x, s.y);
      if (at === 0) return false;
      if (at === -1) return giveUp(r, "kahve", m + 60), true;
      c.st = 1;
      c.t = w.tick;
      r.f.kahve = dayOf(m);
    }
    p.mx = p.my = 0;
    if (p.held) return false;
    if (w.tick < c.t!) return false;
    c.t = w.tick + TPM * 9;
    c.st++;
    if (c.st === 2) door(w, "kahve", "serviceAct", "kahve", "cay", 0);
    else if (c.st === 3 && p.money >= 30 && whim(w, m, 7) < 0.6 && freeUntil(w) - m > 30) door(w, "tavla", "serviceAct", "kahve", "tavla:10", 0);
    else if (c.st === 4 && p.money >= KAHVE.okey + 10 && p.done.okeyDay !== dayOf(m) && freeUntil(w) - m > 50) door(w, "kahve", "serviceAct", "kahve", "okey", 0);
    else if (c.st > 4) return true;
    return false;
  },
  bank: (w, c, r, m) => {
    const p = w.player;
    if (p.seat) {
      if (m < c.until && !isRaining(w, m)) return false;
      door(w, "", "interact");
      return true;
    }
    if (c.x === undefined) {
      const s = near(p, Object.values(SPOTS).filter((q) => q.t === "bench" && !w.spots[q.id] && (r.free !== "sahil" || q.cy >= 24)));
      if (!s) return giveUp(r, "bank", m + 60), true;
      const at = beside(w, s.x, s.y, c.st);
      if (!at) return giveUp(r, "bank", m + 60), true;
      [c.x, c.y] = at;
    }
    const at = go(w, c, c.x, c.y!);
    if (at === 0) return false;
    if (at === 1 && findTarget(w)?.kind === "seat" && door(w, "", "interact")) {
      c.until = m + (c.n ?? 25);
      return false;
    }
    // somebody stands there, or it is out of reach from this side: round to another
    if (c.st++ < 3) {
      c.x = undefined;
      return false;
    }
    giveUp(r, "bank", m + 40);
    return true;
  },
  /** A turn round the quarter, and whichever cat is on the way. */
  gez: (w, c, r, m) => {
    const p = w.player;
    if (c.x === undefined) {
      const list = STROLL.filter(([x, y]) => dist(p, x + 0.5, y + 0.5) > 8 && dist(p, x + 0.5, y + 0.5) < 40),
        [x, y] = list[Math.floor(whim(w, m, 60 + c.st) * list.length)] ?? [25, 25];
      [c.x, c.y] = [x + 0.5, y + 0.5];
    }
    const cat = c.n === undefined ? w.cats.find((q) => dist(p, q.x, q.y) < 4 && !(q.act === "purr" && q.until > m)) : undefined;
    if (cat) {
      if (findTarget(w)?.kind === "cat") {
        p.mx = p.my = 0;
        c.n = 1;
        door(w, "", "interact");
      } else if (go(w, c, cat.x, cat.y) !== 0) c.n = 1;
      return false;
    }
    if (go(w, c, c.x, c.y!) === 0) return false;
    giveUp(r, "gez", m + 90);
    return true;
  },
  /** Something in the flat that is good for an evening. */
  esya: (w, c, r, m) => {
    const p = w.player,
      i = p.house.items.find((q) => q.id === c.n);
    if (!i || p.held) return true;
    if (c.x === undefined) {
      const f = FURN[i.k],
        at = [[i.x + 0.5, i.y + f.h], [i.x + f.w, i.y], [i.x - 1, i.y], [i.x, i.y - 1]].map(([x, y]) => [Math.floor(x) + 0.5, Math.floor(y) + 0.5]).filter(([x, y]) => isOpen(Math.floor(x), Math.floor(y)) && roomAt(Math.floor(x), Math.floor(y)) === roomAt(i.x, i.y)).find(([x, y]) => wayTo(p.x, p.y, x, y).length || (Math.floor(p.x) === Math.floor(x) && Math.floor(p.y) === Math.floor(y)));
      if (!at) {
        r.f[`yok:${i.id}`] = dayOf(m); // nobody can get at it today; there are other things
        return true;
      }
      [c.x, c.y] = at;
    }
    const at = go(w, c, c.x, c.y!);
    if (at === 0) return false;
    const t = findTarget(w);
    if (at > 0 && own(i.k)) {
      door(w, "", "serviceAct", i.k === "daktilo" || i.k === "orgu" ? "zanaat" : "hobi", i.k === "daktilo" ? `cum:${adaylar(w)[Math.floor(whim(w, m, 77) * 3)]}` : OWN[i.k], 0); // hands that know what they came for do not mind that something else stands nearer
      if (p.held && i.k !== "saksi") giveUp(r, "el", m + 330); // one of them before noon and one after it is an hour well spent; all four in a row is a course
    } else if (t?.kind === "use" && Number(t.id) === i.id) {
      door(w, "", "interact");
      if (i.k === "halter") r.f.spor = dayOf(m);
    }
    if (!p.held && p.house.used[i.k] !== dayOf(m)) r.f[`yok:${i.id}`] = dayOf(m); // nothing came of it: there are other things today
    return true;
  },
  /** Too little time to begin anything: a few minutes on one's feet. */
  bekle: (w, c, _r, m) => {
    if (!c.n) c.n = m + 5;
    w.player.mx = w.player.my = 0;
    return m >= c.n;
  },
  /** Home, to the thing it is made with, and an hour of it. */
  evis: (w, c, r, m) => {
    const p = w.player,
      o = p.free.list.find((q) => q.id === c.n && q.st === 1),
      t = o && p.house.items.find((i) => i.k === craftOf(o.craft).tool);
    if (!o || !t || o.done >= o.need) return true;
    if (p.held) return true;
    if (c.st === 0) {
      const d = buildingById(homeOfTier(p.home.tier)).door!.in;
      [c.x, c.y] = beside(w, t.x + 0.5, t.y + 0.5) ?? [d[0] + 0.5, d[1] + 0.5];
      c.st = 1;
    }
    if (go(w, c, c.x!, c.y!) === 0) return false;
    p.mx = p.my = 0;
    door(w, "", "sitDown", o.id);
    if (!p.held) giveUp(r, "evis", m + 120);
    return true;
  },
  /** Home, and an hour and a half with the books. */
  kitap: (w, c, r, m) => {
    const p = w.player,
      home = homeOfTier(p.home.tier),
      s = SPOTS[homeSpots(home).seat],
      d = buildingById(home).door!.in;
    if (p.held) return true;
    if (c.st === 0) {
      const at = beside(w, s.x, s.y);
      [c.x, c.y] = at ?? [d[0] + 0.5, d[1] + 0.5];
      c.st = 1;
    }
    if (go(w, c, c.x!, c.y!) === 0) return false;
    p.mx = p.my = 0;
    door(w, "", "readAtHome");
    if (!p.held) giveUp(r, "kitap", m + 240);
    return true;
  },
  /** Home, and half an hour with whoever is small there. */
  cocuk: (w, c, r, m) => {
    const p = w.player,
      d = buildingById(homeOfTier(p.home.tier)).door!.in;
    if (p.held) return true;
    if (c.st === 0) {
      const q = atHome(w) ? p.house.folk?.find((x) => x.id === `cocuk${c.n}`) : undefined,
        at = q && beside(w, q.x, q.y);
      [c.x, c.y] = at ?? [d[0] + 0.5, d[1] + 0.5];
      c.st = 1;
    }
    if (go(w, c, c.x!, c.y!) === 0) return false;
    p.mx = p.my = 0;
    r.f.cocuk = dayOf(m);
    const said = atHome(w) && p.love.kids[c.n!] ? door(w, "çocuk", "doTonight", c.n!) : "";
    if (said) w.toast = { text: said, tick: w.tick };
    else giveUp(r, "cocuk", m + 120);
    return true;
  },
  /** Home, a chair, nothing that has to be done. */
  ev: (w, c, r, m) => {
    const p = w.player,
      home = homeOfTier(p.home.tier),
      s = SPOTS[homeSpots(home).seat],
      d = buildingById(home).door!.in;
    if (p.seat) {
      if (m < c.until && !(abed(r, m) && p.energy < 60)) return false;
      door(w, "", "interact");
      return true;
    }
    if (c.st === 0) {
      const at = beside(w, s.x, s.y);
      [c.x, c.y] = at ?? [d[0] + 0.5, d[1] + 0.5];
      c.st = 1;
    }
    if (c.st === 1) {
      const at = go(w, c, c.x!, c.y!);
      if (at === 0) return false;
      c.st = 2;
      c.until = m + (c.n ?? 30);
      if (at === 1 && findTarget(w)?.kind === "seat") door(w, "", "interact");
      return false;
    }
    p.mx = p.my = 0;
    return m >= c.until;
  },
};
function sport(w: World, c: Chore, r: Routine, m: number, what: string): boolean {
  const p = w.player,
    s = service(p, "halisaha")!;
  if (p.held) return true;
  const at = go(w, c, s.x, s.y);
  if (at === 0) return false;
  if (at === 1) {
    door(w, "spor", "serviceAct", "halisaha", what, 0);
    if (p.held) r.f.spor = dayOf(m);
  }
  giveUp(r, "spor", m + 60);
  return true;
}

/** Under which line of the story a moment's money goes. */
const HEAD: Record<string, string> = { dukkan: "dükkân", kiraci: "kira geliri", kapi: "yemek", aile: "aile" };

// ---- once a tick --------------------------------------------------------------------------------------------------------------
/** The hand on the wheel while the player's own is off it. Comes before everything else in a tick, as a key press would. */
export function routineTick(w: World): void {
  const p = w.player,
    r = p.routine;
  if (!r.on || w.fight || w.over) return;
  // something has come up at work, or across an interviewer's desk: a moment's thought, and an answer
  if (p.career.at) {
    if (w.tick % (TPM * 2) === 0) w.toast = { text: door(w, HEAD[p.career.at.k] ?? "maaş", "momentAct", bestWay(w)), tick: w.tick };
    return;
  }
  if (p.sleepUntil) return;
  // sitting down, one looks up once a minute
  if (p.seat && w.tick % TPM && !w.convo) return;
  if (w.convo) {
    if (r.at?.who === w.convo.npc || (r.at && ["ye", "erzak", "sat", "pazar", "isin", "olta"].includes(r.at.k) && r.at.st >= 1)) {
      if (DO[r.at.k](w, r.at, r, minuteOf(w))) r.at = null;
    } else answerBack(w, r);
    return;
  }
  const m = minuteOf(w);
  if (!r.at) {
    // whatever comes next is thought of on the minute
    p.mx = p.my = 0;
    if (w.tick % TPM) return;
    r.at = next(w, r, m);
  }
  const c = r.at;
  if (m >= c.until && !p.seat && c.k !== "ev") {
    giveUp(r, c.k, m + 20);
    r.at = null;
    p.mx = p.my = 0;
    return;
  }
  // called to the table or to bed: what can be dropped is dropped
  if (w.tick % TPM === 0 && (c.st > 0 || p.seat) && (c.k === "ev" || c.k === "bank" || c.k === "olta" || c.k === "gez") && pressing(w, r, m)) {
    if (p.seat) door(w, "", "interact");
    r.at = null;
    return;
  }
  if (DO[c.k](w, c, r, m)) {
    r.at = null;
    p.mx = p.my = 0;
  }
}
/** Something that does not wait for the end of a sit-down. */
function pressing(w: World, r: Routine, m: number): boolean {
  const p = w.player;
  if (r.at?.k !== "ev" && evdeKal(m + 15)) return true;
  if (p.hunger >= (fasting(w, m) ? 93 : 66) && again(r, "ye", m) && p.money >= 1.25) return true;
  if (abed(r, m) && again(r, "uyku", m) && !wired(p)) return true;
  if (nextCall(w) && m >= freeUntil(w) && again(r, "mesai", m)) return true;
  if ((p.phone.meets.length || p.phone.gig?.kind === "vardiya") && m >= freeUntil(w) && again(r, "is", m) && !p.phone.meets.some((t) => !again(r, `soz:${t.who}`, m))) return true;
  return r.at?.k !== "olta" && working(r, m) && p.energy >= 15 && again(r, "mola", m);
}

/** Give the character the wheel, or take it back. */
export function handOver(w: World, on: boolean): void {
  const p = w.player,
    r = p.routine;
  if (r.on === on) return;
  // the routine is laid out from one's own door
  if (on && evdenUzak(w)) return void (w.toast = { text: "Günlük düzen evinin kapısından başlar. Önce eve dön.", tick: w.tick });
  r.on = on;
  r.at = null;
  p.mx = p.my = 0;
  p.run = false;
  // whoever takes over starts with a clear head: what failed an hour ago may work now
  for (const k in r.f) if (k.startsWith("x:")) delete r.f[k];
}

/** The alarm clock. Somebody already asleep wakes by the new one. */
export const WAKES = [hm(5), hm(11)] as const;
export function setAlarm(w: World, wake: number): void {
  const p = w.player,
    r = p.routine,
    was = r.wake;
  r.wake = Math.max(WAKES[0], Math.min(WAKES[1], wake));
  if (p.sleepUntil && !p.held && p.sleepUntil % DAY === was) p.sleepUntil = Math.max(minuteOf(w) + 1, p.sleepUntil - was + r.wake);
}

/** What they are at, in a few words, for whoever is watching. */
const DOING: Record<string, string> = {
  evis: "Siparişin başına gidiyor", kitap: "Ders çalışmaya gidiyor", laf: "Konuşuyor", uyku: "Yatmaya gidiyor", soz: "Sözüne gidiyor", mesai: "İşe gidiyor", is: "İşin yolunda", sor: "İş soruyor", teslim: "Emaneti götürüyor", pazar: "Pazara gidiyor", olta: "Rıhtımda balık tutuyor", sat: "Balıkları satıyor", ye: "Karnını doyuruyor", erzak: "Erzak alıyor",
  pisir: "Yemek pişirmeye gidiyor", isin: "Isınıyor", kira: "Kirayı götürüyor", ilac: "Eczaneye gidiyor", hekim: "Doktora gidiyor", atm: "Para çekmeye gidiyor", yika: "Çamaşır yıkamaya gidiyor", idman: "İdmana gidiyor", mac: "Maça gidiyor", kosu: "Koşuyor", dost: "Bir komşusunun yanında", kahve: "Kıraathanede", bekle: "Oyalanıyor", bank: "Bankta soluklanıyor", cocuk: "Çocuğun yanına gidiyor", mekan: "Bir yere uğruyor", gez: "Mahalleyi dolaşıyor", esya: "Evde", ev: "Evde dinleniyor",
};
export const doing = (w: World): string => (w.player.held === "mesai" ? "Mesaide" : w.player.held === "dukkan" ? "Tezgâhının başında" : w.player.held === "ders" ? "Kitabın başında" : w.player.held === "evis" ? "Masanın başında" : w.player.held === "cocuk" ? "Çocukla" : w.player.held === "asker" ? "Askerde" : w.player.sleepUntil && !w.player.held ? "Uyuyor" : (DOING[w.player.routine.at?.k ?? ""] ?? "Düşünüyor"));
export { answer, open, wayOf };
