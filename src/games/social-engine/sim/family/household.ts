// Whoever shares the flat. They are seen in it: they come home, stand at the stove, sit on the one good chair, sleep on a
// mattress by the wall and go out in the morning, on their own feet. A flatmate pays half the rent (or half of the half),
// empties the larder and leaves a tower in the sink; a wife or a husband has a wage, a purse and something they have not
// said. What comes up between them and the player is in world/family/couple.ts.
import type { Flatmate, House, Look, Npc, Spouse, World } from "../../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, inWindow, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, rint2, rnd2 } from "../../core/rng.ts";
import { priced, r2, tl } from "../../core/money.ts";
import { BETWEEN, MATES, SECRETS, SHARED, type Between, type Mate, type MateMoment } from "../../world/family/couple.ts";
import { HERE } from "../../world/family/stay.ts";
import { SPOTS, buildingById, homeOfTier, homeSpots, isGround, isOpen, roomAt, venueAt } from "../../world/district.ts";
import { findPath } from "../path.ts";
import { bump } from "../stats.ts";
import { watch } from "../time/routine.ts";
import { guestsOf, kinName, kinOf, open, staying } from "./family.ts";
import { atHome } from "./house.ts";
import { dirtOf } from "../work/orders.ts";
import { rumour } from "../people/gossip.ts";
import { fromPurse } from "../money/estate.ts";
import { monthOf } from "../money/bills.ts";
import { CARE, type Care } from "../../world/family/kids.ts";
import { ageOf, careWhy, homeForKids, isKid, kidAt, kidLook, kidsIn, minor, nameOfKid, setCare, speakToKid } from "./child.ts";
import type { View } from "../work/career.ts";

export type Soul = NonNullable<House["folk"]>[number];
const clamp = (v: number): number => Math.max(0, Math.min(100, v));

// ---- in the flat ---------------------------------------------------------------------------------------------------------------------------
/** When a flatmate is out of the house: a day's work for most, a night's for two of them. */
const SHIFTS: Record<string, [number, number]> = { koray: [hm(16, 40), hm(3, 40)], mazlum: [hm(20, 40), hm(7, 20)], sude: [hm(10, 10), hm(16, 30)], tarkan: [hm(11), hm(20, 10)], ege: [hm(11, 30), hm(21, 20)] };
const outNow = (id: string, day: number, tod: number, seed: number): boolean => {
  const [from, to] = SHIFTS[id] ?? [hm(8, 50), hm(18, 40)],
    off = Math.floor(hash(seed, day, hashStr(id)) * 40) - 20;
  return (day + 1) % 7 !== 6 && inWindow(tod, (from + off + DAY) % DAY, (to + off + DAY) % DAY);
};
/** Who should be in the flat at this minute, by a short name. */
export function present(w: World, m = minuteOf(w)): string[] {
  const p = w.player,
    tod = todOf(m),
    day = dayOf(m),
    out: string[] = [];
  if (staying(w)) for (const k of guestsOf(p.family!)) {
    const gone = k.id === "anne" ? dowOf(m) === 1 && tod >= hm(9, 30) && tod < hm(11, 30) : k.id === "baba" ? tod >= hm(14) && tod < hm(16, 50) : false;
    if (!gone) out.push(k.id);
  }
  // and whoever cannot be alone any more is never out by day (sim/family/vefa.ts)
  if (p.vefa?.bakim?.how === "ev" && !out.includes(p.vefa.bakim.id)) out.push(p.vefa.bakim.id);
  if (p.ortak && !outNow(p.ortak.id, day, tod, w.seed)) out.push("ortak");
  return p.love.kids.length ? [...out, ...kidsIn(w, m)] : out;
}
export const mateOfFlat = (id: string): Mate => MATES.find((q) => q.id === id) ?? MATES[0];
/** How a flatmate looks: their number is in the bank, the rest is worked out from it. */
export const mateLook = (q: Mate): Look => ({ skin: q.look % 4, hair: q.look % 5, style: q.sex === "k" ? [2, 8, 3, 5][q.look % 4] : [0, 1, 5, 9][q.look % 4], top: (q.look * 5) % 13, bottom: (q.look * 3) % 6, build: q.look % 3 === 2 ? 1 : 0, extra: q.sex === "k" ? 1 << 20 : q.age > 30 ? 2 : 0 });
export function soulOf(w: World, id: string): { name: string; look: Look } | null {
  const p = w.player;
  if (id === "ortak") {
    if (!p.ortak) return null;
    const q = mateOfFlat(p.ortak.id);
    return { name: q.name, look: mateLook(q) };
  }
  const c = kidAt(w, id);
  if (c) return { name: nameOfKid(c), look: kidLook(c, minuteOf(w)) };
  const k = p.family?.kin.find((q) => q.id === id);
  return k ? { name: kinName(k), look: k.look } : null;
}
const homeId = (w: World): string => homeOfTier(w.player.home.tier);
/** Somewhere to be for a while: by the stove at mealtimes, on the chair, by the wardrobe, or simply somewhere on the floor. */
function place(w: World, id: string, m: number): { x: number; y: number; fx: number; fy: number; pose: Soul["pose"]; mins: number } {
  const home = homeId(w),
    s = homeSpots(home),
    tod = todOf(m),
    p = w.player,
    others = p.house.folk ?? [],
    r = hash(w.seed, m, hashStr(id)),
    at = (k: string, pose: Soul["pose"], mins: number): ReturnType<typeof place> => ({ x: SPOTS[k].x, y: SPOTS[k].y, fx: SPOTS[k].fx, fy: SPOTS[k].fy, pose, mins }),
    free = (k: string): boolean => !w.spots[k] && !others.some((q) => q.id !== id && Math.abs(q.x - SPOTS[k].x) + Math.abs(q.y - SPOTS[k].y) < 0.6);
  const kid = kidAt(w, id),
    age = kid ? ageOf(kid, m) : 99;
  // a baby is where it was put down; whoever is small is in bed long before anybody else
  if (age < 1) {
    const b = SPOTS[s.bed],
      by = cells(home).filter(([x, y]) => isOpen(x, y)).sort((q, t) => Math.hypot(q[0] + 0.5 - b.x, q[1] + 0.5 - b.y) - Math.hypot(t[0] + 0.5 - b.x, t[1] + 0.5 - b.y))[1] ?? [b.x - 0.5, b.y - 0.5];
    return { x: by[0] + 0.5, y: by[1] + 0.5, fx: 0, fy: 1, pose: "uyku", mins: 240 };
  }
  const night = kid ? inWindow(tod, age < 6 ? hm(20, 40) : age < 12 ? hm(21, 40) : hm(23, 20), age < 6 ? hm(6, 50) : hm(7)) || (age < 4 && inWindow(tod, hm(13, 10), hm(14, 40))) || kid.f.hasta > m : id === "ortak" ? inWindow(tod, hm(0, 20), hm(7, 40)) : inWindow(tod, hm(23), hm(6, 20));
  const floor = cells(home).filter(([x, y]) => isOpen(x, y) && !others.some((q) => q.id !== id && Math.abs(q.x - x - 0.5) + Math.abs(q.y - y - 0.5) < 1.2) && Math.abs(p.x - x - 0.5) + Math.abs(p.y - y - 0.5) > 0.9);
  if (night && floor.length) {
    // by the wall furthest from the door, where nobody steps on anybody
    const d = buildingById(home).door!.in,
      far = [...floor].sort((a, b) => Math.hypot(b[0] - d[0], b[1] - d[1]) - Math.hypot(a[0] - d[0], a[1] - d[1]) || a[0] - b[0])[id === "baba" ? 1 : kid ? 2 + Number(id.slice(5)) : 0] ?? floor[0];
    return { x: far[0] + 0.5, y: far[1] + 0.5, fx: 0, fy: 1, pose: "uyku", mins: 90 };
  }
  const meal = inWindow(tod, hm(11, 20), hm(12, 50)) || inWindow(tod, hm(17, 40), hm(19, 30));
  if (meal && (id === "anne" || (id === "ortak" && r < 0.6)) && free(s.cook)) return at(s.cook, "work", 45);
  if (r < (id === "baba" ? 0.55 : kid ? 0.22 : 0.3) && free(s.seat)) return at(s.seat, "sit", 40 + Math.floor(r * 60));
  if (r < 0.5 && free(`${home}.misafir`)) return at(`${home}.misafir`, "tea", 30);
  const c = floor[Math.floor(hash(w.seed, m, 5 + hashStr(id)) * floor.length)] ?? buildingById(home).door!.in,
    look = Math.floor(r * 97) % 4;
  return { x: c[0] + 0.5, y: c[1] + 0.5, fx: [0, 0, 1, -1][look], fy: [1, -1, 0, 0][look], pose: kid && age < 9 && r > 0.6 ? "sit" : "idle", mins: kid && age < 12 ? 3 + Math.floor(r * 9) : 14 + Math.floor(r * 26) };
}
const rooms: Record<string, [number, number][]> = {};
/** The floor of a flat, cell by cell, whatever stands on it. */
function cells(home: string): [number, number][] {
  if (rooms[home]) return rooms[home];
  const b = buildingById(home),
    [dx, dy] = b.door!.in,
    room = roomAt(dx, dy),
    out: [number, number][] = [];
  for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (roomAt(x, y) === room && isGround(x, y) && venueAt(x + 0.5, y + 0.5)?.id === home && !(x === dx && y === dy)) out.push([x, y]);
  return (rooms[home] = out);
}
const EASE = 1.75 / TPM;
/** One step of whoever is walking about in there. */
export function folkTick(w: World): void {
  for (const q of w.player.house.folk ?? []) {
    if (q.pi >= q.path.length) continue;
    const dx = q.path[q.pi] - q.x,
      dy = q.path[q.pi + 1] - q.y,
      d = Math.sqrt(dx * dx + dy * dy);
    if (d <= EASE) {
      q.x = q.path[q.pi];
      q.y = q.path[q.pi + 1];
      q.pi += 2;
      if (q.pi >= q.path.length) [q.fx, q.fy] = q.to;
    } else {
      q.x += (dx / d) * EASE;
      q.y += (dy / d) * EASE;
      q.fx = dx / d;
      q.fy = dy / d;
    }
  }
}
function folkMinute(w: World, m: number): void {
  const h = w.player.house,
    want = present(w, m);
  if (!want.length && !h.folk?.length) return;
  const home = homeId(w),
    inside = atHome(w),
    [dx, dy] = buildingById(home).door!.in,
    list = (h.folk ??= []);
  for (const q of [...list]) {
    const far = venueAt(q.x, q.y)?.id !== home;
    if (want.includes(q.id) && !far) continue;
    // whoever is leaving is seen to leave, if there is anybody to see it
    if (inside && !far && !q.out) {
      q.out = 1;
      q.pose = "idle";
      q.path = findPath(q.x, q.y, dx + 0.5, dy + 0.5);
      q.pi = 0;
      q.to = [0, 1];
    } else if (!inside || far || q.pi >= q.path.length) list.splice(list.indexOf(q), 1);
  }
  for (const id of want) {
    let q = list.find((x) => x.id === id);
    if (q?.out) continue;
    if (q && m < q.until) continue;
    const to = place(w, id, m);
    if (!q) {
      q = { id, x: inside ? dx + 0.5 : to.x, y: inside ? dy + 0.5 : to.y, fx: 0, fy: -1, path: [], pi: 0, until: 0, pose: "idle", to: [to.fx, to.fy] };
      list.push(q);
    }
    q.until = m + to.mins;
    q.pose = to.pose;
    q.to = [to.fx, to.fy];
    if (inside) {
      q.path = findPath(q.x, q.y, to.x, to.y);
      q.pi = 0;
      if (!q.path.length) [q.x, q.y, q.fx, q.fy] = [to.x, to.y, to.fx, to.fy];
    } else {
      q.path = [];
      q.pi = 0;
      [q.x, q.y, q.fx, q.fy] = [to.x, to.y, to.fx, to.fy];
    }
  }
}
/** Spoken to by the player: a word, or whatever has been waiting to be said. */
export function speakTo(w: World, id: string): string {
  const p = w.player,
    who = soulOf(w, id),
    m = minuteOf(w),
    day = dayOf(m);
  if (!who) return "";
  if (isKid(id)) return speakToKid(w, Number(id.slice(5)));
  const q = (p.house.folk ?? []).find((x) => x.id === id);
  if (q?.pose === "uyku" && q.pi >= q.path.length) return `${who.name} uyuyor. Üstü açılmış, örttün.`;
  if (id === "ortak") {
    const o = p.ortak!;
    if (o.next <= m && !p.career.at) {
      raise(w, o, m);
      if (p.career.at) return "";
    }
    if (o.f.laf !== day) {
      o.f.laf = day;
      o.mood = clamp(o.mood + 1.5);
      bump(p, "moral", 0.5);
    }
  } else {
    const k = kinOf(p.family!, id as "anne" | "baba" | "kardes");
    if (k.rel && p.family!.f[`laf:${id}`] !== day) {
      p.family!.f[`laf:${id}`] = day;
      k.rel = clamp(k.rel + 1);
      bump(p, "moral", 0.8);
    }
  }
  const l = HERE[id === "ortak" ? "ortak" : id === "baba" ? "baba" : "anne"];
  return l[Math.floor(hash(w.seed, Math.floor(m / 7), hashStr(id)) * l.length)];
}

// ---- a flatmate ------------------------------------------------------------------------------------------------------------------------------
const HALF = 0.5;
/** What an evening out for two comes to. */
export const EVENING = 95;
/** Their share of the light, the water and the line, as the meters turn just now. */
export const metersOf = (w: World): number => r2((monthOf(w, "el") + monthOf(w, "su") + monthOf(w, "net")) * HALF);
/** Why nobody can move in just now, or "". */
export function mateWhy(w: World): string {
  const p = w.player;
  if (p.ortak) return "Ev zaten iki kişilik.";
  if (p.love.stage === 4) return "Evlisin; üçüncü anahtar olmaz.";
  if (staying(w)) return "Önce annenle baban dönsün.";
  if (p.house.work || p.props.find((q) => q.id === p.home.prop)?.work) return "Ustalar varken kimse valiz açmaz.";
  return "";
}
/** Who is looking for a room this fortnight: three, and nobody who has lived here before and left. */
export function seekers(w: World): Mate[] {
  const p = w.player,
    turn = Math.floor(dayOf(minuteOf(w)) / 14),
    list = MATES.filter((q) => dayOf(minuteOf(w)) - (p.done[`ortak:${q.id}`] ?? -999) > 240);
  return [...list].sort((a, b) => hash(w.seed, turn, hashStr(a.id)) - hash(w.seed, turn, hashStr(b.id))).slice(0, 3);
}
/** Half the rent, or in a flat of one's own half of what it would let for. */
export const halfRent = (w: World): number => Math.round((w.player.home.rent || [0, 650, 900, 1500, 1500][w.player.home.tier] || 700) * HALF);
export function moveMateIn(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    why = mateWhy(w),
    q = seekers(w).find((x) => x.id === id);
  if (why || !q) return why || "O başka bir oda bulmuş.";
  p.ortak = { id, since: m, mood: 62, owed: 0, next: m + rint2(w, 3, 5) * DAY, f: {} };
  p.done.ortak = (p.done.ortak ?? 0) + 1;
  p.done[`ortak:${id}`] = dayOf(m);
  bump(p, "sosyallik", 1);
  rumour(w, "ev", "sen", `${p.name} eve birini almış: ${q.name}, ${q.job}. Taşınırken merdiveni de saymışlar.`, 1);
  return `${q.name} iki valiz, bir kutu, bir de "geçici" bir şeyle geldi. Anahtar çoğaltıldı, anahtarcı ${tl(8)} aldı, ismini de aldı. Kira gününde yarısı ondan: ${tl(halfRent(w))}.`;
}
/** Asked to go: a fortnight to find another room. */
export function mateOut(w: World): string {
  const o = w.player.ortak;
  if (!o) return "Evde senden başka kimse yok.";
  if (o.f.cik) return "Söyledin; oda arıyor.";
  o.f.cik = minuteOf(w) + 14 * DAY;
  o.mood = clamp(o.mood - 25);
  return `"Tamam," dedi ${mateOfFlat(o.id).name}. "On beş gün ver." Tamamın üstünde bir nokta vardı; duydun.`;
}
function gone(w: World, how: string): void {
  const p = w.player,
    o = p.ortak!;
  p.done[`ortak:${o.id}`] = dayOf(minuteOf(w));
  w.toast = { text: how, tick: w.tick };
  p.ortak = null;
}
/** On rent day: their half, or as much of it as there is. */
export function mateRent(w: World): void {
  const p = w.player,
    o = p.ortak;
  if (!o) return;
  const q = mateOfFlat(o.id);
  o.owed = r2(o.owed + halfRent(w) + metersOf(w));
  if (rnd2(w) < q.pay) collect(w, o, o.owed);
  else if (rnd2(w) < 0.6) collect(w, o, Math.round(o.owed * 0.5));
}
function collect(w: World, o: Flatmate, sum: number): number {
  const by = r2(Math.min(sum, o.owed));
  o.owed = r2(o.owed - by);
  w.player.fin.bank = r2(w.player.fin.bank + by);
  watch.purse?.("ev arkadaşı", by);
  return by;
}
function mateDay(w: World, m: number): void {
  const p = w.player,
    o = p.ortak!,
    q = mateOfFlat(o.id),
    day = dayOf(m);
  p.house.dirt = Math.min(100, dirtOf(p) + (1 - q.clean) * 2.4 - (q.clean > 0.88 ? 1.6 : 0));
  if ((p.inv.erzak ?? 0) > 0 && hash(w.seed, day, 311) < 0.34) p.inv.erzak--;
  else if (hash(w.seed, day, 313) < 0.2 * q.pay) p.inv.erzak = (p.inv.erzak ?? 0) + 1;
  // what does not suit them adds up: a dirty floor, an empty name; and so does the time
  o.mood = clamp(o.mood + (dirtOf(p) > 60 ? -0.5 : 0.1) + (o.owed ? -0.15 : 0.05) - (p.law.heat > 30 ? 0.4 : 0));
  bump(p, "moral", o.mood >= 50 ? 0.35 : -0.35);
  if (q.quiet < 0.5 && hash(w.seed, day, 317) < 0.45) p.energy = Math.max(10, p.energy - (1 - q.quiet) * 9);
  if (p.love.stage === 4) return gone(w, `${q.name} kutuları kendi topladı. "İki kişi üç kişi olmaz," dedi, düğün pastasından bir dilim de aldı.`);
  if (o.f.cik && m >= o.f.cik) {
    const left = o.owed ? ` ${tl(o.owed)} borcunu "ay başında" dedi; hangi ay, sormadın.` : "";
    return gone(w, `${q.name} taşındı. Kapıyı söktüler, kapıyı taktılar.${left}`);
  }
  if (o.mood < 8 && !o.f.cik) {
    o.f.cik = m + 7 * DAY;
    w.toast = { text: `${q.name} oda bakıyormuş. Buzdolabındaki raf boşalmaya başladı.`, tick: w.tick };
  }
}
const fitMate = (w: World, o: Flatmate, x: MateMoment, day: number): boolean => {
  const last = o.f[`an:${x.id}`];
  if (last !== undefined && (!x.gap || day - last < x.gap)) return false;
  return x.if === undefined ? true : x.if === "borclu" ? o.owed > 0 : x.if === "pis" ? dirtOf(w.player) > 45 : x.if === "iyi" ? o.mood >= 62 : o.mood < 24;
};
const draw = <T extends { w?: number }>(w: World, list: T[]): T | undefined => {
  let at = rnd2(w) * list.reduce((s, x) => s + (x.w ?? 1), 0);
  return list.find((x) => (at -= x.w ?? 1) < 0) ?? list[0];
};
function raise(w: World, o: Flatmate, m: number): void {
  const x = draw(w, SHARED.filter((q) => fitMate(w, o, q, dayOf(m))));
  o.next = m + rint2(w, 6, 11) * DAY;
  if (x) w.player.career.at = { k: "aile", id: "ortak", m, what: x.id };
}

// ---- a wife or a husband ---------------------------------------------------------------------------------------------------------------------
/** What a neighbour's own work brings home by the month, in 2017 lira. Nobody's is on the board; the street has a fair idea. */
export function wageOf(w: World, n: Npc): number {
  const h = hash(w.seed, hashStr(n.id), 1404);
  if (!n.job) return n.age >= 60 ? 1500 : 0;
  // a grant, and Saturdays at a till
  if (/öğrenci/i.test(n.job.label)) return Math.round((620 + h * 320) / 10) * 10;
  return Math.round((n.job.kind === "commute" ? 1750 + h * 1500 : 1404 + h * 900) / 10) * 10;
}
export function newSpouse(w: World, n: Npc, m: number): Spouse {
  const pay = wageOf(w, n),
    list = SECRETS.filter((q) => (q.id === "isten" ? n.job?.kind === "commute" : true));
  return { pay, purse: Math.round(300 + pay * 0.8), joint: false, secret: list[Math.floor(hash(w.seed, hashStr(n.id), 6) * list.length)].id, hints: 0, next: m + rint2(w, 5, 9) * DAY, f: {} };
}
/** What two cost more than one: the table, the second toothbrush. The light and the water come in an envelope of their own (sim/money/bills.ts). */
const TWO = 300;
/** What the other one earns, keeps and lays on the table, as things stand: the last of it is what the house is the richer for. */
export function shareOfSpouse(w: World): { pay: number; hole: number; own: number; share: number; by: number } {
  const p = w.player,
    e = p.love.es!,
    pay = homeForKids(w) ? 0 : e.pay, // whoever stays at home with a child has left the wage behind
    hole = pay ? (SECRETS.find((q) => q.id === e.secret)?.drain ?? 0) : 0,
    own = r2(pay * 0.3),
    left = Math.max(0, r2(pay - own - hole)),
    share = r2(e.joint ? left : Math.min(left, Math.round((p.home.rent || 500) * HALF) + TWO + metersOf(w)));
  return { pay, hole, own, share, by: r2(share - TWO) };
}
/** The first of the month in a house with two purses in it. With one purse between them it all goes in and it all comes out;
 *  with two, the other one's half of the rent, the kitchen and the bills comes across the table. Returns what came in. */
export function spouseMonth(w: World): number {
  const p = w.player,
    e = p.love.es;
  if (!e) return 0;
  const { pay, hole, own, share, by } = shareOfSpouse(w);
  e.purse = r2(Math.max(0, e.purse + pay - share - own * 0.7 - hole));
  // whoever has no wage keeps the house: less is thrown away, and there is something in the larder
  if (!pay) p.inv.erzak = (p.inv.erzak ?? 0) + 3;
  if (by >= 0) {
    p.fin.bank = r2(p.fin.bank + by);
    watch.purse?.("eş", by);
  } else fromPurse(w, Math.min(-by, r2(p.money + p.fin.bank)), "ev");
  return by;
}
export function joinPurses(w: World, on: boolean): string {
  const l = w.player.love,
    e = l.es;
  if (!e) return "";
  if (e.joint === on) return on ? "Zaten tek hesap." : "Zaten iki hesap.";
  e.joint = on;
  l.huzur = clamp(l.huzur + (on ? 4 : -9));
  if (on) {
    const by = r2(e.purse * 0.6);
    e.purse = r2(e.purse - by);
    w.player.fin.bank = r2(w.player.fin.bank + by);
    watch.purse?.("eş", by);
    return `Tek hesap, iki şifre. Onun kenarda duranından ${tl(by)} de geldi. İlk tartışma: hesabın adı.`;
  }
  return "Hesaplar ayrıldı. İkiniz de \"böylesi daha düzenli\" dediniz, aynı anda, aynı düzensizlikle.";
}
/** An evening for the two of them, once a week. */
export function eveningOut(w: World): string {
  const p = w.player,
    l = p.love,
    e = l.es,
    day = dayOf(minuteOf(w));
  if (!e || l.stage !== 4) return "";
  if (day - (e.f.aksam ?? -99) < 6) return "Daha bu hafta çıktınız. Garson adınızı öğrendi.";
  if (!fromPurse(w, EVENING, "eş")) return `Baş başa akşam ${tl(EVENING)}.`;
  e.f.aksam = day;
  l.huzur = clamp(l.huzur + 8);
  bump(p, "moral", 4);
  return ["Balıkçı. Telefonlar ters, balık düz. İki saat kimse kimsenin annesinden bahsetmedi.", "Sahilde iki çay, bir tabak midye. Son midyeyi ikiniz de öbürüne bıraktınız; martı aldı.", "Hesap gelince ikiniz de uzandınız. Eliniz eline değdi. Garson hesabı geri götürdü, sonra geri getirdi."][day % 3];
}
const fitTwo = (w: World, e: Spouse, x: Between, day: number): boolean => {
  const l = w.player.love,
    last = e.f[`an:${x.id}`];
  if (last !== undefined && (!x.gap || day - last < x.gap)) return false;
  if ((x.id === "telefon" || x.id === "cuzdan") && !e.secret) return false;
  if (x.id === "terfi" && !e.pay) return false;
  if (x.id === "ortak" && (e.joint || !e.pay)) return false;
  switch (x.if) {
    case undefined: return true;
    case "cocuksuz": return !l.kids.length;
    case "cocuklu": return l.kids.length > 0;
    case "kirgin": return l.huzur < 40;
    case "iyi": return l.huzur >= 68;
    case "yildonumu": {
      const a = dateOf(l.since),
        b = dateOf(day * DAY);
      return a.mo === b.mo && a.d === b.d && a.y !== b.y;
    }
    case "issiz": return !w.player.career.job && !w.player.shop && !w.player.biz;
    case "gecekusu": return w.player.routine.bed >= hm(23, 30) || w.player.routine.bed < hm(5);
    case "kiraci": return w.player.home.kind === "kira";
    // a wage given up for a child, and somebody else who could be there by day now
    case "evde": return !!e.pay && homeForKids(w) && backToWork(w).every((q) => q[1]);
  }
};
/** Every child somebody stays at home for, and who would be there instead: nobody at all for one that is not yet one year old, and nothing that
 *  taken together costs as much as it brings, or more than there is for the first month. */
function backToWork(w: World): [number, Care | undefined][] {
  const p = w.player,
    m = minuteOf(w);
  let left = Math.min((p.love.es?.pay ?? 0) * 0.55, p.money + p.fin.bank);
  return p.love.kids.flatMap((k, i): [number, Care | undefined][] => {
    if (k.care !== "es" || k.kimde || !minor(k, m)) return [];
    const age = ageOf(k, m),
      c = age < 1 ? undefined : (["nine", age < 6 ? "kres" : "etut", age >= 9 ? "anahtar" : "bakici"] as Care[]).find((q) => !careWhy(w, k, q, m) && (!CARE[q].cost || CARE[q].cost < left));
    left -= c ? CARE[c].cost : 0;
    return [[i, c]];
  });
}
const busy = (w: World): boolean => {
  const p = w.player;
  return !!(p.held || p.sleepUntil || p.career.at || w.convo || w.fight || w.over);
};

// ---- laid out and answered ------------------------------------------------------------------------------------------------------------------
const spouseNpc = (w: World): Npc | undefined => w.npcs.find((n) => n.id === w.player.love.who);
const firstName = (n: Npc | undefined): string => n?.title ?? "Eşin";
export function homeView(w: World): View | null {
  const p = w.player,
    at = p.career.at;
  if (!at) return null;
  if (at.id === "ortak") {
    const x = SHARED.find((q) => q.id === at.what),
      o = p.ortak;
    if (!x || !o) return null;
    const q = mateOfFlat(o.id);
    return { k: "aile", title: "Ev arkadaşın", who: { name: q.name, look: mateLook(q) }, text: named(x.text, q.name), ways: open(w, x.ways, (t) => named(t, q.name)) };
  }
  const n = spouseNpc(w),
    e = p.love.es;
  if (!n || !e) return null;
  const x = at.id === "sir" ? SECRETS.find((q) => q.id === at.what) : BETWEEN.find((q) => q.id === at.what);
  if (!x) return null;
  return { k: "aile", title: at.id === "sir" ? "Söylenmemiş olan" : "İkiniz", who: { name: n.title, look: n.look }, text: named(x.text, firstName(n)), ways: open(w, x.ways, (t) => named(t, firstName(n))) };
}
/** Their name in place of {n}, with the ending that goes with it. */
function named(t: string, name: string): string {
  return priced(t).replace(/\{n\}('in|'ın|'un|'ün)?/g, (_, q?: string) => (q ? `${name}'${owner(name)}` : name));
}
const owner = (name: string): string => {
  const v = [...name.toLocaleLowerCase("tr")].filter((c) => "aıoueiöü".includes(c)).pop() ?? "e",
    end = "aıoueiöü".includes(name.toLocaleLowerCase("tr").slice(-1));
  return (end ? "n" : "") + ({ a: "ın", ı: "ın", o: "un", u: "un", e: "in", i: "in", ö: "ün", ü: "ün" }[v] ?? "in");
};
export function homeAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    at = p.career.at!,
    l = p.love,
    day = dayOf(minuteOf(w));
  p.career.at = null;
  p.done.evici = (p.done.evici ?? 0) + 1;
  if (at.id === "ortak") {
    const x = SHARED.find((q) => q.id === at.what)!,
      o = p.ortak!,
      way = x.ways[Number(id)],
      name = mateOfFlat(o.id).name;
    o.f[`an:${x.id}`] = day;
    const out = named((ok ? way[2] : way[4]) ?? way[2], name);
    for (const q of ((ok ? way[3] : way[5]) ?? "").split(" ")) {
      const v = Number(q.slice(1));
      if (!v) continue;
      if (q[0] === "g") o.mood = clamp(o.mood + v);
      else if (q[0] === "d") p.house.dirt = clamp(dirtOf(p) + v);
      else if (q[0] === "f") p.inv.erzak = Math.max(0, (p.inv.erzak ?? 0) + v);
      else if (q[0] === "q") collect(w, o, q === "q1" ? o.owed : r2(o.owed * 0.5));
      else if (q[0] === "c") o.f.cik = minuteOf(w) + 3 * DAY;
      else common(w, q[0], v);
    }
    if (!p.inv.erzak) delete p.inv.erzak;
    return out;
  }
  const e = l.es!,
    secret = at.id === "sir",
    x = (secret ? SECRETS : BETWEEN).find((q) => q.id === at.what)!,
    way = x.ways[Number(id)],
    name = firstName(spouseNpc(w));
  if (secret) e.secret = "";
  else e.f[`an:${x.id}`] = day;
  const out = named((ok ? way[2] : way[4]) ?? way[2], name);
  for (const q of ((ok ? way[3] : way[5]) ?? "").split(" ")) {
    const v = Number(q.slice(1));
    if (!v) continue;
    if (q[0] === "h") l.huzur = clamp(l.huzur + v);
    else if (q[0] === "g") e.hints += e.secret ? v : 0;
    else if (q[0] === "k") e.purse = r2(Math.max(0, e.purse + v));
    else if (q[0] === "o") joinPurses(w, true);
    else if (q[0] === "w") for (const [i, c] of backToWork(w)) setCare(w, i, c!);
    else common(w, q[0], v);
  }
  if (x.id === "terfi") e.pay = Math.round(e.pay * 1.12);
  if (secret && x.id === "isten") e.f.isten = ok && id === "2" ? 0 : 1;
  return out;
}
function common(w: World, k: string, v: number): void {
  const p = w.player;
  if (k === "m") bump(p, "moral", v);
  else if (k === "i") bump(p, "itibar", v * 0.5);
  else if (k === "e") p.energy = Math.max(4, Math.min(100, p.energy + v));
  else if (k === "p") {
    if (v > 0) {
      p.money = r2(p.money + v);
      watch.purse?.("eş", v);
    } else fromPurse(w, Math.min(-v, r2(p.money + p.fin.bank)), "ev");
  }
}

// ---- once a minute -------------------------------------------------------------------------------------------------------------------------------
export function householdMinute(w: World, m: number): void {
  const p = w.player,
    l = p.love,
    tod = todOf(m);
  folkMinute(w, m);
  if (tod === hm(5, 10)) {
    if (p.ortak) mateDay(w, m);
    if (l.stage === 4 && !SHUT.has(p.held ?? "")) p.house.dirt = Math.max(0, dirtOf(p) - 1.7); // two pairs of hands
  }
  if (l.stage === 4 && !l.es && SECRETS) {
    // a marriage from before anybody had asked what the other one earns
    const n = spouseNpc(w);
    if (n) l.es = newSpouse(w, n, m);
  }
  if (tod % 10 || tod < hm(18, 40) || tod > hm(22, 50) || busy(w)) return;
  const day = dayOf(m),
    o = p.ortak;
  if (o && m >= o.next && present(w, m).includes("ortak") && !SHUT.has(p.held ?? "")) return raise(w, o, m);
  const e = l.stage === 4 ? l.es : null;
  if (!e || l.divorce) return;
  if (e.secret && e.hints >= 3) {
    p.career.at = { k: "aile", id: "sir", m, what: e.secret };
    return;
  }
  // a date that is asked about on its own day
  const special = BETWEEN.find((q) => q.if === "yildonumu" && fitTwo(w, e, q, day));
  if (special || m >= e.next) {
    const x = special ?? draw(w, BETWEEN.filter((q) => q.if !== "yildonumu" && fitTwo(w, e, q, day)));
    e.next = m + rint2(w, 7, 13) * DAY;
    if (x) p.career.at = { k: "aile", id: "es", m, what: x.id };
  }
}
const SHUT = new Set(["cezaevi", "tutuklu", "nezaret", "asker", "hastane", "memleket", "uzak"]);
export const workWord = (w: World, n: Npc): string => n.job?.label ?? (n.age >= 60 ? "emekli" : "evde");
