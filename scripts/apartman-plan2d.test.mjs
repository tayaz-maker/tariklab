// Apartman's 2D map: the site plan as pure markup, how it lies in its frame and where the plates hang.
// What a hand does to it is checked in a real browser by scripts/apartman-plan-browser.mjs.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { planAlani, planAyir, planCiz, planNoktalari, planOturt } from "../public/games/apartman/plan2d.js";
import { estateLayout, SYSTEM_IDS } from "../public/games/apartman/map3d.js";
import * as motor from "../public/games/apartman/motor.js";

const css = readFileSync(new URL("../public/games/apartman/style.css", import.meta.url), "utf8");
const source = readFileSync(new URL("../public/games/apartman/plan2d.js", import.meta.url), "utf8");
const save = (blok = 2, degis = {}) => {
  const s = motor.kur(motor.create("apartman"), { tohum: 7, bina: "Daramcık", blok });
  s.site = { ...s.site, blocks: blok };
  for (const [id, v] of Object.entries(degis)) s.building.parts.find((p) => p.id === id).condition = v;
  return s;
};
const system = (svg, id) => svg.match(new RegExp(`<g class="p-sistem (\\w+) " data-sistem="${id}">`))?.[1];

test("the plan has every block of the estate, under its letter and its own name", () => {
  for (const n of [2, 4, 10]) {
    const svg = planCiz(save(n));
    assert.equal([...svg.matchAll(/data-blok="/g)].length, n);
    assert.equal([...svg.matchAll(/class="p-ad"/g)].length, n);
    assert.match(svg, />Daramcık<\/text>/);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
  }
});

test("each of the eight systems is on the plan once and wears the colour of its condition", () => {
  const svg = planCiz(save(2, { cati: 31, su: 44, elektrik: 52, isitma: 60, asansor: 90, temizlik: 12, guvenlik: 45, otopark: 59 }));
  const expected = { cati: "bad", su: "bad", elektrik: "fair", isitma: "good", asansor: "good", temizlik: "bad", guvenlik: "fair", otopark: "fair" };
  for (const id of SYSTEM_IDS) {
    assert.equal([...svg.matchAll(new RegExp(`data-sistem="${id}"`, "g"))].length, 1, id);
    assert.equal(system(svg, id), expected[id], id);
  }
});

test("trouble shows on the thing itself: a tarp on the roof, water under the tank, bags by the bins", () => {
  const good = planCiz(save(2, { cati: 80, su: 80, temizlik: 90 }));
  const bad = planCiz(save(2, { cati: 20, su: 20, temizlik: 10 }));
  for (const mark of ["p-branda", "p-birikinti", "p-torba"]) {
    assert.ok(!good.includes(`class="${mark}`), mark);
    assert.ok(bad.includes(`class="${mark}`), mark);
  }
});

test("what decisions left standing is on the 2D plan too", () => {
  const s = save();
  s.week = 6;
  const once = planCiz(s);
  s.apt.iz = { iskele: 5, gunes: 5, kedievi: 5, kale: 5, dolap: 5, kamera: 5, sarj: 5, aski: 5 };
  const sonra = planCiz(s);
  for (const mark of ["p-iskele", "p-gunes", "p-kedi", "p-kale", "p-dolap", "p-gorus", "p-sarj", "p-hali"]) {
    assert.ok(!once.includes(`class="${mark}"`), mark);
    assert.ok(sonra.includes(`class="${mark}"`), mark);
  }
});

test("the same save gives the same drawing, and a sign of the player's own cannot break it", () => {
  assert.equal(planCiz(save(4)), planCiz(save(4)));
  const svg = planCiz(save(), { bina: '<b onclick="x">' });
  assert.ok(!svg.includes("<b "));
  assert.ok(svg.includes("&lt;b onclick=&quot;x&quot;&gt;"));
});

test("the whole estate fits its frame; one that is too long begins at Blok A", () => {
  const free = { ust: 70, alt: 66 };
  for (const [n, w, h] of [[2, 798, 603], [4, 798, 603], [10, 1400, 800], [2, 1210, 700]]) {
    const layout = estateLayout(n);
    const e = layout.extent;
    const k = planOturt(layout, w, h, free);
    assert.ok((e.maxX - e.minX) * k.s <= w && (e.maxZ - e.minZ) * k.s <= h - free.ust - free.alt, `${n} blocks in ${w}x${h}`);
  }
  const uzun = estateLayout(10);
  const k = planOturt(uzun, 390, 500);
  const a = uzun.blocks[0];
  const x = (a.x - k.x) * k.s + 195;
  assert.ok(k.s >= 3.7 && x > 0 && x < 390, "Blok A is in the frame of a phone");
});

test("everything the plan points at lies on the sheet and inside the walls", () => {
  for (const n of [2, 4, 10]) {
    const layout = estateLayout(n);
    const s = planAlani(layout);
    for (const [id, [x, z]] of Object.entries(planNoktalari(layout))) {
      assert.ok(x > layout.extent.minX && x < layout.extent.maxX + 1.5 && z > layout.extent.minZ && z < layout.extent.maxZ, id);
      assert.ok(x > s.x && z > s.z && x < s.x + s.w && z < s.z + s.d, id);
    }
  }
});

test("plates never lie on each other, on the buttons or outside the frame", () => {
  const frame = { w: 390, h: 228, ust: 50, engeller: [[12, 178, 184, 216], [350, 180, 382, 220]] };
  // the worst case a phone has: everything wants the same corner
  const plates = Array.from({ length: 9 }, (_, i) => ({ x: 40 + i * 3, y: 200 - i * 2, w: i % 3 ? 56 : 92, h: i % 3 ? 28 : 36 }));
  const placed = planAyir(plates, frame);
  const box = (k) => [k.x - k.w / 2, k.y - k.h / 2, k.x + k.w / 2, k.y + k.h / 2];
  const overlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  placed.forEach((k, i) => {
    const b = box(k);
    assert.ok(b[0] >= 0 && b[1] >= frame.ust && b[2] <= frame.w && b[3] <= frame.h, `plate ${i} is in the frame`);
    for (const e of frame.engeller) assert.ok(!overlap(b, e), `plate ${i} leaves the buttons free`);
    for (const o of placed.slice(0, i)) assert.ok(!overlap(b, box(o)), `plate ${i} hides another`);
  });
  const full = planAyir(Array.from({ length: 30 }, () => ({ x: 100, y: 100, w: 80, h: 40, feda: true })), { w: 300, h: 150 });
  assert.ok(full.some((k) => k.sigmadi) && full.some((k) => !k.sigmadi), "a full frame says which plates found no room");
  const alone = planAyir([{ x: 200, y: 120, w: 60, h: 30 }], frame)[0];
  assert.deepEqual([alone.x, alone.y], [200, 120], "a plate that is in nobody's way stays where it asked to be");
});

test("the plan stays light: few nodes, no filters, nothing that moves by itself", () => {
  for (const [n, most] of [[2, 900], [4, 1200], [10, 2000]]) {
    const nodes = [...planCiz(save(n, { temizlik: 5, cati: 5 })).matchAll(/<[a-z]/g)].length;
    assert.ok(nodes < most, `${n} blocks: ${nodes} nodes`);
  }
  assert.doesNotMatch(source, /<filter|<animate|setInterval/);
  const rules = css.split("\n").filter((line) => /\.(p|plan)-/.test(line)).join("\n");
  assert.doesNotMatch(rules, /animation:|filter:|mix-blend/);
});
