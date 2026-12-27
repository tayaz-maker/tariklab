import type { World } from "../../core/types.ts";
import { DAY, START_MIN, TPM, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { rnd } from "../../core/rng.ts";
import { bump } from "../stats.ts";
import { ageOf } from "../work/career.ts";
import type { View } from "../money/finance.ts";
import { FIRST, HERE } from "../../world/district.ts";
import { NOWHERE } from "../../world/plan.ts";
import { TRAMLA, semtAdi, semte } from "../../world/areas/index.ts";
import { burasi } from "../yer.ts";

// The tram on Çarşı Sokağı and Değirmen Caddesi. It is the quick way from one end of the district to the
// other: pay the fare (or show a pass, or sneak on) at a stop, wait for the car, step off at another.
// Neighbours ride it too (npc.ts). The car runs to a timetable, so the views draw it where the rules have it.

/** Where the car stops in Daramcık (its x along the line), and what each stop is called. */
export const TRAM_STOPS: { x: number; name: string }[] = [
  { x: 10.5, name: "Martı" },
  { x: 24.5, name: "İskele Meydanı" },
  { x: 39.5, name: "Kanal" },
  { x: 60.5, name: "Değirmenaltı" },
  { x: 72.5, name: "Cami" },
  { x: 94.5, name: "Pazaryeri" },
  { x: 110.5, name: "Selvili" },
];
export const TRAM_FARE = 2.3;
/** Where a passenger waits and steps off: on the north pavement, beside the stop sign. */
export const tramWait = (i: number): [number, number] => [duraklar()[i].x, 9.5];
export const tramRuns = (m: number): boolean => todOf(m) >= hm(6) && hatVar();
/** Whether there are rails in the street one is in. Where there are none nobody waits for a tram, hears one or is run into by one. */
const hatVar = (): boolean => HERE.id === FIRST || !!HERE.hat;
/** The stop someone standing at x is at. */
export const tramStopAt = (x: number): number => {
  let best = 0;
  for (let i = 1; i < duraklar().length; i++) if (Math.abs(duraklar()[i].x - x) < Math.abs(duraklar()[best].x - x)) best = i;
  return best;
};

// ---- the timetable ----------------------------------------------------------------------------
// One car works the line from 06:00 to midnight: two minutes at either terminus, one at each stop between,
// and a run between stops of about a minute for every three and a half tiles (some three times a walker's
// pace). Where it is follows from the clock alone, so the rules (who boards, who gets off where) and both
// views agree on it without keeping any state.

const END_DWELL = 2,
  DWELL = 1;
/** A call: the car stands at `stop`, facing `dir`, from `at` to `off` minutes into its lap. */
type Call = { stop: number; dir: 1 | -1; at: number; off: number };
type Line = { stops: { x: number; name: string }[]; calls: Call[]; lap: number };
function line(stops: Line["stops"]): Line {
  const leg = stops.slice(1).map((s, i) => Math.max(2, Math.round(Math.abs(s.x - stops[i].x) / 3.5))),
    calls: Call[] = [];
  let t = 0;
  for (const dir of [1, -1] as const) {
    const order = dir === 1 ? [...stops.keys()] : [...stops.keys()].reverse();
    order.forEach((stop, k) => {
      if (k === order.length - 1) return; // the far terminus is the first call of the run back
      const d = k === 0 ? END_DWELL : DWELL;
      calls.push({ stop, dir, at: t, off: t + d });
      t += d + leg[dir === 1 ? stop : stop - 1];
    });
  }
  return { stops, calls, lap: calls[calls.length - 1].off + leg[0] };
}
const ILK = line(TRAM_STOPS);
const others: Record<string, Line> = {};
/** The line of the quarter one is in; where there is none, Daramcık's, which nobody can board from there. */
const hat = (): Line => (HERE.hat ? (others[HERE.id] ??= line(HERE.hat.duraklar.map(([x, name]) => ({ x, name })))) : ILK);
/** Its stops, from west to east. */
export const duraklar = (): Line["stops"] => hat().stops;
/** Minutes for the car to go out to the far end and come back, in Daramcık; and on the line one is at. */
export const TRAM_LAP = ILK.lap;
export const turu = (): number => hat().lap;
const SERVICE_START = hm(6);

export type Car = { x: number; dir: 1 | -1; stop: number };
/** Where the car is at a (fractional) game minute: its x along the line, the way it faces, and the stop it
 * stands at (-1 between stops, and all night, when it is parked at Martı). */
export function tramCar(mf: number): Car {
  if (!hatVar()) return { x: NOWHERE, dir: 1, stop: -1 };
  const day = Math.floor(mf / DAY),
    since = mf - day * DAY - SERVICE_START;
  if (since < 0) return { x: duraklar()[0].x, dir: 1, stop: -1 };
  const u = ((since % turu()) + turu()) % turu();
  for (let i = 0; i < hat().calls.length; i++) {
    const c = hat().calls[i],
      next = hat().calls[i + 1] ?? { stop: 0, dir: 1 as const, at: turu(), off: turu() };
    if (u < c.off) return { x: duraklar()[c.stop].x, dir: c.dir, stop: c.stop };
    if (u < next.at) {
      const k = (u - c.off) / (next.at - c.off),
        e = k * k * (3 - 2 * k),
        a = duraklar()[c.stop].x,
        b = duraklar()[next.stop].x;
      return { x: a + (b - a) * e, dir: c.dir, stop: -1 };
    }
  }
  return { x: duraklar()[0].x, dir: 1, stop: 0 };
}

/** Whether the car standing at stop `a` at this minute is going towards stop `b`. */
const boards = (m: number, a: number, b: number): boolean => {
  const c = tramCar(m);
  return c.stop === a && Math.sign(duraklar()[b].x - duraklar()[a].x) === c.dir && tramRuns(m);
};
/** The minute the car next calls at `a` on its way to `b`, and the minute it reaches `b`; null if the last car has gone. */
export function nextRide(m: number, a: number, b: number): { m0: number; m1: number } | null {
  if (a === b) return null;
  const endOfService = (Math.floor(m / DAY) + 1) * DAY;
  let m0 = -1;
  for (let t = m; t < endOfService && t <= m + turu() + 2; t++)
    if (boards(t, a, b)) {
      m0 = t;
      break;
    }
  if (m0 < 0) return null;
  // step aboard in the last minute the car stands there, so that a ride between two stops always takes as long
  while (boards(m0 + 1, a, b)) m0++;
  for (let t = m0 + 1; t <= m0 + turu(); t++) if (tramCar(t).stop === b) return { m0, m1: t };
  return null;
}

/** A pass for the line, good for thirty days from the day it is bought. */
export const TRAM_PASS = 69;
/** What a ticket inspector writes when he finds someone riding without one. */
export const TRAM_FINE = 60;
const INSPECT = 0.18;
export const hasPass = (w: World, m: number): boolean => (w.player.tramPass ?? 0) > m;

export function tramView(w: World): View {
  const p = w.player,
    m = minuteOf(w),
    here = tramStopAt(p.x),
    pass = hasPass(w, m),
    free = ageOf(w) >= 65,
    car = tramCar(m),
    wait = duraklar().map((_, i) => (i === here || !tramRuns(m) ? null : nextRide(m, here, i))),
    late = !wait.some(Boolean),
    off = !free && !pass && p.money < TRAM_FARE ? "paran yetmiyor" : undefined;
  const soonest = Math.min(...wait.map((r) => (r ? r.m0 - m : 1e9)));
  return {
    title: `Tramvay · ${duraklar()[here].name} durağı`,
    sub: `${HERE.hat?.soz ?? "Çarşı Sokağı'ndan Selvili'ye gidip gelir"}; tek vagon, ${turu()} dakikada bir tur. İlk sefer 06:00, son sefer gece yarısı. 65 yaş ve üstü ücretsiz.`,
    lines: [
      ["Cebindeki", tl(p.money)],
      ["Bilet", free ? "ücretsiz" : tl(TRAM_FARE)],
      ["Abonman", pass ? `geçerli · ${dateText(p.tramPass!, false)}` : "yok"],
      ["Vagon", late ? "sefer bitti" : car.stop === here ? "durakta, kalkmak üzere" : soonest < 1e9 ? `${soonest} dakikaya burada` : "yolda"],
    ],
    groups: [
      ...(TRAMLA[burasi(w)] ? [{ title: semtAdi(TRAMLA[burasi(w)]), note: "Vagondan inme, hat oraya kadar gidiyor.", actions: [{ id: `go:kapi:${TRAMLA[burasi(w)]}`, label: `${semte(TRAMLA[burasi(w)])} git · 10 dk` }] }] : []),
      { title: pass ? "Mahallede nereye? · abonmanla" : "Mahallede nereye?", actions: duraklar().map((s, i) => ({ id: `git${i}`, label: `${s.name}${wait[i] ? ` · ${wait[i]!.m1 - m} dk` : ""}`, off: wait[i] ? off : "sefer yok" })).filter((_, i) => i !== here) },
      ...(pass || free
        ? []
        : [
            { title: "Abonman", note: `Otuz gün boyunca bu hatta istediğin kadar binersin. Günde iki kez binen ayın yarısında parasını çıkarır.`, actions: [{ id: "abonman", label: `30 günlük abonman · ${tl(TRAM_PASS)}`, off: p.money < TRAM_PASS ? "paran yetmiyor" : undefined }] },
            { title: "Kaçak", note: `Bilet basmadan arka kapıdan binersin. Kontrolör çıkarsa ${tl(TRAM_FARE)} değil ${tl(TRAM_FINE)} ödersin, ilk durakta da indirilirsin.`, actions: duraklar().map((s, i) => ({ id: `kacak${i}`, label: `${s.name} · biletsiz`, off: wait[i] ? undefined : "sefer yok" })).filter((_, i) => i !== here) },
          ]),
    ],
    closed: tramRuns(m) ? undefined : "Gece yarısından sabah altıya kadar tramvay çalışmaz.",
  };
}

export function tramAct(w: World, action: string): string {
  const p = w.player,
    m = minuteOf(w),
    here = tramStopAt(p.x),
    free = ageOf(w) >= 65;
  if (action === "abonman") {
    if (free) return "65 yaş ve üstü ücretsiz. Abonmana ihtiyacın yok.";
    if (hasPass(w, m)) return "Abonmanın zaten geçerli.";
    if (p.money < TRAM_PASS) return `Abonman ${tl(TRAM_PASS)}; paran yetmiyor.`;
    p.money = r2(p.money - TRAM_PASS);
    p.tramPass = (dayOf(m) + 30) * DAY;
    return `Abonman kartın dolduruldu; ${dateText(p.tramPass, false)} gününe kadar geçerli.`;
  }
  const back = action.startsWith("kacak"),
    to = Number(action.replace(back ? "kacak" : "git", ""));
  if (!(back || action.startsWith("git")) || !Number.isInteger(to) || !duraklar()[to]) return "Öyle bir durak yok.";
  if (to === here) return "Zaten bu duraktasın.";
  if (!tramRuns(m)) return "Bu saatte tramvay çalışmıyor.";
  const ride = nextRide(m, here, to);
  if (!ride) return "Son sefer kaçtı; tramvay bu gece artık o yöne gitmez.";
  const pass = hasPass(w, m),
    sneak = back && !pass && !free;
  if (!sneak && !pass && !free) {
    if (p.money < TRAM_FARE) return "Bilet parası çıkışmıyor.";
    p.money = r2(p.money - TRAM_FARE);
  }
  // wait at the stop for the car, then ride it: the clock does the rest
  p.mx = p.my = 0;
  p.held = "tramvay";
  p.ride = { a: here, b: to, m0: ride.m0, m1: ride.m1, ...(sneak ? { sneak: true } : {}) };
  p.sleepUntil = ride.m1;
  p.done.tram = 1;
  p.done.bindi = (p.done.bindi ?? 0) + 1;
  const how = free ? "65 yaş ve üstü ücretsiz." : sneak ? "Arka kapıya yanaştın, bilet basmayacaksın." : pass ? "Abonmanını okuttun." : "Bileti bastın.";
  return ride.m0 > m ? `${how} Vagon ${ride.m0 - m} dakikaya burada. Sonraki durak: ${duraklar()[to].name}.` : `${how} Bindin. Sonraki durak: ${duraklar()[to].name}.`;
}

/** A minute on board: now and then an inspector works the car, and someone without a ticket pays for it. */
export function tramMinute(w: World, m: number): void {
  const p = w.player,
    r = p.ride;
  if (!r || p.held !== "tramvay" || !r.sneak || m !== r.m0 + 1) return;
  if (rnd(w) >= INSPECT) return;
  const fine = TRAM_FINE,
    cash = Math.min(Math.max(0, p.money), fine),
    bank = Math.min(Math.max(0, p.fin.bank), fine - cash);
  p.money = r2(p.money - cash);
  p.fin.bank = r2(p.fin.bank - bank);
  bump(p, "itibar", -1.5);
  bump(p, "moral", -2);
  p.done.tramFine = (p.done.tramFine ?? 0) + 1;
  p.done.tramFineAt = m;
  // put off at the next stop the car calls at
  const car = tramCar(m),
    next = duraklar().map((s, i) => [s.x, i] as const).filter(([x]) => (x - car.x) * car.dir > 0.01).sort((a, b) => (a[0] - car.x) * car.dir - (b[0] - car.x) * car.dir)[0];
  const stop = next ? next[1] : r.b;
  r.b = stop;
  r.sneak = false;
  for (let t = m + 1; t <= m + turu(); t++)
    if (tramCar(t).stop === stop) {
      r.m1 = t;
      break;
    }
  p.sleepUntil = r.m1;
  const paid = r2(cash + bank);
  w.toast = { text: paid < fine ? `Kontrolör! Biletin yok. Cebindekini (${tl(paid)}) aldı, kalanı için tutanak tuttu; ${duraklar()[stop].name} durağında indiriliyorsun.` : `Kontrolör! Biletin yok: ${tl(fine)} ceza. ${duraklar()[stop].name} durağında indiriliyorsun.`, tick: w.tick };
  if (paid < fine) bump(p, "itibar", -1.5);
}

/** How long the ride between two stops takes by the timetable, in game minutes, stops on the way included. */
export const tramMinutes = (a: number, b: number): number => {
  const r = nextRide(SERVICE_START, a, b);
  return r ? r.m1 - r.m0 : 0;
};

/** Where the car carrying the player is at this moment (x along the line), or null when nobody is aboard
 * (nobody riding, or the player still waiting at the stop for the car). */
export function rideX(w: World, alpha = 0): number | null {
  const r = w.player.ride;
  if (!r || w.player.held !== "tramvay") return null;
  const mf = START_MIN + (w.tick + alpha) / TPM;
  if (mf < r.m0) return null;
  return tramCar(Math.min(mf, r.m1)).x;
}

/**
 * Where the car is when nobody needs it to be anywhere in particular: a plain shuttle from one end of the line
 * to the other and back, pausing at each end. For views that keep no state of their own (the 2D view).
 */
export function shuttleX(ms: number): number {
  const a = duraklar()[0].x,
    b = duraklar()[duraklar().length - 1].x,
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
  p.done[w.place ? `durak:${w.place}:${to}` : `durak${to}`] = 1;
  return `${duraklar()[to].name} durağında indin.`;
}
