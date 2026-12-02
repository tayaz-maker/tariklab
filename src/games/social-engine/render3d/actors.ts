// Everything in the 3D world that moves: people, cats, the ferry, gulls and the small marks
// (the ring under whoever the player is facing). Rebuilt every frame into one dynamic mesh.
import { hash } from "../core/rng.ts";
import type { Look } from "../core/types.ts";
import { BOTTOMS, COATS, HAIR, SKIN, TOPS } from "../render/palette.ts";
import { shade } from "../render/iso.ts";
import { SEA_H } from "./city.ts";
import { Geo, MAT, colour, type V3 } from "./geo.ts";

const C = (s: string): V3 => colour(s) ?? [1, 0, 1];
/**
 * How finely people are drawn. Close to, limbs have ten sides and faces their brows and lips; when a
 * figure is a few dozen pixels tall that is all lost on the screen, and half the triangles draw the
 * same picture (a crowded square is rebuilt every frame).
 */
let FINE = true;
export function detail(fine: boolean): void {
  FINE = fine;
}
/** The sides a round shape gets at the present level of detail. */
const N = (sides: number): number => (FINE ? sides : Math.max(6, Math.round(sides * 0.62)));
const T = (g: Geo, a: V3, b: V3, ra: number, rb: number, col: V3): void => g.tube(a, b, ra, rb, col, FINE ? 10 : 6);
const B = (g: Geo, x: number, y: number, h: number, rx: number, rh: number, col: V3, _s = 0, _r = 0): void => g.orb(x, y, h, rx, rx, rh, col, FINE ? 12 : 8, FINE ? 7 : 5);
/** Person units are metres; this many tiles to the metre. */
export const PERSON = 0.8;
/** A leg from hip to ankle is a thigh and a shin (person units). */
const THIGH = 0.4,
  SHIN = 0.36,
  LEG = THIGH + SHIN;

// ---- gait ------------------------------------------------------------------------------------
// People here cover ground quickly for their size, so the stride lengthens with the pace and, from
// a brisk walk up, each foot spends less of the cycle on the ground: a jog and then a run, with both
// feet in the air between steps. The numbers follow how people move: about two and a half steps a
// second at a walk, three at a jog, under four at a run, and the legs swing some thirty degrees
// either way at every pace. The planted foot travels back under the body at exactly the body's own
// speed, which is what keeps it still on the ground.
/** How far apart footfalls land (tiles) at `v` tiles a second. */
export const stepLength = (v: number): number => Math.max(0.3, Math.min(1.15, 0.32 + 0.2 * v));
/** The share of the cycle each foot spends planted: half at a walk, little more than a quarter at a run. */
export const dutyOf = (v: number): number => (v <= 1.6 ? 0.5 : v <= 2.6 ? 0.5 - (v - 1.6) * 0.14 : Math.max(0.27, 0.36 - (v - 2.6) * 0.05));
/** How far fore and aft of the hip the planted foot goes, in leg lengths, at `v` tiles a second. */
export const reachOf = (v: number): number => Math.min(0.72, (dutyOf(v) * stepLength(v)) / (LEG * PERSON));
/**
 * Where one foot is in its cycle. `ph` advances by π a step and `side` is -1 or 1. Gives the foot's
 * place fore (+) or aft of the hip in leg lengths, whether it is planted, and how far through that
 * half of the cycle it is (0–1).
 */
export function footAt(ph: number, side: number, reach: number, duty: number): { x: number; stance: boolean; u: number } {
  const TAU = Math.PI * 2,
    q = (((ph + (side > 0 ? 0 : Math.PI) - Math.PI + Math.PI * duty) % TAU) + TAU) % TAU,
    stance = q < TAU * duty,
    u = stance ? q / (TAU * duty) : (q - TAU * duty) / (TAU * (1 - duty));
  // planted, it goes back at the body's pace; in the air it comes through quickly at first, then reaches
  return { x: stance ? reach * (1 - 2 * u) : -reach * Math.cos(Math.PI * Math.pow(u, 0.8)), stance, u };
}
const ease = (v: number): number => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

export type Pose3 = {
  look: Look; fx: number; fy: number; moving: boolean; act: string; t: number; phase: number; sit: boolean; umbrella?: boolean; talk?: boolean; lie?: boolean; winter?: boolean;
  /** How much of a stride this is (0 standing; about 0.5 at a stroll, 1.4 at a run): eases in and out. */
  amp?: number;
  /** The stride's phase, from the ground actually covered (π a step). */
  ph?: number;
  /** The planted foot's reach in leg lengths and the share of the cycle it is planted (see `reachOf`, `dutyOf`). */
  reach?: number;
  duty?: number;
  /** 0 standing … 1 seated: sitting down and getting up take a moment. */
  settle?: number;
};

export function person(g: Geo, x: number, y: number, h: number, p: Pose3): void {
  // sitting down and getting up take a moment: `settle` runs 0 (standing) to 1 (seated); past the
  // half-way mark the figure is drawn seated, before it the knees bend under a lowering hip
  const settle = p.settle ?? (p.sit ? 1 : 0);
  if (settle > 0.5 !== p.sit) p = { ...p, sit: settle > 0.5 };
  const L = p.look,
    skin = C(SKIN[L.skin]),
    hair = C(HAIR[L.hair]),
    topHex = L.extra & 32 ? "#f08a24" : TOPS[L.top],
    top = C(topHex),
    botHex = BOTTOMS[L.bottom],
    bottom = C(botHex),
    shoe = C("#2a2625"),
    wd = [0.42, 0.47, 0.55][L.build],
    skirt = (L.extra & 512) !== 0;
  // clothes take the light softly; skin lets a little through (see the shader's cloth and skin)
  g.mat = MAT.cloth;
  if (p.lie) {
    g.place(x, y, h, -Math.PI / 4, PERSON);
    g.box(-0.55, -0.32, 0.0, 0.9, 0.32, 0.2, C("#4f9ca5"), 0.86);
    g.mat = MAT.skin;
    B(g, -0.78, 0, 0.2, 0.12, 0.12, skin, 8, 5);
    g.mat = MAT.cloth;
    B(g, -0.83, 0, 0.23, 0.115, 0.1, hair, 7, 4);
    g.place(0, 0, 0);
    g.mat = MAT.plain;
    return;
  }
  // the stride's phase: given from the distance actually walked when known, so feet stay planted
  const ph = p.ph ?? (p.t / 1000) * 9.5 + p.phase * 6.28,
    // how much of a stride this is: eases in as someone sets off and out as they stop
    amp = p.amp ?? (p.moving ? 1 : 0),
    stride = Math.min(1, amp / 0.45),
    duty = p.duty ?? 0.5,
    reach = (p.reach ?? 0.5) * stride,
    runK = Math.max(0, Math.min(1, (0.5 - duty) / 0.2)),
    sw = Math.sin(ph) * amp,
    over = Math.abs(Math.cos(ph)),
    // a walker is highest over the planted foot; a runner is highest in the air between steps
    bob = ((1 - runK) * (over * 0.03 - 0.025) + runK * ((1 - over) * 0.045 - 0.015)) * stride + Math.sin(p.t / 900 + p.phase * 9) * 0.006 * (1 - stride);
  const face = Math.atan2(p.fy, p.fx),
    twist = Math.sin(ph) * 0.09 * amp + Math.sin(p.t / 2300 + p.phase * 11) * 0.05 * (1 - amp);
  // the legs go where the person is going; the shoulders turn a little against the stride
  g.place(x, y, h, face, PERSON);
  const hip = p.sit ? 0.5 + (1 - settle) * 0.3 : 0.8 + bob - settle * 0.3,
    sh = hip + 0.5,
    head = sh + 0.21;

  // ---- legs --------------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const hy = s * 0.115,
      legCol = skirt ? C(shade(SKIN[L.skin], -0.06)) : s > 0 ? bottom : C(shade(botHex, -0.1)),
      r0 = skirt ? 0.062 : 0.1,
      r1 = skirt ? 0.05 : 0.076;
    if (p.sit) {
      const knee: V3 = [0.42, hy, hip + 0.02],
        ankle: V3 = [0.44, hy, 0.08];
      T(g, [0, hy, hip], knee, r0, r1, skirt ? bottom : legCol);
      T(g, knee, ankle, r1, r1 * 0.85, legCol);
      T(g, [0.38, hy, 0.05], [0.56, hy, 0.045], 0.066, 0.06, shoe);
      B(g, 0.6, hy, 0.045, 0.07, 0.05, shoe);
    } else {
      const f = footAt(ph, s, reach, duty),
        // how much of a real step this is: a shuffle on the spot hardly rolls the foot
        k = stride * Math.min(1, reach / 0.3),
        // heel first, then flat, then up on the toes to push off; in the air the toes come up again for the landing
        pitch = (f.stance ? (f.u < 0.18 ? 0.32 * (1 - f.u / 0.18) : -0.75 * ease((f.u - 0.6) / 0.4)) : -0.75 + 1.07 * ease(f.u * 1.15)) * k,
        // a walk barely clears the ground; a run kicks the heel up behind
        lift = f.stance ? 0 : Math.sin(Math.PI * Math.pow(f.u, 0.85)) * (0.06 + 0.2 * runK) * k,
        fx = LEG * f.x,
        cp = Math.cos(pitch),
        sp = Math.sin(pitch),
        // the ankle rides over whichever end of the shoe is on the ground: the heel, or the ball of the foot
        ax = pitch >= 0 ? fx - 0.06 + 0.06 * cp - 0.075 * sp : fx + 0.11 - 0.11 * cp - 0.055 * sp,
        az = (pitch >= 0 ? 0.06 * sp + 0.075 * cp : 0.02 - 0.11 * sp + 0.055 * cp) + lift,
        // two bones from the hip to that ankle; a leg at full stretch gives a few per cent, as a real one does at the hip and ankle
        dz = hip - az,
        dist = Math.hypot(ax, dz),
        stretch = Math.max(1, Math.min(1.07, dist / (LEG - 0.004))),
        l1 = THIGH * stretch,
        l2 = SHIN * stretch,
        d = Math.min(l1 + l2 - 0.001, dist),
        ka = Math.atan2(ax, dz) + Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))),
        knee: V3 = [Math.sin(ka) * l1, hy, hip - Math.cos(ka) * l1],
        kx = ax - knee[0],
        kz = knee[2] - az,
        kl = Math.hypot(kx, kz) || 1,
        ankle: V3 = [knee[0] + (kx / kl) * l2, hy, knee[2] - (kz / kl) * l2],
        // the shoe turns about the ankle with the foot
        R = (dx: number, dh: number, y = hy): V3 => [ankle[0] + dx * cp - dh * sp, y, ankle[2] + dx * sp + dh * cp];
      T(g, [0, hy, hip], knee, r0, r1, legCol);
      T(g, knee, ankle, r1, r1 * 0.8, legCol);
      // a trouser cuff, a proper shoe with a toe cap and a pale sole
      if (!skirt) T(g, [ankle[0] - (kx / kl) * 0.05, hy, ankle[2] + (kz / kl) * 0.05], [ankle[0] - (kx / kl) * 0.005, hy, ankle[2] + (kz / kl) * 0.005], r1 * 0.92, r1 * 0.98, C(shade(botHex, -0.16)));
      T(g, R(-0.06, -0.015), R(0.1, -0.025), 0.068, 0.064, shoe);
      const toe = R(0.14, -0.032);
      B(g, toe[0], hy, toe[2], 0.072, 0.05, shoe);
      const sole = C("#e9e4d6"),
        y0 = hy - 0.066,
        y1 = hy + 0.066;
      g.quad(R(-0.115, -0.062, y0), R(0.21, -0.062, y0), R(0.21, -0.062, y1), R(-0.115, -0.062, y1), sole);
      g.quad(R(-0.115, -0.085, y0), R(0.21, -0.085, y0), R(0.21, -0.085, y1), R(-0.115, -0.085, y1), sole);
      for (const yy of [y0, y1]) g.quad(R(-0.115, -0.085, yy), R(0.21, -0.085, yy), R(0.21, -0.062, yy), R(-0.115, -0.062, yy), sole);
      for (const xx of [-0.115, 0.21]) g.quad(R(xx, -0.085, y0), R(xx, -0.085, y1), R(xx, -0.062, y1), R(xx, -0.062, y0), sole);
    }
  }
  if (skirt) g.lathe(0, 0, [[p.sit ? hip - 0.05 : 0.42, p.sit ? 0.22 : 0.27], [hip - 0.1, 0.2], [hip + 0.08, 0.15]], bottom, N(12), 1.25);
  else g.lathe(0, 0, [[hip - 0.12, 0.095], [hip - 0.02, 0.125], [hip + 0.07, 0.12]], bottom, N(12), (wd / 2 - 0.01) / 0.125);

  // ---- torso -------------------------------------------------------------------------------
  g.place(x, y, h, face + twist, PERSON);
  const tw = (wd / 2 + 0.02) / 0.135;
  // a jacket or jumper with a hem that stands off the hips, a chest, rounded shoulders
  g.lathe(0, 0, [[hip - 0.04, 0.128], [hip + 0.0, 0.134], [hip + 0.2, 0.122], [sh - 0.16, 0.132], [sh - 0.04, 0.136], [sh + 0.015, 0.11], [sh + 0.05, 0.05]], top, N(14), tw);
  g.lathe(0, 0, [[hip - 0.045, 0.131], [hip - 0.02, 0.133]], C(shade(topHex, -0.18)), N(14), tw);
  g.lathe(0, 0, [[sh + 0.02, 0.082], [sh + 0.075, 0.072]], C(shade(topHex, 0.25)), N(10));
  if (!skirt && !p.sit) g.lathe(0, 0, [[hip - 0.085, 0.124], [hip - 0.055, 0.126]], C("#2a2422"), N(12), (wd / 2 - 0.005) / 0.126);
  if (L.extra & 64) {
    g.box(0.1, -0.055, hip + 0.02, 0.142, 0.055, sh - 0.02, C(shade(TOPS[L.top], 0.55)));
    for (let i = 0; i < 3; i++) g.box(0.142, -0.012, hip + 0.1 + i * 0.12, 0.148, 0.012, hip + 0.124 + i * 0.12, C(shade(TOPS[L.top], -0.3)));
    for (const q of [-1, 1]) g.box(0.1, q * 0.055 - 0.012, hip + 0.02, 0.146, q * 0.055 + 0.012, sh - 0.02, C(shade(TOPS[L.top], -0.14)));
  }
  if (L.extra & 32) {
    g.box(-0.142, -wd / 2 + 0.0, sh - 0.3, 0.15, wd / 2 - 0.0, sh - 0.25, C("#f4f1dc"));
    g.box(-0.14, -wd / 2 + 0.005, sh - 0.42, 0.148, wd / 2 - 0.005, sh - 0.37, C("#f4f1dc"));
  }
  if (L.extra & 8) g.box(0.11, -wd / 2 + 0.07, hip - 0.3, 0.152, wd / 2 - 0.07, sh - 0.14, C("#f3efe4"));
  if (L.extra & 16) g.box(-0.09, wd / 2 + 0.0, hip - 0.14, 0.11, wd / 2 + 0.1, hip + 0.1, C("#7a5234"));

  // ---- winter: an overcoat down to the thigh and a scarf wound round the neck -------------------
  if (p.winter) {
    const coat = C(shade(COATS[L.top % COATS.length], -0.05)),
      scarf = C(TOPS[(L.top + 4) % TOPS.length]);
    g.lathe(0, 0, [[hip - (p.sit ? 0.06 : 0.3), 0.15], [hip - 0.1, 0.143], [hip + 0.2, 0.132], [sh - 0.16, 0.142], [sh - 0.04, 0.146], [sh + 0.02, 0.118]], coat, N(14), tw);
    g.lathe(0, 0, [[sh + 0.0, 0.1], [sh + 0.035, 0.112], [sh + 0.085, 0.108], [sh + 0.11, 0.09]], scarf, N(12));
    g.box(0.07, -0.05, sh - 0.2, 0.158, 0.03, sh + 0.03, scarf);
  }
  // ---- arms --------------------------------------------------------------------------------
  // people standing about do something with their hands, and change what every so often
  const idle = !p.moving && !p.sit && !p.talk && p.act !== "carry" && p.act !== "fish" && p.act !== "busk" && p.act !== "work" && p.act !== "serve",
    slot = Math.floor(p.t / 9000 + p.phase * 40),
    pick = Math.abs(Math.sin(slot * 12.9898 + p.phase * 78.233) * 43758.5453) % 1,
    habit = !idle ? 0 : pick < 0.22 ? 1 : pick < 0.36 ? 2 : pick < 0.5 ? 3 : 0;
  const forward = p.act === "carry" || p.act === "fish" || (p.act === "busk" && !p.moving) || p.act === "work" || p.act === "serve";
  for (const s of [-1, 1]) {
    const sy = s * (wd / 2 + 0.035),
      shoulder: V3 = [0, sy, sh - 0.03];
    let elbow: V3, hand: V3;
    if (forward) {
      elbow = [0.1, sy, sh - 0.3];
      hand = [0.33, sy * 0.55, sh - 0.3 + (p.act === "fish" ? 0.08 : 0)];
    } else if (p.talk && s > 0 && !p.moving) {
      const k = Math.sin(p.t / 260 + p.phase * 7) * 0.5 + 0.5;
      elbow = [0.08, sy * 1.05, sh - 0.29];
      hand = [0.3, sy * 0.8, sh - 0.24 + k * 0.16];
    } else if (p.sit) {
      elbow = [0.06, sy, sh - 0.28];
      hand = [0.3, sy * 0.8, hip + 0.1];
    } else if (habit === 1 && s > 0) {
      // reading a phone
      elbow = [0.07, sy * 0.95, sh - 0.3];
      hand = [0.27, sy * 0.35, sh - 0.12];
    } else if (habit === 2) {
      // hands on hips
      elbow = [-0.06, sy * 1.45, sh - 0.27];
      hand = [0.04, sy * 0.95, hip + 0.06];
    } else if (habit === 3) {
      // arms folded
      elbow = [0.05, sy * 1.02, sh - 0.3];
      hand = [0.16, -sy * 0.35, sh - 0.27 + s * 0.02];
    } else {
      // arms swing against the legs; a runner's are bent at the elbow and pump harder
      const a = -s * sw * (0.5 + 0.15 * runK) + 0.04;
      elbow = [Math.sin(a) * 0.26, sy * 1.05, sh - 0.03 - Math.cos(a) * 0.26];
      const b = a + 0.14 + 0.26 * amp + 1.0 * runK * stride;
      hand = [elbow[0] + Math.sin(b) * 0.24, sy * 1.03, elbow[2] - Math.cos(b) * 0.24];
    }
    const sleeve = p.winter ? C(shade(COATS[L.top % COATS.length], s > 0 ? -0.05 : -0.13)) : s > 0 ? top : C(shade(topHex, -0.08));
    B(g, shoulder[0], shoulder[1] * 0.94, shoulder[2] - 0.005, 0.082, 0.08, sleeve);
    T(g, shoulder, elbow, 0.074, 0.064, sleeve);
    T(g, elbow, hand, 0.06, 0.05, L.extra & 1024 && !p.winter ? skin : sleeve);
    if (!(L.extra & 1024)) T(g, [elbow[0] + (hand[0] - elbow[0]) * 0.82, elbow[1] + (hand[1] - elbow[1]) * 0.82, elbow[2] + (hand[2] - elbow[2]) * 0.82], hand, 0.054, 0.054, C(shade(topHex, -0.2)));
    g.mat = MAT.skin;
    B(g, hand[0], hand[1], hand[2] - 0.025, 0.06, 0.066, skin, 5, 3);
    g.mat = MAT.cloth;
  }
  if (habit === 1) g.box(0.262, (wd / 2 + 0.035) * 0.35 - 0.022, sh - 0.13, 0.275, (wd / 2 + 0.035) * 0.35 + 0.022, sh - 0.05, C("#1c1d22"));
  if (p.act === "carry") g.box(0.24, -0.17, sh - 0.42, 0.5, 0.17, sh - 0.2, C("#b98a55"));
  else if (p.act === "fish") {
    T(g, [0.3, 0, sh - 0.24], [1.7, 0, sh + 0.75], 0.014, 0.006, C("#3a2a20"));
    T(g, [1.7, 0, sh + 0.75], [2.3, 0, -h / PERSON - 0.3], 0.004, 0.004, C("#e8e8e8"));
  } else if (L.extra & 256 && (p.act === "busk" || !p.moving)) {
    g.box(0.12, -0.2, hip + 0.05, 0.22, 0.14, hip + 0.4, C("#b0703c"), 0.9);
    T(g, [0.17, 0.1, hip + 0.3], [0.17, 0.62, hip + 0.52], 0.022, 0.018, C("#4a3020"));
  }

  // ---- head --------------------------------------------------------------------------------
  // heads are only a touch larger than life: enough for a face to read across the square
  const HS = 1.22;
  g.place(x, y, h + sh * PERSON * (1 - HS), Math.atan2(p.fy, p.fx) + (p.talk && !p.moving ? Math.sin(p.t / 900 + p.phase * 5) * 0.18 : 0), PERSON * HS);
  g.mat = MAT.skin;
  g.lathe(0, 0, [[sh, 0.052], [sh + 0.1, 0.046]], skin, N(10));
  // a head with a jaw, a nose and ears, so a face reads at any distance
  g.orb(0.006, 0, head + 0.012, 0.106, 0.098, 0.122, skin, N(12), FINE ? 8 : 6);
  g.orb(0.03, 0, head - 0.062, 0.078, 0.074, 0.062, skin, N(10), FINE ? 6 : 4);
  g.orb(0.108, 0, head - 0.012, 0.022, 0.018, 0.03, C(shade(SKIN[L.skin], -0.06)), 6, 4);
  for (const s of [-1, 1]) g.orb(-0.005, s * 0.098, head, 0.022, 0.012, 0.03, C(shade(SKIN[L.skin], -0.05)), 6, 4);
  // lips, brows, and eyes with a white and a dark iris, all rounded into the face (from far off, two dark eyes are the face)
  if (FINE) g.orb(0.1, 0, head - 0.064, 0.012, 0.032, 0.008, C(shade(SKIN[L.skin], -0.28)), 8, 4);
  g.mat = MAT.cloth;
  if (FINE) for (const s of [-1, 1]) g.orb(0.096, s * 0.045, head + 0.046, 0.01, 0.024, 0.0065, C(shade(HAIR[L.hair], -0.1)), 8, 4);
  const dark = C("#231d1c");
  for (const s of [-1, 1]) {
    if (FINE) g.orb(0.094, s * 0.043, head + 0.018, 0.011, 0.018, 0.012, C("#efe9e1"), 8, 5);
    g.orb(0.103, s * 0.043, head + 0.018, FINE ? 0.006 : 0.008, FINE ? 0.0095 : 0.013, FINE ? 0.0105 : 0.014, dark, FINE ? 8 : 5, FINE ? 5 : 3);
  }
  if (L.extra & 2) B(g, 0.035, 0, head - 0.07, 0.082, 0.07, hair, 7, 4);
  if (L.extra & 1) g.box(0.1, -0.04, head - 0.045, 0.118, 0.04, head - 0.028, hair);
  if (L.extra & 4) for (const s of [-1, 1]) g.box(0.105, s * 0.045 - 0.026, head + 0.004, 0.118, s * 0.045 + 0.026, head + 0.042, C("#1a1a1e"));
  const cap = (col: V3, r: number, rh: number, back = 0.028, up = 0.038) => g.orb(-back, 0, head + up, r, r * 0.94, rh, col, N(12), FINE ? 7 : 5);
  const st = L.style;
  if (st === 0 || st === 2 || st === 8 || st === 1 || st === 3 || st === 7) cap(hair, 0.116, 0.118);
  if (st === 1) B(g, 0.05, -0.05, head + 0.09, 0.07, 0.05, hair, 6, 4);
  if (st === 2 || st === 8) g.box(-0.13, -0.1, head - (st === 2 ? 0.3 : 0.2), -0.04, 0.1, head + 0.06, hair, 0.9);
  if (st === 3) B(g, -0.1, 0, head + 0.12, 0.055, 0.055, hair, 6, 4);
  if (st === 4) B(g, -0.035, 0, head - 0.005, 0.112, 0.07, hair, 9, 4);
  if (st === 5) for (let i = 0; i < 7; i++) B(g, -0.03 + Math.cos(i * 0.9) * 0.07, Math.sin(i * 0.9) * 0.085, head + 0.07 + (i % 2) * 0.03, 0.062, 0.058, hair, 6, 4);
  if (st === 6) {
    const scarf = C(TOPS[(L.top + 5) % TOPS.length]);
    cap(scarf, 0.126, 0.13, 0.022, 0.02);
    g.lathe(-0.01, 0, [[sh - 0.04, 0.14], [head - 0.05, 0.1]], scarf, 10);
  }
  if (st === 7) {
    B(g, -0.01, 0, head + 0.105, 0.125, 0.045, C("#55534f"), 9, 4);
    g.box(0.07, -0.07, head + 0.085, 0.17, 0.07, head + 0.1, C("#3f3d3a"));
  }
  if (st === 9) cap(C(TOPS[(L.top + 3) % TOPS.length]), 0.12, 0.125, 0.02, 0.045);
  if (L.extra & 128) {
    g.drum(-0.005, 0, head + 0.07, head + 0.15, 0.12, 0.128, C("#22324a"), 9);
    g.box(0.08, -0.075, head + 0.07, 0.18, 0.075, head + 0.085, C("#141d2c"));
    B(g, 0.115, 0, head + 0.115, 0.018, 0.018, C("#e6c24a"), 5, 3);
  }
  if (p.umbrella) {
    const uc = C(TOPS[(L.top + 2) % TOPS.length]);
    T(g, [0.2, 0.16, sh - 0.3], [0.1, 0.1, head + 0.42], 0.01, 0.01, dark);
    g.lathe(0.1, 0.1, [[head + 0.32, 0.64], [head + 0.42, 0.42], [head + 0.5, 0.02]], uc, 12);
  }
  g.place(0, 0, 0);
  g.mat = MAT.plain;
}

export function cat(g: Geo, x: number, y: number, h: number, coat: number, fx: number, fy: number, act: string, moving: boolean, t: number): void {
  const hex = COATS[coat % COATS.length],
    // a street cat is seldom one colour: a pale bib and socks on the dark ones, grey points on the white
    pale = coat === 4,
    // (a white cat in the sun is cream, not paper)
    col = C(pale ? shade(hex, -0.12) : hex),
    dk = C(shade(hex, -0.3)),
    bib = pale ? C("#b9b2a6") : C("#efe9dc"),
    marked = pale || coat % 2 === 1,
    eye = C(coat === 2 ? "#3f5a2c" : "#c9a53a"),
    nose = C("#c98a86"),
    pupil = C("#141414");
  g.mat = MAT.cloth;
  g.place(x, y, h, Math.atan2(fy, fx || 0.001), 1);
  if (act === "nap" && !moving) {
    // curled up, nose under its tail, breathing slowly
    const br = 1 + Math.sin(t / 900) * 0.035;
    g.orb(0, 0, 0.07 * br, 0.17, 0.13, 0.08 * br, col, N(12), FINE ? 7 : 5);
    B(g, 0.12, 0.06, 0.075, 0.068, 0.058, col, 7, 4);
    for (const sd of [-1, 1]) g.tri([0.1, 0.06 + sd * 0.05, 0.11], [0.14, 0.06 + sd * 0.02, 0.125], [0.12, 0.06 + sd * 0.045, 0.175], dk);
    T(g, [-0.15, 0.02, 0.03], [-0.05, 0.15, 0.035], 0.024, 0.02, dk);
    T(g, [-0.05, 0.15, 0.035], [0.1, 0.14, 0.035], 0.02, 0.014, dk);
  } else {
    const ph = t / 110,
      sit = !moving && act !== "walk";
    const back: V3 = [-0.15, 0, sit ? 0.1 : 0.17],
      front: V3 = [0.12, 0, sit ? 0.2 : 0.18],
      // the spine rides a little with each step, and the head bobs against it
      ride = moving ? Math.sin(ph * 2) * 0.006 : 0,
      hz = front[2] + 0.07 - ride;
    back[2] += ride;
    front[2] -= ride;
    T(g, back, front, sit ? 0.085 : 0.065, 0.06, col);
    // haunches and chest give the body its weight
    B(g, back[0] + 0.02, 0, back[2] - (sit ? 0.01 : 0.005), sit ? 0.095 : 0.074, sit ? 0.095 : 0.07, col, 8, 5);
    B(g, front[0] - 0.01, 0, front[2] - 0.012, 0.066, 0.068, marked ? bib : col, 8, 5);
    // the head: skull, muzzle, ears, eyes that catch the light
    B(g, 0.19, 0, hz, 0.068, 0.062, col, 8, 5);
    B(g, 0.238, 0, hz - 0.018, 0.034, 0.028, marked ? bib : col, 6, 4);
    for (const sd of [-1, 1]) {
      g.tri([0.165, sd * 0.058, hz + 0.035], [0.215, sd * 0.02, hz + 0.05], [0.185, sd * 0.052, hz + 0.118], dk);
      if (FINE) {
        g.mat = MAT.gloss;
        g.glow = 0.7;
        g.orb(0.238, sd * 0.032, hz + 0.012, 0.012, 0.014, 0.014, eye, 6, 4);
        g.orb(0.248, sd * 0.032, hz + 0.012, 0.005, 0.006, 0.011, pupil, 5, 3);
        g.glow = 0;
        g.mat = MAT.cloth;
      }
    }
    if (FINE) g.orb(0.27, 0, hz - 0.012, 0.008, 0.01, 0.007, nose, 5, 3);
    for (const [lx, k] of [[-0.13, 0], [0.1, Math.PI]] as [number, number][])
      for (const sd of [-1, 1]) {
        const sw = moving ? Math.sin(ph + k + (sd > 0 ? 0 : Math.PI)) * 0.06 : 0,
          lift = moving ? Math.max(0, Math.cos(ph + k + (sd > 0 ? 0 : Math.PI))) * 0.022 : 0,
          top: V3 = [lx, sd * 0.04, sit && lx < 0 ? 0.06 : 0.15],
          paw: V3 = [lx + sw + (sit && lx < 0 ? 0.08 : 0), sd * 0.045, 0.012 + lift],
          knee: V3 = [(top[0] + paw[0]) / 2 + (lx < 0 ? -0.012 : 0.008), (top[1] + paw[1]) / 2, (top[2] + paw[2]) / 2];
        T(g, top, knee, 0.024, 0.019, col);
        T(g, knee, paw, 0.019, 0.016, marked ? bib : col);
        B(g, paw[0] + 0.012, paw[1], paw[2], 0.021, 0.014, marked ? bib : col, 6, 4);
      }
    // the tail carried up in a curve, its tip never still
    const wag = Math.sin(t / 420) * 0.08,
      tip = Math.sin(t / 230 + 1) * 0.03;
    T(g, [-0.16, 0, back[2] + 0.02], [-0.25, wag * 0.5, back[2] + 0.1], 0.021, 0.018, col);
    T(g, [-0.25, wag * 0.5, back[2] + 0.1], [-0.29, wag, back[2] + 0.2], 0.018, 0.015, col);
    T(g, [-0.29, wag, back[2] + 0.2], [-0.27, wag * 1.6 + tip, back[2] + 0.29], 0.015, 0.011, dk);
  }
  g.mat = MAT.plain;
  g.place(0, 0, 0);
}

/** The Daramcık ferry: hull origin at (bx, by), bow to the west, towards the pier. */
export function ferry(g: Geo, bx: number, by: number, t: number, moving: boolean, night: number): void {
  const bob = Math.sin(t / 900) * 0.025 + (moving ? Math.sin(t / 370) * 0.012 : 0),
    white = C("#f2efe6"),
    cream = C("#e4decd"),
    navy = C("#1d2f4a"),
    red = C("#b3261e"),
    wood = C("#8a6b48"),
    glass = C("#ffd89a"),
    dim = C("#27384d");
  g.mat = MAT.plain;
  g.place(bx, by, SEA_H + bob, 0, 1);
  const outline: [number, number][] = [[-1.7, 1.5], [-0.9, 0.7], [0.2, 0.12], [1.4, 0], [11.4, 0], [12.2, 0.35], [12.45, 1.5], [12.2, 2.65], [11.4, 3], [1.4, 3], [0.2, 2.88], [-0.9, 2.3]];
  const prism = (pts: [number, number][], h0: number, h1: number, col: V3, top: V3 | null, grow = 0) => {
    const cx = 5.4,
      cy = 1.5,
      up = pts.map(([x, y]): [number, number] => [x + Math.sign(x - cx) * grow, y + Math.sign(y - cy) * grow]);
    for (let i = 0; i < pts.length; i++) {
      const k = (i + 1) % pts.length;
      g.quad([pts[k][0], pts[k][1], h0], [pts[i][0], pts[i][1], h0], [up[i][0], up[i][1], h1], [up[k][0], up[k][1], h1], col);
    }
    if (top) for (let i = 1; i < pts.length - 1; i++) g.tri([up[0][0], up[0][1], h1], [up[i + 1][0], up[i + 1][1], h1], [up[i][0], up[i][1], h1], top);
  };
  if (moving) {
    // churned water astern and a curl of foam off the hull: flecks that come and go
    const foam = C("#b9d8de");
    for (let i = 0; i < 70; i++) {
      const u = (i * 0.618034 + t / 2600) % 1,
        side = ((i * 7) % 11) / 10 - 0.5,
        x = 12.5 + u * 13,
        y = 1.5 + side * (1.4 + u * 4.2),
        r = (0.09 + ((i * 13) % 7) * 0.022) * (1 - u * 0.75) * (0.7 + 0.3 * Math.sin(t / 240 + i));
      if (r > 0.02) g.quad([x - r * 2, y - r, -0.012 - bob], [x + r * 2, y - r, -0.012 - bob], [x + r * 2, y + r, -0.012 - bob], [x - r * 2, y + r, -0.012 - bob], foam);
    }
    for (let i = 0; i < 26; i++) {
      const u = (i * 0.618034 + t / 1900) % 1,
        s2 = i % 2 ? 1 : -1,
        x = -1.6 + u * 9,
        y = 1.5 + s2 * (1.55 + u * 1.5),
        r = 0.08 * (1 - u);
      if (r > 0.015) g.quad([x - r * 2.4, y - r, -0.012 - bob], [x + r * 2.4, y - r, -0.012 - bob], [x + r * 2.4, y + r, -0.012 - bob], [x - r * 2.4, y + r, -0.012 - bob], foam);
    }
  }
  prism(outline, -0.3, 0.16, navy, null, 0.0);
  prism(outline, 0.16, 0.24, red, null, 0.02);
  prism(outline.map(([x, y]): [number, number] => [x + Math.sign(x - 5.4) * 0.02, y + Math.sign(y - 1.5) * 0.02]), 0.24, 0.72, white, wood, 0.06);
  // bulwark round the bow and the stern
  const rail = (pts: [number, number][], h0: number, h1: number, every: number) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i],
        [cx, cy] = pts[i + 1],
        n = Math.max(1, Math.round(Math.hypot(cx - ax, cy - ay) / every));
      g.tube([ax, ay, h1], [cx, cy, h1], 0.022, 0.022, white, 5, false);
      g.tube([ax, ay, (h0 + h1) / 2], [cx, cy, (h0 + h1) / 2], 0.012, 0.012, white, 4, false);
      for (let q = 0; q <= n; q++) g.tube([ax + ((cx - ax) * q) / n, ay + ((cy - ay) * q) / n, h0], [ax + ((cx - ax) * q) / n, ay + ((cy - ay) * q) / n, h1], 0.014, 0.014, white, 4, false);
    }
  };
  rail([[1.5, 2.95], [0.2, 2.85], [-0.9, 2.3], [-1.65, 1.5], [-0.9, 0.7], [0.2, 0.15], [1.5, 0.05]], 0.72, 1.08, 0.45);
  rail([[10.9, 2.95], [11.5, 2.95], [12.2, 2.6], [12.4, 1.5], [12.2, 0.4], [11.5, 0.05], [10.9, 0.05]], 0.72, 1.08, 0.45);
  // saloon deck with a row of windows, lit from within at night
  const win = (x0: number, y0: number, x1: number, y1: number, h0: number, h1: number) => {
    // glass that holds the sky and the water by day, and the saloon's light after dusk
    g.mat = MAT.gloss;
    g.glow = 1;
    g.on = night > 0.1 ? 0.7 : 0;
    g.box(x0, y0, h0, x1, y1, h1, night > 0.1 ? glass : dim);
    g.glow = 0;
    g.on = 0;
    g.mat = MAT.plain;
  };
  const cabin = (x0: number, x1: number, y0: number, y1: number, h0: number, h1: number, step: number, col: V3) => {
    g.box(x0, y0, h0, x1, y1, h1, col);
    const wh0 = h0 + (h1 - h0) * 0.42,
      wh1 = h0 + (h1 - h0) * 0.84;
    for (let x = x0 + 0.22; x + step * 0.62 < x1 - 0.1; x += step) {
      win(x, y1 - 0.01, x + step * 0.62, y1 + 0.012, wh0, wh1);
      win(x, y0 - 0.012, x + step * 0.62, y0 + 0.01, wh0, wh1);
    }
    for (let y = y0 + 0.2; y + 0.42 < y1 - 0.1; y += 0.6) {
      win(x1 - 0.01, y, x1 + 0.012, y + 0.42, wh0, wh1);
      win(x0 - 0.012, y, x0 + 0.01, y + 0.42, wh0, wh1);
    }
    g.box(x0 - 0.02, y0 - 0.02, h0 + (h1 - h0) * 0.3, x1 + 0.02, y1 + 0.02, h0 + (h1 - h0) * 0.36, navy);
  };
  cabin(1.9, 10.6, 0.32, 2.68, 0.72, 1.5, 0.62, white);
  g.box(1.3, 0.05, 1.5, 11.3, 2.95, 1.57, cream);
  g.box(1.3, 0.05, 1.57, 11.3, 2.95, 1.585, wood, 0.985);
  rail([[7.9, 2.9], [11.25, 2.9], [11.25, 0.1], [7.9, 0.1]], 1.58, 1.95, 0.5);
  rail([[1.35, 0.1], [1.35, 2.9]], 1.58, 1.95, 0.5);
  // benches on the open after deck
  for (const x of [8.5, 9.4, 10.3]) for (const y of [0.55, 1.75]) {
    g.box(x, y, 1.585, x + 0.5, y + 0.7, 1.78, wood);
    g.box(x + 0.42, y, 1.78, x + 0.5, y + 0.7, 2.0, wood);
  }
  cabin(2.9, 7.6, 0.55, 2.45, 1.585, 2.3, 0.6, white);
  g.box(2.6, 0.35, 2.3, 8.0, 2.65, 2.36, cream);
  // wheelhouse, forward and a step higher
  cabin(1.75, 3.0, 0.8, 2.2, 1.585, 2.55, 0.5, white);
  g.box(1.6, 0.65, 2.55, 3.15, 2.35, 2.61, cream);
  // the funnel: cream with a red band and a black top, raked a little aft
  g.lathe(6.0, 1.5, [[2.36, 0.46], [2.9, 0.43]], cream, 16, 0.8);
  g.lathe(6.0, 1.5, [[2.9, 0.435], [3.12, 0.425]], red, 16, 0.8);
  g.lathe(6.0, 1.5, [[3.12, 0.43], [3.36, 0.42], [3.36, 0.36]], C("#1c1c1f"), 16, 0.8);
  // mast, flag and lifebuoys
  g.tube([2.4, 1.5, 2.61], [2.4, 1.5, 3.7], 0.022, 0.012, cream, 5, false);
  const fl = Math.sin(t / 240) * 0.06;
  g.quad([2.44, 1.5, 3.62], [3.05, 1.5 + fl, 3.6], [3.05, 1.5 + fl, 3.28], [2.44, 1.5, 3.3], red);
  for (const x of [3.6, 6.9, 9.6]) {
    g.orb(x, 2.7, 1.02, 0.13, 0.03, 0.13, C("#e8742c"), 10, 6);
    g.orb(x, 2.715, 1.02, 0.07, 0.03, 0.07, white, 8, 4);
  }
  // fenders along the side
  for (const x of [1.2, 4.2, 7.2, 10.2]) g.orb(x, 3.05, 0.42, 0.11, 0.06, 0.14, C("#2a2a2c"), 8, 5);
  g.place(0, 0, 0);
}

/**
 * The street's old tram: a single red-and-cream car on four wheels with rounded ends, enamel that
 * takes the sky, a row of windows, an arched roof with a raised lantern, a trolley pole and a lamp
 * at each end. Runs along x.
 */
export function tram(g: Geo, x: number, y: number, h: number, dir: number, t: number, night: number, moving: boolean): void {
  const red = C("#a5322b"),
    redD = C("#7f241f"),
    cream = C("#efe6cf"),
    roof = C("#5c6166"),
    iron = C("#26282b"),
    wood = C("#8a6b48"),
    brass = C("#c9a44a"),
    sway = moving ? Math.sin(t / 210) * 0.006 : 0,
    lit = night > 0.35 ? 0.5 : 0,
    // dark glass by day, a lit saloon after dusk (amber, so the cream posts still stand out against it)
    glass = lit ? C("#f0b662") : C("#2c4252");
  g.mat = MAT.plain;
  g.place(x, y, h + sway, dir > 0 ? 0 : Math.PI, 1);
  const L = 1.75,
    Wd = 0.5,
    // the ends are rounded: half an oval drum past each end of the saloon
    E = 0.32,
    S = L - E,
    oval = Wd / E;
  // running gear: a truck with four wheels, guards at both ends
  g.box(-1.1, -0.36, 0.12, 1.1, 0.36, 0.26, iron);
  for (const wx of [-0.72, 0.72])
    for (const wy of [-0.43, 0.43]) {
      // iron wheels: a tyre, a flat face and a hub
      g.tube([wx, wy - 0.03, 0.17], [wx, wy + 0.03, 0.17], 0.17, 0.17, iron, 14, false);
      const face = wy + Math.sign(wy) * 0.03;
      for (let i = 0; i < 14; i++) {
        const a0 = (i / 14) * Math.PI * 2,
          a1 = ((i + 1) / 14) * Math.PI * 2;
        g.tri([wx, face, 0.17], [wx + Math.cos(a0) * 0.17, face, 0.17 + Math.sin(a0) * 0.17], [wx + Math.cos(a1) * 0.17, face, 0.17 + Math.sin(a1) * 0.17], C("#34373b"));
      }
      g.tube([wx, face, 0.17], [wx, face + Math.sign(wy) * 0.015, 0.17], 0.05, 0.04, brass, 6, true);
    }
  for (const e of [-1, 1]) g.box(e * (L + 0.1) - 0.04, -0.4, 0.1, e * (L + 0.1) + 0.04, 0.4, 0.2, iron);
  // the body, in enamel: a dark skirt, red sides, a brass rail, a cream waist
  g.mat = MAT.gloss;
  g.glow = 0;
  g.on = 0;
  const bands: [number, number, V3, number][] = [
    [0.26, 0.34, redD, 0],
    [0.34, 0.86, red, 0],
    [0.84, 0.9, brass, 0.006],
    [0.9, 1.02, cream, 0],
    [1.62, 1.7, cream, 0.012],
  ];
  for (const [h0, h1, col, out] of bands) {
    g.box(-S, -Wd - out, h0, S, Wd + out, h1, col);
    for (const e of [-1, 1]) g.lathe(e * S, 0, [[h0, E + out], [h1, E + out]], col, 14, oval);
  }
  // window posts down the sides and round the ends
  const bays = 6;
  for (let i = 0; i <= bays; i++) {
    const px = -S + (2 * S * i) / bays;
    for (const sgn of [-1, 1]) g.box(px - 0.028, sgn * Wd - 0.028, 1.02, px + 0.028, sgn * Wd + 0.028, 1.62, cream);
  }
  for (const e of [-1, 1])
    for (const a of [-0.62, 0, 0.62]) g.tube([e * (S + Math.cos(a) * E), Math.sin(a) * Wd, 1.02], [e * (S + Math.cos(a) * E), Math.sin(a) * Wd, 1.62], 0.026, 0.026, cream, 5, false);
  // the glass between them
  g.glow = 1;
  g.on = lit;
  for (const sgn of [-1, 1]) g.box(-S, sgn * Wd - 0.01, 1.03, S, sgn * Wd + 0.01, 1.61, glass);
  for (const e of [-1, 1]) g.lathe(e * S, 0, [[1.03, E - 0.012], [1.61, E - 0.012]], glass, 14, oval);
  g.glow = 0;
  g.on = 0;
  // an arched roof with rounded ends, and the raised lantern along its ridge
  g.arch(-S, S, -Wd - 0.06, Wd + 0.06, 1.7, 0.11, roof, 8);
  for (const e of [-1, 1]) g.orb(e * S, 0, 1.7, E + 0.07, Wd + 0.06, 0.11, roof, 14, 6);
  g.box(-S + 0.2, -Wd + 0.2, 1.78, S - 0.2, Wd - 0.2, 1.9, cream);
  g.arch(-S + 0.14, S - 0.14, -Wd + 0.16, Wd - 0.16, 1.9, 0.05, roof, 6);
  g.mat = MAT.plain;
  // the trolley pole trails behind, up to where the wire would be
  g.tube([0.2, 0, 1.94], [-1.5, 0, 2.75], 0.018, 0.012, iron, 5, false);
  g.orb(-1.5, 0, 2.75, 0.03, 0.03, 0.03, brass, 5, 3);
  // a lamp and a number board at each end; the leading lamp is lit
  for (const e of [-1, 1]) {
    g.box(e * (L - 0.06), -0.2, 1.7, e * (L - 0.02), 0.2, 1.84, iron);
    g.mat = MAT.glow;
    g.glow = e > 0 ? 2.4 : 0.5;
    g.orb(e * (L + 0.02), 0, 0.62, 0.065, 0.065, 0.065, e > 0 ? C("#fff0c0") : C("#c0392b"), 8, 5);
    g.glow = 0;
    g.mat = MAT.plain;
    // the driver's platform: a dash and a brass handle
    g.box(e * (S - 0.02), -0.3, 0.9, e * (S + 0.08), 0.3, 1.08, wood);
    g.tube([e * (S + 0.03), 0.12, 1.08], [e * (S + 0.03), 0.12, 1.2], 0.012, 0.012, brass, 4, false);
  }
  g.place(0, 0, 0);
}

/** A fishing boat working its way along the strait: wooden hull, a wheelhouse, a mast with a riding light, nets aft. */
export function trawler(g: Geo, x: number, y: number, dir: number, t: number, night: number): void {
  const bob = Math.sin(t / 800 + x) * 0.03,
    hull = C("#2f6f8a"),
    white = C("#f2efe6"),
    wood = C("#8a6b48"),
    red = C("#b3261e");
  g.mat = MAT.plain;
  // foam where she has been
  const foam = C("#b9d8de");
  for (let i = 0; i < 28; i++) {
    const u = (i * 0.618034 + t / 2200) % 1,
      side = ((i * 7) % 11) / 10 - 0.5,
      wx = x - dir * (1.6 + u * 6),
      wy = y + side * (0.5 + u * 2.2),
      r = 0.07 * (1 - u * 0.8);
    g.quad([wx - r * 2, wy - r, SEA_H + 0.012], [wx + r * 2, wy - r, SEA_H + 0.012], [wx + r * 2, wy + r, SEA_H + 0.012], [wx - r * 2, wy + r, SEA_H + 0.012], foam);
  }
  g.place(x, y, SEA_H + bob, dir > 0 ? 0 : Math.PI, 1);
  const pts: [number, number][] = [[-1.5, -0.42], [0.9, -0.5], [1.7, -0.25], [2.0, 0], [1.7, 0.25], [0.9, 0.5], [-1.5, 0.42], [-1.65, 0]];
  for (let i = 0; i < pts.length; i++) {
    const k = (i + 1) % pts.length;
    g.quad([pts[k][0] * 0.9, pts[k][1] * 0.8, -0.2], [pts[i][0] * 0.9, pts[i][1] * 0.8, -0.2], [pts[i][0], pts[i][1], 0.36], [pts[k][0], pts[k][1], 0.36], hull);
    g.quad([pts[k][0], pts[k][1], 0.36], [pts[i][0], pts[i][1], 0.36], [pts[i][0], pts[i][1], 0.44], [pts[k][0], pts[k][1], 0.44], white);
  }
  for (let i = 1; i < pts.length - 1; i++) g.tri([pts[0][0], pts[0][1], 0.3], [pts[i + 1][0], pts[i + 1][1], 0.3], [pts[i][0], pts[i][1], 0.3], wood);
  g.box(-0.1, -0.3, 0.3, 0.75, 0.3, 0.95, white);
  g.box(-0.16, -0.34, 0.95, 0.81, 0.34, 1.0, red);
  // the wheelhouse windows: sea and sky in them by day, a lamp behind them by night
  g.mat = MAT.gloss;
  g.glow = 1;
  g.on = night > 0.3 ? 0.7 : 0;
  const pane = night > 0.3 ? C("#f0b662") : C("#27384d");
  g.box(0.752, -0.24, 0.6, 0.756, 0.24, 0.86, pane);
  g.box(0.0, 0.302, 0.6, 0.6, 0.306, 0.86, pane);
  g.box(0.0, -0.306, 0.6, 0.6, -0.302, 0.86, pane);
  g.mat = MAT.glow;
  g.glow = 1.4;
  g.on = 1;
  g.orb(-0.25, 0, 1.92, 0.035, 0.035, 0.035, night > 0.3 ? C("#fff2c0") : C("#d8d8d0"), 5, 3);
  g.on = 0;
  g.glow = 0;
  g.mat = MAT.plain;
  g.tube([-0.25, 0, 0.3], [-0.25, 0, 1.9], 0.025, 0.018, wood, 5, false);
  g.tube([-0.25, 0, 1.5], [-1.3, 0, 0.75], 0.016, 0.012, wood, 4, false);
  // nets heaped aft, a couple of floats
  g.orb(-1.0, 0, 0.36, 0.34, 0.3, 0.14, C("#3d6b4f"), 8, 4);
  for (const q of [-1, 1]) g.orb(-0.85, q * 0.18, 0.47, 0.05, 0.05, 0.05, C("#e0563f"), 5, 3);
  g.place(0, 0, 0);
}

export function gull(g: Geo, x: number, y: number, h: number, dir: number, flap: number): void {
  const w: V3 = [0.96, 0.96, 0.94],
    grey: V3 = [0.72, 0.75, 0.78],
    tip: V3 = [0.2, 0.2, 0.22];
  g.mat = MAT.plain;
  g.place(x, y, h, dir, 1);
  g.orb(0, 0, 0, 0.17, 0.055, 0.05, w, 8, 5);
  g.orb(0.16, 0, 0.02, 0.045, 0.04, 0.04, w, 6, 4);
  g.tri([0.2, -0.012, 0.02], [0.2, 0.012, 0.02], [0.27, 0, 0.01], [0.95, 0.72, 0.2]);
  g.tri([-0.15, -0.04, 0], [-0.15, 0.04, 0], [-0.27, 0, 0.0], w);
  for (const s of [-1, 1]) {
    // a wing in two parts: it lifts from the shoulder and bends at the wrist
    const el: V3 = [-0.01, s * 0.24, 0.02 + flap * 0.1],
      tp: V3 = [-0.07, s * 0.52, 0.01 + flap * 0.24];
    g.quad([0.07, s * 0.03, 0.02], [-0.07, s * 0.03, 0.02], [el[0] - 0.07, el[1], el[2]], [el[0] + 0.06, el[1], el[2]], grey);
    g.tri([el[0] + 0.06, el[1], el[2]], [el[0] - 0.07, el[1], el[2]], [tp[0] + 0.02, tp[1] - s * 0.1, tp[2] - 0.02], grey);
    g.tri([el[0] - 0.07, el[1], el[2]], tp, [tp[0] + 0.02, tp[1] - s * 0.1, tp[2] - 0.02], tip);
  }
  g.place(0, 0, 0);
}

export function pigeon(g: Geo, x: number, y: number, h: number, dir: number, flying: boolean, t: number, i: number): void {
  const grey: V3 = [0.56, 0.58, 0.64],
    pale: V3 = [0.66, 0.68, 0.73],
    dark: V3 = [0.3, 0.32, 0.38],
    sheen: V3 = [0.27, 0.42, 0.4];
  g.mat = MAT.plain;
  g.place(x, y, h, dir, 1);
  // on the ground it nods as it walks and dips to peck; a plump body, a glossy neck, a small dark head
  const peck = !flying && hash(i, Math.floor(t / 700)) > 0.6 ? 1 : 0,
    nod = flying ? 0 : Math.sin(t / 140 + i * 2.1) * 0.008,
    hx = 0.09 + peck * 0.035 + nod,
    hz = 0.14 - peck * 0.09;
  g.orb(0, 0, 0.078, 0.088, 0.05, 0.047, grey, 9, 5);
  g.orb(0.05, 0, 0.086 - peck * 0.02, 0.042, 0.04, 0.042, pale, 7, 4);
  g.tube([0.055, 0, 0.1 - peck * 0.02], [hx - 0.008, 0, hz - 0.014], 0.027, 0.019, sheen, 6, false);
  g.orb(hx, 0, hz, 0.025, 0.023, 0.023, dark, 7, 4);
  g.tri([hx + 0.02, -0.007, hz + 0.002], [hx + 0.02, 0.007, hz + 0.002], [hx + 0.05, 0, hz - 0.01], [0.24, 0.22, 0.2]);
  // tail
  g.quad([-0.07, -0.024, 0.085], [-0.07, 0.024, 0.085], [-0.155, 0.032, 0.062], [-0.155, -0.032, 0.062], dark);
  if (flying) {
    const f = Math.sin(t / 60 + i) * 0.13;
    for (const s of [-1, 1]) {
      // a wing in two parts, beating from the shoulder
      const el: V3 = [-0.005, s * 0.11, 0.09 + f * 0.5],
        tip: V3 = [-0.05, s * 0.23, 0.09 + f];
      g.quad([0.05, s * 0.03, 0.09], [-0.06, s * 0.03, 0.09], [el[0] - 0.055, el[1], el[2]], [el[0] + 0.045, el[1], el[2]], pale);
      g.tri([el[0] + 0.045, el[1], el[2]], [el[0] - 0.055, el[1], el[2]], tip, grey);
    }
  } else
    for (const s of [-1, 1]) {
      // folded wings with their two dark bars, and pink feet
      g.orb(-0.018, s * 0.041, 0.086, 0.072, 0.014, 0.034, pale, 7, 4);
      for (const bx of [-0.045, -0.075]) g.quad([bx, s * 0.056, 0.07], [bx - 0.012, s * 0.056, 0.07], [bx - 0.02, s * 0.05, 0.1], [bx - 0.008, s * 0.05, 0.1], dark);
      g.tube([0.012, s * 0.02, 0.035], [0.018, s * 0.022, 0.003], 0.0045, 0.0045, [0.82, 0.45, 0.42], 3, false);
    }
  g.place(0, 0, 0);
}
/** A glowing ring on the ground. */
export function ring(g: Geo, x: number, y: number, r: number, col: V3): void {
  g.mat = MAT.glow;
  g.glow = 1.6;
  g.on = 1;
  const n = 28;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      b = ((i + 1) / n) * Math.PI * 2;
    g.quad([x + Math.cos(a) * r, y + Math.sin(a) * r, 0.03], [x + Math.cos(b) * r, y + Math.sin(b) * r, 0.03], [x + Math.cos(b) * (r + 0.05), y + Math.sin(b) * (r + 0.05), 0.03], [x + Math.cos(a) * (r + 0.05), y + Math.sin(a) * (r + 0.05), 0.03], col);
  }
  g.glow = 0;
  g.on = 0;
  g.mat = MAT.plain;
}
