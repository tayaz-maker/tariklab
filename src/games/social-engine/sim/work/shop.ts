// A shop of one's own. It is a room on the map with a door and a counter: things are put on its shelves in the morning and
// carried off in bags by the neighbours, who pay out of their own pockets and go where it is near, fair, well stocked and
// pleasant. Somebody has to stand behind the counter. What is not sold spoils, what is not there is asked for and
// remembered, and a shop that does not open is forgotten.
import type { Npc, Player, Shop, World } from "../../core/types.ts";
import { DAY, clockText, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, pick2, rint2, rnd2 } from "../../core/rng.ts";
import { even, r2, tl } from "../../core/money.ts";
import { able } from "../money/purse.ts";
import { level } from "../../core/prices.ts";
import { wageLevel } from "../money/prices.ts";
import { genitive, locative } from "../../core/suffix.ts";
import { isWinter } from "../../core/season.ts";
import { musteriPayi } from "../../core/genelge.ts";
import { FIRST, HERE, SHOP_ROOMS, SPOTS, W, buildingById, fixedAt, isGround, isShopRoom, roomAt, setFurniture, setSpots, venueAt, type Spot } from "../../world/district.ts";
import { FIX, HANDS, NEEDS, ROOMS, SHOPS, STEPS, kindOf, roomOf, type Trade, type Ware } from "../../world/work/shops.ts";
import { COUNTER, type Counter } from "../../world/work/counter.ts";
import { turfAt } from "../../world/crime/turf.ts";
import { release, goSpot, dur, moving, visible } from "../people/npc.ts";
import { hold } from "../body/vice.ts";
import { bump, inch } from "../stats.ts";
import { train } from "../rpg.ts";
import { chanceOf } from "../people/story.ts";
import { rumour } from "../people/gossip.ts";
import { remember } from "../people/memory.ts";
import { allHere } from "../../core/late.ts";
import { panoda } from "../street/meclis.ts";
import { text } from "../phone.ts";
import type { Group as CounterGroup, View as Counters } from "../money/finance.ts";
import { worksOn, type Face, type View, type WayOut } from "./career.ts";
import { watch } from "../time/routine.ts";
import { disarida, semtiOf } from "../yer.ts";

const npcOf = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
const like = (w: World, id: string, v: number): void => {
  const n = npcOf(w, id);
  if (n) n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v));
};
export const shopName = (s: Shop): string => s.name || kindOf(s.kind).name;
/** Whether the player owns the room the shop is in: no rent then. */
export const ownsRoom = (p: Player, at: string): boolean => p.props.some((q) => q.id === `dk-${at}` && !q.let);

// ---- the room and what stands in it --------------------------------------------------------------------------------------------------
const cellsOf = (k: string, x: number, y: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let j = 0; j < FIX[k].h; j++) for (let i = 0; i < FIX[k].w; i++) out.push([x + i, y + j]);
  return out;
};
const kept = (at: string): [number, number][] => [buildingById(at).door!.in, ...SHOP_ROOMS[at].behind, ...SHOP_ROOMS[at].before];
/** Whether a thing can stand there: on free floor, clear of the door and the counter, and leaving a way to everything. */
export function canFit(s: Pick<Shop, "at" | "fix">, k: string, x: number, y: number, skip = -1): boolean {
  if (!FIX[k] || FIX[k].up || k === "tezgah") return false;
  const cells = cellsOf(k, x, y),
    must = kept(s.at),
    others = s.fix.filter((q) => q.id !== skip),
    taken = new Set(others.flatMap((q) => cellsOf(q.k, q.x, q.y).map(([a, b]) => b * W + a)));
  for (const [a, b] of cells) if (venueAt(a + 0.5, b + 0.5)?.id !== s.at || fixedAt(a, b) || taken.has(b * W + a) || must.some(([i, j]) => i === a && j === b)) return false;
  for (const [a, b] of cells) taken.add(b * W + a);
  const room = roomAt(must[0][0], must[0][1]),
    seen = new Set<number>([must[0][1] * W + must[0][0]]),
    todo: [number, number][] = [must[0]];
  while (todo.length) {
    const [a, b] = todo.pop()!;
    for (const [i, j] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
      const n = j * W + i;
      if (seen.has(n) || roomAt(i, j) !== room || !isGround(i, j) || fixedAt(i, j) || taken.has(n)) continue;
      seen.add(n);
      todo.push([i, j]);
    }
  }
  if (must.some(([a, b]) => !seen.has(b * W + a))) return false;
  const near = ([a, b]: [number, number]): boolean => [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]].some(([i, j]) => seen.has(j * W + i));
  return [...others, { id: skip, k, x, y }].every((q) => (FIX[q.k].seats ? FIX[q.k].seats!.every(([i, j]) => near([q.x + i, q.y + j])) : cellsOf(q.k, q.x, q.y).some(near)));
}
/** The first good place for a thing: along the walls for what holds goods, out on the floor for what is sat at. */
export function placeFor(s: Pick<Shop, "at" | "fix">, k: string): [number, number] | null {
  const b = buildingById(s.at),
    all: [number, number, number][] = [];
  for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) all.push([x, y, FIX[k].seats ? Math.abs(x + FIX[k].w / 2 - (b.x0 + b.x1) / 2) - y * 0.6 : (y - b.y0) * 3 + Math.min(x - b.x0, b.x1 - 1 - x)]);
  const at = all.sort((p, q) => p[2] - q[2] || p[1] - q[1] || p[0] - q[0]).find(([x, y]) => canFit(s, k, x, y));
  return at ? [at[0], at[1]] : null;
}
/** Everything in its box is put where it goes, the largest first. Returns how many found a place. */
export function layOut(s: Shop): number {
  let n = 0;
  for (const k of [...s.box].sort((a, b) => FIX[b].w * FIX[b].h - FIX[a].w * FIX[a].h || Number(!!FIX[a].seats) - Number(!!FIX[b].seats))) {
    const at = placeFor(s, k);
    if (!at) continue;
    s.box.splice(s.box.indexOf(k), 1);
    s.fix.push({ id: s.next++, k, x: at[0], y: at[1] });
    n++;
  }
  s.rev++;
  return n;
}
export function putFix(s: Shop, from: string | number, x: number, y: number): boolean {
  const k = typeof from === "string" ? from : s.fix.find((q) => q.id === from)?.k;
  if (!k || !canFit(s, k, x, y, typeof from === "number" ? from : -1)) return false;
  if (typeof from === "number") Object.assign(s.fix.find((q) => q.id === from)!, { x, y });
  else {
    s.box.splice(s.box.indexOf(k), 1);
    s.fix.push({ id: s.next++, k, x, y });
  }
  s.rev++;
  return true;
}
export function takeFix(s: Shop, id: number): void {
  const i = s.fix.findIndex((q) => q.id === id && q.k !== "tezgah");
  if (i < 0) return;
  s.box.push(s.fix.splice(i, 1)[0].k);
  s.rev++;
}

let last: World | null = null,
  fitted = "-";
/** Tell the map what stands in the shop, and where one stands or sits in it. Asked before every step. */
export function fitShop(w: World): void {
  const s = w.player.shop,
    key = s ? `${HERE.n}|${s.at}|${s.since}|${s.rev}` : `${HERE.n}`;
  if (last === w && fitted === key) return;
  last = w;
  fitted = key;
  if (!s || HERE.id !== FIRST) {
    setFurniture([], "dukkan");
    setSpots([]);
    return;
  }
  setFurniture(s.fix.flatMap((q) => cellsOf(q.k, q.x, q.y).map(([x, y]) => y * W + x)), "dukkan");
  const at = SHOP_ROOMS[s.at],
    spot = (id: string, t: string, x: number, y: number, fx: number, fy: number, sit = false): Spot => ({ id, t, x: x + 0.5, y: y + 0.5, fx, fy, cx: x, cy: y, sit });
  setSpots([
    ...at.behind.map(([x, y], i) => spot(`w.dk${i ? i + 1 : ""}`, "work", x, y, 0, 1)),
    ...at.before.map(([x, y], i) => spot(`c.dk${i ? i + 1 : ""}`, "cust", x, y, 0, -1)),
    ...seatsOf(s).map(([x, y, fx, fy], i) => spot(`dk.${i}`, "dukkan", x, y, fx, fy, true)),
  ]);
}
export const seatsOf = (s: Shop): [number, number, number, number][] => s.fix.flatMap((q) => (FIX[q.k].seats ?? []).map(([i, j, fx, fy]): [number, number, number, number] => [q.x + i, q.y + j, fx, fy]));
export const shelfRoom = (s: Shop): { raf: number; soguk: number } => ({ raf: s.fix.reduce((v, q) => v + (FIX[q.k].raf ?? 0), 0), soguk: s.fix.reduce((v, q) => v + (FIX[q.k].soguk ?? 0), 0) });
/** How full it looks, 0 (bare) to 3: the shelves, the cold and the pots. */
export function shopFills(s: Shop): { raf: number; soguk: number; tencere: number } {
  const room = shelfRoom(s),
    pots = kindOf(s.kind).wares.filter((q) => q.pot),
    step = (v: number): number => (v <= 0.02 ? 0 : v < 0.3 ? 1 : v < 0.62 ? 2 : 3);
  return { raf: room.raf ? step((held(s, false) / room.raf) * 1.25) : 0, soguk: room.soguk ? step((held(s, true) / room.soguk) * 1.25) : 0, tencere: pots.length ? step(pots.reduce((v, q) => v + Math.min(1, have(s, q.id) / 6), 0) / pots.length) : 0 };
}
/** What people make of the place to look at. */
export const lookOf = (s: Shop): number => s.fix.reduce((v, q) => v + (FIX[q.k].zevk ?? 0), 0) + Object.keys(s.up).reduce((v, k) => v + (FIX[k]?.zevk ?? 0), 0);

// ---- stock ---------------------------------------------------------------------------------------------------------------------------
export const have = (s: Shop, id: string): number => (s.stock[id] ?? []).reduce((v, [n]) => v + n, 0);
export const wareOf = (s: Shop, id: string): Ware => kindOf(s.kind).wares.find((q) => q.id === id)!;
/** Bought every morning, because it does not last the night. */
export const daily = (q: Ware): boolean => !!q.pot || q.life === 1;
export const priceOf = (s: Shop, id: string): number => Math.round(wareOf(s, id).price * STEPS[s.price[id] ?? 2] * 20) / 20;
const held = (s: Shop, cold: boolean): number => kindOf(s.kind).wares.reduce((v, q) => v + (!q.pot && !q.hour && !!q.cold === cold ? have(s, q.id) : 0), 0);
export const freeRoom = (s: Shop, cold: boolean): number => Math.max(0, (cold ? shelfRoom(s).soguk : shelfRoom(s).raf) - held(s, cold));
function take(s: Shop, id: string, n: number): number {
  const list = s.stock[id] ?? [];
  let left = n;
  while (left > 0 && list.length) {
    const b = list[0],
      by = Math.min(b[0], left);
    b[0] -= by;
    left -= by;
    if (b[0] <= 0) list.shift();
  }
  return n - left;
}
function put(s: Shop, id: string, n: number, day: number): void {
  if (n > 0) (s.stock[id] ??= []).push([n, day]);
}
const inSeason = (q: Ware, mo: number): boolean => !q.months || q.months.includes(mo);
/** Whether this can be asked for here at all. */
export const sellable = (s: Shop, q: Ware, mo: number): boolean => inSeason(q, mo) && (!NEEDS[q.id] || !!s.up[NEEDS[q.id]]);
/** How much of a thing goes in a day that the shop is open: what was sold and what was asked for and not there. */
export function pace(s: Shop, id: string): number {
  const days = s.log.slice(-10);
  if (!days.length) {
    // nothing to go by yet: a share of the baskets that a new shop fills
    const t = kindOf(s.kind),
      all = t.wares.reduce((v, q) => v + q.w, 0);
    return (18 * ((t.basket[0] + t.basket[1]) / 2) * wareOf(s, id).w * (1 + (wareOf(s, id).up ?? 1)) * 0.5) / all;
  }
  return days.reduce((v, d) => v + (d.sold[id] ?? 0) + (d.miss[id] ?? 0) * 0.7, 0) / days.length;
}
/** The mornings on which the wholesaler's lorry comes: Tuesday and Friday. */
const TRUCK = 0b0010010;
export function nextTruck(m: number): number {
  for (let d = dayOf(m); ; d++) {
    const at = d * DAY + hm(7, 30);
    // an order is in by ten at night the evening before
    if (TRUCK & (1 << dowOf(d * DAY)) && m < at - 9.5 * 60) return at;
  }
}
/** What it would take to be stocked until the lorry after next. */
export function needs(s: Shop, m: number): Record<string, number> {
  const t = kindOf(s.kind),
    mo = dateOf(m).mo,
    days = (nextTruck(nextTruck(m) + 60) - m) / DAY + 1,
    out: Record<string, number> = {},
    room = { raf: freeRoom(s, false), soguk: freeRoom(s, true) };
  for (const c of s.coming) for (const id in c.goods) room[wareOf(s, id).cold ? "soguk" : "raf"] -= c.goods[id];
  const wish = t.wares.filter((q) => !daily(q) && !q.hour && sellable(s, q, mo)).map((q) => {
    const on = have(s, q.id) + s.coming.reduce((v, c) => v + (c.goods[q.id] ?? 0), 0),
      reach = q.life ? Math.min(days, q.life * 0.9) : days;
    return { q, n: Math.max(0, Math.ceil(pace(s, q.id) * reach * 1.25 + 1 - on)) };
  });
  for (const cold of [false, true]) {
    const mine = wish.filter((x) => !!x.q.cold === cold),
      sum = mine.reduce((v, x) => v + x.n, 0),
      fit = Math.min(1, Math.max(0, room[cold ? "soguk" : "raf"]) / Math.max(1, sum));
    for (const x of mine) if (Math.floor(x.n * fit) > 0) out[x.q.id] = Math.floor(x.n * fit);
  }
  return out;
}
/** What the wholesaler asks beside the usual: a frost in the south is on every bill, and two shops on one lorry pay less. */
export const wholesale = (w: World, s: Shop): number => ({ bakkal: arzOf(w, "gida"), bufe: arzOf(w, "gida"), lokanta: Math.max(arzOf(w, "gida"), arzOf(w, "yemek")), kafe: arzOf(w, "cay") }[s.kind as "bakkal"] ?? 1) * (s.f.ortak ? 0.94 : 1);
export const billOf = (w: World, s: Shop, goods: Record<string, number>): number => r2(Object.entries(goods).reduce((v, [id, n]) => v + wareOf(s, id).cost * n, 0) * wholesale(w, s));
export const tabLimit = (s: Shop): number => Math.round((250 + s.ad * 14) / 50) * 50;
/** Ask for goods with the next lorry: no more than there is money for, since what cannot be paid at the door goes back. */
export function order(w: World, goods: Record<string, number>): string {
  const s = w.player.shop!,
    p = w.player,
    m = minuteOf(w);
  let list = Object.fromEntries(Object.entries(goods).filter(([id, n]) => n > 0 && !!wareOf(s, id)));
  if (!Object.keys(list).length) return "Eksik bir şey yok; raflar da öyle diyor.";
  const all = billOf(w, s, list),
    owed = s.coming.reduce((v, c) => v + c.sum, 0),
    can = Math.max(s.till + able(p) - owed, s.onTab ? tabLimit(s) - s.tab - owed : 0),
    less = all > can;
  if (less) list = Object.fromEntries(Object.entries(list).map(([id, n]): [string, number] => [id, Math.floor((n * Math.max(0, can) * 0.94) / all)]).filter(([, n]) => n > 0));
  if (!Object.keys(list).length) return "Mal alacak para yok: ne kasada ne sende.";
  const sum = billOf(w, s, list),
    at = nextTruck(m);
  s.coming.push({ m: at, goods: list, sum });
  return `${less ? "Paran kadar sipariş verildi" : "Sipariş verildi"}: ${tl(sum)}. Kamyon ${dateText(at, false)} sabahı 07:30'da kapıda${s.onTab ? "; deftere yazılacak" : "; parası kapıda ödenir"}.`;
}
/** Money for the shop: out of its till, then the bank, then the purse. `told`: whether the story of the days hears of what
 *  comes out of the player's own; what is done through a door is written down there. */
export function fromShop(w: World, sum: number, told = true): boolean {
  const p = w.player,
    s = p.shop!;
  if (s.till + able(p) < sum) return false;
  const a = Math.min(s.till, sum),
    b = Math.min(Math.max(0, p.fin.bank), sum - a);
  s.till = r2(s.till - a);
  p.fin.bank = r2(p.fin.bank - b);
  p.money = r2(p.money - (sum - a - b));
  if (told && sum > a) watch.purse?.("dükkân", a - sum);
  return true;
}
function lorry(w: World, m: number): void {
  const s = w.player.shop!;
  for (const c of s.coming.filter((q) => m >= q.m)) {
    // snow on the hill, a flat tyre: now and then it is tomorrow
    if (rnd2(w) < (isWinter(m) ? 0.12 : 0.04) && !(s.f.gecikti === dayOf(m))) {
      c.m += DAY;
      s.f.gecikti = dayOf(m) + 1;
      text(w, "toptan", "Kamyon yolda kaldı. Yarın sabah kapındayız, söz. Bu sefer söz.", { kind: "bilgi", read: true });
      continue;
    }
    s.coming.splice(s.coming.indexOf(c), 1);
    if (s.onTab && s.tab + c.sum <= tabLimit(s) && !(s.tab && m > s.tabDue)) {
      if (!s.tab) s.tabDue = m + 30 * DAY;
      s.tab = r2(s.tab + c.sum);
    } else if (!fromShop(w, c.sum)) {
      text(w, "toptan", `Kapına geldik, ${tl(c.sum)} yok dedin. Mal geri gitti, yolu da sana yazdık: ${tl(20)}.`, { kind: "bilgi" });
      s.owe = r2(s.owe + 20);
      continue;
    }
    s.month.cost = r2(s.month.cost + c.sum);
    for (const id in c.goods) put(s, id, c.goods[id], dayOf(m));
  }
}
/** The morning's bread and pots: as many as have been going, or as many as were said. */
function morning(w: World, m: number, told = true): void {
  const s = w.player.shop!,
    t = kindOf(s.kind),
    mo = dateOf(m).mo,
    fresh = t.wares.filter((q) => daily(q) && sellable(s, q, mo));
  if (!fresh.length || s.f.sabah === dayOf(m)) return;
  s.f.sabah = dayOf(m);
  let sum = 0;
  for (const q of fresh) {
    if (s.auto || s.pots[q.id] === undefined) s.pots[q.id] = Math.max(2, Math.ceil(pace(s, q.id) * 1.12));
    const n = s.pots[q.id],
      cost = r2(q.cost * n * wholesale(w, s));
    if (!n || !fromShop(w, cost, told)) continue;
    sum += cost;
    put(s, q.id, n, dayOf(m));
  }
  s.month.cost = r2(s.month.cost + sum);
}
/** What has had its day is thrown away; whoever looks after the shelves has fed the cats with it. */
function spoil(w: World, day: number): void {
  const s = w.player.shop!;
  let lost = 0;
  for (const q of kindOf(s.kind).wares) {
    if (!q.life) continue;
    const list = s.stock[q.id] ?? [],
      gone = list.filter(([, d]) => day - d >= q.life!);
    for (const b of gone) lost += b[0] * q.cost;
    if (gone.length) s.stock[q.id] = list.filter(([, d]) => day - d < q.life!);
  }
  s.today.waste = r2(s.today.waste + lost);
}

// ---- who is behind the counter ---------------------------------------------------------------------------------------------------------
export const isOpenDay = (s: Shop, day: number): boolean => !!(s.days & (1 << dowOf(day * DAY)));
export const inHours = (s: Shop, m: number): boolean => m >= s.ready && isOpenDay(s, dayOf(m)) && todOf(m) >= s.open[0] && todOf(m) < s.open[1];
/** The hands that are at their place just now. */
export const handsOn = (w: World): Npc[] => {
  const s = w.player.shop;
  return s ? s.hands.map((h) => npcOf(w, h.who)!).filter((n) => n && n.act.type === "work" && !!n.act.spot?.startsWith("w.dk") && !moving(n) && visible(n)) : [];
};
export const tending = (w: World): boolean => w.player.held === "dukkan" || handsOn(w).length > 0;
export const isOpenNow = (w: World): boolean => {
  const s = w.player.shop;
  return !!s && minuteOf(w) >= s.ready && todOf(minuteOf(w)) >= hm(6) && tending(w) && (w.player.held === "dukkan" || inHours(s, minuteOf(w)));
};
/** Whether the player has to open up themselves on a day: nobody else will. Whoever has a post to go to that day cannot. */
export const mustOpen = (w: World, s: Shop, day: number): boolean =>
  isOpenDay(s, day) && !s.hands.some((h) => h.off !== dowOf(day * DAY) && day * DAY >= h.since) && !worksOn(w.player.career, day);
/** The next time the player is wanted at their own door, however far off. */
export function nextOpening(w: World): { m: number; x: number; y: number } | null {
  const s = w.player.shop,
    m = minuteOf(w);
  if (!s || disarida(w)) return null;
  const [x, y] = buildingById(s.at).door!.out;
  for (let d = Math.max(dayOf(m), dayOf(s.ready)); d < dayOf(m) + 9; d++) {
    if (!mustOpen(w, s, d) || (d === dayOf(m) && (s.f.acti === d || todOf(m) > s.open[1] - 90))) continue;
    return { m: Math.max(d * DAY + s.open[0], d === dayOf(m) ? m : 0), x: x + 0.5, y: y + 0.6 };
  }
  return null;
}
/** The shop calls: it is time to open and nobody has. */
export function shopCall(w: World, ahead = 30): { m: number; x: number; y: number; name: string; label: string } | null {
  const s = w.player.shop,
    m = minuteOf(w);
  if (!s || disarida(w) || w.player.held || m < s.ready || s.f.acti === dayOf(m) || !mustOpen(w, s, dayOf(m))) return null;
  const from = dayOf(m) * DAY + s.open[0],
    d = buildingById(s.at).door!.out;
  return m >= from - ahead && m < dayOf(m) * DAY + s.open[1] - 90 ? { m: from, x: d[0] + 0.5, y: d[1] + 0.6, name: shopName(s), label: "Dükkânı aç" } : null;
}
/** Whether the player will be behind their own counter at a time: a day on which nobody else opens. */
export function keepsShopAt(w: World, at: number): boolean {
  const s = w.player.shop;
  return !!s && !disarida(w) && at >= s.ready && mustOpen(w, s, dayOf(at)) && todOf(at) > s.open[0] - 30 && todOf(at) < s.open[1] + 10;
}
/** What can be done where the player stands: get behind the counter, look at the book, or look at a room that is to let. */
export function shopTarget(w: World): { t: { kind: "job" | "svc"; id: string; label: string; x: number; y: number }; d: number } | null {
  if (disarida(w)) return null;
  const p = w.player,
    s = p.shop,
    m = minuteOf(w),
    v = venueAt(p.x, p.y);
  if (v ? !isShopRoom(v.id) : !!roomAt(Math.floor(p.x), Math.floor(p.y))) return null;
  for (const r of ROOMS) {
    const [cx, cy] = SHOP_ROOMS[r.id].counter,
      out = buildingById(r.id).door!.out;
    if (v ? v.id !== r.id : Math.hypot(out[0] + 0.5 - p.x, out[1] + 0.5 - p.y) > 1.1) continue;
    const at = v ? { x: cx + 1, y: cy + 0.5 } : { x: out[0] + 0.5, y: out[1] + 0.5 },
      // before one's own door nothing else is meant, whatever is parked there
      d = v ? Math.max(0, Math.hypot(at.x - p.x, (at.y - p.y) * 0.8) - 0.9) : 0;
    if (s?.at !== r.id) return { t: { kind: "svc", id: `yer:${r.id}`, label: `Boş dükkân · ${r.name}`, ...at }, d: 0.5 };
    const tod = todOf(m),
      can = m >= s.ready && tod >= s.open[0] - 60 && tod < Math.max(s.open[1] - 15, 0);
    return can ? { t: { kind: "job", id: "dukkan", label: `Tezgâha geç · ${shopName(s)}`, ...at }, d } : { t: { kind: "svc", id: "dukkan", label: `Dükkânın defteri · ${shopName(s)}`, ...at }, d };
  }
  return null;
}
/** Whether the player is in their shop, or at its door. */
export const atShop = (w: World): boolean => {
  const s = w.player.shop;
  if (!s || disarida(w)) return false;
  const d = buildingById(s.at).door!.out;
  return venueAt(w.player.x, w.player.y)?.id === s.at || Math.hypot(w.player.x - d[0] - 0.5, w.player.y - d[1] - 0.5) < 1.4;
};
/** Behind the counter, until the shutters come down or one has had enough. */
export function tend(w: World): string {
  const p = w.player,
    s = p.shop,
    m = minuteOf(w),
    tod = todOf(m);
  if (!s) return "";
  if (m < s.ready) return `Ustalar daha içeride; ${dateText(s.ready, false)} ${clockText(s.ready)} bitmiş olur.`;
  if (!atShop(w)) return `${shopName(s)} burası değil.`;
  if (p.energy < 10) return "Ayakta zor duruyorsun. Tezgâh bekler, sen bekleme; git uyu.";
  const until = dayOf(m) * DAY + Math.max(s.open[1], Math.min(hm(23, 30), tod + 60));
  if (tod < hm(6) || until - m < 15) return "Bu saatte müşteri değil, rüzgâr gelir.";
  const at = SHOP_ROOMS[s.at].behind[0],
    there = w.spots["w.dk"];
  if (there && there !== "player") {
    // whoever works here moves over
    const n = npcOf(w, there);
    if (n && !w.spots["w.dk2"]) {
      release(w, n);
      n.act.spot = "w.dk2";
      w.spots["w.dk2"] = n.id;
      [n.x, n.y] = [SPOTS["w.dk2"].x, SPOTS["w.dk2"].y];
    }
  }
  hold(w, "dukkan", until - m);
  w.spots["w.dk"] = "player";
  Object.assign(p, { x: at[0] + 0.5, y: at[1] + 0.5, fx: 0, fy: 1 });
  const first = s.f.acti !== dayOf(m);
  s.f.acti = dayOf(m);
  s.f.gir = m;
  s.last = dayOf(m);
  morning(w, m, false);
  if (first) {
    p.done.dukkan = (p.done.dukkan ?? 0) + 1;
    s.f.an = rnd2(w) < 0.23 ? m + rint2(w, 40, Math.max(50, until - m - 60)) : 0;
  }
  const late = tod - s.open[0];
  if (first && late > 40 && isOpenDay(s, dayOf(m))) {
    s.ad = Math.max(0, s.ad - 0.6);
    return `Kepenk ${late} dakika geç kalktı. Kapının önünde bir ekmek kırıntısı var; biri beklemiş, gitmiş.`;
  }
  return first ? pick2(w, ["Kepengi kaldırdın. Bütün cadde duydu, istediğin de buydu.", "Işıkları yaktın, tezgâhı sildin. İlk müşteri hep en tuhafıdır.", "Kapıdaki kâğıdı çevirdin: AÇIK."]) : "Tezgâhın arkasına geçtin.";
}
/** Out from behind the counter, before closing time. */
export function stepOut(w: World): string {
  const p = w.player,
    s = p.shop;
  if (p.held !== "dukkan" || !s) return "";
  letGo(w);
  const d = buildingById(s.at).door!.in;
  Object.assign(p, { x: d[0] + 0.5, y: d[1] + 0.5 });
  tire(w);
  return handsOn(w).length ? "Dükkânı bıraktın; tezgâh boş değil." : "\"Hemen geliyorum\" kâğıdını astın. Hemen, geniş bir kelimedir.";
}
function letGo(w: World): void {
  const p = w.player;
  p.held = null;
  p.sleepUntil = 0;
  if (w.spots["w.dk"] === "player") delete w.spots["w.dk"];
}
/** What the hours behind the counter take and teach. */
function tire(w: World): void {
  const p = w.player,
    s = p.shop!,
    hours = Math.max(0, (minuteOf(w) - (s.f.gir ?? 0)) / 60);
  s.f.gir = minuteOf(w);
  train(w, kindOf(s.kind).attr, hours * 0.7);
  train(w, "karizma", hours * 0.3);
  if (hours > 4) p.career.exp.market = r2((p.career.exp.market ?? 0) + 1 / 6);
}
/** The shutters come down; the till is counted. */
export function shopShut(w: World): string {
  const p = w.player,
    s = p.shop!;
  if (p.career.at?.k === "dukkan") shopAct(w, quiet(w), true);
  letGo(w);
  const d = buildingById(s.at).door!.in;
  Object.assign(p, { x: d[0] + 0.5, y: d[1] + 0.5 });
  tire(w);
  inch(p, "taninirlik", 0.12, 60);
  inch(p, "itibar", s.ad >= 60 ? 0.1 : 0.03, 70);
  // the day's takings do not sleep in the till: what two mornings do not need goes along
  const out = s.owe ? 0 : Math.floor((s.till - Math.max(150, s.log.slice(-6).reduce((v, d) => v + d.cost, 0) / 3)) / 10) * 10;
  if (out >= 50) {
    s.till = r2(s.till - out);
    if (p.fin.icra) p.money = r2(p.money + out);
    else p.fin.bank = r2(p.fin.bank + out);
    watch.purse?.("dükkân", out);
  }
  const t = s.today,
    want = Object.entries(t.miss).sort((a, b) => b[1] - a[1])[0];
  return `Kepenk indi: ${t.n ? `${t.n} müşteri, ${tl(t.sales)} satış` : "bugün kapıyı yalnız sen açtın"}${want && want[1] > 1 ? `. ${want[1]} kişi ${wareOf(s, want[0]).name.toLocaleLowerCase("tr")} sordu, yoktu` : ""}.${out >= 50 ? ` ${tl(out)} ${p.fin.icra ? "cebine girdi" : "bankaya yattı"}; kasada ${tl(s.till)} var.` : ""}`;
}

// ---- who comes, and why ------------------------------------------------------------------------------------------------------------------
/** How the prices stand beside the fair ones, by what is asked for most: 1 is fair. */
export function dearness(s: Shop): number {
  const t = kindOf(s.kind),
    all = t.wares.reduce((v, q) => v + q.w, 0);
  return t.wares.reduce((v, q) => v + STEPS[s.price[q.id] ?? 2] * q.w, 0) / all;
}
/** The share of what is asked for that is there. */
export function choice(w: World, s: Shop): number {
  const mo = dateOf(minuteOf(w)).mo,
    list = kindOf(s.kind).wares.filter((q) => inSeason(q, mo)),
    all = list.reduce((v, q) => v + q.w, 0);
  return list.reduce((v, q) => v + (sellable(s, q, mo) && (q.hour || have(s, q.id) > 0) ? q.w : 0), 0) / Math.max(1, all);
}
/** What draws people here, one by one: for the page that explains it, and multiplied for the visits themselves. */
export function pulls(w: World, s: Shop): { ad: number; fiyat: number; cesit: number; goz: number; yer: number; tabela: number; sahip: number } {
  const d = dearness(s),
    m = minuteOf(w);
  return {
    ad: 0.45 + s.ad / 91,
    fiyat: d <= 1 ? d ** -1.2 : d ** -3.6,
    cesit: 0.3 + 0.7 * choice(w, s),
    goz: 0.94 + Math.min(0.2, lookOf(s) / 70),
    yer: roomOf(s.at).pass,
    tabela: (1 + (s.up.tabela ? 0.07 : 0) + (s.boost > m ? 0.16 : 0)) * (w.yapi && allHere() ? panoda(w) : 1),
    sahip: 0.6 + 0.4 * eyeOf(s),
  };
}
/** The master's eye: with an owner who is there for some hours it runs as it should, with one who looks in once a day it gets along, and
 *  one that is left to others slackens within a fortnight. */
export const EYE = { look: 45, stay: 180, looked: 70 };
export const eyeOf = (s: Shop): number => (s.f.goz ?? 100) / 100;
const age3 = (n: Npc): 0 | 1 | 2 => (n.age <= 30 ? 0 : n.age < 60 ? 1 : 2);
/** How much one neighbour cares for such a place at all: it is theirs, and does not change. */
export const taste = (n: Npc, kind: string): number => 0.55 + hash(hashStr(n.id), hashStr(kind), 23) * 0.95 + (kind === "kafe" && n.hobbies.includes("tea") ? 0.2 : 0);
/** What a street spends does not grow because more people walk in it: whoever came later (Npc.rg) takes a share, and adds none. */
function pay(w: World): number {
  let original = 0, local = 0;
  for (const n of w.npcs) if (semtiOf(n) === FIRST) {
    local++;
    if (n.rg === undefined) original++;
  }
  return original / Math.max(1, local);
}
/** Visits a week from one neighbour, as things stand. */
export function wishes(w: World, s: Shop, n: Npc): number {
  const t = kindOf(s.kind),
    p = pulls(w, s),
    home = n.home ? buildingById(n.home).x0 : 60,
    near = 1.22 - Math.min(0.5, Math.abs(home - buildingById(s.at).x0) / 160),
    rel = 1 + Math.max(-0.5, Math.min(0.3, (n.rel.player ?? 0) / 150));
  return pay(w) * musteriPayi(minuteOf(w), ["kafe", "lokanta", "internet", "ders"].includes(s.kind)) * (t.season?.[dateOf(minuteOf(w)).mo] ?? 1) * t.rate[age3(n)] * taste(n, s.kind) * p.ad * p.fiyat * p.cesit * p.goz * p.yer * p.tabela * p.sahip * ((s.f.savas ?? 0) > minuteOf(w) ? 0.86 : 1) * near * rel * (0.72 + (s.habit[n.id] ?? 0) / 180);
}
/** When a neighbour will next think of coming: counted from when they last meant to, for they do not come less often just
 *  because it took them until the evening to get away. */
const again = (w: World, s: Shop, n: Npc, m: number): number => {
  const gap = ((7 * DAY) / Math.max(0.05, wishes(w, s, n))) * (0.55 + rnd2(w) * 0.9);
  return Math.round(Math.max(m + Math.min(gap, DAY) * 0.3, Math.max(s.due[n.id] ?? m, m - 2 * DAY) + gap));
};
/** Minutes that go on making what is asked for, on an average order. */
const toMake = (t: Trade): number => t.wares.reduce((v, q) => v + (q.make ?? 0) * q.w, 0) / t.wares.reduce((v, q) => v + q.w, 0);
/** How fast they are served: by whoever is behind the counter, and faster still by two. */
export function quickness(w: World): number {
  const s = w.player.shop!,
    all = [...handsOn(w).map((n) => HANDS[n.id]?.hiz ?? 0.6), ...(w.player.held === "dukkan" ? [0.45 + w.player.rpg.attr[kindOf(s.kind).attr] * 0.05] : [])].sort((a, b) => b - a);
  return Math.min(1.1, (all[0] ?? 0.5) + (all[1] ?? 0) * 0.35);
}
/** A free place to stand or sit at, or nothing. */
function spotFor(w: World, s: Shop): string | null {
  const t = kindOf(s.kind);
  if (t.sit) {
    const n = seatsOf(s).length;
    for (let i = 0, k = Math.floor(rnd2(w) * Math.max(1, n)); i < n; i++) if (!w.spots[`dk.${(i + k) % n}`]) return `dk.${(i + k) % n}`;
    if (!["kafe", "lokanta"].includes(s.kind)) return null;
  }
  return SHOP_ROOMS[s.at].before.map((_, i) => `c.dk${i ? i + 1 : ""}`).find((id) => !w.spots[id]) ?? null;
}
/** Asked whenever a neighbour has time on their hands, or is hungry: do they come by? */
export function callShop(w: World, n: Npc, m: number, hungry = false): boolean {
  const s = w.player.shop;
  if (!s || disarida(w) || semtiOf(n) !== FIRST || m < s.ready || s.hands.some((h) => h.who === n.id)) return false;
  const t = kindOf(s.kind);
  if (hungry && !t.meal) return false;
  const due = (s.due[n.id] ??= m + Math.round(DAY * (0.1 + rnd2(w) * 5)));
  if (m < due) return false;
  if (!isOpenNow(w) || todOf(m) > s.open[1] - 20) {
    if (inHours(s, m) && todOf(m) >= s.open[0] + 15 && todOf(m) < s.open[1] - 40) {
      // it says it is open, and it is not: once is chance
      s.f.kapali = (s.f.kapali ?? 0) + 1;
      s.ad = Math.max(0, s.ad - 0.12);
      s.habit[n.id] = Math.max(0, (s.habit[n.id] ?? 0) - 6);
      s.due[n.id] = m + Math.round(DAY * (0.7 + rnd2(w)));
    } else s.due[n.id] = (dayOf(m) + (todOf(m) < s.open[0] ? 0 : 1)) * DAY + s.open[0] + rint2(w, 20, 300);
    return false;
  }
  const spot = spotFor(w, s);
  if (!spot) {
    // nowhere to stand: later, or somewhere else
    if (rnd2(w) < 0.4) {
      s.today.lost++;
      s.ad = Math.max(0, s.ad - 0.12);
      s.due[n.id] = again(w, s, n, m);
    } else s.due[n.id] = m + rint2(w, 20, 70);
    return false;
  }
  return goSpot(w, n, spot, dur("dukkan", spot.startsWith("dk") ? rint2(w, t.sit![0], t.sit![1]) : Math.max(3, Math.round((rint2(w, 5, 9) + toMake(t)) * (1.55 - quickness(w))))));
}
/** At the counter, or at a table: what they take, what they do not find, and what they pay. */
export function serve(w: World, n: Npc, m: number, minutes: number, spot: string): void {
  const s = w.player.shop;
  if (!s || disarida(w) || semtiOf(n) !== FIRST) return;
  const t = kindOf(s.kind),
    mo = dateOf(m).mo,
    tod = todOf(m),
    sits = spot.startsWith("dk"),
    fetched = s.jobs.find((q) => q.who === n.id && m >= q.due - 120);
  s.due[n.id] = again(w, s, n, m);
  if (!isOpenNow(w)) return;
  let sum = 0,
    cost = 0,
    glad = 0,
    took = 0,
    short = 0, // what they came for and went without
    k = s.habit[n.id] === undefined && m - s.ready < 9 * DAY ? "ilk" : "",
    about = "";
  if (fetched) {
    if (fetched.st === "hazir") {
      const late = m > fetched.due + DAY;
      sum += late ? r2(fetched.price * 0.85) : fetched.price;
      cost += fetched.parts;
      glad += late ? 0 : 2;
      k = late ? "gec" : "hazir";
      took++;
      s.jobs.splice(s.jobs.indexOf(fetched), 1);
      p0(w).done.tamir = (p0(w).done.tamir ?? 0) + 1;
    } else {
      k = "gec";
      glad -= 3;
      s.habit[n.id] = Math.max(0, (s.habit[n.id] ?? 0) - 10);
      fetched.due = m + 2 * DAY;
      s.due[n.id] = fetched.due;
    }
  } else if (t.mends && s.jobs.length < 13 && rnd2(w) < 0.8) {
    const q = t.mends[Math.floor(rnd2(w) * t.mends.length)],
      load = s.jobs.reduce((v, x) => v + x.left, 0),
      due = (dayOf(m) + 2 + Math.floor(load / 240)) * DAY + s.open[0] + 60 + rint2(w, 0, 300);
    s.jobs.push({ id: s.next++, who: n.id, k: q.id, price: Math.round(q.price * STEPS[s.price.tamir ?? 2]), parts: q.parts, left: q.mins, due, st: "bekliyor" });
    s.due[n.id] = due;
    took++;
    glad++;
  }
  // the basket
  const list = t.wares.filter((q) => inSeason(q, mo) && (q.from ?? 0) <= tod && tod < (q.to ?? DAY)),
    many = t.basket[0] + Math.floor(rnd2(w) * (t.basket[1] - t.basket[0] + 1)) + (sits && t.wares[0].hour ? 1 : 0);
  for (let i = 0; i < many && list.length; i++) {
    const all = list.reduce((v, q) => v + q.w, 0);
    let r = rnd2(w) * all,
      q = list[0];
    if (i === 0 && sits && t.wares[0].hour) q = t.wares[0];
    else for (const x of list) if ((r -= x.w) < 0) {
      q = x;
      break;
    }
    list.splice(list.indexOf(q), 1);
    if (q.hour && !sits) continue;
    if (!sellable(s, q, mo) || (!q.hour && have(s, q.id) < 1)) {
      s.today.miss[q.id] = (s.today.miss[q.id] ?? 0) + 1;
      glad -= 0.4;
      short++;
      k ||= "yok";
      about ||= q.id;
      continue;
    }
    const step = STEPS[s.price[q.id] ?? 2],
      wants = 1 + Math.floor(rnd2(w) * (q.up ?? 1)),
      got = q.hour ? 1 : Math.min(wants, have(s, q.id)),
      price = r2(priceOf(s, q.id) * (q.hour ? Math.max(1, Math.round((minutes / 60) * 2) / 2) : got));
    if (step > 1 && rnd2(w) < (step - 1) * 1.5) {
      glad -= 0.8; // put back on the shelf, with a look
      short++;
      k ||= "pahali";
      about ||= q.id;
      continue;
    }
    if (sum + price > n.money && !(took === 0 && writes(s, n) && sum + price <= 40)) continue;
    if (!q.hour) {
      take(s, q.id, got);
      cost += q.cost * got;
      if (got < wants) s.today.miss[q.id] = (s.today.miss[q.id] ?? 0) + wants - got;
    }
    sum = r2(sum + price);
    glad += step < 1 ? 1.25 : step > 1 ? 1 - (step - 1) * 0.8 : 1;
    took++;
    s.today.sold[q.id] = (s.today.sold[q.id] ?? 0) + got;
  }
  if (sum > 0) {
    const cash = Math.min(sum, n.money);
    n.money = r2(n.money - cash);
    s.till = r2(s.till + cash);
    if (sum > cash) {
      const old = s.book[n.id];
      s.book[n.id] = { sum: r2((old?.sum ?? 0) + sum - cash), since: old?.since ?? m };
      k = "deftere";
    }
    s.today.sales = r2(s.today.sales + sum);
    s.today.cost = r2(s.today.cost + cost);
    s.month.sales = r2(s.month.sales + sum);
    if (t.meal && took) {
      n.hunger = Math.max(8, n.hunger - (sits ? 60 : 38));
      n.meals++;
    }
  }
  s.today.n++;
  if (!took) s.today.lost++;
  if (k || hash(m, hashStr(n.id), 88) < 0.5) s.said = { who: n.id, k: k || (dearness(s) < 0.93 ? "ucuz" : "iyi"), ware: about, m };
  const by = handsOn(w).reduce((v, h) => Math.max(v, HANDS[h.id]?.guler ?? 0.6), w.player.held === "dukkan" ? 0.55 + w.player.rpg.attr.karizma * 0.05 : 0);
  s.today.glad += Math.max(0, Math.min(100, 26 + 44 * Math.max(-0.6, Math.min(1.15, glad / Math.max(1, took + short))) + 22 * by + Math.min(8, lookOf(s) * 0.6)));
  s.habit[n.id] = Math.max(0, Math.min(100, (s.habit[n.id] ?? 0) + (took ? 6 : -5)));
  if (took && w.player.held === "dukkan" && rnd2(w) < 0.12) like(w, n.id, 1);
}
const p0 = (w: World): Player => w.player;
/** Whether somebody may have it written down. */
const writes = (s: Shop, n: Npc): boolean => s.trust === 2 || (s.trust === 1 && (n.rel.player ?? 0) >= 15) ? (s.book[n.id]?.sum ?? 0) < 60 : false;

// ---- those who work here ----------------------------------------------------------------------------------------------------------------------
/** Neighbours who would come, best known first, and what they ask for. */
export function handsFor(w: World): { n: Npc; ask: number; why: string }[] {
  const s = w.player.shop;
  return Object.keys(HANDS).flatMap((id) => {
    const n = npcOf(w, id);
    if (!n || s?.hands.some((h) => h.who === id)) return [];
    const rel = n.rel.player ?? 0,
      why = rel < 5 ? "seni tanımıyor" : (s?.f[`gitti:${id}`] ?? 0) > minuteOf(w) ? "bir süre dönmez" : w.player.love.who === id ? "aynı evde aynı iş, olmaz" : w.player.crew.hands.some((h) => h.id === id) ? "tayfanda" : (s?.hands.length ?? 0) >= 2 ? "iki kişiden fazlası sığmaz" : "";
    return [{ n, ask: Math.round(HANDS[id].ask * wageLevel(minuteOf(w)) * (rel >= 40 ? 0.94 : 1)), why }];
  }).sort((a, b) => Number(!!a.why) - Number(!!b.why) || (b.n.rel.player ?? 0) - (a.n.rel.player ?? 0));
}
/** What a hand on the books costs beside the wage in 2017: premiums, tax, the lot. */
export const ON_BOOKS = 0.487;
export function takeOn(w: World, id: string, ins: boolean): string {
  const s = w.player.shop!,
    q = handsFor(w).find((x) => x.n.id === id);
  if (!q) return "Öyle biri yok.";
  if (q.why) return `${q.n.title}: ${q.why}.`;
  const n = q.n,
    m = minuteOf(w),
    off = [0, 1, 2, 3, 4, 5, 6].find((d) => s.days & (1 << d)) ?? 0,
    pay = ins ? q.ask : Math.round(q.ask * 1.06);
  s.hands.push({ who: id, pay, ins, note: 60, since: (dayOf(m) + 1) * DAY, off: s.days === 127 ? off : -1, old: { job: n.job, wake: n.wake, bed: n.bed }, ...(level() === 1 ? {} : { lev: level() }) });
  setHours(w);
  like(w, id, 6);
  w.feed.push({ m, text: `${n.title} ${locative(shopName(s))} işe başlıyor.` });
  return `"${HANDS[id].say}" Yarın sabah tezgâhta. Ayda ${tl(pay)}${ins ? `, sigortası ayrıca ${tl(Math.round(pay * ON_BOOKS))}` : ", sigortasız; ikiniz de bunu sesli söylemediniz"}.`;
}
/** Those who work here keep the shop's hours. */
export function setHours(w: World): void {
  const s = w.player.shop;
  if (!s) return;
  s.hands.forEach((h) => {
    const n = npcOf(w, h.who);
    if (!n) return;
    n.job = { kind: "vendor", label: kindOf(s.kind).sit ? "servis" : "tezgâhtar", spot: "w.dk", start: s.open[0], end: s.open[1], days: h.off >= 0 ? s.days & ~(1 << h.off) : s.days };
    n.wake = Math.min(h.old.wake, s.open[0] - 60);
    n.bed = h.old.bed;
  });
}
/** Out of the shop again, back to what they did before. */
export function sendOff(w: World, id: string, how: "cikar" | "gider" | "kapandi"): string {
  const s = w.player.shop!,
    h = s.hands.find((q) => q.who === id),
    n = npcOf(w, id);
  if (!h || !n) return "Öyle bir çalışanın yok.";
  s.hands.splice(s.hands.indexOf(h), 1);
  Object.assign(n, { job: h.old.job, wake: h.old.wake, bed: h.old.bed });
  if (n.act.spot?.startsWith("w.dk") || n.goal?.spot?.startsWith("w.dk")) {
    release(w, n);
    n.goal = null;
    n.path = [];
    n.pi = 0;
    n.act = { type: "idle", until: minuteOf(w), data: undefined, spot: undefined };
  }
  s.f[`gitti:${id}`] = minuteOf(w) + 60 * DAY;
  const months = (minuteOf(w) - h.since) / (30 * DAY),
    due = r2((h.pay / 30) * Math.max(0, Math.min(30, dayOf(minuteOf(w)) - Math.max(dayOf(h.since), s.f.ucret ?? 0))) + (how === "cikar" && months >= 12 ? (h.pay * months) / 12 : how === "cikar" && h.ins ? h.pay / 2 : 0));
  if (due > 0 && !fromShop(w, due)) s.owe = r2(s.owe + due);
  s.month.out = r2(s.month.out + due);
  if (how === "cikar") {
    like(w, id, h.ins ? -12 : -18);
    if (!h.ins) {
      s.owe = r2(s.owe + 400);
      return `${n.title} önlüğü katlayıp bıraktı. Sigortasız çalıştırdığını Kuruma da katlayıp bıraktı: ${tl(400)} ceza yolda.`;
    }
    return `${n.title} ile vedalaştın${due ? `; hakkı ${tl(due)}` : ""}. Önlüğü sende kaldı.`;
  }
  return `${n.title} işi bıraktı.`;
}

// ---- opening, changing, giving up ----------------------------------------------------------------------------------------------------------------
/** What the fitters bring for a trade, less whatever this room has no place for; laid out as they would leave it. */
const plans = new Map<string, Shop>();
function planOf(at: string, kind: string): Shop {
  const key = `${at}|${kind}`;
  let s = plans.get(key);
  if (!s) {
    s = blank(at, kind);
    counter(s);
    for (const [k, n] of Object.entries(kindOf(kind).set)) for (let i = 0; i < n; i++) if (FIX[k].up) s.up[k] = 1;
      else if (k !== "tezgah") s.box.push(k);
    layOut(s);
    s.box = [];
    plans.set(key, s);
  }
  return s;
}
/** What the first day costs, line by line. */
export function setUpCost(w: World, at: string, kind: string): [string, number][] {
  const t = kindOf(kind),
    p = w.player,
    plan = planOf(at, kind),
    fix = plan.fix.reduce((v, q) => v + FIX[q.k].price, 0) + Object.keys(plan.up).reduce((v, k) => v + FIX[k].price, 0),
    first = firstGoods(plan, dateOf(minuteOf(w)).mo);
  return [
    ...(ownsRoom(p, at) ? [] : ([["Depozito ve ilk kira", roomOf(at).rent * 2]] as [string, number][])),
    ["Ruhsat, oda kaydı, tabela harcı", t.paper], ["Tezgâh, raf ve kurulum", fix], ...(first.sum ? ([["İlk mal", first.sum]] as [string, number][]) : []),
  ];
}
function firstGoods(s: Shop, mo: number): { goods: Record<string, number>; sum: number } {
  const room = shelfRoom(s),
    list = kindOf(s.kind).wares.filter((q) => !daily(q) && !q.hour && sellable(s, q, mo)).map((q) => ({ q, n: Math.max(3, Math.ceil(pace(s, q.id) * Math.min(5, (q.life ?? 9) * 0.8))) })),
    goods: Record<string, number> = {};
  // the shelves first, then the order: everything gets its share of the room there is
  for (const cold of [false, true]) {
    const mine = list.filter((x) => !!x.q.cold === cold),
      fit = Math.min(1, (cold ? room.soguk : room.raf) / Math.max(1, mine.reduce((v, x) => v + x.n, 0)));
    for (const x of mine) if (Math.floor(x.n * fit) > 0) goods[x.q.id] = Math.floor(x.n * fit);
  }
  return { goods, sum: r2(Object.entries(goods).reduce((v, [id, n]) => v + wareOf(s, id).cost * n, 0)) };
}
const blank = (at: string, kind: string): Shop => ({
  at, kind, name: "", since: 0, ready: 0, open: [...kindOf(kind).hours], days: 0b0111111, fix: [], up: {}, box: [], next: 1, rev: 1, stock: {}, price: {}, pots: {}, auto: true, coming: [], tab: 0, tabDue: 0, onTab: false, till: 0,
  owe: 0, red: 0, book: {}, trust: 1, ad: 34, habit: {}, due: {}, hands: [], jobs: [], today: { sales: 0, cost: 0, n: 0, lost: 0, glad: 0, waste: 0, sold: {}, miss: {} }, log: [], month: { sales: 0, cost: 0, out: 0 }, last: 0, boost: 0, f: {},
});
/** What stands in the way of opening one, or nothing. */
export function shopWhy(w: World, at: string, kind: string): string {
  if (disarida(w)) return "bu dükkân Daramcık'ta";
  const p = w.player,
    t = kindOf(kind),
    sum = setUpCost(w, at, kind).reduce((v, [, n]) => v + n, 0);
  if (p.shop) return "bir dükkânın var";
  if (p.biz) return "önce şu anki işini devret";
  if (todOf(minuteOf(w)) < hm(8) || todOf(minuteOf(w)) >= hm(20)) return "Nevzat uyuyor, anahtar onda; 08:00–20:00";
  if (p.fin.icra) return "icra dosyan varken vergi levhası çıkmaz";
  if (p.props.some((q) => q.id === `dk-${at}` && q.let)) return "içinde kiracın var";
  if (t.own && p.rpg.attr.zihin < t.own.zihin && !t.own.doc.some((d) => p.school.docs.includes(d)) && p.school.level < 2) return `bir belge ya da Zihin ${t.own.zihin} ister`;
  if (p.money + p.fin.bank < sum) return `${tl(sum)} gerekir`;
  return "";
}
export function openShop(w: World, at: string, kind: string): string {
  const p = w.player,
    m = minuteOf(w),
    t = kindOf(kind),
    why = shopWhy(w, at, kind);
  if (why) return `Olmadı: ${why}.`;
  const cost = setUpCost(w, at, kind),
    sum = r2(cost.reduce((v, [, n]) => v + n, 0)),
    s = fitOut(w, at, kind, (dayOf(m) + (todOf(m) < hm(12) ? 1 : 2)) * DAY + hm(7)),
    goods = firstGoods(planOf(at, kind), dateOf(m).mo).sum;
  fromShop(w, sum);
  s.month.out = r2(sum - goods);
  s.month.cost = goods;
  p.done.bizOpened = 1;
  bump(p, "itibar", 3);
  bump(p, "taninirlik", 3);
  bump(p, "moral", 8);
  if (!p.career.job) Object.assign(p.routine.work, { k: "isim", from: s.open[0], to: s.open[1], days: s.days });
  if (p.routine.wake > s.open[0] - 45) p.routine.wake = Math.max(hm(5), s.open[0] - 60);
  w.feed.push({ m, text: `${p.name} ${roomOf(at).at} ${t.name.toLocaleLowerCase("tr")} açıyor. Camda gazete kâğıdı var, arkasında çekiç sesi.` });
  rumour(w, "is", "sen", `${p.name} ${t.name.toLocaleLowerCase("tr")} açıyormuş, ${roomOf(at).at}. Hayırlısı.`, 4);
  const rival = t.rival && npcOf(w, t.rival);
  if (rival) remember(w, rival, "dukkan", -2);
  return `Hayırlı olsun! ${tl(sum)} verdin, bir anahtar aldın. Ustalar içeride; ${dateText(s.ready, false)} sabahı ${clockText(s.open[0])} kepengi sen kaldıracaksın.`;
}
/** A shop as the fitters leave it: everything in its place, the first goods on the shelves, and the street told. */
function fitOut(w: World, at: string, kind: string, ready: number): Shop {
  const m = minuteOf(w),
    s = structuredClone(planOf(at, kind));
  w.player.shop = s;
  Object.assign(s, { since: m, ready, last: dayOf(ready) });
  const first = firstGoods(s, dateOf(m).mo);
  for (const id in first.goods) put(s, id, Math.min(first.goods[id], freeRoom(s, !!wareOf(s, id).cold)), dayOf(ready));
  // everybody hears of it; some look in on the very first day, to wish luck and to see what things cost
  for (const n of w.npcs) if (semtiOf(n) === FIRST) s.due[n.id] = ready + (rnd2(w) < 0.34 ? rint2(w, 40, 660) : Math.round(DAY * (0.6 + rnd2(w) * 5.4 * (1.4 - Math.min(1, wishes(w, s, n) / 6)))));
  return s;
}
/** What a business was worth before there were shops to go into (lives saved before December 2026). */
const BEFORE: Record<string, number> = { bufe: 30250, bakkal: 66000, kafe: 143000 };
/** A business from that time moves into a room of its own; whatever it was worth beyond that goes to the bank. */
export function moveIn(w: World): void {
  const p = w.player,
    b = p.biz,
    m = minuteOf(w);
  for (const q of p.props) if (q.id === "dukkan") q.id = "dk-cinar";
  if (!b || !BEFORE[b.kind]) return;
  const at = p.props.some((q) => q.id === "dk-cinar" && !q.let) ? "cinar" : b.kind === "bufe" ? "kosk" : b.kind === "kafe" ? "cinar" : "selvi";
  p.biz = null;
  const s = fitOut(w, at, b.kind, m);
  s.till = r2(Math.max(0, b.cash));
  s.ad = Math.max(34, Math.min(75, 30 + p.stats.itibar / 2));
  p.fin.bank = r2(p.fin.bank + Math.max(0, BEFORE[b.kind] - shopWorth(w)));
  text(w, "saadet", `İşin yeni yerine taşındı: ${roomOf(at).name}. Kapısı var, tezgâhı var, artık içine girilir. Eski yerin devir parası hesabında.`, { kind: "bilgi" });
}
/** The counter is where the room has it. */
function counter(s: Shop): void {
  const [x, y] = SHOP_ROOMS[s.at].counter;
  if (!s.fix.some((q) => q.k === "tezgah")) s.fix.unshift({ id: s.next++, k: "tezgah", x, y });
  s.rev++;
}
/** A branch fits out a complete set and has no claim on the main shop's stock or goodwill. */
export const subeDemirbas = (s: Shop): number => Object.entries(kindOf(s.kind).set).reduce((sum, [k, n]) => sum + FIX[k].price * n, 0);
const branches = (s: Shop, rate: number): number => s.subeler?.reduce((sum, b) => sum + b.kasa + subeDemirbas(s) * rate, 0) ?? 0;
/** What the whole of it would fetch: things at half, goods at a little more, and a name if it has made one. */
export function shopWorth(w: World): number {
  const s = w.player.shop;
  if (!s) return 0;
  const things = s.fix.reduce((v, q) => v + FIX[q.k].price, 0) + s.box.reduce((v, k) => v + FIX[k].price, 0) + Object.keys(s.up).reduce((v, k) => v + (FIX[k]?.price ?? 0), 0),
    goods = kindOf(s.kind).wares.reduce((v, q) => v + have(s, q.id) * q.cost, 0),
    months = s.log.length >= 24 ? Math.max(0, profitOf(s)) : 0;
  return r2(things * 0.5 + goods * 0.6 + months * 2.5 * (s.ad / 100) + s.till - s.owe - s.tab + branches(s, 0.5));
}
/** What the last four weeks came to, before rent and wages. */
export const profitOf = (s: Shop): number => r2(s.log.slice(-26).reduce((v, d) => v + d.sales - d.cost, 0) - fixedCost(s));
/** What a month costs whether anybody comes or not. */
export const BAGKUR = 524;
export const BOOKS = 150;
export const fixedCost = (s: Shop, own = false): number => r2((own ? 0 : roomOf(s.at).rent) + kindOf(s.kind).power + BOOKS + BAGKUR + s.hands.reduce((v, h) => v + h.pay * (h.ins ? 1 + ON_BOOKS : 1), 0));
function gone(w: World): void {
  const p = w.player,
    s = p.shop!;
  if (p.held === "dukkan") letGo(w);
  for (const h of [...s.hands]) sendOff(w, h.who, "kapandi");
  // nobody is left sitting on a chair that is no longer there
  for (const n of w.npcs) for (const a of [n.act, n.goal]) if (a?.spot && /^(dk\.|c\.dk|w\.dk)/.test(a.spot)) {
    release(w, n);
    n.goal = null;
    n.path = [];
    n.pi = 0;
    n.act = { type: "idle", until: minuteOf(w), data: undefined, spot: undefined };
    break;
  }
  if (venueAt(p.x, p.y)?.id === s.at) {
    const d = buildingById(s.at).door!.out;
    Object.assign(p, { x: d[0] + 0.5, y: d[1] + 0.6 });
  }
  if (p.routine.work.k === "isim" && !p.career.job) Object.assign(p.routine.work, { k: "cikar", from: hm(9), to: hm(17), days: 0b0111111 });
  p.career.at = p.career.at?.k === "dukkan" ? null : p.career.at;
  p.shop = null;
  fitShop(w);
}
/** Hand the shop over to somebody else, for what it is worth. */
export function handOver(w: World): string {
  const p = w.player,
    s = p.shop!,
    got = shopWorth(w),
    name = shopName(s);
  for (const id in s.book) like(w, id, 2); // what is in the book is let go with it
  gone(w);
  if (got >= 0) p.fin.bank = r2(p.fin.bank + got);
  else if (!payOr(w, -got)) p.fin.icra = p.fin.icra ? { ...p.fin.icra, debt: r2(p.fin.icra.debt - got) } : { debt: r2(-got), since: minuteOf(w), stage: 1 };
  bump(p, "moral", -4);
  w.feed.push({ m: minuteOf(w), text: `${name} el değiştirmiş; ${genitive(p.name)} anahtarı artık başka cepte.` });
  return got >= 0 ? `Devrettin. Hesabına ${tl(got)} geçti; anahtarı uzatırken bir an tuttun.` : `Devrettin ama borcu malından çoktu: ${tl(-got)} senden çıktı.`;
}
function payOr(w: World, sum: number): boolean {
  const p = w.player;
  if (p.money + p.fin.bank < sum) return false;
  const cash = Math.min(p.money, sum);
  p.money = r2(p.money - cash);
  p.fin.bank = r2(p.fin.bank - (sum - cash));
  return true;
}
function bust(w: World, why: string): void {
  const p = w.player,
    s = p.shop!,
    m = minuteOf(w),
    debt = r2(Math.max(0, s.owe + s.tab - Math.max(0, s.till) - (s.fix.reduce((v, q) => v + FIX[q.k].price, 0) + Object.keys(s.up).reduce((v, k) => v + (FIX[k]?.price ?? 0), 0)) * 0.3) - branches(s, 0.3)),
    name = shopName(s);
  gone(w);
  if (debt < 0) p.fin.bank = r2(p.fin.bank - debt);
  if (debt > 0 && !payOr(w, debt)) p.fin.icra = p.fin.icra ? { ...p.fin.icra, debt: r2(p.fin.icra.debt + debt) } : { debt, since: m, stage: 1 };
  p.done.batti = 1;
  bump(p, "itibar", -8);
  bump(p, "moral", -15);
  w.feed.push({ m, text: `${name} kapanmış; kepenk indi, camda "kiralık" yazıyor.` });
  w.toast = { text: `Dükkân battı: ${why}. ${debt < 0 ? `Şubeden artan ${tl(-debt)} hesabına yattı.` : debt ? `Kalan borç ${tl(debt)}.` : "Borcun kalmadı, dükkânın da."}`, tick: w.tick };
}

// ---- a room that stands empty -------------------------------------------------------------------------------------------------------------------
/** What is to be seen of a room to let, and what could be made of it: laid out like any other counter. */
export function yerView(w: World, at: string): Counters {
  if (disarida(w)) return { title: "Dükkân", sub: "", closed: "Bu dükkân Daramcık'ta.", lines: [], groups: [] };
  const p = w.player,
    r = roomOf(at),
    own = p.props.find((q) => q.id === `dk-${at}`),
    price = Math.round((r.price * w.eco.emlak) / 500) * 500;
  return {
    title: r.name, sub: r.said,
    lines: [
      ["Yeri", `${r.at}, ${r.pass > 1.15 ? "çok geçilir" : r.pass > 1 ? "geçilir" : "sakin"}`], own ? ["Kira", own.let ? "içinde kiracın var" : "yok, dükkân senin"] : ["Kira", `${tl(r.rent)}/ay`], ...(own ? [] : ([["Satılık", tl(price)]] as [string, string][])),
      ["Cebinle hesabın", tl(r2(p.money + p.fin.bank))],
    ],
    closed: p.shop ? `Bir dükkânın var: ${shopName(p.shop)}. İkisine birden kepenk açacak kolun yok.` : undefined,
    groups: p.shop ? [] : [
      { title: "Ne dükkânı?", note: "Tutunca ustalar girer, ertesi sabah kepenk senindir. Rakamın içinde depozito, ruhsat, tezgâh, raf ve ilk mal var.", actions: [] },
      ...SHOPS.map((t): CounterGroup => {
        const list = setUpCost(w, at, t.id),
          sum = r2(list.reduce((v, [, n]) => v + n, 0)),
          rival = t.rival && npcOf(w, t.rival),
          why = shopWhy(w, at, t.id);
        return {
          title: t.name, note: `${t.text}${t.own ? " Eleman çalıştıramazsın: anlatan sensin." : ""}`,
          lines: [["Açılış saati", `${clockText(t.hours[0])}–${clockText(t.hours[1])}`], ["Ayda sabit gider", tl(fixedCost(blank(at, t.id), !!own && !own.let))], ...(rival ? ([["Aynı işi yapan", rival.title]] as [string, string][]) : [])],
          actions: [{ id: `ac:${t.id}`, label: `${t.name} aç · ${tl(sum)}`, off: why || undefined }],
        };
      }),
    ],
  };
}
export function yerAct(w: World, at: string, action: string): string {
  const [verb, a = ""] = action.split(":");
  return verb === "ac" && SHOPS.some((q) => q.id === a) ? openShop(w, at, a) : "Bu işlem burada yapılmıyor.";
}

// ---- the owner's book: what is asked, when it is open, what is owed ---------------------------------------------------------------------------
/** A step up or down in what is asked for a thing. */
export function setPrice(w: World, id: string, by: number): string {
  const s = w.player.shop!,
    q = kindOf(s.kind).wares.find((x) => x.id === id),
    was = s.price[id] ?? 2,
    now = Math.max(0, Math.min(STEPS.length - 1, was + by));
  if (id !== "tamir" && !q) return "";
  s.price[id] = now;
  if (now === was) return by > 0 ? "Bundan pahalısını mahalle kaldırmaz." : "Bundan ucuzu hayır işidir.";
  return q ? `${q.name}: ${tl(priceOf(s, id))}.` : `Tamir ücreti: olağanın yüzde ${Math.round(STEPS[now] * 100)} kadarı.`;
}
/** How many of what is made in the morning. */
export function setPot(w: World, id: string, by: number): string {
  const s = w.player.shop!;
  s.auto = false;
  s.pots[id] = Math.max(0, Math.min(90, (s.pots[id] ?? Math.max(2, Math.ceil(pace(s, id) * 1.12))) + by));
  return `${wareOf(s, id).name}: yarın sabah ${s.pots[id]} tane.`;
}
export function setOpen(w: World, end: 0 | 1, by: number): string {
  const s = w.player.shop!,
    v = s.open[end] + by;
  if (end === 0 && (v < hm(6) || v > s.open[1] - 240)) return "Dört saatten az açık duran dükkân, uğrak yeridir.";
  if (end === 1 && (v > hm(23, 30) || v < s.open[0] + 240)) return "Dört saatten az açık duran dükkân, uğrak yeridir.";
  s.open[end] = v;
  setHours(w);
  if (w.player.routine.work.k === "isim" && !w.player.career.job) Object.assign(w.player.routine.work, { from: s.open[0], to: s.open[1] });
  return `Kapıdaki kâğıt: ${clockText(s.open[0])}–${clockText(s.open[1])}.`;
}
export function setDay(w: World, day: number): string {
  const s = w.player.shop!,
    days = s.days ^ (1 << day);
  if (!days) return "Hiç açılmayan dükkânın adı depodur.";
  s.days = days;
  if (days === 127) s.hands.forEach((h) => (h.off = h.off < 0 ? 6 : h.off));
  setHours(w);
  if (w.player.routine.work.k === "isim" && !w.player.career.job) w.player.routine.work.days = days;
  return days & (1 << day) ? "O gün de açıksın." : "O gün kapalısın.";
}
/** A name for the board over the door: letters, figures and the odd sign, eighteen of them at most. */
export function nameShop(w: World, name: string): string {
  const s = w.player.shop!,
    t = name.replace(/[^\p{L}\p{N} .,'&!-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 18);
  if (t.length < 2) return "Tabelaya iki harften fazlası gerek.";
  s.name = t;
  s.rev++;
  return `Tabelacı geldi, "${t}" yazdı, bir harfi yamuk. Herkes o harfe bakıyor.`;
}
/** Whether things are written in the book: 0 for nobody, 1 for those one knows, 2 for whoever asks. */
export function setTrust(w: World, v: 0 | 1 | 2): string {
  w.player.shop!.trust = v;
  return ["\"Veresiye yoktur, teklif etmeyin.\" Kâğıt duvarda, el yazısı senin.", "Tanıdığa yazarsın. Tanımadığın sorarsa tanışırsınız.", "Herkese yazarsın. Defter kalınlaşır; bakalım kasa ne der."][v];
}
/** Goods on the tab: paid within thirty days instead of at the door. */
export function setTab(w: World, on: boolean): string {
  const s = w.player.shop!;
  if (on && s.ad < 25) return "\"Önce bir adını duyalım,\" dedi toptancı.";
  s.onTab = on;
  return on ? `Toptancı defter açtı: ${tl(tabLimit(s))} sınırla, otuz gün vade.` : "Bundan sonrası kapıda peşin.";
}
export function payTab(w: World): string {
  const s = w.player.shop!;
  if (!s.tab) return "Toptancıya borcun yok. Kendisi de şaşırdı.";
  const sum = s.tab;
  if (!fromShop(w, sum)) return `${tl(sum)} çıkmıyor; kasada da bankada da.`;
  s.tab = 0;
  s.tabDue = 0;
  return `Toptancının defteri kapandı: ${tl(sum)}.`;
}
/** Money out of the till into the purse, or the other way. */
/** Small change for the drawer. */
export const FLOAT = 100;
export function till(w: World, out: boolean): string {
  const p = w.player,
    s = p.shop!,
    sum = r2(out ? Math.floor(s.till) : Math.min(even(FLOAT), Math.floor(p.money)));
  if (!(sum > 0)) return out ? "Kasada alınacak bir şey yok." : "Cebinde koyacak bir şey yok.";
  s.till = r2(s.till + (out ? -sum : sum));
  p.money = r2(p.money + (out ? sum : -sum));
  return out ? `Kasadan ${tl(sum)} aldın.` : `Kasaya ${tl(sum)} bozukluk koydun.`;
}
/** The till is counted against the roll: what is missing has a name, if somebody works here. */
export function countTill(w: World): string {
  const s = w.player.shop!,
    gone = s.f.eksik ?? 0;
  s.f.sayim = dayOf(minuteOf(w));
  s.f.eksik = 0;
  if (gone < 1) return "Saydın, tuttu. Kendine de biraz şaşırdın.";
  const h = s.hands.find((q) => (HANDS[q.who]?.duz ?? 1) < 0.6),
    n = h && npcOf(w, h.who);
  if (h) h.note = Math.max(0, h.note - 6);
  return `Kasada ${tl(gone)} eksik${n ? `. ${n.title} da saydı, o da eksik buldu; şaşkınlığı biraz erken geldi` : ""}.`;
}
/** A day off for somebody who works here, one after the other through the week. */
export function moveOff(w: World, id: string): string {
  const s = w.player.shop!,
    h = s.hands.find((q) => q.who === id);
  if (!h) return "";
  h.off = h.off >= 6 ? -1 : h.off + 1;
  setHours(w);
  return h.off < 0 ? (s.days === 127 ? "İzin günü kalmadı. Yüzü de kalmadı." : "Dükkânın kapalı olduğu gün izinli.") : `İzin günü: ${["pazartesi", "salı", "çarşamba", "perşembe", "cuma", "cumartesi", "pazar"][h.off]}.`;
}
export function raise(w: World, id: string): string {
  const h = w.player.shop!.hands.find((q) => q.who === id);
  if (!h) return "";
  h.pay = Math.round(h.pay * 1.06); // on top of what January brings
  h.note = Math.min(100, h.note + 14);
  like(w, id, 3);
  return `Artık ayda ${tl(h.pay)}. Önlüğünü düzeltti, tezgâhı bir daha sildi.`;
}

// ---- making it known ----------------------------------------------------------------------------------------------------------------------------
export const ADS: Record<string, { label: string; cost: number; days: number; say: string }> = {
  ilan: { label: "El ilanı dağıttır", cost: 90, days: 7, say: "Bin ilan basıldı. Dokuz yüzü uçak oldu, yüzü okundu." },
  grup: { label: "Mahalle grubuna yaz", cost: 0, days: 3, say: "Yazdın. Üç kişi alkışladı, bir kişi \"fiyatlar?\" dedi." },
  acilis: { label: "Bir gün ikram: çay, kurabiye", cost: 140, days: 10, say: "Kapıya masa koydun. Yiyen de geldi, müşteri de; ikisi çoğu zaman aynı kişi." },
};
export function advertise(w: World, id: string): string {
  const s = w.player.shop!,
    a = ADS[id],
    m = minuteOf(w);
  if (!a) return "";
  if (s.f[`ilan:${id}`] > m) return `Bunu yeni yaptın. ${dateText(s.f[`ilan:${id}`], false)} gününden sonra yine işe yarar.`;
  if (!fromShop(w, a.cost)) return `${tl(a.cost)} tutuyor.`;
  s.f[`ilan:${id}`] = m + a.days * 3 * DAY;
  s.boost = Math.max(s.boost, m + a.days * DAY);
  s.month.out = r2(s.month.out + a.cost);
  s.ad = Math.min(100, s.ad + (id === "acilis" ? 4 : 1));
  for (const n of w.npcs) if ((s.due[n.id] ?? 0) > m + 2 * DAY && rnd2(w) < 0.4) s.due[n.id] = m + rint2(w, 60, 2 * DAY);
  if (id === "acilis") for (const n of w.npcs) if (semtiOf(n) === FIRST && rnd2(w) < 0.25) like(w, n.id, 1);
  return a.say;
}
/** A thing for the shop: on the wall at once, or in its box by the door until it is put somewhere. */
export function buyFix(w: World, k: string): string {
  const s = w.player.shop!,
    f = FIX[k];
  if (!f || k === "tezgah") return "Öyle bir şey yok.";
  if (f.only && !f.only.includes(s.kind)) return "Bu dükkânda işe yaramaz.";
  if (f.up && s.up[k]) return "Zaten var.";
  if (!f.up && !placeFor(s, k)) return "Buna yer kalmadı; önce bir şeyi kaldır.";
  if (!fromShop(w, f.price)) return `${tl(f.price)} tutuyor.`;
  s.month.out = r2(s.month.out + f.price);
  if (f.up) s.up[k] = 1;
  else {
    s.box.push(k);
    layOut(s);
  }
  s.rev++;
  return `${f.name} geldi${f.up ? ", yerine takıldı" : "; yeri hazırdı"}. ${f.not}`;
}
export function sellFix(w: World, id: number): string {
  const s = w.player.shop!,
    q = s.fix.find((x) => x.id === id);
  if (!q || q.k === "tezgah") return "Tezgâhsız dükkân, kapısı olan bir odadır.";
  s.fix.splice(s.fix.indexOf(q), 1);
  s.rev++;
  const got = r2(FIX[q.k].price * 0.4);
  s.till = r2(s.till + got);
  return `${FIX[q.k].name} ikinci ele gitti: ${tl(got)}.`;
}

// ---- what comes up ---------------------------------------------------------------------------------------------------------------------------------
const FACES = (i: number): Face["look"] => ({ skin: i % 4, hair: (i * 3) % 5, style: i % 5, top: (i * 5) % 9, bottom: i % 4, build: i % 3, extra: i % 7 === 0 ? 1 : i % 5 === 0 ? 4 : 0 });
function whoOf(w: World, q: Counter): string {
  const s = w.player.shop!;
  if (q.who === "rakip") return kindOf(s.kind).rival ?? "";
  if (q.who === "el") return s.hands[0]?.who ?? "";
  if (q.who !== "komsu") return "";
  const known = w.npcs.filter((n) => (s.habit[n.id] ?? 0) > 4 && !s.hands.some((h) => h.who === n.id)).sort((a, b) => (s.habit[b.id] ?? 0) - (s.habit[a.id] ?? 0) || (a.id < b.id ? -1 : 1));
  return known.length ? known[Math.floor(rnd2(w) * Math.min(10, known.length))].id : "";
}
function chooseMoment(w: World, m: number): void {
  const p = w.player,
    s = p.shop!,
    mo = dateOf(m).mo,
    day = dayOf(m),
    held = w.turf[turfAt(...outOf(s))]?.who ?? "",
    fits = (q: Counter): boolean =>
      (!q.only || q.only.includes(s.kind)) && (!q.months || q.months.includes(mo)) && (q.if !== "defter" || s.trust > 0) && (q.if !== "harac" || !["", "sen"].includes(held)) && (q.if !== "tayfa" || held === "sen") && (q.if !== "el" || s.hands.length > 0) && (q.if !== "kepenksiz" || !s.up.kamera) &&
      (q.if !== "rakip" || (!!kindOf(s.kind).rival && day - dayOf(s.since) > 20)) && !(s.f[`an:${q.id}`] > m),
    list = COUNTER.filter(fits);
  if (!list.length) return;
  const q = pick2(w, list),
    who = whoOf(w, q);
  if (typeof q.who === "string" && !who) return;
  s.f[`an:${q.id}`] = m + 50 * DAY;
  p.career.at = { k: "dukkan", id: who, m, what: q.id };
}
const sayOf = (w: World, t: string, who: string): string => {
  const s = w.player.shop!,
    title = (id: string): string => npcOf(w, id)?.title ?? "Biri";
  return t.replaceAll("{n}", title(who)).replaceAll("{r}", title(kindOf(s.kind).rival ?? "")).replaceAll("{h}", title(s.hands[0]?.who ?? ""));
};
export function shopView(w: World): View | null {
  const p = w.player,
    at = p.career.at,
    s = p.shop,
    q = COUNTER.find((x) => x.id === at?.what);
  if (!at || !s || !q) return null;
  const n = at.id ? npcOf(w, at.id) : undefined,
    who: Face = n ? { name: n.title, look: n.look } : { name: typeof q.who === "object" ? q.who.name : "Biri", look: FACES(typeof q.who === "object" ? (q.who.look ?? 0) : 0) };
  return {
    k: "dukkan", title: shopName(s), who, text: sayOf(w, q.text, at.id),
    ways: q.ways.map((x, i): WayOut => ({ id: String(i), label: sayOf(w, x[0], at.id), ...(x[1] ? { check: x[1], chance: chanceOf(p, { attr: x[1][0], diff: x[1][1] }) } : {}) })),
  };
}
const quiet = (w: World): string => {
  const v = shopView(w);
  return v ? (v.ways.find((q) => !q.check) ?? v.ways[0]).id : "0";
};
export function shopAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    s = p.shop!,
    at = p.career.at!,
    q = COUNTER.find((x) => x.id === at.what)!,
    way = q.ways[Number(id)],
    fx = ok ? way[3] : (way[5] ?? "");
  p.career.at = null;
  p.done.an = (p.done.an ?? 0) + 1;
  for (const x of fx.split(" ")) {
    const v = Number(x.slice(1));
    if (!v) continue;
    if (x[0] === "t") {
      // what a neighbour pays comes out of their own purse, here as anywhere
      const n = at.id && v > 0 ? npcOf(w, at.id) : undefined,
        by = n ? Math.min(n.money, v) : v;
      if (n) n.money = r2(n.money - by);
      if (v > 0) s.till = r2(s.till + by);
      else if (!fromShop(w, -v, false)) s.owe = r2(s.owe - v);
      s.month.out = r2(s.month.out - by); // beside the turnover: it is not what is sold over the counter
    } else if (x[0] === "g") s.ad = Math.max(0, Math.min(100, s.ad + v));
    else if (x[0] === "b" && at.id) like(w, at.id, v);
    else if (x[0] === "r" && kindOf(s.kind).rival) like(w, kindOf(s.kind).rival!, v);
    else if (x[0] === "h" && s.hands[0]) s.hands[0].note = Math.max(0, Math.min(100, s.hands[0].note + v));
    else if (x[0] === "m") bump(p, "moral", v);
    else if (x[0] === "i") bump(p, "itibar", v * 0.5);
    else if (x[0] === "e") p.energy = Math.max(4, p.energy + v);
    else if (x[0] === "s") for (const k in s.stock) for (const b of s.stock[k]) b[0] = Math.max(0, Math.round(b[0] * (1 - v / 100)));
  }
  if (q.id === "rakip" && Number(id) === 0 && ok) s.f.ortak = 1;
  if (q.id === "rakip" && Number(id) === 1) s.f.savas = minuteOf(w) + 30 * DAY;
  if (q.id === "rakip" && Number(id) === 2) for (const k of kindOf(s.kind).wares) s.price[k.id] = Math.min(s.price[k.id] ?? 2, 2);
  if (q.id === "fare" && Number(id) === 2) s.up.kedi = 1;
  return sayOf(w, ok ? way[2] : (way[4] ?? way[2]), at.id);
}

// ---- the minute -----------------------------------------------------------------------------------------------------------------------------------
export function shopMinute(w: World, m: number): void {
  const p = w.player,
    s = p.shop;
  if (!s) return;
  const tod = todOf(m),
    day = dayOf(m);
  if (p.held === "dukkan" && !p.career.at && s.f.an && m >= s.f.an) {
    s.f.an = 0;
    chooseMoment(w, m);
  }
  if (m < s.ready) return;
  const on = tending(w);
  if (inHours(s, m) && (p.held === "dukkan" || atShop(w))) s.f.bas = (s.f.bas ?? 0) + 1;
  if (on && inHours(s, m)) {
    if (s.last !== day) s.last = day;
    if (s.f.sabah !== day) morning(w, m);
    if (s.f.acti !== day) s.f.acti = day;
  }
  if (p.held === "dukkan") {
    p.hunger = Math.min(100, p.hunger + 0.055);
    p.energy = Math.max(3, p.energy - 0.034);
    p.cold = Math.max(0, (p.cold ?? 0) - 3);
    // a plate on the edge of the counter, between two customers
    if (p.hunger >= 58 && tod % 10 === 0) {
      const own = !!kindOf(s.kind).meal;
      if (fromShop(w, own ? 3 : 7)) {
        s.month.out = r2(s.month.out + (own ? 3 : 7));
        p.hunger = 14;
        p.done.ate = (p.done.ate ?? 0) + 1;
      }
    }
    if (p.energy <= 4 && tod % 30 === 0 && !p.career.at) {
      w.toast = { text: `Ayakta uyuyordun. ${shopShut(w)}`, tick: w.tick };
      return;
    }
  }
  // between two customers, whatever was left to be mended
  if (on && s.jobs.length && !w.spots["c.dk"]) mend(w, s);
  if (tod === hm(7, 30)) lorry(w, m);
  if (tod === hm(21, 45) && s.auto && nextTruck(m) - m < 10 * 60) {
    const list = needs(s, m);
    if (Object.keys(list).length && !(s.tab && m > s.tabDue)) order(w, list);
  }
  if (tod === 0) night(w, s, m, day);
  if (tod === hm(9, 30) && dateOf(m).d === 1 && dayOf(s.ready) < day) bills(w, s, m);
  if (tod === hm(10) && dateOf(m).d === 5) wages(w, s, m);
  if (tod === hm(12) && s.tab && m > s.tabDue) {
    if (fromShop(w, s.tab)) {
      text(w, "toptan", `Defterin kapandı: ${tl(s.tab)}. Yenisini açtık bile.`, { kind: "bilgi", read: true });
      s.tab = 0;
      s.tabDue = 0;
    } else if (dowOf(m) === 0) text(w, "toptan", `Defterde ${tl(s.tab)} duruyor, vadesi geçti. Kamyon senin sokaktan geçmiyor artık.`, { kind: "bilgi" });
  }
  // the book: they pay when they have it, most of them
  if (tod === hm(11) && on) for (const id in s.book) {
    const n = npcOf(w, id),
      b = s.book[id];
    if (!n) {
      delete s.book[id];
      continue;
    }
    if (m - b.since > (4 + hash(w.seed, hashStr(id), 71) * 24) * DAY && n.money >= b.sum + 30) {
      if (hash(w.seed, hashStr(id), 72) < 0.05 && b.sum > 25) continue; // now and then somebody goes round by the other street
      n.money = r2(n.money - b.sum);
      s.till = r2(s.till + b.sum);
      delete s.book[id];
    }
  }
}
/** Work on what was brought in; not every screw goes back where it came from. */
function mend(w: World, s: Shop): void {
  const q = s.jobs.find((x) => x.st === "bekliyor"),
    p = w.player,
    mine = p.held === "dukkan";
  if (!q) return;
  const what = kindOf(s.kind).mends!.find((x) => x.id === q.k)!,
    skill = mine ? p.rpg.attr.zihin : 4;
  q.left -= mine ? 0.65 + skill * 0.06 : 0.7;
  if (q.left > 0) return;
  const chance = Math.min(0.97, 0.62 + (skill - what.hard) * 0.09 + (p.school.docs.includes("teknik") ? 0.12 : 0) + (p.school.docs.includes("usta") ? 0.1 : 0));
  if (rnd2(w) < chance) {
    q.st = "hazir";
    if (mine) train(w, "zihin", 2);
  } else {
    q.left = what.mins * 0.5;
    q.parts = r2(q.parts + what.parts * 0.6);
  }
}
function night(w: World, s: Shop, m: number, day: number): void {
  const t = s.today,
    open = s.last === day - 1;
  spoil(w, day);
  // what is still owed on the bills goes out of the till as it comes in, and leaves two days' goods in it
  if (s.owe > 0) {
    const sum = r2(Math.min(s.owe, Math.max(0, s.till - Math.max(150, s.log.slice(-6).reduce((v, d) => v + d.cost, 0) / 3))));
    s.till = r2(s.till - sum);
    s.owe = r2(s.owe - sum);
    if (s.owe < 0.01) {
      s.owe = 0;
      s.red = 0;
      text(w, "saadet", "Bekleyen fatura kasadan kapandı. Dosyana \"öder\" yazdım; silmem.", { kind: "bilgi", read: true });
    }
  }
  if (open || t.n) s.log.push({ d: day - 1, sales: t.sales, cost: r2(t.cost + t.waste), n: t.n, lost: t.lost, sold: t.sold, miss: t.miss });
  while (s.log.length > 40) s.log.shift();
  // a name is made slowly, by what is told of an ordinary day
  if (t.n) s.ad = Math.max(0, Math.min(100, s.ad + (t.glad / t.n - s.ad) * 0.03 * Math.min(1, t.n / 6)));
  s.today = { sales: 0, cost: 0, n: 0, lost: 0, glad: 0, waste: 0, sold: {}, miss: {} };
  for (const id in s.habit) if ((s.habit[id] = r2(s.habit[id] - (open ? 0.7 : 1.6))) <= 0) delete s.habit[id];
  const shut = day - 1 - s.last;
  if (shut >= 2) s.ad = Math.max(0, s.ad - 0.9);
  if (shut === 14) text(w, "nevzat", "Kepenk iki haftadır inik. Soran oluyor; ne diyeyim, tatil mi diyeyim?", { kind: "bilgi" });
  if (shut >= 60) return bust(w, "altmış gün açılmadı");
  // the shutters by night
  if (rnd2(w) < (s.up.kepenk ? 0.0012 : 0.006) * (w.turf[turfAt(...outOf(s))]?.who === "sen" ? 0.25 : 1)) {
    const got = r2(Math.min(s.till, 40 + s.till * 0.5));
    s.till = r2(s.till - got);
    for (const k in s.stock) for (const b of s.stock[k]) b[0] = Math.round(b[0] * 0.82);
    text(w, "nevzat", `Gece dükkânına girmişler. Kasadan ${tl(got)}, raftan eline geleni. ${s.up.kepenk ? "Kepenk eğilmiş ama tutmuş." : "Kepengin tenekeymiş, söylemesi ayıp."}`, { kind: "bilgi" });
    bump(w.player, "moral", -6);
  }
  if (open) {
    const bas = s.f.bas ?? 0,
      to = bas >= EYE.stay ? 100 : bas >= EYE.look ? EYE.looked : 0,
      now = s.f.goz ?? 100;
    s.f.goz = to > now ? Math.min(to, now + 20) : Math.max(to, now - 8);
  }
  s.f.bas = 0;
  hands(w, s, m, day);
}
const outOf = (s: Shop): [number, number] => buildingById(s.at).door!.out;
function hands(w: World, s: Shop, m: number, day: number): void {
  for (const h of [...s.hands]) {
    if (m < h.since) continue;
    const q = HANDS[h.who],
      n = npcOf(w, h.who)!;
    h.note = Math.max(0, Math.min(100, h.note + (60 - h.note) * 0.01 + (h.ins ? 0 : -0.12) - (s.open[1] - s.open[0] > 660 && s.hands.length === 1 ? 0.35 : 0)));
    // a till that nobody else ever counts
    if (q.duz < 0.6 && day - (s.f.sayim ?? dayOf(h.since)) > 4 && rnd2(w) < 0.25 * (1 - q.duz) && !s.up.kamera) {
      const by = r2(Math.min(s.till, 6 + rnd2(w) * 22));
      s.till = r2(s.till - by);
      s.f.eksik = r2((s.f.eksik ?? 0) + by);
    }
    if (h.note < 16 && rnd2(w) < 0.2) {
      sendOff(w, h.who, "gider");
      text(w, h.who, pick2(w, ["Ben yarın gelmiyorum. Öbür gün de. Anladın sen.", "Önlük askıda, anahtar saksının altında. Saksı da senin."]), { kind: "bilgi" });
    } else if (!h.ins && rnd2(w) < 0.004) {
      const fine = r2(h.pay * 2);
      if (!fromShop(w, fine)) s.owe = r2(s.owe + fine);
      s.month.out = r2(s.month.out + fine);
      h.ins = true;
      h.pay = Math.round(h.pay / 1.06);
      text(w, "sgk", `Denetim: ${n.title} sigortasız çalışıyor. İdari para cezası ${tl(fine)}; girişi bugün yapıldı.`, { kind: "bilgi" });
    }
  }
}
/** Days of trade that are only told of (sim/time/years.ts): each is one of the days of the month that was lived; the bills and the wages are the shop's own. */
export function shopOnPaper(w: World, m: number, lived: Shop["log"]): void {
  const p = w.player,
    s = p.shop;
  if (!s || m < s.ready) return;
  const tod = todOf(m),
    day = dayOf(m),
    { d } = dateOf(m);
  if (tod === hm(9, 30) && d === 1 && dayOf(s.ready) < day) return bills(w, s, m);
  if (tod === hm(10) && d === 5) return wages(w, s, m);
  if (tod !== hm(21, 45)) return;
  // what stands on the shelves is no older than it was, and nothing on order has gone past its day
  for (const k in s.stock) for (const b of s.stock[k]) b[1]++;
  for (const c of s.coming) c.m += DAY;
  if (s.tabDue) s.tabDue += DAY;
  if (!(s.days & (1 << dowOf(m))) || !lived.length) return;
  const q = lived[Math.floor(hash(w.seed, day, 6151) * lived.length)];
  s.till = r2(s.till + q.sales - q.cost);
  s.month.sales = r2(s.month.sales + q.sales);
  s.month.cost = r2(s.month.cost + q.cost);
  s.last = day;
  Object.assign(s.f, { acti: day, sabah: day });
  s.log.push({ ...q, d: day });
  while (s.log.length > 40) s.log.shift();
  // of an evening most of it goes to the bank
  if (s.till > 1200) {
    const by = r2(s.till - 400);
    s.till = 400;
    p.fin.bank = r2(p.fin.bank + by);
    watch.purse?.("dükkân", by);
  }
}
/** What falls due on the first: the rent, and light, books and premiums for as long as the shop has been there. The first
 *  month's rent was paid with the key. */
export function monthBill(w: World, s: Shop, m: number): number {
  const days = Math.max(0, Math.min(30, Math.round((m - s.ready) / DAY)));
  return r2((ownsRoom(w.player, s.at) || days < 28 ? 0 : roomOf(s.at).rent) + (kindOf(s.kind).power + BOOKS + BAGKUR) * (days < 28 ? days / 30 : 1));
}
/** The month's bill; and the state's share of what is left. */
function bills(w: World, s: Shop, m: number): void {
  const p = w.player,
    base = monthBill(w, s, m),
    won = r2(s.month.sales - s.month.cost - s.month.out - base),
    tax = r2(Math.max(0, won * 0.15)),
    sum = r2(base + tax + s.owe);
  p.career.days += 30; // his own premiums count towards the same pension
  if (!p.career.first) p.career.first = m;
  if (fromShop(w, sum)) {
    s.owe = 0;
    s.red = 0;
    text(w, "saadet", `${shopName(s)}, geçen ay: satış ${tl(s.month.sales)}, mal ${tl(s.month.cost)}, gider ${tl(r2(s.month.out + base))}, vergi ${tl(tax)}. Elinde kalan ${tl(r2(won - tax))}.`, { kind: "bilgi", read: won > 0 });
    if (won > 0) p.done.bizProfit = (p.done.bizProfit ?? 0) + 1;
  } else {
    s.owe = sum;
    s.red++;
    if (s.red >= 2) return bust(w, "iki ay üst üste faturası ödenmedi");
    text(w, "saadet", `Bu ayın kirası, faturası, primi: ${tl(sum)}. Kasada da bankada da yok. Bir ay daha beklerler, iki ay beklemezler.`, { kind: "bilgi" });
  }
  s.f.gecenAy = r2(won - tax);
  s.month = { sales: 0, cost: 0, out: 0 };
}
function wages(w: World, s: Shop, m: number): void {
  for (const h of s.hands) {
    if (h.since > m) continue;
    const full = Math.min(1, (m - h.since) / (30 * DAY)),
      sum = r2(h.pay * full * (h.ins ? 1 + ON_BOOKS : 1));
    if (fromShop(w, sum)) {
      s.month.out = r2(s.month.out + sum);
      const n = npcOf(w, h.who)!;
      n.money = Math.min(2500, n.money + h.pay * full * 0.5);
      h.note = Math.min(100, h.note + 3);
    } else {
      h.note -= 25;
      text(w, h.who, "Bugün ayın beşi. Takvime baktım, doğru. Kasaya baktım, o da doğruymuş.", { kind: "bilgi" });
    }
  }
  s.f.ucret = dayOf(m);
}

// ---- the street's supply -----------------------------------------------------------------------------------------------------------------------------
/** What is dear and what is cheap in the street just now, by kind of goods: 1 is as always. A shop of the player's makes the
 *  one that lives by the same thing look to its prices; a frost in the south makes vegetables dear for everybody. */
type What = "gida" | "cay" | "yemek";
const arzOf = (w: World, what: What): number => {
  const e = w.eco.arz?.[what];
  return e && e.until > minuteOf(w) ? e.k : 1;
};
/** In a lean week not every stall has everything: which one is out of what changes from day to day. */
export const soldOut = (w: World, n: Npc, item: string, what: What): boolean => arzOf(w, what) >= 1.18 && item !== "cay" && hash(dayOf(minuteOf(w)), hashStr(n.id), hashStr(item)) < 0.34;
export function street(w: World, what: What): number {
  const m = minuteOf(w),
    s = w.player.shop,
    mine = s && m >= s.ready && dayOf(m) - s.last < 3 ? { bakkal: "gida", bufe: "gida", kafe: "cay", lokanta: "yemek" }[s.kind as "bakkal"] : "";
  return arzOf(w, what) * (mine === what ? ((s!.f.savas ?? 0) > m ? 0.86 : 0.95) : 1);
}
const NEWS: [what: What, k: number, days: number, text: string][] = [
  ["gida", 1.22, 9, "Güneyde don olmuş; hal boş, sebze ateş pahası."], ["gida", 1.14, 6, "Hal kamyonları köprüde kaldı; raflar seyrek."], ["gida", 0.88, 10, "Bu yıl sebze bol; pazarcı bağırmıyor, yalvarıyor."],
  ["cay", 1.2, 8, "Çaya zam geldi. Bardak aynı, içindeki pahalı."], ["yemek", 1.15, 8, "Et pahalandı; köfteler küçüldü, kimse bir şey demiyor."],
];
/** Once in a while something becomes scarce, or plenty. It hangs on the day and not on a die, so that nothing else in a life is thrown differently. */
export function streetMinute(w: World, m: number): void {
  if (todOf(m) !== hm(6)) return;
  const arz = (w.eco.arz ??= {}),
    day = dayOf(m);
  if (hash(w.seed, day, 613) >= 0.028) return;
  const [what, k, days, words] = NEWS[Math.floor(hash(w.seed, day, 614) * NEWS.length)];
  if (arz[what] && arz[what]!.until > m) return;
  arz[what] = { k, until: m + days * DAY };
  w.feed.push({ m, text: words });
}
