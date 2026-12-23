// Racon Manager's two vendored libraries must be exactly what
// scripts/racon-vendor-build.mjs makes from the pinned npm packages: never
// hand-edited, never from a CDN, and carrying only what the game uses.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ANIME_EXPORTS, PACKAGES, THREE_EXPORTS, buildSubset, sha256, vendorPath } from "./racon-vendor-build.mjs";

const root = new URL("../", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");
const DIR = "public/games/racon";
const KOD = readdirSync(join(root, DIR))
  .filter((n) => /^(mahalle.*|kopru)\.js$/.test(n))
  .map((n) => read(`${DIR}/${n}`))
  .join("\n");
const pins = JSON.parse(read("package.json")).dependencies;

for (const [name, p] of Object.entries(PACKAGES)) {
  test(`${name}: exact pin, MIT, and the game loads the file of that version`, () => {
    assert.match(pins[name], /^\d+\.\d+\.\d+$/, `${name} is not exact-pinned`);
    const pkg = JSON.parse(read(`node_modules/${name}/package.json`));
    assert.equal(pkg.version, pins[name]);
    assert.equal(pkg.license, "MIT");
    assert.ok(KOD.includes(`"/${p.path(pins[name]).replace(/^public\//, "")}"`));
  });

  test(`${name}: the vendored file equals a fresh build`, async () => {
    assert.equal(
      sha256(readFileSync(vendorPath(name), "utf8")),
      sha256(await buildSubset(name)),
      "stale or hand-edited: run node scripts/racon-vendor-build.mjs",
    );
  });

  test(`${name}: license text is in the file and nothing is fetched from elsewhere`, () => {
    const text = readFileSync(vendorPath(name), "utf8");
    assert.match(text.slice(0, 4000), /Permission is hereby granted, free of charge/);
    assert.doesNotMatch(text, /\bimport\s*\(\s*["']https?:/);
    assert.doesNotMatch(text, /\bfrom\s*["']https?:\/\//);
  });
}

test("three.js: every class the game uses is exported and nothing unused is", () => {
  const used = new Set([...KOD.matchAll(/\bTHREE\.([A-Z][A-Za-z0-9]+)/g)].map((m) => m[1]));
  assert.deepEqual([...used].sort(), [...THREE_EXPORTS].sort());
});

test("anime.js: every export is used by the game", () => {
  for (const name of ANIME_EXPORTS) assert.match(KOD, new RegExp(`\\b(?:anime|A)\\.${name}\\b`), `${name} is not used`);
  for (const m of KOD.matchAll(/\banime\.([a-zA-Z]+)/g)) if (m[1] !== "then") assert.ok(ANIME_EXPORTS.includes(m[1]), `anime.${m[1]} is not in the subset`);
});

test("notices, credits and the asset register name both libraries and the two typefaces", () => {
  const { packages } = JSON.parse(read("docs/ip/client-packages.json"));
  const notices = read("docs/ip/THIRD_PARTY_NOTICES.md");
  const html = read("public/credits.html");
  const i18n = read("public/i18n/tlab-i18n.js");
  for (const name of Object.keys(PACKAGES)) {
    assert.ok(packages.includes(name), `${name} missing from client-packages.json`);
    assert.match(notices, new RegExp(`^\\| ${name} \\| ${pins[name].replace(/\./g, "\\.")} \\| MIT \\|$`, "m"));
  }
  assert.ok(html.includes(`data-anime="${pins.animejs}"`));
  assert.ok(html.includes(`anime.js (MIT, sürüm ${pins.animejs})`));
  assert.ok(i18n.includes(`anime.js (MIT, version ${pins.animejs})`));
  assert.ok(i18n.includes(`anime.js (MIT, wersja ${pins.animejs})`));
  const ofl = read(`${DIR}/racon-yazi-OFL.txt`);
  for (const font of ["League Gothic", "Courier Prime"]) {
    assert.ok(ofl.includes(`==== ${font} ====`));
    assert.ok(html.includes(font));
  }
  assert.match(read("docs/ip/ASSET_REGISTER.csv"), /^A\d{3},public\/vendor\/three\/three-[\d.]+-racon/m);
});
