import { allHere } from "../core/late.ts";
import type { World } from "../core/types.ts";
import { minuteOf } from "../core/time.ts";
import { PROPS, type Building, venueAt, homeOfTier, isShopRoom, SHOP_ROOMS } from "../world/district.ts";
import { type Board, CH, CW, roomCity } from "./buildings.ts";
import { hashStr } from "../core/rng.ts";
import { Pix, blend, hex, lt, dk } from "./pix.ts";
import { shopTrade } from "./shopfit.ts";
import { thing } from "./things.ts";
import { FURN, catOn, cellsOf } from "../sim/family/house.ts";
import { BOYALAR, boy } from "../sim/play/hobi.ts";
import { TUVALDE } from "./furniture.ts";
import { subeYeri } from "../sim/work/subeyeri.ts";
import { subeOf } from "../sim/work/sube.ts";
import { shopFills } from "../sim/work/shop.ts";
import { FIX, SHOPS, kindOf } from "../world/work/shops.ts";
import type { Frame, Scene } from "./frame.ts";
import { pool } from "./sprites.ts";

/** The name over a shop's own back wall. */
export const shopBoards = (w: World, b: Building): Board[] => {
  const s = w.player.shop,
    mid = (b.x1 - b.x0) / 2;
  if (!isShopRoom(b.id)) {
    if (!allHere() || !w.place || subeYeri(w.place)?.han.id !== b.id) return [];
    const branch = subeOf(w, w.place);
    if (!s || !branch) return [{ x: mid, y: -2.45, d: 1e4, text: () => roomCity() === "varsova" ? "DO WYNAJĘCIA" : "KİRALIK", bg: "#572345", fg: "#ffcf62" }];
    const t = kindOf(s.kind);
    return [{ x: mid, y: -2.45, d: 1e4, text: () => s.name || t.board, bg: t.ink[0], fg: t.ink[1] }];
  }
  if (s?.at !== b.id) return [{ x: mid, y: -1.05, d: 8, text: () => "KİRALIK", bg: "#c22a2a", fg: "#fff2d0" }];
  // over the shelves, which stand taller than the wall
  const t = kindOf(s.kind);
  return [{ x: mid, y: -2.45, d: 1e4, text: () => s.name || t.board, bg: t.ink[0], fg: t.ink[1] }];
};

/** Furniture, shop fittings and the preview while moving them. */
export function queueInteriors(scene: Scene, sealed: boolean): void {
  const { w, f, t, m, dark, openRoom, cut, X, Y, c, within, glows, bright, late } = scene;
  /** The room while it is being arranged: the free floor lit, and the thing in the hand where it would stand. */
  const arranging = (d: NonNullable<Frame["decor"]>, show: (k: string, x: number, y: number, o: { d?: number; alpha?: number }) => void, over: (k: string, x: number, y: number) => [number, number][]): void => {
    const { cells, ghost } = d;
    // the free floor is lit; what is taken stays as it is
    within.push({ d: -0.4, draw: () => {
      for (const [x, y, ok] of cells) {
        if (!ok) continue;
        c.fillStyle = "rgba(79,227,224,0.34)";
        c.fillRect(X(x) + 1, Y(y) + 1, CW - 2, CH - 2);
        c.fillStyle = "rgba(200,255,252,0.7)";
        for (const [u, v, uu, vv] of [[1, 1, 4, 1], [1, 1, 1, 4], [CW - 5, CH - 2, 4, 1], [CW - 2, CH - 5, 1, 4]]) c.fillRect(X(x) + u, Y(y) + v, uu, vv);
      }
    } });
    within.push({ d: 1e6, draw: () => {
      if (ghost) for (const [x, y] of over(ghost.k, ghost.x, ghost.y)) {
        c.fillStyle = ghost.ok ? "#4fe3e0" : "#f2445a";
        for (const [u, v, uu, vv] of [[0, 0, CW, 1], [0, CH - 1, CW, 1], [0, 0, 1, CH], [CW - 1, 0, 1, CH]]) c.fillRect(X(x) + u, Y(y) + v, uu, vv);
      }
    } });
    if (ghost) show(ghost.k, ghost.x, ghost.y, { d: 1e6 + 1, alpha: ghost.ok ? 0.92 : 0.5 });
  };
  // ---- what the player has put in their own flat ----
  if (openRoom && homeOfTier(w.player.home.tier) === openRoom.id) {
    const h = w.player.house,
      a = cut[openRoom.id],
      // the thing being used is on; so is the set while a guest watches it
      busy = w.player.held === "ev" ? (h.doing === "film" ? "tv" : h.doing) : null,
      naps = catOn(w),
      halo: [number, number, number, string, number][] = [],
      hob = allHere() ? w.player.hobi : undefined,
      last = hob?.resim.at(-1),
      // what stands on the easel is the last thing one has painted; how high each of four pots stands, a digit a pot
      canvas = last ? 1 + (last.m % 9973) : 0,
      pots = hob ? hob.saksi.reduce((s, q, i) => s + (q ? 1 + Math.floor(boy(q, minuteOf(w)) * 2) : 0) * 4 ** i, 0) : 0,
      show = (k: string, x: number, y: number, o: { d?: number; alpha?: number; v?: number } = {}): void => {
        const f = FURN[k],
          on = busy === k,
          v = o.v ?? (k === "boya" ? canvas : k === "saksi" ? pots : k === "akvaryum" ? Math.floor(t / 700) % 2 : k === "camasir" ? (on ? Math.floor(t / 90) % 2 : 0) : k === "kedi" ? (naps ? 1 : 0) : k === "pikap" || k === "tv" ? (on ? 1 : 0) : 0),
          th = thing(k, v),
          tx = X(x) + th.ox,
          ty = Y(y) + th.oy;
        within.push({ d: o.d ?? (f?.flat ? -0.9 + (k === "kedi" ? 0.2 : 0) : y * CH + 13), draw: () => {
          c.globalAlpha = a * (o.alpha ?? 1);
          c.drawImage(dark > 0.2 && th.lit && !sealed ? th.lit : th.cv, tx, ty);
          c.globalAlpha = 1;
        } });
        if (dark > 0.1 && !sealed && (o.alpha ?? 1) === 1) {
          if (k === "lamba") {
            glows.push([tx + 9, ty + 12, 60, "#ffcf7a", dark], [tx + 9, ty + 38, 74, "#ffb45a", dark * 0.8]);
            halo.push([tx + 9, ty + 14, 46, "#ffb84a", 0.34 * dark]);
            bright.push([tx + 3, ty + 4, 13, 11]);
          } else if (k === "akvaryum") {
            glows.push([tx + 10, ty + 14, 40, "#6fe0ff", dark * 0.9]);
            halo.push([tx + 10, ty + 14, 30, "#4fd0f0", 0.24 * dark]);
            bright.push([tx + 2, ty + 7, 18, 14]);
          } else if (k === "tv" && on) {
            glows.push([tx + 11, ty + 16, 64, Math.floor(t / 260) % 5 ? "#8fc4ff" : "#ffe0c0", dark]);
            halo.push([tx + 11, ty + 18, 52, Math.floor(t / 260) % 5 ? "#5f9fff" : "#ffb080", 0.36 * dark]);
            bright.push([tx + 3, ty + 4, 16, 10]);
          }
        }
      };
    if (last) Object.assign(TUVALDE, { d: last.d, renk: BOYALAR });
    for (const i of h.items) if (f.decor?.held !== i.id) show(i.k, i.x, i.y);
    // a lamp in a lit room still colours the air round it
    late.push(() => {
      c.globalCompositeOperation = "lighter";
      for (const [x, y, r, col, k] of halo) {
        const p = pool(r, col);
        c.globalAlpha = k * a;
        c.drawImage(p, Math.round(x - p.width / 2), Math.round(y - p.height / 2));
      }
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = 1;
    });
    if (h.box.length) {
      const d = openRoom.door!.in;
      show("koli", d[0] + (openRoom.id === "poyraz" ? 0 : 1), d[1] + (openRoom.id === "poyraz" ? 1 : 0), { v: Math.min(3, h.box.length), d: d[1] * CH + 6 });
    }
    if (f.decor) arranging(f.decor, show, cellsOf);
  }
  // ---- what stands in the player's shop ----
  const shop = w.player.shop;
  if (openRoom && shop && shop.at === openRoom.id) {
    const a = cut[openRoom.id],
      t0 = SHOPS.findIndex((q) => q.id === shop.kind) * 4,
      fill = shopFills(shop),
      lit: [number, number, number, string, number][] = [];
    const show = (k: string, x: number, y: number, o: { d?: number; alpha?: number; at?: number } = {}): void => {
      const f = FIX[k],
        plain = !["bitki", "lamba", "radyo", "akvaryum"].includes(k),
        busy = k === "ekran" && !!w.spots[`dk.${o.at ?? 0}`],
        th = thing(plain ? `dk.${k}` : k, plain ? t0 + (k === "ekran" ? (busy ? 1 : 0) : k === "dolap" ? fill.soguk : k === "ocak" ? fill.tencere : fill.raf) : k === "akvaryum" ? Math.floor(t / 700) % 2 : 0),
        tx = X(x) + th.ox,
        ty = Y(y) + th.oy;
      within.push({ d: o.d ?? y * CH + (f?.seats ? 4 : 13), draw: () => {
        c.globalAlpha = a * (o.alpha ?? 1);
        c.drawImage((dark > 0.2 || busy) && th.lit ? th.lit : th.cv, tx, ty);
        c.globalAlpha = 1;
      } });
      if (dark > 0.1 && (o.alpha ?? 1) === 1) {
        if (k === "lamba") {
          glows.push([tx + 9, ty + 12, 60, "#ffcf7a", dark], [tx + 9, ty + 38, 74, "#ffb45a", dark * 0.8]);
          lit.push([tx + 9, ty + 14, 46, "#ffb84a", 0.34 * dark]);
          bright.push([tx + 3, ty + 4, 13, 11]);
        } else if (k === "dolap" || k === "vitrin") glows.push([tx + 11, ty + 24, 34, "#8fe0ff", dark * 0.8]);
        else if (busy) {
          glows.push([tx + 11, ty + 8, 40, "#6fa8ff", dark]);
          bright.push([tx + 5, ty + 4, 12, 8]);
        } else if (k === "ocak") glows.push([tx + 11, ty + 28, 30, "#ff9a3c", dark * 0.8]);
        else if (k === "akvaryum") glows.push([tx + 10, ty + 14, 40, "#6fe0ff", dark * 0.9]);
      }
    };
    let seat = 0;
    for (const q of shop.fix) {
      if (f.decor?.held !== q.id) show(q.k, q.x, q.y, { at: seat });
      seat += FIX[q.k].seats?.length ?? 0;
    }
    // the machines that stand on the counter, and the eye over the door
    const [cx, cy] = SHOP_ROOMS[shop.at].counter;
    (["makine", "tostcu", "fotokopi"] as const).filter((k) => shop.up[k]).forEach((k) => {
      const th = thing(`dk.${k}`);
      within.push({ d: cy * CH + 13.5, draw: () => {
        c.globalAlpha = a;
        c.drawImage(th.cv, X(cx) + 3, Y(cy) + 1 - (th.cv.height - 8));
        c.globalAlpha = 1;
      } });
    });
    if (shop.up.kamera) {
      const th = thing("dk.kamera");
      within.push({ d: 8, draw: () => {
        c.globalAlpha = a;
        c.drawImage(th.cv, X(openRoom.x0) + 1, Y(openRoom.y0) - 14);
        c.globalAlpha = 1;
      } });
    }
    if (shop.box.length || m < shop.ready) {
      const d = openRoom.door!.in,
        th = thing("koli", Math.min(3, Math.max(1, shop.box.length)));
      within.push({ d: d[1] * CH + 6, draw: () => {
        c.globalAlpha = a;
        c.drawImage(th.cv, X(d[0] + 1) + th.ox, Y(d[1]) + th.oy);
        c.globalAlpha = 1;
      } });
    }
    late.push(() => {
      c.globalCompositeOperation = "lighter";
      for (const [x, y, r, col, k] of lit) {
        const p = pool(r, col);
        c.globalAlpha = k * a;
        c.drawImage(p, Math.round(x - p.width / 2), Math.round(y - p.height / 2));
      }
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = 1;
    });
    if (f.decor) arranging(f.decor, show, (k, x, y) => Array.from({ length: FIX[k].w * FIX[k].h }, (_, i): [number, number] => [x + (i % FIX[k].w), y + Math.floor(i / FIX[k].w)]));
  }
  const trade = openRoom?.id.includes(".") && shopTrade(openRoom.id);
  if (openRoom && trade) within.push({ d: -1, draw: () => {
    c.globalAlpha = cut[openRoom.id] * 0.58;
    c.drawImage(finish(openRoom, trade), X(openRoom.x0), Y(openRoom.y0) - 12);
    c.globalAlpha = 1;
  } });
  else if (openRoom) for (const p of PROPS) if (p.k === "rug" && venueAt(p.x, p.y) === openRoom) within.push({ d: -1, draw: () => {
    const th = thing("rug");
    c.globalAlpha = cut[openRoom.id];
    c.drawImage(th.cv, X(p.x) + th.ox, Y(p.y) + th.oy);
    c.globalAlpha = 1;
  } });
}

// A thin material layer over the district's existing floor. Cache it together
// with its skirting. The shop's actual doors, seating and walking grid stay clear.
const finishes = new WeakMap<Building, HTMLCanvasElement>();
function finish(b: Building, trade: string): HTMLCanvasElement {
  const old = finishes.get(b);
  if (old) return old;
  const city = roomCity(), seed = hashStr(b.id) >>> 0;
  const w = (b.x1 - b.x0) * CW, h = (b.y1 - b.y0) * CH;
  const g = new Pix(w, h + 12), wood = ["kitap", "okuma", "plak", "calgi", "sahne", "buro", "taki", "hali", "terzi", "giyim"].includes(trade);
  const stone = ["hirdavat", "sanayi", "tamir", "bisiklet", "baski", "deniz", "yelken"].includes(trade);
  const trim = hex(({ varsova: "#6b4838", ankara: "#8d4845", izmir: "#317998", istanbul: "#266466" } as Record<string, string>)[city] ?? "#475566");
  const court = trade === "kort" || trade === "pota";
  const tone = court ? hex("#238c74") : stone ? hex("#737f91") : wood ? hex("#a97652") : hex("#ebdabc");
  const floor = blend(tone, trim, 0.08 + seed % 4 / 24), white = hex("#fff7e3");
  g.r(0, 0, w, g.h, floor);
  if (wood) {
    const boards = city === "varsova" ? 5 : 7;
    for (let y = 12; y < g.h; y += boards) {
      g.r(0, y, w, 1, dk(floor, 0.8)).r(0, y + 1, w, 1, lt(floor, 0.5));
      for (let x = (y + seed) % 25; x < w; x += 25) g.r(x, y, 1, boards, dk(floor, 0.7));
    }
  } else {
    const l = city === "izmir" ? 9 : city === "ankara" ? 12 : 15;
    for (let y = 12; y < g.h; y += l) for (let x = 0; x < w; x += l) {
      g.r(x, y, 1, l, dk(floor, 0.55)).r(x, y, l, 1, dk(floor, 0.55));
      if (!stone && !court) g.r(x - 1, y - 1, 3, 3, trim);
    }
  }
  g.r(0, 0, w, 12, trim).r(0, 2, w, 2, lt(trim, 2)).r(0, 10, w, 2, dk(trim));
  if (court) {
    for (const x of [13, w - 15]) g.r(x, 43, 2, h - 41, white);
    for (const y of [43, h - 1]) g.r(13, y, w - 26, 2, white);
    g.r(13, 62, w - 26, 1, white).r(w >> 1, 44, 1, 18, white);
  } else if (stone) {
    for (let x = 5; x < w - 8; x += 7) g.l(x, 54, x + 4, 50, hex("#ffc55a"));
    for (let i = 0; i < 11; i++) g.p((seed + i * 19) % (w - 8), 58 + i * 17 % 19, dk(floor, 1.5));
  } else if (["hali", "elisi", "taki"].includes(trade)) {
    const x = (w >> 1) - 22;
    g.r(x, 51, 44, 31, trim).r(x + 2, 53, 40, 27, white).r(x + 4, 55, 36, 23, dk(trim));
    for (const a of [x + 12, x + 22, x + 32]) for (let i = -5; i <= 5; i++) g.r(a - 5 + Math.abs(i), 66 + i, 11 - 2 * Math.abs(i), 1, i % 2 ? floor : white);
  }
  const canvas = g.canvas();
  finishes.set(b, canvas);
  return canvas;
}
