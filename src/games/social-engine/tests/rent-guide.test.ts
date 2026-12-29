import test from "node:test";
import assert from "node:assert/strict";
import { DAY, START_MIN, TPM, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { evSahibi } from "../sim/player.ts";
import { phoneMinute, rentByPhone } from "../sim/phone.ts";
import { financeAct } from "../sim/money/finance.ts";
import { leadOf } from "../sim/time/guide.ts";
import { GOALS } from "../sim/time/goals.ts";
import { weigh } from "../sim/time/pass.ts";
import { SERVICES, isHere } from "../world/district.ts";
import { semtiGetir } from "../world/areas/index.ts";
import { gec } from "../sim/gecis.ts";

function life(cash: number, bank: number, owed = 1100, goal = "rent") {
  const w = createWorld(3, "Umut"),
    p = w.player;
  for (const g of GOALS) {
    if (g.id === goal) break;
    p.done[`g:${g.id}`] = 1;
  }
  p.home.rent = 1100;
  p.money = cash;
  p.fin.bank = bank;
  p.rent.owed = owed;
  p.rent.since = 13 * DAY + hm(20);
  w.tick = (17 * DAY + hm(11) - START_MIN) * TPM;
  return w;
}

test("unpaid rent on May 5, 8, 11 and 14 gives different useful reminders with no new draws", () => {
  const w = life(1021.82, 0),
    other = life(1021.82, 0, 0);
  for (const day of [17, 20, 23, 26]) {
    for (const v of [w, other]) {
      v.tick = (day * DAY + hm(11) - START_MIN) * TPM;
      phoneMinute(v, minuteOf(v));
    }
    assert.deepEqual([w.rng, w.rng2], [other.rng, other.rng2]);
  }
  const rents = w.player.phone.msgs.filter((q) => q.kind === "kira");
  assert.equal(rents.length, 4);
  assert.equal(new Set(rents.map((q) => q.text)).size, 4);
  for (const q of rents) {
    assert.match(q.text, /₺1\.100/);
    assert.match(q.text, /₺78,18 eksik/);
    assert.match(weigh(w, q, [])!.text, /ATM/);
    assert.equal(q.until, q.m + 3 * DAY);
  }
  assert.match(rentByPhone(w), /₺78,18 eksik.*ATM.*yatırıp dene/);
  assert.equal(w.player.rent.owed, 1100);
  const lead = leadOf(w, "rent")!;
  assert.equal(lead.id, "rent");
  assert.match(lead.text, /₺78,18 eksik/);
  assert.ok(lead.app === "is" || lead.opts?.includes("job"));
});

test("the first unpaid instalment goes to Bankam, including when the next goal is three rents", () => {
  for (const goal of ["rent", "rents"]) {
    const w = life(0, 1100, 2200, goal),
      lead = leadOf(w, goal)!;
    assert.equal(lead.id, goal);
    assert.equal(lead.app, "banka");
    assert.ok(!lead.at && !lead.tab);
    assert.match(lead.text, /Kirayı gönder.*₺1\.100/);
    phoneMinute(w, minuteOf(w));
    const note = w.player.phone.msgs.find((q) => q.kind === "kira")!;
    assert.match(note.text, /₺2\.200/);
    assert.match(note.text, /Bankam.*₺1\.100/);
    assert.match(rentByPhone(w), /gönderildi/);
    assert.equal(w.player.rent.owed, 1100);
    assert.equal(w.player.fin.bank, 0);
  }
});

test("with split funds the signpost names the ATM deposit and changes after paying it in", () => {
  const w = life(701, 399.5),
    lead = leadOf(w, "rent")!;
  assert.equal(lead.svc, "atm");
  assert.match(lead.text, /ATM.*₺700,50/);
  assert.ok(SERVICES.some((s) => s.id === "atm" && isHere(s) && s.x === lead.at?.[0] && s.y === lead.at?.[1]));
  assert.match(rentByPhone(w), /ATM.*₺700,50.*yatırıp dene/);
  financeAct(w, "atm", "yatir", 700.5);
  assert.equal(leadOf(w, "rent")?.app, "banka");
  assert.match(rentByPhone(w), /gönderildi/);
  assert.equal(w.player.money, 0.5);
  assert.equal(w.player.rent.owed, 0);
});

test("hand cash only to a visible landlord, otherwise use a real ATM and never pursue a settled bill", () => {
  const w = life(1100, 0),
    owner = w.npcs.find((n) => n.id === evSahibi(w))!;
  owner.hidden = null;
  assert.equal(leadOf(w, "rent")?.npc, owner.id);
  assert.ok(leadOf(w, "rent")?.opts?.includes("rent"));
  owner.hidden = owner.home;
  assert.equal(leadOf(w, "rent")?.svc, "atm");
  w.player.rent.owed = 0;
  assert.notEqual(leadOf(w, "rent")?.svc, "atm");
});

test("the deposit is made at a machine in the current quarter, even away from home", async () => {
  await semtiGetir("kadikoy");
  const w = life(400, 700);
  gec(w, "kadikoy");
  const lead = leadOf(w, "rent")!;
  assert.equal(lead.svc, "atm");
  assert.ok(SERVICES.some((s) => s.id === "atm" && isHere(s) && s.x === lead.at?.[0] && s.y === lead.at?.[1]));
  phoneMinute(w, minuteOf(w));
  const note = w.player.phone.msgs.find((q) => q.kind === "kira")!;
  assert.match(note.text, /ATM.*₺400.*Bankam/);
});

test("an overdraft cannot swallow cash that could pay the entire rent by hand", () => {
  const w = life(1100, -50),
    owner = w.npcs.find((n) => n.id === evSahibi(w))!;
  owner.hidden = owner.home;
  assert.match(rentByPhone(w), /elden ₺1\.100/);
  const lead = leadOf(w, "rent")!;
  assert.equal(lead.app, "kisi");
  assert.equal(lead.tab, owner.id);
  assert.equal(w.player.fin.bank, -50);
  assert.equal(w.player.money, 1100);
});
