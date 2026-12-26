import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// Source/layout contracts only: these do not claim device emulation.
const css = readFileSync(new URL("../public/games/tc-sim/styles.css", import.meta.url), "utf8");
test("responsive contracts protect tablet grids, short dialogs and mobile save/navigation separation", () => {
  const tablet = css.slice(css.indexOf("@media (max-width: 1060px)"), css.indexOf("@media (max-width: 820px)"));
  assert.match(tablet, /\.overview-grid\s*\{\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(tablet, /\.social-layout\s*\{\s*grid-template-columns: minmax\(0, 1fr\)/);
  const mobile = css.slice(css.indexOf("@media (max-width: 540px)"));
  assert.match(mobile, /\.save-status\s*\{\s*position: static;/);
  assert.match(mobile, /\[data-successor\][\s\S]*?width: 100%/);
  assert.match(mobile, /\.help-card, \.kagit-kart\s*\{\s*max-height: calc\(100dvh - 24px\)/);
  // A story never leaves the viewport: the scene fills it exactly and the words scroll inside a bounded pane.
  assert.match(css, /\.event-card, \.olay-iz-kart\)\s*\{[^}]*height: 100dvh;[^}]*overflow: hidden;/);
  assert.match(css, /\.olay-kagit\s*\{[^}]*max-height: calc\(100dvh - 56px\);[^}]*overflow-y: auto;/);
  const phoneStory = css.slice(css.indexOf("@media (max-width: 760px), (max-height: 480px)"));
  assert.match(phoneStory, /\.olay-kagit\s*\{[^}]*inset: auto 0 0;[^}]*max-height: 68dvh;/);
  assert.match(css, /\.body-row\s*\{[^}]*minmax\(0, 1fr\) max-content/);
  assert.match(css, /@media \(max-width: 360px\)/);
  assert.doesNotMatch(css, /min-width: 320px/);
});

test("real service-worker fetch handler updates cached TC SIM CSS then retains exact offline fallback", async () => {
  const handlers = {};
  const entries = new Map();
  const cache = { put: async (r, v) => entries.set(r.url, v), match: async r => entries.get(r.url) };
  let online = true;
  const context = vm.createContext({ URL, Response, caches: { open: async () => cache },
    self: { location: { origin: "https://example.test" }, addEventListener: (name, fn) => { handlers[name] = fn; } },
    fetch: async () => { if (!online) throw new Error("offline"); return new Response("new responsive CSS"); } });
  vm.runInContext(readFileSync(new URL("../public/sw.js", import.meta.url), "utf8"), context);
  const request = { method: "GET", mode: "cors", url: "https://example.test/games/tc-sim/styles.css?v=8" };
  entries.set(request.url, new Response("old CSS"));
  let response;
  handlers.fetch({ request, respondWith: result => { response = result; } });
  assert.equal(await (await response).text(), "new responsive CSS");
  online = false;
  handlers.fetch({ request, respondWith: result => { response = result; } });
  assert.equal(await (await response).text(), "new responsive CSS");
});

test("a redraw never listens on the frame of the room, which outlives every redraw", () => {
  // It did once: a tap on the room drew the page again as often as one had played, seconds long on a phone.
  const app = readFileSync(new URL("../public/games/tc-sim/js/app.js", import.meta.url), "utf8");
  const stage = readFileSync(new URL("../public/games/tc-sim/ekran/sahne.js", import.meta.url), "utf8");
  const marks = new Set([...stage.matchAll(/kap\.dataset\.(\w+)/g)].map(([, name]) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)));
  assert.ok(marks.has("sahne"));
  for (const mark of marks) assert.ok(!app.includes(`[data-${mark}]`), `[data-${mark}] also finds the frame of the room`);
  assert.ok(app.includes('querySelectorAll("[data-sahne-secimi]")') && app.includes('"data-sahne-secimi"'));
});

test("a look of the home that nobody chose is forgotten; a real choice stays", async () => {
  const kept = new Map();
  const before = globalThis.localStorage;
  globalThis.localStorage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => void kept.set(key, value) };
  try {
    const { sahneTercihi, sahneTercihiYaz } = await import("../public/games/tc-sim/ekran/sahne.js");
    sahneTercihiYaz("resim");
    assert.equal(sahneTercihi(), "resim");
    const [mark] = [...kept.keys()].filter((key) => key.endsWith(".secildi"));
    kept.delete(mark);
    assert.equal(kept.get(mark.slice(0, -".secildi".length)), "resim", "the old key keeps its name and its value");
    assert.equal(sahneTercihi(), "oto");
  } finally {
    globalThis.localStorage = before;
  }
});
