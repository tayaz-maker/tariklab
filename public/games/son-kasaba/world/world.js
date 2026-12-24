// The village as a small film set: puts land, houses, trees and people on the card,
// lights them for the hour and the month, and develops the picture. It knows nothing
// about the page around it (see ../village/stage3d.js).
import { closeCard, cost, draw, firstDraws, mesh, openCard, picture, plate, program, relist, repaint, shadowTarget, target, use } from "./gl.js";
import * as G from "./glsl.js";
import { Kit, PLACE } from "./kit.js";
import { bridge, crops, farLand, groundBox, lettersBox, nearLand, paintGround, paintLetters, pavings, square, water } from "./land.js";
import { footOf, GUISES, homeId, homeStates, homesOneByOne, PLOTS } from "./homes.js";
import { PLACE_IDS, placesOneByOne, placeStates, paintSigns } from "./places.js";
import { buildLand } from "./props.js";
import { forest, TREES } from "./green.js";
import { createLife } from "./life.js";
import { between, betweenYears, lightOf, yearOf } from "./hours.js";
import { clamp, cross, dot, flat, lens, lerp, look, mul, project, unit } from "./vec.js";

const STATES = 1024;
/** The part of the valley that throws shadows, corner to corner. */
const STAGE = [[-140, 140], [-6, 76], [-214, 44]];
/** What a card of each strength is asked for. */
export const LEVELS = {
  high: { points: 3_600_000, samples: 4, shadow: 4096, taps: 10, woods: 1, soft: true, bloom: 6 },
  medium: { points: 1_600_000, samples: 4, shadow: 2048, taps: 7, woods: 0.7, soft: true, bloom: 5 },
  low: { points: 760_000, samples: 2, shadow: 1024, taps: 4, woods: 0.45, soft: false, bloom: 4 },
};
const IDENTITY = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

/** Goes through long work step by step and lets the page go on whenever it has had the thread for a while. */
async function inSteps(steps, slice = 11) {
  for (let since = performance.now(); !steps.next().done; )
    if (performance.now() - since > slice) {
      await new Promise((done) => setTimeout(done, 0));
      since = performance.now();
    }
}

/**
 * Builds the village on a canvas, a piece at a time so that the page around it stays awake.
 * Resolves to null where the card cannot do it.
 */
export async function createWorld(canvas, { force = false, level = "high", small = false, rest = async () => {} } = {}) {
  const gl = openCard(canvas, { force });
  if (!gl) return null;
  let Q = { ...LEVELS[level] };
  const together = gl.getExtension("KHR_parallel_shader_compile");
  const solidPlaces = Object.keys(PLACE),
    P = {
      solid: program(gl, "solid", G.SOLID_VERTEX, G.SOLID_FRAGMENT, solidPlaces),
      solidShadow: program(gl, "solid shadow", G.SOLID_SHADOW_VERTEX, G.SHADOW_FRAGMENT, solidPlaces),
      land: program(gl, "land", G.LAND_VERTEX, G.LAND_FRAGMENT, ["aPos", "aNor"]),
      water: program(gl, "water", G.WATER_VERTEX, G.WATER_FRAGMENT, ["aPos", "aUv"]),
      crop: program(gl, "crop", G.CROP_VERTEX, G.CROP_FRAGMENT, ["aPos", "aFx"]),
      leaf: program(gl, "leaf", G.LEAF_VERTEX, G.LEAF_FRAGMENT, ["aPos", "aNor", "aBlob", "iAt", "iLook"]),
      leafShadow: program(gl, "leaf shadow", G.LEAF_SHADOW_VERTEX, G.SHADOW_FRAGMENT, ["aPos", "aNor", "aBlob", "iAt", "iLook"]),
      folk: program(gl, "folk", G.FOLK_VERTEX, G.FOLK_FRAGMENT, ["aPos", "aNor", "aCol", "iAt", "iLook"]),
      puff: program(gl, "puff", G.PUFF_VERTEX, G.PUFF_FRAGMENT, ["iAt", "iLook"]),
      sky: program(gl, "sky", G.SCREEN_VERTEX, G.SKY_FRAGMENT),
      fall: program(gl, "fall", G.FALL_VERTEX, G.FALL_FRAGMENT),
      down: program(gl, "down", G.SCREEN_VERTEX, G.DOWN_FRAGMENT),
      up: program(gl, "up", G.SCREEN_VERTEX, G.UP_FRAGMENT),
      soft: program(gl, "soft", G.SCREEN_VERTEX, G.SOFT_FRAGMENT),
      final: program(gl, "final", G.SCREEN_VERTEX, G.FINAL_FRAGMENT),
    };
  const screen = { vao: gl.createVertexArray(), count: 3, type: 0, copies: 0, mode: gl.TRIANGLES };
  await rest();

  /* ---- things ---- */
  const sheetMesh = ({ p, n, index }) => mesh(gl, { parts: [{ place: 0, data: p, size: 3 }, { place: 1, data: n, size: 4, norm: true }], index });
  const M = { near: sheetMesh(nearLand(small ? 2.2 : 1.6)) };
  await rest();
  M.far = sheetMesh(farLand(small));
  await rest();
  {
    const w = water();
    M.water = mesh(gl, { parts: [{ place: 0, data: w.p, size: 3 }, { place: 1, data: w.t, size: 2 }], index: w.index });
    const c = crops(small);
    M.crops = mesh(gl, { parts: [{ place: 0, data: c.p, size: 3 }, { place: 1, data: c.f, size: 4 }], index: c.index });
    await rest();
    const homes = new Kit();
    await inSteps(homesOneByOne(homes));
    M.homes = sorted(gl, homes);
    await rest();
    const others = new Kit();
    pavings(others, PLACE_IDS.road);
    others.obj = 0;
    square(others);
    bridge(others);
    await inSteps(placesOneByOne(others));
    buildLand(others);
    M.places = sorted(gl, others);
    await rest();
  }
  /** Woods as groups of equal trees: { m, many, cast, far }; see thin(). */
  const woods = [];
  forest().forEach((lists, kind) => {
    for (const [where, { at, looks, many }] of Object.entries(lists)) {
      if (!many) continue;
      const { parts, index } = TREES[kind](where === "near" && !small);
      woods.push({ m: mesh(gl, { parts: [...parts, { place: 3, data: at, size: 4, each: 1 }, { place: 4, data: looks, size: 4, each: 1 }], index, copies: many }), many, far: where !== "near", cast: where !== "high" });
    }
  });
  /** A weak card gets thinner woods on the hills; the trees of the village stay. */
  const thin = () => {
    for (const w of woods) w.m.copies = Math.max(1, Math.round(w.many * (w.far ? Q.woods : 1)));
  };
  thin();
  const life = createLife(gl);
  await rest();

  /* ---- pictures ---- */
  // Chance on a sheet: the shaders read it instead of working it out for every point.
  const speckle = new Uint8Array(256 * 256 * 4);
  for (let i = 0, r = 7; i < speckle.length; i++) speckle[i] = (r = (r * 48271) % 2147483647) >> 8;
  const grain = picture(gl, speckle, { repeat: true, w: 256, h: 256 });
  const SHEET = small ? 1024 : 2048,
    ground = picture(gl, paintGround(SHEET), { mips: true }),
    letters = picture(gl, paintLetters(" "), { mips: true }),
    signs = picture(gl, paintSigns({}, SHEET), { mips: true });
  await rest();
  const table = new Float32Array(STATES * 2 * 4);
  for (let i = 0; i < STATES; i++) table.set([1, 1, 0, 0], i * 4);
  const foot = (id, [x, y, z]) => table.set([x, y, z, 0], (STATES + id) * 4);
  for (const home of PLOTS) for (const guise of Object.keys(GUISES)) foot(homeId(home, guise), footOf(home));
  placeStates.feet((id, at) => foot(id, at));
  const goal = table.slice(0, STATES * 4),
    late = new Float32Array(STATES),
    states = picture(gl, table, { smooth: false, w: STATES, h: 2 });
  for (let i = 0; i < STATES; i++) late[i] = 0;

  /* ---- light ---- */
  let light = lightOf("morning", false),
    year = yearOf(1),
    shadow = shadowTarget(gl, Q.shadow),
    shadowDue = true,
    metrics = { road: 60, water: 60, energy: 60, pollution: 20, agriculture: 50, social: 50 };
  const shadowM = new Float32Array(16);
  function castShadows() {
    const d = light.uSunDir,
      side = unit(cross([0, 1, 0], d)),
      up = cross(d, side);
    let [x0, x1, y0, y1, z0, z1] = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
    for (const x of STAGE[0])
      for (const y of STAGE[1])
        for (const z of STAGE[2]) {
          const p = [x, y, z],
            [a, b, c] = [dot(p, side), dot(p, up), dot(p, d)];
          [x0, x1, y0, y1, z0, z1] = [Math.min(x0, a), Math.max(x1, a), Math.min(y0, b), Math.max(y1, b), Math.min(z0, c), Math.max(z1, c)];
        }
    const mid = [(x0 + x1) / 2, (y0 + y1) / 2],
      at = [0, 1, 2].map((i) => side[i] * mid[0] + up[i] * mid[1] + d[i] * z1),
      eye = at.map((v, i) => v + d[i] * 20);
    mul(flat((x1 - x0) / 2, (y1 - y0) / 2, 1, z1 - z0 + 40), look(eye, at), shadowM);
    shadow.bind();
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(2, 3);
    gl.disable(gl.CULL_FACE);
    const set = { uCam: shadowM, uModel: IDENTITY, uState: states, uTime: clock, ...year, uWind: 0 };
    use(gl, P.solidShadow, set);
    draw(gl, M.homes.m);
    draw(gl, M.places.m);
    use(gl, P.leafShadow, set);
    for (const { m, cast } of woods) if (cast) draw(gl, m);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    shadowDue = false;
  }

  /* ---- the lens ---- */
  let size = { w: 0, h: 0 },
    main = null,
    chain = [],
    softMap = null,
    clock = 0;
  /** Everything one size of picture needs on its way from light to film. */
  function reel(w, h, { samples, bloom }) {
    const out = { w, h, main: target(gl, w, h, { deep: true, samples }), chain: [], soft: target(gl, Math.max(2, w >> 1), Math.max(2, h >> 1)) };
    if (!out.main.whole) throw new Error("this card cannot keep light");
    for (let i = 0, a = w, b = h; i < bloom; i++) {
      a = Math.max(2, a >> 1);
      b = Math.max(2, b >> 1);
      out.chain.push(target(gl, a, b));
    }
    return out;
  }
  const load = (r) => {
    size = { w: r.w, h: r.h };
    [main, chain, softMap] = [r.main, r.chain, r.soft];
  };
  const spend = (r) => {
    if (r) for (const t of [r.main, r.soft, ...r.chain]) t.free();
  };
  let screenReel = null;
  const cam = { eye: [0, 110, 235], at: [2, 12, -70], fov: 0.5, shift: [0, 0], m: new Float32Array(16), rays: [[], [], []] };
  function resize(w, h) {
    const k = Math.min(1, Math.sqrt(Q.points / (w * h)));
    w = Math.max(2, Math.round(w * k));
    h = Math.max(2, Math.round(h * k));
    if (screenReel?.w === w && screenReel.h === h) return;
    spend(screenReel);
    canvas.width = w;
    canvas.height = h;
    screenReel = reel(w, h, Q);
    load(screenReel);
  }
  function aim({ eye, at, fov, shift = [0, 0] }) {
    Object.assign(cam, { eye, at, fov, shift });
    const shape = size.w / size.h,
      V = look(eye, at);
    mul(lens(fov, shape, 12, 2600, shift[0], shift[1]), V, cam.m);
    const right = [V[0], V[4], V[8]],
      up = [V[1], V[5], V[9]],
      ahead = [-V[2], -V[6], -V[10]],
      t = Math.tan(fov / 2);
    Object.assign(cam, { right, up, ahead });
    cam.rays = [ahead.map((v, i) => v + right[i] * shift[0] * t * shape + up[i] * shift[1] * t), right.map((v) => v * t * shape), up.map((v) => v * t)];
  }

  /* ---- one picture ---- */
  let last = { calls: 0, triangles: 0, shadow: 0 };
  function render({ dt = 0.016, still = false, into = null } = {}) {
    Object.assign(cost, { calls: 0, triangles: 0 });
    const withShadow = shadowDue;
    clock += dt;
    settle(dt);
    life.step(dt, clock);
    if (shadowDue) castShadows();
    const set = {
      ...light,
      ...year,
      uCam: cam.m,
      uModel: IDENTITY,
      uEye: cam.eye,
      uTime: clock,
      uWind: year.uWet ? 1.7 : 1,
      uShadow: shadow.tex,
      uShadowOn: 1,
      uShadowM: shadowM,
      uShadowSoft: light.soft / 2048,
      uTaps: Q.taps,
      uNoise: grain,
      uState: states,
      uSigns: signs,
      uGround: ground,
      uGroundBox: groundBox,
      uLetters: letters,
      uLettersBox: lettersBox,
      uDirt: clamp((metrics.pollution - 22) / 70),
      uCare: clamp((metrics.social - 10) / 60),
      uTilled: metrics.tilled ?? 0.7,
      uFar: 0,
      uRight: cam.right,
      uUp: cam.up,
      uAhead: cam.ahead,
      uStars: light.stars,
      uOvercast: year.overcast,
      uRise: metrics.flood ? 0.75 : lerp(-0.55, 0.16, clamp(metrics.water / 100)),
      uFull: clamp(0.3 + metrics.water / 100),
    };
    main.bind();
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.CULL_FACE);
    use(gl, P.solid, set);
    draw(gl, M.homes.m);
    draw(gl, M.places.m);
    life.vehicles(P.solid, set);
    use(gl, P.leaf, set);
    for (const { m } of woods) draw(gl, m);
    life.folk(P.folk, set);
    use(gl, P.land, set);
    draw(gl, M.near);
    use(gl, P.land, { uFar: 1 });
    draw(gl, M.far);
    gl.disable(gl.CULL_FACE);
    use(gl, P.crop, set, { uCrop: new Float32Array(year.uCrop.flat()) });
    draw(gl, M.crops);
    use(gl, P.water, set);
    draw(gl, M.water);
    // The sky last: only where nothing stands before it.
    gl.depthMask(false);
    use(gl, P.sky, set, { "uRays": new Float32Array([...cam.rays[0], 0, ...cam.rays[1], 0, ...cam.rays[2], 0]) });
    draw(gl, screen);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    life.puffs(P.puff, set);
    if (year.uWet > 0.05 || year.uSnow > 0.35) {
      const snowing = year.uSnow > 0.35;
      use(gl, P.fall, set, { uSnowing: snowing ? 1 : 0, uMuch: snowing ? clamp((year.uSnow - 0.3) * 1.6) : year.uWet });
      gl.bindVertexArray(screen.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, snowing ? 900 : 700);
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    main.settle();
    develop(into, still);
    last = { calls: cost.calls, triangles: Math.round(cost.triangles), shadow: withShadow ? 1 : 0 };
  }
  function develop(into, still) {
    const pass = (prog, to, set) => {
      to.bind();
      use(gl, prog, set);
      draw(gl, screen);
    };
    let from = main;
    chain.forEach((t, i) => {
      pass(P.down, t, { uFrom: from.tex, uStep: [1 / from.w, 1 / from.h], uKnee: i ? 0 : 1.5 });
      from = t;
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = chain.length - 1; i > 0; i--) pass(P.up, chain[i - 1], { uFrom: chain[i].tex, uStep: [1 / chain[i].w, 1 / chain[i].h], uGain: 0.82 });
    gl.disable(gl.BLEND);
    if (Q.soft) pass(P.soft, softMap, { uFrom: main.tex, uStep: [5.2 / 868 / (size.w / size.h), 5.2 / 868] });
    const sun = [0, 1, 2].map((i) => cam.eye[i] + light.uSunDir[i] * 1500),
      [sx, sy, sw] = project(cam.m, ...sun);
    if (into) into.bind();
    else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, size.w, size.h);
    }
    use(gl, P.final, {
      uFrom: main.tex,
      uBloomMap: chain[0].tex,
      uSoftMap: softMap.tex,
      uSoftOn: Q.soft ? 1 : 0,
      uExposure: light.exposure,
      uBloomGain: light.bloom,
      uVignette: light.vignette,
      uSaturation: light.saturation,
      uLift: light.lift,
      uGain: light.gain,
      uGrain: still ? 0 : 0.018,
      uTime: still ? 0 : clock,
      uFade: into ? 0 : fade,
      uShape: size.w / size.h,
      uFocus: focus,
      uSunAt: [sx * 0.5 + 0.5, sy * 0.5 + 0.5],
      uRaysGain: sw > 0 && Math.abs(sx) < 1.5 ? light.rays * (1 - year.overcast) : 0,
    });
    draw(gl, screen);
  }
  let fade = 0,
    focus = [0.44, 0.34];

  /* ---- what changes ---- */
  let moving = false;
  /** Lights go on and off, houses rise and fall, a little at a time. */
  function settle(dt) {
    if (!moving) return;
    let left = false,
      stood = false;
    for (let i = 0; i < STATES; i++) {
      if (late[i] > 0) {
        late[i] -= dt;
        left = true;
        continue;
      }
      for (let k = 0; k < 4; k++) {
        const at = i * 4 + k,
          d = goal[at] - table[at];
        if (!d) continue;
        const step = dt * [2.6, 1.15, 0.9, 5][k];
        table[at] = Math.abs(d) <= step ? goal[at] : table[at] + Math.sign(d) * step;
        left ||= table[at] !== goal[at];
        stood ||= k === 1;
      }
    }
    repaint(gl, states, table, { w: STATES, h: 2 });
    if (stood) shadowDue = true;
    // What has sunk into the ground need not be drawn any more.
    if (moving && !left) stock();
    moving = left;
  }
  /** Washing and flower pots in the upper quarters are too small to see on a phone. */
  const unseen = new Set(PLOTS.filter((home) => home.y > 84).map((home) => homeId(home, "life")));
  /** Draws only what stands, or is about to: of four guises of a house the card sees one. */
  const stock = () => {
    const seen = (id) => goal[id * 4 + 1] > 0 || table[id * 4 + 1] > 0.002;
    M.homes.pick(gl, (id) => seen(id) && !(small && unseen.has(id)));
    M.places.pick(gl, seen);
  };
  const put = (id, [lit, stands, wear], quick, wait = 0) => {
    goal.set([lit, stands, wear], id * 4);
    if (quick) table.set([lit, stands, wear], id * 4);
    late[id] = quick ? 0 : wait;
  };
  /** Shows the state of a village (see ../village/album.js, sceneOf). */
  function setScene(scene, { quick = true } = {}) {
    metrics = { ...scene.metrics, flood: scene.flood, tilled: scene.places.farms.open ? 0.15 + scene.metrics.agriculture / 100 : 0.14 };
    const seen = new Set();
    for (const { home, state } of scene.homes) {
      seen.add(home);
      const all = homeStates(state),
        wait = Math.random() * 1.3;
      for (const guise of Object.keys(GUISES)) put(homeId(home, guise), all[guise], quick, wait);
    }
    for (const home of PLOTS) if (!seen.has(home)) for (const guise of Object.keys(GUISES)) put(homeId(home, guise), [0, 0, 0], quick);
    placeStates.each(scene, (id, row) => put(id, row, quick, Math.random() * 0.5));
    stock();
    moving = true;
    if (quick) settle(0);
    life.setScene(scene, { quick });
    shadowDue = true;
  }
  /* ---- photographs ---- */
  let photoReel = null,
    photoPlate = null;
  /**
   * A picture of any village, taken while the one on the screen waits: the whole state is put
   * aside and brought back. trucks: [change in people, turn] for the road. Returns the points.
   */
  function photograph({ scene, hour, month, shot, w, h, trucks = null }) {
    const kept = { goal: goal.slice(), table: table.slice(), late: late.slice(), metrics, light, year, moving, fade, focus, cam: { eye: cam.eye, at: cam.at, fov: cam.fov, shift: cam.shift } },
      back = life.hold();
    if (photoReel?.w !== w || photoReel.h !== h) {
      spend(photoReel);
      photoPlate?.free();
      photoReel = reel(w, h, { samples: 4, bloom: 4 });
      photoPlate = plate(gl, w, h);
    }
    load(photoReel);
    setLight({ hour, month });
    setScene(scene, { quick: true });
    if (trucks) life.park(...trucks);
    focus = shot.focus || [0.5, 0.4];
    aim(shot);
    render({ dt: 0, still: true, into: photoPlate });
    const points = photoPlate.read();
    goal.set(kept.goal);
    table.set(kept.table);
    late.set(kept.late);
    ({ metrics, light, year, fade, focus } = kept);
    moving = true;
    back();
    if (screenReel) {
      load(screenReel);
      aim(kept.cam);
    }
    settle(0);
    shadowDue = true;
    return points;
  }

  /** The hour and the month, or something between two of them. */
  function setLight(a, b = a, t = 0) {
    light = between(lightOf(a.hour, isWetMonth(a.month)), lightOf(b.hour, isWetMonth(b.month)), t);
    year = betweenYears(yearOf(a.month), yearOf(b.month), t);
    year.uKinds = new Float32Array(year.uKinds.flat());
    // Snow throws the light back: the lens closes, the winter sun stands low and the shade turns blue.
    // Under the moon a white valley needs less of it than a green one.
    if (year.uSnow > 0.02 && light.uNight > 0.9) light = { ...light, exposure: light.exposure * (1 - 0.3 * year.uSnow * light.uNight) };
    const white = year.uSnow * (1 - light.uNight);
    if (white > 0.02)
      light = {
        ...light,
        exposure: light.exposure * (1 - 0.47 * white),
        uSunDir: unit([light.uSunDir[0], light.uSunDir[1] * (1 - 0.42 * white), light.uSunDir[2]]),
        uSkyLight: light.uSkyLight.map((v, i) => v * (1 + [-0.1, 0.02, 0.2][i] * white)),
        saturation: light.saturation * (1 + 0.12 * white),
      };
    life.setLight(light, year);
    shadowDue = true;
  }

  // The programs are asked for one last time; a driver that works in the background may need a while.
  while (!Object.values(P).every((p) => p.done(together))) await new Promise((done) => setTimeout(done, 30));
  for (const p of Object.values(P)) {
    void p.uniforms;
    await rest();
  }
  // The canvas is not on the page yet: a small first picture sets the card up for all of them.
  resize(96, 54);
  aim(cam);
  setLight({ hour: "morning", month: 1 });
  await firstDraws(gl, () => {
    shadowDue = true;
    render({ dt: 0, still: true });
  });
  shadowDue = true;
  return {
    size: () => size,
    camera: cam,
    resize,
    aim,
    render,
    setScene,
    setLight,
    photograph,
    life,
    get level() {
      return level;
    },
    /** What the last picture cost, for whoever measures. */
    get cost() {
      return { ...last, w: size.w, h: size.h, level };
    },
    /** Asks less (or more) of the card; the next resize() brings the new sizes. */
    setLevel(next) {
      if (next === level) return;
      level = next;
      Q = { ...LEVELS[next] };
      shadow.free();
      shadow = shadowTarget(gl, Q.shadow);
      shadowDue = true;
      spend(screenReel);
      screenReel = null;
      thin();
    },
    setNames(name, boards) {
      repaint(gl, letters, paintLetters(name), { mips: true });
      repaint(gl, signs, paintSigns(boards, SHEET), { mips: true });
    },
    glowOn(id, much) {
      goal[id * 4 + 3] = much;
      moving = true;
    },
    set fade(v) {
      fade = v;
    },
    set focus(v) {
      focus = v;
    },
    /** Where a point of the valley is in the picture: shares of width and height, and how far. */
    where(x, y, z) {
      const [a, b, w] = project(cam.m, x, y, z);
      return [a * 0.5 + 0.5, 0.5 - b * 0.5, w];
    },
    /** Hands the card back. */
    close() {
      closeCard(gl);
      canvas.width = canvas.height = 1;
    },
  };
}
const isWetMonth = (month) => month % 6 === 3;
/** A mesh that knows which of its triangles belong to which number in the table of states. */
function sorted(gl, kit) {
  const { parts, index } = kit.parts(),
    owner = kit.o,
    runs = new Map(),
    m = mesh(gl, { parts, index: new Uint32Array(index), often: true });
  for (let i = 0; i < index.length; i += 3) {
    const id = owner[index[i]],
      list = runs.get(id) || [],
      last = list[list.length - 1];
    if (last && last[1] === i) last[1] = i + 3;
    else list.push([i, i + 3]);
    runs.set(id, list);
  }
  let shown = "";
  return {
    m,
    /** Keeps the triangles of those numbers that wanted(id) says yes to. */
    pick(card, wanted) {
      const ids = [...runs.keys()].filter(wanted),
        key = ids.join();
      if (key === shown) return;
      shown = key;
      const list = ids.flatMap((id) => runs.get(id)),
        out = new Uint32Array(list.reduce((sum, [a, b]) => sum + b - a, 0));
      let at = 0;
      for (const [a, b] of list) {
        out.set(index.subarray(a, b), at);
        at += b - a;
      }
      relist(card, m, out);
    },
  };
}
