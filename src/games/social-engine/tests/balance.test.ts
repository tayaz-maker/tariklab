// A short look at what docs/social-engine/BALANCE.md measures over a thousand lives: the first month of a few of them,
// played by the bots of tests/lives.ts through the doors a person would use.
import test from "node:test";
import assert from "node:assert/strict";
import { PATHS, live, type Result } from "./lives.ts";

const month = (path: (typeof PATHS)[number], seed: number): Result => live(path, seed, 32).res;

test("an honest first month pays its rent in time, with something left over", () => {
  for (const seed of [3, 8]) {
    const r = month("durust", seed);
    assert.equal(r.over, null);
    assert.ok(r.first && r.onTime, `life ${seed}: the first rent is paid within two days`);
    assert.equal(r.owed, 0);
    assert.ok(r.worth[0] > 0, `life ${seed}: ${r.worth[0]} left`);
    assert.equal(r.arrests, 0);
    assert.ok(r.moral > 40 && r.health > 40, `life ${seed}: spirits ${r.moral}, health ${r.health}`);
  }
});

test("buying and selling feeds whoever takes the trouble to learn it", () => {
  const r = month("ticaret", 4);
  assert.ok(r.first && r.onTime);
  assert.ok((r.earned.elden ?? 0) > (r.spent.mal ?? 0) + (r.spent.malzeme ?? 0), `sold for ${r.earned.elden}, bought for ${r.spent.mal}`);
  assert.ok(r.worth[0] > 0);
});

test("the tables take more than they give, whoever sits down at them", () => {
  let won = 0,
    lost = 0;
  for (const seed of [2, 5]) {
    const r = month("kumar", seed);
    won += (r.earned.masa ?? 0) + (r.earned.ganyan ?? 0);
    lost += (r.spent.masa ?? 0) + (r.spent.ganyan ?? 0);
  }
  assert.ok(lost > won, `won ${won}, lost ${lost}`);
});

test("crime is quick: after ten days it has made more than honest work, whatever comes of it later", () => {
  const gain = (path: (typeof PATHS)[number], seed: number): number => {
    const { l } = live(path, seed, 10);
    return l.worth() - l.res.weeks[0];
  };
  let quick = 0,
    slow = 0;
  for (const seed of [1, 6, 9]) {
    quick += gain("suc", seed);
    slow += gain("durust", seed);
  }
  assert.ok(quick > slow, `crime ${quick}, honest work ${slow}`);
});
