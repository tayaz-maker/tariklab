import { fightMinute } from "./crime/fight.ts";
import { storyMinute, talesMinute } from "./people/story.ts";
import { subeMinute } from "./work/sube.ts";
import { pricesMinute } from "./money/prices.ts";
import { duesMinute } from "./money/dues.ts";
import { billsMinute } from "./money/bills.ts";
import { cardMinute } from "./money/card.ts";
import { nestMinute } from "./money/nest.ts";
import { daysMinute } from "./time/days.ts";
import { chaseMinute, chaseTick } from "./crime/chase.ts";
import { garageMinute } from "./street/garage.ts";
import { FIRST, isKnown } from "../world/district.ts";
import { layStreet } from "../world/time/fairs.ts";
import { openingMinute, openingUzakta } from "./time/opening.ts";
import { DOLU } from "../core/genelge.ts";
import { isWinter, stillAt } from "../core/season.ts";
import type { World } from "../core/types.ts";
import { TPM, minuteOf, todOf, dayOf, hm } from "../core/time.ts";
import { hash, hashStr, rnd, rint } from "../core/rng.ts";
import { chatMinute, isRaining, npcMinute, npcTick, say, till, walkers } from "./people/npc.ts";
import { ferryMinute } from "./street/ferry.ts";
import { haber } from "./people/ses.ts";
import { uzakHaber } from "./people/yerel.ts";
import { playerMinute, playerTick } from "./player.ts";
import { catMinute, catTick } from "./people/cats.ts";
import { marketMinute } from "./money/market.ts";
import { financeMinute } from "./money/finance.ts";
import { viceMinute } from "./body/vice.ts";
import { gambleMinute } from "./play/gamble.ts";
import { lifeMinute } from "./family/life.ts";
import { crimeMinute } from "./crime/crime.ts";
import { winterMinute } from "./time/winter.ts";
import { goalsMinute } from "./time/goals.ts";
import { selviliMinute } from "./street/selvili.ts";
import { phoneMinute } from "./phone.ts";
import { wheelsMinute } from "./street/wheels.ts";
import { furnish, houseMinute } from "./family/house.ts";
import { crewMinute } from "./crime/crew.ts";
import { aimsMinute } from "./people/aims.ts";
import { gossipMinute } from "./people/gossip.ts";
import { evOnu, tasinMinute } from "./family/tasinma.ts";
import { kayipMinute } from "./play/kayip.ts";
import { mekanMinute } from "./play/mekan.ts";
import { yerkoseMinute } from "./crime/yerkose.ts";
import { raconMinute } from "./crime/racon.ts";
import { eldenMinute } from "./money/trade.ts";
import { routineTick } from "./time/routine.ts";
import { careerMinute } from "./work/career.ts";
import { schoolMinute } from "./work/school.ts";
import { serviceMinute } from "./work/service.ts";
import { fitShop, shopMinute, streetMinute } from "./work/shop.ts";
import { estateMinute } from "./money/estate.ts";
import { ozelMinute } from "./money/ozel.ts";
import { adaMinute } from "./play/ada.ts";
import { doorMinute, ordersMinute } from "./work/orders.ts";
import { familyMinute } from "./family/family.ts";
import { folkTick, householdMinute } from "./family/household.ts";
import { weddingMinute } from "./family/wedding.ts";
import { careMinute } from "./body/clinic.ts";
import { comersMinute } from "./people/comers.ts";
import { heirMinute } from "./family/heir.ts";
import { allHere } from "../core/late.ts";
import { childMinute, kidTick } from "./family/child.ts";
import { caperMinute } from "./crime/caper.ts";
import { witnessMinute } from "./crime/witness.ts";
import { jailMinute } from "./crime/jail.ts";
import { shadeMinute } from "./crime/shade.ts";
import { besideTick, nizamMinute } from "./crime/nizam.ts";
import { habitMinute } from "./body/habit.ts";
import { adMinute } from "./crime/ad.ts";
import { fateMinute } from "./body/fate.ts";
import { saatMinute, saatPaper } from "./body/saat.ts";
import { bulasMinute } from "./body/bulas.ts";
import { taniMinute } from "./crime/tani.ts";
import { gorusMinute } from "./crime/gorus.ts";
import { semtMinute } from "./street/semt.ts";
import { fameMinute } from "./street/fame.ts";
import { damaMinute, damaPaper, damaTick } from "./street/dama.ts";
import { passengerTick } from "./street/yolcu.ts";
import { quarterMinute } from "./street/quarter.ts";
import { halMinute } from "./body/hal.ts";
import { aksMinute } from "./play/aksam.ts";
import { disMinute, disTick, disUzakta, sorDis } from "./play/dis.ts";
import { weseleMinute } from "./family/wesele.ts";
import { dogMinute, dogTick } from "./people/kopek.ts";
import { secretStep } from "./people/secret.ts";
import { burasi, disarida, evSemti, evdenUzak, semtiOf, ulkesi, yerles } from "./yer.ts";
import { gunMinute } from "./semtgunu.ts";
import { gec, semtHaberi, yoldaMinute } from "./gecis.ts";
import { iadeDakika } from "./street/metrobus.ts";
import { ucusMinute } from "./street/ucus.ts";
import { kapilarOf, kayitOf } from "../world/areas/index.ts";
import { iklim } from "../world/ulke.ts";

export function rollWeather(w: World, m: number): void {
  const r = rnd(w),
    day = dayOf(m) * 1440;
  const [acik, bulut] = iklim(kayitOf(burasi(w))?.ilce ?? "");
  if (r < acik) w.weather = { kind: "clear", from: 0, to: 0 };
  else if (r < bulut) w.weather = { kind: "cloudy", from: 0, to: 0 };
  else {
    const from = day + hm(rint(w, 8, 17), rint(w, 0, 59));
    w.weather = { kind: "rain", from, to: from + rint(w, 80, 220) };
  }
  // one evening of that summer is known (sim/time/donem.ts)
  if (dayOf(m) === DOLU.gun) w.weather = { kind: "rain", from: day + 1050, to: day + 1140 };
}

/** Advance the world by one tick (50 ms at 1× speed, three seconds of game time). */
export function step(w: World): void {
  if (w.over) return; // a life that has ended does not go on
  if (!yerles(w)) return; // the quarter this life is in is still being fetched
  if (w.paper) wakeStreet(w);
  if (w.player.routine.on) routineTick(w);
  w.tick++;
  furnish(w);
  if (allHere()) fitShop(w);
  const m = minuteOf(w);
  layStreet(w, m);
  if (!stillAt(m)) {
    playerTick(w);
    if (w.chase) chaseTick(w);
    if (w.taksi) damaTick(w);
    if (w.olay?.st === "kac") disTick(w);
    if (w.player.nizam?.yan) besideTick(w);
    const afoot = walkers(w);
    if (afoot.length) {
      const rain = isRaining(w, m), winter = isWinter(m);
      for (const n of afoot) npcTick(w, n, rain, winter);
    }
    for (const c of w.cats) catTick(c);
    if (w.dogs && allHere()) dogTick(w);
  }
  if (w.player.house.folk?.length && !evdenUzak(w)) folkTick(w);
  if (w.player.house.sokak || w.player.house.yan) kidTick(w);
  if (w.tick % TPM === 0) minute(w, m);
  if ((w.yolcu || (w.player.on !== null && w.tick % TPM === 0)) && allHere()) passengerTick(w, m);
}
/** What happens once a minute. It stands on its own because a tick is small and always the same, and this is neither: kept
 * together, the browser's compiler threw away its work on both every time something new happened in the street. */
/** What the street has talked about, down to the last forty things: many write into it, and in a year that is told in a minute nobody forgets. */
const forget = (w: World): void => void w.feed.splice(0, w.feed.length - 40);
function minute(w: World, m: number): void {
  const tod = todOf(m);
  if (tod === 0) {
    if (w.feed.length > 40) forget(w);
    rollWeather(w, m);
    for (const n of w.npcs) n.money = Math.min(2500, n.money + 45 + rint(w, 0, 30)); // a day's wage or pension in 2017 lira, abstracted for now
  }
  if (w.weather.kind === "rain") {
    if (m === w.weather.from) say(w, m, isWinter(m) ? "Kar başladı; meydan boşalıyor." : "Yağmur başladı; meydan boşalıyor.");
    if (m === w.weather.to) say(w, m, isWinter(m) ? "Kar dindi." : "Yağmur dindi.");
  }
  const away = disarida(w);
  if (!away) ferryMinute(w, m);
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
  for (let i = 0; i < w.cats.length; i++) catMinute(w, w.cats[i], i, m);
  if (!allHere()) return wheelsMinute(w, m); // the street behind the title is nobody's life yet
  if (w.yolda) yoldaMinute(w, m);
  else if (w.player.done.mbiade) iadeDakika(w, m);
  ucusMinute(w, m);
  if (away) return elsewhere(w, m);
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
  semtHaberi(w, m);
  estateMinute(w, m);
  if (w.player.ozel) ozelMinute(w, m);
  if (w.player.done["semt:adalar"]) adaMinute(w, m);
  ordersMinute(w, m);
  if (!evdenUzak(w)) doorMinute(w, m);
  familyMinute(w, m);
  householdMinute(w, m);
  weddingMinute(w, m);
  duesMinute(w, m);
  if (w.player.shop?.subeler?.length) subeMinute(w, m);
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
  if (!evdenUzak(w)) houseMinute(w, m);
  crewMinute(w, m);
  aimsMinute(w, m);
  talesMinute(w, m);
  gossipMinute(w, m);
  eldenMinute(w, m);
  goalsMinute(w, m);
  if (w.player.tasin || w.player.done["tasin:soz"]) tasinMinute(w, m);
  if (w.player.kose) yerkoseMinute(w, m);
  if (w.player.racon) raconMinute(w, m);
}

/** Let out of a ward or a cell, or off a coach: at the pier of Daramcık for whoever lives there, before one's own door for whoever lives in another
 *  quarter; and never over a border, where one is put down at the way out of the quarter one was in. */
function donus(w: World): void {
  const p = w.player, at = { x: p.x, y: p.y }, ev = evSemti(w), ayni = (id: string): boolean => ulkesi(id) === ulkesi(burasi(w));
  if (ev !== FIRST && ayni(ev) && isKnown(ev)) {
    gec(w, ev);
    Object.assign(p, evOnu(w), { fx: 0, fy: 1 });
  } else if (ayni(FIRST)) {
    gec(w, FIRST);
    Object.assign(p, at);
  } else {
    const k = kapilarOf(burasi(w))[0];
    Object.assign(p, { x: k.x, y: k.y, fx: 0, fy: 1 });
  }
}
/** A minute in another quarter. What is about the player goes on wherever they are: hunger, money, papers, the telephone, a conversation. What is
 *  about Daramcık's own streets waits there. A local station can let somebody out a long way from where they were taken in. Only the
 *  moves after that release still need to be checked for a return to Daramcık. */
function elsewhere(w: World, m: number): void {
  const p = w.player;
  let { x, y } = p;
  pricesMinute(w, m);
  const out = playerMinute(w, m);
  if (w.player.opening?.f.pl) openingMinute(w, m); // the first morning of whoever wakes in Warsaw
  else openingUzakta(w, m);
  if (out === "karakol" || out === "burada") ({ x, y } = p);
  if (w.dogs?.length) dogMinute(w, m);
  fightMinute(w, m);
  marketMinute(w, m);
  financeMinute(w, m);
  viceMinute(w, m);
  gambleMinute(w, m);
  lifeMinute(w, m);
  crimeMinute(w, m);
  winterMinute(w, m);
  phoneMinute(w, m);
  careerMinute(w, m);
  schoolMinute(w, m);
  serviceMinute(w, m);
  estateMinute(w, m);
  if (w.player.ozel) ozelMinute(w, m);
  if (w.player.done["semt:adalar"]) adaMinute(w, m);
  familyMinute(w, m);
  householdMinute(w, m);
  duesMinute(w, m);
  if (w.player.shop?.subeler?.length) subeMinute(w, m);
  billsMinute(w, m);
  cardMinute(w, m);
  nestMinute(w, m);
  daysMinute(w, m);
  garageMinute(w, m);
  jailMinute(w, m);
  shadeMinute(w, m);
  nizamMinute(w, m);
  adMinute(w, m);
  habitMinute(w, m);
  fameMinute(w, m);
  if (w.taksi) damaMinute(w, m);
  else damaPaper(w); // any moped left behind in Daramcık still goes back to Rasim
  quarterMinute(w, m);
  halMinute(w, m);
  aksMinute(w, m);
  disUzakta(w, m);
  witnessMinute(w, m);
  taniMinute(w, m);
  gorusMinute(w, m);
  childMinute(w, m);
  careMinute(w, m);
  fateMinute(w, m);
  saatMinute(w, m);
  bulasMinute(w, m);
  comersMinute(w, m);
  heirMinute(w, m);
  wheelsMinute(w, m);
  crewMinute(w, m);
  aimsMinute(w, m);
  goalsMinute(w, m);
  gunMinute(w, m);
  if (!evdenUzak(w)) {
    // one lives here: the door, the rooms and whoever is in them
    doorMinute(w, m);
    weddingMinute(w, m);
    houseMinute(w, m);
  }
  if (disarida(w) && (out === FIRST || Math.abs(p.x - x) + Math.abs(p.y - y) > 3)) donus(w);
  tasinMinute(w, m); // (which puts one down before a door of this quarter)
  yerkoseMinute(w, m);
  if (w.player.racon) raconMinute(w, m);
  mekanMinute(w, m); // (a table left standing, a name in a book)
  kayipMinute(w, m); // (and so does this one, when the red lamp goes out)
  if (w.player.wesele) weseleMinute(w, m, (id, what, own) => sorDis(w, id, what, own));
  uzakHaber(w, m);
}

/** The same for days that are only told of (sim/time/years.ts): everything with a date of its own, and nothing that walks. */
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
  if (w.player.ozel) ozelMinute(w, m);
  if (w.player.done["semt:adalar"]) adaMinute(w, m);
  familyMinute(w, m);
  householdMinute(w, m);
  duesMinute(w, m);
  if (w.player.shop?.subeler?.length) subeMinute(w, m, true);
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
    if (semtiOf(n) !== burasi(w)) continue; // asleep with the rest of their quarter
    Object.assign(n, { x: 0, y: 0, hidden: n.home, path: [], pi: 0, goal: null, commuted: -1, mealDay: -1, mealMask: 0, hunger: 26 + (n.hunger % 9) });
    n.act = till("sleep", m + 1 + Math.floor(hash(w.seed, hashStr(n.id), dayOf(m)) * 24));
    n.tram = undefined;
    n.rides = undefined;
  }
}
export function stepMany(w: World, ticks: number): void {
  for (let i = 0; i < ticks; i++) step(w);
}
