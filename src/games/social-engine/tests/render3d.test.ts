import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { facadeScales } from "../render3d/city.ts";
import { Geo, STRIDE } from "../render3d/geo.ts";
import { PERSON, detail, dutyOf, footAt, person, reachOf, stepLength } from "../render3d/actors.ts";
import { PEOPLE } from "../world/people.ts";

test("façades are painted finely, within a memory budget that holds as the map grows", () => {
  const [own, back] = facadeScales({ lite: false, software: false });
  assert.ok(own >= 2.5 && own <= 3, `street façades at ${own}× (want 2.5–3)`);
  assert.ok(back >= 1.5 && back <= 2, `backdrop façades at ${back}× (want 1.5–2)`);
  const [lOwn, lBack] = facadeScales({ lite: true, software: false });
  assert.ok(lOwn <= own && lBack <= back && lOwn >= 1.5 && lBack >= 1, "the light setting paints no finer, and never below 1×");
});

/** For every triangle: does the way it is wound agree with the normals stored at its corners? */
function windings(g: Geo): { agree: number; against: number } {
  const d = g.data;
  let agree = 0,
    against = 0;
  for (let t = 0; t + 2 < g.n; t += 3) {
    const o = t * STRIDE,
      e1 = [d[o + STRIDE] - d[o], d[o + STRIDE + 1] - d[o + 1], d[o + STRIDE + 2] - d[o + 2]],
      e2 = [d[o + 2 * STRIDE] - d[o], d[o + 2 * STRIDE + 1] - d[o + 1], d[o + 2 * STRIDE + 2] - d[o + 2]],
      gx = e1[1] * e2[2] - e1[2] * e2[1],
      gy = e1[2] * e2[0] - e1[0] * e2[2],
      gz = e1[0] * e2[1] - e1[1] * e2[0];
    if (Math.hypot(gx, gy, gz) < 1e-10) continue; // a sliver at a pole
    const dot = gx * (d[o + 3] + d[o + STRIDE + 3] + d[o + 2 * STRIDE + 3]) + gy * (d[o + 4] + d[o + STRIDE + 4] + d[o + 2 * STRIDE + 4]) + gz * (d[o + 5] + d[o + STRIDE + 5] + d[o + 2 * STRIDE + 5]);
    if (dot > 0) agree++;
    else against++;
  }
  return { agree, against };
}

test("every shape is wound the way its normals point, so nothing is lit inside out", () => {
  // the shader turns the normal of a back face round; a solid wound against its normals would be
  // lit from the wrong side (every smooth shape was, until December 2026)
  const shapes: Record<string, (g: Geo) => void> = {
    box: (g) => g.box(0, 0, 0, 1, 1, 1, [1, 1, 1]),
    drum: (g) => g.drum(0, 0, 0, 1, 0.3, 0.2, [1, 1, 1], 8),
    ball: (g) => g.ball(0, 0, 1, 0.5, 0.4, [1, 1, 1]),
    orb: (g) => g.orb(0, 0, 1, 0.5, 0.4, 0.3, [1, 1, 1], 12, 8),
    tube: (g) => g.tube([0, 0, 0], [0.3, 0.2, 1], 0.1, 0.08, [1, 1, 1], 8),
    "open tube": (g) => g.tube([0, 0, 0], [0.3, -0.2, 1], 0.1, 0.08, [1, 1, 1], 5, false),
    "lathe, bottom to top": (g) => g.lathe(0, 0, [[0, 0.3], [0.5, 0.2], [1, 0.25]], [1, 1, 1], 12),
    "lathe, top to bottom": (g) => g.lathe(0, 0, [[1, 0.3], [0.5, 0.2], [0, 0.25]], [1, 1, 1], 12),
    arch: (g) => g.arch(-1, 1, -0.5, 0.5, 1.7, 0.1, [1, 1, 1], 8),
    "placed and turned": (g) => {
      g.place(3, 4, 1, 1.1, 0.8);
      g.orb(0, 0, 1, 0.5, 0.4, 0.3, [1, 1, 1]);
      g.tube([0, 0, 0], [0.3, 0.2, 1], 0.1, 0.08, [1, 1, 1], 6);
    },
  };
  for (const name in shapes) {
    const g = new Geo();
    shapes[name](g);
    const w = windings(g);
    assert.ok(w.agree > 0, `${name} drew something`);
    assert.equal(w.against, 0, `${name}: ${w.against} of ${w.agree + w.against} triangles are wound against their normals`);
  }
});

test("a lathe's surface leans up where it narrows with height, whichever way its profile is listed", () => {
  for (const profile of [[[0, 0.5], [1, 0.1]], [[1, 0.1], [0, 0.5]]] as [number, number][][]) {
    const g = new Geo();
    g.lathe(0, 0, profile, [1, 1, 1], 8);
    // the side walls of a cone that narrows upwards face outwards and up (the flat cap is lit from
    // whichever side it is seen, so its stored normal is left out of this)
    let walls = 0;
    for (let i = 0; i < g.n; i++) {
      const ny = g.data[i * STRIDE + 4];
      if (Math.abs(ny) > 0.999) continue;
      walls++;
      assert.ok(ny > 0.1, "the wall's normal has an upward part");
    }
    assert.ok(walls > 0);
  }
});

test("a crown of leaves is lit as one mass and shaded in its depths", () => {
  const g = new Geo();
  g.orb(0, 0, 2, 0.5, 0.5, 0.5, [1, 1, 1], 8, 6);
  g.orb(0.9, 0, 2, 0.3, 0.3, 0.3, [1, 1, 1], 8, 6);
  const before = Float32Array.from(g.data.subarray(0, g.n * STRIDE));
  g.volume(0, 0, 0, 2, 1.2, 1.2, 0.5, 0.4);
  let bent = 0,
    darker = 0;
  for (let i = 0; i < g.n; i++) {
    const o = i * STRIDE,
      l = Math.hypot(g.data[o + 3], g.data[o + 4], g.data[o + 5]);
    assert.ok(Math.abs(l - 1) < 1e-4, "normals stay unit length");
    if (Math.abs(g.data[o + 3] - before[o + 3]) > 1e-3) bent++;
    assert.ok(g.data[o + 6] <= before[o + 6] + 1e-6, "shading never brightens");
    if (g.data[o + 6] < before[o + 6] - 0.05) darker++;
  }
  assert.ok(bent > 0 && darker > 0, "the small ball's normals lean outwards from the crown, and the big ball at the middle is in shade");
});

test("a planted foot stays where it was put down, at a walk, a jog and a run", () => {
  // the body moves on by one step for every π of phase; while a foot is planted it must go back
  // under the body at exactly that pace, or it slides over the paving
  const LEG = 0.76;
  for (const v of [0.8, 1.5, 1.95, 2.6, 3.5, 4.2, 4.5]) {
    const step = stepLength(v),
      duty = dutyOf(v),
      reach = reachOf(v);
    assert.ok(reach > 0.2 && reach <= 0.72, `at ${v} the legs swing a sensible way (${reach.toFixed(2)} of their length)`);
    assert.ok(v / step < 4.2, `at ${v} tiles a second the feet fall ${(v / step).toFixed(1)} times a second, not a blur`);
    for (const side of [-1, 1]) {
      let planted: number | null = null,
        worst = 0,
        seen = 0;
      for (let i = 0; i <= 2000; i++) {
        const ph = (i / 2000) * Math.PI * 4,
          body = (ph / Math.PI) * step,
          f = footAt(ph, side, reach, duty),
          world = body + f.x * LEG * PERSON;
        if (!f.stance) {
          planted = null;
          continue;
        }
        if (planted === null) planted = world;
        worst = Math.max(worst, Math.abs(world - planted));
        seen++;
      }
      assert.ok(seen > 100, "the foot is on the ground for part of every stride");
      assert.ok(worst < 0.004, `at ${v} tiles a second a planted foot slides ${worst.toFixed(4)} tiles`);
    }
    // and the two feet are never both planted at a run, never both in the air at a walk
    let both = 0,
      neither = 0;
    for (let i = 0; i < 400; i++) {
      const ph = (i / 400) * Math.PI * 2,
        a = footAt(ph, -1, reach, duty).stance,
        b = footAt(ph, 1, reach, duty).stance;
      if (a && b) both++;
      if (!a && !b) neither++;
    }
    if (duty < 0.49) assert.equal(both, 0, `at ${v} there is a moment in the air between steps`);
    else assert.ok(neither <= 2, `at ${v} one foot is always down`);
  }
  assert.ok(dutyOf(1.5) === 0.5 && dutyOf(4.2) < 0.3, "a walk has a foot down half the time, a run much less");
  assert.ok(stepLength(4.2) > stepLength(1.5) * 1.5, "strides lengthen with the pace");
});

test("a vault's light side is its top: its normals stand up along the crown and lean out at the springing", () => {
  const g = new Geo();
  g.arch(-1, 1, -0.5, 0.5, 1.7, 0.1, [1, 1, 1], 8);
  let up = 0,
    left = 0,
    right = 0;
  for (let i = 0; i < g.n; i++) {
    const o = i * STRIDE,
      across = g.data[o + 2], // world z is the map's y
      nUp = g.data[o + 4],
      nAcross = g.data[o + 5];
    assert.ok(nUp > 0, "no part of the vault faces down");
    if (Math.abs(across) < 0.01) up = Math.max(up, nUp);
    if (across < -0.45) left = Math.min(left, nAcross);
    if (across > 0.45) right = Math.max(right, nAcross);
  }
  assert.ok(up > 0.999, "the crown faces straight up");
  assert.ok(left < -0.2 && right > 0.2, "the sides lean outwards");
});

test("from far off a figure is drawn with half the triangles, and is the same figure", () => {
  const box = (g: Geo): number[] => {
    const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = 0; i < g.n; i++)
      for (let a = 0; a < 3; a++) {
        const v = g.data[i * STRIDE + a];
        b[a] = Math.min(b[a], v);
        b[a + 3] = Math.max(b[a + 3], v);
      }
    return b;
  };
  try {
    for (const [i, who] of PEOPLE.slice(0, 8).entries()) {
      const pose = { look: who.look, fx: 1, fy: 0.3, moving: i % 2 === 0, act: "idle", t: 900, phase: 0.3, sit: i % 3 === 0, amp: i % 2 === 0 ? 0.9 : 0, ph: 1.1, reach: 0.5, duty: 0.5 };
      const fine = new Geo(),
        plain = new Geo();
      detail(true);
      person(fine, 5, 6, 0, pose);
      detail(false);
      person(plain, 5, 6, 0, pose);
      assert.ok(plain.n < fine.n * 0.62, `${who.id}: ${plain.n} corners against ${fine.n}`);
      assert.equal(windings(plain).against, 0, `${who.id}: the plain figure is lit from the right side too`);
      const a = box(fine),
        b = box(plain);
      for (let k = 0; k < 6; k++) assert.ok(Math.abs(a[k] - b[k]) < 0.03, `${who.id}: the plain figure fills the same space (${a[k].toFixed(3)} against ${b[k].toFixed(3)})`);
    }
  } finally {
    detail(true);
  }
});

test("a lumped ball is still one closed skin: corners that met still meet, and it is still wound outward", () => {
  const g = new Geo(4096);
  g.orb(3, 4, 2, 0.6, 0.6, 0.5, [0.3, 0.5, 0.2], 16, 10);
  const places = (): Set<string> => {
    const s = new Set<string>();
    for (let i = 0; i < g.n; i++) s.add(`${g.data[i * STRIDE].toFixed(5)},${g.data[i * STRIDE + 1].toFixed(5)},${g.data[i * STRIDE + 2].toFixed(5)}`);
    return s;
  };
  const before = places().size;
  // (the middle of the ball, in the mesh's own space: half-way between its extremes while it is still a ball)
  const mid = [0, 1, 2].map((a) => {
    let lo = Infinity,
      hi = -Infinity;
    for (let i = 0; i < g.n; i++) {
      lo = Math.min(lo, g.data[i * STRIDE + a]);
      hi = Math.max(hi, g.data[i * STRIDE + a]);
    }
    return [(lo + hi) / 2, (hi - lo) / 2];
  });
  g.lump(0, g.n, 3, 4, 2, 0.085, 0.37);
  assert.equal(places().size, before, "no seam has opened: the same number of distinct corners as before");
  const w = windings(g);
  assert.equal(w.against, 0, `${w.against} triangles turned inside out by the lumping`);
  // and it really is a lump now: its corners no longer lie at one distance from the middle
  let lo = Infinity,
    hi = 0;
  for (let i = 0; i < g.n; i++) {
    const o = i * STRIDE,
      d = Math.hypot((g.data[o] - mid[0][0]) / mid[0][1], (g.data[o + 1] - mid[1][0]) / mid[1][1], (g.data[o + 2] - mid[2][0]) / mid[2][1]);
    lo = Math.min(lo, d);
    hi = Math.max(hi, d);
  }
  assert.ok(hi - lo > 0.08 && hi < 1.25 && lo > 0.75, `swells and dips of ${lo.toFixed(2)}…${hi.toFixed(2)} radii (want a visible lump that stays a clump)`);
});

test("every shader reads its textures at full precision, and the page lays no blended layer over the picture", () => {
  // GLSL ES reads a texture at low precision unless told otherwise. Desktop GPUs ignore that; WebKit's software path
  // and phone GPUs do not, and a depth buffer read in sixteen bits stripes the whole ground with false shade.
  const src = readFileSync(new URL("../render3d/gl.ts", import.meta.url), "utf8");
  const shaders = src.split("#version 300 es").slice(1).map((s) => s.slice(0, s.indexOf("`")));
  assert.ok(shaders.length >= 9, `found ${shaders.length} shaders`);
  let reading = 0;
  for (const s of shaders) {
    if (!/\bsampler2D\b(?!Shadow)/.test(s.replace(/precision highp sampler2D;/g, ""))) continue;
    reading++;
    assert.match(s, /precision highp sampler2D;/, `a shader samples a texture at default precision: ${s.slice(0, 90).replace(/\s+/g, " ")}`);
  }
  assert.ok(reading >= 6, `${reading} shaders sample a texture`);
  // The grade, the grain and the vignette are painted into the picture. As CSS layers with blend modes they were a
  // grey veil in WebKit, which does not blend a layer over a canvas.
  const css = readFileSync(new URL("../ui/styles.css", import.meta.url), "utf8"),
    html = readFileSync(new URL("../ui/index.html", import.meta.url), "utf8");
  assert.doesNotMatch(css, /mix-blend-mode/, "no CSS blend modes over the canvas");
  assert.doesNotMatch(html, /id="(grade|grain|vignette)"/, "no grade layers in the page");
  assert.match(src, /softLight\(/, "the 3D view grades its own picture");
  assert.match(readFileSync(new URL("../render/renderer.ts", import.meta.url), "utf8"), /globalCompositeOperation = "soft-light"/, "the 2D view grades its own picture");
});
