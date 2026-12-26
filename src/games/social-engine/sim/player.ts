import { accusative, atTime, dative, genitive } from "../core/suffix.ts";
export { accusative, atTime, dative, genitive };
import { tramArrive, tramMinute } from "./tram.ts";
import { isWinter } from "../core/season.ts";
import type { Cat, ConvoOpt, Npc, Player, World } from "../core/types.ts";
import { rnd, rint, rint2, pick, rnd2 } from "../core/rng.ts";
import { calledBy } from "../core/name.ts";
import { inWindow, DAY, TPM, dateOf, dayOf, hm, minuteOf, nextMonthStart, partOfDay, todOf } from "../core/time.ts";
import { q25, r2, tl } from "../core/money.ts";
import { bump, inch, unwind, WEARY_DAYS } from "./stats.ts";
import { storyChoose, storyOptions } from "./story.ts";
import { openingAfter, openingChoose, openingTalk } from "./opening.ts";
import { charm, grit as willGrit, payRate, tireRate, train, trainTalk, wageRate } from "./rpg.ts";
import { earn } from "./finance.ts";
import { apply, lacks, postAt, workDo, workOver, workStop } from "./career.ts";
import { classOver } from "./school.ts";
import { shopShut, shopTarget, soldOut, street, tend } from "./shop.ts";
import { serviceOver } from "./service.ts";
import { hold, wired } from "./vice.ts";
import { DEEDS } from "../world/lease.ts";
import { satDown } from "./orders.ts";
import { coldNight, hasFlu, heated, heatingSeason, winterAwake } from "./winter.ts";
import { buyGroceries, canHelpAtMarket, cook, groceryPrice, helpAtMarket, GROCERY_MEALS, GROCERY_PRICE, MARKET_HAND } from "./selvili.ts";
import { loveAct, loveOptions, rentalNow } from "./life.ts";
import { level } from "../core/prices.ts";
import { talkOfTheDay } from "./prices.ts";
import { SERVICES, SPOTS, VENUES, isOpen, canCross, roomAt, isGround, isSheltered, areaName, venueAt, isHome, homeOfTier, homeSpots } from "../world/map.ts";
import { ITEMS } from "../world/people.ts";
import * as L from "../world/lines.ts";
import { isRaining, moving, say, visible } from "./npc.ts";
import { nextFerry } from "./ferry.ts";
import { gigDo, gigStop, glut, meetTalk, oddDone, numberOption, shiftOver, takeNumber, text as sms } from "./phone.ts";
import { dismount, mount, nameOf, rideOf, rideTick, roadChoose, wheelsNear } from "./wheels.ts";
import { guestChoose, guestOptions, homeComfort, houseDone, packUp, thingNear, doThing } from "./house.ts";
import { clothesRemark, coldRate, firstLook, wearMinute } from "./wear.ts";
import { crewOptions, crewTalk } from "./crew.ts";
import { aimOptions, aimTalk } from "./aims.ts";
import { gossipOptions, gossipTalk, hear } from "./gossip.ts";
import { clothDone, doorTrade, eldenOptions, eldenTalk, mendDone, ringBell } from "./trade.ts";
import { heart, memoryLine } from "./memory.ts";
import { TURFS, rivalDef } from "../world/turf.ts";
import { homeAgain, thereMinute } from "./family.ts";
import { mateRent, soulOf, speakTo } from "./household.ts";
import { atHome } from "./house.ts";
import { doWhy, isKid, near as nearSwings } from "./child.ts";
import { legsOf, nightOf } from "./age.ts";
import { powerOn, waterOn } from "./bills.ts";
import { canDuck, duck, duckOdds } from "./chase.ts";
import { atDoor, garageAct } from "./garage.ts";
import { copeBak, olayaBak, vardir } from "./dis.ts";
import { olayNear } from "./olay.ts";
import { cekHiz, copNear } from "./ufak.ts";
import { yolOver } from "./yol.ts";
import { allHere } from "../core/late.ts";
import { sabah, soz, sozAt } from "./ses.ts";
import { GRUDGE, begin, lookAround, lookNow, readyNow } from "./caper.ts";
import { KASA } from "../world/capers.ts";
import { copOptions, copTalk, witnessOptions, witnessTalk } from "./witness.ts";
import { besideOptions, besideTalk, sitDown, tableNow } from "./nizam.ts";
import { habitOption, habitTell } from "./habit.ts";
import { adSelam, araOptions, araTalk, cumaDur, cumaNow, ilkBakis, yelekLaf } from "./ad.ts";
import { gorusNow, haneNear } from "./gorus.ts";
import { listen, overheard, secretOptions, secretSay } from "./secret.ts";
import { duyguOptions, duyguSay } from "./duygu.ts";
import { evOptions, evSay } from "./ev.ts";
import { hobiOptions, hobiSay } from "./hobi.ts";
import { zanOptions, zanSay } from "./zanaat.ts";
import { geziOptions, geziSay } from "./gezi.ts";
import { edebHaber, edebOptions, edebSatis, edebSay, edebSelam, edebSoz, kart } from "./edebiyat.ts";
import { gorduSoz } from "./govde.ts";
import { binTaksi, kareliAl, kareliNear, taksiNear } from "./dama.ts";
import { stroked } from "./pet.ts";
import { MAMA_N, buyMama, dogKnown, dogLabel, dogTouch, mamaPrice } from "./kopek.ts";
import { yapiNear, yapiUse } from "./meclis.ts";
import { tkmBasla, tkmWhy } from "./kart.ts";
import { roomOver } from "./quarter.ts";
import { clueOf, digUp, nearClue, shore, shoreOpen } from "./shelf.ts";
import { sayStreet, streetWave, wave } from "./wave.ts";
import { gate } from "./jail.ts";
import { taburcu } from "./fate.ts";
import { icti } from "./saat.ts";
import { semtSoz } from "./semt.ts";
import { inSeason } from "./sea.ts";
import { load, loadNow } from "./shade.ts";

const R = 0.2;
export const BUCKET = 8;
/** What Kaptan pays a fish for a mixed small catch: istavrit sold at ₺10–15 a kilo in 2017, a dozen or more to the
 * kilo, and he has to sell them on. Measured over a game year (tests/economy.ts), ₺2,50 let a rod outearn the
 * minimum wage twice over. */
export const FISH_PRICE = 1;
export const JOBS_PER_DAY = 4;
/** How often one shopkeeper has something to send in a week. */
export const RUNS_PER_WEEK = 2;
const week = (m: number): number => Math.floor((dayOf(m) + 1) / 7);
const runs = (w: World, n: Npc): number => {
  const v = w.player.phone.f[`em:${n.id}`] ?? 0;
  return Math.floor(v / 10) === week(minuteOf(w)) ? v % 10 : 0;
};
export const LANDLORD = "sukran";
const LANDLORD_TITLE = "Şükran Hanım";
const CATCH = ["Bir istavrit", "Bir çinekop", "Bir izmarit", "Bir kefal", "Bir istavrit"];

/** The building the player's flat is in; other people's flats stay locked to them. */
let own = "marti";
export const homeId = (w: World): string => homeOfTier(w.player.home.tier);
function locked(cx: number, cy: number, nx: number, ny: number): boolean {
  if (roomAt(nx, ny) === roomAt(cx, cy)) return false;
  const v = venueAt(nx + 0.5, ny + 0.5);
  return !!v && isHome(v.id) && v.id !== own;
}
function canStand(x: number, y: number, cx: number, cy: number): boolean {
  const nx = Math.floor(x),
    ny = Math.floor(y);
  if (!isOpen(nx, ny)) return false;
  if (locked(cx, cy, nx, ny)) return false;
  if ((nx !== cx || ny !== cy) && !canCross(cx, cy, nx, ny)) return false;
  for (const ox of [-R, R])
    for (const oy of [-R, R]) {
      const kx = Math.floor(x + ox),
        ky = Math.floor(y + oy);
      if (kx === nx && ky === ny) continue;
      if (!isOpen(kx, ky)) return false;
      if (roomAt(kx, ky) !== roomAt(nx, ny) && !(Math.abs(kx - nx) + Math.abs(ky - ny) === 1 && canCross(nx, ny, kx, ky))) return false;
    }
  return true;
}

/** If a wall stops the player right beside a doorway, slide them towards its centre. */
function doorAssist(w: World, axis: "x" | "y", sign: number): void {
  const p = w.player,
    cx = Math.floor(p.x),
    cy = Math.floor(p.y);
  for (const side of [0, -1, 1]) {
    const ax = axis === "y" ? cx + side : cx,
      ay = axis === "x" ? cy + side : cy;
    const bx = axis === "x" ? ax + sign : ax,
      by = axis === "y" ? ay + sign : ay;
    if (!isGround(ax, ay) || !isGround(bx, by) || roomAt(ax, ay) === roomAt(bx, by) || !canCross(ax, ay, bx, by)) continue;
    const target = (axis === "y" ? ax : ay) + 0.5,
      cur = axis === "y" ? p.x : p.y,
      step = Math.max(-0.05, Math.min(0.05, target - cur));
    const nx = axis === "y" ? p.x + step : p.x,
      ny = axis === "x" ? p.y + step : p.y;
    if (canStand(nx, ny, cx, cy)) {
      p.x = nx;
      p.y = ny;
    }
    return;
  }
}

/** Where people are let out: the hospital and the prison are across the water, so their ferry lands them in the square,
 * clear of the monument; the station lets them out at its own door. */
const LET_OUT: Record<string, [number, number]> = { hastane: [24.5, 19.6], cezaevi: [24.5, 19.6], nezaret: [55.5, 20.6] };

/** The body gives up before the player does: found where they fell, and woken on a ward two days later. */
function collapse(w: World, m: number): void {
  const p = w.player;
  p.done.fell = (p.done.fell ?? 0) + 1;
  bump(p, "saglik", 12);
  hold(w, "hastane", 2 * DAY);
  say(w, m, `${p.name} ${areaName(p.x, p.y)} civarında yığılıp kalmış; ambulans almış.`);
  w.toast = { text: "Gözün karardı, yer yaklaştı. Gerisini siren hatırlıyor.", tick: w.tick };
}
/** Three hours on nothing: asleep on the spot, wherever that is. */
function dropOff(w: World): void {
  hold(w, "kaldirim", 300);
  w.toast = { text: "Göz kapakların kepenk gibi indi. Olduğun yerde sızdın.", tick: w.tick };
}
function woken(w: World): void {
  const p = w.player,
    lost = venueAt(p.x, p.y) ? 0 : Math.min(Math.floor(p.money), rint2(w, 0, 45));
  p.money = r2(p.money - lost);
  bump(p, "moral", -5);
  w.toast = { text: lost ? `Kaldırımda uyandın. Cebinden ${tl(lost)} eksilmiş; üstüne bir gazete örtmüşler, sağ olsunlar.` : "Boynun tutulmuş, yüzünde bir desen. Ama uyudun.", tick: w.tick };
}

/** Whoever finds themselves inside something (the ward used to let people out in the middle of the monument, and lives
 * saved there are stuck to this day) steps to the nearest clear place. */
function stepClear(p: Player): void {
  const cx = Math.floor(p.x),
    cy = Math.floor(p.y),
    room = roomAt(cx, cy);
  let best: [number, number] | null = null,
    bd = 99;
  for (let y = cy - 4; y <= cy + 4; y++)
    for (let x = cx - 4; x <= cx + 4; x++) {
      const d = (x + 0.5 - p.x) ** 2 + (y + 0.5 - p.y) ** 2;
      if (d < bd && isOpen(x, y) && roomAt(x, y) === room) {
        bd = d;
        best = [x + 0.5, y + 0.5];
      }
    }
  if (best) [p.x, p.y] = best;
}

export function playerTick(w: World): void {
  const p = w.player;
  p.moving = false;
  if (p.sleepUntil || p.seat || w.convo || w.fight) return;
  if (p.on !== null) return rideTick(w);
  let mx = p.mx,
    my = p.my;
  const len = Math.sqrt(mx * mx + my * my);
  if (len < 0.01) return;
  mx /= len;
  my /= len;
  const weak = p.hunger >= 95 || p.energy <= 4;
  // drink slows the legs
  const legs = p.body.alkol >= 75 ? 0.7 : p.body.alkol >= 50 ? 0.85 : 1;
  const speed = ((p.run && !weak ? 4.2 : 2.6) * (weak ? 0.7 : 1) * legs * legsOf(p) * (p.sok?.cek ? cekHiz(w) : 1)) / TPM;
  const cx = Math.floor(p.x),
    cy = Math.floor(p.y);
  let moved = false;
  own = homeId(w);
  if (!isOpen(cx, cy)) return stepClear(p);
  // a flat that is not yours: the door stays shut, and you are told why
  const ax = Math.floor(p.x + Math.sign(mx) * 0.6),
    ay = Math.floor(p.y + Math.sign(my) * 0.6);
  for (const [tx, ty] of [[ax, cy], [cx, ay]])
    if ((tx !== cx || ty !== cy) && isGround(tx, ty) && canCross(cx, cy, tx, ty) && locked(cx, cy, tx, ty) && (!w.toast || w.tick - w.toast.tick > 60))
      w.toast = { text: `${venueAt(tx + 0.5, ty + 0.5)!.name}: kapı kilitli, burası senin evin değil.`, tick: w.tick };
  if (mx) {
    if (canStand(p.x + mx * speed, p.y, cx, cy)) {
      p.x += mx * speed;
      moved = true;
    } else doorAssist(w, "x", mx > 0 ? 1 : -1);
  }
  if (my) {
    if (canStand(p.x, p.y + my * speed, Math.floor(p.x), cy)) {
      p.y += my * speed;
      moved = true;
    } else doorAssist(w, "y", my > 0 ? 1 : -1);
  }
  p.fx = mx;
  p.fy = my;
  p.moving = moved;
  if (moved && p.run) {
    p.energy = Math.max(0, p.energy - 0.002 * tireRate(p, false));
    bump(p, "guc", 0.0004);
    train(w, "beden", 0.004);
  }
}

export function playerMinute(w: World, m: number): void {
  const p = w.player;
  rentMinute(w, m);
  if (p.sleepUntil && p.held) {
    // a cell feeds you badly and rests you worse; a ward mends you; a night out does neither
    if (p.held === "nezaret") {
      p.energy = Math.min(70, p.energy + 0.05);
      p.hunger += (55 - p.hunger) * 0.01;
      bump(p, "moral", -0.004);
    } else if (p.held === "hastane") {
      p.energy = Math.min(100, p.energy + 0.2);
      p.hunger += (40 - p.hunger) * 0.01;
      bump(p, "saglik", 0.012);
    } else if (p.held === "kaldirim") p.energy = Math.min(60, p.energy + 0.17);
    else if (p.held === "kurek") p.cold = Math.max(0, (p.cold ?? 0) - 2); // hard work keeps you warm
    else if (p.held === "memleket") thereMinute(w, m);
    if (p.held === "tramvay") tramMinute(w, m);
    if (m >= p.sleepUntil && p.held === "tramvay") {
      w.toast = { text: tramArrive(w), tick: w.tick };
      p.sleepUntil = 0;
      p.held = null;
      return;
    }
    if (m >= p.sleepUntil && p.held === "ev") {
      p.sleepUntil = 0;
      p.held = null;
      w.toast = { text: houseDone(w), tick: w.tick };
      return;
    }
    if (m >= p.sleepUntil && (p.held === "tamir" || p.held === "ortu")) {
      const how = p.held === "tamir" ? mendDone : clothDone;
      p.sleepUntil = 0;
      p.held = null;
      w.toast = { text: how(w), tick: w.tick };
      return;
    }
    if (m >= p.sleepUntil && (p.held === "evis" || p.held === "boya" || p.held === "temizlik" || p.held === "onarim")) {
      const was = p.held;
      p.sleepUntil = 0;
      p.held = null;
      w.toast = { text: was === "evis" ? satDown(w) : was === "temizlik" ? "Ev nefes aldı. Sen de alacaksın, birazdan." : was === "boya" ? "Boya kuruyor. Kapı kollarına bir saat dokunma." : "Aletleri yıkadın, elin yıkanmadı.", tick: w.tick };
      return;
    }
    if (m >= p.sleepUntil && p.held === "mesai") {
      p.sleepUntil = 0;
      p.held = null;
      w.toast = { text: workOver(w), tick: w.tick };
      return;
    }
    if (m >= p.sleepUntil && p.held === "dukkan") {
      w.toast = { text: shopShut(w), tick: w.tick };
      return;
    }
    if (m >= p.sleepUntil && (p.held === "ders" || p.held === "asker")) {
      const how = p.held === "ders" ? classOver : serviceOver;
      p.sleepUntil = 0;
      p.held = null;
      w.toast = { text: how(w), tick: w.tick };
      return;
    }
    if (m >= p.sleepUntil && p.held === "memleket") {
      p.sleepUntil = 0;
      p.held = null;
      [p.x, p.y, p.fx, p.fy] = [25.5, 28.5, 0, -1]; // off the coach, across the water, and home from the pier
      w.toast = { text: homeAgain(w), tick: w.tick };
      return;
    }
    if (m >= p.sleepUntil && p.held === "uzak") {
      p.sleepUntil = 0;
      p.held = null;
      [p.x, p.y, p.fx, p.fy] = [25.5, 28.5, 0, -1]; // home by the same ferry
      if (p.yol?.at) [p.x, p.y, p.fx, p.fy] = [119.2, 10.6, 0, 1]; // out of the shuttle, where one got in
      w.toast = { text: p.yol?.at ? yolOver(w) : (p.house.laf ?? "Döndün."), tick: w.tick };
      delete p.house.laf;
      return;
    }
    if (m >= p.sleepUntil && (p.held === "mutfak" || p.held === "ariza" || p.held === "hobi" || p.held === "bakim" || p.held === "cocuk" || p.held === "hekim" || p.held === "gun" || p.held === "takvim" || p.held === "kesif" || p.held === "deniz" || p.held === "semt" || p.held === "dans" || p.held === "gorus" || p.held === "kulak" || p.held === "sokakta" || p.held === "cekcek")) {
      p.sleepUntil = 0;
      p.held = null;
      if (p.house.laf) w.toast = { text: p.house.laf, tick: w.tick };
      delete p.house.laf;
      return;
    }
    if (m >= p.sleepUntil && (p.held === "kulup" || p.held === "parti")) {
      const room = p.held === "kulup";
      p.sleepUntil = 0;
      p.held = null;
      if (room) w.toast = { text: roomOver(w), tick: w.tick };
      return;
    }
    if (m >= p.sleepUntil && p.held === "vardiya") {
      p.sleepUntil = 0;
      p.held = null;
      w.toast = { text: shiftOver(w), tick: w.tick };
      return;
    }
    if (m >= p.sleepUntil) {
      if (p.held === "cezaevi" || p.held === "nezaret") p.done.freedAt = m;
      const met = p.held === "cezaevi" && allHere() ? gate(w) : "";
      w.toast = { text: p.held === "cezaevi" ? met || "Tahliye oldun. Kapı arkandan kapandı; dışarıda hayat sensiz devam etmiş." : p.held === "tutuklu" ? "Duruşma günü geldi; seni adliyeye götürüyorlar." : p.held === "nezaret" ? "Serbest bırakıldın. Mahalle seni bıraktığın gibi değil." : p.held === "hastane" ? "Taburcu oldun; hastane karşıda, vapurla döndün. Bu sefer ucuz atlattın." : p.held === "kurek" ? "Kaldırım tertemiz. Sırtın tutuldu ama terledin; ayaz bir süre işlemez." : p.held === "yemek" ? "Karnın doydu, bulaşık sonraya." : p.held === "hamam" ? "Hamamdan çıktın; tertemiz, yumuşacık, uykulu." : p.held === "halisaha" ? "Maç bitti. Bacakların titriyor ama yüzün gülüyor." : p.held === "idman" ? "İdman bitti. Ter içindesin; kolların ağır, kafan hafif." : p.held === "okey" ? sozAt(w, m, undefined, ["Masadan kalktın. Kulağında hâlâ taş sesi."], "OKEY") : p.held === "pazar" ? "Öğle oldu; tezgâhı sahibine bıraktın. Sesin kısılmış ama cebin dolu." : p.held === "kacis" ? "Döndün. Motor soğudu, sokak da: kimse sana bakmıyor." : p.held === "sinav" ? "Sınavdan çıktın. Kapıda herkes aynı soruyu birbirine soruyor." : "Sokağa geri döndün.", tick: w.tick };
      if (p.held === "kaldirim") woken(w);
      const out = LET_OUT[p.held!];
      if (out) {
        [p.x, p.y] = out;
        p.fx = 0;
        p.fy = 1;
      }
      const ward = p.held === "hastane";
      p.sleepUntil = 0;
      p.held = null;
      // whoever has come through something is told so at the door
      const said = ward && allHere() ? taburcu(w) : "";
      if (said) w.toast = { text: said, tick: w.tick };
    }
    return;
  }
  if (p.sleepUntil) {
    // a cold flat is a poor bed: the night only half rests you
    const warm = heated(p, m);
    p.energy = Math.max(p.energy, Math.min(nightOf(p), p.energy + (warm ? 0.24 : 0.15)));
    if (isWinter(m)) p.cold = warm ? 0 : Math.max(p.cold ?? 0, 40);
    p.hunger = Math.min(100, p.hunger + 0.02);
    if (p.hunger < 80) bump(p, "saglik", 0.004);
    bump(p, "moral", 0.0015 * homeComfort(p) * (powerOn(p) && waterOn(p) ? 1 : 0.3)); // a better home is a better night
    if (p.house.up.yatak) p.energy = Math.max(p.energy, Math.min(nightOf(p), p.energy + 0.03));
    if (m >= p.sleepUntil) {
      const night = p.sleepUntil % DAY === p.routine.wake; // the alarm, not the end of a nap
      p.sleepUntil = 0;
      if (night) p.done.slept = 1;
      w.toast = { text: night ? `Günaydın. ${sabah(w, m, isRaining(w, m) ? (isWinter(m) ? "kar" : "yagmur") : "")}` : sozAt(w, m, undefined, ["Kısa bir şekerleme iyi geldi."], "KESTIRME"), tick: w.tick };
      if (night) {
        const cold = coldNight(w, m);
        if (cold) w.toast = { text: `Günaydın.${cold}`, tick: w.tick };
      }
      if (night) {
        // a night in bed, and a whole day kept away from a habit that has its hooks in: both are will
        train(w, "irade", 1.5);
        for (const k in p.body.dep) if (p.body.dep[k] >= 15 && m - (p.body.last[k] ?? 0) >= DAY) train(w, "irade", 6);
      }
    }
    return;
  }
  p.hunger = Math.min(100, p.hunger + 0.07);
  const fishing = !!p.seat && SPOTS[p.seat].t === "fish";
  // low spirits make everything heavier
  const nightTime = todOf(m) >= hm(21) || todOf(m) < hm(5);
  p.energy = Math.max(0, Math.min(100, p.energy + (p.seat && !fishing ? 0.03 : -0.045 * (p.stats.moral < 25 ? 1.3 : 1) * tireRate(p, nightTime))));
  // deep winter: the street takes it out of you, faster when it snows; any roof with a stove under it puts it back
  const out = !venueAt(p.x, p.y);
  winterAwake(w, m, out);
  wearMinute(w, out, isRaining(w, m));
  if (isWinter(m)) {
    const before = p.cold ?? 0,
      // your own flat with the stove out (or the gas cut) is no colder than a stairwell, and no warmer
      bleak = !out && venueAt(p.x, p.y)!.id === homeId(w) && !heated(p, m);
    p.cold = Math.max(0, Math.min(100, bleak ? before + (50 - before) * 0.05 : before + (out ? (isRaining(w, m) ? 1.6 : 1) * coldRate(p) : -4)));
    if (out) p.energy = Math.max(0, p.energy - 0.02);
    if (p.cold >= 45) bump(p, "moral", -0.004);
    if (p.cold >= 90) bump(p, "saglik", -0.006);
    if (before < 45 && p.cold >= 45) w.toast = { text: "İliklerine kadar üşüdün. Bir çay ocağına, bir dükkâna gir; ısın.", tick: w.tick };
    if (before >= 45 && p.cold < 20) w.toast = { text: "Isındın; parmakların yeniden senin.", tick: w.tick };
  } else if (p.cold) p.cold = 0;
  // the body and the mood keep their own accounts
  if (p.hunger >= 95) bump(p, "saglik", -0.02);
  if (p.stats.saglik <= 3) return collapse(w, m);
  if (p.energy > 0) {
    if (p.done.drained) p.done.drained = 0;
  } else if ((p.done.drained = (p.done.drained ?? 0) + 1) >= 180 && p.on === null) {
    p.done.drained = 0;
    return dropOff(w);
  }
  // high spirits settle and low ones lift a little on their own; days on end with no moment for oneself wear them down
  bump(p, "moral", (65 - p.stats.moral) * 0.0001);
  const day = dayOf(m);
  p.done.restDay ??= day;
  const weary = day - p.done.restDay >= WEARY_DAYS;
  if (weary) {
    bump(p, "moral", -0.004 * (p.stats.maneviyat >= 50 ? 0.7 : 1) * willGrit(p));
    if (todOf(m) === hm(10)) w.toast = { text: `${day - p.done.restDay} gündür hiç soluklanmadın. Bir çay iç, biriyle iki laf et, kedi sev, hamama git; moralin eriyor.`, tick: w.tick };
  }
  // inner strength blunts hard days
  const grit = (p.stats.maneviyat >= 50 ? 0.7 : 1) * willGrit(p);
  if (p.hunger >= 75) bump(p, "moral", -0.008 * grit);
  if (p.energy <= 12) bump(p, "moral", -0.006 * grit);
  if (p.rent.owed) bump(p, "moral", -0.002 * grit);
  if (p.seat && !fishing && p.hunger < 60) bump(p, "moral", 0.004);
  if (fishing && p.fish < BUCKET && rnd(w) < (isRaining(w, m) ? 0.11 : 0.075) * (p.done.balikKitap ? 1.15 : 1)) {
    p.fish++;
    p.done.tuttu = (p.done.tuttu ?? 0) + 1;
    train(w, "irade", 0.8); // patience at the rail
    bump(p, "moral", weary ? 0.03 : 0.15); // a worn-out angler hardly feels the tug
    w.toast = { text: p.fish >= BUCKET ? `Kova doldu (${p.fish}). Kaptan'ın tezgâhına götür.` : sozAt(w, m, undefined, ["{b} çektin! Kovada {k} balık var."], "TUTTU").replace(/\{b\}/, (_, at: number) => (at ? pick(w, CATCH).toLocaleLowerCase("tr") : pick(w, CATCH))).replace("{k}", String(p.fish)), tick: w.tick };
  }
  const e = p.errand;
  if (e && m > e.due) {
    const from = w.npcs.find((x) => x.id === e.from)!;
    from.rel.player = Math.max(0, (from.rel.player ?? 0) - 3);
    bump(p, "itibar", -2);
    p.errand = null;
    w.toast = { text: `Geç kaldın: ${from.title} işi başkasına verdi.`, tick: w.tick };
  }
}

/** The first of the month comes whether the player is at home, on a ward or in a cell. */
export function rentMinute(w: World, m: number): void {
  const p = w.player;
  if (m >= p.rent.due) {
    p.rent.due = nextMonthStart(dayOf(m)) * DAY + hm(20);
    // an owner-occupier owes nobody rent
    if (p.home.rent > 0) {
      if (!p.rent.owed) p.rent.since = m;
      p.rent.owed += p.home.rent;
      mateRent(w);
      say(w, m, `Ayın biri, kira günü: ${LANDLORD_TITLE} aylık kirayı bekliyor (${tl(p.home.rent)}).`);
      const months = Math.round(p.rent.owed / p.home.rent);
      if (months === 2) sms(w, LANDLORD, "Evladım iki kira oldu. Ben de o parayla geçiniyorum. Üçüncüsü de böyle geçerse kilidi değiştiririm, kusura bakma.");
      if (months >= 3) evict(w, m);
    }
  } else if (p.rent.owed && m - p.rent.since === 2 * DAY) {
    const lord = w.npcs.find((x) => x.id === LANDLORD)!;
    lord.rel.player = Math.max(0, (lord.rel.player ?? 0) - 6);
    bump(p, "itibar", -4);
    say(w, m, `${LANDLORD_TITLE} kirasını hâlâ alamamış; apartmanda konuşuluyor.`);
  }
}
/** Out of the rooms one lived in and into others that are to let: the boxes go along, and whoever was inside stands at the door. */
export function moveOver(w: World, tier: number, m: number): void {
  const p = w.player,
    inside = venueAt(p.x, p.y)?.id === homeId(w),
    door = VENUES.find((v) => v.id === homeId(w))!.door!.out;
  if (!p.held && p.seat) {
    delete w.spots[p.seat];
    p.seat = null;
  }
  packUp(w);
  p.home = { kind: "kira", tier, rent: rentalNow(w, tier), prop: null, since: m };
  if (inside && !p.held) {
    p.sleepUntil = 0;
    [p.x, p.y] = [door[0] + 0.5, door[1] + 0.5];
  }
}
/** Three rents behind: the lock is changed, the debt goes to the enforcement office, and there is a cellar for whoever has nowhere. */
function evict(w: World, m: number): void {
  const p = w.player,
    lord = w.npcs.find((x) => x.id === LANDLORD)!,
    debt = p.rent.owed;
  if (p.fin.icra) p.fin.icra.debt = r2(p.fin.icra.debt + debt);
  else p.fin.icra = { debt, since: m, stage: 1 };
  p.rent.owed = 0;
  p.done.evicted = (p.done.evicted ?? 0) + 1;
  lord.rel.player = Math.max(-100, (lord.rel.player ?? 0) - 30);
  bump(p, "itibar", -10);
  bump(p, "moral", -10);
  if (p.home.tier !== 0) moveOver(w, 0, m);
  say(w, m, `${LANDLORD_TITLE}, üç aydır kirasını alamadığı ${genitive(p.name)} kilidini değiştirmiş.`);
  sms(w, LANDLORD, `Kilidi değiştirdim evladım. Eşyaların kutularda. Borcun ${tl(debt)}, icraya verdim; içim yanarak verdim.`);
  w.toast = { text: `Kapının kilidi değişmiş. ${tl(debt)} kira borcun icrada; eşyaların kutularla bodrum kata indi. Orası ayda ${tl(rentalNow(w, 0))}.`, tick: w.tick };
}

// ---- what the player can do right now ---------------------------------------------------
export type Target = { kind: "npc" | "zil" | "cat" | "seat" | "bed" | "stand" | "fish" | "svc" | "cook" | "job" | "wheels" | "steal" | "off" | "use" | "dolap" | "aile"; id: string; label: string; x: number; y: number };

const SEATS = new Set(["bench", "teaOut", "teaIn", "aga", "lok", "home"]);

export function findTarget(w: World): Target | null {
  const p = w.player;
  if (p.sleepUntil || w.convo) return null;
  if (p.seat) return { kind: "stand", id: p.seat, label: SPOTS[p.seat].t === "fish" ? `Oltayı topla · kovada ${p.fish} balık` : "Kalk", x: p.x, y: p.y };
  const room = roomAt(Math.floor(p.x), Math.floor(p.y)),
    stop = gigStop(w),
    work = workStop(w),
    at = stop ? Math.hypot(stop.x - p.x, stop.y - p.y) : 99,
    on = rideOf(w);
  // nobody of them is looking just now
  if (w.chase && canDuck(w)) return { kind: "use", id: "dal", label: `Ara sokağa dal · 🎲 %${Math.round(duckOdds(w) * 100)}`, x: p.x, y: p.y };
  // at the wheel there are two things to do: the job, without getting off, and getting off
  if (on) {
    if (p.golge?.depo?.kiyi && on.v < 2.4) {
      const q = loadNow(w);
      if (q) return { kind: "use", id: "yukle", label: q.label, x: p.x, y: p.y };
    }
    if (p.garaj && atDoor(w, on) && on.v < 3) return { kind: "use", id: "garaj", label: `Garaja sok · ${nameOf(on)}`, x: p.x, y: p.y };
    if (stop && at < 2.1 && on.v < 2.4 && w.player.phone.gig!.kind !== "vardiya") return { kind: "job", id: "is", label: `${stop.label} · ${stop.name}`, x: stop.x, y: stop.y };
    return on.v < 1.6 ? { kind: "off", id: String(on.id), label: `İn · ${nameOf(on)}`, x: p.x, y: p.y } : null;
  }
  let best: Target | null = null,
    bestD = 99;
  const offer = (t: Target, d: number, reach: number) => {
    if (d <= reach && d < bestD) {
      best = t;
      bestD = d;
    }
  };
  const bell = room === 0 ? doorTrade(w) : null;
  if (bell) offer({ kind: "zil", ...bell }, Math.hypot(bell.x - p.x, bell.y - p.y) - 1.2, 0.2);
  if (work && room === roomAt(Math.floor(work.x), Math.floor(work.y))) offer({ kind: "job", id: "kariyer", label: `${work.label} · ${work.name}`, x: work.x, y: work.y }, Math.hypot(work.x - p.x, work.y - p.y) - 1.1, 0.7);
  if (stop && room === 0) offer({ kind: "job", id: "is", label: `${stop.label} · ${stop.name}`, x: stop.x, y: stop.y }, at - 1, 0.7);
  const wh = room === 0 ? wheelsNear(w, 1.15) : null;
  if (wh) {
    const mine = wh.how !== "other",
      d = Math.hypot(wh.x - p.x, wh.y - p.y);
    offer({ kind: mine ? "wheels" : "steal", id: String(wh.id), label: mine ? `Bin · ${nameOf(wh)}` : `${nameOf(wh)} · başkasının`, x: wh.x, y: wh.y }, mine ? d - 0.5 : d + 0.7, 2);
  }
  for (const n of w.npcs) {
    if (!visible(n) || roomAt(Math.floor(n.x), Math.floor(n.y)) !== room) continue;
    const d = Math.sqrt((n.x - p.x) ** 2 + (n.y - p.y) ** 2);
    // someone walking past can be hailed from a little further away
    // and a guest across the room comes before the furniture between
    const guest = p.house.guest?.who === n.id,
      // whoever the parcel in one's hand is for comes before the cat at their feet
      waits = p.errand?.to === n.id;
    offer({ kind: "npc", id: n.id, label: `${n.title} ile konuş`, x: n.x, y: n.y }, d - (guest ? 1.4 : waits ? 1.1 : 0.25), moving(n) ? 2.0 : 1.45);
  }
  // whoever shares the flat, if this is the flat
  if (p.house.folk?.length && atHome(w)) for (const q of p.house.folk) {
    const who = soulOf(w, q.id);
    if (who && isKid(q.id)) {
      if (!q.out) offer({ kind: "svc", id: `cocuk:${q.id.slice(5)}`, label: q.pose === "uyku" && q.pi >= q.path.length ? `${who.name} · uyuyor` : `${who.name} ile ilgilen`, x: q.x, y: q.y }, Math.hypot(q.x - p.x, q.y - p.y) - 0.4, 1.35);
    } else if (who && !q.out) offer({ kind: "aile", id: q.id, label: q.pose === "uyku" && q.pi >= q.path.length ? `${who.name} · uyuyor` : `${who.name} ile konuş`, x: q.x, y: q.y }, Math.hypot(q.x - p.x, q.y - p.y) - 0.35, 1.3);
  }
  // a child playing in the street; one held by the hand is spoken to when nothing else is near, and at the swings
  if (room === 0) {
    for (const q of p.house.sokak ?? []) offer({ kind: "svc", id: `cocuk:${q.id.slice(5)}`, label: `${soulOf(w, q.id)?.name ?? "Çocuk"} ile ilgilen`, x: q.x, y: q.y }, Math.hypot(q.x - p.x, q.y - p.y) - 0.3, 1.7);
    const by = p.house.yan && soulOf(w, p.house.yan.id),
      swing = p.house.yan && nearSwings(w) && !doWhy(w, Number(p.house.yan.id.slice(5)), "salincak");
    if (p.house.yan && by) offer({ kind: "svc", id: `cocuk:${p.house.yan.id.slice(5)}`, label: swing ? `Salıncak · ${by.name}` : `${by.name} yanında`, x: p.house.yan.x, y: p.house.yan.y }, swing ? 0.1 : 1.15, 1.4);
  }
  for (const c of w.cats) {
    const d = Math.sqrt((c.x - p.x) ** 2 + (c.y - p.y) ** 2);
    offer({ kind: "cat", id: c.id, label: `${c.name} · kediyi sev`, x: c.x, y: c.y }, d, 1.15);
  }
  // something goes on in the street; there is a cart in one's hand and a lid before one
  const olay = w.olay && room === 0 && allHere() ? olayNear(w) : null,
    cop = p.sok?.cek && room === 0 && allHere() ? copNear(w) : null;
  if (olay) offer({ kind: "use", id: "olay", ...olay }, -0.4, 9);
  if (cop) offer({ kind: "use", id: `cop:${cop.i}`, label: cop.label, x: cop.x, y: cop.y }, -0.3, 9);
  const yapi = w.yapi && room === 0 && allHere() ? yapiNear(w) : null;
  if (yapi) offer({ kind: "use", ...yapi }, Math.hypot(yapi.x - p.x, yapi.y - p.y), 1.4);
  if (w.dogs && allHere()) for (const c of w.dogs) {
    const says = dogLabel(w, c);
    if (says) offer({ kind: "use", id: `kopek:${c.id}`, label: says, x: c.x, y: c.y }, Math.hypot(c.x - p.x, c.y - p.y), 1.25);
  }
  for (const id in SPOTS) {
    const s = SPOTS[id];
    const d = Math.sqrt((s.x - p.x) ** 2 + (s.y - p.y) ** 2);
    if (s.t === "bed") {
      // of an evening one's own bed comes before whoever is standing beside it
      if (id === homeSpots(homeId(w)).bed && d < 1.7) offer({ kind: "bed", id, label: bedLabel(todOf(minuteOf(w))), x: s.x, y: s.y }, d - (p.house.folk?.length && inWindow(todOf(minuteOf(w)), hm(21, 30), hm(6)) ? 1.1 : 0), 1.7);
    } else if (s.t === "cook") {
      if (id === homeSpots(homeId(w)).cook && !(p.inv.erzak ?? 0) && p.mutfak?.dolap.length) offer({ kind: "svc", id: "mutfak", label: "Dolaba bak", x: s.x, y: s.y }, d, 1.3);
      else if (id === homeSpots(homeId(w)).cook && (p.inv.erzak ?? 0) > 0) offer({ kind: "cook", id, label: `Ocakta yemek pişir · ${p.inv.erzak} öğünlük erzak`, x: s.x, y: s.y }, d, 1.3);
    }
    else if (s.t === "dolap") {
      if (id === `${homeId(w)}.dolap`) offer({ kind: "dolap", id, label: "Dolabı aç · üstünü değiştir", x: s.x, y: s.y }, d + 0.1, 0.75);
    } else if (SEATS.has(s.t) && !w.spots[id]) offer({ kind: "seat", id, label: "Otur", x: s.x, y: s.y }, d + 0.1, 1.2);
    else if (s.t === "fish" && !w.spots[id]) offer({ kind: "fish", id, label: p.fish >= BUCKET ? "Kova dolu · önce balıkları sat" : "Olta at", x: s.x, y: s.y }, d + 0.25, 1.1);
  }
  const shop = shopTarget(w);
  if (shop) offer(shop.t, shop.d, 1);
  // the paper on the wall beside a door: read by whoever stands before it, and by nobody walking past
  if (room === 0) for (const id in DEEDS) {
    const q = DEEDS[id],
      d = Math.hypot(q.x - p.x, q.y - p.y);
    offer({ kind: "svc", id: `mulk:${id}`, label: `Satılık, kiralık · ${q.name}`, x: q.x, y: q.y }, d + 0.35, 1.15);
  }
  // where somebody waits for one of one's own
  const hane = room === 0 && p.crew.hands.length && allHere() ? haneNear(w) : null;
  if (hane) offer({ kind: "svc", ...hane }, Math.hypot(hane.x - p.x, hane.y - p.y) - 0.2, 1.2);
  const thing = thingNear(w);
  if (thing) offer({ kind: "use", id: String(thing.i.id), label: thing.label, x: thing.i.x + 0.5, y: thing.i.y + 0.5 }, thing.d, 0.75);
  if (room === 0) for (const t of TURFS) {
    const held = w.turf[t.id].who;
    offer({ kind: "svc", id: "kose", label: `${t.name} köşesi · ${held === "sen" ? "senin" : held ? rivalDef(held).name : "sahipsiz"}`, x: t.corner[0], y: t.corner[1] }, Math.hypot(t.corner[0] - p.x, t.corner[1] - p.y) + 0.15, 1.15);
  }
  if (p.golge?.depo?.kiyi && allHere()) {
    const q = loadNow(w);
    if (q) offer({ kind: "use", id: "yukle", label: q.label, x: p.x, y: p.y }, -1, 9);
  }
  if (p.un && room === 0 && w.chats.length && allHere()) {
    const q = overheard(w);
    if (q) offer({ kind: "use", id: "kulak", label: `Kulak ver · ${q.a.title} ile ${q.b.title}`, x: (q.a.x + q.b.x) / 2, y: (q.a.y + q.b.y) / 2 }, 0.9, 9);
  }
  if (room === 0 && allHere()) {
    const cab = w.taksi ? taksiNear(w) : null,
      moped = kareliNear(w);
    if (cab) offer({ kind: "use", id: "taksi", label: cab.label, x: cab.x, y: cab.y }, cab.d - 1.2, 1.3);
    if (moped) offer({ kind: "use", id: `kareli:${moped.id}`, label: moped.label, x: moped.x, y: moped.y }, moped.d - 0.4, 1);
  }
  if (p.mah && room === 0 && allHere()) {
    // a line in a margin has led here; the sea has left something; or there is somebody to clap for
    if (nearClue(w)) offer({ kind: "use", id: "not", label: `Buraya bak · ${clueOf(w)!.yer}`, x: p.x, y: p.y }, 0.3, 9);
    else if (shoreOpen(w)) offer({ kind: "use", id: "kiyi", label: "Kıyıda ara · yağmurdan sonra", x: p.x, y: p.y }, 1.05, 9);
    const q = streetWave(w);
    if (q) offer({ kind: "use", id: "sokak", label: q.label, x: q.x, y: q.y }, 1.1, 9);
  }
  if (p.nizam?.masa && allHere()) {
    const q = tableNow(w);
    if (q) offer({ kind: "use", id: "masa", label: q.label, x: p.x, y: p.y }, -1, 9);
  }
  if (p.nizam?.cuma && allHere()) {
    const q = cumaNow(w);
    if (q) offer({ kind: "use", id: "cuma", label: q.label, x: p.x, y: p.y }, -1, 9);
  }
  if (p.isler?.plan && allHere()) {
    // before the place that has been talked about at the table
    const s = readyNow(w),
      f = lookNow(w);
    if (s) offer({ kind: "use", id: "isbasi", label: "İçeri gir", x: p.x, y: p.y }, -1, 9);
    else if (f) offer({ kind: "use", id: "kesif", label: "Etrafa bak", x: p.x, y: p.y }, -1, 9);
  }
  for (const s of SERVICES) {
    if ((s.id === "bulusma" || s.id === "luna" || s.id === "kar" || s.id === "deste") && !(allHere() && vardir(s.id, minuteOf(w)))) continue; // one night a month, two weeks of a summer, while it lies, before it is light
    if (s.id === "gorus" && !(allHere() && (gorusNow(w) || w.player.crew.cam))) continue; // of a Sunday, while one of one's own is inside
    if (s.id === "deniz" && !(allHere() && inSeason(minuteOf(w)))) continue; // a quarter of the year
    const d = Math.sqrt((s.x - p.x) ** 2 + (s.y - p.y) ** 2);
    // standing right at a counter or a stop means that's what the player is there for: someone
    // walking past doesn't steal the prompt (a tram stop is on a busy pavement)
    offer({ kind: "svc", id: s.id, label: s.label, x: s.x, y: s.y }, d < 0.45 ? d - 1 : d + 0.2, 1.2);
  }
  return best;
}

const isNight = (tod: number): boolean => tod >= hm(20) || tod < hm(5);
const bedLabel = (tod: number): string => (isNight(tod) ? "Uyu · sabaha kadar" : "Uzan · kısa bir şekerleme");

export function interact(w: World): boolean {
  const t = findTarget(w),
    p = w.player,
    m = minuteOf(w);
  if (!t) {
    // nobody quite in reach: call out to the nearest neighbour who is still within earshot
    if (p.sleepUntil || w.convo || p.seat) return false;
    const room = roomAt(Math.floor(p.x), Math.floor(p.y));
    let best: string | null = null,
      bestD = 2.6 * 2.6;
    for (const n of w.npcs) {
      const d = (n.x - p.x) ** 2 + (n.y - p.y) ** 2;
      if (visible(n) && d < bestD && roomAt(Math.floor(n.x), Math.floor(n.y)) === room) {
        best = n.id;
        bestD = d;
      }
    }
    return best ? talkStart(w, best) : false;
  }
  if (t.kind === "svc" || t.kind === "steal" || t.kind === "dolap") return false; // a counter: the interface opens its panel, the world does not change
  if (t.kind === "job") {
    const said = t.id === "kariyer" ? workDo(w) : t.id === "dukkan" ? tend(w) : gigDo(w);
    if (said) w.toast = { text: said, tick: w.tick };
    return true;
  }
  if (t.kind === "wheels") {
    const said = mount(w, Number(t.id));
    if (said) w.toast = { text: said, tick: w.tick };
    return p.on !== null;
  }
  if (t.kind === "off") return dismount(w);
  if (t.kind === "use") {
    if (t.id === "olay") {
      olayaBak(w);
      return true;
    }
    const said = t.id.startsWith("cop:") ? copeBak(w, Number(t.id.slice(4))) : t.id.startsWith("kopek:") ? dogTouch(w, t.id.slice(6)) : t.id === "otomat" || t.id === "bostan" ? yapiUse(w, t.id) : t.id === "dal" ? duck(w) : t.id === "garaj" ? garageAct(w, "garaj", "sok") : t.id === "kesif" ? lookAround(w) : t.id === "kulak" ? listen(w) : t.id === "not" ? digUp(w) : t.id === "kiyi" ? shore(w) : t.id === "sokak" ? sayStreet(w) : t.id === "taksi" ? binTaksi(w) : t.id.startsWith("kareli:") ? kareliAl(w, Number(t.id.slice(7))) : t.id === "isbasi" ? begin(w) : t.id === "yukle" ? load(w) : t.id === "masa" ? sitDown(w) : t.id === "cuma" ? cumaDur(w) : doThing(w, Number(t.id));
    if (said) w.toast = { text: said, tick: w.tick };
    return p.held !== null;
  }
  if (t.kind === "cook") {
    w.toast = { text: cook(w), tick: w.tick };
    return true;
  }
  if (t.kind === "npc") return talkStart(w, t.id);
  if (t.kind === "aile") {
    const said = speakTo(w, t.id);
    if (said) w.toast = { text: said, tick: w.tick };
    return true;
  }
  if (t.kind === "zil") {
    const said = ringBell(w, t.id);
    if (said) w.toast = { text: said, tick: w.tick };
    return !!w.convo;
  }
  if (t.kind === "cat") return pet(w, w.cats.find((c) => c.id === t.id)!);
  if (t.kind === "stand") {
    const s = SPOTS[p.seat!];
    delete w.spots[p.seat!];
    p.seat = null;
    if (!s.sit) return true; // an angler is already standing on the quay
    // step off the seat onto the nearest free neighbouring cell
    for (const [dx, dy] of [[s.fx, s.fy], [0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const x = s.cx + dx,
        y = s.cy + dy;
      if (isOpen(x, y) && canCross(s.cx, s.cy, x, y)) {
        p.x = x + 0.5;
        p.y = y + 0.5;
        break;
      }
    }
    return true;
  }
  if (t.kind === "bed") {
    if (wired(p)) {
      w.toast = { text: "Gözüne uyku girmiyor; kalbin küt küt atıyor.", tick: w.tick };
      return false;
    }
    const tod = todOf(m);
    p.sleepUntil = isNight(tod) ? (tod >= hm(20) ? dayOf(m) + 1 : dayOf(m)) * DAY + p.routine.wake : m + 90;
    p.mx = p.my = 0;
    return true;
  }
  if (t.kind === "fish" && p.fish >= BUCKET) {
    w.toast = { text: "Kova dolu. Balıkları Kaptan'ın tezgâhına sat.", tick: w.tick };
    return false;
  }
  if (t.kind === "fish") p.done.cast = 1;
  const s = SPOTS[t.id];
  w.spots[t.id] = "player";
  p.seat = t.id;
  if (t.kind === "seat") unwind(p, dayOf(m));
  p.x = s.x;
  p.y = s.y;
  p.fx = s.fx;
  p.fy = s.fy;
  p.mx = p.my = 0;
  return true;
}

/** Food and hot drinks keep a body going, but not in place of sleep: this much in a day, and no more. */
const PEP = 40;
export function pep(p: Player, v: number, day: number): number {
  const had = p.done.pepDay === day ? (p.done.pep ?? 0) : 0,
    give = Math.max(0, Math.min(v, PEP - had));
  p.done.pepDay = day;
  p.done.pep = had + give;
  return give;
}

/** What stroking cats does for the spirits in a day. */
const PURRS = 5;
function pet(w: World, c: Cat): boolean {
  const p = w.player,
    day = dayOf(minuteOf(w)),
    had = p.done.purrDay === day ? (p.done.purrs ?? 0) : 0,
    asleep = c.act === "purr" && c.until > minuteOf(w); // already as happy as a cat can be
  unwind(p, day);
  c.act = "purr";
  c.until = minuteOf(w) + 4;
  c.path = [];
  c.pi = 0;
  p.pets++;
  p.done.pet = 1;
  if (!asleep && had < PURRS) {
    bump(p, "moral", 1);
    p.done.purrDay = day;
    p.done.purrs = had + 1;
  }
  if (allHere()) stroked(w, c);
  w.toast = { text: sozAt(w, minuteOf(w), undefined, ["{n} mırlıyor."], "MIR").replace("{n}", c.name), tick: w.tick };
  return true;
}

// ---- conversation -----------------------------------------------------------------------
const fill = (s: string, w: World, n: Npc): string =>
  s.replaceAll("{p}", calledBy(w.player.name)).replaceAll("{t}", n.title).replaceAll("{n}", n.name).replaceAll("{job}", n.job?.label ?? "");

export function atWork(n: Npc): boolean {
  return (n.act.type === "work" || n.act.type === "busk") && !moving(n) && visible(n);
}

function options(w: World, n: Npc, hurry: boolean): ConvoOpt[] {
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
    ...(allHere() ? [...witnessOptions(w, n), ...copOptions(w, n), ...araOptions(w, n), ...besideOptions(w, n), ...habitOption(w, n), ...secretOptions(w, n), ...duyguOptions(w, n), ...evOptions(w, n), ...hobiOptions(w, n), ...zanOptions(w, n), ...geziOptions(w, n), ...edebOptions(w, n), ...(tkmWhy(w, n) || atWork(n) ? [] : [{ id: "tkm", label: "Taş kâğıt makas? İki alan kazanır." }])] : []),
    ...numberOption(w, n),
  ];
  const p = w.player;
  if (p.errand?.to === n.id) o.unshift({ id: "give", label: `${cap(p.errand.what)} teslim et` });
  if (n.id === LANDLORD && p.rent.owed) o.unshift({ id: "rent", label: `Kirayı öde · ${tl(Math.min(p.rent.owed, p.home.rent || p.rent.owed))}` });
  const m = minuteOf(w);
  // whoever has a great deal against somebody sells them nothing
  if (atWork(n) && n.job?.sells && heart(n, m) > -9)
    for (const id of n.job.sells) if ((!ITEMS[id].cold || heatingSeason(m)) && !soldOut(w, n, id, KIND_OF[id] ?? "gida")) o.push({ id: `buy:${id}`, label: `${ITEMS[id].label} al · ${tl(priceFor(n, id, w.player, w))}` });
  const post = atWork(n) || n.hidden ? postAt(w, n.id) : undefined;
  if (post && !p.career.seek && !lacks(w, post)) o.push({ id: "kadro", label: `Kadrolu eleman arıyormuşsun: ${post.rungs[0].title.toLocaleLowerCase("tr")}` });
  if (canShovel(w, n, m)) o.push({ id: "shovel", label: "Dükkânın önündeki karı küreyeyim mi?" });
  if (atWork(n) && canHelpAtMarket(n, m) && p.done.marketDay !== dayOf(m)) o.push({ id: "pazarIs", label: `Tezgâha yardım edeyim mi? · öğlene kadar, ${tl(MARKET_HAND.pay)}` });
  if (atWork(n) && groceryPrice(n)) o.push({ id: "erzak", label: `${groceryPrice(n) === GROCERY_PRICE.pazar ? "Haftalık pazar erzakı" : "Bir haftalık erzak"} (${GROCERY_MEALS} öğün) · ${tl(groceryPrice(n))}` });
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

const cap = (t: string): string => t.charAt(0).toLocaleUpperCase("tr") + t.slice(1);
export const tillOf = (n: Npc): string => (n.job?.kind === "waiter" ? "lokanta" : (n.job?.spot ?? "").replace("w.", "").replace(/2$/, ""));
/** Friends of the house pay a tenth less. */
const KIND_OF: Record<string, "cay" | "yemek"> = { cay: "cay", salep: "cay", yemek: "yemek", corba: "yemek", balik: "yemek", tost: "yemek", sandvic: "yemek", gozleme: "yemek", kofte: "yemek" };
export const priceFor = (n: Npc, item: string, p?: Player, w?: World): number => {
  const price = ITEMS[item].price * (p ? payRate(p) * (n.deal ?? 1) : 1) * (w && allHere() ? street(w, KIND_OF[item] ?? "gida") : 1);
  // whoever owes one a kindness and has been asked for it: a week, a sixth less
  if (w && (p?.un?.ind[n.id] ?? 0) > minuteOf(w)) return Math.max(0.25, q25(price * 0.83));
  return (n.rel.player ?? 0) >= 20 ? Math.max(0.25, q25(price * 0.9)) : p ? q25(price) : price;
};

/** Whether there are still errands to be had today, and whether this shopkeeper is one who gives them. */
export function wantsRunner(w: World, n?: Npc): boolean {
  if (w.player.jobDay === dayOf(minuteOf(w)) && w.player.jobs >= JOBS_PER_DAY) return false;
  return !n || (!!L.PARCEL[tillOf(n)] && runs(w, n) < RUNS_PER_WEEK);
}
function offerJob(w: World, n: Npc, m: number): string {
  const p = w.player,
    day = dayOf(m);
  if (p.errand) return soz(w, rnd(w), L.JOB_BUSY, "JOB_BUSY", n);
  if (p.jobDay !== day) {
    p.jobDay = day;
    p.jobs = 0;
  }
  if (p.jobs >= JOBS_PER_DAY) return soz(w, rnd(w), L.JOB_TIRED, "JOB_TIRED", n);
  if (runs(w, n) >= RUNS_PER_WEEK) return "Bu hafta iki kere koştun bana, sağ olasın. Haftaya yine uğra.";
  // someone who will still be out and about for a while: at work, or settled somewhere
  const pool = w.npcs.filter((x) => {
    if (x.id === n.id || !visible(x) || moving(x) || x.goal) return false;
    if (x.job?.kind === "commute" && x.commuted !== day) return false;
    const a = x.act.type;
    // a tradesman sends a parcel within walking distance, not to the far end of the district
    if (Math.abs(x.x - n.x) + Math.abs(x.y - n.y) > 60) return false;
    return (a === "work" || a === "busk" || a === "tea" || a === "bench" || a === "fish" || a === "watch") && x.act.until - m >= 25;
  });
  if (!pool.length) return soz(w, rnd(w), L.JOB_NONE, "JOB_NONE", n);
  const to = pick(w, pool);
  const dist = Math.abs(to.x - n.x) + Math.abs(to.y - n.y);
  // a runner's tip in 2017: a few lira, more for a longer walk and for someone people trust
  const pay = Math.round((4 + dist * 0.22 + rint(w, 0, 4)) * (p.stats.itibar >= 40 ? 1.15 : 1) * wageRate(p) * glut(w) * 2) / 2;
  p.phone.f[`em:${n.id}`] = week(m) * 10 + runs(w, n) + 1;
  p.errand = { from: n.id, to: to.id, what: L.PARCEL[tillOf(n)], pay, due: m + 120 };
  p.jobs++;
  return pick(w, L.JOB_OFFER).replace("{what}", p.errand.what).replace("{to}", dative(to.title)).replace("{pay}", tl(pay)).replace("{where}", areaName(to.x, to.y));
}

/** Snow on the ground in the morning: a shopkeeper at their counter pays to have the pavement in front cleared. */
export const SHOVEL_MINUTES = 35;
export function canShovel(w: World, n: Npc, m: number): boolean {
  const tod = todOf(m);
  return isWinter(m) && tod >= hm(7) && tod < hm(12) && atWork(n) && n.job?.kind === "vendor" && w.player.met[n.id]?.shovel !== dayOf(m);
}
function shovel(w: World, n: Npc, m: number): string {
  const p = w.player,
    day = dayOf(m),
    met = p.met[n.id];
  if (p.jobDay !== day) {
    p.jobDay = day;
    p.jobs = 0;
  }
  if (p.jobs >= JOBS_PER_DAY) return soz(w, rnd(w), L.JOB_TIRED, "JOB_TIRED", n);
  if (p.energy < 15) return "Hâline bak, kürek seni kaldırmaz. Git bir çay iç, dinlen.";
  const pay = Math.round((10 + rint(w, 0, 5)) * (p.stats.itibar >= 40 ? 1.15 : 1) * wageRate(p) * 2) / 2;
  met.shovel = day;
  p.jobs++;
  p.money = r2(p.money + earn(w, pay));
  p.energy = Math.max(0, p.energy - 12);
  p.done.shovel = (p.done.shovel ?? 0) + 1;
  p.done.shovelAt = m;
  bump(p, "guc", 0.6);
  inch(p, "itibar", 0.8, 55);
  n.rel.player = Math.min(100, (n.rel.player ?? 0) + 4);
  say(w, m, `${p.name}, ${genitive(n.title)} dükkânının önündeki karı kürüyor.`);
  hold(w, "kurek", SHOVEL_MINUTES);
  return `${n.title} küreği uzattı. Yarım saatte kaldırımı açtın; eline ${tl(pay)} sıkıştırdı: "Eksik olma."`;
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
function smallTalk(w: World, n: Npc, m: number): string {
  // twelve of them talk like nobody else, and of the twelve others talk as well (world/edebiyat.ts)
  const own = allHere() && w.player.edeb ? edebSoz(w, n) : "";
  if (own) return own;
  const season = (k: string): string => soz(w, rnd(w), L.SEASON_TALK[k], `SEASON.${k}`, n);
  let key = mood(w, n, m);
  // from 2018 on there is always something about money
  if (level() !== 1 && rnd2(w) < 0.14) return talkOfTheDay(m, rnd2(w)) ?? season(seasonKey(m));
  if (key === "rain" && isWinter(m)) return season("snow");
  // and always something about the street they stand in (world/semt.ts)
  const here = key !== "rain" && allHere() ? semtSoz(w, n) : "";
  if (here) return here;
  const roll = rnd(w),
    working = key.startsWith("work_");
  if ((n.rel.player ?? 0) >= 8 && roll < 0.3 && L.OWN[n.id]) return pick(w, L.OWN[n.id]);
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
  if (p.law.sabika > 0 && rel < 30) talk.push("record");
  if (p.rent.owed && m - p.rent.since > 2 * DAY && n.id !== LANDLORD) talk.push("rentLate");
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
function veda(w: World, n: Npc, m: number): string[] {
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
  // a till emptied in daylight is remembered for a season (sim/caper.ts)
  const robbed = allHere() && (p.isler?.done[id] ?? -1e9) + GRUDGE > day;
  if (robbed) text = KASA.yasak;
  if (id === LANDLORD && p.rent.owed && met.n > 0) text = soz(w, rnd(w), L.RENT_ASK, "RENT_ASK", n).replace("{owed}", tl(p.rent.owed));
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

/** Choose an option in a conversation; what came of it trains the attribute it used. */
export function talkChoose(w: World, optId: string): boolean {
  const p = w.player,
    trace = (): string => JSON.stringify([p.money, p.done, p.met, p.errand, p.rent.owed]),
    before = trace(),
    ok = choose(w, optId);
  // only what came of something teaches: a refused treat or an empty purse does not
  if (ok && trace() !== before) trainTalk(w, optId);
  return ok;
}
function choose(w: World, optId: string): boolean {
  const c = w.convo;
  // what is said without a word stands beside what can be said, not among it
  if (!c || !(optId.startsWith("hal:") ? w.player.mah && c.opts.length > 2 : c.opts.some((o) => o.id === optId))) return false;
  if (optId.startsWith("acilis:")) return openingChoose(w, optId);
  if (optId.startsWith("yol:")) return roadChoose(w, optId);
  if (optId.startsWith("elden:")) {
    const o = w.npcs.find((x) => x.id === c.npc)!;
    c.text = eldenTalk(w, o, optId.slice(6));
    c.turns++;
    // over the thing itself, or on the doorstep, that is all the talk is about
    c.opts = c.ad || c.door ? [...eldenOptions(w, o), { id: "bye", label: c.ad ? "Düşüneyim." : "Görüşürüz." }] : options(w, o, false);
    return true;
  }
  if (optId.startsWith("tanik:")) {
    const o = w.npcs.find((x) => x.id === c.npc)!,
      said = (["kur", "zarf", "mesafe"].includes(optId.slice(6)) || optId.startsWith("tanik:bilgi") ? copTalk : witnessTalk)(w, o, optId.slice(6));
    if (!w.convo) {
      w.toast = { text: said, tick: w.tick };
      return true;
    }
    c.text = said;
    c.turns++;
    c.opts = options(w, o, false);
    return true;
  }
  if (optId.startsWith("hal:")) {
    c.text = wave(w, w.npcs.find((x) => x.id === c.npc)!, optId.slice(4));
    c.turns++;
    return true;
  }
  if (optId.startsWith("sir:")) {
    c.text = secretSay(w, w.npcs.find((x) => x.id === c.npc)!, optId);
    c.turns++;
    c.opts = [{ id: "bye", label: optId.startsWith("sir:iz") ? "(Yürü)" : "Kalsın aramızda." }];
    return true;
  }
  if (/^(?:duy|ev|hob|zan):/.test(optId)) {
    const o = w.npcs.find((x) => x.id === c.npc)!,
      said = optId.startsWith("duy:") ? duyguSay(w, o, optId) : optId.startsWith("ev:") ? evSay(w, o, optId) : optId.startsWith("zan:") ? zanSay(w, o, optId) : hobiSay(w, o, optId);
    if (!w.convo) return true; // a board has been turned round: it is looked at on a page of its own
    c.text = said;
    c.turns++;
    c.opts = options(w, o, false);
    return true;
  }
  if (optId.startsWith("gez:")) {
    // what is on this week is chosen from in the middle of the talk
    const o = w.npcs.find((x) => x.id === c.npc)!,
      said = geziSay(w, o, optId);
    if (said.text) c.text = said.text;
    c.turns++;
    c.opts = said.opts ?? options(w, o, false);
    return true;
  }
  if (optId.startsWith("edeb:")) {
    const o = w.npcs.find((x) => x.id === c.npc)!,
      said = edebSay(w, o, optId);
    if (!w.convo) return true; // it goes on, on a page of its own (sim/dis.ts)
    c.text = said || c.text;
    c.turns++;
    c.opts = options(w, o, false);
    return true;
  }
  if (optId === "huy:soyle") {
    c.text = habitTell(w, w.npcs.find((x) => x.id === c.npc)!);
    c.turns++;
    c.opts = [{ id: "bye", label: "Sağ ol." }];
    return true;
  }
  if (optId === "ara:gir") {
    const o = w.npcs.find((x) => x.id === c.npc)!;
    c.text = araTalk(w, o);
    c.turns++;
    c.opts = options(w, o, false);
    return true;
  }
  if (optId.startsWith("yan:")) {
    const o = w.npcs.find((x) => x.id === c.npc)!;
    c.text = besideTalk(w, o, optId.slice(4));
    c.turns++;
    c.opts = [{ id: "bye", label: w.player.nizam?.yan ? "Gidelim." : "Görüşürüz." }];
    return true;
  }
  if (optId.startsWith("tayfa:") || optId.startsWith("dert:") || optId.startsWith("laf:")) {
    const o = w.npcs.find((x) => x.id === c.npc)!,
      cut = optId.indexOf(":") + 1,
      said = (optId.startsWith("tayfa:") ? crewTalk : optId.startsWith("dert:") ? aimTalk : gossipTalk)(w, o, optId.slice(cut));
    if (!w.convo) return true; // it came to blows
    c.text = said;
    c.turns++;
    c.opts = options(w, o, false);
    return true;
  }
  if (optId.startsWith("misafir:")) {
    const ok = guestChoose(w, optId.slice(8));
    if (ok && w.convo) w.convo.opts = options(w, w.npcs.find((x) => x.id === c.npc)!, false);
    return ok;
  }
  if (optId !== "bye" && storyChoose(w, optId)) return true;
  const n = w.npcs.find((x) => x.id === c.npc)!,
    p = w.player,
    m = minuteOf(w),
    day = dayOf(m),
    met = p.met[c.npc];
  // someone at ease with people is warmed to faster
  const rel = (v: number) => (n.rel.player = Math.min(100, (n.rel.player ?? 0) + v * (1 + p.stats.sosyallik / 200) * charm(p)));
  if (optId === "bye") {
    w.toast = { text: `${n.title}: ${fill(soz(w, rnd(w), (n.rel.player ?? 0) <= -5 && allHere() ? [] : L.BYE, veda(w, n, m), n), w, n)}`, tick: w.tick };
    w.convo = null;
    return true;
  }
  let text = "";
  // talk for its own sake (not business), a glass of tea, a treat: that is a breather
  if (optId === "small" || optId === "news" || optId === "about" || optId === "treat" || optId.startsWith("love:") || (optId.startsWith("buy:") && ITEMS[optId.slice(4)]?.done === "tea")) unwind(p, day);
  const answered = (): void => void (c.asked = [...(c.asked ?? []), optId]);
  // custom is a kindness, a few times a day; a friend is not bought by the glass
  const custom = (): void => {
    const had = n.custom ?? 0;
    n.custom = Math.floor(had / 100) === day ? had + 1 : day * 100 + 1;
    if (n.custom % 100 <= 5) rel(1);
  };
  if (optId === "small") {
    // people warm to whoever asks after them, not to being asked the same thing all morning
    text = smallTalk(w, n, m);
    if (met.small !== day) {
      rel(3);
      bump(p, "sosyallik", 0.4);
      bump(p, "moral", 0.3);
    } else if (met.again !== day) {
      rel(0.5);
      met.again = day;
    }
    met.small = day;
    answered();
  } else if (optId === "news") {
    const item = [...w.feed].reverse().find((f) => m - f.m < 240 && f.m > met.news && !f.text.includes(n.title)),
      heard = hear(w, n);
    if (heard) text = soz(w, rnd(w), L.NEWS_LEAD, "NEWS_LEAD", n) + (allHere() ? edebHaber(w, n, heard) : heard);
    else if (item) {
      text = soz(w, rnd(w), L.NEWS_LEAD, "NEWS_LEAD", n) + item.text;
      met.news = item.m;
    } else {
      text = pick(w, L.LORE);
      answered(); // nothing new to tell
    }
    if (heard || item || met.lore !== day) rel(1);
    if (!heard && !item) met.lore = day;
  } else if (optId === "kadro") {
    const post = postAt(w, n.id);
    text = post ? `"${post.card}" ${apply(w, post.id)}` : `"Doldu" dedi ${n.title}.`;
  } else if (optId === "numara") {
    text = takeNumber(w, n);
    rel(1);
  } else if (optId === "about") {
    const need = [0, 8, 20][met.facts],
      bio = L.BIO[n.id];
    if (bio && met.facts < 3 && (n.rel.player ?? 0) >= need) {
      text = bio[met.facts++];
      rel(2);
    } else {
      text = soz(w, rnd(w), L.NO_MORE, "NO_MORE", n);
      answered();
    }
  } else if (optId.startsWith("love:")) {
    text = loveAct(w, n, optId);
  } else if (optId === "job") {
    text = offerJob(w, n, m);
    if (!p.errand && !wantsRunner(w, n)) answered(); // nothing more to be had here this week
  } else if (optId === "pazarIs") {
    const said = helpAtMarket(w, n);
    if (p.held === "pazar") {
      w.toast = { text: said, tick: w.tick };
      return true;
    }
    text = said;
  } else if (optId === "erzak") {
    text = buyGroceries(w, n);
    custom();
  } else if (optId === "tkm") {
    tkmBasla(w, n.id);
    return true;
  } else if (optId === "mama") {
    text = buyMama(w);
    custom();
  } else if (optId === "shovel") {
    const said = shovel(w, n, m);
    if (p.held === "kurek") {
      w.toast = { text: said, tick: w.tick };
      return true;
    }
    text = said;
  } else if (optId === "give" && !p.errand) {
    text = `"Ben de onu bekliyordum" dedi ${n.title}, "ama vakti geçti. Başkasıyla geldi."`; // it ran out while the two were talking
  } else if (optId === "give") {
    const e = p.errand!,
      from = w.npcs.find((x) => x.id === e.from)!;
    p.money = r2(p.money + earn(w, e.pay));
    p.errand = null;
    oddDone(w);
    p.done.errand = (p.done.errand ?? 0) + 1;
    inch(p, "itibar", 1.5, 55);
    bump(p, "guc", 0.2);
    inch(p, "taninirlik", 0.3, 60);
    rel(5);
    from.rel.player = Math.min(100, (from.rel.player ?? 0) + 3);
    text = soz(w, rnd(w), L.GIVE_OK, "GIVE_OK", n).replace("{from}", from.title);
    say(w, m, `${p.name}, ${from.title} adına ${dative(n.title)} ${e.what} ulaştırdı.`);
  } else if (optId === "sell") {
    const pay = p.fish * FISH_PRICE;
    p.money = r2(p.money + earn(w, pay));
    p.done.fishSold = (p.done.fishSold ?? 0) + p.fish;
    p.fish = 0;
    rel(2);
    text = soz(w, rnd(w), L.FISH_SOLD, "FISH_SOLD", n).replace("{pay}", tl(pay));
  } else if (optId === "treat") {
    const price = ITEMS.cay.price;
    if (met.treat === day) text = soz(w, rnd(w), L.TREAT_AGAIN, "TREAT_AGAIN", n);
    else if (p.money < price) text = soz(w, rnd(w), L.BUY_POOR, "BUY_POOR", n);
    else {
      p.money -= price;
      w.tills.cay = (w.tills.cay ?? 0) + price;
      met.treat = day;
      p.done.treat = (p.done.treat ?? 0) + 1;
      bump(p, "sosyallik", 1);
      inch(p, "itibar", 0.5, 60);
      bump(p, "moral", 0.5);
      rel(6);
      text = soz(w, rnd(w), L.TREAT_OK, "TREAT_OK", n);
    }
  } else if (optId === "rent") {
    const month = Math.min(p.rent.owed, p.home.rent || p.rent.owed);
    if (p.money < month) text = soz(w, rnd(w), L.RENT_POOR, "RENT_POOR", n);
    else {
      // paid within two days of the 1st counts as paid on time
      bump(p, "itibar", m - p.rent.since <= 2 * DAY ? 2 : 0.5);
      p.money = r2(p.money - month);
      p.rent.owed = r2(p.rent.owed - month);
      p.rent.since = m;
      p.done.rent = (p.done.rent ?? 0) + 1;
      n.money += month;
      rel(4);
      text = soz(w, rnd(w), L.RENT_PAID, "RENT_PAID", n);
    }
  } else if (optId.startsWith("buy:")) {
    const item = { ...ITEMS[optId.slice(4)], price: priceFor(n, optId.slice(4), p, w) };
    if (p.money < item.price) text = soz(w, rnd(w), L.BUY_POOR, "BUY_POOR", n);
    else {
      p.money -= item.price;
      p.hunger = Math.max(0, p.hunger + item.hunger);
      const woke = pep(p, item.energy, day);
      p.energy = Math.min(100, p.energy + woke);
      p.done[item.done] = (p.done[item.done] ?? 0) + 1;
      w.tills[tillOf(n)] = (w.tills[tillOf(n)] ?? 0) + item.price;
      if (allHere()) icti(w, optId.slice(4));
      text = soz(w, rnd(w), L.BUY_OK, "BUY_OK", n);
      if (item.done === "tea" && !woke) text += " Ama bugün içtiğin çay seni ayıltmıyor artık; uykunun yerini tutmaz.";
      // something hot takes the chill off
      if (item.warm && (p.cold ?? 0) > 0) {
        const was = p.cold!;
        p.cold = Math.max(0, was - item.warm);
        if (was >= 20) text += " Sıcacık; içine bir ateş düştü.";
      }
      if (allHere()) text += edebSatis(w, n, optId.slice(4));
      custom();
    }
  }
  c.text = fill(text, w, n);
  c.turns++;
  c.opts = options(w, n, false);
  openingAfter(w, optId);
  return true;
}

export function talkEnd(w: World): void {
  w.convo = null;
}
