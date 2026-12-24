// The tools the village is drawn with: a lens that turns metres into points on the
// canvas, light that falls on every face, and a few plain shapes.
import { ground } from "./plan.js";
import { css, hex, light as lightOf, mix, nature } from "./light.js";

/** The viewer stands this far in front of the square. */
const BACK = 300,
  SQUARE_Y = 40,
  EYE_Y = SQUARE_Y - BACK,
  CREST_Y = 192,
  CREST_Z = 47;

/**
 * An upright lens (walls stay vertical, like in an architect's camera).
 * view.x: what stands in the middle, view.half: metres to each side of it at the square,
 * view.front: the depth at the lower edge, view.crest: where the hill ends (share of the height).
 */
export function makeLens(w, h, view) {
  const f = (w / 2 / view.half) * BACK,
    near = 1 / (view.front - EYE_Y),
    far = 1 / (CREST_Y - EYE_Y),
    eyeZ = Math.max(14, (h * (1 - view.crest) - CREST_Z * f * far) / (f * (near - far))),
    top = h - eyeZ * f * near,
    scale = (y) => f / (y - EYE_Y);
  return {
    w,
    h,
    eye: [view.x, EYE_Y, eyeZ],
    /** Points per metre at a depth. */
    scale,
    point(x, y, z) {
      const s = f / (y - EYE_Y);
      return [w / 2 + (x - view.x) * s, top + (eyeZ - z) * s];
    },
    /** The world x seen in a column of the canvas at a depth. */
    worldX: (X, y) => view.x + ((X - w / 2) * (y - EYE_Y)) / f,
  };
}

export function makeBrush(ctx, { w, h, view, hour, month }) {
  const lens = makeLens(w, h, view),
    nat = nature(month),
    L = lightOf(hour, nat.wet),
    [dx, dy, dz] = L.dir,
    at = lens.point;

  /** The colour of a face: its own tone, the light on it, the air in front of it. */
  function tone(base, nx, ny, nz, y, more = 1) {
    const k = Math.max(0, nx * dx + ny * dy + nz * dz) * more,
      air = Math.max(0, Math.min(1, (y - 10) / 260)) * L.fog;
    return [0, 1, 2].map((i) => {
      const v = Math.min(255, base[i] * (L.amb[i] + L.sun[i] * k));
      return v + (L.haze[i] - v) * air;
    });
  }
  const color = (c) => (typeof c === "string" ? hex(c) : c);
  const brush = {
    ctx,
    lens,
    light: L,
    nature: nat,
    month,
    hour,
    w,
    h,
    at,
    size: lens.scale,
    tone: (base, n, y, more) => tone(color(base), n[0], n[1], n[2], y, more),
    paint: (base, n, y, a = 1, more = 1) => css(tone(color(base), n[0], n[1], n[2], y, more), a),
    /** Flat on the ground, lit from above. */
    flat: (base, y, a = 1) => css(tone(color(base), 0, 0, 1, y), a),
    /** A point on the ground, `up` metres above it. */
    on: (x, y, up = 0) => at(x, y, ground(x, y) + up),

    fill(points, fill) {
      ctx.beginPath();
      for (let i = 0; i < points.length; i++)
        if (i) ctx.lineTo(points[i][0], points[i][1]);
        else ctx.moveTo(points[i][0], points[i][1]);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    },
    line(points, stroke, width = 1, closed = false) {
      ctx.beginPath();
      for (let i = 0; i < points.length; i++)
        if (i) ctx.lineTo(points[i][0], points[i][1]);
        else ctx.moveTo(points[i][0], points[i][1]);
      if (closed) ctx.closePath();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    },
    dot(p, r, fill) {
      ctx.beginPath();
      ctx.arc(p[0], p[1], r, 0, 6.2832);
      ctx.fillStyle = fill;
      ctx.fill();
    },
    /** A ribbon on the ground along a line, `wide` metres (a number or a function of the point). */
    ribbon(points, wide, up = 0.05, shift = 0, floor = -99) {
      const left = [],
        right = [];
      points.forEach(([x, y], i) => {
        const a = points[Math.max(0, i - 1)],
          b = points[Math.min(points.length - 1, i + 1)],
          len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          nx = -(b[1] - a[1]) / len,
          ny = (b[0] - a[0]) / len,
          half = (typeof wide === "function" ? wide(x, y, i) : wide) / 2;
        const lay = (px, py) => at(px, py, Math.max(floor, ground(px, py)) + up);
        left.push(lay(x + nx * (half + shift), y + ny * (half + shift)));
        right.push(lay(x - nx * (half - shift), y - ny * (half - shift)));
      });
      return left.concat(right.reverse());
    },
    /** A ring on the ground. */
    oval(x, y, rx, ry, up = 0.05, n = 28) {
      return Array.from({ length: n }, (_, i) => {
        const a = (i / n) * 6.2832;
        return brush.on(x + Math.cos(a) * rx, y + Math.sin(a) * ry, up);
      });
    },
    /** Warm light around a lit window or lamp. */
    glow(p, r, strength = 1, tint = "255,196,106") {
      if (strength <= 0.02 || r < 1) return;
      const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
      // Fades like light does, without a rim.
      for (const [t, k] of [[0, 0.5], [0.14, 0.36], [0.32, 0.19], [0.55, 0.075], [0.78, 0.02], [1, 0]])
        g.addColorStop(t, `rgba(${tint},${(k * strength).toFixed(4)})`);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = g;
      ctx.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r);
      ctx.restore();
    },
    /**
     * A place to build on. p(u, v, h): u metres to the right along the front, v metres
     * behind the middle, h metres above the floor.
     */
    site(x, y, turn = 0, floor = ground(x, y)) {
      const a = (turn * Math.PI) / 180,
        c = Math.cos(a),
        s = Math.sin(a),
        n = { front: [s, -c, 0], back: [-s, c, 0], right: [c, s, 0], left: [-c, -s, 0], up: [0, 0, 1] },
        toEye = [lens.eye[0] - x, lens.eye[1] - y];
      return {
        x,
        y,
        turn,
        floor,
        n,
        s: lens.scale(y),
        world: (u, v) => [x + u * c - v * s, y + u * s + v * c],
        p: (u, v, up) => at(x + u * c - v * s, y + u * s + v * c, floor + up),
        /** Metres from the floor down to the ground at a corner (slopes need a plinth). */
        drop: (u, v) => floor - ground(x + u * c - v * s, y + u * s + v * c),
        /** The direction of a tilted face, from its direction on the plan and its slope. */
        tilt: (side, rise) => {
          const k = Math.hypot(1, rise);
          return [(n[side][0] * rise) / k, (n[side][1] * rise) / k, 1 / k];
        },
        sees: (side) => n[side][0] * toEye[0] + n[side][1] * toEye[1] > 0,
      };
    },
  };
  return brush;
}

/** Colour of a lit pane, and of a dark one that mirrors the sky. */
export const PANE = { lit: hex("#ffd27c"), hot: hex("#fff0bf") };
export const darkPane = (brush) => mix(hex("#3d4c5c"), brush.light.sky[0], 0.25);
