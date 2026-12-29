// Each minute of the player's day, from sleep and meals to shifts, rent and moving house.
import { semtOf } from "../world/areas/index.ts";
import { kirasi } from "./family/tasinma.ts";
import { genitive } from "../core/suffix.ts";
import { tramArrive, tramMinute } from "./street/tram.ts";
import { isWinter } from "../core/season.ts";
import type { Player, World } from "../core/types.ts";
import { rnd, rint2, pick } from "../core/rng.ts";
import { DAY, dayOf, hm, nextMonthStart, todOf } from "../core/time.ts";
import { r2, tl } from "../core/money.ts";
import { bump, WEARY_DAYS } from "./stats.ts";
import { grit as willGrit, tireRate, train } from "./rpg.ts";
import { workOver } from "./work/career.ts";
import { classOver } from "./work/school.ts";
import { shopShut } from "./work/shop.ts";
import { serviceOver } from "./work/service.ts";
import { hold } from "./body/vice.ts";
import { karakol } from "./crime/karakol.ts";
import { satDown } from "./work/orders.ts";
import { coldNight, heated, winterAwake } from "./time/winter.ts";
import { rentalNow } from "./family/life.ts";
import { FIRST, SPOTS, areaName, venueAt, buildingById } from "../world/district.ts";
import { isRaining, say } from "./people/npc.ts";
import { shiftOver, text as sms } from "./phone.ts";
import { homeComfort, houseDone, packUp } from "./family/house.ts";
import { coldRate, wearMinute } from "./body/wear.ts";
import { clothDone, mendDone } from "./money/trade.ts";
import { homeAgain, thereMinute } from "./family/family.ts";
import { mateRent } from "./family/household.ts";
import { nightOf } from "./body/age.ts";
import { yatiDakika, yatiSabah } from "./play/ada.ts";
import { powerOn, waterOn } from "./money/bills.ts";
import { yolOver } from "./play/yol.ts";
import { allHere } from "../core/late.ts";
import { sabah, sozAt } from "./people/ses.ts";
import { oranin } from "./people/yerel.ts";
import { roomOver } from "./street/quarter.ts";
import { gate } from "./crime/jail.ts";
import { taburcu } from "./body/fate.ts";
import { homeId } from "./movement.ts";

export const BUCKET = 8;
export const LANDLORD = "sukran";
/** Whoever the rent goes to: Şükran Hanım, or whoever the rooms belong to in the quarter one lives in. */
export function evSahibi(w: World): string {
  const id = w.player.home.semt;
  if (!id) return LANDLORD;
  const own = semtOf(id)?.evSahibi;
  if (own && w.npcs.some((n) => n.id === own)) return own;
  return w.npcs.filter((n) => n.area === id).sort((a, b) => b.age - a.age)[0]?.id ?? LANDLORD;
}
export const sahip = (w: World): string => (w.player.home.semt ? (w.npcs.find((n) => n.id === evSahibi(w))?.title ?? "Ev sahibin") : "Şükran Hanım");
const CATCH = ["Bir istavrit", "Bir çinekop", "Bir izmarit", "Bir kefal", "Bir istavrit"];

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

/** Away from Daramcık every way out says where it leads: to the desk of the station here, to another stop of this quarter ("burada"), or home (FIRST). The engine need not infer a journey from the distance to that door. */
export function playerMinute(w: World, m: number): "karakol" | "burada" | typeof FIRST | void {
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
    else if (p.held === "yati") yatiDakika(w, m);
    if (p.held === "tramvay") tramMinute(w, m);
    if (m >= p.sleepUntil && p.held === "yati") {
      p.sleepUntil = 0;
      p.held = null;
      w.toast = { text: yatiSabah(w), tick: w.tick };
      return;
    }
    if (m >= p.sleepUntil && p.held === "tramvay") {
      w.toast = { text: tramArrive(w), tick: w.tick };
      p.sleepUntil = 0;
      p.held = null;
      return "burada";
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
      return FIRST;
    }
    if (m >= p.sleepUntil && p.held === "uzak") {
      p.sleepUntil = 0;
      p.held = null;
      [p.x, p.y, p.fx, p.fy] = [25.5, 28.5, 0, -1]; // home by the same ferry
      if (p.yol?.at) [p.x, p.y, p.fx, p.fy] = [119.2, 10.6, 0, 1]; // out of the shuttle, where one got in
      w.toast = { text: p.yol?.at ? yolOver(w) : (p.house.laf ?? "Döndün."), tick: w.tick };
      delete p.house.laf;
      return FIRST;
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
    if (m >= p.sleepUntil && p.held === "yolda") {
      // got off: where, has been said already (sim/gecis.ts)
      p.sleepUntil = 0;
      p.held = null;
      return;
    }
    if (m >= p.sleepUntil) {
      if (p.held === "cezaevi" || p.held === "nezaret") p.done.freedAt = m;
      const met = p.held === "cezaevi" && allHere() ? gate(w) : "";
      w.toast = { text: p.held === "cezaevi" ? met || "Tahliye oldun. Kapı arkandan kapandı; dışarıda hayat sensiz devam etmiş." : p.held === "tutuklu" ? "Duruşma günü geldi; seni adliyeye götürüyorlar." : p.held === "nezaret" ? "Serbest bırakıldın. Mahalle seni bıraktığın gibi değil." : p.held === "hastane" ? "Taburcu oldun; hastane karşıda, vapurla döndün. Bu sefer ucuz atlattın." : p.held === "kurek" ? "Kaldırım tertemiz. Sırtın tutuldu ama terledin; ayaz bir süre işlemez." : p.held === "yemek" ? "Karnın doydu, bulaşık sonraya." : p.held === "hamam" ? "Hamamdan çıktın; tertemiz, yumuşacık, uykulu." : p.held === "halisaha" ? "Maç bitti. Bacakların titriyor ama yüzün gülüyor." : p.held === "idman" ? "İdman bitti. Ter içindesin; kolların ağır, kafan hafif." : p.held === "okey" ? sozAt(w, m, undefined, ["Masadan kalktın. Kulağında hâlâ taş sesi."], "OKEY") : p.held === "pazar" ? "Öğle oldu; tezgâhı sahibine bıraktın. Sesin kısılmış ama cebin dolu." : p.held === "kacis" ? "Döndün. Motor soğudu, sokak da: kimse sana bakmıyor." : p.held === "sinav" ? "Sınavdan çıktın. Kapıda herkes aynı soruyu birbirine soruyor." : "Sokağa geri döndün.", tick: w.tick };
      if (p.held === "dugun" && p.love.stage === 4 && p.sleepUntil === p.love.since + 60) {
        const spouse = w.npcs.find((n) => n.id === p.love.who);
        if (spouse) w.toast.text = `İmzalar atıldı. ${spouse.title} ile artık evlisiniz.`;
      }
      if (p.held === "kaldirim") woken(w);
      const custody = p.held === "nezaret" || p.held === "tutuklu" || p.held === "cezaevi",
        station = custody ? karakol(w.place) : undefined,
        out = station ? [station.x, station.y] : LET_OUT[p.held!];
      if (p.held === "nezaret" && station?.cikis) w.toast.text = station.cikis;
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
      if (w.place && custody && out) return station ? "karakol" : FIRST;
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
    if (before < 45 && p.cold >= 45) w.toast = { text: oranin(w, "İliklerine kadar üşüdün. Bir çay ocağına, bir dükkâna gir; ısın."), tick: w.tick };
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
    w.toast = { text: p.fish >= BUCKET ? `Kova doldu (${p.fish}). ${w.place ? "Bir balıkçı" : "Kaptan'ın"} tezgâhına götür.` : sozAt(w, m, undefined, ["{b} çektin! Kovada {k} balık var."], "TUTTU").replace(/\{b\}/, (_, at: number) => (at ? pick(w, CATCH).toLocaleLowerCase("tr") : pick(w, CATCH))).replace("{k}", String(p.fish)), tick: w.tick };
  }
  const e = p.errand;
  if (e && m > e.due) {
    const from = w.npcs.find((x) => x.id === e.from)!;
    from.rel.player = Math.max(0, (from.rel.player ?? 0) - 3);
    bump(p, "itibar", -2);
    p.errand = null;
    w.toast = { text: `Geç kaldın: ${from.title} işi başkasına verdi.`, tick: w.tick };
    if (w.place) sms(w, from.id, "Paketi bekledik, gelmedin. İşi başkasına verdim.", { kind: "bilgi" }); // (on the road a word in passing is lost)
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
      say(w, m, `Ayın biri, kira günü: ${sahip(w)} aylık kirayı bekliyor (${tl(p.home.rent)}).`);
      const months = Math.round(p.rent.owed / p.home.rent);
      if (months === 2) sms(w, evSahibi(w), "Evladım iki kira oldu. Ben de o parayla geçiniyorum. Üçüncüsü de böyle geçerse kilidi değiştiririm, kusura bakma.");
      if (months >= 3) evict(w, m);
    }
  } else if (p.rent.owed && m - p.rent.since === 2 * DAY) {
    const lord = w.npcs.find((x) => x.id === evSahibi(w))!;
    lord.rel.player = Math.max(0, (lord.rel.player ?? 0) - 6);
    bump(p, "itibar", -4);
    say(w, m, `${sahip(w)} kirasını hâlâ alamamış; apartmanda konuşuluyor.`);
  }
}
/** Out of the rooms one lived in and into others that are to let: the boxes go along, and whoever was inside stands at the door. */
export function moveOver(w: World, tier: number, m: number): void {
  const p = w.player,
    inside = venueAt(p.x, p.y)?.id === homeId(w),
    door = buildingById(homeId(w)).door!.out;
  if (!p.held && p.seat) {
    delete w.spots[p.seat];
    p.seat = null;
  }
  packUp(w);
  p.home = { kind: "kira", tier, rent: p.home.semt ? kirasi(w, tier, p.home.semt) : rentalNow(w, tier), prop: null, since: m, ...(p.home.semt ? { semt: p.home.semt } : {}) };
  if (inside && !p.held) {
    p.sleepUntil = 0;
    [p.x, p.y] = [door[0] + 0.5, door[1] + 0.5];
  }
}
/** Three rents behind: the lock is changed, the debt goes to the enforcement office, and there is a cellar for whoever has nowhere. */
function evict(w: World, m: number): void {
  const p = w.player,
    lord = w.npcs.find((x) => x.id === evSahibi(w))!,
    debt = p.rent.owed;
  if (p.fin.icra) p.fin.icra.debt = r2(p.fin.icra.debt + debt);
  else p.fin.icra = { debt, since: m, stage: 1 };
  p.rent.owed = 0;
  p.done.evicted = (p.done.evicted ?? 0) + 1;
  lord.rel.player = Math.max(-100, (lord.rel.player ?? 0) - 30);
  bump(p, "itibar", -10);
  bump(p, "moral", -10);
  if (p.home.tier !== 0) moveOver(w, 0, m);
  say(w, m, `${sahip(w)}, üç aydır kirasını alamadığı ${genitive(p.name)} kilidini değiştirmiş.`);
  sms(w, evSahibi(w), `Kilidi değiştirdim evladım. Eşyaların kutularda. Borcun ${tl(debt)}, icraya verdim; içim yanarak verdim.`);
  w.toast = { text: `Kapının kilidi değişmiş. ${tl(debt)} kira borcun icrada; eşyaların kutularla bodrum kata indi. Orası ayda ${tl(p.home.rent)}.`, tick: w.tick };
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
