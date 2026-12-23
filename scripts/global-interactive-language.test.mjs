import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("interactive-language coverage retains all 20 public games including the archive", async () => {
  const report = JSON.parse(await read("docs/INTERACTIVE_LANGUAGE_I18N_COVERAGE.json"));
  assert.equal(report.games.length, 20);
  assert.equal(report.games.find(game => game.id === "ihtilal").status, "archived");
  assert.equal(new Set(report.games.map((game) => game.id)).size, 20);
  assert.ok(report.games.every((game) => game.tr === "complete"));
  assert.ok(report.games.filter(game => !["tc-sim-boardworld", "social-engine"].includes(game.id)).every(game => game.en === "complete"));
  assert.equal(report.games.find(game => game.id === "tc-sim-boardworld").en, "turkish-only");
  assert.equal(report.games.find(game => game.id === "social-engine").en, "turkish-only");
  assert.equal(report.surfaces.portal, "complete");
  assert.equal(report.surfaces.resources, "complete");
});

test("current action-economy copy replaces retired hard caps", async () => {
  const files = await Promise.all([
    read("public/i18n/tlab-i18n.js"),
    read("public/credits.html"),
    read("public/games/apartman/app.js"),
    read("public/games/tc-sim-devlet/presentation.js"),
  ]);
  const copy = files.join("\n");
  for (const stale of ["Two actions a day", "Two decisions a month", "Each week you have 2 decisions", "currently plays in Turkish", "politika kotasını", "Keep one building running"]) {
    assert.equal(copy.includes(stale), false, `stale production copy: ${stale}`);
  }
  for (const current of ["seven weekly time-and-focus blocks", "governing capacity", "two, four or ten-block", "six existing games support Turkish and English"]) {
    assert.ok(copy.toLowerCase().includes(current.toLowerCase()), `missing current mechanic copy: ${current}`);
  }
});

test("HANEDANIAN language layer is presentational and preserves hidden information", async () => {
  const [app, i18n, panels, tr, en, pl] = await Promise.all(
    ["app", "i18n", "panels", "text-tr", "text-en", "text-pl"].map((name) => read(`public/games/hanedanian/${name}.js`)),
  );
  assert.match(app, /installLanguage\(/);
  assert.doesNotMatch(i18n, /localStorage\.setItem|dispatch\(|Math\.random/);
  // A rival treasury stays unknown until the house can really see it.
  assert.match(panels, /sees \? num\(h\.gold\) : "\?"/);
  assert.match(tr, /hidden: "Bilinmiyor"/);
  assert.match(en, /hidden: "Unknown"/);
  assert.match(pl, /hidden: "Nieznany"/);
});

test("Resources excludes retired JITEM and preserves the personal note in both languages", async () => {
  const [credits, globalI18n] = await Promise.all([
    read("public/credits.html"),
    read("public/i18n/tlab-i18n.js"),
  ]);
  assert.match(credits, /Tarık, annesinin oğludur\./);
  assert.match(globalI18n, /Tarık is his mother's son\./);
  assert.doesNotMatch(credits, /jitem-derin-ag/);
  assert.doesNotMatch(globalI18n, /JITEM: Derin Ağ/);
});
