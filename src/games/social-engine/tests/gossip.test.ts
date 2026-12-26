import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { crimeAct } from "../sim/crime/crime.ts";
import { talkChoose, talkStart } from "../sim/player.ts";
import { gossipOptions, knows, pass, reach, rumour } from "../sim/people/gossip.ts";
import { KINDS, heart, memoryLine, recall, remember } from "../sim/people/memory.ts";
import { AIMS, aimOptions } from "../sim/people/aims.ts";
import { PEOPLE } from "../world/people.ts";

const run = (w: World, minutes: number): void => {
  for (let i = 0; i < minutes * TPM; i++) {
    step(w);
    if (w.tick % TPM === 0) Object.assign(w.player, { hunger: 15, energy: 90 });
  }
};
const until = (w: World, tod: number): void => {
  do run(w, 1);
  while (todOf(minuteOf(w)) !== tod);
};
const by = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!;
/** Put a neighbour in front of the player and begin to talk. */
const meet = (w: World, id: string): void => {
  const p = w.player;
  w.convo = null;
  p.held = null;
  p.sleepUntil = 0;
  Object.assign(by(w, id), { x: p.x + 1, y: p.y, hidden: null, tram: null, path: [], pi: 0, goal: null, act: { type: "idle", until: minuteOf(w) + 60 } });
  assert.ok(talkStart(w, id), id);
};
const opts = (w: World): string[] => w.convo!.opts.map((o) => o.id);

test("what one neighbour sees, the next hears, until nearly everybody knows", () => {
  const w = createWorld(3),
    p = w.player;
  until(w, hm(11));
  const r = rumour(w, "hirsiz", "sen", "Ada, birinin cebine el atmış.", -6, ["muzeyyen"])!;
  assert.equal(reach(w, r), 1);
  const itibar = (p.stats.itibar = 50),
    stranger = by(w, "hatice"),
    was = stranger.rel.player ?? 0;
  run(w, 2 * DAY);
  const two = reach(w, r);
  assert.ok(two >= 12, `${two} after two days, when Müzeyyen Teyze has it`);
  run(w, 6 * DAY);
  const eight = reach(w, r);
  assert.ok(eight > two && eight > 38, `${eight} after eight`);
  assert.ok(knows(stranger, r) && (stranger.rel.player ?? 0) < was, "and it is held against the player");
  assert.ok(p.stats.itibar < itibar - 3);
  // the same thing again only makes the old story new
  const again = rumour(w, "hirsiz", "sen", "Ada, birinin cebine el atmış.", -6, ["muzeyyen"]);
  assert.notEqual(again, r, "eight days on it is another story");
  assert.equal(rumour(w, "hirsiz", "sen", "…", -6, ["riza"]), again);
});

test("a pocket picked badly is remembered by the one it belonged to, and mentioned", () => {
  let seen = 0;
  for (let seed = 1; seed < 30 && !seen; seed++) {
    const w = createWorld(seed, "Ada", undefined, false),
      p = w.player,
      n = by(w, "ismet");
    until(w, hm(11));
    [p.x, p.y] = [22.5, 14.5];
    Object.assign(n, { x: p.x + 1, y: p.y, hidden: null, tram: null, path: [], pi: 0, goal: null, act: { type: "idle", until: minuteOf(w) + 60 } });
    if (!/Hırsız var/.test(crimeAct(w, "suc", "yankesici"))) continue;
    seen++;
    assert.equal(recall(n, minuteOf(w))!.k, "caldi");
    assert.ok(w.talk.list.some((r) => r.k === "hirsiz" && knows(n, r)));
    let said = "";
    for (let d = 0; d < 12 && !said; d++) {
      run(w, DAY);
      said = memoryLine(w, n) ?? "";
    }
    assert.match(said, /cebimde|cüzdan/i);
  }
  assert.equal(seen, 1);
});

test("a grudge puts prices up and in the end shuts the counter; thanks bring them down; small things fade", () => {
  const w = createWorld(5),
    n = by(w, "hatice"),
    m = minuteOf(w);
  remember(w, n, "yardim", 5);
  assert.equal(heart(n, m), 5);
  assert.equal(heart(n, m + 200 * DAY), 0, "half a year on it is only a pleasant feeling");
  remember(w, n, "yardim", 5);
  assert.equal(n.mem!.length, 1);
  assert.equal(n.mem![0].v, 6, "twice weighs more than once");
  for (const k of KINDS) remember(w, n, k, 3);
  assert.ok(n.mem!.length <= 7, "nobody remembers everything");
  // a shop that will not serve
  const z = by(w, "ilyas");
  until(w, hm(8, 30));
  remember(w, z, "gasp", -10);
  w.player.x = z.x;
  w.player.y = z.y + 1;
  assert.ok(talkStart(w, "ilyas"));
  assert.ok(!opts(w).some((o) => o.startsWith("buy:")));
  assert.match(w.convo!.text, /satacak bir şeyim yok/);
});

test("a bad story can be set right with one listener at a time, and the word goes round after it", () => {
  let won = 0,
    lost = 0;
  for (let seed = 60; seed < 80; seed++) {
    const w = createWorld(seed),
      p = w.player,
      n = by(w, "cemil");
    until(w, hm(12));
    [p.x, p.y] = [22.5, 14.5];
    n.rel.player = 20;
    const r = rumour(w, "kavga", "sen", "Ada kavga çıkarmış.", -6, ["cemil"])!;
    const cold = n.rel.player!;
    meet(w, "cemil");
    assert.ok(opts(w).includes("laf:akla"));
    talkChoose(w, "laf:akla");
    assert.ok(!opts(w).includes("laf:akla"), "one try with each");
    if (!knows(n, r)) {
      won++;
      assert.ok(n.rel.player! > cold);
      assert.ok(w.talk.list.some((q) => q.k === `akla${r.id}` && q.v > 0));
    } else lost++;
  }
  assert.ok(won >= 4 && lost >= 4, `${won} convinced, ${lost} not`);
});

test("a story passed on by the player travels, and the one it is about may hear who began it", () => {
  const w = createWorld(9),
    p = w.player;
  until(w, hm(12));
  [p.x, p.y] = [22.5, 14.5];
  const r = rumour(w, "dert:okan", "okan", "Okan Bey istifa edip pasta yapacakmış.", 1, ["aylin"])!;
  by(w, "aylin").rel.player = 20;
  by(w, "burak").rel.player = 20;
  meet(w, "aylin");
  talkChoose(w, "news");
  assert.match(w.convo!.text, /pasta/, "news is what this neighbour has heard");
  assert.ok(w.talk.heard.includes(r.id));
  assert.equal(gossipOptions(w, by(w, "okan")).length, 0, "not to his own face");
  meet(w, "burak");
  talkChoose(w, "laf:yay");
  assert.ok(knows(by(w, "burak"), r) && r.mine);
  // forty different ends to the same evening: Burak and Okan stand talking
  const hears = (from: World): number => {
    let n = 0;
    for (let i = 0; i < 40; i++) {
      const v = structuredClone(from);
      v.rng2 = (v.rng2 + i * 7919) >>> 0;
      pass(v, by(v, "burak"), by(v, "okan"));
      if (recall(by(v, "okan"), minuteOf(v))?.k === "dedikodu") n++;
    }
    return n;
  };
  assert.equal(hears(w), 0, "a harmless word is not carried back to him");
  const hard = rumour(w, "iftira:okan", "okan", "Okan Bey patronun masasından para almış.", -6, ["aylin"])!;
  w.talk.heard.push(hard.id);
  meet(w, "burak");
  talkChoose(w, "laf:yay");
  assert.ok(knows(by(w, "burak"), hard) && hard.mine);
  const told = hears(w);
  assert.ok(told >= 6 && told <= 34, `${told} of 40 evenings`);
});

test("everybody is after something of their own; left alone some of it comes off and some does not", () => {
  for (const id of Object.keys(AIMS)) {
    const d = AIMS[id];
    assert.ok(PEOPLE.some((q) => q.id === id), id);
    assert.ok(d.way !== "para" || d.cost! > 100, id);
    assert.ok(d.way !== "laf" || (d.ask && d.yes && d.no && PEOPLE.some((q) => q.id === d.who)), id);
    assert.ok(d.say && d.done && d.fail && d.after, id);
  }
  let good = 0,
    bad = 0;
  for (const seed of [1, 2]) {
    const w = createWorld(seed, "Ada", undefined, false);
    assert.equal(by(w, "nurettin").rel.halil, -40, "two who have not spoken since 1979");
    run(w, 120 * DAY);
    good += w.npcs.filter((n) => n.aim?.st === "oldu").length;
    bad += w.npcs.filter((n) => n.aim?.st === "olmadi").length;
    assert.ok(w.feed.length || w.talk.list.length);
  }
  assert.ok(good >= 12 && bad >= 4, `${good} came off, ${bad} did not`);
});

test("money, a word in the right ear or a push: each helps where it belongs, and is remembered for years", () => {
  const w = createWorld(12),
    p = w.player;
  until(w, hm(12));
  [p.x, p.y] = [22.5, 14.5];
  p.money = 2000;
  // money
  const h = by(w, "ilyas");
  h.rel.player = 20;
  h.aim!.p = 40;
  meet(w, "ilyas");
  talkChoose(w, "dert:sor");
  assert.match(w.convo!.text, /tabla/);
  for (let k = 0; k < 3; k++) if (opts(w).includes("dert:ver")) talkChoose(w, "dert:ver");
  assert.equal(h.aim!.st, "oldu", "three times over the odds and it is bought");
  assert.ok(p.money < 2000 && h.rel.player! > 40);
  assert.equal(recall(h, minuteOf(w))!.k, "dilek");
  // a word: somebody asks, somebody else has to be asked
  let mended = 0;
  for (let k = 0; k < 14 && !mended; k++) {
    const v = createWorld(100 + k),
      q = v.player;
    until(v, hm(12));
    [q.x, q.y] = [22.5, 14.5];
    const a = by(v, "muzeyyen"),
      b = by(v, "feride");
    a.rel.player = b.rel.player = 40;
    assert.equal(a.rel.feride, -40);
    meet(v, "muzeyyen");
    talkChoose(v, "dert:sor");
    talkChoose(v, "dert:araci");
    meet(v, "feride");
    assert.ok(opts(v).includes("dert:rica:muzeyyen"));
    talkChoose(v, "dert:rica:muzeyyen");
    if (a.aim!.st !== "oldu") {
      assert.ok(!aimOptions(v, b).some((o) => o.id.startsWith("dert:rica")), "she is asked once");
      continue;
    }
    mended++;
    assert.equal(a.rel.feride, 70);
    assert.equal(recall(b, minuteOf(v))!.k, "baristirdi");
  }
  assert.equal(mended, 1);
  // a push, no more than every few days
  const o = by(w, "ozan");
  o.rel.player = 30;
  meet(w, "ozan");
  talkChoose(w, "dert:sor");
  const was = o.aim!.p;
  talkChoose(w, "dert:cesaret");
  assert.ok(o.aim!.p > was);
  assert.ok(!opts(w).includes("dert:cesaret"));
  assert.ok(dayOf(minuteOf(w)) >= 0);
});

test("two who find each other share a roof, and a scooter saved for stands at the kerb", () => {
  const w = createWorld(21, "Ada", undefined, false),
    f = by(w, "ferhat"),
    b = by(w, "baris"),
    cars = w.street.length;
  f.aim!.p = 99.9;
  b.aim!.p = 99.9;
  run(w, DAY);
  assert.equal(f.aim!.st, "oldu");
  assert.equal(f.home, by(w, "elif").home);
  assert.equal(w.street.length, cars + 1);
  run(w, 2 * DAY);
  assert.ok(w.npcs.every((n) => Number.isFinite(n.x) && Number.isFinite(n.y)));
});
