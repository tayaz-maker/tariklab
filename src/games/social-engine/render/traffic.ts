import { HERE } from "../world/district.ts";
import { allHere } from "../core/late.ts";
import { kareliler, soforOf } from "../sim/street/dama.ts";
import { PL } from "../world/street/dama.ts";
import { gorusNow } from "../sim/crime/gorus.ts";
import { olayAraclar } from "../sim/street/body.ts";
import { akis } from "../sim/street/akis.ts";
import type { Look, Wheels, World } from "../core/types.ts";
import { CH } from "./buildings.ts";
import { LAMPS, SEAT, SIZE, looksOf, sight, turnOf } from "./wheels.ts";
import { meetNow } from "../sim/street/garage.ts";
import { SHOWN } from "../world/street/garage.ts";
import { ridden } from "../sim/street/wheels.ts";
import type { Frame, Scene } from "./frame.ts";
import { arrow, HX, HY, riding } from "./sprites.ts";

/** Whoever holds the reins on the island. */
const ARABACI: Look = { skin: 2, hair: 6, style: 1, top: 4, bottom: 1, build: 1, extra: 2 };
type Vehicle = { c: Wheels; x: number; y: number; a: number; who: Look | null; me: boolean; load: boolean; running?: boolean };

/** Every vehicle on the street and whoever is on it: where it is just now, and which way it points. */
export function streetTraffic(w: World, f: Frame, m: number): Vehicle[] {
  const traffic: Vehicle[] = [];
  for (const q of w.player.cars) {
    if (q.towed) continue;
    const me = f.showPlayer && w.player.on === q.id,
      [qx, qy] = me ? f.at("player", q.x, q.y) : [q.x, q.y];
    traffic.push({ c: q.dk ? { ...q, k: "kareli" } : q, x: qx, y: qy, a: q.a, who: me ? w.player.look : null, me, load: me && !!w.player.phone.gig && w.player.phone.gig.at > 0 });
  }
  for (const q of w.street) {
    const n = ridden(w, q) ? w.npcs.find((o) => o.id === q.from) : undefined;
    if (n?.hidden) continue;
    const [qx, qy] = n ? f.at(n.id, n.x, n.y) : [q.x, q.y];
    traffic.push({ c: q, x: qx, y: qy, a: n ? Math.atan2(n.fy, n.fx) : q.a, who: n ? n.look : null, me: false, load: !!q.from });
  }
  if (allHere() && !f.posed) {
    for (const q of akis(w)) {
      const who = q.k === "fayton" ? ARABACI : q.k === "scooter" || q.k === "bisiklet" ? w.npcs.find((n) => n.age >= 18 && n.hidden)?.look ?? null : null;
      traffic.push({ c: { ...q, fuel: 1, cond: 100, how: "other", tax: 0 }, x: q.x, y: q.y, a: q.a, who, me: false, load: (q.k === "fayton" || q.k === "elektrikli") && Math.floor(m / 90 + q.id) % 3 !== 0, running: true });
    }
    // a yellow car that has been called, and the chequered mopeds where they were left
    const cab = w.taksi;
    if (cab && (cab.st !== "yolda" || m >= cab.m)) {
      const [qx, qy] = cab.st === "tasir" ? f.at("player", cab.c.x, cab.c.y) : [cab.c.x, cab.c.y];
      traffic.push({ c: { ...cab.c, k: "taksi", ...(cab.who >= PL ? { mod: ["waw"] } : {}) }, x: qx, y: qy, a: cab.c.a, who: soforOf(cab).look, me: false, load: false });
    }
    // whoever is after the player
    w.chase?.units.forEach((u) => {
      if (u.k === "ekip") traffic.push({ c: { id: -1, k: "ekip", x: u.x, y: u.y, a: u.a, v: u.v, fuel: 1, cond: 100, col: 0, how: "other", tax: 0 }, x: u.x, y: u.y, a: u.a, who: null, me: false, load: false });
    });
    if (HERE.look) {
      HERE.look.araclar?.forEach((q, i) => traffic.push({ c: { id: -70 - i, k: q.k, x: q.x, y: q.y, a: q.a, v: 0, fuel: 1, cond: 100, col: q.col ?? 0, how: "other", tax: 0 }, x: q.x, y: q.y, a: q.a, who: null, me: false, load: false }));
      return traffic; // the rest stands about in Daramcık
    }
    for (const q of kareliler(w)) if (q.var) traffic.push({ c: { id: -40 - q.id, k: "kareli", x: q.x, y: q.y, a: q.a, v: 0, fuel: 1, cond: 100, col: 2, how: "other", tax: 0 }, x: q.x, y: q.y, a: q.a, who: null, me: false, load: false });
    // the open bonnets on the quay, one night a month
    if (w.olay) for (const [i, q] of olayAraclar(w).entries()) traffic.push({ c: { id: -50 - i, k: q.k, x: q.x, y: q.y, a: q.a, v: 0, fuel: 1, cond: 100, col: q.col, how: "other", tax: 0 }, x: q.x, y: q.y, a: q.a, who: null, me: false, load: false });
    if (gorusNow(w)) traffic.push({ c: { id: -30, k: "panelvan", x: 27.9, y: 12.5, a: 0, v: 0, fuel: 1, cond: 100, col: 2, how: "other", tax: 0 }, x: 27.9, y: 12.5, a: 0, who: null, me: false, load: false });
    if (meetNow(m)) SHOWN.forEach((q, i) => traffic.push({ c: { id: -10 - i, ...q, v: 0, fuel: 1, cond: 100, how: "other", tax: 0 }, x: q.x, y: q.y, a: q.a, who: null, me: false, load: false }));
  }
  return traffic;
}

// A street vehicle may be drawn from a fresh copy each frame. Keep the previous reading by id, outside the save.
const speeds = new WeakMap<World, Map<number, { speed: number; at: number; until: number }>>();
export function braking(w: World, car: Wheels, me: boolean, t: number): boolean {
  let cars = speeds.get(w);
  if (!cars) speeds.set(w, (cars = new Map()));
  const speed = Math.abs(car.v);
  let prev = cars.get(car.id);
  if (!prev || t < prev.at || t > prev.at + 250) cars.set(car.id, (prev = { speed, at: t, until: -1 }));
  if (speed < prev.speed - 0.03) prev.until = t + 150;
  prev.at = t;
  prev.speed = speed;
  return (me && !!w.player.brake) || t < prev.until;
}

type Lights = Pick<Scene, "dark" | "raining" | "wet" | "glows" | "headlamps" | "bright" | "mirrors" | "nodes"> & { c: Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect"> };
/** Project the lights from the actual sprite heading. Rain catches the white beams and red stop lights separately. */
export function lamps(scene: Lights, k: string, angle: number, vx: number, vy: number, depth: number, brake: boolean): void {
  const { dark, raining, wet, glows, headlamps, mirrors, bright, nodes, c } = scene,
    lit = dark > 0.22 || raining;
  if (!lit && !brake) return;
  const [along, half, up] = LAMPS[k], a = turnOf(angle) * Math.PI / 12,
    cos = Math.cos(a), sin = Math.sin(a), tail = half ? along : k === "bisiklet" ? 14 : SIZE[k][0],
    strength = Math.max(dark, 0.35);
  for (const h of half ? [-half, half] : [0]) {
    const x = vx - h * sin, y = vy + h * cos * 0.75;
    if (lit) {
      const lx = x + along * cos, ly = y + along * sin * 0.75;
      headlamps.push([lx, ly, a, half ? 150 : k === "bisiklet" ? 66 : 118, strength * (half ? 0.62 : 1)]);
      if (sin > -0.6) bright.push([Math.round(lx) - 1, Math.round(ly - up) - 1, 3, 3]);
      glows.push([lx, ly - up, 18, "#fff0c0", strength * 0.8]);
      if (wet > 0) mirrors.push([lx, ly + 6, 7, 40, "#fff0c0", wet * strength]);
    }
    const tx = Math.round(x - tail * cos), ty = Math.round(y - tail * sin * 0.75),
      top = ty - (half ? up : k === "motor" ? 12 : k === "bisiklet" ? 14 : 10);
    glows.push([tx, top, brake ? 20 : 10, "#ff2045", brake ? 0.98 : strength * 0.5]);
    if (wet > 0) mirrors.push([tx, ty + 3, 6, brake ? 29 : 14, "#ff2045", wet * (brake ? 0.95 : 0.38)]);
    if (sin > 0.55) {
      // Seen from the front, only the red reflection on the road behind the bumper is visible.
      if (brake) nodes.push({ d: depth - 0.1, draw: () => {
        c.fillStyle = "#ff204577";
        c.fillRect(tx - Math.round(cos * 9) - 3, ty - Math.round(sin * 8) - (half ? along === 26 ? 25 : 18 : 14), 6, 2);
      } });
      continue;
    }
    bright.push([tx - 2, top - 1, 4, 3]);
    if (brake) nodes.push({ d: depth, draw: () => {
      c.fillStyle = "#ff2045";
      c.fillRect(tx - 2, top - 1, 4, 3);
      c.fillStyle = "#ffe1bc";
      c.fillRect(tx - 1, top, 2, 1);
    } });
  }
}

/** Steam from the engine rises and trails off with the motion of the vehicle. */
export function smoke(c: Pick<CanvasRenderingContext2D, "globalAlpha" | "fillStyle" | "fillRect">, car: Wheels, x: number, y: number, tick: number): void {
  if (car.cond >= 35 || car.k === "bisiklet") return;
  const two = car.k in SEAT, old = c.globalAlpha;
  for (let i = 0; i < 4; i++) {
    const age = ((tick + i * 6) % 24) / 24,
      pos = (two ? 7 : LAMPS[car.k][0] - 5) - car.v * age * 9,
      left = Math.round(x + pos * Math.cos(car.a) - age * 5 + i % 2 * 3),
      top = Math.round(y + pos * Math.sin(car.a) * 0.75 - 13 - age * 25),
      r = 2 + Math.floor(age * 4);
    c.globalAlpha = old * (1 - age) * 0.85;
    c.fillStyle = i % 2 ? "#63577d" : "#a69cbb";
    c.fillRect(left - r, top - r + 1, r * 2, r * 2 - 2);
    c.fillRect(left - r + 1, top - r, r * 2 - 2, 1);
  }
  c.globalAlpha = old;
}

/** Coast with the pedals level when the rider lets go. */
export function pedalStep(tick: number, speed: number, pushing: boolean): number {
  return pushing && speed > 0.15 ? Math.floor(tick / (speed < 2 ? 6 : 4)) % 4 : 0;
}

/** The shadow pass has already used these same positions. Keep the beams for the light pass. */
export function queueTraffic(scene: Scene, traffic: Vehicle[]): void {
  const { X, Y, seen, c, t, season, dark, glows, nodes, bright, late, w } = scene;
  for (const q of traffic) {
    const vx = X(q.x),
      vy = Y(q.y);
    if (!seen(vx - 170, vy - 170, 340, 340)) continue;
    const two = q.c.k in SEAT, mod = looksOf(q.c.mod, q.c.cond),
      bike = q.c.k === "bisiklet",
      step = q.c.k === "fayton" ? (Math.abs(q.c.v) > 0.15 ? Math.floor(w.tick / 5) % 4 : 1) : bike && q.who ? pedalStep(w.tick, q.c.v, !q.me || (!w.player.brake && !!(w.player.mx || w.player.my))) : 0,
      s = sight(q.c.k, q.c.col, q.a, q.load, mod, step),
      r = q.who && two ? riding(q.who, q.c.k, q.c.col, q.a, season[3] > 0.5, q.load, q.me, mod, step) : null,
      shake = !scene.still && !bike && q.c.k !== "fayton" && q.who && Math.abs(q.c.v) < 0.2 && Math.floor(t / 90) % 2 ? 1 : 0, // an engine turning over
      paint = (): void => c.drawImage(r ? r.cv : s.all, r ? vx - HX : vx + s.ox, (r ? vy - HY : vy + s.oy) - shake);
    if (q.c.mod?.includes("neon") && dark > 0.12) {
      // a light of its own on the ground under it
      const col = ["#b06bff", "#ff4fa3", "#4fe3e0"][q.c.col % 3];
      glows.push([vx, vy + 2, two ? 26 : 40, col, dark], [vx - Math.cos(q.a) * 14, vy - Math.sin(q.a) * 10 + 2, two ? 16 : 26, col, dark * 0.8], [vx + Math.cos(q.a) * 14, vy + Math.sin(q.a) * 10 + 2, two ? 16 : 26, col, dark * 0.8]);
    }
    const siren = q.c.k === "ekip" || q.c.k === "ambulans" || q.c.k === "itfaiye";
    if (siren) {
      // red, blue, red: over the roofs and on the walls; blue and blue where it is not the police
      const beat2 = scene.still ? 0 : Math.floor(t / 680) % 2,
        rx = Math.round(-Math.sin(q.a) * 5) * (beat2 ? 1 : -1),
        col = beat2 ? "#4a7aff" : q.c.k === "ekip" ? "#ff3a4a" : "#9ac0ff";
      if (q.c.k === "ekip") bright.push([vx - 8, vy - 22, 16, 5]);
      else bright.push([vx + Math.round(Math.cos(q.a) * 14) - 4, vy - 26, 9, 5]);
      glows.push([vx + rx, vy - 20, 46, col, 0.45 + dark * 0.55]);
    }
    const d = q.y * CH + 2;
    nodes.push({ d, draw: paint });
    if (q.who || siren || q.running) lamps(scene, q.c.k, q.a, vx, vy - shake, d, braking(w, q.c, q.me, t));
    if (q.c.cond < 35) nodes.push({ d, draw: () => smoke(c, q.c, vx, vy, w.tick) });
    if (q.me) late.push(() => {
      if (dark > 0.05) {
        c.globalAlpha = 0.5 * dark;
        paint();
        c.globalAlpha = 1;
      }
      if (r?.ring) c.drawImage(r.ring, vx - HX, vy - HY - shake);
      else c.drawImage(s.ring, vx + s.ox - 1, vy + s.oy - 1 - shake);
      c.drawImage(arrow("#ff4fa3"), vx - 6, vy - (two ? 62 : 46) + (scene.still ? 0 : Math.floor(t / 320) % 2));
    });
  }
}
