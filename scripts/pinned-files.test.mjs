import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { digest, pinned } from "./pinned-files.mjs";

test("files of the living games change only on purpose", () => {
  assert.equal(Object.keys(pinned).length, 187);
  for (const [path, sha256] of Object.entries(pinned)) assert.equal(digest(path), sha256, `${path}: node scripts/pinned-files.mjs --write`);
});

test("the built site ships the same bytes", () => {
  if (!existsSync(".output/public")) return;
  for (const [path, sha256] of Object.entries(pinned)) {
    // The offline plugin versions this one worker on purpose.
    if (path === "public/games/hanedanian/sw.js") continue;
    const built = readFileSync(path.replace(/^public\//, ".output/public/"));
    assert.equal(createHash("sha256").update(built).digest("hex"), sha256, path);
  }
});
