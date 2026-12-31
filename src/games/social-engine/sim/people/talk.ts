// Meeting a neighbour, the opening lines and the choices each conversation offers.
import { OWNLAR } from "../../world/areas/index.ts";
import { isWinter } from "../../core/season.ts";
import type { ConvoOpt, Npc, World } from "../../core/types.ts";
import { rnd, pick, rnd2 } from "../../core/rng.ts";
import { calledBy } from "../../core/name.ts";
import { DAY, dateOf, dayOf, hm, minuteOf, partOfDay, todOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { bump } from "../stats.ts";
import { storyOptions } from "./story.ts";
import { openingTalk } from "../time/opening.ts";
import { lacks, postAt } from "../work/career.ts";
import { soldOut } from "../work/shop.ts";
import { hasFlu, heatingSeason } from "../time/winter.ts";
import { canHelpAtMarket, groceryPrice, GROCERY_MEALS, GROCERY_PRICE, MARKET_HAND } from "../street/selvili.ts";
import { loveOptions } from "../family/life.ts";
import { level } from "../../core/prices.ts";
import { talkOfTheDay } from "../money/prices.ts";
import { SPOTS, isSheltered } from "../../world/district.ts";
import { ITEMS } from "../../world/people.ts";
import * as L from "../../world/lines.ts";
import { isRaining, moving, visible } from "./npc.ts";
import { nextFerry } from "../street/ferry.ts";
import { meetTalk, numberOption } from "../phone.ts";
import { guestOptions } from "../family/house.ts";
import { clothesRemark, firstLook } from "../body/wear.ts";
import { crewOptions } from "../crime/crew.ts";
import { aimOptions } from "./aims.ts";
import { gossipOptions } from "./gossip.ts";
import { eldenOptions } from "../money/trade.ts";
import { heart, memoryLine } from "./memory.ts";
import { allHere } from "../../core/late.ts";
import { soz } from "./ses.ts";
import { GRUDGE } from "../crime/caper.ts";
import { KASA } from "../../world/crime/capers.ts";
import { copOptions, witnessOptions } from "../crime/witness.ts";
import { besideOptions } from "../crime/nizam.ts";
import { habitOption } from "../body/habit.ts";
import { adSelam, araOptions, ilkBakis, yelekLaf } from "../crime/ad.ts";
import { secretOptions } from "./secret.ts";
import { duyguOptions } from "../body/duygu.ts";
import { evOptions } from "../family/ev.ts";
import { hobiOptions } from "../play/hobi.ts";
import { zanOptions } from "../play/zanaat.ts";
import { geziOptions } from "../play/gezi.ts";
import { kayipOption } from "../play/kayip.ts";
import { edebOptions, edebSelam, edebSoz, kart } from "./edebiyat.ts";
import { gorduSoz } from "../body/govde.ts";
import { MAMA_N, dogKnown, mamaPrice } from "./kopek.ts";
import { tkmWhy } from "../play/kart.ts";
import { semtSoz } from "../street/semt.ts";
import { askidaWhy } from "../street/karin.ts";
import { meslekSor } from "../street/meslek.ts";
import { evSahibi } from "../upkeep.ts";
import { atWork, KIND_OF, priceFor, canShovel, tillOf, FISH_PRICE } from "../work/errands.ts";

const cap = (t: string): string => t.charAt(0).toLocaleUpperCase("tr") + t.slice(1);
export const fill = (s: string, w: World, n: Npc): string =>
  s.replaceAll("{p}", calledBy(w.player.name)).replaceAll("{t}", n.title).replaceAll("{n}", n.name).replaceAll("{job}", n.job?.label ?? "").replaceAll("{Job}", (n.job?.label ?? "").replace(/^./, (c) => c.toLocaleUpperCase("tr")));

export function options(w: World, n: Npc, hurry: boolean): ConvoOpt[] {
  if (hurry) return [{ id: "bye", label: "İyi yolculuklar." }];
  // a question that has had its answer is not on the list any more
  const ask = (id: string, label: string): ConvoOpt[] => (w.convo?.npc === n.id && w.convo.asked?.includes(id) ? [] : [{ id, label }]);
  const o: ConvoOpt[] = [
    ...ask("small", "Nasılsın, ne var ne yok?"),
    ...aimOptions(w, n),
    ...ask("news", "Mahallede neler oluyor?"),
    ...gossipOptions(w, n),
    ...ask("about", "Biraz kendinden bahsetsene."),
    ...crewOptions(w, n),
    ...(allHere() ? [...witnessOptions(w, n), ...copOptions(w, n), ...araOptions(w, n), ...besideOptions(w, n), ...habitOption(w, n), ...secretOptions(w, n), ...duyguOptions(w, n), ...evOptions(w, n), ...hobiOptions(w, n), ...zanOptions(w, n), ...geziOptions(w, n), ...edebOptions(w, n), ...kayipOption(w, n), ...(tkmWhy(w, n) || atWork(n) ? [] : [{ id: "tkm", label: "Taş kâğıt makas? İki alan kazanır." }])] : []),
    ...numberOption(w, n),
  ];
  const p = w.player;
  if (p.errand?.to === n.id) o.unshift({ id: "give", label: `${cap(p.errand.what)} teslim et` });
  if (p.rent.owed && n.id === evSahibi(w)) o.unshift({ id: "rent", label: `Kirayı öde · ${tl(Math.min(p.rent.owed, p.home.rent || p.rent.owed))}` });
  const m = minuteOf(w);
  // whoever has a great deal against somebody sells them nothing
  if (atWork(n) && n.job?.sells && heart(n, m) > -9)
    for (const id of n.job.sells) if ((!ITEMS[id].cold || heatingSeason(m)) && !soldOut(w, n, id, KIND_OF[id] ?? "gida")) o.push({ id: `buy:${id}`, label: `${ITEMS[id].label} al · ${tl(priceFor(n, id, w.player, w))}${ITEMS[id].hunger <= -14 ? ` · tokluk +${-ITEMS[id].hunger}` : ""}` });
  const post = atWork(n) || n.hidden ? postAt(w, n.id) : undefined;
  if (post && !p.career.seek && !lacks(w, post)) o.push({ id: "kadro", label: `Kadrolu eleman arıyormuşsun: ${post.rungs[0].title.toLocaleLowerCase("tr")}` });
  if (canShovel(w, n, m)) o.push({ id: "shovel", label: "Dükkânın önündeki karı küreyeyim mi?" });
  if (atWork(n) && canHelpAtMarket(n, m) && p.done.marketDay !== dayOf(m)) o.push({ id: "pazarIs", label: `Tezgâha yardım edeyim mi? · öğlene kadar, ${tl(MARKET_HAND.pay)}` });
  if (atWork(n) && groceryPrice(n)) o.push({ id: "erzak", label: `${groceryPrice(n) === GROCERY_PRICE.pazar ? "Haftalık pazar erzakı" : "Bir haftalık erzak"} (${GROCERY_MEALS} öğün) · ${tl(groceryPrice(n))}` });
  if (allHere() && atWork(n) && groceryPrice(n) && !askidaWhy(w)) o.push({ id: "askida", label: "Askıda ekmek var mı?" });
  if (allHere()) o.push(...meslekSor(n));
  if (allHere() && atWork(n) && groceryPrice(n) && dogKnown(w)) o.push({ id: "mama", label: `Köpek maması (${MAMA_N} öğün) · ${tl(mamaPrice(w))}` });
  if (atWork(n) && tillOf(n) === "balik" && p.fish) o.push({ id: "sell", label: `Balıkları sat (${p.fish}) · ${tl(p.fish * FISH_PRICE)}` });
  if (atWork(n) && L.PARCEL[tillOf(n)] && !p.errand) o.push({ id: "job", label: "Yapılacak bir iş var mı?" });
  if (n.act.type === "tea" && !moving(n)) o.push({ id: "treat", label: `Bir çay ısmarla · ${tl(ITEMS.cay.price)}` });
  o.push(...loveOptions(w, n));
  o.unshift(...guestOptions(w, n));
  o.unshift(...eldenOptions(w, n));
  // a story's scene goes first; the day's roll to win somebody over goes with the small talk
  const told = storyOptions(w, n);
  o.unshift(...told.filter((x) => x.id.startsWith("story:")));
  o.push(...told.filter((x) => !x.id.startsWith("story:")));
  o.push({ id: "bye", label: "Görüşürüz." });
  return o;
}

function mood(w: World, n: Npc, m: number): string {
  if (isRaining(w, m) && !isSheltered(n.x, n.y)) return "rain";
  if (n.hunger >= 55) return "hungry";
  const a = n.act.type;
  if (a === "work" || a === "busk" || a === "sweep" || a === "patrol") {
    const j = n.job!;
    if (j.kind === "waiter") return "work_garson";
    if (j.kind === "route") return "work_route";
    if (j.kind === "busk") return "work_busk";
    const key = `work_${(j.spot ?? "").replace("w.", "").replace(/2$/, "")}`;
    if (L.SMALL[key]) return key;
  }
  if (L.SMALL[a]) return a;
  return partOfDay(todOf(m));
}

/** The season as people talk about it. */
export function seasonKey(m: number): string {
  if (isWinter(m)) return "winter";
  const mo = dateOf(m).mo;
  return mo >= 11 || mo <= 2 ? "cold" : mo <= 5 ? "spring" : mo <= 8 ? "summer" : "autumn";
}

/** Small talk: what they are doing, the weather and the season, and, once you are on nodding terms, themselves. */
export function smallTalk(w: World, n: Npc, m: number): string {
  // twelve of them talk like nobody else, and of the twelve others talk as well (world/people/edebiyat.ts)
  const own = allHere() && w.player.edeb ? edebSoz(w, n) : "";
  if (own) return own;
  const season = (k: string): string => soz(w, rnd(w), L.SEASON_TALK[k], `SEASON.${k}`, n);
  let key = mood(w, n, m);
  // from 2018 on there is always something about money
  if (level() !== 1 && rnd2(w) < 0.14) return talkOfTheDay(m, rnd2(w)) ?? season(seasonKey(m));
  if (key === "rain" && isWinter(m)) return season("snow");
  // and always something about the street they stand in (world/street/semt.ts)
  const here = key !== "rain" && allHere() ? semtSoz(w, n) : "";
  if (here) return here;
  const roll = rnd(w),
    working = key.startsWith("work_");
  if ((n.rel.player ?? 0) >= 8 && roll < 0.3 && (L.OWN[n.id] ?? OWNLAR[n.id])) return pick(w, L.OWN[n.id] ?? OWNLAR[n.id]);
  if (key !== "rain" && key !== "hungry" && roll >= 0.3 && roll < (working ? 0.5 : 0.7)) key = "";
  return key ? soz(w, rnd(w), L.SMALL[key], `SMALL.${key}`, n) : season(seasonKey(m));
}

const isPolice = (n: Npc): boolean => n.job?.route === "devriye" || n.job?.route === "patrol";
const within = (m: number, at: number | undefined, days: number): boolean => at !== undefined && m - at >= 0 && m - at <= days * DAY;

/**
 * What a neighbour has seen or heard of the player's life, if anything worth a word: what is plain to see comes
 * first (frozen, feverish, drunk, just out of a cell, a constable's eye), then what the street is saying.
 */
function remarkKey(w: World, n: Npc, m: number): [string, boolean] | null {
  const p = w.player,
    rel = n.rel.player ?? 0;
  const now: string[] = [];
  if ((p.cold ?? 0) >= 45) now.push("frozen");
  if (hasFlu(p, m)) now.push("flu");
  if (p.body.alkol >= 50) now.push("drunk");
  if (within(m, p.done.freedAt, 3)) now.push("freed");
  if (isPolice(n) && p.law.sabika > 0) now.push("recordCop");
  if (p.law.heat >= 40 && rel >= 20 && !isPolice(n)) now.push("wanted");
  if (now.length) return [now[0], true];
  const talk: string[] = [];
  // the rest is what Daramcık says about somebody of its own
  if (n.area) return p.stats.taninirlik >= 60 ? ["famous", false] : null;
  if (p.law.sabika > 0 && rel < 30) talk.push("record");
  if (p.rent.owed && m - p.rent.since > 2 * DAY && n.id !== evSahibi(w)) talk.push("rentLate");
  if (within(m, p.done.tramFineAt, 3)) talk.push("fine");
  if (within(m, p.done.shovelAt, 1) && p.met[n.id]?.shovel !== dayOf(m)) talk.push("shovel");
  if (p.biz || p.shop) talk.push("biz");
  if (p.love.stage === 4 && n.id !== p.love.who) talk.push("married");
  if (p.stats.itibar >= 60) talk.push("respected");
  else if (p.stats.itibar < 10 && p.stats.taninirlik >= 20) talk.push("disliked");
  if (p.stats.taninirlik >= 60) talk.push("famous");
  // how the stories went is neighbourhood knowledge: people who had no part in them bring them up
  const st = p.story,
    told = (id: string): string => (n.id === id ? "" : (st[id]?.end ?? ""));
  if (told("nuri") === "kurtuldu" || told("nuri") === "cirak") talk.push("nuriSaved");
  if (told("nuri") === "kapandi" || told("nuri") === "terazi") talk.push("nuriLost");
  if (st.kaan?.end === "oldu") talk.push("kaanDead");
  if (told("kaan") === "temiz" || told("kaan") === "nalbur") talk.push("kaanClean");
  if ((told("cemo") === "adami" || told("cemo") === "vefa") && rel >= 15 && !isPolice(n)) talk.push("cemoCrew");
  if (told("cemo") === "yendi") talk.push("cemoBeaten");
  if (told("sedat") === "varis") talk.push("sedatHeir");
  if (told("hasan") === "otuz" || told("hasan") === "dost") talk.push("sober");
  return talk.length ? [pick(w, talk), false] : null;
}
export function remark(w: World, n: Npc, m: number): string | null {
  const k = remarkKey(w, n, m);
  return k && soz(w, rnd(w), L.REMARK[k[0]], `REMARK.${k[0]}`, n);
}
/** What fits a goodbye: how the two stand, the hour, the weather. */
export function veda(w: World, n: Npc, m: number): string[] {
  const rel = n.rel.player ?? 0,
    tod = todOf(m);
  if (rel <= -5) return ["BYE.soguk"];
  return ["BYE", ...(rel >= 50 ? ["BYE.dost"] : []), ...(tod >= hm(22, 30) || tod < hm(5) ? ["BYE.gece"] : tod >= hm(18) ? ["BYE.aksam"] : []), ...(isRaining(w, m) && !isWinter(m) ? ["BYE.yagmur"] : [])];
}

export function talkStart(w: World, id: string, acrossRoom = false): boolean {
  const n = w.npcs.find((x) => x.id === id),
    p = w.player;
  if (!n || !visible(n) || (!acrossRoom && (n.x - p.x) ** 2 + (n.y - p.y) ** 2 > 7.3)) return false;
  const m = minuteOf(w),
    tod = todOf(m),
    day = dayOf(m);
  const met = (p.met[id] ??= { n: 0, day: -1, facts: 0, small: -1, news: -1 });
  const dock = nextFerry(tod);
  const hurry = n.job?.kind === "commute" && n.commuted !== day && (n.act.type === "waitFerry" || n.goal?.type === "waitFerry") && dock >= 0 && dock - tod < 12;
  let text: string;
  if (met.n === 0) {
    text = `${soz(w, rnd(w), L.FIRST_MEET, "FIRST_MEET", n)} ${fill(soz(w, rnd(w), n.job ? L.INTRO : L.INTRO_FREE.filter((t) => n.age >= 55 || !/Emekli|Eski/.test(t)), n.job ? "INTRO" : "INTRO_FREE", n), w, n)}`;
    p.done.met = (p.done.met ?? 0) + 1;
    n.rel.player = (n.rel.player ?? 0) + 4 + (allHere() ? ilkBakis(p) : 0);
    bump(p, "taninirlik", 1.2);
    bump(p, "sosyallik", 0.5);
  } else if (hurry) text = soz(w, rnd(w), L.HURRY, "HURRY", n);
  else if (met.day === day) text = soz(w, rnd(w), L.GREET_AGAIN, "GREET_AGAIN", n);
  else if ((n.rel.player ?? 0) >= 30) text = soz(w, rnd(w), L.GREET_CLOSE, "GREET_CLOSE", n);
  else {
    text = soz(w, rnd(w), L.GREET_KNOWN[partOfDay(tod)], `GREET_KNOWN.${partOfDay(tod)}`, n);
    if (met.day === day - 1 && rnd(w) < 0.5) text += ` ${soz(w, rnd(w), L.GREET_YESTERDAY, "GREET_YESTERDAY", n)}`;
  }
  if (met.n > 0 && !hurry && allHere()) text = adSelam(w, n) ?? text; // by the name the street has for them
  if (met.n > 0 && !hurry) {
    // and a word about how the player is getting on, now and then
    const about = remarkKey(w, n, m),
      said = about ? rnd(w) : 0;
    // what can be seen is said there and then; what the street says, once in some days by the same mouth
    if (about && rnd(w) < 0.5 && (about[1] || day - (met.laf ?? -9) >= 5)) {
      text += ` ${soz(w, said, L.REMARK[about[0]], `REMARK.${about[0]}`, n)}`;
      if (!about[1]) met.laf = day;
    }
    const looks = (allHere() ? yelekLaf(w) || gorduSoz(w, n) || null : null) ?? clothesRemark(w, n);
    if (looks) text += ` ${looks}`;
    const kept = met.day === day || (allHere() && kart(n)) ? null : memoryLine(w, n);
    if (kept) text = `${text} ${kept}`;
  }
  if (allHere() && !hurry) text = edebSelam(w, n, met.n === 0, text);
  if (n.job?.sells && atWork(n) && heart(n, m) <= -9) text = `"Sana satacak bir şeyim yok." ${n.title} tezgâhın üstündekileri kendine doğru çekti.`;
  // a till emptied in daylight is remembered for a season (sim/crime/caper.ts)
  const robbed = allHere() && (p.isler?.done[id] ?? -1e9) + GRUDGE > day;
  if (robbed) text = KASA.yasak;
  if (p.rent.owed && met.n > 0 && id === evSahibi(w)) text = soz(w, rnd(w), L.RENT_ASK, "RENT_ASK", n).replace("{owed}", tl(p.rent.owed));
  firstLook(w);
  met.n++;
  met.day = day;
  const d = Math.sqrt((p.x - n.x) ** 2 + (p.y - n.y) ** 2) || 1;
  if (!(n.act.spot && SPOTS[n.act.spot].sit)) {
    n.fx = (p.x - n.x) / d;
    n.fy = (p.y - n.y) / d;
  }
  p.fx = (n.x - p.x) / d;
  p.fy = (n.y - p.y) / d;
  p.mx = p.my = 0;
  w.convo = { npc: id, text: fill(text, w, n), opts: robbed ? [...witnessOptions(w, n), { id: "bye", label: "Çık." }] : options(w, n, hurry), turns: 0, start: m, hurry };
  if (robbed) return true;
  meetTalk(w, n);
  if (p.house.guest?.who === n.id) w.convo.opts = options(w, n, false);
  openingTalk(w, n);
  return true;
}

export function talkEnd(w: World): void {
  w.convo = null;
}
