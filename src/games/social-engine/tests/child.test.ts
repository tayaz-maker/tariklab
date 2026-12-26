// Children: that the same life has the same child, that everything about them can be read and answered with an empty pocket, that
// whoever is stood by grows up otherwise than whoever is not, that a month with them costs what the page says, that a week in two
// houses is a week, and that nothing in this game that hurts, robs or courts anybody can find them.
import test from "node:test";
import assert from "node:assert/strict";
import type { Kid, World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { r2 } from "../core/money.ts";
import { gunNo } from "../core/genelge.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { bringForward, decodeSave, encodeSave } from "../sim/save.ts";
import { handOver } from "../sim/time/routine.ts";
import { momentAct, momentView, quietWay } from "../sim/work/career.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { findTarget } from "../sim/player.ts";
import { mount } from "../sim/street/wheels.ts";
import { agenda } from "../sim/time/agenda.ts";
import { lifeMinute } from "../sim/family/life.ts";
import { householdMinute, newSpouse, present, soulOf, spouseMonth } from "../sim/family/household.ts";
import {
  ATTRIBUTES, SIZE, SWINGS, ageOf, bill, birth, careWhy, childMinute, classOf, custody, custodyOdds, doWhy, doWith, homeForKids, kidLook, kidTick, letGo, makeKid, nameOfKid, setCare, setClub, setSchool, stageOf, support, tell, term, upkeep, whereIs, withChild, withMe,
} from "../sim/family/child.ts";
import { BIRTHDAY, CARE, CLUBS, COMING, DOES, KID_MOMENTS, REPORT, SAYS, SCHOOLING, VELI, type Care, type KidMoment } from "../world/family/kids.ts";
import { homeOfTier, isGround, isOpen, roomAt, venueAt } from "../world/map.ts";

const YEAR = 365 * DAY;
const purse = (w: World): number => r2(w.player.money + w.player.fin.bank);
function married(seed = 7, more: Parameters<typeof createWorld>[4] = {}, bank = 20000): World {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex: "e", age: 30, ev: "isci", town: "van", ...more }),
    p = w.player;
  p.fin.bank = bank;
  const n = w.npcs.find((q) => q.id === "elif")!;
  Object.assign(p.love, { who: "elif", stage: 4, since: minuteOf(w), huzur: 72 });
  p.love.es = newSpouse(w, n, minuteOf(w));
  return w;
}
/** A child of so many years, there from the first minute. */
function withKid(w: World, age: number, name = "Defne"): Kid {
  const k = makeKid(w, minuteOf(w) - Math.round(age * YEAR), "elif", name);
  Object.assign(k, { care: "", next: 1e12, school: age > 5.9 ? "devlet" : "" });
  w.player.love.kids.push(k);
  return k;
}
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
/** Years go by for a child and for nobody else: the hours of a day at which anything is decided about them. */
function years(w: World, n: number, how: (w: World) => string, each?: (day: number) => void, evening = false): void {
  const from = dayOf(minuteOf(w));
  for (let d = from; d < from + Math.round(n * 365); d++) {
    for (const t of [hm(5, 20), hm(9, 20), hm(17, 30), hm(18, 30), hm(19, 30)]) {
      clock(w, Math.max(minuteOf(w), d * DAY + t));
      free(w);
      childMinute(w, minuteOf(w));
      if (w.player.career.at) momentAct(w, how(w));
    }
    if (evening) for (const k of w.player.love.kids) k.f.gun = d;
    each?.(d);
  }
}
const inFlat = (w: World): void => {
  const id = homeOfTier(w.player.home.tier);
  for (let y = 3; y < 24; y++) for (let x = 2; x < 118; x++) if (venueAt(x + 0.5, y + 0.5)?.id === id && isGround(x, y) && roomAt(x, y)) return void Object.assign(w.player, { x: x + 0.5, y: y + 0.5 });
};
const EVERY: KidMoment[] = [...COMING, ...KID_MOMENTS, ...BIRTHDAY, ...Object.values(REPORT).flat(), ...VELI];

test("a child is half of one and half of the other, and the same child in the same life", () => {
  const seen = new Set<string>();
  let girls = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const w = married(seed),
      a = makeKid(w, 90000, "elif"),
      b = makeKid(married(seed), 90000, "elif");
    assert.deepEqual(a, b, "no luck in it");
    assert.equal(w.rng2, married(seed).rng2, "and none used up");
    if (a.sex === "k") girls++;
    for (const q of ATTRIBUTES) assert.ok(a.gen[q] >= 1.5 && a.gen[q] <= 8.5 && a.attr[q] < a.gen[q], `${q} ${a.gen[q]}`);
    const n = w.npcs.find((q) => q.id === "elif")!;
    assert.ok([w.player.closet.base.skin, n.look.skin].includes(a.look.skin), "the skin of one of the two");
    assert.ok(a.look.hair < 5, "and nobody is born grey");
    seen.add(JSON.stringify([a.look, a.huy]));
  }
  assert.ok(girls > 18 && girls < 42, `${girls} girls of 60`);
  assert.ok(seen.size > 55, "no two alike");
  // taller every few years
  const w = married(3),
    k = makeKid(w, 0, "elif", "Ege"),
    sizes = [0.2, 2, 4, 7, 12, 15, 18].map((y) => (kidLook(k, y * YEAR).extra / SIZE) & 7);
  assert.deepEqual(sizes, [6, 5, 4, 3, 2, 1, 0]);
});

test("a child from an older save keeps its name and its day, and is somebody from then on", () => {
  const w = married(4),
    l = w.player.love;
  l.kids = [{ name: "Zeynep", born: -3 * YEAR }, { name: "Mert", born: 100 }] as unknown as Kid[];
  const text = encodeSave(w),
    v = decodeSave(text);
  assert.ok(v, "it opens");
  const [a, b] = v!.player.love.kids;
  assert.deepEqual([a.name, a.born, a.sex, b.name, b.born, b.sex], ["Zeynep", -3 * YEAR, "k", "Mert", 100, "e"]);
  for (const k of [a, b]) assert.ok(k.look && k.other === "elif" && k.kimde === "" && ATTRIBUTES.every((q) => k.attr[q] > 0));
  assert.ok(a.attr.zihin / a.gen.zihin > b.attr.zihin / b.gen.zihin, "three years have not gone by for nothing");
  const again = bringForward(structuredClone(v!));
  assert.deepEqual(again.player.love.kids, v!.player.love.kids, "and only once");
  // somebody divorced: the child has been with the other one
  const d = married(4);
  Object.assign(d.player.love, { stage: 0, who: null, es: null, exes: ["elif"], kids: [{ name: "Ege", born: 0 }] });
  assert.equal(bringForward(d).player.love.kids[0].kimde, "onda");
});

test("whatever comes up can be read, can be answered with an empty pocket, and leaves nothing undone", () => {
  const ids = EVERY.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length, "each has a name of its own");
  for (const id of ids) assert.ok(!["isim", "izin", "okul", "yol", "velayet"].includes(id) && !/[:|]/.test(id), `${id} is taken`);
  assert.ok(KID_MOMENTS.length >= 55, `${KID_MOMENTS.length} moments`);
  // no year of a childhood in which nothing can happen
  for (let y = 0; y < 18; y++) {
    const some = KID_MOMENTS.filter((q) => Math.min(y + 1, Number.isInteger(q.to) ? q.to + 1 : q.to) - Math.max(y, q.from) > 0.3 && (!q.if || ["esli", "okulda"].includes(q.if)));
    assert.ok(some.length >= 5, `at ${y}: ${some.map((q) => q.id)}`);
  }
  const small = /(^"?|[.!?]"? "?|: ")(annen|baban|anne|baba|bebek)\b/;
  let read = 0;
  for (const sex of ["e", "k"] as const) for (const money of [0, 25000]) for (const q of [...EVERY, ...["isim", "izin", "okul", "yol", "velayet"].map((id) => ({ id, from: { isim: 0, izin: 0.4, okul: 6.5, yol: 18.1, velayet: 5 }[id]!, ways: null }))]) {
    const base = married(31, { sex }, 0),
      p = base.player,
      coming = COMING.includes(q as KidMoment);
    Object.assign(p, { money, energy: 70 });
    if (coming) p.love.expecting = minuteOf(base) + q.from * DAY;
    else withKid(base, q.from + 0.1, q.id === "isim" ? "" : "Rüzgâr").kimde = ["canta2", "ikiev", "bayram", "pastel", "bes2"].includes(q.id) ? "sira" : "";
    if (q.id === "velayet") p.love.divorce = { until: 1e9, fault: false, contested: true };
    p.career.at = { k: "aile", id: "cocuk", m: minuteOf(base), what: `${coming ? -1 : 0}:${q.id}` };
    const v = momentView(base);
    assert.ok(v && v.ways.length >= 1, `${q.id} with ₺${money}`);
    for (const t of [v.text, v.title, v.who.name, ...v.ways.map((o) => o.label)]) {
      assert.doesNotMatch(t, /[{}]|undefined|NaN|Bebek'/, t);
      assert.doesNotMatch(t, small, t);
    }
    assert.ok(v.text.length < 240, `${q.id}: ${v.text.length} letters`);
    for (const o of v.ways) for (const ok of o.check ? [true, false] : [true]) {
      const w = structuredClone(base);
      if (o.check) while ((next(w) < o.chance!) !== ok) w.rng2 = (w.rng2 + 1) >>> 0;
      const said = momentAct(w, o.id),
        k = w.player.love.kids[0];
      read++;
      assert.ok(said.length > 8, `${q.id}/${o.id} says something`);
      assert.doesNotMatch(said, /[{}]|undefined|NaN/, said);
      assert.doesNotMatch(said, small, said);
      assert.ok(w.player.money >= 0 && w.player.fin.bank >= 0, `${q.id}/${o.id}: ₺${purse(w)}`);
      assert.equal(w.player.career.at, null);
      if (k) assert.ok([k.rel, k.nese, k.okul, ...k.yuk, ...Object.values(k.huy)].every((x) => x >= 0 && x <= 100) && ATTRIBUTES.every((a) => k.attr[a] >= 0.5 && k.attr[a] <= 10), `${q.id}/${o.id}`);
    }
  }
  assert.ok(read > 700, `${read} answers read`);
  // and what they say in passing, and what comes of half an hour
  const w = married(5);
  for (const t of [...Object.values(SAYS).flatMap((q) => [...q.iyi, ...q.eh, ...q.kotu]), ...Object.values(DOES).flat()]) assert.doesNotMatch(tell(w, withKid(w, 5), t), /[{}]|undefined/, t);
});
/** The next draw of the second stream, without drawing it. */
function next(w: World): number {
  let t = (w.rng2 + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

test("born on the day, named at the bed, and days off that nobody has to ask for", () => {
  for (const sex of ["e", "k"] as const) {
    const w = married(9, { sex }),
      p = w.player,
      l = p.love;
    p.career.job = { post: "firin", rung: 0, m: 0, up: 0, trial: 0, note: 60, off: false, pay: 1500, day: dayOf(minuteOf(w)), in: 0, miss: 0, worked: 0, since: dayOf(minuteOf(w)), leave: 5, away: 0, mate: 0 } as World["player"]["career"]["job"];
    l.expecting = minuteOf(w) + 60;
    const had = purse(w);
    let named = "";
    for (let i = 0; i < 180 * TPM && !named; i++) {
      step(w);
      if (p.career.at?.what === "0:isim") {
        const v = momentView(w)!;
        assert.equal(v.ways.length, 3);
        assert.equal(new Set(v.ways.map((q) => q.label.split(" · ")[0])).size, 3, "three names");
        momentAct(w, "0");
        named = l.kids[0].name;
      }
      if (!p.career.at || p.career.at.what !== "0:isim") free(w);
    }
    assert.ok(named.length > 1, "somebody has a name");
    assert.equal(l.expecting, 0);
    assert.equal(l.kids[0].care, "izin");
    assert.equal(p.career.job!.away - dayOf(l.kids[0].born), sex === "k" ? 57 : 6);
    assert.equal(purse(w) > had, sex === "k", "the state pays a mother for hers");
  }
});

test("a wage given up for a child is taken up again once somebody else can be there by day, and never for one of a few months", () => {
  /** Who is there by day after some months of being asked what comes up between two people, and what was asked about it. */
  const after = (ages: number[], bank: number, answer = "0", days = 260): { care: string[]; asked: number; by: number; was: number } => {
    const w = married(17, { sex: "k" }, bank),
      p = w.player;
    p.service.st = "muaf";
    for (const [i, y] of ages.entries()) withKid(w, y, ["Defne", "Can"][i]).care = "es";
    const was = spouseMonth(structuredClone(w));
    let asked = 0;
    for (let d = 1; d <= days; d++) {
      clock(w, dayOf(minuteOf(w)) * DAY + DAY + hm(20, 30));
      free(w);
      inFlat(w);
      p.love.es!.secret = "";
      p.love.huzur = 74;
      p.fin.bank = bank;
      p.money = 0;
      householdMinute(w, minuteOf(w));
      const at = p.career.at;
      if (!at) continue;
      const mine = at.what === "donus";
      if (mine) {
        asked++;
        assert.doesNotMatch(momentView(w)!.text, /\{n\}/);
      }
      momentAct(w, mine ? answer : quietWay(w));
    }
    return { care: p.love.kids.map((k) => k.care), asked, by: spouseMonth(structuredClone(w)), was };
  };
  for (const bank of [0, -340]) {
    const free = after([2.2], bank);
    assert.ok(free.asked >= 1, "a grandmother charges nothing, even with an empty or overdrawn account");
    assert.deepEqual(free.care, ["nine"]);
  }
  const back = after([2.2], 6000);
  assert.ok(back.asked >= 1, "it comes up");
  assert.notEqual(back.care[0], "es");
  assert.ok(back.by > back.was + 400, `a wage again: ₺${back.was} and then ₺${back.by}`);
  assert.equal(after([0.2], 6000, "0", 200).asked, 0, "not for one who is not a year old");
  const stay = after([2.2], 6000, "2");
  assert.ok(stay.asked >= 1 && stay.asked <= 2, "and not every other week");
  assert.equal(stay.care[0], "es", "whoever says not yet is taken at their word");
  // two of them: nobody is left without somebody, whatever there is in the bank
  for (const bank of [100, 900, 6000]) {
    const two = after([2.2, 7.5], bank);
    assert.ok(two.care.every((c) => c), two.care.join());
    if (two.asked) assert.ok(two.care.every((c) => c !== "es"), two.care.join());
  }
});

test("by day each is where a child of that age is: at school in term, at the swings in fair weather, at home by dark", () => {
  const w = married(12),
    at = (d: number, t: number): number => d * DAY + t;
  const kids = [0.5, 4, 8, 15].map((y, i) => withKid(w, y, ["Ada", "Can", "Nil", "Efe"][i]));
  kids[1].care = "kres";
  w.weather = { ...w.weather, kind: "clear" } as World["weather"];
  // the first Thursday in May 2017: a day of lessons
  let day = dayOf(minuteOf(w)) + 10;
  while (dowOf(at(day, 0)) !== 3 || !term(at(day, hm(12)))) day++;
  assert.deepEqual([0, 1, 2, 3].map((i) => whereIs(w, i, at(day, hm(11)))), ["ev", "okul", "okul", "okul"]);
  assert.deepEqual([0, 1, 2, 3].map((i) => whereIs(w, i, at(day, hm(22)))), ["ev", "ev", "ev", "ev"]);
  assert.equal(whereIs(w, 2, at(day, hm(7, 55))), "disari", "at the corner, for the bus");
  // the middle of July: nobody is at school, but the nursery is open
  const july = day + 70;
  assert.equal(term(at(july, 0)), false);
  assert.deepEqual([1, 2, 3].map((i) => whereIs(w, i, at(july, hm(14)))), ["okul", "ev", "ev"]);
  let out = 0,
    late = 0;
  for (let d = day; d < day + 40; d++) for (const i of [1, 2, 3]) for (let t = 0; t < DAY; t += 10) if (whereIs(w, i, at(d, t)) === "disari") {
    out++;
    if (t < hm(7, 30) || t > hm(20, 30)) late++;
  }
  assert.ok(out > 200 && late === 0, `${out} times out, ${late} of them by night`);
  // in the rain, and ill, they are in
  w.weather = { ...w.weather, kind: "rain", from: at(day, hm(12)), to: at(day, hm(20)) } as World["weather"];
  for (const i of [1, 2, 3]) for (let t = hm(16); t < hm(20); t += 5) assert.notEqual(whereIs(w, i, at(day, t)), "disari");
  assert.deepEqual(present(w, at(day, hm(21))).filter((q) => q.startsWith("cocuk")), ["cocuk0", "cocuk1", "cocuk2", "cocuk3"]);
  assert.equal(classOf(kids[2], at(day, 0)) > 0, true);
  assert.equal(classOf(kids[1], at(day, 0)), 0);
});

test("whoever is stood by grows up otherwise than whoever is not", () => {
  const ends: Record<string, { nese: number; rel: number; okul: number; zihin: number }[]> = { yaninda: [], uzakta: [] };
  for (const seed of [2, 5, 8]) for (const how of ["yaninda", "uzakta"] as const) {
    const w = married(seed, {}, 400000),
      p = w.player,
      k = withKid(w, 5.2);
    k.next = 0;
    p.love.huzur = how === "yaninda" ? 78 : 22;
    let low = 100;
    years(w, 8, (v) => (how === "yaninda" ? quietWay(v) : momentView(v)!.ways.at(-1)!.id), () => {
      p.love.huzur = how === "yaninda" ? 78 : 22;
      low = Math.min(low, k.nese);
      p.fin.bank = 400000;
      if (how === "uzakta") k.f.gun = -99;
      if (k.care !== "anahtar" && how === "uzakta" && !careWhy(w, k, "anahtar")) setCare(w, 0, "anahtar");
    }, how === "yaninda");
    assert.ok(low >= 0 && k.nese <= 100);
    ends[how].push({ nese: k.nese, rel: k.rel, okul: k.okul, zihin: k.attr.zihin / k.gen.zihin });
  }
  const mean = (l: { [q: string]: number }[], q: string): number => l.reduce((s, x) => s + x[q], 0) / l.length;
  assert.ok(mean(ends.yaninda, "nese") > mean(ends.uzakta, "nese") + 25, JSON.stringify(ends));
  assert.ok(mean(ends.yaninda, "rel") > mean(ends.uzakta, "rel") + 30, JSON.stringify(ends));
  assert.ok(mean(ends.yaninda, "okul") > mean(ends.uzakta, "okul") + 10, JSON.stringify(ends));
});

test("a childhood, from the bed to the suitcase: something different every season, and somebody whole at the end of it", () => {
  const w = married(14, {}, 900000),
    p = w.player,
    k = birth(w, minuteOf(w)),
    seen: Record<string, number> = {},
    perYear: number[] = [];
  years(w, 18.4, (v) => {
    const id = v.player.career.at!.what!.split(":")[1],
      y = Math.floor(ageOf(k, minuteOf(v)));
    seen[id] = (seen[id] ?? 0) + 1;
    perYear[y] = (perYear[y] ?? 0) + 1;
    return quietWay(v);
  }, () => {
    p.love.huzur = 74;
    p.fin.bank = 900000;
  }, true);
  for (const id of ["isim", "izin", "okul", "yol"]) assert.equal(seen[id], 1, `${id} is asked once: ${seen[id]}`);
  assert.ok(Object.keys(seen).length >= 45, `${Object.keys(seen).length} different things`);
  for (let y = 0; y < 18; y++) assert.ok(perYear[y] >= 5 && perYear[y] <= 34, `at ${y}: ${perYear[y]}`);
  const most = Object.entries(seen).sort((a, b) => b[1] - a[1])[0];
  assert.ok(most[1] <= 14, `${most[0]} comes up ${most[1]} times`);
  assert.equal(stageOf(ageOf(k, minuteOf(w))), "genc");
  assert.ok(k.f.yol > 0 && !k.care && !k.school);
  for (const a of ATTRIBUTES) assert.ok(k.attr[a] >= k.gen[a] * 0.8 && k.attr[a] <= 10, `${a}: ${k.attr[a]} of ${k.gen[a]}`);
  assert.ok(JSON.stringify(k).length < 3000, `${JSON.stringify(k).length} letters to write down`);
});

test("a month with a child costs what the page says, and what cannot be paid for stops", () => {
  const w = married(21, {}, 9000),
    p = w.player,
    k = withKid(w, 4);
  free(w);
  assert.match(setCare(w, 0, "kres"), /₺780/);
  assert.equal(purse(w), r2(9000 + p.money - 780));
  assert.match(setClub(w, 0, "yuzme"), /Yüzme/);
  const m = (dayOf(minuteOf(w)) + 60) * DAY,
    first = ((): number => {
      let d = dayOf(m);
      while (dateOf(d * DAY).d !== 1) d++;
      return d * DAY + hm(9, 20);
    })(),
    due = bill(k, first).reduce((s, [, v]) => s + v, 0),
    had = purse(w);
  assert.deepEqual(bill(k, first).map(([a]) => a), ["Üst baş, yemek, defter", "Kreş", "Yüzme"]);
  clock(w, first);
  childMinute(w, first);
  assert.equal(r2(had - purse(w)), due, "to the lira");
  // no money: the nursery and the pool stop, the child is looked after by somebody who costs nothing
  p.money = 0;
  p.fin.bank = 100;
  let d = dayOf(first) + 1;
  while (dateOf(d * DAY).d !== 1) d++;
  clock(w, d * DAY + hm(9, 20));
  childMinute(w, minuteOf(w));
  assert.equal(purse(w), 0);
  assert.ok(k.care && CARE[k.care as Care].cost === 0 && k.club === "", `${k.care} ${k.club}`);
  // every choice there is: its price, its ages, and a reason where it cannot be had
  for (const [y, on] of [[1, ["es", "ben", "nine", "bakici"]], [4, ["es", "ben", "nine", "bakici", "kres"]], [10, ["es", "ben", "nine", "etut", "anahtar"]]] as const) {
    const v = married(22);
    withKid(v, y);
    assert.deepEqual((Object.keys(CARE) as Care[]).filter((c) => !careWhy(v, v.player.love.kids[0], c)), on, `at ${y}`);
  }
  assert.ok(upkeep(withKid(married(23), 0.5), minuteOf(w)) > 0 && Object.values(SCHOOLING).every((q) => q.cost > 0) && CLUBS.every((q) => q.cost > 0));
  // a new school costs a friend or two
  const s = married(24),
    q = withKid(s, 9);
  const before = q.yuk[1];
  assert.match(setSchool(s, 0, "ozel"), /kravat/);
  assert.ok(q.yuk[1] > before && q.school === "ozel");
});

test("school and club paid up front on the first are billed again only next month, even across a save", () => {
  const w = married(21, {}, 10000);
  clock(w, gunNo("2017-10-01") * DAY + hm(8));
  const kid = withKid(w, 9);
  assert.match(setSchool(w, 0, "ozel"), /kravat/);
  assert.match(setClub(w, 0, "yuzme"), /Yüzme/);
  const both = SCHOOLING.ozel.cost + CLUBS.find((c) => c.id === "yuzme")!.cost;
  assert.equal(w.player.fin.bank, 10000 - both);
  const v = decodeSave(encodeSave(w));
  assert.ok(v);
  for (const current of [w, v]) {
    for (const [iso, fees] of [["2017-10-01", 0], ["2017-11-01", both]] as const) {
      const m = gunNo(iso) * DAY + hm(9, 20), before = purse(current);
      clock(current, m);
      childMinute(current, m);
      assert.equal(r2(before - purse(current)), upkeep(kid, m) + fees);
    }
  }
});

test("whoever stays at home with a child leaves the wage behind", () => {
  const w = married(17),
    p = w.player,
    e = p.love.es!;
  Object.assign(e, { pay: 2400, joint: true, secret: "" });
  const with_ = spouseMonth(w);
  withKid(w, 1.5);
  assert.equal(homeForKids(w), false);
  setCare(w, 0, "es");
  assert.equal(homeForKids(w), true);
  assert.ok(spouseMonth(w) < with_ - 1000, "a month without it");
  p.love.kids[0].care = "nine";
  assert.equal(spouseMonth(w), with_, "and back to work");
});

test("two houses: a week and a week, or two weekends in a month, as the court has said", () => {
  const w = married(26),
    k = withKid(w, 8);
  // every other week, from a Friday at six
  k.kimde = "sira";
  let here = 0;
  for (let d = 0; d < 28; d++) for (let t = 0; t < DAY; t += 30) {
    const m = (dayOf(minuteOf(w)) + 7 + d) * DAY + t;
    if (withMe(k, m)) here++;
    if (withMe(k, m) !== withMe(k, m - 30)) assert.deepEqual([dowOf(m), todOf(m)], [4, hm(18)], "handed over on a Friday at six");
  }
  assert.equal(here, 14 * 48);
  k.kimde = "onda";
  const days = new Set<number>();
  for (let d = 0; d < 90; d++) for (let t = 0; t < DAY; t += 60) if (withMe(k, (dayOf(minuteOf(w)) + d) * DAY + t)) {
    const m = (dayOf(minuteOf(w)) + d) * DAY + t;
    assert.ok(dowOf(m) >= 5, "only on a weekend");
    days.add(dayOf(m));
  }
  assert.ok(days.size >= 10 && days.size <= 14, `${days.size} days in three months`);
  k.kimde = "";
  // before the judge: it is asked once, and what is decided goes by who has been there
  const decide = (rel: number, want: string, fault = false, sabika = 0): string => {
    const v = married(27),
      q = withKid(v, 8.4);
    q.rel = rel;
    v.player.law.sabika = sabika;
    v.player.love.divorce = { until: minuteOf(v) + 30 * DAY, fault, contested: false };
    clock(v, (dayOf(minuteOf(v)) + 1) * DAY + hm(18));
    free(v);
    childMinute(v, minuteOf(v));
    assert.equal(v.player.career.at?.what, "0:velayet");
    momentAct(v, want);
    childMinute(v, minuteOf(v) + 10);
    assert.equal(v.player.career.at, null, "and not a second time");
    assert.ok(custodyOdds(v, q) >= 0);
    custody(v);
    assert.equal(support(v), q.kimde === "onda" ? 400 : q.kimde === "sira" ? 150 : 0);
    return q.kimde;
  };
  assert.equal(decide(95, "sende"), "sende");
  assert.equal(decide(95, "sira"), "sira");
  assert.equal(decide(95, "onda"), "onda");
  assert.equal(decide(12, "sende"), "onda");
  assert.equal(decide(70, "sende", true, 2), "onda");
  // the end of a marriage says it, and it stands in the agenda
  const v = married(28);
  withKid(v, 6);
  v.player.love.divorce = { until: minuteOf(v), fault: false, contested: false };
  v.player.done.velayet = 2;
  v.player.love.kids[0].rel = 90;
  lifeMinute(v, minuteOf(v));
  assert.equal(v.player.love.stage, 0);
  assert.equal(v.player.love.kids[0].kimde, "sira");
  assert.match(v.toast?.text ?? "", /bir hafta sende/);
  assert.ok(agenda(v).some((q) => /sana geliyor/.test(q.title)) || withMe(v.player.love.kids[0], minuteOf(v)));
});

test("by the hand: a step behind, round the same corners, and nothing goes on in front of them", () => {
  const w = married(33),
    p = w.player;
  const k = withKid(w, 5, "Ege");
  clock(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(10));
  free(w);
  w.weather = { ...w.weather, kind: "clear" } as World["weather"];
  inFlat(w);
  while (dowOf(minuteOf(w)) < 5) clock(w, minuteOf(w) + DAY);
  free(w);
  childMinute(w, minuteOf(w));
  assert.equal(doWhy(w, 0, "el"), "");
  assert.match(doWith(w, 0, "el"), /Ege/);
  assert.equal(withChild(w), k);
  assert.equal(whereIs(w, 0), "elde");
  assert.ok(!present(w).includes("cocuk0"), "not in two places");
  // out of the door and across the park
  Object.assign(p, { x: 60.5, y: 11.5 });
  Object.assign(p.house.yan!, { x: 60.5, y: 11.5 });
  let far = 0;
  for (let i = 0; i < 900; i++) {
    const [tx, ty] = i < 400 ? [71.5, 11.5] : [70.5, 23.5],
      d = Math.hypot(tx - p.x, ty - p.y);
    if (d > 0.1) {
      p.x += ((tx - p.x) / d) * (2.6 / TPM);
      p.y += ((ty - p.y) / d) * (2.6 / TPM);
    }
    kidTick(w);
    far = Math.max(far, Math.hypot(p.house.yan!.x - p.x, p.house.yan!.y - p.y));
    assert.ok(Number.isFinite(p.house.yan!.x));
  }
  assert.ok(far > 0.5 && far < 3.4, `never more than ${far.toFixed(1)} steps behind`);
  assert.match(serviceAct(w, "suc", "yankesici", 0), /görmeyecek/);
  p.cars.push({ id: 99, k: "scooter", x: p.x, y: p.y, how: "own", cond: 90, fuel: 1 } as unknown as World["player"]["cars"][number]);
  assert.match(mount(w, 99), /eve bırak/);
  assert.equal(p.on, null);
  // at the swings
  Object.assign(p, { x: SWINGS.x, y: SWINGS.y });
  Object.assign(p.house.yan!, { x: SWINGS.x + 0.6, y: SWINGS.y, path: [], pi: 0 });
  assert.equal(findTarget(w)?.id, "cocuk:0");
  assert.ok(serviceView(w, "cocuk:0").groups[0].actions.some((q) => q.id === "salincak" && !q.off));
  // A passer-by crossing the swings must not take the button over, even on the very same pixel.
  const crowd = structuredClone(w), passer = crowd.npcs.find((n) => !n.hidden && n.id !== crowd.player.love.who)!;
  Object.assign(passer, { x: p.x, y: p.y });
  assert.equal(findTarget(crowd)?.label, "Salıncak · Ege");
  assert.ok(serviceAct(crowd, "cocuk:0", "salincak", 0).length > 10);
  free(crowd);
  assert.equal(findTarget(crowd)?.id, passer.id, "the conversation is available once the ride is over");
  const glad = k.nese;
  assert.ok(serviceAct(w, "cocuk:0", "salincak", 0).length > 10);
  assert.equal(p.held, "cocuk");
  assert.ok(k.nese > glad);
  free(w);
  assert.match(serviceAct(w, "cocuk:0", "salincak", 0), /Bugünlük/);
  // home again: the hand is let go by itself
  childMinute(w, minuteOf(w) + 1);
  inFlat(w);
  Object.assign(p.house.yan!, { x: p.x, y: p.y });
  childMinute(w, minuteOf(w) + 2);
  assert.equal(withChild(w), null);
  assert.ok(present(w).includes("cocuk0"));
  // a fight finds nobody small
  doWith(w, 0, "el");
  Object.assign(p, { x: 60.5, y: 11.5 });
  w.fight = { foe: "x" } as unknown as World["fight"];
  childMinute(w, minuteOf(w) + 3);
  assert.equal(withChild(w), null);
  assert.equal(letGo(w), "");
});

test("a child cannot be found by anything that hurts, robs or courts", () => {
  const w = married(35),
    p = w.player;
  for (const y of [0.4, 5, 12, 17, 20]) withKid(w, y, `Ad${y}`);
  assert.ok(w.npcs.every((n) => !/^cocuk/.test(n.id)) && p.love.kids.every((k) => !w.npcs.some((n) => n.title === k.name)));
  assert.ok(p.love.kids.every((_, i) => soulOf(w, `cocuk${i}`)));
  assert.equal(soulOf(w, "cocuk9"), null);
  assert.equal(nameOfKid({ name: "" } as Kid), "Bebek");
  // nothing on the sheet but what a parent does
  for (let i = 0; i < 5; i++) for (const g of serviceView(w, `cocuk:${i}`).groups) for (const a of g.actions) assert.ok(["konus", "oyna", "oku", "ders", "dertles", "harclik", "el", "salincak"].includes(a.id), a.id);
});

test("an afternoon at a child's sheet is an afternoon: the same press thirty times gives what one gives", () => {
  for (const y of [2, 7, 11, 16]) {
    const base = married(37),
      k0 = withKid(base, y);
    while (dowOf(minuteOf(base)) !== 5) clock(base, minuteOf(base) + DAY);
    clock(base, dayOf(minuteOf(base)) * DAY + hm(16));
    free(base);
    inFlat(base);
    base.player.house.sokak = [];
    base.weather = { ...base.weather, kind: "rain", from: minuteOf(base) - 60, to: minuteOf(base) + 900 } as World["weather"];
    const all = serviceView(base, "cocuk:0").groups.flatMap((g) => g.actions).filter((q) => !q.off);
    assert.ok(all.length >= 2, `at ${y}: ${all.map((q) => q.id)}`);
    for (const a of all) {
      const w = structuredClone(base),
        k = w.player.love.kids[0];
      for (let i = 0; i < 30; i++) {
        serviceAct(w, "cocuk:0", a.id, 0);
        w.player.held = null;
        w.player.sleepUntil = 0;
      }
      assert.ok(k.nese - k0.nese <= 5 && k.rel - k0.rel <= 5 && k.okul - k0.okul <= 5, `${a.id} at ${y}: ${k.nese - k0.nese} ${k.rel - k0.rel} ${k.okul - k0.okul}`);
      for (const q of ATTRIBUTES) assert.ok(k.attr[q] - k0.attr[q] < 0.2, `${a.id}: ${q}`);
      assert.ok(w.player.stats.moral - base.player.stats.moral <= 8, `${a.id}: spirits +${w.player.stats.moral - base.player.stats.moral}`);
      assert.ok(purse(w) <= purse(base), `${a.id} makes no money`);
      assert.ok(w.player.rpg.xp - base.player.rpg.xp < 40, `${a.id}: ${w.player.rpg.xp - base.player.rpg.xp} of experience`);
    }
  }
});

test("whoever lives by their routine sleeps beside a cot, and sits with whoever is small of an evening", () => {
  for (const [seed, age] of [[3, 0.3], [6, 7]] as const) {
    const w = married(seed),
      p = w.player,
      k = withKid(w, age);
    p.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile"];
    handOver(w, true);
    let nights = 0;
    while (minuteOf(w) < 12 * DAY) {
      step(w);
      if (w.tick % TPM) continue;
      if (!p.routine.on && !p.held && !w.convo && !w.fight) handOver(w, true);
      if (w.fight) w.fight = null;
      if (p.career.at) momentAct(w, quietWay(w));
      if (todOf(minuteOf(w)) === hm(3) && p.sleepUntil && !p.held) nights++;
      for (const q of [...(p.house.folk ?? []), ...(p.house.sokak ?? [])]) assert.ok(isGround(Math.floor(q.x), Math.floor(q.y)), `${q.id} at ${q.x},${q.y}`);
    }
    assert.ok(nights >= 10, `seed ${seed}: ${nights} nights of 11 in bed`);
    assert.ok((p.done.cocukla ?? 0) >= 4, `seed ${seed}: ${p.done.cocukla} evenings together`);
    assert.ok(k.nese > 50 && k.rel > 55, `${k.nese} ${k.rel}`);
    assert.ok(isOpen(Math.floor(p.x), Math.floor(p.y)) || p.sleepUntil || p.seat);
  }
});

test("the same life with a child in it is lived twice alike", () => {
  const live = (): string => {
    const w = married(41);
    withKid(w, 6.4).next = 0;
    withKid(w, 1.1, "Can").next = 0;
    const p = w.player;
    p.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile"];
    handOver(w, true);
    while (minuteOf(w) < 9 * DAY) {
      step(w);
      if (w.tick % TPM) continue;
      if (!p.routine.on && !p.held && !w.convo && !w.fight) handOver(w, true);
      if (w.fight) w.fight = null;
      if (p.career.at) momentAct(w, quietWay(w));
    }
    return encodeSave(w);
  };
  assert.equal(live(), live());
});
