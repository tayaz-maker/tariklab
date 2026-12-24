// Apartman's 3D estate map: pure layout / anchor / settings logic, and how the
// desk mounts it. The WebGL scene itself is exercised in a real browser (see the
// QA notes in docs/WEB_APP_SYNC_LEDGER.md); these tests pin the rules it draws from.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  BLOCK,
  DEFAULT_PREFS,
  PREF_KEY,
  SYSTEM_IDS,
  conditionBand,
  estateLayout,
  issueAnchors,
  lowerQuality,
  patience,
  qualitySettings,
  readPrefs,
  residentFlats,
  resolveQuality,
  startMode,
  writePrefs,
} from "../public/games/apartman/map3d.js";
import { RESIDENTS, SYSTEMS } from "../public/games/next-wave/apartman-data.js";

const app = readFileSync(new URL("../public/games/apartman/app.js", import.meta.url), "utf8");
const map = readFileSync(new URL("../public/games/apartman/map3d.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../public/games/apartman/style.css", import.meta.url), "utf8");

const memoryStorage = (initial = {}) => {
  const data = { ...initial };
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => (data[k] = String(v)), data };
};

test("a block holds the game's 16 units: 8 storeys of 2 flats", () => {
  assert.equal(BLOCK.floors * 2, 16);
  assert.equal(BLOCK.height, BLOCK.floors * BLOCK.floorHeight);
});

test("the estate has exactly as many blocks as the chosen scale, in two facing rows that never overlap", () => {
  for (const n of [2, 4, 10]) {
    const layout = estateLayout(n);
    assert.equal(layout.blocks.length, n);
    assert.deepEqual(layout.blocks.map((b) => b.id), [..."ABCDEFGHIJ"].slice(0, n));
    const north = layout.blocks.filter((b) => b.z < 0);
    const south = layout.blocks.filter((b) => b.z > 0);
    assert.equal(north.length + south.length, n);
    assert.ok(north.every((b) => b.rot === 0) && south.every((b) => b.rot === Math.PI), "rows face the courtyard");
    for (const row of [north, south]) {
      const xs = row.map((b) => b.x).sort((a, b) => a - b);
      for (let i = 1; i < xs.length; i += 1) assert.ok(xs[i] - xs[i - 1] >= BLOCK.width + 4, "blocks too close");
    }
    // the courtyard between the rows stays clear
    for (const b of layout.blocks) assert.ok(Math.abs(b.z) - BLOCK.depth / 2 >= BLOCK.court / 2 - 0.01);
    // every simulated system has a place on the map
    for (const id of SYSTEM_IDS) assert.ok(Array.isArray(layout.anchors[id]), `${id} has no anchor`);
    const e = layout.extent;
    for (const b of layout.blocks) assert.ok(b.x - BLOCK.width / 2 >= e.minX && b.x + BLOCK.width / 2 <= e.maxX);
  }
});

test("map systems are exactly the systems the simulation tracks", () => {
  assert.deepEqual([...SYSTEM_IDS].sort(), SYSTEMS.map((s) => s.id).sort());
});

test("every named resident gets their own flat in Blok A, on their own floor", () => {
  const flats = residentFlats(RESIDENTS);
  const keys = flats.map((f) => `${f.block}:${f.floor}:${f.flat}`);
  assert.equal(new Set(keys).size, keys.length, "two residents share a flat");
  assert.equal(flats.length, RESIDENTS.length);
  for (const flat of flats) {
    const resident = RESIDENTS.find((r) => r.id === flat.id);
    assert.equal(flat.floor, resident.floor);
    assert.equal(flat.block, 0);
    assert.ok(flat.floor >= 0 && flat.floor < BLOCK.floors);
  }
});

test("issue pins sit over their system, else at the involved resident's flat, else in the courtyard; shared spots stack", () => {
  const layout = estateLayout(2);
  const issues = [
    { id: "a", system: "asansor", severity: 3 },
    { id: "b", system: "asansor", severity: 1 },
    { id: "c", system: null, parties: ["r6"] },
    { id: "d", system: null },
  ];
  const [a, b, c, d] = issueAnchors(issues, RESIDENTS, layout);
  assert.deepEqual(a.pos, layout.anchors.asansor);
  assert.equal(b.pos[0], a.pos[0]);
  assert.ok(b.pos[1] > a.pos[1], "second pin on the same system stacks above the first");
  assert.equal(c.key, "flat:r6");
  const r6 = RESIDENTS.find((r) => r.id === "r6");
  assert.ok(Math.abs(c.pos[1] - (r6.floor * BLOCK.floorHeight + 1.6)) < 0.01, "pin at the resident's floor");
  assert.equal(d.key, "court");
});

test("condition bands match the game's wear thresholds", () => {
  assert.equal(conditionBand(72), "good");
  assert.equal(conditionBand(60), "good");
  assert.equal(conditionBand(52), "fair");
  assert.equal(conditionBand(44), "bad");
});

test("map settings: defaults, saved values, invalid values ignored, reduced motion respected", () => {
  assert.deepEqual(readPrefs(memoryStorage()), { ...DEFAULT_PREFS });
  assert.equal(readPrefs(memoryStorage(), { reducedMotion: true }).animate, false);
  const store = memoryStorage({ [PREF_KEY]: JSON.stringify({ mode: "plan", quality: "ultra", fps: 144, time: "day", shadows: false, labels: "yes" }) });
  const prefs = readPrefs(store);
  assert.equal(prefs.mode, "plan");
  assert.equal(prefs.quality, "auto");
  assert.equal(prefs.fps, 60);
  assert.equal(prefs.time, "day");
  assert.equal(prefs.shadows, false);
  assert.equal(prefs.labels, true);
  assert.equal(readPrefs(memoryStorage({ [PREF_KEY]: "{broken" })).mode, "3d");
  assert.equal(writePrefs(store, { ...prefs, time: "night" }), true);
  assert.equal(readPrefs(store).time, "night");
  assert.equal(writePrefs({ setItem() { throw new Error("quota"); } }, prefs), false);
  assert.equal(readPrefs(null).mode, "3d");
  // No graphics card: the plan first, 3D for whoever asks for it, and that wish is remembered.
  assert.equal(startMode(readPrefs(null), { software: true }), "plan");
  assert.equal(startMode(readPrefs(null), {}), "3d");
  assert.equal(startMode(readPrefs(memoryStorage({ [PREF_KEY]: '{"mode":"3d","anyway":true}' })), { software: true }), "3d");
  assert.equal(startMode(readPrefs(memoryStorage({ [PREF_KEY]: '{"mode":"plan"}' })), {}), "plan");
});

test("automatic quality starts from the device and only ever steps down", () => {
  assert.equal(resolveQuality("high", { mobile: true, cores: 2 }), "high", "an explicit choice wins");
  assert.equal(resolveQuality("auto", { mobile: true, cores: 4, memory: 3 }), "low");
  assert.equal(resolveQuality("auto", { cores: 8, memory: 8 }), "high");
  assert.equal(resolveQuality("auto", { cores: 4, memory: 8 }), "medium");
  assert.equal(resolveQuality("auto", { cores: 16, memory: 32, software: true }), "low", "no graphics card, however many cores");
  assert.equal(resolveQuality("high", { software: true }), "high", "an explicit choice still wins");
  assert.equal(patience(30), 3, "a slow second alone changes nothing");
  assert.equal(patience(2), 1, "a page that hangs is helped at once");
  assert.equal(lowerQuality("high"), "medium");
  assert.equal(lowerQuality("medium"), "low");
  assert.equal(lowerQuality("low"), "low");
  const low = qualitySettings("low", 3);
  const high = qualitySettings("high", 3);
  assert.equal(low.shadowSize, 0);
  assert.equal(low.pixelRatio, 1);
  assert.equal(high.pixelRatio, 2, "pixel ratio is capped");
  assert.equal(qualitySettings("high", 1).pixelRatio, 1, "never above the screen's own ratio");
});

test("the desk mounts one persistent map into its slot and keeps the 2D plan as fallback", () => {
  assert.match(app, /import \{ createEstateMap \} from "\.\/map3d\.js";/);
  assert.match(app, /<div data-map-slot><\/div>/);
  assert.match(app, /estateMap \|\|= createEstateMap\(/, "the map is created once, not per redraw");
  assert.match(app, /slot\.replaceWith\(estateMap\.el\)/);
  assert.match(app, /import \{ createPlan \} from "\.\/plan2d\.js";/);
  assert.match(app, /plan: \(hooks\) => createPlan\(\{ \.\.\.hooks, L, baslik, adlar: E\.SISTEM \}\)/);
  assert.match(map, /if \(!is3d\) drawPlan\(\);/, "without WebGL, or by choice, the 2D plan is drawn");
  assert.match(map, /if \(!planView\) \{/, "the plan is made once, not per redraw");
  assert.match(app, /mapSession\.act\(`focus:\$\{id\}`\)/, "map pins focus the issue through the game's own action");
  assert.match(css, /\.estate-canvas \{[^}]*touch-action: none/);
});
