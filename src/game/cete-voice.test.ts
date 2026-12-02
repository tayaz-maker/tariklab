import assert from "node:assert/strict";
import test from "node:test";
import { requestRivalLine, rivalFacts, rivalFallbackLine } from "./cete-voice.ts";

const rival = { id: "r1", name: "Kel Mahmut", title: "Semt Ağası", level: 5, health: 30, cash: 90000, revengeTicks: 0, bounty: 0, hospitalTicks: 0 };
const player = { level: 3, cash: 1000 };

test("fallback lines follow the rival's state and stay stable per day", () => {
  for (const lang of ["tr", "en", "pl"] as const) {
    for (const state of [{}, { revengeTicks: 5 }, { bounty: 500 }, { hospitalTicks: 3 }, { level: 1 }, { level: 3 }]) {
      assert.ok(rivalFallbackLine({ ...rival, ...state }, 3, lang, 2).length > 10);
    }
  }
  assert.equal(rivalFallbackLine(rival, 3, "tr", 4), rivalFallbackLine(rival, 3, "tr", 4));
  assert.match(rivalFallbackLine({ ...rival, hospitalTicks: 2, revengeTicks: 9 }, 3, "en", 1), /bed|door/);
});

test("rivalFacts is bounded and relative, never raw money", () => {
  const facts = rivalFacts(rival, player, "en", "Tarlabaşı");
  assert.deepEqual(facts, {
    game: "cete",
    lang: "en",
    name: "Kel Mahmut",
    title: "Semt Ağası",
    hood: "Tarlabaşı",
    level: 5,
    playerLevel: 3,
    health: 30,
    richer: true,
    revenge: false,
    bounty: false,
    clinic: false,
  });
  assert.equal(rivalFacts({ ...rival, health: -20 }, player, "tr", "").health, 0);
});

test("requestRivalLine uses a good AI line and falls back on any failure", async () => {
  const facts = rivalFacts(rival, player, "tr", "Eyüp");
  const ok = await requestRivalLine(facts, "yedek", (async () => new Response(JSON.stringify({ ok: true, line: " Selam evlat. " }))) as typeof fetch);
  assert.deepEqual(ok, { line: "Selam evlat.", source: "ai" });
  for (const bad of [
    async () => new Response("x", { status: 500 }),
    async () => new Response(JSON.stringify({ ok: false, reason: "disabled" })),
    async () => new Response(JSON.stringify({ ok: true, line: "y".repeat(500) })),
    async () => {
      throw new Error("offline");
    },
  ]) {
    assert.deepEqual(await requestRivalLine(facts, "yedek", bad as typeof fetch), { line: "yedek", source: "fallback" });
  }
  assert.deepEqual(await requestRivalLine(facts, "yedek", undefined), { line: "yedek", source: "fallback" });
});
