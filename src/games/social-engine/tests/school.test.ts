import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { World } from "../core/types.ts";
import { DAY, dateOf, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { levelIn, monthNo, unit } from "../core/prices.ts";
import { typed } from "../core/money.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { beginPass, endPass, passMinute, resumePass } from "../sim/time/pass.ts";
import { DOCS, SCHOOLS, schoolOf } from "../world/work/schools.ts";
import { BARRACKS, PAID, PRICE } from "../world/work/barracks.ts";
import { POSTS, postOf } from "../world/work/jobs.ts";
import { isOpen } from "../world/map.ts";
import { findPath } from "../sim/path.ts";
import { entryRung, hire, lacks, momentAct, momentView, nextCall, quietWay, workDo, workStop } from "../sim/work/career.ts";
import { cannot, enrol, holds, how, leaveSchool, nextClass, readAtHome, ready, schoolAt } from "../sim/work/school.ts";
import { EXCUSE, FINE, choices, office, price, serviceWord, term } from "../sim/work/service.ts";
import { agenda, clash } from "../sim/time/agenda.ts";
import { decodeSave } from "../sim/save.ts";

const minutes = (w: World, n: number): void => stepMany(w, n * 20);
const to = (w: World, at: number): void => {
  while (minuteOf(w) < at) step(w);
  while (w.tick % 20) step(w);
};
/** Days lived by the routine, everything answered the quiet way. */
function live(w: World, days: number, each?: () => void): void {
  const g = beginPass(w, minuteOf(w) + days * DAY);
  w.player.routine.quiet = ["selam", "mesaj", "para", "saglik", "is"];
  while (minuteOf(w) < g.to && !w.over) {
    const got = passMinute(w, g);
    each?.();
    if (!got.length) continue;
    w.fight = null;
    if (w.player.career.at) momentAct(w, quietWay(w));
    resumePass(w, g);
  }
  endPass(w);
}
const life = (seed: number, start: Parameters<typeof createWorld>[4] = {}): World => {
  const w = createWorld(seed, "Ada", undefined, undefined, { sex: "k", age: 24, origin: "asker", ...start });
  w.player.routine.invite = "git";
  minutes(w, 120);
  return w;
};

test("every school is sound: a door one can walk to, a fee, terms that can be done, a paper that is asked for somewhere or leads on", () => {
  for (const s of SCHOOLS) {
    assert.ok(isOpen(Math.floor(s.x), Math.floor(s.y)) && findPath(11.5, 9.5, s.x, s.y).length > 0, `${s.id} can be walked to`);
    assert.ok(s.fee > 0 && s.month >= 0 && s.terms >= 1);
    if (s.days) {
      const week = [0, 1, 2, 3, 4, 5, 6].filter((i) => s.days & (1 << i)).length;
      assert.ok(s.per <= (s.span / 7) * week * 0.98, `${s.id}: whoever comes to every lesson has done enough`);
    } else if (!s.trade) assert.ok(s.per <= s.span * 0.5, `${s.id}: an evening in two is enough`);
    assert.ok(s.level || POSTS.some((q) => q.rungs.some((r) => r.school === s.doc)) || ["teknik", "usta"].includes(s.doc!), `${s.id} is worth something`);
    assert.ok(s.doc! in DOCS);
  }
  for (const q of POSTS) for (const r of q.rungs) if (r.school) assert.ok(SCHOOLS.some((s) => (r.school === "lisans" ? s.level === 3 : s.doc === r.school)), `${q.id}: ${r.title} can be learnt`);
});
test("a course from the desk to the wall: enrolled, attended by the routine, passed, and a door opens", () => {
  let passed = 0,
    asked = 0;
  const went: number[] = [];
  for (let seed = 1; seed <= 8; seed++) {
    const w = life(seed, { spend: { zihin: 1 } }),
      p = w.player;
    p.money = 4000;
    assert.match(enrol(w, "saglik"), /kaydın yapıldı/);
    assert.ok(lacks(w, postOf("eczane")), "not yet");
    assert.ok(agenda(w, 200).some((e) => e.id === "sinav") && agenda(w, 200).some((e) => e.id === "ders"), "it stands in the agenda");
    live(w, 150, () => {
      if (p.phone.msgs.some((q) => q.kind === "isteklif" && q.ref === "eczane")) asked = seed;
    });
    if (holds(w, "saglik")) {
      passed++;
      p.rpg.attr.zihin = Math.max(p.rpg.attr.zihin, 4);
      assert.equal(lacks(w, postOf("eczane")), null, "the chemist asks nothing more");
    }
    went.push(p.done.ders ?? 0);
  }
  // a fever, a night in hospital or a promise given earlier costs a lesson here and there, never the course
  assert.ok(Math.min(...went) >= 24 && went.reduce((a, b) => a + b, 0) / went.length >= 34, `lessons gone to, out of fifty: ${went}`);
  assert.ok(passed >= 7, `${passed} of 8 who went to every lesson passed`);
  assert.ok(asked, "somebody has heard of the paper");
});
test("nobody passes on a clean conscience alone: what was not learnt is not known, a copied answer can be caught", () => {
  const w = life(3),
    p = w.player;
  p.money = 4000;
  enrol(w, "muhasebe");
  p.rpg.attr.zihin = 3;
  const empty = ready(w);
  p.school.at!.steps = schoolOf("muhasebe").per;
  assert.ok(empty < 45 && ready(w) > 66, `${empty} without a lesson, ${ready(w)} with all of them`);
  // caught: the term is gone
  let caught = false;
  for (let seed = 1; seed < 30 && !caught; seed++) {
    const v = life(seed);
    v.player.money = 4000;
    enrol(v, "muhasebe");
    v.player.rpg.attr.maske = 1;
    v.player.career.at = { k: "sinav", id: "muhasebe", m: minuteOf(v) };
    const said = momentAct(v, "kopya");
    if (/tutanağa/.test(said)) {
      caught = true;
      assert.equal(v.player.school.at!.steps, 0);
      assert.ok(v.player.school.at!.exam > minuteOf(v) + 40 * DAY, "and the next go is a term away");
    }
  }
  assert.ok(caught);
  // not there on the day: a second go, then the term again
  const late = life(5);
  late.player.money = 4000;
  enrol(late, "muhasebe");
  late.player.held = "hastane";
  late.player.sleepUntil = 1e9;
  const first = late.player.school.at!.exam;
  to(late, first + 40);
  assert.equal(late.player.school.at!.again, 1);
  assert.equal(dayOf(late.player.school.at!.exam) - dayOf(first), 14);
});
test("fees: paid on the tenth, frozen without them, opened again, struck off after three months; what was finished is kept", () => {
  const w = life(7, { origin: "ogrenci" }),
    p = w.player;
  p.money = 5000;
  assert.match(enrol(w, "uni"), /Kaldığın yerden, 7\. dönemden/, "whoever left in the fourth year does not begin again");
  p.routine.work.k = "yok";
  p.money = p.fin.bank = 0;
  p.held = "hastane";
  p.sleepUntil = 1e9;
  to(w, 24 * DAY + hm(10));
  assert.ok(p.school.at!.frozen, "no fee, no lessons");
  assert.equal(nextClass(w), 0);
  p.fin.bank = 1000;
  to(w, 26 * DAY);
  assert.equal(p.school.at!.frozen, 0);
  assert.equal(p.fin.bank, 1000 - 234);
  p.fin.bank = 0;
  to(w, 160 * DAY);
  assert.equal(p.school.at, null, "three months without a fee");
  assert.equal(p.school.left.uni, 6);
  assert.match(leaveSchool(w), /kayıtlı değilsin/);
});
test("a lesson is an hour that is taken: nobody promises to be elsewhere, and one thing after another is called by the clock", () => {
  const w = life(11),
    p = w.player;
  p.money = 4000;
  enrol(w, "muhasebe");
  const next = nextClass(w);
  assert.equal(todOf(next), hm(19));
  assert.match(clash(w, next + 30), /derstesin/);
  assert.match(schoolAt(w, p.school.at!.exam), /sınavın var/);
  assert.equal(nextCall(w)!.m, next);
  Object.assign(p, { x: 16.5, y: 9.6 });
  to(w, next - 10);
  Object.assign(p, { x: 16.5, y: 9.6, sleepUntil: 0, held: null, energy: 90, hunger: 10 });
  w.convo = null;
  assert.match(workStop(w)!.label, /Derse gir/);
  assert.match(workDo(w), /Muhasebe Programı/);
  assert.equal(p.held, "ders");
  minutes(w, 140);
  assert.equal(p.held, null);
  assert.ok(p.school.at!.steps > 0.9 && how(w).length > 10);
  assert.match(readAtHome(w), /evde/, "the books are at home");
  assert.match(cannot(w, schoolOf("uni")), /önce kaydını sil/);
});
test("a trade is learnt at the bench, and its paper stands for part of the years", () => {
  const w = life(13),
    p = w.player;
  p.money = 4000;
  assert.match(cannot(w, schoolOf("usta")), /fırında/);
  hire(w, postOf("firin"), 0, false);
  enrol(w, "usta");
  live(w, 40);
  assert.ok(p.school.at!.steps >= 25, `${p.school.at!.steps} days at the bench`);
  p.rpg.attr.irade = 6;
  p.career.exp.zanaat = 50;
  assert.ok(lacks(w, postOf("firin"), 2));
  p.school.docs.push("usta");
  assert.equal(lacks(w, postOf("firin"), 2), null);
  // and a degree lets one begin higher up
  p.school.docs.push("ticaret");
  p.school.level = 3;
  p.rpg.attr.zihin = 7;
  assert.equal(entryRung(w, postOf("buro")), 1, "the first day at an office is not spent at the copying machine");
  p.career.exp.buro = 16;
  assert.equal(entryRung(w, postOf("buro")), 2);
  p.school.docs.push("kamu");
  p.rpg.attr.zihin = 5;
  assert.equal(entryRung(w, postOf("kamu")), 2, "and whoever has passed for it sits down at the desk");
});

// ---- military service --------------------------------------------------------------------------------------------------------------------
const man = (seed: number, start = {}): World => life(seed, { sex: "e", age: 22, origin: "tasra", ...start });
test("the letter comes to whom it should: young men who have not been, and nobody else", () => {
  for (const [start, st] of [[{ sex: "k", origin: "tasra", age: 22 }, "muaf"], [{ sex: "e", origin: "asker", age: 22 }, "yapti"], [{ sex: "e", origin: "tasra", age: 34 }, "yapti"], [{ sex: "e", origin: "memur", age: 25 }, "yapti"], [{ sex: "e", origin: "tasra", age: 22 }, ""]] as const) assert.equal(life(2, start as Parameters<typeof life>[1]).player.service.st, st, JSON.stringify(start));
  const w = man(2),
    p = w.player;
  p.held = "hastane";
  p.sleepUntil = 1e9;
  assert.equal(serviceWord(w), "daha çağrılmadın");
  to(w, p.service.due + DAY);
  assert.equal(p.service.st, ""); // nobody is asked in a sick bed
  p.held = null;
  p.sleepUntil = 0;
  to(w, minuteOf(w) + DAY);
  assert.equal(p.service.st, "cagri");
  assert.ok(p.phone.msgs.some((q) => q.kind === "celp" && q.opts?.some((o) => o.id === "sevk")));
  assert.equal(choices(w).find((q) => q[0] === "okul")![2], "öğrenci değilsin");
  p.money = 1000;
  assert.match(office(w, "mazeret"), /Seneye/);
  assert.equal(p.money, 1000 - EXCUSE);
  assert.equal(p.service.st, "tecil");
  // a school puts it off for as long as it lasts
  const s = man(4);
  s.player.money = 5000;
  s.player.school.level = 1;
  enrol(s, "onlisans");
  s.player.service.st = "cagri";
  s.player.service.due = minuteOf(s) + 40 * DAY;
  assert.match(office(s, "okul"), /Okuduğun sürece/);
  leaveSchool(s);
  to(s, minuteOf(s) + DAY + 60);
  assert.equal(s.player.service.st, "cagri", "and no longer");
});
test("no answer makes a runaway, whom posts turn away and a policeman finds; giving oneself up costs a fine", () => {
  const w = man(6),
    p = w.player;
  p.service.st = "cagri";
  p.service.due = minuteOf(w) + DAY;
  p.held = "hastane";
  p.sleepUntil = 1e9;
  to(w, minuteOf(w) + 2 * DAY);
  assert.equal(p.service.st, "kacak");
  p.rpg.attr.karizma = 5;
  assert.match(lacks(w, postOf("cagri"))!, /askerlik belgesi/);
  assert.equal(lacks(w, postOf("lokanta")), null, "a small place does not ask");
  p.money = 1000;
  assert.match(office(w, "sevk"), /Sevk günün/);
  assert.equal(p.money, 1000 - FINE);
  // found first
  const v = man(8),
    q = v.player;
  q.service.st = "kacak";
  q.money = 500;
  q.career.at = { k: "asker", id: "", m: minuteOf(v), what: "kontrol" };
  assert.ok(momentView(v)!.ways.length === 2);
  assert.match(momentAct(v, "ver"), /iki memurla/);
  assert.equal(q.service.st, "gorevde");
  assert.equal(q.held, "asker");
});
test("a year away, over many lives: twelve months, something each month, nobody hungry, and what was left behind has gone on sensibly", () => {
  let waited = 0,
    left = 0,
    back = 0;
  const N = Number(process.env.SE_N ?? 6), // a year is lived through minute by minute; SE_N=100 for the whole measurement
    seen = new Set<string>();
  for (let seed = 1; seed <= N; seed++) {
    const w = man(seed),
      p = w.player,
      lover = w.npcs.find((n) => n.id === "songul")!;
    Object.assign(p.love, { who: "songul", stage: 2 });
    lover.rel.player = 30 + ((seed * 7) % 60);
    p.fin.bank = seed % 3 === 0 ? 14000 : 300;
    p.money = 200;
    hire(w, postOf("lokanta"), 0, false);
    Object.assign(p.career.job!, { note: seed % 2 ? 80 : 40, m: minuteOf(w) - 400 * DAY, trial: 0, tried: true });
    p.service.st = "sevk";
    p.service.due = minuteOf(w);
    p.career.at = { k: "asker", id: "", m: minuteOf(w), what: "gidis" };
    const home = ["bosalt", "ode", "birak"][seed % 3 === 0 ? 1 : seed % 3 === 1 ? 0 : 2],
      from = minuteOf(w);
    assert.match(momentAct(w, home), /Kıdemin ödendi/, "a year's service is paid out");
    assert.equal(p.career.job, null);
    assert.equal(term(w, from), 365);
    let hungry = 0;
    const g = beginPass(w, from + 380 * DAY);
    let on = 0;
    while ((p.service.st as string) === "gorevde" && !w.over && on++ < 600000) {
      const got = passMinute(w, g);
      hungry = Math.max(hungry, p.hunger);
      if (got.length) {
        if (p.career.at) {
          seen.add(p.career.at.what!);
          momentAct(w, quietWay(w));
        }
        w.fight = null;
        resumePass(w, g);
      }
    }
    endPass(w);
    assert.equal(w.over, null, `${seed}: came back`);
    const days = (minuteOf(w) - from) / DAY;
    assert.ok(days > 350 && days < 366, `${seed}: ${days} days`);
    assert.ok(p.service.f.n >= 9 && p.service.f.n <= 15, `${seed}: ${p.service.f.n} things came up`);
    assert.ok(hungry < 70, `${seed}: hunger ${hungry}`);
    assert.ok(p.stats.saglik > 30 && p.stats.moral > 20);
    if (home === "bosalt") assert.ok(p.home.rent > 0 && p.rent.owed === 0, `${seed}: the room is there again, and nothing is owed`);
    if (home === "ode") assert.equal(p.rent.owed, 0, `${seed}: the bank paid`);
    if (home === "birak") assert.ok((p.done.evicted ?? 0) > 0 || p.rent.owed > 0 || p.fin.icra, `${seed}: a room left as it was costs`);
    if (p.love.who === "songul") waited++;
    else left++;
    live(w, 5);
    if (p.phone.msgs.some((q) => q.kind === "isteklif" && q.ref === "lokanta")) back++;
    assert.equal(p.service.st, "yapti");
  }
  if (process.env.SE_N) console.log(`${N} yıl: bekleyen ${waited}, ayrılan ${left}, eski işine çağrılan ${back}, görülen an ${seen.size}/${BARRACKS.length}`);
  assert.ok(waited >= Math.max(1, N * 0.2 - 1) && left >= Math.max(1, N * 0.15 - 1), `${waited} waited, ${left} did not`);
  assert.ok(back >= N * 0.3 - 1, `${back} of the half who were thought well of are asked back`);
  assert.ok(seen.size >= BARRACKS.length - 2, `${seen.size} of ${BARRACKS.length} moments seen`);
});
test("from the end of June 2019 it is half a year; a degree makes it so before", () => {
  const w = man(1);
  assert.equal(term(w), 365);
  assert.equal(term(w, 820 * DAY), 182);
  assert.equal(dateOf(820 * DAY).y, 2019);
  w.player.school.level = 3;
  assert.equal(term(w), 182);
});
/** The first minute of a date, in days since the first morning. */
const dayNo = (y: number, mo: number, d: number): number => {
  for (let i = 0; ; i++) {
    const q = dateOf(i * DAY);
    if (q.y === y && q.mo === mo && q.d === d) return i;
  }
};
const jump = (w: World, day: number, tod = hm(9, 30)): void => void (w.tick = 0, w.tick = (day * DAY + tod - minuteOf(w)) * 20);
test("paying one's way out: not before there is a law for it, by age while that lasts, and a post is there when one is back", () => {
  for (let i = 1; i < PRICE.length; i++) assert.ok(PRICE[i][0] > PRICE[i - 1][0], "in the order of the calendar");
  const w = man(3),
    p = w.player;
  p.bio.age = 25;
  p.service.st = "tecil";
  p.service.due = 1e9;
  assert.equal(price(w), 0, "in 2017 there is nothing to pay for");
  jump(w, dayNo(2018, 8, 2));
  live(w, 2);
  const then = (m = minuteOf(w)): number => Math.round(price(w, m) * levelIn(monthNo(m))); // in the lira of that day
  assert.equal(then(), 15000);
  assert.ok(p.phone.msgs.some((q) => q.kind === "celp" && /Bedelli çıktı/.test(q.text)), "it is told on the day");
  assert.equal(price(w, dayNo(2018, 11, 10) * DAY), 0, "three months, and it is over");
  const age = p.bio.age;
  p.bio.age = 21;
  assert.equal(price(w), 0, "for those born before 1994");
  assert.equal(then(dayNo(2019, 6, 27) * DAY), 31343, "and for everybody from June 2019");
  assert.equal(then(dayNo(2025, 12, 20) * DAY), 280850, "the last sum there was");
  for (let y = 2026; y < 2060; y += 5) assert.ok(Math.abs(price(w, dayNo(y, 2, 3) * DAY) / (280850 / levelIn(90)) - 1) < 0.03, `and as dear as that in ${y}`);
  p.bio.age = age;
  Object.assign(p, { money: typed(20) });
  p.fin.bank = 100;
  assert.equal(choices(w).find((q) => q[0] === "bedelli")![2], "paran yetmiyor");
  assert.match(office(w, "bedelli"), /Olmadı/);
  p.fin.bank = typed(15500);
  hire(w, postOf("lokanta"), 0, false);
  Object.assign(p.career.job!, { trial: 0, note: 70, tried: true });
  assert.match(office(w, "bedelli"), /Dekont/);
  assert.equal(Math.round((p.money + p.fin.bank) * unit()), 520, "paid at once");
  assert.equal(term(w), 21);
  assert.deepEqual(choices(w), [], "nothing more to say to the office");
  // gone and back in three weeks, with the post kept
  p.career.at = { k: "asker", id: "", m: minuteOf(w), what: "gidis" };
  const from = minuteOf(w),
    seen: string[] = [];
  p.love.stage = 0;
  momentAct(w, "birak");
  assert.equal(p.service.st, "gorevde");
  assert.ok(p.career.job, "on leave, not out of a post");
  live(w, 25, () => {
    const at = p.career.at;
    if (at?.k === "asker" && !seen.includes(at.what!)) seen.push(at.what!);
  });
  assert.equal(p.service.st, "yapti");
  assert.deepEqual(seen, PAID.map((q) => q.id), "three things came up, in their order");
  assert.ok(p.career.job && p.career.job.miss === 0 && (p.career.job.note ?? 0) > 50, "nobody was missed at work");
  assert.ok(minuteOf(w) - from >= 25 * DAY - 1);
});
test("whoever is away on the day the year becomes half a year is home as soon as they have done that much", () => {
  for (const [y, mo, d, home] of [[2018, 11, 6, [2019, 6, 28]], [2019, 2, 5, [2019, 8, 6]]] as [number, number, number, [number, number, number]][]) {
    const w = man(5),
      p = w.player;
    jump(w, dayNo(y, mo, d));
    p.service.st = "sevk";
    p.service.due = minuteOf(w);
    p.career.at = { k: "asker", id: "", m: minuteOf(w), what: "gidis" };
    p.fin.bank = 9000;
    momentAct(w, "ode");
    assert.equal(p.service.st, "gorevde");
    jump(w, dayNo(2019, 6, 25));
    p.service.next = minuteOf(w) + 400 * DAY;
    live(w, 60);
    assert.equal(p.service.st, "yapti");
    const back = p.service.until / DAY;
    assert.ok(Math.abs(back - dayNo(...home)) < 2, `${y}: back on day ${back}, not ${dayNo(...home)}`);
  }
});
test("an old life opens with what it came with, and is asked nothing before it has said who it is", () => {
  const w = decodeSave(readFileSync(new URL("./fixtures/life-v9.json", import.meta.url), "utf8"));
  assert.ok(w.player.school && w.player.service);
  assert.equal(w.player.bio.sex, undefined);
  live(w, 20);
  assert.equal(w.player.service.st, "");
});
