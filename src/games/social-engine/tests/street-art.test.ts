import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_LOOK } from "../sim/create.ts";
import { figure } from "../render/folk.ts";
import { createFx } from "../render/fx.ts";
import { footfall, impactAlpha } from "../render/motion.ts";
import { daylight } from "../render/palette.ts";
import { ripples, waterOf } from "../render/ground.ts";
import { hidesWalker } from "../render/outdoors.ts";

test("four shores keep their own colour and current, including after returning to the first", () => {
  const shores = ["uskudar", "konak", "golbasi", "staremiasto"].map(waterOf);
  assert.deepEqual(shores, ["istanbul", "izmir", "ankara", "varsova"]);
  assert.equal(waterOf("daramcik"), "istanbul");
  const waters = shores.map((id) => ripples(id, 0).d);
  for (const [i, id] of shores.entries()) {
    const a = waters[i];
    assert.ok(!a.includes(-1), "no holes in a wave tile");
    assert.ok(a.every((ink) => ink >= 0 && ink <= 0xffffff));
    assert.ok(new Set(a).size >= 4);
    assert.deepEqual(a, ripples(id, 0).d);
    for (let j = 0; j < i; ++j) assert.notDeepEqual(a, waters[j]);
    assert.notDeepEqual(a, ripples(id, 1).d);
  }
});

test("a supporting foot follows distance, not the frame rate or a key held against a wall", () => {
  const slow = footfall(), fast = footfall(), frames = new Set<number>();
  for (let i = 0; i <= 16; ++i) {
    const x = 3 + i / 10, a = slow("player", x, 7, i * 100);
    frames.add(a);
    assert.equal(fast("player", x, 7, i * 25), a);
    assert.equal(slow("player", x, 7, i * 100 + 50), a);
  }
  assert.equal(frames.size, 8);
  assert.equal(slow("visitor", 0, 0, 1651), 1);
  assert.equal(slow("player", 93, 9, 1651), 1);
  const draws = [...frames].map((step) => figure(DEFAULT_LOOK, { pose: "walk", dir: 2, step }).d.join(","));
  assert.equal(new Set(draws).size, 8);
});

test("age, seated breathing and the midpoint of a working gesture are distinct at picture scale", () => {
  const draw = (pose: "sit" | "work", step: number, elder = false) => figure(DEFAULT_LOOK, { dir: 0, pose, step, elder }).d;
  assert.notDeepEqual(draw("sit", 0), draw("sit", 1));
  assert.notDeepEqual(draw("sit", 0), draw("sit", 0, true));
  for (const other of [0, 1]) assert.notDeepEqual(draw("work", 2), draw("work", other));
});

test("wet evening windows light the road and the clear sky has no sudden changes across minute boundaries", () => {
  const clear = { kind: "clear" as const, from: 0, to: 0 };
  assert.ok(daylight(1170, { ...clear, kind: "rain" }, true).dark > 0.2);
  assert.equal(daylight(750, clear, false).dark, 0);
  for (let t = 1; t <= 1440; t++) {
    const a = daylight(t - 1, clear, false), b = daylight(t, clear, false);
    for (const key of ["r", "g", "b"] as const) assert.ok(Math.abs(a[key] - b[key]) < 4, String(t));
  }
});

test("the player and the race car never blink out during recovery, even for one frame", () => {
  for (const still of [false, true]) {
    let prev = 0;
    for (let i = 90; i >= 0; --i) {
      const opacity = impactAlpha(i / 100, still);
      assert.ok(opacity >= 0.65 && opacity >= prev && opacity <= 1);
      if (still && i) assert.equal(opacity, impactAlpha(0.9, true));
      prev = opacity;
    }
    assert.equal(prev, 1);
  }
});

test("reduced motion keeps one short completion mark without a flash, flying particles or shake", () => {
  const fx = createFx();
  fx.tick(0);
  fx.setCalm(true);
  fx.level(2, 3);
  fx.blow(2, 3, 1, 1);
  fx.coins(2, 3, 5, true);
  assert.equal(fx.count(), 0);
  fx.complete(2, 3);
  assert.equal(fx.count(), 1);
  assert.deepEqual(fx.shake(50), [0, 0]);
  fx.tick(1000);
  assert.equal(fx.count(), 0);
});

test("a shelter right in front of the walker lets them be seen; one beside, behind or far below does not change", () => {
  // the shelter at the Centrum stop: 66 by 42, its foot at 500, its left edge at 100
  const hides = (x: number, y: number, kind = "sundurma", width = 66, height = 42): boolean => hidesWalker(kind, 500, 100, width, height, [x, y]);
  assert.equal(hides(133, 480), true);
  assert.equal(hides(133, 505), false, "in front of it");
  assert.equal(hides(180, 480), false, "beside it");
  assert.equal(hides(133, 440), false, "well behind it");
  assert.equal(hides(133, 480, "levha"), false, "a street plate steps behind instead");
  assert.equal(hides(133, 480, "tramvay", 160), false, "a whole tram stays whole");
  assert.equal(hidesWalker("sundurma", 500, 100, 66, 42), false, "nobody is there");
});
