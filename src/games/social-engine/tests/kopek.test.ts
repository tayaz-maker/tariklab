// The dogs of the street: fed, one walks along and nobody in a hood has a question; fed on enough days, it sits before the door; at home it wants out,
// guards the door, wakes whoever sleeps beside a bad stove, is looked after while one is away, and one evening it is the last.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { momentAct, momentView, ownToAnswer } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { fightMinute } from "../sim/crime/fight.ts";
import { DOGS, YURU, bekci, buyMama, dogDo, dogKnown, dogLabel, dogSheet, dogTouch, kopekOf, kosar, mamaPrice, pencerede, sobada, yanimda } from "../sim/people/kopek.ts";
import { findTarget, interact } from "../sim/player.ts";
import { mahOf } from "../sim/street/quarter.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { HALLER_K, KAPIDA, KOPEKLER, KVEDA } from "../world/people/kopek.ts";
import { SPOTS, T, homeOfTier, homeSpots, isOpen, roomAt, tileAt, venueAt } from "../world/map.ts";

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
  if (p.family) p.family.next = 1e12;
  for (const n of w.npcs) n.hidden = n.home;
  stepMany(w, TPM);
  return w;
}
const to = (w: World, day: number, tod: number): void => void (w.tick = (day * DAY + tod - 300) * TPM);
/** Everything else keeps quiet while the clock runs on. */
function run(w: World, minutes: number, each?: () => void): void {
  for (let i = 0; i < minutes * TPM; i++) {
    step(w);
    each?.();
  }
}
const beside = (w: World, id: string): void => {
  const c = w.dogs!.find((z) => z.id === id)!;
  Object.assign(w.player, { x: c.x + 0.8, y: c.y });
  Object.assign(c, { path: [], pi: 0, act: "nap", until: minuteOf(w) + 60 });
};
/** One of them lives here. */
function own(w: World, more = {}): NonNullable<World["player"]["mah"]>["kopek"] & object {
  const q = mahOf(w);
  q.kopek = { id: "komur", m: minuteOf(w), yas: 900, sev: 50, iyi: 80, mama: 10, tur: "ucuz", yuru: 0, asi: -999, had: {}, next: 1e12, ...more };
  const s = SPOTS[homeSpots(homeOfTier(w.player.home.tier)).seat];
  Object.assign(w.dogs!.find((c) => c.id === "komur")!, { x: s.x + 0.4, y: s.y + 0.7, path: [], pi: 0, act: "nap", until: minuteOf(w) + 40 });
  return q.kopek;
}
const inside = (w: World): void => {
  const s = SPOTS[homeSpots(homeOfTier(w.player.home.tier)).seat];
  Object.assign(w.player, { x: s.x + 1.2, y: s.y + 0.7 });
};

test("three of them lie in the open, stroll and never leave the street; the same seed gives the same strolls", () => {
  const a = life(),
    b = life();
  assert.equal(a.dogs!.length, KOPEKLER.length);
  for (const c of a.dogs!) assert.ok(isOpen(Math.floor(c.hx), Math.floor(c.hy)) && roomAt(Math.floor(c.hx), Math.floor(c.hy)) === 0, c.id);
  const been = new Map(a.dogs!.map((c) => [c.id, 0]));
  for (let i = 0; i < DAY; i++) {
    stepMany(a, TPM);
    for (const c of a.dogs!) {
      assert.equal(roomAt(Math.floor(c.x), Math.floor(c.y)), 0, `${c.id} at ${c.x},${c.y}`);
      if (kosar(c)) been.set(c.id, been.get(c.id)! + 1);
    }
  }
  for (const [id, n] of been) assert.ok(n > 5, `${id} was on its legs for ${n} minutes of a day`);
  stepMany(b, DAY * TPM);
  assert.deepEqual(a.dogs, b.dogs);
});

test("no luck is drawn for them: a life that never touches one goes as it did", () => {
  const w = life(),
    v = life();
  v.dogs = [];
  stepMany(w, 300 * TPM);
  stepMany(v, 300 * TPM);
  assert.equal(w.rng2, v.rng2);
  assert.equal(w.rng, v.rng);
});

test("food is bought at the grocer's, given once a day, and then it walks along for a while", () => {
  const w = life(),
    p = w.player;
  assert.ok(!dogKnown(w));
  beside(w, "tarcin");
  const t = findTarget(w);
  assert.equal(t?.id, "kopek:tarcin");
  assert.match(t!.label, /köpeği sev/);
  interact(w);
  assert.ok(w.toast?.text && dogKnown(w), "one has had a hand on it");
  const money = p.money;
  buyMama(w);
  const bag = (): number => p.inv.mama ?? 0;
  assert.ok(bag() === 5 && Math.abs(money - p.money - mamaPrice(w)) < 0.01);
  beside(w, "tarcin");
  const c = w.dogs!.find((z) => z.id === "tarcin")!;
  assert.match(dogLabel(w, c), /mama ver/);
  const good = p.stats.maneviyat;
  dogTouch(w, "tarcin");
  assert.ok(bag() === 4 && p.stats.maneviyat > good && yanimda(w)?.id === "tarcin");
  assert.equal(findTarget(w)?.id === "kopek:tarcin", false, "it does not take the button while it walks along");
  // along the pavement with one, over one's own steps
  const from = p.x;
  p.mx = 1;
  run(w, 4);
  p.mx = 0;
  assert.ok(p.x > from + 4, `the player has got from ${from} to ${p.x}`);
  assert.ok(Math.hypot(c.x - p.x, c.y - p.y) < 2.4, "it has kept up");
  run(w, 30);
  assert.equal(c.act === "yan", false, "and after a while it has its own affairs");
  // the same day again: stroked, not fed
  beside(w, "tarcin");
  dogTouch(w, "tarcin");
  assert.equal(bag(), 4);
  // a fish out of the bucket does as well
  delete p.inv.mama;
  p.fish = 2;
  to(w, 10, hm(12));
  beside(w, "tarcin");
  assert.match(dogLabel(w, c), /balık ver/);
  dogTouch(w, "tarcin");
  assert.equal(p.fish, 1);
});

test("nobody in a hood stops whoever has a dog beside them", () => {
  let stopped = 0,
    passed = 0;
  for (let i = 0; i < 400; i++) {
    const w = i < 200 ? alley(i) : alley(i, true);
    for (let k = 0; k < 40 && !w.fight && w.player.done.muggedDay === undefined; k++) fightMinute(w, minuteOf(w));
    if (w.fight) stopped++;
    else if (w.player.done.muggedDay !== undefined) {
      passed++;
      assert.match(w.toast!.text, /Kömür/);
    }
    if (i >= 200) assert.equal(w.fight, null);
  }
  assert.ok(stopped > 60 && passed > 60, `${stopped} stopped, ${passed} looked at the dog`);
});
let night: string | null = null;
function alley(i: number, dog = false): World {
  if (!night) {
    const w = life(5, 12, hm(23, 30));
    w.player.money = 600;
    // a back street, wherever there is one
    out: for (let y = 0; y < 36; y++) for (let x = 0; x < 120; x++) if (tileAt(x, y) === T.ALLEY && isOpen(x, y) && !venueAt(x + 0.5, y + 0.5)) {
      Object.assign(w.player, { x: x + 0.5, y: y + 0.5 });
      break out;
    }
    night = JSON.stringify(w);
  }
  const w = JSON.parse(night) as World;
  w.rng = (w.rng + i * 7919) >>> 0;
  if (dog) Object.assign(w.dogs!.find((c) => c.id === "komur")!, { x: w.player.x + 1, y: w.player.y, act: "yan", iz: [], until: 1e12 });
  return w;
}

test("fed on five days of a fortnight it sits before the door, and only the player can answer that", () => {
  for (const way of [0, 1, 2]) {
    const w = life(5, 20, hm(18, 40)),
      p = w.player;
    mahOf(w).besle = { komur: [8, 9, 12, 15, 19], tarcin: [19] };
    run(w, 40);
    const at = p.career.at;
    assert.equal(at?.id, "kapida:komur", "it has come");
    assert.ok(ownToAnswer(at!));
    const v = momentView(w)!;
    assert.match(v.text, /Kömür/);
    assert.equal(v.ways.length, KAPIDA.ways.length);
    momentAct(w, String(way));
    if (way === 0) {
      assert.equal(mahOf(w).kopek?.id, "komur");
      assert.equal(kopekOf(w)?.name, "Kömür");
      assert.ok(roomAt(Math.floor(kopekOf(w)!.x), Math.floor(kopekOf(w)!.y)) !== 0, "it is indoors");
      assert.equal(bekci(w), 0.25);
    } else {
      assert.ok(!mahOf(w).kopek);
      assert.equal(bekci(w), way === 1 ? 0.6 : 1);
    }
    // it is not asked again tomorrow
    run(w, 2 * DAY);
    assert.ok(!(w.player.career.at?.id ?? "").startsWith("kapida"));
  }
});

test("taking the lead just before a minute turns leaves time to reach the door, even on a second outing", () => {
  for (const walked of [0, 7]) {
    const w = life(5, 22, hm(10)),
      k = own(w, { yuru: walked }),
      c = kopekOf(w)!;
    Object.assign(w.player, { x: 11.5, y: 5.5 });
    Object.assign(c, { x: 10.5, y: 5.5 });
    stepMany(w, TPM - 1);
    assert.match(dogLabel(w, c), /gezmeye çıkar/);
    dogTouch(w, c.id);
    step(w);
    assert.equal(c.act, "yan", "the minute turned inside, before either could reach the door");
    run(w, 2);
    assert.equal(k.yuru, walked, "time at home does not count towards a walk");
    const back = decodeSave(encodeSave(w));
    run(back, 30);
    assert.equal(kopekOf(back)!.act, "nap", "if nobody leaves, the dog settles again");
    assert.equal(back.player.mah!.kopek!.yuru, walked);
    w.player.my = 1;
    run(w, 3);
    assert.equal(roomAt(Math.floor(c.x), Math.floor(c.y)), 0, "it followed on foot through the door");
    assert.ok(k.yuru > walked && k.yuru < YURU);
    w.player.my = -1;
    run(w, 3);
    assert.equal(c.act, "nap", "a short walk also ends on returning home");
    assert.match(dogLabel(w, c), /gezmeye çıkar/);
  }
});

test("at home it wants out: taken by the door, twenty minutes of pavement, and back on its rug", () => {
  const w = life(5, 20, hm(10)),
    p = w.player,
    k = own(w);
  inside(w);
  beside(w, "komur");
  inside(w);
  const c = kopekOf(w)!;
  assert.match(dogLabel(w, c), /gezmeye çıkar/);
  dogTouch(w, "komur");
  assert.equal(c.act, "yan");
  // out of the door
  Object.assign(p, { x: 30.5, y: 15.5 });
  Object.assign(c, { x: 29.5, y: 15.5, iz: [] });
  run(w, YURU + 2);
  assert.ok(k.yuru >= YURU, `${k.yuru} minutes`);
  inside(w);
  run(w, 2);
  assert.notEqual(c.act, "yan");
  assert.ok(roomAt(Math.floor(c.x), Math.floor(c.y)) !== 0);
  assert.match(dogLabel(w, c), /köpeği sev/, "it has been out today");
  assert.match(w.toast!.text, /dakika|suyunu/);
  // left standing before a shop for long enough it goes home by itself
  dogTouch(w, "komur");
  to(w, 21, hm(11));
  k.yuru = 0;
  dogTouch(w, "komur");
  Object.assign(p, { x: 90.5, y: 12.6 });
  Object.assign(c, { x: 29.5, y: 15.5, iz: [] });
  run(w, 40);
  assert.notEqual(c.act, "yan");
  assert.ok(roomAt(Math.floor(c.x), Math.floor(c.y)) !== 0, "it is at home");
});

test("days with it: a bowl, a walk, a week without either, and somebody who lets the days go by", () => {
  const live = (routine: boolean, walk: boolean, mama: number): number[] => {
    const w = life(5, 20, hm(5)),
      p = w.player,
      k = own(w, { mama });
    p.fin.bank = 5000;
    for (let d = 0; d < 21; d++) {
      p.routine.on = false;
      to(w, 20 + d, hm(6, 19));
      if (walk) k.yuru = YURU;
      if (routine) Object.assign(p.routine, { on: true, pays: true });
      stepMany(w, 2 * TPM);
      p.career.at = null;
      if (!mahOf(w).kopek) break;
    }
    return [k.iyi, k.sev, p.closet.kir];
  };
  const good = live(false, true, 60),
    left = live(false, false, 60),
    hungry = live(false, true, 0),
    alone = live(true, false, 0);
  assert.ok(good[0] >= 80 && good[1] > 50, `${good}`);
  assert.ok(left[0] < 45 && left[1] < 30 && left[2] > good[2], `${left}`);
  assert.ok(hungry[0] < 30, `${hungry}`);
  assert.ok(alone[0] >= 75 && alone[1] >= 48, `whoever lets the days go by feeds and walks it: ${alone}`);
});

test("it wakes whoever sleeps beside a stove that does not draw, and keeps the stairs", () => {
  const w = life(5, 20, hm(5));
  assert.equal(sobada(w), 1);
  own(w);
  assert.equal(sobada(w), 0.25);
  assert.equal(bekci(w), 0.25);
  kopekOf(w)!.act = "yan";
  assert.equal(bekci(w), 1, "out for a walk it guards nothing");
  assert.equal(sobada(w), 1);
});

test("somebody at a window at night: one that does not know them barks, one that does wags its tail", () => {
  const w = life(5, 20, hm(2)),
    c = w.dogs!.find((z) => z.id === "tarcin")!;
  assert.ok(pencerede(w, c.x + 3, c.y)!.v > 0);
  mahOf(w).besle = { tarcin: [18, 19] };
  assert.equal(pencerede(w, c.x + 3, c.y)!.v, 0);
  assert.equal(pencerede(w, c.x + 30, c.y), null);
});

test("every way of everything that comes up can be pressed and does something", () => {
  let looked = 0;
  for (const t of [...HALLER_K, KVEDA]) for (let way = 0; way < t.ways.length; way++) for (const luck of [0, 1, 2, 3, 4, 5]) {
    const w = life(5, 40, hm(21)),
      p = w.player,
      q = mahOf(w);
    own(w);
    if (t.id === "ikisi") q.kedi = { id: w.cats[0].id, m: 0, yas: 900, sev: 50, iyi: 80, ac: 0, kum: 0, mama: 9, tur: "ucuz", oyun: 0, asi: 1, had: {}, next: 1e12 };
    p.fin.bank = 3000;
    p.career.at = { k: "mah", id: t.id === "kveda" ? "kveda:" : `kopek:${t.id}`, m: minuteOf(w), what: t.id, step: 0 };
    w.rng2 = (w.rng2 + luck * 104729) >>> 0;
    const v = momentView(w)!;
    assert.ok(v && !/[{}]|undefined|NaN/.test(v.text + v.ways.map((x) => x.label).join()), t.id);
    const before = JSON.stringify([p.stats, p.energy, p.fin.bank, p.money, q.kopek, w.npcs.map((n) => n.rel.player ?? 0)]);
    const told = momentAct(w, String(way));
    assert.ok(told && !/[{}]|undefined|NaN/.test(told), `${t.id} ${way}: ${told}`);
    assert.notEqual(JSON.stringify([p.stats, p.energy, p.fin.bank, p.money, q.kopek, w.npcs.map((n) => n.rel.player ?? 0)]), before, `${t.id}, way ${way}`);
    looked++;
    if (t.id === "kveda") {
      assert.equal(q.kopek, null);
      assert.equal(w.dogs!.length, 2);
    }
  }
  assert.ok(looked >= 100, `${looked}`);
});

test("the page: what it says of the street's dogs, of one's own, and what can be bought for it", () => {
  const w = life(5, 20, hm(12)),
    p = w.player;
  assert.ok(DOGS.has("kopek"));
  assert.match(dogSheet(w).sub!, /üç köpeği/);
  mahOf(w).besle = { komur: [18, 19] };
  assert.deepEqual(dogSheet(w).lines[0], ["Kömür", "2 gün doyurdun"]);
  const k = own(w);
  const text = JSON.stringify(dogSheet(w));
  assert.match(text, /1123/);
  assert.doesNotMatch(text, /undefined|NaN/);
  p.fin.bank = 1000;
  assert.match(dogDo(w, "asi"), /./);
  assert.equal(k.asi, dayOf(minuteOf(w)));
  const had = k.mama;
  dogDo(w, "mama:iyi");
  assert.ok(k.mama === had + 25 && k.tur === "iyi" && p.fin.bank <= 1000 - 60 - 110);
  p.fin.bank = p.money = 0;
  assert.match(dogDo(w, "mama:iyi"), /Cebin boş/);
});

test("while one is away Ozan has it; back after a while it is glad, back after most of a year it may have made up its mind", () => {
  const go = (days: number, sev: number): World => {
    const w = life(5, 20, hm(6));
    own(w, { sev });
    const p = w.player;
    for (let d = 0; d < days; d++) {
      to(w, 20 + d, hm(6, 19));
      p.held = "memleket";
      stepMany(w, 2 * TPM);
      p.career.at = null;
    }
    p.held = null;
    to(w, 20 + days, hm(6, 19));
    stepMany(w, 2 * TPM);
    return w;
  };
  const soon = go(10, 60);
  assert.ok(mahOf(soon).kopek && !mahOf(soon).kopek!.emanet);
  assert.match(soon.toast!.text, /Ozan/);
  const late = go(230, 20);
  assert.equal(mahOf(late).kopek, null, "it has stayed on the square");
});
