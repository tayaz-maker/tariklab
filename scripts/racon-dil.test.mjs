// English and Polish for Racon Manager come from scripts/racon-dil/*.tsv.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";
import { build, keys, rows } from "./racon-dil/build.mjs";
import { leftovers, reader, stripNames } from "./racon-dil/kontrol.mjs";

const root = new URL("../", import.meta.url).pathname;
const read = (p) => readFileSync(root + p, "utf8");

/** dil.js without a page: only its translate function is used. */
function dil() {
  const w = { tlabI18n: { getLang: () => "tr" } };
  new Function("window", "document", "MutationObserver", "fetch", read("public/games/racon/dil.js"))(w, { body: null, addEventListener() {} }, class {}, () => assert.fail("Turkish readers load no dictionary"));
  w.RaconDil.load(JSON.parse(read("public/games/racon/dil-en.json")));
  return w.RaconDil;
}

test("both dictionaries are built from the table as it stands", () => {
  const b = build();
  assert.equal(read("public/games/racon/dil-en.json"), b.en, "run node scripts/racon-dil/build.mjs && node scripts/pl/build.mjs");
  assert.equal(read("scripts/pl/screen/zz-racon.json"), b.pl, "run node scripts/racon-dil/build.mjs && node scripts/pl/build.mjs");
  const pack = JSON.parse(read("public/i18n/pl/racon.json"));
  const answers = new Set([...Object.values(pack.exact), ...pack.patterns.map((p) => p[1])]);
  for (const r of rows()) assert.ok(answers.has(r.pl.replace(/\{(\d+)#\}/g, "{$1}")), `${r.at} is not in the Polish pack`);
});

test("rows keep their Turkish letters out of English and Polish", () => {
  for (const r of rows()) {
    assert.doesNotMatch(stripNames(r.en), /[ğĞıİşŞ]/, `${r.at}: English still has Turkish letters: ${r.en}`);
    assert.doesNotMatch(stripNames(r.pl), /[ğĞıİşŞçÇöÖüÜ]/, `${r.at}: Polish still has Turkish letters: ${r.pl}`);
  }
});

test("one row covers every form of a Turkish case ending", () => {
  assert.deepEqual(keys("Kartallar {0'de} göründü."), ["de", "da", "te", "ta"].map((e) => `Kartallar {0}'${e} göründü.`));
  assert.equal(keys("{0'i} {1#'in}").length, 64);
  assert.throws(() => keys("{0'lik} iş"), /unknown ending/);
  const d = dil();
  assert.equal(d.translate("Kartallar Son Kepenk'te göründü."), d.translate("Kartallar Kırık Avlu'da göründü.").replace("Kırık Avlu", "Son Kepenk"));
});

// Plays three lives through every screen; a new Turkish sentence without a row shows up here.
for (const [lang, name] of [["en", "English"], ["pl", "Polish"]])
  test(`${name} readers meet no Turkish text while playing`, async () => {
    const { count, found } = await leftovers(lang, 5, 3);
    assert.ok(count > 2500, `only ${count} texts were seen`);
    assert.deepEqual([...found].map(([text, { screen, out }]) => `[${screen}] ${text} → ${out}`), []);
  });

test("dil.js translates whole texts, parts and patterns, and leaves unknown text alone", () => {
  const d = dil();
  assert.equal(d.translate("Tabelaya adını yaz"), "Put your name on the sign");
  assert.equal(d.translate("Kapat · Künye"), "Close · Your file");
  assert.equal(d.translate("Kapat · Bilinmeyen söz"), "Close · Bilinmeyen söz");
  assert.equal(d.translate("Hiç yazılmamış bir cümle"), null);
  d.load({ exact: { "Kırık Avlu": "Kırık Avlu", para: "money" }, patterns: [["{0} {1#} lira istiyor.", "{0} wants {1#} lira."], ["{0} istiyor.", "{0} wants it."]] });
  assert.equal(d.translate("Rıza 700 lira istiyor."), "Rıza wants 700 lira.");
  assert.equal(d.translate("Rıza istiyor."), "Rıza wants it.");
});

test("every reason on a closed button and every notice is translated", async () => {
  const page = read("public/games/racon/index.html");
  const reasons = page.slice(page.indexOf("function jobReason"), page.indexOf('querySelectorAll(".action-reason")'));
  const plan = read("public/games/racon/network.js").split("function reason")[1].slice(0, 2600);
  const literals = (code) => [...code.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
  const notices = [...page.matchAll(/(?:feedback\(|loadErr\s*=\s*)"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
  const said = new Set([...literals(reasons), ...literals(plan), ...notices].filter((t) => /^\p{Lu}.* .*[.!?]$/u.test(t)));
  assert.ok(said.size > 80, `only ${said.size} sentences were found`);
  for (const lang of ["en", "pl"]) {
    const { show } = await reader(lang);
    const left = [...said].filter((t) => [null, t].includes(show(t)) || /[ğĞıİşŞ]/.test(stripNames(show(t))));
    assert.deepEqual(left, [], lang);
  }
});

test("an English count of one is singular, other counts stay plural", () => {
  const d = dil();
  assert.equal(d.one("1 jobs queued, 1 ready."), "1 job queued, 1 ready.");
  assert.equal(d.one("1 commitments are waiting this week."), "1 commitment is waiting this week.");
  assert.equal(d.one("1 men, 0 ready"), "1 man, 0 ready");
  for (const same of ["11 jobs queued", "₺2.001 days", "21 weeks", "Week 1 · streets: 1", "1 less"]) assert.equal(d.one(same), same);
  d.load({ exact: {}, patterns: [["Dönüş: {0#} gün", "Back in {0#} days"], ["Bu {0#} haftada bitir", "Finish it within these {0#} weeks"]] });
  assert.equal(d.translate("Dönüş: 1 gün"), "Back in 1 day");
  assert.equal(d.translate("Dönüş: 3 gün"), "Back in 3 days");
  assert.equal(d.translate("Bu 1 haftada bitir"), "Finish it within this week");
});

test("Polish answers never show a raw placeholder", () => {
  const { racon } = JSON.parse(read("scripts/pl/screen/zz-racon.json"));
  for (const [from, to] of Object.entries(racon)) assert.doesNotMatch(to, /\{\d+#\}/, from);
});

test("the page loads the English layer after the site language and never in Turkish", () => {
  const html = read("public/games/racon/index.html");
  assert.ok(html.indexOf("/i18n/tlab-i18n.js") < html.indexOf('<script src="dil.js" defer>'));
  assert.ok(readdirSync(root + "public/games/racon").includes("dil-en.json"));
});

// boot.js turns Turkish into English on every change and pl-body.js turns that
// into Polish. A Polish word that is also a Turkish word (Dolar) would bounce
// between the two for ever and freeze the page.
test("no text can bounce between the page layer and the Polish packs", () => {
  const w = { localStorage: { getItem: () => "pl" }, addEventListener() {}, dispatchEvent() {} };
  w.window = w;
  const cx = vm.createContext({ window: w, globalThis: w, localStorage: w.localStorage });
  for (const f of ["tlab-i18n", "deep-en", "deep-en-final"]) vm.runInContext(read(`public/i18n/${f}.js`), cx);
  const I = w.tlabI18n;
  assert.equal(I.getLang(), "pl");
  for (const file of readdirSync(root + "public/i18n/pl").filter((n) => n.endsWith(".json"))) {
    const sozluk = JSON.parse(read(`public/i18n/pl/${file}`)).exact || {};
    for (const bas of new Set([...Object.keys(sozluk), ...Object.values(sozluk), ...Object.keys(I.PHRASE)])) {
      let s = String(bas);
      const gorulen = new Set();
      for (;;) {
        const a = I.phrase(s);
        const b = Object.hasOwn(sozluk, a) ? sozluk[a] : a;
        if (a === s && b === s) break;
        assert.ok(!gorulen.has(b), `${file}: "${bas}" never settles`);
        if (b === s) assert.fail(`${file}: "${s}" and "${a}" replace each other`);
        gorulen.add(b);
        s = b;
      }
    }
  }
});
