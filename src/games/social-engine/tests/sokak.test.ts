// A word across the pavement: what a greeting is worth, whom a jab makes laugh and whom it does not, two people talked down, and a street that empties
// when somebody has seen what is in a belt.
import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { TPM, minuteOf } from "../core/time.ts";
import { roomAt } from "../world/map.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { fightAct, startFight } from "../sim/crime/fight.ts";
import { visible } from "../sim/people/npc.ts";
import { bagirir, panik, soyle, yakin } from "../sim/people/sokak.ts";
import { YATISTIR } from "../world/people/sokak.ts";

const OUT: [number, number] = [30.5, 15.5];
/** Somebody standing beside the player in the open, and nobody else about. */
function beside(w: World, id: string, rel = 0, at = 1.6): Npc {
  const n = w.npcs.find((q) => q.id === id)!;
  for (const q of w.npcs) if (q !== n) q.hidden = q.home;
  Object.assign(n, { hidden: null, x: OUT[0] + at, y: OUT[1], path: [], pi: 0, goal: null, tram: null, rides: undefined });
  n.act = { type: "idle", until: minuteOf(w) + 60, data: undefined, spot: undefined };
  n.rel.player = rel;
  Object.assign(w.player, { x: OUT[0], y: OUT[1], seat: null });
  w.chats = [];
  return n;
}
/** A dry day at noon, a week into a life, with nothing pressing. */
const made = new Map<number, string>();
function noon(seed = 5): World {
  if (!made.has(seed)) {
    const w = createWorld(seed, "Deniz", undefined, true, {}),
      p = w.player;
    if (p.opening) p.opening.at = "";
    w.tick = (24 * 60 * 9 + 12 * 60 - 300) * TPM;
    minuteOf(w);
    w.weather = { kind: "clear", from: 0, to: 0 };
    Object.assign(p, { money: 400, hunger: 10, energy: 90, x: OUT[0], y: OUT[1] });
    p.fin.bank = 500;
    p.rent.due = p.phone.plan = p.career.next = 1e12;
    if (p.family) p.family.next = 1e12;
    stepMany(w, TPM);
    made.set(seed, JSON.stringify(w));
  }
  return JSON.parse(made.get(seed)!) as World;
}

test("a greeting is heard in the open, is worth a little once a day, and is answered by how they stand", () => {
  const w = noon();
  const n = beside(w, "emre", 30);
  assert.equal(roomAt(Math.floor(OUT[0]), Math.floor(OUT[1])), 0, "the test stands in the street");
  assert.deepEqual(yakin(w)?.can, ["selam", "satas"]);
  const before = n.rel.player!;
  soyle(w, "selam");
  assert.ok(n.rel.player! > before, "worth a little");
  assert.ok(w.soz && w.soz.kim === "emre" && w.soz.ben && w.soz.o, "said and answered");
  const once = n.rel.player!;
  soyle(w, "selam");
  assert.equal(n.rel.player, once, "the second one of the day is only good manners");
  // too far away, indoors, or on two wheels: nobody hears
  n.x = OUT[0] + 7;
  assert.equal(yakin(w), null);
  assert.equal(soyle(w, "selam"), "");
});

test("a dozen people greeted in a day, and the street says so once", () => {
  const w = noon();
  const itibar = w.player.stats.itibar;
  for (const id of w.npcs.map((n) => n.id).slice(0, 14)) {
    beside(w, id, 5);
    soyle(w, "selam");
  }
  assert.ok(w.player.stats.itibar > itibar, `${itibar} → ${w.player.stats.itibar}`);
  assert.ok(w.player.stats.itibar < itibar + 2.1);
});

test("a jab: a friend laughs, an old man is hurt, a policeman writes, somebody hard may answer with his hands", () => {
  const w = noon();
  let n = beside(w, "tolga", 60);
  const moral = w.player.stats.moral;
  soyle(w, "satas");
  assert.ok(n.rel.player! >= 60 && w.player.stats.moral >= moral && !w.fight, "among friends");
  n = beside(w, "halil", 0);
  const din = w.player.stats.maneviyat;
  soyle(w, "satas");
  assert.ok(n.rel.player! < 0 && w.player.stats.maneviyat < din && !w.fight, "an old man");
  assert.ok(yakin(w)!.can.includes("yatistir"), "it can be made good within the hour");
  n = beside(w, "cemal", 0);
  const heat = w.player.law.heat;
  assert.match(soyle(w, "satas"), /defter/);
  assert.ok(w.player.law.heat > heat);
  // over many days and people, it comes to blows now and then and not as a rule
  let fights = 0,
    all = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const v = noon(seed);
    for (const id of ["tuncay", "ferhat", "burak", "okan", "emre", "tolga", "ilyas", "kadir", "erkan", "cemo"]) {
      const q = beside(v, id, -20);
      soyle(v, "satas");
      all++;
      if (v.fight) {
        fights++;
        assert.equal(v.fight.foe, q.id);
        v.fight = null;
      }
    }
  }
  assert.ok(fights > all * 0.08 && fights < all * 0.75, `${fights} of ${all}`);
});

test("two who have begun to shout can be talked down, and sometimes cannot", () => {
  let held = 0,
    not = 0;
  for (let i = 0; i < 40; i++) {
    const w = noon(1 + (i % 5));
    const a = beside(w, "sami", 5),
      b = w.npcs.find((q) => q.id === "nurettin")!;
    Object.assign(b, { hidden: null, x: OUT[0] + 2.8, y: OUT[1], path: [], pi: 0, goal: null, tram: null });
    b.act = { type: "idle", until: minuteOf(w) + 60, data: undefined, spot: undefined };
    a.rel[b.id] = b.rel[a.id] = -40;
    w.chats = [{ a: a.id, b: b.id, start: minuteOf(w) - 1, until: minuteOf(w) + 9, topic: 0, seed: 3 }];
    w.rng2 = (w.rng2 + i * 7919) >>> 0;
    const at = yakin(w)!;
    assert.ok(at.iki && at.can.includes("yatistir"));
    soyle(w, "yatistir");
    if (YATISTIR.tuttu.includes(w.soz!.o)) {
      held++;
      assert.ok((a.rel[b.id] ?? 0) > -40 && w.chats.length === 0 && w.player.done.baris === 1);
    } else {
      not++;
      assert.equal(a.rel[b.id], -40);
    }
  }
  assert.ok(held > 6 && not > 4, `${held} held, ${not} did not`);
});

test("a jacket held open: only with something under it, and then the whole street is gone for a while", () => {
  const w = noon();
  const n = beside(w, "burak", 0);
  assert.ok(!yakin(w)!.can.includes("goster"));
  w.player.inv.bicak = 1;
  assert.ok(yakin(w)!.can.includes("goster"));
  // a dozen people about
  const crowd = w.npcs.filter((q) => q !== n && !["cemal", "kenan", "derya"].includes(q.id)).slice(0, 12);
  crowd.forEach((q, i) => {
    Object.assign(q, { hidden: null, x: OUT[0] - 5 + i * 0.9, y: OUT[1] + (i % 2 ? 1 : 0), path: [], pi: 0, goal: null, tram: null, rides: undefined });
    q.act = { type: "idle", until: minuteOf(w) + 60, data: undefined, spot: undefined };
  });
  const heat = w.player.law.heat,
    fond = n.rel.player!;
  soyle(w, "goster", n.id);
  assert.ok(w.player.law.heat > heat && n.rel.player! < fond - 10);
  const ran = crowd.filter((q) => q.goal?.type === "kacis");
  assert.ok(ran.length >= 8, `${ran.length} of ${crowd.length} ran`);
  assert.ok(crowd.some((q) => bagirir(w, q)), "somebody shouts");
  const from = ran.map((q) => Math.hypot(q.x - OUT[0], q.y - OUT[1]));
  for (let i = 0; i < TPM * 4; i++) step(w);
  const away = ran.filter((q, i) => q.hidden || Math.hypot(q.x - OUT[0], q.y - OUT[1]) > from[i] + 3);
  assert.ok(away.length >= ran.length * 0.8, `${away.length} of ${ran.length} got away`);
  assert.equal(bagirir(w, ran[0]), "", "and nobody shouts for ever");
  // and they come back to their lives
  for (let i = 0; i < TPM * 25; i++) step(w);
  assert.ok(!w.npcs.some((q) => q.goal?.type === "kacis" || q.act.type === "kacis"), "half an hour later nobody is running any more");
});

test("a blade drawn in a fight empties the street too; police and one's own people do not run", () => {
  const w = noon();
  const foe = beside(w, "ferhat", 0),
    seen = w.npcs.find((q) => q.id === "meltem")!,
    law = w.npcs.find((q) => q.id === "derya")!;
  for (const [q, dx] of [[seen, 3], [law, -3]] as const) {
    Object.assign(q, { hidden: null, x: OUT[0] + dx, y: OUT[1] + 1, path: [], pi: 0, goal: null, tram: null, rides: undefined });
    q.act = { type: "idle", until: minuteOf(w) + 60, data: undefined, spot: undefined };
  }
  w.player.inv.bicak = 1;
  startFight(w, { id: foe.id, name: foe.title, skill: 4 }, "darp", true);
  assert.ok(!w.npcs.some((q) => q.goal?.type === "kacis"), "fists alone draw a crowd");
  fightAct(w, "silah");
  assert.equal(seen.goal?.type, "kacis");
  assert.notEqual(law.goal?.type, "kacis");
  assert.ok(visible(law));
  // nobody about: nothing happens, and nothing is written
  const v = noon();
  beside(v, "ferhat", 0).hidden = "bakkal";
  const lines = v.feed.length;
  assert.equal(panik(v, OUT[0], OUT[1], 9), 0);
  assert.equal(v.feed.length, lines);
});
