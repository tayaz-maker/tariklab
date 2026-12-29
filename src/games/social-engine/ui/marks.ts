// Marks shared by the street, the corner map and the full map.
import type { World } from "../core/types.ts";
import { minuteOf } from "../core/time.ts";
import { evSahibi } from "../sim/player.ts";
import type { Lead } from "../sim/time/guide.ts";
import type { Mark } from "./citymap.ts";
import { iconCanvas } from "./icons.ts";
import { disarida } from "../sim/yer.ts";
import { HERE, isHere } from "../world/district.ts";
import { allHere } from "../core/late.ts";
import { edebIz } from "../sim/people/edebiyat.ts";
import { faceLook, portrait } from "../render/folk.ts";

/** Neighbours the player is looking for, with the colour of their pennant. */
export function marksOf(w: World): Record<string, string> {
  const out: Record<string, string> = {};
  if (w.player.rent.owed) out[evSahibi(w)] = "#8fd6b8";
  if (w.player.errand) out[w.player.errand.to] = "#f0b445";
  return out;
}

/** The neighbours being looked for, as marks for the maps. */
const faces = new Map<string, HTMLCanvasElement>();
export const mapMarks = (w: World, lead: Lead | null, destination?: { x: number; y: number } | null): Mark[] => {
  const marks = marksOf(w),
    out = Object.keys(marks).flatMap((id): Mark[] => {
      const n = w.npcs.find((x) => x.id === id)!;
      return !n || n.hidden || id === lead?.npc ? [] : [{ x: n.x, y: n.y, col: marks[id] }];
    });
  // whoever has said where they are, and what the player has parked
  for (const [id, until] of Object.entries(w.player.phone.seen)) {
    const n = w.npcs.find((q) => q.id === id);
    if (!n || until <= minuteOf(w) || n.hidden) continue;
    const key = `${id}|${Object.values(n.look).join()}`;
    let pic = faces.get(key);
    if (!pic) faces.set(key, (pic = portrait(faceLook(id, n.look)).canvas()));
    out.push({ x: n.x, y: n.y, col: "#5fd07a", pic });
  }
  for (const c of w.player.cars) if (!c.towed && isHere(c) && c.id !== w.player.on) out.push({ x: c.x, y: c.y, col: "#4fe3e0", pic: iconCanvas("arac") });
  // a stone in a park that has been moved (sim/people/edebiyat.ts)
  const iz = allHere() && !disarida(w) ? edebIz(w) : null;
  if (iz) out.push({ x: iz[0], y: iz[1], col: "#ffc93f" });
  // the yellow car that has been called, and where it is to stand
  const cab = w.taksi;
  if (cab && cab.st !== "tasir" && cab.st !== "gider") {
    if (cab.st === "yolda") out.push({ x: cab.at[0], y: cab.at[1], col: "#ffc21f" });
    if (cab.st === "bekler" || minuteOf(w) >= cab.m) out.push({ x: cab.c.x, y: cab.c.y, col: "#ffc21f", pic: iconCanvas("arac") });
  }
  // red and blue, turn about, wherever one of them is
  w.chase?.units.forEach((u, i) => out.push({ x: u.x, y: u.y, col: (Math.floor(performance.now() / 180) + i) % 2 ? "#ff3a4a" : "#4a7aff" }));
  if (destination) out.push({ x: destination.x, y: destination.y, col: "#ffc93f", goal: true });
  else if (lead?.at) out.push({ x: lead.at[0], y: lead.at[1], col: "#ffc93f", goal: true });
  return out;
};

/** Never leave the previous quarter in the corner for the remainder of a HUD tick. */
export const refreshMap = (lastDistrict: number, elapsed: number): boolean => lastDistrict !== HERE.n || elapsed > 120;

/** On small phones the last row of cards can end right above the player's face. */
export const streetNameTop = (foot: number, height: number, label: number): number =>
  foot && foot + 12 + label > height / 2 - 52 ? Math.max(foot + 12, Math.round(height / 2 + 48)) : foot ? foot + 12 : 0;
