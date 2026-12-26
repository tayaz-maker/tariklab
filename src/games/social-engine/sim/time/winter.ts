import type { Player, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, hm, todOf } from "../../core/time.ts";
import { rnd, rint } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { isWinter } from "../../core/season.ts";
import { bump } from "../stats.ts";
import { insured } from "../work/career.ts";
import { say } from "../people/npc.ts";
import { comfortOf } from "../../world/district.ts";
import type { Group } from "../money/finance.ts";

// Winter in the district: the stove and the coal it eats, the gas bill for the better flats, a cold flat
// that ruins a night, and the flu that comes of it. Snow-clearing work and hot drinks live with the
// people who offer them (player.ts); this file keeps the house and the body.

/** The heating season: stoves are lit from the 1st of November to the end of March. */
export const heatingSeason = (m: number): boolean => {
  const mo = dateOf(m).mo;
  return mo >= 11 || mo <= 3;
};
/** The two cheaper flats in Martı Apartmanı are heated with a coal stove; the others have a gas boiler. */
export const usesStove = (p: Player): boolean => p.home.tier <= 1;
const gasBill = (p: Player): number => GAS_BILL[Math.min(3, comfortOf(p.home.tier))];
/** Kilos of coal a one-room stove burns in a day. Some 2¼ tonnes over a winter. */
export const COAL_DAY = 15;
/** Imported bagged coal delivered in İstanbul, winter 2016–17: roughly ₺22–25 for a 25 kg sack. */
export const COAL_ORDERS: { kg: number; price: number }[] = [
  { kg: 50, price: 46 },
  { kg: 250, price: 215 },
  { kg: 1000, price: 820 },
];
export const COAL_MAX = 1500;
/** A winter month's gas bill for a 2+1 and a 3+1 (2017 tariff, the boiler on most of the day). */
export const GAS_BILL = [0, 0, 260, 380];
export const FLU_CURE = 28;
/** What is left to pay at the chemist's: a fifth, for whoever is insured. */
export const drugPrice = (p: Player, price: number): number => (insured(p) ? r2(price * 0.2) : price);
const coalerOpen = (m: number): boolean => todOf(m) >= hm(8) && todOf(m) < hm(20);

/** Whether the player's flat is warm at this minute. Outside the heating season every flat is. */
export function heated(p: Player, m: number): boolean {
  if (!heatingSeason(m)) return true;
  return usesStove(p) ? (p.coal ?? 0) > 0 : !(p.gas ?? 0);
}

/** Flu: is the player down with it now? */
export const hasFlu = (p: Player, m: number): boolean => (p.body.flu ?? 0) > m;

/** Catch the flu, unless already down with it or still shielded by the last one. */
export function catchFlu(w: World, m: number, why: string): boolean {
  const b = w.player.body;
  if (hasFlu(w.player, m) || (b.fluSafe ?? 0) > m) return false;
  b.flu = m + rint(w, 5, 7) * DAY;
  b.fluMed = false;
  w.toast = { text: `${why} Boğazın yanıyor, burnun akıyor: grip oldun. Eczane iki günde toparlar; yatarak da geçer ama uzun sürer.`, tick: w.tick };
  return true;
}

/**
 * The neighbours catch it too, in the cold months: a few in a winter's week, more when the snow lies. The sick stay
 * home for three to six days (a shopkeeper's counter stands empty), and whoever stood talking with them the day
 * before may well have caught it as well.
 */
export function npcFluMinute(w: World, m: number): void {
  const tod = todOf(m);
  for (const n of w.npcs) {
    if (n.flu && m >= n.flu) {
      n.flu = 0;
      n.fluSafe = m + 30 * DAY;
      if (n.hidden !== "away") say(w, m, `${n.title} gripten kalkmış; yine ortalarda.`);
    }
  }
  if (tod !== hm(6) || !heatingSeason(m)) return;
  const chance = isWinter(m) ? 0.012 : 0.004;
  for (const n of w.npcs) {
    if ((n.flu ?? 0) > m || (n.fluSafe ?? 0) > m || rnd(w) >= chance) continue;
    n.flu = m + rint(w, 3, 6) * DAY;
    say(w, m, `${n.title} grip olmuş; birkaç gün evden çıkmayacak.${n.job?.kind === "vendor" ? " Tezgâhı boş." : ""}`);
    // caught from someone you stood talking with yesterday or today
    const met = w.player.met[n.id];
    if (met && dayOf(m) - met.day <= 1 && rnd(w) < 0.25) catchFlu(w, m, `Dün konuştuğun ${n.title} grip olmuş; sana da bulaşmış.`);
    // off home now, unless across the water or on the tram
    if (n.hidden !== "away" && !n.tram && w.convo?.npc !== n.id) n.act.until = m;
  }
}

/** Called once a game minute while the player is about (not asleep, not held). */
export function winterAwake(w: World, m: number, outdoors: boolean): void {
  const p = w.player;
  // standing about frozen through is how most people catch it
  if (heatingSeason(m) && outdoors && (p.cold ?? 0) >= 80 && rnd(w) < 0.0012) catchFlu(w, m, "Ayaz iliklerine işledi.");
}

/** The morning after a night at home: a cold flat costs sleep, spirits and, now and then, a flu. */
export function coldNight(w: World, m: number): string {
  const p = w.player;
  if (heated(p, m)) return "";
  // November and March nights are raw, the three months between them are hard
  const mo = dateOf(m).mo,
    hard = mo === 12 || mo <= 2 ? 1 : 0.5;
  // you wake stiff and tired, however long you lay there
  p.energy = Math.min(p.energy, hard === 1 ? 65 : 75);
  bump(p, "moral", -3 * hard);
  bump(p, "saglik", -1 * hard);
  const chance = isWinter(m) ? 0.2 : hard === 1 ? 0.08 : 0.03;
  const sick = rnd(w) < chance && catchFlu(w, m, "Soğuk odada sabahladın.");
  return sick ? "" : usesStove(p) ? " Soba sönük, ev buz gibiydi; doğru dürüst uyuyamadın." : " Kalorifer kesik, ev buz gibiydi; doğru dürüst uyuyamadın.";
}

/** The house and the body through the cold months. Called every game minute. */
export function winterMinute(w: World, m: number): void {
  npcFluMinute(w, m);
  const p = w.player,
    b = p.body,
    tod = todOf(m),
    { mo, d } = dateOf(m);
  // the flu runs its course; medicine shortens it and takes the edge off it
  if (b.flu) {
    if (m >= b.flu) {
      b.flu = 0;
      b.fluMed = false;
      b.fluSafe = m + 30 * DAY;
      w.toast = { text: "Grip geçti. Başın hafifledi, iştahın yerine geldi.", tick: w.tick };
    } else {
      const k = b.fluMed ? 0.5 : 1;
      if (!p.sleepUntil) p.energy = Math.max(0, p.energy - 0.025 * k);
      bump(p, "moral", -0.002 * k);
      bump(p, "saglik", -0.0012 * k);
    }
  }
  if (!heatingSeason(m)) return;
  const stove = usesStove(p);
  // the stove burns through the night's coal at midnight
  if (tod === 0 && stove && (p.coal ?? 0) > 0) {
    p.coal = Math.max(0, (p.coal ?? 0) - COAL_DAY);
    if (!p.coal) w.toast = { text: "Kömür bitti; soba söndü. Hayat (H) menüsünden kömürcüyü ara.", tick: w.tick };
    else if (p.coal < COAL_DAY * 3) w.toast = { text: `Kömür azaldı: ${Math.ceil(p.coal / COAL_DAY)} günlük kaldı.`, tick: w.tick };
  }
  if (d === 1 && tod === hm(9)) {
    if (mo === 11 && stove && !(p.coal ?? 0)) w.feed.push({ m, text: "Kasım geldi; Martı Apartmanı'nda sobalar yanmaya başladı. Kömürü olmayan kömürcüyü arıyor." });
    if (!stove) {
      // the bill comes with a standing order on the bank account; the pocket covers what the bank cannot
      const bill = gasBill(p);
      const fromBank = Math.min(Math.max(0, p.fin.bank), bill),
        rest = r2(bill - fromBank);
      if (rest <= p.money) {
        p.fin.bank = r2(p.fin.bank - fromBank);
        p.money = r2(p.money - rest);
        w.toast = { text: `Doğalgaz faturası ödendi: ${tl(bill)}.`, tick: w.tick };
      } else {
        p.gas = r2((p.gas ?? 0) + bill);
        w.toast = { text: `Doğalgaz faturası (${tl(bill)}) ödenemedi; gaz kesildi. Hayat (H) menüsünden ödeyince açılır.`, tick: w.tick };
      }
    }
  }
}

/** The "Ev" part of the Hayat panel: what heats the flat and what it costs. */
export function heatGroup(w: World, m: number): Group {
  const p = w.player;
  if (usesStove(p)) {
    const kg = p.coal ?? 0,
      open = coalerOpen(m);
    return {
      title: "Isınma · soba",
      note: `Soba kasımdan marta kadar yanar; günde ${COAL_DAY} kg kömür yakar. Kömür yoksa ev soğur: uykun kaçar, moralin düşer, grip kapabilirsin.`,
      lines: [["Kömürlük", kg ? `${kg} kg · ${kg < COAL_DAY ? "bir güne yetmez" : `${Math.floor(kg / COAL_DAY)} günlük`}` : "boş"], ["Mevsim", heatingSeason(m) ? "soba yanıyor" : "soba sönük, yaz"]],
      actions: COAL_ORDERS.map((o) => ({
        id: `komur:${o.kg}`,
        label: `Kömürcüyü ara: ${o.kg} kg · ${tl(o.price)}`,
        off: !open ? "kömürcü 08:00–20:00" : kg + o.kg > COAL_MAX ? "kömürlük dolu" : p.money < o.price ? "paran yetmiyor" : undefined,
      })),
    };
  }
  const owed = p.gas ?? 0;
  return {
    title: "Isınma · kombi",
    note: `Doğalgaz faturası kasımdan marta her ayın biri bankadan çekilir (${tl(gasBill(p))}). Ödenmezse gaz kesilir.`,
    lines: [["Doğalgaz", owed ? `kesik · borç ${tl(owed)}` : "açık"]],
    actions: owed ? [{ id: "gaz", label: `Faturayı öde · ${tl(owed)}`, off: p.money + p.fin.bank < owed ? "paran yetmiyor" : undefined }] : [],
  };
}

export function heatAct(w: World, id: string, m: number): string {
  const p = w.player;
  if (id === "gaz") {
    const owed = p.gas ?? 0;
    if (!owed) return "Borcun yok; gaz açık.";
    if (p.money + p.fin.bank < owed) return `Fatura ${tl(owed)}; paran yetmiyor.`;
    const cash = Math.min(p.money, owed);
    p.money = r2(p.money - cash);
    p.fin.bank = r2(p.fin.bank - (owed - cash));
    p.gas = 0;
    return "Faturayı ödedin; gaz birkaç saate açılır. Kombi yeniden mırıldıyor.";
  }
  if (id.startsWith("komur:")) {
    if (!usesStove(p)) return "Bu evde soba yok.";
    if (!coalerOpen(m)) return "Kömürcü telefonu açmıyor; sabah sekizden akşam sekize kadar çalışır.";
    const o = COAL_ORDERS.find((x) => x.kg === Number(id.slice(6)));
    if (!o) return "Öyle bir sipariş yok.";
    if ((p.coal ?? 0) + o.kg > COAL_MAX) return "Kömürlükte o kadar yer yok.";
    if (p.money < o.price) return `${o.kg} kg kömür ${tl(o.price)}; paran yetmiyor.`;
    p.money = r2(p.money - o.price);
    p.coal = (p.coal ?? 0) + o.kg;
    p.done.coalBought = (p.done.coalBought ?? 0) + o.kg;
    return `Kömürcü çuvalları kapının önüne bıraktı: ${o.kg} kg. Kömürlükte ${p.coal} kg var, ${Math.floor(p.coal / COAL_DAY)} gün yeter.`;
  }
  return "Bu işlem burada yapılmıyor.";
}

/** The pharmacy's flu remedy: two more days at most, and milder while they last. */
export function cureFlu(w: World, m: number): string {
  const p = w.player;
  if (!hasFlu(p, m)) return "Grip değilsin.";
  if (p.body.fluMed) return "İlacını aldın; şimdi dinlenme zamanı.";
  const price = drugPrice(p, FLU_CURE);
  if (p.money < price) return `Grip ilacı ve muayene ${tl(price)}.`;
  p.money = r2(p.money - price);
  p.body.flu = Math.min(p.body.flu!, m + 2 * DAY);
  p.body.fluMed = true;
  return `Eczacı ateşini ölçtü, ilacını verdi. "Bol sıvı, sıcak çorba; ${dateText(p.body.flu, false)} gibi bir şeyin kalmaz."`;
}
