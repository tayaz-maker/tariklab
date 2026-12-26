// How things feel, as far as it can be checked without a screen: the die shows what was rolled, effects end, whoever
// asked for less motion gets less, and nothing in the interface moves by any other means than transform and opacity.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { hex } from "../render/pix.ts";
import { createFx } from "../render/fx.ts";
import { dieAt } from "../ui/die.ts";

/** Separate blobs of a colour in a picture. */
function blobs(g: { w: number; h: number; at(x: number, y: number): number }, col: number, y1 = g.h): number {
  const seen = new Set<number>();
  let n = 0;
  for (let y = 0; y < y1; y++)
    for (let x = 0; x < g.w; x++) {
      if (g.at(x, y) !== col || seen.has(y * g.w + x)) continue;
      n++;
      const todo = [[x, y]];
      while (todo.length) {
        const [a, b] = todo.pop()!;
        if (a < 0 || b < 0 || a >= g.w || b >= g.h || g.at(a, b) !== col || seen.has(b * g.w + a)) continue;
        seen.add(b * g.w + a);
        todo.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
      }
    }
  return n;
}

test("the die comes to rest with six pips up for a roll that held and one red pip for one that did not", () => {
  const six = dieAt(6, 0),
    one = dieAt(1, 0);
  // the top face is the upper part of the picture; the red pip belongs to the one alone
  assert.equal(blobs(six, hex("#2a1640"), 15), 6);
  assert.equal(blobs(six, hex("#d8283c")), 0);
  assert.equal(blobs(one, hex("#d8283c")), 1);
  assert.ok([...Array(one.w).keys()].some((x) => [...Array(15).keys()].some((y) => one.at(x, y) === hex("#d8283c"))), "and it is on top");
  assert.notDeepEqual([...Array(34 * 34).keys()].map((i) => dieAt(6, 1).at(i % 34, Math.floor(i / 34))), [...Array(34 * 34).keys()].map((i) => six.at(i % 34, Math.floor(i / 34))), "and it did tumble");
});

test("effects come to an end, and there is a limit to how many there can be at once", () => {
  const fx = createFx();
  fx.tick(1000);
  fx.coins(5, 5, 400, true);
  fx.blow(5, 5, 1, 1);
  fx.level(5, 5);
  fx.feeling(5, 5, false);
  fx.fall(5, 5);
  assert.ok(fx.count() > 60);
  for (let i = 0; i < 40; i++) fx.level(5, 5);
  assert.ok(fx.count() < 620);
  fx.tick(30_000);
  assert.equal(fx.count(), 0);
});

test("a heavier blow knocks the picture further, and it settles", () => {
  const reach = (weight: number): number => {
    const fx = createFx();
    fx.tick(0);
    fx.blow(5, 5, 1, weight);
    let far = 0;
    for (let t = 0; t < 500; t += 8) far = Math.max(far, Math.abs(fx.shake(t)[0]));
    assert.deepEqual(fx.shake(600), [0, 0]);
    return far;
  };
  assert.ok(reach(1) > reach(0));
});

test("whoever asked for less motion gets no shaking, no flying coins and no splashes, but still sees the prints in the snow", () => {
  const fx = createFx();
  fx.setCalm(true);
  fx.tick(0);
  fx.kick(9, 400, 1, 1);
  fx.blow(5, 5, 1, 1);
  for (let t = 0; t < 400; t += 16) assert.deepEqual(fx.shake(t).map(Math.abs), [0, 0]);
  const now = fx.count();
  fx.coins(5, 5, 400, true);
  fx.step(5, 5, "wet", true, 0, 1, 0);
  fx.step(5, 5, "stone", true, 0, 1, 0);
  assert.equal(fx.count(), now);
  fx.step(5, 5, "snow", false, 0, 1, 0);
  assert.equal(fx.count(), now + 1);
});

test("nothing in the interface moves by any other means than transform and opacity", () => {
  const css = readFileSync(new URL("../ui/styles.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, list] of css.matchAll(/transition:\s*([^;}]+)/g)) {
    if (/^none\b/.test(list.trim())) continue;
    for (const part of list.split(/,(?![^(]*\))/)) assert.match(part.trim(), /^(transform|opacity)\b/, list);
  }
  let frames = 0;
  for (const [, name, body] of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)) {
    frames++;
    for (const [, step] of body.matchAll(/\{([^{}]*)\}/g))
      for (const line of step.split(";").map((s) => s.trim()).filter(Boolean)) assert.match(line, /^(transform|opacity)\s*:/, `${name}: ${line}`);
  }
  assert.equal(frames, (css.match(/@keyframes/g) ?? []).length);
  // and all of it is off for whoever asked their device for less motion, whatever else is added
  const calm = css.slice(css.indexOf("prefers-reduced-motion"));
  assert.match(calm, /#game \*, #game \*::before, #game \*::after \{ animation: none !important; transition: none !important; \}/);
});

test("switching on reduced motion stops a kick and flying effects even midway through them", () => {
  const fx = createFx();
  fx.tick(1000);
  fx.step(0, 0, "snow", false, 0, 1, 0);
  fx.coins(0, 0, 150, true);
  fx.kick(12, 300, 1, 1);
  assert.ok(fx.count() > 1);
  assert.notDeepEqual(fx.shake(1030), [0, 0]);
  fx.setCalm(true);
  assert.deepEqual(fx.shake(1030), [0, 0]);
  assert.equal(fx.count(), 1, "only footprints remain");
  fx.fall(2, 2);
  fx.blow(2, 2, 1, 1);
  fx.crash(2, 2, 1, 0, 1);
  assert.equal(fx.count(), 1, "no airborne particles");
});

test("sales and combat numbers expire even when the player never talks", async () => {
  const { MOTION, trimNumbers } = await import("../render/motion.ts");
  const sales = Array.from({ length: 30 }, (_, born) => ({ born }));
  trimNumbers(sales, 30);
  assert.deepEqual(sales.map((s) => s.born), Array.from({ length: 13 }, (_, i) => i + 17));
  trimNumbers(sales, MOTION.number + 28);
  assert.deepEqual(sales, [{ born: 28 }, { born: 29 }]);
  trimNumbers(sales, MOTION.number + 30);
  assert.equal(sales.length, 0);
});
