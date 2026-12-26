import { HERE } from "../world/district.ts";
import { allHere } from "../core/late.ts";
import { kareliler, soforOf } from "../sim/street/dama.ts";
import { gorusNow } from "../sim/crime/gorus.ts";
import { olayAraclar } from "./olay.ts";
import type { Look, Wheels, World } from "../core/types.ts";
import { CH } from "./buildings.ts";
import { LAMPS, SEAT, looksOf, sight } from "./wheels.ts";
import { meetNow } from "../sim/street/garage.ts";
import { SHOWN } from "../world/street/garage.ts";
import { ridden } from "../sim/street/wheels.ts";
import type { Frame, Scene } from "./frame.ts";
import { arrow, HX, HY, riding } from "./sprites.ts";

type Vehicle = { c: Wheels; x: number; y: number; a: number; who: Look | null; me: boolean; load: boolean };
type Headlamp = [number, number, number, number, number]; // x, y, heading, reach, strength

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
    // a yellow car that has been called, and the chequered mopeds where they were left
    const cab = w.taksi;
    if (cab && (cab.st !== "yolda" || m >= cab.m)) {
      const [qx, qy] = cab.st === "tasir" ? f.at("player", cab.c.x, cab.c.y) : [cab.c.x, cab.c.y];
      traffic.push({ c: { ...cab.c, k: "taksi" }, x: qx, y: qy, a: cab.c.a, who: soforOf(cab).look, me: false, load: false });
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

/** The shadow pass has already used these same positions. Keep the beams for the light pass. */
export function queueTraffic(scene: Scene, traffic: Vehicle[]): Headlamp[] {
  const { X, Y, seen, c, t, season, dark, raining, wet, glows, nodes, bright, late, mirrors } = scene;
  const headlamps: Headlamp[] = [];
  for (const q of traffic) {
    const vx = X(q.x),
      vy = Y(q.y),
      two = q.c.k in SEAT,
      s = sight(q.c.k, q.c.col, q.a, q.load, looksOf(q.c.mod));
    if (!seen(vx - 170, vy - 170, 340, 340)) continue;
    const r = q.who && two ? riding(q.who, q.c.k, q.c.col, q.a, season[3] > 0.5, q.load, q.me) : null,
      shake = q.who && q.c.v < 0.2 && Math.floor(t / 90) % 2 ? 1 : 0, // an engine turning over
      paint = (): void => c.drawImage(r ? r.cv : s.all, r ? vx - HX : vx + s.ox, (r ? vy - HY : vy + s.oy) - shake);
    if (q.c.mod?.includes("neon") && dark > 0.12) {
      // a light of its own on the ground under it
      const col = ["#b06bff", "#ff4fa3", "#4fe3e0"][q.c.col % 3];
      glows.push([vx, vy + 2, two ? 26 : 40, col, dark], [vx - Math.cos(q.a) * 14, vy - Math.sin(q.a) * 10 + 2, two ? 16 : 26, col, dark * 0.8], [vx + Math.cos(q.a) * 14, vy + Math.sin(q.a) * 10 + 2, two ? 16 : 26, col, dark * 0.8]);
    }
    const siren = q.c.k === "ekip" || q.c.k === "ambulans" || q.c.k === "itfaiye";
    if (siren) {
      // red, blue, red: over the roofs and on the walls; blue and blue where it is not the police
      const beat2 = Math.floor(t / 130) % 2,
        rx = Math.round(-Math.sin(q.a) * 5) * (beat2 ? 1 : -1),
        col = beat2 ? "#4a7aff" : q.c.k === "ekip" ? "#ff3a4a" : "#9ac0ff";
      if (q.c.k === "ekip") bright.push([vx - 8, vy - 22, 16, 5]);
      else bright.push([vx + Math.round(Math.cos(q.a) * 14) - 4, vy - 26, 9, 5]);
      glows.push([vx + rx, vy - 20, 46, col, 0.45 + dark * 0.55]);
    }
    nodes.push({ d: q.y * CH + 2, draw: paint });
    if ((q.who || siren) && (dark > 0.22 || raining)) {
      const [along, half, up] = LAMPS[q.c.k],
        cos = Math.cos(q.a),
        sin = Math.sin(q.a),
        lx = vx + along * cos,
        ly = vy + along * sin * 0.75;
      headlamps.push([lx, ly, q.a, two ? 118 : 150, Math.max(dark, 0.35)]);
      for (const h of half ? [-half, half] : [0]) if (sin > -0.6) bright.push([Math.round(lx - h * sin) - 1, Math.round(ly + h * cos * 0.75 - up) - 1, 3, 3]);
      glows.push([lx, ly - up, 22, "#fff0c0", dark * 0.9]);
      if (wet > 0) mirrors.push([lx, ly + 6, 9, 40, "#fff0c0", wet * Math.max(0.4, dark)]);
    }
    if (q.me) late.push(() => {
      if (dark > 0.05) {
        c.globalAlpha = 0.5 * dark;
        paint();
        c.globalAlpha = 1;
      }
      if (r?.ring) c.drawImage(r.ring, vx - HX, vy - HY - shake);
      else c.drawImage(s.ring, vx + s.ox - 1, vy + s.oy - 1 - shake);
      c.drawImage(arrow("#ff4fa3"), vx - 6, vy - (two ? 62 : 46) + (Math.floor(t / 320) % 2));
    });
  }
  return headlamps;
}
