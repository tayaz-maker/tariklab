/** CLOCKED: everything its page asks for is there and from this site, the age is asked first, there is a way back, a guide and both licences. */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import test from "node:test";
import { Script } from "node:vm";
import { check, run } from "./clocked/icerik-denetle.mjs";

const GAME = "public/games/clocked/";
const at = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => readFileSync(at(path), "utf8");
const files = readdirSync(at(GAME), { recursive: true }).filter((file) => statSync(at(GAME + file)).isFile());
const page = read(GAME + "index.html");
const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map(([, file]) => file);

test("everything the page asks for is there, from this site, and nothing lies about unused", () => {
  const asked = [...page.matchAll(/(?:src|href)="([^"#?]+)"/g)].map(([, file]) => file).filter((file) => file !== "/");
  for (const file of asked) assert.ok(files.includes(file), file);
  const code = files.filter((file) => /\.(js|css|html)$/.test(file));
  for (const file of code) {
    const text = read(GAME + file);
    assert.ok(file === "index.html" || asked.includes(file), `${file} is loaded by the page`);
    assert.doesNotMatch(text, /https?:\/\/(?!www\.w3\.org)|sendBeacon|XMLHttpRequest|WebSocket|\bfetch\(|\beval\(|claude:/, file);
    if (file.endsWith(".js")) new Script(text, { filename: file });
  }
  const all = code.map((file) => read(GAME + file)).join("\n");
  for (const file of files.filter((name) => name.endsWith(".webp"))) assert.ok(all.includes(file.split("/").at(-1).replace(".webp", "")), `${file} is drawn somewhere`);
  const weight = files.reduce((sum, file) => sum + statSync(at(GAME + file)).size, 0);
  assert.ok(weight < 7.5 * 1024 * 1024, `${(weight / 1048576).toFixed(1)} MB in all`);
});

test("the age is asked before the title, once, and whoever is younger goes back to the site", () => {
  const gate = read(GAME + "yas.js");
  assert.ok(scripts.includes("yas.js"));
  assert.match(gate, /18 yaşımı doldurdum/);
  assert.match(gate, /Doldurmadım/);
  assert.match(gate, /clocked-yas/);
  assert.match(gate, /inert/, "nothing behind the question can be reached");
  assert.match(gate, /top\.location\.href\s*=\s*'\/'/);
});

test("a way back, a guide with the numbers of the game itself, and no second way back inside the frame", () => {
  assert.match(page, /<a id="eveDon" href="\/" hidden>← TarikLab<\/a>/);
  assert.match(read(GAME + "yas.js"), /eveDon/);
  const guide = read(GAME + "nasil.js");
  assert.ok(scripts.indexOf("nasil.js") > scripts.indexOf("veri.js"));
  for (const part of ["Amaç", "Bir gün", "Kapına gelenler", "Köprü", "Tuşlar", "Kayıt"]) assert.ok(guide.includes(part), part);
  assert.match(guide, /DENGE\./, "it reads the numbers instead of repeating them");
});

test("the rules of the first edition stay as they were", () => {
  assert.match(read(GAME + "kurtar.js"), /const SADE\b/);
  assert.match(read(GAME + "akis.js"), /const KEY = 'clocked-kayit-1';/);
  assert.equal(read("scripts/clocked/test/referans.jsonl").trim().split("\n").length, 60, "sixty recorded weeks");
});

test("both typefaces travel with their licences and are the only ones", () => {
  const faces = [...read(GAME + "fontlar.css").matchAll(/font-family:\s*['"]?([\w ]+)/g)].map(([, name]) => name.trim());
  assert.deepEqual([...new Set(faces)].sort(), ["Jersey", "VT"]);
  assert.match(read(GAME + "JERSEY-OFL.txt"), /Soft Type Project Authors[\s\S]*SIL OPEN FONT LICENSE/i);
  assert.match(read(GAME + "VT323-OFL.txt"), /VT323 Project Authors[\s\S]*SIL OPEN FONT LICENSE/i);
  assert.ok(existsSync(at("scripts/clocked/oyun/index.html")), "the browser checks run on what ships");
});

test("the map stands on the screen, every key says what it does, and the clock is calmer only for people", () => {
  const screen = read(GAME + "ekran.js"), pace = read(GAME + "tempo.js"), phone = read(GAME + "telefon.js");
  assert.match(screen, /id="mini"/);
  for (const [key, what] of [["P", "Telefon"], ["K", "Saat"], ["M", "Harita"]]) assert.ok(screen.includes(`['${key}', '${what}'`), key);
  assert.match(phone, /KeyM:'atlas',KeyK:'kol'/);
  assert.doesNotMatch(screen, /\bG\.(t|dk|yasanan|itibar)\s*[-+]?=(?!=)|Math\.random|\bR\(\)/, "the map and the strip only read");
  assert.match(pace, /mod === 'oyun' && !elle \?/, "bots and recorded months keep the old clock");
  assert.match(read(GAME + "ayar.js"), /tempo:'normal'/);
});

test("the content of the coming quarters keeps its format, and the checker sees mistakes", () => {
  assert.deepEqual(run().bad, []);
  const sample = JSON.parse(read("scripts/clocked/icerik/ornek.json"));
  assert.deepEqual(check(sample), []);
  const spoilt = structuredClone(sample);
  spoilt.kisiler[0].yas = 17; spoilt.olaylar[0].secenekler[1].etki = spoilt.olaylar[0].secenekler[0].etki; spoilt.yerler[0].acik = [900, 300];
  assert.equal(check(spoilt).length, 3);
  assert.ok(check(sample, { whole: true }).length > 5, "a short file is not a finished quarter");
});

test("the game carries the packed content of the quarters, and asks only for pictures it has", () => {
  execFileSync(process.execPath, ["scripts/clocked/icerik-yap.mjs", "--bak"]);
  const quarter = JSON.parse(read("scripts/clocked/icerik/rakkas.json"));
  assert.deepEqual(check(quarter, { whole: true }), []);
  const page = read(GAME + "index.html"), order = ["icerik.js", "semt-dunya.js", "semt.js", "tezgah.js", "ekran.js"].map((f) => page.indexOf(`src="${f}"`));
  assert.ok(order.every((at, i) => at > (order[i - 1] ?? 0)), "load order");
  const pictures = JSON.parse(read(GAME + "icerik.js").match(/ICERIK_RESIM = (\[.*\]);/)[1]);
  for (const name of pictures) assert.ok(existsSync(`${GAME}assets/${name}.webp`), name);
});
