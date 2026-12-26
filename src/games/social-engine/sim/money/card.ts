// A credit card, as a bank gives one to somebody with a payslip: as much as two months' wages in the first year and four after that. It pays
// where a till gives a receipt when the purse and the account are empty, or for everything, whichever its owner likes (sim/money/purse.ts). On the
// twenty-fourth a statement comes; there are twelve days to pay it, or a third of it, or nothing, and what is left grows by what the Central
// Bank allows a card to ask that half year, and the state's share of that. Two statements nobody paid anything of and it stops working; three,
// and it goes to the lawyers (sim/money/finance.ts, icra). The words are in world/money/bills.ts.
import type { Card, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, hm, minuteOf, nextMonthStart, todOf } from "../../core/time.ts";
import { hash } from "../../core/rng.ts";
import { even, r2, tl } from "../../core/money.ts";
import { monthNo } from "../../core/prices.ts";
import { CARD, CARD_RATE } from "../../world/money/bills.ts";
import { MIN_WAGE } from "../../world/work/jobs.ts";
import { ageOf, onPayroll } from "../work/career.ts";
import { profitOf } from "../work/shop.ts";
import { text } from "../phone.ts";
import { owedOnCard, spend } from "./purse.ts";
import { watch } from "../time/routine.ts";
import { bump } from "../stats.ts";

const DAYS = 12,
  PRINT = 24,
  /** What has to be paid of a statement at the very least. */
  LEAST = 0.3,
  /** On top of the interest: the state's two taxes. */
  STATE = 1.2,
  /** Cash out of the wall: how much of what is left, and what it costs there and then. */
  CASH = 0.4,
  FEE = 0.035;
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, dayOf(minuteOf(w)), 7700 + k) * l.length)];
/** Per cent a month. After the last year anybody knows it follows what the bank itself pays. */
export function cardRate(w: World, m: number): number {
  const i = monthNo(m),
    k = Math.floor(i / 6);
  return i < 0 ? CARD_RATE.y17 : k < CARD_RATE.h.length ? CARD_RATE.h[k] : Math.max(1.4, Math.round((w.eco.faiz / 12 + 0.55) * 100) / 100);
}
/** How much a bank would let somebody like this owe; nothing to those it does not want to know. */
export function limitFor(w: World): number {
  const p = w.player,
    f = p.fin,
    first = !f.card || minuteOf(w) - f.card.since < 365 * DAY,
    income = Math.max(onPayroll(p) ? p.career.job!.pay : 0, p.career.pension ?? 0, p.shop && p.shop.log.length >= 24 ? Math.min(6000, profitOf(p.shop)) : 0);
  if (f.icra || f.sicil < 35 || ageOf(w) < 18) return 0;
  return even(Math.round((income ? income * (first ? 2 : 4) * Math.min(1.2, 0.7 + f.sicil / 200) : f.sicil >= 45 ? MIN_WAGE * 0.55 : 0) / 50) * 50);
}
export function takeCard(w: World): string {
  const f = w.player.fin,
    m = minuteOf(w),
    limit = limitFor(w);
  if (f.card) return "Kartın var zaten.";
  if (!limit) return f.icra ? "İcra dosyan varken kart çıkmıyor." : "Başvuru \"değerlendirildi\". Değerlendirmişler.";
  f.card = { limit, open: 0, owed: 0, min: 0, by: 0, next: printed(m), miss: 0, how: "yok", taksit: [], since: m };
  return `Kart iki güne kapında demediler, hemen telefona geldi. Limitin ${tl(limit)}. Paran yetmediğinde o yetişir; ekstresi de sana.`;
}
/** Ten in the morning of the next day a statement is printed. */
const printed = (m: number): number => {
  const d = dateOf(m).d,
    day = dayOf(m);
  return (d < PRINT ? day + PRINT - d : nextMonthStart(day) + PRINT - 1) * DAY + hm(10);
};
/** Everything that has been spent and not paid: this is what giving the card back costs. */
export function payCard(w: World, how: "hepsi" | "asgari" | "borc"): string {
  const p = w.player,
    c = p.fin.card;
  if (!c) return "Kartın yok.";
  const sum = r2(how === "hepsi" ? owedOnCard(p) : how === "borc" ? c.owed : Math.min(c.min, c.owed));
  if (!(sum > 0)) return "Kartın temiz. Bu cümleyi çerçevelet.";
  // out of one's own pocket: a card is not paid with a card
  const own = spend(p, sum);
  if (own === null) return `${tl(sum)} gerekiyor; hesabında ve cebinde o kadar yok.`;
  watch.purse?.("kart", -own);
  settle(c, sum);
  return c.owed || c.open || c.taksit.length ? `${tl(sum)} ödendi. Kalan ${tl(owedOnCard(p))}.` : "Kartın borcu bitti. Hafifledi; plastik aynı plastik.";
}
function settle(c: Card, sum: number): void {
  let left = sum;
  const a = Math.min(c.owed, left);
  c.owed = r2(c.owed - a);
  c.min = Math.max(0, r2(c.min - a));
  left = r2(left - a);
  const b = Math.min(c.open, left);
  c.open = r2(c.open - b);
  left = r2(left - b);
  if (left > 0) c.taksit = [];
  if (!c.min) c.miss = 0;
  if (c.shut && !c.owed) delete c.shut;
}
/** Cash out of the wall on credit: it is dearest that way, and works at midnight. */
export const cashRoom = (w: World): number => {
  const c = w.player.fin.card;
  return !c || c.shut ? 0 : even(Math.floor((Math.max(0, c.limit - owedOnCard(w.player)) * CASH) / 50) * 50);
};
export function advance(w: World, sum: number): string {
  const p = w.player,
    c = p.fin.card;
  if (!c || c.shut) return "Kart bu işe bakmıyor.";
  if (!(sum > 0)) return "Önce tutarı yaz.";
  if (sum > cashRoom(w) + 0.01) return `Karttan en çok ${tl(cashRoom(w))} nakit çıkıyor.`;
  c.open = r2(c.open + sum * (1 + FEE));
  p.money = r2(p.money + sum);
  watch.purse?.("kart", sum);
  return `${tl(sum)} çıktı, ${tl(r2(sum * (1 + FEE)))} yazıldı. Makine "başka işlem?" diye sordu, sesi biraz ümitliydi.`;
}
export function cardWhen(w: World, how: Card["how"]): string {
  const c = w.player.fin.card;
  if (!c) return "";
  c.how = how;
  return how === "hep" ? "Artık her şey karttan. Cebin dinlenecek, ekstre yorulacak." : how === "yok" ? "Kart yalnız paran yetmeyince çıkacak." : "Kart çekmeceye girdi. Çekmece kilitli değil.";
}
/** Give it back: all of it first. */
export function dropCard(w: World): string {
  const p = w.player;
  if (!p.fin.card) return "";
  if (owedOnCard(p) > 0) return `Önce borcu: ${tl(owedOnCard(p))}. Kartı kesmek borcu kesmiyor.`;
  p.fin.card = null;
  return "Kartı makasla ikiye böldün. İki kart oldu, ikisi de çalışmıyor.";
}

/** Once a minute: the statement on the twenty-fourth, its last day, and the bank thinking of one now and then. */
export function cardMinute(w: World, m: number): void {
  const p = w.player,
    f = p.fin,
    tod = todOf(m),
    c = f.card;
  if (!c) {
    // half a year of regular wages and a bank begins to take an interest
    if (tod === hm(11, 20) && dateOf(m).d === 11 && onPayroll(p) && !f.icra && limitFor(w) && p.career.days >= 60 && (p.done.kartsor ?? -1e9) < dayOf(m) - 170) {
      p.done.kartsor = dayOf(m);
      text(w, "banka", one(w, CARD.hazir, 1).replace("{tl}", tl(limitFor(w))), { kind: "karthazir", opts: [{ id: "al", label: "Olsun, gelsin" }, { id: "yok", label: "İstemem" }], until: m + 14 * DAY });
    }
    return;
  }
  if (m >= c.next) {
    // what was left of the last one has grown, what was spent since is added, and so is this month's part of whatever is paid for slowly
    const grown = r2(c.owed * (cardRate(w, m) / 100) * STATE),
      slow = r2(c.taksit.reduce((s, q) => s + q.sum, 0));
    c.taksit = c.taksit.map((q) => ({ ...q, left: q.left - 1 })).filter((q) => q.left > 0);
    c.owed = r2(c.owed + grown + c.open + slow);
    c.open = 0;
    c.next = printed(m + DAY);
    c.by = (dayOf(m) + DAYS) * DAY + hm(17);
    c.min = r2(Math.min(c.owed, Math.max(20, c.owed * LEAST)));
    if (c.owed) text(w, "banka", one(w, CARD.dokum, 2).replace("{tl}", tl(c.owed)).replace("{az}", tl(c.min)).replace("{gun}", dateText(c.by, false)), p.bills?.auto !== false && p.money + f.bank >= c.owed ? { read: true } : { kind: "kart", opts: [{ id: "borc", label: `Hepsini öde · ${tl(c.owed)}` }, { id: "asgari", label: `Asgarisini öde · ${tl(c.min)}` }], until: c.by });
  }
  if (c.by && m >= c.by) {
    c.by = 0;
    if (p.bills?.auto !== false) {
      const all = r2(p.money + f.bank);
      if (c.owed && all >= c.owed + 60) payCard(w, "borc");
      else if (c.min && all >= c.min) payCard(w, "asgari");
    }
    if (c.min > 0) {
      c.miss++;
      f.sicil = Math.max(0, f.sicil - 12);
      bump(p, "moral", -3);
      if (c.miss >= 3) return court(w, m);
      if (c.miss === 2) c.shut = true;
      text(w, "banka", c.miss === 2 ? CARD.kapandi : one(w, CARD.gecti, 3), { kind: "kart", opts: [{ id: "borc", label: `Hepsini öde · ${tl(c.owed)}` }, { id: "asgari", label: `Asgarisini öde · ${tl(c.min)}` }], until: c.next });
    } else f.sicil = Math.min(100, f.sicil + 1);
  }
  // once a year the bank thinks of one, whether one was thinking of it or not
  if (tod === hm(11, 20) && dateOf(m).d === 11 && dateOf(m).mo === 2 && !c.miss) {
    const to = limitFor(w);
    if (to > c.limit * 1.15) {
      c.limit = to;
      text(w, "banka", CARD.artti.replace("{tl}", tl(to)), { read: true });
    }
  }
}
/** Three statements and not a lira: the lawyers have it now. */
function court(w: World, m: number): void {
  const p = w.player,
    debt = r2(owedOnCard(p) * 1.1);
  if (p.fin.icra) p.fin.icra.debt = r2(p.fin.icra.debt + debt);
  else p.fin.icra = { debt, since: m, stage: 1 };
  p.fin.card = null;
  p.fin.sicil = 0;
  bump(p, "itibar", -6);
  text(w, "banka", CARD.takip.replace("{tl}", tl(debt)), { kind: "bilgi" });
}
