// The people one comes from, the people one lives with, and the evenings between a ring and a wedding: that they are the same for
// the same life, that what they say can be read and answered with an empty pocket, that every lira of theirs has two ends, and
// that nobody waits for an answer that cannot be given.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { r2 } from "../core/money.ts";
import { feastFrom } from "../core/season.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { bestWay, momentAct, momentView, nextCall, quietWay, workDo, workStop } from "../sim/work/career.ts";
import { lifeAct, loveAct } from "../sim/family/life.ts";
import { agenda, clash, promise } from "../sim/time/agenda.ts";
import { bringForward, decodeSave, encodeSave } from "../sim/save.ts";
import { financeAct, jewellerOpen, bankOpen } from "../sim/money/finance.ts";
import { findTarget, interact } from "../sim/player.ts";
import { handOver } from "../sim/time/routine.ts";
import { homeOfTier, isGround, roomAt, venueAt } from "../world/map.ts";
import { HOUSES, KIN_NAMES, RINGS, TOWNS, houseOf, townOf } from "../world/family/kin.ts";
import { STAY } from "../world/family/stay.ts";
import { BETWEEN, MATES, SECRETS, SHARED } from "../world/family/couple.ts";
import { LISTS, PLAN, STEPS, type PlanKey } from "../world/family/wedding.ts";
import { WOMEN } from "../world/people.ts";
import type { Way } from "../world/work/moments.ts";
import { ageNow, askHome, canLend, coinOf, familyMinute, goHome, guestsOf, invite, inviteWhy, kinOf, makeFamily, missed, payHome, ringHome, said, sellCoin, sendHome, staying, tripFare, tripWhy, warmth } from "../sim/family/family.ts";
import { eveningOut, halfRent, joinPurses, mateOut, mateRent, mateWhy, metersOf, moveMateIn, newSpouse, present, seekers, soulOf, speakTo, spouseMonth, wageOf } from "../sim/family/household.ts";
import { MEETINGS, arrange, attend, callNow, choose, emptyPlan, hennaNight, inLaw, marry, meetWhy, placeOf, planOf, reckon, takeDate, type Meeting } from "../sim/family/wedding.ts";

const purse = (w: World): number => r2(w.player.money + w.player.fin.bank);
type Begin = Parameters<typeof createWorld>[4];
function start(seed = 5, more: Begin = {}, bank = 20000): World {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex: "e", age: 27, ev: "isci", town: "van", ...more });
  w.player.fin.bank = bank;
  return w;
}
/** Nothing in hand, nobody waiting, fed and awake. */
const free = (w: World): void => {
  Object.assign(w.player, { held: null, sleepUntil: 0, seat: null, hunger: 10, energy: 95 });
  w.player.career.at = null;
  w.convo = null;
  w.fight = null;
};
const clock = (w: World, m: number): void => {
  w.tick = Math.round((m - 300) * TPM);
  assert.equal(minuteOf(w), m);
};
/** Time goes by for somebody who is fed and rested and answers as they see fit. */
function until(w: World, m: number, how: (w: World) => string = quietWay, each?: (m: number) => void): void {
  const p = w.player;
  while (minuteOf(w) < m && !w.over) {
    step(w);
    if (w.tick % TPM) continue;
    Object.assign(p, { hunger: Math.min(p.hunger, 40), energy: Math.max(p.energy, 60) });
    p.stats.saglik = Math.max(p.stats.saglik, 70);
    p.rent.owed = 0;
    if (w.convo) w.convo = null;
    if (w.fight) w.fight = null;
    each?.(minuteOf(w));
    if (p.career.at) momentAct(w, how(w));
  }
}
const home = (w: World): void => {
  const id = homeOfTier(w.player.home.tier);
  for (let y = 3; y < 24; y++) for (let x = 2; x < 118; x++) if (venueAt(x + 0.5, y + 0.5)?.id === id && isGround(x, y) && roomAt(x, y)) return void Object.assign(w.player, { x: x + 0.5, y: y + 0.5 });
};
const engaged = (w: World, who = "elif"): void => {
  Object.assign(w.player.love, { who, stage: 3, since: minuteOf(w), plan: null, es: null });
  w.npcs.find((n) => n.id === who)!.rel.player = 85;
};

test("a life has the family that was chosen for it, or the one its seed says, and is otherwise the same life", () => {
  for (const [seed, age] of [[1, 18], [2, 27], [3, 44], [4, 70], [5, 31]]) {
    const w = createWorld(seed, "Deniz", undefined, false, { age }),
      f = w.player.family!;
    assert.deepEqual(makeFamily(w), f, "the same seed, the same people");
    const before = [w.rng, w.rng2];
    makeFamily(w);
    assert.deepEqual([w.rng, w.rng2], before, "and no luck is drawn for them");
    const [ma, pa, sib] = f.kin;
    assert.ok(ma.age >= age + 18 || ma.age === 90, `${ma.age} at ${age}`);
    assert.ok(pa.age >= age + 17 || pa.age === 92);
    assert.ok(sib.age < age && sib.age >= 15, `the other one is younger: ${sib.age} at ${age}`);
    assert.ok(KIN_NAMES[sib.sex].includes(sib.name as never) && KIN_NAMES.anne.includes(ma.name as never));
    for (const k of f.kin) assert.ok(k.rel > 20 && k.rel < 100 && k.sag > 20 && k.sag <= 100 && Number.isInteger(k.look.top), k.id);
    assert.equal(ageNow(w, ma), ma.age);
  }
  for (const q of HOUSES) for (const t of TOWNS) {
    const f = createWorld(9, "Deniz", undefined, false, { ev: q.id, town: t.id }).player.family!;
    assert.deepEqual([f.ev, f.town], [q.id, t.id]);
  }
  const seen = new Set(Array.from({ length: 60 }, (_, i) => makeFamily(createWorld(100 + i, "Deniz", undefined, false)).ev));
  assert.equal(seen.size, HOUSES.length, "every kind of house comes up");
  assert.ok(Array.from({ length: 30 }, (_, i) => makeFamily(createWorld(100 + i, "Deniz", undefined, false, { origin: "gurbetci" })).town).filter((t) => t === "duisburg").length > 15, "whoever came back from Germany left them there");
});

test("the feasts fall where the calendar has them, and go round the year after that", () => {
  const on = (y: number, mo: number, d: number): number => {
    for (let k = 0; k < 5000; k++) {
      const q = dateOf(k * DAY);
      if (q.y === y && q.mo === mo && q.d === d) return k;
    }
    return -1;
  };
  for (const [y, mo, d, name] of [[2017, 6, 25, "Ramazan"], [2017, 9, 1, "Kurban"], [2018, 6, 15, "Ramazan"], [2020, 7, 31, "Kurban"], [2023, 4, 21, "Ramazan"], [2026, 5, 27, "Kurban"]] as const) {
    const day = on(y, mo, d),
      f = feastFrom(day - 3);
    assert.deepEqual([f.day, f.name.startsWith(name)], [day, true], `${d}.${mo}.${y}`);
    assert.ok(feastFrom(day + 1).day > day);
  }
  let last = 0;
  for (let k = 0, at = 0; k < 160; k++, at = last + 1) {
    const f = feastFrom(at);
    assert.ok(f.day >= at && f.day - last < 292, `the ${k}. is ${f.day - last} days after the one before`);
    last = f.day;
  }
});

/** What no line may have in it: a name left out, or a sentence that opens with a small letter. */
const UNREAD = /[{}]|undefined|NaN|(^"?|[.!?]"? "?|: ")(annen|baban|teyzen|dayın|oğlum|kızım|abi|abla|kızı|oğlu)/;
test("whatever comes up can be read, can be answered with an empty pocket, and leaves nothing undone", () => {
  type Case = [string, string, Way[]];
  const cases: Case[] = [
    ...RINGS.map((q): Case => ["ara", q.id, q.ways]), ...STAY.map((q): Case => ["kal", q.id, q.ways]), ...SHARED.map((q): Case => ["ortak", q.id, q.ways]),
    ...BETWEEN.map((q): Case => ["es", q.id, q.ways]), ...SECRETS.map((q): Case => ["sir", q.id, q.ways]),
    ...Object.entries(STEPS).flatMap(([k, l]) => l.map((q): Case => ["dugun", `${k}:${q.id}`, q.ways])),
  ];
  const ids = cases.map(([a, b]) => `${a}|${b}`);
  assert.equal(new Set(ids).size, ids.length, "each has a name of its own");
  let read = 0;
  for (const sex of ["e", "k"] as const) for (const money of [0, 3.5, 40000]) for (const [id, what, ways] of cases) {
    if (id === "dugun" && what.startsWith("gelen") !== (sex === "k") && /^(gelen|isteme)/.test(what)) continue;
    const base = start(31, { sex, town: money === 3.5 ? "duisburg" : "van" }, 0),
      p = base.player;
    Object.assign(p, { money, energy: 70 });
    p.ortak = { id: "irem", since: 0, mood: 50, owed: 300, next: 1e9, f: {} };
    p.family!.f.hasta = 1;
    p.family!.debt = 200;
    engaged(base);
    if (id !== "dugun") {
      p.love.stage = 4;
      p.love.es = newSpouse(base, base.npcs.find((n) => n.id === "elif")!, minuteOf(base));
    } else planOf(base)!.on = { k: what.split(":")[0].replace("gelen", "isteme") as Meeting, m: minuteOf(base) };
    p.career.at = { k: "aile", id, m: minuteOf(base), what: what.replace("gelen:", "isteme:"), step: 0 };
    const v = momentView(base);
    assert.ok(v && v.ways.length >= 1, `${id}: ${what} with ₺${money}`);
    for (const t of [v.text, v.title, v.who.name, ...v.ways.map((q) => q.label)]) assert.doesNotMatch(t, UNREAD, t);
    assert.ok(v.text.length < 260, `${what}: ${v.text.length} letters`);
    assert.ok(v.ways.every((q) => q.label.length < 90), what);
    for (const o of v.ways) for (const luck of [0, 0.9999]) {
      const w = structuredClone(base);
      if (o.check) while (Math.abs(peek(w) - luck) > 0.05) w.rng2 = (w.rng2 + 1) >>> 0;
      const said_ = momentAct(w, o.id),
        q = w.player,
        way = ways[Number(o.id)];
      read++;
      assert.ok(said_.length > 8, `${what}/${o.id} says something`);
      assert.doesNotMatch(said_, UNREAD, said_);
      assert.ok(q.money >= 0 && q.fin.bank >= 0 && Number.isFinite(purse(w)), `${what}/${o.id}: ₺${purse(w)}`);
      assert.ok(q.energy >= 0 && q.energy <= 100 && q.love.huzur >= 0 && q.love.huzur <= 100, what);
      assert.ok(q.family!.kin.every((k) => k.rel >= 0 && k.rel <= 100 && k.sag >= 0 && k.sag <= 100), what);
      assert.ok(id === "dugun" || q.career.at === null, `${what}/${o.id} is over`);
      assert.ok(way, `${what}/${o.id}`);
    }
  }
  assert.ok(read > 1500, `${read} answers read`);
});
/** The next draw of the second stream, without drawing it. */
function peek(w: World): number {
  let t = (w.rng2 + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

test("a sentence that opens with somebody's name opens with a capital, and no other word is touched", () => {
  const w = start(31),
    f = w.player.family!;
  assert.match(said(w, f, "{koli}. Bir hafta."), /^Otlu/);
  assert.equal(said(w, f, "\"Niye geldin?\" dedi, {sen}."), "\"Niye geldin?\" dedi, oğlum.");
  assert.equal(said(w, f, "Bak. {hasta} iyi."), "Bak. Baban iyi.");
});

test("it rings of a Sunday evening, not more often than once a week, and never where nobody can take it up", () => {
  for (const seed of [11, 12, 13]) {
    const w = start(seed),
      p = w.player,
      calls: [number, string][] = [];
    let last = 0;
    for (let m = DAY; m < 330 * DAY; m += 5) {
      clock(w, m);
      if (todOf(m) === hm(3)) free(w);
      familyMinute(w, m);
      if (p.family!.visit) p.family!.visit = null;
      const at = p.career.at;
      if (!at) continue;
      calls.push([m, at.what!]);
      assert.ok(momentView(w), at.what);
      if (at.what !== "bayram" && at.what !== "hasta") {
        assert.equal(dowOf(m), 6, `${at.what} on a Sunday`);
        assert.ok(todOf(m) >= hm(19, 20) && todOf(m) <= hm(21));
        assert.ok(!last || m - last >= 6.5 * DAY, "a week between two");
        last = m;
      }
      momentAct(w, bestWay(w));
      free(w);
    }
    assert.ok(calls.length >= 18 && calls.length <= 46, `${calls.length} calls in eleven months`);
    const often = calls.reduce<Record<string, number>>((v, [, id]) => ({ ...v, [id]: (v[id] ?? 0) + 1 }), {});
    assert.ok(Object.keys(often).length >= 12, `about ${Object.keys(often).length} things`);
    assert.ok(Math.max(...Object.values(often)) <= 6, JSON.stringify(often));
    assert.equal(calls.filter(([, id]) => id === "bayram").length, 2, "and on the eve of both feasts");
  }
  // in a cell, in barracks, on a ward: it waits for another Sunday; busy, it rings out and leaves a word
  for (const held of ["cezaevi", "asker", "hastane"]) {
    const w = start(14);
    clock(w, w.player.family!.next + ((5 - (w.player.family!.next % 5)) % 5));
    w.player.held = held;
    familyMinute(w, minuteOf(w));
    assert.equal(w.player.career.at, null);
    assert.ok(w.player.family!.next > minuteOf(w) + 5 * DAY, held);
  }
  const w = start(14),
    f = w.player.family!,
    rel = kinOf(f, "anne").rel;
  let m = f.next + ((5 - (f.next % 5)) % 5);
  w.player.held = "mesai";
  for (; w.player.phone.msgs.every((q) => q.from !== "memleket"); m += 5) {
    clock(w, m);
    familyMinute(w, m);
    assert.ok(m < f.next + 3 * DAY, "a word is left");
  }
  assert.ok(kinOf(f, "anne").rel < rel && f.next > m, "and somebody minds a little");
  // taken up by nobody, it stops by itself and costs nothing
  free(w);
  w.player.career.at = { k: "aile", id: "ara", m: minuteOf(w), what: "cati" };
  const had = purse(w);
  until(w, minuteOf(w) + 60, () => "yok");
  assert.equal(w.player.career.at, null);
  assert.ok(purse(w) >= had - 60, "the roof is not paid for by silence");
});

test("what is rung up, sent, lent and paid back is felt there, and every lira has two ends", () => {
  const w = start(21, {}, 5000),
    p = w.player,
    f = p.family!;
  clock(w, 2 * DAY + hm(12));
  p.phone.plan = 1e9;
  const ma = kinOf(f, "anne"),
    r0 = ma.rel;
  assert.ok(ringHome(w, "anne").length > 10 && ma.rel > r0);
  const r1 = ma.rel;
  assert.match(ringHome(w, "anne"), /konuştuk/);
  assert.equal(ma.rel, r1, "twice a day is once a day");
  clock(w, 2 * DAY + hm(3));
  assert.match(ringHome(w, "baba"), /haber demektir/);
  clock(w, 2 * DAY + hm(12));
  p.phone.plan = 0;
  assert.match(ringHome(w, "baba"), /Paketin/);
  // sending: the first hundred says more than the tenth
  let bank = purse(w);
  const first = ma.rel;
  sendHome(w, 100);
  const by1 = ma.rel - first;
  for (let i = 0; i < 8; i++) sendHome(w, 100);
  const before = ma.rel;
  sendHome(w, 100);
  assert.ok(ma.rel - before < by1 / 2 && purse(w) === bank - 1000);
  assert.match(sendHome(w, 1e6), /yok/);
  // borrowing: once, no more than they have, without interest, and not from somebody who is not speaking
  bank = purse(w);
  for (const k of f.kin) k.rel = 95;
  const can = canLend(w, f);
  assert.ok(can >= houseOf(f.ev).can[0] && can <= houseOf(f.ev).can[1] + 200);
  for (let i = 0; i < 12 && !f.debt; i++) {
    f.f.istedi = -99;
    askHome(w);
  }
  assert.ok(f.debt > 0 && purse(w) === r2(bank + f.debt), "what came in is what is owed");
  assert.match(askHome(w), /Eskisi duruyor/);
  const debt = f.debt;
  assert.match(payHome(w, r2(debt / 2)), /Kalan/);
  assert.match(payHome(w, f.debt), /gününden önce/);
  assert.deepEqual([f.debt, purse(w)], [0, bank], "and what goes back is what came");
  for (const k of f.kin) k.rel = 20;
  f.f.istedi = -99;
  assert.match(askHome(w), /limoni/);
  // a coin out of the sock: over the counter it is worth what the counter says, once
  f.gold = 1;
  while (!jewellerOpen(minuteOf(w))) clock(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(11));
  const had = purse(w);
  assert.match(financeAct(w, "kuyumcu", "ceyrek", 0), /annenin çeyreği/);
  assert.equal(purse(w), r2(had + coinOf(w)));
  assert.match(sellCoin(w), /yok/);
  assert.equal(f.f.bozdurdu, 1, "and somebody will ask about it");
});

test("a debt whose day has passed is asked about on the telephone and at the table", () => {
  const w = start(22),
    p = w.player,
    f = p.family!;
  f.debt = 800;
  f.due = 10 * DAY;
  const asked = (day: number): number => {
    let n = 0;
    for (let i = 0; i < 40; i++) {
      const v = structuredClone(w),
        d = day + ((6 - dowOf(day * DAY) + 7) % 7);
      v.rng2 = (v.rng2 + i * 7919) >>> 0;
      clock(v, d * DAY + hm(19, 40));
      free(v);
      v.player.family!.next = minuteOf(v);
      familyMinute(v, minuteOf(v));
      if (v.player.career.at?.what === "borcun") n++;
    }
    return n;
  };
  assert.equal(asked(5), 0, "not before its day");
  assert.ok(asked(14) >= 4, "and after it, before long");
  p.career.at = { k: "aile", id: "ara", m: minuteOf(w), what: "borcun" };
  const had = purse(w);
  momentAct(w, "0");
  assert.deepEqual([f.debt, purse(w)], [400, had - 400]);
  p.career.at = { k: "aile", id: "ara", m: minuteOf(w), what: "borcun" };
  momentAct(w, "2");
  assert.deepEqual([f.debt, purse(w)], [0, had - 800]);
});

test("a few days there: a ticket each way, days off work, a full plate, and home from the pier", () => {
  const w = start(23),
    p = w.player,
    f = p.family!;
  until(w, 6 * DAY + hm(11));
  free(w);
  p.career.job = { post: "firin", rung: 0, m: 0, up: 0, trial: 0, note: 60, off: false, pay: 1500, day: dayOf(minuteOf(w)), in: 0, miss: 0, worked: 0, since: dayOf(minuteOf(w)), leave: 1, away: 0, mate: 0 } as World["player"]["career"]["job"];
  const had = purse(w),
    rel = warmth(f);
  assert.equal(tripWhy(w), "");
  // what cannot be put off keeps one here; whoever can be told is told
  p.school.at = { id: "lise", exam: minuteOf(w) + 2 * DAY, frozen: false } as unknown as World["player"]["school"]["at"];
  assert.match(tripWhy(w), /^Sınav var: /);
  assert.equal(goHome(w, 2), tripWhy(w));
  assert.equal(p.held, null);
  p.career.at = { k: "aile", id: "ara", m: minuteOf(w), what: "bayram" };
  assert.ok(momentView(w)!.ways.every((q) => !/^Git/.test(q.label)), "and nobody is offered the coach");
  p.school.at = null;
  assert.match(momentView(w)!.ways[0].label, /^Git/);
  assert.notEqual(quietWay(w), "0", "but nobody is put on it without having said so");
  // nor does a third of what one has go out of the house because nobody looked up
  for (const r of RINGS) {
    p.career.at = { k: "aile", id: "ara", m: minuteOf(w), what: r.id };
    const calm = r.ways[Number(quietWay(w))][3],
      others = momentView(w)!.ways.filter((q) => !q.check && !q.far);
    if (others.length) assert.ok(!/(?:^| )[zy]\d/.test(calm) && Number(/(?:^| )p-(\d+)/.exec(calm)?.[1] ?? 0) <= 60, `${r.id}: ${calm}`);
  }
  p.career.at = null;
  const friend = w.npcs.find((n) => n.id === "cemil")!;
  promise(w, friend, minuteOf(w) + DAY + 240);
  promise(w, w.npcs.find((n) => n.id === "elif")!, minuteOf(w) + 6 * DAY);
  assert.match(goHome(w, 2), /Cemil.* haber aldı/);
  assert.equal(p.held, "memleket");
  assert.deepEqual([p.phone.meets.map((q) => q.who), p.done.calledOff, p.done.missed ?? 0], [["elif"], 1, 0]);
  assert.equal(purse(w), had - tripFare(f));
  assert.equal(p.career.job!.leave, 0, "one of the days was owed to them");
  assert.ok(p.career.job!.away > dayOf(minuteOf(w)) + 2 && p.career.job!.note < 60, "the other was not");
  assert.ok(warmth(f) > rel);
  p.hunger = 90;
  p.closet.kir = 80;
  const back = p.sleepUntil;
  assert.ok(back - minuteOf(w) > 2 * DAY + townOf(f.town).hours * 100);
  while (minuteOf(w) < back + 1) step(w);
  assert.equal(p.held, null);
  assert.ok(p.hunger < 25 && p.closet.kir < 5 && (p.inv.erzak ?? 0) >= 2, "fed, washed, and not empty-handed");
  assert.ok(venueAt(p.x, p.y) === null && isGround(Math.floor(p.x), Math.floor(p.y)), "out of doors, on firm ground");
  assert.equal(p.career.job?.miss ?? 0, 0, "nobody was missed at work");
  // no money for a ticket: somebody there pays for it, and writes it down
  free(w);
  p.money = p.fin.bank = 0;
  assert.match(tripWhy(w), /Bilet/);
  p.career.at = { k: "aile", id: "ara", m: minuteOf(w), what: "hasta" };
  f.f.hasta = 2;
  momentAct(w, "0");
  assert.equal(p.held, "memleket");
  assert.deepEqual([f.debt, purse(w), f.f.hasta], [tripFare(f), 0, 0]);
});

test("they come to stay: seen in the flat, spoken to, fed at their table, gone on their day", () => {
  for (const ev of ["isci", "dagilmis"]) {
    const w = start(24, { ev }),
      p = w.player,
      f = p.family!;
    for (const k of f.kin) k.rel = 70;
    until(w, 3 * DAY + hm(12));
    free(w);
    home(w);
    assert.equal(inviteWhy(w), "");
    invite(w);
    const v = f.visit!;
    assert.ok(v.from > minuteOf(w) && v.until - v.from >= 4 * DAY);
    assert.match(inviteWhy(w), /Yoldalar/);
    assert.ok(agenda(w).some((e) => e.id === "misafirlik"));
    const said_: string[] = [],
      seen = new Set<string>(),
      poses = new Set<string>();
    let alone = true;
    until(w, v.until + 10, (q) => {
      said_.push(q.player.career.at!.what!);
      return quietWay(q);
    }, () => {
      home(w);
      p.held = null;
      p.sleepUntil = 0;
      if (!staying(w)) return;
      for (const q of p.house.folk ?? []) {
        seen.add(q.id);
        poses.add(q.pose);
        assert.equal(venueAt(q.x, q.y)?.id, homeOfTier(p.home.tier), `${q.id} is in the flat`);
        assert.ok(soulOf(w, q.id));
      }
      if (alone && p.house.folk?.length) {
        const q = p.house.folk[0];
        assert.ok(speakTo(w, q.id).length > 8);
        alone = false;
      }
    });
    const two = guestsOf(f).length;
    assert.equal(two, ev === "dagilmis" ? 1 : 2);
    assert.equal(seen.size, two, [...seen].join());
    assert.ok(poses.has("uyku") && poses.has("sit") && (ev === "dagilmis" || poses.has("work")), [...poses].join());
    assert.equal(f.visit, null);
    assert.equal((p.house.folk ?? []).length, 0, "and nobody is left behind");
    const kal = said_.filter((x) => STAY.some((q) => q.id === x));
    assert.ok(kal.length >= 4, kal.join());
    assert.ok(kal[0].startsWith(two > 1 ? "yatak" : "") && kal.at(-1)!.startsWith("veda"), kal.join());
    assert.equal(new Set(kal).size, kal.length, "nothing twice");
    assert.match(inviteWhy(w), /Daha yeni/);
    assert.ok(p.phone.msgs.some((q) => q.from === "memleket" && /Bindik/.test(q.text)));
  }
  // at a shut door they turn round
  const w = start(25);
  invite(w);
  w.player.held = "cezaevi";
  w.player.sleepUntil = 1e9;
  clock(w, w.player.family!.visit!.from);
  familyMinute(w, minuteOf(w));
  assert.equal(w.player.family!.visit, null);
  assert.ok(w.player.phone.msgs.some((q) => q.from === "memleket"));
});

test("two on the floor beside it keep nobody from their own bed", () => {
  for (const seed of [3, 8]) {
    const w = start(seed, { town: "ordu", ev: "memur" }, 9000),
      p = w.player;
    assert.match(invite(w), /./);
    p.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile"];
    handOver(w, true);
    let nights = 0;
    while (minuteOf(w) < 9 * DAY) {
      step(w);
      if (w.tick % TPM) continue;
      if (!p.routine.on && !p.held && !w.convo && !w.fight) handOver(w, true);
      if (w.fight) w.fight = null;
      if (p.career.at) momentAct(w, quietWay(w));
      if (todOf(minuteOf(w)) === hm(3) && p.sleepUntil && !p.held) nights++;
    }
    assert.equal(nights, 8, `seed ${seed}: every night in bed`);
  }
});

test("whoever is in the flat can be walked up to, and the button says who it is", () => {
  const w = start(26),
    p = w.player;
  until(w, 2 * DAY + hm(19));
  free(w);
  home(w);
  p.family!.visit = { from: minuteOf(w) - 5, until: minuteOf(w) + 2 * DAY };
  for (const n of w.npcs) n.hidden = "away";
  let met = "";
  for (let i = 0; i < 600 && !met; i++) {
    for (let k = 0; k < TPM; k++) step(w);
    p.career.at = null;
    p.held = null;
    p.sleepUntil = 0;
    for (const n of w.npcs) n.hidden = "away";
    const q = (p.house.folk ?? []).find((x) => x.pi >= x.path.length && x.pose !== "uyku");
    if (!q) continue;
    Object.assign(p, { x: q.x, y: q.y });
    const t = findTarget(w);
    if (t?.kind !== "aile") continue;
    met = t.label;
    interact(w);
    assert.ok((w.toast?.text.length ?? 0) > 8);
  }
  assert.match(met, /(Annen|Baban) ile konuş/);
});

test("a flatmate pays what was agreed, or owes it, lives there, and leaves when asked or when it does not suit", () => {
  const w = start(27),
    p = w.player;
  until(w, 2 * DAY + hm(12));
  free(w);
  home(w);
  const list = seekers(w);
  assert.equal(list.length, 3);
  assert.deepEqual(seekers(w).map((q) => q.id), list.map((q) => q.id), "the same three all fortnight");
  moveMateIn(w, list[0].id);
  assert.match(mateWhy(w), /iki kişilik/);
  assert.match(moveMateIn(w, list[1].id), /iki kişilik/);
  let had = purse(w);
  mateRent(w);
  const o = p.ortak!;
  assert.equal(r2(purse(w) - had + o.owed), r2(halfRent(w) + metersOf(w)), "paid or owed, it comes to their half");
  assert.ok(halfRent(w) * 2 <= p.home.rent + 1);
  // half a year of it: in and out by the clock, a word now and then, never twice in a row
  const said_: string[] = [],
    where = new Set<string>();
  o.next = minuteOf(w) + DAY;
  until(w, minuteOf(w) + 100 * DAY, (q) => {
    if (q.player.career.at!.id === "ortak") said_.push(q.player.career.at!.what!);
    return quietWay(q);
  }, (m) => {
    if (!p.ortak) return;
    const inside = present(w, m).includes("ortak");
    where.add(`${Math.floor(todOf(m) / 60)}:${inside}`);
    assert.ok(o.mood >= 0 && o.mood <= 100 && o.owed >= 0);
  });
  assert.ok(said_.length >= 7, `${said_.length} things came up`);
  for (let i = 1; i < said_.length; i++) assert.notEqual(said_[i], said_[i - 1]);
  assert.ok([...where].some((q) => q.endsWith("false")) && [...where].some((q) => q.endsWith("true")));
  if (p.ortak) {
    mateOut(w);
    assert.match(mateOut(w), /oda arıyor/);
    until(w, minuteOf(w) + 16 * DAY);
  }
  assert.equal(p.ortak, null, "a fortnight, and the key is back");
  assert.ok(!seekers(w).some((q) => q.id === list[0].id), "nobody comes back to a room they have left");
  // and a wedding needs no third key
  had = purse(w);
  moveMateIn(w, seekers(w)[0].id);
  marry(w, w.npcs.find((n) => n.id === "elif")!, minuteOf(w), 70);
  p.love.who = "elif";
  until(w, minuteOf(w) + 2 * DAY);
  assert.equal(p.ortak, null);
  assert.match(mateWhy(w), /Evlisin/);
  assert.ok(MATES.every((q) => q.pay > 0.6 && q.pay <= 1 && q.clean <= 1 && q.quiet <= 1));
});

test("two purses in one house: what one brings in is what it says, and what has not been said comes out", () => {
  const w = start(28, { sex: "k" }), // no letter from the barracks in the middle of it
    p = w.player,
    n = w.npcs.find((x) => x.id === "burak")!;
  p.love.who = n.id;
  marry(w, n, minuteOf(w), 70);
  const e = p.love.es!;
  assert.equal(e.pay, wageOf(w, n));
  assert.ok(e.pay > 1300 && e.pay < 3400);
  for (const joint of [false, true]) {
    e.joint = joint;
    const had = purse(w),
      by = spouseMonth(w);
    assert.equal(r2(purse(w) - had), by);
    assert.ok(by > -400 && by < e.pay * 0.7, `₺${by} with ${joint ? "one purse" : "two"}`);
    assert.ok(e.purse >= 0);
  }
  // joining the purses makes nothing, and neither does parting them
  e.joint = false;
  e.purse = 1000;
  const all = purse(w) + e.purse;
  for (let i = 0; i < 12; i++) joinPurses(w, i % 2 === 0);
  assert.ok(purse(w) + e.purse <= all + 0.01, "pressed twelve times, not a lira more");
  assert.ok(p.love.huzur < 50, "and it wears on them");
  p.love.huzur = 70;
  // an evening out, once a week
  const money = purse(w);
  eveningOut(w);
  assert.match(eveningOut(w), /Daha bu hafta/);
  assert.equal(purse(w), money - 95);
  // three hints, and it is told; after that it is told no more
  e.secret = "borc";
  e.hints = 0;
  p.held = null;
  const told: string[] = [];
  until(w, minuteOf(w) + 420 * DAY, (q) => {
    const at = q.player.career.at!;
    if (at.id === "sir") told.push(at.what!);
    if (at.what === "telefon" || at.what === "cuzdan") return "0";
    return quietWay(q);
  }, () => {
    p.love.huzur = Math.max(p.love.huzur, 60);
    p.love.divorce = null;
    p.fin.bank = Math.max(p.fin.bank, 5000);
  });
  assert.deepEqual(told, ["borc"]);
  assert.equal(e.secret, "");
});

test("from a ring to the last dance: every step at its door and hour, and every lira out of somebody's purse", () => {
  for (const [sex, who, hall] of [["e", "elif", "salon"], ["k", "emre", "sokak"], ["e", "selin", "belediye"], ["k", "okan", "kir"]] as const) {
    const w = start(29, { sex }, 60000),
      p = w.player,
      n = w.npcs.find((x) => x.id === who)!;
    for (const [i, x] of w.npcs.entries()) x.rel.player = [70, 30, 12, 0][i % 4];
    Object.assign(p.love, { who, stage: 2, since: -30 * DAY });
    n.rel.player = 85;
    p.stats.itibar = 45;
    p.inv.yuzuk = 1;
    assert.match(loveAct(w, n, "love:propose"), /Evet/);
    const q = planOf(w)!;
    assert.match(meetWhy(w, "isteme"), /tanışsın/);
    assert.match(takeDate(w), /Önce isteme/);
    /** To its door and hour, through whatever is asked there. */
    const go = (k: Meeting): void => {
      const on = q.on!;
      assert.equal(on.k, k);
      assert.ok(agenda(w, 60).some((e) => e.id === "dugun"), "it stands in the agenda");
      assert.match(clash(w, on.m + 30), /aileler toplanıyor/i);
      clock(w, on.m - 90);
      free(w);
      assert.equal(callNow(w), false, "an hour and a half early is early");
      clock(w, on.m - 10);
      free(w);
      const s = workStop(w)!;
      assert.equal(s.label, MEETINGS[k].label);
      assert.deepEqual([s.x, s.y], [placeOf(w, k).x, placeOf(w, k).y]);
      assert.ok(isGround(Math.floor(s.x), Math.floor(s.y)) || isGround(Math.floor(s.x), Math.floor(s.y) + 1), `${k}: somebody can stand at ${s.x}, ${s.y}`);
      assert.ok(nextCall(w));
      Object.assign(p, { x: s.x, y: s.y });
      workDo(w);
      for (let i = 0; i < 6 && p.career.at; i++) {
        const v = momentView(w)!;
        assert.doesNotMatch(v.text, /[{}]/);
        momentAct(w, v.ways[i % v.ways.length].id);
      }
      assert.equal(p.career.at, null);
      assert.equal(p.held, "dugun");
      free(w);
    };
    let had = purse(w);
    assert.match(arrange(w, "tanisma"), /Rıhtım Lokantası/);
    assert.equal(purse(w), had - 180);
    go("tanisma");
    assert.ok(q.met);
    q.view = 70;
    arrange(w, "isteme");
    assert.equal(placeOf(w, "isteme").name, sex === "k" ? "Senin evin" : placeOf(w, "kina").name, "they come for a daughter; a son goes to theirs");
    go("isteme");
    assert.ok(q.asked, "given");
    arrange(w, "nisan");
    go("nisan");
    for (const [k, id] of Object.entries({ hall, menu: "pilav", music: "davul", wear: "kira", photo: "usta", list: "mahalle" })) assert.equal(choose(w, k as PlanKey, id), "");
    had = purse(w);
    takeDate(w);
    assert.equal(dowOf(q.date), 5, "a Saturday");
    assert.ok(q.date - minuteOf(w) >= 20 * DAY);
    assert.equal(purse(w), had - q.paid);
    assert.match(choose(w, "hall", "kir"), /Gün alındı/);
    hennaNight(w);
    assert.ok(q.on!.k === "kina" && q.on!.m < q.date && q.date - q.on!.m < 5 * DAY, "within the week before");
    go("kina");
    assert.equal(q.on?.k, "dugun");
    p.fin.bank = 60000;
    clock(w, q.on!.m - 10);
    const r = reckon(w, q),
      cash = purse(w),
      street = w.npcs.reduce((s, x) => s + x.money, 0),
      rel = r.missing.map((x) => [x, x.rel.player!] as const);
    assert.ok(r.cost > 900 && r.heads > 60, `₺${r.cost} for ${r.heads}`);
    go("dugun");
    assert.equal(p.love.stage, 4);
    const pinned = purse(w) - cash + (r.cost - q.paid),
      out = street - w.npcs.reduce((s, x) => s + x.money, 0);
    assert.ok(out > 0 && out <= pinned + p.fin.altin * 160, "the neighbours' part has left their pockets");
    assert.ok(w.npcs.every((x) => x.money >= 0));
    assert.ok(p.fin.altin > 1 && pinned > 300, `${pinned} and ${p.fin.altin} grams`);
    assert.equal(p.love.plan, null);
    assert.ok(p.love.es && n.home === homeOfTier(p.home.tier));
    for (const [x, v] of rel) assert.ok(x.rel.player! < v && x.mem?.some((y) => y.k === "cagrilmadi"), `${x.id} was not asked`);
    assert.ok(w.npcs.some((x) => x.mem?.some((y) => y.k === "dugun")));
  }
});

test("a wedding costs what it is, brings what its guests have, and is no trade", () => {
  const w = start(33, {}, 60000);
  for (const [i, x] of w.npcs.entries()) x.rel.player = [70, 30, 12, 0][i % 4];
  engaged(w);
  const q = Object.assign(emptyPlan(), { view: 70 });
  w.player.love.plan = q;
  let best = -1e9;
  for (const hall of PLAN.hall) for (const menu of PLAN.menu) for (const music of PLAN.music) for (const list of LISTS) for (const [wear, photo] of [["kendi", "kuzen"], ["arif", "usta"]]) {
    Object.assign(q, { hall: hall.id, menu: menu.id, music: music.id, list: list.id, wear, photo });
    const r = reckon(w, q);
    assert.ok(r.heads >= r.here.length && r.cost > 0 && r.gifts > 0 && r.tat >= 0);
    best = Math.max(best, r.gifts - r.cost);
    for (const n of r.missing) assert.ok(!r.here.includes(n));
  }
  assert.ok(best < 5000, `the thriftiest of them leaves ₺${Math.round(best)}: about two months' wages, once`);
  Object.assign(q, { hall: "belediye", list: "herkes" });
  assert.ok(reckon(w, q).over > 0, "a hall holds so many");
  assert.ok(reckon(w, { ...q, hall: "salon", menu: "pilav" }).tat > reckon(w, { ...q, hall: "salon", menu: "limonata" }).tat);
  assert.ok(inLaw(w).name.length > 2 && !WOMEN.has("kimse"));
});

test("a chair left empty is not forgotten, and a deposit is a deposit", () => {
  const w = start(34, {}, 60000),
    p = w.player;
  engaged(w);
  const q = planOf(w)!;
  q.view = 60;
  arrange(w, "tanisma");
  const on = q.on!.m;
  free(w);
  until(w, on + 63, quietWay, () => void Object.assign(p, { x: 33.5, y: 22.5 }));
  assert.equal(q.on, null);
  assert.ok(q.view < 40 && !q.met, "two families, one empty chair");
  Object.assign(q, { met: 1, asked: 1, view: 60 });
  while (!bankOpen(minuteOf(w))) clock(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(11));
  free(w);
  assert.match(lifeAct(w, "nikah", "nikah:gun", 0), /Kapora/);
  const paid = q.paid,
    date = q.date;
  assert.ok(paid > 0);
  clock(w, date + 55);
  free(w);
  until(w, date + 63, quietWay, () => void Object.assign(p, { x: 33.5, y: 12.5, held: null }));
  assert.deepEqual([q.date, q.paid, p.love.stage], [0, 0, 3]);
  // no money on the day: it is held all the same, smaller
  Object.assign(q, { view: 60, hall: "salon", menu: "bufe", music: "dj" });
  while (!bankOpen(minuteOf(w))) clock(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(11));
  free(w);
  takeDate(w);
  clock(w, q.date - 5);
  free(w);
  p.fin.bank = 20;
  p.money = 0;
  const s = placeOf(w, "dugun");
  Object.assign(p, { x: s.x, y: s.y });
  attend(w);
  assert.equal(q.hall, "belediye");
  while (p.career.at) momentAct(w, momentView(w)!.ways.at(-1)!.id);
  assert.equal(p.love.stage, 4);
  assert.ok(purse(w) >= 0);
});

test("married at a counter without a word to anybody: they hear of it from a neighbour", () => {
  const w = start(35, {}, 60000),
    p = w.player,
    f = p.family!;
  engaged(w);
  while (!bankOpen(minuteOf(w))) clock(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(11));
  const rel = warmth(f);
  assert.match(lifeAct(w, "nikah", "nikah:sade", 0), /komşudan öğrenecek/);
  assert.ok(warmth(f) < rel - 8);
  assert.ok(p.love.stage === 4 && p.love.es && p.love.plan === null);
});

test("lives with all of it at once: nothing breaks, nothing goes below nothing, and the same life is lived twice", () => {
  for (let seed = 1; seed <= 6; seed++) {
    const live = (saved: boolean): World => {
      let w = start(200 + seed, { sex: seed % 2 ? "k" : "e", ev: HOUSES[seed % 5].id, town: TOWNS[seed % 14].id }, 3000);
      const p0 = w.player;
      if (seed % 3 === 0) moveMateIn(w, seekers(w)[0].id);
      if (seed % 3 === 1) {
        const n = w.npcs.find((x) => x.id === (seed % 2 ? "emre" : "elif"))!;
        p0.love.who = n.id;
        marry(w, n, minuteOf(w), 60);
      }
      if (seed % 3 === 2) engaged(w, seed % 2 ? "emre" : "elif");
      w.player.routine.on = true;
      w.player.routine.quiet = ["selam", "is", "mesaj", "para", "saglik", "aile"];
      for (let d = 1; d <= 75; d++) {
        while (minuteOf(w) < d * DAY + hm(12) && !w.over) step(w);
        if (w.over) break;
        const p = w.player,
          f = p.family!;
        assert.ok(p.money >= 0 && Number.isFinite(purse(w)), `₺${purse(w)} on day ${d}`);
        assert.ok(f.debt >= 0 && f.gold >= 0 && f.kin.every((k) => k.rel >= 0 && k.rel <= 100 && Number.isFinite(k.sag)));
        assert.ok((p.house.folk ?? []).length <= 3);
        assert.ok(!p.inv.erzak || p.inv.erzak > 0);
        const q = planOf(w);
        if (q && !q.on && !p.held && !p.career.at) for (const k of ["tanisma", "isteme"] as const) if (!meetWhy(w, k)) arrange(w, k);
        if (q?.asked && !q.date && !q.on) takeDate(w);
        if (saved && d % 9 === 0) w = decodeSave(encodeSave(w));
      }
      return w;
    };
    const a = live(false),
      b = live(true);
    // a world that has been put away and taken out again has lost what is only kept for speed, and nothing else
    assert.equal(encodeSave(b), encodeSave(decodeSave(encodeSave(a))), `life ${seed}`);
    assert.ok((a.player.done.aile ?? 0) >= 3, `life ${seed}: ${a.player.done.aile} calls`);
  }
});

test("a life from before all this is told where it comes from, and what a marriage earns", () => {
  const w = start(36),
    p = w.player;
  until(w, 40 * DAY + hm(12));
  delete p.family;
  delete p.ortak;
  delete p.bio.ev;
  delete p.bio.town;
  delete p.house.folk;
  Object.assign(p.love, { who: "elif", stage: 4, since: 20 * DAY });
  delete p.love.es;
  delete p.love.plan;
  const v = bringForward(JSON.parse(JSON.stringify(w)) as World),
    seen: string[] = [];
  until(v, minuteOf(v) + 16 * DAY, (q) => {
    if (q.player.career.at!.k === "aile" && q.player.career.at!.id === "ara") seen.push(q.player.career.at!.what!);
    return quietWay(q);
  });
  assert.equal(seen[0], "teyze", "an aunt is the first to ring");
  assert.equal(v.player.family!.kin.length, 3);
  assert.ok(v.player.love.es!.pay >= 0 && v.player.love.es!.secret);
  missed(v);
  assert.ok(v.player.phone.msgs.at(-1)!.from === "memleket");
});
