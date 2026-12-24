// The country: forty-two provinces that look like land, not like stripes, with
// one shared border between neighbours. Generator and outline checks, no canvas.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { generateWorld, hopsFrom, IL_COUNT, GRID_W, GRID_H, WORLD_W, WORLD_H, SEA, LAKE, SPECIALS } from "../public/games/hanedanian/world.js";
import { buildGeometry } from "../public/games/hanedanian/geometry.js";
import { TAMGAS, HOUSE_COLORS } from "../public/games/hanedanian/tamga.js";
import { LAND, PLACES, RIVALS } from "../public/games/hanedanian/rules.js";
import tr from "../public/games/hanedanian/text-tr.js";
import en from "../public/games/hanedanian/text-en.js";
import pl from "../public/games/hanedanian/text-pl.js";

const SEEDS = ["TL-A", "TL-B", "TL-YAZHISAR", "TL-1", "TL-2", "TL-3", "X", "ışık", "TL-MAP-9", "TL-MAP-10", "TL-MAP-11", "TL-MAP-12"];
const digest = (world) => {
  const h = createHash("sha256");
  h.update(world.label);
  h.update(JSON.stringify(world.ils.map((il) => [il.name, il.terrain, il.special, il.neighbors, Math.round(il.x), Math.round(il.y)])));
  return h.digest("hex").slice(0, 16);
};

test("the same code always gives the same country, another code another one", () => {
  const fresh = (seed) => digest(generateWorld(seed));
  assert.equal(fresh("TL-A"), fresh("TL-A"));
  assert.equal(new Set(SEEDS.map(fresh)).size, SEEDS.length);
});

test("every country has 42 joined provinces, seats with room to grow and all nine places", () => {
  for (const seed of SEEDS) {
    const world = generateWorld(seed);
    assert.equal(world.ils.length, IL_COUNT, seed);
    assert.equal(new Set(world.ils.map((il) => il.name)).size, IL_COUNT, `${seed}: names repeat`);
    assert.ok(hopsFrom(world, 0).every((steps) => Number.isFinite(steps)), `${seed}: a province cannot be reached`);
    for (const il of world.ils) {
      assert.ok(Object.hasOwn(LAND, il.terrain), il.terrain);
      assert.ok(il.neighbors.length > 0, `${seed}: ${il.name} is cut off`);
      for (const n of il.neighbors) assert.ok(world.ils[n].neighbors.includes(il.id), "borders are mutual");
    }
    assert.deepEqual(world.ils.map((il) => il.special).filter(Boolean).sort(), Object.keys(SPECIALS).sort(), seed);
    assert.deepEqual(Object.keys(PLACES).sort(), Object.keys(SPECIALS).sort());
    assert.equal(world.ils[world.centre].special, "otag");
    assert.equal(world.capitals.length, 8);
    assert.equal(new Set([...world.capitals, ...world.second]).size, 16, `${seed}: seats overlap`);
    assert.ok(RIVALS.length >= world.capitals.length - 1);
    const taken = new Set([...world.capitals, ...world.second]);
    const room = new Set([world.capitals[0], world.second[0]].flatMap((id) => world.ils[id].neighbors).filter((n) => !taken.has(n)));
    assert.ok(room.size >= 3, `${seed}: the player starts with only ${room.size} free neighbours`);
  }
});

test("the ten names are in every country, each where it belongs", () => {
  const holds = { yayla: "Domalan", damar: "Yaraklı", sedir: "Dalıyarak", ocak: "Götaltı", han: "Amcıklı", gecit: "Sokkum", kule: "Yarakaltı", divan: "Otuzbirler" };
  for (const seed of SEEDS) {
    const world = generateWorld(seed),
      named = (name) => world.ils.filter((il) => il.name === name);
    for (const [special, name] of Object.entries(holds)) assert.equal(world.ils.find((il) => il.special === special).name, name, `${seed}: ${special}`);
    for (const [name, terrain] of [["Döllük", "ova"], ["Daramcık", "kiyi"]]) {
      assert.equal(named(name).length, 1, `${seed}: ${name}`);
      assert.equal(named(name)[0].terrain, terrain);
      assert.ok(!world.capitals.includes(named(name)[0].id));
    }
    for (const [lang, text] of Object.entries({ tr, en, pl })) for (const [special, name] of Object.entries(holds)) assert.ok(text.places[special].n.includes(name), `${lang}: ${special}`);
  }
});

test("a running game keeps its country: names may change, land, seats and borders may not", () => {
  const land = (world) => {
    const ground = world.ils.map((il) => [il.terrain, il.special, il.neighbors, Math.round(il.x), Math.round(il.y)]);
    return createHash("sha256").update(world.label).update(JSON.stringify([ground, world.capitals, world.second, world.centre])).digest("hex").slice(0, 16);
  };
  // Taken before the names were added. A save holds only its seed; another value here moves the towns of every running game.
  for (const [seed, expected] of [["TL-YAZHISAR", "5033bf3ebf42771a"], ["TL-A", "ea57990f5b5204aa"], ["TL-1", "64bf0fabe011057c"], ["ışık", "cdd62771e588d379"]]) assert.equal(land(generateWorld(seed)), expected, seed);
});

test("terrain runs the same in both directions: the old vertical stripes cannot come back", () => {
  let across = 0,
    down = 0,
    count = 0;
  for (const seed of SEEDS) {
    const { height, label } = generateWorld(seed);
    for (let y = 0; y + 6 < GRID_H; y += 3)
      for (let x = 0; x + 6 < GRID_W; x += 3) {
        const c = y * GRID_W + x;
        if ([c, c + 6, c + 6 * GRID_W].some((k) => label[k] === SEA || label[k] === LAKE)) continue;
        across += Math.abs(height[c] - height[c + 6]);
        down += Math.abs(height[c] - height[c + 6 * GRID_W]);
        count++;
      }
  }
  assert.ok(count > 20000, "enough land to compare");
  const ratio = across / down;
  assert.ok(ratio > 0.8 && ratio < 1.25, `height changes ${ratio.toFixed(2)} times as fast across as down`);
});

test("each province is one closed outline and neighbours share the very same border line", () => {
  for (const seed of SEEDS.slice(0, 5)) {
    const world = generateWorld(seed),
      geo = buildGeometry(world);
    assert.equal(geo.rings.length, IL_COUNT);
    geo.rings.forEach((rings, id) => {
      const outer = rings.filter((ring) => ring.length > 12);
      assert.ok(outer.length >= 1, `${seed}: ${world.ils[id].name} has no outline`);
      for (const ring of rings) for (const [x, y] of ring) assert.ok(x >= -4 && y >= -4 && x <= WORLD_W + 4 && y <= WORLD_H + 4, "outline leaves the sheet");
    });
    const xs = geo.rings.flat(2).map((p) => p[0]),
      ys = geo.rings.flat(2).map((p) => p[1]);
    assert.deepEqual(geo.box, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], "the first view needs the true edges of the land");
    const inner = geo.arcs.filter((a) => !a.coast);
    const pairs = new Set(inner.map((a) => [a.left, a.right].sort((p, q) => p - q).join("-")));
    for (const il of world.ils) for (const n of il.neighbors) if (n > il.id) assert.ok(pairs.has(`${il.id + 1}-${n + 1}`), `${seed}: no drawn border between ${il.name} and ${world.ils[n].name}`);
  }
});

test("house marks and colours exist for every rival and stay apart", () => {
  for (const r of RIVALS) {
    assert.ok(Object.hasOwn(TAMGAS, r.tamga), r.tamga);
    assert.match(HOUSE_COLORS[r.hue], /^#[0-9a-f]{6}$/);
  }
  assert.equal(new Set(RIVALS.map((r) => r.hue)).size, RIVALS.length, "two rivals share a colour");
  assert.equal(new Set(RIVALS.map((r) => r.tamga)).size, RIVALS.length, "two rivals share a tamga");
});
