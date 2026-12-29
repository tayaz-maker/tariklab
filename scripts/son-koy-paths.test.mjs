import assert from "node:assert/strict";
import test from "node:test";
import { nearWay } from "../public/games/son-kasaba/village/nature.js";
import { ROADS } from "../public/games/son-kasaba/village/plan.js";

// The original test for a point, including the strict inequality at the edge.
function fullScan(x, y, room) {
  for (const { points, width } of ROADS)
    for (const [px, py] of points) if (Math.hypot(px - x, py - y) < width / 2 + room) return true;
  return false;
}

test("grass far from a road needs no distance measurements", (t) => {
  const distance = t.mock.method(Math, "hypot");
  assert.equal(nearWay(0, -44, 1.2), false);
  assert.equal(distance.mock.callCount(), 0);
});

test("painted and 3D villages keep the same clearances around every road sample", () => {
  for (const { points, width } of ROADS) {
    for (const [x, y] of points) {
      assert.equal(nearWay(x, y), true);
      for (const room of [0, 0.8, 1, 1.2, 1.6, 2, 3]) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.6, -0.8]]) {
          for (const offset of [-1e-10, 0, 1e-10]) {
            const distance = width / 2 + room + offset;
            const u = x + dx * distance, v = y + dy * distance;
            assert.equal(nearWay(u, v, room), fullScan(u, v, room), `(${u}, ${v}), clearance ${room}`);
          }
        }
      }
    }
  }
  // Four metres from the west end of the main road, exactly representable.
  assert.equal(nearWay(-264, -2, 0.3), false);
  assert.equal(nearWay(-264 + 1e-10, -2, 0.3), true);
});
