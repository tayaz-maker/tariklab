// The living home of TC SIM: the 3D room and its still pictures, the story
// window and its plain texts, the decision cards, the routine, a family that
// grows old and the yearly ledger behind the life line.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { sha256 } from "./three-vendor-build.mjs";
import { ODA_THREE_EXPORTS, buildOdaThree, odaVendorPath } from "./tcsim-three-vendor.mjs";
import { createNewGame, getWeeklyActivityLimit, validateState } from "../public/games/tc-sim/js/state.js?v=10";
import { advanceWeek, applyDecision, canApplyDecision, getAvailableDecisions } from "../public/games/tc-sim/js/time.js?v=10";
import { EVENT_DEFINITIONS, getEventChoiceAvailability, getEventDefinition, resolveEvent } from "../public/games/tc-sim/js/events.js?v=10";
import { resolveScenarioChoice } from "../public/games/tc-sim/js/historical-scenarios.js?v=10";
import { OLAY_YERLERI, konusanHayatta, olayYeri, olayYeriVar } from "../public/games/tc-sim/js/olay-yeri.js?v=10";
import { akrabaOmru, akrabaYasi, hayatta } from "../public/games/tc-sim/js/yas-alma.js?v=10";
import { omurDefteri } from "../public/games/tc-sim/js/omur-defteri.js?v=10";
import { ensureLifeEchoState, kardesiAyir } from "../public/games/tc-sim/js/life-echo-events.js?v=10";
import { gameplayText, kardesinAdi } from "../public/games/tc-sim/js/gameplay-language.js?v=10";
import { METIN_IDLERI, olayMetni, tumMetin } from "../public/games/tc-sim/ekran/metin.js?v=10";
import { konusan, olayYerAdi } from "../public/games/tc-sim/ekran/olay.js?v=10";
import { KARAR_IDLERI, kararMetni } from "../public/games/tc-sim/ekran/karar.js?v=10";
import { oneriler, rutinUygula, sureliKararlar } from "../public/games/tc-sim/ekran/oner.js?v=10";
import { evinTarifi, kucukYol, posterYolu } from "../public/games/tc-sim/ekran/sahne.js?v=10";
import { BINALAR, binaAdi, binaLevhasi, ilanBinasi, mahalleBinasi, mulkBinasi, oturulanBina } from "../public/games/tc-sim/ekran/bina.js?v=10";
import { sade } from "../public/games/tc-sim/ekran/ara.js?v=10";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const odaFiles = readdirSync(new URL("public/games/tc-sim/oda/", root)).map((name) => `public/games/tc-sim/oda/${name}`);
const inLanguage = (language, run) => {
  globalThis.window = { tlabI18n: { getLang: () => language } };
  try { return run(); } finally { delete globalThis.window; }
};
const life = (seed = 7, options = {}) => createNewGame({ name: "Derya", seed, now: "2027-01-01T00:00:00Z", ...options });
/** Answers every open question with the choice `pick` names, or the first one that is allowed. */
function settle(state, pick = () => 0) {
  for (let n = 0; n < 80; n += 1) {
    const year = state.world?.scenario?.pendingEvent;
    if (year) { resolveScenarioChoice(state, year.choices[0].id); continue; }
    if (!state.events.active) return;
    const allowed = getEventDefinition(state.events.active.eventId).choices.filter((choice) => getEventChoiceAvailability(state, choice.id).ok);
    resolveEvent(state, allowed[pick(allowed.length)].id);
  }
  assert.fail("a story never ends");
}

test("the vendored three.js subset is current and holds exactly the classes the room names", async () => {
  const used = [...new Set(odaFiles.flatMap((file) => [...read(file).matchAll(/\bT\.([A-Z]\w+)/g)].map((match) => match[1])))].sort();
  assert.deepEqual(used, [...ODA_THREE_EXPORTS].sort());
  assert.equal(sha256(readFileSync(odaVendorPath(), "utf8")), sha256(await buildOdaThree()));
  for (const file of odaFiles) assert.doesNotMatch(read(file), /https?:\/\//, `${file} loads nothing from outside`);
});

test("every home of every age has a still picture for readers without 3D", () => {
  for (const home of ["family", "shared", "studio", "own", "cell", "barrack"]) for (const donem of ["80", "90", "00", "10", "20"]) {
    const path = fileURLToPath(posterYolu({ home, donem }));
    assert.ok(existsSync(path), `${home} ${donem}: ${path}`);
    assert.ok(statSync(path).size < 120_000, `${path} stays light`);
  }
});

test("every story has a place with a name and a picture, and a speaker the page can draw", () => {
  const places = new Set();
  for (const definition of EVENT_DEFINITIONS) {
    assert.ok(olayYeriVar(definition.id), `${definition.id} has no place`);
    places.add(olayYeri(definition.id).yer);
  }
  assert.ok(places.size >= 11, `stories happen all over the city: ${[...places]}`);
  const names = new Set();
  for (const place of places) {
    for (const language of ["tr", "en", "pl"]) assert.ok(inLanguage(language, () => olayYerAdi(place)), place);
    names.add(olayYerAdi(place));
    if (!["ev", "tel"].includes(place)) assert.ok(existsSync(new URL(`public/games/tc-sim/assets/ev/${place}.webp`, root)), `picture of ${place}`);
  }
  assert.ok(names.size >= places.size - 1, "places are told apart");
  const state = life(11);
  ensureLifeEchoState(state);
  for (const id of OLAY_YERLERI.keys()) {
    const { kim } = olayYeri(id), who = konusan(state, kim);
    if (kim && !["partner", "cocuk"].includes(kim)) assert.ok(who?.ad && who.look, `${id}: ${kim}`);
  }
});

test("stories in plain words: right ids, every choice named, same sums, three languages", () => {
  assert.ok(METIN_IDLERI.length >= 150);
  for (const [id, languages] of Object.entries(tumMetin.O)) {
    const definition = getEventDefinition(id);
    assert.ok(definition, `${id} is not a story`);
    const wanted = definition.choices.map((choice) => choice.id).sort();
    assert.equal(languages.length, 3, id);
    const tellings = (row) => (Array.isArray(row[1]) ? row[1] : [row[1]]);
    languages.forEach((row, index) => {
      if (row === null) return assert.equal(index, 0, `${id}: only Turkish may fall back to the story file`);
      assert.deepEqual(Object.keys(row[2]).sort(), wanted, `${id} ${index}`);
      assert.equal(tellings(row).length, tellings(languages[1]).length, `${id} ${index}: as many tellings in each language`);
      for (const text of [row[0], ...tellings(row), ...Object.values(row[2])]) {
        assert.ok(text.trim() && text === text.trim(), `${id} ${index}`);
        assert.equal((text.match(/"/g) || []).length % 2, 0, `${id}: open quotation mark`);
        if (index) assert.doesNotMatch(text, /[ğışİ]/, `${id} ${index} leaks Turkish: ${text}`);
      }
      assert.ok(row[0].length <= 48 && tellings(row).every((text) => text.length <= 230), `${id} ${index} stays short`);
      const sums = (which) => tellings(which).map((text) => (text.match(/\{\d+\}/g) || []).join()).join("|");
      if (languages[0]) assert.equal(sums(row), sums(languages[0]), `${id} ${index}: same sums of money`);
    });
  }
});

test("a story that comes back is told another way, then starts over", () => {
  const texts = [0, 1, 2, 3].map((n) => inLanguage("tr", () => olayMetni("commute_fatigue", n)));
  assert.equal(new Set(texts.slice(0, 3).map((row) => row[1])).size, 3);
  assert.equal(texts[3][1], texts[0][1]);
  assert.equal(new Set(texts.map((row) => row[0])).size, 1, "the title stays");
  assert.match(inLanguage("tr", () => olayMetni("work_bad_boss"))[0], /^“.+”$/);
  assert.match(inLanguage("pl", () => olayMetni("work_bad_boss"))[0], /^„.+”$/);
});

test("every weekly decision has its own card in three languages", () => {
  const seen = new Set();
  for (const seed of [3, 8, 21]) {
    const state = life(seed, { gender: seed % 2 ? "man" : "woman" });
    for (let week = 0; week < 160; week += 1) {
      settle(state);
      for (const decision of getAvailableDecisions(state)) seen.add(decision.id);
      const next = getAvailableDecisions(state).filter((decision) => canApplyDecision(state, decision.id).ok && !/^(risk|asker-kac)/.test(decision.id))[week % 5];
      if (next) applyDecision(state, next.id);
      settle(state);
      advanceWeek(state);
    }
  }
  assert.ok(seen.size > 25);
  for (const id of seen) assert.ok(kararMetni(id), `${id} has no card`);
  for (const id of KARAR_IDLERI) {
    const texts = kararMetni(id);
    assert.equal(texts.length, 3, id);
    assert.equal(new Set(texts.flat()).size, texts.flat().length, `${id}: a language repeats another`);
  }
});

test("suggestions can be done, and the routine never passes the weekly limit or a waiting story", () => {
  const state = life(5);
  settle(state);
  const offers = oneriler(state);
  assert.ok(offers.length > 0 && offers.length <= 3);
  for (const offer of offers) assert.ok(canApplyDecision(state, offer.id).ok, offer.id);
  const everything = getAvailableDecisions(state).map((decision) => decision.id), done = rutinUygula(state, [...everything, ...everything]);
  assert.ok(done.length > 0);
  assert.ok(state.weekly.used <= getWeeklyActivityLimit(state));
  const waiting = life(6);
  waiting.events.active = { eventId: "commute_fatigue", occurrenceId: "test" };
  assert.deepEqual(rutinUygula(waiting, everything), []);
});

test("a whole life: elders grow old and die at a believable age, the dead do not speak, the save stays valid", () => {
  const state = life(4, { gender: "woman" });
  let turn = 0;
  const said = [];
  for (let week = 0; week < 3400 && !state.lifetime?.death; week += 1) {
    if (state.events.active) { const id = state.events.active.eventId; if (!konusanHayatta(state, id)) said.push(id); }
    settle(state, (count) => (turn += 7) % count);
    for (const decision of getAvailableDecisions(state).filter((item) => ["rest", "sport", "work", "family", "friend"].includes(item.id))) if (canApplyDecision(state, decision.id).ok) { applyDecision(state, decision.id); settle(state); }
    advanceWeek(state);
  }
  assert.deepEqual(said, [], "stories told by someone who has died");
  for (const id of ["anne", "baba"]) {
    assert.equal(hayatta(state, id), false, `${id} outlived the player`);
    const age = akrabaOmru(state, id);
    assert.ok(age >= 60 && age <= 100, `${id} lived ${age} years`);
  }
  assert.ok(state.events.history.length > 0);
  const years = omurDefteri(state);
  assert.ok(years.length >= 40, `${years.length} years in the ledger`);
  assert.equal(new Set(years.map((row) => row.y)).size, years.length, "one line a year");
  assert.deepEqual(validateState(JSON.parse(JSON.stringify(state))), validateState(life(4)), "the save is as valid as a new one");
});

test("parents are older than their child at every age", () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const state = life(seed);
    for (const id of ["anne", "baba"]) assert.ok(akrabaYasi(state, id) - state.player.age >= 18, `${seed} ${id}`);
  }
});

test("two people never share a seat, and nobody who has died sits in the room", () => {
  for (const seed of [2, 9, 14]) {
    const state = life(seed);
    for (let week = 0; week < 60; week += 1) {
      settle(state);
      const seats = evinTarifi(state).people.map((person) => person.at);
      assert.equal(new Set(seats).size, seats.length, `week ${week}: ${seats}`);
      advanceWeek(state);
    }
    settle(state);
    state.people.find((person) => person.id === "baba").deceased = true;
    assert.ok(!evinTarifi(state).people.some((person) => person.id === "baba"));
  }
});

test("a player called Deniz does not have a sister called Deniz", () => {
  const state = life(3, { name: "Deniz Ak" });
  const sister = (one) => one.people.find((person) => person.id === "kardes")?.name;
  ensureLifeEchoState(state);
  assert.equal(sister(kardesiAyir(state)), "Yeliz");
  try {
    kardesinAdi("Yeliz");
    assert.equal(gameplayText("Deniz'in o dönemi geride kaldı. Deniz K. aradı."), "Yeliz'in o dönemi geride kaldı. Deniz K. aradı.");
  } finally { kardesinAdi("Deniz"); }
  const other = life(3);
  ensureLifeEchoState(other);
  assert.equal(sister(kardesiAyir(other)), "Deniz");
});

test("every building has a name in three languages, and a home keeps the name it was offered under", () => {
  assert.deepEqual(BINALAR.map(([ad]) => ad), ["Otuzbirler", "Döllük", "Yaraklı", "Dalıyarak", "Domalan", "Yarakaltı", "Götaltı"]);
  const names = ["tr", "en", "pl"].map((language) => inLanguage(language, () => BINALAR.map((_, n) => binaAdi(n))));
  for (const list of names) assert.equal(new Set(list).size, BINALAR.length);
  BINALAR.forEach(([ad], n) => { for (const list of names) assert.ok(list[n].includes(ad)); assert.ok(binaLevhasi(n).startsWith(ad.toLocaleUpperCase("tr"))); });
  // The three neighbourhoods always on the page never share a building with each other or with the chosen district.
  const fixed = ["sirt", "kiyi", "ceper"].map(mahalleBinasi);
  assert.equal(new Set(fixed).size, 3);
  for (const id of ["region:kadikoy", "region:uskudar", "region:cankaya", "region:balcova", "anything"]) assert.ok(!fixed.includes(mahalleBinasi(id)));
  for (const week of [0, 1, 13, 400]) for (const occupancy of ["owner", "tenant"]) assert.equal(mulkBinasi({ acquiredWeek: week, occupancy }), ilanBinasi(week, occupancy === "owner" ? "owner" : "rental"));
  const state = createNewGame({ seed: 9, now: "2027-01-01T00:00:00Z" });
  assert.equal(oturulanBina(state), -1, "the parents' flat has no plate");
  const before = JSON.stringify(state); oturulanBina(state);
  assert.equal(JSON.stringify(state), before, "a name is read, never stored");
});

test("every still picture has a small twin for the cards, and the search does not mind missing marks", () => {
  const dir = new URL("public/games/tc-sim/assets/ev/", root), files = readdirSync(dir).filter((name) => name.endsWith(".webp"));
  const big = files.filter((name) => !name.startsWith("k-"));
  for (const name of big) { assert.ok(files.includes(`k-${name}`), name); assert.ok(statSync(new URL(name, dir)).size > 4000, `${name} is empty`); assert.ok(statSync(new URL(`k-${name}`, dir)).size < 16000, `k-${name} is too heavy`); }
  assert.equal(files.length, big.length * 2);
  assert.ok(files.reduce((sum, name) => sum + statSync(new URL(name, dir)).size, 0) < 2_000_000, "all pictures together stay under two megabytes");
  assert.equal(typeof kucukYol, "function");
  assert.equal(sade("Şoför İĞDIR ılık Łódź"), "sofor igdir ilik lodz");
});

test("a month forward stops at an offer that would be gone afterwards", () => {
  const app = read("public/games/tc-sim/js/app.js");
  assert.match(app, /dur\(state\) \|\| sureliKararlar\(state\)\.some\(\(id\) => !known\.has\(id\)\)/);
  // Offers with a deadline are recognised by name in the rules themselves; each family must still exist there.
  const rules = readdirSync(new URL("public/games/tc-sim/js/", root)).filter((name) => name.endsWith(".js")).map((name) => read(`public/games/tc-sim/js/${name}`)).join("\n");
  for (const family of ["asker-", "hatir-", "icra-", "march-", "parent-care", "partner-file", "body-care"]) assert.ok(rules.includes(`"${family}`) || rules.includes(`\`${family}`) || rules.includes(`'${family}`), family);
  // Over a long life the list only ever names decisions that can really be taken.
  const state = createNewGame({ seed: 31, now: "2027-01-01T00:00:00Z" });
  for (let week = 0; week < 160; week += 1) {
    for (let guard = 0; state.world?.scenario?.pendingEvent && guard < 5; guard += 1) resolveScenarioChoice(state, state.world.scenario.pendingEvent.choices[0].id);
    for (let guard = 0; state.events.active && guard < 20; guard += 1) { const event = getEventDefinition(state.events.active.eventId); resolveEvent(state, event.choices.find((choice) => getEventChoiceAvailability(state, choice.id).ok).id); }
    for (const id of sureliKararlar(state)) assert.equal(canApplyDecision(state, id).ok, true);
    advanceWeek(state);
  }
});

test("inside the site the game keeps its own light and its own language buttons", () => {
  // The portal's dark edge and grain would lie over the frame and dim the room a second time.
  assert.match(read("src/styles.css"), /body:has\(iframe\[src="\/games\/tc-sim\/index\.html"\]\)::before,\s*body:has\(iframe\[src="\/games\/tc-sim\/index\.html"\]\)::after \{\s*display: none;/);
  assert.match(read("public/games/tc-sim/ui-shell.css"), /html\.tlab-embedded #tc-sim-language \.tlab-lang \{ display: inline-flex !important; \}/);
});

test("every job, school, home, car, shop item and weekly card has a picture that exists", async () => {
  const R = await import("../public/games/tc-sim/ekran/resim.js?v=10"), { JOBS } = await import("../public/games/tc-sim/js/catalog.js?v=10"), { EDUCATION_PATHS } = await import("../public/games/tc-sim/js/education.js?v=10"), { DECISIONS } = await import("../public/games/tc-sim/js/time.js?v=10"), { MARKET, DURABLES } = await import("../public/games/tc-sim/js/wealth.js?v=10"), { BUSINESS_TYPES } = await import("../public/games/tc-sim/js/bank-business.js?v=10");
  const there = (url, what) => assert.ok(statSync(new URL(url)).size > 900, `${what}: ${url}`);
  assert.ok(JOBS.length > 50); for (const job of JOBS) there(R.isResmi(job.id), job.id);
  for (const path of EDUCATION_PATHS) there(R.okulResmi(path.id), path.id);
  for (const id of Object.keys(BUSINESS_TYPES)) there(R.dukkanResmi(id), id);
  for (const tier of ["used", "standard", "premium"]) there(R.aracResmi(tier), tier);
  for (const year of [1980, 1999, 2027]) for (const id of [...Object.keys(MARKET), ...Object.keys(DURABLES)]) { const url = R.urunResmi(id, year); if (url) there(url, id); }
  const state = createNewGame({ seed: 4, now: "2027-01-01T00:00:00Z" });
  for (const home of ["family", "shared", "studio"]) there(R.evResmi(state, home), home);
  for (const { id } of DECISIONS) { const html = R.kartGorseli(state, id, { raf: "ev", simge: "ev", yer: "ev" }); assert.match(html, /class="oneri-simge /, id); const src = /src="([^"]+)"/.exec(html)?.[1]; if (src) there(src, id); }
  const dir = new URL("public/games/tc-sim/assets/urun/", root), files = readdirSync(dir);
  assert.ok(files.reduce((sum, name) => sum + statSync(new URL(name, dir)).size, 0) < 400_000, "the pictures of things stay light");
});

test("what a choice asks for is told in a readable line, in three languages", async () => {
  const { BEDEL_NOTLARI, bedel } = await import("../public/games/tc-sim/ekran/bedel.js?v=10"), { EVENT_DEFINITIONS } = await import("../public/games/tc-sim/js/events.js?v=10");
  for (const event of Object.values(EVENT_DEFINITIONS)) for (const choice of event.choices) if (choice.risk) { assert.ok(BEDEL_NOTLARI.has(choice.risk), `${event.id}: ${choice.risk}`); assert.ok(bedel(choice.risk).length > 2); }
});

test("money lent to a friend is not the player's debt, and it can be asked for once it is due", async () => {
  const { createPersonalDebt, resolvePersonalDebt } = await import("../public/games/tc-sim/js/social.js?v=10"), { economyCausality } = await import("../public/games/tc-sim/js/life-depth.js?v=10");
  const state = createNewGame({ seed: 6, eraId: "1980s", now: "2027-01-01T00:00:00Z" }), before = economyCausality(state).debt;
  assert.equal(createPersonalDebt(state, "mehmet", 2500, 4), true);
  assert.equal(economyCausality(state).debt, before);
  const cash = state.finances.balance;
  assert.equal(resolvePersonalDebt(state, "mehmet", { collected: true }), true);
  assert.equal(state.finances.balance, cash + 2500);
  assert.equal(resolvePersonalDebt(state, "mehmet", { collected: true }), false, "a loan is paid back once");
  assert.match(read("public/games/tc-sim/js/app.js"), /data-alacak="[^"]+" data-iste="1" \$\{left > 0 \|\| state\.events\.active \? "disabled"/);
});
