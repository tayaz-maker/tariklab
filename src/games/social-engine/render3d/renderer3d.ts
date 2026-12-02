// The 3D renderer: the same district, the same camera angle and the same input mapping as the
// 2D one, but built as real geometry and lit — a sun that crosses the sky and casts shadows,
// lamps that light the paving at night, a sea that moves. Speech, prices and marks are drawn on
// a transparent canvas laid over the scene, so they stay sharp.
import { hash, hashStr } from "../core/rng.ts";
import type { Npc, World } from "../core/types.ts";
import { START_MIN, TPM, dateOf, hm, minuteOf, todOf } from "../core/time.ts";
import { seasonOf } from "../core/season.ts";
import { ferryAt } from "../sim/ferry.ts";
import { BUILDINGS, H, PROPS, SPOTS, T, VENUES, W, homeOfTier, homeSpots, isOpenAt, isSheltered, tileAt, venueAt } from "../world/map.ts";
import { stallGoods } from "./props3d.ts";
import { marketOpen } from "../sim/selvili.ts";
import { AMBIENT } from "../world/lines.ts";
import { PAL, daylight } from "../render/palette.ts";
import { HH, HW, rrect } from "../render/iso.ts";
import { heightOf } from "../render/buildings.ts";
import { FERRY } from "../render/props.ts";
import { CRIES, type Frame, type View } from "../render/renderer.ts";
import { tramCar } from "../sim/tram.ts";
import { Geo, MAT, PX_H } from "./geo.ts";
import { createEngine, lookAt, mul, norm, ortho, cross, type Item, type Scene } from "./gl.ts";
import { BZ, SEA_H, buildCity, erguvan, groundH, type City } from "./city.ts";
import { PERSON, cat, detail, dutyOf, reachOf, stepLength, ferry, gull, person, pigeon, ring, tram, trawler } from "./actors.ts";

const SHOP_HOURS: Record<string, [number, number]> = {
  balik: [hm(8), hm(18, 30)], sahaf: [hm(10), hm(19)], fener: [hm(9, 30), hm(18, 30)], eczane: [hm(9), hm(19)], poyraz: [hm(10), hm(20)],
  kahve: [hm(7, 30), hm(23, 59)], berber: [hm(9), hm(19, 30)], nalbur: [hm(8, 30), hm(19)], karakol: [0, hm(23, 59)], pavyon: [hm(20, 30), hm(23, 59)],
};
// where butterflies live: a few spots on the grass
const GRASS: [number, number][] = [];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (tileAt(x, y) === T.GRASS && hash(x, y, 77) < 0.12 && GRASS.length < 10) GRASS.push([x + 0.5, y + 0.5]);
let seasonOverride: [number, number] | null = null;
/** For photographs and tests: show the district as on this day of the year, whatever the game's date. */
export const showSeason = (mo: number, d: number): void => void (seasonOverride = mo ? [mo, d] : null);

// the flagpole on the police station roof: where the hoist is, and how high the roof stands
const KARAKOL = BUILDINGS.find((b) => b.id === "karakol");
const STALLS = PROPS.filter((p) => p.k === "stall");
const FLAG: [number, number, number] | null = KARAKOL ? [KARAKOL.x1 - 0.5, KARAKOL.y1 - 0.4, heightOf(KARAKOL) * BZ] : null;
const TILE_PX = HW * Math.SQRT2; // screen pixels per tile along the screen's horizontal axis, at zoom 1
const mix3 = (a: number[], b: number[], t: number): number[] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Returns null where the browser cannot draw it — or, unless `force`d, where it would only be drawn in software. */
export function createRenderer3d(overlay: HTMLCanvasElement, lite: boolean, force: boolean) {
  const glc = document.createElement("canvas");
  glc.setAttribute("aria-hidden", "true");
  glc.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  let E: ReturnType<typeof createEngine>;
  try {
    E = createEngine(glc, lite);
  } catch {
    E = null;
  }
  if (!E || (E.software && !force)) return null;
  const engine = E;
  overlay.parentElement!.insertBefore(glc, overlay);
  let lost = false;
  glc.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
  });
  const c = overlay.getContext("2d")!;
  let city: City | null = null;
  const actorGeo = new Geo(60000),
    actorMesh = engine.mesh(true),
    blobGeo = new Geo(4000),
    blobMesh = engine.mesh(true);
  // the tram on Çarşı Sokağı: where it is, which way it faces, whether it is moving
  const car = { x: 12, dir: 1, v: 0 };
  const TRAM_Y = 11;
  let Wp = 0,
    Hp = 0,
    dpr = 1,
    // a GPU that is only software starts at half resolution: at full size it takes seconds over a frame
    quality = engine.software ? 0.5 : lite ? 0.75 : 1,
    slow = 0,
    fast = 0,
    lastT = 0,
    lastDraw = 0;
  const cut: Record<string, number> = {},
    ghost: Record<string, number> = {},
    treeFade: number[] = [],
    gait: Record<string, { a: number; m: number; x: number; y: number; ph: number; v: number; gt: number; s: number }> = {},
    calm = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches,
    greeted = new Map<string, number>();

  function resize(): void {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    Wp = Math.max(320, Math.floor(overlay.clientWidth * dpr));
    Hp = Math.max(240, Math.floor(overlay.clientHeight * dpr));
    overlay.width = Wp;
    overlay.height = Hp;
    try {
      engine.resize(Math.max(2, Math.round((Wp * quality) / 2) * 2), Math.max(2, Math.round((Hp * quality) / 2) * 2));
    } catch {
      lost = true; // the next frame hands over to the 2D view
    }
  }

  function draw(w: World, view: View, t: number, f: Frame): void {
    if (lost) throw new Error("3D context lost");
    if (!Wp) resize();
    if (!city) city = buildCity(engine);
    const S = view.zoom * dpr,
      dt = Math.min(100, t - lastT);
    lastT = t;
    // keep the frame rate: a machine that cannot hold it gets a slightly softer picture instead
    const now = performance.now();
    if (lastDraw && !lite) {
      const gap = now - lastDraw;
      if (gap > 26 && gap < 400) slow++;
      // a frame that takes most of a second is not a pause; it is a machine that cannot hold this picture at all
      else if (gap >= 400 && gap < 15000) slow += 12;
      else if (gap < 18) fast++;
      if (slow > 45) {
        slow = fast = 0;
        if (quality > 0.55) {
          quality = Math.max(0.5, quality - 0.17);
          resize();
        }
      } else if (slow + fast > 240) slow = fast = 0;
    }
    lastDraw = now;

    const m = minuteOf(w),
      tod = todOf(m) + ((w.tick % TPM) + f.alpha) / TPM,
      tm = todOf(m),
      raining = w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to,
      cloudy = w.weather.kind !== "clear",
      today = dateOf(m),
      season = seasonOf(seasonOverride ? seasonOverride[0] : today.mo, seasonOverride ? seasonOverride[1] : today.d),
      snowing = raining && season[3] > 0.5,
      // the streets stay wet for the best part of an hour after the rain stops
      wetK = snowing ? 0.3 : raining ? 1 : w.weather.kind === "rain" && m >= w.weather.to ? Math.max(0, 1 - (m - w.weather.to) / 50) : 0,
      light = daylight(tod, w.weather, raining),
      dark = light.dark;

    // ---- camera: the 2D renderer's projection, exactly ------------------------------------------
    const a = Math.cos(Math.PI / 6) / Math.SQRT2,
      camDir = [-a, -0.5, -a],
      at = [view.x, 26 / PX_H, view.y],
      eye = [at[0] - camDir[0] * 90, at[1] - camDir[1] * 90, at[2] - camDir[2] * 90],
      hw = Wp / 2 / (S * TILE_PX),
      hh = Hp / 2 / (S * TILE_PX);
    const vp = mul(ortho(-hw, hw, -hh, hh, 1, 220), lookAt(eye, at, [0, 1, 0]));

    // ---- sun, moon and sky ------------------------------------------------------------------
    const sunP = (tod - 360) / 825,
      up = sunP > 0 && sunP < 1 ? clamp01(Math.sin(Math.PI * sunP) * 7) : 0,
      warm = Math.max(0, 1 - Math.abs(tod - 1140) / 120, 1 - Math.abs(tod - 405) / 75) * (raining ? 0 : cloudy ? 0.5 : 1),
      weatherK = raining ? 0.3 : cloudy ? 0.66 : 1;
    let sunDir: number[], sunCol: number[];
    if (up > 0.02) {
      const az = (-25 + 140 * sunP) * (Math.PI / 180),
        el = (16 + 44 * Math.sin(Math.PI * sunP)) * (Math.PI / 180);
      sunDir = norm([Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)]);
      sunCol = mix3([1.3, 1.17, 0.95], [1.7, 0.92, 0.44], clamp01(warm * 1.1)).map((v) => v * up * weatherK);
    } else {
      sunDir = norm([0.45, 0.72, 0.35]);
      sunCol = [0.07, 0.1, 0.2].map((v) => v * dark * (raining ? 0.4 : 1));
    }
    const dayK = 1 - dark;
    const ground = mix3([0.02, 0.025, 0.055], [0.3, 0.255, 0.2], dayK);
    let sky = mix3([0.04, 0.055, 0.13], [0.35, 0.43, 0.57], dayK),
      fog = mix3([0.035, 0.05, 0.11], [0.7, 0.79, 0.87], dayK);
    if (cloudy) {
      sky = sky.map((v) => v * (raining ? 1.45 : 1.15));
      fog = mix3(fog, [0.6 * dayK + 0.03, 0.63 * dayK + 0.04, 0.68 * dayK + 0.08], raining ? 0.8 : 0.4);
    }
    sky = mix3(sky, [0.62, 0.42, 0.42], warm * 0.35);
    // sheet lightning in a storm: now and then the whole district is lit for a moment (never for those who ask for less motion)
    if (raining && !calm) {
      const cell = Math.floor(t / 11000),
        ph = t - cell * 11000,
        flash = hash(cell, 5, 9) > 0.5 ? (ph < 90 ? ph / 90 : Math.max(0, 1 - (ph - 90) / 520)) : 0;
      if (flash > 0) {
        sky = [sky[0] + 0.55 * flash, sky[1] + 0.6 * flash, sky[2] + 0.8 * flash];
        sunCol = [sunCol[0] + 0.5 * flash, sunCol[1] + 0.55 * flash, sunCol[2] + 0.7 * flash];
      }
    }
    fog = mix3(fog, [0.86, 0.6, 0.46], warm * 0.4);

    // the sun's own view of the block around the camera, snapped so shadow edges do not crawl
    const R = Math.max(22, Math.min(46, Math.max(hw, hh) * 1.25 + 8)),
      fwd = [-sunDir[0], -sunDir[1], -sunDir[2]],
      right = norm(cross(fwd, [0, 1, 0])),
      upv = cross(right, fwd),
      texel = (2 * R) / 2048,
      sx = Math.round((view.x * right[0] + view.y * right[2]) / texel) * texel,
      sy = Math.round((view.x * upv[0] + view.y * upv[2]) / texel) * texel;
    const lc = [right[0] * sx + upv[0] * sy, 0, right[2] * sx + upv[2] * sy];
    // put the snapped centre back on the ground plane under the camera
    const k0 = (right[1] * sx + upv[1] * sy) / (fwd[1] || -1);
    lc[0] -= fwd[0] * k0;
    lc[2] -= fwd[2] * k0;
    const lvp = mul(ortho(-R, R, -R, R, 1, 260), lookAt([lc[0] - fwd[0] * 120, -fwd[1] * 120, lc[2] - fwd[2] * 120], lc, [0, 1, 0]));

    // ---- which roofs lift, which blocks and trees thin out --------------------------------------
    const pxs = (x: number, y: number): number => (x - y) * HW,
      pys = (x: number, y: number, z = 0): number => (x + y) * HH - z;
    const pv = f.showPlayer ? venueAt(w.player.x, w.player.y) : null;
    for (const b of VENUES) {
      const cur = cut[b.id] ?? 0;
      cut[b.id] = cur + Math.max(-dt / 260, Math.min(dt / 260, (pv === b ? 1 : 0) - cur));
    }
    const tall = (b: (typeof BUILDINGS)[number]): number => heightOf(b) * BZ * PX_H;
    for (const b of BUILDINGS) {
      let hides = !!pv && b !== pv && (b.y0 >= pv.y1 - 0.01 || b.x0 >= pv.x1 - 0.01) && pxs(b.x0, b.y1) < pxs(pv.x1, pv.y0) && pxs(b.x1, b.y0) > pxs(pv.x0, pv.y1) && pys(b.x0, b.y0) - tall(b) - 60 < pys(pv.x1, pv.y1);
      if (!pv && f.showPlayer) {
        const X = w.player.x,
          Y = w.player.y,
          sxp = pxs(X, Y),
          h = tall(b);
        if (X < b.x1 && Y < b.y1 && (X <= b.x0 + 0.01 || Y <= b.y0 + 0.01) && sxp > pxs(b.x0, b.y1) && sxp < pxs(b.x1, b.y0)) {
          const corner = pxs(b.x0, b.y0),
            u = sxp < corner ? (sxp - pxs(b.x0, b.y1)) / (corner - pxs(b.x0, b.y1)) : (sxp - corner) / (pxs(b.x1, b.y0) - corner),
            top = sxp < corner ? pys(b.x0, b.y1, h) + (pys(b.x0, b.y0, h) - pys(b.x0, b.y1, h)) * u : pys(b.x0, b.y0, h) + (pys(b.x1, b.y0, h) - pys(b.x0, b.y0, h)) * u;
          hides = pys(X, Y, 36) > top;
        }
      }
      const cur = ghost[b.id] ?? 0;
      ghost[b.id] = cur + Math.max(-dt / 260, Math.min(dt / 260, (hides ? 1 : 0) - cur));
    }
    const cutOf = (x: number, y: number): number => {
      const v = venueAt(x, y);
      return v ? cut[v.id] : 1;
    };
    const seen: [number, number][] = f.showPlayer && !pv ? [[w.player.x, w.player.y]] : [];
    for (const id in f.marks ?? {}) {
      const n = w.npcs.find((q) => q.id === id);
      if (n && !n.hidden) seen.push([n.x, n.y]);
    }
    /** Is (x, y) on the screen, or within `pad` unscaled pixels of it? */
    const inView = (x: number, y: number, pad: number): boolean => Math.abs((x - y - view.x + view.y) * HW) < Wp / 2 / S + pad && Math.abs((x + y - view.x - view.y) * HH) < Hp / 2 / S + pad * 1.6;
    city.trees.forEach((tr, i) => {
      // a tree well off the screen is not drawn at all (the margin keeps its shadow from vanishing at the edge)
      if (!inView(tr.x, tr.y, 420)) {
        tr.item.alpha = 0;
        return;
      }
      const hides = seen.some(([X, Y]) => tr.x + tr.y > X + Y + 0.2 && Math.abs(pxs(tr.x, tr.y) - pxs(X, Y)) < 46 && pys(X, Y, 24) > pys(tr.x, tr.y, 135) && pys(X, Y, 24) < pys(tr.x, tr.y, 30));
      const cur = treeFade[i] ?? 0;
      treeFade[i] = cur + Math.max(-dt / 220, Math.min(dt / 220, (hides ? 1 : 0) - cur));
      tr.item.alpha = 1 - 0.78 * treeFade[i];
    });

    // ---- everything that moves ----------------------------------------------------------------
    const g = actorGeo;
    g.reset();
    // a figure stands about sixty device pixels tall for each unit of S: below a hundred or so, draw it plainly
    detail(S >= 1.75);
    const fer = ferryAt(tod % 1440);
    let ferryX = -1;
    if (fer.phase) {
      const ease = fer.phase === 1 ? 1 - (1 - fer.k) ** 2 : fer.phase === 3 ? 1 - fer.k ** 2 : 1;
      ferryX = FERRY.berthX + (1 - ease) * 34;
      ferry(g, ferryX, FERRY.berthY, t, fer.phase !== 2, dark);
      if (fer.phase === 2) g.quad([26.95, 31.75, 0.02], [27.75, 31.75, 0.55], [27.75, 31.25, 0.55], [26.95, 31.25, 0.02], [0.54, 0.42, 0.28]);
    }
    const heads: Record<string, [number, number, number]> = {};
    // a soft dark patch under everyone and everything that moves, so nothing floats when the sun is down
    blobGeo.reset();
    const blob = (x: number, y: number, z: number, r: number): void => {
      for (let i = 0; i < 12; i++) {
        const a0 = (i / 12) * Math.PI * 2,
          a1 = ((i + 1) / 12) * Math.PI * 2;
        blobGeo.tri([x, y, z + 0.022], [x + Math.cos(a1) * r, y + Math.sin(a1) * r * 0.8, z + 0.022], [x + Math.cos(a0) * r, y + Math.sin(a0) * r * 0.8, z + 0.022], [0.02, 0.02, 0.04]);
      }
    };
    // only what the camera can see is built
    // the Tuesday market: crates of produce on every stall while it trades
    if (marketOpen(m)) for (const p of STALLS) if (inView(p.x, p.y, 120)) stallGoods(g, p);
    const one = (id: string, x: number, y: number, n: Npc | null) => {
      if (cutOf(x, y) <= 0.5) return;
      const [ix, iy] = f.at(id, x, y);
      if (!inView(ix, iy, 70)) return;
      const pl = w.player,
        act = n ? n.act.type : pl.seat && SPOTS[pl.seat].t === "fish" ? "fish" : pl.errand ? "carry" : "idle",
        spot = n ? n.act.spot : pl.seat,
        sit = !!(spot && SPOTS[spot]?.sit) && !(n && n.pi < n.path.length),
        lie = !n && pl.sleepUntil > 0,
        talk = n ? w.convo?.npc === id || w.chats.some((ch) => ch.a === id || ch.b === id) : !!w.convo,
        umbrella = raining && !isSheltered(ix, iy) && !sit,
        moving = n ? n.pi < n.path.length && w.convo?.npc !== id : pl.moving,
        bed = SPOTS[homeSpots(homeOfTier(pl.home.tier)).bed],
        [dx, dy] = lie ? [bed.x, bed.y] : [ix, iy];
      // nobody snaps round or breaks into a full stride from a standstill: turn and gait are eased
      const want = Math.atan2(n ? n.fy : pl.fy, n ? n.fx : pl.fx),
        ps = (gait[id] ??= { a: want, m: moving ? 1 : 0, x: ix, y: iy, ph: (hashStr(id) % 997) / 158.7, v: 0, gt: 0, s: sit ? 1 : 0 });
      let da = want - ps.a;
      da -= Math.round(da / (Math.PI * 2)) * Math.PI * 2;
      const turn = da * Math.min(1, dt / 110);
      ps.a += turn;
      ps.s += ((sit ? 1 : 0) - ps.s) * Math.min(1, dt / 180);
      // the stride follows the ground actually covered: faster means longer steps, and the feet never slide
      let moved = Math.hypot(ix - ps.x, iy - ps.y);
      if (moved > 3) moved = 0; // a jump (a door, a tram, a reload), not a walk
      ps.x = ix;
      ps.y = iy;
      // pace in tiles per game minute, so fast-forwarding the clock doesn't turn a walk into a sprint
      const gt = (w.tick + f.alpha) / TPM,
        dg = gt - ps.gt;
      ps.gt = gt;
      if (dg > 0 && dg < 1) ps.v += (moved / dg - ps.v) * Math.min(1, dt / 160);
      ps.m += ((moving ? Math.max(0.45, Math.min(1.4, ps.v / 2.3)) : 0) - ps.m) * Math.min(1, dt / 140);
      if (moving || ps.m > 0.05) ps.ph += Math.min(1.2, (moved * Math.PI) / stepLength(ps.v));
      // turning on the spot is done in small steps, not by spinning on the heels
      if (!moving && !sit && !lie && Math.abs(da) > 0.35) {
        ps.m = Math.max(ps.m, Math.min(0.45, Math.abs(da) * 0.4));
        ps.ph += Math.abs(turn) * 2.2;
      }
      person(g, dx, dy, lie ? 0.3 : groundH(dx, dy), { look: n ? n.look : pl.look, fx: Math.cos(ps.a), fy: Math.sin(ps.a), moving, winter: season[3] > 0.5 && !venueAt(dx, dy), amp: ps.m, act, t, phase: (hashStr(id) % 997) / 997, ph: ps.ph, reach: reachOf(ps.v), duty: dutyOf(ps.v), settle: ps.s, sit, umbrella, talk, lie });
      heads[id] = [dx, dy, (sit ? 1.52 : 1.86) * PERSON];
      if (!lie) blob(dx, dy, groundH(dx, dy), sit ? 0.3 : 0.24);
    };
    for (const n of w.npcs) if (!n.hidden) one(n.id, n.x, n.y, n);
    if (f.showPlayer) one("player", w.player.x, w.player.y, null);
    for (const k of w.cats) {
      const [ix, iy] = f.at(k.id, k.x, k.y);
      if (cutOf(ix, iy) > 0.5 && inView(ix, iy, 30)) cat(g, ix, iy, groundH(ix, iy), k.coat, k.fx, 0.35, k.act, k.pi < k.path.length, t);
    }
    if (!raining && dark < 0.7)
      for (let i = 0; i < 6; i++) {
        const ang = t / (5200 + i * 700) + i * 2.1;
        gull(g, 24 + (i % 3) * 9 + Math.cos(ang) * (6 + i), 26 + (i % 2) * 4 + Math.sin(ang) * (4 + (i % 3)), 3.4 + Math.sin(ang * 2) * 0.4 + (i % 3) * 0.5, ang + Math.PI / 2, Math.sin(t / 130 + i));
      }
    if (!raining && dark < 0.55)
      for (let i = 0; i < 9; i++) {
        const slot = Math.floor(t / 9000 + i * 0.37),
          k = (t / 9000 + i * 0.37) % 1,
          px0 = 26.5 + hash(i, slot, 1) * 3,
          py0 = 19 + hash(i, slot, 2) * 2.6,
          px1 = 26.5 + hash(i, slot + 1, 1) * 3,
          py1 = 19 + hash(i, slot + 1, 2) * 2.6,
          fly = k > 0.9,
          u = fly ? (k - 0.9) / 0.1 : 0;
        pigeon(g, px0 + (px1 - px0) * u, py0 + (py1 - py0) * u, fly ? Math.sin(u * Math.PI) * 0.7 : 0, fly ? Math.atan2(py1 - py0, px1 - px0) : hash(i, slot, 3) * 6.28 + Math.sin(t / 1300 + i) * 0.5, fly, t, i);
      }
    // the flag over the police station flies: it ripples from the hoist to the fly, more in rain and wind
    if (FLAG && inView(FLAG[0], FLAG[1], 260)) {
      const [fx0, fy0, ftop] = FLAG,
        red: [number, number, number] = [0.85, 0.12, 0.17],
        N = 9,
        gust = raining ? 1.5 : 1,
        at = (u: number): [number, number, number] => [fx0 + 0.03 + u * 1.17, fy0 + Math.sin(t / (230 / gust) - u * 5.2) * 0.075 * u * gust + u * 0.05, Math.sin(t / 310 - u * 4) * 0.02 * u];
      for (let i = 0; i < N; i++) {
        const a = at(i / N),
          b = at((i + 1) / N);
        g.quad([a[0], a[1], ftop + 2.5 + a[2]], [b[0], b[1], ftop + 2.5 + b[2]], [b[0], b[1], ftop + 1.8 + b[2]], [a[0], a[1], ftop + 1.8 + a[2]], red);
      }
      const m = at(0.42),
        m2 = at(0.47),
        st = at(0.6);
      for (const sgn of [-1, 1]) {
        g.orb(m[0], m[1] + sgn * 0.012, ftop + 2.15 + m[2], 0.17, 0.004, 0.17, [1, 1, 1], 12, 3);
        g.orb(m2[0], m2[1] + sgn * 0.017, ftop + 2.15 + m2[2], 0.135, 0.004, 0.135, red, 12, 3);
        g.orb(st[0], st[1] + sgn * 0.014, ftop + 2.15 + st[2], 0.05, 0.004, 0.05, [1, 1, 1], 5, 2);
      }
    }
    // the tram: it keeps the timetable the rules keep (sim/tram.ts), so it is at the stop when people board
    {
      const mf = START_MIN + (w.tick + f.alpha) / TPM,
        now = tramCar(mf),
        was = tramCar(mf - 0.05);
      car.v = Math.abs(now.x - was.x) > 1e-4 ? 2 : 0;
      car.x = now.x;
      car.dir = now.dir;
      if (inView(car.x, TRAM_Y, 200)) {
        tram(g, car.x, TRAM_Y, groundH(car.x, TRAM_Y) + 0.02, car.dir, t, dark, car.v > 0.05);
        for (const q of [-1, 0, 1]) blob(car.x + q * 1.1, TRAM_Y, groundH(car.x, TRAM_Y), 0.7);
      }
    }
    // a fishing boat works its way along the strait, out beyond the ferry's berth
    {
      const lap = 150000,
        k = (t / lap) % 2,
        dir = k < 1 ? 1 : -1,
        bx = dir > 0 ? -14 + k * (W + 28) : W + 14 - (k - 1) * (W + 28);
      if (inView(bx, 35.2, 160)) trawler(g, bx, 35.2, dir, t, dark);
    }
    // the fountain plays: four unbroken arcs of water from the plinth into the basin, drops flung
    // off them where they break, and rings spreading where they land
    if (inView(25, 18, 80)) {
      const wet: [number, number, number] = dark > 0.5 ? [0.5, 0.6, 0.74] : [0.8, 0.9, 0.94],
        at = (a: number, u: number, wob: number): [number, number, number] => {
          const r = 0.4 + u * 0.62 + wob * u;
          return [25 + Math.cos(a) * r, 18 + Math.sin(a) * r, 0.93 + u * 0.75 - u * u * 1.26];
        };
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        g.mat = MAT.gloss;
        g.glow = 0.85;
        // (the jet pulses a little with the pump, so the arc is never quite still)
        const wob = Math.sin(t / 190 + i * 1.7) * 0.012;
        let from = at(a, 0, wob);
        for (let j = 1; j <= 8; j++) {
          const to = at(a, j / 8, wob);
          g.tube(from, to, 0.013 + (j - 1) * 0.0012, 0.013 + j * 0.0012, wet, 5, false);
          from = to;
        }
        g.glow = 0;
        g.mat = MAT.plain;
        // drops that have left the arc fall beside it and a little short of it
        for (let j = 0; j < 5; j++) {
          const u = 0.45 + ((t / 620 + j / 5 + i * 0.17) % 1) * 0.55,
            p = at(a + (hash(i, j, 5) - 0.5) * 0.16, u, wob - 0.05 - hash(i, j, 6) * 0.06);
          g.orb(p[0], p[1], Math.max(0.43, p[2] - 0.02), 0.011, 0.011, 0.017, wet, 4, 3);
        }
        const cx = 25 + Math.cos(a) * 1.02,
          cy = 18 + Math.sin(a) * 1.02;
        // two rings at a time run out from where the arc lands, thinning as they go
        for (let n = 0; n < 2; n++) {
          const k = (t / 900 + i * 0.25 + n * 0.5) % 1,
            rr = 0.04 + k * 0.26,
            wd = 0.02 * (1 - k) + 0.003;
          for (let q = 0; q < 20; q++) {
            const b0 = (q / 20) * Math.PI * 2,
              b1 = ((q + 1) / 20) * Math.PI * 2;
            g.quad([cx + Math.cos(b0) * rr, cy + Math.sin(b0) * rr, 0.42], [cx + Math.cos(b1) * rr, cy + Math.sin(b1) * rr, 0.42], [cx + Math.cos(b1) * (rr + wd), cy + Math.sin(b1) * (rr + wd), 0.42], [cx + Math.cos(b0) * (rr + wd), cy + Math.sin(b0) * (rr + wd), 0.42], wet);
          }
        }
        // and a little crown of spray at the foot of the arc
        for (let j = 0; j < 4; j++) {
          const u = (t / 260 + j / 4 + i * 0.31) % 1,
            b = hash(i, j, Math.floor(t / 260 + j / 4 + i * 0.31)) * Math.PI * 2;
          g.orb(cx + Math.cos(b) * u * 0.07, cy + Math.sin(b) * u * 0.07, 0.43 + u * 0.16 - u * u * 0.16, 0.009, 0.009, 0.012, wet, 4, 3);
        }
      }
    }
    // small life: leaves coming down off the trees, butterflies over the grass, moths round the lamps
    const fleck = (x: number, y: number, z: number, r: number, spin: number, tilt: number, col: [number, number, number]) => {
      const cx = Math.cos(spin) * r,
        cy = Math.sin(spin) * r,
        tz = Math.sin(tilt) * r;
      g.quad([x - cx - cy, y - cy + cx, z - tz], [x + cx - cy, y + cy + cx, z + tz], [x + cx + cy, y + cy - cx, z + tz], [x - cx + cy, y - cy - cx, z - tz], col);
    };
    if (!raining && dark < 0.6 && season[2] < 0.9)
      for (let i = 0; i < city.trees.length; i++) {
        const tr = city.trees[i];
        if (!inView(tr.x, tr.y, 60)) continue;
        for (let j = 0; j < 3; j++) {
          const period = 5200 + hash(i, j, 41) * 5200,
            turn = Math.floor(t / period + hash(i, j, 42)),
            k = (t / period + hash(i, j, 42)) % 1,
            a = hash(i, j, turn) * 6.28,
            r = 0.3 + hash(i, j, turn + 9) * 0.75,
            sway = Math.sin(k * 9 + i + j) * 0.22,
            z = Math.max(0.02, 2.7 - k * 3.4);
          // a third of the time there is a leaf in the air; it lies a while where it lands
          const pink = erguvan(Math.floor(tr.x) * 31 + Math.floor(tr.y)) && season[0] > 0.5;
          if (hash(i, j, turn + 3) > (pink ? 0.92 : 0.4 + 0.55 * season[1])) continue;
          fleck(tr.x + Math.cos(a) * r + (z > 0.03 ? sway : Math.sin(7.1 + i + j) * 0.22) + Math.min(k, 0.79) * 0.25, tr.y + Math.sin(a) * r + Math.min(k, 0.79) * 0.2, z + groundH(tr.x, tr.y), 0.045, k * 14 + j, z > 0.03 ? k * 21 : 0, (pink ? [[0.93, 0.62, 0.82], [0.86, 0.45, 0.72], [0.96, 0.75, 0.88]] : season[1] > 0.4 ? [[0.9, 0.6, 0.14], [0.78, 0.3, 0.1], [0.86, 0.45, 0.12]] : [[0.78, 0.62, 0.2], [0.62, 0.7, 0.24], [0.8, 0.45, 0.16]])[(i + j) % 3] as [number, number, number]);
        }
      }
    if (!raining && dark < 0.3 && season[1] < 0.3 && season[2] < 0.3)
      for (let i = 0; i < GRASS.length; i++) {
        const [gx, gy] = GRASS[i];
        if (!inView(gx, gy, 60)) continue;
        const a = t / 2600 + i * 2.4,
          x = gx + Math.sin(a * 1.3 + i) * 1.6 + Math.sin(a * 3.1) * 0.3,
          y = gy + Math.cos(a * 0.9 + i * 2) * 1.6 + Math.cos(a * 2.3) * 0.3,
          z = 0.55 + Math.sin(a * 2.2 + i) * 0.25,
          flap = Math.abs(Math.sin(t / 55 + i)) * 1.1,
          col = [[0.98, 0.94, 0.7], [0.96, 0.62, 0.2], [0.75, 0.82, 0.98]][i % 3] as [number, number, number],
          dir = Math.atan2(Math.cos(a * 0.9 + i * 2), Math.sin(a * 1.3 + i));
        for (const sgn of [-1, 1]) {
          const wx = Math.cos(dir + Math.PI / 2) * sgn * 0.06 * Math.cos(flap),
            wy = Math.sin(dir + Math.PI / 2) * sgn * 0.06 * Math.cos(flap),
            wz = Math.sin(flap) * 0.06,
            fx = Math.cos(dir) * 0.035,
            fy = Math.sin(dir) * 0.035;
          g.quad([x - fx, y - fy, z], [x + fx, y + fy, z], [x + fx + wx, y + fy + wy, z + wz], [x - fx + wx, y - fy + wy, z + wz], col);
        }
      }
    if (dark > 0.5 && !raining) {
      const L = city.lamps;
      g.mat = MAT.glow;
      g.glow = 1.2;
      g.on = 1;
      for (let i = 0; i < L.length; i += 4) {
        if (L[i + 3] < 0.9 || !inView(L[i], L[i + 2], 40)) continue;
        for (let j = 0; j < 3; j++) {
          const a = t / (260 + j * 70) + i + j * 2.1,
            r = 0.16 + 0.1 * Math.sin(t / 900 + i + j);
          fleck(L[i] + Math.cos(a) * r, L[i + 2] + Math.sin(a) * r, L[i + 1] + Math.sin(a * 1.7 + j) * 0.12, 0.014, a, a * 3, [0.95, 0.9, 0.75]);
        }
      }
      g.on = 0;
      g.glow = 0;
      g.mat = MAT.plain;
    }
    if (f.target && f.target.kind !== "stand") {
      const [ix, iy] = f.target.kind === "npc" || f.target.kind === "cat" ? f.at(f.target.id, f.target.x, f.target.y) : [f.target.x, f.target.y];
      ring(g, ix, iy, 0.36 + Math.sin(t / 260) * 0.03, [1, 0.78, 0.36]);
    }
    engine.fill(actorMesh, g);
    engine.fill(blobMesh, blobGeo);

    // ---- lamps: the nearest two dozen lights that are on --------------------------------------
    const lamps: [number, number, number, number][] = [];
    const lampOn = dark > 0.06 ? Math.min(1, dark * 1.5) : 0;
    if (lampOn) {
      const L = city.lamps;
      for (let i = 0; i < L.length; i += 4) {
        const bulb = L[i + 3] < 0.9;
        if (bulb && !isOpenAt("cay", tm)) continue;
        lamps.push([L[i], L[i + 1], L[i + 2], L[i + 3] * lampOn * (bulb ? 1 : 1.5)]);
      }
      for (const b of VENUES) if (b.id !== "marti" && isOpenAt(b.id, tm)) lamps.push([b.door!.out[0] + 0.5, 1.2, b.door!.out[1] + 0.5, 0.75 * lampOn]);
      for (const id in SHOP_HOURS) {
        const b = BUILDINGS.find((q) => q.id === id)!,
          front = b.res ?? [Math.floor((b.x0 + b.x1) / 2), b.y1 + 1];
        if (tm >= SHOP_HOURS[id][0] && tm < SHOP_HOURS[id][1]) lamps.push([front[0] + 0.5, 1.2, front[1] + 0.5, 0.65 * lampOn]);
      }
      if (ferryX >= 0) lamps.push([ferryX + 6, 2.2, FERRY.berthY + 1.5, 1.6 * lampOn]);
      lamps.push([car.x + car.dir * 2.4, 0.7, TRAM_Y, 1.0 * lampOn], [car.x, 1.5, TRAM_Y, 0.6 * lampOn]);
    }
    for (const b of VENUES) if (cut[b.id] > 0.02) lamps.push([(b.x0 + b.x1) / 2, 1.9, (b.y0 + b.y1) / 2, cut[b.id] * (1.1 + 1.6 * dark + (up < 0.5 ? 0.5 : 0))]);
    lamps.sort((p, q) => (p[0] - view.x) ** 2 + (p[2] - view.y) ** 2 - ((q[0] - view.x) ** 2 + (q[2] - view.y) ** 2));
    // room lights first: they matter most when the player is indoors
    lamps.sort((p, q) => (q[1] === 1.9 ? 1 : 0) - (p[1] === 1.9 ? 1 : 0));

    // ---- the scene ---------------------------------------------------------------------------
    const evening = tm >= hm(17, 30) || tm < hm(0, 30) ? 1 : tm < hm(2) ? 0.45 : 0.2;
    city.ground.refl = city.rooms.refl = city.sea.refl = city.halos.refl = false;
    city.rooms.snow = false;
    const items: Item[] = [city.ground, city.street, city.signed, city.landmarks, city.rooms];
    const glows: Item[] = [];
    for (const k of city.blocks) {
      const venue = cut[k.b.id] ?? 0,
        al = (1 - venue) * (1 - 0.86 * (ghost[k.b.id] ?? 0));
      k.shell.alpha = al;
      k.shell.lit = evening * (k.b.venue && k.b.id !== "marti" && !isOpenAt(k.b.id, tm) ? 0.25 : 1);
      // a lifted roof must not go on shading the room beneath it
      k.shell.shadow = al > 0.5;
      items.push(k.shell);
      if (k.glow && al > 0.5) {
        k.glow.lit = k.shell.lit;
        glows.push(k.glow);
      }
    }
    for (const tr of city.trees) items.push(tr.item);
    items.push({ mesh: actorMesh, snow: false }, city.sea);
    if (blobMesh.count) items.push({ mesh: blobMesh, alpha: 0.12 + 0.2 * Math.max(dark, raining ? 0.8 : cloudy ? 0.5 : 0), shadow: false, refl: false });
    // light in the air goes on last, added over everything it is in front of
    if (dark > 0.04) items.push(city.halos, ...glows);
    const scene: Scene = {
      vp, lvp, sunDir, sunCol, sky, ground, fog, focus: at, camDir, night: dark, time: t / 1000, shadowK: up > 0.02 ? (raining ? 0.25 : cloudy ? 0.6 : 1) : 0.55 * dark,
      aoRadius: Math.max(6, 0.55 * S * TILE_PX * quality), wet: wetK, mirror: quality > 0.6 ? 2 * SEA_H : 0, season, mist: Math.min(0.7, Math.max(0, 1 - Math.abs(tod - 375) / 70) * (cloudy ? 0.75 : 0.55) + (raining ? 0.3 : 0)), warm: warm + dark * 0.2, lamps: lamps.slice(0, 24).flat(), items,
    };
    engine.render(scene);

    // ---- overlay: rain, speech, prices, marks -----------------------------------------------
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, Wp, Hp);
    const camX = pxs(view.x, view.y),
      camY = pys(view.x, view.y) - 26;
    const X = (x: number, y: number): number => pxs(x, y),
      Y = (x: number, y: number, h = 0): number => pys(x, y, h * PX_H);
    const onScreen = (x: number, y: number): boolean => Math.abs(x - camX) < Wp / 2 / S + 80 && Math.abs(y - camY) < Hp / 2 / S + 60;
    if (snowing) {
      // snow comes down slowly and sideways, big flakes near and small ones far
      c.fillStyle = "rgba(244,247,252,0.85)";
      for (let i = 0; i < 170; i++) {
        const sp = 0.035 + hash(i, 3, 1) * 0.05,
          y = ((hash(i, 2, 1) * Hp + t * sp * dpr) % (Hp + 20)) - 10,
          x = ((hash(i, 1, 1) * (Wp + 80) + Math.sin(t / 900 + i) * 14 * dpr + t * 0.012 * dpr) % (Wp + 80)) - 40,
          r = (0.9 + hash(i, 4, 1) * 1.7) * dpr;
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
    } else if (raining) {
      c.strokeStyle = "rgba(214,228,242,0.3)";
      c.lineWidth = 1.2 * dpr;
      c.beginPath();
      const fr = Math.floor(t / 33);
      for (let i = 0; i < 150; i++) {
        const x = hash(i, fr, 1) * (Wp + 80) - 40,
          y = hash(i, fr, 2) * Hp;
        c.moveTo(x, y);
        c.lineTo(x - 7 * dpr, y + 24 * dpr);
      }
      c.stroke();
    }
    c.setTransform(S, 0, 0, S, Wp / 2 - camX * S, Hp / 2 - camY * S);
    // kitchens at work: smoke from the lokanta and the tea house chimneys
    for (const [sxk, syk, id] of [[36.8, 4.4, "lokanta"], [6.8, 14.4, "cay"]] as [number, number, string][]) {
      if (!isOpenAt(id, tm)) continue;
      const b = BUILDINGS.find((q) => q.id === id)!,
        top = heightOf(b) * BZ + 0.5;
      if (!onScreen(X(sxk, syk), Y(sxk, syk, top))) continue;
      for (let i = 0; i < 5; i++) {
        const k = ((t / 4200 + i / 5) % 1 + 1) % 1;
        c.fillStyle = `rgba(${dark > 0.5 ? "120,126,150" : "232,232,228"},${0.32 * (1 - k)})`;
        c.beginPath();
        c.ellipse(X(sxk, syk) + k * 34 + Math.sin(k * 7 + i) * 4, Y(sxk, syk, top) - k * 56, 4 + k * 12, 3.4 + k * 9, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
    // in deep winter every breath shows: a small puff in front of each face out of doors
    if (season[3] > 0.5)
      for (const id in heads) {
        const hd = heads[id];
        if (venueAt(hd[0], hd[1]) || !onScreen(X(hd[0], hd[1]), Y(hd[0], hd[1], hd[2]))) continue;
        const seed = id.length * 7 + id.charCodeAt(0),
          k = ((t / 2600 + seed * 0.137) % 1 + 1) % 1;
        if (k > 0.55) continue;
        const u = k / 0.55;
        c.fillStyle = `rgba(${dark > 0.5 ? "170,180,205" : "244,247,252"},${0.34 * (1 - u)})`;
        c.beginPath();
        c.ellipse(X(hd[0], hd[1]) + 5 + u * 9, Y(hd[0], hd[1], hd[2] - 0.2) - u * 7, 2.2 + u * 5, 1.8 + u * 4, 0, 0, Math.PI * 2);
        c.fill();
      }
    for (const id in f.marks ?? {}) {
      const hd = heads[id];
      if (!hd) continue;
      const mx = X(hd[0], hd[1]),
        my = Y(hd[0], hd[1], hd[2] + 0.28) + Math.sin(t / 240) * 2.5;
      c.beginPath();
      c.moveTo(mx, my + 7);
      c.lineTo(mx - 5.5, my - 2);
      c.lineTo(mx + 5.5, my - 2);
      c.closePath();
      c.fillStyle = f.marks![id];
      c.fill();
      c.lineWidth = 1.2;
      c.strokeStyle = "rgba(17,26,43,0.85)";
      c.stroke();
    }
    const bubble = (x: number, y: number, text: string, al: number, h = 1.5) => {
      const bx = X(x, y),
        by = Y(x, y, h);
      if (!onScreen(bx, by)) return;
      c.font = '600 8.5px "Trebuchet MS","Segoe UI",sans-serif';
      const tw = c.measureText(text).width + 12;
      c.globalAlpha = al;
      rrect(c, bx - tw / 2, by - 15, tw, 15, 5, "rgba(246,239,220,0.96)", "rgba(17,26,43,0.35)");
      c.beginPath();
      c.moveTo(bx - 3.5, by - 0.5);
      c.lineTo(bx, by + 5);
      c.lineTo(bx + 3.5, by - 0.5);
      c.fillStyle = "rgba(246,239,220,0.96)";
      c.fill();
      c.fillStyle = PAL.ink;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(text, bx, by - 7);
      c.globalAlpha = 1;
    };
    for (const ch of w.chats) {
      const slot = (w.tick - (ch.start - 300) * TPM) / (3.4 * TPM),
        idx = Math.floor(slot),
        frac = slot - idx;
      if (idx < 0 || frac > 0.82) continue;
      const who = w.npcs.find((n) => n.id === (idx % 2 ? ch.b : ch.a));
      if (!who || who.hidden || cutOf(who.x, who.y) < 0.5) continue;
      const lines = AMBIENT[ch.topic % AMBIENT.length];
      bubble(who.x, who.y, lines[Math.floor(hash(ch.seed, idx) * lines.length)], Math.min(1, frac * 8, (0.82 - frac) * 8));
    }
    for (const fl of f.floats) {
      const k = (t - fl.born) / 1500;
      if (k < 0 || k > 1) continue;
      c.globalAlpha = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
      c.font = '700 10px "Trebuchet MS","Segoe UI",sans-serif';
      c.textAlign = "center";
      c.textBaseline = "alphabetic";
      c.lineWidth = 2.4;
      c.strokeStyle = "rgba(17,26,43,0.85)";
      c.strokeText(fl.text, X(fl.x, fl.y), Y(fl.x, fl.y, 1.5) - k * 22);
      c.fillStyle = fl.col;
      c.fillText(fl.text, X(fl.x, fl.y), Y(fl.x, fl.y, 1.5) - k * 22);
      c.globalAlpha = 1;
    }
    const busy = new Set<string>();
    for (const ch of w.chats) busy.add(ch.a).add(ch.b);
    if (w.convo) busy.add(w.convo.npc);
    const hello = tod < hm(11) ? "Günaydın" : tod < hm(18) ? "Merhaba" : "İyi akşamlar";
    for (const n of w.npcs) {
      if (n.hidden || busy.has(n.id) || cutOf(n.x, n.y) < 0.5) continue;
      const cry = n.act.type === "work" && n.pi >= n.path.length ? CRIES[n.act.spot ?? ""] : undefined;
      if (cry) {
        const slot = t / 1000 / 19 + (hashStr(n.id) % 13),
          idx = Math.floor(slot),
          frac = (slot - idx) * 19;
        if (frac < 3.2 && hash(idx, hashStr(n.id)) > 0.45) bubble(n.x, n.y, cry[idx % cry.length], Math.min(1, frac * 4, (3.2 - frac) * 4));
        continue;
      }
      if (!f.showPlayer || !w.player.met[n.id] || (n.rel.player ?? 0) < 8) continue;
      const d = (n.x - w.player.x) ** 2 + (n.y - w.player.y) ** 2,
        last = greeted.get(n.id) ?? -1e9;
      if (d < 5.5 && t - last > 100000) greeted.set(n.id, t);
      const age = t - (greeted.get(n.id) ?? -1e9);
      if (age < 2600) bubble(n.x, n.y, `${hello} ${w.player.name}!`, Math.min(1, age / 250, (2600 - age) / 400));
    }
    const notes = (x: number, y: number, h: number, glyphs: string[], col: string) => {
      for (let i = 0; i < 3; i++) {
        const k = ((t / 2300 + i / 3) % 1 + 1) % 1;
        c.globalAlpha = 1 - k;
        c.fillStyle = col;
        c.font = `700 ${9 + k * 4}px serif`;
        c.textAlign = "center";
        c.fillText(glyphs[i % glyphs.length], X(x, y) + 10 + Math.sin(k * 5 + i) * 8, Y(x, y, h) - k * 26);
        c.globalAlpha = 1;
      }
    };
    const ozan = w.npcs.find((n) => n.id === "ozan");
    if (ozan && ozan.act.type === "busk" && !ozan.hidden) notes(ozan.x, ozan.y, 1.3, ["♪", "♫"], dark > 0.4 ? "#ffe2a0" : "#f6efdc");
    if (f.showPlayer && w.player.sleepUntil) notes(SPOTS[homeSpots(homeOfTier(w.player.home.tier)).bed].x, SPOTS[homeSpots(homeOfTier(w.player.home.tier)).bed].y, 0.7, ["z"], "#f6efdc");
    c.setTransform(1, 0, 0, 1, 0, 0);
  }

  const dispose = (): void => {
    glc.remove();
    // hand the GPU memory back now rather than whenever the old context is collected: switching the picture used to keep
    // two full sets of city textures alive, which on a software GPU stalled the page for tens of seconds
    engine.gl.getExtension("WEBGL_lose_context")?.loseContext();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
  };
  /** The picture as it stands, scene and lettering together. Only good straight after a draw, in the same frame. */
  const snapshot = (): HTMLCanvasElement => {
    const out = document.createElement("canvas");
    out.width = glc.width;
    out.height = glc.height;
    const oc = out.getContext("2d")!;
    oc.drawImage(glc, 0, 0);
    oc.drawImage(overlay, 0, 0, out.width, out.height);
    return out;
  };
  return { resize, draw, dispose, snapshot, fail: () => void (lost = true), colours: () => engine.colours(), software: engine.software };
}
