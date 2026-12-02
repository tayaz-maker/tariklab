import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { NPCS } from "../public/games/son-kasaba/data.js";
import { createTown, population } from "../public/games/son-kasaba/sim.js";
import { factsFor, fallbackLine } from "../public/games/son-kasaba/ai-voice.js";
import { createLineCache, requestLine, stableHash } from "../public/games/shared/ai-line.js";

const app = readFileSync(new URL("../public/games/son-kasaba/app.js", import.meta.url), "utf8");

test("Son Köy adds a Listen button next to each villager's talk action, without a new game action", () => {
  assert.match(app, /data-listen=/);
  assert.match(app, /\[data-command\^="talk:"\]/);
  assert.doesNotMatch(app, /session\.act\(`listen/);
  assert.doesNotMatch(app, /data-command="listen/);
});

test("every villager has a written fallback line in Turkish and English", () => {
  for (const def of NPCS) {
    for (const lang of ["tr", "en", "pl"]) {
      for (const present of [true, false]) {
        const line = fallbackLine(def, { present }, { lang, month: 3 });
        assert.ok(line.length > 3, `${def.id} ${lang} ${present}`);
      }
    }
  }
  assert.equal(fallbackLine(NPCS[0], { present: true }, { lang: "tr", month: 3 }), fallbackLine(NPCS[0], { present: true }, { lang: "tr", month: 3 }));
  assert.ok(fallbackLine(null, null).length > 10);
  const leftLine = fallbackLine(NPCS[0], { present: false }, { lang: "tr", month: 1 });
  assert.ok([NPCS[0].migrationView[0], NPCS[0].voice[0]].includes(leftLine));
});

test("factsFor builds a valid, bounded fact sheet from a real village", () => {
  const s = createTown({ name: "Çınarlı" });
  const def = NPCS[0];
  const npc = s.npcs.find((n) => n.id === def.id);
  const facts = factsFor(s, def, npc, { lang: "en", stage: "Emergency", memory: "x".repeat(300), population: population(s) });
  assert.equal(facts.game, "son-koy");
  assert.equal(facts.lang, "en");
  assert.equal(facts.name, def.name[1]);
  assert.equal(facts.village, "Çınarlı");
  assert.equal(facts.month, 1);
  assert.equal(facts.initialPopulation, 900);
  assert.equal(facts.population, population(s));
  assert.equal(facts.memory.length, 120);
  assert.equal(facts.present, true);
  assert.equal(factsFor(s, def, npc, { lang: "de" }).lang, "tr");
});

test("shared requestLine falls back on every failure and uses a good AI line", async () => {
  assert.deepEqual(
    await requestLine({}, "yedek", async () => ({ ok: true, json: async () => ({ ok: true, line: " Selam. " }) })),
    { line: "Selam.", source: "ai" },
  );
  for (const fetchImpl of [
    async () => ({ ok: false }),
    async () => ({ ok: true, json: async () => ({ ok: false }) }),
    async () => ({ ok: true, json: async () => ({ ok: true, line: "y".repeat(400) }) }),
    async () => { throw new Error("offline"); },
    null,
  ]) {
    assert.deepEqual(await requestLine({}, "yedek", fetchImpl), { line: "yedek", source: "fallback" });
  }
  const cache = createLineCache();
  cache.set(2, "nermin", { status: "done" });
  assert.equal(cache.get(2, "nermin").status, "done");
  assert.equal(cache.get(3, "nermin"), null);
  assert.equal(stableHash("a"), stableHash("a"));
});
