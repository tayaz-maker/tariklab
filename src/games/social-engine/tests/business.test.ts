import test from "node:test";
import assert from "node:assert/strict";
import { TRADES } from "../sim/family/life.ts";

/** What a month brings on average for an owner of a given standing (`quality` as the till computes it, 0.3–1). */
function monthNet(kind: string, quality: number): number {
  const t = TRADES[kind];
  let day = t.profit[0] + (t.profit[1] - t.profit[0]) * quality; // the random factor averages 1
  if (kind === "tezgah") day = day * 0.96 - 250 * 0.04; // the municipal police, one day in twenty-five
  const month = day * 30,
    tax = Math.max(0, month * 0.2);
  return month - tax - t.monthly;
}

// (The kiosk, the grocer's and the café are rooms with a door now; that they are no fortune for nothing either is held in shop.test.ts.)
test("a business on paper: the stall is pocket money, and the import office is a gamble on whom you know", () => {
  const honestMonth = 3200; // what sixteen hours a day of honest work bring (tests/economy.ts)
  assert.ok(monthNet("tezgah", 0.75) < 300, `a stall brings ${monthNet("tezgah", 0.75).toFixed(0)} a month`);
  assert.ok(monthNet("sirket", 0.55) < 0, "an import office without connections loses money");
  assert.ok(monthNet("sirket", 0.75) < honestMonth, `with some connections it brings ${monthNet("sirket", 0.75).toFixed(0)} a month`);
  assert.ok(monthNet("sirket", 1) > honestMonth, "with the best connections it pays well");
});
