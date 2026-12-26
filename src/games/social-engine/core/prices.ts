// What a lira is worth. Every sum in the game — a price, a wage, a threshold, what is in a pocket — is kept in the lira of 2017, the year it
// begins in, and is said in the lira of the day (core/money.ts): one number in one place, for however many years there are. What was agreed on
// in the lira of its own day, a rent or a debt or a wage, is worth a little less every month (sim/money/prices.ts).
import { DAY, dateOf, dayOf, nextMonthStart } from "./time.ts";

/** Consumer prices month on month, in hundredths of a per cent, January 2018 to December 2025: TÜİK (2003=100), as the Treasury prints them. */
const CPI = "102 73 99 187 162 261 55 230 630 267 -144 -40 106 16 103 169 95 3 136 86 99 200 38 74 135 35 57 85 136 113 58 86 97 213 230 125 168 91 108 168 89 194 180 112 125 239 351 1358 1110 481 546 725 298 495 237 146 308 354 288 118 665 315 229 239 4 392 949 909 475 343 328 293 670 453 316 318 337 164 323 247 297 288 224 103 503 227 246 300 153 137 206 204 323 255 87 89".split(" ").map(Number),
  /** December 2017 against the average of its year, which is one. */
  DEC_2017 = 1.049,
  /** From there the game goes on by itself: per cent a year from 2026 on, the last of them for ever. */
  LATER = [27, 20, 15, 12, 10, 9, 8, 7, 6],
  LEVEL: number[] = [];
/** The number of a month, from nought for January 2018. */
export const monthNo = (m: number): number => {
  const d = dateOf(m);
  return (d.y - 2018) * 12 + d.mo - 1;
};
/** Prices in a month against the average of 2017. All of 2017 is one. */
export function levelIn(i: number): number {
  if (i < 0) return 1;
  for (let k = LEVEL.length; k <= i; k++) {
    const up = k < CPI.length ? CPI[k] / 10000 : (1 + LATER[Math.min(LATER.length - 1, Math.floor((k - CPI.length) / 12))] / 100) ** (1 / 12) - 1;
    LEVEL.push((k ? LEVEL[k - 1] : DEC_2017) * (1 + up));
  }
  return LEVEL[i];
}
/** How many noughts the lira has lost by a year: two of them each time a hundred of today's have come to buy what one did. */
export const noughts = (y: number): number => (y < 2026 ? 0 : 2 * Math.floor(Math.log(levelIn((y - 2018) * 12)) / Math.log(100) + 1e-9));

// The month it is just now. Whoever asks a world what time it is (core/time.ts: minuteOf) turns this to it by the way, so that a sum is never
// said in the money of another day.
let from = 0,
  to = 0,
  real = 1,
  said = 1;
export function at(m: number): number {
  if (m < from || m >= to) {
    const day = dayOf(m),
      d = dateOf(m);
    from = (day - d.d + 1) * DAY;
    to = nextMonthStart(day) * DAY;
    real = levelIn(monthNo(m));
    said = real / 10 ** noughts(d.y);
  }
  return m;
}
/** Prices now, against 2017. */
export const level = (): number => real;
/** How many of the lira one pays with now go to one lira of 2017: the same, less the noughts that have been dropped. */
export const unit = (): number => said;
