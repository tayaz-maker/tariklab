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
import { findTarget, interact, talkChoose, talkStart } from "../sim/player.ts";
import { loanLeft, mortgageLeft } from "../sim/money/finance.ts";
import { KINDS, repairPrice, worthOf } from "../sim/street/wheels.ts";
import { SCRAP, askFor, worth } from "../sim/money/trade.ts";
import { GOODS } from "../world/money/goods.ts";
import { FURN, SECOND_HAND } from "../sim/family/house.ts";

/** Everywhere something is bought, sold, borrowed or paid. Left out: what turns on luck (the tables, the horses, a hand of
 *  cards) and what is taken rather than bought, both of which tests/lives.ts weighs over whole lives. */
const COUNTERS = "canta sir huy kedi kopek kulup parti secim emek bina hal mutfak tamirat hobi hayat salon dovme program kutup kitap armagan pasaj atm banka kuyumcu tekel av torbaci silah gece emlak ticaret ibadet nikah daire sahaf avukat karakol eczane saglik hamam muhtar tramvay kiralik galeri benzin kaporta garaj bulusma masa giyim mobilya terzi berber yer:selvi yer:cinar yer:kosk mulk:marti mulk:fener mulk:poyraz mulk:lale mulk:han saatci deniz sokhane amhane cicekci cesme agac amivar sikkale kangele motor gorus hane:baris zula".split(" ");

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

test("nothing grows by being pressed over and over: spirits, strength, skill, a name and friendship all have their limit for a day", () => {
  const start = (tod: number): World => {
      const w = createWorld(77, "Deniz", undefined, true, { origin: "ogrenci", age: 24, traits: [], spend: {} }),
        p = w.player;
      while (minuteOf(w) < 2 * DAY || todOf(minuteOf(w)) !== tod) {
        p.hunger = 10;
        step(w);
      }
      w.convo = null;
      w.fight = null;
      Object.assign(p, { money: 5000, hunger: 50, energy: 40, sleepUntil: 0, held: null, seat: null, inv: {}, fish: 0, on: null });
      p.fin.bank = 5000;
      Object.assign(p.stats, { itibar: 30, taninirlik: 20, nufuz: 20, saglik: 60, moral: 40, sosyallik: 20, maneviyat: 30, guc: 40 });
      return w;
    },
    // what thirty presses may add at the very most; a dearer way (bets, bribes) has its own price and its own test
    MOST: Record<string, number> = { itibar: 4, taninirlik: 4, sosyallik: 6, maneviyat: 6, moral: 12, saglik: 30, guc: 4, enerji: 41, xp: 60, dost: 12 },
    look = (w: World): Record<string, number> => {
      const { itibar, taninirlik, sosyallik, maneviyat, moral, saglik, guc } = w.player.stats;
      return { itibar, taninirlik, sosyallik, maneviyat, moral, saglik, guc, enerji: w.player.energy, xp: w.player.rpg.xp + w.player.rpg.level * 1000, dost: w.npcs.reduce((s, n) => s + (n.rel.player ?? 0), 0) };
    },
    bad: string[] = [];
  let tried = 0;
  const weigh = (what: string, was: Record<string, number>, w: World): void => {
    const now = look(w);
    tried++;
    for (const k in MOST) if (now[k] - was[k] > MOST[k]) bad.push(`${what}: ${k} +${(now[k] - was[k]).toFixed(1)}`);
  };
  for (const tod of [hm(12), hm(21, 30)]) {
    const base = start(tod),
      was = look(base);
    // the counters where nothing is staked: the same press again for as long as it is offered
    for (const id of [...COUNTERS, "kahve"].filter((c) => c !== "daire" && c !== "avukat"))
      for (const a of serviceView(base, id).closed ? [] : serviceView(base, id).groups.flatMap((g) => g.actions).filter((q) => !q.off)) {
        const w = structuredClone(base);
        for (let i = 0; i < 30; i++) {
          const v = serviceView(w, id);
          if (v.closed || w.player.sleepUntil || w.player.held || w.over || !v.groups.some((g) => g.actions.some((q) => q.id === a.id && !q.off))) break;
          serviceAct(w, id, a.id, a.amount === "TL" ? 50 : 2);
        }
        // three scooters for ten thousand lira are bought, not pressed
        if (!w.player.sleepUntil && !w.player.held && !w.over && purse(base) - purse(w) < 3000) weigh(`${id} · ${a.label}`, was, w);
      }
    // everything one can say to anybody who is about, thirty times, leaving and coming back in between
    const seen = new Set<string>();
    for (const { id } of base.npcs.filter((n) => !n.hidden && n.act.type !== "sleep")) {
      const near = structuredClone(base),
        n = near.npcs.find((q) => q.id === id)!;
      Object.assign(near.player, { x: n.x + 0.6, y: n.y });
      n.rel.player = 30;
      near.player.met[id] = { n: 3, day: -1, facts: 1, small: -1, news: -1 };
      const before = look(near);
      if (!talkStart(near, id)) continue;
      for (const o of near.convo!.opts) {
        const kind = o.id.split(":").slice(0, 2).join(":");
        if (seen.has(kind) || o.id === "bye") continue;
        seen.add(kind);
        const w = structuredClone(near);
        for (let i = 0; i < 30 && !w.player.held && !w.fight; i++) {
          if (!w.convo?.opts.some((q) => q.id === o.id)) {
            w.convo = null;
            if (!talkStart(w, id) || !w.convo!.opts.some((q) => q.id === o.id)) break;
          }
          talkChoose(w, o.id);
        }
        weigh(`${id} · ${o.label}`, before, w);
      }
    }
    // and the cat
    const w = structuredClone(base);
    w.npcs.forEach((n) => (n.hidden = "away"));
    Object.assign(w.player, { x: w.cats[0].x + 0.4, y: w.cats[0].y });
    for (let i = 0; i < 30; i++) if (findTarget(w)?.kind === "cat") interact(w);
    weigh("the cat", was, w);
  }
  assert.ok(tried > 60, `${tried} things pressed`);
  assert.deepEqual(bad, []);
});
