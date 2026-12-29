import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const file = new URL("../public/games/addicted/index.html", import.meta.url);
const html = readFileSync(file, "utf8");

test("ADDICTED ships as one self-contained, offline page", () => {
  assert.ok(statSync(file).size < 2_000_000, "single file stays under 2 MB");
  assert.match(html, /<!DOCTYPE html>/i);
  assert.doesNotMatch(html, /<script[^>]+src="https?:/i, "no remote scripts");
  assert.doesNotMatch(html, /<link[^>]+href="https?:/i, "no remote styles");
  assert.doesNotMatch(html, /fetch\(\s*["']https?:/i, "no network calls");
});

test("ADDICTED keeps its 18+ gate, support lines and language toggle", () => {
  assert.match(html, /addicted_18/);
  assert.match(html, /18 yaşından büyüğüm/);
  assert.match(html, /115 YEDAM/);
  assert.match(html, /ALO 191/);
  assert.match(html, /112/);
  assert.match(html, /addicted_sert/);
});

test("ADDICTED contains no dosing quantities", () => {
  assert.doesNotMatch(html, /\b\d+(?:[.,]\d+)?\s?(?:mg|mcg|µg|ml)\b/i);
});

test("ADDICTED embeds the GIF encoder unmodified, with its licence", () => {
  const lib = readFileSync(
    new URL("../src/games/addicted/kutuphane/gifenc-1.0.3.esm.js", import.meta.url),
  );
  assert.equal(
    createHash("sha256").update(lib).digest("hex"),
    "217761244379253ba5815510d3048a4fb1f4c4dbe9fb51a5cfbfe26f34eec093",
    "vendored file is the published gifenc 1.0.3",
  );
  assert.ok(html.includes(lib.toString("utf8").split("export{")[0]), "embedded body matches it");
  assert.match(html, /gifenc 1\.0\.3 - https:\/\/github\.com\/mattdesl\/gifenc/);
  assert.match(html, /Copyright \(c\) 2017 Matt DesLauriers/);
  assert.match(html, /Permission is hereby granted, free of charge/);
});

// Run the shipped UI and its real click handlers without drawing the game.
function openMenu(localStorage) {
  const noop = () => {};
  const elements = new Map();
  const querySelector = selector => {
    if (!elements.has(selector)) elements.set(selector, {
      querySelector, classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
      style: { setProperty: noop }, addEventListener: noop, removeEventListener: noop,
    });
    return elements.get(selector);
  };
  const overlay = querySelector("#ov");
  overlay.firstElementChild = overlay;
  const source = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
  runInNewContext(source, {
    localStorage, performance: { now: () => 0 },
    setTimeout: noop, clearTimeout: noop, setInterval: noop, requestAnimationFrame: noop,
    document: { body: querySelector("body"), querySelector, querySelectorAll: () => [], addEventListener: noop },
    window: {
      ADX: { IC: {}, SON_METIN: {}, yeniOyun: noop },
      WORLD: { init: noop, sinema: noop, guncelle: noop },
      ADX_TEL: { duvar: noop }, ADX_SAHNE: { sesRenk: noop, ac: noop, kapat: noop },
    },
  });
  return overlay;
}

for (const blocked of [true, false]) {
  test(`ADDICTED asks once per visit when storage is ${blocked ? "blocked" : "read-only"}`, () => {
    const storage = {
      getItem() { if (blocked) throw new Error("SecurityError"); return null; },
      setItem() { throw new Error("QuotaExceededError"); },
    };
    const menu = openMenu(storage);
    assert.match(menu.innerHTML, /data-x="evet"/);
    assert.doesNotMatch(menu.innerHTML, /data-a="yeni"/);
    menu.querySelector("[data-x=evet]").onclick();
    assert.match(menu.innerHTML, /data-a="yeni"/);
    menu.querySelector("[data-a=nasil]").onclick();
    menu.querySelector(".primary").onclick();
    assert.match(menu.innerHTML, /data-a="yeni"/);
    assert.match(openMenu(storage).innerHTML, /data-x="evet"/);
  });
}

test("ADDICTED persists age and language only after an explicit yes", () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key) ?? null, setItem: (k, v) => data.set(k, v) };
  const exit = openMenu(storage);
  exit.querySelector("[data-x=hayir]").onclick();
  assert.match(exit.innerHTML, /Oyunlara dön/);
  assert.doesNotMatch(exit.innerHTML, /data-a="yeni"/);
  assert.equal(data.size, 0);
  const menu = openMenu(storage);
  menu.querySelector("#sertsec").checked = false;
  menu.querySelector("[data-x=evet]").onclick();
  assert.deepEqual([...data], [["addicted_18", "1"], ["addicted_sert", "0"]]);
  assert.match(openMenu(storage).innerHTML, /data-a="yeni"/);
});
