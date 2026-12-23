// Who holds the camera. A shot is a point in the valley, a distance, a side and a height;
// between two shots the camera flies, at rest it breathes, and a hand may turn it.
import { PLACES } from "../village/plan.js";
import { heightAt } from "./land.js";
import { clamp, lerp } from "./vec.js";

const RAD = Math.PI / 180;
/**
 * at: where to look (east, up, towards the viewer); far: metres; yaw: 0 from the south, positive
 * from the east; high: degrees above the horizon; tall, wide: half of what must fit in the free
 * part of the page, as slopes; sway: how much the camera moves by itself.
 */
export const SHOTS = {
  home: { at: [3, 25, -44], far: 212, yaw: 0, high: 8.4, tall: 0.3, wide: 0.385, sway: 1 },
  // Every part of the game leans the camera a little towards what it is about.
  agenda: { at: [2, 22, -40], far: 200, yaw: 4, high: 8.6, tall: 0.3, wide: 0.385, sway: 1 },
  budget: { at: [6, 22, -42], far: 196, yaw: -5, high: 9, tall: 0.3, wide: 0.385, sway: 1 },
  services: { at: [-6, 20, -44], far: 192, yaw: 8, high: 9.6, tall: 0.3, wide: 0.39, sway: 1 },
  business: { at: [12, 21, -46], far: 200, yaw: -9, high: 9.4, tall: 0.3, wide: 0.4, sway: 1 },
  population: { at: [0, 26, -66], far: 206, yaw: 6, high: 12, tall: 0.3, wide: 0.38, sway: 1 },
  people: { at: [0, 18, -36], far: 178, yaw: 3, high: 8.4, tall: 0.3, wide: 0.385, sway: 1 },
  groups: { at: [2, 20, -40], far: 190, yaw: -4, high: 9, tall: 0.3, wide: 0.385, sway: 1 },
  investors: { at: [16, 22, -52], far: 204, yaw: -12, high: 9.4, tall: 0.3, wide: 0.4, sway: 1 },
  files: { at: [6, 22, -42], far: 198, yaw: -3, high: 9, tall: 0.3, wide: 0.385, sway: 1 },
  history: { at: [3, 25, -50], far: 222, yaw: 0, high: 10.5, tall: 0.3, wide: 0.385, sway: 0.6 },
  report: { at: [3, 25, -48], far: 220, yaw: 5, high: 9.6, tall: 0.3, wide: 0.385, sway: 1.4 },
  night: { at: [3, 24, -48], far: 226, yaw: -4, high: 10, tall: 0.3, wide: 0.385, sway: 0.8 },
  watch: { at: [3, 24, -46], far: 196, yaw: 0, high: 8, tall: 0.3, wide: 0.37, sway: 4 },
  opening: { at: [4, 26, -52], far: 214, yaw: 3, high: 8, tall: 0.31, wide: 0.36, sway: 4.4 },
  setup: { at: [-4, 27, -56], far: 206, yaw: -3, high: 7.6, tall: 0.31, wide: 0.36, sway: 1.6 },
  finale: { at: [3, 25, -48], far: 216, yaw: 0, high: 8.6, tall: 0.31, wide: 0.37, sway: 5 },
};
/** One building, seen from a little aside so that two of its walls show. */
export function shotOf(id) {
  const { x, y, w, h, turn } = PLACES[id],
    size = Math.max(w, h * 1.5),
    side = x > 8 ? -1 : 1;
  return { at: [x, heightAt(x, y) + h * 0.42, -y], far: 20 + size * 2.5, yaw: clamp(turn * 0.6 + side * 21, -44, 44), high: id === "farms" || id === "school" ? 19 : 15.5, tall: 0.3, wide: 0.34, sway: 1.5, id };
}
const keep = (s) => ({ ...s, at: [...s.at] });
const soft = (t) => t * t * t * (t * (t * 6 - 15) + 10);

export function createCamera() {
  let from = keep(SHOTS.opening),
    goal = keep(SHOTS.opening),
    now = keep(SHOTS.opening),
    time = 1,
    long = 1,
    clock = Math.random() * 50;
  /** What the player's hand has done to the shot. */
  const hand = { yaw: 0, high: 0, far: 1, x: 0, z: 0, spin: 0, tilt: 0, held: false },
    /** Where the mouse is, -1 to 1, followed slowly. */
    mouse = { x: 0, y: 0, tx: 0, ty: 0 },
    /** The free part of the page as shares, followed quickly. */
    free = { x0: 0, y0: 0, x1: 1, y1: 1 };
  let wish = { ...free },
    settled = false,
    /** 1 where the free part is tall enough for hill and meadow; less on a phone, where the houses fill it. */
    room = 1;

  return {
    hand,
    get flying() {
      return time < 1;
    },
    get shot() {
      return goal;
    },
    /** Flies to another shot in so many seconds; 0 cuts. */
    goTo(shot, seconds = 1.6) {
      const same = goal.id === shot.id && goal.at.every((v, i) => v === shot.at[i]) && goal.yaw === shot.yaw && goal.far === shot.far;
      if (same && seconds) return;
      from = keep(now);
      // The hand's turns are part of where the flight starts, and are gone when it lands.
      from.yaw += hand.yaw;
      from.high += hand.high;
      from.far *= hand.far;
      from.at[0] += hand.x;
      from.at[2] += hand.z;
      Object.assign(hand, { yaw: 0, high: 0, far: 1, x: 0, z: 0, spin: 0, tilt: 0 });
      now = keep(from);
      goal = keep(shot);
      // A longer way takes a little longer.
      const way = Math.hypot(...goal.at.map((v, i) => v - from.at[i])) + Math.abs(goal.far - from.far) + Math.abs(goal.yaw - from.yaw);
      long = seconds * clamp(0.62 + way / 260, 0.62, 1.3);
      time = seconds ? 0 : 1;
      if (!seconds) now = keep(goal);
    },
    /** The part of the page the village may count on: shares of width and height, and its height in points. */
    setFree(rect, quick = false, tall = 600) {
      room = clamp(tall / 400, 0.6, 1);
      wish = rect;
      if (quick || !settled) Object.assign(free, rect);
      settled = true;
    },
    point(x, y) {
      mouse.tx = x;
      mouse.ty = y;
    },
    turn(dx, dy) {
      hand.yaw = clamp(hand.yaw - dx, -50 - now.yaw, 50 - now.yaw);
      hand.high = clamp(hand.high + dy, 3.2 - now.high, 56 - now.high);
      hand.spin = -dx;
      hand.tilt = dy;
    },
    /** Closer or further; (x, z) is the point of the valley that stays under the finger. */
    zoom(k, at = null) {
      const old = hand.far,
        far = clamp(old * k, 34 / now.far, Math.max(1, 262 / now.far));
      if (at) {
        const t = 1 - far / old;
        hand.x = clamp(hand.x + (at[0] - now.at[0] - hand.x) * t, -120 - now.at[0], 120 - now.at[0]);
        hand.z = clamp(hand.z + (at[2] - now.at[2] - hand.z) * t, -190 - now.at[2], 34 - now.at[2]);
      }
      if (far > old) {
        const back = clamp((far - old) / Math.max(0.01, 1 - Math.min(old, 0.99)), 0, 1);
        hand.x *= 1 - back;
        hand.z *= 1 - back;
      }
      hand.far = far;
    },
    /** One step in time. Returns what the lens needs; shape: width over height of the page. */
    step(dt, shape, still = false) {
      if (time < 1) {
        time = Math.min(1, time + dt / long);
        const k = soft(time),
          rise = Math.sin(time * Math.PI) * clamp(Math.hypot(goal.at[0] - from.at[0], goal.at[2] - from.at[2]) / 130, 0, 0.5);
        for (let i = 0; i < 3; i++) now.at[i] = lerp(from.at[i], goal.at[i], k);
        now.far = Math.exp(lerp(Math.log(from.far), Math.log(goal.far), k)) * (1 + rise * 0.24);
        for (const key of ["yaw", "high", "tall", "wide", "sway"]) now[key] = lerp(from[key], goal[key], k);
        now.high += rise * 7;
      } else if (!still) {
        // The hand lets go: the village turns on a little and comes to rest.
        if (!hand.held && Math.abs(hand.spin) + Math.abs(hand.tilt) > 0.002) {
          const [s, t] = [hand.spin, hand.tilt],
            k = Math.exp(-dt * 4.2);
          hand.yaw = clamp(hand.yaw + s, -50 - now.yaw, 50 - now.yaw);
          hand.high = clamp(hand.high + t, 3.2 - now.high, 56 - now.high);
          hand.spin = s * k;
          hand.tilt = t * k;
        }
      }
      const f = 1 - Math.exp(-dt * 5.5),
        m = 1 - Math.exp(-dt * 2.6);
      let moved = 0;
      for (const key of ["x0", "y0", "x1", "y1"]) {
        const d = wish[key] - free[key];
        moved = Math.max(moved, Math.abs(d));
        free[key] = still || Math.abs(d) < 0.0004 ? wish[key] : free[key] + d * f;
      }
      mouse.x += (mouse.tx - mouse.x) * m;
      mouse.y += (mouse.ty - mouse.y) * m;
      clock += dt;
      const near = clamp((now.far * hand.far) / 210, 0.35, 1),
        drift = still ? 0 : now.sway,
        yaw = now.yaw + hand.yaw + Math.sin(clock * 0.085) * 1.5 * drift + (still ? 0 : mouse.x * -1.5),
        high = clamp(now.high + hand.high + Math.sin(clock * 0.061 + 1) * 0.35 * Math.min(1.6, drift) + (still ? 0 : mouse.y * 0.7), 2.6, 60),
        far = now.far * hand.far * (1 + (still ? 0 : Math.sin(clock * 0.047 + 2) * 0.012 * Math.min(2, drift))),
        at = [now.at[0] + hand.x, now.at[1] + (hand.x || hand.z ? heightAt(now.at[0] + hand.x, -(now.at[2] + hand.z)) - heightAt(now.at[0], -now.at[2]) : 0) * 0.8, now.at[2] + hand.z],
        [sy, cy, sh, ch] = [Math.sin(yaw * RAD), Math.cos(yaw * RAD), Math.sin(high * RAD), Math.cos(high * RAD)],
        eye = [at[0] + sy * ch * far, at[1] + sh * far, at[2] + cy * ch * far];
      // Never into a hill.
      eye[1] = Math.max(eye[1], heightAt(eye[0], -eye[2]) + 3.4);
      const part = [Math.max(0.12, free.x1 - free.x0), Math.max(0.12, free.y1 - free.y0)],
        slope = Math.max(now.tall * lerp(1, room, clamp((now.far - 90) / 90, 0, 1)), now.wide / ((part[0] / part[1]) * shape)) / part[1];
      return {
        eye,
        at,
        fov: 2 * Math.atan(Math.min(1.15, slope)),
        shift: [1 - free.x0 - free.x1, free.y0 + free.y1 - 1],
        focus: [1 - (free.y0 + free.y1) / 2 - 0.02, (part[1] * (near < 0.6 ? 0.3 : 0.4))],
        moved: moved > 0.0006,
      };
    },
  };
}
