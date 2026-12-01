import test from "node:test";
import assert from "node:assert/strict";
import { facadeScales } from "../render3d/city.ts";

test("façades are painted finely, within a memory budget that holds as the map grows", () => {
  const [own, back] = facadeScales({ lite: false, software: false });
  assert.ok(own >= 2.5 && own <= 3, `street façades at ${own}× (want 2.5–3)`);
  assert.ok(back >= 1.5 && back <= 2, `backdrop façades at ${back}× (want 1.5–2)`);
  const [lOwn, lBack] = facadeScales({ lite: true, software: false });
  assert.ok(lOwn <= own && lBack <= back && lOwn >= 1.5 && lBack >= 1, "the light setting paints no finer, and never below 1×");
});
