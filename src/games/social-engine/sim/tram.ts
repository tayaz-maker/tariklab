import type { World } from "../core/types.ts";
import { hm, minuteOf, todOf } from "../core/time.ts";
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
  const [x, y] = tramWait(to);
  p.x = x;
  p.y = y;
  p.fx = 0;
  p.fy = 1;
  p.mx = p.my = 0;
  p.done.tram = 1;
  return `Bileti bastın, ${TRAM_STOPS[to].name} durağında indin.`;
}
