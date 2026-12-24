import { fightMinute } from "./fight.ts";
import { storyMinute } from "./story.ts";
import { openingMinute } from "./opening.ts";
import { isWinter } from "../core/season.ts";
import type { World } from "../core/types.ts";
import { TPM, minuteOf, todOf, dayOf, hm } from "../core/time.ts";
import { rnd, rint } from "../core/rng.ts";
import { chatMinute, isRaining, npcMinute, npcTick, say, walkers } from "./npc.ts";
import { ferryMinute } from "./ferry.ts";
import { playerMinute, playerTick } from "./player.ts";
import { catMinute, catTick } from "./cats.ts";
import { marketMinute } from "./market.ts";
import { financeMinute } from "./finance.ts";
import { viceMinute } from "./vice.ts";
import { gambleMinute } from "./gamble.ts";
import { lifeMinute } from "./life.ts";
import { crimeMinute } from "./crime.ts";
import { winterMinute } from "./winter.ts";
import { goalsMinute } from "./goals.ts";
import { selviliMinute } from "./selvili.ts";
import { phoneMinute } from "./phone.ts";
import { wheelsMinute } from "./wheels.ts";
import { furnish, houseMinute } from "./house.ts";
import { crewMinute } from "./crew.ts";
import { aimsMinute } from "./aims.ts";
import { talesMinute } from "./tales.ts";
import { gossipMinute } from "./gossip.ts";
import { eldenMinute } from "./trade.ts";
import { routineTick } from "./routine.ts";
import { careerMinute } from "./career.ts";
import { schoolMinute } from "./school.ts";
import { serviceMinute } from "./service.ts";
import { fitShop, shopMinute, streetMinute } from "./shop.ts";
import { estateMinute } from "./estate.ts";
import { doorMinute, ordersMinute } from "./orders.ts";
import { familyMinute } from "./family.ts";
import { folkTick, householdMinute } from "./household.ts";
import { weddingMinute } from "./wedding.ts";
import { childMinute, kidTick } from "./child.ts";

export function rollWeather(w: World, m: number): void {
  const r = rnd(w),
    day = dayOf(m) * 1440;
  if (r < 0.58) w.weather = { kind: "clear", from: 0, to: 0 };
  else if (r < 0.82) w.weather = { kind: "cloudy", from: 0, to: 0 };
  else {
    const from = day + hm(rint(w, 8, 17), rint(w, 0, 59));
    w.weather = { kind: "rain", from, to: from + rint(w, 80, 220) };
  }
}

/** Advance the world by one tick (50 ms at 1× speed, three seconds of game time). */
export function step(w: World): void {
  if (w.over) return; // a life that has ended does not go on
  if (w.player.routine.on) routineTick(w);
  w.tick++;
  furnish(w);
  fitShop(w);
  playerTick(w);
  const afoot = walkers(w);
  if (afoot.length) {
    const rain = w.weather.kind === "rain" && isRaining(w, minuteOf(w)),
      winter = isWinter(minuteOf(w));
    for (const n of afoot) npcTick(w, n, rain, winter);
  }
  for (const c of w.cats) catTick(c);
  if (w.player.house.folk?.length) folkTick(w);
  if (w.player.house.sokak || w.player.house.yan) kidTick(w);
  if (w.tick % TPM === 0) minute(w);
}
/** What happens once a minute. It stands on its own because a tick is small and always the same, and this is neither: kept
 * together, the browser's compiler threw away its work on both every time something new happened in the street. */
function minute(w: World): void {
  const m = minuteOf(w),
    tod = todOf(m);
  if (tod === 0) {
    rollWeather(w, m);
    for (const n of w.npcs) n.money = Math.min(2500, n.money + 45 + rint(w, 0, 30)); // a day's wage or pension in 2017 lira, abstracted for now
  }
  if (w.weather.kind === "rain") {
    if (m === w.weather.from) say(w, m, isWinter(m) ? "Kar başladı; meydan boşalıyor." : "Yağmur başladı; meydan boşalıyor.");
    if (m === w.weather.to) say(w, m, isWinter(m) ? "Kar dindi." : "Yağmur dindi.");
  }
  ferryMinute(w, m);
  for (const n of w.npcs) npcMinute(w, n, m);
  chatMinute(w, m);
  w.cats.forEach((c, i) => catMinute(w, c, i, m));
  playerMinute(w, m);
  storyMinute(w);
  openingMinute(w, m);
  fightMinute(w, m);
  marketMinute(w, m);
  financeMinute(w, m);
  viceMinute(w, m);
  gambleMinute(w, m);
  lifeMinute(w, m);
  crimeMinute(w, m);
  winterMinute(w, m);
  selviliMinute(w, m);
  phoneMinute(w, m);
  careerMinute(w, m);
  schoolMinute(w, m);
  serviceMinute(w, m);
  shopMinute(w, m);
  streetMinute(w, m);
  estateMinute(w, m);
  ordersMinute(w, m);
  doorMinute(w, m);
  familyMinute(w, m);
  householdMinute(w, m);
  weddingMinute(w, m);
  childMinute(w, m);
  wheelsMinute(w, m);
  houseMinute(w, m);
  crewMinute(w, m);
  aimsMinute(w, m);
  talesMinute(w, m);
  gossipMinute(w, m);
  eldenMinute(w, m);
  goalsMinute(w, m);
}

export function stepMany(w: World, ticks: number): void {
  for (let i = 0; i < ticks; i++) step(w);
}
