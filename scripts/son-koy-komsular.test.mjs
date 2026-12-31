// SON KÖY MANAGER: the six literary neighbours of the owner's roster (public/games/son-kasaba/komsular.js).
// Lütfü Toprak, Vasfi Ağa, Belma Benli, Kâşif Efendi, Feyzullah Dede ile Bergüzar Nine, Bahadır Nihil.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { EVENTS, NPCS } from "../public/games/son-kasaba/data.js";
import { LIT_EVENTS, LIT_PEOPLE, LIT_PLACE, LIT_VOICES } from "../public/games/son-kasaba/komsular.js";
import { applyTownAction, actionInfo, createTown, eventEligible, normalizeTown, validateTown } from "../public/games/son-kasaba/sim.js";
import { VOICES, nextVoice, wordOf } from "../public/games/son-kasaba/village/voices.js";
import { face } from "../public/games/son-kasaba/village/faces.js";
import { PLACES } from "../public/games/son-kasaba/village/plan.js";
import { askerOf, placeOf } from "../public/games/son-kasaba/village/where.js";

const PEOPLE = ["lutfu", "vasfi", "belma", "kasif", "cinar", "bahadir"];
const POLISH = JSON.parse(fs.readFileSync("public/i18n/pl/son-kasaba.json", "utf8")).exact;
const TURKISH = /[çğıöşüÇĞİÖŞÜ]/;
const NAMES = /Lütfü Toprak|Lütfü|Vasfi Ağa|Ağa|Kâşif Efendi|Kâşif|Belma Hanım|Kamuran Hanım|Bergüzar|Bahadır Nihil|Bahadır|Hanım/g;
const of = (who) => LIT_EVENTS.filter((e) => e.id.split("-")[1] === who);
const def = (id) => EVENTS.find((e) => e.id === id);
const open = (s) => s.events.filter((e) => e.status === "open");
const litOpen = (s) => open(s).filter((e) => def(e.id).lit);

/** Plays a whole game. `answer(event, state)` says what to do with a neighbour's request: "act", "decline" or null (leave it). */
function play(answer, { months = 24, budget = 900000 } = {}) {
  const s = createTown();
  s.budget = budget;
  const seen = [];
  for (let m = 1; m <= months && !s.ended; m++) {
    for (const e of litOpen(s)) {
      if (!seen.some((x) => x.id === e.id)) seen.push({ id: e.id, month: s.month });
      const what = answer(def(e.id), s);
      if (what) assert.equal(applyTownAction(s, `event:${e.id}:${what}@${s.month}`), true, `${e.id}: ${what}`);
    }
    assert.ok(litOpen(s).length <= 1, `month ${s.month}: more than one neighbour at the door`);
    assert.ok(open(s).filter((e) => !def(e.id).lit).length <= 2, `month ${s.month}: the two places at the door are kept`);
    applyTownAction(s, `advance@${s.month}`);
  }
  return { s, seen };
}
/** Every line that can be heard in this state. */
function heard(s) {
  const out = new Set();
  for (let i = 0; i < 4000; i++) out.add(nextVoice(s, { random: () => (i + 0.5) / 4000 }).row[0]);
  return out;
}
const linesOf = (who) => LIT_VOICES.filter((v) => String(v[4]).includes(`lit-${who}`));

test("six neighbours, three requests each: an arrival and two ways that shut each other out", () => {
  assert.equal(LIT_EVENTS.length, 18);
  assert.equal(new Set(LIT_EVENTS.map((e) => e.id)).size, 18);
  for (const who of PEOPLE) {
    const [arrival, ...ways] = [of(who).find((e) => e.id === `lit-${who}`), ...of(who).filter((e) => e.id !== `lit-${who}`)];
    assert.ok(arrival, who);
    assert.equal(arrival.setFlag, `lit-${who}`);
    assert.equal(ways.length, 2, who);
    for (const way of ways) {
      assert.equal(way.requireFlag, `lit-${who}`);
      assert.equal(way.requireValue, true, `${way.id}: only for a neighbour who was let in`);
      assert.equal(way.exclusive, `lit-${who}-yol`);
      assert.ok(way.branch);
      assert.ok(way.month > arrival.month);
    }
    assert.notEqual(ways[0].branch, ways[1].branch);
    const second = ways.filter((w) => w.after);
    assert.equal(second.length, 1, `${who}: one way waits for the other`);
    assert.equal(second[0].after, ways.find((w) => !w.after).id);
  }
  for (const e of LIT_EVENTS) {
    assert.equal(e.lit, true);
    assert.ok(def(e.id), `${e.id} is in the game`);
    assert.deepEqual(e.choices.map((c) => c.id), ["act", "decline"]);
    assert.equal(e.choices[1].cost, 0);
    assert.ok(e.choices[0].cost >= 0 && e.choices[0].cost <= 12000);
    assert.ok(e.choices[0].delay >= 1 && Object.keys(e.choices[0].later).length);
    // nobody is only good or only bad: a way gives something and takes something (money counts)
    const act = Object.values(e.choices[0].effects);
    assert.ok(act.some((n) => n > 0), `${e.id}: gives nothing`);
    if (e.exclusive) assert.ok(act.some((n) => n < 0) || e.choices[0].cost >= 3000, `${e.id}: costs nothing`);
    for (const n of [...act, ...Object.values(e.choices[1].effects), ...Object.values(e.choices[0].later)]) assert.ok(Math.abs(n) <= 8, `${e.id}: ${n}`);
  }
});

test("every request stands at the neighbour's own door and is brought by whoever keeps it", () => {
  const doors = new Set();
  for (const e of LIT_EVENTS) {
    assert.equal(placeOf(e), LIT_PLACE[e.id]);
    assert.ok(PLACES[placeOf(e)], e.id);
    assert.ok(NPCS.some((n) => n.id === askerOf(e)), e.id);
    doors.add(placeOf(e));
  }
  assert.ok(doors.size >= 5, "they are spread over the village");
  for (const who of PEOPLE) assert.equal(new Set(of(who).map((e) => placeOf(e))).size, 1, `${who} keeps to one door`);
});

test("every sentence is there in Turkish, English and Polish, and fits the cards", () => {
  let n = 0;
  for (const e of LIT_EVENTS) {
    const pairs = [e.title, e.text, e.choices[0].label, e.choices[1].label, e.choices[0].text];
    for (const pair of pairs) {
      n++;
      assert.equal(pair.length, 2);
      assert.notEqual(pair[0], pair[1]);
      assert.ok(POLISH[pair[1]], `${e.id}: no Polish for "${pair[1]}"`);
      assert.notEqual(POLISH[pair[1]], pair[1]);
      assert.doesNotMatch(pair[1].replace(NAMES, ""), TURKISH, `${e.id}: Turkish letters in English: ${pair[1]}`);
    }
    assert.ok(e.title.every((x) => x.length <= 40), `${e.id}: title`);
    assert.ok(e.text[0].length <= 190 && e.text[1].length <= 240, `${e.id}: text`);
    for (const c of e.choices) for (const x of [...c.label, POLISH[c.label[1]]]) assert.ok(x.length <= 30, `${e.id}: label "${x}" is ${x.length} long`);
    assert.ok(e.choices[0].text.every((x) => x.length > 15));
  }
  assert.equal(n, 90);
  assert.equal(new Set(LIT_EVENTS.flatMap((e) => [e.title[0], e.text[0], e.choices[0].text[0]])).size, 54, "no sentence twice");
});

test("each neighbour has at least fifteen lines, and the roster's rules hold", () => {
  for (const who of PEOPLE) {
    const voices = linesOf(who).filter((v) => !(who !== "belma" && String(v[4]).includes("lit-belma") && String(v[4]).includes(`lit-${who}") === true`) && v[0] === "market"));
    const told = of(who).flatMap((e) => [e.text[0], e.choices[0].text[0]]);
    assert.ok(voices.length >= 8, `${who}: ${voices.length} lines overheard`);
    assert.ok(voices.length + told.length >= 15, `${who}: ${voices.length + told.length} lines`);
  }
  const all = [...LIT_EVENTS.flatMap((e) => [e.title[0], e.text[0], e.choices[0].text[0]]), ...LIT_VOICES.map((v) => v[1])].join(" ").toLocaleLowerCase("tr");
  for (const word of ["intihar", "doz", "gram", "tecavüz", "şırınga", "çocuk gelin", "on altı yaş", "on yedi yaş"]) assert.ok(!all.includes(word), word);
});

test("what is overheard about them belongs to the game's voices and is never heard before they come", () => {
  assert.equal(LIT_VOICES.length, 57);
  for (const v of LIT_VOICES) {
    assert.ok(VOICES.includes(v));
    assert.equal(typeof v[4], "function", "a neighbour's line always waits for the neighbour");
    assert.match(String(v[4]), /c\.arc\("lit-/);
  }
  const own = new Set(LIT_VOICES.map((v) => v[1]));
  const fresh = createTown();
  for (const line of heard(fresh)) assert.ok(!own.has(line), `heard before anyone came: ${line}`);
});

test("in the first year the six arrive one every second month; in the second their matters are settled, one a month", () => {
  const { s, seen } = play(() => "act");
  assert.deepEqual(
    seen.slice(0, 6).map((x) => [x.id, x.month]),
    PEOPLE.map((who, i) => [`lit-${who}`, 2 + 2 * i]),
  );
  assert.equal(seen.length, 12, "one way each, the other shut out");
  assert.deepEqual(seen.slice(6).map((x) => x.month), [13, 14, 15, 16, 17, 18]);
  const months = seen.map((x) => x.month);
  assert.equal(new Set(months).size, months.length, "never two in one month");
  for (const who of PEOPLE) {
    assert.equal(s.flags.townArcs[`lit-${who}`], true);
    assert.ok(s.flags.townArcs[`lit-${who}-yol`], who);
  }
  assert.equal(validateTown(s), true);
});

test("a neighbour who is turned away does not come back, and the village says so", () => {
  const { s, seen } = play(() => "decline");
  assert.deepEqual(seen.map((x) => x.id), PEOPLE.map((who) => `lit-${who}`));
  for (const who of PEOPLE) {
    assert.equal(s.flags.townArcs[`lit-${who}`], "declined");
    assert.equal(s.flags.townArcs[`lit-${who}-yol`], undefined);
    for (const e of of(who).filter((e) => e.exclusive)) assert.equal(eventEligible({ ...s, month: 24, seenEvents: [] }, e), false, e.id);
  }
  const lines = heard(s);
  const angry = LIT_VOICES.filter((v) => String(v[4]).includes('"declined"'));
  assert.equal(angry.length, 6);
  for (const v of angry) assert.ok(lines.has(v[1]), `not heard: ${v[1]}`);
  for (const v of LIT_VOICES.filter((v) => !String(v[4]).includes('"declined"'))) assert.ok(!lines.has(v[1]), `heard although turned away: ${v[1]}`);
});

test("refusing the first way brings the second; taking a way shuts the other; leaving both is a refusal", () => {
  const second = play((e) => (e.exclusive && !e.after ? "decline" : "act"));
  assert.equal(second.seen.length, 18, "all three requests of all six");
  for (const who of PEOPLE) {
    const late = of(who).find((e) => e.after);
    assert.equal(second.s.flags.townArcs[`lit-${who}-yol`], late.branch, who);
    const at = (id) => second.seen.find((x) => x.id === id).month;
    assert.ok(at(late.id) > at(late.after), `${who}: the second way comes after the first is answered`);
  }
  const first = play(() => "act");
  for (const who of PEOPLE) {
    const late = of(who).find((e) => e.after);
    assert.ok(!first.seen.some((x) => x.id === late.id), `${late.id} came although the other way was taken`);
    assert.equal(eventEligible({ ...first.s, month: 24 }, late), false);
  }
  const neither = play((e) => (e.exclusive ? "decline" : "act"));
  for (const who of PEOPLE) assert.equal(neither.s.flags.townArcs[`lit-${who}-yol`], undefined, who);
  assert.equal(neither.seen.length, 18);
});

test("the village remembers which way was taken, and Belma Hanım talks about the others", () => {
  for (const [name, answer] of [
    ["first ways", () => "act"],
    ["second ways", (e) => (e.exclusive && !e.after ? "decline" : "act")],
  ]) {
    const { s } = play(answer);
    // every season once: some lines belong to a time of the year
    const lines = new Set();
    for (let month = 13; month <= 24; month++) for (const line of heard({ ...s, month })) lines.add(line);
    for (const who of PEOPLE) {
      const taken = s.flags.townArcs[`lit-${who}-yol`];
      const mine = linesOf(who).filter((v) => String(v[4]).includes(`"lit-${who}-yol"`));
      const forTaken = mine.filter((v) => String(v[4]).includes(`"${taken}"`));
      assert.ok(forTaken.length >= 2, `${name} ${who}: ${forTaken.length} lines about ${taken}`);
      for (const v of forTaken) assert.ok(lines.has(v[1]), `${name} ${who}: not heard: ${v[1]}`);
      for (const v of mine.filter((v) => !forTaken.includes(v))) assert.ok(!lines.has(v[1]), `${name} ${who}: the other way is talked about: ${v[1]}`);
    }
    const gossip = LIT_VOICES.filter((v) => (String(v[4]).match(/lit-/g) || []).length === 2 && String(v[4]).includes('"lit-belma") === true'));
    assert.equal(gossip.length, 3);
    for (const v of gossip) assert.ok(lines.has(v[1]), `${name}: Belma Hanım keeps quiet: ${v[1]}`);
  }
});

test("each neighbour has a card: hidden until they come, true to what was decided, in three languages", async () => {
  globalThis.window ??= { localStorage: { getItem: () => null, setItem() {} } };
  globalThis.document ??= { documentElement: { lang: "tr" } };
  const { neighbourCard, neighbours } = await import("../public/games/son-kasaba/presentation.js");
  assert.deepEqual(LIT_PEOPLE.map((p) => p.id), PEOPLE);
  const seen = new Set();
  for (const p of LIT_PEOPLE) {
    for (const id of p.faces) assert.match(face(id), /^<svg /, id);
    for (const key of ["name", "work", "wants", "fears", "item", "secret"]) {
      assert.equal(p[key].length, 3, `${p.id}.${key}`);
      for (const text of p[key]) assert.ok(text && text.length <= 150, `${p.id}.${key}: ${text}`);
      for (const text of p[key].slice(1)) if (key !== "name") assert.doesNotMatch(text.replace(NAMES, ""), /[ğşıİĞŞ]/, text);
      if (key === "name") continue;
      assert.ok(!seen.has(p[key][0]), `twice: ${p[key][0]}`);
      seen.add(p[key][0]);
      assert.ok(!LIT_VOICES.some((v) => v[1] === p[key][0]), "a card does not repeat what the village says");
    }
    assert.ok(Number(/\d+/.exec(p.work[0])[0]) >= 18, `${p.id} is an adult`);
  }
  const start = createTown();
  assert.deepEqual(neighbours(start), [], "nobody stands there before they come");
  const cards = (s) => Object.fromEntries(neighbours(s).map((one) => [one.p.id, neighbourCard(s, one)]));
  const secretOf = (who) => LIT_PEOPLE.find((p) => p.id === who).secret[0].replaceAll("'", "&#39;");
  const ends = {
    first: play(() => "act").s,
    second: play((e) => (e.exclusive && !e.after ? "decline" : "act")).s,
    neither: play((e) => (e.exclusive ? "decline" : "act")).s,
    refused: play(() => "decline").s,
  };
  for (const [name, s] of Object.entries(ends)) {
    const all = cards(s);
    assert.deepEqual(Object.keys(all), PEOPLE, `${name}: all six have come`);
    for (const who of PEOPLE) {
      assert.equal(all[who].includes(secretOf(who)), name === "first" || name === "second", `${name} ${who}: the secret belongs to a settled matter`);
      assert.doesNotMatch(all[who], /undefined|null|NaN|\[object/, `${name} ${who}`);
      assert.ok(wordOf(s, who), `${name} ${who}: something is overheard`);
    }
    assert.equal((all.bahadir.match(/is-away/g) || []).length > 0, name === "second", `${name}: Bahadır is away only when the district's team was sent for`);
  }
  // a card only reads: the save is the same before and after
  const before = JSON.stringify(ends.first);
  cards(ends.first);
  assert.equal(JSON.stringify(ends.first), before);
});

test("a neighbour's request can be afforded or says why not, and a game without them still opens", () => {
  const poor = createTown();
  poor.budget = 0;
  for (let m = 1; m <= 2; m++) applyTownAction(poor, `advance@${poor.month}`);
  const e = litOpen(poor)[0];
  assert.ok(e, "Lütfü comes in the second month");
  assert.ok(actionInfo(poor, `event:${e.id}:act`).reason, "no money, no day in the field");
  assert.equal(actionInfo(poor, `event:${e.id}:decline`).reason, null);
  // a save from before the neighbours: no flags of theirs, none of their requests seen
  const old = JSON.parse(JSON.stringify(play(() => null, { months: 9 }).s));
  old.events = old.events.filter((x) => !def(x.id).lit);
  old.seenEvents = old.seenEvents.filter((id) => !def(id).lit);
  for (const key of Object.keys(old.flags.townArcs)) if (key.startsWith("lit-")) delete old.flags.townArcs[key];
  const back = normalizeTown("son-kasaba", old);
  assert.ok(back, "the old save opens");
  for (let m = 0; m < 3; m++) applyTownAction(back, `advance@${back.month}`);
  assert.ok(back.seenEvents.some((id) => def(id).lit), "and the neighbours start coming");
  assert.equal(validateTown(back), true);
});
