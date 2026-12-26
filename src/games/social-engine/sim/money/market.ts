import type { Market, World } from "../../core/types.ts";
import { rnd } from "../../core/rng.ts";
import { dayOf, dowOf, todOf, hm } from "../../core/time.ts";
import { level, unit } from "../../core/prices.ts";
import { FALL, JANUARY_2018, board } from "./prices.ts";

// Markets open on 18 April 2017 at roughly the levels of that week: dollar ₺3,65, euro ₺3,91,
// an ounce of gold $1.285 (a gram ≈ ₺150), BIST 100 near 90.500, two-year benchmark 11,4 %.
// That year nothing is scripted: each trading day is a fresh roll with a drift that matches
// the decade (the lira slowly losing ground, shares slowly gaining in lira), and rare shock days.
// From 2018 on the board goes the way it really went (sim/money/prices.ts: board), with days of its own
// round it. Everything on it is kept in the lira of 2017 like every other sum, and written in the lira of the day.

/** Companies that exist only in this game. `beta` is how hard each follows the index. */
export const STOCKS: Record<string, { name: string; start: number; beta: number }> = {
  DRMCK: { name: "Daramcık Holding", start: 8.4, beta: 1.0 },
  BOGAZ: { name: "Boğaz Enerji", start: 3.15, beta: 1.2 },
  ANPER: { name: "Anadolu Perakende", start: 21.5, beta: 0.8 },
  MARTI: { name: "Martı Havayolları", start: 6.8, beta: 1.5 },
  KRBTK: { name: "Karabatak Gıda", start: 12.25, beta: 0.7 },
};
const HIST = 30;
export const GRAMS_PER_OUNCE = 31.1035;

export function createMarket(): Market {
  const stocks: Record<string, number> = {};
  for (const k in STOCKS) stocks[k] = STOCKS[k].start;
  const eco: Market = { day: 0, usd: 3.65, eur: 3.91, ons: 1285, bist: 90500, faiz: 11.4, emlak: 1, stocks, hist: {} };
  for (const k of ["usd", "eur", "altin", "bist", ...Object.keys(STOCKS)]) eco.hist[k] = [priceOf(eco, k)];
  return eco;
}

/** Lira price of anything quoted on the board. */
export function priceOf(eco: Market, k: string): number {
  if (k === "usd") return eco.usd;
  if (k === "eur") return eco.eur;
  if (k === "altin") return (eco.ons * eco.usd) / GRAMS_PER_OUNCE;
  if (k === "bist") return eco.bist;
  return eco.stocks[k];
}

/** The same as it stands on the board, in the lira of the day. */
export const quoteOf = (eco: Market, k: string): number => priceOf(eco, k) * unit();

/** Roughly normal, mean 0 and standard deviation 1, from three rolls of the world's own dice. */
const gauss = (w: World): number => (rnd(w) + rnd(w) + rnd(w) - 1.5) * 2;

/** One trading day. Runs at 10:00 on weekdays; weekends leave the board as Friday left it. */
export function marketMinute(w: World, m: number): void {
  if (todOf(m) !== hm(10) || dowOf(m) >= 5) return;
  const eco = w.eco;
  // about one day in sixty the lira takes a knock, now and then a relief rally
  const roll = rnd(w),
    fell = FALL[dayOf(m)] ?? 0, // the two days in August 2018
    shock = (roll < 0.012 ? 0.02 + rnd(w) * 0.035 : roll > 0.994 ? -0.02 - rnd(w) * 0.015 : 0) + fell,
    want = m >= JANUARY_2018 && level() !== 1 ? board(m) : null,
    // from 2018 on every day also leans a little towards where the board really stood
    lean = (k: "usd" | "eur" | "ons" | "bist", by: number): number => (want ? 0.08 * Math.log(want[k] / eco[k]) : by);
  const dUsd = lean("usd", 0.00045) + 0.0062 * gauss(w) + shock,
    dDay = want ? dUsd - lean("usd", 0) : dUsd;
  const eur = lean("eur", 0.0005),
    bist = lean("bist", 0.0006),
    ons = lean("ons", 0.0001);
  eco.usd *= Math.exp(dUsd);
  eco.eur *= Math.exp(eur + dDay * 0.8 + 0.004 * gauss(w));
  eco.ons *= Math.exp(ons + 0.0075 * gauss(w));
  // a falling lira is bad news for shares on the day, and pushes yields up
  const dBist = bist + 0.0115 * gauss(w) - 0.35 * dDay;
  eco.bist *= Math.exp(dBist);
  eco.faiz = Math.max(6.5, Math.min(want ? 62 : 32, eco.faiz + 0.05 * gauss(w) + dDay * 22 + (want ? (want.faiz - eco.faiz) * 0.06 : 0)));
  for (const k in STOCKS) eco.stocks[k] = Math.max(0.05, eco.stocks[k] * Math.exp(STOCKS[k].beta * dBist + 0.011 * gauss(w)));
  eco.day = dayOf(m);
  for (const k in eco.hist) {
    eco.hist[k].push(priceOf(eco, k));
    if (eco.hist[k].length > HIST) eco.hist[k].shift();
  }
  if (shock > 0) w.feed.push({ m, text: `Dolar bir günde ${(shock * 100).toFixed(1).replace(".", ",")} puan fırladı; döviz bürosunun önünde kuyruk var.` });
}

/** Change against the previous close, as a fraction. */
export function changeOf(eco: Market, k: string): number {
  const h = eco.hist[k];
  return h.length > 1 ? h[h.length - 1] / h[h.length - 2] - 1 : 0;
}
