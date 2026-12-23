// The vendored three.js subset (public/vendor/three/) must be exactly what
// scripts/three-vendor-build.mjs produces from the pinned official package --
// never hand-edited, never fetched from a CDN, never stale after a bump -- and
// it must export every three.js class Apartman's map uses.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { buildThreeSubset, THREE_EXPORTS, sha256, vendorPath } from "./three-vendor-build.mjs";

const root = new URL("../", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");
const PINNED = JSON.parse(read("package.json")).dependencies.three;
// The map and the model it draws share one vendored subset.
const MAP = read("public/games/apartman/map3d.js") + read("public/games/apartman/bina3d.js");

test("package.json pins an exact three version and node_modules matches it", () => {
  assert.match(PINNED, /^\d+\.\d+\.\d+$/, `three version "${PINNED}" is not exact-pinned`);
  const pkg = JSON.parse(read("node_modules/three/package.json"));
  assert.equal(pkg.version, PINNED);
  assert.equal(pkg.license, "MIT");
});

test("the map imports the vendored file of the pinned version", () => {
  assert.ok(MAP.includes(`THREE_URL = "/vendor/three/three-${PINNED}-apartman.min.mjs"`));
  assert.ok(existsSync(vendorPath(PINNED)));
});

test("the vendored file is byte-identical to a fresh build from the official package", async () => {
  const fresh = await buildThreeSubset();
  const committed = readFileSync(vendorPath(PINNED), "utf8");
  assert.equal(
    sha256(committed),
    sha256(fresh),
    "public/vendor/three/*.min.mjs is stale or hand-edited -- run node scripts/three-vendor-build.mjs",
  );
});

test("every three.js class the map uses is exported by the subset, and nothing unused is", () => {
  const used = new Set([...MAP.matchAll(/\b(?:THREE|T)\.([A-Z][A-Za-z0-9]+)/g)].map((m) => m[1]));
  assert.deepEqual([...used].sort(), [...THREE_EXPORTS].sort());
  const vendored = readFileSync(vendorPath(PINNED), "utf8");
  const exportList = vendored.match(/export\s*\{([^}]*)\}\s*;?\s*$/);
  assert.ok(exportList, "no export list at the end of the vendored module");
  const exported = exportList[1].split(",").map((part) => part.trim().split(/\s+as\s+/).pop());
  for (const name of THREE_EXPORTS) assert.ok(exported.includes(name), `${name} not exported`);
});

test("the vendored file carries three.js's MIT license and no remote import", () => {
  const vendored = readFileSync(vendorPath(PINNED), "utf8");
  assert.match(vendored, /three\.js authors/);
  assert.match(vendored, /MIT License/);
  assert.doesNotMatch(vendored, /\bimport\s*\(\s*["']https?:/);
  assert.doesNotMatch(vendored, /\bfrom\s*["']https?:\/\//);
});

test("IP register: client-packages lists three and the notices carry it", () => {
  const { packages } = JSON.parse(read("docs/ip/client-packages.json"));
  assert.ok(packages.includes("three"));
  const row = read("docs/ip/THIRD_PARTY_NOTICES.md").match(/^\| three \| ([^|]+) \| ([^|]+) \|$/m);
  assert.ok(row, "three missing from THIRD_PARTY_NOTICES.md");
  assert.equal(row[1].trim(), PINNED);
  assert.equal(row[2].trim(), "MIT");
});

test("credits name three.js with the pinned version in TR, EN and PL", () => {
  const html = read("public/credits.html");
  const i18n = read("public/i18n/tlab-i18n.js");
  assert.match(html, new RegExp(`data-three="${PINNED.replace(/\./g, "\\.")}"`));
  assert.ok(html.includes(`three.js (MIT, sürüm ${PINNED})`));
  assert.ok(i18n.includes(`three.js (MIT, version ${PINNED})`));
  assert.ok(i18n.includes(`three.js (MIT, wersja ${PINNED})`));
});
