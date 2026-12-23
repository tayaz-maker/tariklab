// Every sentence of the game, in all three languages: nothing missing, nothing
// half filled, and Turkish endings that follow the name.
import test from "node:test";
import assert from "node:assert/strict";

let lang = "tr";
globalThis.localStorage = { getItem: () => lang, setItem() {}, removeItem() {} };
const base = "../public/games/hanedanian/";
const { allTexts, trSuffix, fill, t, getLang, has, num, signed } = await import(`${base}i18n.js`);
const { createGame, dispatch, advise, check, optionsOf, PLAYER } = await import(`${base}engine.js`);
const { ilsOf } = await import(`${base}state.js`);
const { EVENTS } = await import(`${base}events.js`);
const { stream } = await import(`${base}world.js`);
const { TRAITS, TRADITIONS, FOUNDERS, DIFFICULTY, PLACES, LAND, BUILDINGS, ARCHETYPES, SKILLS, RANKS, MARKET_GOLD, YARD_MEN, FORT_GARRISON } = await import(`${base}rules.js`);
const say = await import(`${base}describe.js`);
const { playYear } = await import("./hanedanian-campaign-probe.mjs");
const LANGS = ["tr", "en", "pl"];

test("all three languages hold the same sentences and no sentence is empty", () => {
  const tr = [...allTexts("tr").keys()].sort();
  assert.ok(tr.length > 1000);
  for (const l of LANGS) {
    const book = allTexts(l);
    assert.deepEqual([...book.keys()].sort(), tr, l);
    for (const [key, text] of book) assert.ok(text.trim().length > 0, `${l}: ${key}`);
  }
});

test("gaps in a sentence are the same in every language and well formed", () => {
  const gaps = (text) => new Set([...text.matchAll(/\{(\w+)(?:\|\w+)?\}/g)].map((m) => m[1]));
  for (const l of LANGS)
    for (const [key, text] of allTexts(l)) {
      const rest = text.replace(/\{\w+(?:\|\w+)?\}/g, "").replace(/\{(\w+)\?[^:{}]+:[^{}]+\}/g, (all, gap) => (l === "en" && gaps(text).has(gap) ? "" : all));
      assert.doesNotMatch(rest, /[{}]/, `${l}: ${key}`);
      if (l !== "tr") assert.doesNotMatch(text, /\{\w+\|/, `${l}: ${key} asks for a Turkish ending`);
      else for (const [, ending] of text.matchAll(/\{\w+\|(\w+)\}/g)) assert.ok(["i", "e", "de", "den", "in", "le"].includes(ending), key);
      // A translation may leave a word out, but it can never ask for one that is not there.
      // Event texts may name anybody who takes part; the campaign test below proves they are filled.
      const known = gaps(allTexts("tr").get(key));
      for (const gap of gaps(text)) assert.ok(known.has(gap) || gap === "n" || (key.startsWith("ev.") && ["a", "b", "h", "g", "il"].includes(gap)), `${l}: ${key} wants {${gap}}`);
    }
});

test("English counts one year and two years", () => {
  assert.equal(fill("{n} {n?year:years} left", { n: 1 }, "en"), "1 year left");
  assert.equal(fill("{n} {n?year:years} left", { n: "1" }, "en"), "1 year left");
  assert.equal(fill("{n} {n?year:years} left", { n: 12 }, "en"), "12 years left");
  assert.equal(fill("{n} {n?year:years} left", {}, "en"), "{n} {n?year:years} left", "a missing number stays visible");
  // Where the rules allow a one, the sentence must be ready for it. These never see one:
  const never = /soldiers|at most|You need|It takes|Keep the majority for 1 years and|Keep the majority for 1 years\.|Break its majority within 1 years or|leads with 1 votes|have 1 votes\. Call|yours: 1 votes|already have 1 branch|years of truce|votes for you for|of 1 provinces/;
  for (const [key, text] of allTexts("en")) {
    const one = fill(text, new Proxy({}, { get: () => 1 }), "en");
    if (/\b1 (?:more )?(?:years|votes|provinces|jobs|people|soldiers|houses|children|days)\b/.test(one)) assert.match(one, never, `en: ${key}: ${one}`);
  }
});

test("English and Polish texts are not left in Turkish", () => {
  for (const l of ["en", "pl"])
    for (const [key, text] of allTexts(l)) {
      if (key === "welcome.credit") continue; // The author's name.
      const same = allTexts("tr").get(key) === text;
      if (same) assert.ok(text.length < 12 || !/[ğışĞİŞ]/.test(text), `${l}: ${key} is still Turkish: ${text}`);
      assert.doesNotMatch(text, /\b(?:ve|bir|için|yıl|oy|hane|ile)\b/i, `${l}: ${key}: ${text}`);
    }
  const pl = [...allTexts("pl").values()].join(" ");
  assert.match(pl, /[ąćęłńóśźż]/);
});

test("everything the rules can name has a name and a note", () => {
  const need = [
    ...Object.keys(TRAITS).map((k) => `traits.${k}`),
    ...Object.keys(TRADITIONS).flatMap((k) => [`traditions.${k}.n`, `traditions.${k}.d`]),
    ...Object.keys(FOUNDERS).map((k) => `founders.${k}.n`),
    ...Object.keys(DIFFICULTY).flatMap((k) => [`levels.${k}.n`, `levels.${k}.d`]),
    ...Object.keys(PLACES).map((k) => `places.${k}.n`),
    ...Object.keys(LAND).map((k) => `terrains.${k}`),
    ...Object.keys(BUILDINGS).map((k) => `buildings.${k}.n`),
    ...Object.keys(ARCHETYPES).map((k) => `archetypes.${k}.n`),
    ...SKILLS.map((k) => `skills.${k}`),
    ...RANKS.map((_, i) => `ranks.${i}`),
  ];
  const missing = need.filter((key) => !allTexts("tr").has(key));
  assert.deepEqual(missing, []);
  for (lang of LANGS) for (const key of Object.keys(TRAITS)) if (key !== "yarali_iz") assert.ok(say.traitNote(key).length > 3, `${lang}: ${key} has no effect text`);
  lang = "tr";
});

test("the numbers in the descriptions are the numbers of the rules", () => {
  const pct = (n) => Math.round(n * 100);
  const facts = {
    "places.otag.d": [PLACES.otag.votes, PLACES.otag.prestige], "places.yayla.d": [PLACES.yayla.votes, PLACES.yayla.men], "places.damar.d": [PLACES.damar.votes, pct(PLACES.damar.attack)], "places.sedir.d": [PLACES.sedir.votes, pct(PLACES.sedir.build)],
    "places.ocak.d": [PLACES.ocak.votes], "places.han.d": [PLACES.han.votes, PLACES.han.gold], "places.gecit.d": [PLACES.gecit.votes, pct(PLACES.gecit.def)], "places.kule.d": [PLACES.kule.votes], "places.divan.d": [PLACES.divan.votes, PLACES.divan.prestige],
    "founders.akinci.d": [FOUNDERS.akinci.skills.war, FOUNDERS.akinci.men], "founders.imarci.d": [FOUNDERS.imarci.skills.mind, FOUNDERS.imarci.gold], "founders.hatip.d": [FOUNDERS.hatip.skills.tongue], "founders.golge.d": [FOUNDERS.golge.skills.shadow],
    "traditions.demir.d": [pct(TRADITIONS.demir.attack)], "traditions.sur.d": [pct(TRADITIONS.sur.def)], "traditions.kervan.d": [pct(TRADITIONS.kervan.gold)], "traditions.ocakbasi.d": [TRADITIONS.ocakbasi.kin], "traditions.bereket.d": [pct(TRADITIONS.bereket.birth - 1)],
    "traditions.adalet.d": [TRADITIONS.adalet.order], "traditions.soz.d": [pct(TRADITIONS.soz.talk)], "traditions.hancer.d": [pct(TRADITIONS.hancer.plot)], "traditions.toy.d": [TRADITIONS.toy.prestige], "traditions.atli.d": [pct(TRADITIONS.atli.men)],
    "buildings.market.d": [MARKET_GOLD], "buildings.yard.d": [YARD_MEN], "buildings.fort.d": [FORT_GARRISON, 13],
  };
  for (const l of LANGS)
    for (const [key, numbers] of Object.entries(facts)) {
      const text = allTexts(l).get(key),
        found = (text.match(/\d+/g) || []).map(Number);
      for (const n of numbers) assert.ok(found.includes(n) || (n < 11 && l !== "tr" && /[a-ząćęłńóśźż]/i.test(text) && found.length < numbers.length), `${l}: ${key} should say ${n}: ${text}`);
    }
});

test("every event has its title and story in every language", () => {
  for (const l of LANGS)
    for (const id of Object.keys(EVENTS)) {
      const book = allTexts(l);
      assert.ok(book.has(`ev.${id}.t`), `${l}: ${id} title`);
      assert.ok(book.has(`ev.${id}.d`), `${l}: ${id} story`);
    }
});

test("Turkish endings follow the last vowel, the last letter and joined names", () => {
  const cases = [
    ["Aybars", "i", "ı"], ["Umay", "i", "ı"], ["Tomris", "i", "i"], ["Oğuz", "i", "u"], ["Gökçe", "i", "yi"], ["Kutlu", "i", "yu"], ["Börü", "i", "yü"],
    ["Aybars", "e", "a"], ["Gökçe", "e", "ye"], ["Turgay", "de", "da"], ["Aybars", "de", "ta"], ["Kubat", "den", "tan"], ["Temir", "den", "den"],
    ["Banu", "in", "nun"], ["Alp", "in", "ın"], ["Selcen", "in", "in"], ["Gökçe", "le", "yle"], ["Oğuz", "le", "la"],
    ["Kurtboğazı", "e", "na"], ["Kutluoğlu", "i", "nu"], ["Kurtboğazı", "de", "nda"], ["Kurtboğazı", "den", "ndan"],
  ];
  for (const [name, ending, want] of cases) assert.equal(trSuffix(name, ending), want, `${name} + ${ending}`);
  assert.equal(fill("{il|de} {who}", { il: "Kurtboğazı", who: "Alp" }, "tr"), "Kurtboğazı'nda Alp");
  assert.equal(fill("{who} waits", { who: "Alp" }, "en"), "Alp waits");
  assert.equal(fill("{who} {x}", { who: "Alp" }, "en"), "Alp {x}", "a missing word stays visible for the tests");
});

test("the portal language is followed; an unknown one falls back to Turkish", () => {
  for (const [stored, used] of [["en", "en"], ["pl", "pl"], ["de", "tr"], [null, "tr"]]) {
    lang = stored;
    assert.equal(getLang(), used);
  }
  lang = "en";
  assert.equal(has("goal"), allTexts("en").has("goal"));
  assert.equal(num(1234), "1,234");
  assert.equal(signed(-3), "−3");
  assert.equal(t("no.such.key"), "no.such.key");
  lang = "tr";
  assert.equal(num(1234), "1.234");
});

test("campaigns read whole: every report, choice, advice, refusal and saga line in three languages", () => {
  const bad = new Map();
  let count = 0;
  const seen = new Set();
  const note = (key, make) => {
    for (lang of LANGS) {
      const text = make();
      count++;
      seen.add(key);
      if (typeof text !== "string" || !text || /[{}]|undefined|null|NaN|\[object/.test(text) || /^(?:news|saga|did|no|advice|ev|fx|traits|relations|epithets)\.[\w.]+$/.test(text)) bad.set(`${lang} ${key}`, text);
    }
    lang = "tr";
  };
  for (let k = 0; k < 6; k++) {
    const s = createGame({ seed: `TL-TEXT-${k}`, name: ["Yazhan", "Kutluoğlu", "Demirbey"][k % 3], founder: Object.keys(FOUNDERS)[k % 4], difficulty: ["easy", "normal", "hard"][k % 3], sex: k % 2 ? "f" : "m" });
    const random = stream(`text${k}`),
      log = { orders: 0, choices: 0, refused: 0, seen: (out) => out.ok && out.key && note(`did ${out.key}`, () => say.deedText(s, out)) };
    while (!s.result && s.year < 90) {
      for (const e of s.pending) {
        note(`ev ${e.id}`, () => Object.values(say.eventTexts(s, e)).filter((v) => typeof v === "string").join(" "));
        for (const o of optionsOf(s, e)) {
          note(`option ${e.id}.${o.id}`, () => say.optionLabel(s, e, o).label);
          note(`effects ${e.id}.${o.id}`, () => say.effects(s, o.fx || [...o.roll.good, ...o.roll.bad], e.ctx).map((c) => c.text).join(" · "));
          if (o.roll) for (const result of ["good", "bad"]) note(`outcome ${e.id}.${o.id}.${result}`, () => say.outcomeText(s, { id: e.id, option: o.id, result, ctx: e.ctx }));
        }
      }
      for (const a of advise(s, 20)) note(`advice ${a.key}`, () => say.adviceText(a));
      const people = Object.values(s.people).filter((p) => p.house === PLAYER);
      const who = people[s.year % people.length].id,
        house = `h${1 + (s.year % 7)}`;
      for (const action of [
        { type: "war", who, to: (s.year * 7) % 42, share: 1 }, { type: "woo", who, il: (s.year * 5) % 42 }, { type: "calm", who, il: (s.year * 3) % 42 }, { type: "build", who, il: ilsOf(s, PLAYER)[0]?.id, what: "market" },
        { type: "heir", who }, { type: "grant", who }, { type: "ransom", who }, { type: "hire" }, { type: "call" }, { type: "teach", who, child: people.at(-1).id }, { type: "marry", who, match: "oba1" },
        ...["gift", "peace", "ally", "vassal", "pledge", "break"].map((what) => ({ type: "envoy", who, house, what })),
        ...["steal", "discord", "revolt", "kill"].map((what) => ({ type: "plot", who, house, what, il: ilsOf(s, house)[0]?.id })),
      ]) {
        const c = check(s, action);
        if (!c.ok) note(`no ${c.reason}`, () => say.refusal(c));
      }
      playYear(s, k % 4 === 3 ? "random" : "human", random, log);
      if (s.pending.length || s.result) continue;
      dispatch(s, { type: "endYear" });
      for (const n of s.news) note(`news ${n.key}`, () => say.newsText(n));
    }
    for (const row of s.saga) note(`saga ${row.key}`, () => say.sagaText(row));
    for (const p of Object.values(s.people).filter((q) => q.house === PLAYER)) {
      note(`relation ${say.relationKey(s, p)}`, () => t(`relations.${say.relationKey(s, p)}`));
      if (p.epithet) note(`epithet ${p.epithet}`, () => say.epithetName(p));
    }
  }
  assert.deepEqual([...bad], []);
  assert.ok(seen.size > 220, `only ${seen.size} kinds of sentences`);
  assert.ok(count > 5000);
});
