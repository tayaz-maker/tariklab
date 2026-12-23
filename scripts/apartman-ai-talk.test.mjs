import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createTalkCache, factsFor, fallbackLine, requestLine } from "../public/games/apartman/ai-talk.js";

const app = readFileSync(new URL("../public/games/apartman/app.js", import.meta.url), "utf8");
// The page's markup lives next to its controller since the 2026 rebuild.
const screens = readFileSync(new URL("../public/games/apartman/ekran.js", import.meta.url), "utf8");
const resident = { id: "r1", name: "Nesrin Hanım", trust: 20, pays: true, personality: "temkinli", interest: "düzen" };
const state = { week: 3, building: { condition: 61 } };

test("Apartman shows a Talk button per resident and never writes the line into the save", () => {
  assert.match(screens, /data-talk=/);
  assert.doesNotMatch(screens, /session\.|localStorage/, "markup never touches the save");
  assert.match(app, /from "\.\/ai-talk\.js"/);
  assert.doesNotMatch(app, /session\.act\(`talk/);
  assert.doesNotMatch(app, /state\.(residents|flags|history)[^;]*talk/);
});

test("fallbackLine always returns a line in the reader's language, stable per week", () => {
  const tr = fallbackLine(resident, { lang: "tr", week: 3 });
  assert.ok(tr.length > 10);
  assert.equal(fallbackLine(resident, { lang: "tr", week: 3 }), tr);
  assert.ok(fallbackLine(resident, { lang: "en", week: 3 }).length > 10);
  assert.ok(fallbackLine(resident, { lang: "pl", week: 3 }).length > 10);
  assert.equal(new Set(["tr", "en", "pl"].map((lang) => fallbackLine(resident, { lang, week: 3 }))).size, 3);
  assert.ok(fallbackLine({}, {}).length > 10);
  assert.ok(fallbackLine(null).length > 10);
});

test("factsFor sends only plain, bounded values", () => {
  const facts = factsFor(state, { ...resident, trust: 900, name: "x".repeat(99) }, { lang: "en", issue: "Asansör", memory: "Ucuz yama" });
  assert.equal(facts.game, "apartman");
  assert.equal(facts.lang, "en");
  assert.equal(facts.trust, 100);
  assert.equal(facts.name.length, 40);
  assert.equal(facts.week, 3);
  assert.equal(facts.buildingCondition, 61);
  assert.equal(facts.paysLate, false);
  assert.equal(factsFor(state, resident, { lang: "de" }).lang, "tr");
});

test("requestLine uses the AI line when the server returns one", async () => {
  const result = await requestLine({}, "yedek", async (url, init) => {
    assert.equal(url, "/api/ai/line");
    assert.equal(init.method, "POST");
    return { ok: true, json: async () => ({ ok: true, line: "  Asansör yine mi?  " }) };
  });
  assert.deepEqual(result, { line: "Asansör yine mi?", source: "ai" });
});

test("requestLine falls back on every kind of failure and never rejects", async () => {
  const cases = [
    async () => ({ ok: false, json: async () => ({}) }),
    async () => ({ ok: true, json: async () => ({ ok: false, reason: "disabled" }) }),
    async () => ({ ok: true, json: async () => ({ ok: true, line: "" }) }),
    async () => ({ ok: true, json: async () => ({ ok: true, line: "x".repeat(500) }) }),
    async () => ({ ok: true, json: async () => { throw new Error("bad json"); } }),
    async () => { throw new Error("offline"); },
    async () => null,
  ];
  for (const fetchImpl of cases) {
    assert.deepEqual(await requestLine({}, "yedek", fetchImpl), { line: "yedek", source: "fallback" });
  }
  assert.deepEqual(await requestLine({}, "yedek", undefined), { line: "yedek", source: "fallback" });
});

test("talk cache keeps one entry per resident per week", () => {
  const cache = createTalkCache();
  assert.equal(cache.get(1, "r1"), null);
  cache.set(1, "r1", { status: "done", line: "a" });
  assert.equal(cache.get(1, "r1").line, "a");
  assert.equal(cache.get(2, "r1"), null);
});
