// SON KÖY: the phone's two new rules (vehicles and the draw) and old saves.
import test from "node:test";
import assert from "node:assert/strict";
import { EVENTS } from "../public/games/son-kasaba/data.js";
import { calendarMonth } from "../public/games/son-kasaba/village/light.js";
import { eventEligible, createTown, applyTownAction, actionInfo, economy, normalizeTown, validateTown, ticketPrize, VEHICLES, TICKET, RESALE } from "../public/games/son-kasaba/sim.js";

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
  const twin = createTown();
  applyTownAction(s, "advance@1");
  applyTownAction(twin, "advance@1");
  assert.equal(s.metrics.water, twin.metrics.water + v.effects.water + v.monthly.water, "it helps every month");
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

test("the four vehicles pay in different ways, and none prints money", () => {
  for (const v of VEHICLES) {
    assert.ok(Math.round(v.price * RESALE) < v.price);
    // Two full years of net earnings never exceed what is lost on resale by more than the price.
    assert.ok((v.income - v.upkeep) * 23 < v.price, v.id);
    assert.ok(Object.values(v.monthly).every((n) => n > 0), v.id);
  }
});

test("requests come in their season and every one of them can still come", () => {
  const seasonal = EVENTS.filter((e) => e.season);
  assert.ok(seasonal.length >= 20);
  for (const e of seasonal) {
    const months = Array.from({ length: 24 }, (_, i) => i + 1).filter((m) => m >= e.month && e.season.includes(calendarMonth(m)));
    assert.ok(months.length, `${e.id} never comes`);
    const s = createTown();
    for (s.month = e.month; s.month <= 24; s.month++)
      if (!months.includes(s.month)) assert.equal(eventEligible(s, e), false, `${e.id} in month ${s.month}`);
  }
  const by = (id) => EVENTS.find((e) => e.id === id).season;
  assert.ok(!by("winter-coal").includes(7), "no coal list in August");
  assert.deepEqual(by("mosque-iftaar"), [1, 2], "Ramadan is in February and March of the campaign");
});

test("no request shares its title with another", () => {
  for (const lang of [0, 1]) assert.equal(new Set(EVENTS.map((e) => e.title[lang])).size, EVENTS.length);
});

test("e-Vatandaş says what the save says, in three languages, and its applications are the desk's own", async () => {
  let lang = "tr";
  const old = globalThis.window;
  globalThis.window = { tlabI18n: { getLang: () => lang, localize: (a, b) => (lang === "tr" ? a : b || a) } };
  try {
    const { phoneHtml, villagePapers } = await import("../public/games/son-kasaba/phone.js");
    const s = createTown(), says = (i) => villagePapers(s)[i][2];
    s.debt = 0;
    s.buildings.forEach((b) => (b.open = true));
    assert.deepEqual(villagePapers(s).map((p) => p[3]), [false, false, false, false, false]);
    assert.match(phoneHtml(s, "citizen"), /Kayıtların temiz/);
    s.vehicles = ["tanker"]; s.debt = 33000; s.buildings[0].open = false; s.npcs[0].present = false;
    assert.match(says(3), /1 aracı/); assert.match(says(4), /330\.000 TL/); assert.match(says(2), /1 kapalı/); assert.match(says(1), /^1 kişi/);
    const before = JSON.stringify(s);
    for (lang of ["tr", "en", "pl"]) {
      const page = phoneHtml(s, "citizen");
      assert.match(page, { tr: /Bakman gereken 3 kayıt/, en: /3 entries need/, pl: /Wpisy wymagające uwagi: 3/ }[lang]);
      assert.match(page, /data-command="civic:housing"/);
      assert.doesNotMatch(page, /<input|<form|undefined|e-?devlet/i);
    }
    assert.equal(JSON.stringify(s), before, "reading changes nothing");
  } finally {
    if (old === undefined) delete globalThis.window;
    else globalThis.window = old;
  }
});
