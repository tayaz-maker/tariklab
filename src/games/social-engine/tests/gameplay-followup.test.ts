import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, minuteOf } from "../core/time.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { beginPass, passMinute, resumePass } from "../sim/time/pass.ts";
import { paperFor } from "../sim/time/years.ts";
import { openingLead, openingStart } from "../sim/time/opening.ts";
import { EK } from "../world/people/ses.ts";
import { semtiGetir } from "../world/areas/index.ts";
import { gec } from "../sim/gecis.ts";
import { leadOf, needOf } from "../sim/time/guide.ts";
import { semtYolu } from "../ui/street/semtler.ts";
import { hedefler } from "../sim/time/goals.ts";
import { SERVICES } from "../world/district.ts";

test("resuming a year acknowledges an empty purse until funds recover", () => {
  const w = createWorld(8722);
  const a = beginPass(w, minuteOf(w) + DAY, true);
  a.paper = paperFor(minuteOf(w));
  const step = (bank: number) => {
    w.player.money = 0;
    w.player.fin.bank = bank;
    const stops = passMinute(w, a);
    if (stops.length) resumePass(w, a);
    return stops.some((s) => s.text.startsWith("Paran bitti"));
  };
  assert.ok(step(0));
  for (let i = 0; i < 60; i++) assert.equal(step(0), false, String(minuteOf(w)));
  assert.equal(step(50), false);
  assert.ok(step(0));
});

test("a nap is ninety minutes, not half an hour", () => {
  assert.match(EK.KESTIRME.join(" "), /[Bb]ir buçuk saat/);
  for (const q of EK.KESTIRME) assert.doesNotMatch(q, /yarım saat/i);
});

test("the first envelope names the person to approach and the action", () => {
  const w = createWorld(3107);
  openingStart(w);
  w.player.opening!.at = "zarf";
  assert.match(openingLead(w)!.text, /Cemo.*konuş/);
});

test("a goal in another district uses the same gate and destination page as the route card", async () => {
  const w = createWorld(991);
  for (const id of ["kadikoy", "konak"]) {
    await semtiGetir(id);
    gec(w, id);
    Object.assign(w.player, { x: 10, y: 14, held: null });
    const goal = leadOf(w)!;
    const way = semtYolu(w, "daramcik")!;
    assert.deepEqual(goal.at, [way.x, way.y], id);
    assert.equal(goal.sayfa, way.sayfa);
  }
});

test("a tired traveller at night can rest nearby when their bed is in another city", async () => {
  const w = createWorld(991);
  await semtiGetir("cankaya");
  gec(w, "cankaya");
  Object.assign(w.player, { energy: 2, held: null, hunger: 5, x: 10, y: 14 });
  w.tick = 15 * 60 * TPM;
  const need = needOf(w)!;
  assert.equal(need.id, "yorgun");
  assert.ok(need.at && need.at[0] >= 0);
});

test("a full bucket before opening points to the fish counter with its hours, not another cast", () => {
  const w = createWorld(3107);
  Object.assign(w.player.done, { out: 1, met: 3, tea: 1, ate: 1, errand: 1, treat: 1, slept: 1 });
  w.player.fish = 8;
  const lead = leadOf(w, "fish")!;
  assert.equal(lead.id, "fish");
  assert.match(lead.text, /08:00.*18:30/);
  assert.deepEqual(lead.at, [29.5, 10.5]);
});

test("a district with no fishing spot has a route to the waterfront", async () => {
  const w = createWorld(991);
  await semtiGetir("cankaya");
  gec(w, "cankaya");
  for (const g of hedefler(w)) if (g.id !== "fish") w.player.done["g:" + g.id] = 1;
  const goal = leadOf(w)!;
  assert.equal(goal.id, "fish");
  const route = semtYolu(w, "daramcik")!;
  assert.deepEqual(goal.at, [route.x, route.y]);
  assert.match(goal.text, /Rıhtım/);
});

test("the two cities chapter points to the passport counter, then the flight and the tea house", async () => {
  await semtiGetir("mokotow");
  await semtiGetir("srodmiescie");
  const w = createWorld(9, "Hania", DEFAULT_LOOK, true, { kok: "pl.lodz", age: 27, faith: "hristiyan" });
  w.player.opening = undefined;
  const only = (id: string) => {
    for (const g of hedefler(w)) w.player.done["g:" + g.id] = 1;
    delete w.player.done["g:" + id];
    const l = leadOf(w)!;
    assert.equal(l.id, id);
    return l;
  };
  gec(w, "mokotow");
  const to = semtYolu(w, "srodmiescie")!;
  assert.deepEqual(only("plpas").at, [to.x, to.y]);
  assert.equal(only("plpas").sayfa, to.sayfa);
  assert.match(only("plpas").text, /Śródmieście/);
  gec(w, "srodmiescie");
  const office = SERVICES.find((s) => s.id === "daire" && s.x >= 0)!;
  assert.deepEqual(only("plpas").at, [office.x, office.y]);
  const flight = semtYolu(w, "ucak:istanbul")!;
  assert.deepEqual(only("plucus").at, [flight.x, flight.y]);
  assert.equal(only("plucus").sayfa, flight.sayfa);
  assert.match(only("plucus").text, /İstanbul/);
  gec(w, "daramcik");
  assert.ok(only("plcay").at);
});
