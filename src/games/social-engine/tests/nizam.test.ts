import test from "node:test";
import assert from "node:assert/strict";
import type { Hand, World } from "../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { agenda } from "../sim/time/agenda.ts";
import { momentAct, momentView, ownToAnswer, quietWay } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { cornerView, setJob } from "../sim/crime/crew.ts";
import { crimeMinute } from "../sim/crime/crime.ts";
import { step } from "../sim/engine.ts";
import { startFight } from "../sim/crime/fight.ts";
import { remember } from "../sim/people/memory.ts";
import { TABLE, besideOptions, cornerMore, cornerMoreAct, giveUpTable, inChair, nick, nizamDates, nizamMinute, nizamOf, seat, sitDown, standing, tableNow, titleOf } from "../sim/crime/nizam.ts";
import { answer } from "../sim/phone.ts";
import { findTarget, talkChoose, talkStart } from "../sim/player.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { makeWheels, mount } from "../sim/street/wheels.ts";
import { yearWhy } from "../sim/time/years.ts";
import { isOpen } from "../world/map.ts";
import { ADAM, HUSUMET, LAKAP, LAKAP_SAID, MASA, ORGUT, RANKS, RICA, ROLES, TEMIZ, TEMIZ_SAID, TOREN, YAN, type Tale } from "../world/crime/nizam.ts";
import { TURFS, turfDef } from "../world/crime/turf.ts";

const at = (day: number, tod: number): number => day * DAY + tod;
const hand = (id: string, more: Partial<Hand> = {}): Hand => ({ id, sadik: 60, ucret: 120, job: "bos", turf: "carsi", since: 0, usta: 2, out: 0, why: "", borc: 0, goz: 0, ...more });
function life(racon = 0, seed = 5, m = at(41, hm(12))): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  w.tick = (m - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 3000, hunger: 10, energy: 90 });
  p.fin.bank = 3000;
  p.law.racon = racon;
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
type Pick = (w: World) => string;
const best: Pick = (w) => [...momentView(w)!.ways].sort((a, b) => (b.chance ?? 0.62) - (a.chance ?? 0.62))[0].id;
/** This part of the world alone, every five minutes of so many days; whatever comes up is answered. */
function days(w: World, n: number, pick: Pick | null = quietWay, each?: (m: number) => void): string[] {
  const met: string[] = [],
    from = minuteOf(w);
  if (w.player.nizam) w.player.nizam.f.adyok = 1e12; // what the street calls them is another matter (ad.test.ts)
  for (let m = from - (from % 5) + 5; m <= from + n * DAY; m += 5) {
    go(w, m);
    nizamMinute(w, m);
    each?.(m);
    const a = w.player.career.at;
    if (a?.k === "nizam" && pick) {
      met.push(`${a.id.split(":")[0]}:${a.what}`);
      const v = momentView(w)!;
      assert.ok(v.ways.length >= 1 && v.text.length > 20, a.what);
      assert.doesNotMatch([v.text, v.title, v.who.name, ...v.ways.map((q) => q.label)].join(" "), /[{}]|undefined|NaN/, `${a.id} ${a.what}`);
      const said = momentAct(w, pick(w));
      assert.ok(said.length > 5 && !/[{}]|undefined|NaN/.test(said), said);
      assert.notEqual(w.player.career.at, a);
      if (w.fight) w.fight = null;
    }
  }
  return met;
}

test("a name grows one step at a time, with an evening for each; and it can shrink", () => {
  for (const sex of ["e", "k"] as const) {
    const w = life(70);
    w.player.bio.sex = sex;
    const met = days(w, 5).filter((q) => q.startsWith("toren"));
    assert.deepEqual(met, ["toren:selam", "toren:delikanli", "toren:agabey", "toren:reis"], "four evenings one after another, and never two in one");
    assert.equal(titleOf(w.player), RANKS[3][sex]);
    assert.equal(standing(w)!.title, RANKS[3][sex]);
    assert.match(standing(w)!.next, sex === "e" ? /^Baba/ : /^Ana/);
    w.player.law.racon = 14;
    days(w, 4);
    assert.equal(w.player.nizam!.unvan, 1, "whoever lets it go is called by their name again");
  }
  // a life in which nobody has heard of one keeps nothing of all this
  const w = life(3);
  days(w, 20);
  assert.equal(w.player.nizam, undefined);
});

test("what each step brings is felt: the dark street, the raid that is told of, the price, the file that cools slower", () => {
  const cool = (unvan: number): number => {
    const w = life(80);
    nizamOf(w).unvan = unvan;
    w.player.law.heat = 60;
    for (let m = minuteOf(w); m < minuteOf(w) + 1; m++) for (let i = 0; i < 600; i++) crimeMinute(w, m + i);
    return 60 - w.player.law.heat;
  };
  const [a, b] = [cool(0), cool(4)];
  assert.ok(b < a * 0.85 && b > a * 0.7, `${a.toFixed(2)} against ${b.toFixed(2)}`);
  // the last one costs: a table for whoever comes, every Sunday
  const w = life(95);
  nizamOf(w).unvan = 5;
  nizamOf(w).rica.next = 1e9;
  const had = w.player.money + w.player.fin.bank;
  days(w, 7);
  assert.equal(had - w.player.money - w.player.fin.bank, 120);
});

test("four chairs: one to a person, one person to a chair, and each of them is of use", () => {
  const w = life(40),
    p = w.player;
  p.crew.hands = [hand("ferhat"), hand("burak", { since: -90 * DAY }), hand("emre", { since: -10 * DAY })];
  assert.match(seat(w, "ferhat", "sag"), /Sağ kolun mu/);
  seat(w, "ferhat", "sofor");
  assert.deepEqual(nizamOf(w).rol, { sofor: "ferhat" }, "nobody sits on two");
  seat(w, "emre", "sofor");
  assert.deepEqual(nizamOf(w).rol, { sofor: "emre" });
  assert.equal(inChair(w, "sofor")?.id, "emre");
  p.crew.hands[2].out = minuteOf(w) + DAY;
  assert.equal(inChair(w, "sofor"), null, "somebody in bed drives nobody");
  const was = p.crew.hands[2].sadik;
  seat(w, "emre", "sofor");
  assert.ok(!nizamOf(w).rol.sofor && p.crew.hands[2].sadik < was, "and a chair taken away is felt");
  // a name is given once with joy, and changed for nothing
  const before = p.crew.hands[0].sadik;
  const said = nick(w, "ferhat");
  assert.ok(LAKAP.ferhat.some((l) => said.includes(l)));
  nick(w, "ferhat");
  assert.equal(p.crew.hands[0].sadik, before + 5);
  // whoever leaves takes no chair along
  seat(w, "burak", "katip");
  p.crew.hands = p.crew.hands.filter((h) => h.id !== "burak");
  days(w, 1);
  assert.deepEqual(nizamOf(w).rol, {});
  assert.equal(new Set(Object.values(ROLES).map((r) => r.name)).size, 4);
});

test("those who stand beside one have a life: something every week or so, and never the same twice in a season", () => {
  const met = new Set<string>();
  for (let seed = 1; seed <= 24; seed++) {
    const w = life(8, seed),
      p = w.player;
    p.crew.hands = ["ferhat", "emre", "baris", "erkan", "burak"].slice(seed % 3).map((id, i) => hand(id, { since: at(41 - 100 + i * 20, 0), job: i % 2 ? "nobet" : "bos" }));
    p.crew.kasa = 5000;
    if (seed % 5) nizamOf(w).rol.sag = p.crew.hands.at(-1)!.id;
    if (seed % 4 === 0) Object.assign(p.crew.hands[0], { out: minuteOf(w) + 9 * DAY, why: seed % 8 ? "yara" : "icerde" });
    const l = days(w, 90, seed % 2 ? quietWay : best, () => {
      for (const h of p.crew.hands) if (h.out && h.out <= minuteOf(w)) Object.assign(h, { out: 0, why: "" });
    }).filter((q) => q.startsWith("adam"));
    assert.ok(l.length >= 7 && l.length <= 18, `${l.length} in three months`);
    for (const q of l) met.add(q.slice(5));
  }
  assert.deepEqual(ADAM.map((t) => t.id).filter((id) => !met.has(id) && id !== "dogum"), []);
});

test("whoever has a trouble knocks, the oftener the better one is known; everything written is brought sooner or later", () => {
  const count = (racon: number, unvan: number): number => {
    let n = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const w = life(racon, seed);
      nizamOf(w).unvan = unvan;
      n += days(w, 120).filter((q) => q.startsWith("rica")).length;
    }
    return n / 6;
  };
  const [a, b, c] = [count(14, 1), count(50, 3), count(95, 5)];
  assert.ok(a >= 6 && b > a && c > b && c < 26, `${a}, ${b}, ${c} in four months`);
  const met = new Set<string>();
  for (let seed = 1; seed <= 8; seed++) {
    const w = life(95, seed);
    nizamOf(w).unvan = 5;
    w.player.crew.hands = [hand("ferhat")];
    w.player.money = 1e5;
    for (const q of days(w, 200, seed % 2 ? best : quietWay)) met.add(q);
  }
  assert.deepEqual(RICA.map((t) => t.id).filter((id) => !met.has(`rica:${id}`)), []);
});

test("the other side's table: a word is given, kept, called upon, and broken", () => {
  const w = life(32),
    p = w.player;
  nizamOf(w).unvan = 2;
  nizamOf(w).rica.next = 1e9;
  p.crew.hands = [hand("ferhat")];
  nizamOf(w).adam.next = 1e9;
  // at their corner, in the evening
  const c = turfDef("degirmen").corner;
  Object.assign(p, { x: c[0], y: c[1] });
  go(w, at(41, hm(20)));
  assert.ok(serviceView(w, "kose").groups.some((g) => g.actions.some((a) => a.id === "masaya" && !a.off)));
  assert.match(serviceAct(w, "kose", "masaya", 0), /Söylerim/);
  const q = nizamOf(w).masa!;
  assert.equal(q.m, at(42, hm(21)));
  assert.ok(nizamDates(w).some((d) => d.id === "masa") && agenda(w, 5).some((d) => /ile masa/.test(d.title)));
  // whoever does not come has been waited for
  const v = structuredClone(w);
  days(v, 2);
  assert.ok(!v.player.nizam!.masa && v.rivals.keten.kin >= 10);
  // whoever comes sits down
  days(w, 1);
  go(w, at(42, hm(20, 50)));
  Object.assign(p, { x: TABLE.x, y: TABLE.y });
  assert.match(tableNow(w)!.label, /Keten Necmi/);
  assert.equal(findTarget(w)?.id, "masa");
  sitDown(w);
  assert.ok(ownToAnswer(p.career.at!), "nobody else sits there for one");
  assert.equal(momentView(w)!.ways.length, 4);
  p.rpg.attr.maske = 10;
  for (let i = 0; i < 60 && !nizamOf(w).soz.keten; i++) {
    p.career.at = { k: "nizam", id: "masa:keten", m: minuteOf(w), what: "masa" };
    momentAct(w, "1");
  }
  assert.equal(nizamOf(w).soz.keten.k, "ittifak");
  assert.ok(w.rivals.keten.sulh > minuteOf(w) + 50 * DAY && w.rivals.bulut.kin > 0);
  // they call; whoever does not come twice has no ally any more
  nizamOf(w).soz.keten.cagri = minuteOf(w);
  const l = days(w, 45, () => "2");
  assert.deepEqual(l, ["masa:cagri", "masa:cagri"]);
  assert.ok(!nizamOf(w).soz.keten && nizamOf(w).kirik.keten === 1 && w.rivals.keten.kin >= 25);
  assert.ok(dayOf(minuteOf(w)) - p.omur!.f.soz < 45, "and it is not forgotten for two months (sim/body/fate.ts)");
  // and a peace that is broken with somebody's fists is broken for everybody to hear
  p.career.at = { k: "nizam", id: "masa:keten", m: minuteOf(w), what: "masa" };
  momentAct(w, "2");
  assert.equal(nizamOf(w).soz.keten.k, "sinir");
  setJob(w, "ferhat", "baski", "degirmen");
  const racon = p.law.racon;
  days(w, 1);
  assert.ok(!nizamOf(w).soz.keten && nizamOf(w).kirik.keten === 2 && p.law.racon < racon);
  assert.ok(p.phone.msgs.some((x) => x.from === "keten" && MASA.bozuldu.includes(x.text)));
  go(w, at(200, hm(20)));
  Object.assign(p, { x: c[0], y: c[1] });
  assert.match(cornerMore(w)[0].actions.find((a) => a.id === "masaya")!.off!, /iki kere/);
});

test("an invitation is a message, and either answer to it is one", () => {
  let asked = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const w = life(72, seed);
    nizamOf(w).unvan = 4;
    nizamOf(w).rica.next = 1e9;
    days(w, 40, null, () => {
      const q = w.player.phone.msgs.find((x) => x.kind === "masa" && !x.mine);
      if (q && !nizamOf(w).masa) {
        asked++;
        answer(w, q.id, asked % 2 ? "gel" : "yok");
        if (asked % 2) assert.ok(nizamOf(w).masa);
      }
      w.player.career.at = null;
    });
  }
  assert.ok(asked >= 6, `${asked} invitations in 8 × 40 days`);
});

test("a quarrel: somebody who went over is looked for, somebody who was knocked down has uncles; it can be paid off, and it can come out of a doorway", () => {
  const w = life(5),
    p = w.player;
  p.crew.f["ihanet:burak"] = minuteOf(w) - DAY;
  p.crew.f["hesap:burak"] = 0;
  const l = days(w, 6, () => "2");
  assert.deepEqual(l, ["husum:sen"]);
  assert.deepEqual(nizamOf(w).husum, [], "let go of, and gone");
  assert.equal(p.crew.f["hesap:burak"], 1);
  // the other way round, in some of the lives in which somebody was hit
  let came = 0,
    out = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const v = life(5, seed),
      n = v.npcs.find((q) => q.id === "okan")!;
    remember(v, n, "dovdu", -8);
    const met = days(v, 7, (x) => {
      assert.ok(ownToAnswer(x.player.career.at!));
      return "2";
    });
    if (!met.length) continue;
    came++;
    assert.deepEqual(met, ["husum:aile"]);
    assert.ok(nizamOf(v).husum[0].hot);
    // out at night, on the street
    let c: [number, number] = [30, 12];
    for (let x = 24; x < 40; x++) if (isOpen(x, 25)) c = [x + 0.5, 25.5];
    Object.assign(v.player, { x: c[0], y: c[1], energy: 90 });
    days(v, 5, null, () => {
      if (v.fight) {
        out++;
        assert.equal(v.fight.why, "husumet");
        v.fight = null;
      }
    });
    // and paid off
    nizamOf(v).husum[0].next = minuteOf(v);
    days(v, 2, () => "0");
    assert.deepEqual(nizamOf(v).husum, []);
  }
  assert.ok(came >= 4 && came <= 15 && out === came, `${came} families, ${out} doorways`);
});

test("beside somebody else's stove: in, up, and out again; and the road away is eight Thursdays long", () => {
  const w = life(8),
    p = w.player,
    c = turfDef("degirmen").corner;
  Object.assign(p, { x: c[0], y: c[1] });
  go(w, at(41, hm(20)));
  assert.equal(cornerMoreAct(w, "yanina"), "");
  momentAct(w, "0");
  const o = nizamOf(w).orgut!;
  assert.deepEqual([o.by, o.rung], ["keten", 0]);
  assert.match(cornerView(w).title, /köşesi/);
  const had = p.money + p.fin.bank,
    // the way that brings the most in there
    loyal: Pick = (x) => {
      const id = x.player.career.at!.what!,
        t = [...ORGUT.isler, ...ORGUT.yuksel].find((q) => q.id === id) ?? { ways: Array.from({ length: 4 }, () => ["", null, "", ""] as [string, null, string, string]) },
        g = (i: number): number => Number(/(?:^| )g(-?\d+)/.exec(t.ways[i][3])?.[1] ?? 0) * (t.ways[i][1] ? 0.5 : 1) + (t.ways[i][3].includes("!yukseldi") ? 50 : 0);
      return momentView(x)!.ways.map((q) => q.id).sort((a, b) => g(Number(b)) - g(Number(a)))[0];
    };
  let rungs = 0;
  days(w, 110, loyal, () => {
    rungs = Math.max(rungs, nizamOf(w).orgut?.rung ?? 0);
    p.stats.saglik = 90;
  });
  assert.equal(rungs, 2, "a season and a half to the right hand");
  const wage = (p.money + p.fin.bank - had) / 110;
  assert.ok(wage > 25 && wage < 75, `₺${wage.toFixed(0)} a day`);
  assert.equal(p.crew.hands.length, 0);
  // out by the door: with money, with a last job, or by simply getting up
  for (const way of ["0", "1", "2"]) {
    const v = structuredClone(w),
      q = v.player;
    go(v, at(dayOf(minuteOf(v)) + 1, hm(20)));
    Object.assign(q, { x: c[0], y: c[1], money: 2000 });
    q.career.at = null;
    assert.equal(cornerMoreAct(v, "ayril"), "");
    const before = q.money + (q.golge?.kirli ?? 0);
    momentAct(v, way);
    assert.equal(nizamOf(v).orgut, null);
    if (way === "0") assert.equal(before - q.money - (q.golge?.kirli ?? 0), 600);
    if (way === "2") assert.ok(v.rivals.keten.kin >= 50 && nizamOf(v).f.pusu);
    q.law.sabika = 2;
    q.law.charges = [{ k: "harac", m: 0, proof: 0.6 }];
    nizamOf(v).temiz!.ch = 1;
    nizamOf(v).f = {};
    const met = days(v, 70, (x) => (x.player.career.at!.what === "telefon" ? "0" : quietWay(x))).filter((s) => s.startsWith("temiz"));
    assert.deepEqual(met.map((s) => s.slice(6)), TEMIZ.map((t) => t.id));
    assert.equal(nizamOf(v).temiz, null);
    assert.equal(q.law.sabika, 1);
    assert.ok(q.law.charges[0].proof <= 0.3 + 1e-9);
  }
  // one night more, and the weeks are counted from the beginning
  const v = life(8);
  nizamOf(v).temiz = { m0: 0, n: 1, next: at(41, hm(19)), by: "", ch: 0 };
  while (dowOf(minuteOf(v)) !== 3) go(v, minuteOf(v) + DAY);
  nizamOf(v).temiz!.next = minuteOf(v) + 420;
  days(v, 1, () => "1");
  assert.equal(nizamOf(v).temiz!.n, 0);
});

test("one's own table can be got up from as well: the box is shared out, the corners are nobody's, and nobody is an enemy for it", () => {
  const w = life(45),
    p = w.player;
  p.crew.hands = [hand("ferhat"), hand("baris")];
  p.crew.kasa = 900;
  for (const t of TURFS.slice(0, 2)) w.turf[t.id] = { who: "sen", grip: 60 };
  p.law.rackets = { riza: 1 };
  assert.equal(giveUpTable(w), "");
  assert.ok(ownToAnswer(p.career.at!));
  const n = w.npcs.find((q) => q.id === "ferhat")!,
    had = n.money;
  assert.equal(quietWay(w), "1", "nobody but the player gets up from it");
  momentAct(w, "0");
  assert.equal(n.money - had, 450);
  assert.deepEqual([p.crew.hands.length, p.crew.kasa, Object.keys(p.law.rackets).length], [0, 0, 0]);
  assert.ok(TURFS.every((t) => w.turf[t.id].who !== "sen"));
  assert.ok(nizamOf(w).temiz && p.phone.msgs.some((q) => q.text === TEMIZ_SAID.basla));
});

test("somebody comes along: a step or two behind, into the car and out of it, and home when it is late or when they have seen something", () => {
  let walked = 0,
    said = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const w = life(5, seed, at(41, hm(17))),
      p = w.player;
    for (let i = 0; i < 40 * TPM; i++) {
      step(w);
      p.career.at = null;
    }
    const n = w.npcs.find((q) => q.hidden === null && q.act.type !== "work" && !q.job?.route && q.hunger < 50 && isOpen(Math.floor(q.x), Math.floor(q.y + 1.2)));
    if (!n) continue;
    n.rel.player = 95;
    Object.assign(p, { x: n.x, y: n.y + 1.1, sleepUntil: 0, held: null });
    talkStart(w, n.id);
    if (!besideOptions(w, n).length || !w.convo?.opts.some((o) => o.id === "yan:gel")) continue;
    assert.ok(talkChoose(w, "yan:gel"));
    if (!p.nizam?.yan) continue;
    w.convo = null;
    walked++;
    // a walk along the quay road
    let far = 0;
    for (let i = 0; i < 60 * TPM && p.nizam!.yan; i++) {
      p.mx = Math.sin(i / 160) > 0 ? 1 : -1;
      p.my = 0;
      p.run = i % 400 < 120;
      p.energy = 90;
      step(w);
      p.career.at = null;
      if (w.convo) w.convo = null;
      far = Math.max(far, Math.hypot(n.x - p.x, n.y - p.y));
    }
    assert.ok(far < 9.01, `${n.id} was ${far.toFixed(1)} cells behind`);
    if (w.feed.some((f) => Object.values(YAN).flat().some((t) => f.text === t.replaceAll("{ad}", n.title)))) said++;
    if (!p.nizam!.yan) continue;
    p.licence = { st: 3, at: 0 };
    p.cars = [makeWheels(w, "araba", p.x, p.y, "own", { tax: 1e9 })];
    p.mx = 0;
    mount(w, p.cars[0].id);
    for (let i = 0; i < 5; i++) step(w);
    if (p.on !== null) assert.equal(n.hidden, "yan");
    p.on = null;
    for (let i = 0; i < 5; i++) step(w);
    assert.equal(n.hidden, null);
    p.nizam!.yan!.m0 -= 60;
    const rel = n.rel.player!;
    p.law.charges.push({ k: "yankesici", m: minuteOf(w), proof: 0.4 });
    for (let i = 0; i < 2 * TPM; i++) step(w);
    assert.ok(!p.nizam!.yan && n.rel.player! < rel, "they have not seen it, they say, and go home");
  }
  assert.ok(walked >= 3 && said >= 2, `${walked} walks, something said on ${said} of them`);
  // and whoever comes along stands by
  const w = life(5);
  nizamOf(w).yan = { id: "erkan", until: 1e9, m0: 0, said: 1e9, iz: [], ch: 0, gig: 0 };
  startFight(w, { name: "Biri", skill: 3 }, "soygun", false);
  assert.deepEqual(w.fight!.with, ["erkan"]);
});

test("a year is not let go by out of the middle of any of this", () => {
  const why = (set: (w: World) => void): string => {
    const w = life(20);
    w.player.service = { ...w.player.service, st: "yapti" };
    assert.equal(yearWhy(w), "", "nothing else is in the way");
    set(w);
    return yearWhy(w);
  };
  const m = at(41, hm(12));
  assert.match(why((w) => (nizamOf(w).orgut = { by: "keten", rung: 0, m, guven: 20, n: 0, next: m + DAY, had: [] })), /ocağında/);
  assert.match(why((w) => (nizamOf(w).temiz = { m0: m, n: 2, next: m + DAY, by: "", ch: 0 })), /sekiz hafta/);
  assert.match(why((w) => nizamOf(w).husum.push({ who: "okan", yon: "aile", next: m + DAY, n: 0 })), /husumet/);
  assert.match(why((w) => (nizamOf(w).masa = { by: "keten", m: m + DAY })), /masada/);
  assert.equal(why((w) => (nizamOf(w).unvan = 2)), "", "a name alone holds nobody");
});

test("everything that is told has a way that costs nothing and is not rolled for, and says what it leaves behind", () => {
  const all: Tale[] = [...TOREN, ...ADAM, ...RICA, MASA.gir, MASA.cagri, HUSUMET.aile, HUSUMET.sen, ORGUT.gir, ...ORGUT.isler, ...ORGUT.yuksel, ORGUT.ayril, ORGUT.birak, ...TEMIZ],
    texts: string[] = [];
  assert.equal(new Set(all.map((t) => t.id)).size, all.length);
  for (const t of all) {
    assert.ok(t.ways.length >= 1 && t.ways.length <= 4, t.id);
    assert.ok(t.ways.some((q) => !q[1] && !/(?:^| )p-/.test(q[3])) || t.id === "duvar", `${t.id}: nobody is made to pay`);
    texts.push(t.text, ...(t.son ? [t.son] : []));
    for (const q of t.ways) {
      texts.push(q[2], ...(q[4] ? [q[4]] : []));
      assert.equal(!!q[1], !!q[4], `${t.id}: ${q[0]}`);
      for (const fx of [q[3], q[5] ?? ""]) for (const x of fx.split(" ").filter(Boolean)) assert.match(x, /^[msirynHtplzcodukg]-?\d+$|^![a-z]+$/, `${t.id}: ${fx}`);
    }
  }
  texts.push(...LAKAP_SAID, ...Object.values(ROLES).flatMap((r) => [r.not, r.said]), ...RANKS.flatMap((r) => [r.hak, r.borc]), ...Object.values(TEMIZ_SAID), ...Object.values(YAN).flat());
  for (const t of texts) {
    assert.ok(t.length < 290, t);
    assert.doesNotMatch(t.replace(/\{(ad|adin|ada|es|r|rin|re|o|on|unvan|sen|lakap)\}/g, "X"), /[{}]|undefined| {2}/, t);
  }
  assert.equal(new Set(texts).size, texts.length, "nothing is said twice");
});
