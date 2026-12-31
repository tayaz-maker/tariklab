import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { World } from "../core/types.ts";
import { DAY, dateOf, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { beginPass, endPass, passMinute, resumePass } from "../sim/time/pass.ts";
import { ANYWHERE, MOMENTS } from "../world/work/moments.ts";
import { MIN_WAGE, POSTS, postOf } from "../world/work/jobs.ts";
import { PENSION, apply, askBooks, askDole, atWorkAt, bestWay, emptyCareer, hire, insured, lacks, mayRise, momentAct, momentView, nextShift, onPayroll, quietWay, resign, retire, severance, shiftAt, takeLeave, tellOn, vacancies, vacant, workDo, workStop } from "../sim/work/career.ts";
import { agenda, clash } from "../sim/time/agenda.ts";
import { loanLimit } from "../sim/money/finance.ts";
import { drugPrice } from "../sim/time/winter.ts";
import { answer, glut, makeGig, oddDone } from "../sim/phone.ts";
import { ORIGINS, PEOPLE } from "../world/people.ts";
import { SERVICES, isOpen, roomAt } from "../world/map.ts";
import { findPath } from "../sim/path.ts";
import { interact, findTarget } from "../sim/player.ts";
import { decodeSave } from "../sim/save.ts";
import { airs } from "../sim/body/wear.ts";
import { timePress, zaman } from "../ui/time/time.ts";

const minutes = (w: World, n: number): void => stepMany(w, n * 20);
/** Let the clock run to an hour of the day. */
const until = (w: World, tod: number): void => {
  while (todOf(minuteOf(w)) !== tod) step(w);
  while (w.tick % 20) step(w);
};
/** Weeks lived by the routine, everything answered the character's way. */
function live(w: World, days: number, each?: () => void): void {
  const g = beginPass(w, minuteOf(w) + days * DAY);
  w.player.routine.quiet = ["selam", "mesaj", "para", "saglik", "is"];
  while (minuteOf(w) < g.to && !w.over) {
    const got = passMinute(w, g);
    each?.();
    if (!got.length) continue;
    w.fight = null;
    resumePass(w, g);
  }
  endPass(w);
}
const fresh = (seed: number): World => {
  const w = createWorld(seed);
  w.player.routine.invite = "git";
  minutes(w, 120);
  return w;
};

test("every post is sound: a place one can walk to, somebody who runs it, a wage by the book, and enough that can come up", () => {
  assert.ok(POSTS.length >= 8, "at least eight posts");
  assert.ok(new Set(POSTS.filter((q) => q.rungs.length >= 3).map((q) => q.way)).size >= 3, "three trades with a ladder of three rungs or more");
  for (const q of POSTS) {
    assert.ok(isOpen(Math.floor(q.x), Math.floor(q.y)) && findPath(11.5, 9.5, q.x, q.y).length > 0, `${q.id} can be walked to`);
    for (const who of [q.boss, q.mate]) assert.ok(typeof who !== "string" || PEOPLE.some((n) => n.id === who), `${q.id}: ${JSON.stringify(who)}`);
    assert.ok(q.rungs.every((r, i) => r.pay >= Math.floor(MIN_WAGE) && (i === 0 || (r.pay > q.rungs[i - 1].pay && r.weeks > q.rungs[i - 1].weeks))), `${q.id}: each rung pays more and asks for more`);
    const list = MOMENTS[q.id];
    assert.ok(list?.length >= 6, `${q.id} has six moments`);
    assert.equal(new Set(list.map((x) => x.id)).size, list.length);
  }
  for (const q of [...Object.values(MOMENTS).flat(), ...ANYWHERE]) {
    assert.ok(q.ways.length >= 2, `${q.id}: something to choose between`);
    assert.ok(q.ways.some((x) => !x[1]), `${q.id}: a way that is not rolled for`);
    for (const [label, check, , fx, no, bad] of q.ways) {
      assert.ok(label.length < 60, label);
      assert.equal(!!check, no !== undefined && bad !== undefined, `${q.id}: what is rolled for can fail, and only that`);
      for (const part of `${fx} ${bad ?? ""}`.trim().split(/\s+/).filter(Boolean)) assert.match(part, /^[nbampei]-?\d+$/, `${q.id}: ${part}`);
    }
  }
});

test("somebody is always looking for somebody: three cards in the thinnest week, and one of them for a beginner", () => {
  let least = 99;
  for (let seed = 1; seed <= 150; seed++) {
    const w = createWorld(Math.imul(seed, 2654435761) >>> 0, "Ada");
    for (let week = 0; week < 12; week++) {
      const m = week * 7 * DAY + hm(11),
        out = POSTS.filter((q) => vacant(w, q, m));
      least = Math.min(least, out.length);
      assert.ok(out.some((q) => !lacks(w, q)), `seed ${seed}, week ${week}: nothing a beginner could ask for among ${out.map((q) => q.id)}`);
    }
  }
  assert.ok(least >= 3, `${least} cards in the thinnest week`);
});

test("from the card in the window to the first day: a time in the agenda, three questions, an offer", () => {
  let taken = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const w = fresh(seed),
      p = w.player,
      c = p.career,
      open = vacancies(w).filter((q) => !lacks(w, q));
    assert.ok(open.length >= 1, `seed ${seed}: there is something for a beginner`);
    const post = open[0];
    assert.match(apply(w, post.id), /bekliyor/);
    assert.ok(c.seek && dayOf(c.seek.m) > dayOf(minuteOf(w)));
    assert.ok(agenda(w).some((e) => e.id === "gorusme"), "it stands in the agenda");
    assert.match(clash(w, c.seek!.m + 30), /görüşmen/);
    // on foot, at the hour
    while (minuteOf(w) < c.seek!.m - 5) step(w);
    p.sleepUntil = 0;
    p.held = null;
    w.convo = null;
    [p.x, p.y] = [post.x, post.y];
    assert.equal(workStop(w)?.label, "Görüşmeye gir");
    assert.equal(findTarget(w)?.id, "kariyer", "the button offers it");
    interact(w);
    assert.equal(c.at?.k, "gorusme");
    let asked = 0;
    while (c.at) {
      const v = momentView(w)!;
      assert.ok(v.ways.length >= 2 && v.text.length > 10);
      momentAct(w, bestWay(w));
      asked++;
    }
    assert.ok(asked === 3 || asked === 4);
    assert.equal(c.seek, null);
    if (!c.job) continue;
    taken++;
    assert.equal(c.job.post, post.id);
    assert.ok(nextShift(w) > minuteOf(w), "work begins on another day");
    assert.equal(p.routine.work.k, "isim", "the days are set by it");
  }
  assert.ok(taken >= 7 && taken < 12, `${taken} of 12 were taken on: neither a formality nor a wall`);
});

test("whoever is expected at a door finds that door, also where a counter shares it and stands a step nearer", () => {
  const w = fresh(3),
    p = w.player,
    shared: string[] = [];
  for (const post of POSTS) {
    if (post.uzakta || post.yol) continue;
    w.convo = p.held = p.seat = null;
    p.sleepUntil = 0;
    p.career.job = p.career.at = null;
    p.career.seek = { post: post.id, m: minuteOf(w) + 10, ref: "" };
    for (const [dx, dy] of [[0, 0], [-0.3, 0], [0.3, 0], [-0.45, 0], [0.45, 0], [0, 0.3], [0, 0.45]]) {
      [p.x, p.y] = [post.x + dx, post.y + dy];
      if (!isOpen(Math.floor(p.x), Math.floor(p.y)) || roomAt(Math.floor(p.x), Math.floor(p.y)) !== roomAt(Math.floor(post.x), Math.floor(post.y))) continue;
      assert.equal(findTarget(w)?.id, "kariyer", `${post.id} from ${dx}, ${dy}: ${findTarget(w)?.label}`);
    }
    // and what one means comes first: the counter beside it can still be asked for
    const by = SERVICES.find((q) => q.id !== "kapi" && Math.hypot(q.x - post.x, q.y - post.y) < 0.45);
    if (!by) continue;
    shared.push(post.id);
    [p.x, p.y] = [post.x, post.y];
    assert.equal(findTarget(w, (t) => t.kind === "svc" && t.id === by.id)?.id, by.id);
  }
  assert.ok(shared.includes("buro") && shared.includes("nalbur"), shared.join());
  // a step too far for a hand, and near enough for what was on the button when it came down
  const buro = postOf("buro");
  p.career.seek = { post: "buro", m: minuteOf(w) + 10, ref: "" };
  [p.x, p.y] = [buro.x + 2.3, buro.y];
  assert.notEqual(findTarget(w)?.id, "kariyer");
  assert.equal(findTarget(w, (t) => t.id === "kariyer")?.id, "kariyer");
  [p.x, p.y] = [buro.x + 4, buro.y];
  assert.notEqual(findTarget(w, (t) => t.id === "kariyer")?.id, "kariyer", "and not from across the street");
});

test("an interview nobody comes to is remembered, and what a post asks for is asked for", () => {
  const w = fresh(3),
    p = w.player,
    post = vacancies(w).find((q) => !lacks(w, q))!;
  apply(w, post.id);
  minutes(w, 3 * DAY);
  assert.equal(p.career.seek, null);
  assert.equal(vacant(w, post), false, "not asked again soon");
  assert.match(lacks(w, postOf("eczane"))!, /sağlık kursu/);
  p.law.sabika = 1;
  for (const q of POSTS.filter((x) => x.clean)) assert.match(lacks(w, q)!, /sabıka/, q.id);
});

test("a day in every post: in at the door, out at the bell, tired, and paid on the fifth", () => {
  for (const post of POSTS) {
    const w = fresh(5),
      p = w.player,
      c = p.career;
    hire(w, post, 0, false);
    const at = nextShift(w);
    while (minuteOf(w) < at - 5) step(w);
    Object.assign(p, { x: post.x, y: post.y, sleepUntil: 0, held: null, energy: 90, hunger: 20, seat: null });
    w.convo = null;
    assert.equal(shiftAt(w), at, post.id);
    assert.match(workDo(w), /./);
    assert.equal(p.held, "mesai", post.id);
    const end = at + ((post.to - post.from + DAY) % DAY);
    assert.ok(Math.abs(p.sleepUntil - end) <= 1, `${post.id} ends at the bell`);
    while (p.held === "mesai") {
      if (c.at) momentAct(w, quietWay(w));
      step(w);
    }
    assert.ok(minuteOf(w) <= end + 1 && p.energy < 85, post.id);
    assert.equal(c.job!.worked, 1);
    assert.equal(shiftAt(w), 0, "not twice in a day");
    while (dateOf(minuteOf(w)).d !== 5 || todOf(minuteOf(w)) < hm(9, 10)) {
      c.job!.day = dayOf(minuteOf(w)); // the days between are let off
      step(w);
    }
    const day = post.rungs[0].pay / (post.days === 0b0111111 ? 26 : 21.5);
    assert.ok(Math.abs(p.fin.bank - day) < day * 0.06, `${post.id}: a day's wage, ${p.fin.bank} for ${day}`);
    assert.ok(c.days >= 1 && c.days <= 2, "and a day insured");
  }
});

test("three days without a word are the end of it; ten minutes late is noticed; a doctor's note is not held against anybody", () => {
  const w = fresh(7),
    p = w.player,
    c = p.career;
  hire(w, postOf("bakkal"), 0, false);
  p.routine.on = false;
  let days = 0;
  while (c.job && days < 12) {
    minutes(w, DAY);
    days++;
    p.hunger = 20;
  }
  assert.equal(c.job, null);
  assert.ok(days <= 5, `${days} days`);
  assert.equal(c.past.at(-1)?.why, "kovuldu");
  assert.ok(p.phone.msgs.some((q) => q.kind === "iskolu"));
  assert.equal(vacant(w, postOf("bakkal")), false);
  // ill
  hire(w, postOf("lokanta"), 0, false);
  const note = c.job!.note,
    from = c.job!.day;
  p.body.flu = minuteOf(w) + 4 * DAY;
  p.body.fluMed = true;
  while (dayOf(minuteOf(w)) < from + 4) {
    step(w);
    p.hunger = 20;
  }
  const now = (c as { job: { miss: number; note: number } | null }).job;
  assert.ok(now && now.miss === 0 && now.note > note - 3, "nobody is sent away for a fever");
});

test("whoever never misses a day rises when the time has come; whoever is owed something on leaving gets it", () => {
  // the whole year in two hundred lives is measured by scripts/social-engine/balance.mjs; here its last months in a few
  let up = 0;
  const lives = 5;
  for (let seed = 1; seed <= lives; seed++) {
    const w = fresh(seed);
    w.player.career.exp.market = 14;
    hire(w, postOf("bakkal"), 0, false);
    w.player.rpg.attr.karizma = Math.max(4, w.player.rpg.attr.karizma);
    for (let k = 0; k < 6 && !w.player.done.terfi; k++) live(w, 25);
    if (w.player.done.terfi) up++;
    assert.equal(w.player.done.missed ?? 0, 0, `seed ${seed}: work and promises get along`);
  }
  assert.ok(up >= 3, `${up} of ${lives} rose`);
  const w = fresh(2),
    c = w.player.career;
  hire(w, postOf("firin"), 0, false);
  c.job!.m -= 800 * DAY;
  c.job!.trial = 0;
  const s = severance(w);
  assert.equal(s.years, 2);
  assert.equal(s.notice, Math.round((1498 / 4.33) * 6), "six weeks' notice after a year and a half");
  assert.equal(s.sum - s.notice, Math.round(2 * 1498 * 1.4), "thirty days' gross a year");
  const purse = w.player.money;
  assert.match(resign(w), /Dilekçe/);
  assert.ok(w.player.money - purse < 100, "whoever leaves of their own accord gets the days worked and no more");
});

test("leave, the fund and old age go by the book", () => {
  const w = fresh(4),
    p = w.player,
    c = p.career,
    post = postOf("lokanta");
  assert.match(takeLeave(w, 1), /Çalışmıyorsun/);
  hire(w, post, 0, false);
  assert.match(takeLeave(w, 7), /bir yılını doldurunca/);
  assert.match(takeLeave(w, 1), /yevmiyen de yok/);
  assert.equal(atWorkAt(w, (c.job!.away - 1) * DAY + hm(13)), null, "nobody expects them that day");
  c.job!.leave = 14;
  c.job!.away = 0;
  assert.match(takeLeave(w, 7), /7 gün hakkın kaldı/);
  // sent home through no fault of theirs, with 700 days paid in
  c.days = 700;
  c.f.issiz = minuteOf(w) + 5 * DAY;
  c.past.push({ post: "lokanta", rung: 0, from: 0, to: 1, why: "cikarildi" });
  c.job = null;
  assert.match(askDole(w), /180 gün/);
  assert.equal(c.dole!.pay, Math.round(1529 * 1.4 * 0.4));
  assert.match(retire(w), /prim günün eksik/);
  c.days = PENSION.days;
  p.bio.age = 45;
  p.bio.sex = "k";
  assert.match(retire(w), /58 yaşını/);
  p.bio.sex = "e";
  assert.match(retire(w), /60 yaşını/);
  p.bio.age = 60;
  assert.match(retire(w), /Kart çıktı/);
  assert.ok(c.pension >= 1270);
  assert.ok(insured(p));
});

test("a payslip counts: at the bank, at the chemist's; work off the books counts nowhere", () => {
  const w = fresh(6),
    p = w.player,
    before = loanLimit(w),
    pill = drugPrice(p, 28);
  hire(w, postOf("lokanta"), 0, true);
  p.career.job!.worked = 25;
  assert.equal(loanLimit(w), before);
  assert.equal(drugPrice(p, 28), pill);
  assert.ok(!onPayroll(p));
  p.career.job!.off = false;
  assert.ok(loanLimit(w) >= before + 5000);
  assert.ok(drugPrice(p, 28) < pill / 3);
});

test("the street has only so much to carry: the day's fifth job pays less, winter pays less, tomorrow is a new day", () => {
  const w = fresh(8);
  assert.equal(glut(w), 1);
  oddDone(w, 4);
  assert.ok(glut(w) < 0.9);
  oddDone(w, 4);
  assert.ok(glut(w) <= 0.5);
  minutes(w, DAY);
  assert.equal(glut(w), 1);
  assert.ok(makeGig(w, minuteOf(w), "paket"));
});

test("an old save opens out of work, with nothing paid in, and can be taken on", () => {
  for (const v of [9, 10, 11]) {
    const w = decodeSave(readFileSync(new URL(`fixtures/life-v${v}.json`, import.meta.url), "utf8"));
    assert.deepEqual(w.player.career, emptyCareer());
    if (w.fight || w.over) continue;
    hire(w, postOf("cagri"), 0, false);
    w.player.stats.saglik = Math.max(60, w.player.stats.saglik);
    live(w, 14);
    assert.ok((w.player.done.mesai ?? 0) >= 6, `version ${v}: ${w.player.done.mesai}`);
  }
});

test("the same seed makes the same career, and a friend's word is worth something", () => {
  const run = (): string => {
    const w = fresh(9);
    hire(w, postOf("nalbur"), 0, false);
    live(w, 40);
    return JSON.stringify([w.player.career, w.rng, w.rng2, w.player.money]);
  };
  assert.equal(run(), run());
  const w = fresh(9),
    p = w.player;
  p.phone.msgs.push({ id: p.phone.next++, from: "halil", m: minuteOf(w), text: "", kind: "isteklif", ref: "bakkal", opts: [{ id: "ver", label: "" }], until: minuteOf(w) + DAY });
  p.career.f = {};
  assert.match(answer(w, p.phone.next - 1, "ver"), /bekliyor/);
  assert.equal(p.career.seek?.ref, "halil");
  assert.ok(airs(p) && ORIGINS.length > 0 && !mayRise(w));
});

test("the day is set by the post: up in time for it, side work in the hours it leaves, and the old hours back when it is over", () => {
  const w = fresh(31),
    r = w.player.routine,
    was = [r.wake, r.bed];
  for (const post of POSTS) {
    hire(w, post, 0, false);
    assert.equal(r.work.k, "isim");
    if (post.to > post.from) assert.ok(r.wake <= post.from - 45, `${post.id}: up in time`);
    else assert.ok(r.wake >= hm(10) && r.bed === hm(3), `${post.id}: a night is slept off`);
    // a ready-made day leaves the post where it is
    timePress(w, "hazir:keyifli");
    assert.equal(r.work.k, "isim", post.id);
    if (post.to > post.from) assert.ok(r.wake <= post.from - 45, `${post.id}: still up in time`);
    for (const k of ["cikar", "kapi", "balik"]) {
      timePress(w, `is:${k}`);
      assert.ok(r.work.to - r.work.from >= 60, `${post.id}: an hour at least beside it`);
      assert.ok(post.to > post.from ? r.work.from >= post.to : r.work.to <= post.from, `${post.id}: beside it, not over it`);
    }
    timePress(w, "is:isim");
    assert.deepEqual([r.work.from, r.work.to, r.work.days], [post.from, post.to, post.days]);
    resign(w);
    assert.deepEqual([r.wake, r.bed, r.work.k], [was[0], was[1], "cikar"], `${post.id}: one's own hours again`);
  }
  zaman.said = "";
});

test("work off the books can be put right by asking, or reported: the days count after all, and the street has two minds about it", () => {
  const post = postOf("firin");
  let right = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const w = createWorld(seed),
      c = w.player.career;
    hire(w, post, 0, true);
    c.job!.note = 80;
    assert.equal(insured(w.player), false);
    const said = askBooks(w);
    assert.ok(said.length > 20);
    if (c.job!.off) assert.match(askBooks(w), /Konuştuk/, "once a month and no oftener");
    else {
      right++;
      assert.ok(insured(w.player));
    }
  }
  assert.ok(right >= 8 && right <= 23, `${right} of 24 bosses gave in`);

  const w = createWorld(5),
    c = w.player.career;
  hire(w, post, 0, true);
  w.tick += 200 * DAY * 20;
  c.job!.trial = 0;
  c.job!.worked = 10;
  const money = w.player.money,
    boss = w.npcs.find((n) => n.id === post.boss)!,
    was = boss.rel.player ?? 0;
  assert.match(tellOn(w), /197 günün işlendi/);
  assert.equal(c.job, null);
  assert.equal(c.days, 197 + Math.round((30 * 10 * 1.12) / 26), "the days of this month with them");
  assert.ok(w.player.money > money + post.rungs[0].pay * 1.2, "what is owed, and the notice with it");
  assert.ok((boss.rel.player ?? 0) <= was - 30, "the boss does not forget");
  assert.ok(!vacant(w, post), "nor open the door again soon");
  assert.match(tellOn(w), /Şikâyet edecek bir şey yok/);
});

test("where a clean record is asked for, one that is no longer clean ends it", () => {
  const w = createWorld(9),
    p = w.player,
    ends = (id: string): boolean => {
      hire(w, postOf(id), 0, false);
      Object.assign(p.career.job!, { day: 1e6, trial: 0, tried: true });
      p.law.sabika = 1;
      until(w, hm(8));
      until(w, hm(9, 1));
      const out = !p.career.job;
      p.career.job = null;
      p.law.sabika = 0;
      return out;
    };
  assert.equal(ends("kamu"), true);
  assert.equal(ends("lokanta"), false, "a tray asks nothing");
});

test("whoever has a post already is seen when they can come, and need not miss a day for it", () => {
  for (const mine of POSTS) for (const other of POSTS) {
    if (mine.id === other.id) continue;
    const w = fresh(41),
      p = w.player;
    for (const k in p.rpg.attr) p.rpg.attr[k as keyof typeof p.rpg.attr] = 8;
    p.school.docs.push("saglik");
    hire(w, mine, 0, false);
    p.career.job!.day = dayOf(minuteOf(w)) - 1;
    apply(w, other.id, "nuri");
    assert.ok(p.career.seek, `${mine.id} → ${other.id}`);
    assert.equal(atWorkAt(w, p.career.seek!.m), null, `${mine.id} → ${other.id}: not in working hours`);
    const t = todOf(p.career.seek!.m);
    assert.ok(t >= hm(8) && t <= hm(20, 30));
  }
});
