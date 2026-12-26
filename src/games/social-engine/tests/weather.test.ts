import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { TPM, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { moving } from "../sim/people/npc.ts";
import { DOLU } from "../core/genelge.ts";
import { falling, onGround } from "../render/weather.ts";
import { CW } from "../render/buildings.ts";
import { isSheltered } from "../world/map.ts";

/** What people do sitting still out of doors. */
const OUT = new Set(["sit", "tea", "fish", "feed", "watch"]);
const sittingOut = (w: World): Npc[] => w.npcs.filter((n) => n.hidden === null && !moving(n) && OUT.has(n.act.type) && !isSheltered(n.x, n.y));

test("when the rain comes on, nobody sits it out in the open", () => {
  let caught = 0;
  for (const seed of [3, 11, 29, 47]) {
    const w = createWorld(seed);
    // a dry afternoon (day one always starts dry): by three the benches, the terrace and the quay have their people
    while (todOf(minuteOf(w)) !== hm(15)) stepMany(w, TPM);
    assert.notEqual(w.weather.kind, "rain");
    const out = sittingOut(w);
    caught += out.length;
    const m = minuteOf(w);
    w.weather = { kind: "rain", from: m, to: m + 240 };
    // two minutes to gather their things; a word being exchanged is finished first
    stepMany(w, 15 * TPM);
    const still = out.filter((n) => n.hidden === null && !moving(n) && OUT.has(n.act.type) && !isSheltered(n.x, n.y));
    assert.deepEqual(still.map((n) => `${n.id}:${n.act.type}`), [], `seed ${seed}: these sat on in the rain`);
    // and for the rest of the shower nobody new sits down in it
    for (let i = 0; i < 12; i++) {
      stepMany(w, 10 * TPM);
      assert.deepEqual(sittingOut(w).map((n) => `${n.id}:${n.act.type}`), [], `seed ${seed}: sat down in the rain at ${todOf(minuteOf(w))}`);
    }
  }
  assert.ok(caught >= 4, `the test caught people out of doors (${caught})`);
});

// Record the picture pixels, in the same coordinates as the street and the room that has been cut open.
function pixels() {
  const out: [number, number][] = [];
  return { out, fillStyle: "", fillRect(x: number, y: number, w: number, h: number) {
    for (let j = 0; j < h; ++j) for (let i = 0; i < w; ++i) out.push([x + i, y + j]);
  } };
}
const sky = { ix: 1820, iy: 154, aw: 160, ah: 120, t: 700, still: false, raining: true, snowing: false, season: [0, 0, 0, 0] };

test("hail stays on the same cobblestones when the camera pans at the far end of the district", () => {
  const at = (ix: number): string[] => {
    const c = pixels();
    onGround(c, { ...sky, ix, raining: false }, DOLU.den + 10);
    return c.out.filter(([x, y]) => x + ix >= sky.ix + CW && x + ix < sky.ix + sky.aw && y >= 0 && y < sky.ah).map(([x, y]) => [x + ix, y].join()).sort();
  };
  const first = at(sky.ix);
  assert.ok(first.length > 100);
  assert.deepEqual(at(sky.ix + CW), first);
});

for (const snowing of [false, true]) {
  test(`a cutaway lets us look in but keeps the ${snowing ? "snow" : "rain"} outside`, () => {
    const room = { x: 35, y: 32, w: 80, h: 63 }, c = pixels();
    falling(c, { ...sky, snowing }, room);
    assert.ok(c.out.length);
    assert.ok(c.out.every(([x, y]) => x < room.x || y < room.y || x >= room.x + room.w || y >= room.y + room.h));
  });
  test(`reduced motion keeps a still field of ${snowing ? "snow" : "rain"} without hiding the weather`, () => {
    const a = pixels(), b = pixels();
    falling(a, { ...sky, snowing, still: true }, null);
    falling(b, { ...sky, snowing, still: true, t: 2000 }, null);
    assert.ok(a.out.length);
    assert.deepEqual(b.out, a.out);
  });
}
