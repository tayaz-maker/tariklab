// A building: its dues, whoever lives upstairs, how tense it gets with noise and how it lets up with coffee; and in a shared flat a jar and a chart that
// are fair or are not.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { momentAct, momentView } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { aidat, binaDates, binaMinute, binaPress, binaSheet, defterci, haftaOf, pay, sirasi, ustu } from "../sim/family/bina.ts";
import { homeOfTier, homeSpots, SPOTS } from "../world/map.ts";
import { mahOf } from "../sim/street/quarter.ts";
import { ISLER, KAVANOZ, KOMSU } from "../world/family/bina.ts";

function life(seed = 5, day = 9, tod = hm(12)): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player,
    s = SPOTS[homeSpots(homeOfTier(p.home.tier)).seat];
  if (p.opening) p.opening.at = "";
  w.tick = (day * DAY + tod - 300) * TPM;
  minuteOf(w);
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 400, hunger: 10, energy: 90, x: s.x, y: s.y });
  p.fin.bank = 900;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  if (p.family) p.family.next = 1e12;
  stepMany(w, TPM);
  Object.assign(p, { x: s.x, y: s.y });
  return w;
}
const to = (w: World, day: number, tod: number): void => void (w.tick = (day * DAY + tod - 300) * TPM);
/** Only the building's own clock. */
function days(w: World, from: number, n: number, each?: (d: number) => void): void {
  for (let d = from; d < from + n; d++) {
    for (const tod of [hm(0, 10), hm(8, 10), hm(19), hm(21), hm(21, 20)]) {
      to(w, d, tod);
      binaMinute(w, w.player.mah, d * DAY + tod);
      each?.(d);
    }
  }
}
const mate = (w: World, id = "irem"): NonNullable<World["player"]["ortak"]> => (w.player.ortak = { id, since: 0, mood: 60, owed: 0, next: 1e12, f: {} });

test("thirty years on it is the same sum: money is kept in the lira of 2017, and only said in that of the day", () => {
  for (const [day, tod] of [[17, hm(12)], [11000, hm(12)]]) {
    const w = life(5, day, tod);
    // (thirty years in one step have eaten what lay there)
    Object.assign(w.player, { money: 400 }).fin.bank = 900;
    const was = w.player.fin.bank + w.player.money,
      from = dayOf(minuteOf(w)),
      five = Array.from({ length: 31 }, (_, i) => from + i).find((d) => dateOf(d * DAY).d === 5)!;
    assert.equal(aidat(w), 25);
    mahOf(w);
    days(w, five, 1);
    assert.ok(Math.abs(was - (w.player.fin.bank + w.player.money) - 25) < 0.01, `day ${day}: ${was} → ${w.player.fin.bank + w.player.money}`);
  }
});

test("dues on the fifth, once a month; whoever has nothing is written down and pays it all together", () => {
  const w = life(),
    p = w.player,
    bank = p.fin.bank + p.money;
  let paid = 0;
  days(w, 10, 62, (d) => {
    if (dateOf(d * DAY).d === 5 && minuteOf(w) % DAY === hm(19)) paid++;
  });
  assert.equal(paid, 2);
  assert.ok(Math.abs(bank - (p.fin.bank + p.money) - 2 * aidat(w)) < 0.01, "twice the sum on the paper");
  assert.equal(mahOf(w).f.aidat ?? 0, 0);
  // two months with an empty pocket
  p.money = p.fin.bank = 0;
  days(w, 72, 62);
  assert.equal(mahOf(w).f.aidat, 2);
  assert.match(JSON.stringify(binaSheet(w)), /2 ay/);
  assert.equal(binaDates(w).length, 1);
  assert.match(binaPress(w, "ode"), /çıkışmadı/);
  p.fin.bank = 500;
  assert.match(binaPress(w, "ode"), /Aidat ödendi/);
  assert.equal(p.fin.bank, 500 - 2 * aidat(w));
  assert.equal(mahOf(w).f.aidat ?? 0, 0);
  // nobody asks behind a shut door
  p.held = "cezaevi";
  const had = p.fin.bank;
  days(w, 134, 40);
  assert.equal(p.fin.bank, had);
});

test("somebody lives upstairs, always the same one, and somebody else keeps the book", () => {
  for (let seed = 1; seed <= 6; seed++) {
    const w = life(seed),
      a = ustu(w);
    assert.ok(a && defterci(w), "every home has neighbours");
    assert.notEqual(a!.id, defterci(w)!.id);
    assert.equal(ustu(w)!.id, a!.id);
    for (const tier of [1, 2, 3, 4]) {
      w.player.home.tier = tier;
      assert.ok(ustu(w), `tier ${tier}`);
      assert.equal(ustu(w)!.home, homeOfTier(tier));
    }
  }
});

test("noise tightens it, time and coffee loosen it, and a note does not", () => {
  const w = life(),
    p = w.player;
  binaSheet(w);
  const u = mahOf(w).ust!;
  u.next = 1e12;
  mate(w, "tarkan"); // a double bass
  days(w, 10, 30);
  const loud = u.ger;
  assert.ok(loud > 34, `${loud}`);
  p.ortak = null;
  days(w, 40, 30);
  assert.ok(u.ger < loud, "it wears off");
  to(w, 71, hm(18));
  const before = u.ger;
  assert.match(binaPress(w, "kahve"), /./);
  assert.ok(u.ger < before - 10 || u.ger === 0);
  assert.equal(binaPress(w, "kahve"), "", "not twice in a week");
  const after = u.ger;
  binaPress(w, "not");
  assert.ok(u.ger > after);
});

test("something comes up now and then, and what comes up fits", () => {
  const seen = new Map<string, number>();
  let all = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const w = life(seed);
    binaSheet(w);
    if (seed > 3) mahOf(w).ust!.ger = 98;
    days(w, 10, 300, (d) => {
      const at = w.player.career.at;
      if (!at) return;
      all++;
      assert.equal(at.k, "mah");
      seen.set(at.what!, (seen.get(at.what!) ?? 0) + 1);
      const t = KOMSU.find((x) => x.id === at.what)!;
      const tod = minuteOf(w) % DAY;
      assert.equal(tod, at.what === "topuk" ? hm(0, 10) : at.what === "matkap" ? hm(8, 10) : hm(21, 20), "each at the hour it is heard");
      if (at.what === "matkap") assert.equal(dowOf(minuteOf(w)), 6, "on a Sunday, of course");
      if (t.need === "iyi") assert.ok(mahOf(w).ust!.ger < 24);
      if (t.need === "kotu") assert.ok(mahOf(w).ust!.ger >= 74);
      w.player.career.at = null;
      mahOf(w).ust!.had[at.what!] = d;
    });
  }
  assert.ok(all >= 60 && all <= 150, `${all} in six times three hundred days`);
  assert.ok(seen.size >= 8, [...seen.keys()].join());
  assert.ok(seen.get("sahanlik")! >= 2, "past a certain point it is had out on the stairs");
});

test("the jar: both put in, bread comes out, and it is cheaper than alone; one who cannot pay is noticed", () => {
  const w = life(),
    p = w.player,
    o = mate(w);
  assert.match(binaPress(w, "pay:25"), /Kavanoz/);
  let sun = 10;
  while (dowOf(sun * DAY) !== 6) sun++;
  p.inv.erzak = 2;
  const bank = p.fin.bank + p.money;
  days(w, sun, 1);
  assert.equal(bank - (p.fin.bank + p.money), 25);
  assert.equal(p.inv.erzak, 8, "six meals for the two of them");
  assert.ok(o.f.kav > 15 && o.f.kav < 50, `${o.f.kav}`);
  days(w, sun + 1, 60);
  assert.ok(o.f.kav > 40, "it fills");
  p.money = p.fin.bank = 0;
  const mood = o.mood;
  let next = sun + 63;
  while (dowOf(next * DAY) !== 6) next++;
  days(w, next, 1);
  assert.ok(o.mood < mood + 0.1, "an empty hand is seen");
});

test("the chart: turns come round, one's own can be done by hand or by habit, and an unfair one is felt", () => {
  const w = life(),
    p = w.player,
    o = mate(w, "hazal"); // clean
  binaPress(w, "cizelge:1");
  for (let i = 0; i < 4; i++) assert.notEqual(sirasi(o, i, 10), sirasi(o, i, 11), "turn about");
  assert.deepEqual(pay(o, 10), [2, 2]);
  let sun = 10;
  while (dowOf(sun * DAY) !== 6) sun++;
  // done by hand
  to(w, sun, hm(15));
  p.house.dirt = 40;
  for (const [i, [id]] of ISLER.entries()) if (!sirasi(o, i, haftaOf(minuteOf(w)))) assert.match(binaPress(w, `yap:${id}`), /bitti/);
  days(w, sun, 1);
  assert.ok(p.house.dirt! < 30);
  const good = o.mood;
  // left
  o.f.pay = 0;
  days(w, sun + 7, 1);
  assert.ok(o.f.aksadi >= 1 && o.mood < good, "two of the four were nobody's");
  // whoever lets the days go by has done theirs
  Object.assign(p.routine, { on: true, pays: true });
  days(w, sun + 14, 1);
  Object.assign(p.routine, { on: false });
  // everything on the other one
  const run = (v: number): number => {
    const z = life(),
      q = mate(z, "hazal");
    binaPress(z, "cizelge:1");
    for (let i = 0; i < 4; i++) q.f[`is${i}`] = v;
    Object.assign(z.player.routine, { on: true, pays: true });
    days(z, 10, 56);
    return q.mood;
  };
  assert.ok(run(2) > run(1) + 20, "turn about is liked better than everything on one of them");
});

test("every way of everything on the stairs and in the kitchen says something and leaves something", () => {
  let looked = 0;
  for (const [k, l] of [["ust:", KOMSU], ["kavanoz:", KAVANOZ]] as const) for (const t of l) for (let way = 0; way < t.ways.length; way++) for (const luck of [0, 1, 2, 3, 4]) {
    const w = life(5, 60, hm(21, 20)),
      p = w.player,
      o = mate(w);
    o.f.kav = 90;
    binaSheet(w);
    mahOf(w).f.aidat = 1;
    mahOf(w).ust!.borc = 2;
    mahOf(w).ust!.ger = 50;
    p.fin.bank = 5000;
    w.rng2 = (w.rng2 + luck * 104729) >>> 0;
    p.career.at = { k: "mah", id: k, m: minuteOf(w), what: t.id, step: 0 };
    const v = momentView(w)!;
    assert.ok(v && v.ways.length === t.ways.length && !/[{}]|undefined|NaN/.test(v.text + v.who.name + v.ways.map((x) => x.label).join()), `${t.id}: ${v?.text}`);
    const shot = (): string => JSON.stringify([p.stats, p.energy, p.fin.bank, p.money, p.mah, p.ortak, p.law, p.house.dirt, p.inv, w.fight?.why, w.npcs.map((n) => n.rel.player ?? 0)]);
    const before = shot(),
      said = momentAct(w, String(way));
    assert.ok(said && !/[{}]|undefined|NaN/.test(said), `${t.id} ${way}: ${said}`);
    assert.notEqual(shot(), before);
    if (t.id === "sahanlik" && way === 1) assert.equal(w.fight?.why, "darp");
    looked++;
  }
  assert.ok(looked >= 150, `${looked}`);
});

test("the page, alone and with somebody", () => {
  const w = life(5, 60);
  const clean = (): string => {
    const t = JSON.stringify(binaSheet(w));
    assert.doesNotMatch(t, /undefined|NaN|\{[a-z]+\}/);
    return t;
  };
  assert.doesNotMatch(clean(), /Kavanoz/);
  mate(w);
  assert.match(clean(), /Çizelgeyi as/);
  binaPress(w, "cizelge:1");
  assert.match(clean(), /Bulaşık/);
  binaPress(w, "is:0");
  assert.match(clean(), /Bulaşık: sen/);
  assert.equal(dayOf(minuteOf(w)), 60);
});
