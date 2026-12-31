// Version 11 stores positions in street coordinates, even for a lamp in a flat.
// The pre-#606 plans and the four pilot plans used these origins for the homes
// that moved; Mokotów's moved once more when the campus was put where it stands
// (#617). Their interiors kept the same dimensions and furniture layout.
import type { World } from "../core/types.ts";
import { kapilarOf, semtOf } from "../world/areas/index.ts";
import { H, HERE, SPOTS, W, buildingById, evYeri, homeOfTier, homeSpots, isHome, isOpen, roomAt, venueAt } from "../world/district.ts";
import { canPut, furnish } from "./family/house.ts";
import { canStandAt } from "./movement.ts";
import { wayTo } from "./path.ts";
import { probe, trafficNear } from "./street/body.ts";
import { park, ridden } from "./street/wheels.ts";
import { fitShop } from "./work/shop.ts";

const before: Record<string, [number, number] | [number, number][]> = {
  "cnk.funda": [43, 3], "kec.karanfil": [90, 3], "sin.ekin": [36, 3], "sin.yon": [86, 3], "gol.ayaz": [23, 3], "gol.serin": [70, 3],
  "kon.yasemin": [9, 3], "kon.yel": [102, 3], "ksk.gonca": [102, 3], "buc.gunes": [17, 3], "bal.fulya": [42, 3], "bal.beyaz": [95, 3],
  "gaz.ilke": [29, 3], "gaz.sarnic": [88, 3], "sul.cinar": [94, 3], "byg.nota": [90, 3], "gal.palas": [14, 3], "bes.yil": [100, 3],
  "bes.yelken": [106, 3], "beb.gumus": [44, 3], "beb.dantel": [75, 3], "kzg.dut": [79, 3], "kzg.mor": [19, 14], "blt.lale": [42, 14],
  "kgm.tas": [44, 3], "kgm.hazan": [38, 14], "adl.yasemin": [34, 3], "eyp.avlu": [79, 3], "eyp.reyhan": [31, 14], "byk.kemer": [7, 14],
  "byk.sepet": [84, 14], "emg.dut": [89, 3], "emg.asma": [87, 14], "stm.avlu": [14, 3], "stm.blok": [17, 14], "prg.blok": [37, 3],
  "prg.avlu": [67, 14], "wol.blok": [69, 3], "wol.avlu": [81, 14], "zol.avlu": [20, 3], "zol.blok": [8, 14], "wil.avlu": [23, 3],
  "srd.avlu": [45, 14], "srd.mdm": [47, 3], "mok.yurt": [[22, 3], [34, 14]], "mok.tugla": [[36, 3], [68, 14]],
};

/** A valid arrangement always wins. Move the whole set together, preserving item ids and uses.
 * An absent owner's flat is fitted on the first return, when its floor can be checked. */
function restoreHome(w: World, returning: boolean): void {
  if (evYeri() !== HERE.id) return;
  const p = w.player, h = p.house, home = homeOfTier(p.home.tier), eski = before[home] ?? [];
  // (where a home has stood in two places, the furniture says which of them the save is from: it fits after one of the two journeys only)
  for (const old of (typeof eski[0] === "number" ? [eski] : eski) as [number, number][]) {
    const b = buildingById(home), dx = b.x0 - old[0], dy = b.y0 - old[1],
      fits = () => h.items.every((i) => canPut(w, i.k, i.x, i.y, i.id));
    let moved = false;
    if (!fits()) {
      const original = h.items;
      h.items = original.map((i) => ({ ...i, x: i.x + dx, y: i.y + dy }));
      if (fits()) {
        h.rev++;
        moved = true;
      } else h.items = original;
    }
    // A household member's path is a flat list of x/y pairs. "to" is a facing direction.
    for (const q of h.folk ?? []) {
      if ((!moved && venueAt(q.x, q.y)?.id === home) || venueAt(q.x + dx, q.y + dy)?.id !== home) continue;
      q.x += dx;
      q.y += dy;
      q.path = q.path.map((n, i) => n + (i % 2 ? dy : dx));
      moved = true;
    }
    if (!returning && !p.seat && p.on === null && !w.yolda && venueAt(p.x + dx, p.y + dy)?.id === home) {
      const bed = SPOTS[homeSpots(home).bed];
      if ((p.x !== bed.x || p.y !== bed.y) && (moved || !canStandAt(p.x, p.y) || Math.hypot(p.x + dx - bed.x, p.y + dy - bed.y) < 1e-6)) {
        p.x += dx;
        p.y += dy;
      }
    }
  }
  furnish(w);
}

/** A neighbour is saved with the work they had. Where the map has since moved the door or given the house a counter, the same work is done there; whoever has
 * been given another job in this life (a hand in the player's shop, a friend found one) keeps that. */
export function isleriTazele(w: World): void {
  for (const d of semtOf(HERE.id)?.kisiler ?? []) {
    const n = d.job ? w.npcs.find((q) => q.id === d.id) : undefined, j = n?.job;
    if (!n || !j || j.label !== d.job!.label || (j.kind === d.job!.kind && j.spot === d.job!.spot && j.place === d.job!.place && j.door?.join() === d.job!.door?.join())) continue;
    if (!["hidden", "vendor"].includes(j.kind) || j.spot === "w.dk") continue;
    n.job = structuredClone(d.job);
  }
}

/** A save in another quarter carries only a parking ticket. Check it after the street and
 * the cars have been put back together. An intact vehicle keeps even its angle and speed. */
export function restoreStreet(w: World, returning = false): void {
  const p = w.player;
  isleriTazele(w);
  restoreHome(w, returning);
  // A second life can open on the same map. Clear the last shop even when this one has none.
  fitShop(w);
  const cars = [...p.cars, ...w.street].filter((c) => c.x > 0 && !c.towed && !ridden(w, c));
  for (const c of cars) {
    const fixed = [...(HERE.look?.araclar ?? []), ...cars.filter((other) => other !== c)];
    if (!probe(c, fixed, false)(c.x, c.y)) continue;
    // A driver can pull straight out onto the road, including across the tracks.
    // Parking rules would turn the car sideways or send it to a distant bay.
    const driving = c.id === p.on && p.cars.includes(c);
    let spot: [number, number, number] | undefined;
    if (driving) {
      const near = trafficNear(w, c, 7), escape = probe(c, near), blocked = probe(c, near, false);
      for (const sign of [1, -1]) {
        for (let i = 1; i <= 30; i++) {
          const x = c.x + sign * i * 0.1 * Math.cos(c.a), y = c.y + sign * i * 0.1 * Math.sin(c.a);
          if (escape(x, y)) break;
          if (!blocked(x, y)) {
            spot = [x, y, c.a];
            break;
          }
        }
        if (spot) break;
      }
    }
    spot ??= park(w, c, c.x, c.y, [c.a, 0, Math.PI / 2], 24);
    if (!spot) continue;
    [c.x, c.y, c.a] = spot;
    c.v = 0;
    if (driving) [p.x, p.y] = spot;
  }
  if (returning || p.on !== null || w.yolda || w.taksi?.st === "tasir") return;
  if (p.seat) {
    const s = SPOTS[p.seat];
    if (s && s.x > 0) {
      if (s.x !== p.x || s.y !== p.y) Object.assign(p, { x: s.x, y: s.y, fx: s.fx, fy: s.fy });
      return;
    }
    delete w.spots[p.seat];
    p.seat = null;
  }
  // A bed is occupied by design. The first step gets one up.
  const home = homeOfTier(p.home.tier), bed = SPOTS[homeSpots(home).bed], v = venueAt(p.x, p.y);
  if (v?.gizli || (v?.id === home && bed && Math.hypot(p.x - bed.x, p.y - bed.y) < 1e-6)) return;
  const gate = kapilarOf(HERE.id)[0],
    reachable = (x: number, y: number) => !gate || (Math.floor(gate.x) === Math.floor(x) && Math.floor(gate.y) === Math.floor(y)) || wayTo(x, y, gate.x, gate.y).length > 0;
  if ((!v || !isHome(v.id) || v.id === home) && canStandAt(p.x, p.y) && reachable(p.x, p.y)) return;

  // A courtyard can have free ground but no exit. Prefer the player's room when
  // already at home, otherwise pick the nearest street cell with a way out.
  const room = v?.id === home ? roomAt(Math.floor(p.x), Math.floor(p.y)) : 0,
    cells: [number, number, number][] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = roomAt(x, y);
    if ((r && r !== room) || !isOpen(x, y)) continue;
    const d = (x + 0.5 - p.x) ** 2 + (y + 0.5 - p.y) ** 2 + (r === room ? 0 : W * W);
    cells.push([x + 0.5, y + 0.5, d]);
  }
  const clear = cells.sort((a, b) => a[2] - b[2]).find(([x, y]) => reachable(x, y));
  if (clear) [p.x, p.y] = clear;
}
