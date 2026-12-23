// Nothing comes of nothing: whatever is pressed at one counter, and then at that or any other, no two presses leave more
// money than there was, unless time, luck, risk or something of the player's own went into it. Every counter in the
// district is opened with money in the pocket, everything it offers is done, and after each of them everything that was
// not possible before.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { loanLeft, mortgageLeft } from "../sim/finance.ts";
import { KINDS, repairPrice, worthOf } from "../sim/wheels.ts";
import { SCRAP, askFor, worth } from "../sim/trade.ts";
import { GOODS } from "../world/goods.ts";
import { FURN, SECOND_HAND } from "../sim/house.ts";

/** Everywhere something is bought, sold, borrowed or paid. Left out: what turns on luck (the tables, the horses, a hand of
 *  cards) and what is taken rather than bought, both of which tests/lives.ts weighs over whole lives. */
const COUNTERS = "canta hayat pasaj atm banka kuyumcu tekel av torbaci silah gece emlak ticaret ibadet nikah daire sahaf avukat karakol eczane hamam muhtar tramvay kiralik galeri benzin giyim mobilya terzi berber".split(" ");

/** What the player could put on the table this minute, less all that is owed. */
function purse(w: World): number {
  const p = w.player,
    f = p.fin;
  return p.money + f.bank + (f.deposit?.amount ?? 0) + (p.biz?.cash ?? 0) - loanLeft(f) - mortgageLeft(f) - (f.icra?.debt ?? 0) - p.rent.owed + p.phone.ious.reduce((s, x) => s + Math.min(0, x.v), 0);
}
/** One thing that can be pressed, and how much is written in its box: lira by the thousand, coins and shares by the score. */
type Press = { id: string; act: string; label: string; much: number };
const open = (w: World): Press[] =>
  COUNTERS.flatMap((id) => {
    const v = serviceView(w, id);
    return v.closed ? [] : v.groups.flatMap((g) => g.actions.filter((a) => !a.off).map((a) => ({ id, act: a.id, label: a.label, much: a.amount === "TL" ? 2500 : 20 })));
  });
/** Four o'clock on a working Wednesday, a full purse, a good name, nothing owned and nothing owed. */
function rich(): World {
  const w = createWorld(77, "Deniz", undefined, true, { origin: "ogrenci", age: 24, traits: [], spend: {} }),
    p = w.player;
  while (minuteOf(w) < 2 * DAY || todOf(minuteOf(w)) !== hm(16)) {
    if (minuteOf(w) % DAY === hm(12)) p.hunger = 10;
    step(w);
  }
  w.convo = null;
  w.fight = null;
  Object.assign(p, { money: 90000, hunger: 10, energy: 90, sleepUntil: 0, held: null, seat: null, inv: {}, fish: 0, on: null });
  p.fin.bank = 90000;
  p.licence.st = 3;
  Object.assign(p.stats, { itibar: 70, taninirlik: 60, nufuz: 50, saglik: 90, moral: 70 });
  return w;
}

test("no press and no two presses at the counters of the district leave more money than there was", () => {
  const base = rich(),
    before = purse(base),
    first = open(base),
    had = new Set(first.map((a) => `${a.id}|${a.act}`)),
    bad: string[] = [];
  let tried = 0;
  assert.ok(first.length > 90, `there is plenty to press (${first.length})`);
  for (const a of first) {
    const w = structuredClone(base);
    serviceAct(w, a.id, a.act, a.much);
    if (purse(w) > before + 0.02) bad.push(`${a.id}: ${a.label} → +${(purse(w) - before).toFixed(2)}`);
    // an hour spent on it is work, not a loop
    if (w.player.sleepUntil || w.player.held || w.over) continue;
    tried++;
    for (const b of open(w)) {
      if (had.has(`${b.id}|${b.act}`) && b.id !== a.id) continue;
      const v = structuredClone(w);
      serviceAct(v, b.id, b.act, b.much);
      tried++;
      if (purse(v) > Math.max(before, purse(w)) + 0.02) bad.push(`${a.id}: ${a.label}, then ${b.id}: ${b.label} → +${(purse(v) - before).toFixed(2)}`);
    }
  }
  assert.ok(tried > 1500, `${tried} ways tried`);
  assert.deepEqual([...new Set(bad)], []);
});

test("what is bought new is not sold for more: wheels, furniture, second-hand goods to the scrap man", () => {
  for (const [k, q] of Object.entries(KINDS)) {
    const c = { k, cond: 100 } as never;
    assert.ok(worthOf(c) * 1.15 < q.price, `${k}: ${worthOf(c)} of ${q.price}`);
    // putting a wreck right raises its price, but no wreck can be bought to do it to: only worn out
    assert.ok(repairPrice({ k, cond: 50 } as never) > 0);
  }
  for (const [k, f] of Object.entries(FURN)) assert.ok(f.price * SECOND_HAND <= f.price * 0.6, k);
  // the dearest advertisement answered "at once" by the scrap man is a loss at any price the trade can come down to
  for (const k of Object.keys(GOODS)) {
    for (const cond of [30, 60, 97]) {
      const cheapest = worth(k, cond, false) * 0.74 * 0.86 * 0.76;
      assert.ok(worth(k, cond, false) * SCRAP < cheapest, `${k} at ${cond}: ${(worth(k, cond, false) * SCRAP).toFixed(0)} against ${cheapest.toFixed(0)}`);
    }
    assert.ok(askFor({ k, cond: 97 } as never, 1.2) <= GOODS[k].base * 1.25, k);
  }
});
