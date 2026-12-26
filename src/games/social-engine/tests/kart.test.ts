// A card with three errands a day, a parcel, and stone, paper, scissors: that the errands are the same for the same life, can be done and are counted once;
// that a taste is a taste for life and can be learnt; and that whoever reads a face wins more often than whoever does not.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { momentAct, momentView, ownToAnswer } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { bilinir, isOf, kartlarMinute, nerede, niyet, sayac, sever, tkmBasla, tkmWhy, yolla, yollaWhy, yuzu } from "../sim/play/kart.ts";
import { mahOf } from "../sim/street/quarter.ts";
import { soyle } from "../sim/people/sokak.ts";
import { talkChoose, talkStart } from "../sim/player.ts";
import { DOLU, EL, ISLER_K, ODUL, PAKET } from "../world/play/kart.ts";
import { SPOTS } from "../world/map.ts";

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
  p.phone.who = w.npcs.slice(0, 12).map((n) => n.id);
  stepMany(w, TPM * 6);
  return w;
}
const to = (w: World, day: number, tod: number): void => void (w.tick = (day * DAY + tod - 300) * TPM);
const tick = (w: World): void => kartlarMinute(w, mahOf(w), minuteOf(w));

test("every morning three errands, not alike, not yesterday's, and the same for the same life", () => {
  const a = life(),
    b = life(),
    seen = new Set<string>();
  assert.ok(mahOf(a).kart, "there is a card in every pocket");
  let last: string[] = [];
  for (let d = 10; d < 70; d++) {
    to(a, d, hm(7));
    to(b, d, hm(7));
    tick(a);
    tick(b);
    const k = mahOf(a).kart!;
    assert.deepEqual(k, mahOf(b).kart);
    assert.equal(k.l.length, 3);
    assert.equal(new Set(k.l).size, 3);
    assert.ok(k.l.every((id) => !last.includes(id)), `day ${d}`);
    last = k.l;
    k.l.forEach((id) => seen.add(id));
  }
  assert.ok(seen.size >= ISLER_K.length - 2, [...seen].join());
  assert.equal(a.rng2, b.rng2);
});

test("each errand is read from something that really happens, is stamped once, and three of them are a day", () => {
  const w = life(),
    p = w.player,
    q = mahOf(w),
    put = (l: string[]): void => void (q.kart = { d: dayOf(minuteOf(w)), l, b: l.map((id) => sayac(w, id)), ok: 0, muhur: 0, dolu: 0, tam: 0 });
  put(["selam", "bank", "uc"]);
  // three greetings
  for (const id of ["emre", "tolga", "burak"]) {
    for (const n of w.npcs) n.hidden = n.home;
    const n = w.npcs.find((x) => x.id === id)!;
    Object.assign(n, { hidden: null, x: p.x + 1.5, y: p.y, path: [], pi: 0, goal: null, tram: null, rides: undefined });
    soyle(w, "selam");
    if (id === "tolga") {
      tick(w);
      assert.equal(nerede(w, q.kart!, 0), 2);
      assert.equal(q.kart!.ok, 0);
    }
  }
  tick(w);
  assert.equal(q.kart!.ok, 1);
  assert.equal(q.kart!.muhur, 1);
  tick(w);
  assert.equal(q.kart!.muhur, 1, "a stamp is a stamp");
  // ten minutes on a bench
  const bench = Object.keys(SPOTS).find((id) => SPOTS[id].t === "bench")!;
  p.seat = bench;
  tick(w);
  tick(w);
  p.seat = null;
  assert.equal(q.kart!.ok, 3);
  // either end of it
  Object.assign(p, { x: 20, y: 15 });
  tick(w);
  Object.assign(p, { x: 95, y: 15 });
  const itibar = p.stats.itibar;
  tick(w);
  assert.equal(q.kart!.ok, 7);
  assert.equal(q.kart!.tam, 1);
  assert.ok(p.stats.itibar > itibar && w.toast);
});

test("every number an errand is read from is one the game moves", () => {
  const w = life(),
    all = ISLER_K.map(([id]) => id);
  for (const id of all) assert.equal(typeof sayac(w, id), "number", id);
  Object.assign(w.player.done, { selam: 3, kopek: 3, treat: 3, tuttu: 3, call: 3, groceries: 3, cooked: 3, hareket: 3, hediye: 3, tkm: 3, idman: 3, bindi: 3 });
  w.player.pets = 3;
  Object.assign(mahOf(w).f, { bankta: 3, ucta: 3 });
  w.player.met = { emre: { n: 3, day: 0, facts: 0, small: 0, news: 0 } } as never;
  for (const id of all) assert.equal(sayac(w, id), 3, id);
});

test("a full card is handed over: one prize after the other, and then from the beginning", () => {
  const w = life(),
    p = w.player,
    q = mahOf(w),
    said = new Set<string>();
  for (let i = 0; i < ODUL.length + 1; i++) {
    const before = JSON.stringify([p.inv, p.house.box, p.money, q.parca]);
    q.kart = { d: dayOf(minuteOf(w)), l: ["kedi", "kopek", "cay"], b: [p.pets - 1, 9, 9], ok: 0, muhur: DOLU - 1, dolu: i, tam: 0 };
    tick(w);
    assert.equal(q.kart.muhur, 0);
    assert.equal(q.kart.dolu, i + 1);
    assert.notEqual(JSON.stringify([p.inv, p.house.box, p.money, q.parca]), before, `prize ${i}`);
    said.add(w.toast!.text);
  }
  assert.equal(said.size, ODUL.length);
});

test("a parcel: paid for, on its way, and taken well or not as they are; what one has learnt is kept", () => {
  const w = life(),
    p = w.player,
    n = w.npcs.find((x) => p.phone.who.includes(x.id))!,
    [best, worst] = sever(n);
  assert.notEqual(best, worst);
  assert.deepEqual(sever(n), sever(life(9).npcs.find((x) => x.id === n.id)!), "a taste is a taste, in any life");
  const go = (i: number, day: number): number => {
    to(w, day, hm(12));
    const money = p.money + p.fin.bank,
      rel = (n.rel.player = 10);
    assert.match(yolla(w, n.id, PAKET[i][0]), /Kurye/);
    assert.ok(Math.abs(money - p.money - p.fin.bank - PAKET[i][2]) < 0.01);
    assert.equal(yolla(w, n.id, PAKET[i][0]), "", "one at a time");
    assert.match(yollaWhy(w, n.id), /yolda/);
    to(w, day, hm(12, 55));
    tick(w);
    assert.match(yollaWhy(w, n.id), /geçen gün/);
    return n.rel.player! - rel;
  };
  const loved = go(best, 12),
    lost = go(worst, 40);
  assert.ok(loved > 7 && lost < 2, `${loved}, ${lost}`);
  assert.equal(bilinir(w, n.id, PAKET[best][0]), 3);
  assert.equal(bilinir(w, n.id, PAKET[worst][0]), 1);
  assert.ok(p.phone.msgs.some((x) => x.from === n.id), "and they write");
  // sent at night it waits for the morning
  to(w, 60, hm(23));
  yolla(w, n.id, "corap");
  assert.equal(mahOf(w).yolda!.find((x) => !x.geri)!.m, 61 * DAY + hm(10));
  // now and then something comes back
  let back = 0;
  for (let d = 100; d < 700; d += 12) {
    to(w, d, hm(12));
    yolla(w, n.id, PAKET[best][0]);
    p.fin.bank = 900;
    for (let k = 0; k < 11; k++) {
      to(w, d + k, hm(13));
      const had = mahOf(w).yolda?.filter((x) => x.geri).length ?? 0;
      tick(w);
      if ((mahOf(w).yolda?.filter((x) => x.geri).length ?? 0) > had) back++;
    }
  }
  assert.ok(back > 6 && back < 32, `${back} of 50 came back with something`);
});

test("stone, paper, scissors: twice is enough, a face gives it away three times in four, and a different one on every face", () => {
  const w = life(),
    p = w.player;
  const n = w.npcs.find((x) => x.id === "emre")!;
  n.rel.player = 0;
  assert.ok(tkmWhy(w, n));
  const play = (n: World["npcs"][number], seed: number, read: boolean): boolean => {
    n.rel.player = 20;
    delete mahOf(w).f[`tkm:${n.id}`];
    to(w, 20 + seed, hm(12) + (seed % 50));
    tkmBasla(w, n.id);
    assert.ok(tkmWhy(w, n), "once a day");
    assert.ok(ownToAnswer(p.career.at!));
    const won = p.done.tkmAldi ?? 0;
    for (let i = 0; i < 12 && p.career.at; i++) {
      const v = momentView(w)!;
      assert.equal(v.ways.length, 3);
      assert.doesNotMatch(v.text + v.title, /[{}]|undefined|NaN/);
      // whoever reads: which hand goes with this face
      const face = niyet(w, p.career.at).yuz,
        el = [0, 1, 2].find((e) => yuzu(n, e) === face)!,
        said = momentAct(w, String(read ? (el + 1) % 3 : (seed + i) % 3));
      assert.ok(said && !/[{}]|undefined/.test(said), said);
    }
    assert.equal(p.career.at, null, "it comes to an end");
    return (p.done.tkmAldi ?? 0) > won;
  };
  let good = 0,
    blind = 0;
  const N = 200;
  for (let i = 0; i < N; i++) {
    const n = w.npcs[i % 20];
    if (play(n, i, true)) good++;
    if (play(n, i + 1000, false)) blind++;
  }
  assert.ok(good > N * 0.78, `${good} of ${N} with an eye on the face`);
  assert.ok(blind > N * 0.32 && blind < N * 0.62, `${blind} of ${N} without`);
  const faces = new Set(w.npcs.map((x) => EL.map((_, e) => yuzu(x, e)).join()));
  assert.ok(faces.size >= 5, "faces differ");
});

test("it is offered in a talk to whoever one knows, and pressing it plays", () => {
  const w = life(),
    p = w.player,
    n = w.npcs.find((x) => x.id === "burak")!;
  for (const q of w.npcs) q.hidden = q.home;
  Object.assign(n, { hidden: null, x: p.x + 1, y: p.y, path: [], pi: 0, goal: null, tram: null, rides: undefined });
  n.act = { type: "idle", until: minuteOf(w) + 60, data: undefined, spot: undefined };
  n.rel.player = 30;
  talkStart(w, n.id);
  for (let i = 0; i < 3 && w.convo && !w.convo.opts.some((o) => o.id === "tkm"); i++) talkChoose(w, w.convo.opts[0].id);
  assert.ok(w.convo?.opts.some((o) => o.id === "tkm"));
  talkChoose(w, "tkm");
  assert.equal(w.convo, null);
  assert.equal(p.career.at?.id, "tkm:burak");
  assert.equal(isOf("tkm")[2], 1);
});
