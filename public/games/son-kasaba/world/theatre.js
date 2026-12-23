// The 3D village on the page: puts the world, the camera and the pins together and answers
// the same calls as the painter (../village/painting.js).
import { PLACES, ground } from "../village/plan.js";
import { PIN_ASIDE } from "../village/pins.js";
import { createCamera, shotOf, SHOTS } from "./camera.js";
import { heightAt } from "./land.js";
import { PLACE_IDS } from "./places.js";
import { clamp, ease } from "./vec.js";
import { createWorld } from "./world.js";

const quiet = () => Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
const LADDER = ["low", "medium", "high"];
/** Milliseconds for one picture: from here on the next level is due at once, from there on the painter. */
const HEAVY = 170,
  HOPELESS = 600;
/** A first guess; the first seconds on the screen correct it. */
function firstLevel() {
  const small = matchMedia("(pointer: coarse)").matches || Math.min(screen.width, screen.height) < 700;
  return small || (navigator.deviceMemory || 8) < 4 ? "medium" : "high";
}
const breathe = () =>
  new Promise((done) => {
    const late = setTimeout(done, 60);
    requestAnimationFrame(() => (clearTimeout(late), setTimeout(done, 0)));
  });

/**
 * host: the element of the village; pins: the marks over it. onLost: the card went away or
 * cannot keep up. Resolves to null when there is no card for this.
 */
export async function createTheatre({ host, pins, onPlace = () => {}, onLost = () => {}, force = false, level = firstLevel() }) {
  const canvas = Object.assign(document.createElement("canvas"), { className: "village-world" });
  canvas.setAttribute("aria-hidden", "true");
  const small = level !== "high",
    world = await createWorld(canvas, { force, level, small, rest: breathe });
  if (!world) return null;
  host.prepend(canvas);
  const camera = createCamera();
  let size = { w: 0, h: 0, dpr: 1 },
    fresh = true,
    free = null,
    raf = 0,
    last = 0,
    visible = true,
    closed = false,
    shown = null,
    names = "",
    /** The light on its way from one hour to another. */
    dawn = null,
    job = 0,
    calls = 0,
    hovered = "",
    stirred = 0,
    seated = 0;

  function measure() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return false;
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1),
      changed = w !== size.w || h !== size.h || dpr !== size.dpr;
    if (changed) {
      size = { w, h, dpr };
      host.dataset.size = w < 540 || h < 300 ? "small" : w < 840 ? "medium" : "large";
      fresh = true;
    }
    return changed;
  }
  const area = () => free || { x0: 0, y0: 0, x1: size.w, y1: size.h };
  const shares = () => {
    const { x0, y0, x1, y1 } = area();
    return { x0: x0 / size.w, y0: y0 / size.h, x1: x1 / size.w, y1: y1 / size.h };
  };

  /* ---- showing a village ---- */
  /** Shows a village. film: seconds the light takes from the old hour to the new one. */
  function show(target, { fade = 600, film = (fade / 1000) * 1.25, shot = null, flight = 1.8 } = {}) {
    const id = ++job,
      first = !shown,
      cut = first || fade <= 0 || quiet(),
      { scene, hour, words } = target,
      line = JSON.stringify(words);
    dawn?.done(false);
    if (!size.w) measure();
    if (line !== names) {
      names = line;
      world.setNames(words.letters || " ", words);
    }
    if (shot) camera.goTo(typeof shot === "string" ? SHOTS[shot] : shot, cut ? 0 : flight);
    const before = shown && { hour: shown.hour, month: shown.scene.month },
      after = { hour, month: scene.month };
    world.setScene(scene, { quick: cut });
    shown = { scene, hour };
    Object.assign(host.dataset, { month: String(scene.month), hour, people: String(scene.population), lit: String(scene.lit) });
    if (cut || (before.hour === after.hour && before.month === after.month)) {
      world.setLight(after);
      dawn = null;
      wake();
      return cut ? Promise.resolve(true) : new Promise((done) => setTimeout(() => done(id === job), film * 1000));
    }
    // The light may be on its way already: start from where it is.
    return new Promise((resolve) => {
      dawn = {
        a: before,
        b: after,
        t: 0,
        long: Math.max(0.15, film),
        done(ok) {
          dawn = null;
          resolve(ok);
        },
      };
      wake();
    });
  }
  function project(id) {
    const p = PLACES[id],
      [east, up] = PIN_ASIDE[id] || [0, 0],
      [X, Y, w] = world.where(p.x + east, ground(p.x, p.y) + p.h + 3.6 + up, -p.y);
    return w > 0 ? [X * size.w, Y * size.h] : null;
  }

  /* ---- frame after frame ---- */
  const pace = { times: [], heavy: 0, rest: 3, beat: 0, drew: false, began: 0, pause: 0 };
  /**
   * Keeps the picture smooth: a card that cannot follow is asked for less, and at last for nothing.
   * took: milliseconds from one drawn picture to the next tick.
   */
  function mind(took, lively) {
    if (force || closed) return;
    if (pace.rest-- > 0) return;
    // Three pictures in a row that take this long say enough; nobody waits for forty-five of them.
    pace.heavy = took > HEAVY ? pace.heavy + 1 : 0;
    if (pace.heavy >= 3) {
      const step = LADDER.indexOf(world.level);
      pace.heavy = 0;
      pace.times = [];
      pace.rest = 3;
      if (step <= 0 || took > HOPELESS) return onLost("slow");
      world.setLevel(LADDER[step - 1]);
      fresh = true;
      return;
    }
    if (!lively || took > HEAVY) return;
    pace.times.push(took);
    if (pace.times.length < 45) return;
    const middle = pace.times.sort((a, b) => a - b)[22];
    pace.times = [];
    pace.rest = 6;
    const step = LADDER.indexOf(world.level);
    if (middle > 27 && step > 0) {
      world.setLevel(LADDER[step - 1]);
      fresh = true;
      pace.rest = 20;
    } else if (middle > 70 && step === 0) onLost("slow");
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const took = pace.drew ? now - pace.beat : 0;
    pace.beat = now;
    pace.drew = false;
    if (!visible || document.hidden || !shown || closed) {
      last = now;
      return;
    }
    const still = quiet(),
      lively = fresh || camera.flying || camera.hand.held || Boolean(dawn) || now - stirred < 900,
      gap = now - last;
    if (force) {
      // Asked for on a card that cannot really do it: leave the page time to answer in between.
      if (pace.began) [pace.pause, pace.began] = [Math.min(2400, (now - pace.began) * 1.6), 0];
      if (now - last < pace.pause) return;
      pace.began = now;
    }
    if (still ? !lively && now - stirred > 1200 : !lively && gap < 31) return;
    if (took && !fresh) mind(took, lively);
    if (closed) return;
    last = now;
    const dt = Math.min(force ? 1.5 : 0.1, gap / 1000);
    if (fresh) {
      fresh = false;
      measure();
      world.resize(size.w * size.dpr, size.h * size.dpr);
      camera.setFree(shares(), calls < 2, area().y1 - area().y0);
    }
    if (dawn) {
      dawn.t = Math.min(1, dawn.t + dt / dawn.long);
      world.setLight(dawn.a, dawn.b, ease(dawn.t));
      if (dawn.t >= 1) dawn.done(true);
    }
    const lens = camera.step(dt, size.w / size.h, still);
    world.aim(lens);
    world.focus = lens.focus;
    world.render({ dt: still ? 0 : dt, still });
    pace.drew = true;
    calls++;
    const settle = now - seated > 700 && !camera.flying;
    if (settle) seated = now;
    host.classList.toggle("is-flying", camera.flying && camera.shot.id !== undefined);
    pins.place(project, area(), { settle, near: camera.shot.id !== undefined });
    if (lens.moved) stirred = Math.max(stirred, now - 600);
  }
  function wake() {
    stirred = performance.now();
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  /* ---- hands on the village ---- */
  const touches = new Map();
  let pinch = 0,
    travelled = 0;
  /** The point of the valley under a point of the page. */
  function valleyAt(x, y) {
    const { eye, rays } = world.camera,
      [nx, ny] = [(x / size.w) * 2 - 1, 1 - (y / size.h) * 2],
      d = rays[0].map((v, i) => v + rays[1][i] * nx + rays[2][i] * ny),
      l = Math.hypot(...d);
    for (let t = 8; t < 520; t += 2 + t * 0.012) {
      const p = eye.map((v, i) => v + (d[i] / l) * t);
      if (p[1] < heightAt(p[0], -p[2])) return p;
    }
    return null;
  }
  /** The building under a point of the page, if any. */
  function placeAt(x, y) {
    let best = "",
      near = 1;
    for (const [id, p] of Object.entries(PLACES)) {
      const up = ground(p.x, p.y),
        [X, Y, w] = world.where(p.x, up + p.h * 0.5, -p.y);
      if (w <= 0) continue;
      const [, top] = world.where(p.x, up + p.h, -p.y),
        [, foot] = world.where(p.x, up, -p.y),
        tall = Math.max(9, (Math.abs(foot - top) * size.h) / 2),
        wide = Math.max(9, tall * clamp(p.w / p.h, 0.8, 3)),
        far = Math.hypot((x - X * size.w) / (wide + 3), (y - Y * size.h) / (tall + 4));
      if (far < near) [best, near] = [id, far];
    }
    return best;
  }
  function hover(id) {
    if (id === hovered) return;
    if (hovered) world.glowOn(PLACE_IDS[hovered], 0);
    hovered = id;
    if (id) world.glowOn(PLACE_IDS[id], 1);
    canvas.style.cursor = id ? "pointer" : "";
    for (const node of pins.element.children) node.classList.toggle("is-hovered", node.dataset.place === id);
    wake();
  }
  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    canvas.setPointerCapture?.(e.pointerId);
    touches.set(e.pointerId, at(e));
    travelled = touches.size > 1 ? 99 : 0;
    pinch = 0;
    camera.hand.held = true;
    camera.hand.spin = camera.hand.tilt = 0;
    wake();
  });
  canvas.addEventListener("pointermove", (e) => {
    const [x, y] = at(e),
      was = touches.get(e.pointerId);
    if (!was) {
      if (e.pointerType === "mouse" && !camera.flying) hover(placeAt(x, y));
      return;
    }
    touches.set(e.pointerId, [x, y]);
    const [dx, dy] = [x - was[0], y - was[1]];
    travelled += Math.abs(dx) + Math.abs(dy);
    if (touches.size > 1) {
      const [a, b] = [...touches.values()],
        apart = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) camera.zoom(pinch / Math.max(20, apart), valleyAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2));
      pinch = apart;
    } else if (travelled > 5) camera.turn((dx / size.w) * 74, (dy / size.h) * 46);
    wake();
  });
  const letGo = (e) => {
    if (!touches.delete(e.pointerId)) return;
    pinch = 0;
    if (touches.size) return;
    camera.hand.held = false;
    wake();
    if (e.type !== "pointerup" || travelled > 6) return;
    camera.hand.spin = camera.hand.tilt = 0;
    const id = placeAt(...at(e));
    if (id && host.dataset.open !== "no") onPlace(id);
  };
  for (const kind of ["pointerup", "pointercancel", "lostpointercapture"]) canvas.addEventListener(kind, letGo);
  canvas.addEventListener("pointerleave", () => hover(""));
  /** A finger that left without a word would hold the village for ever. */
  const dropAll = () => {
    touches.clear();
    camera.hand.held = false;
  };
  globalThis.addEventListener("blur", dropAll);
  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      camera.zoom(Math.exp(clamp(e.deltaY, -240, 240) * (e.ctrlKey ? 0.006 : 0.0012)), valleyAt(...at(e)));
      wake();
    },
    { passive: false },
  );
  const onMouse = (e) => {
    if (e.pointerType !== "mouse" || quiet()) return;
    camera.point((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    if (shown) wake();
  };
  globalThis.addEventListener("pointermove", onMouse, { passive: true });

  /* ---- the page around it ---- */
  const watch = new ResizeObserver(() => measure() && wake());
  watch.observe(host);
  const eyes = new IntersectionObserver((list) => {
    visible = list[list.length - 1].isIntersecting;
    if (visible) wake();
  });
  eyes.observe(host);
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    if (!closed) onLost("lost");
  });

  return {
    kind: "world",
    show,
    placePins: wake,
    /** The part of the page no panel covers: the village moves into it. */
    setFree(rect) {
      free = rect;
      if (!size.w) return;
      camera.setFree(shares(), calls < 2, area().y1 - area().y0);
      wake();
    },
    /** Leans or flies towards a part of the game, or to one building. */
    lookAt(what, seconds = 1.8) {
      const shot = PLACES[what] ? shotOf(what) : SHOTS[what] || SHOTS.home;
      camera.goTo(shot, quiet() ? 0 : seconds);
      wake();
    },
    get visible() {
      return visible && Boolean(shown);
    },
    get shown() {
      return shown && { month: shown.scene.month, hour: shown.hour, population: shown.scene.population, lit: shown.scene.lit };
    },
    get level() {
      return world.level;
    },
    idle: async () => {
      while (!closed && (dawn || camera.flying || fresh)) await new Promise((done) => setTimeout(done, 40));
      return true;
    },
    /** Dust where people work, colours where there is something to be glad about. */
    burst(id, mood) {
      if (!shown || quiet() || !PLACES[id]) return;
      // From far off the same dust would be lost: it grows with the distance.
      const { x, y } = PLACES[id];
      world.life.burst(PLACES[id], mood, clamp(Math.hypot(world.camera.eye[0] - x, world.camera.eye[2] + y) / 75, 1, 2.4));
      wake();
    },
    movers(change) {
      if (!shown || quiet() || !change) return;
      world.life.movers(change);
      wake();
    },
    /** Pictures of other villages, or of this one in another month. Returns a canvas. */
    photograph({ target, w, h, shot = SHOTS.home, trucks = null }) {
      const { eye, at: look, fov, shift, focus } = still(shot, w / h),
        line = JSON.stringify(target.words);
      if (line !== names) {
        names = line;
        world.setNames(target.words.letters || " ", target.words);
      }
      const points = world.photograph({ scene: target.scene, hour: target.hour, month: target.scene.month, shot: { eye, at: look, fov, shift, focus }, w, h, trucks }),
        out = Object.assign(document.createElement("canvas"), { width: w, height: h });
      out.getContext("2d", { willReadFrequently: true }).putImageData(new ImageData(points, w, h), 0, 0);
      wake();
      return out;
    },
    /** After photographs of other villages the signs say the right names again. */
    rename(words) {
      const line = JSON.stringify(words);
      if (line === names) return;
      names = line;
      world.setNames(words.letters || " ", words);
      wake();
    },
    close() {
      closed = true;
      cancelAnimationFrame(raf);
      dawn?.done(false);
      watch.disconnect();
      eyes.disconnect();
      globalThis.removeEventListener("pointermove", onMouse);
      globalThis.removeEventListener("blur", dropAll);
      canvas.remove();
      world.close();
    },
  };
}
/** A shot held still, for photographs. */
function still(shot, shape) {
  const camera = createCamera();
  camera.goTo(shot, 0);
  camera.setFree(shot.free || { x0: 0, y0: 0, x1: 1, y1: 1 }, true);
  return camera.step(0, shape, true);
}
