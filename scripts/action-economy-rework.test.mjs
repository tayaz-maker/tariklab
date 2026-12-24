import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createNewGame } from "../public/games/tc-sim/js/state.js";
import { applyDecision } from "../public/games/tc-sim/js/time.js";
import { createTown, applyTownAction, actionInfo } from "../public/games/son-kasaba/sim.js";

test("TC SIM preserves anti-repeat with the expanded weekly budget", () => {
  const state = createNewGame({ seed: 42 });
  for (const id of ["rest", "family", "friend", "exercise"]) {
    assert.equal(applyDecision(state, id).ok, true, id);
  }
  assert.equal(state.weekly.used, 4);
  assert.equal(applyDecision(state, "rest").ok, false);
});

test("SON KÖY actions have different field effort and more than three light files fit", () => {
  const state = createTown();
  const talk = actionInfo(state, "talk:muhtar");
  const repair = actionInfo(state, "repair:school");
  assert.ok(talk.effort < repair.effort);
  const light = state.npcs.filter((npc) => npc.present).slice(0, 4);
  for (const npc of light) assert.equal(applyTownAction(state, `talk:${npc.id}`), true);
  assert.equal(state.used.length, 4);
  assert.equal(state.capacityUsed, 4);
});

test("embedded shell stays compact and standalone controls remain available", async () => {
  const css = await readFile(new URL("../public/games/next-wave/shared/base.css", import.meta.url), "utf8");
  assert.match(css, /\.tlab-embedded \.game-root/);
  assert.match(css, /min-height:\s*40px/);
  assert.match(css, /position:\s*sticky/);
});
