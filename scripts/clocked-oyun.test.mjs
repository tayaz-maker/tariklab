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
  const page = read(GAME + "index.html"), order = [
    "icerik.js", "semt-dunya.js", "zemberek-dunya.js", "kumsaati-dunya.js", "yelkovan-dunya.js",
    "semt.js", "tezgah.js", "zemberek.js", "kumsaati.js", "yelkovan.js", "ekran.js",
  ].map((f) => page.indexOf(`src="${f}"`));
  assert.ok(order.every((at, i) => at > (order[i - 1] ?? 0)), "load order");
  const pictures = JSON.parse(read(GAME + "icerik.js").match(/ICERIK_RESIM = (\[.*\]);/)[1]);
  for (const name of pictures) assert.ok(existsSync(`${GAME}assets/${name}.webp`), name);
});

test("four complete quarters, distinct events and a real trade-off at every new choice", () => {
  assert.deepEqual(run({ whole: true }).bad, []);
  const seen = new Set();
  const values = (e) => [
    (e.saat?.startsWith("-") ? -1 : 1) * (["cokaz", "az", "orta", "cok"].indexOf(e.saat?.slice(1)) + 1),
    e.itibar || 0, e.guven || 0, -(e.aranma || 0),
  ];
  for (const id of ["rakkas", "zemberek", "kumsaati", "yelkovan"]) {
    const q = JSON.parse(read(`scripts/clocked/icerik/${id}.json`));
    for (const item of [...q.yerler, ...q.kisiler, ...q.olaylar]) {
      assert.ok(!seen.has(item.id), item.id);
      seen.add(item.id);
    }
    for (const key of ["iyi", "kotu"]) assert.ok(q.meslek[key].length >= 3);
    if (id === "rakkas") continue;
    for (const step of [...q.olaylar, ...q.kisiler.flatMap((k) => k.adimlar)]) {
      for (const a of step.secenekler) for (const b of step.secenekler) {
        if (a !== b) assert.ok(values(a.etki).some((v, i) => v > values(b.etki)[i]), `${id}/${step.id}/${a.id}`);
      }
    }
  }
});

test("the forty WebP pictures have the right pixel grid, written prompts and identical game copies", () => {
  const src = "scripts/clocked/icerik/";
  const prompts = read(src + "gorsel-tarifleri.md");
  const pictures = readdirSync(at(src + "gorsel")).filter((f) => f.endsWith(".webp"));
  assert.equal(pictures.length, 40);
  for (const file of pictures) {
    const data = readFileSync(at(src + "gorsel/" + file));
    assert.deepEqual(data, readFileSync(at(GAME + "assets/" + file)), file);
    assert.ok(prompts.includes("## " + file), file);
    assert.equal(data.toString("ascii", 8, 12), "WEBP");
    const chunk = data.toString("ascii", 12, 16);
    const bits = data.readUInt32LE(21);
    const size = chunk === "VP8L" ? [(bits & 16383) + 1, ((bits >>> 14) & 16383) + 1]
      : chunk === "VP8X" ? [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1]
      : [data.readUInt16LE(26) & 16383, data.readUInt16LE(28) & 16383];
    assert.deepEqual(size, file.startsWith("p_") ? [256, 256] : [640, 360], file);
  }
});

test("skills, home goods and the three sides load last and leave alone who never leaves the home street", () => {
  const page = read(GAME + "index.html"), rules = read(GAME + "gelisim.js");
  assert.ok(page.indexOf('src="gelisim.js"') > page.indexOf('src="yelkovan.js"') && page.indexOf('src="gelisim.js"') < page.indexOf('src="ekran.js"'));
  assert.match(rules, /if \(SADE\) return;/);
  assert.doesNotMatch(rules, /Math\.random|\bR\(\)|\brnd\(|\bri\(/, "no dice: recorded months stay the same");
  assert.doesNotMatch(rules, /DENGE\.[A-Z_]+\s*[-+*/]?=(?!=)|\bEK\.[A-Z_]+\s*[-+*/]?=(?!=)/, "the locked tables are only read");
  assert.match(read(GAME + "tarife.js"), /G\.gelisim\?\.taraf\.kapi === 'idare' \? ONERI_GELISIM\.harc : 1/);
  assert.ok(existsSync("scripts/clocked/test/ay_son.jsonl"), "the recorded months travel with the checks");
});

test("the morning card names a quarter on the day its stop opens", () => {
  assert.match(read(GAME + "akis.js"), /sokakNotu\(\),Semt\.ilan\(\),Mahalle\.ilan\(\)/);
  assert.match(read(GAME + "semt.js"), /a\.acilis\[x\] === G\.gun/);
});
