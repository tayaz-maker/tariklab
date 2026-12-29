import { MOTION } from "./motion.ts";
// What happens leaves a mark for a moment: dust under a runner's heel, prints in the snow, coins that jump, sparks and
// sweat off a blow, a column of light when a level is gained. Everything is a few flat pixels with a place in the world
// (cells across and down, picture pixels up) and a life of its own; nothing here is part of the simulation.
import { CH, CW } from "./buildings.ts";
import { OUT, Pix, hex } from "./pix.ts";

type Bit = {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  /** Pull towards the ground, picture pixels a second a second. */
  g: number;
  born: number; life: number;
  col: string; w: number; h: number;
  /** Lies on the ground, under people. */
  flat?: boolean;
  /** Bounces once off the ground. */
  hops?: number;
  coin?: boolean;
  /** A small picture instead of a block: a heart, or a dark cloud. */
  art?: keyof typeof ART;
};
export type Ground = "stone" | "grass" | "snow" | "wet" | "wood";
const LIMIT = 520;

const ART: Record<"heart" | "cloud" | "check", [string[], Record<string, string>]> = {
  check: [["0000000011", "0000000111", "0000001110", "1100011100", "1110111000", "0111110000", "0011100000", "0002000000"], { 1: "#7dffb0", 2: "#2bb5a2" }],
  heart: [["01101100", "12211110", "12111110", "11111130", "01111300", "00113000", "00030000"].map((r) => r.slice(0, 7)), { 1: "#ff5f8f", 2: "#ffd0e0", 3: "#c8285f" }],
  cloud: [["00111000", "01222110", "12222221", "13222231", "01111110"].map((r) => r.slice(0, 8)), { 1: "#4a3a6a", 2: "#8a7ab0", 3: "#5a4a80" }],
};
const drawn = new Map<string, HTMLCanvasElement>();
function art(name: keyof typeof ART): HTMLCanvasElement {
  let cv = drawn.get(name);
  if (!cv) {
    const [rows, cols] = ART[name],
      g = new Pix(rows[0].length + 2, rows.length + 2);
    rows.forEach((r, y) => [...r].forEach((k, x) => k !== "0" && g.p(x + 1, y + 1, hex(cols[k]))));
    cv = g.line(OUT).canvas();
    drawn.set(name, cv);
  }
  return cv;
}

export function createFx() {
  let bits: Bit[] = [],
    columns: { x: number; y: number; born: number; life: number; col: string }[] = [],
    kicks: { born: number; life: number; px: number; dx: number; dy: number }[] = [],
    calm = false,
    now = 0;
  // Cosmetic scatter has its own repeatable sequence and never touches a save.
  let scatter = 83;
  const rnd = (a: number, b: number): number => {
    scatter = (Math.imul(scatter, 1664525) + 1013904223) >>> 0;
    return a + scatter / 4294967296 * (b - a);
  };
  const add = (b: Partial<Bit> & Pick<Bit, "x" | "y" | "col">): void => {
    if (bits.length >= LIMIT) bits.shift();
    bits.push({ z: 0, vx: 0, vy: 0, vz: 0, g: 0, born: now, life: 500, w: 1, h: 1, ...b });
  };
  return {
    /** Less of everything that jumps about, for whoever asked their device for less motion. */
    setCalm(v: boolean): void {
      if (v && !calm) {
        kicks.length = columns.length = 0;
        bits = bits.filter((b) => b.flat);
      }
      calm = v;
    },
    /** A foot comes down. */
    step(x: number, y: number, ground: Ground, run: boolean, foot: number, fx: number, fy: number): void {
      // the print is to the side of the line walked
      const ox = -fy * 0.09 * (foot ? 1 : -1),
        oy = fx * 0.12 * (foot ? 1 : -1);
      if (ground === "snow") return add({ x: x + ox, y: y + oy, col: "#8fa6d8", w: 3, h: 2, life: 14000, flat: true });
      if (calm) return;
      if (ground === "wet") {
        for (let i = 0; i < (run ? 5 : 2); i++) add({ x: x + ox, y: y + oy, vx: rnd(-1.4, 1.4) - fx, vy: rnd(-0.3, 0.3), vz: rnd(18, run ? 46 : 28), g: 190, life: 380, col: i % 2 ? "#d8ecff" : "#8fc0f0" });
        return;
      }
      if (!run) return;
      const cols = ground === "grass" ? ["#7ccf62", "#4c9b4c"] : ground === "wood" ? ["#e8c89a", "#c8a070"] : ["#fff0d0", "#d8c0a0"];
      for (let i = 0; i < 3; i++) add({ x: x - fx * 0.2 + rnd(-0.1, 0.1), y: y - fy * 0.2, vx: -fx * rnd(0.3, 1.2) + rnd(-0.3, 0.3), vy: -fy * 0.4, vz: rnd(6, 16), g: ground === "grass" ? 80 : 10, life: rnd(260, 460), col: cols[i % 2], w: i ? 2 : 1, h: i ? 2 : 1 });
    },
    /** Tyres: tracks in the snow, spray off a wet road, dust off grass and sand, rubber left in a hard turn. */
    wheel(x: number, y: number, ux: number, uy: number, v: number, ground: Ground, slide: boolean, half: number): void {
      const bx = x - ux * 0.55,
        by = y - uy * 0.5;
      for (const s of half ? [-half, half] : [0]) {
        const px = bx - uy * s,
          py = by + ux * s * 0.8;
        if (ground === "snow") add({ x: px, y: py, col: "#93a8d6", w: 2, h: 2, life: 9000, flat: true });
        else if (slide && ground !== "grass") add({ x: px, y: py, col: "#241a3a", w: 2, h: 2, life: 4200, flat: true });
        if (calm) continue;
        if (ground === "wet" && v > 1.5) for (let i = 0; i < (slide ? 4 : 2); i++) add({ x: px, y: py, vx: -ux * rnd(0.6, 2) + rnd(-0.8, 0.8), vy: -uy * rnd(0.4, 1.4) + rnd(-0.3, 0.3), vz: rnd(14, 20 + v * 6), g: 190, life: rnd(260, 420), col: i % 2 ? "#d8ecff" : "#8fc0f0" });
        else if (ground === "grass" && v > 1) add({ x: px, y: py, vx: -ux * rnd(0.4, 1.4) + rnd(-0.5, 0.5), vy: -uy * rnd(0.2, 1), vz: rnd(14, 34), g: 120, life: rnd(260, 460), col: rnd(0, 1) < 0.5 ? "#7ccf62" : "#8a6a48", w: 2, h: 2 });
        else if (slide && ground !== "snow") add({ x: px, y: py, vx: -ux * 0.4 + rnd(-0.3, 0.3), vz: rnd(4, 12), life: rnd(360, 640), col: rnd(0, 1) < 0.5 ? "#e8e0f0" : "#b8b0cc", w: 3, h: 3 });
      }
    },
    /** Metal meets something that does not give: sparks, glass and a hard knock. */
    crash(x: number, y: number, ux: number, uy: number, weight: number): void {
      if (calm) return;
      for (let i = 0; i < 10 + weight * 16; i++) add({ x, y, z: rnd(4, 16), vx: -ux * rnd(0.2, 3) + rnd(-1.6, 1.6), vy: -uy * rnd(0.2, 2) + rnd(-1, 1), vz: rnd(12, 62), g: 210, hops: 1, life: rnd(380, 820), col: ["#ffe08a", "#ffffff", "#ff9a3a", "#bfe8ff"][i % 4], w: i % 4 ? 1 : 2, h: i % 4 ? 1 : 2 });
      if (!calm) this.kick(2 + weight * 5, 180 + weight * 220, Math.abs(ux) > 0.3 ? Math.sign(ux) : 0.3, Math.abs(uy) > 0.3 ? Math.sign(uy) : 0.2);
    },
    /** A sliver of the lit doorway, at the foot of the person who crossed it. */
    door(x: number, y: number, entered: boolean): void {
      if (calm) return;
      for (const side of [-1, 1]) add({ x: x + side * (entered ? 0.5 : 0.1), y: y + 0.18, z: 1,
        vx: side * (entered ? -1.5 : 1.5), vz: 18, life: MOTION.door, col: entered ? "#ffe39b" : "#87fff2", w: 2, h: 6 });
    },
    /** Money: coins jump out of the hand that pays and into the one that is paid. */
    coins(x: number, y: number, amount: number, gain: boolean): void {
      const n = Math.max(1, Math.min(10, Math.round(Math.log2(Math.abs(amount) + 1.5))));
      if (calm) return;
      for (let i = 0; i < n; i++)
        add(gain ? { x: x + rnd(-1, 1), y: y + 0.12, z: rnd(40, 56), vx: 0, vz: rnd(10, 40), g: 210, hops: 1, life: MOTION.collect, born: now + i * 40, col: "#ffc93f", w: 3, h: 3, coin: true } : { x, y: y + 0.12, z: 18, vx: rnd(-1.6, 1.6), vy: rnd(0, 0.5), vz: rnd(36, 62), g: 230, hops: 1, life: MOTION.pay, born: now + i * 32, col: "#ffc93f", w: 3, h: 3, coin: true });
    },
    /** A blow lands: `weight` 0..1, thrown towards `dir`. `z` is how high. */
    blow(x: number, y: number, dir: number, weight: number, z = 22): void {
      if (calm) return;
      const n = 5 + Math.round(weight * 12);
      for (let i = 0; i < n; i++) add({ x, y: y + 0.1, z: z + rnd(-3, 4), vx: dir * rnd(0.6, 3.4) * (0.6 + weight), vy: rnd(-0.6, 0.6), vz: rnd(8, 58), g: 210, hops: i % 3 ? 0 : 1, life: rnd(420, 760), col: i % 4 === 0 ? "#ffffff" : i % 4 === 1 ? "#ffd9d0" : "#d8283c", w: i % 5 ? 1 : 2, h: i % 5 ? 1 : 2 });
      if (!calm) this.kick(1.5 + weight * 4.5, 150 + weight * 200, dir, 0.25);
    },
    /** A body meets the ground: a ring of dust. */
    fall(x: number, y: number): void {
      if (calm) return;
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        add({ x: x + Math.cos(a) * 0.5, y: y + Math.sin(a) * 0.4, vx: Math.cos(a) * rnd(1, 2.4), vy: Math.sin(a) * rnd(0.8, 1.6), vz: rnd(2, 12), g: 24, life: rnd(420, 720), col: i % 2 ? "#fff0d0" : "#d8c0a0", w: 2, h: 2 });
      }
      if (!calm) this.kick(4, 260, 0, 1);
    },
    /** The picture is knocked: how far, for how long and which way. */
    kick(px: number, life: number, dx: number, dy: number): void {
      if (!calm) kicks.push({ born: now, life, px, dx, dy });
    },
    /** A level gained: a column of light, and sparks going up in it. */
    level(x: number, y: number): void {
      if (calm) return;
      columns.push({ x, y, born: now, life: MOTION.level, col: "#ffc93f" });
      for (let i = 0; i < 44; i++) {
        const a = rnd(0, Math.PI * 2),
          r = rnd(0.2, 0.9);
        add({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.7, vz: rnd(26, 74), life: rnd(700, 1300), born: now + rnd(0, 500), col: ["#ffc93f", "#fff6d8", "#ff8fc2", "#4fe3e0"][i % 4], w: i % 3 ? 1 : 2, h: i % 3 ? 2 : 2 });
      }
    },
    complete(x: number, y: number): void {
      add({ x: x + 0.85, y, z: 35, vz: calm ? 0 : 9, art: "check", col: "", life: 940 });
    },
    /** Hearts, or a small dark cloud: what somebody now thinks of the player. */
    feeling(x: number, y: number, good: boolean): void {
      for (let i = 0; i < (calm ? 1 : good ? 3 : 1); i++) add({ x: x + (good && !calm ? (i - 1) * 0.42 : 0), y: y + 0.2, z: 46 + (i === 1 ? 6 : 0), vz: calm ? 0 : good ? 15 : 5, life: good ? MOTION.heart : MOTION.cloud, born: now + i * 110, col: "", art: good ? "heart" : "cloud" });
    },
    /** How far the picture is knocked aside just now, in picture pixels. */
    shake(t: number): [number, number] {
      let x = 0,
        y = 0;
      kicks = kicks.filter((k) => t - k.born < k.life);
      for (const k of kicks) {
        const u = (t - k.born) / k.life,
          s = Math.sin(u * Math.PI * 5) * (1 - u) * (1 - u) * k.px;
        x += s * k.dx;
        y += s * k.dy;
      }
      return [Math.round(x), Math.round(y)];
    },
    tick(t: number): void {
      now = t;
      if (bits.length) bits = bits.filter((b) => t - b.born < b.life);
      if (columns.length) columns = columns.filter((c) => t - c.born < c.life);
    },
    /** Draw what lies on the ground, or what is in the air. */
    draw(c: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number, t: number, flat: boolean): void {
      if (!flat)
        for (const k of columns) {
          const u = (t - k.born) / k.life,
            wide = Math.round(15 * Math.min(1, u * 6) * (1 - Math.max(0, u - 0.6) / 0.4));
          if (wide <= 0) continue;
          const x = X(k.x),
            y = Y(k.y);
          for (const [f, a] of [[1, 0.16], [0.66, 0.2], [0.33, 0.3]]) {
            const w = Math.max(1, Math.round(wide * f));
            c.globalAlpha = a * (1 - u * 0.5);
            c.fillStyle = f < 0.5 ? "#ffffff" : k.col;
            c.fillRect(x - w, y - 150, w * 2, 150);
            c.fillRect(x - w + 2, y, w * 2 - 4, 3);
          }
          c.globalAlpha = 1;
        }
      for (const b of bits) {
        if (!!b.flat !== flat || t < b.born) continue;
        const s = (t - b.born) / 1000,
          left = 1 - (t - b.born) / b.life;
        let z = b.z + b.vz * s - (b.g * s * s) / 2;
        if (z < 0) {
          // where it met the ground, and once back up if it bounces
          if (b.hops) {
            const hit = (b.vz + Math.sqrt(b.vz * b.vz + 2 * b.g * b.z)) / b.g,
              v = Math.sqrt(b.vz * b.vz + 2 * b.g * b.z) * 0.42,
              u = s - hit;
            z = Math.max(0, v * u - (b.g * u * u) / 2);
          } else z = 0;
        }
        c.globalAlpha = b.flat ? Math.min(0.75, left * 2) : left < 0.25 ? left * 4 : 1;
        const x = X(b.x + b.vx * s),
          y = Y(b.y + b.vy * s) - Math.round(z);
        if (b.art) {
          const cv = art(b.art);
          c.drawImage(cv, x - (cv.width >> 1), y - cv.height);
        } else if (b.coin) {
          // a coin turning over as it flies
          const face = Math.floor((t - b.born) / 70) % 4,
            w = face === 0 ? 5 : face === 2 ? 1 : 3;
          c.fillStyle = "#130b1b";
          c.fillRect(x - (w >> 1) - 1, y - 5, w + 2, 5);
          c.fillRect(x - (w >> 1), y - 6, w, 7);
          c.fillStyle = b.col;
          c.fillRect(x - (w >> 1), y - 5, w, 5);
          c.fillStyle = "#fff6d8";
          c.fillRect(x - (w >> 1), y - 5, 1, 4);
        } else {
          c.fillStyle = b.col;
          c.fillRect(x - (b.w >> 1), y - b.h, b.w, b.h);
        }
      }
      c.globalAlpha = 1;
    },
    count: (): number => bits.length + columns.length,
    /** One cell across, in picture pixels, and one down. */
    cell: [CW, CH] as const,
  };
}
export type Fx = ReturnType<typeof createFx>;
