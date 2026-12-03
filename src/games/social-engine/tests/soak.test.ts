import test from "node:test";
import assert from "node:assert/strict";
import { TPM } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { W, H } from "../world/map.ts";

test("forty days of the street: no lost places, no broken numbers, and the pitch gets played on", () => {
  for (const seed of [1, 7]) {
    const w = createWorld(seed);
    let played = 0;
    for (let hour = 0; hour < 40 * 24; hour++) {
      stepMany(w, 60 * TPM);
      for (const n of w.npcs) {
        assert.ok(Number.isFinite(n.x) && Number.isFinite(n.y), `${n.id} has a position`);
        if (n.hidden === null) assert.ok(n.x >= 0 && n.y >= 0 && n.x <= W && n.y <= H, `${n.id} is on the map`);
        assert.ok(Number.isFinite(n.money) && n.money >= -0.01, `${n.id} money ${n.money}`);
        assert.ok(n.hunger >= 0 && n.hunger <= 100, `${n.id} hunger ${n.hunger}`);
        if (n.act.type === "play" || n.goal?.type === "play") played++;
      }
      // a place (bench, stool, spot on the pitch) is held only by someone on their way to it or at it
      for (const [spot, id] of Object.entries(w.spots)) {
        const n = w.npcs.find((x) => x.id === id);
        if (n) assert.ok(n.act.spot === spot || n.goal?.spot === spot || n.tram?.goal.spot === spot, `seed ${seed}: ${spot} held by ${id}, who is doing ${n.act.type}`);
      }
    }
    // seven neighbours love a game; on forty evenings they get a fair few (it was eight in all, once, before the pitch filled up)
    assert.ok(played > 40, `seed ${seed}: ${played} hours of football`);
  }
});
