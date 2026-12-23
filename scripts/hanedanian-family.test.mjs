// The people: they are born, marry, age and die, and the seat passes on by rule.
import test from "node:test";
import assert from "node:assert/strict";
import { createGame, dispatch, heirOf, heirsInLine, validateState, PLAYER } from "../public/games/hanedanian/engine.js";
import { person, ageOf, isAdult, spouseOf, ilsOf, headOf, orderGoal } from "../public/games/hanedanian/state.js";
import { kill, matchesFor, birthChance, newborn, HOUSE_LIMIT, healthRisk } from "../public/games/hanedanian/people.js";
import { mortality, TRADITIONS, OPPOSITES, ADULT } from "../public/games/hanedanian/rules.js";
import { runCampaign } from "./hanedanian-campaign-probe.mjs";

const open = (options) => {
  const s = createGame(options);
  s.pending = [];
  return s;
};
const alive = (s) => Object.values(s.people).filter((p) => p.house === PLAYER && !p.died);

test("nobody lives for ever: the risk grows with age and long before a hundred it is certain in practice", () => {
  for (let age = 30; age < 95; age++) assert.ok(mortality(age + 1) >= mortality(age), `age ${age}`);
  assert.ok(mortality(20) < 0.02);
  let left = 1;
  for (let age = 16; age < 100; age++) left *= 1 - Math.min(1, mortality(age));
  assert.ok(left < 0.001, `${left} reach a hundred`);
  const s = open({ seed: "TL-AGE" }),
    ruler = person(s, s.houses[PLAYER].ruler);
  const healthy = healthRisk(s, ruler);
  ruler.traits = ["hastalikli"];
  assert.ok(healthRisk(s, ruler) > healthy);
});

test("the line of inheritance: own children by age, then brothers and sisters, never by marriage", () => {
  const s = open({ seed: "TL-LINE" }),
    ruler = person(s, s.houses[PLAYER].ruler),
    line = heirsInLine(s);
  assert.ok(line.length >= 3);
  assert.equal(line[0].father === ruler.id || line[0].mother === ruler.id, true);
  const children = line.filter((p) => p.father === ruler.id || p.mother === ruler.id);
  assert.deepEqual(line.slice(0, children.length), children, "children come first");
  for (let i = 1; i < children.length; i++) assert.ok(children[i - 1].born <= children[i].born, "older first");
  assert.ok(line.every((p) => p.blood && p.id !== ruler.spouse));
});

test("the seat passes to the heir, and the new head brings a custom of the house", () => {
  const s = open({ seed: "TL-THRONE" }),
    old = person(s, s.houses[PLAYER].ruler),
    next = heirOf(s);
  for (const p of alive(s)) p.loyal = 95;
  kill(s, old, "age");
  assert.equal(s.houses[PLAYER].ruler, next.id);
  assert.equal(headOf(s).id, isAdult(s, next) ? next.id : s.houses[PLAYER].regent);
  assert.ok(old.epithet, "the dead ruler is remembered by a name");
  const offer = s.pending.find((e) => e.id === "tore");
  assert.ok(offer && offer.options.length === 3 && offer.options.every((t) => Object.hasOwn(TRADITIONS, t)));
  assert.equal(dispatch(s, { type: "choose", option: offer.options[1] }).ok, true);
  assert.deepEqual(s.traditions, [offer.options[1]]);
  assert.ok(s.saga.some((r) => r.key === "crowned"));
});

test("a child on the seat is guided by a regent", () => {
  const s = open({ seed: "TL-REGENT" });
  for (const p of alive(s)) if (p.blood && isAdult(s, p) && p.id !== s.houses[PLAYER].ruler) kill(s, p, "age");
  kill(s, person(s, s.houses[PLAYER].ruler), "age");
  const ruler = person(s, s.houses[PLAYER].ruler);
  assert.ok(ageOf(s, ruler) < ADULT);
  assert.ok(isAdult(s, person(s, s.houses[PLAYER].regent)));
  assert.equal(headOf(s).id, s.houses[PLAYER].regent);
});

test("an unloved relative asks for the seat, and a named heir has fewer rivals", () => {
  const crown = (named) => {
    const s = open({ seed: "TL-CLAIM" }),
      line = heirsInLine(s);
    for (const p of line) Object.assign(p, { loyal: 30, traits: [] });
    if (named) s.houses[PLAYER].heir = line[0].id;
    kill(s, person(s, s.houses[PLAYER].ruler), "age");
    return s.pending.some((e) => e.id === "taht");
  };
  assert.equal(crown(false), true);
  assert.equal(crown(true), false);
});

test("the campaign is lost when the last of the blood dies", () => {
  const s = open({ seed: "TL-BLOOD" });
  for (const p of alive(s)) if (p.blood && p.id !== s.houses[PLAYER].ruler) kill(s, p, "illness");
  s.pending = [];
  kill(s, person(s, s.houses[PLAYER].ruler), "age");
  dispatch(s, { type: "endYear" });
  assert.equal(s.result?.type, "loss");
  assert.equal(s.result.how, "blood");
});

test("children come only to grown couples, carry both parents and find a full house in the end", () => {
  const s = open({ seed: "TL-BIRTH" }),
    ruler = person(s, s.houses[PLAYER].ruler),
    wife = spouseOf(s, ruler),
    mother = wife.sex === "f" ? wife : ruler,
    father = mother === wife ? ruler : wife;
  wife.born = s.year - 26;
  assert.ok(birthChance(s, mother) > 0);
  assert.equal(birthChance(s, father), 0);
  const lone = Object.values(s.people).find((p) => p.house === PLAYER && p.sex === "f" && !p.spouse);
  assert.equal(birthChance(s, lone), 0);
  const child = newborn(s, mother, father);
  assert.equal(child.mother, mother.id);
  assert.equal(child.father, father.id);
  assert.equal(child.blood, true);
  assert.equal(ageOf(s, child), 0);
  while (alive(s).filter((p) => p.at === "home").length < HOUSE_LIMIT + 6) newborn(s, mother, father);
  assert.ok(birthChance(s, mother) < 0.12, "a full hearth grows slowly");
  mother.born = s.year - 50;
  assert.equal(birthChance(s, mother), 0);
});

test("a match is never a relative and never someone already living in the house", () => {
  for (let i = 0; i < 12; i++) {
    const s = open({ seed: `TL-MATCH-${i % 3}` });
    s.year = 1 + i;
    const names = new Set(Object.values(s.people).filter((p) => p.house === PLAYER).map((p) => p.name));
    for (const p of alive(s)) {
      const first = matchesFor(s, p);
      assert.deepEqual(matchesFor(s, p), first, "looking again does not change the offers");
      for (const m of first) {
        assert.notEqual(m.sex, p.sex);
        assert.ok(m.age >= ADULT && Math.abs(m.age - ageOf(s, p)) <= 12, `${m.age} for ${ageOf(s, p)}`);
        assert.ok(!names.has(m.name));
        assert.ok(!OPPOSITES.some((pair) => pair.every((t) => m.traits.includes(t))));
      }
    }
  }
});

test("a century of a careful house: several heads, many births, nobody beyond nature", () => {
  let rulers = 0,
    births = 0;
  for (const seed of ["TL-CENT-1", "TL-CENT-2", "TL-CENT-3"]) {
    const row = runCampaign(seed, { policy: "council" }),
      s = row.state;
    rulers += row.rulers;
    births += row.births;
    for (const p of Object.values(s.people)) {
      assert.ok(ageOf(s, p) <= 101, `${p.name} is ${ageOf(s, p)}`);
      for (const pair of OPPOSITES) assert.ok(!pair.every((t) => p.traits.includes(t)), `${p.name}: ${pair}`);
      const mate = person(s, p.spouse);
      if (mate && !p.died && !mate.died) assert.equal(mate.spouse, p.id, "a marriage has two sides");
      if (!p.foster) for (const parent of [person(s, p.father), person(s, p.mother)]) if (parent) assert.ok(p.born - parent.born >= ADULT, `${seed}: ${p.name} was born when ${parent.name} was ${p.born - parent.born}`);
    }
    assert.equal(validateState(JSON.parse(JSON.stringify(s))).ok, true);
  }
  assert.ok(births >= 12, `${births} births`);
  assert.ok(rulers >= 3);
});

test("the seat of the house stays calmer than a far province", () => {
  const s = open({ seed: "TL-CALM" });
  const seat = s.ils[s.houses[PLAYER].capital],
    far = s.ils.filter((il) => !il.owner).at(-1);
  far.owner = PLAYER;
  assert.ok(orderGoal(s, PLAYER, seat) >= orderGoal(s, PLAYER, far));
  assert.equal(ilsOf(s, PLAYER).length, 3);
});
