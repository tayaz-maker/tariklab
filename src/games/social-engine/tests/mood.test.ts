import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { WEARY_DAYS } from "../sim/stats.ts";
import { interact, talkChoose, talkEnd, talkStart } from "../sim/player.ts";
import { honestLife } from "./economy.ts";

const setClock = (w: World, day: number, tod: number): void => {
  w.tick = (day * DAY + tod - START_MIN) * TPM;
};
/** Days in the tea house, fed and rested, doing nothing that counts as a breather. */
function idle(w: World, days: number): number[] {
  const p = w.player,
    out: number[] = [];
  for (let d = 0; d < days; d++) {
    for (let i = 0; i < DAY * TPM; i++) {
      step(w);
      if (p.sleepUntil) continue;
      [p.x, p.y] = [5.5, 16.5];
      p.hunger = 20;
      p.energy = 80;
    }
    out.push(p.stats.moral);
  }
  return out;
}

test("days on end with no breather wear the spirits down, and say so", () => {
  const w = createWorld(81);
  setClock(w, 20, hm(7));
  w.player.stats.moral = 80;
  w.player.done.restDay = dayOf(minuteOf(w));
  w.player.rent = { due: 400 * DAY, owed: 0, since: 0 }; // rent owed would weigh on its own
  w.player.money = 5000;
  let told = false;
  const days = idle(w, 6);
  told = /soluklanmadın/.test(w.toast?.text ?? "") || told;
  // the first days only settle a little; once weary, the fall is steady
  assert.ok(days[WEARY_DAYS - 2] > 74, `still fine on day ${WEARY_DAYS - 1} (${days.map((v) => v.toFixed(1))})`);
  assert.ok(days[5] < days[2] - 6, `then worn down (${days.map((v) => v.toFixed(1))})`);
  assert.ok(days[5] > 30, "but not to nothing in a week");
  // the toast comes at ten in the morning on a weary day
  setClock(w, dayOf(minuteOf(w)) + 1, hm(9, 59));
  for (let i = 0; i < 2 * TPM; i++) step(w);
  told = told || /soluklanmadın/.test(w.toast?.text ?? "");
  assert.ok(told, "and the player is told why");
});

test("a word with someone, a glass of tea, a cat or a bench is a breather; business is not", () => {
  const w = createWorld(82);
  setClock(w, 20, hm(9));
  for (let i = 0; i < 90 * TPM; i++) step(w);
  const p = w.player;
  p.done.restDay = 0;
  // whoever is at their counter
  let who = w.npcs.find((n) => !n.hidden && n.act.type === "work" && n.pi >= n.path.length && n.job?.kind === "vendor");
  for (let i = 0; i < 120 && !who; i++) {
    for (let k = 0; k < TPM; k++) step(w);
    who = w.npcs.find((n) => !n.hidden && n.act.type === "work" && n.pi >= n.path.length && n.job?.kind === "vendor");
  }
  assert.ok(who, "a shopkeeper at work");
  [p.x, p.y] = [who.x + 0.5, who.y];
  assert.ok(talkStart(w, who.id));
  if (w.convo!.opts.some((o) => o.id === "job")) talkChoose(w, "job");
  assert.equal(p.done.restDay, 0, "asking for work is not a breather");
  p.errand = null;
  assert.ok(talkChoose(w, "small"));
  assert.equal(p.done.restDay, dayOf(minuteOf(w)), "small talk is");
  talkEnd(w);
  // a cat
  p.done.restDay = 0;
  const cat = w.cats[0];
  [p.x, p.y] = [cat.x, cat.y];
  assert.ok(interact(w));
  assert.equal(p.done.restDay, dayOf(minuteOf(w)));
});

test("over six weeks, an honest worker who never stops for a word ends up gloomy; one who does stays in good spirits", () => {
  const grind = honestLife(3, 45, "tasra", false).w.player.stats.moral,
    rest = honestLife(3, 45, "tasra", true).w.player.stats.moral;
  assert.ok(grind < 65, `all work: morale ${grind.toFixed(0)}`);
  assert.ok(rest > grind + 20, `a daily word: morale ${rest.toFixed(0)}`);
});
