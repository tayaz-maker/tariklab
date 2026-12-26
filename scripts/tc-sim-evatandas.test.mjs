/** e-Vatandaş: papers that are always true, petitions that are the ordinary decisions, and no imitation of a real service. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createNewGame } from "../public/games/tc-sim/js/state.js";
import { migrateState } from "../public/games/tc-sim/js/save.js";
import { recordInsuranceWeek } from "../public/games/tc-sim/js/social-insurance.js";
import { openIcraNotice } from "../public/games/tc-sim/js/icra.js";
import { NAVIGATION_ITEMS, PHONE_APPS } from "../public/games/tc-sim/js/navigation.js";
import { daramcikSicili, renderDaramcikShelf } from "../public/games/tc-sim/js/daramcik-tc.js";
import { telefonHtml } from "../public/games/tc-sim/ekran/telefon.js";
import { DILEKCELER, KURUMLAR, belgeler, evatandasHtml } from "../public/games/tc-sim/ekran/evatandas.js";

const money = (value) => `${value} TL`, escapeText = String;
const life = () => { const s = createNewGame({ seed: 41, name: "Belge" }); s.events.active = null; s.events.queue = []; return s; };
const paper = (s, id, more = {}) => belgeler(s, { money, ...more }).find((r) => r.id === id);
const speak = (lang, fn) => { const old = globalThis.window; globalThis.window = { tlabI18n: { getLang: () => lang } }; try { return fn(); } finally { if (old === undefined) delete globalThis.window; else globalThis.window = old; } };

test("every paper says what the life says, before and after it changes", () => {
  const s = life(); s.player.gender = "man";
  assert.equal(paper(s, "nufus").son, "bekâr"); s.household.union = { ...s.household.union, marriedSince: 3 }; assert.equal(paper(s, "nufus").son, "evli");
  s.household.union.separatedSince = 9; assert.equal(paper(s, "nufus").son, "evli, ayrı yaşıyor");
  assert.equal(paper(s, "calisma").son, "0 hafta"); assert.ok(recordInsuranceWeek(s, true)); assert.equal(paper(s, "calisma").son, "1 hafta");
  s.career.retirement = { ...s.career.retirement, status: "retired" }; assert.equal(paper(s, "calisma").alt, "Emekli");
  assert.equal(paper(s, "adres").son, "tapu yok"); s.wealth.properties.push({ id: "x" }); assert.equal(paper(s, "adres").son, "1 tapu");
  assert.ok(!paper(s, "borc").kotu); s.finances.arrears = 900; assert.ok(paper(s, "borc").kotu); assert.equal(paper(s, "borc").son, "900 TL");
  s.finances.arrears = 4000; const file = openIcraNotice(s, { source: "temerrut", amount: 4000 }); file.payload.owed = 2600; assert.equal(paper(s, "borc").alt, "Açık icra dosyan var"); assert.equal(paper(s, "borc").son, "2600 TL");
  assert.equal(paper(s, "sicil").son, ""); assert.equal(paper(s, "sicil", { sicil: 2 }).son, "2 kayıt"); assert.ok(paper(s, "sicil", { sicil: 2 }).kotu);
  for (const [mode, text, bad] of [["serving", "Şu an askersin", false], ["done", "Yapıldı", false], ["avoided", "Yoklama kaçağı", true], ["aged-out", "Yaşın geçti", false]]) { s.flags.askerlik = { mode }; assert.equal(paper(s, "askerlik").alt, text); assert.equal(paper(s, "askerlik").kotu, bad); }
  s.flags.askerlik = { mode: "", tecilUsed: true }; assert.equal(paper(s, "askerlik").alt, "Tecilli");
  s.player.gender = "woman"; assert.equal(paper(s, "askerlik"), undefined, "a woman is not called up");
});

test("reading the page changes nothing, and an old life without any of these books opens too", () => {
  const s = life(), before = JSON.stringify(s); evatandasHtml(s, { money }); assert.equal(JSON.stringify(s), before); assert.equal(daramcikSicili(s), 0);
  delete s.flags.askerlik; delete s.flags.socialInsurance; delete s.flags.criminalJustice; delete s.flags.icra;
  assert.match(evatandasHtml(s, { money }), /Kayıtların temiz/);
  assert.match(evatandasHtml(migrateState(structuredClone(s)).state, { money }), /Kayıtların temiz/);
});

test("petitions are ordinary weekly decisions, offices are the counters that exist", () => {
  const rules = ["askerlik", "icra"].map((n) => readFileSync(`public/games/tc-sim/js/${n}.js`, "utf8")).join("");
  for (const id of DILEKCELER) assert.ok(rules.includes(`id: "${id}"`), id);
  const s = life(); s.player.age = 30; const shelf = renderDaramcikShelf(s, { escapeText, only: KURUMLAR });
  for (const id of KURUMLAR) assert.equal(shelf.split(`data-section="${id}"`).length, 2, id);
  assert.match(evatandasHtml(s, { money, todo: [{ id: "icra-pay", title: "<b>x</b>", detail: "kalan borcun tamamı" }] }), /data-decision="icra-pay"/);
  assert.ok(!evatandasHtml(s, { money, todo: [{ id: "icra-pay", title: "<b>x</b>", detail: "" }] }).includes("<b>x</b>"));
  const known = new Set(NAVIGATION_ITEMS.map((i) => i.view)); for (const r of belgeler(s, { money })) assert.ok(known.has(r.git), r.git);
});

test("it is a made-up service: nothing to sign in to, nothing to type, not the name of the real one", () => {
  assert.ok(PHONE_APPS.includes("evatandas"));
  for (const lang of ["tr", "en", "pl"]) {
    const html = speak(lang, () => evatandasHtml(life(), { money, counters: "" })); assert.ok(!/<input|<form|password|şifre|hasło/i.test(html)); assert.ok(!/e-?devlet|turkiye\.gov|T\.C\. kimlik/i.test(html), lang);
    assert.match(html, { tr: /e-Vatandaş/, en: /e-Citizen/, pl: /e-Obywatel/ }[lang]); if (lang !== "tr") assert.ok(!/[ğş]/.test(html.replace(/İstanbul/g, "")), `${lang}: no Turkish left`);
  }
});

test("before the smartphone the same page is the window at the office", () => {
  const s = life(); s.time.date = "1985-01-01"; assert.match(telefonHtml(s, { money }), /Devlet dairesi/); assert.ok(!telefonHtml(s, { money }).includes("e-Vatandaş"));
  s.time.date = "2027-01-01"; assert.match(telefonHtml(s, { money }), /e-Vatandaş/); assert.match(evatandasHtml(s, { money, akilli: false }), /Devlet dairesi/);
});
