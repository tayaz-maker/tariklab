import test from "node:test";
import assert from "node:assert/strict";
import { doorMat } from "../render/facades.ts";
import { SEMTLER } from "../world/areas/index.ts";

test("the cached door mats follow the street across Warsaw and Turkey, including the trip back", () => {
  const warsaw = new Set(["srodmiescie", "staremiasto", "mokotow", "praga", "wola", "zoliborz", "wilanow"]);
  const cache = new Map<string, string>();
  for (const id of ["kadikoy", "mokotow", ...SEMTLER.map(s => s.id), "daramcik", "srodmiescie", "kadikoy"]) {
    const pl = warsaw.has(id);
    for (const [own, vacant, title] of [[false, false, pl ? "WEJŚCIE" : "GİRİŞ"], [true, false, pl ? "DOM" : "EVİN"], [false, true, "BOŞ"]] as const) {
      const mat = doorMat(id, own, vacant);
      if (!cache.has(mat.key)) cache.set(mat.key, mat.title);
      assert.equal(cache.get(mat.key), title, id);
    }
  }
  assert.equal(cache.size, 4 * 3);
});
