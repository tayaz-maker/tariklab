import test from "node:test";
import assert from "node:assert/strict";
import { createWorld } from "../sim/create.ts";
import { KINDS, VEHICLES, makeWheels } from "../sim/street/wheels.ts";
import { braking, lamps, pedalStep, smoke } from "../render/traffic.ts";
import { figure } from "../render/folk.ts";
import { looksOf, still } from "../render/wheels.ts";
import { createAudio, driveVoice } from "../ui/audio.ts";

test("a dent is visible at each of the 24 headings, without a new picture for every point of damage", () => {
  assert.equal(looksOf(["jant"], 70), "j");
  assert.equal(looksOf(["jant"], 69.99), looksOf(["jant"], 0));
  assert.notEqual(looksOf([], 69), looksOf([], 70));
  for (const k of [...Object.keys(VEHICLES), "kareli"]) {
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12, whole = still(k, 1, a, 70).g, dent = still(k, 1, a, 69).g;
      assert.equal(whole.w, dent.w);
      assert.equal(whole.h, dent.h);
      assert.ok(whole.d.some((v, j) => v !== dent.d[j]), `${k} at ${i}`);
    }
  }
});

test("braking is immediate, coasting lights the rear briefly and going faster backwards does not", () => {
  const w = createWorld(41), c = makeWheels(w, "araba", 16, 12, "own", { v: 4 });
  assert.equal(braking(w, c, true, 0), false);
  assert.equal(braking(w, { ...c, v: 3.9 }, true, 50), true);
  assert.equal(braking(w, { ...c, v: 3.9 }, true, 100), true);
  assert.equal(braking(w, { ...c, v: 3.9 }, true, 220), false);
  assert.equal(braking(w, { ...c, v: -0.5 }, true, 500), false);
  assert.equal(braking(w, { ...c, v: -1 }, true, 550), false);
  assert.equal(braking(w, { ...c, v: -0.3 }, true, 600), true);
  w.player.brake = true;
  const before = JSON.stringify(w);
  assert.equal(braking(w, c, true, 900), true);
  const other = { ...c, id: -80 };
  assert.equal(braking(w, other, false, 900), false);
  assert.equal(braking(w, { ...other, v: 0 }, false, 950), true);
  assert.equal(JSON.stringify(w), before);
});

function lightPass(k: string, a: number, dark: number, raining: boolean, stop: boolean) {
  let pixels = 0;
  const q: Parameters<typeof lamps>[0] = {
    dark, raining, wet: raining ? 1 : 0, headlamps: [], bright: [], glows: [], mirrors: [], nodes: [],
    c: { fillStyle: "", fillRect: () => { pixels++; } },
  };
  lamps(q, k, a, 100, 100, 0, stop);
  for (const node of q.nodes) node.draw();
  return { ...q, pixels };
}

test("one headlight on bikes, two on cars, in darkness or rain; brake lights also shine by day", () => {
  for (const [k, kind] of Object.entries(VEHICLES)) {
    const count = kind.two ? 1 : 2, day = lightPass(k, 0, 0, false, false),
      brake = lightPass(k, 0, 0, false, true), wet = lightPass(k, 0, 0, true, true),
      night = lightPass(k, Math.PI, 1, false, false);
    assert.equal(day.headlamps.length + day.glows.length + day.pixels, 0);
    assert.equal(brake.headlamps.length, 0);
    assert.equal(brake.glows.length, count);
    assert.ok(brake.pixels > 0 && brake.glows.every(([x]) => x < 100));
    for (let i = 0; i < 24; i++) assert.ok(lightPass(k, i * Math.PI / 12, 0, false, true).pixels > 0, `${k} at ${i}`);
    assert.equal(night.headlamps.length, count);
    assert.ok(night.headlamps.every(([x]) => x < 100));
    assert.equal(wet.headlamps.length, count);
    assert.equal(new Set(wet.headlamps.map(([, y]) => y)).size, count);
    assert.equal(wet.mirrors.length, count * 2);
    assert.ok(wet.headlamps.every(([x]) => x > 100));
  }
});

test("at the loss-of-power threshold smoke rises, drifts behind the car and leaves the next sprite opaque", () => {
  const w = createWorld(41), car = makeWheels(w, "araba", 16, 12, "own", { cond: 35, v: 3 });
  const points: number[][] = [], c = { globalAlpha: 1, fillStyle: "", fillRect: (...p: number[]) => { points.push(p); } };
  smoke(c, car, 100, 100, 0);
  assert.equal(points.length, 0);
  car.cond = 34.99;
  smoke(c, car, 100, 100, 0);
  assert.ok(points.length >= 4 && points.every(([, y]) => y < 100));
  assert.ok(points.at(-1)![0] < points[0][0] && points.at(-1)![1] < points[0][1]);
  assert.equal(c.globalAlpha, 1);
});

test("each engine has its own waves and rev range, including full throttle, without opening an audio device", () => {
  const tones = new Set<string>(), audio = createAudio();
  for (const k of Object.keys(KINDS)) {
    const voice = (speed: number, exhaust = false) => {
      const v = driveVoice(k, speed, 300, exhaust);
      assert.ok(v, k);
      return v;
    },
      idle = voice(0), full = voice(1);
    tones.add(full.a + full.b);
    assert.ok(idle.hz < full.hz && idle.gain < full.gain && idle.cutoff < full.cutoff);
    assert.ok(voice(0.9999).hz < full.hz, "no phantom gear change at top speed");
    assert.deepEqual(voice(1.09), full);
    assert.deepEqual(voice(-0.3), voice(0.3));
    assert.ok(voice(1, true).gain > full.gain && voice(1, true).hz < full.hz);
    audio.engine(k, 1, 300);
  }
  assert.equal(tones.size, Object.keys(KINDS).length);
  assert.equal(audio.state(), "none");
});

test("a bicycle keeps both rims, its handlebars and four pedal positions, with feet that follow the crank", () => {
  const { g, ox, oy } = still("bisiklet", 1, 0), look = createWorld(122).player.look;
  assert.equal(VEHICLES.bisiklet.two, true);
  for (const x of [-12, 11]) {
    assert.notEqual(g.at(x - ox, -oy - 7), -1, "hub");
    assert.notEqual(g.at(x - ox, -oy), -1, "tyre");
    assert.equal(g.at(x - ox - 3, -oy - 4), -1, "daylight between spokes");
  }
  assert.notEqual(g.at(5 - ox, -oy - 23), -1, "handlebar");
  for (let i = 0; i < 24; i++) {
    const frames = [0, 1, 2, 3].map((step) => still("bisiklet", 1, i * Math.PI / 12, 100, step).g.d.join());
    assert.equal(new Set(frames).size, 4, `crank at heading ${i}`);
  }
  for (const dir of [0, 1, 2] as const) {
    const frames = [0, 1, 2, 3].map((step) => figure(look, { dir, pose: "pedal", step }).d.join());
    assert.equal(new Set(frames).size, 4, `rider facing ${dir}`);
  }
  assert.deepEqual([0, 4, 8, 12, 16].map((tick) => pedalStep(tick, 3, true)), [0, 1, 2, 3, 0]);
  assert.equal(pedalStep(6, 0, true), 0);
  assert.equal(pedalStep(6, 3, false), 0);
});

test("even a broken bicycle has no engine, exhaust or smoke", () => {
  const bike = makeWheels(createWorld(42), "bisiklet", 15, 11, "own", { cond: 0 });
  assert.equal(driveVoice(bike.k, 0, 0, false), null);
  assert.equal(driveVoice(bike.k, 1, 50, true), null);
  smoke({ globalAlpha: 1, fillStyle: "", fillRect: () => assert.fail("smoke from a bicycle") }, bike, 50, 50, 12);
});
