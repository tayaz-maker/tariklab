import assert from "node:assert/strict";
import test from "node:test";
import { DAY, START_MIN, TPM, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { wayTo } from "../sim/path.ts";
import { interact } from "../sim/reach.ts";
import { handOver } from "../sim/time/routine.ts";
import { yerles } from "../sim/yer.ts";
import { SEMTLER, kapilarOf, semtiGetir } from "../world/areas/index.ts";
import { FIRST, SPOTS, homeOfTier, homeSpots, isHere, isOpen } from "../world/district.ts";

test("standing up from either end of each bench leaves a walk back to the street", async () => {
  const trapped: string[] = [];
  for (const { id } of SEMTLER) {
    await semtiGetir(id);
    const w = createWorld(11, "Meral", undefined, false), p = w.player, gate = kapilarOf(id)[0];
    if (id !== FIRST) gec(w, id);
    for (const s of Object.values(SPOTS)) {
      if (s.t !== "bench" || !isHere(s)) continue;
      Object.assign(p, { seat: s.id, x: s.x, y: s.y });
      w.spots[s.id] = "player";
      assert.ok(interact(w), id + "/" + s.id);
      assert.equal(p.seat, null);
      const x = Math.floor(p.x), y = Math.floor(p.y);
      assert.ok(isOpen(x, y), id + "/" + s.id);
      if (x === Math.floor(gate.x) && y === Math.floor(gate.y)) continue;
      if (!wayTo(x, y, gate.x, gate.y).length) trapped.push(`${id}/${s.id}: ${x},${y}`);
    }
  }
  assert.deepEqual(trapped, []);
});

test("Çankaya: after the bench beside Kehribar the routine can cook dinner and get to bed", async () => {
  await semtiGetir("cankaya");
  const w = createWorld(11, "Meral"), p = w.player;
  gec(w, "cankaya");
  Object.assign(p.home, { semt: w.place, tier: 0 });
  assert.ok(yerles(w));
  const s = SPOTS.bi1b, bed = SPOTS[homeSpots(homeOfTier(p.home.tier)).bed];
  w.tick = (9 * DAY + hm(21, 30) - START_MIN) * TPM;
  Object.assign(p, { seat: s.id, x: s.x, y: s.y, hunger: 75, energy: 55 });
  w.spots[s.id] = "player";
  p.inv.erzak = 6;
  Object.assign(p.routine, { food: "ev", bed: hm(23), free: "ev" });
  handOver(w, true);
  for (let i = 0; i < (DAY - hm(21, 30)) * TPM; i++) step(w);
  assert.equal(minuteOf(w), 10 * DAY);
  assert.equal(p.done.cooked, 1);
  assert.equal(p.inv.erzak, 5);
  assert.ok(Math.hypot(p.x - bed.x, p.y - bed.y) < 2);
  assert.equal(p.sleepUntil, 10 * DAY + p.routine.wake);
});
