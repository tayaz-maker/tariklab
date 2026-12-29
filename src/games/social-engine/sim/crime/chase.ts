// Somebody in uniform behind one. It is really driven and really run: a car keeps to the roads, an officer on foot goes where a person can,
// both take the shortest way to whoever they see, and to where they last saw them when they do not. What gets one away is being out of sight
// for long enough: a corner, a crowd, a door, an alley, a garage, or one of the three roads that leave the district. What it costs comes
// later: a number plate that was read is a letter in the morning. While nobody has seen them for a moment the player may leave it to their
// own nose, once. It comes after the first screen (core/late.ts).
import { KOSU, YURU } from "../../core/time.ts";
import { sor } from "../body/fate.ts";
import type { Chase, Unit, Wheels, World } from "../../core/types.ts";
import { DAY, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { able } from "../money/purse.ts";
import { rnd2 } from "../../core/rng.ts";
import { sunset } from "../../core/season.ts";
import { H, T, W, furnished, isOpen, roomAt, tileAt, venueAt } from "../../world/district.ts";
import { AFTER, CAUGHT, GONE, LOOK, WHY } from "../../world/crime/chase.ts";
import { kalabalik } from "./ad.ts";
import { CRIMES, arrest, record } from "./crime.ts";
import { isRaining, visible } from "../people/npc.ts";
import { settle } from "./caper.ts";
import { fromPurse } from "../money/estate.ts";
import { text } from "../phone.ts";
import { train } from "../rpg.ts";
import { bump } from "../stats.ts";
import { chanceOf } from "../people/story.ts";
import { hold } from "../body/vice.ts";
import { changed } from "../body/wear.ts";
import { VEHICLES, dismount, fits, leap, nameOf, push, rideOf, spec, wrap } from "../street/wheels.ts";
import { canTurn, probe, touching, trafficNear } from "../street/body.ts";
import { seized } from "./shade.ts";

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
/** Ticks in a second of anybody's evening. */
const SEC = 20,
  CAR = { top: 7.7, acc: 5, turn: 3.7, r: 0.5 },
  LEGS = KOSU * 0.917; // a little slower than somebody who runs for it
/** Where the roads go on without the district: up the hill, and east along the shops and along the shore. */
export const ROADS_OUT: { name: string; in: (x: number, y: number) => boolean }[] = [
  { name: "Selvi Yokuşu", in: (x, y) => x >= 83 && x < 85 && y < 4.4 },
  { name: "Ana cadde", in: (x, y) => x > W - 1.6 && y >= 9 && y < 13 },
  { name: "Sahil yolu", in: (x, y) => x > W - 1.6 && y >= 24 },
];

// ---- the shortest way ------------------------------------------------------------------------------------------------------------------------------
type Legs = "ekip" | "yaya";
const open: Record<Legs, Uint8Array> = { ekip: new Uint8Array(0), yaya: new Uint8Array(0) };
let known = -1;
/** Every cell each of them can be on. Asked again whenever something has been put down in the street. */
function ground(k: Legs): Uint8Array {
  if (known !== furnished() || !open.ekip.length) {
    known = furnished();
    open.ekip = new Uint8Array(W * H);
    open.yaya = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x,
        t = tileAt(x, y);
      if (isOpen(x, y) && roomAt(x, y) === 0 && t !== T.SEA) open.yaya[i] = 1;
      if (fits("araba", x + 0.5, y + 0.5)) open.ekip[i] = 1;
    }
    fields.clear();
  }
  return open[k];
}
const fields = new Map<string, Int16Array>();
/** How many steps it is from everywhere to one cell. The few last asked for are kept; what they say hangs on nothing but the map. */
function field(k: Legs, cx: number, cy: number): Int16Array {
  const g = ground(k),
    key = `${k}${cx},${cy}`;
  let f = fields.get(key);
  if (f) return f;
  if (fields.size > 24) fields.delete(fields.keys().next().value!);
  f = new Int16Array(W * H).fill(-1);
  const line = [cy * W + cx];
  f[line[0]] = 0;
  for (let i = 0; i < line.length; i++) {
    const at = line[i],
      x = at % W;
    for (const [to, ok] of [[at - 1, x > 0], [at + 1, x < W - 1], [at - W, at >= W], [at + W, at < W * (H - 1)]] as [number, boolean][]) if (ok && g[to] && f[to] < 0) {
      f[to] = f[at] + 1;
      line.push(to);
    }
  }
  fields.set(key, f);
  return f;
}
/** The nearest cell to a point that they can be on. */
function nearest(k: Legs, x: number, y: number): [number, number] {
  const g = ground(k),
    cx = clamp(Math.floor(x), 0, W - 1),
    cy = clamp(Math.floor(y), 0, H - 1);
  if (g[cy * W + cx]) return [cx, cy];
  let best: [number, number] = [cx, cy],
    bd = 1e9;
  for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) {
    const qx = cx + dx,
      qy = cy + dy,
      d = (qx + 0.5 - x) ** 2 + (qy + 0.5 - y) ** 2;
    if (d < bd && qx >= 0 && qy >= 0 && qx < W && qy < H && g[qy * W + qx]) {
      bd = d;
      best = [qx, qy];
    }
  }
  return best;
}
/** Room for a person there, and not only for the middle of one. */
function shoulders(x: number, y: number): boolean {
  const g = ground("yaya");
  for (const ox of [-0.14, 0.14]) for (const oy of [-0.14, 0.14]) if (!g[Math.floor(y + oy) * W + Math.floor(x + ox)]) return false;
  return true;
}
/** Whether one can go from a point to another without leaving the ground they keep to. */
function straight(k: Legs, x0: number, y0: number, x1: number, y1: number): boolean {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (k === "ekip" ? 0.4 : 0.2));
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n,
      y = y0 + ((y1 - y0) * i) / n;
    if (k === "ekip" ? !fits("araba", x, y) : !shoulders(x, y)) return false;
  }
  return true;
}
/** Nothing with a roof on it between them. */
export function sightline(x0: number, y0: number, x1: number, y1: number): boolean {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.4);
  for (let i = 1; i < n; i++) {
    const x = Math.floor(x0 + ((x1 - x0) * i) / n),
      y = Math.floor(y0 + ((y1 - y0) * i) / n);
    if (tileAt(x, y) === T.SOLID || roomAt(x, y) !== 0) return false;
  }
  return true;
}

// ---- it begins ---------------------------------------------------------------------------------------------------------------------------------------
export const hunted = (w: World): boolean => !!w.chase;
/** Out of sight for this long and they give up: longer the more of them want one. */
const needed = (w: World): number => (15 + (w.player.law.heat >= 70 ? 9 : w.player.law.heat >= 40 ? 5 : 0)) * SEC;
/** They come from somewhere one can drive from, a street or so away, and not out of thin air in front of one. */
function send(w: World, k: Legs, far: [number, number], partner?: Unit): Unit | null {
  const p = w.player,
    [cx, cy] = nearest(k, p.x, p.y),
    f = field(k, cx, cy),
    list: number[] = [];
  for (let i = 0; i < f.length; i++) if (f[i] >= far[0] && f[i] <= far[1] && Math.hypot((i % W) + 0.5 - p.x, Math.floor(i / W) + 0.5 - p.y) > far[0] * 0.6) list.push(i);
  if (!list.length) return null;
  // One draw only. If the first place is taken, try the other streets in order.
  const start = Math.floor(rnd2(w) * list.length);
  for (let i = 0; i < list.length; i++) {
    const at = list[(start + i) % list.length],
      x = (at % W) + 0.5,
      y = Math.floor(at / W) + 0.5,
      u: Unit = { k, x, y, a: Math.atan2(p.y - y, p.x - x), v: 0, to: null, stuck: 0 };
    if (k === "yaya") return u;
    const near = trafficNear(w, u);
    if (partner) near.push(partner);
    if (!probe(u, near, false)(x, y)) return u;
  }
  return null;
}
/** After them. Says whether there was anybody to go after them. */
export function pursue(w: World, why: string, near = false): boolean {
  const p = w.player;
  if (w.chase || w.paper || w.fight || p.held || p.sleepUntil) return false;
  const one = send(w, "ekip", near ? [5, 8] : [9, 14]);
  if (!one) return false;
  // for whoever is known for blood they come two at a time
  const two = kalabalik(w) ? send(w, "ekip", [12, 18], one) : null;
  w.chase = { from: minuteOf(w), why, units: two ? [one, two] : [one], seen: true, lost: 0, need: needed(w), at: [p.x, p.y], near: 0, ticks: 0, read: 0 };
  p.done.kovalandi = (p.done.kovalandi ?? 0) + 1;
  w.toast = { text: WHY[why] ?? WHY.gaz, tick: w.tick };
  return true;
}

// ---- once a tick --------------------------------------------------------------------------------------------------------------------------------------
/** Whether this one sees them from here. */
function sees(w: World, c: Chase, u: Unit): boolean {
  const p = w.player;
  if (roomAt(Math.floor(p.x), Math.floor(p.y)) !== 0) return false;
  const d = Math.hypot(p.x - u.x, p.y - u.y),
    m = minuteOf(w),
    tod = todOf(m),
    night = tod > sunset(dayOf(m)) || tod < hm(6, 30);
  let far = u.k === "ekip" ? 11 : 9;
  if (night) far *= p.on !== null ? 0.9 : 0.68; // headlamps are seen from a long way off
  if (isRaining(w, m)) far *= 0.85;
  if (p.on === null) {
    // one of many, and not in the coat they are looking for
    if (w.npcs.filter((n) => visible(n) && Math.hypot(n.x - p.x, n.y - p.y) < 2.2).length >= 3) far *= 0.62;
    if (changed(p) && !p.run) far *= 0.7;
  }
  // whoever has just been lost has to be nearly tripped over
  if (c.lost > 6 * SEC) far *= 0.8;
  return d < far && sightline(u.x, u.y, p.x, p.y);
}
function roll(w: World, u: Unit, to: [number, number], pace: number): void {
  const car = u.k === "ekip",
    [tx, ty] = nearest(u.k, to[0], to[1]),
    f = field(u.k, tx, ty),
    dt = 1 / SEC;
  let cx = Math.floor(u.x),
    cy = Math.floor(u.y),
    ax = tx + 0.5,
    ay = ty + 0.5;
  if (!ground(u.k)[cy * W + cx]) {
    // squeezed off the road by a corner: back to the nearest place it can be
    [cx, cy] = nearest(u.k, u.x, u.y);
    ax = cx + 0.5;
    ay = cy + 0.5;
  } else if (f[cy * W + cx] > 0) {
    // as far down the way as one can go in a straight line
    let x = cx,
      y = cy,
      found = false;
    for (let i = 0; i < 9 && f[y * W + x] > 0; i++) {
      const here = f[y * W + x];
      let next: [number, number] | null = null;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H ? f[(y + dy) * W + x + dx] : -1;
        if (q >= 0 && q < here) {
          // straight on rather than round, when both are as short
          if (!next || (dx === Math.sign(Math.round(Math.cos(u.a))) && dy === Math.sign(Math.round(Math.sin(u.a))))) next = [x + dx, y + dy];
        }
      }
      if (!next) break;
      [x, y] = next;
      if (i < 1 || straight(u.k, u.x, u.y, x + 0.5, y + 0.5)) {
        ax = x + 0.5;
        ay = y + 0.5;
        found = true;
      } else break;
    }
    if (!found) [ax, ay] = [cx + 0.5, cy + 0.5];
  }
  const left = Math.hypot(ax - u.x, ay - u.y),
    want = Math.atan2(ay - u.y, ax - u.x);
  if (left < 0.12) {
    u.v = Math.max(0, u.v - 9 * dt);
    return;
  }
  if (!car) {
    u.a = want;
    u.v = Math.min(pace, u.v + 9 * dt);
    const go = Math.min(left, u.v * dt);
    u.x += Math.cos(u.a) * go;
    u.y += Math.sin(u.a) * go;
    return;
  }
  const off = wrap(want - u.a),
    rate = CAR.turn * dt * (u.v < 1.4 ? 2.6 : 1);
  const a = wrap(u.a + clamp(off, -rate, rate));
  if (canTurn(w, u, a)) u.a = a;
  const ahead = Math.cos(wrap(want - u.a)),
    goal = pace * (ahead > 0.2 ? ahead : 0.12) * Math.min(1, 0.35 + left / 2.6);
  u.v = goal > u.v ? Math.min(goal, u.v + CAR.acc * dt) : Math.max(goal, u.v - 12 * dt);
  const dx = Math.cos(u.a) * u.v * dt,
    dy = Math.sin(u.a) * u.v * dt,
    was = [u.x, u.y];
  push(u, dx, dy, w);
  if (Math.hypot(u.x - was[0], u.y - was[1]) < u.v * dt * 0.3 && u.v > 0.2) {
    u.v *= 0.6;
    // Back away from a dead end without jumping through the car in front.
    if (++u.stuck > SEC) {
      push(u, -Math.cos(u.a) * 0.12, -Math.sin(u.a) * 0.12, w);
      if (u.stuck >= SEC + 8) u.stuck = 0;
    }
  } else u.stuck = Math.max(0, u.stuck - 1);
}
/** Somewhere near where they were last seen, a little further off every time. */
function wander(w: World, c: Chase, u: Unit): void {
  const far = 4 + Math.min(16, c.lost / SEC);
  for (let i = 0; i < 6; i++) {
    const a = rnd2(w) * Math.PI * 2,
      d = far * (0.4 + 0.6 * rnd2(w)),
      q = nearest(u.k, c.at[0] + Math.cos(a) * d, c.at[1] + Math.sin(a) * d * 0.7);
    if (field(u.k, q[0], q[1])[Math.floor(u.y) * W + Math.floor(u.x)] >= 0) {
      u.to = [q[0] + 0.5, q[1] + 0.5];
      return;
    }
  }
  u.to = null;
}
export function chaseTick(w: World): void {
  const c = w.chase,
    p = w.player;
  if (!c) return;
  if (p.held || p.sleepUntil || w.over) {
    w.chase = null; // whatever took them away took them away from this as well
    return;
  }
  if (w.convo || w.fight || p.career.at) return;
  c.ticks++;
  const ride = rideOf(w),
    v = ride ? Math.abs(ride.v) : p.moving ? (p.run ? KOSU : YURU) : 0,
    inside = roomAt(Math.floor(p.x), Math.floor(p.y)) !== 0;
  let seen = false;
  for (const u of c.units) if (sees(w, c, u)) {
    seen = true;
    if (ride && Math.hypot(u.x - p.x, u.y - p.y) < 6.5) c.read++;
  }
  // a step ahead of them through a door is not far enough: they saw which one
  if (inside && c.in === undefined) c.in = c.seen || c.lost < 1.2 * SEC ? 1 : 0;
  if (!inside) delete c.in;
  c.seen = seen;
  if (seen) {
    c.lost = 0;
    c.at = [p.x, p.y];
  } else {
    const alley = tileAt(Math.floor(p.x), Math.floor(p.y)) === T.ALLEY;
    c.lost += c.in === 0 ? 1.7 : alley || c.in ? 1.3 : 1;
  }
  let close = false;
  for (const u of c.units) {
    const d = Math.hypot(p.x - u.x, p.y - u.y);
    if (seen) {
      // a car draws up beside a car and stops short of somebody on foot
      roll(w, u, [p.x, p.y], u.k === "yaya" ? LEGS : d < 2.4 ? Math.max(1.2, v) : CAR.top);
      u.to = null;
    } else {
      if (!u.to || Math.hypot(u.to[0] - u.x, u.to[1] - u.y) < 1) {
        if (!u.to && Math.hypot(c.at[0] - u.x, c.at[1] - u.y) > 2) u.to = [c.at[0], c.at[1]];
        else wander(w, c, u);
      }
      if (u.to) roll(w, u, u.to, u.k === "yaya" ? LEGS * 0.75 : CAR.top * (c.lost < 4 * SEC ? 0.9 : 0.55));
    }
    // whoever is in front of it gets out of the way
    if (u.k === "ekip" && u.v > 1.5 && c.ticks % 4 === 0) for (const n of w.npcs) if (visible(n) && !n.rides && (n.dodge ?? 0) < w.tick) {
      const ux = Math.cos(u.a),
        uy = Math.sin(u.a),
        dx = n.x - u.x,
        dy = n.y - u.y,
        along = dx * ux + dy * uy,
        side = dx * uy - dy * ux;
      if (along > -0.2 && along < 2.6 && Math.abs(side) < 0.9) {
        n.dodge = w.tick + 50;
        leap(n, side >= 0 ? 1 : -1, ux, uy);
      }
    }
    if (seen && (u.k === "yaya" ? d < 0.95 : (ride ? d < 1.9 || touching(u, ride, 0.32) : d < 1.7) && v < 1.5)) close = true;
  }
  c.near = close ? c.near + (ride ? 1 : 2) : Math.max(0, c.near - 1);
  if (c.near >= 26) return caught(w);
  // whoever leaves the wheel is followed on foot, and so is whoever goes where a car cannot
  const legs = c.units.filter((u) => u.k === "yaya").length,
    cars = c.units.length - legs;
  if (seen && c.ticks % 10 === 0) {
    const front = c.units.find((u) => u.k === "ekip" && Math.hypot(u.x - p.x, u.y - p.y) < 5 && u.v < 1.6);
    if (front && legs < 2 && (!ride || !fits("araba", p.x, p.y))) {
      const [x, y] = nearest("yaya", front.x + Math.cos(front.a + 1.6), front.y + Math.sin(front.a + 1.6));
      c.units.push({ k: "yaya", x: x + 0.5, y: y + 0.5, a: front.a, v: 0, to: null, stuck: 0 });
    }
  }
  if (seen && cars < 3 && c.ticks % (5 * SEC) === 0 && c.ticks >= (cars === 1 ? 22 : 48) * SEC && (cars === 1 || p.law.heat >= 40)) {
    const more = send(w, "ekip", [12, 20]);
    if (more) c.units.push(more);
  }
  // a door they saw one go through: somebody looks in
  if (c.in === 1 && !c.asked && c.lost > 5 * SEC) {
    c.asked = true;
    const v2 = venueAt(p.x, p.y);
    if (rnd2(w) < clamp(chanceOf(p, { attr: "maske", diff: 5 }) + (changed(p) ? 0.15 : 0), 0.05, 0.95)) {
      train(w, "maske", 6);
      c.lost += 6 * SEC;
      w.toast = { text: LOOK.tuttu.replace("{yer}", v2?.name ?? "İçerisi"), tick: w.tick };
    } else {
      train(w, "maske", 3);
      return caught(w, LOOK.tutmadi);
    }
  }
  const out = ride ? ROADS_OUT.find((q) => q.in(p.x, p.y)) : undefined;
  if (out) return leaveBy(w, out.name);
  if (c.lost >= c.need) away(w);
}

// ---- how it ends -----------------------------------------------------------------------------------------------------------------------------------------
const paint = (c: Wheels): boolean => !!c.mod?.includes("plaka");
/** What the number they have read comes to, next morning (sim/street/garage.ts reads it out). */
function noted(w: World, c: Chase): void {
  const p = w.player,
    ride = p.cars.find((q) => q.id === (c.ride ?? p.on));
  if (!ride || c.read < 12) return;
  if (ride.how === "stolen" || paint(ride)) ride.iz = 1; // they look for the car now, and not for whoever drove it
  else p.law.plaka = { m: (dayOf(minuteOf(w)) + 1) * DAY + hm(10, 20), id: ride.id, how: ride.how };
}
/** Nobody has seen them for long enough. */
function away(w: World, words = ""): void {
  const p = w.player,
    c = w.chase!;
  c.ride = p.on ?? c.ride;
  noted(w, c);
  w.chase = null;
  p.law.heat = clamp(p.law.heat + 6 + c.units.length * 3, 0, 100);
  p.law.racon = clamp(p.law.racon + 2, 0, 100);
  p.done.kacti = (p.done.kacti ?? 0) + 1;
  train(w, "sokak", 10);
  bump(p, "moral", 3);
  p.phone.f.stopped = minuteOf(w); // nobody waves one down again in the next hours
  const l = GONE[rideOf(w) ? "tekerlek" : roomAt(Math.floor(p.x), Math.floor(p.y)) ? "kapi" : "yaya"];
  const bag = settle(w, true);
  w.toast = { text: `${words || l[Math.floor(rnd2(w) * l.length)]}${bag ? ` ${bag}` : ""}`, tick: w.tick };
  w.feed.push({ m: minuteOf(w), text: AFTER.kacti[Math.floor(rnd2(w) * AFTER.kacti.length)] });
}
/** Up the hill or out along the shore: whoever is not seen going is gone; whoever is has a race on. */
function leaveBy(w: World, road: string): void {
  const p = w.player,
    c = w.chase!,
    ride = rideOf(w)!,
    odds = clamp(chanceOf(p, { attr: "sokak", diff: 5 }) + (spec(ride).top - CAR.top) * 0.09, 0.08, 0.95),
    free = !c.seen || rnd2(w) < odds;
  train(w, "sokak", free ? 8 : 4);
  if (!free) return caught(w, CAUGHT.yol.replace("{yol}", road));
  c.ride = ride.id;
  ride.fuel = Math.max(0.02, ride.fuel - 0.12);
  ride.v = 0;
  away(w, AFTER.cikti.replace("{yol}", road));
  hold(w, "kacis", 95);
}
/** A hand on the shoulder. The rest is said face to face. */
function caught(w: World, words = ""): void {
  const p = w.player,
    c = w.chase!,
    ride = rideOf(w);
  if (ride) ride.v = 0;
  c.ride = p.on ?? c.ride;
  // with that on one's belt nobody puts a hand on a shoulder: it is asked for from behind a bonnet (sim/body/fate.ts)
  if ((p.inv.tabanca || p.inv.ruhsatli) && sor(w, "polis", 120)) return;
  const cop = w.npcs.find((n) => n.id === "kenan" && n.hidden !== "away") ?? w.npcs.find((n) => n.job?.route === "devriye") ?? w.npcs[0];
  p.phone.f.yakalandi = 1;
  w.convo = {
    npc: cop.id, turns: 0, start: minuteOf(w), hurry: false, text: words || CAUGHT.kapi[Math.floor(rnd2(w) * CAUGHT.kapi.length)],
    opts: [{ id: "yol:teslim", label: "Ellerini göster" }, { id: "yol:masal", label: `"Ben de size yetişmeye çalışıyordum"  · 🎲 Maske %${Math.round(chanceOf(p, { attr: "maske", diff: 7 }) * 100)}` }],
  };
}
/** What is said to the hand on the shoulder; and what whoever stops by themselves gets, which is less. */
export function giveUp(w: World, how: "teslim" | "masal" | "dur"): string {
  const p = w.player,
    c = w.chase,
    ride = p.cars.find((q) => q.id === (p.on ?? c?.ride)),
    lied = how === "masal" && rnd2(w) < chanceOf(p, { attr: "maske", diff: 7 });
  if (how === "masal") train(w, "maske", lied ? 9 : 3);
  w.chase = null;
  p.phone.f.yakalandi = 0;
  p.phone.f.stopped = minuteOf(w);
  const taken = ride?.how === "stolen",
    bag = [settle(w, false), seized(w)].filter(Boolean).join(" ");
  if (taken || p.law.heat >= 40 || c?.why === "soygun" || c?.why === "is") {
    if (how !== "dur") record(w, "kacma", lied ? 0.45 : 0.92, 0);
    if (taken) {
      dismount(w, true);
      p.cars = p.cars.filter((q) => q !== ride);
      record(w, "arac", 0.95, 0);
    }
    return arrest(w, `${how === "dur" ? CAUGHT.durdu : lied ? CAUGHT.inandi : CAUGHT.goz}${bag ? ` ${bag}` : ""}`);
  }
  // nothing worse against them than the running itself
  const fine = Math.round(CRIMES.kacma.fine * (how === "dur" ? 0.35 : lied ? 0.5 : 1)),
    paid = Math.min(fine, able(p));
  if (paid > 0) fromPurse(w, paid, "ceza");
  bump(p, "itibar", how === "dur" ? -1 : -3);
  if (how === "teslim") {
    record(w, "kacma", 0.7, 8);
    if (ride && p.on !== null) {
      dismount(w, true);
      if (ride.how === "rent") p.cars = p.cars.filter((q) => q !== ride);
      else ride.towed = true;
    }
  }
  return (how === "dur" ? CAUGHT.efendi : lied ? CAUGHT.yuttu : CAUGHT.ceza).replace("{tl}", tl(paid)).replace("{arac}", ride ? nameOf(ride) : "Araç");
}
/** Stop, and have done with it. */
export function pullOver(w: World): string {
  const c = rideOf(w);
  if (!w.chase) return "";
  if (c) c.v = 0;
  return giveUp(w, "dur");
}

// ---- a nose for it ----------------------------------------------------------------------------------------------------------------------------------------
/** The one time one's own nose may be asked: while none of them is looking. */
export const canDuck = (w: World): boolean => !!w.chase && !w.chase.duck && !w.chase.seen && w.chase.lost > 0.6 * SEC;
export const duckOdds = (w: World): number => clamp(chanceOf(w.player, { attr: "sokak", diff: 5 }) + (rideOf(w) ? (VEHICLES[rideOf(w)!.k].two ? 0.08 : -0.04) : 0.04 + ((w.player.govde?.kon ?? 12) - 12) * 0.0016), 0.05, 0.95);
export function duck(w: World): string {
  if (!canDuck(w)) return "";
  const c = w.chase!,
    ok = rnd2(w) < duckOdds(w);
  c.duck = true;
  train(w, "sokak", ok ? 6 : 3);
  if (ok) {
    c.lost = Math.max(c.lost, c.need * 0.62);
    return LOOK.dal;
  }
  // a shutter, a dog, a dead end: they know where to look now
  c.at = [w.player.x, w.player.y];
  c.lost = 0.4 * SEC;
  for (const u of c.units) u.to = [c.at[0], c.at[1]];
  return LOOK.kopek;
}

/** For the strip over the street: how many, whether they see, how far one is from being forgotten, and how near a hand is. */
export function chaseNow(w: World): { stars: number; seen: boolean; part: number; hand: number; cars: number; legs: number } | null {
  const c = w.chase;
  if (!c) return null;
  const legs = c.units.filter((u) => u.k === "yaya").length;
  return { stars: Math.min(3, c.units.length), seen: c.seen, part: clamp(c.lost / c.need, 0, 1), hand: clamp(c.near / 26, 0, 1), cars: c.units.length - legs, legs };
}

/** The letter about a number plate. */
export function chaseMinute(w: World, m: number): void {
  const p = w.player,
    q = p.law.plaka;
  if (!q || m < q.m || p.held === "cezaevi" || p.held === "tutuklu") return;
  delete p.law.plaka;
  const car = p.cars.find((x) => x.id === q.id),
    fine = Math.min(CRIMES.kacma.fine, able(p));
  if (q.how === "rent") {
    if (car) p.cars = p.cars.filter((x) => x !== car);
    p.phone.f.rasim = m + 45 * DAY;
    text(w, "kiralik", AFTER.rasim, { kind: "bilgi" });
  }
  if (fine > 0) fromPurse(w, fine, "ceza");
  record(w, "kacma", 0.5, 4);
  text(w, "karakol", AFTER.mektup.replace("{tl}", tl(fine)), { kind: "bilgi" });
}
