import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { AGAIN, GRUDGE, LOUD, NAME, REST, begin, buyKit, caperAct, caperMinute, caperView, capersOf, goodNight, holdUp, kitFor, lookAround, lookNow, natureOf, prep, readyNow, tableAct, tableView, tillWhy } from "../sim/crime/caper.ts";
import { momentAct, momentView, ownToAnswer, quietWay } from "../sim/work/career.ts";
import { giveUp, pursue } from "../sim/crime/chase.ts";
import { createWorld } from "../sim/create.ts";
import { CRIMES } from "../sim/crime/crime.ts";
import { step } from "../sim/engine.ts";
import { findTarget, interact, talkStart } from "../sim/player.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { shadeOf } from "../sim/crime/shade.ts";
import { makeWheels } from "../sim/street/wheels.ts";
import { isOpen, venueAt } from "../world/map.ts";
import { BOX, CROWD, DECK, DOOR, ENDS, EXTRA, GREED, KASA, KIT, NATURE, OWN_BEAT, STYLES, TARGETS, WAYOUT, type Beat, type Style } from "../world/crime/capers.ts";

const at = (day: number, tod: number): number => day * DAY + tod;
/** Somebody with a name and a crowbar, on a day of one's choosing, and nobody about to ask them anything. */
function life(m = at(48, hm(13)), seed = 5): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  w.tick = (m - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 3000, hunger: 10, energy: 90 });
  p.law.racon = 30;
  p.inv.levye = 1;
  p.inv.bicak = 1;
  p.career.next = 1e9;
  if (p.family) p.family.next = 1e9;
  p.rent.due = 1e9;
  p.phone.plan = 1e9;
  return w;
}
const jump = (w: World, m: number): void => {
  w.tick = (m - 300) * TPM;
  Object.assign(w.player, { held: null, sleepUntil: 0, seat: null, hunger: 10, energy: 90 });
  w.player.career.at = null;
  w.convo = null;
};
const stand = (w: World, k: string): void => void Object.assign(w.player, { x: TARGETS[k].door[0], y: TARGETS[k].door[1] });
const hand = (id: string, sadik = 70) => ({ id, sadik, ucret: 120, job: "bos" as const, turf: "carsi", since: 0, usta: 2, out: 0, why: "" as const, borc: 0, goz: 0 });
/** What one has of it, in the pocket and in the tin. */
const has = (w: World): number => w.player.money + (w.player.golge?.kirli ?? 0);
/** At the table, with everything seen to or nothing at all. */
function plan(w: World, k: string, style: Style, ready: boolean): void {
  assert.match(tableAct(w, `sec:${k}`), /Tuzluğu/);
  tableAct(w, `yol:${style}`);
  const q = capersOf(w).plan!;
  if (style === "kilik") q.kit.push("yelek");
  if (!ready) return;
  q.facts = ["giris", "saat", "icerisi"];
  q.kit = ["yelek", "telsiz", "minibus"];
  w.player.crew.hands = [hand("ferhat"), hand("baris")];
  tableAct(w, "el:ferhat");
  tableAct(w, "el:baris");
}
const HOUR: Record<Style, number> = { sessiz: hm(1, 30), kilik: hm(13), sert: hm(19) };
/** A good night for the place, at the hour that goes with the way in. */
const goodFor = (k: string, s: Style, from = 48): number => {
  let d = from;
  while (!goodNight(k, at(d, HOUR[s]))) d++;
  return at(d, HOUR[s]);
};
type Pick = (w: World) => string;
const bold: Pick = (w) => {
  const v = caperView(w)!,
    l = v.ways.filter((q) => q.id !== "cik");
  return (l.find((q) => q.id === "bil") ?? l.slice().sort((a, b) => (b.chance ?? 0.55) - (a.chance ?? 0.55))[0]).id;
};
function inside(w: World, pick: Pick): { said: string; steps: number; noise: number } {
  let steps = 0,
    said = "",
    noise = 0;
  while (w.player.career.at?.k === "isbasi") {
    const v = momentView(w)!;
    assert.ok(v.text.length > 20 && !/[{}]|undefined|NaN/.test(v.text + v.ways.map((q) => q.label).join()), v.text);
    assert.ok(v.bars!.every(([, n]) => n >= 0 && n <= 1));
    const now = w.player.isler!.now!;
    noise = Math.max(noise, now.noise);
    said = momentAct(w, pick(w));
    assert.ok(said.length > 5 && !/[{}]|undefined|NaN/.test(said), said);
    assert.ok(++steps < 9, "it ends");
  }
  assert.equal(w.player.isler!.now, null);
  return { said, steps, noise };
}

test("nobody sits down at that table without a name, and one job is thought over at a time", () => {
  const w = life();
  w.player.law.racon = NAME - 1;
  assert.ok(tableView(w).closed);
  assert.equal(tableAct(w, "sec:pasaj"), "Bu gece olmaz.");
  w.player.law.racon = NAME;
  assert.equal(tableView(w).groups[0].actions.length, 3);
  assert.ok(serviceView(w, "suc").groups.some((g) => g.actions.some((a) => a.id === "go:masa" && !a.off)));
  tableAct(w, "sec:galeri");
  assert.equal(tableAct(w, "sec:pasaj"), "Bu gece olmaz.");
  const low = prep(w);
  tableAct(w, "yol:sessiz");
  assert.ok(prep(w) > low);
  w.player.crew.hands = [hand("ferhat"), hand("baris"), hand("mahmut"), hand("tuncay")];
  const names = serviceView(w, "masa").groups.flatMap((g) => g.actions).filter((a) => a.id.startsWith("el:")).map((a) => a.id);
  assert.deepEqual(names, ["el:ferhat", "el:baris", "el:tuncay"], "whoever would not is not asked");
  for (const id of names) tableAct(w, id);
  assert.deepEqual(capersOf(w).plan!.hands, ["ferhat", "baris"], "two are enough");
  assert.match(tableAct(w, "el:ferhat"), /kalktı/);
  assert.match(tableAct(w, "bozul"), /yerine koydun/);
  assert.equal(capersOf(w).plan, null);
});

test("there are three things to see, each at its own hour, from before the door; the same coat is remembered", () => {
  const w = life();
  tableAct(w, "sec:pasaj");
  const p = w.player,
    q = capersOf(w).plan!;
  assert.equal(lookNow(w), null, "not from the other end of the district");
  stand(w, "pasaj");
  const seen: string[] = [];
  for (const [tod, f] of [[hm(9), null], [hm(13), "giris"], [hm(13, 40), null], [hm(17, 30), null], [hm(19), "icerisi"], [hm(21), null], [hm(23, 30), "saat"]] as [number, string | null][]) {
    jump(w, at(48, tod));
    stand(w, "pasaj");
    assert.equal(lookNow(w), f, `${tod}`);
    if (!f) continue;
    assert.equal(findTarget(w)?.id, "kesif");
    interact(w);
    assert.equal(p.held, "kesif");
    for (let i = 0; i < 27 * TPM && p.held; i++) step(w);
    assert.ok(w.toast!.text.startsWith(TARGETS.pasaj.look[f as "giris"].text), w.toast!.text);
    seen.push(f);
  }
  assert.deepEqual(q.facts, seen);
  assert.ok(q.seen >= 2, "three times in the same coat");
  assert.equal(lookAround(w), "");
});

test("what is needed for the night is had at three counters, once, and only by whoever has a plan", () => {
  const w = life(at(48, hm(12)));
  assert.deepEqual(Object.values(KIT).flatMap((x) => kitFor(w, x.svc)), []);
  tableAct(w, "sec:ambar");
  let paid = 0;
  for (const [id, x] of Object.entries(KIT)) {
    if (x.svc === "keten") jump(w, at(48, hm(23)));
    else jump(w, at(48, hm(12)));
    assert.ok(serviceView(w, x.svc).groups.some((g) => g.actions.some((a) => a.id === `alet:${id}`)), `${x.svc} has ${id}`);
    const had = w.player.money;
    assert.equal(serviceAct(w, x.svc, `alet:${id}`, 0), x.al);
    paid += had - w.player.money;
    assert.ok(!serviceView(w, x.svc).groups.some((g) => g.actions.some((a) => a.id === `alet:${id}`)));
    assert.equal(buyKit(w, id), "");
  }
  assert.equal(paid, 95 + 140 + 340);
  assert.deepEqual(capersOf(w).plan!.kit, Object.keys(KIT));
});

test("one goes in at the hour that goes with the way, with what it takes, from the right door", () => {
  for (const s of Object.keys(STYLES) as Style[]) {
    const w = life(goodFor("galeri", s));
    plan(w, "galeri", s, false);
    assert.equal(readyNow(w), null, "not from here");
    stand(w, "galeri");
    assert.equal(readyNow(w), s);
    if (s === "sessiz") delete w.player.inv.levye;
    if (s === "sert") delete w.player.inv.bicak;
    if (s === "kilik") capersOf(w).plan!.kit = [];
    assert.equal(readyNow(w), null, `${s}: without what it takes`);
    if (s === "sessiz") w.player.inv.levye = 1;
    if (s === "sert") w.player.inv.bicak = 1;
    if (s === "kilik") capersOf(w).plan!.kit = ["yelek"];
    const t = findTarget(w);
    assert.equal(t?.id, "isbasi");
    interact(w);
    assert.equal(w.player.career.at?.k, "isbasi");
    assert.ok(ownToAnswer(w.player.career.at!), "nobody else answers that");
    jump(w, at(48, hm(8)));
    stand(w, "galeri");
    assert.equal(readyNow(w), null, "at eight in the morning there is only a queue for the bus");
  }
});

test("in there one thing happens after another, and it ends: every way in, every place, every kind of nerve", () => {
  const met = new Set<string>(),
    nerves: [string, Pick][] = [["bold", bold], ["first", (w) => caperView(w)!.ways[0].id], ["last", (w) => caperView(w)!.ways.filter((q) => q.id !== "cik").at(-1)!.id], ["leaves", (w) => caperView(w)!.ways.at(-1)!.id]];
  for (const k of Object.keys(TARGETS)) for (const s of Object.keys(STYLES) as Style[]) for (const ready of [true, false]) for (const [name, pick] of nerves) for (let seed = 1; seed <= 7; seed++) {
    const w = life(goodFor(k, s), seed);
    plan(w, k, s, ready);
    stand(w, k);
    begin(w);
    for (const id of w.player.isler!.now!.deck) met.add(id);
    const had = has(w),
      { steps } = inside(w, pick),
      got = has(w) - had + (w.player.isler!.sack?.v ?? 0);
    assert.ok(got >= -20 && got <= TARGETS[k].pay[0] * 1.15 * (s === "sert" ? LOUD : 1), `${k} ${s} ${name}: ₺${got}`);
    assert.ok(steps >= 1 && steps <= 6);
    assert.equal(w.player.isler!.plan, null);
    assert.equal(w.player.isler!.last, dayOf(minuteOf(w)));
    if (TARGETS[k].from === "polis") assert.ok(w.player.law.charges.some((c) => c.k === "nitelikli"));
    else {
      assert.ok(!w.player.law.charges.length, "he does not ring the police");
      assert.ok(!w.chase);
      assert.ok(w.rivals.bulut.kin >= 22);
    }
  }
  for (const s of Object.keys(STYLES) as Style[]) for (let seed = 1; seed <= 60; seed++) {
    const w = life(goodFor("pasaj", s), seed + 100);
    plan(w, "pasaj", s, true);
    stand(w, "pasaj");
    begin(w);
    for (const id of w.player.isler!.now!.deck) met.add(id);
  }
  const all = [...Object.values(DOOR).flat(), ...Object.values(DECK).flat(), ...Object.values(BOX), ...Object.values(OWN_BEAT), GREED].map((b) => b.id);
  assert.deepEqual(all.filter((id) => !met.has(id)), [], "everything written is met");
});

test("looking first is what pays: a blind night is worth less than its days", () => {
  const night = (ready: boolean, seeds = 60): { v: number; days: number; caught: number } => {
    let v = 0,
      days = 0,
      chased = 0;
    for (let seed = 1; seed <= seeds; seed++) for (const k of ["pasaj", "galeri"]) {
      const w = life(ready ? goodFor(k, "sessiz") : at(54, hm(1, 30)), seed);
      w.player.rpg.attr.sokak = 4;
      w.player.rpg.attr.irade = 4;
      plan(w, k, "sessiz", ready);
      stand(w, k);
      begin(w);
      const had = has(w);
      inside(w, bold);
      // half of those who are followed do not get away (chase.test.ts, BALANCE.md)
      const sack = w.player.isler!.sack?.v ?? 0,
        c = w.player.law.charges.find((q) => q.k === "nitelikli")!;
      if (w.chase) chased++;
      v += has(w) - had + sack * 0.5;
      days += (w.chase ? 0.5 * 0.95 + 0.5 * c.proof * 0.3 : c.proof * 0.3) * ((CRIMES.nitelikli.days[0] + CRIMES.nitelikli.days[1]) / 2);
    }
    return { v: v / seeds / 2, days: days / seeds / 2, caught: chased / seeds / 2 };
  },
    good = night(true),
    blind = night(false);
  if (process.env.SE_TELL) console.log(JSON.stringify({ good, blind }));
  assert.ok(good.v > blind.v * 2.5, `₺${good.v.toFixed(0)} against ₺${blind.v.toFixed(0)}`);
  assert.ok(good.days < blind.days, `${good.days.toFixed(1)} days against ${blind.days.toFixed(1)}`);
  assert.ok(good.v / good.days > 220 && blind.v / blind.days < 220, `₺${(good.v / good.days).toFixed(0)} a day inside against ₺${(blind.v / blind.days).toFixed(0)}`);
  assert.ok(blind.caught > good.caught);
});

test("afterwards the place has a new lock, and so has the street", () => {
  const w = life(goodFor("pasaj", "sessiz"));
  plan(w, "pasaj", "sessiz", true);
  stand(w, "pasaj");
  begin(w);
  inside(w, bold);
  w.chase = null;
  assert.ok(tableView(w).closed, "nobody asks for salt for three weeks");
  jump(w, minuteOf(w) + (REST + 1) * DAY);
  const list = tableView(w).groups[0].actions;
  assert.ok(list.find((a) => a.id === "sec:pasaj")!.off && !list.find((a) => a.id === "sec:galeri")!.off);
  jump(w, minuteOf(w) + AGAIN * DAY);
  assert.ok(!tableView(w).groups[0].actions[0].off);
});

test("what is in the bag is only theirs once nobody is behind them", () => {
  const go = (): World => {
    const w = life(goodFor("galeri", "sessiz"));
    plan(w, "galeri", "sessiz", true);
    stand(w, "galeri");
    capersOf(w).sack = { v: 5000, k: "galeri", hands: ["ferhat", "baris"] };
    assert.ok(pursue(w, "is"));
    return w;
  };
  // away
  const w = go(),
    had = w.player.money;
  for (let i = 0; i < 40 * TPM && w.chase; i++) {
    for (const u of w.chase!.units) Object.assign(u, { x: 20.5, y: 11.5, v: 0, to: [20.5, 11.5] });
    step(w);
  }
  assert.equal(w.chase, null);
  assert.equal(shadeOf(w).kirli, 5000 - 2 * 850, "a sum like that is nothing one takes to the bank");
  assert.equal(w.player.money, had);
  assert.match(w.toast!.text, /Paylaştınız: Ferhat ve Kurye Barış ₺850 aldı/);
  assert.ok(w.player.crew.hands.every((h) => h.sadik > 70));
  // not away
  const v = go(),
    was = v.player.money;
  const said = giveUp(v, "teslim");
  assert.match(said, /Çanta emanete alındı/);
  assert.ok(v.player.money <= was && !v.player.golge?.kirli);
  assert.equal(v.player.isler!.sack, null);
  assert.ok(v.player.crew.hands.every((h) => h.why === "icerde" && h.out > minuteOf(v)), "and so are they");
  assert.ok(["nezaret", "tutuklu"].includes(v.player.held!));
});

/** A keeper at work with the player before the counter. */
function shop(seed: number, id = "zeki"): World | null {
  const w = life(at(48, hm(12)), seed),
    n = w.npcs.find((q) => q.id === id)!;
  for (let i = 0; i < 60 * TPM; i++) {
    if (w.player.career.at) w.player.career.at = null;
    step(w);
  }
  if (n.act.type !== "work" || n.hidden) return null;
  for (const [x, y] of [[0, 1.2], [1.2, 0], [-1.2, 0], [0, -1.2]]) if (isOpen(Math.floor(n.x + x), Math.floor(n.y + y))) {
    Object.assign(w.player, { x: n.x + x, y: n.y + y, on: null });
    return w;
  }
  return null;
}
const KEEPERS = ["riza", "hatice", "zeki", "kadir", "ilyas", "tuncay", "zeliha", "emre"];

test("a till in daylight: whoever is behind it takes it in their own way, and one minute is a long time", () => {
  let done = 0,
    sirens = 0,
    quiet = 0,
    refused = 0;
  const met = new Set<string>();
  for (const id of KEEPERS) for (let seed = 1; seed <= 9; seed++) {
    const w = shop(seed, id);
    if (!w) continue;
    const n = w.npcs.find((q) => q.id === id)!;
    if (tillWhy(w, n)) continue;
    if (seed % 4 === 0) n.rel.player = 40; // an old acquaintance
    assert.equal(natureOf(w, n), natureOf(w, n));
    const had = has(w),
      purse = n.money;
    holdUp(w, n);
    for (const b of w.player.isler!.now!.deck) met.add(b);
    const { said } = inside(w, seed % 4 ? bold : (q) => caperView(q)!.ways.filter((x) => x.id !== "cik").at(-1)!.id),
      got = has(w) - had + (w.player.isler!.sack?.v ?? 0);
    done++;
    if (/görmedim/.test(said)) {
      refused++;
      assert.equal(got, 0);
      assert.ok(!w.player.law.charges.some((c) => c.k === "gasp"));
      continue;
    }
    assert.ok(got >= -20 && got < 1300, `₺${got}`);
    assert.ok(n.money <= purse, "it comes out of a till");
    assert.ok(w.player.law.charges.some((c) => c.k === "gasp" && c.who), "and somebody saw it");
    assert.ok((n.rel.player ?? 0) <= -40 + 0.01);
    assert.match(tillWhy(w, n), /unutmadı|peşinde|başında/);
    if (w.chase) sirens++;
    else quiet++;
  }
  assert.ok(done > 25 && sirens > 4 && quiet > 4, `${done} tills, ${sirens} sirens, ${quiet} quiet`);
  assert.ok(met.size > 12 && refused > 0, `${met.size} different things, ${refused} thought better of it`);
  // whoever stays is still there when they come
  const w = shop(3)!,
    n = w.npcs.find((q) => q.id === "zeki")!;
  holdUp(w, n);
  w.player.isler!.now!.sec = 400;
  caperAct(w, caperView(w)!.ways[0].id);
  assert.ok(w.chase, "the siren is at the door");
  assert.ok(!venueAt(w.player.x, w.player.y), "and so is the player");
});

test("a shop remembers for a season; without a weapon, a keeper or daylight in it there is nothing to be had", () => {
  const w = shop(2)!,
    n = w.npcs.find((q) => q.id === "zeki")!;
  delete w.player.inv.bicak;
  assert.match(tillWhy(w, n), /elinde/);
  w.player.inv.bicak = 1;
  assert.equal(tillWhy(w, n), "");
  assert.match(tillWhy(w, null), /tezgâhı başında/);
  capersOf(w).done[n.id] = dayOf(minuteOf(w)) - GRUDGE + 1;
  assert.match(tillWhy(w, n), /unutmadı/);
  capersOf(w).done[n.id] = dayOf(minuteOf(w)) - GRUDGE;
  assert.equal(tillWhy(w, n), "");
  assert.match(holdUp(w, null), /Şimdi olmaz/);
});

test("whoever has been robbed sees one to the door, and sells one nothing", () => {
  const w = shop(2)!,
    n = w.npcs.find((q) => q.id === "zeki")!;
  holdUp(w, n);
  w.player.isler!.now!.bag = 60;
  inside(w, (q) => caperView(q)!.ways.at(-1)!.id);
  w.chase = null;
  w.toast = null;
  Object.assign(w.player, { x: n.x, y: n.y + 1.2 });
  assert.ok(talkStart(w, "zeki", true));
  assert.equal(w.convo!.text, KASA.yasak.replace("{t}", n.title));
  assert.ok(w.convo!.opts.every((o) => o.id === "bye" || o.id.startsWith("tanik:")), JSON.stringify(w.convo!.opts));
  assert.ok(w.convo!.opts.length > 1, "but one can still talk about what was seen");
});

test("the same life has the same night, also from the middle of a saved one; whoever is told to leave leaves", () => {
  const go = (cut: boolean): string => {
    let w = life(goodFor("pasaj", "sessiz"), 9);
    plan(w, "pasaj", "sessiz", true);
    stand(w, "pasaj");
    begin(w);
    let i = 0;
    while (w.player.career.at) {
      if (cut && i++ === 2) w = JSON.parse(JSON.stringify(w)) as World;
      momentAct(w, bold(w));
    }
    return JSON.stringify([w.player.isler, w.player.money, w.rng2, w.player.law]);
  };
  assert.equal(go(false), go(true));
  const w = life(goodFor("pasaj", "sessiz"), 9);
  plan(w, "pasaj", "sessiz", true);
  stand(w, "pasaj");
  begin(w);
  momentAct(w, bold(w));
  assert.equal(quietWay(w), "cik");
  momentAct(w, "cik");
  assert.equal(w.player.career.at, null);
});

test("a van of one's own will do; a plan nobody has looked at for a month is cleared away; a loose tongue is one's own fault", () => {
  const w = life(goodFor("ambar", "sessiz"));
  plan(w, "ambar", "sessiz", false);
  stand(w, "ambar");
  w.player.cars.push(makeWheels(w, "panelvan", 114, 18.5, "own", { tax: 1e9 }));
  begin(w);
  assert.ok(w.player.isler!.now!.kit.includes("minibus"));
  const v = life();
  tableAct(v, "sec:pasaj");
  jump(v, minuteOf(v) + 31 * DAY);
  caperMinute(v, minuteOf(v));
  assert.equal(capersOf(v).plan, null);
  // forty mornings with somebody who does not think much of one, and with somebody who does
  const talk = (sadik: number): number => {
    let n = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const x = life(at(60, hm(10)), seed);
      x.player.crew.hands = [hand("ferhat", sadik)];
      x.player.law.charges = [{ k: "nitelikli", m: 0, proof: 0.3 }];
      capersOf(x).talk = { ids: ["ferhat"], until: 100, k: "nitelikli" };
      for (let d = 60; d < 101; d++) caperMinute(x, at(d, hm(11)));
      if (x.player.law.charges[0].proof > 0.5) n++;
    }
    return n;
  };
  assert.equal(talk(80), 0);
  assert.ok(talk(5) > 25, `${talk(5)} of 60`);
});

test("the nights they are full are the nights that are said, and the agenda knows them once the player does", () => {
  for (let d = 0; d < 400; d++) {
    assert.equal(goodNight("pasaj", at(d, hm(23))), [5, 6].includes(dateOf(d * DAY).d));
    assert.equal(goodNight("galeri", at(d + 1, hm(2))), dowOf(d * DAY) === 6, "the small hours belong to the night before");
    assert.equal(goodNight("ambar", at(d, hm(13))), dowOf(d * DAY) === 3);
  }
});

test("what is told about it is whole, and everything in it can be reckoned", () => {
  const all: Beat[] = [...Object.values(DOOR).flat(), ...Object.values(DECK).flat(), ...Object.values(BOX), ...Object.values(OWN_BEAT), GREED, ...Object.values(NATURE).flat(), ...CROWD, ...EXTRA, ...WAYOUT],
    texts: string[] = [];
  assert.equal(new Set(all.map((b) => b.id)).size, all.length);
  for (const b of all) {
    assert.ok(b.ways.length >= 2 && b.ways.length <= 3 && b.ways.some((q) => !q[1]), `${b.id}: one way is never rolled for`);
    texts.push(...b.text);
    for (const q of [...b.ways, ...(b.bil ? [b.bil[1]] : [])]) {
      texts.push(q[2], ...(q[4] ? [q[4]] : []));
      assert.equal(!!q[1], !!q[4] && !!q[5], `${b.id}: ${q[0]}`);
      for (const fx of [q[3], q[5] ?? "s0"]) for (const x of fx.split(" ")) assert.match(x, /^([alsmihp]-?\d+|y!?|!|x)$/, `${b.id}: ${fx}`);
    }
  }
  texts.push(...Object.values(ENDS).flat(), ...Object.values(KASA).flat(), ...Object.values(TARGETS).flatMap((t) => [t.not, t.best, t.bestNo, ...t.sabah, ...Object.values(t.look).map((q) => q.text)]), ...Object.values(KIT).flatMap((x) => [x.not, x.al]));
  for (const t of texts) {
    assert.ok(t.length < 215, t);
    assert.doesNotMatch(t.replace(/\{(t|ad|tl|k)\}/g, "X"), /[{}]|undefined| {2}/, t);
  }
  assert.equal(new Set(texts).size, texts.length);
});
