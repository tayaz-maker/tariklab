// The arrow at the edge of the picture: always in what is left free, never on the far side, gone when the goal is in sight.
import assert from "node:assert/strict";
import test from "node:test";
import { wayPoint } from "../ui/way.ts";

const SCREENS: [number, number][] = [[320, 568], [375, 553], [390, 620], [390, 844], [430, 932], [844, 390], [1440, 810]];
const round = Array.from({ length: 48 }, (_, i) => (i / 48) * Math.PI * 2);

test("the arrow stays in the free part of every screen, however many cards there are", () => {
  let shown = 0;
  for (const [W, H] of SCREENS)
    for (const t of [40, 118, 190, 260, 330])
      for (const b of [70, 110, 262, 378])
        for (const a of round)
          for (const far of [90, 260, 900, 6000]) {
            const at = wayPoint(Math.cos(a) * far, Math.sin(a) * far, W, H, { l: 34, r: 34, t, b });
            if (t > H - b) assert.equal(at, null, `no room at ${W}×${H} between ${t} and ${b}`);
            if (!at) continue;
            shown++;
            assert.ok(at.x >= 34 - 1e-6 && at.x <= W - 34 + 1e-6 && at.y >= t && at.y <= H - b, `${W}×${H}, ${t} above and ${b} below: ${JSON.stringify(at)}`);
          }
  assert.ok(shown > 10000, `${shown} arrows were looked at`);
});

test("it never comes out on the side the goal is not on", () => {
  for (const [W, H] of SCREENS)
    for (const t of [40, 190, 260, 330])
      for (const b of [70, 262, 378])
        for (const a of round) {
          const dx = Math.cos(a) * 3000,
            dy = Math.sin(a) * 3000,
            at = wayPoint(dx, dy, W, H, { l: 34, r: 34, t, b });
          if (!at) continue;
          assert.ok((at.x - W / 2) * dx >= -1e-6, `${W}×${H}: a goal ${dx > 0 ? "right" : "left"} of the middle, the arrow at ${at.x}`);
          // up and down as well, wherever the middle of the screen is free
          if (t < H / 2 && H - b > H / 2) assert.ok((at.y - H / 2) * dy >= -1e-6, `${W}×${H}: the arrow at ${at.y}`);
        }
});

test("a goal in the free part needs no arrow, one behind the cards does", () => {
  const free = { l: 34, r: 34, t: 190, b: 262 };
  assert.equal(wayPoint(0, 0, 390, 844, free), null);
  assert.equal(wayPoint(100, -150, 390, 844, free), null);
  assert.deepEqual(wayPoint(0, -300, 390, 844, free), { x: 195, y: 190 });
  assert.deepEqual(wayPoint(500, 0, 390, 844, free), { x: 356, y: 422 });
});
