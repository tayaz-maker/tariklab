import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { openingStart } from "../sim/time/opening.ts";
import { leadOf, leadOpts, needOf } from "../sim/time/guide.ts";
import { GOALS } from "../sim/time/goals.ts";
import { interact, talkChoose, talkStart } from "../sim/player.ts";
import { walkTo } from "../sim/time/autopilot.ts";
import { findPath } from "../sim/path.ts";
import { SERVICES, SPOTS, buildingById, venueAt } from "../world/map.ts";

const run = (w: World, minutes: number): void => {
  for (let i = 0; i < minutes * TPM; i++) step(w);
};
const until = (w: World, ok: () => boolean, minutes: number): boolean => {
  for (let i = 0; i < minutes * TPM; i++) {
    if (ok()) return true;
    step(w);
  }
  return ok();
};
const life = (seed: number): World => {
  const w = createWorld(seed, "Ada");
  openingStart(w);
  return w;
};
const say = (w: World, id: string): void => {
  assert.ok(w.convo?.opts.some((o) => o.id === id), `${id} is on offer (${w.convo?.opts.map((o) => o.id).join(", ")})`);
  assert.ok(talkChoose(w, id));
};
/** Go where the guide points and speak to whoever is there. */
const follow = (w: World, id: string): void => {
  for (let k = 0; k < 40 && w.convo?.npc !== id; k++) {
    const l = leadOf(w);
    assert.equal(l?.npc, id, `the guide points at ${id} (it says ${l?.id}: ${l?.text})`);
    walkTo(w, l!.at![0], l!.at![1], 400);
    if (!w.convo) talkStart(w, id);
  }
  assert.equal(w.convo?.npc, id);
};

test("the first morning comes to the door: somebody within a minute, a choice at once", () => {
  for (const seed of [1, 7, 99, 1234, 20170418]) {
    const w = life(seed);
    assert.ok(until(w, () => !!w.convo, 30), "the landlady speaks first, whatever the player does");
    assert.equal(w.convo!.npc, "sukran");
    assert.ok(minuteOf(w) - hm(7) <= 20, "a game minute is a second: that is well inside the first minute");
    assert.equal(w.convo!.opts.length, 3, "and asks for an answer");
    // she stands beside the player, not on top of them
    const n = w.npcs.find((q) => q.id === "sukran")!;
    assert.ok(Math.abs(n.x - w.player.x) > 0.6, "side by side");
  }
});

test("every way through the first morning leads on: money, a risk and a story within ten real minutes", () => {
  for (const door of ["tutar", "sure", "ters"])
    for (const tea of ["sagol", "kim"])
      for (const corner of ["al", "sor", "yok"]) {
        const w = life(41 + door.length * 7 + tea.length * 3 + corner.length),
          p = w.player,
          m0 = minuteOf(w),
          purse = p.money,
          due = p.rent.due;
        until(w, () => !!w.convo, 30);
        say(w, `acilis:${door}`);
        say(w, "bye");
        assert.equal(p.opening!.at, "cay");
        assert.equal(!!p.errand, door !== "ters", "the pot is the player's to carry unless they were rude");
        assert.ok(p.rent.due === due || (door === "sure" && p.rent.due === due + 7 * DAY));
        run(w, 2);
        follow(w, "riza");
        if (door !== "ters") say(w, "give");
        assert.ok(p.done.tea, "the first tea is on the house");
        assert.ok(p.money > purse - 0.01 && (door === "ters" || p.money >= purse + 9), "carrying the pot was paid for");
        say(w, `acilis:${tea}`);
        say(w, "bye");
        assert.equal(p.opening!.at, "zarf");
        follow(w, "cemo");
        const heat = p.law.heat;
        say(w, `acilis:${corner}`);
        say(w, "bye");
        assert.equal(p.opening!.at, "nuri");
        if (corner === "al") assert.equal(p.errand?.to, "sedat", "the envelope is a real errand");
        if (corner === "yok") assert.equal(p.errand, null);
        assert.equal(p.law.heat, heat, "a promise is no crime yet");
        follow(w, "nuri");
        say(w, "story:nuri1");
        say(w, "pick:nuri1:yok");
        say(w, "bye");
        run(w, 2);
        assert.equal(p.opening!.at, "", "the morning is over");
        assert.ok(minuteOf(w) - m0 < 600, `ten real minutes at the most (${minuteOf(w) - m0})`);
        assert.ok(p.done.met >= 3, "three neighbours met on the way");
      }
});

test("the envelope: a policeman who comes close looks twice, once, and Sedat Reis has a word to say", () => {
  const outcomes = new Set<string>();
  for (let seed = 1; seed <= 14; seed++) {
    const w = life(seed),
      p = w.player;
    p.opening!.at = "nuri";
    p.opening!.f.zarf = 1;
    p.errand = { from: "cemo", to: "sedat", what: "zarfı", pay: 60, due: minuteOf(w) + 400 };
    Object.assign(p, { x: 24.5, y: 17.5 });
    const cop = w.npcs.find((n) => n.job?.route === "devriye")!;
    Object.assign(cop, { hidden: null, x: 25.5, y: 17.5, path: [], pi: 0, goal: null, act: { type: "idle", until: minuteOf(w) + 60 } });
    run(w, 1);
    assert.equal(p.opening!.f.bakis, 1);
    if (p.errand) outcomes.add("passed");
    else {
      outcomes.add("caught");
      assert.ok(p.law.heat >= 11, "the name goes into the book");
    }
    const heat = p.law.heat;
    run(w, 5);
    assert.ok(p.law.heat <= heat, "he does not ask twice");
    if (p.errand) {
      const s = w.npcs.find((n) => n.id === "sedat")!;
      Object.assign(s, { hidden: null, x: 23.5, y: 17.5, path: [], pi: 0, goal: null, act: { type: "idle", until: minuteOf(w) + 60 } });
      assert.ok(talkStart(w, "sedat"));
      const money = p.money;
      say(w, "give");
      assert.ok(p.money > money + 40);
      assert.match(w.convo!.text, /Sedat Reis/);
    }
  }
  assert.deepEqual([...outcomes].sort(), ["caught", "passed"], "a real roll, with both ends to it");
});

test("a morning nobody follows up lets its people go, and lives without one are as they were", () => {
  const w = life(5);
  w.player.sleepUntil = minuteOf(w) + 2 * DAY; // sleeps through it all
  run(w, DAY + 5);
  assert.equal(w.player.opening!.at, "");
  for (const id of ["sukran", "cemo", "nuri", "riza"]) assert.notEqual(w.npcs.find((n) => n.id === id)!.act.until, Infinity);
  assert.equal(createWorld(5).player.opening, undefined);
  // it is part of the life: a save in the middle of it goes on from there
  const half = life(6);
  until(half, () => !!half.convo, 30);
  talkChoose(half, "acilis:tutar");
  const back = decodeSave(encodeSave(half));
  assert.equal(back.player.opening!.at, "cay");
  run(half, 30);
  run(back, 30);
  assert.equal(encodeSave(back), encodeSave(half), "and goes on in exactly the same way");
});

test("the guide has a place to send the player for every goal that is had somewhere", () => {
  const placeless = new Set(["word", "coal", "bizProfit", "worth", "family", "pull", "elder"]);
  const w = createWorld(11);
  // the first day is a Tuesday: by half past eleven the shops and the market are open
  const p = w.player;
  run(w, 270);
  Object.assign(p, { x: 20.5, y: 11.5, money: 5000 });
  for (const n of w.npcs.slice(0, 12)) p.met[n.id] = { n: 2, day: -1, facts: 0, small: -1, news: -1 };
  p.rent.owed = 650;
  p.rent.since = minuteOf(w);
  for (const g of GOALS) {
    for (const o of GOALS) p.done[`g:${o.id}`] = 1;
    delete p.done[`g:${g.id}`];
    if (g.done(w)) continue; // met already by the way this life was set up
    if (g.id === "slept") {
      // the bed is only the answer after dark
      assert.equal(leadOf(w)?.at, undefined);
      continue;
    }
    const l = leadOf(w);
    assert.equal(l?.id, g.id);
    assert.ok(l!.text.length > 5 && l!.chapter === g.chapter);
    if (placeless.has(g.id)) continue;
    if (l!.app) {
      assert.ok(["gig", "kadro", "elden", "nest", "guest"].includes(g.id), g.id); // work, second-hand things, furniture and friends are on the telephone, wherever one stands
      continue;
    }
    assert.ok(l!.at, `${g.id} has a place`);
    assert.ok(findPath(p.x, p.y, l!.at![0], l!.at![1]).length > 0 || Math.hypot(p.x - l!.at![0], p.y - l!.at![1]) < 1.5, `${g.id}: there is a way there`);
    // an empty shop has no counter yet: there it is the room's own door
    if (l!.svc?.startsWith("yer:")) assert.equal(l!.at![0], buildingById(l!.svc.slice(4)).door!.out[0] + 0.5, `${g.id}: the door of a real room`);
    else if (l!.svc) assert.ok(SERVICES.some((s) => s.id === l!.svc && s.x === l!.at![0]), `${g.id}: a real counter`);
  }
});

test("in a conversation the guide's finger points at one option, and at the right one", () => {
  const w = life(3),
    p = w.player;
  until(w, () => !!w.convo, 30);
  assert.equal(leadOpts(w, leadOf(w), needOf(w)).size, 0, "a real choice is the player's own: nothing is pointed at");
  talkChoose(w, "acilis:tutar");
  talkChoose(w, "bye");
  follow(w, "riza");
  assert.deepEqual([...leadOpts(w, leadOf(w), needOf(w))], ["give"]);
  // hungry at a counter: the dish that fills best
  p.opening!.at = "";
  p.errand = null;
  w.convo = null;
  p.hunger = 80;
  const need = needOf(w)!;
  assert.equal(need.id, "aclik");
  assert.ok(need.at && need.npc && need.opts![0].startsWith("buy:"));
});

test("a need speaks up only when it presses, one at a time, the worst first", () => {
  const w = createWorld(8),
    p = w.player;
  run(w, 240);
  Object.assign(p, { x: 24.5, y: 17.5, hunger: 30, energy: 80 });
  p.stats.saglik = 80;
  p.stats.moral = 60;
  assert.equal(needOf(w), null);
  p.stats.moral = 10;
  assert.equal(needOf(w)!.id, "moral");
  p.stats.saglik = 10;
  assert.equal(needOf(w)!.id, "hasta");
  p.energy = 8;
  assert.equal(needOf(w)!.id, "yorgun");
  assert.ok(needOf(w)!.at, "there is a bench somewhere");
  p.hunger = 93;
  assert.match(needOf(w)!.text, /Açlık/);
  p.held = "hastane";
  assert.equal(needOf(w), null, "nobody nags a patient");
});

test("the guide leads through a whole evening: bed after dark, and it is slept in", () => {
  const w = createWorld(12),
    p = w.player;
  for (const g of GOALS) p.done[`g:${g.id}`] = 1;
  delete p.done["g:slept"];
  w.tick = (0 * DAY + hm(21) - START_MIN) * TPM;
  run(w, 2);
  const l = leadOf(w)!;
  assert.equal(l.id, "slept");
  assert.equal(SPOTS["home.bed"].x, l.at![0]);
  Object.assign(p, { x: 10.5, y: 6.5 });
  assert.equal(venueAt(p.x, p.y)?.id, "marti");
  walkTo(w, l.at![0], l.at![1], 300);
  assert.ok(interact(w));
  assert.ok(p.sleepUntil > 0);
});

test("a goal the player is already walking to stays the goal while it can be had", () => {
  let seen = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const w = createWorld(seed),
      p = w.player;
    // the first day is behind them, and the morning is getting on
    for (const g of GOALS.filter((q) => q.chapter === GOALS[0].chapter)) p.done[`g:${g.id}`] = 1;
    p.money = 200;
    p.done.errand = 1;
    p.done["g:errand"] = 1;
    while (todOf(minuteOf(w)) < 11 * 60) {
      step(w);
      Object.assign(p, { hunger: 10, energy: 90 });
    }
    const first = leadOf(w)!,
      // another goal of the same chapter that could be had just as well
      other = GOALS.filter((g) => g.chapter === first.chapter && g.id !== first.id).map((g) => leadOf(w, g.id)!).find((l) => l.id !== first.id);
    if (!other) continue;
    seen++;
    assert.ok(other.at || other.app, `seed ${seed}: ${other.id} can be had`);
    assert.equal(leadOf(w, other.id)!.id, other.id, "whoever is on the way there is not turned round");
    p.done[`g:${other.id}`] = 1;
    assert.equal(leadOf(w, other.id)!.id, first.id, "and once it is done, the next in order");
  }
  assert.ok(seen >= 4, `${seen} mornings with two things to do`);
});
