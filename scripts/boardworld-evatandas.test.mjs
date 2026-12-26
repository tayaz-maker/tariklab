/** e-Vatandaş in Boardworld: the same papers and the same words as in TC SIM, read from this game's own life. */
import test from "node:test";
import assert from "node:assert/strict";
import { createGame, getActions } from "../public/games/tc-sim-boardworld/engine.mjs";
import { APPS, papersOf, renderCitizen } from "../public/games/tc-sim-boardworld/phone.mjs";
import { pageName } from "../public/games/tc-sim-boardworld/masa-ui.mjs";
import { chooseLanguage } from "../public/games/tc-sim-boardworld/i18n.mjs";
import { createNewGame } from "../public/games/tc-sim/js/state.js";
import { belgeler } from "../public/games/tc-sim/ekran/evatandas.js";

const money = (n) => `${n} TL`, now = { money, age: 26, city: "İstanbul", job: "", education: "Lise", home: "Oda", certificates: 0, deeds: 0, record: 0 };
const paper = (s, id, more = {}) => papersOf(s, { ...now, ...more }).find((p) => p.id === id);
const card = (a) => `<button data-action="${a.id}"></button>`, page = (s, more = {}) => renderCitizen({ state: s, now: { ...now, ...more }, actions: getActions(s), card, header: "", offices: "" });

test("every paper follows the life", () => {
  const s = createGame({ seed: 3 });
  assert.equal(paper(s, "nufus").end, "bekâr"); assert.equal(paper(s, "nufus", { partner: "Ece" }).end, "evli");
  assert.equal(paper(s, "calisma").end, "0 vardiya"); s.deep.career.experience = { barista: 4, tutor: 2 }; assert.equal(paper(s, "calisma").end, "6 vardiya");
  assert.equal(paper(s, "adres").end, "tapu yok"); assert.equal(paper(s, "adres", { deeds: 2 }).end, "2 tapu");
  assert.equal(paper(s, "borc").bad, false); s.debt = 2500; assert.equal(paper(s, "borc").note, "Vadesi gelmemiş borcun var"); assert.equal(paper(s, "borc").end, "2500 TL");
  s.housing.arrears = 900; assert.equal(paper(s, "borc").bad, true); assert.equal(paper(s, "borc").end, "900 TL");
  assert.equal(paper(s, "sicil").end, ""); assert.equal(paper(s, "sicil", { record: 1 }).end, "1 kayıt");
});

test("petitions are open moves of the engine, and only with a debt; reading changes nothing", () => {
  let s = createGame({ seed: 3 }); s.pendingEvents = []; assert.ok(!page(s).includes("data-action"));
  s.debt = 2500; s.housing.arrears = 900; const before = JSON.stringify(s), html = page(s);
  for (const id of ["arrears:pay", "repay:all"]) assert.ok(html.includes(`data-action="${id}"`), id);
  assert.match(html, /Bakman gereken 1 kayıt var/); assert.equal(JSON.stringify(s), before);
});

test("both life games call a paper the same in three languages, and nothing asks for a sign-in", async () => {
  assert.ok(APPS.some(([id]) => id === "civic"));
  const old = globalThis.window;
  try {
    for (const lang of ["tr", "en", "pl"]) {
      await chooseLanguage(lang); globalThis.window = { tlabI18n: { getLang: () => lang } };
      const tc = new Map(belgeler(createNewGame({ seed: 1, name: "A" }), { money }).map((b) => [b.id, b.ad])), s = createGame({ seed: 3 });
      for (const p of papersOf(s, now)) assert.equal(p.name, tc.get(p.id), `${lang}: ${p.id}`);
      assert.equal(pageName("civic"), { tr: "e-Vatandaş", en: "e-Citizen", pl: "e-Obywatel" }[lang]);
      assert.ok(!/<input|<form|password|şifre|hasło|e-?devlet|turkiye\.gov/i.test(page(s)), lang);
    }
  } finally { await chooseLanguage("tr"); if (old === undefined) delete globalThis.window; else globalThis.window = old; }
});
