import type { Look, Npc, World } from "../core/types.ts";
import { rnd, rint } from "../core/rng.ts";
import { START_MIN, TPM, hm } from "../core/time.ts";
import { CAT_NAPS } from "../world/map.ts";
import { PEOPLE, CATS } from "../world/people.ts";
import { rollWeather, stepMany } from "./engine.ts";

export const SAVE_VERSION = 2;
/** Rent falls due every Sunday at 20:00; day 0 is a Monday. */
export const firstRentDue = (): number => 6 * 1440 + hm(20);
export const DEFAULT_LOOK: Look = { skin: 2, hair: 1, style: 0, top: 4, bottom: 0, build: 0, extra: 0 };

/** A new game: the neighbourhood wakes at 05:00 and is simulated up to 07:00, so the
 * player steps out into a street that is already in motion. */
export function createWorld(seed: number, name = "Deniz", look: Look = DEFAULT_LOOK, warm = true): World {
  const w: World = {
    v: SAVE_VERSION,
    seed,
    rng: seed >>> 0,
    tick: 0,
    player: {
      name, look: { ...look }, x: 10.5, y: 5.5, fx: 0, fy: 1, mx: 0, my: 0, run: false, moving: false,
      hunger: 38, energy: 90, money: 850, seat: null, sleepUntil: 0, met: {}, done: {}, pets: 0,
      errand: null, jobDay: -1, jobs: 0, fish: 0, rent: { due: firstRentDue(), owed: 0, since: 0 },
    },
    npcs: [],
    cats: [],
    spots: {},
    chats: [],
    feed: [],
    weather: { kind: "clear", from: 0, to: 0 },
    convo: null,
    tills: {},
    feedUntil: 0,
    toast: null,
  };
  for (const d of PEOPLE) {
    const n: Npc = {
      id: d.id, name: d.name, title: d.title, age: d.age, look: { ...d.look }, home: d.home,
      job: d.job ? { ...d.job } : null, wake: d.wake, bed: d.bed, hobbies: [...d.hobbies], social: d.social,
      x: 0, y: 0, fx: 0, fy: 1, hidden: d.home, path: [], pi: 0,
      speed: (1.5 + rnd(w) * 0.45) / TPM, ox: (rnd(w) - 0.5) * 0.5, oy: (rnd(w) - 0.5) * 0.5,
      act: { type: "sleep", until: START_MIN + rint(w, 0, 6) }, goal: null,
      hunger: rint(w, 22, 36), money: rint(w, 600, 2400), rel: {}, chatCd: 0, commuted: -1, wp: 0, meals: 0, mealDay: 0, mealMask: 0,
    };
    w.npcs.push(n);
  }
  CATS.forEach(([id, catName, coat], i) => {
    const [x, y] = CAT_NAPS[i];
    w.cats.push({ id, name: catName, coat, hx: x, hy: y, x, y, fx: 1, path: [], pi: 0, act: "nap", until: START_MIN + rint(w, 20, 120) });
  });
  rollWeather(w, START_MIN);
  if (w.weather.kind === "rain") w.weather = { kind: "cloudy", from: 0, to: 0 }; // day one always starts dry
  if (warm) {
    w.player.sleepUntil = hm(7);
    stepMany(w, (hm(7) - START_MIN) * TPM);
    Object.assign(w.player, { sleepUntil: 0, hunger: 38, energy: 90 });
    w.player.done = {};
    w.toast = null;
    w.feed.push({ m: hm(7), text: "Daramcık'ta ilk sabahın. Martı Apartmanı'ndaki evindesin." });
  }
  return w;
}
