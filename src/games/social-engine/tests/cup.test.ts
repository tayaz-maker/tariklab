import test from "node:test";
import assert from "node:assert/strict";
import { minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { momentAct, momentView } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { disBench, sorDis } from "../sim/play/dis.ts";
import { YETER, disOf, kupaSans } from "../sim/play/oyun.ts";

function match(round: number, games = 0): World {
  const w = createWorld(7);
  w.player.rpg.attr.zihin = 4;
  w.player.done.bilardo = games;
  disOf(w).tur = { id: "bilardo", n: round, m: minuteOf(w), el: w.npcs.slice(0, 3).map((n) => n.title) };
  sorDis(w, "kup", "kupa", true);
  assert.equal(momentView(w)?.ways[0].id, "e");
  assert.equal(disBench(w, "mesai", "e")?.oyun, "bilardo");
  return w;
}

function play(w: World, score?: number): void {
  const p = w.player, d = disOf(w), answered = p.done.dis ?? 0;
  if (score !== undefined) d.f.el = score;
  assert.ok(momentAct(w, "e"));
  assert.equal(p.career.at, null);
  assert.equal(p.done.dis, answered + 1);
  assert.ok(!Object.hasOwn(d.f, "el"), "the score cannot carry into another match");
}

test("a billiards cup counts the exact score needed in each round, including the final", () => {
  for (const round of [0, 1, 2]) {
    const threshold = YETER[round + 1];
    for (const win of [true, false]) {
      const w = match(round), d = disOf(w);
      play(w, win ? threshold : threshold - 0.01);
      assert.equal(d.tur?.n ?? null, win && round < 2 ? round + 1 : null);
      assert.deepEqual(d.kupa.map((q) => q.yer), round < 2 ? [] : [win ? 1 : 2]);
    }
  }
});

test("leaving the table without a score uses the player's odds without a second roll", () => {
  for (const games of [0, 3]) {
    const w = match(0, games), win = games === 3;
    assert.equal(kupaSans(w, 0) > 0.5, win);
    const dice = [w.rng, w.rng2];
    play(w);
    assert.equal(disOf(w).tur?.n ?? null, win ? 1 : null);
    assert.deepEqual([w.rng, w.rng2], dice);
  }
});
