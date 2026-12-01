import type { World } from "../core/types.ts";
import { START_MIN, TPM, hm, minuteOf, todOf } from "../core/time.ts";
import { r2, tl } from "../core/money.ts";
import type { View } from "./finance.ts";

// The tram on Çarşı Sokağı and Değirmen Caddesi. It is the quick way from one end of the district to the
// other: pay the fare at a stop, step off at another. The car you see in the street is drawn by the view;
// this is the ticket and the journey.

/** Where the car stops (its x along the line), and what each stop is called. */
export const TRAM_STOPS: { x: number; name: string }[] = [
  { x: 10.5, name: "Martı" },
  { x: 24.5, name: "İskele Meydanı" },
  { x: 39.5, name: "Kanal" },
  { x: 60.5, name: "Değirmenaltı" },
  { x: 72.5, name: "Cami" },
];
export const TRAM_FARE = 2.3;
/** Where a passenger waits and steps off: on the north pavement, beside the stop sign. */
export const tramWait = (i: number): [number, number] => [TRAM_STOPS[i].x, 9.5];
export const tramRuns = (m: number): boolean => todOf(m) >= hm(6);
/** The stop someone standing at x is at. */
export const tramStopAt = (x: number): number => {
  let best = 0;
  for (let i = 1; i < TRAM_STOPS.length; i++) if (Math.abs(TRAM_STOPS[i].x - x) < Math.abs(TRAM_STOPS[best].x - x)) best = i;
  return best;
};

export function tramView(w: World): View {
  const p = w.player,
    m = minuteOf(w),
    here = tramStopAt(p.x),
    off = !tramRuns(m) ? "sefer yok" : p.money < TRAM_FARE ? "paran yetmiyor" : undefined;
  return {
    title: `Tramvay · ${TRAM_STOPS[here].name} durağı`,
    sub: "Çarşı Sokağı boyunca gidip gelir. İlk sefer 06:00, son sefer gece yarısı.",
    lines: [["Cebindeki", tl(p.money)], ["Bilet", tl(TRAM_FARE)]],
    groups: [{ title: "Nereye?", actions: TRAM_STOPS.map((s, i) => ({ id: `git${i}`, label: s.name, off })).filter((_, i) => i !== here) }],
    closed: tramRuns(m) ? undefined : "Gece yarısından sabah altıya kadar tramvay çalışmaz.",
  };
}

export function tramAct(w: World, action: string): string {
  const p = w.player,
    m = minuteOf(w),
    to = Number(action.replace("git", "")),
    here = tramStopAt(p.x);
  if (!action.startsWith("git") || !Number.isInteger(to) || !TRAM_STOPS[to]) return "Öyle bir durak yok.";
  if (to === here) return "Zaten bu duraktasın.";
  if (!tramRuns(m)) return "Bu saatte tramvay çalışmıyor.";
  if (p.money < TRAM_FARE) return "Bilet parası çıkışmıyor.";
  p.money = r2(p.money - TRAM_FARE);
  // the journey takes the time it takes: a couple of minutes to board and alight, and the run between
  p.mx = p.my = 0;
  p.held = "tramvay";
  p.ride = { a: here, b: to, m0: m, m1: m + tramMinutes(here, to) };
  p.sleepUntil = p.ride.m1;
  p.done.tram = 1;
  return `Bileti bastın, bindin. Sonraki durak: ${TRAM_STOPS[to].name}.`;
}

/** How long the run between two stops takes, in game minutes. */
export const tramMinutes = (a: number, b: number): number => 2 + Math.round(Math.abs(TRAM_STOPS[a].x - TRAM_STOPS[b].x) / 5);

/** Where the car carrying the player is at this moment (x along the line), or null when nobody is riding. */
export function rideX(w: World): number | null {
  const r = w.player.ride;
  if (!r || w.player.held !== "tramvay") return null;
  const k = Math.max(0, Math.min(1, (START_MIN + w.tick / TPM - r.m0) / Math.max(1, r.m1 - r.m0))),
    e = k * k * (3 - 2 * k);
  return TRAM_STOPS[r.a].x + (TRAM_STOPS[r.b].x - TRAM_STOPS[r.a].x) * e;
}

/**
 * Where the car is when nobody needs it to be anywhere in particular: a plain shuttle from one end of the line
 * to the other and back, pausing at each end. For views that keep no state of their own (the 2D view).
 */
export function shuttleX(ms: number): number {
  const a = TRAM_STOPS[0].x,
    b = TRAM_STOPS[TRAM_STOPS.length - 1].x,
    run = 42000,
    rest = 7000,
    lap = (run + rest) * 2,
    u = ((ms % lap) + lap) % lap,
    k = u < run ? u / run : u < run + rest ? 1 : u < run * 2 + rest ? 1 - (u - run - rest) / run : 0,
    e = k * k * (3 - 2 * k);
  return a + (b - a) * e;
}

/** The player steps off at the end of the ride. Called by the minute tick when the held time is up. */
export function tramArrive(w: World): string {
  const p = w.player,
    to = p.ride ? p.ride.b : tramStopAt(p.x);
  [p.x, p.y] = tramWait(to);
  p.fx = 0;
  p.fy = 1;
  p.ride = null;
  return `${TRAM_STOPS[to].name} durağında indin.`;
}
