// SON KÖY: the phone's two new rules (vehicles and the draw) and old saves.
import test from "node:test";
import assert from "node:assert/strict";
import { createTown, applyTownAction, actionInfo, economy, normalizeTown, validateTown, ticketPrize, VEHICLES, TICKET, RESALE } from "../public/games/son-kasaba/sim.js";

test("a vehicle costs, runs every month and sells for less than it cost", () => {
  const s = createTown();
  s.budget = 1_000_000;
  const v = VEHICLES.find((v) => v.id === "tanker"),
    water = s.metrics.water;
  assert.equal(applyTownAction(s, "buy:tanker@1"), true);
  assert.equal(s.budget, 1_000_000 - v.price);
  assert.equal(s.metrics.water, water + v.effects.water);
  assert.equal(economy(s).costs.vehicles, v.upkeep);
  assert.ok(actionInfo(s, "sell:tanker").reason, "not twice in one month");
  applyTownAction(s, "advance@1");
  const before = s.budget,
    now = s.metrics.water;
  assert.equal(applyTownAction(s, "sell:tanker@2"), true);
  assert.equal(s.budget, before + Math.round(v.price * RESALE));
  assert.equal(s.metrics.water, now - v.effects.water);
  assert.equal(economy(s).costs.vehicles, 0);
  assert.equal(validateTown(s), true);
});

test("the draw loses money on average, costs trust and cannot be re-rolled", () => {
  const back = TICKET.prizes.reduce((n, [chance, prize]) => n + (chance / 100) * prize, 0);
  assert.ok(back < TICKET.cost);
  const s = createTown(),
    twin = JSON.parse(JSON.stringify(s)),
    trust = s.metrics.trust;
  const prize = ticketPrize(s);
  assert.equal(ticketPrize(twin), prize);
  assert.equal(applyTownAction(s, "ticket@1"), true);
  assert.equal(s.metrics.trust, trust + TICKET.trust);
  assert.ok(actionInfo(s, "ticket").reason, "one ticket a month");
  assert.equal(validateTown(s), true);
});

test("a save from before the vehicles loads unchanged, and unknown vehicles are refused", () => {
  const s = createTown();
  delete s.vehicles;
  const old = normalizeTown("son-kasaba", JSON.parse(JSON.stringify(s)));
  assert.equal(old.budget, s.budget);
  assert.equal(validateTown(old), true);
  assert.equal(validateTown({ ...old, vehicles: ["rocket"] }), false);
});
