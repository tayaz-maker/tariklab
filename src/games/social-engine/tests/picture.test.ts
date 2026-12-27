import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dosyalar } from "./kaynak.ts";
import { BUILDINGS, PROPS, REAR } from "../world/map.ts";
import { PEOPLE } from "../world/people.ts";
import { CH, CW, STYLES, beyond, signSpot } from "../render/buildings.ts";
import { BACKDROP } from "../render/renderer.ts";
import { type Dir, FEET, FH, FW, type Pose, figure, portrait } from "../render/folk.ts";
import { isThing } from "../render/things.ts";
import { wordWidth, write } from "../render/font.ts";
import { CLEAR, OUT, Pix } from "../render/pix.ts";

test("every sign is big, on its own building, and touches no other", () => {
  const signs = BUILDINGS.flatMap((b) => {
    const s = signSpot(b, STYLES[b.id]);
    return s ? [{ b, s }] : [];
  });
  assert.ok(signs.length >= 22, `${signs.length} buildings have a sign`);
  for (const { b, s } of signs) {
    assert.ok(s.h >= 13, `${b.id}: the board is ${s.h} pixels tall`);
    assert.ok(s.x >= b.x0 * CW && s.x + s.w <= b.x1 * CW, `${b.id}: the board stays on its own front`);
    assert.ok(s.y >= b.y0 * CH && s.y + s.h <= b.y1 * CH, `${b.id}: the board stays between roof and street`);
  }
  for (const p of signs)
    for (const q of signs) {
      if (p === q) continue;
      const apart = p.s.x + p.s.w + 2 <= q.s.x || q.s.x + q.s.w + 2 <= p.s.x || p.s.y + p.s.h + 2 <= q.s.y || q.s.y + q.s.h + 2 <= p.s.y;
      assert.ok(apart, `${p.b.id} and ${q.b.id} hang clear of each other`);
    }
});

test("every block with flats for sale behind the street stands there with its name over the door", () => {
  const seen = new Set<string>();
  for (const [id, r] of Object.entries(REAR)) {
    const b = BACKDROP.find((q) => q.id === r.at);
    assert.ok(b, `${id} has a house`);
    assert.ok(!seen.has(r.at), `${id} has it to itself`);
    seen.add(r.at);
    const st = beyond(b, 7),
      s = signSpot(b, st)!;
    assert.equal(st.sign![0], `${r.name.replace(" Apartmanı", "").toLocaleUpperCase("tr")} APT`);
    assert.ok(s.x >= b.x0 * CW && s.x + s.w <= b.x1 * CW, `${id}: the board stays on its own front`);
  }
  assert.ok(BACKDROP.filter((b) => beyond(b, 7).sign).length === seen.size, "and no other house has one");
});

test("every house has a colour of its own", () => {
  const seen = new Map<string, string>();
  for (const b of BUILDINGS) {
    const k = `${STYLES[b.id].wall}/${STYLES[b.id].top}`;
    assert.ok(!seen.has(k), `${b.id} looks like ${seen.get(k)}`);
    seen.set(k, b.id);
  }
});

test("every thing on the map has a picture", () => {
  for (const p of PROPS) assert.ok(isThing(p.k), `${p.k} is drawn`);
});

test("the sign writer knows every letter Turkish needs", () => {
  for (const ch of "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZQWX0123456789") {
    const g = write(new Pix(12, 12), 1, 1, ch, 1);
    assert.ok([...g.d].some((v) => v !== CLEAR), `${ch} is written`);
  }
  assert.ok(wordWidth("ÇAY OCAĞI") > 40);
});

test("a person is whole pixels inside a dark line, standing on the same spot whatever they do", () => {
  const poses: Pose[] = ["idle", "walk", "sit", "tea", "talk", "carry", "fish", "sweep", "busk", "feed", "guard", "punch", "hurt", "phone", "work"];
  for (const p of PEOPLE) {
    for (const dir of [0, 1, 2] as Dir[]) {
      const g = figure(p.look, { dir, pose: "idle", step: 0 });
      assert.equal(g.w * g.h, FW * FH);
      // the line is closed: no coloured pixel lies on the frame's own edge
      for (let x = 0; x < g.w; x++) assert.ok(g.at(x, 0) === CLEAR && g.at(x, FH - 1) === CLEAR, `${p.id} keeps clear of the frame`);
      let foot = 0;
      for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.at(x, y) !== CLEAR) foot = y;
      assert.equal(foot, FEET, `${p.id} stands on the ground facing ${dir}`);
      const inks = new Set([...g.d]);
      assert.ok(inks.has(OUT), "a dark outline");
      assert.ok(inks.size <= 40, `${p.id}: a small palette (${inks.size} colours)`);
    }
  }
  for (const pose of poses) for (const dir of [0, 1, 2] as Dir[]) for (const step of [0, 1, 2, 3]) figure(PEOPLE[3].look, { dir, pose, step, winter: step > 1 });
  for (const p of PEOPLE) assert.ok(new Set([...portrait(p.look).d]).size > 12, `${p.id} has a face`);
});

test("the picture is made of whole pixels: no curves, gradients or image files in the painters", () => {
  const dir = new URL("../render/", import.meta.url), files = dosyalar("render");
  assert.ok(files.some((f) => f.includes("/")), "the scenes of the journeys lie in a folder of their own, and are read as well");
  for (const f of files) {
    const src = readFileSync(new URL(f, dir), "utf8");
    assert.doesNotMatch(src, /\.(arc|arcTo|ellipse|bezierCurveTo|quadraticCurveTo|roundRect)\(|createLinearGradient|createRadialGradient|shadowBlur|filter\s*=/, `${f} draws in pixels`);
    assert.doesNotMatch(src, /new Image\(|\.(png|jpe?g|webp|gif|svg)["'`]/, `${f} loads no picture`);
  }
});
