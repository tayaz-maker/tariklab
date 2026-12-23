// The painted village, for devices without a graphics card worth the name. Two plates
// cross-fade when something changes; a thin layer above them carries what moves: smoke,
// people, cars, birds, weather. Nothing here changes the game; it only shows it.
import { PLACES, ROADS, SQUARE, chance, ground, mainRoad } from "./plan.js";
import { css, mix, seasonOf } from "./light.js";
import { makeBrush, makeLens } from "./brush.js";
import { clouds, puffOf, sky } from "./nature.js";
import { car, mover, tractor } from "./homes.js";
import { person, van } from "./places.js";
import { truck } from "./projects.js";
import { grade, paintVillage, viewFor } from "./picture.js";
import { PIN_ASIDE } from "./pins.js";

const canvas = (className) => Object.assign(document.createElement("canvas"), { className });
const quiet = () => Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
/** Gives the page room between two steps of a long drawing; goes on in a hidden tab too. */
const breathe = () =>
  new Promise((done) => {
    const late = setTimeout(done, 90);
    requestAnimationFrame(() => (clearTimeout(late), setTimeout(done, 0)));
  });
/** More points than this would only cost time. */
const MOST_POINTS = 3_400_000;

const PAPER = ["#e8503a", "#ffc94d", "#2f8fd0", "#f4efe3", "#3fae6e", "#e98bb0"];

/* ---- ways to walk ---- */
const WALKS = ROADS.slice(1).map(({ points, width }) => {
  const at = [0];
  for (let i = 1; i < points.length; i++) at.push(at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return { points, width, at, long: at[at.length - 1] };
});
const along = ({ points, at, long }, d) => {
  const t = Math.max(0, Math.min(long, d));
  let i = 1;
  while (i < at.length - 1 && at[i] < t) i++;
  const k = (t - at[i - 1]) / (at[i] - at[i - 1] || 1);
  return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * k, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * k];
};
/** host: the element to paint in; pins: the marks to place (see pins.js). */
export function createPainting({ host, pins }) {
  const root = document.createElement("div");
  root.className = "village-painting";
  const plates = [0, 1].map(() => {
    const box = document.createElement("div");
    box.className = "village-plate";
    const parts = { box, sky: canvas("village-sky"), clouds: canvas("village-clouds"), land: canvas("village-land") };
    box.append(parts.sky, parts.clouds, parts.land);
    root.append(box);
    return parts;
  });
  const life = canvas("village-life");
  root.append(life);
  host.prepend(root);
  for (const c of root.querySelectorAll("canvas")) c.setAttribute("aria-hidden", "true");

  let front = 0,
    job = 0,
    wanted = null,
    shown = null,
    size = { w: 0, h: 0, dpr: 1 },
    raf = 0,
    last = 0,
    visible = true,
    settled = 0,
    busy = Promise.resolve(),
    /** The part of the page nothing else covers, and how much of it the picture was made for. */
    free = null;
  const world = { walkers: [], cars: [], next: 2, flock: null, birds: 6, time: 0, bursts: [] };

  function measure() {
    const w = root.clientWidth,
      h = root.clientHeight;
    if (!w || !h) return false;
    let dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    dpr = Math.min(dpr, Math.sqrt(MOST_POINTS / (w * h)));
    const changed = w !== size.w || h !== size.h || dpr !== size.dpr;
    size = { w, h, dpr };
    host.dataset.size = w < 540 || h < 300 ? "small" : w < 840 ? "medium" : "large";
    return changed;
  }
  const area = () => free || { x0: 0, y0: 0, x1: size.w, y1: size.h };
  /** The frame: the village stands in the free part, the fields run on under the panels. */
  function frameFor(w, h) {
    const { x0, x1, y1 } = area(),
      wide = Math.max(160, x1 - x0),
      tall = Math.max(120, y1),
      view = viewFor(wide, tall),
      half = (view.half * w) / wide,
      frame = { ...view, half, x: view.x - (((x0 + x1) / 2 - w / 2) * half * 2) / w, crest: view.crest * (y1 / h) };
    if (y1 > h - 3) return frame;
    // The road at the lower end of the village stands on the edge of the sheet; under it lies more meadow.
    let [near, far] = [-150, view.front];
    for (let i = 0; i < 22; i++) {
      const middle = (near + far) / 2;
      if (makeLens(w, h, { ...frame, front: middle }).point(0, view.front, 0)[1] > y1) far = middle;
      else near = middle;
    }
    return { ...frame, front: far };
  }

  /* ---- painting ---- */
  async function paint(target, id, fade) {
    // The old plate still shines through until the last fade is over; only then is it free.
    const left = settled - performance.now();
    if (left > 0) await new Promise((done) => setTimeout(done, left));
    if (id !== job) return false;
    const plate = plates[1 - front],
      w = Math.round(size.w * size.dpr),
      h = Math.round(size.h * size.dpr),
      view = frameFor(size.w, size.h),
      still = quiet(),
      ctx = Object.assign(plate.land, { width: w, height: h }).getContext("2d"),
      steps = paintVillage(ctx, { w, h, view, hour: target.hour, scene: target.scene, words: target.words, still, withSky: false });
    let since = performance.now(),
      result;
    for (;;) {
      const { done, value } = steps.next();
      if (id !== job) return false;
      if (done) {
        result = value;
        break;
      }
      if (performance.now() - since > (target.quick ? 28 : 11)) {
        await breathe();
        if (id !== job) return false;
        since = performance.now();
      }
    }
    // Sky and clouds are soft; half the points are plenty.
    const small = 0.5,
      sw = Math.round(w * small),
      sh = Math.round(h * small),
      skyCtx = Object.assign(plate.sky, { width: sw, height: sh }).getContext("2d"),
      b = makeBrush(skyCtx, { w: sw, h: sh, view, hour: target.hour, month: target.scene.month }),
      crest = result.crest * small;
    sky(b, { crest });
    const strip = Object.assign(plate.clouds, { width: still ? sw : sw * 2, height: Math.max(1, Math.round(crest * 1.05)) }).getContext("2d");
    clouds(b, { crest, ctx: strip, loop: !still });
    plate.clouds.style.height = `${(plate.clouds.height / sh) * 100}%`;
    plate.clouds.classList.toggle("is-still", still);
    grade({ ctx, w, h, hour: target.hour });
    // The new plate comes in over the old one.
    plates[front].box.style.zIndex = "0";
    plate.box.style.zIndex = "1";
    plate.box.style.transition = "none";
    plate.box.style.opacity = shown && fade > 0 ? "0" : "1";
    plate.box.classList.add("is-shown");
    void plate.box.offsetWidth;
    if (shown && fade > 0) {
      plate.box.style.transition = `opacity ${fade}ms ease`;
      plate.box.style.opacity = "1";
    }
    front = 1 - front;
    settled = performance.now() + (shown && fade > 0 ? fade + 30 : 0);
    const old = plates[1 - front].box;
    setTimeout(() => {
      if (plates[1 - front].box === old) old.classList.remove("is-shown");
    }, fade + 60);
    Object.assign(life, { width: w, height: h });
    shown = { ...target, ...result, w, h, view, brush: makeBrush(life.getContext("2d"), { w, h, view, hour: target.hour, month: target.scene.month }) };
    host.dataset.month = String(target.scene.month);
    host.dataset.hour = target.hour;
    host.dataset.people = String(target.scene.population);
    host.dataset.lit = String(target.scene.lit);
    populate();
    placePins();
    pins.element.classList.remove("is-late");
    if (still) life.getContext("2d").clearRect(0, 0, w, h);
    return true;
  }
  /** Shows a village. Resolves when it is on the screen, or false when something newer came. */
  function show(target, { fade = 600 } = {}) {
    wanted = target;
    const id = ++job;
    if (!size.w && !measure()) return Promise.resolve(false);
    busy = paint(target, id, fade);
    start();
    return busy;
  }

  /* ---- what moves ---- */
  function populate() {
    const { scene, hour } = shown,
      calm = scene.month % 6 === 3 ? 0.4 : hour === "night" ? 0.3 : hour === "dusk" ? 0.7 : 1,
      many = Math.round((scene.population / 900) * (5 + scene.metrics.social / 6) * calm * (size.w < 520 ? 0.75 : 1));
    while (world.walkers.length > many) world.walkers.pop();
    for (let i = world.walkers.length; i < many; i++) world.walkers.push(walker(i, true));
  }
  function walker(seed, anywhere = false) {
    const onSquare = chance(seed, 1001) < 0.42;
    if (onSquare) {
      const a = Math.random() * 6.28,
        r = 0.3 + Math.random() * 0.6;
      return { seed, square: true, a, r, turn: (Math.random() < 0.5 ? -1 : 1) * (0.012 + Math.random() * 0.03), pause: Math.random() * 6 };
    }
    const way = Math.floor(Math.random() * WALKS.length),
      back = Math.random() < 0.5;
    return { seed, way, d: anywhere ? Math.random() * WALKS[way].long : back ? WALKS[way].long : 0, go: back ? -1 : 1, speed: 1 + Math.random() * 0.7, side: (Math.random() - 0.5) * 0.7 };
  }
  const hidden = (y, X, Y) => shown.boxes.some((c) => c.y < y - 1.2 && X > c.x0 && X < c.x1 && Y > c.y0 && Y < c.y1);
  function vehicle(kind, go) {
    const { brush } = shown,
      edge = Math.max(Math.abs(brush.lens.worldX(0, -8)), Math.abs(brush.lens.worldX(shown.w, -8))) + 12;
    const seed = Math.floor(Math.random() * 1000);
    return { kind, go, seed, x: go > 0 ? -edge : edge, edge, speed: kind === "tractor" ? 5.5 : kind === "mover" ? 8.5 : 10 + Math.random() * 3.5 };
  }
  function traffic(dt) {
    const { scene } = shown;
    world.next -= dt;
    if (world.next <= 0 && world.cars.length < 5) {
      const kinds = ["car", "car"];
      if (scene.places.bus.open) kinds.push("van", "van");
      if (scene.places.farms.open) kinds.push("tractor");
      if (scene.signed.length || scene.places.factory.open) kinds.push("truck", "truck");
      if (scene.metrics.tourism > 40) kinds.push("coach");
      world.cars.push(vehicle(kinds[Math.floor(Math.random() * kinds.length)], Math.random() < 0.5 ? -1 : 1));
      world.next = (3 + Math.random() * 7) * Math.max(0.6, Math.min(2.6, 900 / Math.max(260, scene.population)));
    }
    for (const c of world.cars) c.x += c.go * c.speed * dt;
    world.cars = world.cars.filter((c) => Math.abs(c.x) < c.edge + 4);
  }
  function drawCar(b, c) {
    // They keep to the right: eastbound on the near side.
    const y = mainRoad(c.x) + (c.go > 0 ? -1.7 : 1.9),
      p = b.at(c.x, y, Math.max(-0.35, ground(c.x, y)) + 0.1),
      s = b.size(y);
    if (c.kind === "tractor") tractor(b, p, s, y, c.go);
    else if (c.kind === "van") van(b, p, s, y, "#f7f5ee", "#2d6aa3", c.go);
    else if (c.kind === "coach") van(b, p, s * 1.5, y, "#fbf6ea", "#c8372b", c.go);
    else if (c.kind === "truck") truck(b, p, s, y, ["#c8372b", "#2d6aa3", "#3f8f6a"][c.seed % 3], c.go);
    else if (c.kind === "mover") mover(b, p, s, y, c.go);
    else car(b, p, s, ["#c23b2e", "#f2f0ea", "#3d6d94", "#d9d3c2", "#5a7f4a"][c.seed % 5], y, c.go);
    if (b.light.glow > 0.8) b.glow([p[0] + c.go * s * 2.6, p[1] - s * 0.7], s * 5, 0.8, "255,240,200");
  }
  function weather(b, t) {
    const { ctx, w, h, nature: N, month } = b,
      season = seasonOf(month),
      drop = (n, seed, draw) => {
        for (let i = 0; i < n; i++) draw(i, chance(i, seed), chance(i, seed + 1), chance(i, seed + 2));
      };
    if (N.wet) {
      const long = h * 0.05;
      ctx.beginPath();
      drop(Math.round(w / 9), 1100, (i, a, c, e) => {
        const Y = ((c + t * (1.5 + e * 0.5)) % 1.1) * h,
          X = (a * 1.15 - 0.02) * w - (Y / h) * long * 4;
        ctx.moveTo(X, Y - long);
        ctx.lineTo(X - long * 0.24, Y + e * long * 0.3);
      });
      ctx.strokeStyle = css(mix(b.light.sky[2], [255, 255, 255], 0.45), 0.34);
      ctx.lineWidth = Math.max(0.8, w / 1200);
      ctx.stroke();
      return;
    }
    if (N.snow > 0.3) {
      ctx.fillStyle = css([255, 255, 255].map((v, i) => v * Math.min(1, b.light.amb[i] + b.light.sun[i] * 0.7)), 0.9);
      ctx.beginPath();
      drop(Math.round((w / 13) * N.snow), 1110, (i, a, c, e) => {
        const Y = ((c + t * (0.045 + e * 0.05)) % 1.04) * h,
          X = (((a + Math.sin(t * 0.6 + i) * 0.012 + t * 0.006) % 1) + 1) % 1 * w,
          r = (0.7 + e * 1.5) * (w / size.w);
        ctx.moveTo(X + r, Y);
        ctx.arc(X, Y, r, 0, 6.2832);
      });
      ctx.fill();
    } else if (season === "autumn" || N.bloom > 0.5) {
      const tint = N.bloom > 0.5 ? ["#f7d3da", "#fff4f4"] : ["#d98a34", "#c2612c", "#e3b346"];
      drop(size.w < 520 ? 9 : 18, 1120, (i, a, c, e) => {
        const Y = ((c + t * (0.03 + e * 0.03)) % 1.05) * h,
          X = (((a + t * 0.012 + Math.sin(t * 0.9 + i * 2) * 0.02) % 1) + 1) % 1 * w,
          r = (N.bloom > 0.5 ? 2 : 3.1) * (w / size.w) * (0.7 + e * 0.6),
          tilt = t * (1 + e) + i;
        ctx.beginPath();
        ctx.ellipse(X, Y, r, r * (0.3 + Math.abs(Math.sin(tilt)) * 0.5), tilt, 0, 6.2832);
        ctx.fillStyle = b.paint(tint[i % tint.length], [-0.3, -0.5, 0.6], 0, 0.9);
        ctx.fill();
      });
    } else if (season === "summer" && b.light.glow > 0.8)
      drop(16, 1130, (i, a, c, e) => {
        const on = Math.max(0, Math.sin(t * (0.8 + e) + i * 2.3));
        b.glow([(a + Math.sin(t * 0.3 + i) * 0.02) * w, (0.62 + c * 0.36 + Math.cos(t * 0.4 + i) * 0.015) * h], 9 * (w / size.w), on, "214,255,120");
      });
  }
  function birds(b, t, dt) {
    if (b.nature.wet || b.hour === "night") return;
    world.birds -= dt;
    if (!world.flock && world.birds <= 0) world.flock = { from: t, seed: Math.floor(Math.random() * 90), go: Math.random() < 0.5 ? -1 : 1, y: 0.1 + Math.random() * 0.5 };
    const f = world.flock;
    if (!f) return;
    const k = (t - f.from) / 22;
    if (k > 1) {
      world.flock = null;
      world.birds = 14 + Math.random() * 26;
      return;
    }
    const X = (f.go > 0 ? k * 1.2 - 0.1 : 1.1 - k * 1.2) * b.w,
      Y = (f.y + Math.sin(k * 5) * 0.08) * shown.crest,
      unit = Math.max(3.2, size.w / 210) * (b.w / size.w);
    for (let i = 0; i < 7; i++) {
      const side = i % 2 ? 1 : -1,
        n = Math.ceil(i / 2),
        x = X - f.go * n * unit * 2.6,
        y = Y + side * n * unit * 1.2,
        flap = Math.sin(t * 7 + i * 0.9) * 0.6;
      b.line([[x - unit, y - flap * unit * 0.8], [x, y], [x + unit, y - flap * unit * 0.8]], css(b.light.shade[0], 0.6), Math.max(0.8, unit * 0.2));
    }
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!shown || !visible || document.hidden || now - last < 31) return;
    const dt = Math.min(0.1, (now - last) / 1000),
      b = shown.brush,
      { ctx } = b,
      t = (world.time += dt);
    last = now;
    ctx.clearRect(0, 0, shown.w, shown.h);
    // Smoke first: it rises behind whoever walks in front.
    for (const m of shown.mouths) {
      const n = m.tint ? 8 : 5,
        img = (m.img ??= puffOf(mix(b.tone(m.tint || "#f1eee8", [-0.3, -0.5, 0.5], 60), b.light.haze, 0.2))),
        pace = m.tint ? 7 : 5.5;
      for (let i = 0; i < n; i++) {
        const k = (t / pace + i / n + m.id * 0.37) % 1,
          r = (0.4 + k * 1.5) * m.s;
        ctx.globalAlpha = Math.min(1, k * 7) * 0.46 * (1 - k);
        ctx.drawImage(img, m.p[0] + (k * k * 3.6 + Math.sin(t * 0.7 + i + m.id) * 0.25 * k) * m.s - r, m.p[1] - k * 5.6 * m.s - r, r * 2, r * 2);
      }
    }
    // Dust where somebody works, coloured paper where there is something to be glad about.
    for (const burst of world.bursts) {
      const { place, mood, seed } = burst,
        age = (burst.t += dt),
        up = ground(place.x, place.y),
        near = place.y - place.d / 2 - 1;
      const cloud = mood === "word" ? 0 : mood === "quiet" ? 8 : 20;
      if (cloud) burst.img ??= puffOf(b.tone("#cdb892", [-0.3, -0.5, 0.5], 40));
      for (let i = 0; i < cloud; i++) {
        const k = (age - chance(i, seed) * (mood === "work" ? 2.6 : 0.35)) / 1.9;
        if (k <= 0 || k >= 1) continue;
        const [x, y] = b.lens.point(place.x + (chance(i, seed + 1) - 0.5) * place.w * (1.05 + k * 0.4), near, up + 0.4 + k * (1.6 + 2.6 * chance(i, seed + 2))),
          r = (1.3 + 2.8 * k) * b.lens.scale(near);
        ctx.globalAlpha = Math.min(1, k * 7) * (1 - k) * 0.85;
        ctx.drawImage(burst.img, x - r, y - r, r * 2, r * 2);
      }
      if (mood === "good")
        for (let i = 0; i < 54; i++) {
          const t1 = age - chance(i, seed + 5) * 0.5;
          if (t1 <= 0 || t1 > 3.4) continue;
          const v = 7.5 + 5.5 * chance(i, seed + 6),
            rise = 1.6 * v * Math.min(t1, 0.9) - 5.2 * Math.min(t1, 0.9) ** 2,
            fall = Math.max(0, t1 - 0.9) * (2.1 + chance(i, seed + 7) * 1.4),
            drift = (chance(i, seed + 8) - 0.5) * 20 * Math.min(1, t1 * 0.7),
            [x, y] = b.lens.point(place.x + (i % 2 ? 1 : -1) * place.w * 0.36 + drift, near, up + place.h * 0.8 + rise - fall),
            r = Math.max(2.2 * size.dpr, 0.42 * b.lens.scale(near));
          ctx.globalAlpha = Math.min(1, (3.4 - t1) * 2.5);
          ctx.fillStyle = PAPER[i % PAPER.length];
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(t1 * 4 + i);
          ctx.fillRect(-r, -r * 0.6 * Math.abs(Math.cos(t1 * 6 + i)), r * 2, r * 1.3 * Math.abs(Math.cos(t1 * 6 + i)) + 0.5);
          ctx.restore();
        }
    }
    world.bursts = world.bursts.filter((one) => one.t < 5);
    ctx.globalAlpha = 1;
    // People.
    for (let i = 0; i < world.walkers.length; i++) {
      const p = world.walkers[i];
      let x, y, step;
      if (p.square) {
        p.pause -= dt;
        if (p.pause < -9) p.pause = 2 + Math.random() * 7;
        if (p.pause < 0) p.a += p.turn * dt * 9;
        x = SQUARE.x + Math.cos(p.a) * SQUARE.rx * p.r;
        y = SQUARE.y - 1 + Math.sin(p.a) * SQUARE.ry * p.r;
        step = p.pause < 0 ? t * 8 + i : 0;
      } else {
        const way = WALKS[p.way];
        p.d += p.go * p.speed * dt;
        if (p.d < 0 || p.d > way.long) {
          world.walkers[i] = walker(p.seed);
          continue;
        }
        [x, y] = along(way, p.d);
        x += p.side * way.width * 0.7;
        step = t * 8 * p.speed + i;
      }
      const at = b.on(x, y, 0.05);
      if (!hidden(y, at[0], at[1] - b.size(y))) person(b, at, b.size(y), p.seed, y, step);
    }
    traffic(dt);
    for (const c of world.cars) drawCar(b, c);
    birds(b, t, dt);
    weather(b, t);
  }
  function start() {
    if (raf || quiet()) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  /* ---- pins ---- */
  function placePins() {
    if (!shown) return;
    const lens = makeLens(shown.w, shown.h, shown.view);
    pins.place((id) => {
      const at = PLACES[id],
        [east, up] = PIN_ASIDE[id] || [0, 0],
        [X, Y] = lens.point(at.x + east, at.y, ground(at.x, at.y) + at.h + 3.4 + up);
      return [(X / shown.w) * size.w, (Y / shown.h) * size.h];
    }, area());
  }

  /* ---- the page around it ---- */
  let settle = 0;
  const again = (wait) => {
    clearTimeout(settle);
    settle = setTimeout(() => wanted && show(wanted, { fade: 0 }), wait);
  };
  const watch = new ResizeObserver(() => {
    if (!measure()) return;
    // Until the picture for the new size is painted, the old one is only stretched: no pin fits it.
    pins.element.classList.toggle("is-late", Boolean(shown));
    again(shown ? 140 : 0);
  });
  watch.observe(root);
  const eyes = new IntersectionObserver((list) => {
    visible = list[list.length - 1].isIntersecting;
  });
  eyes.observe(root);
  const calm = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)"),
    onCalm = () => {
      stop();
      if (wanted) show(wanted, { fade: 0 });
    };
  calm?.addEventListener?.("change", onCalm);

  return {
    kind: "painting",
    show,
    placePins,
    /** A new free part: small changes only move the pins' borders, larger ones paint again. */
    setFree(rect) {
      const old = area();
      free = rect;
      if (!shown) return;
      const moved = Math.max(Math.abs(old.x0 - rect.x0), Math.abs(old.x1 - rect.x1), Math.abs(old.y1 - rect.y1));
      if (moved > 24) again(60);
      else placePins();
    },
    lookAt() {},
    burst(id, mood) {
      if (shown && !quiet() && PLACES[id]) world.bursts = [...world.bursts.slice(-2), { place: PLACES[id], mood, t: 0, seed: Math.floor(Math.random() * 900) }];
    },
    get visible() {
      return visible && Boolean(shown);
    },
    /** What is on the screen now. */
    get shown() {
      return shown && { month: shown.scene.month, hour: shown.hour, population: shown.scene.population, lit: shown.scene.lit };
    },
    idle: () => busy,
    /** Trucks on the road: people who leave, people who come. */
    movers(change) {
      if (!shown || quiet() || !change) return;
      const many = Math.min(3, 1 + Math.floor(Math.abs(change) / 14));
      world.cars = world.cars.slice(-1);
      for (let i = 0; i < many; i++) {
        const c = vehicle("mover", change < 0 ? 1 : -1);
        // They start inside the picture, already on their way.
        c.x = change < 0 ? -8 - i * 13 : c.edge * 0.72 + i * 13;
        world.cars.push(c);
      }
    },
    close() {
      stop();
      job++;
      watch.disconnect();
      eyes.disconnect();
      calm?.removeEventListener?.("change", onCalm);
      root.remove();
    },
  };
}
