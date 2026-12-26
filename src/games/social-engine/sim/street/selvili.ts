import { islandi } from "../body/govde.ts";
import { allHere } from "../../core/late.ts";
import { kendince } from "../family/ev.ts";
import type { Npc, World } from "../../core/types.ts";
import { DAY, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { rint } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { isWinter } from "../../core/season.ts";
import { bump, inch, unwind } from "../stats.ts";
import { hold } from "../body/vice.ts";
import { payRate, train, wageRate } from "../rpg.ts";
import { street } from "../work/shop.ts";
import { attendMeeting, meetingOpen } from "../people/story.ts";
import { joinGame, say, isRaining } from "../people/npc.ts";
import type { View } from "../money/finance.ts";
import { COAL_MAX, hasFlu, heatingSeason, usesStove } from "../time/winter.ts";
import { waterOn } from "../money/bills.ts";

// Selvili, the quarter past the mosque: the Tuesday market and the groceries a household cooks from,
// the old double bath-house, the headman's office and its small mercies, and the five-a-side pitch.

/** Market day: Tuesday (Monday is 0). */
export const MARKET_DAY = 1;
export const marketOpen = (m: number): boolean => dowOf(m) === MARKET_DAY && todOf(m) >= hm(7, 30) && todOf(m) < hm(18);

// ---- groceries and the stove at home ---------------------------------------------------------
/** A week's groceries: seven home-cooked meals. Cheaper at the market than at the corner shop. */
export const GROCERY_MEALS = 7;
export const GROCERY_PRICE = { pazar: 24, bakkal: 35 };
export const GROCERY_MAX = 21;
/** A home-cooked meal: as filling as the day's dish at the lokanta, for a fraction of its price. */
export const COOKED = { hunger: -62, energy: 3, minutes: 25 };

/** Which counter sells a week's groceries, and at what price: the market traders, and the corner shop. */
export function groceryPrice(n: Npc): number {
  const spot = n.job?.spot ?? "";
  if (spot === "w.pazar1" || spot === "w.pazar3") return GROCERY_PRICE.pazar;
  if (spot.startsWith("w.bakkal")) return GROCERY_PRICE.bakkal;
  return 0;
}
export function buyGroceries(w: World, n: Npc): string {
  const p = w.player,
    price = r2(groceryPrice(n) * payRate(p) * street(w, "gida")),
    have = p.inv.erzak ?? 0;
  if (!price) return "Burada erzak satılmıyor.";
  if (have + GROCERY_MEALS > GROCERY_MAX) return "Dolabın dolu; önce elindekini pişir.";
  if (p.money < price) return "Paran çıkışmıyor galiba; sonra gel, konuşuruz.";
  p.money = r2(p.money - price);
  p.inv.erzak = have + GROCERY_MEALS;
  const till = groceryPrice(n) === GROCERY_PRICE.pazar ? "pazar" : "bakkal";
  w.tills[till] = (w.tills[till] ?? 0) + price;
  p.done.groceries = (p.done.groceries ?? 0) + 1;
  return till === "pazar"
    ? `Fileni doldurdum: bulgur, mercimek, domates, biraz peynir, bir paket makarna. Bir haftaya yeter, afiyet olsun. (${GROCERY_MEALS} öğünlük erzak)`
    : `Al bakalım: pirinç, salça, yumurta, bir kalıp peynir. Pazardan pahalı ama kapında. (${GROCERY_MEALS} öğünlük erzak)`;
}

/** Cook a meal at the stove at home. */
export function cook(w: World): string {
  const p = w.player,
    m = minuteOf(w);
  if (!(p.inv.erzak ?? 0)) return "Dolap boş; pazardan ya da bakkaldan erzak al.";
  if (!waterOn(p)) return "Tencere hazır, su yok. Musluk sana bakıyor.";
  p.inv.erzak!--;
  if (!p.inv.erzak) delete p.inv.erzak;
  p.hunger = Math.max(0, p.hunger + COOKED.hunger);
  p.energy = Math.min(100, p.energy + COOKED.energy);
  p.done.cooked = (p.done.cooked ?? 0) + 1;
  p.done.ate = (p.done.ate ?? 0) + 1;
  bump(p, "moral", 1.5);
  train(w, "irade", 1); // a pot on the stove instead of the lokanta: thrift is a kind of will
  if (isWinter(m)) p.cold = 0;
  const own = allHere() ? kendince(w) : "";
  hold(w, "yemek", COOKED.minutes);
  if (own) return own;
  return `Ocakta bir tencere ${["mercimek çorbası", "bulgur pilavı", "menemen", "taze fasulye", "makarna"][dayOf(m) % 5]} pişirdin. Ev yemeği gibisi yok.`;
}

// ---- a morning's work at the market ----------------------------------------------------------
/** A market trader takes on a hand to set up, carry crates and serve the morning rush: four hours, paid at noon. */
export const MARKET_HAND = { pay: 40, minutes: 240, energy: 20 };
export const canHelpAtMarket = (n: Npc, m: number): boolean =>
  dowOf(m) === MARKET_DAY && todOf(m) >= hm(7, 30) && todOf(m) < hm(10) && (n.job?.spot ?? "").startsWith("w.pazar");
export function helpAtMarket(w: World, n: Npc): string {
  const p = w.player,
    m = minuteOf(w),
    day = dayOf(m);
  if (!canHelpAtMarket(n, m)) return "Bugünlük adam aldım, sağ ol.";
  if (p.done.marketDay === day) return "Bugün bir tezgâhta çalıştın zaten; yarın değil, haftaya.";
  if (p.energy < 30) return "Bu hâlinle kasa taşıyamazsın; dinlen, haftaya gel.";
  p.done.marketDay = day;
  p.done.marketWork = (p.done.marketWork ?? 0) + 1;
  p.energy = Math.max(0, p.energy - MARKET_HAND.energy);
  const pay = r2(MARKET_HAND.pay * wageRate(p));
  p.money = r2(p.money + pay);
  bump(p, "guc", 0.8);
  bump(p, "taninirlik", 0.6);
  n.rel.player = Math.min(100, (n.rel.player ?? 0) + 5);
  say(w, m, `${p.name} bu sabah Salı pazarında ${n.title} ile tezgâh başında.`);
  hold(w, "pazar", MARKET_HAND.minutes);
  return `${n.title} önlüğü uzattı. Kasaları indirdin, tartıyı kurdun, öğlene kadar bağırdın. Eline ${tl(pay)} ve bir torba domates tutuşturdu.`;
}

// ---- the bath-house ------------------------------------------------------------------------
export const BATH = { yikan: { price: 30, minutes: 60, moral: 4, health: 1, energy: 8 }, kese: { price: 55, minutes: 85, moral: 7, health: 2, energy: 12 } };
export const bathOpen = (m: number): boolean => todOf(m) >= hm(8) && todOf(m) < hm(21);

function bathe(w: World, kind: "yikan" | "kese"): string {
  const p = w.player,
    m = minuteOf(w),
    b = BATH[kind];
  if (!bathOpen(m)) return "Hamam kapalı; sabah sekizden akşam dokuza kadar açık.";
  if (p.money < b.price) return `${kind === "kese" ? "Kese köpük" : "Hamam"} ${tl(b.price)}; paran yetmiyor.`;
  if (allHere()) islandi(w);
  p.money = r2(p.money - b.price);
  w.tills.hamam = (w.tills.hamam ?? 0) + b.price;
  p.cold = 0;
  p.energy = Math.min(100, p.energy + b.energy);
  bump(p, "moral", b.moral);
  bump(p, "saglik", b.health);
  p.done.hamam = (p.done.hamam ?? 0) + 1;
  unwind(p, dayOf(m));
  // sweating it out: a flu goes a day sooner
  let flu = "";
  if (hasFlu(p, m)) {
    p.body.flu = Math.max(m + b.minutes + 60, p.body.flu! - DAY);
    flu = " Göğsün açıldı, ateşin düştü; grip bir gün erken geçecek.";
  }
  hold(w, "hamam", b.minutes);
  return (kind === "kese" ? "Göbek taşında terledin, Gülsüm Abla'nın tellağı keseyi bir attı, köpüğe boğdu. Hafifledin." : "Kurnanın başında sıcak suyu döktün, göbek taşında uzandın. İçin ısındı.") + flu;
}

// ---- the headman's office --------------------------------------------------------------------
export const AID = { cash: 150, coal: 250, poor: 400, poorCoal: 1200 };
export const officeOpen = (m: number): boolean => dowOf(m) < 5 && todOf(m) >= hm(9) && todOf(m) < hm(17);
const monthKey = (m: number): number => {
  const { y, mo } = dateOf(m);
  return y * 12 + mo;
};
/** The winter a minute belongs to, named by the year it starts in (November 2017 – March 2018 is 2017). */
const winterKey = (m: number): number => {
  const { y, mo } = dateOf(m);
  return mo >= 11 ? y : y - 1;
};
const weekKey = (m: number): number => Math.floor((dayOf(m) + 1) / 7);

function headman(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    purse = p.money + p.fin.bank;
  if (!officeOpen(m)) return "Muhtarlık hafta içi 09:00–17:00 açık.";
  if (id === "cay") {
    if (p.done.muhtarWeek === weekKey(m)) return "Bu hafta oturdunuz; Muhtar Necdet'in önünde bekleyen var.";
    p.done.muhtarWeek = weekKey(m);
    bump(p, "nufuz", 0.8);
    inch(p, "itibar", 0.3, 70);
    bump(p, "sosyallik", 0.3);
    const n = w.npcs.find((x) => x.id === "necdet");
    if (n) n.rel.player = Math.min(100, (n.rel.player ?? 0) + 3);
    return "Muhtar Necdet iki çay söyledi; mahallenin derdini, belediyenin kulağının ağırlığını konuştunuz. “Bir işin olursa kapım açık.”";
  }
  if (id === "yardim") {
    if (purse >= AID.poor) return `Yardım, eli dar olana (cebi ve hesabı ${tl(AID.poor)}'ün altında olana) verilir.`;
    if (p.done.aidMonth === monthKey(m)) return "Bu ayın yardımını aldın; gelecek ay yeniden başvur.";
    p.done.aidMonth = monthKey(m);
    p.money = r2(p.money + AID.cash);
    p.done.aid = (p.done.aid ?? 0) + 1;
    return `Dilekçeni yazdık, vakfa bildirdik. Bu aylık ${tl(AID.cash)} nakit yardım çıktı; utanılacak bir şey yok, herkesin başına gelir.`;
  }
  if (id === "komur") {
    if (!heatingSeason(m)) return "Kömür yardımı kasımla başlar.";
    if (!usesStove(p)) return "Kömür yardımı sobalı evlere veriliyor.";
    if (purse >= AID.poorCoal) return "Kömür yardımı ihtiyacı olana; senin durumun buna uymuyor.";
    if (p.done.coalAid === winterKey(m)) return "Bu kışın kömür yardımını aldın.";
    p.done.coalAid = winterKey(m);
    p.coal = Math.min(COAL_MAX, (p.coal ?? 0) + AID.coal);
    return `Belediyenin kömür yardımı listesine yazıldın; ${AID.coal} kg kömür yarın değil bugün kapında. Muhtar “sağlıcakla ısın” dedi.`;
  }
  return "Bu işlem burada yapılmıyor.";
}

// ---- the five-a-side pitch -----------------------------------------------------------------------
export const PITCH = { price: 15, minutes: 75, energy: 25, minEnergy: 30 };
/** Evenings under the floodlights; not on snow. */
export const pitchOpen = (w: World, m: number): boolean => todOf(m) >= hm(18) && todOf(m) < hm(23, 30) && !(isWinter(m) && isRaining(w, m));

function football(w: World): string {
  const p = w.player,
    m = minuteOf(w);
  if (!pitchOpen(w, m)) return todOf(m) >= hm(18) && todOf(m) < hm(23, 30) ? "Saha karla kaplı; bu akşam maç yok." : "Maçlar akşam altıdan sonra; ışıklar yanınca gel.";
  if (p.energy < PITCH.minEnergy) return "Bu yorgunlukla doksan dakika değil, beş dakika koşamazsın. Önce dinlen.";
  if (p.money < PITCH.price) return `Adam başı ${tl(PITCH.price)}; paran yetmiyor.`;
  p.money = r2(p.money - PITCH.price);
  w.tills.saha = (w.tills.saha ?? 0) + PITCH.price;
  p.energy = Math.max(0, p.energy - PITCH.energy);
  p.hunger = Math.min(100, p.hunger + 8);
  bump(p, "guc", 1.2);
  bump(p, "moral", 5);
  bump(p, "sosyallik", 0.8);
  p.done.halisaha = (p.done.halisaha ?? 0) + 1;
  unwind(p, dayOf(m));
  // the regulars who are about come over for the game; whoever plays with you warms to you
  for (const n of w.npcs) if (n.hobbies.includes("halisaha")) joinGame(w, n, PITCH.minutes);
  const mates = w.npcs.filter((n) => n.act.type === "play" || n.goal?.type === "play").slice(0, 7);
  for (const n of mates) n.rel.player = Math.min(100, (n.rel.player ?? 0) + 3);
  // and onto the pitch with them
  p.x = 111.5;
  p.y = 18.5;
  const goals = rint(w, 0, 3);
  say(w, m, `${p.name} akşam Selvili'deki maçta ${goals ? `${goals} gol attı` : "kalede döktürdü"}.`);
  hold(w, "halisaha", PITCH.minutes);
  return goals ? `Işıklar altında yetmiş beş dakika koştun; ${goals} gol attın. Maç sonu çaylar Erkan'dan.` : "Gol atamadın ama kaleye geçtiğinde iki penaltı çıkardın; herkes sırtını sıvazladı.";
}

/** By day the pitch is empty: laps, push-ups, the heavy bag Erkan hung on the fence. */
export const DRILL = { from: hm(7), to: hm(17, 30), minutes: 40, energy: 22, minEnergy: 35 };
function drill(w: World): string {
  const p = w.player,
    m = minuteOf(w),
    day = dayOf(m);
  if (todOf(m) < DRILL.from || todOf(m) >= DRILL.to) return "İdman gündüz yapılır; akşam saha maçlara ayrılmış.";
  if (isWinter(m) && isRaining(w, m)) return "Saha karla kaplı.";
  if (p.done.idmanDay === day) return "Bugün idmanını yaptın; kasların yarını bekliyor.";
  if (p.energy < DRILL.minEnergy) return "Bu yorgunlukla idman olmaz; önce dinlen.";
  p.done.idmanDay = day;
  p.done.idman = (p.done.idman ?? 0) + 1;
  p.energy = Math.max(0, p.energy - DRILL.energy);
  p.hunger = Math.min(100, p.hunger + 6);
  bump(p, "guc", 1);
  bump(p, "moral", 2);
  train(w, "beden", 14);
  train(w, "irade", 2);
  unwind(p, day);
  p.x = 111.5;
  p.y = 18.5;
  hold(w, "idman", DRILL.minutes);
  return "On tur koştun, şınav çektin, tele asılı kum torbasına yumruk salladın. Nefesin açıldı.";
}

// ---- counters ----------------------------------------------------------------------------------
export const SELVILI = new Set(["hamam", "muhtar", "halisaha"]);
const pocket = (w: World): [string, string][] => [["Cebindeki", tl(w.player.money)]];

export function selviliView(w: World, svc: string): View {
  const p = w.player,
    m = minuteOf(w);
  if (svc === "hamam") {
    const open = bathOpen(m);
    return {
      title: "Selvili Çifte Hamamı",
      sub: "Erkekler ve kadınlar kısmı ayrı; her gün 08:00–21:00. Natır Gülsüm Abla.",
      lines: [...pocket(w), ["Üşüme", (p.cold ?? 0) >= 45 ? "iliklerine kadar" : (p.cold ?? 0) > 0 ? "biraz" : "yok"]],
      closed: open ? undefined : "Kapalı",
      groups: open
        ? [{
            title: "Kurna başı",
            note: "Sıcak, soğuğu iliklerinden söker; moral verir, yorgunluğu alır. Gripken terlemek iyileşmeyi bir gün öne çeker.",
            actions: [
              { id: "yikan", label: `Yıkan · ${tl(BATH.yikan.price)} · 1 saat`, off: p.money < BATH.yikan.price ? "paran yetmiyor" : undefined },
              { id: "kese", label: `Kese köpük · ${tl(BATH.kese.price)} · 1,5 saat`, off: p.money < BATH.kese.price ? "paran yetmiyor" : undefined },
            ],
          }]
        : [],
    };
  }
  if (svc === "muhtar") {
    const open = officeOpen(m),
      meeting = meetingOpen(m),
      meets = p.story.hasan?.f.meets ?? 0;
    const lower = { title: "Alt kat · perşembe toplantısı", note: `Perşembe akşamları 20:00–21:30. Bir alışkanlıktan kurtulmak isteyenler halka olur, konuşur. Gitmek isteği azaltır, iradeyi büyütür.${meets ? ` Şimdiye kadar ${meets} kez geldin.` : ""}`, actions: [{ id: "toplanti", label: "Toplantıya katıl", off: meeting ? undefined : "perşembe 20:00" }] };
    return {
      title: "Selvili Muhtarlığı",
      sub: "Muhtar Necdet Yalçın. Hafta içi 09:00–17:00. Perşembe akşamları alt katta toplantı var.",
      lines: [...pocket(w), ["Bankadaki", tl(p.fin.bank)]],
      closed: open || meeting ? undefined : "Kapalı",
      groups: meeting
        ? [lower]
        : open
        ? [
            { title: "Muhtarla", note: "Haftada bir uğrayıp mahallenin derdini konuşan, dairelerde de sözü geçen biri olur.", actions: [{ id: "cay", label: "Bir çay iç, mahalleyi konuş" }] },
            {
              title: "Yardım",
              note: `Eli dar olana (cebi ve hesabı ${tl(AID.poor)}'ün altında) ayda bir ${tl(AID.cash)} nakit; kışın sobalı evde oturup ${tl(AID.poorCoal)}'den azı olana bir kez ${AID.coal} kg kömür.`,
              actions: [{ id: "yardim", label: `Nakit yardım başvurusu · ${tl(AID.cash)}` }, { id: "komur", label: `Kömür yardımı · ${AID.coal} kg`, off: heatingSeason(m) ? undefined : "kasımla başlar" }],
            },
            lower,
          ]
        : [lower],
    };
  }
  const open = pitchOpen(w, m),
    byDay = todOf(m) >= DRILL.from && todOf(m) < DRILL.to;
  const drillGroup = { title: "İdman", note: `Gündüz saha boş: koşu, şınav, kum torbası. ${DRILL.minutes} dakika sürer, günde bir kez; Beden'i en hızlı büyüten şey bu.`, actions: [{ id: "idman", label: "İdman yap", off: !byDay ? "gündüz" : p.done.idmanDay === dayOf(m) ? "bugün yaptın" : p.energy < DRILL.minEnergy ? "çok yorgunsun" : undefined }] };
  return {
    title: "Selvili Halı Saha",
    sub: "Işıklı suni çim; akşam 18:00'den gece yarısına kadar maç, gündüz idman. İşletmeci Erkan.",
    lines: [...pocket(w), ["Enerji", `${Math.round(p.energy)}/100`]],
    closed: open || byDay ? undefined : todOf(m) >= hm(18) && todOf(m) < hm(23, 30) ? "Saha karla kaplı" : "Maçlar akşam başlar",
    groups: open
      ? [{ title: "Maç", note: "Yetmiş beş dakika koşarsın: güç ve moral kazanır, enerjin düşer, birlikte oynadıklarınla kaynaşırsın.", actions: [{ id: "mac", label: `Maça katıl · ${tl(PITCH.price)}`, off: p.energy < PITCH.minEnergy ? "çok yorgunsun" : p.money < PITCH.price ? "paran yetmiyor" : undefined }] }]
      : byDay
      ? [drillGroup]
      : [],
  };
}

export function selviliAct(w: World, svc: string, id: string): string {
  if (svc === "hamam") return id === "yikan" || id === "kese" ? bathe(w, id) : "Bu işlem burada yapılmıyor.";
  if (svc === "muhtar") return id === "toplanti" ? attendMeeting(w) : headman(w, id);
  if (svc === "halisaha") return id === "mac" ? football(w) : id === "idman" ? drill(w) : "Bu işlem burada yapılmıyor.";
  return "Bu işlem burada yapılmıyor.";
}

/** The market sets up and packs away. Called every game minute. */
export function selviliMinute(w: World, m: number): void {
  if (dowOf(m) !== MARKET_DAY) return;
  if (todOf(m) === hm(7, 30)) say(w, m, "Salı pazarı kuruldu: Selvili Pazaryeri'nde tezgâhlar açıldı.");
  if (todOf(m) === hm(18)) say(w, m, "Salı pazarı toplanıyor; son fiyatlar bağırılıyor.");
}
