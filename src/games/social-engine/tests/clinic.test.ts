// The body over the years: that everything it says can be read and answered with an empty pocket, that an illness looked after stays where it
// is and one left alone does not, that a visit, a tooth and eight Thursdays do what they say, and that the years themselves show.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { r2 } from "../core/money.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { handOver } from "../sim/time/routine.ts";
import { openShop } from "../sim/work/shop.ts";
import { beginPass, endPass, passMinute, resumePass } from "../sim/time/pass.ts";
import { ageOf, momentAct, momentView, quietWay } from "../sim/work/career.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { agenda } from "../sim/time/agenda.ts";
import { bump } from "../sim/stats.ts";
import { greyAt, topEnergy, topHealth, topStrength } from "../sim/body/age.ts";
import { KINDS, bodyLines, careMinute, clinicOpen, errandThere, newCare, pills, visits } from "../sim/body/clinic.ts";
import { CHAIR, ILLS, KEPT, LOST, TALKS, TOOTH, WILL, YEARS, type Ache } from "../world/body/clinic.ts";

const life = (seed = 5, age = 30, bank = 20000): World => {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex: seed % 2 ? "e" : "k", age });
  w.player.fin.bank = bank;
  w.player.care = newCare(w);
  return w;
};
const clock = (w: World, m: number): void => {
  w.tick = Math.round((m - 300) * TPM);
  Object.assign(w.player, { held: null, sleepUntil: 0, seat: null, hunger: 10, energy: 95 });
  w.convo = null;
  w.fight = null;
};
/** A weekday, ten in the morning, at least so many days on. */
const morning = (w: World, days = 1): void => {
  let d = dayOf(minuteOf(w)) + days;
  while (dowOf(d * DAY) > 4) d++;
  clock(w, d * DAY + hm(10));
};
const purse = (w: World): number => r2(w.player.money + w.player.fin.bank);
/** Years of a body and of nothing else: the minutes at which it is asked. */
function years(w: World, n: number, how: "bakan" | "bakmayan", each?: (w: World) => void): Record<string, number> {
  const seen: Record<string, number> = {},
    p = w.player;
  for (let d = dayOf(minuteOf(w)) + 1, end = d + Math.round(n * 365); d < end; d++) for (const t of [hm(5, 40), hm(9, 25), hm(10), hm(18, 30), hm(19)]) {
    clock(w, d * DAY + t);
    p.stats.moral = 60;
    if (t === hm(10)) {
      const e = how === "bakan" ? errandThere(w, minuteOf(w)) : "";
      if (e) serviceAct(w, "saglik", e, 0);
      if (p.career.at) momentAct(w, quietWay(w));
      continue;
    }
    if (p.stats.saglik < topHealth(ageOf(w))) bump(p, "saglik", 0.2);
    careMinute(w, minuteOf(w));
    if ((p.held as string | null) === "hastane") seen.hastane = (seen.hastane ?? 0) + 1;
    const at = p.career.at;
    if (at) {
      const k = at.what!.split(":").slice(0, 2).join(":");
      seen[k] = (seen[k] ?? 0) + 1;
      momentAct(w, how === "bakan" ? momentView(w)!.ways[0].id : momentView(w)!.ways.at(-1)!.id);
    }
    each?.(w);
  }
  return seen;
}

test("whatever the body says can be read, and answered with an empty pocket", () => {
  const all: [string, Ache][] = [
    ...KINDS.flatMap((k) => ILLS[k].sign.map((q): [string, Ache] => [`is:${k}:${q.id}`, q])), ...KEPT.map((q): [string, Ache] => [`tut:${q.id}`, q]), ...TOOTH.map((q): [string, Ache] => [`dis:${q.id}`, q]),
    ...TALKS.map((q): [string, Ache] => [`terapi:${q.id}`, q]), ...YEARS.map((q): [string, Ache] => [`yil:${q.id}`, q]), ["koltuk:koltukta", CHAIR], ["dustu:dustu", LOST], ["vasiyet:vasiyet", WILL],
  ];
  assert.equal(new Set(all.map(([k]) => k)).size, all.length);
  let read = 0;
  for (const money of [0, 5000]) for (const [what, q] of all) {
    const base = life(9, 60, 0),
      p = base.player;
    p.money = money;
    for (const k of KINDS) p.care!.ills.push({ k, st: 1.5, known: !what.startsWith("is:"), pill: true, since: 0, seen: minuteOf(base) });
    p.care!.talk = { n: Math.max(0, TALKS.indexOf(q)), next: minuteOf(base), miss: 0 };
    p.career.at = { k: "aile", id: "beden", m: minuteOf(base), what };
    const v = momentView(base);
    assert.ok(v && v.ways.length >= 1 && v.text === q.text && v.who.name && v.who.look, `${what} with ₺${money}`);
    for (const o of v.ways) for (const seed of [1, 7, 23]) {
      const w = structuredClone(base);
      w.rng2 = seed * 7919;
      const said = momentAct(w, o.id);
      read++;
      assert.ok(said.length > 8 && !/undefined|NaN|[{}]/.test(said), `${what}/${o.id}: ${said}`);
      assert.ok(w.player.money >= 0 && w.player.fin.bank >= 0 && w.player.energy >= 0 && !w.player.career.at);
      assert.ok(w.player.care!.ills.every((x) => x.st >= 0 && x.st <= 3) && w.player.care!.teeth >= 0 && w.player.care!.teeth <= 100);
    }
  }
  assert.ok(read > 500, `${read}`);
  // nothing here names a medicine or a dose
  const words = JSON.stringify([ILLS, KEPT, TOOTH, CHAIR, LOST]);
  assert.doesNotMatch(words, /\bmg\b|miligram|\d+\s*(tablet|hap)|aspirin|parasetamol|insülin/i);
});

test("an illness that is looked after stays where it is; one that is left alone puts somebody on a ward", () => {
  let kept = 0,
    left = 0,
    wards = 0,
    known = 0;
  for (const seed of [1, 2, 3, 4]) {
    const a = life(seed, 40, 1e6),
      b = life(seed, 40, 1e6);
    const sa = years(a, 38, "bakan"),
      sb = years(b, 38, "bakmayan");
    assert.equal(sa.hastane ?? 0, 0, `seed ${seed}: nobody who goes in time is carried in`);
    wards += sb.hastane ?? 0;
    const mean = (w: World): number => w.player.care!.ills.reduce((s, q) => s + q.st, 0) / Math.max(1, w.player.care!.ills.length);
    kept += mean(a) / 4;
    left += mean(b) / 4;
    known += a.player.care!.ills.filter((q) => q.known).length;
    assert.ok(a.player.care!.ills.length >= 1 && a.player.care!.ills.length <= 4, `seed ${seed}: ${a.player.care!.ills.length} by seventy-eight`);
    assert.ok(Object.entries(sa).every(([k, v]) => !k.startsWith("yil:") || v <= 12), JSON.stringify(sa));
    assert.ok(a.player.stats.saglik > b.player.stats.saglik - 1);
  }
  assert.ok(kept < 0.9 && left > 1.6 && known >= 6 && wards >= 3, `${kept.toFixed(2)} ${left.toFixed(2)} ${known} ${wards}`);
});

test("nobody young is ill for the sake of the story, and nothing is drawn from the dice of the street", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const w = life(seed, 20),
      rng = [w.rng, w.rng2];
    years(w, 12, "bakan");
    assert.equal(w.player.care!.ills.length, 0, `seed ${seed}`);
    assert.equal(w.rng, rng[0]);
  }
});

test("Köşe Han: a name for it, a box a month, a visit every three, and each of them once", () => {
  const w = life(11, 50),
    p = w.player,
    c = p.care!;
  c.ills.push({ k: "tansiyon", st: 1.2, known: false, pill: false, since: 0, seen: 0 });
  c.teeth = 40;
  clock(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(8));
  assert.ok(serviceView(w, "saglik").closed, "not before nine");
  morning(w);
  assert.ok(clinicOpen(minuteOf(w)));
  let had = purse(w);
  assert.match(serviceAct(w, "saglik", "muayene", 0), /ölçtü.*Üç ayda bir/);
  assert.equal(p.held, "hekim");
  assert.deepEqual([c.ills[0].known, c.ills[0].pill, pills(c)], [true, true, ILLS.tansiyon.pill]);
  assert.equal(purse(w), r2(had - ILLS.tansiyon.pill));
  p.held = null;
  p.sleepUntil = 0;
  assert.match(serviceAct(w, "saglik", "muayene", 0), /geçen gün/);
  assert.ok(agenda(w, 120).some((q) => /Tansiyon: kontrol/.test(q.title)), "and it stands in the diary");
  assert.ok(bodyLines(w).some(([k]) => k === "Tansiyon"));
  // the tooth: paid for once, and a question while the mouth is open
  had = purse(w);
  serviceAct(w, "saglik", "dis", 0);
  assert.equal(purse(w), r2(had - 120));
  assert.equal(p.career.at?.what, "koltuk:koltukta");
  momentAct(w, "0");
  assert.ok(c.teeth > 70);
  assert.match(serviceAct(w, "saglik", "temiz", 0) + serviceAct(w, "saglik", "dis", 0), /beyaz|uyuşuk|kadar/);
  // three months on it is due, and whoever lives by their routine goes
  morning(w, 88);
  assert.equal(errandThere(w, minuteOf(w)), "kontrol:tansiyon");
  const before = c.ills[0].st;
  serviceAct(w, "saglik", "kontrol:tansiyon", 0);
  assert.ok(c.ills[0].st < before);
  assert.equal(errandThere(w, minuteOf(w)), "");
  assert.ok(visits(w)[0].m > minuteOf(w) + 80 * DAY);
  // a month without money for the box
  p.money = 0;
  p.fin.bank = 3;
  let d = dayOf(minuteOf(w)) + 1;
  while (dateOf(d * DAY).d !== 1) d++;
  clock(w, d * DAY + hm(9, 25));
  careMinute(w, minuteOf(w));
  assert.equal(c.ills[0].pill, false);
  assert.ok(p.phone.msgs.some((q) => q.from === "eczane"));
});

test("eight Thursdays: each once, paid for one by one, and something stays under one's spirits", () => {
  const w = life(13, 33),
    p = w.player,
    c = p.care!;
  morning(w);
  assert.match(serviceAct(w, "saglik", "terapi", 0), /18:30/);
  assert.ok(agenda(w, 20).some((q) => q.title === "Nilgün Hanım"));
  const had = purse(w),
    heard: string[] = [];
  for (let i = 0; i < 12 && c.talk; i++) {
    clock(w, c.talk.next);
    assert.deepEqual([dowOf(minuteOf(w)), todOf(minuteOf(w))], [3, hm(18, 30)]);
    careMinute(w, minuteOf(w));
    heard.push(p.career.at!.what!);
    momentAct(w, "0");
  }
  assert.equal(new Set(heard).size, 8);
  assert.equal(c.talk, null);
  assert.equal(r2(had - purse(w)), 1200);
  assert.ok(c.floor >= 14 && c.floor <= 24, `${c.floor}`);
  for (let i = 0; i < 60; i++) bump(p, "moral", -3);
  assert.equal(p.stats.moral, c.floor, "it goes no lower than that");
  morning(w);
  assert.match(serviceAct(w, "saglik", "terapi", 0), /Bundan sonrası/);
  // whoever does not come three times has given it up
  const v = life(14, 33);
  morning(v);
  serviceAct(v, "saglik", "terapi", 0);
  v.player.fin.bank = v.player.money = 0;
  for (let i = 0; i < 3; i++) {
    clock(v, v.player.care!.talk!.next);
    careMinute(v, minuteOf(v));
  }
  assert.equal(v.player.care!.talk, null);
});

test("the years show: grey over whatever hair one had, shorter nights, slower legs, and a dye that lasts two months", () => {
  const ages = Array.from({ length: 200 }, (_, s) => [35, 42, 50, 60, 85].map((a) => greyAt(s, a)));
  assert.ok(ages.every((q) => q[0] === 0 && q[3] >= 1 && q[4] === 3) && ages.some((q) => q[1] > 0) && ages.some((q) => q[2] === 0));
  assert.deepEqual([topHealth(40), topEnergy(40), topStrength(40)], [100, 100, 100]);
  assert.ok(topHealth(80) > 75 && topEnergy(80) > 78 && topStrength(80) > 70);
  const w = life(15, 63),
    p = w.player;
  const day = (): void => {
    clock(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(5, 40));
    careMinute(w, minuteOf(w));
  };
  day();
  assert.ok([7, 5, 6].includes(p.look.hair), `${p.look.hair}`);
  assert.ok(p.care!.legs! < 1 && p.care!.night! < 100);
  clock(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(11));
  while (dowOf(minuteOf(w)) > 4) clock(w, minuteOf(w) + DAY);
  assert.match(serviceAct(w, "berber", "boya:1", 0), /folyo/);
  assert.equal(p.look.hair, 1);
  for (let i = 0; i < 62; i++) day();
  assert.ok([7, 5, 6].includes(p.look.hair), "and grey again");
  // somebody of sixty-three walks a street a little slower than somebody of twenty
  const walk = (age: number): number => {
    const v = life(16, age),
      q = v.player;
    clock(v, 2 * DAY + hm(5, 40));
    careMinute(v, minuteOf(v));
    Object.assign(q, { x: 30.5, y: 11.5, mx: 1, my: 0, energy: 90, hunger: 10 });
    for (let i = 0; i < 40; i++) step(v);
    return q.x;
  };
  assert.ok(walk(80) < walk(20) - 0.3);
});

test("whoever lives by their routine goes when a visit is due", () => {
  const w = life(18, 52),
    p = w.player;
  p.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile"];
  p.care!.ills.push({ k: "seker", st: 0.9, known: true, pill: true, since: 0, seen: minuteOf(w) - 88 * DAY });
  handOver(w, true);
  while (minuteOf(w) < 5 * DAY) {
    step(w);
    if (w.tick % TPM) continue;
    if (!p.routine.on && !p.held && !w.convo && !w.fight) handOver(w, true);
    if (w.fight) w.fight = null;
    if (p.career.at) momentAct(w, quietWay(w));
  }
  assert.ok(p.care!.ills[0].seen > 0, "they have been to Köşe Han");
});

test("whoever stands behind a counter from eight to eight, seven days a week, finds the hour as well, lived or told", () => {
  for (const told of [false, true]) {
    const w = life(18, 52, 30000),
      p = w.player;
    for (const n of w.npcs) n.rel.player = 40;
    while (minuteOf(w) < DAY + hm(11)) step(w);
    w.convo = null;
    openShop(w, "cinar", "bakkal");
    Object.assign(p.shop!, { open: [hm(8), hm(20)], days: 127 });
    p.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile"];
    p.routine.invite = "yok";
    const was = minuteOf(w) - 84 * DAY;
    p.care!.ills = [{ k: "seker", st: 0.9, known: true, pill: true, since: 0, seen: was }];
    p.care!.next = 1e9;
    const to = minuteOf(w) + 32 * DAY,
      pass = beginPass(w, to, told);
    if (told) {
      pass.paper!.from = minuteOf(w);
      pass.from = minuteOf(w) - 30 * DAY;
    }
    while (minuteOf(w) < to) if (passMinute(w, pass).length) {
      if (p.career.at) momentAct(w, quietWay(w));
      w.fight = null;
      resumePass(w, pass);
    }
    endPass(w);
    assert.ok(p.shop, "the shop is still there");
    const seen = p.care!.ills[0].seen;
    assert.ok(seen > was && seen - was < 115 * DAY, `${told ? "told" : "lived"}: seen after ${((seen - was) / DAY).toFixed(0)} days`);
  }
});
