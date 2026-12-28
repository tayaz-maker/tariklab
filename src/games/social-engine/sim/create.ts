import type { Attr, Bio, Look, Npc, Player, Stats, World } from "../core/types.ts";
import { emptyCareer, emptyCrew, emptyElden, emptyFree, emptyLove, emptyRoutine, emptyService, rivalsAtStart, schoolingOf, turfAtStart } from "./bare.ts";
import { rnd, rint } from "../core/rng.ts";
import { DAY, START_MIN, TPM, hm, nextMonthStart } from "../core/time.ts";
import { CAT_NAPS } from "../world/district.ts";
import { EDEBIYAT, PEOPLE, CATS, ORIGINS } from "../world/people.ts";
import { BOGAZICI } from "../world/work/schools.ts";
import { DEFAULT_STATS } from "./stats.ts";
import { createMarket } from "./money/market.ts";
import { emptyFin } from "./money/finance.ts";
import { emptyBody, emptyLaw } from "./body/vice.ts";
import { RENT } from "../world/people.ts";
import { rollWeather, stepMany } from "./engine.ts";
import { emptyRpg, makeRpg } from "./rpg.ts";
import { emptyPhone } from "./phone.ts";
import { emptyHouse } from "./family/house.ts";
import { emptyCloset } from "./body/wear.ts";
import { streetAtStart } from "./street/wheels.ts";
import { emptyTalk } from "./people/gossip.ts";
import { yerles } from "./yer.ts";
import { giveAims } from "./people/aims.ts";
import { fitNpc } from "./people/npc.ts";
import { serviceAtStart } from "./work/service.ts";
import { hash } from "../core/rng.ts";
import { allHere } from "../core/late.ts";
import { makeFamily } from "./family/family.ts";
import { polonyaliDogdu } from "./time/dogum.ts";
import { kokOf } from "../world/family/pl.ts";

export const SAVE_VERSION = 11;
/** Rent falls due at 20:00 on the 1st of every month; the game starts on 18 April 2017. */
export const rentDueAfter = (day: number): number => nextMonthStart(day) * DAY + hm(20);
/** How the player starts. Anything left out is rolled, so no two new lives need be alike. */
/** `traits`: the two chosen in the creator; `spend`: the free points put into each attribute. */
export type Start = { sex?: "k" | "e"; origin?: string; faith?: string; age?: number; traits?: string[]; spend?: Partial<Record<Attr, number>>; ev?: string; town?: string; /** Born in Poland, with this past (world/family/pl.ts); its quarter has to have arrived. */ kok?: string; /** A department of Boğaziçi, for whoever comes from the lycée. */ bolum?: string };
/** The pasts that chance deals. */
const KADER = ORIGINS.filter((o) => !o.secilir);
export const DEFAULT_LOOK: Look = { skin: 2, hair: 1, style: 0, top: 4, bottom: 0, build: 0, extra: 0 };

/** A new game: the neighbourhood wakes at 05:00 and is simulated up to 07:00, so the
 * player steps out into a street that is already in motion. */
/** A neighbour as they are before their first morning: asleep at home. */
export function makeNpc(w: World, d: (typeof PEOPLE)[number]): Npc {
  return fitNpc({
    id: d.id, name: d.name, title: d.title, age: d.age, look: { ...d.look }, home: d.home,
    job: d.job ? { ...d.job } : null, wake: d.wake, bed: d.bed, hobbies: [...d.hobbies], social: d.social,
    x: 0, y: 0, fx: 0, fy: 1, hidden: d.home, path: [], pi: 0,
    speed: (1.5 + rnd(w) * 0.45) / TPM, ox: (rnd(w) - 0.5) * 0.5, oy: (rnd(w) - 0.5) * 0.5,
    act: { type: "sleep", until: START_MIN + rint(w, 0, 6) }, goal: null,
    hunger: rint(w, 22, 36), money: rint(w, 150, 900), rel: {}, chatCd: 0, commuted: -1, wp: 0, meals: 0, mealDay: 0, mealMask: 0,
  });
}

/** Somebody with nothing yet but a name, a face, a rented room and what is in their pocket. `day`: the first of their days. */
export function blankPlayer(name: string, look: Look, day: number): Player {
  return {
    name, look: { ...look }, x: 10.5, y: 5.5, fx: 0, fy: 1, mx: 0, my: 0, run: false, moving: false,
    hunger: 38, energy: 90, money: 850, seat: null, sleepUntil: 0, met: {}, done: {}, pets: 0,
    errand: null, jobDay: -1, jobs: 0, fish: 0, rent: { due: rentDueAfter(day), owed: 0, since: 0 },
    bio: { age: 27, origin: "tasra", faith: "inancsiz", converted: false }, stats: { ...DEFAULT_STATS }, fin: emptyFin(),
    inv: {}, body: emptyBody(), law: emptyLaw(), bets: [], bj: null, poker: null, held: null,
    home: { kind: "kira", tier: 1, rent: RENT, prop: null }, props: [], love: emptyLove(), biz: null, shop: null, free: emptyFree(), rpg: emptyRpg(), story: {}, dice: {},
    phone: emptyPhone(day * DAY + START_MIN), cars: [], on: null, licence: { st: 0, at: 0 }, house: emptyHouse(), closet: emptyCloset(look), crew: emptyCrew(), elden: emptyElden(), routine: emptyRoutine(), career: emptyCareer(), school: schoolingOf(""), service: emptyService(),
  };
}
export function createWorld(seed: number, name = "Ada", look: Look = DEFAULT_LOOK, warm = true, start: Start = {}): World {
  const w: World = {
    v: SAVE_VERSION,
    seed,
    rng: seed >>> 0,
    tick: 0,
    player: blankPlayer(name, look, 0),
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
    eco: createMarket(),
    over: null,
    fight: null,
    rng2: (seed ^ 0x5ee0d1a) >>> 0,
    street: [],
    turf: turfAtStart(),
    rivals: rivalsAtStart(),
    talk: emptyTalk(),
  };
  yerles(w); // every life begins in Daramcık, wherever another one on this page may be
  w.street = streetAtStart(w);
  // twelve of them come later, by the ferry (sim/people/edebiyat.ts)
  for (const d of PEOPLE) if (!EDEBIYAT.includes(d.id)) w.npcs.push(makeNpc(w, d));
  if (allHere()) giveAims(w); // the street behind the title is nobody's life yet, and nobody in it is after anything
  CATS.forEach(([id, catName, coat], i) => {
    const [x, y] = CAT_NAPS[i];
    w.cats.push({ id, name: catName, coat, hx: x, hy: y, x, y, fx: 1, path: [], pi: 0, act: "nap", until: START_MIN + rint(w, 20, 120) });
  });
  rollWeather(w, START_MIN);
  if (w.weather.kind === "rain") w.weather = { kind: "cloudy", from: 0, to: 0 }; // day one always starts dry
  // who arrived on last night's ferry: chosen where the player chose, rolled where they did not
  const origin = ORIGINS.find((o) => o.id === (start.origin ?? (start.kok && allHere() ? kokOf(start.kok)?.gibi : undefined))) ?? KADER[rint(w, 0, KADER.length - 1)];
  const bio: Bio = { age: Math.max(18, Math.min(70, Math.round(start.age ?? rint(w, 19, 44)))), origin: origin.id, faith: start.faith ?? "inancsiz", converted: false, sex: start.sex ?? (hash(seed, 5, 2017) < 0.5 ? "k" : "e"), ...(start.ev ? { ev: start.ev } : {}), ...(start.town ? { town: start.town } : {}) };
  const stats: Stats = { ...DEFAULT_STATS, ...(origin.stats as Partial<Stats>) };
  // a little luck either way, and the years show: strength and health ebb after forty
  for (const k of Object.keys(stats) as (keyof Stats)[]) stats[k] = Math.max(0, Math.min(100, stats[k] + rint(w, -3, 3)));
  if (bio.age > 40) {
    stats.guc = Math.max(10, stats.guc - (bio.age - 40) * 0.6);
    stats.saglik = Math.max(20, stats.saglik - (bio.age - 40) * 0.5);
    stats.itibar = Math.min(100, stats.itibar + 3);
  }
  // the attributes, and what the traits do to a first impression and to the purse
  const rpg = makeRpg(origin.id, start.traits ?? [], start.spend ?? {});
  if (rpg.traits.includes("kurnaz")) stats.itibar = Math.max(0, stats.itibar - 4);
  if (rpg.traits.includes("mahalleli")) {
    stats.itibar = Math.max(0, stats.itibar - 3);
    stats.nufuz = 0;
  }
  const money = rpg.traits.includes("comert") ? Math.round(origin.money * 0.7) : origin.money;
  Object.assign(w.player, { bio, stats, money, rpg, school: schoolingOf(origin.id) });
  // one is enrolled on the first morning, by those who know how (sim/work/bogazici.ts)
  const bolum = origin.secilir && start.bolum ? BOGAZICI.findIndex((s) => s.id === start.bolum) + 1 : 0;
  if (bolum) w.player.school.f.bolum = bolum;
  if (allHere()) {
    serviceAtStart(w);
    w.player.family = makeFamily(w);
  }
  if (warm) {
    w.player.sleepUntil = hm(7);
    stepMany(w, (hm(7) - START_MIN) * TPM);
    Object.assign(w.player, { sleepUntil: 0, hunger: 38, energy: 90 });
    w.player.done = {};
    w.toast = null;
    Object.assign(w.player, { stats: { ...stats }, money, rpg: structuredClone(rpg) });
    w.feed.push({ m: hm(7), text: "18 Nisan 2017, Salı. Daramcık'ta ilk sabahın; Martı Apartmanı'ndaki evindesin." });
  }
  if (start.kok && allHere()) polonyaliDogdu(w, start.kok);
  return w;
}
