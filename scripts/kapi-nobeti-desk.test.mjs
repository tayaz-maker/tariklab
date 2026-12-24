import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../public/games/apartman/app.js", import.meta.url), "utf8");
const plan = readFileSync(new URL("../public/games/apartman/plan2d.js", import.meta.url), "utf8");
const games = readFileSync(new URL("../src/lib/games.ts", import.meta.url), "utf8");

test("Apartman (formerly Kapı Nöbeti) desk is a courtyard with three decisions and the old public name is gone", () => {
  assert.match(app, /plan: \(hooks\) => createPlan\(/);
  assert.match(plan, /class="plan-kagit"/);
  assert.match(plan, /the court: lawn, paths, fountain/);
  assert.match(app, /ranked\.slice\(0, 3\)/);
  assert.match(app, /data-pane="queue"/);
  assert.match(app, /APARTMAN/);
  assert.doesNotMatch(app, /KAPI NÖBETİ/);
  assert.doesNotMatch(app, /Apartman Yöneticisi/);
  assert.match(games, /title: "Apartman"/);
  assert.doesNotMatch(games, /Apartman Yöneticisi/);
});
