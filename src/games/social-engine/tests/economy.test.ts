import test from "node:test";
import assert from "node:assert/strict";
import { honestLife } from "./economy.ts";

// The balance an honest, hard-working neighbour lives on (see tests/economy.ts for a whole year):
// a living, but not a fortune, from errands and a fishing rod.
test("an honest worker from the poorest start makes the first rent, and a full month earns about a minimum wage's worth of hours", () => {
  const { w, months } = honestLife(2, 48, "esnaf"); // past the first days of June, so June's rent has had a working day to be paid
  const sum = (r: Record<string, number>): number => Object.values(r).reduce((a, b) => a + b, 0);
  const may = months.find((b) => b.label === "2017-05")!;
  assert.ok(may, "May was lived through");
  assert.equal(may.spent.kira, 1100, "May's rent paid");
  assert.equal(months.find((b) => b.label === "2017-06")?.spent.kira, 1100, "and June's");
  const earned = sum(may.earned);
  // sixteen hours a day, every day: about ₺6–7 an hour, against a 2017 net minimum wage of ₺1.404 for some 195 hours
  assert.ok(earned >= 2000 && earned <= 4500, `May earned ₺${earned}`);
  assert.ok(may.earned.emanet > 0 && may.earned["balık"] > 0, "from errands and fishing both");
  assert.ok((may.earned["balık"] ?? 0) < 2000, "a rod alone does not make a fortune");
  assert.ok(w.player.stats.saglik > 80 && w.player.hunger < 80, "kept fed and well");
  assert.equal(w.player.rent.owed, 0);
});
