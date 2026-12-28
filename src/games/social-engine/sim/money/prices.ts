// Money over the years. What was agreed on in the lira of its day — a wage, a rent, a debt, what lies in a drawer — is still as many lira a
// month later and buys a little less (core/prices.ts); in January the minimum wage is read out and wages come after it; a rent goes up when
// its year is up, and only so far; the board at the bank, what a bank asks for its money and what a wall costs go the way they went. In 2017
// nothing here does anything: that year is the measure of the others. The years up to 2025 are the ones there were (their sources stand in
// docs/social-engine/PAKETLER.md, D6); after them the game goes on by itself. It comes after the first screen (core/late.ts).
import type { World } from "../../core/types.ts";
import { DAY, dateOf, dayOf, hm, todOf } from "../../core/time.ts";
import { hash } from "../../core/rng.ts";
import { level, levelIn, monthNo, noughts, unit } from "../../core/prices.ts";
import { lira, num, q25, r2, tl } from "../../core/money.ts";
import { MIN_WAGE } from "../../world/work/jobs.ts";
import { ERAS, PAPER } from "../../world/money/dues.ts";
import { kurumPl, text } from "../phone.ts";
import { watch } from "../time/routine.ts";
import { ASGARI_PL, plUcret, zloty, zlotyKaldi } from "../../core/para.ts";
import { OCAK_PL } from "../../world/family/pl.ts";
import { ulkesi } from "../yer.ts";
import { isUlkesi, plEvde } from "./varsova.ts";
import { yeri } from "./uzak.ts";

const DECEMBER_2017 = 1.049,
  /** January 2026: from here on nobody knows. */
  LATER = 96;

// ---- wages ---------------------------------------------------------------------------------------------------------------------------------------
/** The net minimum wage as it was read out, and the month from which it was paid. */
const MIN: [month: number, net: number][] = [[0, 1603.12], [12, 2020.9], [24, 2324.71], [36, 2825.9], [48, 4253.4], [54, 5500.35], [60, 8506.8], [66, 11402.32], [72, 17002.12], [84, 22104.67]];
const AFTER: number[] = [];
/** The minimum wage of a month in the lira of its day, before any noughts were dropped. After 2025 it goes up each January by what prices did,
 *  and by one in a hundred more. */
export function minWageIn(i: number): number {
  if (i < 0) return MIN_WAGE;
  if (i < LATER) return MIN.filter(([k]) => k <= i).at(-1)![1];
  const y = Math.floor((i - LATER) / 12);
  for (let k = AFTER.length; k <= y; k++) AFTER.push((k ? AFTER[k - 1] : MIN.at(-1)![1]) * (levelIn(LATER + k * 12 - 1) / levelIn(LATER + k * 12 - 13)) * 1.01);
  return AFTER[y];
}
/** What a wage of 2017 is paid at now: the ladder keeps its rungs as far apart as they were. */
export const wageLevel = (m: number): number => {
  const i = monthNo(m);
  return i < 0 ? 1 : minWageIn(i) / MIN_WAGE / levelIn(i);
};
/** The raise that comes by itself: what prices have done since the last one, and never less than the law says. `then` is how high prices
 *  stood when it was last agreed on. */
export function raised(pay: number, then: number | undefined, m: number, legal = true): number {
  const i = monthNo(m),
    now = levelIn(i);
  return r2(Math.max(legal ? minWageIn(i) / now : 0, (pay * now) / (then ?? 1)));
}
/** Months in which wages are read out anew: January, and the two Julys of 2022 and 2023. */
export const raiseMonth = (m: number): boolean => {
  const i = monthNo(m);
  return i >= 0 && minWageIn(i) !== minWageIn(i - 1);
};

// ---- how much more a year may cost ----------------------------------------------------------------------------------------------------------------------
/** The ceiling as it was printed each month, in hundredths of a per cent: in 2018 the twelve-month average of producer prices, from 2019 on
 *  that of consumer prices. */
const CAP = "1566 1550 1535 1536 1580 1657 1741 1878 2136 2373 2552 2701 1716 1793 1870 1939 1991 1988 1991 1962 1827 1681 1587 1518".split(" ").map(Number),
  /** For a home it was a flat quarter from 11 June 2022 to 1 July 2024, that day too. */
  QUARTER = [1880, 2632] as const;
export function rentCap(m: number, home = true): number {
  const i = monthNo(m) - 1, // the last one printed
    day = dayOf(m);
  if (i < 0) return 0.1582;
  const year = (k: number): number => {
      let s = 0;
      for (let j = 0; j < 12; j++) s += levelIn(k - j);
      return s;
    },
    by = i < CAP.length ? CAP[i] / 10000 : year(i) / year(i - 12) - 1;
  return home && day >= QUARTER[0] && day < QUARTER[1] ? Math.min(0.25, by) : by;
}
/** What walls are let for against 2017, above and beyond what everything costs: a new contract follows the price of the walls, not quite all the way. */
export const rentLevel = (w: World): number => (level() === 1 ? 1 : (w.eco.emlak / WALLS[0]) ** 0.85);

// ---- the board ------------------------------------------------------------------------------------------------------------------------------------------------
/** The dollar month by month, 2018 to 2025, in kuruş: the averages of the year are the Treasury's. */
const USD = "378 378 388 405 441 463 475 573 637 587 539 530 537 526 544 574 605 581 567 563 571 579 573 584 592 604 631 682 695 681 685 725 751 787 800 772 739 707 763 816 834 860 861 848 851 914 1052 1390 1352 1363 1466 1469 1556 1700 1737 1798 1828 1857 1860 1865 1879 1885 1901 1936 1972 2306 2646 2700 2697 2777 2860 2906 3000 3070 3193 3227 3219 3246 3284 3356 3397 3417 3436 3490 3546 3609 3697 3802 3869 3934 4011 4073 4122 4173 4218 4259".split(" ").map(Number),
  // at the end of each year from 2017 on
  EURO = [1.194, 1.146, 1.12, 1.228, 1.131, 1.063, 1.112, 1.043, 1.177],
  GOLD = [1303, 1282, 1517, 1898, 1829, 1824, 2063, 2625, 4336],
  SHARES = [115333, 91270, 114425, 147672, 185765, 550916, 747018, 983056, 1126152],
  /** Real: against what everything else costs. */
  WALLS = [1.07, 0.93, 0.91, 1.04, 1.22, 1.98, 2.11, 1.89, 1.87],
  /** What a deposit earns, every half year. */
  RATE = [13, 18, 23, 22.5, 11, 8.5, 17, 18.5, 19, 18, 21, 29, 45, 53, 48, 47, 38];
const along = (l: readonly number[], x: number): number => {
  const k = Math.max(0, Math.min(l.length - 2, Math.floor(x))),
    t = Math.min(1, x - k);
  return l[k] * (l[k + 1] / l[k]) ** t;
};
/** Where the board stood that month, in the lira everything is kept in; ounces in dollars, the rate in per cent. */
export function board(m: number): { usd: number; eur: number; ons: number; bist: number; faiz: number } {
  const i = monthNo(m),
    x = i + dateOf(m).d / 31,
    lev = levelIn(i),
    over = Math.max(0, x - LATER) / 12, // years nobody knows
    grown = i < LATER ? 1 : levelIn(i) / levelIn(LATER - 1),
    usd = ((i < LATER ? along(USD, Math.max(0, x - 0.5)) / 100 : 42.6) * grown * 1.004 ** over) / lev;
  return {
    usd, eur: usd * (i < LATER ? along(EURO, x / 12) : 1.15), ons: along(GOLD, x / 12) * 1.02 ** over, bist: (along(SHARES, x / 12) * grown * 1.03 ** over) / lev,
    faiz: i < LATER ? along(RATE, x / 6) : Math.max(8, (levelIn(i) / levelIn(i - 12) - 1) * 100 + 4),
  };
}
/** What walls cost, above and beyond what everything costs: 1 in April 2017. */
export const walls = (m: number): number => {
  const x = (monthNo(m) + 1) / 12;
  return along(WALLS, x) * 1.004 ** Math.max(0, x - 8);
};
/** The week the lira fell: 10 and 13 August 2018. */
export const FALL: Record<number, number> = { 479: 0.15, 482: 0.07 };

// ---- a month ------------------------------------------------------------------------------------------------------------------------------------------------------
/** Still as many lira, and a little less for them. */
export function fade(w: World, k: number, kz = k): void {
  const p = w.player,
    // whoever lives in Warsaw has złoty in the pocket and at the bank, and owes them; so with a wage and a flat there
    kp = plEvde(w) ? kz : k,
    f = p.fin,
    s = p.shop,
    kat = <T extends object>(by: number, o: T | null | undefined, ...names: (keyof T)[]): void => {
      if (o) for (const q of names) if (typeof o[q] === "number") (o as Record<keyof T, number>)[q] = r2((o[q] as number) * by);
    },
    less = <T extends object>(o: T | null | undefined, ...names: (keyof T)[]): void => kat(k, o, ...names),
    all = (o: Record<string, number>): void => {
      for (const q in o) o[q] *= k;
    };
  const had = p.money + f.bank;
  kat(kp, p, "money");
  less(p, "gas");
  kat(kp, f, "bank");
  watch.purse?.("erime", r2(p.money + f.bank - had));
  less(f.deposit, "amount");
  f.bonds.forEach((b) => less(b, "amount"));
  less(f.loan, "principal", "instalment");
  less(f.mortgage, "principal", "instalment");
  less(f.icra, "debt");
  all(f.cost);
  kat(kp, p.home, "rent");
  kat(kp, p.rent, "owed");
  less(p.service, "rent");
  for (const q of p.props) {
    const by = ulkesi(yeri(q.id)) === "pl" ? kz : k;
    kat(by, q, "paid");
    kat(by, q.tenant, "rent", "dep", "owed");
  }
  kat(p.career.job && isUlkesi(p.career.job.post) === "pl" ? kz : k, p.career.job, "pay");
  less(p.career.dole, "pay");
  less(p.career, "pension");
  if (s) {
    less(s, "till", "owe", "tab");
    s.subeler?.forEach((q) => less(q, "kasa", "eksik", "ciro", "gider"));
    less(s.month, "sales", "cost", "out");
    s.log.forEach((q) => less(q, "sales", "cost"));
    s.hands.forEach((h) => less(h, "pay"));
    s.coming.forEach((q) => less(q, "sum"));
    for (const q in s.book) less(s.book[q], "sum");
  }
  less(p.biz, "cash", "month", "total");
  p.phone.ious.forEach((q) => less(q, "v"));
  less(p.family, "debt");
  less(p.ortak, "owed");
  less(p.love.es, "purse");
  if (f.card) {
    less(f.card, "limit", "open", "owed", "min");
    f.card.taksit.forEach((q) => less(q, "sum"));
  }
  less(f.bes, "mine", "state", "fund"); // what is put in every month goes up with prices: it says so in the contract
  less(f.coin, "cost");
  p.bills?.due.forEach((q) => less(q, "sum"));
  less(p.crew, "kasa");
  if (p.mudur) {
    less(p.mudur, "fazla");
    less(p.mudur.ay, "gelir", "gider", "pay");
    less(p.mudur.son, "gelir", "gider", "pay");
  }
  p.crew.hands.forEach((h) => less(h, "ucret"));
  // the board is written in lira as well; what it says overnight has not changed
  const e = w.eco;
  e.usd *= k;
  e.eur *= k;
  e.bist *= k;
  all(e.stocks);
  for (const q in e.hist) e.hist[q] = e.hist[q].map((v) => v * k);
}
/** A life from before money had years: what is in it was worth what it says, and goes on from here. */
function adopt(w: World): void {
  const p = w.player,
    now = level();
  if (now === 1) return;
  if (p.career.job) p.career.job.lev = now;
  if (p.career.pension) p.career.f.aylik = now;
  for (const h of p.shop?.hands ?? []) h.lev = now;
}
/** Once a minute, before anything else is reckoned. */
export function pricesMinute(w: World, m: number): void {
  const e = w.eco,
    now = level();
  if (e.lev !== now) {
    const was = e.lev;
    e.lev = now;
    if (was === undefined) adopt(w);
    else fade(w, was / now, zlotyKaldi(was, m));
  }
  if (now === 1 || todOf(m) !== hm(7, 30) || dateOf(m).d !== 1) return;
  const c = w.player.career;
  // a pension and whoever stands behind the player's counter are seen to twice a year and once
  if (raiseMonth(m) || dateOf(m).mo === 7) if (c.pension) {
    c.pension = raised(c.pension, c.f.aylik || undefined, m, false);
    c.f.aylik = now;
  }
  if (raiseMonth(m)) for (const h of w.player.shop?.hands ?? []) {
    h.pay = raised(h.pay, h.lev, m, h.ins);
    h.lev = now;
  }
  if (raiseMonth(m)) front(w, m);
}
/** What prices did in a year of the calendar, per cent. */
export const yearly = (y: number): number => (levelIn((y - 2018) * 12 + 11) / (y === 2018 ? DECEMBER_2017 : levelIn((y - 2018) * 12 - 1)) - 1) * 100;
/** The front page on the first of January, and in the two Julys. */
function front(w: World, m: number): void {
  if (kurumPl(w)) {
    // by the river nobody asks what a lira is worth
    if (dateOf(m).mo === 1) text(w, "gazete", OCAK_PL.replace("{n}", zloty(ASGARI_PL * plUcret(m))), { kind: "bilgi" });
    return;
  }
  const d = dateOf(m),
    i = monthNo(m),
    fee = minWageIn(i) / 10 ** noughts(d.y),
    gone = noughts(d.y) - noughts(d.y - 1),
    line = PAPER[(d.y * 2 + (d.mo === 7 ? 1 : 0) + Math.floor(hash(w.seed, 3, 6207) * PAPER.length)) % PAPER.length],
    said = `${gone && d.mo === 1 ? "Liradan iki sıfır atıldı; cüzdanlar hafifledi, içleri aynı. " : ""}Asgari ücret net ${lira(fee)}.${d.mo === 1 && i > 0 ? ` Geçen yıl fiyatlar yüzde ${num(yearly(d.y - 1), 1)} arttı.` : ""} ${line.replace("{cay}", tl(q25(1.5))).replace("{dolar}", num(w.eco.usd * unit(), 2))}`;
  text(w, "gazete", said, { kind: "bilgi" });
  w.feed.push({ m, text: `Asgari ücret net ${lira(fee)} oldu.` });
  w.player.done.asgari = d.y;
}
/** What the street is talking about these days, for whoever has nothing else to say; nothing in the first year. */
export function talkOfTheDay(m: number, k: number): string | null {
  const y = dateOf(m).y,
    l = ERAS[Math.min(y, 2026)];
  return l ? l[Math.floor(k * l.length)].replace("{cay}", tl(q25(1.5))) : null;
}
/** A few lines on what money is worth, for the page on one's own life. */
export function moneyLines(w: World, m: number): [string, string][] {
  const d = dateOf(m),
    i = monthNo(m);
  if (i < 0) return [["Asgari ücret", lira(MIN_WAGE)]];
  return [
    ["Asgari ücret", lira(Math.round(minWageIn(i) / 10 ** noughts(d.y)))],
    ["Bir bardak çay", `${tl(q25(1.5))} · 2017'de ${lira(1.5)}`],
    ["Geçen yılın zammı", i < 12 ? "yüzde 11,9" : `yüzde ${num(yearly(d.y - 1), 1)}`],
    ["Kirada tavan", `yüzde ${num(rentCap(m) * 100, 1)}`],
    ["Dolar", num(w.eco.usd * unit(), 2)],
  ];
}
export const JANUARY_2018 = 258 * DAY;
