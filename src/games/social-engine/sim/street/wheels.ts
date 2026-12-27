// Wheels: a scooter, a motorbike, an old hatchback, a van. They are bought at the lot on the Selvili end of the street,
// hired by the day on the quay, or taken. They are really driven: a vehicle has a heading, a speed and a weight, it
// slides on a wet road, it runs out of petrol, and it hits what is in front of it. What it changes is time (the far end
// of the district is half as far away), work (the couriers' jobs want two wheels, the removals a car) and trouble: the
// police stop a rider, a parked one can be gone in the morning, and somebody can step off the kerb.
import { remember } from "../people/memory.ts";
import { rumour } from "../people/gossip.ts";
import type { Npc, Player, Wheels, World } from "../../core/types.ts";
import { DAY, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { rint2, rnd2 } from "../../core/rng.ts";
import { HERE, T, W, H, isOpen, roomAt, tileAt, areaName } from "../../world/district.ts";
import { isWinter } from "../../core/season.ts";
import { bump } from "../stats.ts";
import { train } from "../rpg.ts";
import { arrest, record } from "../crime/crime.ts";
import { karakol, yediemin } from "../crime/karakol.ts";
import { burasi } from "../yer.ts";
import { hold } from "../body/vice.ts";
import { chanceOf, checkLabel, type Check } from "../people/story.ts";
import { isRaining, release, say, till, visible } from "../people/npc.ts";
import { tramCar, tramRuns } from "./tram.ts";
import type { Group, View } from "../money/finance.ts";
import { text as sms } from "../phone.ts";
import { dative, genitive } from "../../core/suffix.ts";
import { airs, changed, soil } from "../body/wear.ts";
import { withChild } from "../family/child.ts";
import { spend } from "../money/purse.ts";
import { giveUp, pursue } from "../crime/chase.ts";
import { seized } from "../crime/shade.ts";
import { an, omurOf, sor } from "../body/fate.ts";
import { allHere } from "../../core/late.ts";
import { TRAFIK_ACT, cezaVar, kiraBitti, trafikAct, trafikGrup, trafikMinute } from "./trafik.ts";
import { KUTU } from "../../world/street/trafik.ts";

export type Kind = {
  label: string;
  /** New to the lot, in good order. */
  price: number;
  /** Cells a second flat out, how fast it gets there, how fast it comes round (radians a second), half its width. */
  top: number; acc: number; turn: number; r: number;
  /** Lira to fill it, and how many cells a full tank lasts. */
  tank: number; range: number;
  /** Two wheels or four; the insurance a month; a day's hire (0: not for hire); how much a hard knock hurts the rider. */
  two: boolean; tax: number; hire: number; soft: number;
};
export const KINDS: Record<string, Kind> = {
  scooter: { label: "50'lik scooter", price: 3200, top: 6.6, acc: 4.8, turn: 5.6, r: 0.24, tank: 26, range: 1100, two: true, tax: 45, hire: 40, soft: 1.6 },
  motor: { label: "125'lik motor", price: 7400, top: 8.6, acc: 7.2, turn: 4.8, r: 0.26, tank: 52, range: 1700, two: true, tax: 70, hire: 75, soft: 1.8 },
  araba: { label: "Eski hatchback", price: 16500, top: 8.4, acc: 4.2, turn: 3.3, r: 0.5, tank: 190, range: 2600, two: false, tax: 150, hire: 110, soft: 0.5 },
  panelvan: { label: "Panelvan", price: 26500, top: 7.2, acc: 3.2, turn: 2.8, r: 0.5, tank: 240, range: 2500, two: false, tax: 190, hire: 0, soft: 0.4 },
};
/** What can be done to a machine (world/street/garage.ts has the words): how much faster, quicker off the mark and quicker round a corner it gets, how
 *  much of a sight it is, how much louder, and how much more a policeman looks at it. */
export const MODS: Record<string, { price: number; two?: boolean; four?: boolean; top?: number; acc?: number; turn?: number; show: number; loud?: number; eye?: number }> = {
  jant: { price: 620, four: true, show: 3 }, yazilim: { price: 1150, two: true, four: true, top: 0.09, acc: 0.12, show: 0 }, egzoz: { price: 380, two: true, four: true, acc: 0.04, show: 2, loud: 1, eye: 0.03 },
  yay: { price: 460, four: true, turn: 0.1, show: 2 }, cam: { price: 190, four: true, show: 1, eye: 0.05 }, ses: { price: 540, four: true, show: 3, loud: 1 }, neon: { price: 300, two: true, four: true, show: 4, eye: 0.03 },
};
const made = new Map<string, Kind>();
/** A kind of vehicle with what has been done to this one. */
export function spec(c: Wheels): Kind {
  const k = KINDS[c.k],
    list = c.mod?.filter((q) => MODS[q]) ?? [];
  if (!list.length) return k;
  const key = `${c.k}:${list.join()}`;
  let s = made.get(key);
  if (!s) {
    const more = (what: "top" | "acc" | "turn"): number => 1 + list.reduce((q, id) => q + (MODS[id][what] ?? 0), 0);
    made.set(key, (s = { ...k, top: k.top * more("top"), acc: k.acc * more("acc"), turn: k.turn * more("turn") }));
  }
  return s;
}
/** How many heads it turns. */
export const showOf = (c: Wheels): number => (c.mod ?? []).reduce((s, q) => s + (MODS[q]?.show ?? 0), 0);
export const LICENCE = { course: 950, days: 3, again: 120, check: { attr: "zihin", diff: 4 } as Check };
export const TOW = 180;
/** The winch that comes out to a car that will not go. */
export const WINCH = 60;
export const LOCK = 90;
/** What a fault costs at the roadside. The game's own tariff, in the spirit of the day's. */
export const FINES = { ehliyet: 1200, alkol: 900, sigorta: 110, hiz: 200, muayene: 95 };
/** Faster than this along the shops is a fine. */
const SPEEDING = 7;
/** Cells a second lost each second: standing on the brake, and with the hand off everything. */
const BRAKE = 13,
  COAST = 5.2;
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
/** An angle brought back between −π and π. */
export const wrap = (a: number): number => {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
};

export function makeWheels(w: World, k: string, x: number, y: number, how: Wheels["how"], more: Partial<Wheels> = {}): Wheels {
  const id = 1 + Math.max(0, ...w.player.cars.map((c) => c.id), ...w.street.map((c) => c.id));
  return { id, k, x, y, a: 0, v: 0, fuel: 0.8, cond: 90, col: id % 6, how, tax: 0, ...more };
}
export const rideOf = (w: World): Wheels | null => (w.player.on === null ? null : (w.player.cars.find((c) => c.id === w.player.on) ?? null));
export const holdsLicence = (p: Player): boolean => p.licence.st === 3;
export const nameOf = (c: Wheels): string => KINDS[c.k].label;
/** What it would fetch: what it cost, less what it has been through. */
export const worthOf = (c: Wheels): number => Math.round((KINDS[c.k].price * (0.32 + 0.42 * (c.cond / 100))) / 50) * 50;
export const fillPrice = (c: Wheels): number => Math.ceil((1 - c.fuel) * KINDS[c.k].tank);
export const repairPrice = (c: Wheels): number => Math.round(((100 - c.cond) * KINDS[c.k].price) / 9000) * 5;

/** Cars keep to the roads and the quay; two wheels go anywhere a person could, except indoors and on the pier. */
function rideable(k: Kind, x: number, y: number): boolean {
  const cx = Math.floor(x),
    cy = Math.floor(y);
  if (!isOpen(cx, cy) || roomAt(cx, cy) !== 0) return false;
  const t = tileAt(cx, cy);
  if (t === T.PIER || t === T.FLOOR) return false;
  return k.two || t === T.COBBLE || t === T.QUAY || t === T.BRIDGE || t === T.ALLEY;
}
/** Whether a vehicle has room to be at a point, whichever way it is turned. */
export function fits(k: string, x: number, y: number): boolean {
  const q = KINDS[k],
    r = q.r;
  if (x < r || y < r || x > W - r || y > H - r) return false;
  for (const [ox, oy] of [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]]) if (!rideable(q, x + ox, y + oy)) return false;
  return true;
}
/** The nearest place to a point where a vehicle can stand: where one is really heading when one points at a shop. */
export function roadNear(k: string, x: number, y: number): [number, number] {
  if (fits(k, x, y)) return [x, y];
  for (let r = 0.5; r < 14; r += 0.5)
    for (let i = 0; i < 16; i++) {
      // straight down first (the street is in front of the doors), then round either way
      const a = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 8),
        q: [number, number] = [x + Math.cos(a) * r, y + Math.sin(a) * r];
      if (fits(k, q[0], q[1])) return q;
    }
  return [x, y];
}
/** The vehicles within reach, nearest first: the player's own and other people's. */
export function wheelsNear(w: World, reach = 1.5): Wheels | null {
  const p = w.player;
  let best: Wheels | null = null,
    bd = reach;
  for (const c of [...p.cars, ...w.street]) {
    if (c.towed || ridden(w, c) || c.id === p.on) continue;
    const d = Math.hypot(c.x - p.x, (c.y - p.y) * 1.1) - KINDS[c.k].r;
    if (d < bd) {
      bd = d;
      best = c;
    }
  }
  return best;
}
/** Whether its owner is out on it just now. */
export const ridden = (w: World, c: Wheels): boolean => !!c.from && c.how === "other" && !!w.npcs.find((n) => n.id === c.from)?.rides;

// ---- getting on and off -----------------------------------------------------------------------------------
export function mount(w: World, id: number): string {
  const p = w.player,
    c = p.cars.find((q) => q.id === id);
  if (!c || c.towed) return "O araç burada değil.";
  if (p.on !== null) return "Zaten direksiyondasın.";
  if (withChild(w)) return "Elinde küçük bir el var. Önce onu eve bırak.";
  if (p.sok?.cek) return "Çekçekle direksiyon aynı anda olmaz. Önce onu Cabbar'a bırak.";
  if (c.cond <= 8) return `${nameOf(c)} çalışmıyor; bu hâliyle tamirci ister.`;
  if (c.fuel <= 0) return "Depo kuru. Tulumba Sokak'ın ağzındaki pompaya kadar itmen gerekecek ya da telefondan çekici çağır.";
  delete c.sale; // somebody riding it about is not selling it
  p.on = id;
  p.seat = null;
  p.x = c.x;
  p.y = c.y;
  p.run = false;
  p.mx = p.my = 0;
  p.done.drive = 1;
  if (allHere()) before(w, c);
  return holdsLicence(p) ? "" : "Ehliyetin yok. Polise görünmemeye bak.";
}
/** What there is to say with the key in the hand: about a glass, about a night without sleep, about a helmet on a shelf or a strap behind the
 *  seat. The answer holds for a while (sim/body/fate.ts). */
function before(w: World, c: Wheels): void {
  const p = w.player,
    f = omurOf(w).f;
  if (p.body.alkol >= 25) return void sor(w, "alkollu", 5 * 60);
  if (p.energy < 12) return void sor(w, "uykusuz", 5 * 60);
  if (KINDS[c.k].two ? !f.kask : !f.kemer) sor(w, KINDS[c.k].two ? "kask" : "kemer", 40 * DAY);
}
/** What a hard knock would be put down to, and how likely it is to be the kind one does not get up from by oneself. */
export function grave(w: World, c: Wheels, by: number): { k: "kovalamaca" | "alkollu" | "uykusuz" | "kask" | "kemer" | ""; odds: number } {
  const p = w.player,
    f = omurOf(w).f,
    two = KINDS[c.k].two,
    drunk = p.body.alkol >= 25,
    bare = two ? !f.kask : !f.kemer,
    k = w.chase ? "kovalamaca" : drunk ? "alkollu" : p.energy < 12 ? "uykusuz" : bare ? (two ? "kask" : "kemer") : "";
  return { k, odds: k ? clamp((by - 12) / 85, 0, 0.26) * (bare ? (two ? 1 : 0.75) : 0.3) * (drunk ? 1.5 : 1) * (p.duygu?.k === "ofke" ? 1.4 : 1) : 0 };
}
/** Park it here and step off to a free side. */
export function dismount(w: World, force = false): boolean {
  const p = w.player,
    c = rideOf(w);
  if (!c) return false;
  if (!force && c.v > 1.6) return false;
  const off = KINDS[c.k].r + 0.45;
  for (const t of [Math.PI / 2, -Math.PI / 2, Math.PI, 0, 0.8, -0.8, 2.3, -2.3]) {
    const x = c.x + Math.cos(c.a + t) * off,
      y = c.y + Math.sin(c.a + t) * off,
      cx = Math.floor(x),
      cy = Math.floor(y);
    if (!isOpen(cx, cy) || roomAt(cx, cy) !== 0) continue;
    if ([-0.2, 0.2].some((ox) => [-0.2, 0.2].some((oy) => !isOpen(Math.floor(x + ox), Math.floor(y + oy)) || roomAt(Math.floor(x + ox), Math.floor(y + oy)) !== 0))) continue;
    p.x = x;
    p.y = y;
    break;
  }
  c.v = 0;
  p.on = null;
  p.moving = false;
  return true;
}

// ---- driving --------------------------------------------------------------------------------------------------
/** One tick at the wheel. The stick (or the keys) says which way to go; the machine comes round to it as fast as it can. */
export function rideTick(w: World): void {
  const p = w.player,
    c = rideOf(w);
  if (!c) {
    p.on = null;
    return;
  }
  const k = spec(c),
    dt = 0.05,
    m = minuteOf(w),
    wet = isRaining(w, m),
    grip = wet && isWinter(m) ? 0.5 : isWinter(m) ? 0.72 : wet ? 0.74 : 1,
    len = Math.hypot(p.mx, p.my),
    ground = tileAt(Math.floor(c.x), Math.floor(c.y)),
    soft = ground === T.GRASS ? 0.5 : ground === T.PLAZA ? 0.8 : 1,
    top = k.top * soft * (c.cond < 35 ? 0.7 : 1) * (p.body.alkol >= 50 ? 1.05 : 1) * Math.min(1, len || 0);
  if (len > 0.05 && c.fuel > 0) {
    // drink puts a weave in the line
    const want = Math.atan2(p.my, p.mx) + (p.body.alkol >= 25 ? Math.sin(w.tick * 0.09) * (p.body.alkol / 100) * 0.7 : 0),
      off = wrap(want - c.a),
      rate = k.turn * grip * dt * (c.v < 1 ? 2.4 : 1);
    c.a = wrap(c.a + clamp(off, -rate, rate));
    const ahead = Math.cos(wrap(want - c.a)),
      goal = ahead > 0.15 ? top * ahead : 0;
    c.v = goal > c.v ? Math.min(goal, c.v + k.acc * dt * grip) : Math.max(goal, c.v - (ahead < 0 ? BRAKE : COAST) * dt * grip);
  } else c.v = Math.max(0, c.v - COAST * dt * (0.25 + 0.75 * grip));
  p.fx = Math.cos(c.a);
  p.fy = Math.sin(c.a);
  p.moving = c.v > 0.15;
  if (c.v <= 0.02) {
    c.v = 0;
    p.x = c.x;
    p.y = c.y;
    return;
  }
  const dx = Math.cos(c.a) * c.v * dt,
    dy = Math.sin(c.a) * c.v * dt;
  const [blockedX, blockedY] = push(c, dx, dy);
  if (blockedX || blockedY) {
    // straight in is a crash, a scrape along the wall only slows it
    const into = (blockedX ? Math.abs(Math.cos(c.a)) : 0) + (blockedY ? Math.abs(Math.sin(c.a)) : 0);
    if (into > 0.75 && c.v > 3.4) knock(w, c, (c.v - 2.6) * 5);
    c.v *= blockedX && blockedY ? 0 : 1 - 0.5 * into;
  }
  const went = c.v * dt;
  c.fuel = Math.max(0, c.fuel - went / k.range);
  if (c.fuel === 0 && c.v > 0 && !w.toast?.text.startsWith("Benzin")) w.toast = { text: "Benzin bitti; tekerlek dönüyor, motor susuyor.", tick: w.tick };
  c.cond = Math.max(0, c.cond - went * 0.0012);
  p.x = c.x;
  p.y = c.y;
  p.phone.f.fast = Math.max(c.v, (p.phone.f.fast ?? 0) * 0.98);
  tramAhead(w, c);
  if (c.v > 1.2) people(w, c);
}
/** So far this way and so far that way, as far as there is room; says which of the two there was none for. */
export function push(c: Wheels, dx: number, dy: number): [boolean, boolean] {
  let blockedX = false,
    blockedY = false;
  // wherever it was left, it can always be driven out of
  const wedged = !fits(c.k, c.x, c.y),
    free = (x: number, y: number): boolean => fits(c.k, x, y) || (wedged && rideable(KINDS[c.k], x, y));
  if (free(c.x + dx, c.y)) c.x += dx;
  else blockedX = true;
  if (free(c.x, c.y + dy)) c.y += dy;
  else blockedY = true;
  if (blockedX !== blockedY && brush(c, dx, dy, blockedX)) {
    c.v *= 0.97;
    blockedX = blockedY = false;
  }
  return [blockedX, blockedY];
}
/** Only the wing caught on a corner: the wheel gives a little and the machine slips past it. */
function brush(c: Wheels, dx: number, dy: number, alongX: boolean): boolean {
  for (const by of [0.1, 0.2, 0.3, 0.4])
    for (const s of [-1, 1]) {
      const ox = alongX ? 0 : s * by,
        oy = alongX ? s * by : 0;
      if (!fits(c.k, c.x + (alongX ? dx : ox), c.y + (alongX ? oy : dy))) continue;
      const g = Math.min(1, 0.07 / by);
      if (!fits(c.k, c.x + ox * g, c.y + oy * g)) continue;
      c.x += ox * g;
      c.y += oy * g;
      return true;
    }
  return false;
}
/** A hard knock: the machine pays, and so does whoever is not inside one. */
function knock(w: World, c: Wheels, by: number): void {
  const p = w.player,
    k = KINDS[c.k];
  c.cond = Math.max(0, c.cond - by);
  const hurt = by * k.soft * 0.4;
  if (hurt >= 1) bump(p, "saglik", -hurt);
  if (k.two) soil(p, by);
  p.phone.f.crash = w.tick;
  w.toast = { text: hurt >= 6 ? "Fena çarptın; dizin kanıyor." : by > 12 ? "Çarptın! Bir şeyler çatırdadı." : "Tosladın.", tick: w.tick };
  const bad = allHere() ? grave(w, c, by) : { k: "" as const, odds: 0 };
  if (bad.k && (p.stats.saglik <= 3 || (bad.odds > 0 && rnd2(w) < bad.odds))) {
    c.v = 0;
    p.stats.saglik = Math.max(p.stats.saglik, 8);
    return an(w, bad.k);
  }
  if (p.stats.saglik <= 3) {
    // off the road and on to the ferry with a siren
    p.stats.saglik = 12;
    dismount(w, true);
    hold(w, "hastane", 2 * DAY);
  }
}
/** Whether a vehicle standing at this height of the street is in the tram's way: it takes up the middle of the road. */
export const onRails = (k: string, y: number): boolean => y + KINDS[k].r * 0.8 > 10.35 && y - KINDS[k].r * 0.8 < 11.35;
/** The tram has the right of way, and the weight. */
function tramAhead(w: World, c: Wheels): void {
  const m = minuteOf(w);
  if (!tramRuns(m) || !onRails(c.k, c.y)) return;
  const t = tramCar(m + (w.tick % 20) / 20);
  if (Math.abs(t.x - c.x) > 2.9 + KINDS[c.k].r) return;
  if ((w.player.phone.f.tramHit ?? -1e9) > w.tick - 200) return;
  w.player.phone.f.tramHit = w.tick;
  knock(w, c, 22);
  c.v = 0;
  for (const y of [12.2, 12, 9.6, 9.5]) if (fits(c.k, c.x, y) && !onRails(c.k, y)) {
    c.y = y;
    break;
  }
  w.player.y = c.y;
  w.toast = { text: "Tramvay çan çala çala geldi, seni raylardan süpürdü. Vatman başını iki yana sallıyor.", tick: w.tick };
}
/** Whoever is in the way: they jump aside if it is slow, and do not if it is not. */
function people(w: World, c: Wheels): void {
  const k = KINDS[c.k],
    ux = Math.cos(c.a),
    uy = Math.sin(c.a);
  for (const n of w.npcs) {
    if (!visible(n) || n.rides) continue;
    const dx = n.x - c.x,
      dy = n.y - c.y,
      along = dx * ux + dy * uy,
      side = dx * uy - dy * ux;
    if (along < -0.2 || along > 0.5 + k.r + c.v * 0.12 || Math.abs(side) > k.r + 0.34) continue;
    // they hear it coming: most get out of the way
    if ((n.dodge ?? 0) < w.tick) {
      n.dodge = w.tick + 60;
      if (rnd2(w) < (c.v < 3.6 ? 1 : c.v < 6 ? 0.9 : 0.82)) {
        leap(n, side >= 0 ? 1 : -1, ux, uy);
        if (c.v > 4) {
          n.rel.player = Math.max(-100, (n.rel.player ?? 0) - 2);
          say(w, minuteOf(w), `${n.title}, ${genitive(w.player.name)} önünden son anda sıçradı: "Önüne baksana!"`);
        }
        continue;
      }
      if (c.v > 3) return hitSomebody(w, c, n);
    }
  }
}
/** One step to the side, if there is somewhere to step. */
export function leap(n: Npc, s: number, ux: number, uy: number): void {
  for (const d of [s, -s, 1.5 * s, 0.7 * s]) {
    const x = n.x + uy * d,
      y = n.y - ux * d;
    if (!isOpen(Math.floor(x), Math.floor(y)) || roomAt(Math.floor(x), Math.floor(y)) !== roomAt(Math.floor(n.x), Math.floor(n.y))) continue;
    n.x = x;
    n.y = y;
    return;
  }
}
/** The horn: whoever is ahead moves over. At night the windows open. */
export function horn(w: World): void {
  const p = w.player,
    c = rideOf(w);
  if (!c || (p.phone.f.horn ?? -1e9) > w.tick - 12) return;
  p.phone.f.horn = w.tick;
  const ux = Math.cos(c.a),
    uy = Math.sin(c.a),
    tod = todOf(minuteOf(w));
  for (const n of w.npcs) {
    if (!visible(n)) continue;
    const along = (n.x - c.x) * ux + (n.y - c.y) * uy,
      side = (n.x - c.x) * uy - (n.y - c.y) * ux;
    if (along > 0 && along < 7 && Math.abs(side) < 0.9 && (n.dodge ?? 0) < w.tick) {
      n.dodge = w.tick + 80;
      leap(n, side >= 0 ? 1 : -1, ux, uy);
    }
  }
  if (tod >= hm(23) || tod < hm(7)) {
    bump(p, "itibar", -0.4);
    if (rnd2(w) < 0.25) w.toast = { text: "Üst kattan bir pencere açıldı: \"Kornanı alırım elinden!\"", tick: w.tick };
  }
}

// ---- an accident -----------------------------------------------------------------------------------------------
const opt = (id: string, label: string) => ({ id: `yol:${id}`, label });
function hitSomebody(w: World, c: Wheels, n: Npc): void {
  const p = w.player,
    hard = c.v > 5.4 && !KINDS[c.k].two;
  release(w, n);
  knock(w, c, 8);
  Object.assign(n, { path: [], pi: 0, goal: null, act: till("idle", minuteOf(w) + 40) });
  n.rides = false;
  p.phone.f.hit = hard ? 2 : 1;
  c.v = 0;
  p.done.accident = (p.done.accident ?? 0) + 1;
  p.met[n.id] ??= { n: 1, day: dayOf(minuteOf(w)), facts: 0, small: -1, news: -1 };
  w.convo = {
    npc: n.id, turns: 0, start: minuteOf(w), hurry: false,
    text: hard ? `${n.title} yerde. Ayakkabısının teki üç metre ötede. "Bacağım…" diyor, başka bir şey diyemiyor. Etrafta kapılar açılıyor.` : `${n.title} kaldırımda oturuyor, dirseğini tutuyor. "Kör müsün evladım sen!"`,
    opts: [opt("yardim", "112'yi ara, başında bekle"), opt("para", `Cebine para sıkıştır · ${tl(hard ? 400 : 150)}`), opt("kac", "Bas gaza, kaç")],
  };
}

// ---- the police at the roadside ----------------------------------------------------------------------------------
const TALK: Check = { attr: "karizma", diff: 5 },
  RUN: Check = { attr: "sokak", diff: 5 };
/** What a policeman would find. */
export function faults(w: World, c: Wheels): string[] {
  const p = w.player,
    m = minuteOf(w),
    out: string[] = [];
  if (c.how === "stolen" && !(c.mod?.includes("plaka") && (c.iz ?? 0) < 0.5)) out.push("calinti");
  if (Object.values(p.golge?.depo?.yuk ?? {}).some((v) => v > 0)) out.push("kasa");
  if (p.body.alkol >= 25) out.push("alkol");
  if (!holdsLicence(p)) out.push("ehliyet");
  if (c.how === "own" && c.tax < m) out.push("sigorta");
  if (c.how === "own" && !KINDS[c.k].two && (c.mua ?? 1e12) < m) out.push("muayene");
  if ((p.phone.f.fast ?? 0) > SPEEDING) out.push("hiz");
  return out;
}
function stopCheck(w: World, m: number): void {
  const p = w.player,
    c = rideOf(w);
  if (!c || w.convo || w.fight || w.chase || (p.phone.f.stopped ?? -1e9) > m - 360) return;
  const cop = w.npcs.find((n) => (n.job?.route === "devriye" || n.job?.route === "patrol") && visible(n) && n.act.type !== "rest" && Math.hypot(n.x - p.x, n.y - p.y) < 5.5);
  if (!cop) return;
  const f = p.phone.f.fast ?? 0,
    chance = 0.05 + (c.how === "stolen" ? 0.05 + 0.15 * (c.iz ?? 1) : 0) + (c.mod ?? []).reduce((s, q) => s + (MODS[q]?.eye ?? 0), 0) + (f > SPEEDING ? 0.14 : 0) + (p.body.alkol >= 25 ? 0.16 : 0) + (p.law.heat >= 40 ? (changed(p) ? 0.1 : 0.25) : 0) + (airs(p).gizli && !c.towed && todOf(m) >= hm(22) ? 0.04 : 0);
  if (rnd2(w) >= chance) return;
  p.phone.f.stopped = m;
  c.v = 0;
  w.convo = {
    npc: cop.id, turns: 0, start: m, hurry: false,
    text: `${cop.title} elini kaldırdı. "Sağa çek. Ehliyet, ruhsat."`,
    opts: [opt("belge", "Belgeleri uzat"), opt("dil", `"Memur bey, iki dakikalık işim vardı…"  ${checkLabel(p, TALK)}`), opt("gaz", "Bas gaza, kaç")],
  };
}
function roll2(w: World, c: Check): boolean {
  const ok = rnd2(w) < chanceOf(w.player, c);
  train(w, c.attr, ok ? 6 : 3);
  return ok;
}
/** Settle up at the roadside. Returns the words for it. */
function settle(w: World, c: Wheels, mild: boolean): string {
  const p = w.player,
    list = faults(w, c),
    parts: string[] = [];
  if (!list.length) return "Ehliyete baktı, ruhsata baktı, sana baktı. \"İyi yolculuklar.\"";
  if (list.includes("calinti")) {
    dismount(w, true);
    p.cars = p.cars.filter((q) => q !== c);
    record(w, "arac", 0.95, 10);
    return arrest(w, "Şase numarası çalıntı kayıtlarında çıktı.");
  }
  if (list.includes("kasa")) return `Bagajı açtırdı, bir kasanın kapağını kaldırdı, geri kapattı. ${seized(w)}`;
  let sum = 0,
    tow = false;
  for (const k of list) {
    if (mild && (k === "hiz" || k === "sigorta" || k === "muayene")) continue;
    if (k === "ehliyet") {
      sum += FINES.ehliyet * (mild ? 0.5 : 1);
      tow = !mild;
      parts.push("ehliyetsiz sürücülük");
    } else if (k === "alkol") {
      sum += FINES.alkol;
      tow = true;
      if (p.licence.st === 3) p.licence = { st: 0, at: 0 };
      parts.push("alkollü araç kullanmak; ehliyetine el kondu");
    } else if (k === "sigorta") {
      sum += FINES.sigorta;
      parts.push("sigortasız trafiğe çıkmak");
    } else if (k === "muayene") {
      sum += FINES.muayene;
      parts.push("muayenesi geçmiş araç");
    } else {
      sum += FINES.hiz;
      parts.push("çarşı içinde hız");
    }
  }
  sum = Math.round(sum);
  const cash = Math.min(p.money, sum),
    rest = sum - cash;
  p.money = r2(p.money - cash);
  if (rest > 0) p.fin.bank = r2(p.fin.bank - Math.min(rest, Math.max(0, p.fin.bank)));
  bump(p, "itibar", -1);
  if (tow) {
    dismount(w, true);
    if (c.how === "rent") p.cars = p.cars.filter((q) => q !== c);
    else c.towed = true;
  }
  if (!parts.length) return "\"Bu seferlik.\" Belgeleri geri uzattı. \"Bir daha görmeyeyim.\"";
  return `Tutanak: ${parts.join(", ")}. Ceza ${tl(sum)}.${tow ? (c.how === "rent" ? " Kiralık scooter'ı sahibi geldi aldı." : ` Çekici ${nameOf(c)} için geldi; karakoldan ${tl(TOW)} verip alırsın.`) : ""}`;
}

/** Choose in one of the road's scenes. */
export function roadChoose(w: World, optId: string): boolean {
  const p = w.player,
    c = rideOf(w),
    con = w.convo;
  if (!con) return false;
  const n = w.npcs.find((q) => q.id === con.npc)!,
    m = minuteOf(w),
    what = optId.slice(4),
    like = (v: number) => (n.rel.player = clamp((n.rel.player ?? 0) + v, -100, 100)),
    done = (text: string): boolean => {
      if (!w.convo) {
        // taken away in the middle of it: the words go to the street
        w.toast = { text, tick: w.tick };
        return true;
      }
      con.text = text;
      con.opts = [{ id: "bye", label: "Tamam." }];
      con.turns++;
      return true;
    };
  if (what === "yardim" || what === "para" || what === "kac") {
    const hard = p.phone.f.hit === 2,
      days = hard ? rint2(w, 6, 11) : rint2(w, 1, 3);
    p.phone.f.hit = 0;
    n.hurt = m + days * DAY;
    remember(w, n, "carpti", what === "yardim" ? -3 : what === "para" ? -5 : -9);
    if (what !== "yardim") rumour(w, "kaza", "sen", what === "para" ? `${p.name}, ${dative(n.title)} çarpmış, cebine para sıkıştırmış.` : `${dative(n.title)} çarpıp kaçan ${p.name} diyorlar.`, what === "para" ? -4 : -8);
    if (what === "yardim") {
      like(hard ? -14 : -5);
      bump(p, "itibar", hard ? -2 : 0.5);
      bump(p, "maneviyat", 1.5);
      if (hard) record(w, "trafik", 0.45, 4);
      return done(hard ? "Ambulans gelene kadar elini tuttun, ismini söyletip durdun. Görevli tutanağa \"kaçmadı, yardım etti\" yazdı. Bacağı kırık; yatacak ama yürüyecek." : "Soğuk su, bir sandalye, bir özür. \"Kaçmadın ya,\" dedi, \"ona say.\"");
    }
    if (what === "para") {
      const give = hard ? 400 : 150;
      if (p.money < give) {
        like(-20);
        return done("Elini cebine attın; o kadar para çıkmadı. Bu daha da kötü oldu.");
      }
      p.money = r2(p.money - give);
      like(hard ? -24 : -8);
      bump(p, "itibar", -1.5);
      return done(hard ? "Parayı aldı, yüzüne bakmadı. \"Hastaneye bununla giderim. Seninle değil.\"" : "Paraya baktı, dirseğine baktı. \"Hadi yürü git. Bir daha yaya kaldırımında görmeyeyim.\"");
    }
    like(-60);
    bump(p, "itibar", -8);
    bump(p, "maneviyat", -4);
    bump(p, "taninirlik", 2);
    record(w, "trafik", hard ? 0.85 : 0.7, hard ? 30 : 18);
    say(w, m, `${dative(n.title)} çarpıp kaçmışlar; plakanın yarısını alan var.`);
    w.convo = null;
    if (c) c.v = KINDS[c.k].top * 0.6;
    w.toast = { text: "Aynada küçülen bir kalabalık. Biri telefonunu çıkardı.", tick: w.tick };
    // somebody in uniform was near enough to see it
    if (c && w.npcs.some((q) => (q.job?.route === "devriye" || q.job?.route === "patrol") && visible(q) && Math.hypot(q.x - p.x, q.y - p.y) < 14)) pursue(w, "carpti");
    return true;
  }
  if (what === "teslim" || what === "masal") {
    const text = giveUp(w, what);
    return done(text);
  }
  if (!c) return done("Araç ortada yok; memur defterini kapattı.");
  if (what === "belge") return done(settle(w, c, false));
  if (what === "dil") {
    const ok = roll2(w, TALK);
    if (ok) like(1);
    return done(`🎲 Karizma: ${ok ? "tuttu" : "tutmadı"}. ${settle(w, c, ok)}`);
  }
  // away: from here on it is driven, where there is a road to drive on
  if (pursue(w, "gaz", true)) {
    w.convo = null;
    c.v = spec(c).top * 0.75;
    p.law.heat = clamp(p.law.heat + 10, 0, 100);
    return true;
  }
  const ok = rnd2(w) < clamp(chanceOf(p, RUN) + (KINDS[c.k].top - 6) * 0.08, 0.05, 0.95);
  train(w, "sokak", ok ? 6 : 3);
  if (ok) {
    p.law.heat = clamp(p.law.heat + 14, 0, 100);
    w.convo = null;
    c.v = KINDS[c.k].top * 0.8;
    w.toast = { text: "🎲 Sokak: tuttu. İki köşe, bir ara sokak; telsiz sesi arkada kaldı.", tick: w.tick };
    return true;
  }
  p.law.heat = clamp(p.law.heat + 20, 0, 100);
  c.v = 0;
  return done(`🎲 Sokak: tutmadı. Motor boğuldu, ekip otosu önünü kesti. ${settle(w, c, false)}`);
}

// ---- once a minute ----------------------------------------------------------------------------------------------
/** Where a courier leaves theirs overnight. */
const STAND: Record<string, [number, number]> = { kaan: [76.5, 9.55], baris: [114.5, 9.55] };
/** Where people from elsewhere leave their cars. */
const KERB: [number, number, number][] = [[43.5, 5.2, 1.57], [49.6, 7.2, 1.57], [67, 4.6, 1.57], [84, 4.8, 1.57], [50, 21.5, 1.57], [43.4, 8.2, 1.57]];
/** And their scooters. */
const RAIL: [number, number, number][] = [[15.2, 12.55, 1.2], [9.5, 12.3, 1.9], [67.2, 12.55, 1.2], [108.4, 12.55, 1.9]];
export function streetAtStart(w: World): Wheels[] {
  const out: Wheels[] = [];
  for (const [who, [x, y]] of Object.entries(STAND)) out.push({ id: 900 + out.length, k: "scooter", x, y, a: 0, v: 0, fuel: 0.7, cond: 74, col: out.length + 3, how: "other", from: who, tax: 0 });
  strangers(w, out, 0);
  return out;
}
/** The cars of people passing through: a different few every day. */
export function strangers(w: World, list: Wheels[], day: number): void {
  const n = 2 + (Math.floor((w.seed % 997) / 7 + day * 5) % 3),
    [kerb, rail] = HERE.look ? [HERE.park?.arabalar ?? [], HERE.park?.motorlar ?? []] : [KERB, RAIL];
  for (let i = 0; i < n && kerb.length; i++) {
    const s = kerb[(day * 2 + i * 5 + (w.seed % 6)) % kerb.length];
    if (list.some((c) => Math.hypot(c.x - s[0], c.y - s[1]) < 1.5)) continue;
    list.push({ id: 910 + i + (day % 50) * 10, k: (day + i) % 5 === 4 ? "panelvan" : "araba", x: s[0], y: s[1], a: s[2], v: 0, fuel: 0.3 + ((day * 7 + i * 3) % 6) / 10, cond: 55 + ((day * 11 + i * 17) % 40), col: (day * 3 + i * 7) % 6, how: "other", tax: 0 });
  }
  rail.forEach((s, i) => {
    if ((day * 3 + i * 5 + (w.seed % 11)) % 4 === 0 || list.some((c) => Math.hypot(c.x - s[0], c.y - s[1]) < 1.2)) return;
    list.push({ id: 930 + i + (day % 50) * 10, k: (day + i) % 6 === 5 ? "motor" : "scooter", x: s[0], y: s[1], a: s[2], v: 0, fuel: 0.4 + ((day + i) % 5) / 10, cond: 60 + ((day * 13 + i * 9) % 34), col: (day * 5 + i * 3) % 6, how: "other", tax: 0 });
  });
}

export function wheelsMinute(w: World, m: number): void {
  const p = w.player,
    tod = todOf(m);
  // couriers ride while they have something to ride and are on their round; the rest of the time it stands at the door
  for (const c of w.street) {
    if (!c.from) continue;
    const n = w.npcs.find((q) => q.id === c.from);
    if (!n) continue;
    const out = n.job?.kind === "route" && visible(n) && (n.act.type === "patrol" || n.goal?.type === "patrol");
    if (out) {
      c.x = n.x;
      c.y = n.y;
      n.rides = true;
    } else if (n.rides) {
      n.rides = false;
      [c.x, c.y] = STAND[c.from] ?? [n.x, n.y];
    }
  }
  if (tod === hm(6)) {
    const near = (c: Wheels) => Math.hypot(c.x - p.x, c.y - p.y) < 16;
    w.street = w.street.filter((c) => c.from || near(c));
    strangers(w, w.street, dayOf(m));
  }
  stopCheck(w, m);
  licenceMinute(w, m);
  if (allHere()) trafikMinute(w, m);
  for (const c of [...p.cars]) {
    if (c.how === "rent" && c.until && m >= c.until) {
      if (c.k === "araba") {
        if (allHere()) kiraBitti(w, c, true);
        continue;
      }
      if (p.on === c.id) {
        // still on it when the day is up: another day is charged, or he comes and takes it
        if (p.money >= KINDS[c.k].hire) {
          p.money = r2(p.money - KINDS[c.k].hire);
          c.until += DAY;
          sms(w, "kiralik", `Süre doldu, bir gün daha yazdım: ${tl(KINDS[c.k].hire)}. Depoyu da unutma.`);
          continue;
        }
        dismount(w, true);
      }
      const dmg = c.cond < 60 ? Math.round((80 - c.cond) * 4) : 0,
        fuel = c.fuel < 0.25 ? 20 : 0,
        owe = Math.min(p.money, dmg + fuel);
      p.money = r2(p.money - owe);
      p.cars = p.cars.filter((q) => q !== c);
      sms(w, "kiralik", `Scooter'ı aldım.${dmg ? ` Çizik, göçük: ${tl(dmg)}.` : " Tertemiz, eline sağlık."}${fuel ? ` Boş depo: ${tl(fuel)}.` : ""}`);
      continue;
    }
    if (c.how === "own" && c.tax && c.tax - m === 2 * DAY) sms(w, "galeri", `${nameOf(c)} sigortası iki gün sonra bitiyor. Yenilemek için Araç uygulaması yeter.`);
    // left on the rails
    if (p.on !== c.id && !c.towed && onRails(c.k, c.y) && tramRuns(m) && Math.abs(tramCar(m).x - c.x) < 3 && Math.hypot(c.x - p.x, c.y - p.y) > 2) {
      c.towed = true;
      if (c.how === "stolen") p.cars = p.cars.filter((q) => q !== c);
      else sms(w, "karakol", `${nameOf(c)} tramvay yolunu kapattığı için çekildi. Teslim almak için karakola: ${tl(TOW)}.`);
    }
    // a parked one can be gone in the morning
    if (tod === hm(3, 20) && c.how !== "other" && p.on !== c.id && !c.towed && rnd2(w) < (KINDS[c.k].two ? 0.011 : 0.006) * (c.lock ? 0.2 : 1)) {
      p.cars = p.cars.filter((q) => q !== c);
      const back = c.how === "own" && c.tax > m ? Math.round(worthOf(c) * 0.6) : 0;
      if (back) p.fin.bank = r2(p.fin.bank + back);
      if (c.how === "rent") p.money = r2(p.money - Math.min(p.money, 600));
      bump(p, "moral", -8);
      sms(w, "karakol", `${areaName(c.x, c.y)} civarında park hâlindeki ${nameOf(c)} çalınmıştır.${back ? ` Sigortadan ${tl(back)} hesabınıza yatırıldı.` : c.how === "own" ? " Sigortası olmadığından ödeme yapılamadı." : ""}`);
      w.toast = { text: "Sabah aşağı indin; aracın yerinde yağ lekesi var.", tick: w.tick };
    }
    if (c.sale && p.on !== c.id) buyers(w, c, m);
  }
}
/** An advertisement: now and then somebody writes with an offer, lower than the asking price. */
function buyers(w: World, c: Wheels, m: number): void {
  const tod = todOf(m);
  if (tod < hm(10) || tod > hm(21) || rnd2(w) > 0.0035) return;
  const fair = worthOf(c),
    much = c.sale!.ask / fair;
  if (rnd2(w) > clamp(1.55 - much, 0.03, 1)) return;
  const bid = Math.min(c.sale!.ask, Math.round((fair * (0.82 + rnd2(w) * 0.3)) / 25) * 25);
  sms(w, "alici", `İlandaki ${nameOf(c)} duruyor mu? ${tl(bid)} nakit, hemen gelir alırım.`, { kind: "alici", ref: String(c.id), n: bid, opts: [{ id: "sat", label: `Tamam, ${tl(bid)}` }, { id: "olmaz", label: "Olmaz, ucuz" }], until: m + 8 * 60 });
}

// ---- the licence ---------------------------------------------------------------------------------------------------
function licenceMinute(w: World, m: number): void {
  const p = w.player,
    l = p.licence;
  if (l.st === 1 && m >= l.at) {
    p.licence = { st: 2, at: m };
    examCall(w, m);
  }
}
const examCall = (w: World, m: number): number => sms(w, "kurs", `Kurs bitti. Sınav hakkınız açıldı; hazırsanız bugün girebilirsiniz.  ${checkLabel(w.player, LICENCE.check)}`, { kind: "sinav", opts: [{ id: "gir", label: "Sınava gir" }], until: m + 30 * DAY });
export function exam(w: World): string {
  const p = w.player;
  if (p.licence.st !== 2) return "Açık bir sınav hakkın yok.";
  if (roll2(w, LICENCE.check)) {
    p.licence = { st: 3, at: 0 };
    p.done.licence = 1;
    bump(p, "moral", 5);
    return "🎲 Zihin: tuttu. Dörtlüleri yaktın, aynaya baktın, geri geri park ettin. Ehliyet cebinde; fotoğrafta gözün kapalı çıkmış.";
  }
  if (p.money >= LICENCE.again) p.money = r2(p.money - LICENCE.again);
  examCall(w, minuteOf(w));
  return `🎲 Zihin: tutmadı. Yokuşta kaydırdın, direksiyon hocası dua etti. Yeni sınav harcı ${tl(LICENCE.again)}.`;
}
export function enrol(w: World): string {
  const p = w.player;
  if (p.licence.st === 3) return "Ehliyetin var.";
  if (p.licence.st) return p.licence.st === 1 ? `Kurs sürüyor; ${dateText(p.licence.at)} günü biter.` : "Kurs bitti, sınav bekliyor. Mesajlara bak.";
  if (spend(p, LICENCE.course, "ehliyet", "cash") === null) return `Kurs ${tl(LICENCE.course)}; o kadar paran yok.`;
  p.licence = { st: 1, at: minuteOf(w) + LICENCE.days * DAY };
  return `Kaydın yapıldı: ${LICENCE.days} gün ders, sonra sınav. Kitapçığı da verdiler; kapağında gülen bir kamyon var.`;
}

// ---- taking somebody else's ------------------------------------------------------------------------------------------
/** The chance of driving off with a vehicle that is not yours. */
export function theftOdds(w: World, c: Wheels, seen: number): number {
  const p = w.player,
    tod = todOf(minuteOf(w));
  return clamp(0.22 + p.rpg.attr.sokak * 0.055 + (p.inv.levye ? 0.12 : 0) + (tod < hm(5) || tod >= hm(23) ? 0.12 : 0) - seen * 0.05 - (KINDS[c.k].two ? 0 : 0.06), 0.05, 0.92);
}
export function takeWheels(w: World, c: Wheels, seen: number): string {
  const p = w.player,
    m = minuteOf(w),
    owner = c.from ? w.npcs.find((n) => n.id === c.from) : undefined;
  if (rnd2(w) < theftOdds(w, c, seen)) {
    w.street = w.street.filter((q) => q !== c);
    const mine = { ...c, id: makeWheels(w, c.k, c.x, c.y, "stolen").id, how: "stolen" as const };
    p.cars.push(mine);
    p.law.racon = clamp(p.law.racon + 3, 0, 100);
    bump(p, "maneviyat", -2);
    if (rnd2(w) < 0.12 + seen * 0.12) record(w, "arac", 0.55, 16);
    else p.law.heat = clamp(p.law.heat + 6, 0, 100);
    if (owner) {
      owner.money = Math.max(0, owner.money - 200);
      say(w, m, `${owner.title} motorunu bulamıyor; sokak sokak geziyor, herkese soruyor.`);
    }
    mount(w, mine.id);
    return `Kilit döndü, motor öksürüp çalıştı. ${nameOf(c)} artık sende${owner ? `; ${owner.title} henüz bilmiyor` : ""}.`;
  }
  record(w, "arac", seen ? 0.8 : 0.45, seen ? 16 : 8);
  if (owner && visible(owner)) owner.rel.player = clamp((owner.rel.player ?? 0) - 45, -100, 100);
  return "Alarm bütün sokağı ayağa kaldırdı. Pencereler açılıyor; uzaklaş.";
}

// ---- the counters: the lot, the pump, the hire stand ------------------------------------------------------------------
export const ROAD = new Set(["galeri", "benzin", "kiralik"]);
const lotOpen = (m: number): boolean => todOf(m) >= hm(9) && todOf(m) < hm(20);
const pumpOpen = (m: number): boolean => todOf(m) >= hm(6) && todOf(m) < hm(23, 30);
/** The player's own vehicle standing by a counter, or the one they are sitting on. */
const here = (w: World): Wheels | null => {
  const p = w.player,
    on = rideOf(w);
  return on ?? p.cars.filter((c) => !c.towed && Math.hypot(c.x - p.x, c.y - p.y) < 5).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] ?? null;
};
const facts = (w: World, c: Wheels): [string, string][] => [["Araç", nameOf(c)], ["Depo", `%${Math.round(c.fuel * 100)}`], ["Durumu", `${Math.round(c.cond)}/100`]];
export function roadView(w: World, svc: string): View {
  const p = w.player,
    m = minuteOf(w),
    c = here(w),
    purse: [string, string] = ["Cebindeki", tl(p.money)];
  if (svc === "benzin") {
    const open = pumpOpen(m);
    return {
      title: "Tulumba Akaryakıt", sub: "Tulumba Sokak'ın ağzında tek pompa. Pompacı Şaban, 06:00–23:30.", lines: c ? [purse, ...facts(w, c)] : [purse], closed: open ? undefined : "Pompa kilitli",
      groups: !open ? [] : c ? [{ title: "Pompa", note: "Deponun dibi göründüğünde geri dönüşü hesapla.", actions: [{ id: "doldur", label: `Depoyu doldur · ${tl(fillPrice(c))}`, off: c.fuel > 0.98 ? "depo dolu" : undefined }, ...(fillPrice(c) > 10 ? [{ id: "onluk", label: `Onluk koy · ${tl(10)}` }] : [])] }] : [{ title: "Pompa", note: "Şaban etrafına baktı: \"Neye koyayım abi, avucuna mı?\"", actions: [] }],
    };
  }
  if (svc === "kiralik") {
    const has = p.cars.find((q) => q.how === "rent");
    return {
      title: "Rıhtım Kiralık Scooter", sub: "Gölgelikte üç scooter, bir de tabure. Rasim ehliyet sormaz; \"polis sorar\" der, geçer.", lines: [purse, ...(has ? ([["Kiraladığın", `${nameOf(has)} · ${dateText(has.until!)} günü bu saate kadar`]] as [string, string][]) : [])], closed: lotOpen(m) ? undefined : "Kapalı",
      groups: lotOpen(m) ? [{ title: "Günlük", note: "Yirmi dört saat. Depo dolu verilir, dolu istenir; çiziğin parası ayrı.", actions: ["scooter", "motor"].map((k) => ({ id: `kirala:${k}`, label: `${KINDS[k].label} · ${tl(KINDS[k].hire)}`, off: has ? "zaten kiraladın" : shunned(p, m) ? "Rasim vermiyor" : undefined })) }, ...(has ? [{ title: "İade", actions: [{ id: "iade", label: "Şimdi geri ver", off: Math.hypot(has.x - p.x, has.y - p.y) < 6 ? undefined : "scooter burada değil" }] }] : [])] : [],
    };
  }
  // the lot
  const groups: Group[] = [
    { title: "Satılık", note: `Ruhsat devri fiyatın içinde. Sigortası ayrı: scooter ${tl(KINDS.scooter.tax)}, motor ${tl(KINDS.motor.tax)}, araba ${tl(KINDS.araba.tax)}, panelvan ${tl(KINDS.panelvan.tax)} aylık.`, actions: Object.keys(KINDS).map((k) => ({ id: `al:${k}`, label: `${KINDS[k].label} · ${tl(KINDS[k].price)}`, off: p.cars.filter((q) => q.how === "own").length >= 3 ? "üç aracın var; yer kalmadı" : undefined })) },
  ];
  if (c && c.how === "own") groups.push({ title: "Atölye", note: "Usta motoru dinledi, dişini emdi. Bu iyi değil.", lines: facts(w, c), actions: [{ id: "tamir", label: `Tamir ettir · ${tl(repairPrice(c))}`, off: c.cond > 96 ? "bir şeyi yok" : undefined }, { id: "kilit", label: `Sağlam kilit tak · ${tl(LOCK)}`, off: c.lock ? "takılı" : undefined }, { id: "ver", label: `Galeriye sat · ${tl(Math.round(worthOf(c) * 0.8))}` }] });
  if (allHere()) groups.push(...trafikGrup(w, c));
  return { title: "Yokuş Oto Galeri", sub: "Yokuş Han'ın altı. Sahibi Tahsin: \"Doktordan, az kullanılmış.\" 09:00–20:00.", lines: [purse, ["Bankada", tl(p.fin.bank)], ["Ehliyet", ["yok", "kurstasın", "sınav bekliyor", "var"][p.licence.st]]], closed: lotOpen(m) ? undefined : "Kapalı", groups: lotOpen(m) ? groups : [] };
}
/** Asked about his scooter at the station, he has nothing to hire out for a while (sim/crime/chase.ts). */
const shunned = (p: Player, m: number): boolean => (p.phone.f.rasim ?? 0) > m;
const payAny = (p: Player, v: number): boolean => spend(p, v, "araç", "cash") !== null;
/** Where a vehicle handed over at a counter is left: by the kerb, wherever it fits. */
export function park(k: string, x: number, y: number): [number, number] {
  return atKerb(k, x, y) ?? [x, y];
}
function atKerb(k: string, x: number, y: number, others?: Wheels[]): [number, number] | undefined {
  for (let r = 0; r < 7; r += 0.5) for (const [ox, oy] of [[r, 0], [-r, 0], [r, 1], [-r, 1], [r, 2.4], [-r, 2.4]]) {
    const a = x + ox, b = y + oy;
    if (fits(k, a, b) && !onRails(k, b) && !others?.some((c) => !c.towed && Math.hypot(c.x - a, c.y - b) < 1.5)) return [a, b];
  }
}
export function roadAct(w: World, svc: string, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    c = here(w),
    [verb, k] = id.split(":");
  if (svc === "benzin") {
    if (!pumpOpen(m)) return "Pompa kilitli.";
    if (!c) return "Aracın burada değil.";
    const full = fillPrice(c),
      pay = verb === "doldur" ? full : Math.min(10, full);
    if (p.money < pay) return "Şaban tabancayı yerine astı: \"Veresiye yazmıyoruz.\"";
    p.money = r2(p.money - pay);
    c.fuel = verb === "doldur" ? 1 : Math.min(1, c.fuel + pay / KINDS[c.k].tank);
    p.done.fuel = (p.done.fuel ?? 0) + 1;
    return verb === "doldur" ? `Depo ağzına kadar: ${tl(pay)}. "Cam sileyim mi?"` : "Onluk koydu. İğne kımıldadı, o kadar.";
  }
  if (!lotOpen(m)) return "Kapalı.";
  if (svc === "kiralik") {
    if (verb === "kirala") {
      const q = KINDS[k];
      if (!q?.hire) return "O kiralık değil.";
      if (shunned(p, m)) return "Rasim tabureden kalkmadı: \"Karakolda çayım soğudu senin yüzünden. Sonra gel; çok sonra.\"";
      if (p.cars.some((x) => x.how === "rent")) return "Birini kiraladın zaten.";
      if (!payAny(p, q.hire)) return `Günlüğü ${tl(q.hire)}.`;
      const [x, y] = park(k, 35.5, 25.4);
      p.cars.push(makeWheels(w, k, x, y, "rent", { until: m + DAY, fuel: 1, cond: 82, col: 1, tax: m + DAY }));
      p.done.hired = (p.done.hired ?? 0) + 1;
      return `Anahtarı attı, havada yakaladın. Yarın bu saate kadar senin.${holdsLicence(p) ? "" : ' "Ehliyet?" dedi, cevabı beklemedi.'}`;
    }
    const has = p.cars.find((q) => q.how === "rent");
    if (!has) return "Geri verecek bir şeyin yok.";
    if (Math.hypot(has.x - p.x, has.y - p.y) >= 6) return "Scooter burada değil.";
    if (p.on === has.id) dismount(w, true);
    const dmg = has.cond < 60 ? Math.round((80 - has.cond) * 4) : 0;
    p.money = r2(p.money - Math.min(p.money, dmg));
    p.cars = p.cars.filter((q) => q !== has);
    return dmg ? `Rasim etrafında bir tur attı, parmağını göçüğe soktu: ${tl(dmg)}.` : "Rasim gazı bir yokladı. \"Aferin, çizmemişsin.\"";
  }
  if (verb === "al") {
    const q = KINDS[k];
    if (!q) return "Öyle bir ilan yok.";
    if (p.cars.filter((x) => x.how === "own").length >= 3) return "Üç aracın var; dördüncüyü koyacak yerin yok.";
    if (!payAny(p, q.price)) return `${q.label} ${tl(q.price)}. Tahsin cebine değil gözüne baktı; o da boştu.`;
    const [x, y] = park(k, 114.5, 12.3);
    p.cars.push(makeWheels(w, k, x, y, "own", { fuel: 0.35, cond: rint2(w, 82, 94), tax: m + 30 * DAY }));
    p.done.bought = (p.done.bought ?? 0) + 1;
    bump(p, "moral", 6);
    bump(p, "taninirlik", q.two ? 0.5 : 2);
    if (!q.two) say(w, m, `${p.name} araba almış; kapının önünde herkes lastiğine bir tekme attı.`);
    return `Hayırlı olsun: ${q.label}. Bir aylık sigortası üstünde. Depoda "seni eve götürür" kadar benzin var.`;
  }
  if (allHere() && TRAFIK_ACT.includes(verb)) return trafikAct(w, verb, c);
  if (!c || c.how !== "own") return "Kendi aracını buraya getir.";
  if (verb === "tamir") {
    const v = repairPrice(c);
    if (!payAny(p, v)) return `Usta ${tl(v)} dedi.`;
    c.cond = 98;
    return `Usta ellerini beze sildi: ${tl(v)}. "Bir de şu sesi dinle." Ses kesilmişti.`;
  }
  if (verb === "kilit") {
    if (!payAny(p, LOCK)) return `Kilit ${tl(LOCK)}.`;
    c.lock = true;
    return "Kilit bir çocuk bileği kadar. Çalacak olan başkasınınkine bakar.";
  }
  if (verb === "ver") {
    if (allHere() && cezaVar(w, c)) return KUTU.noter;
    const v = Math.round(worthOf(c) * 0.8);
    if (p.on === c.id) dismount(w, true);
    p.cars = p.cars.filter((q) => q !== c);
    p.money = r2(p.money + v);
    return `Tahsin parayı iki kere saydı: ${tl(v)}. Sen kapıdan çıkarken fiyat etiketini değiştiriyordu.`;
  }
  return "Bu burada yapılmıyor.";
}

/** Another month of insurance, from the telephone. */
export function insure(w: World, id: number): string {
  const p = w.player,
    c = p.cars.find((q) => q.id === id);
  if (!c || c.how !== "own") return "Ruhsat senin üstüne değil.";
  const v = KINDS[c.k].tax;
  if (!payAny(p, v)) return `Aylık sigorta ${tl(v)}.`;
  c.tax = Math.max(c.tax, minuteOf(w)) + 30 * DAY;
  return `Poliçe kesildi: ${dateText(c.tax)} gününe kadar.`;
}
/** Put it up for sale, at a quick price, a fair one or a hopeful one; or take the notice down. */
export function advertise(w: World, id: number, much: number): string {
  const c = w.player.cars.find((q) => q.id === id);
  if (!c || c.how !== "own") return "Bunun ilanını vermesen iyi olur.";
  if (much && allHere() && cezaVar(w, c)) return KUTU.noter;
  if (!much) {
    delete c.sale;
    return "İlan kaldırıldı.";
  }
  c.sale = { ask: Math.round((worthOf(c) * much) / 50) * 50, since: minuteOf(w) };
  return `İlan yayında: ${nameOf(c)}, ${tl(c.sale.ask)}. "Doktordan" yazmadın, helal olsun.`;
}

/** Towed away, and not in a workshop or behind one's own door. */
export const pound = (c: Wheels): boolean => !!c.towed && !c.usta && !c.garaj && !c.rehin;
export const inPound = (w: World): Wheels | undefined => w.player.cars.find((c) => pound(c) && yediemin(w, c) === burasi(w));
/** Fetching a vehicle from the police pound. */
export function reclaim(w: World): string {
  const p = w.player,
    c = inPound(w);
  if (!c) return "Yediemin otoparkında sana ait bir araç yok.";
  const station = karakol(w.place),
    spot = station ? atKerb(c.k, station.x, station.y + 2.4, [...p.cars, ...w.street]) : park(c.k, 50, 20.5);
  if (!spot) return "Karakolun önünde aracı bırakacak yer yok.";
  if (!payAny(p, TOW)) return `Çekme ve otopark ücreti ${tl(TOW)}.`;
  // A stationless quarter had to send it here. Do not put it back when that quarter wakes up.
  if (c.x < 0) for (const q of Object.values(w.areas ?? {})) if (q.cars?.some(([id]) => id === c.id)) q.cars = q.cars.filter(([id]) => id !== c.id);
  c.towed = false;
  [c.x, c.y] = spot;
  c.a = station ? 0 : Math.PI / 2;
  return `${nameOf(c)} teslim edildi: ${tl(TOW)}. Kapının önünde; aynasına çarpıp özür dilemişler.`;
}
/** A tow by telephone: to the lot, for whoever is stranded. */
export function callTow(w: World, id: number): string {
  const p = w.player,
    c = p.cars.find((q) => q.id === id);
  if (!c || c.towed || c.how === "stolen") return "Çekici plakayı sordu, sen telefonu kapattın.";
  if (p.on === c.id) dismount(w, true);
  if (!payAny(p, WINCH)) return `Çekici ${tl(WINCH)} ister.`;
  [c.x, c.y] = park(c.k, 114.5, 12.3);
  c.fuel = Math.max(c.fuel, 0.08);
  return `Çekici ${nameOf(c)} için geldi; Yokuş Oto Galeri'nin önüne bıraktı. ${tl(WINCH)}.`;
}
