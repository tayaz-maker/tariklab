// The campaign: same start and same orders give the same story, a refused order
// changes nothing, and the Kurultai decides the way the first screen promises.
import test from "node:test";
import assert from "node:assert/strict";
import { createGame, dispatch, validateState, tally, heirOf, check, free, threats, nextChore, advise, NEEDED_VOTES, TOTAL_VOTES, PLAYER, LAST_YEAR, CALL_YEARS } from "../public/games/hanedanian/engine.js";
import { ilsOf, ownVotes, choiceOf, setBond, ledger, menGrowth, orderGoal, careOrder, looseIls, grip, skill, placeOf, votesOf } from "../public/games/hanedanian/state.js";
import { FOUNDERS, DIFFICULTY, RANKS, VOTE_ORDER, VOTE_LOVE } from "../public/games/hanedanian/rules.js";
import { runCampaign, playYear } from "./hanedanian-campaign-probe.mjs";
import { stream, generateWorld, hopsFrom } from "../public/games/hanedanian/world.js";

const plain = (s) => JSON.parse(JSON.stringify(s));
const quiet = (s) => {
  s.pending = [];
  return s;
};

test("every founder, sex and difficulty opens a valid campaign with land, family and rivals", () => {
  for (const founder of Object.keys(FOUNDERS))
    for (const difficulty of Object.keys(DIFFICULTY))
      for (const sex of ["f", "m"]) {
        const s = createGame({ seed: `TL-OPEN-${founder}`, founder, difficulty, sex, name: "Demir" });
        assert.deepEqual(validateState(plain(s)), { ok: true, errors: [] });
        assert.equal(ilsOf(s, PLAYER).length, 2);
        assert.equal(Object.keys(s.houses).length, 8);
        assert.ok(free(s).length >= 3, "somebody can work in the first year");
        assert.equal(s.people[s.houses[PLAYER].ruler].sex, sex);
      }
});

test("names are cleaned and an unknown choice falls back instead of failing", () => {
  const s = createGame({ seed: "  ", name: "<b>Kara</b>\"'", founder: "yok", tamga: "yok", color: "red", difficulty: "yok", founderName: "" });
  assert.equal(validateState(plain(s)).ok, true);
  assert.doesNotMatch(s.houses[PLAYER].name, /[<>"'&]/);
  assert.equal(s.difficulty, "normal");
});

test("the same seed and the same play give the same story, byte for byte", () => {
  const run = () => {
    const s = createGame({ seed: "TL-REPEAT", founder: "hatip" }),
      random = stream("repeat"),
      log = { orders: 0, choices: 0, refused: 0 };
    for (let i = 0; i < 25 && !s.result; i++) {
      playYear(s, "human", random, log);
      if (!s.pending.length) dispatch(s, { type: "endYear" });
    }
    return JSON.stringify(s);
  };
  assert.equal(run(), run());
});

test("saving and reloading every year changes nothing in what follows", () => {
  const run = (reload) => {
    let s = createGame({ seed: "TL-RELOAD", founder: "imarci" });
    const random = stream("reload"),
      log = { orders: 0, choices: 0, refused: 0 };
    for (let i = 0; i < 30 && !s.result; i++) {
      playYear(s, "human", random, log);
      if (!s.pending.length) dispatch(s, { type: "endYear" });
      if (reload) s = plain(s);
    }
    return JSON.stringify(s);
  };
  assert.equal(run(true), run(false));
});

test("a refused order leaves the whole campaign untouched", () => {
  const s = quiet(createGame({ seed: "TL-REFUSE" })),
    before = JSON.stringify(s),
    who = free(s)[0].id,
    child = Object.values(s.people).find((p) => p.house === PLAYER && s.year - p.born < 16).id;
  const world = generateWorld(s.seed),
    farRival = s.ils.find((il) => il.owner && il.owner !== PLAYER && !world.ils[il.id].neighbors.some((n) => s.ils[n].owner === PLAYER)).id;
  const wrong = [
    null, {}, { type: "nothing" }, { type: "war", who, to: 99, share: 1 }, { type: "war", who, to: farRival, share: 1 }, { type: "war", who: child, to: 0, share: 1 }, { type: "war", who, to: 1, share: 0.33 },
    { type: "build", who, il: farRival, what: "market" }, { type: "build", who, il: s.houses[PLAYER].capital, what: "constructor" }, { type: "calm", who: "k999", il: 0 }, { type: "envoy", who, house: PLAYER, what: "gift" }, { type: "envoy", who, house: "h1", what: "vassal" },
    { type: "plot", who, house: "h1", what: "toString" }, { type: "teach", who, child: who }, { type: "marry", who: s.houses[PLAYER].ruler, match: "h1" }, { type: "call" }, { type: "ransom", who }, { type: "choose", option: "x" }, { type: "stay" },
  ];
  for (const action of wrong) {
    const out = dispatch(s, action);
    assert.equal(out.ok, false, JSON.stringify(action));
    assert.equal(typeof out.reason, "string");
    assert.equal(JSON.stringify(s), before, JSON.stringify(action));
  }
});

test("asking for a price never changes the campaign either", () => {
  const s = quiet(createGame({ seed: "TL-ASK" })),
    before = JSON.stringify(s);
  for (const p of free(s)) for (const il of s.ils) for (const raid of [false, true]) check(s, { type: "war", who: p.id, to: il.id, share: 1, raid });
  advise(s, 9);
  threats(s);
  nextChore(s);
  assert.equal(JSON.stringify(s), before);
});

test("54 votes in the country, 28 make the majority, only calm provinces vote", () => {
  assert.equal(TOTAL_VOTES, 54);
  assert.equal(NEEDED_VOTES, 28);
  const s = createGame({ seed: "TL-VOTES" });
  s.ils.forEach((il) => Object.assign(il, { owner: PLAYER, order: 80 }));
  assert.equal(ownVotes(s, PLAYER), TOTAL_VOTES);
  const il = s.ils.find((k) => placeOf(s, k).votes === undefined);
  il.order = VOTE_ORDER;
  assert.equal(votesOf(s, il), 1);
  il.order = VOTE_ORDER - 1;
  assert.equal(votesOf(s, il), 0);
});

test("an ally votes for you only when the friendship is warm and you weigh more", () => {
  const s = createGame({ seed: "TL-ALLY" });
  setBond(s, PLAYER, "h1", { status: "ally", score: VOTE_LOVE });
  s.houses[PLAYER].prestige = 0;
  assert.equal(choiceOf(s, "h1").to, "h1", "an equal keeps its own vote");
  s.houses[PLAYER].prestige = 60;
  assert.equal(choiceOf(s, "h1").to, PLAYER);
  setBond(s, PLAYER, "h1", { score: VOTE_LOVE - 1 });
  assert.equal(choiceOf(s, "h1").to, "h1");
  s.houses.h2.liege = "h1";
  assert.equal(tally(s).choices.h2.end, "h1", "a bound house follows its liege");
});

/** Gives the player the votes of a majority, all calm. */
function majority(seed) {
  const s = quiet(createGame({ seed })),
    seats = new Set(Object.values(s.houses).map((h) => h.capital));
  for (const il of s.ils) if (!seats.has(il.id) && (tally(s).totals[PLAYER] || 0) < NEEDED_VOTES + 6) Object.assign(il, { owner: PLAYER, order: 90, fort: 3 });
  s.houses[PLAYER].prestige = 200;
  s.houses[PLAYER].men = 9000;
  return s;
}

test("the Kurultai: no call without the majority, three years to hold it, then the Khagan", () => {
  const early = quiet(createGame({ seed: "TL-CALL" }));
  assert.equal(dispatch(early, { type: "call" }).reason, "votes");
  const s = majority("TL-CALL"),
    before = s.houses[PLAYER].prestige;
  assert.equal(dispatch(s, { type: "call" }).ok, true);
  assert.equal(s.houses[PLAYER].prestige, before - 60);
  for (let i = 0; i < CALL_YEARS && !s.result; i++) {
    for (const il of ilsOf(s, PLAYER)) il.order = 95;
    quiet(s);
    assert.equal(dispatch(s, { type: "endYear" }).ok, true);
  }
  assert.equal(s.result?.type, "win");
  assert.equal(s.result.how, "kurultay");
  assert.equal(dispatch(s, { type: "stay" }).ok, true, "a Khagan may go on ruling");
  assert.equal(s.result, null);
  assert.equal(s.free, true);
});

test("losing the majority breaks the call and closes the hall for five years", () => {
  const s = majority("TL-BREAK");
  dispatch(s, { type: "call" });
  for (const il of ilsOf(s, PLAYER)) il.order = 5;
  quiet(s);
  dispatch(s, { type: "endYear" });
  assert.equal(s.call, null);
  assert.ok(s.callBan >= s.year + 4);
  assert.ok(s.news.some((n) => n.key === "callBroke"));
});

test("a rival with the majority calls the Kurultai too, and wins if nobody stops it", () => {
  const s = quiet(createGame({ seed: "TL-RIVAL" }));
  for (const il of s.ils) if (il.owner !== PLAYER) Object.assign(il, { owner: "h1", order: 90 });
  for (const id of Object.keys(s.houses)) if (!["h0", "h1"].includes(id)) s.houses[id].alive = false;
  s.houses.h1.men = 0;
  for (let i = 0; i < CALL_YEARS + 2 && !s.result; i++) {
    for (const il of ilsOf(s, "h1")) il.order = 90;
    quiet(s);
    dispatch(s, { type: "endYear" });
  }
  assert.equal(s.result?.type, "loss");
  assert.equal(s.result.how, "rival");
});

test("year one hundred closes the campaign, and the longest list of votes takes it", () => {
  const s = majority("TL-CENTURY");
  s.year = LAST_YEAR;
  for (const il of ilsOf(s, PLAYER)) il.order = 95;
  dispatch(s, { type: "endYear" });
  assert.equal(s.result?.how, "century");
  assert.equal(s.result.type, "win");
  const poor = quiet(createGame({ seed: "TL-CENTURY-2" }));
  poor.year = LAST_YEAR;
  for (const il of ilsOf(poor, PLAYER)) il.order = 0;
  dispatch(poor, { type: "endYear" });
  assert.equal(poor.result?.type, "loss");
});

test("a greater name is earned once for each new height of votes", () => {
  const s = majority("TL-RANK");
  for (const il of ilsOf(s, PLAYER)) il.order = 95;
  dispatch(s, { type: "endYear" });
  assert.equal(s.rank, RANKS.length - 1);
  assert.equal(s.news.filter((n) => n.key.startsWith("rank.")).length, 1);
  quiet(s);
  dispatch(s, { type: "endYear" });
  assert.equal(s.news.filter((n) => n.key.startsWith("rank.")).length, 0);
});

test("land beyond the reach of the family casts no vote, and never drags the rest down", () => {
  const s = createGame({ seed: "TL-GRIP" }),
    reach = grip(s, PLAYER),
    seats = new Set(Object.values(s.houses).map((h) => h.capital));
  const small = Math.min(...ilsOf(s, PLAYER).map((il) => orderGoal(s, PLAYER, il)));
  for (const il of s.ils) if (!seats.has(il.id) && ilsOf(s, PLAYER).length < reach + 5) il.owner = PLAYER;
  assert.equal(ilsOf(s, PLAYER).length, reach + 5);
  const order = careOrder(s, PLAYER),
    loose = looseIls(s, PLAYER);
  assert.equal(order[0].id, s.houses[PLAYER].capital, "the seat comes first");
  assert.equal(loose.length, 5);
  assert.ok(loose.every((il) => !placeOf(s, il).votes), "named places are looked after before plain land");
  const steps = hopsFrom(generateWorld(s.seed), s.houses[PLAYER].capital);
  for (const il of order.slice(0, reach)) assert.ok(orderGoal(s, PLAYER, il) >= VOTE_ORDER + 8, "governed land keeps its vote");
  for (const il of loose) assert.ok(orderGoal(s, PLAYER, il) < VOTE_ORDER, "the rest loses it");
  const plain = order.slice(0, reach).filter((il) => il.id !== order[0].id && !placeOf(s, il).votes);
  assert.ok(Math.max(...plain.map((il) => steps[il.id])) <= Math.min(...loose.map((il) => steps[il.id])), "the farthest is let go first");
  assert.ok(small > 45);
});

test("a relative who is given land founds a bound house, and its votes stay with us", () => {
  const s = quiet(createGame({ seed: "TL-GRANT" })),
    seats = new Set(Object.values(s.houses).map((h) => h.capital)),
    world = generateWorld(s.seed);
  const cousin = Object.values(s.people).find((p) => p.house === PLAYER && !p.died && p.blood && s.year - p.born > 25 && p.id !== s.houses[PLAYER].ruler);
  assert.equal(check(s, { type: "grant", who: cousin.id }).reason, "grantFew");
  while (ilsOf(s, PLAYER).length < grip(s, PLAYER) + 4) {
    const next = s.ils.find((il) => il.owner !== PLAYER && !seats.has(il.id) && world.ils[il.id].neighbors.some((n) => s.ils[n].owner === PLAYER));
    next.owner = PLAYER;
  }
  for (const il of ilsOf(s, PLAYER)) il.order = 80;
  s.houses[PLAYER].prestige = 60;
  const paper = check(s, { type: "grant", who: cousin.id }),
    before = tally(s).totals[PLAYER],
    lands = ilsOf(s, PLAYER).length,
    loose = looseIls(s, PLAYER).length;
  assert.equal(paper.ok, true);
  assert.ok(paper.ils.length >= 2 && paper.ils.length <= 7);
  assert.ok(paper.ils.every((id) => s.ils[id].owner === PLAYER && id !== s.houses[PLAYER].capital));
  for (const who of [s.houses[PLAYER].ruler, heirOf(s).id]) assert.equal(check(s, { type: "grant", who }).ok, false);
  assert.equal(dispatch(s, { type: "grant", who: cousin.id }).ok, true);
  const branch = Object.values(s.houses).find((h) => h.cadet);
  assert.equal(branch.liege, PLAYER);
  assert.equal(branch.ruler, cousin.id);
  assert.deepEqual(ilsOf(s, branch.id).map((il) => il.id).sort((a, b) => a - b), [...paper.ils].sort((a, b) => a - b));
  assert.equal(ilsOf(s, PLAYER).length, lands - paper.ils.length);
  assert.ok(looseIls(s, PLAYER).length < loose);
  assert.equal(tally(s).totals[PLAYER], before, "not one vote is lost");
  assert.equal(s.houses[PLAYER].prestige, 40);
  assert.equal(validateState(plain(s)).ok, true);
});

test("the yearly account adds up to what the treasury really gains", () => {
  const s = quiet(createGame({ seed: "TL-GOLD" })),
    gold = s.houses[PLAYER].gold,
    men = s.houses[PLAYER].men,
    book = ledger(s, PLAYER),
    growth = menGrowth(s, PLAYER);
  for (const h of Object.values(s.houses)) h.intent = null;
  dispatch(s, { type: "endYear" });
  assert.equal(s.houses[PLAYER].gold, gold + book.total);
  assert.equal(s.houses[PLAYER].men, men + growth);
});

test("putting the idle to work only gives quiet jobs, and it always ends", () => {
  const s = quiet(createGame({ seed: "TL-CHORES" }));
  s.houses[PLAYER].gold = 400;
  let steps = 0;
  for (let a = nextChore(s); a; a = nextChore(s)) {
    assert.ok(["build", "calm", "teach"].includes(a.type), a.type);
    assert.equal(dispatch(s, a).ok, true);
    assert.ok(++steps < 30, "chores never end");
  }
  assert.ok(steps > 0);
  assert.ok(s.houses[PLAYER].gold >= 0);
});

test("whole campaigns stay valid from the first year to the last", () => {
  for (const [seed, policy, difficulty] of [["TL-LONG-1", "human", "normal"], ["TL-LONG-2", "random", "hard"], ["TL-LONG-3", "dove", "easy"], ["TL-LONG-4", "sword", "normal"]]) {
    const s = runCampaign(seed, { policy, difficulty }).state;
    assert.ok(s.result, `${seed}: no ending`);
    assert.deepEqual(validateState(plain(s)), { ok: true, errors: [] }, seed);
    assert.ok(s.year <= LAST_YEAR + 1);
    assert.ok(JSON.stringify(s).length < 400_000, "saves stay small");
    for (const p of Object.values(s.people)) for (const k of ["war", "mind", "tongue", "shadow"]) assert.ok(skill(s, p, k) >= 0 && skill(s, p, k) <= 12);
  }
});

test("a broken save is named, never repaired in silence", () => {
  const good = plain(createGame({ seed: "TL-BROKEN" }));
  const breaks = [(s) => (s.schemaVersion = 1), (s) => s.ils.pop(), (s) => (s.houses.h1.gold = NaN), (s) => (s.houses.h0.ruler = "k999"), (s) => (s.people.k1.pot.war = 99), (s) => (s.ils[3].owner = "h77"), (s) => (s.year = -4), (s) => s.pending.push({ id: "constructor", ctx: {} }), (s) => (s.houses.h1.color = "javascript:"), (s) => (s.quests = null), (s) => (s.rank = 40), (s) => s.news.push({ key: "born", params: {}, tone: '"><img src=x>' }), (s) => (s.people.k2.name = "<b>x</b>"), (s) => (s.founder = "a&b")];
  for (const spoil of breaks) {
    const s = plain(good);
    spoil(s);
    assert.equal(validateState(s).ok, false, spoil.toString());
  }
});
