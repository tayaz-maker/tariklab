import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { loadGame } from "./racon-harness.mjs";
const w = {};
new Function("window", readFileSync("public/games/racon/network.js", "utf8"))(w);
const Ag = w.RaconAg;
test("repro: inherited Object keys are not street orders", () => {
  for (const kind of ["__proto__", "constructor", "toString", "hasOwnProperty"]) {
    assert.deepEqual(
      Ag.normalize({ orders: [{ street: "st_fevzi", kind, left: 2, from: 1 }] }).orders,
      [],
    );
    const S = { streets: [{ id: "st_fevzi" }], kasa: 20000 };
    assert.equal(Ag.preview(S, "st_fevzi", kind), null);
    assert.equal(Ag.start(S, "st_fevzi", kind), false);
    assert.equal(S.kasa, 20000);
  }
});
test("malformed order duration, duplicate streets and oversized counters are rejected", () => {
  for (const left of [0.1, -1, Infinity, 1e9, "2"]) {
    assert.equal(
      Ag.normalize({ orders: [{ street: "st_fevzi", kind: "koru", left }] }).orders.length,
      0,
    );
  }
  const order = { street: "st_fevzi", kind: "koru", left: 2, from: 1 };
  assert.equal(Ag.normalize({ orders: [order, order] }).orders.length, 1);
});
test("slot save migration discards inherited kinds and preserves a real active order", () => {
  const g = loadGame();
  g.ev(
    'blank("Repro");enterPlay();S.ag={orders:[{street:"st_fevzi",kind:"__proto__",left:2},{street:"st_aksem",kind:"iliski",left:2,from:1}],log:[]};writeSave();S=loadSave();',
  );
  assert.deepEqual(g.ev("S.ag.orders.map(x=>x.kind)"), ["iliski"]);
  assert.doesNotThrow(() => g.ev('S.screen="harita";screenHtml()'));
});

test("slot previews match the save that opens without changing the active game or storage", () => {
  const old = gunzipSync(readFileSync("scripts/fixtures/racon-v1-save.json.gz")).toString("utf8");
  const legacy = JSON.stringify({ lakap: "Ada", week: 3, kasa: 9000, men: [] });
  const invalid = JSON.stringify({ ...JSON.parse(old), lakap: "Invalid", men: 1 });
  const recovered = "Ana kayıt açılamadı; sağlam yedek geri yüklendi.";
  const broken = "Kayıt okunamadı, yedek de bozuk.";
  for (const [primary, backup, name, error] of [
    [null, old, "Eski Kayıt", recovered],
    ["{", old, "Eski Kayıt", recovered],
    [invalid, old, "Eski Kayıt", recovered],
    [legacy, old, "Ada", ""],
    [old, legacy, "Eski Kayıt", ""],
    ["{", "!", null, broken],
    [null, "!", null, broken],
    [null, null, null, ""],
  ]) {
    const g = loadGame();
    const key = "tariklab::racon:2";
    if (primary) g.localStorage.setItem(key, primary);
    if (backup) g.localStorage.setItem(key + ":bak", backup);
    g.ev('blank("Active"); UI.loadErr="active warning"; raconOutcomeContext="active outcome"');
    const snapshot = () => g.ev("JSON.stringify([S, UI, SLOT, KEY, BAK, raconOutcomeContext])");
    const before = snapshot();
    const writes = [];
    for (const method of ["setItem", "removeItem", "clear"]) {
      const original = g.localStorage[method];
      g.localStorage[method] = (...args) => {
        writes.push(method);
        return original(...args);
      };
    }
    const preview = g.ev("yerOzeti(2)");
    assert.deepEqual(writes, []);
    assert.equal(snapshot(), before);
    const opened = g.ev("bindRaconSlot(2); loadSave()");
    assert.equal(g.ev("UI.loadErr"), error);
    assert.equal(opened && opened.lakap, name);
    assert.deepEqual(preview, opened ? {
      lakap: name,
      hafta: opened.week,
      kademe: opened.stage,
      kasa: opened.kasa,
      koken: opened.origin,
      sokak: opened.streets.filter((street) => street.sahip === "sen").length,
      bitti: !!opened.flags.oyunSonu,
    } : error ? { bozuk: true } : null);
  }
});
