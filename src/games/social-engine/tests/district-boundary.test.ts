// A change of district must have exactly one place to change where its streets come from.
import { dosyalar } from "./kaynak.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as district from "../world/district.ts";
import * as original from "../world/map.ts";

test("the district passes through the same map, including the live furniture and spot bindings", () => {
  assert.deepEqual(Object.keys(district), Object.keys(original));
  for (const name of Object.keys(original) as (keyof typeof original)[]) {
    assert.strictEqual(district[name], original[name], name);
  }
});

test("no street, simulation, picture or UI reader bypasses the district", () => {
  const direct = [];
  for (const dir of ["core", "world", "sim", "render", "ui"]) {
    const root = new URL(`../${dir}/`, import.meta.url);
    for (const file of dosyalar(dir)) {
      if (!file.endsWith(".ts")) continue;
      const src = readFileSync(new URL(file, root), "utf8");
      if (/(?:\bfrom\s*|\bimport\s*\(?\s*)["'][./]*(?:world\/|\.\/)map\.ts["']/.test(src)) direct.push(`${dir}/${file}`);
    }
  }
  assert.deepEqual(direct, ["world/district.ts"]);
});
