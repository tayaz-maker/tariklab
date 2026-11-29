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
    top = TOPS[L.top],
    bottom = BOTTOMS[L.bottom],
    wd = [9.2, 10.4, 12.2][L.build],
    skirt = (L.extra & 512) !== 0;
  const ph = (p.t / 1000) * 9.5 + p.phase * 6.28,
    sw = p.moving ? Math.sin(ph) : 0,
    bob = p.moving ? Math.abs(Math.sin(ph)) * 1.4 : Math.sin(p.t / 900 + p.phase * 9) * 0.4;
  ellipse(c, X, Y, p.lie ? 14 : 7.5, p.lie ? 5 : 3.2, "rgba(20,20,30,0.16)");
  c.save();
  c.translate(X, Y);
  if (p.lie) {
    // asleep: a head on the pillow and a rise under the blanket
    part(c, "#4f9ca5", () => c.ellipse(3, -9, 13, 5, 0, 0, Math.PI * 2));
    part(c, skin, () => c.ellipse(-10, -11, 5, 4.6, 0, 0, Math.PI * 2));
    ellipse(c, -11.5, -12.5, 5, 3.4, hair);
    c.restore();
    return;
  }
  c.scale(flip * 1.12, 1.12);
  c.lineJoin = "round";
  // adult proportions: long legs, a torso of about the same length, a head a fifth of the height
  const HEAD = 0.72;
  const hip = p.sit ? -10 : -22.5 - bob * 0.4,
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
  const arm = (side: number, swing: number, raise: number, col: string) => {
    c.save();
    c.translate(side * (wd / 2 - 0.4), sh + 2.2);
    c.rotate(side * -0.1 + swing * 0.32 - raise);
    part(c, col, () => c.roundRect(-1.7, -0.6, 3.4, 13.4, 1.7));
    part(c, skin, () => c.ellipse(0, 13.8, 1.75, 1.85, 0, 0, Math.PI * 2), 0.5);
    c.restore();
  };
  const sip = p.act === "tea" ? Math.max(0, Math.sin(p.t / 2600 + p.phase * 20)) ** 6 : 0;
  const gest = p.talk ? Math.sin(p.t / 260 + p.phase * 4) * 0.5 + 0.6 : 0;
  arm(-1, -sw, 0, shade(top, -0.14));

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
  if (p.act === "fish") {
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
export function drawPortrait(c: Ctx, look: Look, size: number): void {
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, "#2b4067");
  g.addColorStop(1, "#16223a");
  c.fillStyle = g;
  c.fillRect(0, 0, size, size);
  const k = (size / 144) * 6.6;
  c.translate(size / 2 - 2 * k, size * 0.1 + 51 * k);
  c.scale(k, k);
  drawPerson(c, 0, 0, { look, fx: 1, fy: 0.4, moving: false, act: "idle", t: 0, phase: 0, sit: false });
  c.restore();
}
