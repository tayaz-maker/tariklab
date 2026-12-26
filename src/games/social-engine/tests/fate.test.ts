// What a life can end of (sim/body/fate.ts): that the ground of it is the country's own table; that each of the thirty-two comes out of its own system,
// shows itself first, can be done something about, and kills only whoever has been asked; that the same life ends the same way; that a life from
// before all this is let be; that neighbours, spouses, parents and rivals go by the same table; and that no child is ever in it.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { ageOf, momentAct, momentView, ownToAnswer, quietWay } from "../sim/work/career.ts";
import { newCare, careMinute, clinicAct } from "../sim/body/clinic.ts";
import { an, agirlik, baslat, canAct, canView, carpan, disPay, ecel, fateMinute, kalan, kavurucu, lastOdds, lodos, neden, npcEcel, npcNeden, omurOf, sansOf, sor, tabloOdds, taburcu, yasPay, yuk } from "../sim/body/fate.ts";
import { heirMinute } from "../sim/family/heir.ts";
import { beginPass, endPass, passMinute, resumePass } from "../sim/time/pass.ts";
import { fightAct, fightClose, startFight } from "../sim/crime/fight.ts";
import { consume } from "../sim/body/vice.ts";
import { makeWheels, mount, rideTick } from "../sim/street/wheels.ts";
import { dalgali, inSeason, seaAct, seaView } from "../sim/play/sea.ts";
import { pursue, chaseTick } from "../sim/crime/chase.ts";
import { chiefGone } from "../sim/crime/crew.ts";
import { comersMinute, untie } from "../sim/people/comers.ts";
import { makeKid } from "../sim/family/child.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { step } from "../sim/engine.ts";
import { legendOf } from "../sim/time/legend.ts";
import { OLUM, TABLO, TEDAVI, SON_AKSAM, type Cause } from "../world/body/fate.ts";
import { omur, ozet, tablo, YOLLAR } from "./omur.ts";

const YEAR = 365.25;
const ALL = Object.keys(OLUM) as Cause[];
function life(seed = 5, age = 40, sex: "k" | "e" = "k", day = 200, tod = hm(12)): World {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex, age: 30, ev: "isci", town: "van" });
  const p = w.player;
  w.tick = (day * DAY + tod - 300) * TPM;
  p.bio.age = age;
  p.opening = undefined;
  p.service.st = "muaf";
  p.care = newCare(w);
  p.money = 900;
  p.fin.bank = 9000;
  p.home.tier = 2;
  omurOf(w).f.koru = 0;
  return w;
}
const at = (w: World, day: number, tod: number): number => {
  w.tick = (day * DAY + tod - 300) * TPM;
  return minuteOf(w);
};
/** Days of it, with everything else held still. Stops at the first thing asked. */
function days(w: World, n: number, each: (day: number) => void = () => {}): boolean {
  const from = dayOf(minuteOf(w)) + 1;
  for (let d = from; d < from + n; d++) {
    each(d);
    for (const t of [hm(5, 50), ...Array.from({ length: 94 }, (_, i) => hm(7) + i * 10)]) {
      fateMinute(w, at(w, d, t));
      if (w.player.career.at) return true;
    }
  }
  return false;
}
/** Whether that cause is the first thing said within so many days, over some lives; the life it was said in. */
function shows(k: Cause, make: (seed: number) => World, n: number, each?: (w: World, day: number) => void): World {
  for (let seed = 1; seed <= 40; seed++) {
    const w = make(seed);
    for (let i = 0; i < 6 && days(w, n, (d) => each?.(w, d)); i++) {
      if (w.player.career.at!.id === k) return w;
      w.player.career.at = null;
      omurOf(w).acik = [];
    }
  }
  assert.fail(`${k} never shows itself`);
}
/** Whoever is asked by it takes a way: a word of it, by its place. */
const take = (w: World, i: number): string => momentAct(w, String(i));

test("the ground is TÜİK's table for 2017–2019: its own figures at a few ages, and its own mean length of life", () => {
  assert.equal(TABLO[0].length, 82);
  assert.equal(TABLO[1].length, 82);
  assert.equal(tabloOdds(18, "e"), 0.00065);
  assert.equal(tabloOdds(18, "k"), 0.00026);
  assert.ok(Math.abs(tabloOdds(65, "e") - 0.01972) < 0.0035 && tabloOdds(65, "k") < tabloOdds(65, "e"));
  // e(30) is 47,6 for men and 52,5 for women; e(65) 16,3 and 19,6
  for (const [age, sex, left] of [[30, "e", 47.6], [30, "k", 52.5], [65, "e", 16.3], [65, "k", 19.6]] as const) assert.ok(Math.abs(tablo(age, sex) - age - left) < 0.5, `${age} ${sex}: ${tablo(age, sex) - age}`);
  assert.ok(Math.abs(disPay(20) - 0.509) < 0.001 && Math.abs(disPay(70) - 0.024) < 0.003, "half of it is not illness at twenty, one in forty at seventy");
  for (let a = 30; a < 98; a++) assert.ok(ecel(a + 1, "k") > ecel(a, "k") * 0.97 && ecel(a, "e") > ecel(a, "k"));
  assert.equal(tabloOdds(104, "k"), 1);
});

test("on the table stands how a life is led: whoever smokes, drinks and never moves is nearer to it than the country, whoever does not is further off", () => {
  const good = life(3, 50),
    bad = life(3, 50);
  Object.assign(omurOf(good).a, { s: 0, i: 0, u: 0, y: 0, m: 0, h: 1, c: 0, d: 0 });
  omurOf(good).kilo = 23.5;
  Object.assign(good.player.stats, { moral: 75, saglik: 95 });
  Object.assign(omurOf(bad).a, { s: 1, i: 0.8, u: 0, y: 0.6, m: 1, h: 0, c: 1, d: 0.8 });
  omurOf(bad).kilo = 32;
  bad.player.stats.saglik = 45;
  assert.ok(carpan(good) > 0.3 && carpan(good) < 0.55, `${carpan(good)}`);
  assert.ok(carpan(bad) > 4 && carpan(bad) <= 8, `${carpan(bad)}`);
  assert.ok(kalan(good).ben > kalan(good).herkes + 5 && kalan(bad).ben < kalan(bad).herkes - 9);
  assert.ok(Math.abs(kalan(good).herkes - (tablo(50, "k") - 50)) < 0.4);
  // each of the figures alone, against its source (docs/social-engine/BALANCE.md, E1)
  const one = (k: string, set: (w: World) => void): number => {
    const w = life(9, 50);
    Object.assign(omurOf(w).a, { s: 0, i: 0, u: 0, y: 0, m: 0, h: 0, c: 0, d: 0 });
    omurOf(w).kilo = 24;
    w.player.stats.saglik = 90;
    const was = Object.fromEntries(yuk(w))[k];
    set(w);
    return Object.fromEntries(yuk(w))[k] / was;
  };
  assert.ok(Math.abs(one("sigara", (w) => (omurOf(w).a.s = 1)) - 2.8) < 0.05, "2,8 times (Jha 2013)");
  assert.ok(Math.abs(one("hareket", (w) => (omurOf(w).a.h = 1)) - 0.66) < 0.04, "a third less (Arem 2015)");
  assert.ok(Math.abs(one("moral", (w) => (omurOf(w).a.m = 1)) - 1.55) < 0.05, "half as much again (Cuijpers 2014)");
  assert.ok(Math.abs(one("uyku", (w) => (omurOf(w).a.y = 1)) - 1.14) < 0.03, "1,12 (Cappuccio 2010)");
  const heavy = life(9, 50);
  omurOf(heavy).kilo = 30;
  const more = Object.fromEntries(yuk(heavy)).kilo;
  omurOf(heavy).kilo = 35;
  assert.ok(Math.abs(Object.fromEntries(yuk(heavy)).kilo / more - 1.29) < 0.01, "1,29 for five more (Prospective Studies Collaboration 2009)");
  // it is spoken of in words
  assert.ok(agirlik(bad).eksi.map(([q]) => q).includes("sigara") && agirlik(good).arti.map(([q]) => q).includes("hareket"));
});

test("the averages move by months, not by evenings, and a fortnight is left alone when they are begun", () => {
  const w = life(4, 35);
  delete w.player.omur;
  const o = omurOf(w);
  assert.ok(o.f.koru >= dayOf(minuteOf(w)) + 14);
  w.player.body.dep.sigara = 90;
  o.a.s = 0;
  for (let d = 0; d < 30; d++) fateMinute(w, at(w, 201 + d, hm(5, 50)));
  assert.ok(o.a.s > 0.01 && o.a.s < 0.04, `${o.a.s}: a month of it`);
  for (let d = 30; d < 1400; d++) {
    w.player.career.at = null;
    o.acik = [];
    fateMinute(w, at(w, 201 + d, hm(5, 50)));
  }
  assert.ok(o.a.s > 0.6 && o.a.s < 0.75, `${o.a.s}: four years of it`);
});

// ---- every one of them out of its own system ----------------------------------------------------------------------------------------------------------------
test("the body's own: heart, stroke, growth and lungs come by the table, show themselves first, and the doctor takes most of it away", () => {
  for (const k of ["kalp", "felc", "kanser", "zaturre"] as const) {
    const w = shows(k, (seed) => {
      const v = life(seed, k === "zaturre" ? 80 : 66, "e");
      Object.assign(omurOf(v).a, { s: 1, m: 1 });
      return v;
    }, 900, (v) => {
      v.player.stats.saglik = 60;
    });
    const v = momentView(w)!;
    assert.equal(v.k, "can");
    if (w.player.career.at!.what === "an") continue; // one in twenty-five has nothing to say beforehand
    assert.ok(OLUM[k].isaret.some((q) => q.text === v.text), v.text);
    assert.ok(v.ways.every((q) => q.sans === undefined), "a sign is no matter of odds yet");
    const said = take(w, 0);
    assert.ok(said.length > 20 && !w.over);
    if (k === "kalp" || k === "felc") assert.ok(w.player.care!.ills.some((q) => q.known && q.pill), "a name and a box");
  }
});
test("sugar and pressure that nobody looks after end in a coma and in a stroke of their own; looked after they do not", () => {
  for (const k of ["seker", "tansiyon"] as const) {
    const w = shows(k, (seed) => {
      const v = life(seed, 48);
      v.player.care!.ills = [{ k, st: 2.4, known: false, pill: false, since: 0, seen: 0 }];
      return v;
    }, 500);
    take(w, 0);
    const q = w.player.care!.ills.find((x) => x.k === k)!;
    assert.ok(q.known && q.pill && q.st < 2.4);
    const kept = life(3, 40);
    kept.player.care!.ills = [{ k, st: 2.4, known: true, pill: true, since: 0, seen: minuteOf(kept) }];
    for (let i = 0; i < 400; i++) {
      fateMinute(kept, at(kept, 201 + i, hm(5, 50)));
      assert.ok(!omurOf(kept).acik.some((x) => x.k === k));
    }
  }
});
test("an ache on the right side: at once it is forty minutes, put off it is a week, and slept over it may be the end", () => {
  const w = life(6, 30);
  baslat(w, "apandisit", minuteOf(w));
  days(w, 1);
  assert.match(momentView(w)!.text, /sağ alta/);
  assert.match(take(w, 0), /Aynı gece aldılar/);
  assert.equal(w.player.held, "hastane");
  let came = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const v = life(seed, 30);
    baslat(v, "apandisit", minuteOf(v));
    days(v, 1);
    take(v, 2);
    if (days(v, 3) && v.player.career.at!.what === "an") came++;
  }
  assert.ok(came >= 30, `${came} of 40 who blame the fish are asked again`);
});
test("a flu that was walked through settles on the lungs of some; whoever took something for it is spared", () => {
  let sick = 0,
    kept = 0;
  for (let seed = 1; seed <= 120; seed++) for (const med of [false, true]) {
    const w = life(seed, 72);
    omurOf(w).a.s = 1;
    w.player.body.flu = minuteOf(w) + 2 * DAY;
    w.player.body.fluMed = med;
    if (!days(w, 4) || w.player.career.at!.id !== "zaturre") continue;
    if (med) kept++;
    else sick++;
  }
  assert.ok(sick > 12 && sick > kept * 4, `${sick} against ${kept}`);
});
test("a stove, a south wind and a chimney nobody has looked into; a sweep or an alarm ends it", () => {
  const make = (seed: number): World => {
    const w = life(seed, 40, "k", 560);
    w.player.home.tier = 1;
    w.player.coal = 900;
    return w;
  };
  assert.ok(Array.from({ length: 365 }, (_, i) => i).some((d) => lodos(make(1), 500 + d)) && !lodos(make(1), 460), "in the months of the stove only");
  const w = shows("soba", make, 90);
  assert.equal(todOf(minuteOf(w)) < hm(11), true, "it is said in the morning");
  take(w, 0);
  assert.ok(omurOf(w).f.baca > 0);
  for (let i = 0; i < 300; i++) {
    fateMinute(w, at(w, dayOf(minuteOf(w)) + 1, hm(5, 50)));
    assert.ok(!omurOf(w).acik.some((q) => q.k === "soba"));
  }
  const warm = life(2, 40, "k", 560); // a boiler has no chimney to be looked into
  for (let i = 0; i < 150; i++) {
    fateMinute(warm, at(warm, 561 + i, hm(5, 50)));
    assert.ok(!omurOf(warm).acik.some((q) => q.k === "soba"));
  }
});
test("a cigarette in bed, a pile that sways, a floor that is wet, a noon without shade, a horn at the last moment", () => {
  const smoker = shows("yangin", (seed) => {
    const w = life(seed, 40);
    w.player.body.dep.sigara = 60;
    return w;
  }, 700, (w) => (w.player.done.hang = 20));
  take(smoker, 1);
  assert.equal(omurOf(smoker).f.duman, 1);
  const worker = shows("is", (seed) => {
    const w = life(seed, 40);
    w.player.career.job = { post: "depo", rung: 0, note: 60, pay: 1800, day: 0, in: 0, miss: 0, worked: 0, since: 0, leave: 14, away: 0 } as never;
    return w;
  }, 900, (w, d) => (w.player.career.job!.day = d));
  assert.match(take(worker, 0), /indirttiler/);
  const clerk = life(4, 40);
  clerk.player.career.job = { ...worker.player.career.job!, post: "buro" };
  for (let i = 0; i < 700; i++) {
    clerk.player.career.job!.day = 201 + i;
    fateMinute(clerk, at(clerk, 201 + i, hm(5, 50)));
    assert.ok(!omurOf(clerk).acik.some((q) => q.k === "is"), "nothing falls on a desk");
  }
  const old = shows("dusme", (seed) => life(seed, 78), 900);
  take(old, 0);
  assert.equal(omurOf(old).f.kol, 1);
  const noon = shows("sicak", (seed) => {
    const w = life(seed, 40, "k", 430);
    w.player.career.job = { ...worker.player.career.job! };
    return w;
  }, 60, (w, d) => (w.player.career.job!.day = d));
  assert.ok(kavurucu(noon, dayOf(minuteOf(noon))));
  shows("yaya", (seed) => life(seed, 40), 1500);
});
test("by somebody's hand: whoever is not forgiven, whoever's corner it was, whoever is owed, whoever counts one in the yard, whoever was promised", () => {
  const foe = shows("husumet", (seed) => life(seed, 30), 600, (w) => (w.npcs.find((n) => n.id === "cemo")!.rel.player = -80));
  const was = foe.npcs.find((n) => n.id === "cemo")!.rel.player!;
  take(foe, 0);
  assert.ok(foe.npcs.find((n) => n.id === "cemo")!.rel.player! > was + 20, "three glasses under a plane tree");
  const corner = shows("tayfa", (seed) => life(seed, 30), 400, (w) => {
    w.turf.carsi.who = "sen";
    Object.assign(w.rivals.keten, { men: 5, kin: 95, sulh: 0 });
  });
  take(corner, 0);
  assert.ok(corner.rivals.keten.kin < 80 && corner.rivals.keten.sulh > minuteOf(corner));
  const owed = shows("tefeci", (seed) => life(seed, 30), 20, (w) => (w.player.golge = { ...(w.player.golge ?? {}), sabri: { left: 600, miss: 2, asked: 0 }, rehin: [], kirli: 0 } as never));
  const purse = owed.player.money + owed.player.fin.bank;
  take(owed, 0);
  assert.ok(Math.abs(purse - owed.player.money - owed.player.fin.bank - 300) < 1 && owed.player.golge!.sabri!.left === 300 && owed.player.golge!.sabri!.miss === 0);
  const inside = shows("cezaevi", (seed) => life(seed, 30), 200, (w) => {
    w.player.held = "cezaevi";
    w.player.sleepUntil = minuteOf(w) + 90 * DAY;
    w.player.kogus = { m0: 0, days: 90, iyi: 30, aga: -5, kantin: 0, gun: "volta", next: 1e9, had: ["ilk"], usta: 0 };
  });
  take(inside, 0);
  assert.equal(inside.player.held, "cezaevi", "it is settled where it is");
  const word = shows("soz", (seed) => life(seed, 30), 300, (w) => (omurOf(w).f.soz = dayOf(minuteOf(w))));
  assert.match(take(word, 0), /Elini sıktı/);
  // and nobody is asked about a word that was never given: least of all somebody who has been here for a month
  for (let seed = 1; seed <= 120; seed++) {
    const w = life(seed, 30, "k", 0);
    for (let d = 14; d < 75; d++) fateMinute(w, at(w, d, hm(5, 50)));
    assert.ok(omurOf(w).f["son:soz"] === undefined && !omurOf(w).acik.some((q) => q.k === "soz"), `${seed}: ${JSON.stringify(omurOf(w).acik)}`);
  }
});
test("a glass before the wheel, a night without sleep, a helmet on a shelf, a strap behind the seat: asked with the key in the hand", () => {
  const ride = (k: string, set: (w: World) => void = () => {}): World => {
    const w = life(7, 30, "k", 200, hm(20));
    w.player.licence = { st: 3, at: 0 };
    w.player.cars = [makeWheels(w, k, 30, 24.5, "own", { tax: 1e9 })];
    w.player.x = 30;
    w.player.y = 24.5;
    set(w);
    mount(w, w.player.cars[0].id);
    return w;
  };
  const drunk = ride("araba", (w) => (w.player.body.alkol = 40));
  assert.equal(drunk.player.career.at!.id, "alkollu");
  take(drunk, 0);
  assert.equal(drunk.player.on, null, "the key stays where it is");
  assert.equal(ride("araba", (w) => (w.player.energy = 6)).player.career.at!.id, "uykusuz");
  const bare = ride("scooter");
  assert.equal(bare.player.career.at!.id, "kask");
  take(bare, 0);
  assert.equal(omurOf(bare).f.kask, 1);
  assert.ok(bare.player.on !== null, "and off it goes");
  const strap = ride("araba");
  assert.equal(strap.player.career.at!.id, "kemer");
  take(strap, 1);
  assert.ok(!omurOf(strap).f.kemer);
  // the wall decides: into it at full speed, a few hundred times
  const crash = (k: string, helmet: boolean, alkol: number, seeds: number): Record<string, number> => {
    const out: Record<string, number> = {};
    for (let seed = 1; seed <= seeds; seed++) {
      const w = life(seed, 30, "k", 200, hm(20));
      w.player.licence = { st: 3, at: 0 };
      const c = makeWheels(w, k, 60, 24.6, "own", { tax: 1e9 });
      w.player.cars = [c];
      w.player.on = c.id;
      if (helmet) Object.assign(omurOf(w).f, { kask: 1, kemer: 1 });
      w.player.body.alkol = alkol;
      w.rng2 = seed * 7919;
      Object.assign(c, { v: k === "motor" ? 8.4 : 8, a: Math.PI / 2, y: 25.7 });
      w.player.mx = 0;
      w.player.my = 1;
      for (let i = 0; i < 20 && !w.player.career.at; i++) rideTick(w);
      const k2 = w.player.career.at?.id ?? "";
      out[k2] = (out[k2] ?? 0) + 1;
    }
    return out;
  };
  const no = crash("motor", false, 0, 300),
    yes = crash("motor", true, 0, 300),
    glass = crash("araba", false, 45, 300),
    belt = crash("araba", false, 0, 300);
  assert.ok(no.kask > 25, JSON.stringify(no));
  assert.equal(Object.keys(yes).join(), "", "with a helmet on, a wall is a wall");
  assert.ok(glass.alkollu > 15 && belt.kemer > 8, JSON.stringify([glass, belt]));
});
test("a chase that ends in a wall, and a gun on the belt when they get out of the car", () => {
  let wall = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const w = life(seed, 30, "k", 200, hm(20)),
      c = makeWheels(w, "araba", 60, 25.7, "own", { tax: 1e9, a: Math.PI / 2 });
    w.player.cars = [c];
    w.player.on = c.id;
    w.player.x = 60;
    w.player.y = 25.7;
    w.rng2 = seed * 104729;
    if (!pursue(w, "gaz")) continue;
    c.v = 8;
    w.player.my = 1;
    for (let i = 0; i < 20 && !w.player.career.at; i++) rideTick(w);
    if (w.player.career.at?.id === "kovalamaca") wall++;
  }
  assert.ok(wall > 8, `${wall}`);
  const w = life(3, 30, "k", 200, hm(20));
  Object.assign(w.player, { x: 60, y: 24.5 });
  w.player.inv.tabanca = 1;
  assert.ok(pursue(w, "gaz"));
  for (let i = 0; i < 4000 && !w.player.career.at; i++) {
    for (const u of w.chase!.units) Object.assign(u, { x: w.player.x + 0.4, y: w.player.y });
    w.tick++;
    chaseTick(w);
  }
  assert.equal(w.player.career.at?.id, "polis");
  assert.match(momentView(w)!.text, /Silahını yere bırak/);
  assert.match(take(w, 0), /Kelepçe/);
  assert.ok(!w.over && w.player.held && !w.player.inv.tabanca);
});
test("a blade and a gun: it is said before the last blow, and then there is still a telephone", () => {
  let blade = 0,
    gun = 0,
    told = 0;
  for (const armed of [2, 3]) for (let seed = 1; seed <= 60; seed++) {
    const w = life(seed, 30);
    w.rng = seed * 7907;
    w.player.rpg.attr.beden = 1;
    w.player.stats.saglik = 46;
    startFight(w, { name: "Biri", skill: 7, armed }, "kose", false);
    for (let i = 0; i < 40 && !w.fight!.done; i++) fightAct(w, "vur");
    if (w.fight!.log.some((l) => /daha kaldırmaz|tetik titremez/.test(l)) || w.fight!.dendi) told++;
    assert.equal(w.over, null, "nobody ends in the line of a fight");
    fightClose(w);
    const id = w.player.career.at?.id;
    if (id === "bicak") blade++;
    if (id === "silah") gun++;
    if (id) assert.ok(w.player.career.at!.what === "an" && momentView(w)!.ways.every((q) => q.sans! > 0 && q.sans! < 1));
  }
  assert.ok(blade > 8 && gun > 8 && told > 40, `${blade}, ${gun}, ${told}`);
});
test("what is taken: a word before the second, before two at once, before going back to it; and only then the question", () => {
  const w = life(3, 30);
  Object.assign(w.player.inv, { eroin: 9, amfetamin: 9 });
  w.player.body.high.eroin = 100;
  assert.match(consume(w, "eroin"), /bir daha bas/);
  assert.equal(w.player.inv.eroin, 9, "nothing has been taken yet");
  w.player.body.high = { amfetamin: 100 };
  omurOf(w).f = { koru: 0 };
  assert.match(consume(w, "eroin"), /başka bir şey var/);
  w.player.body.high = {};
  omurOf(w).f = { koru: 0 };
  Object.assign(w.player.body, { dep: { eroin: 60 }, last: { eroin: minuteOf(w) - 30 * DAY } });
  assert.match(consume(w, "eroin"), /Haftalardır almadın/);
  // and what comes of it, over many: the first time a ward, later on the question
  const seen: Record<string, number> = {};
  for (let seed = 1; seed <= 500; seed++) for (const how of ["doz", "karisim", "ara"] as const) {
    const v = life(seed, 30);
    v.rng = seed * 7927;
    v.rng2 = seed * 6007;
    v.player.inv.eroin = 60;
    omurOf(v).f.doz = 1;
    v.player.body.dep.eroin = 60;
    for (let i = 0; i < 24 && !v.player.career.at && !v.player.held; i++) {
      v.player.body.high = how === "karisim" ? { kokain: 100 } : {};
      v.player.body.last.eroin = minuteOf(v) - (how === "ara" ? 30 : 1) * DAY;
      omurOf(v).f["uyar:eroin"] = minuteOf(v);
      consume(v, "eroin");
    }
    assert.equal(v.over, null);
    const id = v.player.career.at?.id;
    if (id) {
      seen[id] = (seen[id] ?? 0) + 1;
      assert.equal(id, how);
    }
  }
  assert.ok(seen.doz >= 1 && seen.karisim > 10 && seen.ara > 10, JSON.stringify(seen));
  // the first of them is a warning, never the question
  for (let seed = 1; seed <= 300; seed++) {
    const v = life(seed, 30);
    v.rng = seed;
    v.player.inv.eroin = 9;
    for (let i = 0; i < 9 && !v.player.held; i++) {
      v.player.body.high = {};
      consume(v, "eroin");
      assert.equal(v.player.career.at, null);
    }
  }
});
test("whoever stops drinking from one day to the next shakes; with a doctor it is a week in bed", () => {
  const w = shows("nobet", (seed) => {
    const v = life(seed, 45);
    v.player.body.dep.alkol = 80;
    v.player.body.last.alkol = minuteOf(v);
    return v;
  }, 6);
  assert.match(momentView(w)!.text, /tek damla yok/);
  take(w, 0);
  assert.equal(w.player.held, "hastane");
  assert.ok(w.player.body.dep.alkol < 40);
});
test("the sea: by day and calm it answers for itself; with waves, in the dark or after a glass it is asked about, and some are taken", () => {
  let calm = 0,
    rough = 0,
    lost = 0;
  assert.ok(!inSeason(560 * DAY) && inSeason(450 * DAY), "a quarter of the year");
  for (let seed = 1; seed <= 200; seed++) {
    const w = life(seed, 30, "k", 450, hm(15));
    w.rng2 = seed * 5171;
    assert.equal(seaView(w).groups.length, 1);
    seaAct(w, "yuz");
    if (!dalgali(w, minuteOf(w))) {
      calm++;
      assert.equal(w.player.held, "deniz");
      assert.equal(w.player.career.at, null);
      continue;
    }
    rough++;
    assert.equal(w.player.career.at!.id, "deniz");
    take(w, 2);
    if ((w.player.career.at as { what?: string } | null)?.what === "an") lost++;
    else assert.equal(w.player.held, "deniz");
  }
  assert.ok(calm > 120 && rough > 20 && lost >= 2 && lost < rough / 2, `${calm}, ${rough}, ${lost}`);
  const dry = life(3, 30, "k", 450, hm(23));
  seaAct(dry, "yuz");
  assert.equal(dry.player.career.at!.id, "deniz");
  take(dry, 0);
  assert.ok(!dry.player.held && !dry.over, "whoever stays on the steps gets wet feet");
});

// ---- the moment itself ------------------------------------------------------------------------------------------------------------------------------------------------
test("each of them can be come through and each of them can be the end; the wise way stands first and is the best one; what is shown is what is rolled", () => {
  for (const k of ALL) {
    if (k === "yas" || k === "kanser") continue;
    const d = OLUM[k],
      best = Math.max(...d.an.ways.map((q) => q[2]));
    assert.equal(d.an.ways[0][2], best, `${k}: the first way is the best`);
    let live = 0,
      dead = 0,
      hoped = 0;
    for (let seed = 1; seed <= 240; seed++) {
      const w = life(seed, 40),
        p = w.player,
        way = seed % d.an.ways.length;
      w.rng2 = seed * 7919 + ALL.indexOf(k);
      if (k === "cezaevi") {
        p.held = "cezaevi";
        p.sleepUntil = 1e9;
      }
      an(w, k);
      const v = momentView(w)!;
      assert.equal(v.title, "Can pazarı");
      assert.ok(ownToAnswer(p.career.at!), "nobody else answers this");
      hoped += v.ways[way].sans!;
      const said = momentAct(w, String(way));
      if (w.over) {
        dead++;
        assert.equal(said, w.over);
        assert.match(w.over, new RegExp(`40 yaşında ${d.den} hayatını kaybetti\\.`));
        assert.ok(w.over.endsWith(d.son));
        assert.equal(omurOf(w).oldu!.k, k);
        assert.equal(neden(w)[0], d.neden);
        const tick = w.tick;
        step(w);
        assert.equal(w.tick, tick, "a life that has ended does not go on");
      } else {
        live++;
        assert.ok(said.startsWith(d.an.ways[way][1]), said);
      }
    }
    assert.ok(live && dead, `${k}: ${live} lived, ${dead} did not`);
    assert.ok(Math.abs(live - hoped) < 28, `${k}: ${live} lived of ${hoped.toFixed(0)} hoped for`);
  }
});
test("months of a ward: a growth found early mostly goes, one that was not looked at mostly does not, and there is a season's notice", () => {
  const go = (seed: number, late: boolean): string => {
    const w = life(seed, 58);
    w.rng2 = seed * 7919;
    baslat(w, "kanser", minuteOf(w));
    for (let i = 0; i < 12 && !w.over; i++) {
      if (!days(w, 260)) return "none";
      const at = w.player.career.at!;
      if (at.id !== "kanser") {
        momentAct(w, quietWay(w));
        w.player.held = null;
        w.player.sleepUntil = 0;
        continue;
      }
      if (at.what === "zarf") {
        assert.match(momentView(w)!.title, /Zarf/);
        const said = momentAct(w, "0");
        return /Temiz/.test(said) ? "temiz" : w.player.care!.son ? "mevsim" : "?";
      }
      momentAct(w, late && at.what === "isaret" ? "1" : late ? String(TEDAVI.ways.length - 1) : "0");
    }
    return "?";
  };
  const early = Array.from({ length: 60 }, (_, i) => go(i + 1, false)),
    late = Array.from({ length: 60 }, (_, i) => go(i + 1, true));
  assert.ok(early.filter((q) => q === "temiz").length > 38, `${early.filter((q) => q === "temiz").length}`);
  assert.ok(late.filter((q) => q === "temiz").length < 22, `${late.filter((q) => q === "temiz").length}`);
  assert.ok(![...early, ...late].includes("?"));
  // the season ends in its own words, after an evening that is asked about
  const w = life(8, 60);
  omurOf(w).son = "kanser";
  w.player.care!.son = minuteOf(w) + 3 * DAY;
  w.player.care!.mevsim = [];
  let asked = 0;
  for (let d = 201; d < 210 && !w.over; d++) for (let t = 0; t < DAY && !w.over; t += 10) {
    const m = at(w, d, t);
    fateMinute(w, m);
    heirMinute(w, m);
    if (w.player.career.at?.id === "yas") {
      asked++;
      assert.ok(SON_AKSAM.ways.some((q) => q[1] === momentAct(w, "0")));
    } else w.player.career.at = null;
  }
  assert.equal(asked, 1);
  assert.match(w.over!, /kanserden/);
});
test("a doctor who looks sees what has not said a word yet; once a year from head to foot nearly always", () => {
  let found = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const w = life(seed, 55, "k", 203, hm(11));
    baslat(w, seed % 3 ? "kalp" : "kanser", minuteOf(w) + 60 * DAY);
    const said = clinicAct(w, "yillik");
    if (/hissetmemişsiniz|Küçükken gelmişsiniz/.test(said)) found++;
    if (seed % 3) assert.equal(omurOf(w).acik.length, 0);
    else assert.equal(omurOf(w).acik[0].adim, "tedavi");
  }
  assert.equal(found, 30);
});
test("on the way out of the ward it is said what it was; whoever ran from a lamp meets it again at the door", () => {
  const w = life(5, 40);
  for (let seed = 1; ; seed++) {
    w.rng2 = seed;
    an(w, "kovalamaca");
    momentAct(w, "0");
    if (!w.over) break;
    w.over = null;
  }
  assert.equal(w.player.held, "hastane");
  w.player.held = null;
  w.player.sleepUntil = 0;
  assert.match(taburcu(w), /Refakatçin üniformalı.*memur bekliyordu/s);
  assert.ok(w.player.held === "nezaret" || w.player.held === "tutuklu");
  assert.equal(taburcu(w), "", "once");
});

// ---- time let go by, and the choice ----------------------------------------------------------------------------------------------------------------------------------------
test("while the days are let go by nobody ends in a line they have not read: the clock stops, says why, and waits, whatever has been left to the character", () => {
  let ends = 0,
    stops = 0;
  for (let seed = 1; seed <= 14; seed++) {
    const w = life(seed, seed % 2 ? 78 : 52, seed % 3 ? "k" : "e", 200, hm(7));
    Object.assign(omurOf(w).a, { s: 1, m: 1, u: 0.6 });
    w.player.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile", "takvim"];
    w.player.routine.on = true;
    const pass = beginPass(w, minuteOf(w) + 60 * DAY);
    baslat(w, ALL[seed % 7], minuteOf(w) + 5 * DAY);
    for (let n = 0; minuteOf(w) < pass.to && !w.over && n < 400; n++) {
      const got = passMinute(w, pass);
      if (!got.length) {
        n--;
        continue;
      }
      const at = w.player.career.at;
      if (at?.k === "can") {
        stops++;
        assert.ok(got.some((q) => q.k === "can" && q.ask && q.text.includes(momentView(w)!.text.slice(0, 40))), "it is on the card");
        assert.equal(got[0].k, "can", "and on top of it");
        momentAct(w, "1");
        if (w.over) ends++;
      } else if (at) momentAct(w, quietWay(w));
      w.fight = null;
      if (!w.over) resumePass(w, pass);
    }
    if (w.over) assert.ok(omurOf(w).oldu, "and if it is over, it was asked");
    endPass(w);
  }
  assert.ok(stops >= 12, `${stops} stops, ${ends} ends`);
});
test("only years: with that chosen a danger ends on a ward, and the table's own season is all there is", () => {
  for (const k of ALL) {
    if (k === "yas") continue;
    for (let seed = 1; seed <= 12; seed++) {
      const w = life(seed, 40);
      omurOf(w).ayar = "yasli";
      w.rng2 = seed * 31;
      an(w, k);
      const v = momentView(w)!;
      assert.ok(v.ways.every((q) => q.sans === undefined));
      momentAct(w, String(v.ways.length - 1));
      assert.equal(w.over, null, k);
    }
  }
  const w = life(3, 80),
    real = lastOdds(w, 80);
  omurOf(w).ayar = "yasli";
  assert.ok(lastOdds(w, 80) > real, "what illness does not take, age does");
  assert.equal(lastOdds(w, 73.99), 0);
});
test("a life from before all this opens, is not judged for years it cannot show, and nobody ends in its first fortnight", () => {
  for (let seed = 1; seed <= 25; seed++) {
    const w = life(seed, 90, "e");
    delete w.player.omur;
    w.player.stats.saglik = 14;
    w.player.body.dep = { sigara: 100, alkol: 100, eroin: 100 };
    w.player.body.last.alkol = minuteOf(w);
    const v = decodeSave(encodeSave(w));
    for (let d = 0; d < 14; d++) for (const t of [hm(5, 50), hm(12), hm(19)]) {
      fateMinute(v, at(v, 201 + d, t));
      assert.ok(!v.over && !v.player.career.at, `${seed}: day ${d}`);
    }
    const back = decodeSave(encodeSave(v));
    assert.deepEqual(back.player.omur, v.player.omur, "and is kept as it was written");
  }
});
test("the same life lived the same way ends the same way", () => {
  for (const yol of YOLLAR) {
    const a = omur(7, yol),
      b = omur(7, yol);
    assert.deepEqual(a, b);
  }
});
test("careful lives are longer than the country's, ordinary ones like it, those of the needle and the corner clearly shorter; next to nothing comes unannounced", () => {
  const table = (tablo(25, "k") + tablo(25, "e")) / 2,
    l = Object.fromEntries(YOLLAR.map((y) => [y, Array.from({ length: 60 }, (_, i) => omur(i + 1, y))])),
    mean = (y: string): number => ozet(l[y].map((q) => q.yas)).ort;
  assert.ok(mean("dikkatli") > table + 3 && mean("dikkatli") < 93, `dikkatli ${mean("dikkatli")} against ${table}`);
  assert.ok(Math.abs(mean("siradan") - table) < 5, `siradan ${mean("siradan")}`);
  assert.ok(mean("bagimli") < table - 20 && mean("suclu") < table - 18, `bagimli ${mean("bagimli")}, suclu ${mean("suclu")}`);
  assert.ok(ozet(l.siradan.map((q) => q.yas)).p10 < 72, "not everybody sees seventy-four");
  assert.ok(l.dikkatli.some((q) => q.k !== "yas"), "now and then it is somebody who did everything right");
  const all = YOLLAR.flatMap((y) => l[y]);
  assert.ok(all.filter((q) => !q.warned).length / all.length < 0.06, "said beforehand, nineteen times out of twenty");
});

// ---- the others -------------------------------------------------------------------------------------------------------------------------------------------------------------
test("neighbours go by the same table at any age, leave a gap, a name and a few people who were close; what was between them and the player is put down", () => {
  let early = 0,
    all = 0,
    gap = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const w = life(seed, 30, "k", 1, hm(10, 10));
    for (let y = 0; y < 30; y++) for (let d = 0; d < 366; d += 3) {
      const m = at(w, y * 365 + d + 1, hm(10, 10)),
        was = w.folk?.log.length ?? 0;
      comersMinute(w, m);
      const got = w.folk!.log.slice(was).find((q) => q.k === "cenaze");
      if (got) {
        all++;
        const text = momentView(w)?.text ?? "";
        assert.ok(text.length > 20 && !/[{}]|undefined/.test(text), text);
        const n = w.npcs.find((q) => q.id === got.a)!;
        if ((n.hurt ?? 0) > m + 10 * DAY) gap++;
        if (/durmuş|kalkmamış|hastaneden|bere takıyordu|çarpmışlar|kaza yapmış|düşmüş|devrilmiş|vurmuşlar|kalmış/.test(text)) early++;
      }
      w.player.career.at = null;
    }
  }
  const perYear = all / 24 / 30;
  assert.ok(perYear > 0.25 && perYear < 1.3, `${perYear.toFixed(2)} a year in a street of forty-nine`);
  assert.ok(early > all * 0.15, `${early} of ${all} before their time`);
  assert.equal(gap, all, "nobody stands behind that counter for a while");
  const w = life(3, 30),
    n = w.npcs.find((q) => q.id === "kamil")!;
  assert.ok(npcEcel(w, n) > 0.0005 && npcEcel(w, n) < 0.004);
  n.age = 80;
  assert.equal(npcNeden(w, n, 0), "");
  w.player.crew.hands = [{ id: "kamil", sadik: 60, ucret: 100, job: "bos", turf: "", since: 0, usta: 0, out: 0, why: "", borc: 0, goz: 0 }];
  w.player.errand = { from: "zeki", to: "kamil", what: "paket", pay: 5, due: 1e9 };
  untie(w, "kamil", minuteOf(w));
  assert.ok(!w.player.crew.hands.length && !w.player.errand);
});
test("the other half too, young or old: a telephone, and children who stay; never while a child is on its way", () => {
  let gone = 0;
  for (let seed = 1; seed <= 400 && gone < 3; seed++) {
    const w = life(seed, 40, "k", 1, hm(10, 10));
    Object.assign(w.player.love, { who: "cemo", stage: 4, since: 0, huzur: 80 });
    w.player.love.kids = [makeKid(w, minuteOf(w) - 5 * 365 * DAY, "cemo", "Ege")];
    for (let y = 0; y < 14 && w.player.love.who; y++) for (let d = 0; d < 366 && w.player.love.who; d += 3) {
      const day = y * 365 + d + 1;
      w.player.love.expecting = y === 3 ? 1e9 : 0;
      comersMinute(w, at(w, day, hm(10, 10)));
      if (w.folk!.log.at(-1)?.a === "cemo" && w.folk!.log.at(-1)?.k === "cenaze") {
        assert.notEqual(y, 3);
        gone++;
        const v = momentView(w)!;
        assert.equal(v.title, "Telefon");
        assert.match(v.text, /oturmanı istedi/);
        assert.equal(w.player.love.stage, 0);
        const k = w.player.love.kids[0];
        assert.ok(k.f.oksuz && k.kimde === "sende" && w.player.love.kids.length === 1);
        momentAct(w, "0");
      }
      w.player.career.at = null;
    }
  }
  assert.equal(gone, 3);
});
test("a chief is found one night by somebody who was looking for him; his corners are nobody's", () => {
  let n = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const w = life(seed, 30);
    for (let d = 400; d < 400 + 365 * 10; d++) {
      const was = w.rivals.keten.men;
      w.rivals.keten.men = 5;
      w.turf.degirmen.who = "keten";
      chiefGone(w, at(w, d, hm(5, 50)));
      if (!w.rivals.keten.men && was) {
        n++;
        assert.equal(w.turf.degirmen.who, "");
        assert.ok(w.feed.some((q) => /Keten Necmi/.test(q.text)));
        break;
      }
    }
  }
  assert.ok(n > 4 && n < 28, `${n} of 40 in ten years`);
});

// ---- the words ---------------------------------------------------------------------------------------------------------------------------------------------------------------
test("the words: every one of them is there, none teaches anything, none is about a will to die, no child is in it", () => {
  const all = JSON.stringify([OLUM, TEDAVI, SON_AKSAM]);
  assert.equal(ALL.length, 33);
  assert.doesNotMatch(all, /undefined|\{(?!")[^"]*\}|—/);
  assert.doesNotMatch(all, /intihar|canına kıy|ölmek istiyor|yaşamak istemiyor|kendini öldür/i);
  assert.doesNotMatch(all, /\b(miligram|mg|gram|doz(u|unu)? (artır|azalt)|damar(dan)?|enjek|şırınga|folyo)\b/i);
  assert.doesNotMatch(all, /çocuğun(uz)? (öl|kay)|bebek/i);
  for (const k of ALL) {
    const d = OLUM[k];
    if (k === "yas") continue;
    assert.ok(d.ad && d.den && d.son && d.neden && d.cik && d.an.ways.length >= 2, k);
    for (const q of [...d.isaret, d.an]) {
      assert.ok(q.text.length > 25 && q.text.length < 230, `${k}: ${q.text.length}`);
      for (const [label, said] of q.ways) assert.ok(label.length <= 44 && said.length > 8 && said.length < 170, `${k}: ${label}`);
    }
    // what is wise stands first
    for (const q of d.isaret) assert.equal(Math.max(...q.ways.map((x) => x[2])), q.ways[0][2], k);
  }
  const w = life(3, 44);
  an(w, "kalp");
  w.rng2 = 1;
  while (!w.over) {
    momentAct(w, "2");
    if (!w.over) {
      w.player.held = null;
      an(w, "kalp");
    }
  }
  assert.match(legendOf(w).lines.join(" "), /44 yaşında, kalp krizi/);
});
void [canAct, canView, careMinute, sansOf, sor, yasPay, ageOf, YEAR];
