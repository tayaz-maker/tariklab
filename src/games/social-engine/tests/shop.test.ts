// A shop of one's own: what it costs to open, who comes and with whose money, who stands behind the counter, what the
// wholesaler, the state and the night take, and what is left of it when nobody opens the door.
import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf, nextMonthStart, todOf } from "../core/time.ts";
import { r2, tl } from "../core/money.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { findPath } from "../sim/path.ts";
import { findTarget, interact, priceFor } from "../sim/player.ts";
import { momentAct, momentView, nextCall, workDo, workStop } from "../sim/work/career.ts";
import { netWorth } from "../sim/money/finance.ts";
import { handOver as wheel, routineTick } from "../sim/time/routine.ts";
import { agenda, clash } from "../sim/time/agenda.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { SHOP_ROOMS, buildingById, furnished, solid, W, venueAt } from "../world/map.ts";
import { FIX, HANDS, ROOMS, SHOPS, STEPS, kindOf } from "../world/work/shops.ts";
import { COUNTER } from "../world/work/counter.ts";
import {
  EYE, ON_BOOKS, buyFix, canFit, choice, daily, fixedCost, fitShop, handOver, handsFor, handsOn, have, isOpenNow, monthBill, needs, nextTruck, order, placeFor, profitOf, pulls, putFix, seatsOf, sellFix, sellable, sendOff, serve, setDay, setOpen, setPrice, setUpCost,
  shopWhy, shopWorth, soldOut, stepOut, street, takeOn, tend, wareOf, wishes,
} from "../sim/work/shop.ts";

const purse = (w: World): number => r2(w.player.money + w.player.fin.bank);
const near = (a: number, b: number, by = 0.02): boolean => Math.abs(a - b) <= by;
/** Eleven o'clock on the first Wednesday, with money in the bank and a good head. */
function start(seed = 5, bank = 60000): World {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex: "k", age: 25 } as never);
  w.player.fin.bank = bank;
  w.player.rpg.attr.zihin = 6;
  until(w, DAY + hm(11));
  return w;
}
/** Time goes by for somebody who is fed, rested and left alone. */
function until(w: World, m: number, each?: (m: number) => void): void {
  const p = w.player;
  while (minuteOf(w) < m && !w.over) {
    step(w);
    if (w.tick % TPM) continue;
    p.hunger = Math.min(p.hunger, 40);
    p.energy = Math.max(p.energy, 60);
    p.stats.saglik = Math.max(p.stats.saglik, 70);
    p.rent.owed = 0;
    if (w.convo) w.convo = null;
    if (w.fight) w.fight = null;
    if (p.career.at?.k === "takvim") p.career.at = null; // a birthday is nobody's business here, and nobody's cake
    each?.(minuteOf(w));
  }
}
function open(w: World, kind: string, at = "selvi"): void {
  const said = serviceAct(w, `yer:${at}`, `ac:${kind}`, 0);
  assert.ok(w.player.shop, `${kind} in ${at}: ${said}`);
}
/** At the door when it is time, behind the counter, and home when the shutters are down. */
function keeper(w: World): (m: number) => void {
  return (m) => {
    const p = w.player,
      s = p.shop;
    if (!s) return;
    if (p.career.at?.k === "dukkan") momentAct(w, momentView(w)!.ways.find((q) => !q.check)?.id ?? "0");
    if (p.held || p.sleepUntil || m < s.ready || todOf(m) < s.open[0] || todOf(m) >= s.open[1] - 90 || s.f.acti === dayOf(m) || !(s.days & (1 << dowOf(m)))) return;
    const d = buildingById(s.at).door!.out;
    Object.assign(p, { x: d[0] + 0.5, y: d[1] + 0.6 });
    tend(w);
  };
}
const by = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!;

test("every trade can be opened in every room for what is on the page, and everything in it can be reached", () => {
  const base = start();
  for (const r of ROOMS)
    for (const t of SHOPS) {
      const w = structuredClone(base),
        p = w.player,
        before = purse(w),
        cost = r2(setUpCost(w, r.id, t.id).reduce((v, [, n]) => v + n, 0));
      assert.ok(cost > 1500 && cost < 14000, `${t.id} in ${r.id} costs ${cost}`);
      const v = serviceView(w, `yer:${r.id}`);
      assert.ok(v.groups.some((g) => g.actions.some((a) => a.id === `ac:${t.id}` && !a.off && a.label.includes("₺"))), `${t.id} is on the page of ${r.id}`);
      open(w, t.id, r.id);
      const s = p.shop!;
      assert.ok(near(before - purse(w), cost), `${t.id}: ${before - purse(w)} went, ${cost} was asked`);
      assert.ok(s.ready > minuteOf(w) && s.ready <= (dayOf(minuteOf(w)) + 2) * DAY, "the fitters are gone by the next morning");
      assert.equal(s.box.length, 0, `${t.id} in ${r.id}: nothing is left over in a box`);
      assert.ok(shopWorth(w) < cost * 0.75, `${t.id}: given up at once it fetches ${shopWorth(w)} of ${cost}`);
      // the counter, the door and every chair can be walked to; nothing stands on anything else
      fitShop(w);
      const d = buildingById(r.id).door!,
        cells = new Set<number>();
      for (const q of s.fix) for (let j = 0; j < FIX[q.k].h; j++) for (let i = 0; i < FIX[q.k].w; i++) {
        const c = (q.y + j) * W + q.x + i;
        assert.ok(!cells.has(c), `${t.id} in ${r.id}: two things at ${q.x + i},${q.y + j}`);
        assert.equal(venueAt(q.x + i + 0.5, q.y + j + 0.5)?.id, r.id, `${q.k} stands inside`);
        cells.add(c);
      }
      for (const [x, y] of [...SHOP_ROOMS[r.id].behind, ...SHOP_ROOMS[r.id].before]) assert.ok(findPath(d.out[0] + 0.5, d.out[1] + 0.5, x + 0.5, y + 0.5).length || (x === d.in[0] && y === d.in[1]), `${t.id} in ${r.id}: ${x},${y} cannot be reached`);
      if (t.sit) assert.ok(seatsOf(s).length >= 2, `${t.id} in ${r.id} has ${seatsOf(s).length} places to sit`);
    }
});

test("a room is not had twice, without the money, by night, or by somebody the state is after", () => {
  const w = start();
  assert.match(shopWhy(start(5, 100), "selvi", "kafe"), /gerekir/);
  const late = structuredClone(w);
  until(late, DAY + hm(21));
  assert.match(shopWhy(late, "selvi", "bakkal"), /Nevzat/);
  const debtor = structuredClone(w);
  debtor.player.fin.icra = { debt: 100, since: 0, stage: 1 };
  assert.match(shopWhy(debtor, "selvi", "bakkal"), /icra/);
  const plain = structuredClone(w);
  plain.player.rpg.attr.zihin = 2;
  Object.assign(plain.player.school, { level: 0, docs: [] });
  assert.match(shopWhy(plain, "selvi", "ders"), /belge|Zihin/);
  open(w, "bakkal");
  assert.match(shopWhy(w, "cinar", "kafe"), /dükkânın var/);
  assert.match(serviceView(w, "yer:cinar").closed ?? "", /dükkânın var/);
});

test("every lira of the turnover leaves a neighbour's pocket, and the counter keeps nothing back", () => {
  for (const kind of ["bakkal", "kafe", "tamir", "internet"]) {
    const w = start(11),
      p = w.player;
    open(w, kind);
    const s = p.shop!;
    until(w, s.ready + hm(5), keeper(w));
    assert.equal(p.held, "dukkan", kind);
    let sold = 0,
      paid = 0;
    for (let round = 0; round < 6; round++)
      for (const n of w.npcs) {
        if (s.hands.some((h) => h.who === n.id)) continue;
        const was = { money: n.money, till: s.till, sales: s.today.sales, book: s.book[n.id]?.sum ?? 0 };
        serve(w, n, minuteOf(w), 60, kindOf(kind).sit ? "dk.0" : "c.dk");
        const cash = r2(was.money - n.money),
          wrote = r2((s.book[n.id]?.sum ?? 0) - was.book),
          sale = r2(s.today.sales - was.sales);
        assert.ok(near(s.till - was.till, cash), `${kind}, ${n.id}: ${cash} left the purse and ${s.till - was.till} came into the till`);
        assert.ok(near(sale, cash + wrote), `${kind}, ${n.id}: sold ${sale}, paid ${cash}, written down ${wrote}`);
        assert.ok(n.money >= 0);
        sold += sale;
        paid += cash + wrote;
      }
    assert.ok(sold > 100, `${kind}: ${sold} sold`);
    assert.ok(near(sold, paid, 0.5));
    for (const k in s.stock) for (const [q] of s.stock[k]) assert.ok(q >= 0, `${kind}: ${k} cannot be owed by the shelf`);
  }
});

test("a month behind the counter: they come, they come back, and what is left over is a living and not a fortune", () => {
  const w = start(8);
  open(w, "bakkal", "cinar");
  const s = w.player.shop!;
  until(w, 75 * DAY, keeper(w));
  assert.equal(w.player.shop, s, "it is still there");
  const last = s.log.slice(-24),
    n = last.reduce((v, d) => v + d.n, 0) / last.length;
  assert.ok(n > 12 && n < 42, `${n.toFixed(1)} customers a day`);
  assert.ok(s.ad > 50, `its name has got about (${s.ad.toFixed(0)})`);
  const month = profitOf(s);
  assert.ok(month > 600 && month < 4200, `a month leaves ${month}`);
  assert.ok(Object.keys(s.habit).length > 20, "people get used to it");
  assert.ok(s.till < 1500, `the takings do not sleep in the till (${s.till})`);
});

test("the first bill counts the days, and what cannot be paid at once goes out of the till as it comes in", () => {
  const w = start(9);
  until(w, 8 * DAY + hm(11)); // the 26th of April
  open(w, "bakkal");
  const p = w.player,
    s = p.shop!,
    first = nextMonthStart(dayOf(minuteOf(w))) * DAY + hm(9, 30),
    bill = monthBill(w, s, first);
  assert.ok(bill > 50 && bill < fixedCost(s) * 0.2, `four days are not a month: ${bill} of ${fixedCost(s)}`);
  assert.ok(monthBill(w, s, nextMonthStart(dayOf(first)) * DAY) === fixedCost(s), "and a month is one");
  assert.ok(agenda(w, 14).some((q) => q.id === "dukkanay" && q.note === tl(bill)), "the agenda has the same sum");
  // the last lira went into it, and the first of the month finds the till empty
  Object.assign(p, { money: 40 });
  p.fin.bank = 0;
  until(w, first - 1, keeper(w));
  Object.assign(p, { money: 0 });
  Object.assign(p.fin, { bank: 0 });
  s.till = 0;
  until(w, first + 1, keeper(w));
  assert.ok(near(s.owe, bill, 40) && s.red === 1, `it is written down: ${s.owe}`);
  until(w, first + 10 * DAY, keeper(w));
  assert.equal(s.owe, 0, "and paid as customers come");
  assert.equal(s.red, 0);
  // two bad months in a row that were made good in between are not two months in a row
  until(w, nextMonthStart(dayOf(first)) * DAY + 3 * DAY, keeper(w));
  assert.ok(p.shop, "a shop with money in the till is not bust");
});

test("a shop nobody opens is bust in sixty days, and what was owed stays owed", () => {
  const w = start(21, 6200);
  open(w, "bakkal");
  const p = w.player,
    ready = p.shop!.ready;
  // it opens twice, and then never again
  until(w, ready + 2 * DAY, keeper(w));
  const known = Object.keys(p.shop!.habit).length;
  until(w, ready + 40 * DAY);
  assert.ok(!p.shop || Object.keys(p.shop.habit).length < known, "those who came forget it");
  until(w, ready + 66 * DAY);
  assert.equal(p.shop, null, "the shutters are down for good");
  assert.ok(p.done.batti);
  assert.ok(!Object.keys(w.spots).some((k) => /^(w|c)\.dk|^dk\./.test(k)), "nobody is left standing in it");
});

test("no fortune for nothing: a shop left to others keeps itself at best, one that is looked in on pays a little, and standing there pays most", () => {
  const months: number[] = [],
    cost: number[] = [];
  for (const stay of [0, EYE.look, 720]) {
    const w = start(9),
      own = stay > 200 ? keeper(w) : null;
    cost.push(setUpCost(w, "selvi", "kafe").reduce((v, [, n]) => v + n, 0));
    open(w, "kafe");
    const s = w.player.shop!;
    if (!own) {
      by(w, "elif").rel.player = 45;
      assert.match(takeOn(w, "elif", true), /tezgâhta/);
    }
    until(w, 100 * DAY, (m) => {
      if (own) return own(m);
      if (w.player.career.at) momentAct(w, momentView(w)!.ways.find((q) => !q.check)?.id ?? "0");
      // whoever looks in does so before the shutters come down
      const d = buildingById(s.at).door!,
        [x, y] = stay && todOf(m) >= s.open[1] - stay - 3 && todOf(m) < s.open[1] ? [d.in[0] + 0.5, d.in[1] + 0.5] : [8.5, 12.5];
      Object.assign(w.player, { x, y });
    });
    months.push(profitOf(s));
  }
  const [alone, looked, stood] = months;
  assert.ok((alone * 12) / cost[0] < 0.7, `nobody there: ${alone} a month for ${cost[0]}`);
  assert.ok(alone > -1500, `and it does not sink at once: ${alone}`);
  assert.ok(looked > alone + 400, `looked in on: ${looked} against ${alone}`);
  assert.ok(stood > looked * 1.4 && stood < 4800, `standing there: ${stood} against ${looked}`);
});

test("price, shelves and distance decide who comes", () => {
  const w = start(5);
  open(w, "bakkal");
  const s = w.player.shop!,
    all = (): number => w.npcs.reduce((v, n) => v + wishes(w, s, n), 0),
    fair = all();
  for (const q of kindOf("bakkal").wares) s.price[q.id] = STEPS.length - 1;
  const dear = all();
  assert.ok(dear < fair * 0.4, `at the highest prices ${dear.toFixed(0)} of ${fair.toFixed(0)} still think of it`);
  for (const q of kindOf("bakkal").wares) s.price[q.id] = 0;
  assert.ok(all() > fair * 1.15, "cheap brings them in");
  s.price = {};
  const shelves = s.stock;
  s.stock = {};
  assert.ok(all() < fair * 0.6, "bare shelves send them away");
  assert.ok(choice(w, s) < 0.05);
  s.stock = shelves;
  for (const n of w.npcs) assert.ok(Number.isFinite(wishes(w, s, n)) && wishes(w, s, n) >= 0);
  const p = pulls(w, s);
  assert.ok(Object.values(p).every((v) => v > 0 && v < 3));
});

test("the lorry comes on Tuesdays and Fridays, is paid at the door or on the tab, and what is old is thrown away", () => {
  const w = start(5);
  open(w, "bakkal");
  const s = w.player.shop!,
    m = minuteOf(w),
    at = nextTruck(m);
  assert.ok([1, 4].includes(dowOf(at)) && todOf(at) === hm(7, 30));
  s.auto = false;
  s.stock = {};
  const list = needs(s, m),
    room = s.fix.reduce((v, q) => v + (FIX[q.k].raf ?? 0), 0),
    cold = s.fix.reduce((v, q) => v + (FIX[q.k].soguk ?? 0), 0),
    sum = (c: boolean): number => Object.entries(list).reduce((v, [id, n]) => v + (!!wareOf(s, id).cold === c ? n : 0), 0);
  assert.ok(sum(false) > 20 && sum(false) <= room && sum(true) <= cold, `${sum(false)} on ${room}, ${sum(true)} in ${cold}`);
  assert.match(order(w, list), /Sipariş verildi/);
  assert.equal(s.coming.length, 1);
  const before = purse(w) + s.till,
    bill = s.coming[0].sum;
  until(w, at + 2 * DAY);
  assert.equal(s.coming.length, 0, "it came, a day late at the worst");
  assert.ok(near(before - purse(w) - s.till, bill, 1), "and was paid for at the door");
  for (const id in list) if (!wareOf(s, id).life) assert.equal(have(s, id), list[id], id);
  // no more is asked for than can be paid at the door
  const poor = structuredClone(w),
    q = poor.player.shop!;
  Object.assign(poor.player, { money: 25 });
  Object.assign(poor.player.fin, { bank: 0 });
  Object.assign(q, { till: 15, stock: {}, coming: [] });
  assert.match(order(poor, list), /Paran kadar/);
  assert.ok(q.coming[0].sum > 15 && q.coming[0].sum <= 40, `${q.coming[0].sum} out of forty`);
  assert.match(order(poor, list), /para yok|Paran kadar/);
  assert.ok(q.coming.reduce((v, c) => v + c.sum, 0) <= 40, "and not twice either");
  // on the tab: nothing is paid now, everything within thirty days
  s.onTab = true;
  order(w, { makarna: 40 });
  const purseThen = purse(w);
  until(w, nextTruck(minuteOf(w)) + 2 * DAY);
  assert.ok(s.tab > 30 && near(purse(w), purseThen, 1));
  const due = s.tabDue;
  until(w, due + DAY);
  assert.equal(s.tab, 0, "the tab is settled when it falls due");
  // vegetables do not keep
  s.stock = { sebze: [[30, dayOf(minuteOf(w))]] };
  until(w, minuteOf(w) + 6 * DAY);
  assert.equal(have(s, "sebze"), 0);
});

test("whoever is taken on opens the shop alone, is paid on the fifth, and goes back to what they did before", () => {
  const w = start(5),
    p = w.player;
  open(w, "bakkal");
  const s = p.shop!;
  assert.ok(handsFor(w).every((q) => q.why || (q.n.rel.player ?? 0) >= 5), "nobody works for a stranger");
  by(w, "elif").rel.player = 30;
  const old = { ...by(w, "elif").job! },
    wake = by(w, "elif").wake;
  assert.match(takeOn(w, "elif", true), /Yarın/);
  let alone = 0;
  until(w, s.ready + 9 * DAY, () => {
    if (isOpenNow(w)) alone++;
  });
  assert.ok(alone > 6 * 8 * 60, `the door was open ${Math.round(alone / 60)} hours without the player`);
  assert.ok(s.log.reduce((v, d) => v + d.sales, 0) > 200, "and things were sold");
  // the fifth of the month: the wage and what goes to the state with it
  const fifth = ((): number => {
    let m = minuteOf(w);
    while (dateOf(m).d !== 5 || todOf(m) !== hm(10)) m++;
    return m;
  })();
  until(w, fifth - 1);
  const spent = s.month.out;
  until(w, fifth + 1);
  assert.ok(s.month.out - spent > 200 && s.month.out - spent <= HANDS.elif.ask * (1 + ON_BOOKS) + 1, `${s.month.out - spent} on pay day`);
  // two at the counter are quicker than one; the player can still stand there
  until(w, (dayOf(minuteOf(w)) + 1) * DAY + s.open[0] + 90);
  while (!handsOn(w).length) until(w, minuteOf(w) + 30);
  const d = buildingById(s.at).door!.out;
  Object.assign(p, { x: d[0] + 0.5, y: d[1] + 0.6, held: null, sleepUntil: 0 });
  tend(w);
  assert.equal(p.held, "dukkan");
  assert.equal(new Set(Object.values(w.spots).filter((q) => q === "elif")).size, 1, "she has moved over, not vanished");
  stepOut(w);
  assert.match(sendOff(w, "elif", "cikar"), /Elif/);
  assert.deepEqual({ ...by(w, "elif").job! }, old, "her own work is hers again");
  assert.equal(by(w, "elif").wake, wake);
  assert.match(handsFor(w).find((q) => q.n.id === "elif")!.why, /dönmez|tanımıyor/);
});

test("a hand off the books is found out in time, and one who is not straight leaves the till short", () => {
  let fined = 0,
    short = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const w = start(seed);
    open(w, "bufe", "kosk");
    const s = w.player.shop!;
    by(w, "cemo").rel.player = 40;
    takeOn(w, "cemo", false);
    assert.equal(s.hands[0].ins, false);
    until(w, s.ready + 90 * DAY);
    if (!w.player.shop) continue;
    if (w.player.phone.msgs.some((q) => q.from === "sgk") || s.hands[0]?.ins) fined++;
    if ((s.f.eksik ?? 0) > 0) short++;
  }
  assert.ok(fined >= 1, `${fined} of eight were inspected in three months`);
  assert.ok(short >= 5, `${short} of eight tills were short`);
});

test("everything that can come up behind the counter reads well, and every way out of it leads somewhere", () => {
  const base = start(5);
  open(base, "bakkal");
  by(base, "elif").rel.player = 40;
  takeOn(base, "elif", true);
  let ways = 0;
  for (const q of COUNTER)
    for (const luck of [0, 1]) for (let i = 0; i < q.ways.length; i++) {
      const w = structuredClone(base),
        p = w.player;
      p.shop!.kind = q.only?.[0] ?? "bakkal";
      p.shop!.till = 400;
      if (luck) for (const a in p.rpg.attr) p.rpg.attr[a as "beden"] = 10;
      else for (const a in p.rpg.attr) p.rpg.attr[a as "beden"] = 1;
      p.career.at = { k: "dukkan", id: q.who === "el" ? "elif" : q.who === "rakip" ? (kindOf(p.shop!.kind).rival ?? "hatice") : typeof q.who === "string" ? "muzeyyen" : "", m: minuteOf(w), what: q.id };
      const v = momentView(w)!;
      assert.ok(v && v.text.length > 30 && !/[{}]|undefined|NaN/.test(v.text + v.who.name + v.ways.map((x) => x.label).join()), `${q.id}: ${v?.text}`);
      assert.ok(v.ways.length >= 2, q.id);
      const said = momentAct(w, String(i));
      assert.ok(said.length > 12 && !/[{}]|undefined|NaN/.test(said), `${q.id}/${i}: ${said}`);
      assert.equal(p.career.at, null);
      const s = p.shop!;
      assert.ok([s.till, s.ad, s.owe, p.money, p.fin.bank, p.stats.moral].every(Number.isFinite), q.id);
      assert.ok(s.till >= 0 && s.ad >= 0 && s.ad <= 100);
      ways++;
    }
  assert.ok(ways >= 100, `${ways} ways out tried`);
});

test("the character keeps the shop without being told: up in time, behind the counter, home at night", () => {
  const w = start(14),
    p = w.player;
  open(w, "bakkal");
  const s = p.shop!;
  assert.equal(p.routine.work.k, "isim");
  wheel(w, true);
  let days = 0,
    was = -1;
  const from = s.ready,
    end = from + 21 * DAY;
  while (minuteOf(w) < end && !w.over) {
    step(w);
    if (p.held === "dukkan" && was !== dayOf(minuteOf(w))) {
      was = dayOf(minuteOf(w));
      days++;
    }
  }
  assert.equal(p.shop, s);
  assert.ok(days >= 16, `open on ${days} of eighteen working days`);
  assert.ok(s.log.reduce((v, d) => v + d.n, 0) > 150, "and people came");
  assert.ok(p.stats.saglik > 30 && p.hunger < 95, "without going to pieces over it");
  void routineTick;
});

test("the shop calls at its hour, stands in the agenda and in the way of other promises", () => {
  const w = start(5),
    p = w.player;
  open(w, "kafe", "cinar");
  const s = p.shop!;
  const at = nextCall(w)!;
  assert.ok(at && at.m >= s.ready && todOf(at.m) === s.open[0], "the next thing with a door and an hour is the shop's own");
  assert.ok(agenda(w).some((e) => e.id === "dukkan") && agenda(w).some((e) => e.id === "dukkanay"));
  const noon = dayOf(at.m) * DAY + hm(15);
  assert.match(clash(w, noon), /dükkân açık/);
  until(w, at.m - 10);
  const d = buildingById("cinar").door!.out;
  Object.assign(p, { x: d[0] + 0.5, y: d[1] + 0.7, held: null, sleepUntil: 0, seat: null });
  const stop = workStop(w)!;
  assert.equal(stop.label, "Dükkânı aç");
  assert.match(findTarget(w)!.label, /Dükkânı aç/);
  workDo(w);
  assert.equal(p.held, "dukkan");
  // out for a moment, and back through the shop itself
  stepOut(w);
  assert.equal(p.held, null);
  assert.equal(venueAt(p.x, p.y)?.id, "cinar");
  const [cx, cy] = SHOP_ROOMS.cinar.before[0];
  Object.assign(p, { x: cx + 0.5, y: cy + 0.5 });
  const t = findTarget(w)!;
  assert.ok(t.kind === "job" && t.id === "dukkan", t.label);
  assert.ok(interact(w));
  assert.equal(p.held, "dukkan");
  // hours and days are the owner's to set
  assert.match(setOpen(w, 1, 30), /Kapıdaki kâğıt/);
  assert.match(setDay(w, 6), /açıksın/);
  assert.equal(s.days, 127);
  assert.match(setOpen(w, 0, 900), /Dört saatten/);
});

test("nothing bought for the shop is worth more on the way out", () => {
  const w = start(5);
  open(w, "bufe", "kosk");
  const s = w.player.shop!,
    all = (): number => purse(w) + s.till;
  for (const k of Object.keys(FIX)) {
    if (k === "tezgah" || (FIX[k].only && !FIX[k].only!.includes("bufe"))) continue;
    const before = all(),
      worth = netWorth(w);
    buyFix(w, k);
    assert.ok(netWorth(w) <= worth + 0.01, `${k} makes nobody richer`);
    const q = s.fix.filter((x) => x.k === k).at(-1);
    if (q && q.k !== "raf") sellFix(w, q.id);
    assert.ok(all() < before || before === all(), k);
  }
  // opened and given up on the same afternoon, over and over: only ever poorer
  const v = start(6),
    had = purse(v);
  for (const t of SHOPS) {
    const before = purse(v);
    open(v, t.id, "kosk");
    handOver(v);
    assert.equal(v.player.shop, null);
    assert.ok(purse(v) < before, `${t.id} taken and given up leaves ${purse(v) - before}`);
  }
  assert.ok(purse(v) < had);
  // and the wholesaler's goods are not sold back at a gain
  const u = start(7);
  open(u, "bakkal");
  u.player.shop!.stock = {};
  const before = netWorth(u);
  order(u, needs(u.player.shop!, minuteOf(u)));
  u.player.shop!.coming[0].m = minuteOf(u) + 5;
  until(u, (dayOf(minuteOf(u)) + 1) * DAY + hm(8));
  assert.ok(netWorth(u) <= before + 1);
});

test("things stand where there is room for them, and never in the way", () => {
  const w = start(5);
  open(w, "bakkal", "selvi");
  const s = w.player.shop!,
    room = buildingById("selvi"),
    d = room.door!.in;
  assert.ok(!canFit(s, "raf", d[0], d[1]), "not in the doorway");
  for (const [x, y] of SHOP_ROOMS.selvi.before) assert.ok(!canFit(s, "raf", x, y), "not where people stand");
  let n = 0;
  while (placeFor(s, "raf") && n < 40) {
    s.box.push("raf");
    const at = placeFor(s, "raf")!;
    assert.ok(putFix(s, "raf", at[0], at[1]));
    n++;
  }
  assert.ok(n >= 3 && n < 30, `${n} more shelves find room`);
  const moves = furnished();
  fitShop(w);
  assert.ok(furnished() > moves);
  for (const q of s.fix) assert.ok(solid[q.y * W + q.x], q.k);
  for (const [x, y] of [...SHOP_ROOMS.selvi.before, ...SHOP_ROOMS.selvi.behind]) assert.ok(findPath(d[0] + 0.5, d[1] + 0.5, x + 0.5, y + 0.5).length, `${x},${y} can still be reached`);
  handOver(w);
  fitShop(w);
  for (const q of s.fix) assert.ok(!solid[q.y * W + q.x], "and the room is bare again");
});

test("a frost in the south is on every bill and every price, and a new shop next door keeps the old one honest", () => {
  const w = start(5);
  const seller = w.npcs.find((n) => n.job?.sells?.includes("meyve"))!,
    was = priceFor(seller, "meyve", w.player, w);
  w.eco.arz = { gida: { k: 1.22, until: minuteOf(w) + 5 * DAY } };
  assert.ok(priceFor(seller, "meyve", w.player, w) > was, "fruit is dearer");
  assert.ok(Array.from({ length: 40 }, (_, i) => soldOut({ ...w, tick: w.tick + i * DAY * TPM, eco: { ...w.eco, arz: { gida: { k: 1.22, until: 1e9 } } } } as World, seller, "meyve", "gida")).some(Boolean), "and on some days there is none");
  w.eco.arz = {};
  open(w, "bakkal");
  const s = w.player.shop!;
  assert.equal(street(w, "gida"), 1, "nothing changes before it opens");
  until(w, s.ready + 200, keeper(w));
  assert.ok(street(w, "gida") < 1, "the other grocer looks to his prices");
});

test("what is brought in to be mended is ready on its day, or it is heard about", () => {
  const w = start(5);
  open(w, "tamir", "cinar");
  const s = w.player.shop!;
  let ready = 0,
    late = 0;
  until(w, s.ready + 40 * DAY, (m) => {
    keeper(w)(m);
    if (todOf(m) === hm(18)) for (const j of s.jobs) if (j.st === "hazir") ready++;
      else if (m > j.due) late++;
  });
  assert.ok((w.player.done.tamir ?? 0) >= 20, `${w.player.done.tamir} things went home mended`);
  assert.ok(late < ready * 0.5, `${late} evenings late for ${ready} ready`);
});

test("older lives: a paper business moves into a room, the old deed is the deed of a door, and the life is saved and goes on the same", () => {
  for (const kind of ["bufe", "bakkal", "kafe"]) {
    const w = start(9),
      p = w.player;
    delete (p as Partial<typeof p>).shop;
    p.biz = { kind, since: 0, cash: 340, month: 100, red: 0, total: 900 };
    p.props.push({ id: "dukkan", kind: "dukkan", label: "Cadde üstü dükkân", base: 520000, paid: 520000, let: false });
    const bank = p.fin.bank,
      v = decodeSave(encodeSave(w));
    assert.equal(v.player.biz, null);
    assert.equal(v.player.shop!.kind, kind);
    assert.equal(v.player.shop!.at, "cinar", "into the room that is already theirs");
    assert.equal(v.player.props.at(-1)!.id, "dk-cinar");
    assert.ok(v.player.fin.bank >= bank, "nobody is poorer for it");
    assert.ok(fixedCost(v.player.shop!, true) < fixedCost(v.player.shop!));
    until(v, minuteOf(v) + 3 * DAY, keeper(v));
    assert.ok(v.player.shop!.log.length >= 1);
  }
  // the same seed, the same shop, the same week: the same world to the last letter
  const run = (): string => {
    const w = start(31);
    open(w, "kafe", "kosk");
    until(w, 10 * DAY, keeper(w));
    return JSON.stringify(w);
  };
  const one = run();
  assert.equal(one, run());
  // and a life saved in the middle of it goes on as if nothing had happened
  const a = start(31);
  open(a, "kafe", "kosk");
  until(a, 6 * DAY + hm(15), keeper(a));
  const b = decodeSave(encodeSave(a));
  until(a, 9 * DAY, keeper(a));
  until(b, 9 * DAY, keeper(b));
  assert.equal(JSON.stringify(a), JSON.stringify(b));
  assert.ok(daily(wareOf(a.player.shop!, "kek")) && sellable(a.player.shop!, wareOf(a.player.shop!, "kahve"), 5));
  setPrice(a, "kahve", 1);
});
