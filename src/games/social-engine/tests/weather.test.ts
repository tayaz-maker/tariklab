import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { TPM, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { moving } from "../sim/npc.ts";
import { isSheltered } from "../world/map.ts";

/** What people do sitting still out of doors. */
const OUT = new Set(["sit", "tea", "fish", "feed", "watch"]);
const sittingOut = (w: World): Npc[] => w.npcs.filter((n) => n.hidden === null && !moving(n) && OUT.has(n.act.type) && !isSheltered(n.x, n.y));

test("when the rain comes on, nobody sits it out in the open", () => {
  let caught = 0;
  for (const seed of [3, 11, 29, 47]) {
    const w = createWorld(seed);
    // a dry afternoon (day one always starts dry): by three the benches, the terrace and the quay have their people
    while (todOf(minuteOf(w)) !== hm(15)) stepMany(w, TPM);
    assert.notEqual(w.weather.kind, "rain");
    const out = sittingOut(w);
    caught += out.length;
    const m = minuteOf(w);
    w.weather = { kind: "rain", from: m, to: m + 240 };
    // two minutes to gather their things; a word being exchanged is finished first
    stepMany(w, 15 * TPM);
    const still = out.filter((n) => n.hidden === null && !moving(n) && OUT.has(n.act.type) && !isSheltered(n.x, n.y));
    assert.deepEqual(still.map((n) => `${n.id}:${n.act.type}`), [], `seed ${seed}: these sat on in the rain`);
    // and for the rest of the shower nobody new sits down in it
    for (let i = 0; i < 12; i++) {
      stepMany(w, 10 * TPM);
      assert.deepEqual(sittingOut(w).map((n) => `${n.id}:${n.act.type}`), [], `seed ${seed}: sat down in the rain at ${todOf(minuteOf(w))}`);
    }
  }
  assert.ok(caught >= 4, `the test caught people out of doors (${caught})`);
});
