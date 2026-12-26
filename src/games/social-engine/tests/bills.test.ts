// What comes through the letter box, what lies on a card and what is put aside: that a kilowatt hour costs what it cost, that every lira
// has two ends, that whoever does not pay loses the light and gets it back, that a card never lends more than it said, that nothing here
// makes money out of nothing, and that a year told in five-minute steps pays the same bills as a year lived.
import test from "node:test";
import assert from "node:assert/strict";
import type { BillKind, World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, hm, minuteOf } from "../core/time.ts";
import { r2, tl } from "../core/money.ts";
import { levelIn, monthNo } from "../core/prices.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { momentAct, momentView, ownToAnswer, quietWay } from "../sim/work/career.ts";
import { beginPass, endPass, passMinute, resumePass } from "../sim/time/pass.ts";
import { agenda } from "../sim/time/agenda.ts";
import { bringForward, decodeSave, encodeSave } from "../sim/save.ts";
import { netWorth } from "../sim/money/finance.ts";
import { estateOf } from "../sim/family/heir.ts";
import { newSpouse } from "../sim/family/household.ts";
import { makeKid } from "../sim/family/child.ts";
import { fade } from "../sim/money/prices.ts";
import { doThing } from "../sim/family/house.ts";
import { cook } from "../sim/street/selvili.ts";
import { handWash } from "../sim/body/wear.ts";
import { answer } from "../sim/phone.ts";
import { fromPurse } from "../sim/money/estate.ts";
import { able, cardRoom, owedOnCard, spend } from "../sim/money/purse.ts";
import { billDates, billsMinute, billsOf, breach, dated, dropLine, join, leave, lineAt, monthOf, monthSum, owedFor, payBill, powerADay, powerOn, takeLine, waterADay, waterOn } from "../sim/money/bills.ts";
import { advance, cardMinute, cardRate, cashRoom, dropCard, limitFor, payCard, takeCard, cardWhen } from "../sim/money/card.ts";
import { COIN_FELL, COIN_FROM, KEY_PRICE, besWorth, buyCoin, coinOpen, coinUsd, coinWorth, gunView, hostOf, leaveGun, moveCold, nestMinute, sellCoins, startBes, stateShare, stopBes, vested } from "../sim/money/nest.ts";
import { BOXES, CARD, CLUBS, COIN, GUN, LEAVE, LINES, POWER, REOPEN, SAID, WATER } from "../world/money/bills.ts";

const purse = (w: World): number => r2(w.player.money + w.player.fin.bank);
const near = (a: number, b: number, d: number, what = ""): void => assert.ok(Math.abs(a - b) <= d, `${what} ${a} and ${b}`);
function life(seed = 5, bank = 4000, day = 40): World {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex: "k", age: 29, ev: "isci", town: "van" });
  w.tick = (day * DAY + hm(8) - 300) * TPM;
  minuteOf(w);
  Object.assign(w.player, { money: 100 }).fin.bank = bank;
  w.player.service.st = "muaf";
  return w;
}
const waged = (w: World, pay = 1500): void => {
  const d = dayOf(minuteOf(w));
  w.player.career.days = 300;
  w.player.career.job = { post: "firin", rung: 0, m: 0, up: 0, trial: 0, note: 60, off: false, pay, day: d, in: 0, miss: 0, worked: 0, since: d - 300, leave: 5, away: 0, mate: 0 } as World["player"]["career"]["job"];
};
/** Days go by at the letter box, at the bank and nowhere else: this one, if there is something left of it, and the ones after it. */
function days(w: World, n: number, each?: (w: World) => void): void {
  const from = dayOf(minuteOf(w) + 10);
  for (let d = from; d < from + n; d++) for (let t = 0; t < DAY; t += 10) {
    if (d * DAY + t <= minuteOf(w)) continue;
    w.tick = (d * DAY + t - 300) * TPM;
    const m = minuteOf(w);
    billsMinute(w, m);
    cardMinute(w, m);
    nestMinute(w, m);
    if (w.player.career.at) momentAct(w, quietWay(w));
    Object.assign(w.player, { held: null, sleepUntil: 0 });
    if (t === hm(20)) each?.(w);
  }
}
const unread = (w: World, kind: string): number => w.player.phone.msgs.filter((q) => q.kind === kind && !q.read).length;

test("a kilowatt hour and a cubic metre cost what they cost in the year they were used, and go on with everything else after that", () => {
  for (const t of [POWER, WATER]) {
    assert.equal(t.h.length, 16, "eight years, half by half");
    for (let k = 0; k < t.h.length; k++) {
      const m = Math.round((256 + k * 182.625 + 40) * DAY);
      assert.equal(Math.floor(monthNo(m) / 6), k);
      near(dated(t, m) * levelIn(monthNo(m)), t.h[k], 0.0006, `half year ${k}`);
    }
    assert.equal(dated(t, 90 * DAY), t.y17);
    // past the end of the table it is one price in the lira of 2017 for good
    const late = [12, 20, 40].map((y) => dated(t, y * 365 * DAY));
    assert.ok(late.every((v) => Math.abs(v - late[0]) < 1e-9));
  }
});

test("the meter turns with whoever lives there and whatever stands there, and hardly at all when nobody does", () => {
  const w = life(),
    p = w.player,
    june = 60 * DAY,
    may = (f: () => void): [number, number] => {
      f();
      return [powerADay(p, june), waterADay(p, june)];
    },
    alone = may(() => (p.house.items = [])),
    things = may(() => (p.house.items = ["tv", "camasir", "akvaryum"].map((k, i) => ({ id: i, k, x: 0, y: 0 })) as World["player"]["house"]["items"]));
  assert.ok(things[0] > alone[0] + 1 && things[1] > alone[1], "a television, a machine, fish");
  const two = may(() => {
    Object.assign(p.love, { who: "burak", stage: 4, since: 0, huzur: 70 });
    p.love.es = newSpouse(w, w.npcs.find((n) => n.id === "burak")!, june);
  });
  assert.ok(two[0] > things[0] + 0.9 && two[1] > things[1] + 0.1);
  const three = may(() => p.love.kids.push(Object.assign(makeKid(w, june - 700 * DAY, "burak", "Ada"), { care: "nine", next: 1e12 })));
  assert.ok(three[0] > two[0] && three[0] < two[0] + 0.9, "a child for half");
  assert.ok(powerADay(p, 260 * DAY) > powerADay(p, june), "and more in the dark months");
  p.held = "memleket";
  assert.ok(powerADay(p, june) < three[0]);
  Object.assign(p.love, { stage: 0, kids: [], es: null });
  assert.equal(waterADay({ ...p, house: { ...p.house, items: [] } } as World["player"], june), 0, "nobody there, no water");
  // two people with a machine pay about what two people with a machine paid in 2017: fifty to seventy a month for light, thirty for water
  Object.assign(p, { held: null });
  p.love.stage = 4;
  const bill = monthOf(w, "el"),
    water = monthOf(w, "su");
  assert.ok(bill > 45 && bill < 75, `₺${bill}`);
  assert.ok(water > 25 && water < 42, `₺${water}`);
});

test("the bank sees to it: a year of bills, each paid on its last day, and not a lira unaccounted for", () => {
  const w = life(7, 9000, 45),
    p = w.player,
    b = billsOf(w);
  b.net = "ev";
  assert.equal(b.auto, true, "nobody has to ask for that");
  const from = purse(w);
  let sent = 0;
  days(w, 365);
  for (const q of p.phone.msgs) if (["elektrik", "suidare", "net"].includes(q.from)) {
    assert.ok(q.read, "nothing to answer");
    sent++;
  }
  const gone = from - purse(w);
  assert.ok(sent >= 30, `${sent} letters`); // the oldest have made room
  assert.ok(gone > 1150 && gone < 1500, `₺${gone} in a year`);
  assert.equal(b.due.filter((q) => q.late).length, 0);
  assert.deepEqual(b.cut, {});
  assert.ok(b.due.length <= 2);
});

test("nobody pays: a second paper, a little dearer, then a seal; and all of it brings the light back the same day", () => {
  const w = life(9, 3000, 48),
    p = w.player,
    b = billsOf(w);
  b.auto = false;
  days(w, 13); // from the fifth of June to the eighteenth: both have been read
  assert.equal(b.due.length, 2);
  assert.ok(unread(w, "fatura") >= 2, "they wait in the telephone");
  const first = b.due.find((q) => q.k === "el")!.sum;
  days(w, 5);
  const el = b.due.find((q) => q.k === "el")!;
  assert.ok(el.late);
  near(el.sum, r2(first * 1.02), 0.011, "two in the hundred for being late");
  assert.ok(billDates(w).some((q) => q.id === "fatura:el" && q.heavy && /kesilecek/.test(q.title)));
  assert.ok(powerOn(p) && waterOn(p));
  days(w, 19);
  assert.ok(!powerOn(p), "a seal on the meter");
  // what does not work now
  p.house.items = [{ id: 1, k: "tv", x: 0, y: 0 }] as World["player"]["house"]["items"];
  assert.match(doThing(w, 1), /Elektrik yok/);
  p.inv.erzak = 5;
  const mood = p.stats.moral;
  days(w, 1);
  assert.equal(p.inv.erzak, 4, "the fridge is a cupboard");
  assert.ok(p.stats.moral < mood);
  days(w, 9);
  assert.ok(!waterOn(p));
  p.inv.erzak = 3;
  assert.match(cook(w), /su yok/);
  assert.match(handWash(w), /musluk kuru/);
  assert.equal(p.inv.erzak, 3, "nothing has been used up");
  // paid through the message, with everything that has come since
  const owed = owedFor(w, "el"),
    had = purse(w),
    q = [...p.phone.msgs].reverse().find((x) => x.kind === "fatura" && x.ref === "el" && !x.mine)!;
  assert.ok(owed > first + REOPEN.el - 0.01);
  assert.match(answer(w, q.id, "ode"), /Elektrik açıldı/);
  near(had - purse(w), owed, 0.011, "all of it and no more");
  assert.ok(powerOn(p));
  assert.equal(owedFor(w, "el"), 0);
  assert.match(payBill(w, "el"), /Ödenecek bir şey yok/);
  assert.match(payBill(w, "su"), /Su açıldı/);
  // there is water again: a pot goes on, one share of food goes into it, and it is eaten
  const pots = p.done.cooked ?? 0;
  p.hunger = 60;
  const said = cook(w);
  assert.ok(said.length > 30 && !/su yok|Dolap boş|undefined|[{}]/.test(said), said);
  assert.equal(p.inv.erzak, 2);
  assert.equal(p.done.cooked, pots + 1);
  assert.ok(p.hunger < 30);
});

test("no money for it: the bank tries again every day, and nobody is ever below nothing", () => {
  const w = life(11, 0, 48),
    p = w.player,
    b = billsOf(w);
  p.money = 1;
  days(w, 50);
  assert.ok(b.due.length >= 3 && b.due.some((q) => q.late));
  assert.equal(purse(w), 1);
  assert.match(payBill(w, "el"), /gerekiyor/);
  p.fin.bank = 4000;
  days(w, 1);
  assert.deepEqual(b.due.filter((q) => q.late), [], "as soon as there is something to pay it with");
  assert.ok(purse(w) > 3000 && p.fin.bank >= 0 && p.money >= 0);
  // another door has other meters: what was cut stays cut behind the old one, what was owed is owed all the same
  b.auto = false;
  days(w, 70);
  assert.ok(!powerOn(p));
  const owed = r2(b.due.reduce((s, q) => s + q.sum, 0));
  p.home = { ...p.home, tier: 2, since: minuteOf(w) };
  days(w, 1);
  assert.ok(powerOn(p) && waterOn(p), "light behind the new door");
  // and what is owed behind the old one is taken from the account, whoever was told to pay
  assert.ok(!b.due.some((q) => q.old), "nobody walks away from a bill");
  assert.ok(purse(w) < 4000 - owed + 1);
});

test("a line: a promise of twenty-four months, dearer to break the earlier it is, and none at all makes do with the telephone", () => {
  const w = life(13, 40000),
    p = w.player,
    b = billsOf(w);
  p.phone.plan = 1e12;
  assert.equal(b.net, "", "nobody has one who has nothing to plug into it");
  assert.equal(lineAt(w), 1, "the telephone stands in");
  p.phone.plan = 0;
  assert.equal(lineAt(w), 0);
  p.phone.plan = 1e12;
  assert.match(takeLine(w, "ev"), /Bağlandı/);
  assert.equal(lineAt(w), 2);
  assert.equal(takeLine(w, "ev"), "");
  const whole = breach(w);
  near(whole, 24 * 9, 0.01);
  days(w, 200);
  assert.ok(breach(w) < whole - 50 && breach(w) > 0);
  const fee = breach(w);
  assert.match(dropLine(w), /cayma bedeli/);
  assert.ok(owedFor(w, "net") >= fee, "on the last bill");
  assert.match(takeLine(w, "hizli"), /eski fatura/);
  payBill(w, "net");
  assert.match(takeLine(w, "hizli"), /Hızlı/);
  days(w, 24 * 30 + 3);
  assert.equal(breach(w), 0);
  assert.match(dropLine(w), /kabloyu istemediler/);
  assert.equal(owedFor(w, "net") > LINES.hizli.price + 1, false);
  // a life that already worked on a screen wakes up with a line of its own
  const old = life(14);
  delete old.player.bills;
  old.player.house.items.push({ id: 5, k: "bilgisayar", x: 0, y: 0 } as World["player"]["house"]["items"][number]);
  assert.equal(billsOf(old).net, "ev");
});

test("a membership: a month for nothing, then every month, whether it is opened or not; and it ends by itself when it cannot be paid", () => {
  const w = life(15, 900, 50),
    p = w.player,
    b = billsOf(w);
  for (const id of Object.keys(CLUBS)) assert.match(join(w, id), /ilk ay bedava/);
  const had = purse(w);
  days(w, 28);
  assert.ok(had - purse(w) < 80, "bills, and no club yet");
  p.held = "memleket";
  let told = 0;
  days(w, 60, () => (told = p.phone.msgs.filter((q) => q.from === "uyelik").length));
  assert.ok(told >= 3, "a box, and a word about what was not opened");
  const sum = Object.values(CLUBS).reduce((s, q) => s + q.price, 0);
  near(p.done.uyelik, sum * 2, 0.01, "two months of all four");
  assert.match(leave(w, "sandik"), /üyeliğin bitti/);
  assert.equal(b.uye.sandik, undefined);
  p.money = 0;
  p.fin.bank = 0;
  days(w, 31);
  assert.deepEqual(b.uye, {});
  assert.equal(LEAVE.length, 3);
  assert.ok(BOXES.length >= 5);
});

test("what is laid on the counter comes out of the purse first and off the card after it, and a card never lends more than it said", () => {
  const w = life(17, 500, 60),
    p = w.player;
  p.money = 40;
  waged(w);
  const limit = limitFor(w);
  assert.ok(limit >= 2400 && limit <= 4000, `₺${limit} on a wage of 1500`);
  assert.equal(able(p, "ev"), 540);
  assert.match(takeCard(w), /Limitin/);
  assert.match(takeCard(w), /Kartın var/);
  assert.equal(able(p, "ev"), 540 + limit);
  assert.equal(able(p, "tavla"), 540, "not across a kitchen table");
  assert.equal(spend(p, 600, "tavla"), null);
  assert.equal(purse(w), 540, "and nothing has been taken for asking");
  // sixty of it off the card
  assert.equal(spend(p, 600, "çocuk"), 540);
  assert.equal(purse(w), 0);
  assert.equal(p.fin.card!.open, 60);
  // a big thing goes in six parts, and all of them count against the limit
  assert.equal(fromPurse(w, 900, "eşya"), true);
  assert.deepEqual(p.fin.card!.taksit, [{ what: "eşya", sum: 150, left: 6 }]);
  assert.equal(owedOnCard(p), 960);
  assert.equal(cardRoom(p, "ev"), limit - 960);
  assert.equal(spend(p, limit - 960 + 1, "ev"), null);
  assert.ok(spend(p, limit - 960, "ev") !== null);
  assert.equal(owedOnCard(p), limit);
  assert.equal(cashRoom(w), 0);
  assert.match(advance(w, 50), /en çok/);
  // in the drawer it lends nothing; for everything, one's own lira stays where it is
  p.fin.bank = 1000;
  assert.match(payCard(w, "hepsi"), /gerekiyor/);
  p.fin.bank = 6000;
  payCard(w, "hepsi");
  assert.equal(owedOnCard(p), 0);
  near(p.fin.bank, 6000 - limit, 0.01);
  cardWhen(w, "dur");
  assert.equal(cardRoom(p, "ev"), 0);
  cardWhen(w, "hep");
  const own = purse(w);
  assert.equal(spend(p, 80, "yemek"), 0);
  assert.equal(purse(w), own);
  assert.equal(p.fin.card!.open, 80);
});

test("a statement on the twenty-fourth: what was left has grown by what the law lets it, a third is the least, and who pays it all pays nothing for it", () => {
  const w = life(19, 9000, 60),
    p = w.player;
  waged(w);
  takeCard(w);
  const c = p.fin.card!;
  billsOf(w).auto = false;
  c.open = 1000;
  days(w, 10); // over the twenty-fourth of June
  assert.equal(c.open, 0);
  near(c.owed, 1000, 0.02, "the first month is lent for nothing");
  near(c.min, 300, 0.02);
  const ask = [...p.phone.msgs].reverse().find((q) => q.kind === "kart")!;
  assert.equal(ask.opts!.length, 2);
  answer(w, ask.id, "asgari");
  near(c.owed, 700, 0.02);
  assert.equal(c.min, 0);
  const left = c.owed,
    rate = cardRate(w, c.next);
  days(w, 31);
  near(c.owed, r2(left * (1 + (rate / 100) * 1.2)), 0.03, "and then it is not");
  payCard(w, "borc");
  assert.equal(c.owed, 0);
  assert.match(payCard(w, "borc"), /temiz/);
  days(w, 40);
  assert.equal(c.owed, 0, "nothing grows out of nothing");
  // cash out of the wall costs there and then
  const had = p.money,
    sum = cashRoom(w);
  assert.ok(sum >= 500);
  advance(w, sum);
  near(p.money - had, sum, 0.01);
  near(c.open, sum * 1.035, 0.02);
  assert.match(dropCard(w), /Önce borcu/);
  payCard(w, "hepsi");
  assert.match(dropCard(w), /makasla/);
  assert.equal(p.fin.card, null);
});

test("two statements nobody paid anything of and it stops working; three, and it goes to the lawyers", () => {
  const w = life(21, 0, 60),
    p = w.player;
  p.money = 0;
  waged(w);
  takeCard(w);
  const c = p.fin.card!;
  c.open = 1200;
  billsOf(w).auto = true;
  const was = p.fin.sicil;
  days(w, 47);
  assert.equal(c.miss, 1);
  assert.ok(p.fin.sicil < was);
  days(w, 31);
  assert.equal(c.miss, 2);
  assert.ok(c.shut);
  assert.equal(cardRoom(p, "ev"), 0);
  const owed = owedOnCard(p);
  days(w, 31);
  assert.equal(p.fin.card, null);
  assert.ok(p.fin.icra!.debt > owed, "with what lawyers cost");
  assert.equal(limitFor(w), 0);
  assert.match(takeCard(w), /İcra dosyan/);
  // whoever pays the least of it in time has it back
  const v = life(22, 5000, 60);
  waged(v);
  takeCard(v);
  Object.assign(v.player.fin.card!, { owed: 800, min: 240, miss: 2, shut: true, by: 0 });
  payCard(v, "borc");
  assert.equal(v.player.fin.card!.shut, undefined);
  assert.equal(v.player.fin.card!.miss, 0);
});

test("for old age: a quarter from the state, and later more and then less; whoever cannot wait leaves it there, and nobody gets rich by coming and going", () => {
  assert.deepEqual([2017, 2021, 2022, 2025, 2026, 2040].map((y) => stateShare(Math.round((y - 2017) * 365.25 + 100) * DAY)), [0.25, 0.25, 0.3, 0.3, 0.2, 0.2]);
  const w = life(23, 60000, 60),
    p = w.player;
  billsOf(w).net = "";
  startBes(w, 100);
  days(w, 365);
  const b = p.fin.bes!;
  near(b.mine, 1200, 0.01);
  near(b.state, 300, 0.01);
  assert.ok(b.fund > 1450 && b.fund < 1800, `₺${b.fund}`);
  assert.equal(vested(w, b), 0);
  const q = besWorth(w);
  near(q.mine + q.state, q.all, 0.02);
  assert.ok(q.now <= q.mine + 0.01);
  // out and in again a hundred times: not a lira more
  const had = purse(w) + q.now;
  stopBes(w);
  for (let i = 0; i < 100; i++) {
    startBes(w, 100);
    stopBes(w);
  }
  near(purse(w), had, 0.01);
  // what has been waited for
  for (const [y, age, part] of [[2.9, 40, 0], [3.1, 40, 0.15], [6.1, 40, 0.35], [10.1, 40, 0.6], [10.1, 57, 1]] as const) {
    const v = life(24, 100, Math.round(12 * 365));
    v.player.bio.born = minuteOf(v) - age * 365.25 * DAY;
    v.player.bio.age = age;
    v.player.fin.bes = { ay: 100, mine: 1000, state: 250, fund: 1500, since: minuteOf(v) - y * 365 * DAY };
    assert.equal(vested(v, v.player.fin.bes), part);
    const now = besWorth(v).now;
    stopBes(v);
    near(v.player.fin.bank, 100 + now, 0.01);
  }
});

test("a workplace begins it by itself, three in the hundred of the wage, and whoever does not want it has their own lira back", () => {
  const w = life(25, 3000, Math.round(1.9 * 365));
  w.player.bio.born = minuteOf(w) - 30 * 365 * DAY;
  w.player.bio.age = 30;
  waged(w, 2000);
  days(w, 60);
  const b = w.player.fin.bes!;
  assert.ok(b, "from the January of 2019 on");
  near(b.ay, 60, 0.01);
  w.player.career.job!.pay = 2600;
  days(w, 31);
  near(b.ay, 78, 0.01, "of whatever the wage is");
  assert.ok(b.geri! > minuteOf(w) - 40 * DAY);
  const v = structuredClone(w);
  v.player.fin.bes = { ay: 60, mine: 60, state: 15, fund: 75.4, since: minuteOf(v) - 20 * DAY, geri: minuteOf(v) + 40 * DAY };
  const had = v.player.fin.bank;
  stopBes(v);
  assert.ok(v.player.fin.bank - had >= 60, "all of what was one's own");
  assert.ok(v.player.fin.bank - had < 62);
  days(v, 400);
  assert.equal(v.player.fin.bes, null, "and is not asked again the next month");
});

test("what is left over goes where it was told to, and two months of living stay where they are", () => {
  for (const how of ["dur", "vadeli", "altin", "dolar"] as const) {
    const w = life(27, 9000, 62),
      p = w.player;
    p.routine.save = how;
    const worth = netWorth(w);
    days(w, 31);
    const f = p.fin;
    if (how === "dur") assert.ok(f.bank > 8800 && !f.deposit && !f.altin && !f.usd);
    else {
      near(f.bank, (p.home.rent + 700) * 2, 160, how);
      assert.ok(how === "vadeli" ? f.deposit!.amount > 4000 : how === "altin" ? f.altin > 20 : f.usd > 900);
      assert.ok(netWorth(w) < worth + 60 && netWorth(w) > worth * 0.93, `${how}: from ${worth} to ${netWorth(w)}`);
    }
  }
});

test("the gold day: ten months, nine quarters out and nine in; whoever takes them and stays away is spoken of", () => {
  const w = life(29, 20000, 70),
    p = w.player,
    friend = w.npcs.find((n) => n.id === "muzeyyen")!;
  friend.rel.player = 60;
  p.met.muzeyyen = { day: 1, n: 5 } as unknown as World["player"]["met"][string];
  p.career.at = { k: "para", id: "gun", m: minuteOf(w), what: "muzeyyen" };
  assert.equal(ownToAnswer(p.career.at), false, "one of the small ones: whoever has asked for quiet is not asked");
  assert.equal(quietWay(w), "yok", "and nobody is put into one by the character");
  assert.equal(gunView(w)!.ways.length, 2);
  assert.match(momentAct(w, "gir"), /Kura çekildi/);
  const g = p.bills!.gun!;
  assert.equal(new Set([...g.who, "sen"]).size, 10, "ten of them");
  assert.ok(agenda(w, 62).some((q) => q.id === "gun"));
  const gold = p.family!.gold,
    hosts: string[] = [];
  let paid = 0;
  for (let i = 0; i < 400 && p.bills!.gun; i++) {
    w.tick = (dayOf(minuteOf(w)) * DAY + DAY + hm(15) - 300) * TPM;
    nestMinute(w, minuteOf(w));
    Object.assign(p, { held: null, sleepUntil: 0 });
    if (!p.career.at) continue;
    assert.equal(p.career.at.id, "gunde");
    assert.equal(dateOf(minuteOf(w)).d <= 7, true, "the first Sunday");
    hosts.push(hostOf(w));
    assert.ok(momentView(w)!.ways.length >= 2);
    const had = purse(w);
    momentAct(w, p.career.at.what === "sen" ? "agirla" : hosts.length % 2 ? "git" : "yolla");
    paid += had - purse(w);
  }
  assert.equal(hosts.length, 10);
  assert.equal(new Set(hosts).size, 10, "everybody once");
  assert.equal(p.family!.gold - gold, 9, "nine quarters");
  assert.ok(paid > 9 * 200 && paid < 9 * 330 + 60, `for ₺${paid}`);
  // taken, and never seen again
  const v = life(30, 9000, 70);
  billsOf(v).gun = { who: ["muzeyyen", "sukran", "gulsum", "hacer", "nuri", "cansu", "cemil", "gulay", "songul"], k: 5, turn: 2, next: minuteOf(v) + DAY, by: "muzeyyen", miss: 0 };
  const rel = v.npcs.find((n) => n.id === "sukran")!.rel.player ?? 0,
    name = v.player.stats.itibar;
  assert.equal(leaveGun(v), GUN.kacti);
  assert.ok((v.npcs.find((n) => n.id === "sukran")!.rel.player ?? 0) < rel - 20 && v.player.stats.itibar < name);
  // left before one's turn: what was put in comes back
  billsOf(v).gun = { who: ["muzeyyen", "sukran", "gulsum", "hacer", "nuri", "cansu", "cemil", "gulay", "songul"], k: 3, turn: 7, next: minuteOf(v) + DAY, by: "muzeyyen", miss: 0 };
  const kept = v.player.family!.gold;
  assert.match(leaveGun(v), /3 çeyreği/);
  assert.equal(v.player.family!.gold, kept + 3);
});

test("a coin that goes the way it went, that costs a little both ways, and that is gone one April morning if it was left where it was bought", () => {
  assert.equal(COIN.usd.length, 98, "from November 2017 to December 2025");
  const w = life(31, 20000, 100);
  // at the end of a month it costs what it cost, give or take the shaking
  for (let k = 1; k < 97; k += 5) {
    const y = 2017 + Math.floor((k + 10) / 12),
      mo = ((k + 10) % 12) + 1;
    let d = Math.round((y - 2017) * 365.25 + (mo - 4) * 30.4) - 12;
    while (dateOf(d * DAY).mo !== mo || dateOf(d * DAY).d < 28) d++;
    near(coinUsd(w, d * DAY + 700) / COIN.usd[k], 1, 0.08, `${y}-${mo}`);
  }
  assert.equal(coinOpen((COIN_FROM - 1) * DAY), false);
  assert.match(buyCoin(w, 1000), /açılmıyor/);
  w.tick = ((COIN_FROM + 60) * DAY + hm(10) - 300) * TPM;
  const had = w.player.fin.bank;
  // bought and sold within the hour, fifty times over: only ever a little less
  for (let i = 0; i < 50; i++) {
    buyCoin(w, 1000);
    sellCoins(w);
  }
  assert.ok(w.player.fin.bank < had && w.player.fin.bank > had - 50 * 8);
  assert.match(buyCoin(w, 1e6), /yok/);
  buyCoin(w, 4000);
  near(coinWorth(w), 4000 * 0.997, 12);
  // half of it on a key in the drawer
  const all = w.player.fin.coin!.n;
  sellCoins(w, 0.5);
  near(w.player.fin.coin!.n, all / 2, 1e-5);
  const before = purse(w);
  assert.match(moveCold(w), /cihaza geçti/);
  near(before - purse(w), KEY_PRICE, 0.01);
  buyCoin(w, 2000);
  w.player.phone.who.push("cemil");
  w.npcs.find((n) => n.id === "cemil")!.rel.player = 50;
  w.tick = ((COIN_FELL - 60) * DAY + hm(8) - 300) * TPM;
  const { cold, n } = w.player.fin.coin!;
  days(w, 58);
  assert.equal(w.player.phone.msgs.filter((q) => q.kind === "mangir").length, 3, "somebody said so, three times");
  assert.equal(w.player.fin.coin!.n, n);
  days(w, 4);
  assert.equal(w.player.fin.coin!.n, 0, "gone with its owner");
  assert.equal(w.player.fin.coin!.cold, cold, "and what was in the drawer is in the drawer");
  assert.match(sellCoins(w), /açılmıyor/);
  days(w, 45);
  assert.ok(coinOpen(minuteOf(w)));
  assert.match(sellCoins(w), /Sattın/);
  assert.equal(w.player.fin.coin!.cold, 0);
});

test("what one is worth and what one leaves know of all of it, and inflation eats what was agreed on in lira", () => {
  const w = life(33, 10000, 1200),
    p = w.player,
    plain = netWorth(w),
    e0 = estateOf(w);
  billsOf(w);
  p.fin.card = { limit: 5000, open: 100, owed: 400, min: 120, by: 0, next: 1e12, miss: 0, how: "yok", taksit: [{ what: "eşya", sum: 50, left: 4 }], since: 0 };
  p.fin.bes = { ay: 100, mine: 1000, state: 250, fund: 1400, since: minuteOf(w) - 100 * DAY };
  p.fin.coin = { n: 0.01, cold: 0.01, cost: 900 };
  p.bills!.due = [{ k: "su", sum: 30, m: minuteOf(w), by: minuteOf(w) + DAY }];
  near(netWorth(w), plain - 700 + besWorth(w).now + coinWorth(w), 0.02);
  const e = estateOf(w);
  near(e.net, e0.net - 700 - 30 + 1400 + coinWorth(w), 0.05, "the state's share goes with the dead");
  assert.ok(e.debts.some((q) => q.id === "kart") && e.debts.some((q) => q.id === "fatura") && e.goods.some((q) => q.id === "mangir"));
  const v = structuredClone(w);
  fade(v, 0.5);
  assert.equal(owedOnCard(v.player), 350);
  assert.equal(v.player.fin.card!.limit, 2500);
  assert.equal(v.player.fin.bes!.fund, 700);
  assert.equal(v.player.fin.bes!.ay, 100, "what is put in goes up with prices");
  assert.equal(v.player.bills!.due[0].sum, 15);
  assert.equal(v.player.fin.coin!.n, 0.01, "a coin is a coin");
});

test("a year that is told pays the same bills as a year that is lived, and is asked about the gold day and not about a paper", () => {
  const at = (): World => {
    const w = life(35, 14000, 400);
    w.player.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile"];
    w.player.rent.due = minuteOf(w) + 20 * DAY;
    w.folk = { y: 3000, plan: [], pairs: {}, log: [] };
    billsOf(w).net = "ev";
    join(w, "bulut");
    startBes(w, 60);
    waged(w, 2600);
    takeCard(w);
    return w;
  };
  const w = at(),
    p = w.player,
    pass = beginPass(w, minuteOf(w) + 365 * DAY, true),
    seen: string[] = [];
  while (minuteOf(w) < pass.to && !w.over) if (passMinute(w, pass).length) {
    if (p.career.at) {
      seen.push(p.career.at.id);
      momentAct(w, quietWay(w));
    }
    w.fight = null;
    resumePass(w, pass);
  }
  endPass(w);
  const spent = -(pass.purse.fatura ?? 0),
    put = -(pass.purse.birikim ?? 0);
  assert.ok(spent > 1100 && spent < 1700, `₺${spent} of bills`);
  assert.ok(put > 60 * 11 - 1 && put < 60 * 13 + 200, `₺${put} put by`);
  near(p.fin.bes!.mine > 0 ? 1 : 0, 1, 0);
  assert.deepEqual(billsOf(w).cut, {});
  assert.ok(owedOnCard(p) === 0, "never needed");
  assert.ok(!seen.includes("gunde") || !!p.done.gunsor);
});

test("the month's account says what a month does", () => {
  const w = life(36, 9000, 47),
    p = w.player;
  waged(w, 1700);
  Object.assign(p.rent, { due: 74 * DAY + hm(20), owed: 0 }); // the first of July
  billsOf(w).net = "ev";
  join(w, "kulak");
  billsOf(w).uye.kulak.next = minuteOf(w) + 12 * DAY;
  startBes(w, 80);
  const q = monthSum(w),
    of = (l: [string, number][], k: string): number => l.find(([x]) => x === k)?.[1] ?? 0,
    pass = beginPass(w, minuteOf(w) + 31 * DAY, false);
  while (minuteOf(w) < pass.to && !w.over) if (passMinute(w, pass).length) {
    if (p.career.at) momentAct(w, quietWay(w));
    w.fight = null;
    resumePass(w, pass);
  }
  endPass(w);
  assert.equal(of(q.in, "Maaş"), 1700);
  assert.equal(of(q.out, "Kira"), p.home.rent);
  near(pass.purse.kira ?? 0, -of(q.out, "Kira"), 1);
  near(pass.purse["üyelik"] ?? 0, -of(q.out, "Üyelikler"), 0.01);
  near(pass.purse.birikim ?? 0, -80, 0.01);
  // the first bills count from the day the meters began to turn: no more than a month says, and not much less than half of it
  const said = of(q.out, "Elektrik, su, internet"),
    was = -(pass.purse.fatura ?? 0);
  assert.ok(was <= said * 1.08 && was > said * 0.5, `₺${was} of ₺${said}`);
  assert.ok([...q.in, ...q.out].every(([k, v]) => k.length > 3 && v > 0));
});

test("saved in the middle of all of it, and opened again; and a life from before there were bills gets a letter box", () => {
  const w = life(37, 5000, 300),
    p = w.player;
  waged(w);
  takeCard(w);
  spend(p, 700, "eşya");
  cardWhen(w, "hep");
  spend(p, 700, "eşya");
  startBes(w, 50);
  join(w, "perde");
  buyCoin(w, 500);
  days(w, 20);
  const text = encodeSave(w),
    v = decodeSave(text)!;
  assert.deepEqual(v.player.bills, p.bills);
  assert.deepEqual(v.player.fin, p.fin);
  for (let i = 0; i < 90 * TPM; i++) {
    step(w);
    step(v);
  }
  assert.equal(JSON.stringify(v.player.fin), JSON.stringify(p.fin));
  // no such fields at all
  const old = life(38, 5000, 300);
  delete old.player.bills;
  for (const k of ["card", "bes", "coin"] as const) delete old.player.fin[k];
  bringForward(old);
  for (let i = 0; i < 3 * DAY * TPM; i += 1) step(old);
  assert.ok(old.player.bills!.el > 0 && old.player.bills!.auto);
  assert.equal(owedOnCard(old.player), 0);
});

test("every word of it can be read: no mark left standing, and every sum said in the lira of the day", () => {
  const kinds: BillKind[] = ["el", "su", "net"];
  for (const k of kinds) for (const t of [...SAID[k], SAID.kes[k], SAID.ac[k]]) assert.ok(t.length > 12 && t.length < 160, t);
  for (const t of [...CARD.hazir, ...CARD.dokum, ...GUN.davet, ...GUN.oturdu, ...GUN.gunu, ...COIN.uyari]) assert.doesNotMatch(t.replace(/\{(tl|az|gun|n|nin|k|laf|ad|pay)\}/g, ""), /[{}]/, t);
  const w = life(41, 3000, 60);
  waged(w);
  takeCard(w);
  billsOf(w).net = "ev";
  billsOf(w).auto = false;
  w.player.fin.card!.open = 300;
  days(w, 120);
  for (const q of w.player.phone.msgs) assert.doesNotMatch(q.text + (q.opts ?? []).map((o) => o.label).join(), /[{}]|undefined|NaN/, q.text);
  assert.ok(tl(monthOf(w, "el")).startsWith("₺"));
});
