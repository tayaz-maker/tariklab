// A free Saturday, a first Thursday and a man with a folder: when they are, what is settled with and without the player, that what is settled gets built and
// changes something, what a paper with a stamp is worth, and how every pavement ends.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateText, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { momentAct, momentView, ownToAnswer, quietWay, workDo } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { CRIMES } from "../sim/crime/crime.ts";
import { step, stepMany } from "../sim/engine.ts";
import { burglarOdds } from "../sim/family/house.ts";
import {
  BOSTAN, EMEK_COK, OTOMAT, belgePay, dusTehlike, emekCall, emekDates, emekDo, emekNow, emekPress, emekSheet, geceTehlike, kapiTehlike, meclisDay, meclisMinute, panoda, sozuGecer, yapili, yapiNear, yazil, yolTehlike,
} from "../sim/street/meclis.ts";
import { findTarget, interact } from "../sim/player.ts";
import { mahOf, quarterStop } from "../sim/street/quarter.ts";
import { BELGE, EMEKLER, IHALE, KARARLAR, SOHBET, ZARF } from "../world/street/meclis.ts";

function life(seed = 5, day = 9, tod = hm(12)): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  w.tick = (day * DAY + tod - 300) * TPM;
  minuteOf(w);
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 400, hunger: 10, energy: 90, x: 30.5, y: 15.5 });
  p.fin.bank = 900;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  if (p.family) p.family.next = 1e12;
  stepMany(w, TPM);
  return w;
}
const to = (w: World, day: number, tod: number): void => void (w.tick = (day * DAY + tod - 300) * TPM);
/** Only the quarter's own clock, day after day. */
function days(w: World, from: number, n: number, each?: (d: number) => void): void {
  for (let d = from; d < from + n; d++) {
    for (let m = 0; m < DAY; m += 5) {
      to(w, d, m);
      meclisMinute(w, w.player.mah, d * DAY + m);
    }
    each?.(d);
  }
}
const FIRST = meclisDay(9);

test("the first Thursday of every month, and nothing else", () => {
  assert.equal(dateText(FIRST * DAY), "4 Mayıs 2017");
  let d = 0;
  for (let i = 0; i < 24; i++) {
    d = meclisDay(d);
    assert.equal(dowOf(d * DAY), 3);
    assert.ok(Number(dateText(d * DAY).split(" ")[0]) <= 7, dateText(d * DAY));
    d++;
  }
});

test("without anybody the quarter settles six things in six months, each is built weeks later, and not every quarter settles alike", () => {
  const sides = new Map<string, Set<number>>(KARARLAR.map((k) => [k.id, new Set()]));
  for (let seed = 1; seed <= 8; seed++) {
    const w = life(seed);
    w.feed.length = 0;
    days(w, 10, 200);
    assert.deepEqual(Object.keys(w.yapi!).filter((k) => k !== "kaldirim").sort(), KARARLAR.map((k) => k.id).sort());
    for (const k of KARARLAR) {
      const [side, from] = w.yapi![k.id];
      sides.get(k.id)!.add(side);
      const met = [...Array(8)].map((_, i) => i).reduce<number[]>((l) => [...l, meclisDay((l.at(-1) ?? 9) + 1)], []);
      assert.ok(met.some((d) => from - d >= 18 && from - d <= 26), `${k.id} from ${from}`);
      assert.equal(yapili(w, k.id), dayOf(minuteOf(w)) >= from ? side + 1 : 0);
    }
    assert.ok(!w.player.career.at, "nobody was asked");
  }
  for (const [id, s] of sides) assert.equal(s.size, 2, `${id} goes either way`);
});

test("no luck is drawn for it", () => {
  const w = life();
  const a = w.rng2,
    b = w.rng;
  days(w, 10, 120);
  assert.equal(w.rng2, a);
  assert.equal(w.rng, b);
});

test("one can go: the hall at eight, a word, and the side one spoke for, or the other", () => {
  let won = 0,
    lost = 0;
  for (let i = 0; i < 30; i++) {
    const w = life(1 + (i % 4), FIRST, hm(19, 50)),
      p = w.player;
    w.rng2 = (w.rng2 + i * 7919) >>> 0;
    Object.assign(p, { x: 98.5, y: 10.5 });
    const c = quarterStop(w);
    assert.equal(c?.label, "Meclise gir");
    workDo(w); // by the door, as whoever presses the button does
    assert.equal(p.career.at?.what, KARARLAR[0].id);
    const v = momentView(w)!;
    assert.equal(v.title, "Mahalle meclisi");
    momentAct(w, "0");
    const side = w.yapi![KARARLAR[0].id][0];
    if (side === 0) won++;
    else lost++;
    assert.equal(emekNow(w), null, "once an evening");
    assert.ok(p.stats.nufuz > 0 && p.done.meclis === 1);
  }
  assert.ok(won > 6 && lost > 3, `${won} won, ${lost} lost`);
  // and it is in the agenda from then on
  const w = life(2, FIRST, hm(19, 50));
  emekPress(w, "meclis:1");
  assert.ok(emekDates(w).some((q) => q.id === "meclis" && q.m === FIRST * DAY + hm(20)));
  assert.equal(emekCall(w)?.id, "meclis");
});

test("what stands there does something: a dark street, a door, a hill, a shop, a bottle, a tomato", () => {
  const w = life(5, 40);
  const put = (id: string, side: 0 | 1, from = 0): void => void ((w.yapi ??= {})[id] = [side, from]);
  assert.deepEqual([geceTehlike(w), kapiTehlike(w), yolTehlike(w), dusTehlike(w), panoda(w)], [1, 1, 1, 1, 1]);
  put("lamba", 0, 99);
  Object.assign(w.player, { x: 14.5, y: 6 });
  assert.equal(geceTehlike(w), 1, "not before it is built");
  put("lamba", 0);
  assert.equal(geceTehlike(w), 0.35);
  w.player.x = 66.5;
  assert.equal(geceTehlike(w), 1, "a lamp lights its own street");
  put("bekci", 0);
  assert.ok(geceTehlike(w) < 1 && kapiTehlike(w) < 0.7);
  put("kasis", 0);
  assert.ok(yolTehlike(w) < 0.7);
  put("resim", 1);
  assert.ok(panoda(w) > 1);
  put("kaldirim", 1);
  assert.equal(dusTehlike(w), 1);
  w.yapi!.kaldirim[2] = 1;
  assert.ok(dusTehlike(w) > 1);
  // the machine
  put("mama", 0);
  const p = w.player;
  for (const n of w.npcs) n.hidden = n.home;
  Object.assign(p, { x: OTOMAT[0], y: OTOMAT[1] + 0.6 });
  assert.equal(findTarget(w)?.id, "otomat");
  interact(w);
  assert.equal(p.inv.mama, 2);
  assert.equal(yapiNear(w), null, "one bottle a day");
  // the garden, in its season
  put("bostan", 0);
  Object.assign(p, { x: BOSTAN[0], y: BOSTAN[1] });
  to(w, 60, hm(12));
  const had = p.inv.erzak ?? 0;
  assert.equal(yapiNear(w)?.id, "bostan");
  interact(w);
  assert.equal(p.inv.erzak, had + 2);
  assert.equal(yapiNear(w), null);
  to(w, 63, hm(12));
  assert.equal(yapiNear(w), null, "not every three days");
  to(w, 67, hm(12));
  assert.ok(yapiNear(w));
  to(w, 260, hm(12));
  assert.equal(yapiNear(w), null, "nothing grows in January");
  // a fish to walk over
  put("resim", 0);
  to(w, 70, hm(12));
  Object.assign(p, { x: 94, y: 20.5 });
  const moral = p.stats.moral;
  meclisMinute(w, p.mah, minuteOf(w));
  meclisMinute(w, p.mah, minuteOf(w));
  assert.ok(p.stats.moral > moral && p.stats.moral <= moral + 0.81);
});

test("a watchman's box is worth something to whoever has something to lose", () => {
  const w = life(5, 40);
  for (const k of ["tv", "bilgisayar", "tv", "pikap"]) w.player.house.items.push({ id: 900 + w.player.house.items.length, k, x: 1, y: 1 } as never);
  const before = burglarOdds(w);
  w.yapi = { bekci: [0, 0] };
  if (before) assert.ok(burglarOdds(w) < before * 0.7);
  else assert.equal(burglarOdds(w), 0);
});

test("Saturdays: two at most, in the agenda, a paper after six, and a name taken off after six of not coming", () => {
  const w = life(5, 9),
    p = w.player;
  assert.match(yazil(w, "asevi"), /Zeliha/);
  yazil(w, "okuma");
  assert.equal(yazil(w, "kiyi"), "", "two are enough");
  assert.equal(Object.keys(mahOf(w).emek!).length, EMEK_COK);
  let d = 9;
  while (dowOf(d * DAY) !== 5) d++;
  assert.ok(emekDates(w).some((q) => q.id === "emek:asevi" && q.m === d * DAY + hm(12)));
  assert.equal(belgePay(w), 0);
  const seen = new Set<string>();
  for (let i = 0; i < 6; i++) {
    to(w, d + i * 7, hm(11, 50));
    p.held = null;
    p.career.at = null;
    const e = EMEKLER.find((x) => x.id === "asevi")!;
    Object.assign(p, { x: e.x, y: e.y });
    assert.equal(emekNow(w)?.id, "asevi");
    if (i) emekDo(w);
    else workDo(w);
    const v = momentView(w)!;
    assert.match(v.title, /Cumartesi/);
    seen.add(p.career.at!.what!);
    const said = momentAct(w, "0");
    assert.ok(said && !/[{}]|undefined/.test(said), said);
    assert.equal(p.held, "kulup", "it takes its time");
    if (i === 5) assert.match(said, /belge/i);
  }
  assert.equal(seen.size, EMEKLER.find((x) => x.id === "asevi")!.sahne.length, "every one of them comes up before one comes twice");
  assert.equal(belgePay(w), 1);
  assert.ok(BELGE[0][0] === 6);
  // the other promise was not kept
  p.held = null;
  p.career.at = null;
  days(w, d + 42, 50);
  assert.ok(!mahOf(w).emek!.okuma, "somebody else has the chair");
});

test("a man with a folder comes to whoever has a word, once; and every pavement has its end", () => {
  assert.equal(sozuGecer(life()), false);
  const at = (id: string, more: Partial<NonNullable<World["player"]["mah"]>> = {}, prep?: (w: World) => void): World => {
    const w = life(5, 300, hm(18, 40));
    w.player.stats.itibar = 60;
    Object.assign(mahOf(w), more);
    prep?.(w);
    w.player.career.at = { k: "mah", id: `ihale:${id}`, m: minuteOf(w), what: id, step: 0, score: 1 };
    assert.ok(ownToAnswer(w.player.career.at));
    return w;
  };
  // it comes by itself
  let came = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const w = life(seed, 60);
    w.player.stats.itibar = 60;
    mahOf(w);
    days(w, 60, 400, () => {
      if (w.player.career.at?.id === "ihale:teklif") {
        came++;
        w.player.career.at = null;
        mahOf(w).ihale = { st: 2, m: 0, next: 0 };
      }
    });
  }
  assert.ok(came >= 5 && came <= 6, `${came} of 6 in a year and a bit`);
  // taken: into the tin, down goes the look of it, it cracks, and somebody asks
  const w = at("teklif");
  assert.equal(quietWay(w), "0", "whoever lets the days go by does not sign it");
  momentAct(w, "1");
  assert.equal(w.player.golge?.kirli, ZARF);
  assert.equal(w.yapi!.kaldirim[0], 1);
  days(w, 301, 260);
  assert.equal(w.yapi!.kaldirim[2], 1, "it has cracked");
  assert.equal(w.player.career.at?.id, "ihale:kirik");
  for (const way of ["0", "1", "2"]) for (const luck of [0, 1, 2, 3, 4, 5, 6, 7]) {
    const v = JSON.parse(JSON.stringify(w)) as World;
    v.rng2 = (v.rng2 + luck * 104729) >>> 0;
    v.player.fin.bank = 20000;
    const said = momentAct(v, way);
    assert.ok(said && !/[{}]|undefined/.test(said), said);
    assert.equal(v.player.mah!.ihale!.st, 9);
    if (way === "0") assert.deepEqual([v.yapi!.kaldirim[0], v.yapi!.kaldirim[2]], [0, undefined]);
    if (way === "2") assert.ok(v.player.law.charges.some((q) => q.k === "ihale"));
  }
  assert.ok(CRIMES.ihale);
  // refused: somebody else may lay it, and nobody comes to this door
  const r = at("teklif");
  momentAct(r, "0");
  assert.equal(r.player.golge?.kirli ?? 0, 0);
  days(r, 301, 400);
  assert.equal(r.player.career.at, null);
  // reported: a stone under the door, and then the first stone
  let through = 0;
  for (let i = 0; i < 12 && !through; i++) {
    const s = at("teklif");
    s.rng2 = (s.rng2 + i * 104729) >>> 0;
    momentAct(s, "2");
    if (mahOf(s).ihale!.st !== 3) continue;
    through = 1;
    days(s, 301, 40);
    assert.equal(s.player.career.at?.id, "ihale:tehdit");
    momentAct(s, "0");
    days(s, 341, 80);
    assert.equal(s.player.career.at?.id, "ihale:savci");
    momentAct(s, "0");
    assert.equal(s.yapi!.kaldirim[0], 0);
    assert.equal(mahOf(s).ihale!.st, 9);
  }
  assert.ok(through, "a prosecutor who read it");
});

test("every way of everything can be pressed, says something and leaves something", () => {
  let looked = 0;
  const all: [string, string, number][] = [...EMEKLER.flatMap((e) => e.sahne.map((t): [string, string, number] => [`emek:${e.id}`, t.id, t.ways.length])), ...KARARLAR.map((k): [string, string, number] => ["meclis:", k.id, k.tale.ways.length]), ...SOHBET.map((t): [string, string, number] => ["meclis:", t.id, t.ways.length]), ...Object.values(IHALE).map((t): [string, string, number] => [`ihale:${t.id}`, t.id, t.ways.length])];
  for (const [id, what, ways] of all) for (let way = 0; way < ways; way++) for (const luck of [0, 1, 2, 3]) {
    const w = life(5, 60, hm(20)),
      p = w.player;
    mahOf(w).emek = { kiyi: { n: 1, son: -1, had: [], kaci: 0 }, asevi: { n: 1, son: -1, had: [], kaci: 0 }, okuma: { n: 1, son: -1, had: [], kaci: 0 } };
    mahOf(w).ihale = { st: 5, m: 0, next: 0 };
    p.fin.bank = 20000;
    w.rng2 = (w.rng2 + luck * 104729) >>> 0;
    p.career.at = { k: "mah", id, m: minuteOf(w), what, step: 0, score: 1 };
    const v = momentView(w)!;
    assert.ok(v && v.ways.length === ways && !/[{}]|undefined|NaN/.test(v.text + v.who.name + v.ways.map((x) => x.label).join()), `${id} ${what}: ${v?.text}`);
    const shot = (): string => JSON.stringify([p.stats, p.energy, p.fin.bank, p.money, p.mah, w.yapi, p.law, w.npcs.map((n) => n.rel.player ?? 0)]);
    const before = shot(),
      said = momentAct(w, String(way));
    assert.ok(said && !/[{}]|undefined|NaN/.test(said), `${id} ${what} ${way}: ${said}`);
    assert.notEqual(shot(), before);
    looked++;
  }
  assert.ok(looked > 200, `${looked}`);
});

test("the page of it, in every state", () => {
  const w = life(5, 60);
  const clean = (): string => {
    const t = JSON.stringify(emekSheet(w));
    assert.doesNotMatch(t, /undefined|NaN|\{[a-z]+\}/);
    return t;
  };
  assert.match(clean(), /Adını yazdır/);
  emekPress(w, "yazil:kiyi");
  assert.match(clean(), /Adını sildir/);
  w.yapi = { lamba: [1, 0], kasis: [0, 900] };
  assert.match(clean(), /yapılıyor/);
  emekPress(w, "birak:kiyi");
  assert.deepEqual(mahOf(w).emek, {});
  step(w);
});
