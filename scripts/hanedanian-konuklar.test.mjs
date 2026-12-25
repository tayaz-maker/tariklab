// HANEDANIAN: the eight literary guests of the owner's roster (LIT in events-data.js, events lit_* in events.js).
// Gülgemiş Han, Enkin, Dide Hatun, Arda Han, Mordan, Rüstem Pehlivan, Küntogdı Bey, Odgurmış.
import test from "node:test";
import assert from "node:assert/strict";
import { createGame, dispatch, optionsOf, validateState, PLAYER } from "../public/games/hanedanian/engine.js";
import { EVENTS, litYear, litGuest } from "../public/games/hanedanian/events.js";
import { LIT } from "../public/games/hanedanian/events-data.js";
import { TRAITS, OPPOSITES, SKILLS, ADULT } from "../public/games/hanedanian/rules.js";
import { householdOf, person } from "../public/games/hanedanian/state.js";
import { heirsInLine } from "../public/games/hanedanian/people.js";
import { stream } from "../public/games/hanedanian/world.js";
import { playYear } from "./hanedanian-campaign-probe.mjs";

const KEYS = Object.keys(LIT);
const BOOKS = {};
for (const l of ["tr", "en", "pl"]) BOOKS[l] = Object.values(await import(`../public/games/hanedanian/text-${l}.js`))[0];
const isLit = (id) => id.startsWith("lit_");
const arrival = (key) => `lit_${key}`;
const matter = (key) => `lit_${key}_is`;

/** Plays a campaign with the council's orders; `pick(event, options, state)` answers the guests' events. */
function campaign(seed, pick, years = 100) {
  const s = createGame({ seed, founder: "hatip", difficulty: "easy" }),
    random = stream(`konuk-${seed}`),
    log = { orders: 0, choices: 0, refused: 0 },
    seen = [];
  while (!s.result && s.year <= years) {
    while (s.pending.length && !s.result) {
      const e = s.pending[0];
      if (!isLit(e.id)) {
        // everything else is answered at random, so that no guest event is answered for us
        const open = optionsOf(s, e).filter((o) => o.ok);
        dispatch(s, { type: "choose", option: open[Math.floor(random() * open.length)].id });
        continue;
      }
      assert.equal(s.pending.filter((x) => isLit(x.id)).length, 1, `year ${s.year}: two guest matters wait at once`);
      const options = optionsOf(s, e);
      assert.ok(options.some((o) => o.ok), `${e.id}: no open choice`);
      const want = pick(e, options, s),
        option = options.find((o) => o.id === want && o.ok) || options.findLast((o) => o.ok);
      seen.push({ id: e.id, year: s.year, option: option.id, guest: e.ctx.a });
      assert.equal(dispatch(s, { type: "choose", option: option.id }).ok, true, e.id);
    }
    assert.ok(householdOf(s).filter((p) => p.lit).length <= 2, `year ${s.year}: more than two guests under the roof`);
    if (s.result) break;
    // a peaceful council: the house lives through the whole century
    playYear(s, "dove", random, log);
    if (!s.pending.length && !s.result) dispatch(s, { type: "endYear" });
  }
  return { s, seen };
}

test("eight guests by first name and title, with the game's own traits and numbers", () => {
  assert.deepEqual(KEYS, ["gulgemis", "enkin", "dide", "arda", "mordan", "rustem", "kuntogdi", "odgurmis"]);
  assert.equal(new Set(Object.values(LIT).map((d) => d.name)).size, 8);
  for (const [key, d] of Object.entries(LIT)) {
    assert.ok(d.name.split(" ").length <= 2, `${key}: a first name and at most a title`);
    assert.ok(d.age >= ADULT + 6 && d.age <= 60, `${key}: an adult`);
    assert.ok(["m", "f"].includes(d.sex));
    for (const t of d.traits) assert.ok(TRAITS[t], `${key}: unknown trait ${t}`);
    assert.equal(new Set(d.traits).size, d.traits.length);
    for (const pair of OPPOSITES) assert.ok(!pair.every((t) => d.traits.includes(t)), `${key}: opposite traits ${pair}`);
    assert.deepEqual(Object.keys(d.pot).sort(), [...SKILLS].sort());
    for (const k of SKILLS) assert.ok(Number.isInteger(d.pot[k]) && d.pot[k] >= 1 && d.pot[k] <= 9, `${key}.${k}`);
    // nobody is good at everything: a strength and a weakness
    assert.ok(Math.max(...Object.values(d.pot)) >= 7 && Math.min(...Object.values(d.pot)) <= 3, `${key}: one strength, one weakness`);
    const sum = Object.values(d.pot).reduce((a, b) => a + b, 0);
    assert.ok(sum >= 14 && sum <= 25, `${key}: numbers add up to ${sum}`);
    assert.ok(d.loyal >= 30 && d.loyal <= 85);
  }
  assert.deepEqual(LIT.odgurmis.traits, [], "Odgurmış is balanced by numbers alone");
});

test("each guest has an arrival and a matter: two ways and a way out, always one that costs nothing", () => {
  const ids = Object.keys(EVENTS).filter(isLit);
  assert.equal(ids.length, 16);
  const s = createGame({ seed: "TL-KONUK-A", founder: "hatip" });
  for (const key of KEYS) {
    for (const id of [arrival(key), matter(key)]) {
      const def = EVENTS[id];
      assert.ok(def, id);
      assert.equal(def.once, true);
      assert.equal(def.now, true);
      const options = def.options(s, { a: s.houses[PLAYER].ruler, h: Object.keys(s.houses).find((h) => h !== PLAYER) });
      assert.equal(options.length, 3, id);
      assert.equal(new Set(options.map((o) => o.id)).size, 3);
      assert.ok(options.some((o) => !o.need), `${id}: no choice without a price`);
      const rows = options.map((o) => JSON.stringify(o.roll ? [o.roll.good, o.roll.bad] : o.fx));
      assert.equal(new Set(rows).size, 3, `${id}: the three choices must differ`);
      for (const o of options) {
        if (o.roll) assert.ok(o.roll.p >= 0.05 && o.roll.p <= 0.95 && o.roll.good.length && o.roll.bad.length, `${id}/${o.id}`);
        else assert.ok(o.fx.length, `${id}/${o.id}`);
        for (const row of [...(o.fx || []), ...(o.roll ? [...o.roll.good, ...o.roll.bad] : [])]) {
          assert.ok(typeof row[0] === "string");
          if (row[0] === "loyal") assert.ok(Math.abs(row[2]) <= 22, `${id}/${o.id}: loyalty ${row[2]}`);
        }
      }
    }
    const takes = EVENTS[arrival(key)].options(s, { a: s.houses[PLAYER].ruler }).filter((o) => JSON.stringify(o).includes(`["guest","${key}"]`));
    assert.equal(takes.length, 1, `${key}: exactly one choice takes the guest in`);
    assert.ok(takes[0].need, `${key}: hospitality has a price`);
  }
});

test("every word of the guests is there in Turkish, English and Polish", () => {
  for (const l of ["tr", "en", "pl"]) {
    const book = BOOKS[l];
    for (const path of ["relations", "news", "saga", "fx"]) assert.ok(book[path].guest, `${l}: ${path}.guest`);
    const s = createGame({ seed: "TL-KONUK-A", founder: "hatip" });
    for (const id of Object.keys(EVENTS).filter(isLit)) {
      const words = book.ev[id];
      assert.ok(words?.t && words?.d, `${l}: ${id}`);
      for (const o of EVENTS[id].options(s, { a: s.houses[PLAYER].ruler, h: "x" })) {
        assert.ok(words.o[o.id], `${l}: ${id} choice ${o.id}`);
        assert.ok(words.o[o.id].length <= 36, `${l}: ${id}/${o.id} label is ${words.o[o.id].length} long`);
        if (o.roll) assert.ok(words.g?.[o.id] && words.b?.[o.id], `${l}: ${id}/${o.id} says how it went`);
      }
      assert.ok(words.t.length <= 40 && words.d.length <= 300, `${l}: ${id} lengths`);
      if (l !== "tr") {
        assert.notEqual(words.d, BOOKS.tr.ev[id].d);
        assert.doesNotMatch(words.d, /\b(?:ve|bir|için|yıl|oy|hane|ile)\b/i, `${l}: ${id}`);
      }
    }
  }
  // the roster's rules: nothing about a way or an amount of doing harm
  const all = Object.keys(EVENTS).filter(isLit).map((id) => JSON.stringify(BOOKS.tr.ev[id])).join(" ").toLocaleLowerCase("tr");
  for (const word of ["intihar", "doz", "gram", "tecavüz", "zehir"]) assert.ok(!all.includes(word), word);
});

test("the map code turns the order; they knock one every seven years from the fifth", () => {
  const firsts = new Set();
  for (const seed of ["TL-KONUK-A", "TL-KONUK-B", "TL-KONUK-C", "TL-KONUK-D", "TL-KONUK-E", "TL-KONUK-F", "TL-KONUK-G", "TL-KONUK-H", "TL-KONUK-I"]) {
    const s = createGame({ seed, founder: "hatip" }),
      years = KEYS.map((key) => litYear(s, key)).sort((a, b) => a - b);
    assert.deepEqual(years, [5, 12, 19, 26, 33, 40, 47, 54]);
    assert.deepEqual(KEYS.map((key) => litYear(s, key)), KEYS.map((key) => litYear(createGame({ seed, founder: "golge" }), key)), "the same map, the same order");
    firsts.add(KEYS.find((key) => litYear(s, key) === 5));
  }
  assert.ok(firsts.size >= 4, `only ${firsts.size} different first guests in nine maps`);
});

test("a guest who is taken in lives in the house with their own name, traits and face, and never inherits", () => {
  const { s, seen } = campaign("TL-KONUK-A", () => "konuk");
  const came = seen.filter((x) => KEYS.some((key) => x.id === arrival(key)));
  // with two guests under the roof the next one waits for a free place
  assert.ok(came.length >= 4, `only ${came.length} guests knocked in ${s.year} years`);
  for (let i = 1; i < came.length; i++) assert.ok(came[i].year > came[i - 1].year, "one guest matter a year at most");
  for (const x of came) assert.ok(x.year >= litYear(s, x.id.slice(4)), `${x.id} came early`);
  const guests = Object.values(s.people).filter((p) => p.lit);
  assert.ok(guests.length >= 3, `${guests.length} guests were taken in`);
  for (const p of guests) {
    const d = LIT[p.lit];
    assert.equal(p.name, d.name);
    assert.equal(p.sex, d.sex);
    assert.equal(p.blood, false);
    assert.equal(p.house, PLAYER);
    assert.equal(p.came - p.born, d.age);
    for (const t of d.traits) assert.ok(p.traits.includes(t), `${p.name} lost ${t}`);
    assert.deepEqual(p.pot, d.pot);
    assert.ok(!heirsInLine(s).some((h) => h.id === p.id), `${p.name} stands in the line of succession`);
    assert.ok(s.saga.some((row) => row.key === "guest" && row.params.who === p.name), `${p.name} is not in the saga`);
  }
  assert.equal(new Set(guests.map((p) => p.lit)).size, guests.length, "nobody comes twice");
  // the same guest has the same face in another game
  const other = campaign("TL-KONUK-B", () => "konuk", 60).s;
  assert.ok(guests.some((p) => Object.values(other.people).some((q) => q.lit === p.lit)), "the two games share a guest");
  for (const p of guests) {
    const twin = Object.values(other.people).find((q) => q.lit === p.lit);
    if (twin) assert.deepEqual(twin.genes, p.genes, `${p.name} looks different in another game`);
  }
  assert.deepEqual(validateState(s), { ok: true, errors: [] });
  assert.deepEqual(validateState(JSON.parse(JSON.stringify(s))), { ok: true, errors: [] }, "a saved game with guests opens");
});

test("whoever stays brings their own matter at least three years later, once", () => {
  const { s, seen } = campaign("TL-KONUK-A", () => "konuk");
  const matters = seen.filter((x) => x.id.endsWith("_is"));
  assert.ok(matters.length >= 2, `${matters.length} matters in ${s.year} years`);
  for (const m of matters) {
    const key = m.id.slice(4, -3),
      p = person(s, m.guest);
    assert.equal(p.lit, key, `${m.id} is about its own guest`);
    assert.ok(m.year - p.came >= 3, `${m.id} came after ${m.year - p.came} years`);
  }
  assert.equal(new Set(seen.map((x) => x.id)).size, seen.length, "every guest event comes once");
  for (const x of seen) assert.ok(s.seen[x.id], x.id);
});

test("a guest who is sent on his way is not added and does not knock again", () => {
  const { s, seen } = campaign("TL-KONUK-C", () => "ugurla", 70);
  assert.deepEqual(seen.map((x) => x.id).sort(), KEYS.map(arrival).sort(), "all eight knock when nobody is taken in");
  for (const x of seen) {
    const due = litYear(s, x.id.slice(4));
    assert.ok(x.year >= due && x.year <= due + 2, `${x.id}: due ${due}, came ${x.year}`);
  }
  assert.ok(seen.every((x) => x.option === "ugurla"));
  assert.equal(Object.values(s.people).filter((p) => p.lit).length, 0);
  assert.ok(!seen.some((x) => x.id.endsWith("_is")), "no guest, no matter");
  for (const key of KEYS) assert.equal(litGuest(s, key), null);
  assert.deepEqual(validateState(s), { ok: true, errors: [] });
});
