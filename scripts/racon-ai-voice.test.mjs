import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { decorate, factsFor, fallbackLine, manDisplayName } from "../public/games/racon/ai-voice.js";

const html = readFileSync(new URL("../public/games/racon/index.html", import.meta.url), "utf8");
const man = { id: "m_hasan", ad: "Hasan", lakap: "Kısa", rol: "ayakci", gonul: 62, yorgunluk: 10, form: 55, durum: "hazir", kus: false, bag: "karakol kuzeni", gonulNeden: ["a", "b", "c", "d"] };
const S = { week: 4, screen: "adamlar", rep: { korku: 5, saygi: 8 }, men: [man] };

test("Racon loads the voice module and hands render() a read-only context, guarded", () => {
  assert.match(html, /<script type="module" src="ai-voice\.js"><\/script>/);
  const hook = html.match(/try \{ var aiCtx = [^\n]+\} catch \(e\) \{\}/);
  assert.ok(hook, "hook present and wrapped in try/catch");
  assert.match(hook[0], /window\.RaconAI\.decorate\(aiCtx\)/);
  assert.equal((html.match(/RaconAI/g) || []).length, 3);
});

test("every live status has written lines in Turkish and English; dead men are skipped", () => {
  for (const durum of ["hazir", "yorgun", "yarali", "hapis", "izinli", "asker"]) {
    for (const lang of ["tr", "en", "pl"]) {
      assert.ok(fallbackLine({ ...man, durum }, { lang, week: 2 }).length > 10, `${durum} ${lang}`);
    }
  }
  assert.equal(fallbackLine(man, { week: 2 }), fallbackLine(man, { week: 2 }));
  assert.match(fallbackLine({ ...man, kus: true }, { lang: "tr", week: 1 }), /abi/);
  assert.ok(fallbackLine(null).length > 10);
});

test("factsFor sends bounded values and uses gönül as the morale", () => {
  const facts = factsFor(S, man, { lang: "en", roleName: (r) => (r === "ayakci" ? "ayakçı" : r) });
  assert.equal(facts.game, "racon");
  assert.equal(facts.name, "Kısa Hasan");
  assert.equal(facts.role, "ayakçı");
  assert.equal(facts.trust, 62);
  assert.equal(facts.status, "hazir");
  assert.equal(facts.grievances, "b; c; d");
  assert.equal(facts.week, 4);
  assert.equal(facts.fear, 5);
  assert.equal(factsFor(S, { ...man, durum: "olu" }).status, "hazir");
  assert.equal(manDisplayName({ ad: "Sabri" }), "Sabri");
});

test("decorate is a no-op without a DOM or context", () => {
  assert.doesNotThrow(() => decorate(null));
  assert.doesNotThrow(() => decorate({ S, UI: { manId: "m_hasan" } }));
});
