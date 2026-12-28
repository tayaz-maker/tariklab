import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { anahtar, EK_ANAHTAR, yaz } from "../public/games/son-100-gun/kayit.js";
import { yeni } from "../public/games/son-100-gun/motor.js";

test("a readable save opens only after confirmation, even when storage is full", async (t) => {
  const { saves } = JSON.parse(readFileSync(new URL("./fixtures/son-100-gun/v1-saves.json", import.meta.url)));
  const slots = new Map([
    [anahtar(1), saves.find((s) => !s.beklenen.ending).raw],
    [anahtar(2), saves.find((s) => s.beklenen.ending).raw],
    [anahtar(3), yaz(yeni("cevirmen", 17))],
  ]);
  const stored = new Map(slots), writes = [];
  let full = true, click;
  const app = {
    addEventListener(type, fn) { if (type === "click") click = fn; },
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  const browser = {
    localStorage: {
      getItem: (key) => stored.get(key) ?? null,
      setItem(key, value) {
        writes.push([key, value]);
        if (full) throw new DOMException("Full", "QuotaExceededError");
        stored.set(key, value);
      },
    },
    document: {
      documentElement: { dataset: {}, style: { setProperty() {} } },
      body: { dataset: {}, classList: { toggle() {} } },
      querySelector: (selector) => selector === "#app" ? app : null,
      addEventListener() {},
    },
    window: { requestIdleCallback() {} },
    matchMedia: () => ({ matches: true }),
    scrollTo() {},
  };
  for (const [key, value] of Object.entries(browser)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => original ? Object.defineProperty(globalThis, key, original) : delete globalThis[key]);
  }

  // Exercise the page's click handler. Each import starts a new visit with the same storage.
  const press = (dataset, expected) => {
    const [key, value] = Object.entries(dataset)[0];
    assert.ok(app.innerHTML.includes(`data-${key}="${value}"`), `button on this screen: ${value}`);
    click({ target: { closest: () => ({ dataset }) } });
    assert.equal(app.innerHTML.match(/<main class="([^"]+)"/)[1], expected);
  };
  const confirm = { is: "yasTamam" };
  for (const [slot, screen] of [[1, "oyun listeyaz"], [2, "bitis eski"], [3, "oyun"]]) {
    await import(`../public/games/son-100-gun/uygulama.js?visit=${slot}`);
    press({ ac: slot }, "yas");
    press({ is: "menu" }, "menu");
    assert.deepEqual(writes, []);
    press({ ac: slot }, "yas");
    press(confirm, screen);
    assert.deepEqual(writes.splice(0), [[EK_ANAHTAR.yas, "1"]]);
    assert.deepEqual(stored, slots);
    if (slot === 2) {
      press({ is: "menu" }, "menu");
      press({ is: "yeni" }, "kim");
      press({ is: "menu" }, "menu");
      press({ ac: 2 }, screen);
    }
  }
  full = false;
  await import("../public/games/son-100-gun/uygulama.js?visit=write");
  press({ is: "yeni" }, "yas");
  press(confirm, "kim");
  assert.deepEqual(stored, new Map([...slots, [EK_ANAHTAR.yas, "1"]]));
  await import("../public/games/son-100-gun/uygulama.js?visit=remembered");
  press({ ac: 3 }, "oyun");
  assert.deepEqual(writes, [[EK_ANAHTAR.yas, "1"]]);
});
