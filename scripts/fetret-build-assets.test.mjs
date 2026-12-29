import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gzipSync } from "node:zlib";
import { compact, files } from "./fetret-build-assets.mjs";

test("only JSON whitespace outside strings is removed", () => {
  const text = String.raw` { "k" : 1.00e+3, "k" : -0, "t" : "  içte  \"  söz  \\ \n" } `;
  assert.equal(compact(text), String.raw`{"k":1.00e+3,"k":-0,"t":"  içte  \"  söz  \\ \n"}`);
  assert.throws(() => compact("[1 2]"), SyntaxError);
});

test("FETRET ships the same data in smaller files before the release fingerprints are written", () => {
  const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
  assert.match(scripts.build, /vite build .*fetret-build-assets\.mjs && node scripts\/release-files\.mjs --root \.output\/public$/);
  for (const name of files) {
    const text = readFileSync("public/games/fetret/" + name, "utf8");
    const packed = compact(text);
    assert.deepEqual(JSON.parse(packed), JSON.parse(text), name);
    assert.equal(compact(packed), packed, name);
    assert.ok(gzipSync(packed).length < gzipSync(text).length, name);
  }
});
