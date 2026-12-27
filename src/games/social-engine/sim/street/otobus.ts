// A departure belongs to the timetable, never to the instant the player taps the sign.
// Its position, passengers and crowd use no draws from either random stream.
import type { Npc, World } from "../../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { FIRST } from "../../world/district.ts";
import { gider, kapilarOf, SEMTLER } from "../../world/areas/index.ts";
import { burasi, semtiOf } from "../yer.ts";
import { busLane } from "./body.ts";
import { mbHiz } from "./metrobus.ts";
import { ucHiz } from "./ucus.ts";

/** Minutes from one bus to the next. */
export const EVERY = 10;
const OPEN = 2, DRIVE = 3.9;
export type BusTicket = {
  /** The metrobus, which has rules of its own (sim/street/metrobus.ts). */
  mb?: import("./metrobus.ts").Mb;
  /** By air, with everything before it and after (sim/street/ucus.ts). */
  uc?: import("./ucus.ts").Uc;
  dolmus?: { ilk: number; basla: number; el?: number; dur?: number };
  kalkis: number; kalabalik: boolean; bilet: number;
  yer: "ayakta" | "koltuk" | "verdi"; kisi: string; basti?: boolean; inecek?: boolean;
};

export function sonraki(w: World, m: number): number {
  if (todOf(m) < hm(6)) return -1;
  const first = dayOf(m) * DAY + hm(6, 5) + (Math.abs(w.seed) + (burasi(w) === FIRST ? 0 : 5)) % EVERY;
  const at = first + Math.max(0, Math.floor((m - first) / EVERY) + 1) * EVERY;
  return dayOf(at) === dayOf(m) ? at : -1;
}
const yogun = (at: number): boolean => {
  const m = todOf(at);
  return (m >= hm(7) && m < hm(9, 30)) || (m >= hm(17) && m < hm(19, 30));
};
function yolcular(w: World, at: number): Npc[] {
  const here = burasi(w), list: Npc[] = [];
  for (const n of w.npcs) if (semtiOf(n) === here && n.age >= 18 && !n.rides && n.hidden) list.push(n);
  const i = (Math.abs(w.seed) + Math.floor(at / EVERY)) % Math.max(1, list.length);
  return list.length < 2 ? list : [list[i], list[(i + 1) % list.length]];
}

const durak = (here: string) => kapilarOf(here).find((k) => k.tur === "durak" && SEMTLER.some((q) => gider(here, k, q)));
export function durakVar(here: string): boolean {
  return !!durak(here);
}
/** Drawing and collision share the same motion. Physics does not need a list of passengers. */
export function busOnRoad(w: World, alpha = 0) {
  const m = minuteOf(w), stop = durak(burasi(w));
  if (!stop) return null;
  const start = sonraki(w, m), prev = sonraki(w, m - 4);
  const now = m + ((w.tick % TPM) + alpha) / TPM;
  const at = prev >= 0 && now >= prev && now < prev + DRIVE ? prev : start;
  if (at < 0 || now < at - OPEN - DRIVE || now >= at + DRIVE) return null;
  const t = now - at, door = t >= -OPEN && t < 0, offset = t < -OPEN ? t + OPEN : t > 0 ? t : 0;
  // Brake into the bay and pull out again. The yellow strip of the tram stays clear.
  const turn = Math.min(1, Math.abs(offset) / 1.8), upper = stop.y < 11,
    bay = upper ? 9.72 : stop.y < 17 ? 13.48 : stop.y + 0.65,
    lane = upper ? 9.8 : stop.y < 17 ? 12.12 : 21.3,
    // The derivative of the approach curve is the speed used to measure a closing impact.
    v = 8.5 * (1 - Math.exp(-Math.abs(offset) / 0.55)),
    x = stop.x + Math.sign(offset) * (8.5 * Math.abs(offset) - 0.55 * v),
    y = busLane(w, x, bay + (lane - bay) * turn * turn * (3 - 2 * turn), v, upper);
  return {
    k: "otobus", x, y, v, a: 0 as const, at, door, upper,
    progress: Math.max(0, Math.min(1, 1 + t / OPEN)), kalabalik: yogun(at),
  };
}
export function otobus(w: World, alpha = 0) {
  const bus = busOnRoad(w, alpha);
  return bus && { ...bus, yolcular: bus.door ? yolcular(w, bus.at) : [] };
}
export function bilet(w: World, kalkis: number, tl: number): BusTicket {
  const kalabalik = yogun(kalkis);
  return { kalkis, kalabalik, bilet: tl, yer: kalabalik ? "ayakta" : "koltuk", kisi: yolcular(w, kalkis)[1]?.title ?? "Yanındaki yolcu" };
}

/** The fare was reserved when the ride was chosen. Tapping a second time never charges twice. */
export function yolcuSec(w: World, verb: "bas" | "otur" | "ver" | "ayakta" | "in" | "uzat" | "musait"): void {
  const y = w.yolda, q = y?.bus, m = minuteOf(w);
  if (!q || q.mb || q.uc || !y || w.player.held !== "yolda" || m < q.kalkis || m >= y.at) return;
  if (q.dolmus) {
    const d = q.dolmus;
    if (verb === "uzat") d.el ??= m;
    if (verb === "musait" && d.el !== undefined && m >= d.el + 3 && m >= y.at - 4 && !d.dur) {
      d.dur = m;
      y.at = m + 1;
      w.player.sleepUntil = y.at;
    }
    return;
  }
  if (verb === "bas") q.basti = true;
  if (verb === "in" && m >= y.at - 3) q.inecek = true;
  if (!q.basti) return;
  if (verb === "ver" && q.yer === "koltuk") q.yer = "verdi";
  if (verb === "ayakta" && q.yer === "koltuk") q.yer = "ayakta";
  if (verb === "otur" && !q.kalabalik && q.yer === "ayakta") q.yer = "koltuk";
}

export function busPace(w: World): number {
  const y = w.yolda!, q = y.bus!, m = minuteOf(w);
  if (q.mb) return mbHiz(w);
  if (q.uc) return ucHiz(w);
  if (q.dolmus) return m < q.kalkis ? 1.3 : m < q.kalkis + 5 || m >= y.at - 4 ? 1.2 : Math.max(2, (y.at - q.kalkis - 8) / 3);
  if (m < q.kalkis) return m < q.kalkis - 4 ? 6 : 1.6;
  if (q.inecek) return 12;
  return m < q.kalkis + 4 || m >= y.at - 3 ? 1.5 : Math.max(2, (y.at - q.kalkis - 7) / 4);
}
