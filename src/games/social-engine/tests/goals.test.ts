import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct } from "../sim/services.ts";
import { CHAPTERS, GOALS, ahbap, goalMet, nextGoal } from "../sim/time/goals.ts";
import { walkTo } from "../sim/time/autopilot.ts";

const setClock = (w: World, day: number, tod: number): void => {
  w.tick = (day * DAY + tod - START_MIN) * TPM;
};
const run = (w: World, minutes: number): void => {
  for (let i = 0; i < minutes * TPM; i++) step(w);
};
const finish = (w: World, ids: string[]): void => {
  for (const id of ids) w.player.done[`g:${id}`] = 1;
};

test("the goal chain: seven chapters in order, the opening three as before, every chapter with goals", () => {
  assert.equal(new Set(GOALS.map((g) => g.id)).size, GOALS.length, "ids are unique");
  assert.deepEqual(CHAPTERS, ["İlk gün", "Geçim", "Mahalleli", "Ayakta", "Esnaf", "Yuva", "Mahallenin büyüğü"]);
  assert.deepEqual([...new Set(GOALS.map((g) => g.chapter))], CHAPTERS, "goals come chapter by chapter");
  for (const ch of CHAPTERS) assert.ok(GOALS.filter((g) => g.chapter === ch).length >= 3, `${ch} has at least three goals`);
  assert.deepEqual(GOALS.slice(0, 11).map((g) => g.id), ["out", "met", "tea", "ate", "errand", "fish", "treat", "slept", "tram", "friends", "rent"]);
  const w = createWorld(1);
  for (const g of GOALS) {
    assert.ok(g.text(w).length > 10, `${g.id} reads as a goal`);
    assert.equal(g.done(w), false, `${g.id} is not met by a newcomer`);
  }
});

test("goals are met by playing, latch once met, and the first one is stepping outside", () => {
  const w = createWorld(2);
  assert.equal(nextGoal(w)!.id, "out");
  // out of the flat and into the street
  assert.ok(walkTo(w, 20.5, 16.5, 9000));
  w.player.done.out = 1; // the interface sets this when it sees the player outdoors
  run(w, 6);
  assert.ok(w.player.done["g:out"], "latched");
  assert.notEqual(nextGoal(w)!.id, "out");
  // three friends, then the friendships cool: the goal stays met
  for (const n of w.npcs.slice(0, 3)) n.rel.player = 25;
  run(w, 6);
  assert.ok(w.player.done["g:friends"]);
  for (const n of w.npcs) n.rel.player = 0;
  assert.equal(ahbap(w), 0);
  assert.ok(goalMet(w, GOALS.find((g) => g.id === "friends")!), "still met");
  // it survives a save
  const back = decodeSave(encodeSave(w));
  assert.ok(goalMet(back, GOALS.find((g) => g.id === "friends")!));
});

test("finishing a chapter lifts the spirits and is announced; a long chapter gets you talked about", () => {
  const w = createWorld(3);
  run(w, 2);
  Object.assign(w.player.done, { out: 1, met: 3, tea: 1 });
  const mood = w.player.stats.moral;
  run(w, 6);
  assert.ok(!w.toast?.text.includes("«İlk gün» tamam"), "not until the last goal of it");
  w.player.done.ate = 1;
  run(w, 6);
  assert.match(w.toast!.text, /«İlk gün» tamam/);
  assert.ok(w.player.stats.moral >= mood + 3.9);
  // the middle chapter, met by its numbers
  finish(w, GOALS.filter((g) => ["Geçim", "Mahalleli"].includes(g.chapter)).map((g) => g.id));
  const p = w.player;
  Object.assign(p.done, { errand: 12, rent: 3, cooked: 1, gig: 3, drive: 1, elden: 1, furnished: 1, wish: 1, isegiris: 1 });
  p.fin.bank = 1000;
  p.stats.itibar = 30;
  p.coal = 250;
  // and one story brought to an end, whichever way it went
  p.story.nuri = { at: "", wait: 0, end: "kurtuldu", f: {} };
  const known = p.stats.taninirlik,
    feed = w.feed.length;
  run(w, 6);
  for (const id of ["errands", "bank", "rents", "word", "cook", "coal", "storyEnd", "gig", "drive", "elden", "nest", "wish", "kadro"]) assert.ok(p.done[`g:${id}`], id);
  assert.match(w.toast!.text, /«Ayakta» tamam/);
  assert.ok(p.stats.taninirlik >= known + 1.9);
  assert.ok(w.feed.length > feed && /Çay ocağında Ada'nın adı/.test(w.feed[w.feed.length - 1].text));
  assert.equal(nextGoal(w)!.chapter, "Esnaf");
});

test("the trade chapter: opening a business and closing a month in profit", () => {
  const w = createWorld(4);
  const p = w.player;
  finish(w, GOALS.filter((g) => CHAPTERS.indexOf(g.chapter) < 4).map((g) => g.id));
  // a Tuesday morning, the accountant's office open
  setClock(w, 7, hm(10));
  p.money = 3000;
  assert.match(serviceAct(w, "ticaret", "ac:tezgah", 0), /Hayırlı olsun/);
  run(w, 6);
  assert.ok(p.done["g:biz"]);
  assert.ok(!p.done["g:bizProfit"]);
  // the month closes on the 1st at nine: a good month's takings pay the costs and the tax and leave some over
  p.biz!.month = 2000;
  p.biz!.cash = 2000;
  setClock(w, 13, hm(8, 55)); // 1 May 2017
  run(w, 12);
  assert.equal(p.done.bizProfit, 1);
  assert.ok(p.done["g:bizProfit"]);
  // a month in the red does not count
  p.biz!.month = -100;
  setClock(w, 44, hm(8, 55)); // 1 June 2017
  run(w, 12);
  assert.equal(p.done.bizProfit, 1);
});

test("a home of one's own, eight friends and a family make the home chapter; the last one asks for a name", () => {
  const w = createWorld(5);
  const p = w.player;
  finish(w, GOALS.filter((g) => CHAPTERS.indexOf(g.chapter) < 5).map((g) => g.id));
  run(w, 2);
  p.home.tier = 2;
  for (const n of w.npcs.slice(0, 8)) n.rel.player = 30;
  p.love.stage = 3;
  run(w, 6);
  assert.equal(nextGoal(w)!.id, "guest", "a home is a place people come to");
  p.done.guest = 3;
  run(w, 6);
  assert.match(w.toast!.text, /«Yuva» tamam/);
  assert.equal(nextGoal(w)!.id, "known");
  for (const n of w.npcs) p.met[n.id] = { n: 1, day: 0, facts: 0, small: -1, news: -1 };
  p.stats.nufuz = 30;
  p.stats.itibar = 70;
  p.stats.taninirlik = 60;
  run(w, 6);
  assert.equal(nextGoal(w), null, "nothing left: the chain is done");
  assert.match(w.toast!.text, /Mahallenin büyüğüsün/);
  assert.ok(minuteOf(w) > 0 && DAY > 0);
  stepMany(w, 10 * TPM);
});
