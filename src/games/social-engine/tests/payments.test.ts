// An account can be overdrawn after the lawyer, a fire or an unpaid fine. A negative balance is neither a payment nor a refund.
import test from "node:test";
import assert from "node:assert/strict";
import { gunNo } from "../core/genelge.ts";
import { tl } from "../core/money.ts";
import { DAY, START_MIN, TPM, hm, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { momentAct, momentView } from "../sim/work/career.ts";
import { chaseMinute, pullOver, pursue } from "../sim/crime/chase.ts";
import { newCare } from "../sim/body/clinic.ts";
import { createWorld } from "../sim/create.ts";
import { cagir, damaAct } from "../sim/street/dama.ts";
import { an } from "../sim/body/fate.ts";
import { financeMinute } from "../sim/money/finance.ts";
import { gelecek, geziGir, kapi, kendiGecesi } from "../sim/play/gezi.ts";
import { answer, text } from "../sim/phone.ts";
import { able, owedOnCard, spend } from "../sim/money/purse.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { fromShop, openShop } from "../sim/work/shop.ts";
import { oderMi, vefaMinute, vefaOf } from "../sim/family/vefa.ts";
import { GAS_BILL, winterMinute } from "../sim/time/winter.ts";

function at(w: World, m: number): void {
  w.tick = (m - START_MIN) * TPM;
  assert.equal(minuteOf(w), m);
}
function life(day = 12, hour = 10): World {
  const w = createWorld(9, "Deniz", undefined, true, { origin: "ogrenci", sex: "e", ev: "isci", town: "van" }),
    p = w.player;
  at(w, day * DAY + hm(hour));
  Object.assign(p, { money: 0, hunger: 15, energy: 80, x: 10.5, y: 5.5, held: null, sleepUntil: 0 });
  p.fin.bank = -340;
  p.phone.plan = 1e9;
  return w;
}
const funds = (w: World): number[] => [w.player.money, w.player.fin.bank];

for (const [k, id, what, ids] of [
  ["aile", "ara", "yemek", ["0", "1", "2"]],
  ["aile", "beden", "dis:uyandi", ["1", "2"]],
  ["aile", "mahalle", "yeni:tabela:elif:", ["1", "2"]],
  ["takvim", "yilbasi", "y1", ["1", "2", "3"]],
  ["para", "kur", "elif", ["1", "3"]],
  ["can", "tefeci", "an", ["0", "1", "2"]],
] as const) {
  test(`an overdrawn account leaves the same free answers as an empty one: ${id} ${what}`, () => {
    const w = life(), p = w.player;
    p.care = newCare(w);
    w.folk = { y: 2017, plan: [], pairs: {}, log: [] };
    if (k === "can") an(w, id);
    else p.career.at = { k, id, what, m: minuteOf(w), step: 0 };
    p.fin.bank = 0;
    const free = momentView(w)!;
    assert.deepEqual(free.ways.map((q) => q.id), ids);
    p.fin.bank = -340;
    assert.deepEqual(momentView(w), free);
    const said = momentAct(w, ids.at(-1)!);
    assert.ok(said.length > 5 && !said.includes("Cebin yetmedi"), said);
    assert.equal(p.career.at, null);
    if (k === "can") assert.ok(!p.omur?.acik.some((q) => q.k === id));
    else assert.deepEqual(funds(w), [0, -340]);
  });
}

test("a free concert stays free at the box office, at the door and in the routine", () => {
  const w = life(), list = gelecek(w, 9).slice(0, 8), i = list.findIndex((o) => o.k === "konser");
  assert.ok(i >= 0);
  assert.equal(kendiGecesi(w), i + 1);
  const ticket = `bilet:${i + 1}`;
  serviceAct(w, "program", `sec:${i + 1}`, 0);
  const button = serviceView(w, "program").groups.flatMap((g) => g.actions).find((a) => a.id === ticket)!;
  assert.match(button.label, /bedava/);
  assert.ok(!button.off);
  serviceAct(w, "program", ticket, 0);
  at(w, list[i].m);
  const { x, y } = kapi(list[i]);
  Object.assign(w.player, { x, y });
  assert.equal(geziGir(w, () => {}), "");
  assert.equal(w.player.gezi?.plan?.st, "icinde");
  assert.deepEqual(funds(w), [0, -340]);
});

test("a card purchase does not pay off an overdraft or exceed its remaining limit", () => {
  const w = life(), p = w.player;
  p.fin.card = { limit: 500, open: 0, owed: 0, min: 0, by: 0, next: 1e9, miss: 0, how: "yok", taksit: [], since: 0 };
  assert.equal(spend(p, 50, "yemek"), 0);
  assert.deepEqual(funds(w), [0, -340]);
  assert.equal(p.fin.card.open, 50);
  assert.equal(able(p, "yemek"), 450);
  assert.equal(spend(p, 451, "yemek"), null);
  assert.equal(spend(p, 450, "yemek"), 0);
  assert.equal(p.fin.card.open, 500);
  assert.deepEqual(funds(w), [0, -340]);
});

test("six instalments add up to the original price down to the last kurus", () => {
  const w = life(), p = w.player;
  p.fin.bank = 0;
  for (const limit of [500, 1000, 1234.56]) {
    p.fin.card = { limit, open: 0, owed: 0, min: 0, by: 0, next: 1e9, miss: 0, how: "yok", taksit: [], since: 0 };
    assert.equal(spend(p, limit, "eşya"), 0);
    assert.equal(p.fin.card.taksit[0].left, 6);
    assert.equal(owedOnCard(p), limit);
    assert.equal(able(p, "eşya"), 0);
  }
});

test("an empty or negative debit cannot write off a debt or move cash between accounts", () => {
  const w = life(), p = w.player;
  assert.equal(spend(p, 0), 0);
  assert.equal(spend(p, -340), null);
  assert.deepEqual(funds(w), [0, -340]);
  p.money = 500;
  assert.equal(spend(p, 20), 20);
  assert.deepEqual(funds(w), [480, -340]);
});

test("the draft check cannot put the overdraft in one's pocket", () => {
  const w = life(), p = w.player;
  p.service.st = "kacak";
  p.career.at = { k: "asker", id: "", m: minuteOf(w), what: "kontrol" };
  assert.match(momentAct(w, "ver"), /Ceza yazıldı/);
  assert.equal(p.held, "asker");
  assert.deepEqual(funds(w), [0, -340]);
});

test("the second missed instalment does not erase a guarantor's existing debt", () => {
  const w = life(63), n = w.npcs.find((q) => q.id === "elif")!;
  n.money = 0;
  assert.equal(oderMi(w, n, 63), false);
  const v = vefaOf(w);
  v.kefil = { id: n.id, sum: 3000, ay: 270, kalan: 6, next: minuteOf(w), gec: 1 };
  vefaMinute(w, minuteOf(w));
  assert.equal(v.kefil.kalan, 4);
  assert.deepEqual(funds(w), [0, -340]);
});

test("a taxi stopping at the ATM cannot withdraw a negative balance", () => {
  const w = life(), p = w.player;
  p.fin.bank = 100;
  w.rng2 = 4;
  cagir(w, "rihtim");
  assert.ok(w.taksi);
  w.taksi.st = "bekler";
  p.fin.bank = -340;
  p.career.at = { k: "un", id: "dama:", m: minuteOf(w), what: "kart" };
  assert.match(damaAct(w, "0", true), /ATM/);
  assert.deepEqual(funds(w), [0, -340]);
});

test("a fake prize never produces a negative debit in the bank message", () => {
  const w = life(), p = w.player;
  w.rng2 = 4;
  p.rpg.attr.zihin = 1;
  const id = text(w, "banka", "Ödül", { kind: "tuzak", opts: [{ id: "gor", label: "Bak" }] });
  assert.match(answer(w, id, "gor"), /ders/);
  assert.ok(p.phone.msgs.at(-1)!.text.includes(tl(0)));
  assert.deepEqual(funds(w), [0, -340]);
});

test("the roadside fine and the plate letter name only money actually collected", () => {
  const w = life(), p = w.player;
  assert.ok(pursue(w, "hiz"));
  assert.ok(pullOver(w).includes(tl(0)));
  p.law.plaka = { m: minuteOf(w), id: 1, how: "own" };
  chaseMinute(w, minuteOf(w));
  assert.ok(p.phone.msgs.at(-1)!.text.includes(tl(0)));
  assert.deepEqual(funds(w), [0, -340]);
});

test("the shop till pays its own bill without borrowing from one's pocket to clear an overdraft", () => {
  const w = life(1, 11), p = w.player;
  p.fin.bank = 60000;
  openShop(w, "selvi", "bakkal");
  assert.ok(p.shop);
  p.shop.till = 500;
  p.fin.bank = -340;
  p.money = 0;
  assert.ok(fromShop(w, 40));
  assert.equal(p.shop.till, 460);
  assert.ok(fromShop(w, 460));
  assert.equal(p.shop.till, 0);
  assert.deepEqual(funds(w), [0, -340]);
});

test("a gas bill covers the heating, not the overdraft", () => {
  const w = life(gunNo("2017-12-01"), 9), p = w.player;
  p.home = { kind: "kira", tier: 2, rent: 2100, prop: null };
  p.money = 1000;
  winterMinute(w, minuteOf(w));
  assert.deepEqual(funds(w), [1000 - GAS_BILL[2], -340]);
});

test("seizing a deposit does not take any more than the debt being collected", () => {
  const w = life(10, 9), f = w.player.fin, m = minuteOf(w);
  f.deposit = { kind: "mevduat", amount: 1000, rate: 7, since: m - DAY, until: m + 30 * DAY };
  f.icra = { debt: 100, since: m - DAY, stage: 1 };
  financeMinute(w, m);
  assert.equal(f.icra, null);
  assert.equal(f.deposit.amount, 900);
  assert.deepEqual(funds(w), [0, -340]);
});

test("one instalment paid by hand leaves any overdraft alone", () => {
  const w = life(1, 11), p = w.player;
  p.money = 1000;
  p.fin.loan = { principal: 2000, rate: 0.0139, months: 12, paid: 0, instalment: 182, missed: 0, nextDue: minuteOf(w) + 30 * DAY };
  assert.match(serviceAct(w, "banka", "taksit", 0), /taksit ödendi/);
  assert.deepEqual(funds(w), [818, -340]);
});

test("a third missed loan payment adds to the existing enforcement file, preserving its date and stage", () => {
  const w = life(65), f = w.player.fin, m = minuteOf(w);
  f.icra = { debt: 250, since: m - 30 * DAY, stage: 2 };
  f.loan = { principal: 2000, rate: 0.0139, months: 12, paid: 2, instalment: 182, missed: 2, nextDue: m };
  financeMinute(w, m);
  assert.equal(f.loan, null);
  assert.deepEqual(f.icra, { debt: 250 + 2093, since: m - 30 * DAY, stage: 2 });
});
