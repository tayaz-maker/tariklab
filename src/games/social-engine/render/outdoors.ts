// Street decorations, festival lights, birds, boats and public transport.
import { type Piece, strung } from "./feast.ts";
import { allHere } from "../core/late.ts";
import type { World } from "../core/types.ts";
import { hash } from "../core/rng.ts";
import { START_MIN, TPM } from "../core/time.ts";
import { BINS, GANGWAY, HERE, TRAM_XS, W, isOpen, tileAt, T, isOpenAt } from "../world/district.ts";
import { kayitOf } from "../world/areas/index.ts";
import { ilceOf } from "../world/turkiye.ts";
import { ferryAt } from "../sim/street/ferry.ts";
import { tramCar } from "../sim/street/tram.ts";
import { durakVar } from "../sim/street/otobus.ts";
import { CH, CW } from "./buildings.ts";
import { pigeon } from "./folk.ts";
import { bunting, ferry, thing, tram } from "./things.ts";
import { DIKILI } from "./yer.ts";
import { bufeIsaret, ozelIsaret } from "./ozel.ts";
import type { Frame, Scene } from "./frame.ts";

const BOATS: [number, number, number][] = [[45.95, 20.5, 0], [46.1, 23.2, 1], [20.2, 28.6, 2], [8.4, 28.5, 3], [46.2, 7.2, 4], [60.5, 28.5, 5], [74.2, 28.6, 0], [46.6, 15.4, 2], [96.5, 28.5, 1], [109.4, 28.6, 6]];
const BOLLARDS: [number, number][] = [];
for (let x = 1.5; x < W; x += 3) if ((x < 22.5 || x > 27.5) && (x < 44.9 || x > 48.6) && (x < 97.6 || x > 100.4) && (x < 112.6 || x > 115.4)) BOLLARDS.push([x, 26.7]);
type Decor = { k: string; x: number; y: number; a?: number };
const DECOR: Decor[] = [
  { k: "pot", x: 9.4, y: 9.45, a: 2 }, { k: "pot", x: 13.2, y: 9.45, a: 0 }, { k: "pot", x: 32.4, y: 9.45, a: 2 }, { k: "pot", x: 36.8, y: 9.45, a: 3 }, { k: "pot", x: 41.4, y: 9.45, a: 9 },
  { k: "pot", x: 8.85, y: 13.7, a: 6 }, { k: "pot", x: 8.85, y: 18.2, a: 5 }, { k: "pot", x: 8.85, y: 9.9, a: 4 }, { k: "pot", x: 8.85, y: 23.4, a: 8 },
  { k: "pot", x: 73.6, y: 9.45, a: 1 }, { k: "pot", x: 82.4, y: 9.45, a: 3 }, { k: "pot", x: 100.6, y: 9.45, a: 5 }, { k: "pot", x: 105.4, y: 9.45, a: 0 }, { k: "pot", x: 111.6, y: 9.45, a: 2 },
  ...BINS.map(([x, y]) => ({ k: "bin", x, y })),
  { k: "board", x: 35.4, y: 9.8, a: 0 }, { k: "board", x: 9.15, y: 19.3, a: 1 }, { k: "board", x: 61.4, y: 9.8, a: 1 }, { k: "notice", x: 43.6, y: 10.2 }, { k: "notice", x: 86.4, y: 14.2 },
  { k: "car", x: -3.2, y: 25.4, a: 2 }, { k: "car", x: -8.4, y: 25.4, a: 6 }, { k: "car", x: 123.4, y: 25.4, a: 1 }, { k: "car", x: 128.6, y: 25.4, a: 3 },
  { k: "flowers", x: 34.4, y: 23.25, a: 0 }, { k: "flowers", x: 35.25, y: 23.6, a: 1 }, { k: "flowers", x: 34.95, y: 22.7, a: 2 }, { k: "flowers", x: 35.8, y: 22.95, a: 0 },
  ...TRAM_XS.map((x) => ({ k: "stop", x: x + 1.7, y: 9.84 })),
  // where one waits for the bus by the canal, and the white shuttle to the coaches (world/areas/daramcik.duraklar.ts)
  { k: "kanal", x: 42.05, y: 8.75 }, { k: "ruzgar", x: 111.9, y: 13.2 },
  // the park: two swings and a sandpit
  { k: "kumluk", x: 64.9, y: 15.7 }, { k: "salincak", x: 67, y: 18.6 },
  ...DIKILI,
];
const FLAGS: [number, number, number][] = [[10, 12.6, 8], [18, 12.6, 8], [26, 12.6, 8], [34, 12.6, 7.4], [86, 13.4, 9], [95, 13.4, 9]];

const BUOYS: [number, number, number][] = [[31, 36, 0], [41, 31.5, 1], [17, 33, 0], [70, 33, 1], [92, 35, 0]];
/** What stands and floats about in another quarter: what it brings along, its own bins and stops, and posts along a quay if it has one. */
let kept: { n: number; q: ReturnType<typeof look> } | null = null;
const about = (): ReturnType<typeof look> => (kept?.n === HERE.n ? kept.q : (kept = { n: HERE.n, q: look() }).q);
type Flags = [number, number, number, ("isik" | "fener")?][];
const look = (): { decor: Decor[]; posts: [number, number][]; boats: typeof BOATS; buoys: typeof BUOYS; flags: Flags } => {
  const q = HERE.look;
  if (!q) return { decor: DECOR, posts: BOLLARDS, boats: BOATS, buoys: BUOYS, flags: FLAGS };
  const posts: [number, number][] = [];
  for (let x = 1.5; x < W; x += 3) if (HERE.sea && tileAt(Math.floor(x), 26) === T.QUAY && tileAt(Math.floor(x), 27) === T.SEA) posts.push([x, 26.7]);
  return { decor: [...q.decor, ...BINS.map(([x, y]) => ({ k: "bin", x, y })), ...TRAM_XS.map((x) => ({ k: "stop", x: x + 1.7, y: 9.84 }))], posts, boats: q.boats ?? [], buoys: [], flags: q.flags ?? [] };
};

type Bird = { x: number; y: number; tx: number; ty: number; fx: number; fy: number; mode: number; k: number; wait: number; dir: number };
const BIRDS: Bird[] = Array.from({ length: 10 }, (_, i) => ({ x: 27 + (i % 4) * 0.7, y: 19.5 + Math.floor(i / 4) * 0.6, tx: 0, ty: 0, fx: 0, fy: 0, mode: 1, k: 0, wait: 1000 + i * 300, dir: 1 }));
const birdSpot = (): [number, number] => {
  for (let i = 0; i < 20; i++) {
    const [cx, cy] = HERE.look?.birds ?? [27, 18.5],
      x = cx - 10 + Math.random() * 20,
      y = cy - 4.5 + Math.random() * 9;
    if (isOpen(Math.floor(x), Math.floor(y))) return [x, y];
  }
  return HERE.look?.birds ?? [28, 20];
};

/** The pigeons mind their own business until someone walks into them. */
function flock(w: World, f: Frame, dt: number, raining: boolean, dark: number, indoors: boolean): void {
  if (raining || dark > 0.55) return;
  for (const b of BIRDS) {
    if (b.mode === 2) {
      b.k += dt / 1300;
      if (b.k >= 1) {
        b.x = b.tx;
        b.y = b.ty;
        b.mode = 1;
        b.wait = 1500 + Math.random() * 5000;
      }
      continue;
    }
    const near = (x: number, y: number) => (x - b.x) ** 2 + (y - b.y) ** 2 < 1.7,
      scared = (f.showPlayer && !indoors && near(w.player.x, w.player.y)) || w.npcs.some((n) => !n.hidden && n.pi < n.path.length && near(n.x, n.y));
    b.wait -= dt;
    if (scared || b.wait < -2500) {
      const [nx, ny] = scared ? birdSpot() : [b.x + (Math.random() - 0.5) * 3, b.y + (Math.random() - 0.5) * 2];
      if (isOpen(Math.floor(nx), Math.floor(ny))) Object.assign(b, { fx: b.x, fy: b.y, tx: nx, ty: ny, dir: nx > b.x ? 1 : -1, k: 0, mode: scared ? 2 : 3 });
      b.wait = 1500 + Math.random() * 5000;
    }
    if (b.mode === 3) {
      b.k += dt / 2200;
      b.x = b.fx + (b.tx - b.fx) * Math.min(1, b.k);
      b.y = b.fy + (b.ty - b.fy) * Math.min(1, b.k);
      if (b.k >= 1) b.mode = 1;
    } else b.mode = b.wait > 0 ? 1 : 0;
  }
}

/** Also used by the shadow pass before the street is drawn. */
export const createDecorations = () => {
  const active = allHere() && durakVar(HERE.id);
  return about().decor.filter((d) => !active || (d.k !== "belediyeotobusu" && d.k !== "otobus")).map((d) => ({ ...d, th: thing(d.k, d.a ?? 0) }));
};

/** A Warsaw plate has two layers (the posts and the local enamel face).
 * Move both behind the walker together while the board crosses their silhouette. */
export function signDepth(kind: string, depth: number, x: number, width: number, player?: [number, number]): number {
  if (!player || !(kind === "levha" || /^msi\d+$/.test(kind))) return depth;
  const [px, py] = player;
  return py <= depth && py >= depth - 42 && px > x - 8 && px < x + width + 8 ? py - 1 : depth;
}

/** Whether a shelter, a kiosk or a poster column stands right in front of the walker. The plates step behind instead; a long
 * thing on the ground (a tram, a coach) hides nobody for long and stays whole. */
export function hidesWalker(kind: string, depth: number, x: number, width: number, height: number, player?: [number, number]): boolean {
  if (!player || kind === "levha" || /^msi\d+$/.test(kind) || width > 110 || height < 20) return false;
  const [px, py] = player;
  return depth > py && depth - height < py - 6 && depth - 48 < py && px > x - 3 && px < x + width + 3;
}
/** How see-through each of them is by now. */
const veil = new WeakMap<object, number>();

export function queueOutdoors(scene: Scene, decorations: ReturnType<typeof createDecorations>, laid: Piece[]): void {
  const t = scene.still ? 0 : scene.t;
  const { w, f, dt, tod, now, day, season, dark, kesik, raining, pv, ix, iy, X, Y, c, seen, nodes, bright, glows } = scene;
  const { posts, boats, buoys, flags } = about(),
    own = !HERE.look;
  for (const [bx, by] of posts) {
    const th = thing("bollard");
    if (seen(X(bx) + th.ox, Y(by) + th.oy, 9, 11)) nodes.push({ d: by * CH, draw: () => c.drawImage(th.cv, X(bx) + th.ox, Y(by) + th.oy) });
  }
  for (const [bx, by, a] of boats) {
    const th = thing("boat", a),
      up = Math.round(Math.sin(t / 900 + bx));
    if (seen(X(bx) - 24, Y(by) - 16, 48, 30)) nodes.push({ d: by * CH, draw: () => c.drawImage(th.cv, X(bx) + th.ox, Y(by) + th.oy + up) });
  }
  for (const [bx, by, a] of buoys) {
    const th = thing("buoy", a);
    if (seen(X(bx) - 8, Y(by) - 14, 16, 20)) nodes.push({ d: by * CH, draw: () => c.drawImage(th.cv, X(bx) + th.ox, Y(by) + th.oy + Math.round(Math.sin(t / 700 + bx))) });
  }
  // snow lies on the landmarks across the water as it does on the roofs
  const kar = season[3] > 0.35 ? Math.round(season[3] * 10) / 10 : 0;
  // (a board at the door of what is for sale, a lantern once it is somebody's; and the window that is open all night)
  const isaretler = allHere() && !f.posed ? [ozelIsaret(w), bufeIsaret()].filter((q) => q !== null) : [];
  const foot = f.showPlayer && !pv && !f.posed ? f.at("player", w.player.x, w.player.y) : null;
  const walker: [number, number] | undefined = foot ? [X(foot[0]), foot[1] * CH] : undefined;
  for (const d of isaretler.length ? [...decorations, ...isaretler] : decorations) {
    const th = kar && (HERE.look?.resimler?.[d.k]?.w ?? 0) >= 100 ? thing(d.k, 0, kar) : d.th,
      dx = X(d.x) + th.ox,
      dy = Y(d.y) + th.oy,
      on = dark > 0.2 && !!th.lit && !(kesik && th.parlak);
    if (!seen(dx, dy, th.cv.width, th.cv.height)) continue;
    const goal = hidesWalker(d.k, d.y * CH, dx, th.cv.width, th.cv.height, walker) ? 1 : 0,
      was = veil.get(d) ?? 0,
      thin = was + Math.max(-dt / 200, Math.min(dt / 200, goal - was));
    if (thin || was) veil.set(d, thin);
    nodes.push({ d: signDepth(d.k, d.y * CH, dx, th.cv.width, walker), draw: () => {
      if (thin) c.globalAlpha = 1 - 0.62 * thin;
      c.drawImage(on ? th.lit! : th.cv, dx, dy);
      if (thin) c.globalAlpha = 1;
    } });
    // The letters of an enamel plate still catch ambient light at night.
    if ((d.k === "levha" || /^msi\d+$/.test(d.k)) && dark > 0.18) {
      glows.push([dx + th.cv.width / 2, dy + 9, Math.max(36, th.cv.width * 0.85), "#b2d3ff", dark * 0.75]);
    }
    if (on && th.neon) {
      const [u, v, ww, hh, ink] = th.neon;
      bright.push([dx + u, dy + v, ww, hh]);
      glows.push([dx + u + (ww >> 1), dy + v + hh, ww * 0.8, ink, dark * 0.9]);
    }
    if (on && !kesik) {
      for (const [u, v, ww, hh] of th.parlak ?? []) bright.push([dx + u, dy + v, ww, hh]);
      for (const [u, v, r, ink] of th.projektor ?? []) {
        glows.push([dx + u, dy + v, r, ink, dark * 0.85]);
        if (HERE.sea && d.y >= 27 && r >= 12) scene.mirrors.push([dx + u, Y(d.y) + 1, Math.min(27, r), 46, ink, dark * 0.87]);
      }
    }
  }
  for (const q of laid) {
    const dx = X(q.x) + q.th.ox,
      dy = Y(q.y) + q.th.oy;
    if (!seen(dx, dy, q.th.cv.width, q.th.cv.height)) continue;
    nodes.push({ d: q.d * CH, draw: () => c.drawImage(q.th.cv, dx, dy) });
    if (dark > 0.08) q.lights.forEach(([u, v, col], i) => {
      if ((Math.floor(t / 600) + i) % 4 === 0) return; // they do not all burn at once
      bright.push([dx + u - 1, dy + v - 1, 2, 2]);
      glows.push([dx + u, dy + v, 13, col, dark]);
    });
  }
  for (const [bx, by, len, kind] of flags) {
    const over = kind ?? day?.over,
      hung = over ? strung(over, Math.round(len * CW)) : null,
      cv = hung?.cv ?? bunting(Math.round(len * CW));
    if (!seen(X(bx), Y(by) - 44, cv.width, 20)) continue;
    // it passes behind the plate of a street's name, so that the name can be read
    const plaka = decorations.filter((q) => q.k === "levha").map((q) => ({ y: q.y, x0: X(q.x) + q.th.ox, y0: Y(q.y) + q.th.oy, w: q.th.cv.width }))
      .filter((q) => q.x0 < X(bx) + cv.width && q.x0 + q.w > X(bx) && q.y0 < Y(by) - 24 && q.y0 + 24 > Y(by) - 44);
    nodes.push({ d: Math.min(by * CH + 1, ...plaka.map((q) => q.y * CH - 0.5)), draw: () => c.drawImage(cv, X(bx), Y(by) - 44) });
    if (hung && dark > 0.08) hung.lights.forEach(([u, v, col], i) => {
      if (plaka.some((q) => X(bx) + u > q.x0 - 2 && X(bx) + u < q.x0 + q.w + 2 && Y(by) - 44 + v > q.y0 - 2 && Y(by) - 44 + v < q.y0 + 26)) return;
      const big = over === "fener";
      bright.push(big ? [X(bx) + u - 3, Y(by) - 47 + v, 7, 6] : [X(bx) + u - 1, Y(by) - 45 + v, 3, 3]);
      if (big || i % 3 === 1) glows.push([X(bx) + u, Y(by) - 42 + v, 22, col, dark]);
    });
  }
  // bulbs over the tea garden, lit while the tea house is open
  const bulbs = dark > 0.08 && !kesik && isOpenAt("cay", now);
  if (own) for (const [ax, ay, az, bx, by, bz] of [[8.1, 14.2, 34, 11.5, 15.5, 48], [11.5, 15.5, 48, 14.5, 19.5, 48], [14.5, 19.5, 48, 9, 21.6, 36], [11.5, 15.5, 48, 15.6, 13.4, 40]]) {
    if (!seen(X(Math.min(ax, bx)), Y(Math.min(ay, by)) - 60, Math.abs(bx - ax) * CW + 10, 120)) continue;
    nodes.push({ d: Math.max(ay, by) * CH + 1, draw: () => {
      const n = Math.round(Math.abs(bx - ax) * CW + Math.abs(by - ay) * 6);
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          sx = Math.round((ax + (bx - ax) * u) * CW) - ix,
          sy = Math.round((ay + (by - ay) * u) * CH - (az + (bz - az) * u) + Math.sin(u * Math.PI) * 7) - iy;
        c.fillStyle = "#2b2036";
        c.fillRect(sx, sy, 1, 1);
        if (i % 9 === 4) {
          const col = ["#ffe08a", "#ff9ad5", "#9ae8ff"][Math.floor(i / 9) % 3];
          c.fillStyle = bulbs ? col : "#f0e6d0";
          c.fillRect(sx - 1, sy + 1, 3, 3);
          if (bulbs) {
            bright.push([sx - 1, sy + 1, 3, 3]);
            glows.push([sx, sy + 3, 14, col, dark]);
          }
        }
      }
    } });
  }
  flock(w, f, dt, raining, dark, pv !== null);
  for (let i = 0; i < BIRDS.length && !raining && dark < 0.55; i++) {
    const b = BIRDS[i],
      fly = b.mode === 2,
      u = fly ? b.k : 0,
      gx = fly ? b.fx + (b.tx - b.fx) * u : b.x,
      gy = fly ? b.fy + (b.ty - b.fy) * u : b.y,
      gz = fly ? Math.sin(u * Math.PI) * 30 : 0,
      cv = pigeon(fly ? 2 + (Math.floor(t / 90) % 2) : b.mode === 3 ? Math.floor(t / 160) % 2 : hash(i, Math.floor(t / 700)) > 0.5 ? 1 : 0, b.dir < 0);
    if (seen(X(gx) - 6, Y(gy) - 40, 14, 48)) nodes.push({ d: gy * CH, draw: () => c.drawImage(cv, X(gx) - 5, Y(gy) - 7 - Math.round(gz)) });
  }

  // ---- the ferry and the tram ----
  const fer = ferryAt(tod % 1440);
  if (GANGWAY[0] >= 0 && fer.phase && !f.posed) {
    const ease = fer.phase === 1 ? 1 - (1 - fer.k) ** 2 : fer.phase === 3 ? 1 - fer.k ** 2 : 1,
      th = ferry(dark > 0.3),
      sx = Math.round((GANGWAY[0] + 0.85 + (1 - ease) * 34) * CW) - ix,
      sy = Y(33.4) - 100 + Math.round(Math.sin(t / 1100));
    if (seen(sx, sy, th.cv.width, th.cv.height)) {
      nodes.push({ d: 33.4 * CH, draw: () => {
        c.drawImage(th.cv, sx, sy);
        c.fillStyle = "#d8f4ff";
        for (let i = 0; i < 30; i++) if (hash(i, Math.floor(t / 200), 3) > 0.4) c.fillRect(sx + 8 + i * 8, sy + 104 + (i % 2), 5, 1);
      } });
      if (dark > 0.3) {
        bright.push([sx + 28, sy + 50, 206, 14], [sx + 46, sy + 28, 164, 13]);
        glows.push([sx + 70, sy + 60, 70, "#ffd27a", dark], [sx + 180, sy + 60, 70, "#ffd27a", dark]);
      }
    }
  }
  if (TRAM_XS.length && !f.posed) {
    const tx = tramCar(START_MIN + (w.tick + f.alpha) / TPM).x,
      yeni = !!HERE.hat?.yeni,
      th = tram(dark > 0.3, yeni, ilceOf(kayitOf(HERE.id)?.ilce ?? "")?.il, season[3] > 0.5),
      sx = Math.round(tx * CW) + th.ox - ix,
      sy = Y(11.5) + th.oy;
    if (seen(sx, sy, th.cv.width, th.cv.height)) {
      nodes.push({ d: 11.5 * CH, draw: () => c.drawImage(th.cv, sx, sy) });
      if (dark > 0.3) {
        if (yeni) bright.push([sx + 13, sy + 15, 98, 12]);
        else bright.push([sx + 13, sy + 11, 50, 11]);
        glows.push(...(yeni ? [30, 94] : [38]).map((x): (typeof glows)[number] => [sx + x, sy + 26, 52, "#ffd27a", dark]));
      }
    }
  }
}
