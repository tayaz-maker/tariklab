import { fightMinute } from "./fight.ts";
import { storyMinute } from "./story.ts";
import { openingMinute } from "./opening.ts";
import { isWinter } from "../core/season.ts";
import type { World } from "../core/types.ts";
import { TPM, minuteOf, todOf, dayOf, hm } from "../core/time.ts";
import { rnd, rint } from "../core/rng.ts";
import { chatMinute, isRaining, npcMinute, npcTick, say } from "./npc.ts";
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
  w.tick++;
  const rain = w.weather.kind === "rain" && isRaining(w, minuteOf(w));
  const winter = isWinter(minuteOf(w));
  furnish(w);
  playerTick(w);
  for (const n of w.npcs) if (n.pi < n.path.length && !n.hidden) npcTick(w, n, rain, winter); // most of them are standing still
  for (const c of w.cats) catTick(c);
  if (w.tick % TPM) return;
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
