import test from "node:test";
import assert from "node:assert/strict";
import { minuteOf } from "../core/time.ts";
import { Pix } from "../render/pix.ts";
import { FACE, faceCanvas, faceLook, portrait } from "../render/folk.ts";
import { createWorld } from "../sim/create.ts";
import { unOf } from "../sim/street/fame.ts";
import { TEZGAH } from "../sim/play/el.ts";
import { RESSAM } from "../ui/play/el.ts";
import { balkonPage } from "../ui/street/fame.ts";
import { journeyScene } from "../ui/street/gecit.ts";

test("the host driving you and the person commenting on your picture keep their dialogue face", (t) => {
  const w = createWorld(500), n = w.npcs[0], expected = faceLook(n.id, n.look);
  w.yolda = { to: "kadikoy", how: `misafir:${n.id}`, at: minuteOf(w) + 20, kapi: 0 };
  const trip = journeyScene(w, "guest");
  assert.deepEqual(trip.q.o, expected);
  assert.deepEqual(trip.q.ben, w.player.look);
  const heads: string[] = [];
  t.mock.method(Pix.prototype, "canvas", function (this: Pix) {
    if (this.w === FACE) heads.push(this.d.join(","));
    return { toDataURL: () => "pixel" };
  });
  unOf(w).as.push({ id: 1, k: "cay", ton: 0, m: minuteOf(w) - 40, q: 1, n: 1, y: [[n.id, 0, 0]] });
  balkonPage(w, () => "", () => "");
  assert.ok(heads.includes(portrait(expected, "glad").d.join(",")));
});

test("reduced motion keeps the live terminal bright and the stirring spoon at rest", () => {
  const noop = (): void => {};
  const frame = (id: "kablo" | "ates", t: number) => {
    const boxes: string[] = [];
    const ctx = {
      fillStyle: "", beginPath: noop, stroke: noop, moveTo: noop, lineTo: noop, bezierCurveTo: noop,
      fillRect(x: number, y: number, w: number, h: number) {
        if ((id === "kablo" && x === 9 && w === 10) || (id === "ates" && this.fillStyle === "#c98a5a")) {
          boxes.push([this.fillStyle, x, y, w, h].join());
        }
      },
    };
    const s = TEZGAH[id].kur(32, 1, 0);
    if ("kasik" in s) s.kasik = [[0, 1]];
    s.t = t;
    RESSAM[id].ciz(ctx as unknown as CanvasRenderingContext2D, s as never, true);
    assert.ok(boxes.length);
    return boxes;
  };
  for (const id of ["kablo", "ates"] as const) {
    const first = frame(id, 0);
    for (const t of [0.25, 0.65]) assert.deepEqual(frame(id, t), first);
  }
});

test("the mirror and windscreen reuse portraits without merging two neighbours or expressions", (t) => {
  const look = createWorld(501).npcs[0].look;
  t.mock.method(Pix.prototype, "canvas", () => ({ dataset: {} }));
  const a = faceLook("west", look), b = faceLook("east", look);
  const open = faceCanvas(a);
  assert.equal(faceCanvas({ ...a }), open);
  assert.notEqual(faceCanvas(b), open);
  assert.notEqual(faceCanvas(a, "glad"), open);
  assert.notEqual(faceCanvas(a, "calm", 0, true), open);
  assert.equal(faceCanvas(a), open);
});
