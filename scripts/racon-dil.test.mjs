// English and Polish for Racon Manager come from scripts/racon-dil/*.tsv.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";
import { build, rows } from "./racon-dil/build.mjs";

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
  const pl = JSON.stringify(JSON.parse(read("public/i18n/pl/racon.json")));
  for (const r of rows().filter((_, i) => i % 25 === 0)) assert.ok(pl.includes(JSON.stringify(r.pl).slice(1, -1)), `${r.at} is not in the Polish pack`);
});

test("rows keep their Turkish letters out of English and Polish", () => {
  for (const r of rows()) {
    const ozel = (s) => s.replace(/\{\d+#?\}/g, "").replace(/\b(?:Kırık Avlu|Bakır Eşik|Çift Kandil|Dilsiz Çatı|Avlu|Hacılar|Dökmeciler|Bıçakçılar|Rıza|Fazıl|Kahveci|Tarık|Ağabey|Müdür|Neriman|Şükrü|İlyas|Ergün|Yaşar|Sadık|Çeşme|Esnaf|Süleyman|Hüseyin|Çınar|Çarşı|Kâzım|Güner|Gülizar|Münir|Şeref|Eşik|Mümtaz|Halis Ayaz)\b/g, "");
    assert.doesNotMatch(ozel(r.en), /[ğĞıİşŞ]/, `${r.at}: English still has Turkish letters: ${r.en}`);
    assert.doesNotMatch(ozel(r.pl), /[ğĞıİşŞçÇöÖüÜ]/, `${r.at}: Polish still has Turkish letters: ${r.pl}`);
  }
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
