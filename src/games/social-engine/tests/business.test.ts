import test from "node:test";
import assert from "node:assert/strict";
import { TRADES } from "../sim/life.ts";

/** What a month brings on average for an owner of a given standing (`quality` as the till computes it, 0.3–1). */
function monthNet(kind: string, quality: number): number {
  const t = TRADES[kind];
  let day = t.profit[0] + (t.profit[1] - t.profit[0]) * quality; // the random factor averages 1
  if (kind === "kafe") day *= 0.93; // some rainy days
  if (kind === "tezgah") day = day * 0.96 - 250 * 0.04; // the municipal police, one day in twenty-five
  const month = day * 30,
    tax = Math.max(0, month * 0.2);
  return month - tax - t.monthly;
}

test("a business pays like a business: about a third of its price a year when run well, never a fortune for nothing", () => {
  const honestMonth = 3200; // what sixteen hours a day of honest work bring (tests/economy.ts)
  for (const kind of ["bufe", "bakkal", "kafe"]) {
    const cost = TRADES[kind].cost,
      poor = (monthNet(kind, 0.3) * 12) / cost,
      good = (monthNet(kind, 0.75) * 12) / cost,
      best = (monthNet(kind, 1) * 12) / cost;
    assert.ok(poor > 0 && poor < 0.2, `${kind}: a poorly known owner makes ${(poor * 100).toFixed(0)}% a year`);
    assert.ok(good > 0.2 && good < 0.5, `${kind}: a well liked owner makes ${(good * 100).toFixed(0)}% a year`);
    assert.ok(best < 0.7, `${kind}: at best ${(best * 100).toFixed(0)}% a year`);
  }
  // the stall is pocket money, and the import office is a gamble on whom you know
  assert.ok(monthNet("tezgah", 0.75) < 300, `a stall brings ${monthNet("tezgah", 0.75).toFixed(0)} a month`);
  assert.ok(monthNet("sirket", 0.55) < 0, "an import office without connections loses money");
  assert.ok(monthNet("sirket", 0.75) < honestMonth, `with some connections it brings ${monthNet("sirket", 0.75).toFixed(0)} a month`);
  assert.ok(monthNet("sirket", 1) > honestMonth, "with the best connections it pays well");
});
