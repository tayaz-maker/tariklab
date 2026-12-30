// Check the targets against actual street data, including locked rooms and the waterline.
import test from "node:test";
import assert from "node:assert/strict";
import { createWorld } from "../sim/create.ts";
import { gec } from "../sim/gecis.ts";
import { wayTo } from "../sim/path.ts";
import { noktalar } from "../sim/street/isaret.ts";
import { SEMTLER, kapilarOf, semtiGetir } from "../world/areas/index.ts";
import { BUILDINGS, FIRST, H, HERE, W, homeOfTier, isHome, isOpen } from "../world/district.ts";
import { CH, CW, styleOf } from "../render/buildings.ts";
import { behindWalker } from "../render/durak.ts";
import { DIKILI, LEVHA } from "../render/yer.ts";
import { wordWidth } from "../render/font.ts";
import { signDepth } from "../render/outdoors.ts";
import { BOTTOM, TOP, binaTuru, buildingTarget, groupOf, mapTarget, places, reachable } from "../ui/citymap.ts";
import { mapMarks, refreshMap, streetNameTop } from "../ui/marks.ts";
import { beginMap, fit, mapHit, overlaps, type Bounds } from "../ui/map-layout.ts";

await Promise.all(SEMTLER.map(({ id }) => semtiGetir(id)));
const worldAt = (id: string) => {
  const w = createWorld(11);
  if (id !== FIRST) gec(w, id);
  const { x, y } = kapilarOf(id)[0];
  Object.assign(w.player, { x, y });
  return w;
};

test("maps include the whole shore, spires and district artwork without expanding the street grid", () => {
  assert.deepEqual([W, H], [120, 36]);
  for (const { id } of SEMTLER) {
    worldAt(id);
    const look = HERE.look;
    if (!look) continue;
    for (const d of look.decor) {
      const q = look.resimler?.[d.k];
      if (!q) continue;
      assert.ok(d.y * CH + q.oy + q.h <= (H + BOTTOM) * CH && d.y * CH + q.oy >= -TOP * CH, id + d.k);
      assert.ok(d.x * CW + q.ox >= -6 * CW && d.x * CW + q.ox + q.w <= (W + 6) * CW, id + d.k);
    }
    for (const b of BUILDINGS) {
      const name = styleOf(b.id).anit;
      if (name) assert.ok((b.y1 + TOP) * CH >= (look.resimler?.[name]?.h ?? 0), b.id);
    }
  }
});

test("every map name points to a reachable entrance, not the inside of a locked flat", () => {
  for (const { id } of SEMTLER) {
    const w = worldAt(id), p = w.player, own = homeOfTier(p.home.tier);
    for (const b of BUILDINGS) {
      const target = buildingTarget(b, own), q = reachable(w, target);
      assert.ok(q && isOpen(Math.floor(q.x), Math.floor(q.y)), b.id);
      assert.ok((q.x === p.x && q.y === p.y) || wayTo(p.x, p.y, q.x, q.y).length, b.id);
      if (b.door) {
        const at = b.gizli || (isHome(b.id) && b.id !== own) ? b.door.out : b.door.in;
        assert.deepEqual([q.x, q.y], at.map((a) => a + 0.5), b.id);
      }
      const type = binaTuru(b);
      if (b.residential || isHome(b.id)) assert.equal(type.tur, "ev", b.id);
      if (/kilise|kościół|cerkiew|sinagog|katedra|sanktuarium|şapel/i.test(b.name)) assert.equal(type.tur, "kultur", b.id);
      if (/Anaokulu|Lisesi|SGH Varşova|Yabancılar Dairesi/.test(b.name)) assert.equal(type.tur, "resmi", b.id);
      if (b.id === "gaz.hava") assert.equal(type.ikon, "ucak");
    }
  }
  const w = worldAt("kadikoy");
  const q = reachable(w, { x: 2.5, y: 16.5 });
  assert.ok(q && wayTo(w.player.x, w.player.y, q.x, q.y).length);
});

test("street names clear the ferry shelter, tea garden tree, M1 and tram boards and the market entrance", () => {
  // Obstruction bounds in street coordinates, including the tops of the trees and signs.
  const obstacles: [string, string, number, number, number, number][] = [
    [FIRST, "SOKKUM", 40.5, 5.45, 44.95, 9.5],
    [FIRST, "AMAĞACI", 109, 18.5, 111.95, 22.8],
    ["zoliborz", "KRASIŃSKIEGO", 61.1, 4.1, 63.9, 8.6],
    ["staremiasto", "STAREGO MIASTA", 50.25, 9, 51.9, 10.15],
  ];
  for (const [id, word, left, top, right, bottom] of obstacles) {
    worldAt(id);
    const names = HERE.look?.levhalar ?? LEVHA, a = names.findIndex((text) => text.includes(word));
    const d = (HERE.look?.decor ?? DIKILI).find((q) => q.k === "levha" && (q.a ?? 0) === a)!;
    const half = Math.max(...names[a].map((line) => wordWidth(line))) / (2 * CW);
    assert.ok(d.x + half < left || d.x - half > right || d.y - 17 / CH < top || d.y - 40 / CH > bottom, word);
  }
});

test("the two layers of Narbutta leave the walker visible without moving other scenery", () => {
  worldAt("mokotow");
  const look = HERE.look!, a = look.levhalar!.findIndex(([, name]) => name === "LUDWIKA NARBUTTA");
  for (const kind of ["levha", "msi" + a]) {
    const d = look.decor.find((q) => q.k === kind && (kind !== "levha" || q.a === a))!;
    const r = look.resimler!["msi" + a], dx = d.x * CW + r.ox, depth = d.y * CH;
    assert.ok(dx + r.w < 69.1 * CW);
    assert.ok(signDepth(kind, depth, dx, r.w, [d.x * CW, depth - 17]) < depth - 17);
    assert.equal(signDepth(kind, depth, dx, r.w), depth);
    assert.equal(signDepth(kind, depth, dx, r.w, [0, depth - 17]), depth);
  }
  assert.equal(signDepth("tree", 30, 0, 50, [20, 26]), 30);
});

test("crowded map labels and adjacent transit signs stay distinct and tappable after scrolling and scaling", () => {
  for (const { id } of SEMTLER) {
    const w = worldAt(id);
    for (const scale of [1, 1.5, 2]) {
      const cv = { width: 1584 * scale, height: 414 * scale, getBoundingClientRect: () => ({ left: -481, top: 47, width: 1584, height: 414 }) } as HTMLCanvasElement;
      const hit = beginMap(cv), areas: Bounds[] = [];
      const insert = (target: Bounds, to: { x: number; y: number }) => {
        const r = fit(areas, cv.width, cv.height, target);
        assert.ok(r && r.x >= r.rx && r.x + r.rx <= cv.width && r.y >= r.ry && r.y + r.ry <= cv.height, id);
        assert.ok(!areas.some((a) => overlaps(a, r)), id);
        areas.push(r);
        hit.push({ ...r, to });
        assert.deepEqual(mapHit(cv, r.x / scale - 481, r.y / scale + 47), to);
      };
      for (const q of noktalar(w)) insert({ x: (q.x + 6) * 12 * scale, y: (q.y + TOP) * 9 * scale, rx: 20 * scale, ry: 18 * scale }, q);
      for (const b of BUILDINGS) insert({ x: (b.x0 + 6) * 12 * scale, y: (b.y1 + TOP) * 9 * scale, rx: (16 + b.name.length * 4) * scale, ry: 11 * scale }, buildingTarget(b, homeOfTier(w.player.home.tier)));
      insert({ x: cv.width - 2, y: 0, rx: 100, ry: 12 }, { x: 112, y: 18 });
      beginMap(cv);
      assert.equal(mapHit(cv, 0, 100), undefined);
    }
  }
});

test("a shifted stop name wins over the street below it and becomes the mini-map destination", () => {
  const w = worldAt("mokotow");
  const cv = { width: 3168, height: 828, getBoundingClientRect: () => ({ left: -200, top: 32, width: 1584, height: 414 }) } as HTMLCanvasElement;
  const old = Object.getOwnPropertyDescriptor(globalThis, "window");
  try {
    Object.defineProperty(globalThis, "window", { configurable: true, value: { devicePixelRatio: 2 } });
    const to = { x: 45.5, y: 9.5, act: true };
    beginMap(cv).push({ x: 1180, y: 185, rx: 120, ry: 20, to });
    assert.deepEqual(mapTarget(cv, w, 390, 124.5, 12), to);
    assert.deepEqual(mapMarks(w, null, to).find((q) => q.goal), { x: to.x, y: to.y, col: "#ffc93f", goal: true });
    w.player.errand = { to: "unloaded" } as typeof w.player.errand;
    assert.doesNotThrow(() => mapMarks(w, null));
  } finally {
    if (old) Object.defineProperty(globalThis, "window", old);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("map buttons put the player's flat first and never file the tram under a landmark in its name", () => {
  const w = worldAt(FIRST);
  assert.equal(groupOf(places(w).find((q) => q.name === "Evin")!), "");
  for (const { id } of SEMTLER) {
    const list = places(worldAt(id));
    assert.equal(new Set(list.map((q) => q.id)).size, list.length, id);
    for (const q of list) {
      if (q.id.endsWith("-tramvay")) assert.equal(groupOf(q), "resmi", q.name);
      if (q.id.endsWith("-ibadet")) assert.equal(groupOf(q), "kultur", q.name);
    }
  }
});

test("a district switch refreshes the mini-map before the next timed HUD update", () => {
  const w = worldAt("kadikoy"), previous = HERE.n;
  assert.equal(refreshMap(previous, 16), false);
  gec(w, "mokotow");
  assert.equal(refreshMap(previous, 16), true);
  assert.equal(refreshMap(HERE.n, 16), false);
  assert.equal(refreshMap(HERE.n, 121), true);
});

test("the Rakowiecka stop and the SGH street title leave the walker visible on a rotated phone", () => {
  assert.ok(behindWalker(46.55 * CW, 14.5 * CH, 44, [46.36 * CW, 13.64 * CH]));
  assert.ok(!behindWalker(46.55 * CW, 14.5 * CH, 44, [51 * CW, 13.64 * CH]));
  assert.ok(!behindWalker(46.55 * CW, 14.5 * CH, 44));
  assert.ok(streetNameTop(258, 568, 25) > 320);
  assert.equal(streetNameTop(132, 632, 25), 144);
  assert.equal(streetNameTop(0, 320, 25), 0);
});
