import assert from "node:assert/strict";
import { test } from "node:test";
import { mevsimGecisi, mevsimTonu } from "../public/games/fetret/arayuz/kabartma/mevsim.js";

test("seasonal colours meet at the year boundary and stay periodic", () => {
  assert.equal(mevsimTonu(42), 1);
  assert.equal(mevsimTonu(228), -1);
  for (let g = -1; g <= 360; g++) {
    assert.equal(mevsimTonu(g), mevsimTonu(g + 360));
    assert.ok(Math.abs(mevsimTonu(g + 1) - mevsimTonu(g)) < 0.03);
  }
});
test("snow settles, recedes and stops immediately when motion is disabled", () => {
  const adim = mevsimGecisi();
  assert.equal(adim(0, 0, 1, true).surer, false);
  assert.equal(adim(20, 1, 0, true).kar, 0);
  assert.deepEqual(adim(470, 1, 0, true), { kar: 0.5, ton: 0.5, surer: true });
  assert.equal(adim(920, 1, 0, true).surer, false);
  assert.equal(adim(940, 0, -1, true).surer, true);
  assert.deepEqual(adim(970, 0, -1, false), { kar: 0, ton: -1, surer: false });
});
