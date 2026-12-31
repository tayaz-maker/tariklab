/** Irrevocable: the page is what the source builds, its rules hold, its two dictionaries are whole, and it stays light. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import test from "node:test";
import { PAGE, SOURCE, bake } from "./irrevocable/build.mjs";

const at = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => readFileSync(at(path), "utf8");
const run = (name, ...more) => spawnSync(process.execPath, [`scripts/irrevocable/${name}.mjs`, ...more], { cwd: at("."), encoding: "utf8" });

test("the page ships exactly what the source builds", async () => {
  for (const [name, text] of Object.entries(await bake())) assert.ok(read(PAGE + name) === text, `${name}: run scripts/irrevocable/build.mjs`);
});

test("numbers, rules and sizes the game promises", () => {
  const { status, stdout } = run("denetle");
  assert.equal(status, 0, stdout.split("\n").filter((line) => !line.startsWith("TAMAM")).join("\n"));
});

test("English and Polish hold every text, with the same places for names and numbers", () => {
  const { status, stdout } = run("dil", "sozluk");
  assert.equal(status, 0, stdout.split("\n").filter((line) => !line.startsWith("TAMAM")).join("\n"));
});

test("the journey can be finished and no ending is the only one", { timeout: 300_000 }, () => {
  for (const name of ["denge", "cesit"]) {
    const { status, stdout, stderr } = run(name);
    assert.equal(status, 0, name + "\n" + stdout.slice(-1500) + stderr.slice(-500));
  }
});

test("everything the page asks for is there, from this site, and nothing lies about unused", () => {
  const page = read(PAGE + "index.html"), game = read(PAGE + "oyun.js");
  for (const [, file] of page.matchAll(/(?:src|href)="\.\/([^"?#]+)/g)) assert.ok(existsSync(at(PAGE + file)), file);
  assert.doesNotMatch(page + read(PAGE + "yol.css"), /(?:src|href)="(?:https?:)?\/\/|url\(["']?https?:/);
  assert.doesNotMatch(game, /sendBeacon|XMLHttpRequest|WebSocket|vibrate/);
  const weight = readdirSync(at(PAGE), { recursive: true }).reduce((sum, file) => sum + (statSync(at(PAGE + file)).isFile() ? statSync(at(PAGE + file)).size : 0), 0);
  assert.ok(weight < 4.5 * 1024 * 1024, `${(weight / 1048576).toFixed(1)} MB in all`);
  assert.ok(existsSync(at(PAGE + "THREE-LICENSE.txt")) && existsSync(at(PAGE + "JERSEY-OFL.txt")), "both licences travel with the files");
});

test("photographs stay with the journey they were taken on, for numbered and for older saves", async () => {
  const S = await import("../src/games/irrevocable/sim.js");
  const copy = (save, change = {}) => ({ ...structuredClone(save), ...change });
  const one = S.newGame({ ad: "Tarık", seed: 7 }), other = S.newGame({ ad: "Tarık", seed: 8 });
  assert.ok(S.ayniYol(one, copy(one, { gun: 40 })), "the same journey later on");
  assert.ok(!S.ayniYol(one, other), "two journeys under one name");
  assert.ok(!S.ayniYol(null, one) && !S.ayniYol(one, null), "an empty slot is no journey");
  // saves from before the number: the diaries tell
  for (const save of [one, other]) { delete save.no; Object.assign(save, { gun: 3, slot: 1, durak: 2 }); }
  S.yaz(one, "Köpek ilk kez güldü.");
  S.yaz(other, "Yağmur dindi.");
  const later = copy(one, { gun: 9 });
  S.yaz(later, "Akşam oldu.");
  assert.ok(S.ayniYol(one, later) && S.ayniYol(later, one), "one shared line is enough");
  assert.ok(!S.ayniYol(one, other), "other days, other journey");
  assert.match(read(SOURCE + "main.js"), /if\(kaydet\(\)\)fotoYaz\(\);devam\(s\)/, "photographs are written only after the save itself");
});

test("the first screen asks for the age, dark content can stay shut", () => {
  const main = read(SOURCE + "main.js");
  assert.match(main, /18/);
  assert.match(main, /Karanlık taraf kapalı oyna/);
  assert.match(main, /if\(izin===false\)s\.ayar\.karanlik=s\.ayar\.kufur=false/);
});

test("the site's own language button turns the game, and a save keeps its key", () => {
  assert.match(read(SOURCE + "dil.js"), /tariklab\.language/);
  assert.match(read(SOURCE + "main.js"), /irv\./);
  // Nobody has chosen yet: the bar above shows TR, so the game does too, whatever the browser speaks.
  assert.match(read(SOURCE + "dil.js"), /if\(!sitede\(\)\)return null;try\{const d=localStorage\.getItem\(SITE\);return HAZIR\.includes\(d\)\?d:'tr'\}/);
});
