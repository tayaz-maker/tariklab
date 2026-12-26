// "Seneye geç": a month lived and eleven told. That a told year comes out like a lived one, that nothing with a date of its own is lost in it
// (a birth, a wage, an examination, a rent), that only a handful of things is asked, that the street wakes up as it was, and that it can be
// done for a lifetime.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM, dateOf, dateOfDay, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { beginPass, endPass, passMinute, passTo, passed, resumePass, yearWhy, type Pass, type Stop } from "../sim/time/pass.ts";
import { ageOf, hire, momentAct, momentView, quietWay } from "../sim/work/career.ts";
import { netWorth } from "../sim/money/finance.ts";
import { newSpouse } from "../sim/family/household.ts";
import { ageOf as kidAge, makeKid } from "../sim/family/child.ts";
import { enrol } from "../sim/work/school.ts";
import { tell } from "../sim/time/diary.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { TOLD } from "../sim/time/years.ts";
import { passPage, runPress, type Run } from "../ui/time/time.ts";
import { POSTS } from "../world/work/jobs.ts";

const CALM = ["selam", "mesaj", "para", "saglik", "is", "aile", "takvim"];
function life(seed = 3, bank = 6000, age = 26, sex: "e" | "k" = "k"): World {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex, age, ev: "isci", town: "van" });
  w.player.fin.bank = bank;
  w.player.routine.quiet = [...CALM];
  w.player.routine.invite = "git";
  return w;
}
function marry(w: World, who = "tolga"): void {
  Object.assign(w.player.love, { who, stage: 4, since: minuteOf(w), huzur: 74 });
  w.player.love.es = newSpouse(w, w.npcs.find((n) => n.id === who)!, minuteOf(w));
}
type Seen = { pass: Pass; stops: Stop[]; asked: string[]; told: number };
/** A year, with whatever is asked answered the calm way. */
function year(w: World, by = quietWay): Seen {
  const to = passTo(w, "yil"),
    pass = beginPass(w, to, true),
    out: Seen = { pass, stops: [], asked: [], told: 0 };
  while (minuteOf(w) < to && !w.over) {
    const s = passMinute(w, pass);
    if (w.paper) out.told++;
    if (!s.length) continue;
    if (w.paper) out.stops.push(...s);
    const at = w.player.career.at;
    if (at) {
      if (w.paper) out.asked.push(`${at.k}:${at.id}:${at.what ?? ""}`);
      assert.ok(momentView(w), `${at.k} ${at.id} ${at.what}`);
      momentAct(w, by(w));
    }
    w.fight = null;
    resumePass(w, pass);
  }
  endPass(w);
  return out;
}

test("the calendar goes on for a hundred and fifty years, and back to anybody's birth", () => {
  let d = dateOfDay(-36525);
  assert.deepEqual(dateOfDay(0), { y: 2017, mo: 4, d: 18 });
  for (let k = -36524; k < 55000; k++) {
    const q = dateOfDay(k),
      next = q.d === d.d + 1 && q.mo === d.mo && q.y === d.y,
      month = q.d === 1 && ((q.mo === d.mo + 1 && q.y === d.y) || (q.mo === 1 && d.mo === 12 && q.y === d.y + 1));
    assert.ok(next || month, `${k}: ${JSON.stringify(d)} then ${JSON.stringify(q)}`);
    if (q.mo === 3 && q.d === 1) assert.equal(d.d, (q.y % 4 === 0 && q.y % 100 !== 0) || q.y % 400 === 0 ? 29 : 28);
    d = q;
  }
});

test("a year that is told comes out like the same year lived", () => {
  const got: number[][] = [];
  for (const seed of [3, 8]) {
    const [a, b] = [life(seed), life(seed)],
      end = passTo(a, "yil"),
      had = netWorth(a),
      sum = (p: Pass, sign: number): number => Object.entries(p.purse).reduce((s, [k, v]) => s + (k !== "gelen" && v * sign > 0 ? v : 0), 0);
    let made = 0,
      spent = 0;
    while (minuteOf(a) < end) {
      const pass = beginPass(a, Math.min(end, passTo(a, "ay")));
      while (minuteOf(a) < pass.to) if (passMinute(a, pass).length) {
        if (a.player.career.at) momentAct(a, quietWay(a));
        a.fight = null;
        resumePass(a, pass);
      }
      made += sum(pass, 1);
      spent += sum(pass, -1);
      endPass(a);
    }
    const y = year(b);
    assert.equal(minuteOf(b), minuteOf(a));
    assert.ok(Math.abs(sum(y.pass, 1) / made - 1) < 0.2, `seed ${seed}: earned ${sum(y.pass, 1).toFixed(0)} against ${made.toFixed(0)}`);
    assert.ok(Math.abs(sum(y.pass, -1) / spent - 1) < 0.2, `seed ${seed}: spent ${sum(y.pass, -1).toFixed(0)} against ${spent.toFixed(0)}`);
    assert.ok(Math.abs(b.player.rpg.level - a.player.rpg.level) <= 6, `level ${b.player.rpg.level} against ${a.player.rpg.level}`);
    const friends = (w: World): number => w.npcs.filter((n) => (n.rel.player ?? 0) >= 45).length;
    assert.ok(Math.abs(friends(a) - friends(b)) <= 12, `${friends(b)} friends against ${friends(a)}`);
    got.push([had, netWorth(a), netWorth(b)]);
  }
  assert.ok(got.every(([had, a, b]) => a > had && b > had), JSON.stringify(got));
});

test("nothing with a date of its own is lost: twelve rents, twelve wages, a birth, an examination that is asked about", () => {
  const w = life(7, 30000),
    p = w.player;
  marry(w);
  hire(w, POSTS[1], 0, false);
  p.routine.work.k = "isim";
  p.love.expecting = minuteOf(w) + 200 * DAY;
  const k = makeKid(w, minuteOf(w) - Math.round(5.6 * 365 * DAY), "tolga", "Ege");
  Object.assign(k, { care: "nine", next: minuteOf(w) + DAY });
  p.love.kids.push(k);
  const paid = p.done.rent ?? 0,
    wages = p.done.maas ?? 0;
  assert.equal(yearWhy(w), "");
  const y = year(w);
  assert.ok((p.done.rent ?? 0) - paid >= 11 && p.rent.owed === 0, `${(p.done.rent ?? 0) - paid} rents`);
  assert.ok((p.done.maas ?? 0) - wages >= 11, `${(p.done.maas ?? 0) - wages} wages`);
  assert.ok(p.career.job && p.career.job.miss === 0, "nobody missed a day");
  assert.equal(p.love.kids.length, 2);
  assert.ok(p.love.kids[1].name.length > 1 && p.love.expecting === 0);
  assert.ok(y.asked.some((q) => q.endsWith(":isim")) && y.asked.some((q) => q.endsWith(":okul")), y.asked.join(" "));
  assert.equal(k.school !== "", true);
  assert.ok(kidAge(k, minuteOf(w)) > 6.5 && k.attr.zihin > 0);
  // the seasons were lived through: coal was bought, or the gas paid
  assert.ok((y.pass.purse["kömür"] ?? 0) + (y.pass.purse.gaz ?? 0) + (y.pass.purse.giden ?? 0) < 0);
  const said = tell(w, y.pass);
  assert.match(said[0], /Bir yıl geçti/);
  assert.ok(said.length <= 11 && said.every((s) => !/undefined|NaN|[{}]/.test(s)), said.join(" | "));

  const s = life(9, 9000);
  assert.match(enrol(s, "muhasebe"), /kaydın yapıldı/);
  const sy = year(s);
  assert.ok(sy.asked.some((q) => q.startsWith("sinav")), sy.asked.join(" "));
  assert.ok(s.player.school.docs.includes("ticaret") || s.player.school.at);
});

test("a handful of questions, never the small ones twice over, and none at all of what one has asked not to hear", () => {
  for (const [seed, quiet] of [[4, false], [5, false], [6, true]] as const) {
    const w = life(seed, 20000);
    marry(w);
    w.player.routine.quiet = quiet ? [...CALM] : [];
    // a word about one's own life is not a small one, and cannot be told to keep quiet (fate.test.ts)
    const small = year(w).asked.filter((q) => !/^can:|isim|izin|okul|yol|velayet|cubuk|vasiyet|dustu|terfi|zam|:sir:|:is:|takvim:(hedef|oruc|muharrem):/.test(q));
    assert.ok(quiet ? small.length === 0 : small.length >= 2 && small.length <= 5, `seed ${seed}: ${small.join(" ")}`);
  }
});

test("why not: a file, a gang, a letter from the barracks, a wedding book, an empty purse", () => {
  const no = (f: (w: World) => void): string => {
    const w = life(3, 9000, 26, "e");
    Object.assign(w.player.service, { st: "yapti", due: 0 });
    assert.equal(yearWhy(w), "");
    f(w);
    return yearWhy(w);
  };
  assert.match(no((w) => (w.player.law.heat = 40)), /dosyalar/);
  assert.match(no((w) => w.player.crew.hands.push({ id: "baris" } as World["player"]["crew"]["hands"][number])), /Adamların/);
  assert.match(no((w) => Object.assign(w.player.service, { st: "cagri", due: minuteOf(w) + 20 * DAY })), /askerlik/);
  assert.match(no((w) => (w.player.love.plan = {} as World["player"]["love"]["plan"])), /Düğün/);
  assert.match(no((w) => Object.assign(w.player, { money: 5 }) && (w.player.fin.bank = 100)), /bir aylık/);
  // whoever has a wage that covers the roof needs a week in hand, not a month
  const waged = (pay: number, bank: number) => (w: World): void => {
    w.player.career.job = { post: "firin", rung: 0, m: 0, up: 0, trial: 0, note: 60, off: false, pay, day: dayOf(minuteOf(w)), in: 0, miss: 0, worked: 0, since: dayOf(minuteOf(w)), leave: 5, away: 0, mate: 0 } as World["player"]["career"]["job"];
    Object.assign(w.player, { money: 20 }).fin.bank = bank;
  };
  assert.equal(no(waged(1500, 300)), "");
  assert.match(no(waged(1500, 100)), /haftayı çıkaracak/);
  assert.match(no(waged(600, 300)), /bir aylık/, "a wage the rent swallows is not one to live a year on");
  assert.equal(no((w) => Object.assign(w.player.career, { pension: 1400 }) && Object.assign(w.player, { money: 20 }) && (w.player.fin.bank = 300)), "");
  assert.match(no((w) => (w.player.held = "asker")), /sahibi değilsin/);
  assert.match(no((w) => (w.player.rent.owed = 1100)), /Kira/);
});

test("somebody whose money runs out in the middle of it is told so, and lives the days again", () => {
  const w = life(12, 1600);
  // out of work, and nothing but going out
  Object.assign(w.player.routine, { work: { k: "yok", from: hm(9), to: hm(17), days: 0 }, food: "disari", free: "kahve" });
  const y = year(w);
  assert.ok(y.stops.some((s) => s.k === "hal" && /Paran bitti/.test(s.text)) || w.player.rent.owed > 0 || w.player.money + w.player.fin.bank < 1600);
  assert.ok(w.player.money >= 0 && w.player.fin.bank >= 0);
});

test("the street wakes as it was: everybody somewhere they belong, meals eaten, and the day goes on", () => {
  const w = life(15, 9000);
  year(w);
  assert.equal(todOf(minuteOf(w)), w.player.routine.wake);
  const text = encodeSave(w),
    v = decodeSave(text)!;
  assert.ok(v, "it can be put away in the middle of the night before anybody has woken");
  for (const x of [w, v]) {
    for (let i = 0; i < 5 * 60 * TPM; i++) step(x);
    assert.equal(x.paper, undefined);
    const out = x.npcs.filter((n) => !n.hidden).length;
    assert.ok(out > 6, `${out} people about at noon`);
    assert.ok(x.npcs.every((n) => Number.isFinite(n.x) && Number.isFinite(n.hunger) && n.hunger < 99));
    assert.ok(x.npcs.some((n) => n.act.type === "work"), "somebody stands behind a counter");
  }
  assert.ok(text.length < 400000, `${text.length} letters`);
});

test("the same year is told twice alike, and the bar never goes back", () => {
  const live = (): [string, number[]] => {
    const w = life(17, 9000);
    marry(w);
    const pass = beginPass(w, passTo(w, "yil"), true),
      bar: number[] = [];
    while (minuteOf(w) < pass.to) {
      const s = passMinute(w, pass);
      if (minuteOf(w) % 720 === 0) bar.push(passed(w, pass));
      if (!s.length) continue;
      if (w.player.career.at) momentAct(w, quietWay(w));
      w.fight = null;
      resumePass(w, pass);
    }
    endPass(w);
    return [encodeSave(w), bar];
  };
  const [a, bar] = live(),
    [b] = live();
  assert.equal(a, b);
  assert.ok(bar.every((v, i) => !i || v >= bar[i - 1]) && bar.at(-1)! > 0.99);
});

test("forty years of it: a family grows up, a body grows old, nothing breaks and nothing swells", () => {
  const w = life(21, 40000, 30),
    p = w.player;
  marry(w);
  const k = makeKid(w, minuteOf(w) - 90 * DAY, "tolga", "Nehir");
  Object.assign(k, { care: "nine", next: minuteOf(w) + DAY });
  p.love.kids.push(k);
  // only the telling, so that the test is over before the tea is cold: the month is lived once in ten years
  let lived = 0;
  for (let y = 0; y < 40; y++) {
    const why = yearWhy(w);
    assert.equal(why, "", `year ${y}`);
    const to = passTo(w, "yil"),
      pass = beginPass(w, to, true);
    if (y % 10) {
      pass.paper!.from = minuteOf(w);
      pass.purse = { emanet: 1900, paket: 700, yemek: -170, kahve: -160, ikram: -80 };
      pass.from = minuteOf(w) - 30 * DAY;
    } else lived++;
    while (minuteOf(w) < to && !w.over) if (passMinute(w, pass).length) {
      if (p.career.at) momentAct(w, quietWay(w));
      w.fight = null;
      resumePass(w, pass);
    }
    endPass(w);
    p.fin.bank = Math.max(p.fin.bank, 20000);
  }
  assert.equal(lived, 4);
  assert.equal(w.over, null);
  assert.equal(ageOf(w), 70);
  assert.ok((p.closet.gri ?? 0) >= 2 && p.care!.ills.length >= 1);
  assert.ok(kidAge(k, minuteOf(w)) > 40 && k.f.yol > 0);
  assert.equal(dateOf(minuteOf(w)).y, 2057);
  assert.ok(dowOf(minuteOf(w)) >= 0 && dayOf(minuteOf(w)) > 39 * (30 + TOLD));
  const size = encodeSave(w).length;
  assert.ok(size < 420000, `${size} letters to write down`);
});

/** Catch the five-minute step when a narrated day pays its bills. */
function evening(money: number, bank: number) {
  const w = life(3, bank),
    p = w.player;
  w.tick = (40 * DAY + hm(20, 55) - START_MIN) * TPM;
  p.rent.due = minuteOf(w) + DAY;
  p.money = money;
  const pass = beginPass(w, passTo(w, "yil"), true);
  w.paper = minuteOf(w) - 10 * DAY;
  Object.assign(pass.paper!, { on: true, from: w.paper, day: [["yemek", -42]] });
  passMinute(w, pass);
  endPass(w);
  assert.equal(todOf(minuteOf(w)), hm(21));
  return { money: p.money, bank: p.fin.bank, purse: pass.purse };
}

test("a meal in a narrated year cannot turn an overdraft into money in the pocket", () => {
  for (const cash of [0, 30]) assert.deepEqual(evening(cash, -400), { money: cash, bank: -400, purse: {} });
});

test("an old debt in the pocket is not paid out of the account on top of the meal", () => {
  assert.deepEqual(evening(-100, 200), { money: -100, bank: 156.7, purse: { yemek: -43.3 } });
});

test("a narrated day records only the amount actually paid and never invents matching income", () => {
  assert.deepEqual(evening(2, 3), { money: 0, bank: 0, purse: { yemek: -5 } });
  assert.deepEqual(evening(7, 300), { money: 0, bank: 263.7, purse: { yemek: -43.3 } });
});

test("another year on the last card takes a year and obeys the same restrictions as the clock", () => {
  const w = life(3);
  w.tick = (365 * DAY + w.player.routine.wake - START_MIN) * TPM;
  const m = minuteOf(w),
    run: Run = { pass: beginPass(w, m, true), how: "yil", end: "bitti", stops: null, said: "", since: 0 };
  endPass(w);
  assert.match(passPage(w, run), /Bir yıl daha/);
  assert.deepEqual(runPress(w, run, "tekrar"), { to: m + 365 * DAY });
  w.tick += 143 * TPM;
  for (const [how, days] of [["yarin", 1], ["hafta", 7], ["ay", 30], ["yil", 365]] as const) {
    assert.deepEqual(runPress(w, { ...run, how }, "tekrar"), { to: minuteOf(w) + days * DAY });
  }
  w.player.law.heat = 60;
  assert.match(passPage(w, run), /dosyalar/);
  assert.equal(runPress(w, run, "tekrar"), null);
});
