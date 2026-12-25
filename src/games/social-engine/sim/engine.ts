import { fightMinute } from "./fight.ts";
import { storyMinute, talesMinute } from "./story.ts";
import { pricesMinute } from "./prices.ts";
import { duesMinute } from "./dues.ts";
import { billsMinute } from "./bills.ts";
import { cardMinute } from "./card.ts";
import { nestMinute } from "./nest.ts";
import { daysMinute } from "./days.ts";
import { chaseMinute, chaseTick } from "./chase.ts";
import { garageMinute } from "./garage.ts";
import { layStreet } from "../world/fairs.ts";
import { openingMinute } from "./opening.ts";
import { DOLU } from "../core/genelge.ts";
import { isWinter, stillAt } from "../core/season.ts";
import type { World } from "../core/types.ts";
import { TPM, minuteOf, todOf, dayOf, hm } from "../core/time.ts";
import { hash, hashStr, rnd, rint } from "../core/rng.ts";
import { chatMinute, isRaining, npcMinute, npcTick, say, till, walkers } from "./npc.ts";
import { ferryMinute } from "./ferry.ts";
import { haber } from "./ses.ts";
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
import { careMinute } from "./clinic.ts";
import { comersMinute } from "./comers.ts";
import { heirMinute } from "./heir.ts";
import { allHere } from "../core/late.ts";
import { childMinute, kidTick } from "./child.ts";
import { caperMinute } from "./caper.ts";
import { witnessMinute } from "./witness.ts";
import { jailMinute } from "./jail.ts";
import { shadeMinute } from "./shade.ts";
import { besideTick, nizamMinute } from "./nizam.ts";
import { habitMinute } from "./habit.ts";
import { adMinute } from "./ad.ts";
import { fateMinute } from "./fate.ts";
import { saatMinute, saatPaper } from "./saat.ts";
import { bulasMinute } from "./bulas.ts";
import { taniMinute } from "./tani.ts";
import { gorusMinute } from "./gorus.ts";
import { semtMinute } from "./semt.ts";
import { fameMinute } from "./fame.ts";
import { damaMinute, damaPaper, damaTick } from "./dama.ts";
import { quarterMinute } from "./quarter.ts";
import { halMinute } from "./hal.ts";
import { aksMinute } from "./aksam.ts";
import { disMinute, disTick } from "./dis.ts";
import { dogMinute, dogTick } from "./kopek.ts";
import { secretStep } from "./secret.ts";

export function rollWeather(w: World, m: number): void {
  const r = rnd(w),
    day = dayOf(m) * 1440;
  if (r < 0.58) w.weather = { kind: "clear", from: 0, to: 0 };
  else if (r < 0.82) w.weather = { kind: "cloudy", from: 0, to: 0 };
  else {
    const from = day + hm(rint(w, 8, 17), rint(w, 0, 59));
    w.weather = { kind: "rain", from, to: from + rint(w, 80, 220) };
  }
  // one evening of that summer is known (sim/donem.ts)
  if (dayOf(m) === DOLU.gun) w.weather = { kind: "rain", from: day + 1050, to: day + 1140 };
}

/** Advance the world by one tick (50 ms at 1× speed, three seconds of game time). */
export function step(w: World): void {
  if (w.over) return; // a life that has ended does not go on
  if (w.paper) wakeStreet(w);
  if (w.player.routine.on) routineTick(w);
  w.tick++;
  furnish(w);
  if (allHere()) fitShop(w);
  layStreet(w);
  const still = stillAt(minuteOf(w));
  if (!still) playerTick(w);
  if (w.chase && !still) chaseTick(w);
  if (w.taksi && !still) damaTick(w);
  if (w.olay?.st === "kac" && !still) disTick(w);
  if (w.player.nizam?.yan && !still) besideTick(w);
  const afoot = still ? [] : walkers(w);
  if (afoot.length) {
    const rain = w.weather.kind === "rain" && isRaining(w, minuteOf(w)),
      winter = isWinter(minuteOf(w));
    for (const n of afoot) npcTick(w, n, rain, winter);
  }
  if (!still) for (const c of w.cats) catTick(c);
  if (w.dogs && !still && allHere()) dogTick(w);
  if (w.player.house.folk?.length) folkTick(w);
  if (w.player.house.sokak || w.player.house.yan) kidTick(w);
  if (w.tick % TPM === 0) minute(w);
}
/** What happens once a minute. It stands on its own because a tick is small and always the same, and this is neither: kept
 * together, the browser's compiler threw away its work on both every time something new happened in the street. */
/** What the street has talked about, down to the last forty things: many write into it, and in a year that is told in a minute nobody forgets. */
const forget = (w: World): void => void w.feed.splice(0, w.feed.length - 40);
function minute(w: World): void {
  const m = minuteOf(w),
    tod = todOf(m);
  if (tod === 0) {
    if (w.feed.length > 40) forget(w);
    rollWeather(w, m);
    for (const n of w.npcs) n.money = Math.min(2500, n.money + 45 + rint(w, 0, 30)); // a day's wage or pension in 2017 lira, abstracted for now
  }
  if (w.weather.kind === "rain") {
    if (m === w.weather.from) say(w, m, isWinter(m) ? "Kar başladı; meydan boşalıyor." : "Yağmur başladı; meydan boşalıyor.");
    if (m === w.weather.to) say(w, m, isWinter(m) ? "Kar dindi." : "Yağmur dindi.");
  }
  ferryMinute(w, m);
  for (const n of w.npcs) if (n.rg === undefined) npcMinute(w, n, m);
  else {
    // whoever has come later draws from a luck of their own: the others go on as they would have
    const keep = w.rng;
    w.rng = n.rg;
    npcMinute(w, n, m);
    n.rg = w.rng;
    w.rng = keep;
  }
  chatMinute(w, m);
  w.cats.forEach((c, i) => catMinute(w, c, i, m));
  if (!allHere()) return wheelsMinute(w, m); // the street behind the title is nobody's life yet
  pricesMinute(w, m);
  const seen = haber(w, m);
  if (seen) say(w, m, seen);
  playerMinute(w, m);
  dogMinute(w, m);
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
  duesMinute(w, m);
  billsMinute(w, m);
  cardMinute(w, m);
  nestMinute(w, m);
  daysMinute(w, m);
  chaseMinute(w, m);
  garageMinute(w, m);
  caperMinute(w, m);
  jailMinute(w, m);
  shadeMinute(w, m);
  nizamMinute(w, m);
  adMinute(w, m);
  habitMinute(w, m);
  fameMinute(w, m);
  damaMinute(w, m);
  quarterMinute(w, m);
  halMinute(w, m);
  aksMinute(w, m);
  disMinute(w, m);
  secretStep(w, m);
  witnessMinute(w, m);
  taniMinute(w, m);
  gorusMinute(w, m);
  childMinute(w, m);
  careMinute(w, m);
  fateMinute(w, m);
  saatMinute(w, m);
  bulasMinute(w, m);
  semtMinute(w, m);
  comersMinute(w, m);
  heirMinute(w, m);
  wheelsMinute(w, m);
  houseMinute(w, m);
  crewMinute(w, m);
  aimsMinute(w, m);
  talesMinute(w, m);
  gossipMinute(w, m);
  eldenMinute(w, m);
  goalsMinute(w, m);
}

/** The same for days that are only told of (sim/years.ts): everything with a date of its own, and nothing that walks. */
export function paperMinute(w: World, m: number): void {
  const tod = todOf(m);
  pricesMinute(w, m);
  if (tod === 0) {
    if (w.feed.length > 40) forget(w);
    rollWeather(w, m);
    w.player.law.heat = Math.max(0, w.player.law.heat - 1);
    w.player.body.alkol = 0;
  }
  marketMinute(w, m);
  financeMinute(w, m);
  lifeMinute(w, m);
  winterMinute(w, m);
  careerMinute(w, m);
  schoolMinute(w, m);
  serviceMinute(w, m);
  estateMinute(w, m);
  familyMinute(w, m);
  householdMinute(w, m);
  duesMinute(w, m);
  billsMinute(w, m);
  cardMinute(w, m);
  nestMinute(w, m);
  daysMinute(w, m);
  chaseMinute(w, m);
  garageMinute(w, m);
  caperMinute(w, m);
  jailMinute(w, m);
  shadeMinute(w, m);
  nizamMinute(w, m);
  adMinute(w, m);
  habitMinute(w, m);
  fameMinute(w, m);
  damaPaper(w);
  quarterMinute(w, m);
  halMinute(w, m);
  aksMinute(w, m);
  disMinute(w, m);
  witnessMinute(w, m);
  taniMinute(w, m);
  gorusMinute(w, m);
  childMinute(w, m);
  careMinute(w, m);
  fateMinute(w, m);
  saatPaper(w, m);
  bulasMinute(w, m);
  comersMinute(w, m);
  heirMinute(w, m);
  wheelsMinute(w, m);
  houseMinute(w, m);
}
/** The morning after a year that was told: everybody at their own door, as on any other. */
function wakeStreet(w: World): void {
  const m = minuteOf(w);
  delete w.paper;
  Object.assign(w, { chats: [], convo: null, spots: {} });
  for (const n of w.npcs) {
    Object.assign(n, { x: 0, y: 0, hidden: n.home, path: [], pi: 0, goal: null, commuted: -1, mealDay: -1, mealMask: 0, hunger: 26 + (n.hunger % 9) });
    n.act = till("sleep", m + 1 + Math.floor(hash(w.seed, hashStr(n.id), dayOf(m)) * 24));
    n.tram = undefined;
    n.rides = undefined;
  }
}
export function stepMany(w: World, ticks: number): void {
  for (let i = 0; i < ticks; i++) step(w);
}
