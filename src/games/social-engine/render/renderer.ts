// The picture. The street is composed on a small canvas, one of its pixels to a whole number of the screen's, and laid
// on the page without smoothing: every pixel of every person, roof and paving stone keeps its edges. Light is a second
// small canvas multiplied over the first. Speech and prices are lettered on top at the screen's own sharpness.
import { allHere } from "../core/late.ts";
import { outAt } from "../world/time/fairs.ts";
import { yapilar } from "./yapi.ts";
import { disarda } from "./dis.ts";
import { olayEsya, sabahki } from "./olay.ts";
import { gozler, laidOut, quayside } from "./feast.ts";
import type { World } from "../core/types.ts";
import { hash } from "../core/rng.ts";
import { TPM, dateOf, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { DOLU } from "../core/genelge.ts";
import { seasonShown } from "../core/season.ts";
import { BUILDINGS, CANAL, HERE, PROPS, SPOTS, T, VENUES, W, H, tileAt, isOpenAt, venueAt, homeOfTier, isShopRoom } from "../world/district.ts";
import { marketOpen } from "../sim/street/selvili.ts";
import { footfall } from "./motion.ts";
import { falling, onGround, reflection } from "./weather.ts";
import { daylight } from "./palette.ts";
import { BOARDS, CH, CW, ROOM, roomSize, paintRoom, plate, roomWindows } from "./buildings.ts";
import { BX, BY, WAVE, groundOf, paintBlock, quayWall, sea } from "./ground.ts";
import { type Thing, thing, treeFor, roomProp } from "./things.ts";
import { YER } from "./yer.ts";
import { type Fx, createFx } from "./fx.ts";
import { SIZE, beam } from "./wheels.ts";
import { lookAt } from "../sim/money/estate.ts";
import { TURFS, colourOf } from "../world/crime/turf.ts";
import { kimin, koseBurada } from "../sim/crime/yerkose.ts";
import { EMBLEM, emblem } from "./turf.ts";
import { blend, css, hex } from "./pix.ts";
import { type Cues, type Frame, type Scene, type View, goalSpot } from "./frame.ts";
import { gull, pic, pool } from "./sprites.ts";
import { queueTraffic, streetTraffic } from "./traffic.ts";
import { drawBus } from "./otobus.ts";
import { drawStops } from "./durak.ts";
import { doorsOf } from "./buildings.ts";
import { backdropOf, createFacades } from "./facades.ts";
import { queueInteriors, shopBoards } from "./interiors.ts";
import { createDecorations, queueOutdoors } from "./outdoors.ts";
import { queueActors } from "./actors.ts";
import { createLettering } from "./lettering.ts";

export type { Frame, View } from "./frame.ts";
export { type Brawl, brawlPose } from "./actors.ts";
export { BACKDROP } from "./facades.ts";

type Ctx = CanvasRenderingContext2D;

/** Whether the man with the meat balls has come (1), and whether he has been given his kiosk (2): sim/people/edebiyat.ts. */
const kofteci = (w: World): number => (w.npcs.some((n) => n.id === "sadik") ? (w.player.edeb?.f.bufe ? 2 : 1) : 0);

/** The largest and the smallest one picture pixel may be, in CSS pixels. */
const MIN = 1.5,
  MAX = 6;

/** The piers wide enough to have legs of their own, from where to where and how far out. */
function piersOf(): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (let x = 0, a = -1; HERE.sea && x <= W; x++) {
    const plank = x < W && tileAt(x, 27) === T.PIER;
    if (plank && a < 0) a = x;
    if (plank || a < 0) continue;
    let y = 27;
    while (y < H && tileAt(a, y) === T.PIER) y++;
    if (x - a > 2) out.push([a, x, y]);
    a = -1;
  }
  return out;
}
/** `studio`: a picture of so many of the game's own pixels, one to one, for whoever wants to frame it. */
export function createRenderer(canvas: HTMLCanvasElement, studio?: [number, number]) {
  // The live viewport is always covered. Only studio cutouts need an alpha channel.
  const mc = canvas.getContext("2d", { alpha: !!studio })!,
    make = () => {
      const cv = document.createElement("canvas");
      return { cv, c: cv.getContext("2d")! as Ctx };
    },
    A = make(), // the picture
    L = make(), // the light
    S = make(); // the shadows, before they are laid down
  let Wp = 0,
    Hp = 0,
    dpr = 1,
    aw = 0,
    ah = 0,
    K = 0, // device pixels to one picture pixel, as shown
    lastT = 0,
    seasonKey = "",
    pickX = 0,
    pickY = 0,
    lastFlash = -1,
    still = false;
  let rings: { frame: number; n: number; cv: HTMLCanvasElement; x: number; y: number; w: number; h: number } | undefined;
  const blocks = new Map<string, HTMLCanvasElement>(),
    facades = createFacades(),
    rooms = new Map<string, HTMLCanvasElement>(),
    fx: Fx = createFx(),
    /** Told when a blow lands (whose, and how heavy), when a body falls, when the sky lights up. */
    on: Cues = {},
    cut: Record<string, number> = {},
    treeFade: Record<number, number> = {},
    letters = createLettering(mc, cut);

  // A shop chair does not change rooms between frames. Keep the anchor, the room and the
  // sprite together. Only the season, a vendor and the player's upgrades can change the picture.
  const placed = () => PROPS.map((p, i) => ({ p, i, room: venueAt(p.x, p.y) }))
    .filter(({ p }) => !(p.k === "rug" || (p.k === "statue" && p.a !== 3) || (p.a && (p.k === "bed" || p.k === "sofa" || p.k === "oven" || p.k === "rack" || p.k in YER))))
    .map(({ p, i, room }) => ({
      p, i, room, propKey: roomProp(p.k, room),
      x: Math.round((p.k === "lamp" ? p.x : Math.floor(p.x)) * CW),
      y: Math.round((p.k === "lamp" ? p.y : Math.floor(p.y)) * CH),
      // A chair behind a closed door need not be painted to open the game.
      th: undefined as Thing | undefined,
      custom: !!HERE.look?.resimler?.[p.k],
    }));
  let props = placed(),
    decorations = createDecorations(),
    piers = piersOf(),
    stride = footfall(),
    drawn = HERE.n;
  const visible: (typeof props[number] & { th: Thing })[] = [];
  /** Another quarter: its stones, its houses and what stands about are painted afresh, and nothing of the last one is kept. */
  function arrive(): void {
    drawn = HERE.n;
    stride = footfall();
    groundOf();
    doorsOf();
    backdropOf();
    blocks.clear();
    facades.clear();
    rooms.clear();
    for (const k in cut) delete cut[k];
    for (const k in treeFade) delete treeFade[k];
    piers = piersOf();
    props = placed();
    decorations = createDecorations();
  }

  function resize(): void {
    dpr = studio ? 1 : Math.min(3, window.devicePixelRatio || 1);
    Wp = studio?.[0] ?? Math.max(320, Math.floor(canvas.clientWidth * dpr));
    Hp = studio?.[1] ?? Math.max(240, Math.floor(canvas.clientHeight * dpr));
    canvas.width = Wp;
    canvas.height = Hp;
    aw = 0;
  }
  /** How many device pixels a picture pixel should take at this zoom: always a whole number. */
  const wanted = (zoom: number): number => Math.max(Math.ceil(MIN * dpr), Math.min(Math.floor(MAX * dpr), Math.round(zoom * 2 * dpr)));

  function draw(w: World, view: View, t: number, f: Frame): void {
    if (!Wp) resize();
    if (drawn !== HERE.n) arrive();
    const dt = Math.min(100, Math.max(0, t - lastT)), breeze = still ? 0 : t;
    lastT = t;
    fx.tick(t);
    // the zoom glides, and always comes to rest on a whole number
    const goal = studio ? 1 : wanted(view.zoom);
    if (!K || Math.abs(goal - K) > 6) K = goal;
    else if (K !== goal) {
      K += (goal - K) * (1 - Math.exp(-dt / 70));
      if (Math.abs(goal - K) < 0.06) K = goal;
    }
    const needW = Math.ceil(Wp / Math.min(K, goal)) + 4,
      needH = Math.ceil(Hp / Math.min(K, goal)) + 4;
    if (needW > aw || needH > ah || needW < aw - 60) {
      aw = needW;
      ah = needH;
      for (const q of [A, L, S]) {
        q.cv.width = aw;
        q.cv.height = ah;
      }
    }
    const c = A.c,
      m = minuteOf(w),
      tod = todOf(m) + ((w.tick % TPM) + f.alpha) / TPM,
      raining = w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to,
      date = dateOf(m),
      season = seasonShown(date.mo, date.d),
      snowing = raining && season[3] > 0.5,
      // falling snow is bright; only rain takes the colour out of a street
      // one evening of hail (sim/time/donem.ts): at half past five the day goes as if it were nine, and comes back
      hail = dayOf(m) === DOLU.gun ? Math.max(0, Math.min(1, (tod - DOLU.den + 22) / 18, (DOLU.e + 26 - tod) / 22)) : 0,
      light = daylight(hail ? tod + (hm(20, 25) - tod) * hail : tod, snowing ? { ...w.weather, kind: "cloudy" } : w.weather, raining && !snowing),
      dark = light.dark,
      // the street without its current (sim/time/donem.ts): whatever light there is comes from a candle here and there
      kesik = (w.player.donem?.f.karanlik ?? 0) > m,
      now = todOf(m);
    // the ground and the roofs are painted once for a time of year; a new tenth of a season repaints them
    const key = season.map((v) => Math.round(v * 10)).join();
    if (key !== seasonKey) {
      if (seasonKey && key.split(",")[3] !== seasonKey.split(",")[3]) facades.clear();
      seasonKey = key;
      blocks.clear();
    }
    // the camera moves by screen pixels, the picture by its own
    const [knockX, knockY] = fx.shake(t),
      camX = view.x * CW + knockX,
      camY = view.y * CH - 11 + knockY,
      left = camX - Wp / K / 2,
      top = camY - Hp / K / 2,
      ix = Math.floor(left),
      iy = Math.floor(top);
    const X = (x: number): number => Math.round(x * CW) - ix,
      Y = (y: number): number => Math.round(y * CH) - iy;
    const seen = (x: number, y: number, ww: number, hh: number): boolean => x < aw && y < ah && x + ww > 0 && y + hh > 0;
    const put = (cv: HTMLCanvasElement, x: number, y: number): void => {
      if (seen(x, y, cv.width, cv.height)) c.drawImage(cv, x, y);
    };
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";

    // ---- water, then the land over it ----
    const x0 = Math.floor(ix / CW) - 1,
      x1 = Math.ceil((ix + aw) / CW) + 1,
      y0 = Math.floor(iy / CH) - 1,
      y1 = Math.ceil((iy + ah) / CH) + 1;
    if ((HERE.sea && y1 >= 27) || (x1 >= CANAL[0] && x0 <= CANAL[1])) {
      const wave = sea(Math.floor(breeze / 260));
      for (let y = Math.floor(iy / WAVE) * WAVE; y < iy + ah; y += WAVE) for (let x = Math.floor(ix / WAVE) * WAVE; x < ix + aw; x += WAVE) c.drawImage(wave, x - ix, y - iy);
    }
    for (let gy = Math.floor(y0 / BY); gy <= Math.floor(y1 / BY); gy++)
      for (let gx = Math.floor(x0 / BX); gx <= Math.floor(x1 / BX); gx++) {
        if (gy * BY >= (HERE.sea ? H : H + BY)) continue;
        const k = `${gx},${gy}`;
        let b = blocks.get(k);
        if (!b) blocks.set(k, (b = paintBlock(gx, gy, season)));
        put(b, gx * BX * CW - ix, gy * BY * CH - iy);
      }
    // the quay's face, and foam where the water meets it
    const wy = 27 * CH - iy;
    if (HERE.sea && wy < ah && wy > -12) {
      const face = quayWall();
      // the wall stands wherever neither a pier nor the canal goes through it
      const gaps = [...piers.map(([a, b]): number[] => [a, b]), ...(CANAL[0] < 0 ? [] : [[CANAL[0], CANAL[1]]])].sort((p, q) => p[0] - q[0]),
        edges = [-40, ...gaps.flat(), W + 40];
      for (const [a, b] of edges.flatMap((e, i) => (i % 2 ? [] : [[e, edges[i + 1]]])))
        for (let x = a * CW; x < b * CW; x += 48) {
          const sx = x - ix,
            ww = Math.min(48, b * CW - x);
          if (sx < aw && sx + ww > 0) c.drawImage(face, 0, 0, ww, 11, sx, wy, ww, 11);
        }
      c.fillStyle = "#d8f4ff";
      for (let x = Math.floor(ix / 6) * 6; x < ix + aw; x += 6) {
        const cx = x / CW;
        if (gaps.some(([a, b]) => cx > a && cx < b)) continue;
        const h = hash(x, Math.floor(breeze / 470 + hash(x, 1) * 5), 2);
        if (h > 0.35) c.fillRect(x - ix, wy + 11 + (h > 0.7 ? 1 : 0), 3 + Math.floor(h * 4), 1);
        if (h > 0.8) c.fillRect(x - ix + 3, wy + 14, 3, 1);
      }
    }
    c.fillStyle = css(hex("#4f5f94"));
    for (const cx of [CANAL[0], CANAL[1]]) if (cx >= x0 && cx <= x1) for (let y = Math.max(y0, -24); y < 27; y++) if ((y < 10 || y >= 12) && (y < 25 || y >= 26)) c.fillRect(X(cx) - (cx === CANAL[0] ? 0 : 3), Y(y), 3, CH);
    // the pier's own legs
    for (const [a, b, y] of piers) if (seen(X(a), Y(y), (b - a) * CW, 10)) {
      if (HERE.look?.tasIskele) {
        for (let x = a * CW; x < b * CW; x += 48) c.drawImage(quayWall(), 0, 0, Math.min(48, b * CW - x), 11, x - ix, Y(y), Math.min(48, b * CW - x), 11);
        continue;
      }
      c.fillStyle = "#6b3f24";
      c.fillRect(X(a), Y(y), (b - a) * CW, 4);
      for (let x = a; x < b; x++) c.fillRect(X(x) + 7, Y(y) + 4, 5, 5);
    }

    // a wet street: the ground darkens, water stands in the low places and gives the lights back
    const wet = snowing || season[3] > 0.5 ? 0 : raining ? Math.min(1, (m - w.weather.from) / 8 + 0.15) : w.weather.kind === "rain" && m >= w.weather.to && m < w.weather.to + 55 ? 1 - (m - w.weather.to) / 55 : 0;
    if (wet > 0) {
      const sky = dark > 0.7 ? ["#46518c", "#9badeb"] : ["#80a9cf", "#dcecff"];
      for (let cy = Math.max(8, y0); cy <= Math.min(H - 1, y1); cy++)
        for (let cx = Math.max(0, x0); cx <= Math.min(W - 1, x1); cx++) {
          const h = hash(cx, cy, 41);
          if (h > 0.14) continue;
          const k = tileAt(cx, cy);
          if (k !== T.COBBLE && k !== T.PLAZA && k !== T.QUAY && k !== T.ALLEY) continue;
          const px = X(cx) + 3 + Math.floor(h * 70),
            py = Y(cy) + 5,
            r = Math.round((5 + hash(cx, cy, 43) * 7) * Math.min(1, wet * 1.4));
          if (r < 3) continue;
          c.globalAlpha = 0.62;
          c.fillStyle = sky[0];
          for (let j = -2; j <= 2; j++) c.fillRect(px - Math.round(r * (1 - (j * j) / 7)), py + j, Math.round(r * (1 - (j * j) / 7)) * 2, 1);
          c.fillStyle = sky[1];
          c.fillRect(px - Math.round(r * 0.6), py - 1, Math.round(r * 0.7), 1);
          c.fillRect(px + 1, py + 1, Math.round(r * 0.5), 1);
        }
      c.globalAlpha = 1;
    }
    /** Lights on the water and on wet stone: x, y, width, length, colour, strength. */
    const mirrors: Scene["mirrors"] = [];
    // A broken path of light, fixed on the water as the camera pans.
    if (HERE.sea && wy + 12 < ah && !raining) {
      const sun = Math.max(0, 1 - Math.min(Math.abs(tod - 415), Math.abs(tod - 1140)) / 80);
      if (sun > 0) for (let u = Math.floor(x0 / 16) * 16 - 4; u < x1 + 2; u += 16) {
        if (piers.some(([a, b]) => u >= a - 1 && u <= b + 1)) continue;
        mirrors.push([X(u), wy + 13, 42, 96, "#ffbd8d", sun * 0.48], [X(u) + 2, wy + 15, 17, 76, "#fff3b7", sun * 0.89]);
      }
    }
    const reflect = (q: Ctx, much: number): void => {
      const beatNow = still ? 0 : Math.floor(t / 150);
      for (const [x, y, ww, len, col, k] of mirrors) {
        if (!seen(x - ww, y, ww * 2, len)) continue;
        const strip = reflection(ww, len, col, beatNow + Math.floor(x + ix));
        q.globalAlpha = Math.min(0.9, k * much);
        q.drawImage(strip, Math.round(x - strip.width / 2), Math.round(y));
      }
      q.globalAlpha = 1;
    };

    const sky = { ix, iy, aw, ah, t, still, raining, snowing, season };
    const hailTime = dayOf(m) === DOLU.gun ? tod : 0;
    if (raining && !snowing && !hailTime) {
      // The rings keep their shape for 80 ms. Paint the extra margin once
      // so walking a few pixels still reuses the same ground-fixed layer.
      const frame = Math.floor(breeze / 80);
      if (!rings || rings.frame !== frame || rings.n !== HERE.n || rings.w !== aw || rings.h !== ah ||
          Math.abs(ix - rings.x) > 12 || Math.abs(iy - rings.y) > 12) {
        const cv = rings?.cv ?? document.createElement("canvas");
        if (cv.width !== aw + 32 || cv.height !== ah + 32) {
          cv.width = aw + 32;
          cv.height = ah + 32;
        }
        const ctx = cv.getContext("2d")!;
        ctx.clearRect(0, 0, cv.width, cv.height);
        onGround(ctx, { ...sky, ix: ix - 16, iy: iy - 16, aw: cv.width, ah: cv.height }, 0);
        rings = { frame, n: HERE.n, cv, x: ix, y: iy, w: aw, h: ah };
      }
      c.drawImage(rings.cv, rings.x - ix - 16, rings.y - iy - 16);
    } else if (hailTime) onGround(c, sky, hailTime);

    // ---- which room is open ----
    const pv = f.showPlayer || f.decor ? venueAt(w.player.x, w.player.y) : null;
    let inside = 0;
    for (const b of VENUES) {
      const cur = cut[b.id] ?? 0;
      cut[b.id] = Math.max(0, Math.min(1, cur + Math.max(-dt / 420, Math.min(dt / 760, (pv === b ? 1 : 0) - cur)))); // the roof lifts slowly, and is quicker to come back
      inside = Math.max(inside, cut[b.id]);
    }
    const openRoom = VENUES.find((b) => cut[b.id] > 0.01 && (pv === b || !pv || cut[pv.id] < 0.02)) ?? pv;

    // ---- shadows: cut out on their own sheet, so that two never make a darker one ----
    const s = S.c;
    s.clearRect(0, 0, aw, ah);
    s.fillStyle = "#1c1034";
    const blob = (x: number, y: number, rx: number, ry: number): void => {
      if (!seen(x - rx, y - ry, rx * 2, ry * 2)) return;
      if (rx === 8 && ry === 3) {
        // Stamp the identical foot shadow for every pedestrian.
        s.fillRect(x - 6, y - 2, 12, 5);
        s.fillRect(x - 8, y - 1, 16, 3);
        return;
      }
      for (let j = -Math.ceil(ry); j <= ry; j++) {
        const h = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2)));
        if (h > 0) s.fillRect(Math.round(x) - h, Math.round(y) + j, h * 2, 1);
      }
    };
    const casts = (th: Thing, x: number, y: number): void => {
      if (th.sh) blob(x + th.sh[0], y + th.sh[1], th.sh[2], th.sh[3]);
    };
    for (const b of BUILDINGS) {
      // light comes from the upper left: a house shades the pavement to its right and at its foot
      const bx = X(b.x1),
        by = Y(b.y1),
        bh = (b.y1 - b.y0) * CH;
      if (!seen(X(b.x0), Y(b.y0), (b.x1 - b.x0) * CW + 16, bh + 8)) continue;
      s.fillRect(X(b.x0), by, (b.x1 - b.x0) * CW, 4);
      for (let i = 0; i < 12; i++) s.fillRect(bx + i, Y(b.y0) + i, 1, bh - i + 4 > 0 ? bh - i + 4 : 0);
    }
    const own = homeOfTier(w.player.home.tier),
      better = w.player.house.up;
    // Check the silhouette and the shadow separately: either may be visible by itself at an edge.
    visible.length = 0;
    for (const item of props) {
      const { p, room, x, y } = item;
      if (room && room !== openRoom) continue;
      // Stock props and their shadows fit this margin. Custom landmarks can be much larger.
      if (!item.custom && (x < ix - 96 || x > ix + aw + 96 || y < iy - 96 || y > iy + ah + 96)) continue;
      if (p.k === "tree") item.th = treeFor((p.a ?? 0) + Math.floor(p.x) * 3, season);
      else if (p.k === "stall") item.th = marketOpen(m) ? thing(p.k, p.a ?? 0) : thing("tarp");
      else if (p.k === "kofte") {
        const vendor = kofteci(w);
        item.th = vendor ? thing("kofte", vendor - 1) : thing("tarp");
      } else if (p.k === "bed") item.th = thing(better.yatak && room?.id === own ? "yatak2" : "bed", p.a ?? 0);
      else if (p.k === "sofa") item.th = thing(better.kanepe && room?.id === own ? "kanepe2" : "sofa", p.a ?? 0);
      const th = (item.th ??= thing(item.propKey, p.a ?? 0));
      if (!room) casts(th, x - ix, y - iy);
      if (seen(x - ix + th.ox, y - iy + th.oy, th.cv.width, th.cv.height)) visible.push(item as typeof visible[number]);
    }
    for (const d of decorations) casts(d.th, X(d.x), Y(d.y));
    // what has been put out for the day, if it is one of those
    const inDaramcik = !HERE.look, // in Daramcık: what is put out for a day, sprayed on a corner or parked for a night is put there
      day = allHere() && inDaramcik ? outAt(m) : null,
      quay = day ? quayside(Object.values(w.player.golge?.depo?.kiyi ?? {}).reduce((s, v) => s + v, 0)).concat(gozler(w.kor, m), yapilar(w.yapi, dayOf(m), dateOf(m).mo), disarda(w, t), sabahki(w), w.olay ? olayEsya(w, t) : []) : [],
      laid = day?.mid || day?.tree ? [...laidOut(day), ...quay] : inDaramcik ? quay : allHere() ? gozler(w.kor, m) : [];
    for (const q of laid) casts(q.th, X(q.x), Y(q.y));
    const foot = (id: string, x: number, y: number): void => {
      if (!seen(X(x) - 40, Y(y) - 30, 80, 60) || venueAt(x, y)) return;
      const [ax, ay] = f.at(id, x, y);
      blob(X(ax) + 3, Y(ay) + 1, 8, 3);
    };
    for (const n of w.npcs) if (!n.hidden && !n.rides) foot(n.id, n.x, n.y);
    for (const q of w.dogs ?? []) if (!venueAt(q.x, q.y)) blob(X(f.at(q.id, q.x, q.y)[0]), Y(f.at(q.id, q.x, q.y)[1]), 9, 3);
    for (const q of w.cats) if (!venueAt(q.x, q.y)) blob(X(f.at(q.id, q.x, q.y)[0]), Y(f.at(q.id, q.x, q.y)[1]), 6, 2);
    if (f.showPlayer && !w.player.sleepUntil && w.player.on === null) foot("player", w.player.x, w.player.y);
    const traffic = streetTraffic(w, f, m);
    for (const q of traffic) {
      const [l2, w2] = SIZE[q.c.k],
        cos = Math.abs(Math.cos(q.a)),
        sin = Math.abs(Math.sin(q.a));
      blob(X(q.x) + 3, Y(q.y) + 1, l2 * cos + w2 * sin + 1, (l2 * sin + w2 * cos) * 0.75 + 1);
    }
    c.globalAlpha = raining ? 0.2 : 0.34;
    c.drawImage(S.cv, 0, 0);
    c.globalAlpha = 1;
    fx.draw(c, X, Y, t, true);

    // ---- marks on the ground: where you are going, what to do next, who you would speak to ----
    const beat = Math.floor(breeze / 240) % 2,
      goalAt = f.goal ? goalSpot(f) : null,
      indoors = inside > 0.01 && !!openRoom;
    const marks = (): void => {
      // whose corner it is, sprayed on the ground
      const yer = allHere() ? koseBurada(w) : undefined;
      if (yer) {
        const ex = X(yer.at[0]) - (EMBLEM[0] >> 1),
          ey = Y(yer.at[1]) - (EMBLEM[1] >> 1);
        if (seen(ex, ey, EMBLEM[0], EMBLEM[1])) {
          c.globalAlpha = 0.85;
          c.drawImage(kimin(w) === "sen" ? emblem("sen") : emblem("yer", yer.renk), ex, ey);
          c.globalAlpha = 1;
        }
      }
      if (inDaramcik) for (const q of TURFS) {
        const ex = X(q.corner[0]) - (EMBLEM[0] >> 1),
          ey = Y(q.corner[1]) - (EMBLEM[1] >> 1);
        if (!seen(ex, ey, EMBLEM[0], EMBLEM[1])) continue;
        c.globalAlpha = w.turf[q.id].who ? 0.85 : 0.5;
        c.drawImage(emblem(w.turf[q.id].who), ex, ey);
        c.globalAlpha = 1;
      }
      if (f.trail) {
        // studs of light along the pavement, and one running ahead of the rest
        const lead = Math.floor(breeze / 130) % 9;
        f.trail.forEach(([x, y], i) => {
          const hot = i === lead,
            gx = X(x),
            gy = Y(y);
          c.fillStyle = "#130b1b";
          c.fillRect(gx - 3, gy - 2, 7, 5);
          c.fillRect(gx - 2, gy - 3, 5, 7);
          c.fillStyle = hot ? "#fff6d8" : i < 5 ? "#ffc93f" : "#e0a03a";
          c.fillRect(gx - 2, gy - 1, 5, 3);
          c.fillRect(gx - 1, gy - 2, 3, 5);
        });
      }
      if (goalAt) {
        const gx = X(goalAt[0]),
          gy = Y(goalAt[1]);
        for (const [r, col] of [[14 + beat * 2, "#130b1b"], [13 + beat * 2, "#ffc93f"], [9 + beat, "#fff2d0"]] as [number, string][]) {
          c.fillStyle = col;
          for (let a = 0; a < 28; a++) c.fillRect(gx + Math.round(Math.cos(a * 0.2244) * r) - 1, gy + Math.round(Math.sin(a * 0.2244) * r * 0.6), 2, 1);
        }
      }
      if (f.going) {
        const gx = X(f.going[0]),
          gy = Y(f.going[1]);
        c.fillStyle = "#ffffff";
        for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          c.fillRect(gx + u * (6 + beat) - 1, gy + v * (4 + beat), 3, 1);
          c.fillRect(gx + u * (6 + beat) + (u > 0 ? 1 : -1), gy + v * (3 + beat), 1, 2);
        }
      }
      if (f.target && f.target.kind !== "stand") {
        const [ax, ay] = f.target.kind === "npc" || f.target.kind === "cat" ? f.at(f.target.id, f.target.x, f.target.y) : [f.target.x, f.target.y],
          gx = X(ax),
          gy = Y(ay);
        c.fillStyle = "#ffc93f";
        for (let a = 0; a < 20; a++) if ((a + Math.floor(breeze / 140)) % 5) c.fillRect(gx + Math.round(Math.cos(a * 0.314) * 12), gy + Math.round(Math.sin(a * 0.314) * 7), 2, 1);
      }
    };
    if (!indoors) marks();

    // ---- everything that stands up ----
    const scene: Scene = {
      w, f, m, now, tod, t, dt, still, stride, dark, raining, wet, season, day, kesik, pv, openRoom, cut,
      c, ix, iy, X, Y, put, seen, mirrors, nodes: [], within: [], glows: [], headlamps: [], bright: [], late: [],
    };
    const { nodes, within, glows, headlamps, bright, late } = scene;
    // paint like that takes the light at night
    if (dark > 0.15 && inDaramcik) for (const q of TURFS) if (w.turf[q.id].who) glows.push([X(q.corner[0]), Y(q.corner[1]), 34, colourOf(w.turf[q.id].who), dark * 0.7]);
    if (dayOf(m) === DOLU.gun && tod >= DOLU.den && tod < DOLU.e) late.push(() => {
      c.fillStyle = "#e6f0ff";
      for (let i = 0; i < 150; i++) {
        const life = (breeze / 420 + hash(i, 7)) % 1,
          n = Math.floor(breeze / 420 + hash(i, 7)),
          gx = Math.floor(hash(i, n, 3) * aw),
          gy = Math.floor(hash(i, n, 5) * ah),
          up = life < 0.55 ? (0.55 - life) * 260 : Math.sin(((life - 0.55) / 0.45) * Math.PI) * 9;
        c.fillRect(gx + Math.floor(up * 0.12), gy - Math.floor(up), i % 5 ? 2 : 3, i % 5 ? 2 : 3);
      }
    });
    queueTraffic(scene, traffic);
    if (allHere() && !f.posed && (f.showPlayer || f.marks !== undefined)) {
      drawBus(scene, w, f.alpha);
      if (!f.plain) drawStops(scene, w, inside > 0.01);
    }
    facades.queue(scene);
    const tables = new Set<string>();
    for (const ch of w.chats) {
      const a = w.npcs.find((n) => n.id === ch.a),
        b = w.npcs.find((n) => n.id === ch.b);
      if (a?.act.type === "tea" && b?.act.type === "tea" && a.act.spot && b.act.spot && a.act.spot.slice(0, -1) === b.act.spot.slice(0, -1)) tables.add(`${(SPOTS[a.act.spot].cx + SPOTS[b.act.spot].cx) / 2},${(SPOTS[a.act.spot].cy + SPOTS[b.act.spot].cy) / 2}`);
    }
    // whoever stands behind a tree shows through it
    const watch: [number, number][] = f.showPlayer && !pv ? [f.at("player", w.player.x, w.player.y)] : [];
    for (const id in f.marks ?? {}) {
      const n = w.npcs.find((q) => q.id === id);
      if (n && !n.hidden) watch.push([n.x, n.y]);
    }
    if (goalAt) watch.push(goalAt);
    visible.forEach(({ p, i, th, x, y, room }) => {
      const tx = x - ix + th.ox, ty = y - iy + th.oy;
      const cy = Math.floor(p.y),
        d = p.k === "lamp" ? p.y * CH : HERE.look?.resimler?.[p.k]?.arka ? cy * CH + 1 : p.k === "bench" && !p.a ? cy * CH + 5 : p.k === "bench" ? cy * CH + 2 : p.k === "stool" || p.k === "chair" ? cy * CH + 4 : p.k === "bed" || p.k === "shelf" || p.k === "fridge" || p.k === "wardrobe" || p.k === "oven" ? cy * CH + 6 : cy * CH + 13;
      let fade = 1;
      if (p.k === "tree") {
        const Y0 = cy + 0.8,
          hides = watch.some(([wx, wyy]) => Y0 > wyy && Y0 - wyy < 3.9 && Math.abs(wx - p.x - 0.5) < 1.6),
          cur = treeFade[i] ?? 0;
        treeFade[i] = cur + Math.max(-dt / 200, Math.min(dt / 200, (hides ? 1 : 0) - cur));
        fade = 1 - 0.62 * treeFade[i];
      }
      const on = dark > 0.2 && !!th.lit && !kesik;
      (room ? within : nodes).push({ d, draw: () => {
        c.globalAlpha = fade * (room ? cut[room.id] : 1);
        const art = on ? th.lit! : th.cv;
        // Bend the crown, not the trunk. Move only the canvas of a stall or cart.
        const top = still || room ? 0 : p.k === "tree" ? Math.floor(art.height * 0.52) : p.k === "cart" ? 10 : p.k === "stall" && art.height === 48 ? 20 : 0,
          lean = top ? Math.round(Math.sin(t / 810 + x * 0.013) * (raining ? 1.4 : 0.74)) : 0;
        if (!lean) c.drawImage(art, tx, ty);
        else {
          c.drawImage(art, 0, 0, art.width, top, tx + lean, ty, art.width, top);
          c.drawImage(art, 0, top, art.width, art.height - top, tx, ty + top, art.width, art.height - top);
        }
        if (p.k === "ttable" && tables.has(`${Math.floor(p.x)},${cy}`)) {
          // two friends at one table: out comes the backgammon board
          c.fillStyle = "#6b3f22";
          c.fillRect(tx + 5, ty + 3, 11, 7);
          c.fillStyle = "#ffe0a0";
          c.fillRect(tx + 6, ty + 4, 9, 5);
          c.fillStyle = "#d8322f";
          for (const u of [7, 10, 13]) c.fillRect(tx + u, ty + 4, 1, 5);
        }
        c.globalAlpha = 1;
      } });
      if (on && p.k === "lamp") {
        bright.push([tx + 3, ty + 4, 7, 8]);
        glows.push([tx + 6, ty + 44, 62, "#ffb45a", dark], [tx + 6, ty + 8, 20, "#ffe0a0", dark]);
        if (wet > 0) mirrors.push([tx + 6, ty + 46, 12, 39, "#ffd48a", wet * Math.min(1, dark + 0.27)]);
        // the lamps along the quay stand in the sea as well
        if (HERE.sea && p.y > 23.5) {
          mirrors.push([tx + 6, Y(27) + 13, 17, 69, "#ffbf68", dark * 0.6], [tx + 6, Y(27) + 13, 6, 43, "#fff4c2", dark]);
        }
      } else if (on && p.k === "pump") {
        bright.push([tx + 4, ty + 2, 11, 11]);
        glows.push([tx + 9, ty + 8, 34, "#ffe0a0", dark], [tx + 9, ty + 42, 46, "#ffb45a", dark * 0.8]);
      } else if (on && (th.parlak || th.projektor)) {
        // a picture that says itself where its light is
        for (const [x, y, ww, hh] of th.parlak ?? []) bright.push([tx + x, ty + y, ww, hh]);
        for (const [x, y, r, col] of th.projektor ?? []) glows.push([tx + x, ty + y, r, col, dark * 0.85]);
      } else if (on) {
        glows.push([tx + (th.cv.width >> 1), ty + 22, 30, "#8fd8ff", dark * 0.8]);
        bright.push([tx + 4, ty + 13, 14, 9]);
      }
    });

    /** The meter has a seal on it: one candle, and whatever comes in at the window. */
    const sealed = !!openRoom && homeOfTier(w.player.home.tier) === openRoom.id && (w.player.bills?.cut.el !== undefined || kesik);
    queueInteriors(scene, sealed);
    queueOutdoors(scene, decorations, laid);
    const [ppx, ppy] = queueActors(scene, fx, on, sealed);

    // ---- draw it: the street; then, if the player is indoors, a veil over it and the room on top ----
    if (mirrors.length) reflect(c, 0.85);
    nodes.sort((a, b) => a.d - b.d);
    for (const n of nodes) n.draw();
    if (inside > 0.01 && openRoom) {
      const a = cut[openRoom.id];
      c.fillStyle = `rgba(11,6,22,${0.8 * a})`;
      c.fillRect(0, 0, aw, ah);
      const trade = w.player.shop?.at === openRoom.id ? w.player.shop.kind : "",
        mine = openRoom.id === homeOfTier(w.player.home.tier) && allHere() ? lookAt(w.player) : {},
        roomKey = isShopRoom(openRoom.id) ? `${openRoom.id}|${trade}` : `${openRoom.id}|${mine.wall ?? ""}|${mine.floor ?? ""}`;
      let room = rooms.get(roomKey);
      if (!room) rooms.set(roomKey, (room = paintRoom(openRoom, trade, mine).canvas()));
      c.globalAlpha = a;
      c.drawImage(room, X(openRoom.x0) + ROOM.x, Y(openRoom.y0) + ROOM.y);
      c.globalAlpha = 1;
      // daylight through the windows lies on the floor and leans over as the day goes by
      if (!raining && dark < 0.5) {
        const lean = (now - hm(13)) / hm(8);
        c.fillStyle = `rgba(255,246,214,${(0.26 * a * (1 - dark * 2)).toFixed(3)})`;
        const left = X(openRoom.x0),
          right = X(openRoom.x1);
        for (const u of roomWindows(openRoom)) for (const half of [0, 9]) for (let j = 0; j < 34; j++) {
          const x0 = Math.max(left, left + u + half + 1 + Math.round(j * lean)),
            x1 = Math.min(right, left + u + half + 8 + Math.round(j * lean));
          if (x1 > x0) c.fillRect(x0, Y(openRoom.y0) + ROOM.y + 8 + j, x1 - x0, 1);
        }
      }
      within.push({ d: -0.5, draw: marks }); // on the floor, over the rug, and on out through the door
      for (const q of BOARDS[openRoom.id] ?? shopBoards(w, openRoom)) {
        const text = q.text(dayOf(m)),
          cv = pic(`plate${text}${q.bg}`, () => plate(text, q.bg, q.fg));
        within.push({ d: openRoom.y0 * CH + q.d, draw: () => {
          c.globalAlpha = a;
          c.drawImage(cv, X(openRoom.x0 + q.x) - (cv.width >> 1), Y(openRoom.y0 + q.y) - (cv.height >> 1));
          c.globalAlpha = 1;
        } });
      }
      within.sort((p, q) => p.d - q.d);
      for (const n of within) n.draw();
    }
    // gulls over the water
    if (!raining && dark < 0.6 && HERE.sea)
      for (let i = 0; i < 6; i++) {
        const a = breeze / (5200 + i * 700) + i * 2.1,
          gx = 24 + (i % 3) * 14 + Math.cos(a) * (7 + i),
          gy = 27 + (i % 2) * 4 + Math.sin(a) * (4 + (i % 3));
        put(gull(Math.floor(breeze / 170 + i) % 2 === 0), X(gx), Y(gy) - 50);
      }

    // A single slow swell of light. No double flash or jump in exposure.
    let flash = 0;
    if (raining && !snowing && hash(dayOf(m), 31, 7) < 0.6) {
      const slot = Math.floor(t / 11000),
        u = t - slot * 11000 - hash(slot, 5, 2) * 8000;
      if (hash(slot, 3, 9) < 0.45 && u >= 0 && u < 900) {
        if (lastFlash !== slot) {
          lastFlash = slot;
          on.flash?.();
        }
        if (!still) flash = 0.28 * Math.sin(Math.PI * u / 900) ** 2;
      }
    }
    // ---- light ----
    if (dark > 0.02 || light.r < 250 || light.b < 250) {
      const l = L.c;
      l.globalCompositeOperation = "source-over";
      l.globalAlpha = 1;
      l.fillStyle = light.css;
      l.fillRect(0, 0, aw, ah);
      if (flash > 0) {
        l.globalAlpha = flash * 0.8;
        l.fillStyle = "#e8eeff";
        l.fillRect(0, 0, aw, ah);
        l.globalAlpha = 1;
      }
      l.globalCompositeOperation = "lighter";
      if (mirrors.length && dark > 0.1) reflect(l, 0.9);
      const shine = (x: number, y: number, r: number, col: string, k: number): void => {
        if (k <= 0.03 || !seen(x - r, y - r, r * 2, r * 2)) return;
        const p = pool(r, col);
        l.globalAlpha = Math.min(1, k);
        l.drawImage(p, Math.round(x - p.width / 2), Math.round(y - p.height / 2));
      };
      for (const [x, y, r, col, k] of glows) shine(x, y, r, col, k);
      for (const [x, y, a, reach, k] of headlamps) {
        const b = beam(a, reach);
        l.globalAlpha = Math.min(1, k);
        l.drawImage(b, Math.round(x - reach), Math.round(y - reach));
      }
      if (dark > 0.05) {
        for (const b of VENUES) if (b.id !== "marti" && isOpenAt(b.id, now)) shine(X(b.door!.out[0] + 0.5), Y(b.door!.out[1] + 0.4), 46, "#ffb870", dark * 0.8);
        if (inDaramcik) shine(X(25), Y(18), 60, "#7fd8ff", dark * 0.5);
        // a little light of the player's own, so that the way ahead can always be made out
        if (f.showPlayer) shine(X(ppx), Y(ppy) - 12, 52, "#b8a4ff", dark * 0.55);
        if (f.posed) shine(X(f.posed.x), Y(f.posed.y) - 14, f.posed.r, "#fff0d4", dark * 0.95);
        const guard = w.npcs.find((n) => n.id === "cemal");
        if (guard && !guard.hidden && (guard.act.type === "patrol" || guard.goal?.type === "patrol")) shine(X(guard.x + guard.fx * 1.6), Y(guard.y + guard.fy * 1.6), 36, "#dfe8ff", dark);
      }
      l.globalAlpha = 1;
      l.globalCompositeOperation = "source-over";
      l.fillStyle = "#fffaf0";
      for (const [x, y, ww, hh] of bright) l.fillRect(x, y, ww, hh);
      if (inside > 0.01 && openRoom) {
        const [rx, ry, rw, rh] = [X(openRoom.x0) - 4, Y(openRoom.y0) - 30, (openRoom.x1 - openRoom.x0) * CW + 8, (openRoom.y1 - openRoom.y0) * CH + 34];
        l.globalAlpha = cut[openRoom.id];
        l.fillStyle = sealed ? css(blend(hex("#fff4e0"), hex("#3b3266"), Math.min(1, dark * 1.15))) : "#fff4e0";
        l.fillRect(rx, ry, rw, rh);
        if (sealed && dark > 0.1) {
          // the candle reaches as far as the walls and no further
          l.save();
          l.beginPath();
          l.rect(rx, ry, rw, rh);
          l.clip();
          l.globalCompositeOperation = "lighter";
          const r = 92 + ((Math.floor(breeze / 530) * 7) % 5) * 2,
            p = pool(r, "#ffb45a");
          l.globalAlpha = Math.min(1, dark * 1.1) * cut[openRoom.id];
          l.drawImage(p, Math.round(X(ppx) + 7 - p.width / 2), Math.round(Y(ppy) - 10 - p.height / 2));
          l.restore();
        }
        l.globalAlpha = 1;
      }
      c.globalCompositeOperation = "multiply";
      c.drawImage(L.cv, 0, 0);
      c.globalCompositeOperation = "source-over";
    }
    if (headlamps.length && dark > 0.1) {
      // the beam hangs in the air as well, and falling water catches it
      c.globalCompositeOperation = "lighter";
      for (const [x, y, a, reach, k] of headlamps) {
        c.globalAlpha = Math.min(1, k) * dark * (raining ? 0.34 : 0.2);
        c.drawImage(beam(a, reach), Math.round(x - reach), Math.round(y - reach));
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
    }
    // A veil of river mist gathers at dawn, behind the player's outline.
    const fog = HERE.sea && !openRoom ? Math.max(0, 1 - Math.abs(tod - 402) / 86) : 0;
    if (fog && wy < ah) {
      const mist = pool(112, "#a0dbf0");
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = fog * 0.22;
      for (let x = -90; x < aw + 100; x += 156) c.drawImage(mist, x - 78, wy - 89 + Math.round(6 * Math.sin((x + ix) / 50 + breeze / 4100)));
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = 1;
    }
    for (const fn of late) fn();
    c.globalAlpha = 1;
    fx.draw(c, X, Y, t, false);

    // The roof is out of sight, but the room beneath it stays dry.
    if (openRoom && inside > 0.1) {
      const [w, h] = roomSize(openRoom);
      falling(c, sky, { x: X(openRoom.x0) + ROOM.x, y: Y(openRoom.y0) + ROOM.y, w, h });
    } else falling(c, sky, null);

    // ---- the picture closes down to a hole round the player: sleep, the first morning, the end ----
    if (f.iris !== undefined && f.iris < 0.995) {
      const r = Math.max(0, f.iris) ** 1.6 * Math.hypot(aw, ah) * 0.55,
        mx = X(ppx),
        my = Y(ppy) - 14;
      c.fillStyle = "#0a0516";
      for (let y = 0; y < ah; y += 2) {
        const dy = y + 1 - my,
          half = Math.abs(dy) < r ? Math.floor(Math.sqrt(r * r - dy * dy) / 2) * 2 : 0;
        if (!half) c.fillRect(0, y, aw, 2);
        else {
          if (mx - half > 0) c.fillRect(0, y, mx - half, 2);
          if (mx + half < aw) c.fillRect(mx + half, y, aw - mx - half, 2);
        }
      }
    }

    // ---- onto the page, pixel for pixel ----
    mc.setTransform(1, 0, 0, 1, 0, 0);
    mc.imageSmoothingEnabled = false;
    const bx = Math.round((ix - left) * K),
      by = Math.round((iy - top) * K);
    pickX = bx - ix * K;
    pickY = by - iy * K;
    mc.drawImage(A.cv, bx, by, aw * K, ah * K);
    if (!w.over) letters(w, t, f, tod, { dpr, K, pickX, pickY, Wp, Hp, still }); // nobody has anything to say to the dead
  }

  /** The ground point under a pointer at (devX, devY) device pixels on the canvas, in tiles. */
  const pick = (devX: number, devY: number): [number, number] => [(devX - pickX) / K / CW, (devY - pickY) / K / CH];
  return {
    resize,
    draw,
    pick,
    fx,
    on,
    /** For whoever asked their device for less motion: no lightning, no knocks, no showers of sparks. */
    setStill: (v: boolean): void => {
      still = v;
      fx.setCalm(v);
    },
    /** How many CSS pixels a tile is wide and tall at this moment. */
    tile: (): [number, number] => [(CW * K) / dpr, (CH * K) / dpr],
    dpr: (): number => dpr,
    /** The grid the picture sits on: how many device pixels a picture pixel takes, and where the first whole one starts. */
    grid: (): { k: number; x: number; y: number } => ({ k: K, x: ((pickX % K) + K) % K, y: ((pickY % K) + K) % K }),
  };
}

export type Renderer = ReturnType<typeof createRenderer>;
