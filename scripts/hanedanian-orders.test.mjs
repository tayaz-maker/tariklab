// What the paper promises is what happens: shown odds, prices, losses, and the
// protections of a truce, a friendship and an oath.
import test from "node:test";
import assert from "node:assert/strict";
import { createGame, dispatch, check, free, optionsOf, validateState, PLAYER } from "../public/games/hanedanian/engine.js";
import { setBond, bond, gateTo, person, skill, freshMen, isAdult, ageOf } from "../public/games/hanedanian/state.js";
import { planWar, winChance, homeMen } from "../public/games/hanedanian/war.js";
import { EVENTS } from "../public/games/hanedanian/events.js";
import { matchesFor } from "../public/games/hanedanian/people.js";

const plain = (s) => JSON.parse(JSON.stringify(s));
const open = (options) => {
  const s = createGame(options);
  s.pending = [];
  return s;
};
const RUNS = 1200;
/** Plays the same order from the same state with many different dice. */
function measure(s, action, won) {
  const raw = JSON.stringify(s);
  let good = 0;
  for (let i = 0; i < RUNS; i++) {
    const copy = JSON.parse(raw);
    copy.rng = (Math.imul(i + 1, 2654435761) ^ 0x5bd1e995) >>> 0;
    const out = dispatch(copy, action);
    assert.equal(out.ok, true, out.reason);
    if (won(out)) good++;
  }
  return good / RUNS;
}
const near = (real, shown, what) => assert.ok(Math.abs(real - shown) < 4 * Math.sqrt((shown * (1 - shown)) / RUNS) + 0.005, `${what}: shown ${shown.toFixed(3)}, real ${real.toFixed(3)}`);

test("a shown chance is the real chance: marches, words, plots and choices", () => {
  const s = open({ seed: "TL-ODDS", founder: "akinci" }),
    who = free(s).sort((a, b) => skill(s, b, "tongue") - skill(s, a, "tongue"))[0].id;
  s.houses[PLAYER].gold = 500;
  setBond(s, PLAYER, "h1", { score: 45 });
  const target = s.ils.find((il) => !il.owner && check(s, { type: "war", who, to: il.id, share: 0.75 }).ok);
  const war = { type: "war", who, to: target.id, share: 0.75 };
  near(measure(s, war, (o) => o.report.won), check(s, war).plan.chance, "march");
  const woo = { type: "woo", who, il: target.id };
  near(measure(s, woo, (o) => o.key.endsWith("yes")), check(s, woo).chance, "woo");
  const ally = { type: "envoy", who, house: "h1", what: "ally" };
  near(measure(s, ally, (o) => o.key.endsWith("yes")), check(s, ally).chance, "alliance");
  const steal = { type: "plot", who, house: "h2", what: "steal" };
  near(measure(s, steal, (o) => o.key === "did.steal"), check(s, steal).chance, "theft");
  // One choice with a risk, taken from a real campaign event.
  const ruler = s.houses[PLAYER].ruler,
    heir = Object.values(s.people).find((p) => p.house === PLAYER && p.father === ruler && isAdult(s, p)).id;
  s.pending = [{ id: "taht", ctx: { a: heir, b: ruler } }];
  const risky = optionsOf(s, s.pending[0]).find((o) => o.roll && o.ok);
  near(measure(s, { type: "choose", option: risky.id }, (o) => o.result === "good"), risky.roll.p, "choice");
});

test("a march takes exactly the soldiers and the gold that the paper names", () => {
  const s = open({ seed: "TL-PAPER" }),
    who = free(s)[0].id,
    to = s.ils.find((il) => check(s, { type: "war", who, to: il.id, share: 1 }).ok).id,
    paper = check(s, { type: "war", who, to, share: 1 }),
    before = plain(s.houses[PLAYER]);
  const { report } = dispatch(s, { type: "war", who, to, share: 1 });
  assert.equal(before.gold - s.houses[PLAYER].gold, paper.gold);
  assert.equal(report.lost, report.won ? paper.plan.lossWin : paper.plan.lossLose);
  assert.equal(before.men - s.houses[PLAYER].men, report.lost);
  assert.equal(s.ils[to].owner === PLAYER, report.won);
  // Nobody works twice a year, and those who marched rest.
  assert.equal(check(s, { type: "calm", who, il: s.houses[PLAYER].capital }).reason, "who.busy");
  assert.ok(freshMen(s) < before.men - report.lost);
  assert.ok(homeMen(s, PLAYER) < s.houses[PLAYER].men, "a marching army defends only half as well");
});

test("strength decides, and an even fight is a coin toss", () => {
  assert.equal(winChance(1), 0.5);
  for (let r = 0.4; r < 2.4; r += 0.2) assert.ok(winChance(r + 0.2) > winChance(r));
  const s = open({ seed: "TL-FORT" }),
    who = free(s)[0].id,
    to = s.ils.find((il) => !il.owner).id,
    plan = (men) => planWar(s, { by: PLAYER, who, to, men }).chance;
  assert.ok(plan(300) > plan(150));
  const base = plan(250);
  s.ils[to].fort = 3;
  assert.ok(plan(250) < base, "walls help the defender");
});

test("a truce, an alliance and an oath stop a march until they are broken", () => {
  const s = open({ seed: "TL-SHIELD" }),
    foe = s.houses.h1,
    who = free(s)[0].id,
    spot = s.ils.find((il) => !il.owner && gateTo(s, PLAYER, il.id) !== null);
  // Their village next to ours, an army and a treasury large enough to try.
  spot.owner = foe.id;
  Object.assign(s.houses[PLAYER], { men: 900, gold: 500, prestige: 60 });
  const march = { type: "war", who, to: spot.id, share: 1 };
  setBond(s, PLAYER, foe.id, { status: null, until: 0 });
  assert.equal(check(s, march).ok, true);
  setBond(s, PLAYER, foe.id, { status: "truce", until: s.year + 5 });
  assert.equal(check(s, march).reason, "shield.truce");
  setBond(s, PLAYER, foe.id, { status: "ally", until: 0 });
  assert.equal(check(s, march).reason, "shield.ally");
  setBond(s, PLAYER, foe.id, { status: null, until: 0 });
  foe.liege = PLAYER;
  assert.equal(check(s, march).reason, "shield.vassal");
  foe.liege = null;
  setBond(s, PLAYER, foe.id, { status: "ally", until: 0, score: 40 });
  const before = s.houses[PLAYER].prestige;
  assert.equal(dispatch(s, { type: "envoy", who, house: foe.id, what: "break" }).ok, true);
  assert.equal(bond(s, PLAYER, foe.id).status, null);
  assert.equal(before - s.houses[PLAYER].prestige, Math.min(before, 15), "breaking a pact costs respect");
});

test("a wedding costs what it says; the ruler and the heir never marry out", () => {
  const s = open({ seed: "TL-WED" });
  s.houses[PLAYER].gold = 100;
  const single = Object.values(s.people).find((p) => p.house === PLAYER && !p.died && isAdult(s, p) && !p.spouse);
  const q = check(s, { type: "marry", who: single.id, match: "oba1" });
  assert.equal(q.ok, true);
  const count = Object.values(s.people).filter((p) => p.house === PLAYER).length;
  assert.equal(dispatch(s, { type: "marry", who: single.id, match: "oba1" }).ok, true);
  assert.equal(s.houses[PLAYER].gold, 100 - q.gold);
  assert.equal(Object.values(s.people).filter((p) => p.house === PLAYER).length, count + 1);
  const mate = person(s, person(s, single.id).spouse);
  assert.equal(mate.spouse, single.id);
  assert.equal(mate.blood, false, "someone who marries in cannot inherit");
  assert.equal(check(s, { type: "marry", who: single.id, match: "oba2" }).reason, "cannotMarry");
  // A house that likes us offers a match; the ruler may bring one in but never follow one out.
  const lone = open({ seed: "TL-WED-2" }),
    ruler = person(lone, lone.houses[PLAYER].ruler);
  person(lone, ruler.spouse).died = lone.year;
  for (const h of ["h1", "h2", "h3"]) setBond(lone, PLAYER, h, { score: 60 });
  lone.houses[PLAYER].gold = 100;
  let house = null;
  for (; !house && lone.year < 12; lone.year++) house = matchesFor(lone, ruler).find((m) => m.house)?.house || null;
  lone.year--;
  assert.ok(house, "a friendly house offers a match");
  assert.equal(check(lone, { type: "marry", who: ruler.id, match: house }).ok, true);
  assert.equal(check(lone, { type: "marry", who: ruler.id, match: house, leave: true }).reason, "stays");
});

test("a full treasury takes a dowry and still fits into a save", () => {
  for (const leave of [false, true]) {
    const s = open({ seed: "TL-DOWRY" }),
      house = s.houses[PLAYER],
      single = Object.values(s.people).find((p) => p.house === PLAYER && !p.died && isAdult(s, p) && !p.spouse && ![house.ruler, house.heir].includes(p.id));
    for (const h of ["h1", "h2", "h3"]) setBond(s, PLAYER, h, { score: 60 });
    let match = null;
    for (; !match && s.year < 20; s.year++) match = matchesFor(s, single).find((m) => m.house)?.house || null;
    s.year--;
    Object.assign(house, { gold: 9999, prestige: 999 });
    assert.equal(dispatch(s, { type: "marry", who: single.id, match, leave }).ok, true);
    assert.deepEqual(validateState(plain(s)), { ok: true, errors: [] });
  }
});

test("a teacher passes on the best skill, at most three times, and only to a child", () => {
  const s = open({ seed: "TL-TEACH" }),
    who = free(s).find((p) => skill(s, p, "war") >= 4 || skill(s, p, "mind") >= 4 || skill(s, p, "tongue") >= 4).id,
    child = Object.values(s.people).find((p) => p.house === PLAYER && !isAdult(s, p) && ageOf(s, p) >= 5).id;
  let given = 0;
  for (let i = 0; i < 6; i++) {
    const c = check(s, { type: "teach", who, child });
    if (!c.ok) {
      assert.equal(c.reason, "fullPupil");
      break;
    }
    assert.equal(dispatch(s, { type: "teach", who, child }).ok, true);
    given++;
    assert.equal(check(s, { type: "teach", who, child }).ok, false, "one lesson a year");
    person(s, who).busy = 0;
    person(s, child).taught = 0;
  }
  assert.equal(given, 3);
});

test("every event has an open way out, whatever the treasury holds", () => {
  const seen = new Set();
  for (let i = 0; i < 6; i++) {
    const s = createGame({ seed: `TL-EXIT-${i}`, difficulty: i % 2 ? "hard" : "normal", founder: ["akinci", "imarci", "hatip", "golge"][i % 4] });
    while (!s.result && s.year < 70) {
      for (const e of s.pending) {
        seen.add(e.id);
        const poor = plain(s);
        Object.assign(poor.houses[PLAYER], { gold: 0, men: 0, prestige: 0 });
        assert.ok(Object.hasOwn(EVENTS, e.id));
        assert.ok(optionsOf(poor, e).some((o) => o.ok), `${e.id}: a poor house is locked in`);
        for (const o of optionsOf(s, e)) if (o.roll) assert.ok(o.roll.p > 0 && o.roll.p < 1 && o.roll.good.length && o.roll.bad.length, `${e.id}.${o.id}`);
      }
      if (s.pending.length) {
        const o = optionsOf(s, s.pending[0]).filter((k) => k.ok);
        assert.equal(dispatch(s, { type: "choose", option: o[(s.year + i) % o.length].id }).ok, true);
        continue;
      }
      assert.equal(dispatch(s, { type: "endYear" }).ok, true);
    }
  }
  assert.ok(seen.size >= 14, `only ${seen.size} different events came up`);
});
