import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { agenda } from "../sim/time/agenda.ts";
import { createWorld } from "../sim/create.ts";
import { arrest } from "../sim/crime/crime.ts";
import { FURN, unpackAll } from "../sim/family/house.ts";
import { step } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { blockAt } from "../world/map.ts";
import { answer } from "../sim/phone.ts";
import { findTarget } from "../sim/player.ts";
import { serviceView } from "../sim/services.ts";
import { CHANGE, CUT, LANDING, LOANS, MONTHLY, ORDER, POCKET, RENT, SHELVES, STORE_AT, bulk, holdsOf, hush, intoTin, landing, load, loadNow, marketOf, pledges, redeem, seized, shadeAct, shadeDates, shadeMinute, shadeOf, shadeView, sharkAnswer, takings } from "../sim/crime/shade.ts";
import { faults, makeWheels, mount, reclaim, worthOf } from "../sim/street/wheels.ts";
import { CRATES, PAWN, SHARK, STORE, TAX, TIN, WASH } from "../world/crime/shade.ts";

const at = (day: number, tod: number): number => day * DAY + tod;
function life(m = at(41, hm(12)), seed = 5): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  w.tick = (m - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 1000, hunger: 10, energy: 90 });
  p.fin.bank = 0;
  p.law.racon = 40;
  p.career.next = 1e9;
  if (p.family) p.family.next = 1e9;
  p.rent.due = 1e9;
  p.phone.plan = 1e9;
  return w;
}
const go = (w: World, m: number): void => {
  w.tick = (m - 300) * TPM;
  minuteOf(w);
};
/** Every five minutes of so many days, for this part of the world alone. */
const pass = (w: World, days: number, each?: (m: number) => void): void => {
  const from = minuteOf(w);
  for (let m = from - (from % 5) + 5; m <= from + days * DAY; m += 5) {
    go(w, m);
    shadeMinute(w, m);
    each?.(m);
  }
};
const acts = (w: World, svc: string): { id: string; label: string; off?: string }[] => shadeView(w, svc).groups.flatMap((g) => g.actions);
/** A shop that has taken this much every day of the week. */
const shop = (w: World, sales: number): void => {
  const day = dayOf(minuteOf(w));
  w.player.shop = { at: "selvi", kind: "bakkal", log: Array.from({ length: 200 }, (_, i) => ({ d: day - 7 + i, sales, cost: 0, n: 0, lost: 0, sold: {}, miss: {} })) } as never;
};

test("what is in the tin comes out of it in small notes: so much a week, and no more", () => {
  const w = life();
  intoTin(w, 5000);
  assert.equal(shadeOf(w).kirli, 5000);
  assert.equal(shadeAct(w, "kutu", "cep").length > 10, true);
  assert.equal(w.player.money, 1000 + POCKET);
  assert.equal(shadeAct(w, "kutu", "cep"), TIN.yeter);
  assert.ok(acts(w, "kutu").find((a) => a.id === "cep")!.off);
  pass(w, 7);
  shadeAct(w, "kutu", "cep");
  assert.equal(w.player.money, 1000 + 2 * POCKET);
  assert.equal(shadeOf(w).kirli, 5000 - 2 * POCKET);
  // to those who never ask it goes note for note, out of the tin first
  assert.ok(hush(w, 1000, "x") && shadeOf(w).kirli === 5000 - 2 * POCKET - 1000 && w.player.money === 1000 + 2 * POCKET);
  assert.equal(hush(w, 1e6, "x"), false);
  // and a heavy file brings them home, to the top of the cupboard
  w.player.law.charges = [{ k: "gasp", m: 0, proof: 0.9 }];
  assert.ok(arrest(w, "Kapı çaldı.").includes(TIN.arama));
  assert.equal(shadeOf(w).kirli, 0);
});

test("through a shop's till on a Sunday night: clean, taxed, and never more than was asked for", () => {
  for (const k of Object.keys(WASH).map(Number)) {
    const w = life();
    intoTin(w, 9000);
    shop(w, 200);
    assert.equal(takings(w), 7 * 200);
    shadeAct(w, "kutu", `oran:${k}`);
    pass(w, 7);
    const g = shadeOf(w),
      gone = 9000 - g.kirli;
    assert.ok(Math.abs(gone - (1400 * k) / 100) <= 30, `${k}: ₺${gone}`);
    assert.ok(Math.abs(w.player.fin.bank - gone * 0.78) < 1, "the state has its share of it");
  }
  // without a shop there is no till to put it through
  const w = life();
  intoTin(w, 9000);
  assert.ok(!acts(w, "kutu").some((a) => a.id.startsWith("oran:")));
});

test("whoever sells too much on paper is visited; a little is never looked at", () => {
  const visits = (k: number): number => {
    let n = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const w = life(at(41, hm(12)), seed);
      intoTin(w, 1e6);
      shop(w, 200);
      shadeAct(w, "kutu", `oran:${k}`);
      pass(w, 26 * 7);
      n += w.player.phone.msgs.filter((q) => q.kind === "vergi").length;
    }
    return n;
  };
  const [a, b, c] = [visits(20), visits(40), visits(70)];
  assert.ok(a === 0 && b > 0 && b < c / 2 && c > 20, `${a}, ${b}, ${c} visits in 25 half years`);
  // and either answer to them ends it
  for (const opt of ["ode", "kucult"]) {
    const w = life();
    intoTin(w, 9000);
    shop(w, 400);
    w.player.fin.bank = 5000;
    shadeAct(w, "kutu", "oran:70");
    shadeOf(w).gecti = [[40, 1000]];
    shadeOf(w).muf = at(42, 0);
    pass(w, 1);
    const q = w.player.phone.msgs.find((x) => x.kind === "vergi")!;
    assert.equal(q.text, TAX.geldi);
    const had = w.player.money + w.player.fin.bank,
      said = answer(w, q.id, opt),
      paid = had - w.player.money - w.player.fin.bank;
    if (opt === "ode") assert.equal(paid, 550);
    else assert.ok(/tuttu/.test(said) ? paid === 0 : paid > 550 && w.player.law.charges.some((x) => x.k === "aklama"), said);
    assert.deepEqual(shadeOf(w).gecti, []);
  }
});

test("Emanetçi Münir: a thing for some money, back for a little more, and gone when nobody comes", () => {
  const w = life(at(42, hm(12))),
    p = w.player,
    k = Object.keys(FURN).find((q) => FURN[q].price >= 400)!;
  p.fin.altin = 7;
  p.family!.gold = 1;
  p.cars = [makeWheels(w, "araba", 30, 11.6, "own", { tax: 1e9, cond: 80 })];
  p.house.items = [{ id: 1, k, x: 4, y: 28, r: 0 } as never];
  const list = pledges(w);
  assert.deepEqual(list.map((q) => q.id), ["altin", "ceyrek", `arac:${p.cars[0].id}`, "esya:1"]);
  assert.ok(list.find((q) => q.id.startsWith("arac"))!.sum < worthOf(p.cars[0]) * 0.45);
  for (const q of list) {
    const had = p.money;
    shadeAct(w, "rehin", `ver:${q.id}`);
    assert.equal(p.money - had, q.sum, q.name);
  }
  assert.deepEqual([p.fin.altin, p.family!.gold, p.house.items.length], [2, 0, 0]);
  assert.ok(p.cars[0].towed && p.cars[0].rehin);
  assert.match(reclaim(w), /^Yediemin/, "it is not at the station");
  assert.equal(agenda(w, 40).filter((q) => q.id.startsWith("rehin:")).length, 4);
  // back within the month for eight in a hundred
  p.money = 50000;
  for (const q of [...shadeOf(w).rehin]) {
    const had = p.money,
      sum = redeem(q, minuteOf(w));
    assert.ok(sum >= q.sum * (1 + MONTHLY) - 13 && sum <= q.sum * (1 + MONTHLY) + 13);
    shadeAct(w, "rehin", `al:${q.id}`);
    assert.equal(had - p.money, sum);
  }
  assert.deepEqual([p.fin.altin, p.family!.gold, p.house.box], [7, 1, [k]]);
  assert.ok(!p.cars[0].towed && !p.cars[0].rehin);
  // a month more costs a month more; and whoever never comes has seen the last of it
  shadeAct(w, "rehin", `ver:arac:${p.cars[0].id}`);
  const q = shadeOf(w).rehin[0],
    until = q.until;
  shadeAct(w, "rehin", `uzat:${q.id}`);
  assert.equal(q.until, until + 30 * DAY);
  pass(w, 64);
  assert.equal(shadeOf(w).rehin.length, 0);
  assert.equal(p.cars.length, 0);
  assert.equal(p.phone.msgs.filter((x) => x.from === "munir").length, 2, "a word before it, and a word after");
});

test("he changes what cannot be shown, for more than a quarter of it, and only so much a week", () => {
  const w = life(at(42, hm(12)));
  assert.ok(!acts(w, "rehin").some((a) => a.id === "boz"));
  intoTin(w, 3000);
  shadeAct(w, "rehin", "boz");
  assert.equal(w.player.money, 1000 + CHANGE * (1 - CUT));
  assert.ok(acts(w, "rehin").find((a) => a.id === "boz")!.off);
  go(w, at(46, hm(12)));
  if (dowOf(minuteOf(w)) === 6) assert.ok(shadeView(w, "rehin").closed);
});

test("Faizci Sabri: ten in a hundred a week; a Monday missed is paid for, two bring two men, three take what there is", () => {
  const w = life(at(42, hm(22)), 7),
    p = w.player;
  for (const v of LOANS) assert.ok(acts(w, "tefeci").some((a) => a.id === `al:${v}`));
  shadeAct(w, "tefeci", "al:1800");
  assert.equal(p.money, 2800);
  assert.equal(shadeAct(w, "tefeci", "al:600"), "", "one at a time");
  const monday = (): { id: number } => {
    const n = p.phone.msgs.filter((q) => q.kind === "faizci").length;
    for (let i = 0; i < 9 && p.phone.msgs.filter((q) => q.kind === "faizci").length === n; i++) pass(w, 1);
    return p.phone.msgs.filter((q) => q.kind === "faizci").at(-1)!;
  };
  let q = monday();
  const had = p.money;
  assert.equal(answer(w, q.id, "faiz"), SHARK.faiz);
  assert.ok(had - p.money >= 175 && had - p.money <= 185);
  assert.equal(shadeOf(w).sabri!.left, 1800, "the debt has not moved");
  // no answer is an answer
  monday();
  pass(w, 3);
  assert.equal(shadeOf(w).sabri!.miss, 1);
  assert.ok(shadeOf(w).sabri!.left > 1950);
  p.house.items = [{ id: 1, k: Object.keys(FURN).find((x) => FURN[x].price >= 400)!, x: 4, y: 28, r: 0 } as never];
  p.cars = [makeWheels(w, "motor", 30, 11.6, "own", { tax: 1e9, cond: 80 })];
  q = monday();
  answer(w, q.id, "yok");
  assert.equal(shadeOf(w).sabri!.miss, 2);
  let fought = false;
  pass(w, 2, () => {
    if (w.fight) fought = true;
    w.fight = null;
  });
  assert.ok(fought, "two men at the door");
  q = monday();
  answer(w, q.id, "yok");
  assert.equal(shadeOf(w).sabri, null);
  assert.equal(p.cars.length, 0, "the motorcycle has gone with it");
  assert.ok(p.phone.msgs.some((x) => x.from === "sabri" && /tahsil etti/.test(x.text)));
  // paid in one go, also out of the tin
  const v = life(at(42, hm(22)));
  shadeAct(v, "tefeci", "al:600");
  intoTin(v, 600);
  assert.equal(shadeAct(v, "tefeci", "hepsi"), SHARK.ode);
  assert.deepEqual([v.player.money, shadeOf(v).kirli, shadeOf(v).sabri], [1600, 0, null]);
  assert.ok(shadeView(life(at(42, hm(12))), "tefeci").closed);
});

test("under the bridge: ordered by the week, fetched on a Thursday night, carried home, and sold by the piece", () => {
  const w = life(at(42, hm(12))),
    p = w.player;
  intoTin(w, 6000);
  shadeAct(w, "sandik", "tut");
  assert.equal(shadeOf(w).kirli, 6000 - RENT);
  for (let i = 0; i < 6; i++) shadeAct(w, "sandik", "al:cay");
  const d = shadeOf(w).depo!;
  assert.equal(d.yol.cay, ORDER, "sixteen a week and not one more");
  assert.equal(shadeOf(w).kirli, 6000 - RENT - ORDER * CRATES.cay.cost);
  assert.ok(shadeDates(w).some((q) => q.id === "kasalar" && dowOf(q.m) === 3));
  while (!d.kiyi) pass(w, 1 / 24);
  assert.ok(landing(minuteOf(w)));
  assert.ok(p.phone.msgs.some((q) => q.from === "sandik" && q.text === STORE.geldi));
  // on foot two at a time; the rest waits
  Object.assign(p, { x: LANDING[0], y: LANDING[1] });
  assert.equal(loadNow(w)!.n, 2);
  assert.equal(findTarget(w)?.id, "yukle");
  load(w);
  assert.equal(loadNow(w), null, "one has only two hands");
  assert.deepEqual([d.yuk!.cay, d.kiyi!.cay], [2, ORDER - 2]);
  Object.assign(p, { x: STORE_AT[0], y: STORE_AT[1] });
  assert.match(shadeAct(w, "sandik", "indir"), /2 kasa/);
  // with a van all of them at once, and whoever opens the boot sees them
  p.licence = { st: 3, at: 0 };
  p.cars = [makeWheels(w, "panelvan", LANDING[0], LANDING[1], "own", { tax: 1e9 })];
  Object.assign(p, { x: LANDING[0], y: LANDING[1] });
  mount(w, p.cars[0].id);
  assert.equal(holdsOf(w), 20);
  load(w);
  w.chase = null;
  assert.equal(d.kiyi, null);
  assert.ok(faults(w, p.cars[0]).includes("kasa"));
  shadeAct(w, "sandik", "indir");
  assert.equal(d.mal.cay, ORDER);
  assert.ok(!faults(w, p.cars[0]).includes("kasa"));
  // a few a day at a better price than all at once
  const all = bulk(w);
  assert.ok(all > 0 && all < ORDER * CRATES.cay.cost * 1.5);
  const before = shadeOf(w).kirli,
    heat = p.law.heat;
  shadeAct(w, "sandik", "sat");
  pass(w, 9);
  assert.equal(d.mal.cay ?? 0, 0);
  assert.equal(d.sat, false);
  assert.ok(shadeOf(w).kirli - before > all, `₺${shadeOf(w).kirli - before} by the piece against ₺${all}`);
  assert.ok(p.law.heat > heat);
});

test("whoever does not come has lost half of it; whoever is caught with it has lost it all; whoever stops paying finds a new lock", () => {
  const w = life(at(42, hm(12)));
  intoTin(w, 3000);
  shadeAct(w, "sandik", "tut");
  shadeAct(w, "sandik", "al:parfum");
  pass(w, 9);
  const d = shadeOf(w).depo!;
  assert.equal(Object.values(d.yol).reduce((s, v) => s + v, 0) + Object.values(d.kiyi ?? {}).reduce((s, v) => s + v, 0), 2);
  d.yuk = { parfum: 2 };
  assert.match(seized(w), /emniyette/);
  assert.ok(!d.yuk && w.player.law.charges.some((c) => c.k === "kacak"));
  assert.equal(seized(w), "");
  d.mal = { cay: 4 };
  shadeOf(w).kirli = 0;
  w.player.money = 0;
  pass(w, 30);
  assert.equal(shadeOf(w).depo, null);
  assert.ok(w.player.phone.msgs.some((q) => q.text === STORE.attilar));
});

test("there is no living in it: a careful season earns less than a wage, and none of it can be shown", () => {
  let sum = 0;
  const seeds = 12,
    weeks = 13;
  for (let seed = 1; seed <= seeds; seed++) {
    const w = life(at(41, hm(12)), seed),
      p = w.player,
      g = shadeOf(w);
    intoTin(w, 3000);
    shadeAct(w, "sandik", "tut");
    pass(w, weeks * 7, (m) => {
      const d = g.depo;
      if (!d) return;
      // the best of the week on Monday, a van on Thursday, and patience
      if (dowOf(m) === 0 && m % DAY === hm(12)) {
        const k = Object.keys(CRATES).sort((a, b) => CRATES[b].cost * (marketOf(w, b) - 0.8) - CRATES[a].cost * (marketOf(w, a) - 0.8))[0];
        for (let i = 0; i < 4; i++) if (g.kirli > CRATES[k].cost * 4) shadeAct(w, "sandik", `al:${k}`);
      }
      if (d.kiyi) {
        for (const k in d.kiyi) d.mal[k] = Math.min(SHELVES, (d.mal[k] ?? 0) + d.kiyi[k]);
        d.kiyi = null;
      }
      if (!d.sat && Object.values(d.mal).some((v) => v > 0)) shadeAct(w, "sandik", "sat");
      p.law.heat = Math.max(0, p.law.heat - 0.006);
    });
    sum += g.kirli - 3000;
  }
  const a = sum / seeds / weeks;
  if (process.env.SE_TELL) console.log(a);
  assert.ok(a > 20 && a < 330, `₺${a.toFixed(0)} a week, before anybody is caught`);
});

test("the pages say what they mean, and what is said is whole", () => {
  const w = life(at(42, hm(12)));
  assert.ok(serviceView(w, "pasaj").groups.some((g) => g.actions.some((a) => a.id === "go:rehin")));
  go(w, at(42, hm(23)));
  assert.ok(serviceView(w, "keten").groups.some((g) => g.actions.some((a) => a.id === "go:tefeci")));
  shadeOf(w);
  assert.ok(serviceView(w, "suc").groups.some((g) => g.actions.some((a) => a.id === "go:kutu")));
  const all = [...Object.values(TIN).flat(), ...Object.values(WASH).map((q) => q.not), ...TAX.hafta, TAX.geldi, TAX.kucult.ok, TAX.kucult.no, TAX.ode.said, TAX.ceza, ...Object.values(PAWN).flatMap((q) => (typeof q === "string" ? [q] : Array.isArray(q) ? q : [q.not, q.said])), ...Object.values(SHARK).flat(), ...Object.values(CRATES).map((q) => q.not), ...Object.values(STORE).flat()];
  for (const t of all) {
    assert.ok(t.length > 3 && t.length < 230, t);
    assert.doesNotMatch(t.replace(/\{(ne|tl|hepsi|n)\}/g, "X"), /[{}]|undefined| {2}/, t);
  }
  assert.equal(new Set(all).size, all.length);
});

for (const way of ["pledged", "repossessed"]) test(`a ${way} piece of furniture frees the floor before and after a reload`, () => {
  const w = life(at(42, hm(12))),
    h = w.player.house;
  h.box.push("bilgisayar");
  assert.equal(unpackAll(w), 1);
  const { id, x, y } = h.items[0];
  assert.equal(blockAt(x, y), 1);
  if (way === "pledged") shadeAct(w, "rehin", `ver:esya:${id}`);
  else {
    shadeOf(w).sabri = { left: 1800, miss: 2, asked: 0 };
    sharkAnswer(w, "yok");
  }
  step(w);
  assert.equal(h.items.length, 0);
  assert.equal(h.box.length, 0);
  assert.equal(blockAt(x, y), 0);
  step(decodeSave(encodeSave(w)));
  assert.equal(blockAt(x, y), 0);
});
