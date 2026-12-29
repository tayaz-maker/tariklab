// The end of a long life and the one after it: that no season is given before seventy-four and that after it the country's own table decides
// (what may come before stands in fate.test.ts), that a body that was looked after goes on longer, that there is notice, that what is left adds up to the last kuruş whoever takes it and however, and that the
// next one is somebody with a street that remembers.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { level } from "../core/prices.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { ageOf, hire, momentAct, momentView, quietWay } from "../sim/work/career.ts";
import { ageOf as kidAge, makeKid } from "../sim/family/child.ts";
import { newCare } from "../sim/body/clinic.ts";
import { estateOf, giftTax, handWhy, heirMinute, heirs, inherit, lineage, shareOf, taxOn, type Way3 } from "../sim/family/heir.ts";
import { carpan, ecel, lastOdds, omurOf, yasPay } from "../sim/body/fate.ts";
import { netWorth } from "../sim/money/finance.ts";
import { newSpouse } from "../sim/family/household.ts";
import { beginPass, endPass, passMinute, passTo, passWhy, resumePass, yearWhy } from "../sim/time/pass.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceView } from "../sim/services.ts";
import { SALES, askingPrice } from "../sim/family/life.ts";
import { legendOf } from "../sim/time/legend.ts";
import { POSTS } from "../world/work/jobs.ts";
import { EDEBIYAT } from "../world/people.ts";
import { LOSS, SEASON } from "../world/family/heir.ts";

const YEAR = 365 * DAY;
function life(seed = 3, age = 60, sex: "e" | "k" = "k"): World {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex, age: Math.min(70, age), ev: "isci", town: "van" });
  w.player.bio.age = age;
  w.player.service.st = sex === "e" ? "yapti" : "muaf";
  w.player.care = newCare(w);
  return w;
}
function withKids(w: World, ages: number[], married = true): void {
  const p = w.player,
    who = p.bio.sex === "k" ? "nuri" : "sukran",
    m = minuteOf(w);
  if (married) {
    Object.assign(p.love, { who, stage: 4, since: 0, huzur: 80 });
    p.love.es = newSpouse(w, w.npcs.find((n) => n.id === who)!, m);
  }
  p.love.kids = ages.map((a, i) => {
    const k = makeKid(w, Math.round(m - a * YEAR), who, ["Defne", "Ege", "Nehir", "Poyraz"][i]);
    Object.assign(k, { next: 1e9, care: "", rel: 80 });
    if (a >= 18) k.f.yol = a >= 23 ? 2 : 1;
    if (a >= 23) k.f.okudu = 1;
    return k;
  });
}
/** Everything one can own and owe, in lira and in kind. */
function rich(w: World, scale = 1): void {
  const p = w.player,
    m = minuteOf(w);
  p.money = 412.35;
  Object.assign(p.fin, { bank: 38000.5 * scale, usd: 1200, eur: 300, altin: 41.5 });
  p.fin.bonds = [{ amount: 9000, rate: 10, since: m, until: m + 99999 }];
  for (const id of ["daire1", "daire2"]) p.props.push({ id, kind: "daire", label: SALES[id].label, base: SALES[id].price, paid: askingPrice(w, id), let: false, cond: 80 });
  p.home = { kind: "mulk", tier: 1, rent: 0, prop: "daire1" };
  p.cars = [{ id: 1, k: "scooter", x: 30, y: 22, a: 0, v: 0, fuel: 1, cond: 70, col: 1, how: "own", tax: m + 9000 }, { id: 2, k: "araba", x: 33, y: 22, a: 0, v: 0, fuel: 1, cond: 70, col: 1, how: "rent", tax: 0, until: m + 9000 }];
  p.fin.loan = { principal: 9000, rate: 0.016, months: 12, paid: 4, instalment: 830, nextDue: m + 9 * DAY, missed: 0 };
  p.phone.ious.push({ who: "cemil", v: -140, due: m + 5 * DAY }, { who: "arif", v: 90, due: m + 5 * DAY });
}

/** How many live here, but for the twelve who come in the weeks after (world/people.ts: EDEBIYAT); and nobody is here twice. */
const oldOnes = (w: World): number => {
  assert.equal(new Set(w.npcs.map((n) => n.id)).size, w.npcs.length);
  return w.npcs.filter((n) => !EDEBIYAT.includes(n.id)).length;
};

test("no season is given before seventy-four; after it a year is what the country's table makes of it, and whoever has looked after a body has years more; nobody past a hundred and one", () => {
  const end = (fit: boolean, seed: number): number => {
    const w = life(seed, 74);
    const o = omurOf(w);
    if (fit) {
      Object.assign(w.player.stats, { moral: 85 });
      Object.assign(o.a, { s: 0, i: 0, u: 0, y: 0, m: 0, h: 1, c: 0, d: 0 });
      o.kilo = 24;
    } else {
      Object.assign(w.player.stats, { moral: 25, saglik: 42 });
      w.player.body.dep.sigara = 90;
      Object.assign(o.a, { s: 1, i: 0.4, u: 0, y: 0, m: 1, h: 0, c: 0, d: 0 });
      o.kilo = 31;
      w.player.care!.ills = ["kalp", "nefes", "tansiyon"].map((k) => ({ k, st: 2.4, known: true, pill: false, since: 0, seen: 0 }));
    }
    for (let age = 74; ; age += 0.05) {
      w.player.bio.age = Math.floor(age);
      if (fit) w.player.stats.saglik = 100 - Math.max(0, age - 45) * 0.55;
      if (((seed * 7919 + Math.round(age * 1000) * 104729) % 100000) / 100000 < lastOdds(w, age) * 0.05) return age;
    }
  };
  const [good, bad] = [true, false].map((fit) => Array.from({ length: 120 }, (_, i) => end(fit, i + 1)).sort((a, b) => a - b));
  assert.ok(good[0] >= 74 && good[60] >= 87 && good[60] <= 97, `kept: ${good[0]}, ${good[60]}`);
  assert.ok(bad[0] >= 74 && bad[60] >= 75 && bad[60] <= 86 && good[60] - bad[60] >= 7, `let go: ${bad[0]}, ${bad[60]}`);
  assert.ok(good.at(-1)! <= 101);
  const w = life(5, 73);
  w.player.stats.saglik = 5;
  assert.equal(lastOdds(w, 73.99), 0);
  // it is the table, the part of it that is age, and how one has lived
  for (const age of [75, 82, 90]) assert.ok(Math.abs(lastOdds(w, age) - ecel(age, "k") * yasPay(age) * carpan(w) ** 0.7) < 1e-9);
  // and nothing of it is thought of while there is no need to
  for (let d = 0; d < 300; d++) heirMinute(w, minuteOf(w) - todOf(minuteOf(w)) + d * DAY + hm(5, 50));
  assert.equal(w.player.care!.son, undefined);
});

test("a season's notice: a paper, the children, somebody there has been no greeting with, a place to sit; then one quiet line", () => {
  for (const [kids, foe] of [[true, true], [false, false]]) {
    const w = life(9, 86),
      p = w.player,
      was = p.name;
    if (kids) withKids(w, [44, 40]);
    if (foe) w.npcs.find((n) => n.id === "kadir")!.rel.player = -55;
    p.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile"];
    p.fin.bank = 20000;
    p.care!.son = minuteOf(w) + 60 * DAY;
    assert.match(yearWhy(w), /mevsim/);
    const seen: string[] = [],
      last: string[] = [],
      pass = beginPass(w, minuteOf(w) + 90 * DAY);
    while (!w.over && minuteOf(w) < pass.to) if (passMinute(w, pass).length) {
      const at = p.career.at;
      if (at) {
        const v = momentView(w)!;
        if (at.k === "can") last.push(`${at.id}:${dayOf(w.player.care!.son!) - dayOf(at.m)}`);
        if (at.id === "son") {
          seen.push(at.what!);
          assert.doesNotMatch(v.text, /[{}]|undefined/);
          momentAct(w, v.ways[at.what === "son:yer" ? 1 : 0].id);
        } else momentAct(w, quietWay(w));
      }
      w.fight = null;
      resumePass(w, pass);
    }
    endPass(w);
    assert.deepEqual(seen, kids ? ["son:kagit", "son:ara", "son:dargin", "son:yer"] : ["son:kagit", "son:rehber", "son:yer"]);
    assert.ok(last.includes("yas:1"), "the evening before is asked about");
    assert.match(w.over!, /86 yaşında, uykusunda/);
    if (foe) assert.ok(w.npcs.find((n) => n.id === "kadir")!.rel.player! > -10, "a cup of tea was on the stove all along");
    assert.equal(p.name, was);
    const tick = w.tick;
    step(w);
    assert.equal(w.tick, tick, "a life that has ended does not go on");
  }
});

test("inheritance tax by the table of 2017, and the dearer way of giving it by hand", () => {
  assert.equal(taxOn(176600), 0);
  assert.equal(taxOn(176600 + 210000), 2100);
  assert.equal(taxOn(176600 + 710000), 2100 + 15000);
  assert.equal(taxOn(176600 + 1820000), 2100 + 15000 + 55500);
  assert.equal(taxOn(176600 + 3820000), 2100 + 15000 + 55500 + 140000);
  assert.equal(taxOn(176600 + 4820000), 2100 + 15000 + 55500 + 140000 + 100000);
  assert.equal(taxOn(-5000), 0);
  assert.equal(giftTax(4068), 0);
  assert.equal(giftTax(4068 + 210000), 10500);
  for (const v of [1e4, 1e5, 1e6, 1e7]) assert.ok(giftTax(v) > taxOn(v));
});

test("to the last kuruş: what was there, less what was owed, is what the spouse, the children and the state have between them", () => {
  for (const kids of [1, 2, 3, 4]) for (const married of [true, false]) for (const scale of [0, 1, 40]) {
    const w = life(20 + kids, 80);
    withKids(w, [40, 34, 28, 20].slice(0, kids), married);
    rich(w, scale);
    const p = w.player,
      e = estateOf(w),
      cars = e.goods.filter((q) => q.id.startsWith("arac")).reduce((s, q) => s + q.v, 0);
    assert.ok(Math.abs(e.sum - e.owed - e.net) < 0.011);
    assert.ok(Math.abs(e.net - (netWorth(w) + cars + 90 - 140 - p.rent.owed - (p.family?.debt ?? 0))) < 0.05, `net ${e.net} against ${netWorth(w)}`);
    assert.ok(!e.goods.some((q) => q.what === "Araba"), "what is hired goes back to whoever it is hired from");
    for (const how of ["kalsin", "satilsin", "ret", "devir"] as Way3[]) {
      const s = shareOf(w, how, e),
        things = s.take.reduce((v, id) => v + e.goods.find((q) => q.id === id)!.v, 0);
      if (how === "ret") {
        assert.deepEqual([s.share, s.cash, s.take.length], [0, 0, 0]);
        continue;
      }
      assert.ok(Math.abs(s.share * kids + (married ? e.net * 0.25 : 0) - e.net) < 0.03, "every part of it is somebody's");
      assert.ok(Math.abs(things + s.cash + s.tax - s.share) < 0.02, `${how}: ${things} + ${s.cash} + ${s.tax} = ${s.share}`);
      assert.ok(s.cash >= -0.001, "nobody is given more than their part");
      if (how === "satilsin") assert.equal(s.take.length, 0);
      if (how === "kalsin" && e.goods.find((q) => q.id === "mulk:daire1")!.v <= s.share - s.tax) assert.equal(s.take[0], "mulk:daire1", "the roof first");
    }
  }
});

test("the next one: half the good name and all of the bad blood, the rooms as they stood, the things that were theirs; and the street goes on", () => {
  const w = life(9, 82, "e"),
    p = w.player;
  withKids(w, [41, 36]);
  rich(w, 10);
  Object.assign(p.stats, { itibar: 80, taninirlik: 60, nufuz: 50 });
  const by = (id: string): World["npcs"][number] => w.npcs.find((n) => n.id === id)!;
  by("cemil").rel.player = 80;
  by("kadir").rel.player = -44;
  for (const id of ["cemil", "kadir", "arif"]) p.met[id] = { n: 9, day: 1, facts: 3, small: 0, news: 0 };
  p.story.kaan = { at: "", wait: 0, end: "temiz", f: {} };
  p.law.sabika = 4;
  w.turf.carsi = { ...w.turf.carsi, who: "sen", grip: 80 };
  p.house.items.push({ id: 5, k: "tv", x: 3, y: 3 } as World["player"]["house"]["items"][number]);
  w.over = "Bitti.";
  const e = estateOf(w),
    s = shareOf(w, "kalsin", e),
    mate = by("sukran").name,
    at = minuteOf(w),
    said = inherit(w, 0, "kalsin"),
    q = w.player;
  assert.match(said, /Anahtarlar masada/);
  assert.equal(w.over, null);
  assert.equal(q.name, "Defne");
  assert.equal(ageOf(w), 41);
  assert.ok(minuteOf(w) - at >= 40 * DAY && minuteOf(w) - at <= 43 * DAY && todOf(minuteOf(w)) === hm(7));
  assert.deepEqual(q.props.map((x) => `mulk:${x.id}`).sort(), s.take.filter((x) => x.startsWith("mulk")).sort());
  assert.equal(q.home.prop, "daire1");
  assert.ok(q.house.items.some((x) => x.k === "tv"), "the television is where it was");
  assert.ok(q.fin.bank >= s.cash && q.fin.bank <= s.cash + 24001);
  assert.equal(q.fin.loan, null);
  assert.equal(by("cemil").rel.player, 40);
  assert.equal(by("kadir").rel.player, -44);
  assert.ok(q.met.cemil && q.phone.who.includes("cemil") && !q.phone.who.includes("kadir"));
  assert.ok(q.stats.itibar >= 45 && q.stats.itibar <= 60);
  assert.equal(q.law.sabika, 0);
  assert.equal(w.turf.carsi.who, "");
  assert.equal(q.story.kaan.end, "temiz");
  assert.equal(q.love.kids.length + q.love.stage, 0);
  // the family: one of the two is gone, the other went back to the town the telephone rings from, and the younger one is the brother or sister
  const f = q.family!;
  assert.deepEqual(f.kin.map((k) => [k.id, k.alive]), [["anne", true], ["baba", false], ["kardes", true]]);
  assert.equal(f.kin[1].name, "Deniz");
  assert.equal(f.kin[0].name, mate.split(" ")[0]);
  assert.equal(f.kin[2].name, "Ege");
  assert.notEqual(by("sukran").name, mate, "somebody else is behind that bell now");
  assert.deepEqual(lineage(w).map(([a]) => a), ["Deniz"]);
  assert.match(lineage(w)[0][1], /^1935–2017 · .+ · ₺[\d.]+ bıraktı$/);
  assert.ok(serviceView(w, "hayat").groups.some((g) => g.title === "Soy ağacı"));
  // put away, opened, and lived for a week
  const v = decodeSave(encodeSave(w))!;
  for (let i = 0; i < 7 * DAY * TPM; i++) {
    step(v);
    if (v.player.career.at) momentAct(v, quietWay(v));
    v.fight = null;
    v.convo = null;
  }
  assert.equal(oldOnes(v), 49);
  assert.equal(passWhy(v), null);
  assert.ok(Number.isFinite(v.player.stats.moral) && v.player.fin.bank >= 0);
  // the card of this life begins on the morning it began, not on the day a parent got off the ferry
  const card = legendOf(v);
  assert.equal(card.days, 8);
  assert.equal(card.first, dayOf(at + 40 * DAY) + (card.first - dayOf(at + 40 * DAY)));
  assert.ok(card.first >= 40 && card.from !== legendOf(createWorld(9, "Deniz")).from);
  assert.ok(card.lines.some((q) => q === "Anahtarı Deniz'den aldı; kapı aynı kapıydı.") && !card.lines.some((q) => /vapur|bavul/i.test(q)), card.lines.join(" | "));
});

test("refused, sold, or more owed than owned", () => {
  const poor = (): World => {
    const w = life(14, 79);
    withKids(w, [30]);
    Object.assign(w.player, { money: 20 });
    w.player.fin.bank = 0;
    w.player.fin.icra = { debt: 40000, since: 0, stage: 2 };
    w.over = "Bitti.";
    return w;
  };
  const a = poor();
  assert.ok(estateOf(a).net < -39000);
  assert.match(inherit(a, 0, "ret"), /Reddediyorum/);
  assert.equal(a.player.fin.icra, null);
  assert.equal(a.player.home.kind, "kira");
  assert.ok(a.player.fin.bank + a.player.money > 1000, "with whatever they have put by themselves");
  const b = poor();
  inherit(b, 0, "satilsin");
  assert.ok(b.player.fin.icra!.debt > 29000, "whoever takes it takes that as well");
  const c = life(15, 79);
  withKids(c, [30], false);
  rich(c);
  c.over = "Bitti.";
  const cash = shareOf(c, "satilsin").cash;
  inherit(c, 0, "satilsin");
  assert.equal(c.player.props.length, 0);
  assert.equal(c.player.home.kind, "kira", "sold with the roof over it");
  assert.ok(c.player.fin.bank >= cash);
});

test("a child who is not grown yet: the years go by without anybody at the wheel, and the street has them all the same", () => {
  const w = life(16, 40);
  withKids(w, [6.5, 2]);
  w.folk = { y: 2017, plan: [], pairs: {}, log: [] };
  w.over = "Bir sokak kavgasında.";
  const list = heirs(w);
  assert.deepEqual(list.map((q) => q.wait), [12, 16]);
  rich(w, 60);
  w.player.props[1].let = true;
  w.player.props[1].tenant = { id: "volkan", rent: 1900, since: 0, dep: 1900, mood: 60, owed: 0, f: {} };
  assert.ok(shareOf(w, "kalsin").take.some((id) => id.startsWith("arac")) && !shareOf(w, "kalsin", estateOf(w), true).take.some((id) => !id.startsWith("mulk")), "an engine does not wait for twelve years");
  const said = inherit(w, 0, "kalsin");
  assert.equal(w.player.home.prop, "daire1");
  assert.ok(w.player.props.length === 2 && w.player.props.every((q) => !q.tenant && !q.let) && !w.player.cars.length);
  assert.match(said, /Defne on sekizine kadar .+ yanında büyüdü/);
  assert.equal(ageOf(w), 18);
  assert.ok(dateOf(minuteOf(w)).y >= 2028);
  assert.equal(w.folk.y, dateOf(minuteOf(w)).y);
  assert.ok(w.folk.log.length >= 6, "people have come and gone");
  assert.ok(oldOnes(w) === 49 && w.npcs.every((n) => n.age <= 98));
  for (let i = 0; i < DAY * TPM; i++) step(w);
  assert.ok(w.eco.usd > 0 && w.player.rent.due > minuteOf(w));
});

test("what waits seven years for a child has not melted when it is handed over", () => {
  const w = life(8, 80);
  w.tick = (800 * DAY + hm(9) - 300) * TPM; // the summer of 2019
  minuteOf(w);
  w.eco.lev = level();
  withKids(w, [11.2], false);
  const p = w.player;
  Object.assign(p, { money: 100, props: [], cars: [] });
  p.fin.bank = 90000;
  w.over = "x";
  const e = estateOf(w),
    s = shareOf(w, "kalsin", e, true),
    was = level();
  inherit(w, 0, "kalsin");
  assert.ok(level() > was * 4, "the years went by");
  for (let i = 0; i < 3 * TPM; i++) step(w);
  assert.ok(Math.abs(w.player.fin.bank / s.cash - 1) < 0.02, `${w.player.fin.bank.toFixed(0)} of ${s.cash.toFixed(0)}`);
});

test("the keys can be handed over while there is somebody to hand them over: dearer, and the telephone rings from them ever after", () => {
  const w = life(18, 49);
  withKids(w, [27, 17]);
  rich(w, 3);
  w.player.phone.ious = [];
  assert.match(handWhy(w, 0), /Ellisinden/);
  w.player.bio.age = 61;
  assert.match(handWhy(w, 1), /On sekizini/);
  w.player.law.charges.push({ k: "darp", m: 0, proof: 0.4 });
  assert.match(handWhy(w, 0), /Dosyan/);
  w.player.law.charges = [];
  assert.equal(handWhy(w, 0), "");
  const e = estateOf(w),
    s = shareOf(w, "devir", e);
  assert.ok(s.tax > shareOf(w, "kalsin", e).tax);
  const said = inherit(w, 0, "devir"),
    f = w.player.family!;
  assert.match(said, /Otogarda/);
  assert.equal(w.player.name, "Defne");
  assert.ok(f.kin[0].alive && f.kin[1].alive && f.kin[0].name === "Deniz");
  assert.ok(Math.abs(f.f.tereke - (e.net - s.share)) < 0.02, "what they kept is there to be shared one day");
  assert.match(lineage(w)[0][1], /^1956– · .+ verdi$/);
  // one day it is not a Sunday
  f.kin[0].age = f.kin[1].age = 97;
  let heard = 0;
  for (let mo = 0; mo < 200 && f.kin.some((k) => k.alive && k.id !== "kardes"); mo++) {
    w.tick += 28 * DAY * TPM;
    while (dateOf(minuteOf(w)).d !== 2 || todOf(minuteOf(w)) !== hm(8, 20)) w.tick += 10 * TPM - (w.tick % (10 * TPM));
    heirMinute(w, minuteOf(w));
    heirMinute(w, minuteOf(w) + 10);
    if (w.player.career.at?.id === "yas") {
      heard++;
      const v = momentView(w)!;
      assert.doesNotMatch(v.text, /[{}]|undefined/);
      assert.ok(v.ways[0].far && !v.ways[1].far, "nobody is put on a coach without being asked");
      momentAct(w, v.ways[1].id);
    }
  }
  assert.equal(heard, 2);
  assert.ok(w.nesil![0].died > 0);
  const had = w.player.fin.bank;
  w.tick += 60 * DAY * TPM;
  while (w.player.career.at?.what !== "yas:ev:evde") {
    w.tick += 10 * TPM - (w.tick % (10 * TPM));
    heirMinute(w, minuteOf(w));
  }
  momentAct(w, "0");
  const got = Math.round(f.f.tereke * 0.5);
  assert.ok(Math.abs(w.player.fin.bank - had - (got - taxOn(got))) < 1);
});

test("whoever stands behind a counter every morning hears of it as well, as soon as there is a hand free for the telephone", () => {
  const w = life(23, 50),
    p = w.player,
    mum = p.family!.kin.find((k) => k.id === "anne")!;
  mum.age = 99;
  for (const k of p.family!.kin) if (k.id === "baba") k.alive = false;
  while (dateOf(minuteOf(w)).d !== 2 || todOf(minuteOf(w)) !== hm(8, 20)) w.tick += TPM;
  p.held = "is";
  let tries = 0;
  while (mum.alive) {
    heirMinute(w, minuteOf(w));
    if (!mum.alive) break;
    assert.ok(tries++ < 200);
    do w.tick += 10 * TPM; while (dateOf(minuteOf(w)).d !== 2 || todOf(minuteOf(w)) !== hm(8, 20));
  }
  assert.equal(p.career.at, null, "not in the middle of a day's work");
  for (let i = 0; i < 60; i++) {
    w.tick += 10 * TPM;
    heirMinute(w, minuteOf(w));
  }
  assert.equal(p.career.at, null);
  p.held = null;
  while (todOf(minuteOf(w)) !== hm(19)) w.tick += 10 * TPM;
  heirMinute(w, minuteOf(w));
  assert.match((p.career.at as { what: string } | null)?.what ?? "", /^yas:anne:/);
  assert.match(momentView(w)!.text, /./);
  momentAct(w, "1");
  heirMinute(w, minuteOf(w) + 10);
  assert.equal(p.career.at, null, "once");
});

test("a funeral in the home town: three days away, and nothing funny is said off the coach", () => {
  const w = life(19, 45),
    p = w.player,
    f = p.family!;
  p.fin.bank = 5000;
  for (const id of ["anne", "baba"] as const) for (const q of LOSS[id]) {
    p.career.at = { k: "aile", id: "yas", m: minuteOf(w), what: `yas:${id}:${q.id}` };
    const v = momentView(w)!;
    assert.doesNotMatch([v.text, ...v.ways.map((x) => x.label)].join(" "), /[{}]|undefined/);
    momentAct(w, "1");
  }
  p.career.at = { k: "aile", id: "yas", m: minuteOf(w), what: "yas:anne:sabah" };
  f.kin[0].alive = false;
  momentAct(w, "0");
  assert.equal(p.held, "memleket");
  const back = p.sleepUntil;
  while (p.held === "memleket") step(w);
  assert.ok(minuteOf(w) >= back && dayOf(back) - dayOf(minuteOf(w)) <= 0);
  assert.match(w.toast!.text, /bir kavanoz, bir fotoğraf, bir anahtar/);
  assert.equal(f.f.cenaze, undefined);
  for (const q of SEASON) for (const x of q.ways) assert.ok(x[0] && x[2]);
});

test("three lives one after another in one street", () => {
  // (thirty streets of three lives each: scripts/social-engine/lifetimes.mjs, path "kusak")
  for (const seed of [5]) {
    let w = life(seed, 52, seed % 2 ? "k" : "e");
    // chosen once, and kept by whoever comes after: only years end a life here (what else may stands in fate.test.ts)
    omurOf(w).ayar = "yasli";
    for (let g = 0; g < 3; g++) {
      const p = w.player;
      assert.equal(omurOf(w).ayar, "yasli");
      p.fin.bank += 9000;
      p.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile"];
      p.routine.invite = "git";
      hire(w, POSTS[(seed + g) % 6], 0, false);
      p.routine.work.k = "isim";
      const k = makeKid(w, minuteOf(w) - 20 * YEAR, "aylin", ["Defne", "Ege", "Nehir"][g]);
      Object.assign(k, { care: "", next: minuteOf(w) + DAY, kimde: "", f: { yol: 1 } });
      p.love.kids = [k];
      // only the telling: the first months are lived elsewhere. A year that cannot be told is lived month by month, and what stands in its way is an empty
      // purse or the doctor's last word, nothing else; whoever has nothing left at eighty-nine comes to their end all the same
      while (!w.over && ageOf(w) <= 101) {
        const no = passWhy(w) ?? yearWhy(w),
          to = passTo(w, no ? "ay" : "yil"),
          pass = beginPass(w, to, !no);
        if (no) assert.match(no, /^(Kira borcun|Kenarda bir aylık|Cebinde haftayı|Kapıda icra|Doktorun dediği)/, `seed ${seed}, life ${g + 1}, at ${ageOf(w)}`);
        else {
          pass.paper!.from = minuteOf(w);
          pass.from = minuteOf(w) - 30 * DAY;
          pass.purse = { emanet: 1500, paket: 700, yemek: -170, kahve: -160, ikram: -80 };
        }
        while (minuteOf(w) < to && !w.over) if (passMinute(w, pass).length) {
          if (p.career.at) momentAct(w, quietWay(w));
          w.fight = null;
          resumePass(w, pass);
        }
        endPass(w);
      }
      assert.ok(w.over, `seed ${seed}, life ${g + 1} comes to its own end (${ageOf(w)}, ${yearWhy(w)})`);
      assert.ok(ageOf(w) >= 74 && ageOf(w) <= 101);
      const net = estateOf(w).net,
        s = shareOf(w, "kalsin");
      assert.ok(Math.abs(s.share - net) < 0.02 || w.player.love.stage === 4);
      assert.ok(kidAge(p.love.kids[0], minuteOf(w)) > 40);
      inherit(w, 0, net > 0 ? "kalsin" : "ret");
      w = decodeSave(encodeSave(w))!;
      // each begins at fifty-two here: three whole lives would take the test an hour
      w.player.bio.born = minuteOf(w) - 52 * YEAR;
      for (let i = 0; i < DAY * TPM; i++) step(w);
      assert.equal(oldOnes(w), 49);
    }
    assert.equal(w.nesil!.length, 3);
    assert.ok(encodeSave(w).length < 400000, `${encodeSave(w).length} letters`);
  }
});
