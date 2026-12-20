import type { Look } from "../core/types.ts";
import { SKIN, HAIR, TOPS, BOTTOMS, COATS } from "./palette.ts";
import { type Ctx, ellipse, rrect, line, poly, shade } from "./iso.ts";

// People and cats are drawn as small vector figures every frame, so they can walk,
// sit, sip tea, fish, sweep, play the guitar and turn towards whoever they talk to.
export type Pose = {
  look: Look;
  fx: number;
  fy: number;
  moving: boolean;
  act: string;
  t: number;
  phase: number;
  sit: boolean;
  umbrella?: boolean;
  talk?: boolean;
  lie?: boolean;
  /** Out of doors in deep winter: a coat and a scarf. */
  winter?: boolean;
  /** In a fight: how far the near fist is thrown (0..1), how far the body is knocked back (0..1). */
  strike?: number;
  reel?: number;
  /** Knocked down on the pavement: lying where they fell, in their own clothes. */
  down?: boolean;
};

const ink = (col: string): string => shade(col, -0.5);

/** Fill a shape and give it a thin outline in a darker tone of its own colour. */
function part(c: Ctx, fill: string, path: () => void, lw = 0.7): void {
  c.beginPath();
  path();
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = ink(fill);
  c.lineWidth = lw;
  c.stroke();
}

export function drawPerson(c: Ctx, X: number, Y: number, p: Pose): void {
  const L = p.look,
    sdx = p.fx - p.fy,
    back = p.fx + p.fy < -0.2,
    flip = sdx < -0.05 ? -1 : 1;
  const skin = SKIN[L.skin],
    hair = HAIR[L.hair],
    top = p.winter ? COATS[(L.top + L.bottom) % COATS.length] : TOPS[L.top],
    bottom = BOTTOMS[L.bottom],
    wd = [10.4, 11.6, 13.4][L.build],
    skirt = (L.extra & 512) !== 0;
  const ph = (p.t / 1000) * 9.5 + p.phase * 6.28,
    sw = p.moving ? Math.sin(ph) : 0,
    bob = p.moving ? Math.abs(Math.sin(ph)) * 1.4 : Math.sin(p.t / 900 + p.phase * 9) * 0.4;
  ellipse(c, X, Y, p.lie ? 14 : 7.5, p.lie ? 5 : 3.2, "rgba(20,20,30,0.16)");
  c.save();
  c.translate(X, Y);
  if (p.lie || p.down) {
    // asleep: a head on the pillow and a rise under the blanket; knocked down: legs, a body and a head on the stones
    if (p.down) part(c, bottom, () => c.ellipse(10, -6, 8, 3.6, 0.1, 0, Math.PI * 2));
    part(c, p.down ? top : "#4f9ca5", () => c.ellipse(3, -9, 13, 5, 0, 0, Math.PI * 2));
    part(c, skin, () => c.ellipse(-10, -11, 5, 4.6, 0, 0, Math.PI * 2));
    ellipse(c, -11.5, -12.5, 5, 3.4, hair);
    c.restore();
    return;
  }
  c.scale(flip * 1.12, 1.12);
  c.lineJoin = "round";
  // a blow taken: the body leans back from the feet and gives a step
  const reel = p.reel ?? 0;
  if (reel > 0.01) {
    c.translate(-reel * 3, 0);
    c.rotate(-reel * 0.24);
  }
  // a stylised build: a large head, a stocky body, shorter legs
  const HEAD = 0.96;
  const hip = p.sit ? -10 : -19.5 - bob * 0.4,
    sh = hip - 16,
    hy = sh - 5.4 - bob * 0.2;
  const shoe = "#2a2625";

  // ---- legs -----------------------------------------------------------------------------
  if (p.sit) {
    // seated: shins drop from the knees, which come forward towards the viewer
    const f = back ? -1.2 : 2.6;
    for (const s of [-1, 1]) {
      if (back) part(c, shade(bottom, -0.1), () => c.roundRect(s * 2.7 - 2, hip - 1.5, 4, 5, 1.6));
      part(c, shade(bottom, -0.14), () => c.roundRect(s * 3 - 1.8 + f, hip + 2.4, 3.6, 7.4, 1.4));
      part(c, shoe, () => c.roundRect(s * 3 - 2.1 + f + (back ? 0 : 0.6), hip + 8.8, 5, 2.6, 1.2));
    }
  } else {
    for (const s of [-1, 1]) {
      const stride = s * sw * 3.4,
        lift = Math.max(0, s * Math.sin(ph)) * (p.moving ? 2.2 : 0);
      if (!skirt) part(c, s > 0 ? bottom : shade(bottom, -0.12), () => {
        // thigh and shin meet at a knee that leads the stride
        const knee = s * 2.3 + stride * 0.62,
          ky = hip * 0.47 - lift * 0.6;
        c.moveTo(s * 2.3 - 2.1, hip - 1);
        c.lineTo(s * 2.3 + 2.1, hip - 1);
        c.lineTo(knee + 1.9, ky);
        c.lineTo(s * 2.2 + 1.55 + stride, -1.8 - lift);
        c.lineTo(s * 2.2 - 1.55 + stride, -1.8 - lift);
        c.lineTo(knee - 1.9, ky);
        c.closePath();
      });
      else part(c, shade(skin, -0.08), () => c.roundRect(s * 2.2 - 1.2 + stride * 0.6, -9.5, 2.4, 8 - lift, 1));
      part(c, shoe, () => c.roundRect(s * 2.2 - 1.9 + stride + (back ? -0.4 : 0.6), -2.6 - lift, 4.6, 2.6, 1.2));
    }
    if (skirt) part(c, bottom, () => {
      c.moveTo(-wd / 2 - 0.3, hip - 3);
      c.lineTo(wd / 2 + 0.3, hip - 3);
      c.lineTo(wd / 2 + 2.8 + sw * 0.6, -8.5);
      c.lineTo(-wd / 2 - 2.8 + sw * 0.6, -8.5);
      c.closePath();
    });
  }

  // ---- arms ----------------------------------------------------------------------------
  const arm = (side: number, swing: number, raise: number, col: string, len = 1) => {
    c.save();
    c.translate(side * (wd / 2 - 0.4), sh + 2.2);
    c.rotate(side * -0.1 + swing * 0.32 - raise);
    part(c, col, () => c.roundRect(-1.7, -0.6, 3.4, 13.4 * len, 1.7));
    part(c, skin, () => c.ellipse(0, 13.8 * len, len > 1 ? 2.3 : 1.75, len > 1 ? 2.3 : 1.85, 0, 0, Math.PI * 2), 0.5);
    c.restore();
  };
  const fight = p.act === "fight",
    strike = p.strike ?? 0;
  const sip = p.act === "tea" ? Math.max(0, Math.sin(p.t / 2600 + p.phase * 20)) ** 6 : 0;
  const gest = p.talk ? Math.sin(p.t / 260 + p.phase * 4) * 0.5 + 0.6 : 0;
  // a guard: the far fist up by the chin
  if (fight) arm(-1, 0, 2.1, shade(top, -0.14), 0.72);
  else arm(-1, -sw, 0, shade(top, -0.14));

  // ---- torso ---------------------------------------------------------------------------
  part(c, top, () => {
    c.moveTo(-wd / 2 + 1.6, sh);
    c.quadraticCurveTo(0, sh - 1.6, wd / 2 - 1.6, sh);
    c.quadraticCurveTo(wd / 2 + 0.6, sh + 1, wd / 2 + 0.2, sh + 4);
    c.lineTo(wd / 2 - 0.9, hip + 1.6);
    c.quadraticCurveTo(0, hip + 3, -wd / 2 + 0.9, hip + 1.6);
    c.lineTo(-wd / 2 - 0.2, sh + 4);
    c.quadraticCurveTo(-wd / 2 - 0.6, sh + 1, -wd / 2 + 1.6, sh);
  });
  if (!back) {
    if (L.extra & 64) {
      // an open cardigan or jacket over a lighter shirt
      part(c, shade(top, 0.55), () => {
        c.moveTo(-1.6, sh + 0.2);
        c.lineTo(1.6, sh + 0.2);
        c.lineTo(1.2, hip + 1.8);
        c.lineTo(-1.2, hip + 1.8);
        c.closePath();
      }, 0.4);
    } else {
      c.strokeStyle = ink(top);
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(-1.8, sh - 0.4);
      c.lineTo(0.2, sh + 2.4);
      c.lineTo(2.2, sh - 0.4);
      c.stroke();
    }
    c.fillStyle = "rgba(255,255,255,0.14)";
    c.fillRect(-wd / 2 + 1.4, sh + 1.5, 1.6, hip - sh - 2);
  }
  if (!skirt && !p.sit) {
    c.fillStyle = ink(bottom);
    c.fillRect(-wd / 2 + 1, hip - 0.2, wd - 2, 1.3);
  }
  if (p.sit && !back) {
    // the lap: thighs foreshortened towards the camera, drawn over the hem of the top
    for (const s of [-1, 1]) part(c, s > 0 ? bottom : shade(bottom, -0.08), () => c.ellipse(s * 2.9 + 1.6, hip + 1.8, 3.1, 3.5, 0.25 * s, 0, Math.PI * 2));
  }
  if (L.extra & 32) {
    part(c, "#f08a24", () => c.roundRect(-wd / 2 + 0.2, sh + 1, wd - 0.4, hip - sh - 0.5, 2.6));
    c.fillStyle = "#f4f1dc";
    c.fillRect(-wd / 2 + 0.4, sh + 6, wd - 0.8, 1.7);
    c.fillRect(-wd / 2 + 0.4, sh + 10.5, wd - 0.8, 1.7);
  }
  if (L.extra & 8 && !back) {
    part(c, "#f3efe4", () => c.roundRect(-wd / 2 + 1.8, sh + 5, wd - 3.6, hip - sh + 5, 1.4), 0.5);
    c.strokeStyle = "#f3efe4";
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(-wd / 2 + 2.4, sh + 5);
    c.lineTo(-1, sh - 0.4);
    c.moveTo(wd / 2 - 2.4, sh + 5);
    c.lineTo(1.4, sh - 0.4);
    c.stroke();
  }
  if (L.extra & 16) {
    line(c, -wd / 2 + 1, sh + 0.6, wd / 2 - 0.5, hip - 1, "#3a2a20", 1.3);
    part(c, "#7a5234", () => c.roundRect(wd / 2 - 2.4, hip - 4.6, 6, 6.4, 1.3));
  }
  if (L.extra & 256 && (p.act === "busk" || !p.moving)) {
    c.save();
    c.translate(0.5, hip - 6);
    c.rotate(-0.5);
    part(c, "#b9763a", () => c.ellipse(0, 0, 6.2, 4.8, 0, 0, Math.PI * 2));
    ellipse(c, 0, 0, 1.7, 1.7, "#3a2412");
    part(c, "#6b3f1c", () => c.roundRect(5, -1, 13.5, 2, 0.8), 0.4);
    c.restore();
  }

  // ---- near arm and whatever the hands are doing -------------------------------------------
  if (fight) {
    // guard, and the near fist thrown straight out at the one in front
    arm(1, 0, 1.9 - strike * 0.45, top, 0.74 + strike * 0.58);
  } else if (p.act === "fish") {
    arm(1, 0, 1.0, top);
    line(c, wd / 2 + 6, sh - 2, wd / 2 + 30, sh - 26, "#3a2a20", 1.2);
    line(c, wd / 2 + 30, sh - 26, wd / 2 + 33 + Math.sin(p.t / 800) * 1.5, 16, "rgba(240,240,240,0.7)", 0.6);
  } else if (p.act === "sweep") {
    const sx = Math.sin(p.t / 300) * 3;
    arm(1, sx * 0.3, 0.5, top);
    line(c, wd / 2 + 2, sh + 6, wd / 2 + 9 + sx, -1, "#7a5638", 1.4);
    part(c, "#d9b24a", () => c.roundRect(wd / 2 + 5 + sx, -3.4, 8, 3.4, 1), 0.5);
  } else if (p.act === "carry") {
    // a parcel tied with string, held against the hip
    arm(1, 0, 0.75, top);
    part(c, "#c49a62", () => c.roundRect(wd / 2 - 0.5, sh + 6.5, 8.5, 7, 1.2), 0.5);
    line(c, wd / 2 + 3.7, sh + 6.5, wd / 2 + 3.7, sh + 13.5, "#7a4b2a", 0.8);
    line(c, wd / 2 - 0.5, sh + 10, wd / 2 + 8, sh + 10, "#7a4b2a", 0.8);
  } else if (p.act === "busk") arm(1, Math.sin(p.t / 110) * 0.6, 0.9, top);
  else if (p.act === "feed") arm(1, Math.sin(p.t / 420) * 0.6, 0.7, top);
  else if (sip > 0.02) {
    arm(1, 0, 1.2 + sip * 1.3, top);
    part(c, "#b5351f", () => c.roundRect(wd / 2 + 3.2 - sip * 4, sh + 3 - sip * 8, 2.6, 3.6, 0.7), 0.4);
  } else arm(1, sw, gest, top);

  // ---- head ----------------------------------------------------------------------------
  part(c, shade(skin, -0.1), () => c.roundRect(-1.5, sh - 2.6, 3, 3.6, 1), 0.4);
  if (p.winter) {
    // a wool scarf wound round the neck, one end hanging down the front
    const wool = TOPS[(L.top + 3) % TOPS.length];
    part(c, wool, () => c.roundRect(-4.2, sh - 2.4, 8.4, 3.6, 1.6), 0.5);
    if (!back) part(c, shade(wool, -0.08), () => c.roundRect(1, sh + 0.4, 2.6, 7, 1), 0.4);
  }
  // everything above the neck is drawn at head scale around the head's own centre
  c.save();
  c.translate(0, hy);
  c.scale(HEAD, HEAD);
  c.translate(0, -hy);
  const longHair = L.style === 2 || L.style === 8;
  if (longHair) part(c, hair, () => c.roundRect(back ? -6.2 : -6.8, hy - 3, back ? 12.4 : 4.8, L.style === 2 ? 13 : 9.5, 2.4));
  part(c, skin, () => c.ellipse(0, hy, 6.3, 6.6, 0, 0, Math.PI * 2));
  if (!back) {
    part(c, skin, () => c.ellipse(-5.6, hy + 0.6, 1.3, 1.8, 0, 0, Math.PI * 2), 0.4);
    // eyes, with a blink every few seconds
    const blink = (p.t / 1000 + p.phase * 7) % 4.3 < 0.13 ? 0.15 : 1.05;
    c.fillStyle = "#231d1c";
    c.beginPath();
    c.ellipse(0.9, hy + 0.2, 0.85, blink, 0, 0, Math.PI * 2);
    c.ellipse(4.2, hy + 0.2, 0.85, blink, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(214,110,96,0.32)";
    c.beginPath();
    c.ellipse(-0.6, hy + 2.6, 1.5, 1, 0, 0, Math.PI * 2);
    c.ellipse(5, hy + 2.6, 1.3, 1, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = ink(skin);
    c.lineWidth = 0.6;
    c.beginPath();
    if (p.talk && Math.sin(p.t / 150 + p.phase * 30) > 0) c.ellipse(2.6, hy + 3.6, 1, 0.9, 0, 0, Math.PI * 2);
    else {
      c.moveTo(1.5, hy + 3.5);
      c.quadraticCurveTo(2.6, hy + 4.2, 3.8, hy + 3.5);
    }
    c.stroke();
    if (L.extra & 2) part(c, hair, () => c.ellipse(1.6, hy + 2.8, 5.2, 4, 0, 0.05, Math.PI - 0.05), 0.4);
    if (L.extra & 1) part(c, hair, () => c.roundRect(0.2, hy + 2.3, 5, 1.6, 0.8), 0.3);
    if (L.extra & 4) {
      // round wire-rimmed glasses with a faint reflection, not a mask
      c.strokeStyle = "#4a3b33";
      c.lineWidth = 0.45;
      for (const gx of [0.85, 4.55]) {
        c.beginPath();
        c.ellipse(gx, hy + 0.2, 1.75, 1.6, 0, 0, Math.PI * 2);
        c.fillStyle = "rgba(214,234,240,0.3)";
        c.fill();
        c.stroke();
      }
      c.beginPath();
      c.moveTo(2.6, hy + 0.1);
      c.lineTo(2.8, hy + 0.1);
      c.stroke();
    }
  }
  const cap = (col: string, rx: number, ry: number, dy: number) =>
    part(c, col, () => {
      c.ellipse(back ? 0 : -0.5, hy + dy, rx, ry, 0, Math.PI, 0);
      c.closePath();
    });
  if (back && L.style !== 4 && L.style !== 6) part(c, hair, () => c.ellipse(0, hy - 0.4, 6.4, 6.6, 0, 0, Math.PI * 2));
  switch (L.style) {
    case 0:
    case 2:
    case 8:
      cap(hair, 6.6, 6.8, -0.9);
      break;
    case 1:
      cap(hair, 6.7, 7.2, -0.7);
      if (!back) part(c, hair, () => c.roundRect(-6.6, hy - 3.8, 4.8, 4, 1.8), 0.4);
      break;
    case 3:
      cap(hair, 6.6, 6.8, -0.9);
      part(c, hair, () => c.ellipse(back ? 0 : -4, hy - 7, 3.2, 3, 0, 0, Math.PI * 2));
      break;
    case 4:
      c.fillStyle = hair;
      c.fillRect(-6.3, hy - 1.6, 1.9, 3.4);
      if (back) c.fillRect(-5.6, hy + 0.8, 11.2, 2.8);
      break;
    case 5:
      for (const [dx, dy, r] of [[-4.4, -3.8, 3.4], [-1, -6.2, 3.7], [2.9, -5.3, 3.4], [5.1, -2.6, 2.6], [-5.8, -0.6, 2.6]]) part(c, hair, () => c.ellipse(dx, hy + dy, r, r, 0, 0, Math.PI * 2), 0.5);
      break;
    case 6: {
      const scarf = TOPS[(L.top + 5) % TOPS.length];
      part(c, scarf, () => c.roundRect(-5.8, hy + 2, 11.6, 7, 2.8));
      part(c, scarf, () => c.ellipse(back ? 0 : -0.9, hy - 0.9, 7.2, 7.4, 0, 0, Math.PI * 2));
      if (!back) {
        part(c, skin, () => c.ellipse(1.6, hy + 0.7, 4.2, 4.8, 0, 0, Math.PI * 2), 0.4);
        c.fillStyle = "#231d1c";
        c.fillRect(0.3, hy, 1.3, 1.5);
        c.fillRect(3.3, hy, 1.3, 1.5);
      }
      break;
    }
    case 7:
      cap(hair, 6.8, 5.6, -1.2);
      cap("#55534f", 7, 5.4, -2.3);
      if (!back) part(c, "#3f3d3a", () => c.roundRect(0.4, hy - 3.4, 8.2, 2, 1), 0.4);
      break;
    case 9:
      cap(TOPS[(L.top + 3) % TOPS.length], 6.9, 7.4, -0.5);
      break;
  }
  if (L.style !== 4 && L.style !== 6 && L.style !== 9 && !back) {
    // a soft highlight so hair does not read as a flat cap
    c.strokeStyle = "rgba(255,255,255,0.2)";
    c.lineWidth = 1.1;
    c.beginPath();
    c.ellipse(-1.2, hy - 1.6, 4, 4.4, 0, Math.PI * 1.15, Math.PI * 1.6);
    c.stroke();
  }
  if (L.extra & 128) {
    cap("#22324a", 7, 5.6, -2.1);
    if (!back) part(c, "#141d2c", () => c.roundRect(0.4, hy - 3.6, 7.8, 2, 1), 0.4);
    ellipse(c, back ? 0 : 0.5, hy - 5.4, 1.2, 1, "#e6c24a");
  }
  c.restore();
  if (p.umbrella) {
    line(c, 4, sh + 4, 4, hy - 12, "#231d1c", 1);
    const uc = TOPS[(L.top + 2) % TOPS.length];
    part(c, uc, () => {
      c.ellipse(3, hy - 11, 16, 8, 0, Math.PI, 0);
      c.closePath();
    });
    c.strokeStyle = ink(uc);
    c.lineWidth = 0.5;
    for (const dx of [-8, 0, 8]) {
      c.beginPath();
      c.moveTo(3 + dx, hy - 11);
      c.quadraticCurveTo(3 + dx * 0.7, hy - 17.5, 3, hy - 19);
      c.stroke();
    }
  }
  c.restore();
}

export function drawCat(c: Ctx, X: number, Y: number, coat: number, fx: number, act: string, moving: boolean, t: number): void {
  const col = COATS[coat],
    dark = shade(col, -0.3);
  ellipse(c, X, Y + 0.5, 7, 2.6, "rgba(20,20,30,0.22)");
  c.save();
  c.translate(X, Y);
  c.scale(fx < 0 ? -1 : 1, 1);
  if (act === "nap" && !moving) {
    ellipse(c, 0, -3, 6.4, 4.2, col);
    c.strokeStyle = dark;
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(0, -3, 5.6, 0.3, 2.6);
    c.stroke();
    ellipse(c, 3.6, -4.4, 2.8, 2.5, col);
    poly(c, [2, -6, 2.8, -8.4, 4, -6.4], col);
    poly(c, [4.4, -6.4, 5.6, -8.2, 6, -5.6], col);
    c.restore();
    return;
  }
  const step = moving ? Math.sin(t / 70) * 1.6 : 0,
    tail = Math.sin(t / (act === "purr" ? 160 : 520)) * 0.5;
  c.strokeStyle = col;
  c.lineWidth = 1.7;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(-6, -5);
  c.quadraticCurveTo(-11, -7 - tail * 4, -9.5, -12 - tail * 3);
  c.stroke();
  for (const [x, s] of [[-4, 1], [-2.2, -1], [3, -1], [4.8, 1]]) rrect(c, x - 0.8 + s * step * 0.5, -3.4, 1.7, 3.6, 0.7, dark);
  ellipse(c, 0, -5.6, 6.6, 3.5, col);
  if (coat === 0) for (const x of [-3, -0.5, 2]) line(c, x, -8.4, x + 0.8, -5.2, dark, 0.9);
  const hx = 6.4,
    hyy = act === "eat" ? -3.6 : -8.6;
  ellipse(c, hx, hyy, 3.3, 3, col);
  poly(c, [hx - 2.8, hyy - 1.6, hx - 2, hyy - 5, hx - 0.2, hyy - 2.4], col);
  poly(c, [hx + 0.4, hyy - 2.4, hx + 2, hyy - 5, hx + 2.8, hyy - 1.4], col);
  if (coat === 5) ellipse(c, hx + 0.6, hyy + 1, 1.8, 1.5, "#f1eee6");
  c.fillStyle = coat === 3 || coat === 5 ? "#e6c24a" : "#23301f";
  c.fillRect(hx - 0.4, hyy - 0.8, 0.9, 0.9);
  c.fillRect(hx + 1.6, hyy - 0.8, 0.9, 0.9);
  c.restore();
}

/** A small head-and-shoulders portrait for the conversation panel. */
/** A painted head-and-shoulders portrait for the conversation panel: the same person as in the street, seen close. */
export function drawPortrait(c: Ctx, look: Look, size: number): void {
  const L = look,
    skin = SKIN[L.skin],
    hair = HAIR[L.hair],
    top = L.extra & 64 ? COATS[L.top % COATS.length] : TOPS[L.top],
    old = L.hair >= 5,
    k = size / 100;
  c.save();
  c.setTransform(k, 0, 0, k, 0, 0);
  c.lineJoin = c.lineCap = "round";
  // a wall behind them, lit from the upper left
  const bg = c.createRadialGradient(32, 26, 4, 50, 50, 78);
  bg.addColorStop(0, "#4f6a8c");
  bg.addColorStop(0.55, "#2b3f5e");
  bg.addColorStop(1, "#121b2d");
  c.fillStyle = bg;
  c.fillRect(0, 0, 100, 100);
  // close in: the head fills the frame
  c.translate(50, 62);
  c.scale(1.15, 1.15);
  c.translate(-50, -57);
  const fill = (col: string | CanvasGradient, path: () => void): void => {
    c.beginPath();
    path();
    c.fillStyle = col;
    c.fill();
  };
  const stroke = (col: string, w: number, path: () => void): void => {
    c.beginPath();
    path();
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  };
  const scarf = TOPS[(L.top + 5) % TOPS.length];
  // long hair and a headscarf fall behind the shoulders
  if (L.style === 1 || L.style === 3) fill(shade(hair, -0.18), () => c.roundRect(24, 30, 52, 52, 16));
  if (L.style === 6) fill(shade(scarf, -0.2), () => c.roundRect(20, 24, 60, 66, 22));
  // shoulders and chest
  const cloth = c.createLinearGradient(0, 70, 0, 100);
  cloth.addColorStop(0, shade(top, 0.08));
  cloth.addColorStop(1, shade(top, -0.28));
  fill(cloth, () => {
    c.moveTo(4, 100);
    c.bezierCurveTo(6, 82, 22, 76, 38, 73);
    c.lineTo(62, 73);
    c.bezierCurveTo(78, 76, 94, 82, 96, 100);
    c.closePath();
  });
  // the far shoulder is in shadow
  fill("rgba(8,12,24,0.22)", () => {
    c.moveTo(62, 73);
    c.bezierCurveTo(78, 76, 94, 82, 96, 100);
    c.lineTo(70, 100);
    c.closePath();
  });
  if (L.extra & 64) {
    // an open jacket over a shirt, lapels
    fill(shade(TOPS[L.top], 0.5), () => {
      c.moveTo(40, 74);
      c.lineTo(50, 100);
      c.lineTo(60, 74);
      c.closePath();
    });
    for (const sgn of [-1, 1]) fill(shade(top, -0.14), () => {
      c.moveTo(50 + sgn * 10, 73);
      c.lineTo(50 + sgn * 3, 100);
      c.lineTo(50 + sgn * 15, 100);
      c.lineTo(50 + sgn * 17, 80);
      c.closePath();
    });
  } else {
    // a collar or a neckline
    stroke(shade(top, -0.4), 1.4, () => {
      c.moveTo(39, 74);
      c.quadraticCurveTo(50, 84, 61, 74);
    });
  }
  if (L.extra & 8) {
    // an apron: a bib on two straps
    for (const sgn of [-1, 1]) stroke("#e4dfd2", 2.2, () => {
      c.moveTo(50 + sgn * 9, 86);
      c.lineTo(50 + sgn * 12, 74);
    });
    fill("#f3efe4", () => {
      c.moveTo(39, 85);
      c.lineTo(61, 85);
      c.lineTo(66, 104);
      c.lineTo(34, 104);
      c.closePath();
    });
  }
  if (L.extra & 128) {
    // a uniform: epaulettes and a badge
    for (const sgn of [-1, 1]) fill("#141d2c", () => c.roundRect(50 + sgn * 30 - 7, 78, 14, 4, 2));
    fill("#e6c24a", () => c.ellipse(64, 90, 3, 3.6, 0, 0, Math.PI * 2));
  }
  // neck, with the shadow of the jaw on it
  fill(shade(skin, -0.16), () => c.roundRect(42, 60, 16, 18, 5));
  fill("rgba(40,20,20,0.25)", () => c.ellipse(50, 64, 9, 4.5, 0, 0, Math.PI * 2));
  if (L.style === 6) fill(scarf, () => c.roundRect(36, 62, 28, 16, 7));
  // ears
  if (L.style !== 6) for (const sgn of [-1, 1]) {
    fill(shade(skin, -0.08), () => c.ellipse(50 + sgn * 21.5, 49, 3.6, 5.6, 0, 0, Math.PI * 2));
    stroke(shade(skin, -0.3), 0.7, () => c.ellipse(50 + sgn * 21.8, 49, 1.6, 3, 0, 0, Math.PI * 2));
  }
  // the head: a soft oval, narrower at the chin, modelled by light from the upper left
  const face = c.createRadialGradient(42, 36, 3, 50, 48, 32);
  face.addColorStop(0, shade(skin, 0.14));
  face.addColorStop(0.6, skin);
  face.addColorStop(1, shade(skin, -0.2));
  const head = (): void => {
    c.moveTo(29, 44);
    c.bezierCurveTo(28, 22, 72, 22, 71, 44);
    c.bezierCurveTo(71, 58, 63, 71, 50, 72);
    c.bezierCurveTo(37, 71, 29, 58, 29, 44);
    c.closePath();
  };
  fill(face, head);
  // cheeks
  for (const sgn of [-1, 1]) fill("rgba(214,96,84,0.16)", () => c.ellipse(50 + sgn * 12.5, 55, 5.5, 3.6, 0, 0, Math.PI * 2));
  // stubble or a beard
  if (L.extra & 2) {
    fill(shade(hair, 0.02), () => {
      c.moveTo(30, 50);
      c.bezierCurveTo(32, 66, 40, 74, 50, 75);
      c.bezierCurveTo(60, 74, 68, 66, 70, 50);
      c.bezierCurveTo(66, 58, 58, 58, 50, 58);
      c.bezierCurveTo(42, 58, 34, 58, 30, 50);
      c.closePath();
    });
  }
  // eyes: white, iris, pupil, a light in each, a lid above
  for (const sgn of [-1, 1]) {
    const ex = 50 + sgn * 9.4;
    fill("#f7f3ea", () => c.ellipse(ex, 46.5, 4.6, 3.1, 0, 0, Math.PI * 2));
    fill(L.hair === 4 ? "#5b7c8f" : "#4a3222", () => c.ellipse(ex + 0.5, 46.7, 2.5, 2.6, 0, 0, Math.PI * 2));
    fill("#120d0c", () => c.ellipse(ex + 0.5, 46.7, 1.2, 1.25, 0, 0, Math.PI * 2));
    fill("#ffffff", () => c.ellipse(ex - 0.4, 45.7, 0.75, 0.75, 0, 0, Math.PI * 2));
    stroke(shade(skin, -0.55), 1.1, () => {
      c.moveTo(ex - 5, 46);
      c.quadraticCurveTo(ex, 42.2, ex + 5, 46);
    });
    stroke(shade(skin, -0.22), 0.6, () => {
      c.moveTo(ex - 4, 49.6);
      c.quadraticCurveTo(ex, 50.8, ex + 4, 49.6);
    });
    // brows: heavier and darker on the young, sparse and pale on the old
    stroke(old ? shade(hair, -0.1) : shade(hair, -0.1), old ? 1.5 : 2.1, () => {
      c.moveTo(ex - 5.4 * sgn - sgn * 0.4, 40.2 + (sgn > 0 ? 0 : 0));
      c.quadraticCurveTo(ex, 37.6, ex + 5.2 * sgn, 40.6);
    });
  }
  // nose: a shadow down one side and under the tip
  stroke(shade(skin, -0.3), 1.1, () => {
    c.moveTo(51.5, 45);
    c.quadraticCurveTo(54.5, 53, 53, 56);
    c.quadraticCurveTo(50.5, 58, 47.5, 56.5);
  });
  fill("rgba(255,255,255,0.22)", () => c.ellipse(49.3, 52, 1.2, 3.4, 0.1, 0, Math.PI * 2));
  // mouth
  stroke(shade(skin, -0.58), 1.2, () => {
    c.moveTo(43.5, 62.6);
    c.quadraticCurveTo(50, 65.6, 56.5, 62.4);
  });
  if (!(L.extra & 2)) fill("rgba(190,84,84,0.3)", () => c.ellipse(50, 64.9, 4.6, 1.5, 0, 0, Math.PI * 2));
  if (L.extra & 1) fill(shade(hair, -0.04), () => {
    c.moveTo(40, 61.4);
    c.bezierCurveTo(44, 56.4, 56, 56.4, 60, 61.4);
    c.bezierCurveTo(56, 60.6, 52, 60, 50, 60.6);
    c.bezierCurveTo(48, 60, 44, 60.6, 40, 61.4);
    c.closePath();
  });
  // the years: lines at the eyes and the mouth
  if (old) {
    for (const sgn of [-1, 1]) {
      stroke(shade(skin, -0.28), 0.6, () => {
        c.moveTo(50 + sgn * 15.4, 45);
        c.lineTo(50 + sgn * 18, 43.4);
        c.moveTo(50 + sgn * 15.6, 47.4);
        c.lineTo(50 + sgn * 18.4, 47.8);
        c.moveTo(50 + sgn * 6.8, 57.5);
        c.quadraticCurveTo(50 + sgn * 9.6, 61, 50 + sgn * 8.6, 65);
      });
    }
    stroke(shade(skin, -0.2), 0.6, () => {
      c.moveTo(42, 33.5);
      c.quadraticCurveTo(50, 32.3, 58, 33.5);
    });
  }
  // hair and whatever is worn on the head
  const hi = "rgba(255,255,255,0.16)";
  const crown = (col: string, lift: number, brow: number): void =>
    fill(col, () => {
      c.moveTo(27.5, 44);
      c.bezierCurveTo(24, 14 - lift, 76, 14 - lift, 72.5, 44);
      c.bezierCurveTo(70, 34, 64, brow, 50, brow);
      c.bezierCurveTo(36, brow, 30, 34, 27.5, 44);
      c.closePath();
    });
  switch (L.style) {
    case 0:
    case 2:
    case 8:
      crown(hair, 0, 29);
      break;
    case 1:
      crown(hair, 1, 28);
      for (const sgn of [-1, 1]) fill(hair, () => c.roundRect(50 + sgn * 24 - 5, 36, 10, 34, 5));
      break;
    case 3:
      crown(hair, 0, 29);
      fill(hair, () => c.ellipse(50, 15, 9, 8, 0, 0, Math.PI * 2));
      break;
    case 4:
      // bald on top: hair only at the sides
      for (const sgn of [-1, 1]) fill(hair, () => c.ellipse(50 + sgn * 20.5, 40, 3.6, 8, sgn * 0.15, 0, Math.PI * 2));
      fill("rgba(255,255,255,0.2)", () => c.ellipse(44, 29, 7, 3.4, -0.3, 0, Math.PI * 2));
      break;
    case 5:
      crown(hair, 0, 30);
      for (const [dx, dy, r] of [[-19, -22, 8], [-9, -29, 9], [3, -31, 9], [14, -27, 8.5], [21, -18, 7], [-22, -12, 6.5]]) fill(hair, () => c.ellipse(50 + dx, 48 + dy, r, r, 0, 0, Math.PI * 2));
      break;
    case 6:
      // a headscarf: over the crown, close round the face, knotted under the chin
      fill(scarf, () => {
        c.moveTo(25, 50);
        c.bezierCurveTo(20, 10, 80, 10, 75, 50);
        c.bezierCurveTo(75, 62, 66, 74, 50, 76);
        c.bezierCurveTo(60, 70, 68, 58, 67, 44);
        c.bezierCurveTo(66, 30, 34, 30, 33, 44);
        c.bezierCurveTo(32, 58, 40, 70, 50, 76);
        c.bezierCurveTo(34, 74, 25, 62, 25, 50);
        c.closePath();
      });
      stroke(shade(scarf, -0.3), 0.8, () => {
        c.moveTo(31, 30);
        c.quadraticCurveTo(50, 18, 69, 30);
      });
      break;
    case 7:
      crown(hair, -2, 30);
      // a flat cap, peak forward
      fill("#55534f", () => {
        c.moveTo(26, 34);
        c.bezierCurveTo(26, 12, 74, 12, 74, 34);
        c.quadraticCurveTo(50, 27, 26, 34);
        c.closePath();
      });
      fill("#3f3d3a", () => {
        c.moveTo(28, 33.5);
        c.quadraticCurveTo(50, 26.5, 72, 33.5);
        c.quadraticCurveTo(50, 37, 28, 33.5);
        c.closePath();
      });
      break;
    case 9:
      // a knitted cap pulled down to the brows
      fill(TOPS[(L.top + 3) % TOPS.length], () => {
        c.moveTo(27, 38);
        c.bezierCurveTo(24, 10, 76, 10, 73, 38);
        c.quadraticCurveTo(50, 31, 27, 38);
        c.closePath();
      });
      stroke(shade(TOPS[(L.top + 3) % TOPS.length], -0.3), 2.4, () => {
        c.moveTo(27.5, 37);
        c.quadraticCurveTo(50, 30, 72.5, 37);
      });
      break;
  }
  if (L.style !== 4 && L.style !== 6 && L.style !== 9 && L.style !== 7)
    stroke(hi, 2.2, () => {
      c.moveTo(35, 31);
      c.quadraticCurveTo(42, 24.5, 53, 24);
    });
  if (L.extra & 128) {
    // a police cap: band, peak, badge
    fill("#22324a", () => {
      c.moveTo(25, 33);
      c.bezierCurveTo(23, 10, 77, 10, 75, 33);
      c.quadraticCurveTo(50, 27, 25, 33);
      c.closePath();
    });
    fill("#141d2c", () => {
      c.moveTo(27, 33);
      c.quadraticCurveTo(50, 26, 73, 33);
      c.quadraticCurveTo(50, 39, 27, 33);
      c.closePath();
    });
    fill("#e6c24a", () => c.ellipse(50, 21.5, 3.4, 3.8, 0, 0, Math.PI * 2));
  }
  if (L.extra & 4) {
    // round wire-rimmed glasses, a glint on each lens
    for (const sgn of [-1, 1]) {
      fill("rgba(214,234,240,0.2)", () => c.ellipse(50 + sgn * 9.4, 46.6, 6.6, 5.8, 0, 0, Math.PI * 2));
      stroke("#3a2e28", 1, () => c.ellipse(50 + sgn * 9.4, 46.6, 6.6, 5.8, 0, 0, Math.PI * 2));
      stroke("rgba(255,255,255,0.55)", 0.8, () => {
        c.moveTo(50 + sgn * 9.4 - 4, 43.6);
        c.lineTo(50 + sgn * 9.4 - 1.6, 42.4);
      });
    }
    stroke("#3a2e28", 1, () => {
      c.moveTo(47.2, 46);
      c.quadraticCurveTo(50, 44.6, 52.8, 46);
    });
  }
  // light catches the edge of the head and shoulder on the lit side
  stroke("rgba(255,244,214,0.3)", 1.2, () => {
    c.moveTo(29.5, 50);
    c.bezierCurveTo(27.5, 36, 33, 26, 42, 23);
  });
  // and the frame darkens towards its corners
  const vg = c.createRadialGradient(50, 46, 30, 50, 50, 74);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(4,8,18,0.5)");
  c.fillStyle = vg;
  c.fillRect(-20, -20, 140, 140);
  c.restore();
}
