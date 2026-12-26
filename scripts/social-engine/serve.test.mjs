import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { serve } from "./serve.mjs";

test("simultaneous tours each serve their own build on a free port", async (t) => {
  const start = async () => {
    const server = await serve();
    t.after(() => server.close());
    return server.address().port;
  };
  const [a, b] = await Promise.all([start(), start()]);
  assert.notEqual(a, b);
  const manifest = await readFile(new URL("../../public/games/social-engine/build.json", import.meta.url), "utf8");
  for (const port of [a, b]) {
    const file = await fetch(`http://127.0.0.1:${port}/games/social-engine/build.json`);
    assert.equal(await file.text(), manifest);
  }
});
