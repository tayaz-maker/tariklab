import { test } from "node:test";
import assert from "node:assert/strict";
import { gelisleriIzle, murekkep } from "../public/games/fetret/arayuz/kabartma/fetih.js";

test("a siege preserves its approach across updates and a reload does not replay the capture", () => {
  const izle = gelisleriIzle();
  const yer = { a: { x: 0, y: 0 }, b: { x: 2, y: 3 } };
  const s = { konum: "a", yuruyus: { nereden: "a", hedef: "b" } };
  const d = { gun: 4, sehzadeler: { mehmed: s }, kusatmalar: {} };
  const eski = { a: "mehmed", b: "isa" };
  assert.deepEqual(izle(d, eski, yer), {});
  s.yuruyus = null;
  s.konum = "b";
  d.kusatmalar.b = { kim: "mehmed" };
  for (; d.gun < 146; d.gun += 7) assert.deepEqual(izle(d, eski, yer), {});
  delete d.kusatmalar.b;
  const yeni = { ...eski, b: "mehmed" };
  assert.deepEqual(izle(d, yeni, yer), { b: { x: 2, y: 3, nereden: "a" } });
  assert.deepEqual(izle(d, yeni, yer), {});
  d.gun = 0;
  assert.deepEqual(izle(d, eski, yer), {});
  assert.equal(izle(d, yeni, yer).b.nereden, null);
});

test("ink travels from the shared edge or city and reaches all disconnected pieces", () => {
  const yer = { x: 3, y: 4, nereden: "a" };
  const sinir = [{ a: "b", b: "a" }];
  const yol = [[[0, 0], [0, 100]]];
  const halkalar = [...yol, [[300, 400]]];
  const { cx, cy, r } = murekkep(yer, "b", sinir, yol, halkalar);
  assert.deepEqual([cx, cy], [0, 4]);
  assert.ok(r > Math.hypot(30, 36));
  const yedek = murekkep(yer, "b", [], [], halkalar);
  assert.deepEqual([yedek.cx, yedek.cy], [3, 4]);
});

