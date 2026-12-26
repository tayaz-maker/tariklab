// What is put out in the street on the days that are not like the others and taken in again at night: a long table or a stage in the middle
// of the square, four stalls, a tree full of light, another string over the road; and whoever is there without being anybody's neighbour.
// Which day it is, core/season.ts knows. What it looks like is in render/feast.ts, who comes to it in sim/time/days.ts.
import type { Look, World } from "../../core/types.ts";
import { dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { festsOn, ramadanOn } from "../../core/season.ts";
import { FIRST, HERE, SPOTS, W, setFurniture } from "../district.ts";

export type Out = {
  /** On the eight cells in the middle of the square. */
  mid: "" | "masa" | "sahne" | "konser";
  /** It is the fair's table, with a melon on it, and not the one that waits for sunset. */
  fair: boolean;
  tree: boolean;
  /** What hangs over the road instead of the flags of every day. */
  over: "" | "bayrak" | "isik" | "fener";
  /** Lanterns are being carried down the road. */
  walk: boolean;
};
/** From April to October, the first Sunday. */
export const konserGunu = (m: number): boolean => {
  const { mo, d } = dateOf(m);
  return dowOf(m) === 6 && d <= 7 && mo >= 4 && mo <= 10;
};
const NONE: Out = { mid: "", fair: false, tree: false, over: "", walk: false };
let asked = -1,
  was = NONE;
/** What stands in the street now; it changes on the tens of a minute only. */
export function outAt(m: number): Out {
  const k = Math.floor(m / 10);
  if (k === asked) return was;
  asked = k;
  const day = dayOf(m),
    tod = todOf(m),
    f = festsOn(day),
    r = ramadanOn(day),
    { mo, d } = dateOf(m),
    on = (a: number, b: number): boolean => tod >= a && tod < b,
    fair = f.includes("senlik") && on(hm(9, 30), hm(23, 30)),
    cold = (mo === 12 && d >= 20) || (mo === 1 && d <= 6),
    nation = f.some((q) => q === "cocuk" || q === "genclik" || q === "zafer" || q === "cumhuriyet"),
    // the first Sunday of a month that is warm enough: a band (which one, sim/play/gezi.ts knows)
    band = konserGunu(m) && on(hm(17, 30), hm(22));
  if (!f.length && !cold && !band) return (was = NONE);
  return (was = {
    mid: fair || (r && r.n === Math.round(r.of / 2) && on(hm(15), hm(23, 30))) ? "masa" : f.includes("cocuk") && on(hm(8, 30), hm(18)) ? "sahne" : band ? "konser" : "",
    fair, tree: cold, over: fair ? "fener" : nation ? "bayrak" : r || cold ? "isik" : "", walk: f.includes("cumhuriyet") && on(hm(18, 30), hm(21)),
  });
}

/** Eight cells of table, or four of stage in the middle of them. */
export const MID: [number, number][] = [20, 21, 22, 23, 24, 25, 26, 27].map((x) => [x, 14]);
export const BOARDS: [number, number][] = MID.slice(2, 6);
export const FAIR: [number, number][] = [[16, 17], [20, 17], [29, 18], [33, 18]];
export const TREE: [number, number] = [22, 17];

let last: World | null = null,
  lastHere = -1,
  laid = NONE;
/** Tell the map what has been put out. Asked before every step, like what stands in the player's own rooms. */
export function layStreet(w: World, m = minuteOf(w)): void {
  const o = outAt(m);
  // The calendar reuses its answer for ten minutes. Only three of its flags move furniture.
  if (last === w && lastHere === HERE.n && (o === laid || (o.mid === laid.mid && o.fair === laid.fair && o.tree === laid.tree))) return;
  last = w;
  lastHere = HERE.n;
  laid = o;
  if (HERE.id !== FIRST) return; // the tables and the stalls are put out in Daramcık
  const cells = [...(o.mid === "masa" ? MID : o.mid ? BOARDS : []), ...(o.fair ? FAIR : []), ...(o.tree ? [TREE] : [])],
    p = w.player;
  setFurniture(cells.map(([x, y]) => y * W + x), "gun");
  // nobody is left standing in the middle of a table
  if (cells.some(([x, y]) => x === Math.floor(p.x) && y === Math.floor(p.y))) p.y = Math.floor(p.y) + 1.4;
}

/** The places there are at a table, before a stall, along the road: their ids, by kind. */
export const seatsOf = (t: "masa" | "karsi" | "fuar" | "alay"): string[] => Object.values(SPOTS).filter((s) => s.t === t).map((s) => s.id);

export type Extra = { id: string; look: Look; x: number; y: number; fx: number; fy: number; /** Something in the hand. */ fener?: true };
const L = (skin: number, hair: number, style: number, top: number, bottom: number, size = 0, extra = 0): Look => ({ skin, hair, style, top, bottom, build: size ? 0 : (hair + top) % 3, extra: (size << 21) | extra });
const SELLERS = [L(2, 3, 5, 6, 1), L(1, 0, 1, 4, 2), L(3, 1, 3, 10, 0), L(1, 2, 0, 8, 3)],
  CLASS = [L(1, 1, 3, 0, 1, 3), L(2, 0, 1, 12, 0, 3), L(0, 4, 4, 0, 2, 4), L(3, 0, 1, 3, 1, 2), L(1, 3, 2, 0, 0, 3)],
  BAND = [L(1, 0, 1, 0, 1), L(2, 1, 0, 0, 1), L(1, 3, 1, 0, 1)],
  GRUP = [L(1, 4, 5, 3, 0), L(2, 0, 2, 9, 1), L(1, 3, 4, 6, 0), L(3, 1, 1, 8, 1), L(2, 2, 5, 4, 0)];
/** Whoever is there for the day itself, and is nobody's neighbour: they are drawn and not reckoned with. */
export function extrasAt(m: number): Extra[] {
  const o = outAt(m),
    tod = todOf(m),
    out: Extra[] = [];
  if (o.fair && tod < hm(21)) {
    FAIR.forEach(([x, y], i) => out.push({ id: `gun:t${i}`, look: SELLERS[i], x: x + 0.5, y: y - 0.45, fx: 0, fy: 1 }));
    CLASS.slice(0, 3).forEach((look, i) => out.push({ id: `gun:c${i}`, look, x: 18.4 + i * 0.75, y: 19.7 + (i % 2) * 0.35, fx: i === 2 ? -1 : 1, fy: 0 }));
  }
  if (o.mid === "sahne" && ((tod >= hm(10) && tod < hm(12, 40)) || (tod >= hm(14) && tod < hm(16)))) CLASS.forEach((look, i) => out.push({ id: `gun:s${i}`, look, x: 22.45 + i * 0.78, y: 14.42 + (i % 2) * 0.12, fx: 0, fy: 1 }));
  // three of them, from the first note to the last "bir daha"
  if (o.mid === "konser" && tod >= hm(19, 15)) BAND.forEach((_, i) => out.push({ id: `gun:k${i}`, look: GRUP[(dateOf(m).mo + i) % GRUP.length], x: 22.7 + i * 1.3, y: 14.4 + (i % 2) * 0.1, fx: 0, fy: 1 }));
  if (o.walk) BAND.forEach((look, i) => out.push({ id: `gun:b${i}`, look, x: 25.2 + i * 1.1, y: 12.25, fx: 0, fy: 1, fener: true }));
  return out;
}
